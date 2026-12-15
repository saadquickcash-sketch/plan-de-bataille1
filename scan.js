/* =========================================================================
   Brio — SCANNER DE COPIE (photos lisibles par l'IA)
   Une photo de copie prise au téléphone est souvent : de travers, avec une
   ombre, pâle (crayon), floue ou trop petite. Avant de l'envoyer à Brio :
     1. détection automatique de la FEUILLE et redressement (perspective) ;
     2. suppression des ombres / de l'éclairage inégal (fond blanc uniforme) ;
     3. renforcement de l'écriture (crayon pâle, stylo bleu) ;
     4. contrôle qualité : photo floue, sombre, reflet, trop petite → conseil
        de reprendre la photo ;
     5. écran de vérification : recadrage manuel (4 coins), original/amélioré.
   API :
     BrioScan.process(file, {mode:'copie'|'chat'})  → {url, w, h, warn:[], meta}
     BrioScan.review(file, opts)                    → Promise<{url,…} | null | {retake:true}>
     BrioScan.forChat(file)                         → Promise<dataURL> (couleur, lisible)
     BrioScan.thumb(dataURL, maxSide)               → Promise<dataURL> (miniature)
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioScan) return;
  var MAX_SRC = 3000;     // la source est d'abord ramenée à 3000 px (mémoire du téléphone)
  var OUT_LONG = 2200;    // côté long de l'image envoyée (≈ 220 dpi pour une feuille A4)

  /* ---------------- chargement (orientation EXIF respectée par le navigateur) ---------------- */
  function loadImage(src) {
    return new Promise(function (res, rej) {
      var url = typeof src === 'string' ? src : URL.createObjectURL(src), im = new Image();
      im.onload = function () { if (typeof src !== 'string') setTimeout(function () { URL.revokeObjectURL(url); }, 0); res(im); };
      im.onerror = function () { rej(new Error('image')); };
      im.decoding = 'async'; im.src = url;
    });
  }
  function canvasOf(img, maxSide) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, maxSide / Math.max(w, h));
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  function lumOf(data, n) { var g = new Uint8ClampedArray(n); for (var i = 0, j = 0; i < n; i++, j += 4) g[i] = (data[j] * 77 + data[j + 1] * 150 + data[j + 2] * 29) >> 8; return g; }

  /* ---------------- 1. détection de la feuille ---------------- */
  function otsu(g) {
    var h = new Float64Array(256), n = g.length; for (var i = 0; i < n; i++) h[g[i]]++;
    var sum = 0; for (i = 0; i < 256; i++) sum += i * h[i];
    var sb = 0, wb = 0, best = 0, th = 128;
    for (i = 0; i < 256; i++) { wb += h[i]; if (!wb) continue; var wf = n - wb; if (!wf) break; sb += i * h[i];
      var mb = sb / wb, mf = (sum - sb) / wf, v = wb * wf * (mb - mf) * (mb - mf); if (v > best) { best = v; th = i; } }
    return th;
  }
  /* renvoie 4 coins (dans le repère de l'image réduite) + confiance 0..1 */
  function detectPage(c) {
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, n = w * h;
    var g = lumOf(d, n), t = otsu(g), m = new Uint8Array(n);
    for (var i = 0, j = 0; i < n; i++, j += 4) { var mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]);
      var sat = mx ? (mx - mn) / mx : 0; m[i] = (g[i] >= t && sat < 0.38) ? 1 : 0; }
    /* plus grande zone claire connexe (la feuille) */
    var lab = new Int32Array(n), best = 0, bestId = 0, id = 0, stack = new Int32Array(n);
    for (var p = 0; p < n; p++) { if (!m[p] || lab[p]) continue; id++; var sp = 0, cnt = 0; stack[sp++] = p; lab[p] = id;
      while (sp) { var q = stack[--sp], qx = q % w; cnt++;
        if (qx > 0 && m[q - 1] && !lab[q - 1]) { lab[q - 1] = id; stack[sp++] = q - 1; }
        if (qx < w - 1 && m[q + 1] && !lab[q + 1]) { lab[q + 1] = id; stack[sp++] = q + 1; }
        if (q >= w && m[q - w] && !lab[q - w]) { lab[q - w] = id; stack[sp++] = q - w; }
        if (q < n - w && m[q + w] && !lab[q + w]) { lab[q + w] = id; stack[sp++] = q + w; } }
      if (cnt > best) { best = cnt; bestId = id; } }
    var area = best / n;
    var full = [{ x: 0, y: 0 }, { x: w - 1, y: 0 }, { x: w - 1, y: h - 1 }, { x: 0, y: h - 1 }];
    if (!bestId || area < 0.12) return { pts: full, conf: 0, area: area };
    /* coins = extrêmes de x+y et x−y sur la zone */
    var tl = 1e9, br = -1e9, tr = -1e9, bl = 1e9, P = [null, null, null, null];
    for (p = 0; p < n; p++) { if (lab[p] !== bestId) continue; var x = p % w, y = (p - x) / w, s = x + y, df = x - y;
      if (s < tl) { tl = s; P[0] = { x: x, y: y }; } if (df > tr) { tr = df; P[1] = { x: x, y: y }; }
      if (s > br) { br = s; P[2] = { x: x, y: y }; } if (df < bl) { bl = df; P[3] = { x: x, y: y }; } }
    var qa = Math.abs(polyArea(P)) / n;
    var conf = Math.max(0, Math.min(1, 1 - Math.abs(qa - area) / Math.max(area, 1e-6) * 2.5));   // la zone ressemble-t-elle à un quadrilatère ?
    if (!convex(P) || qa < 0.1) return { pts: full, conf: 0, area: area };
    return { pts: P, conf: conf, area: area };
  }
  function polyArea(P) { var a = 0; for (var i = 0; i < 4; i++) { var u = P[i], v = P[(i + 1) % 4]; a += u.x * v.y - v.x * u.y; } return a / 2; }
  function convex(P) { var s = 0; for (var i = 0; i < 4; i++) { var a = P[i], b = P[(i + 1) % 4], c = P[(i + 2) % 4];
      var z = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x); if (!z) continue; if (!s) s = Math.sign(z); else if (Math.sign(z) !== s) return false; } return true; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  /* ---------------- 2. redressement (homographie) ---------------- */
  function solve8(A, B) { // Gauss
    for (var i = 0; i < 8; i++) { var piv = i; for (var r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
      var t = A[i]; A[i] = A[piv]; A[piv] = t; t = B[i]; B[i] = B[piv]; B[piv] = t; if (Math.abs(A[i][i]) < 1e-12) return null;
      for (r = 0; r < 8; r++) { if (r === i) continue; var f = A[r][i] / A[i][i]; for (var k = i; k < 8; k++) A[r][k] -= f * A[i][k]; B[r] -= f * B[i]; } }
    return B.map(function (b, i) { return b / A[i][i]; });
  }
  /* H : repère de sortie (u,v) → source (x,y) */
  function homography(dst, src) {
    var A = [], B = [];
    for (var i = 0; i < 4; i++) { var u = dst[i].x, v = dst[i].y, x = src[i].x, y = src[i].y;
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); B.push(x); A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); B.push(y); }
    var h = solve8(A, B); return h ? h.concat([1]) : null;
  }
  function warpGray(srcC, pts, outW, outH) {
    var sw = srcC.width, sh = srcC.height, sd = srcC.getContext('2d').getImageData(0, 0, sw, sh).data, g = lumOf(sd, sw * sh);
    var H = homography([{ x: 0, y: 0 }, { x: outW - 1, y: 0 }, { x: outW - 1, y: outH - 1 }, { x: 0, y: outH - 1 }], pts);
    var out = new Uint8ClampedArray(outW * outH);
    if (!H) return out.fill(255);
    for (var v = 0, o = 0; v < outH; v++) { for (var u = 0; u < outW; u++, o++) {
        var den = H[6] * u + H[7] * v + 1, x = (H[0] * u + H[1] * v + H[2]) / den, y = (H[3] * u + H[4] * v + H[5]) / den;
        if (x < 0 || y < 0 || x > sw - 1 || y > sh - 1) { out[o] = 255; continue; }
        var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i0 = y0 * sw + x0, x1 = x0 < sw - 1 ? 1 : 0, y1 = y0 < sh - 1 ? sw : 0;
        out[o] = (g[i0] * (1 - fx) + g[i0 + x1] * fx) * (1 - fy) + (g[i0 + y1] * (1 - fx) + g[i0 + y1 + x1] * fx) * fy; } }
    return out;
  }
  function warpColor(srcC, pts, outW, outH) {
    var sw = srcC.width, sh = srcC.height, sd = srcC.getContext('2d').getImageData(0, 0, sw, sh).data;
    var H = homography([{ x: 0, y: 0 }, { x: outW - 1, y: 0 }, { x: outW - 1, y: outH - 1 }, { x: 0, y: outH - 1 }], pts);
    var out = new Uint8ClampedArray(outW * outH * 4);
    for (var v = 0, o = 0; v < outH; v++) { for (var u = 0; u < outW; u++, o += 4) {
        if (!H) { out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 255; continue; }
        var den = H[6] * u + H[7] * v + 1, x = Math.round((H[0] * u + H[1] * v + H[2]) / den), y = Math.round((H[3] * u + H[4] * v + H[5]) / den);
        out[o + 3] = 255; if (x < 0 || y < 0 || x >= sw || y >= sh) { out[o] = out[o + 1] = out[o + 2] = 255; continue; }
        var s = (y * sw + x) * 4; out[o] = sd[s]; out[o + 1] = sd[s + 1]; out[o + 2] = sd[s + 2]; } }
    return out;
  }

  /* ---------------- 3. fond uniforme + écriture renforcée ---------------- */
  /* estimation du « papier » : percentile 85 par blocs, dilatation, lissage, puis interpolation */
  function background(g, w, h) {
    var B = Math.max(16, Math.round(Math.max(w, h) / 70)), gw = Math.ceil(w / B), gh = Math.ceil(h / B), grid = new Float32Array(gw * gh), hist = new Uint32Array(256);
    for (var by = 0; by < gh; by++) for (var bx = 0; bx < gw; bx++) {
      hist.fill(0); var cnt = 0, x0 = bx * B, y0 = by * B, x1 = Math.min(w, x0 + B), y1 = Math.min(h, y0 + B);
      for (var y = y0; y < y1; y += 2) for (var x = x0; x < x1; x += 2) { hist[g[y * w + x]]++; cnt++; }
      var k = cnt * 0.85, acc = 0, v = 255; for (var i = 0; i < 256; i++) { acc += hist[i]; if (acc >= k) { v = i; break; } }
      grid[by * gw + bx] = v; }
    var tmp = new Float32Array(gw * gh);
    /* dilatation 3×3 (un bloc couvert d'encre prend la valeur du papier voisin) */
    for (by = 0; by < gh; by++) for (bx = 0; bx < gw; bx++) { var mx = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var yy = by + dy, xx = bx + dx; if (yy >= 0 && yy < gh && xx >= 0 && xx < gw) mx = Math.max(mx, grid[yy * gw + xx]); } tmp[by * gw + bx] = mx; }
    for (var pass = 0; pass < 2; pass++) { for (by = 0; by < gh; by++) for (bx = 0; bx < gw; bx++) { var s = 0, c = 0; for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) { yy = by + dy; xx = bx + dx; if (yy >= 0 && yy < gh && xx >= 0 && xx < gw) { s += tmp[yy * gw + xx]; c++; } } grid[by * gw + bx] = s / c; } tmp.set(grid); }
    return { grid: grid, gw: gw, gh: gh, B: B };
  }
  function bgAt(bg, x, y) {
    var fx = (x + 0.5) / bg.B - 0.5, fy = (y + 0.5) / bg.B - 0.5; if (fx < 0) fx = 0; if (fy < 0) fy = 0;
    var x0 = Math.min(bg.gw - 1, fx | 0), y0 = Math.min(bg.gh - 1, fy | 0), x1 = Math.min(bg.gw - 1, x0 + 1), y1 = Math.min(bg.gh - 1, y0 + 1), ax = fx - x0, ay = fy - y0, G = bg.grid, W = bg.gw;
    if (ax > 1) ax = 1; if (ay > 1) ay = 1;
    return (G[y0 * W + x0] * (1 - ax) + G[y0 * W + x1] * ax) * (1 - ay) + (G[y1 * W + x0] * (1 - ax) + G[y1 * W + x1] * ax) * ay;
  }
  function enhanceGray(g, w, h) {
    var bg = background(g, w, h), n = w * h, out = new Uint8ClampedArray(n), hist = new Uint32Array(256);
    for (var y = 0, i = 0; y < h; y++) for (var x = 0; x < w; x++, i++) { var b = bgAt(bg, x, y); var v = b > 8 ? g[i] * 255 / b : 255; v = v > 255 ? 255 : v; out[i] = v; hist[out[i]]++; }
    /* point noir = 0,6 % le plus sombre (l'encre), point blanc = 235 (papier un peu gris → blanc) */
    var acc = 0, lo = 0; for (var k = 0; k < 256; k++) { acc += hist[k]; if (acc > n * 0.006) { lo = k; break; } }
    lo = Math.min(lo, 150); var hi = 236, LUT = new Uint8ClampedArray(256);
    for (k = 0; k < 256; k++) { var t = (k - lo) / (hi - lo); t = t < 0 ? 0 : t > 1 ? 1 : t; LUT[k] = Math.round(255 * Math.pow(t, 1.45)); }   // γ > 1 : traits pâles assombris
    for (i = 0; i < n; i++) out[i] = LUT[out[i]];
    /* netteté légère (masque flou 3×3) */
    var sh = new Uint8ClampedArray(n);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { sh[i] = out[i]; continue; }
      var m = (out[i - 1] + out[i + 1] + out[i - w] + out[i + w] + out[i]) / 5; sh[i] = out[i] + (out[i] - m) * 0.6; }
    return sh;
  }
  function enhanceColor(rgba, w, h) {
    var n = w * h, g = lumOf(rgba, n), bg = background(g, w, h);
    for (var y = 0, i = 0, j = 0; y < h; y++) for (var x = 0; x < w; x++, i++, j += 4) { var b = bgAt(bg, x, y), k = b > 8 ? 255 / b : 1;
      for (var c = 0; c < 3; c++) { var v = rgba[j + c] * k; v = (v - 18) * 1.08; v = v < 0 ? 0 : v > 255 ? 255 : v; rgba[j + c] = 255 * Math.pow(v / 255, 1.3); } }
    return rgba;
  }

  /* ---------------- 4. contrôle qualité ---------------- */
  /* netteté = pente des bords d'écriture les plus francs / contraste encre-papier (indépendant de l'éclairage) :
     ≈ 0,9 pour une photo nette, < 0,35 dès que l'image est floue (bougé, mise au point ratée) */
  function sharpness(g, w, h) {
    var f = Math.max(2, Math.round(Math.max(w, h) / 1100)), w2 = Math.floor(w / f), h2 = Math.floor(h / f), s = new Float32Array(w2 * h2);
    for (var y = 0; y < h2; y++) for (var x = 0; x < w2; x++) { var acc = 0; for (var dy = 0; dy < f; dy++) for (var dx = 0; dx < f; dx++) acc += g[(y * f + dy) * w + x * f + dx]; s[y * w2 + x] = acc / (f * f); }
    var hg = new Uint32Array(512), hs = new Uint32Array(256), n = 0;
    for (y = 1; y < h2 - 1; y++) for (x = 1; x < w2 - 1; x++) { var i = y * w2 + x, gm = Math.hypot(s[i + 1] - s[i - 1], s[i + w2] - s[i - w2]) / 2; hg[Math.min(511, gm * 2 | 0)]++; hs[s[i] | 0]++; n++; }
    function pct(hh, q, sc) { var k = n * q, a = 0; for (var j = 0; j < hh.length; j++) { a += hh[j]; if (a >= k) return j / sc; } return (hh.length - 1) / sc; }
    var top = 0, a2 = 0; for (var j = 511; j >= 0; j--) { a2 += hg[j]; if (a2 >= n * 0.005) { top = j / 2; break; } }
    var ink = pct(hs, 0.01, 1), pap = pct(hs, 0.9, 1), c = Math.max(20, pap - ink);
    return { ratio: top / c, contrast: c };
  }
  function stats(g) { var n = g.length, s = 0, sat = 0; for (var i = 0; i < n; i += 3) { s += g[i]; if (g[i] >= 250) sat++; } var m = n / 3; return { mean: s / m, glare: sat / m }; }

  /* ---------------- traitement complet ---------------- */
  function toUrl(w, h, gray, rgba, q) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), id = x.createImageData(w, h), d = id.data;
    if (gray) { for (var i = 0, j = 0; i < gray.length; i++, j += 4) { d[j] = d[j + 1] = d[j + 2] = gray[i]; d[j + 3] = 255; } } else d.set(rgba);
    x.putImageData(id, 0, 0); return c.toDataURL('image/jpeg', q || 0.88);
  }
  function outSize(P, longMax) {
    var wTop = dist(P[0], P[1]), wBot = dist(P[3], P[2]), hL = dist(P[0], P[3]), hR = dist(P[1], P[2]);
    var W = Math.max(wTop, wBot), H = Math.max(hL, hR), k = Math.min(1, longMax / Math.max(W, H));
    return { w: Math.max(200, Math.round(W * k)), h: Math.max(200, Math.round(H * k)), native: Math.max(W, H) };
  }
  async function run(srcC, pts, mode) {
    var sz = outSize(pts, OUT_LONG), warn = [];
    if (mode === 'chat') {
      var rgba = warpColor(srcC, pts, sz.w, sz.h); enhanceColor(rgba, sz.w, sz.h);
      return { url: toUrl(sz.w, sz.h, null, rgba, 0.86), w: sz.w, h: sz.h, warn: warn };
    }
    var g = warpGray(srcC, pts, sz.w, sz.h), st = stats(g), sp = sharpness(g, sz.w, sz.h);
    if (sp.contrast > 30 && sp.ratio < 0.33) warn.push({ k: 'flou', t: 'La photo semble floue : tiens le téléphone immobile, attends la mise au point (touche l’écran sur ta feuille), puis reprends-la.' });
    if (st.mean < 85) warn.push({ k: 'sombre', t: 'La photo est trop sombre : rapproche-toi d’une fenêtre ou allume la lumière.' });
    if (st.glare > 0.08) warn.push({ k: 'reflet', t: 'Un reflet cache une partie de la feuille : incline légèrement le téléphone.' });
    if (sz.native < 1100) warn.push({ k: 'petit', t: 'La feuille est trop petite sur la photo : rapproche-toi pour qu’elle remplisse l’écran.' });
    var e = enhanceGray(g, sz.w, sz.h);
    return { url: toUrl(sz.w, sz.h, e, null, 0.88), w: sz.w, h: sz.h, warn: warn, meta: { sharp: +sp.ratio.toFixed(2), mean: Math.round(st.mean), glare: +st.glare.toFixed(3), native: Math.round(sz.native) } };
  }
  async function analyse(file) {
    var img = await loadImage(file), srcC = canvasOf(img, MAX_SRC), small = canvasOf(srcC, 380), det = detectPage(small), k = srcC.width / small.width;
    var pts = det.pts.map(function (p) { return { x: p.x * k, y: p.y * k }; });
    /* feuille détectée de façon fiable et qui ne remplit pas déjà toute la photo → on redresse ; sinon photo entière */
    var useDet = det.conf >= 0.55 && det.area < 0.96;
    if (useDet) { var cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4, cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
      pts = pts.map(function (p) { return { x: p.x + (cx - p.x) * 0.008, y: p.y + (cy - p.y) * 0.008 }; }); }   // léger retrait : pas de bord de table
    var full = [{ x: 0, y: 0 }, { x: srcC.width - 1, y: 0 }, { x: srcC.width - 1, y: srcC.height - 1 }, { x: 0, y: srcC.height - 1 }];
    return { img: img, src: srcC, pts: useDet ? pts : full, detected: useDet, conf: det.conf };
  }
  async function process(file, opts) {
    opts = opts || {}; var a = await analyse(file), r = await run(a.src, a.pts, opts.mode);
    r.detected = a.detected; r._a = a; return r;
  }

  /* ---------------- 5. écran de vérification ---------------- */
  var CSS = '.bsc{position:fixed;inset:0;z-index:2147483000;background:#0d0b16;color:#fff;display:flex;flex-direction:column;font-family:inherit}'
    + '.bsc-top{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.1)}.bsc-top b{flex:1;font-size:1rem}'
    + '.bsc-tg{display:flex;background:rgba(255,255,255,.08);border-radius:10px;padding:3px}.bsc-tg button{border:0;background:none;color:#cfc8ff;padding:7px 11px;border-radius:8px;font:inherit;font-weight:700;font-size:.8rem;cursor:pointer}.bsc-tg button.on{background:#6c5ce7;color:#fff}'
    + '.bsc-stage{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;padding:12px;overflow:hidden}'
    + '.bsc-stage img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.5);background:#fff}'
    + '.bsc-crop{position:relative;max-width:100%;max-height:100%}.bsc-crop canvas{display:block;max-width:100%;max-height:calc(100vh - 230px);touch-action:none}'
    + '.bsc-h{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:rgba(108,92,231,.35);border:3px solid #fff;box-shadow:0 0 0 2px #6c5ce7;touch-action:none;cursor:grab}'
    + '.bsc-warn{margin:0 14px;padding:10px 12px;border-radius:12px;background:rgba(255,193,7,.14);border:1px solid rgba(255,193,7,.45);color:#ffe08a;font-size:.86rem;line-height:1.45}'
    + '.bsc-ok{margin:0 14px;padding:9px 12px;border-radius:12px;background:rgba(47,208,138,.12);border:1px solid rgba(47,208,138,.4);color:#9ff0c9;font-size:.84rem}'
    + '.bsc-bar{display:flex;gap:8px;flex-wrap:wrap;padding:12px 14px calc(12px + env(safe-area-inset-bottom));justify-content:center}'
    + '.bsc-bar button{border:0;border-radius:12px;padding:12px 16px;font:inherit;font-weight:800;font-size:.92rem;cursor:pointer;background:rgba(255,255,255,.1);color:#fff}'
    + '.bsc-bar .bsc-rt{border-radius:12px;padding:12px 16px;font-weight:800;font-size:.92rem;cursor:pointer;background:rgba(255,255,255,.1);color:#fff;display:inline-flex;align-items:center}'
    + '.bsc-bar .go{background:linear-gradient(135deg,#6c5ce7,#4b3fa7);flex:1;min-width:170px}.bsc-bar button:disabled{opacity:.5}'
    + '.bsc-busy{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(13,11,22,.6);font-weight:700}';
  function css() { if (document.getElementById('bscCss')) return; var s = document.createElement('style'); s.id = 'bscCss'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function review(file, opts) {
    opts = opts || {}; css();
    return new Promise(function (resolve) {
      var ov = document.createElement('div'); ov.className = 'bsc'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.innerHTML = '<div class="bsc-top"><b>📄 Vérifie ta photo</b><div class="bsc-tg"><button type="button" data-v="e" class="on">Améliorée</button><button type="button" data-v="o">Originale</button></div></div>'
        + '<div class="bsc-stage"><div class="bsc-busy">⏳ Préparation de ta copie…</div></div><div data-msg></div>'
        + '<div class="bsc-bar"><button type="button" data-x>✕</button><label class="bsc-rt" role="button" tabindex="0">📷 Reprendre<input type="file" accept="image/*" capture="environment" hidden data-retake></label><button type="button" data-crop>✂️ Recadrer</button><button type="button" class="go" data-ok disabled>✓ Utiliser cette photo</button></div>';
      document.body.appendChild(ov);
      var stage = ov.querySelector('.bsc-stage'), msg = ov.querySelector('[data-msg]'), A = null, R = null, view = 'e', cropping = false, origUrl = null;
      function done(v) { try { ov.remove(); } catch (e) {} resolve(v); }
      function paint() {
        if (cropping) return;
        if (view === 'o') { if (!origUrl) origUrl = A.src.toDataURL('image/jpeg', 0.85); stage.innerHTML = '<img alt="Photo originale" src="' + origUrl + '">'; }
        else stage.innerHTML = '<img alt="Copie améliorée" src="' + R.url + '">';
        msg.innerHTML = R.warn.length ? '<div class="bsc-warn">⚠️ ' + R.warn.map(function (w) { return esc(w.t); }).join('<br>⚠️ ') + '</div>'
          : '<div class="bsc-ok">✓ Photo nette et bien éclairée' + (A.detected ? ' — feuille détectée et redressée automatiquement.' : '.') + ' Brio pourra bien la lire.</div>';
      }
      function rerun() { var b = document.createElement('div'); b.className = 'bsc-busy'; b.textContent = '⏳ Amélioration…'; stage.appendChild(b);
        setTimeout(function () { run(A.src, A.pts, opts.mode).then(function (r) { r.detected = A.detected; R = r; cropping = false; paint(); }); }, 30); }
      function crop() {
        cropping = true; msg.innerHTML = '<div class="bsc-ok">Fais glisser les 4 coins sur les bords de ta feuille, puis « Valider le cadrage ».</div>';
        var src = A.src, k = Math.min(1, 1400 / Math.max(src.width, src.height)), cv = document.createElement('canvas'); cv.width = Math.round(src.width * k); cv.height = Math.round(src.height * k);
        var wrap = document.createElement('div'); wrap.className = 'bsc-crop'; wrap.appendChild(cv); stage.innerHTML = ''; stage.appendChild(wrap);
        var P = A.pts.map(function (p) { return { x: p.x * k, y: p.y * k }; }), hs = [];
        function draw() { var x = cv.getContext('2d'); x.drawImage(src, 0, 0, cv.width, cv.height); x.fillStyle = 'rgba(13,11,22,.45)'; x.beginPath(); x.rect(0, 0, cv.width, cv.height);
          x.moveTo(P[0].x, P[0].y); for (var i = 3; i >= 0; i--) x.lineTo(P[i].x, P[i].y); x.closePath(); x.fill('evenodd');
          x.strokeStyle = '#8f7dff'; x.lineWidth = 3; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.closePath(); x.stroke();
          var r = cv.getBoundingClientRect(), sc = r.width / cv.width; hs.forEach(function (h, i) { h.style.left = (P[i].x * sc) + 'px'; h.style.top = (P[i].y * sc) + 'px'; }); }
        P.forEach(function (p, i) { var h = document.createElement('div'); h.className = 'bsc-h'; h.setAttribute('aria-label', 'Coin ' + (i + 1)); wrap.appendChild(h); hs.push(h);
          h.addEventListener('pointerdown', function (e) { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch (er) {}
            var mv = function (ev) { var r = cv.getBoundingClientRect(), sc = cv.width / r.width; P[i] = { x: Math.max(0, Math.min(cv.width - 1, (ev.clientX - r.left) * sc)), y: Math.max(0, Math.min(cv.height - 1, (ev.clientY - r.top) * sc)) }; draw(); };
            var up = function () { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
            h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up); }); });
        requestAnimationFrame(draw); setTimeout(draw, 120);
        var cb = ov.querySelector('[data-crop]'); cb.textContent = '✓ Valider le cadrage';
        cb.onclick = function () { cb.textContent = '✂️ Recadrer'; cb.onclick = crop; A.pts = P.map(function (p) { return { x: p.x / k, y: p.y / k }; }); A.detected = true; rerun(); };
      }
      ov.querySelector('[data-crop]').onclick = crop;
      ov.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { if (cropping || !R) return; view = b.getAttribute('data-v'); ov.querySelectorAll('[data-v]').forEach(function (x) { x.classList.toggle('on', x === b); }); paint(); }); });
      /* « Reprendre » ouvre directement l'appareil photo (geste de l'élève) et recommence ici même */
      var rt = ov.querySelector('[data-retake]');
      rt.addEventListener('change', function () { var f = rt.files && rt.files[0]; rt.value = ''; if (!f) return; start(f); });
      ov.querySelector('[data-x]').addEventListener('click', function () { done(null); });
      ov.querySelector('[data-ok]').addEventListener('click', function () { if (!R) return; done({ url: view === 'o' ? (origUrl || A.src.toDataURL('image/jpeg', 0.88)) : R.url, warn: R.warn, w: R.w, h: R.h, meta: R.meta, file: file }); });
      ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') done(null); });
      function start(f) { file = f; origUrl = null; cropping = false; R = null; ov.querySelector('[data-ok]').disabled = true; view = 'e';
        ov.querySelectorAll('[data-v]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-v') === 'e'); });
        var cb = ov.querySelector('[data-crop]'); cb.textContent = '✂️ Recadrer'; cb.onclick = crop;
        stage.innerHTML = '<div class="bsc-busy">⏳ Préparation de ta copie…</div>'; msg.innerHTML = '';
        analyse(f).then(function (a) { A = a; return run(a.src, a.pts, opts.mode); }).then(function (r) { r.detected = A.detected; R = r; ov.querySelector('[data-ok]').disabled = false; paint(); })
          .catch(function () { msg.innerHTML = '<div class="bsc-warn">Impossible de lire cette image. Reprends la photo.</div>'; stage.innerHTML = ''; }); }
      start(file);
    });
  }

  function thumb(url, maxSide) {
    return loadImage(url).then(function (im) { var c = canvasOf(im, maxSide || 640); return c.toDataURL('image/jpeg', 0.72); }).catch(function () { return url; });
  }
  /* photo pour le tuteur : feuille redressée + fond blanc si c'est un document, sinon simple redimensionnement (2048 px) */
  async function forChat(file) {
    try {
      var a = await analyse(file);
      if (a.detected) { var r = await run(a.src, a.pts, 'chat'); return r.url; }
      var c = canvasOf(a.src, 2048); return c.toDataURL('image/jpeg', 0.86);
    } catch (e) { return null; }
  }

  window.BrioScan = { process: process, review: review, forChat: forChat, thumb: thumb,
    _t: { detectPage: detectPage, homography: homography, enhanceGray: enhanceGray, sharpness: sharpness, otsu: otsu, run: run, analyse: analyse } };
})();
