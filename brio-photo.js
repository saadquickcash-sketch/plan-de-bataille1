/* =========================================================================
   Brio — STUDIO PHOTO (tout se fait dans le navigateur, rien n'est envoyé)
   Pour n'importe quelle image : portrait, objet, paysage, affiche, document,
   cahier, création libre.
   • Amélioration auto en 1 clic (balance des blancs, exposition, contraste,
     netteté, réduction du bruit)
   • Réglages fins + filtres créatifs
   • Fond : détourage du sujet (fond uni / dégradé / transparent / flou portrait)
     + pinceau « garder / effacer » pour affiner
   • Scanner de document : redressement de la perspective + papier blanchi
   • Gomme magique : efface un élément en reconstruisant le fond
   • Consigne IA : « rends-la plus chaude et ajoute le titre Révision » →
     Brio traduit la consigne en retouches appliquées à l'image
   • Calques : photos, textes (police, couleur, ombre, contour), formes,
     flèches, cadres — déplacer / agrandir / tourner au doigt ou à la souris
   • Recadrage 1:1, 4:5, 16:9, 9:16 ou libre, rotation, miroir
   • Annuler / Rétablir, comparateur Avant / Après, export PNG / JPG / WebP
   API : BrioPhoto.open({ src?, title?, onDone?(dataURL) })
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioPhoto) return;
  var MAXS = 2400, PREV = 1400;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function cx2(c) { return c.getContext('2d', { willReadFrequently: true }); }
  function copyC(c) { var o = mk(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o; }
  function scaled(c, max) { var k = Math.min(1, max / Math.max(c.width, c.height)); if (k >= 1) return c; var o = mk(c.width * k, c.height * k), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o; }
  function loadImg(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('image')); }; im.src = src; }); }
  function fileToURL(f) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.readAsDataURL(f); }); }
  async function toCanvas(src) { var im = await loadImg(src), k = Math.min(1, MAXS / Math.max(im.width, im.height)), c = mk(im.width * k, im.height * k), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return c; }
  var uid = 0; function nid() { return 'l' + (++uid); }

  /* =================== TRAITEMENT D'IMAGE (pixels) =================== */
  /* flou rapide (3 passes de boîte ≈ gaussien) sur un canal flottant */
  function boxBlur(src, w, h, r) { if (r < 1) return src.slice(); var tmp = new Float32Array(src.length), out = new Float32Array(src.length), d = 2 * r + 1, x, y, acc;
    for (y = 0; y < h; y++) { var o = y * w; acc = 0; for (x = -r; x <= r; x++) acc += src[o + clamp(x, 0, w - 1)]; for (x = 0; x < w; x++) { tmp[o + x] = acc / d; acc += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
    for (x = 0; x < w; x++) { acc = 0; for (y = -r; y <= r; y++) acc += tmp[clamp(y, 0, h - 1) * w + x]; for (y = 0; y < h; y++) { out[y * w + x] = acc / d; acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
    return out; }
  function gauss(ch, w, h, r) { var k = Math.max(1, Math.round(r / 2)); return boxBlur(boxBlur(boxBlur(ch, w, h, k), w, h, k), w, h, k); }
  function channels(id) { var n = id.width * id.height, R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), d = id.data; for (var i = 0, j = 0; i < n; i++, j += 4) { R[i] = d[j]; G[i] = d[j + 1]; B[i] = d[j + 2]; } return [R, G, B]; }
  function blurCanvas(c, r) { var o = mk(c.width, c.height), g = o.getContext('2d'); try { g.filter = 'blur(' + r + 'px)'; g.drawImage(c, 0, 0); if (g.filter !== 'none' && g.filter) return o; } catch (e) {}
    var g2 = cx2(c), id = g2.getImageData(0, 0, c.width, c.height), C = channels(id), w = c.width, h = c.height, out = g.createImageData(w, h); C = C.map(function (ch) { return gauss(ch, w, h, r); });
    for (var i = 0, j = 0; i < w * h; i++, j += 4) { out.data[j] = C[0][i]; out.data[j + 1] = C[1][i]; out.data[j + 2] = C[2][i]; out.data[j + 3] = id.data[j + 3]; } g.filter = 'none'; g.putImageData(out, 0, 0); return o; }

  /* 🪄 amélioration automatique : balance des blancs (monde gris), niveaux, gamma, débruitage léger, netteté */
  function autoEnhance(c) {
    var w = c.width, h = c.height, id = cx2(c).getImageData(0, 0, w, h), d = id.data, n = w * h, mR = 0, mG = 0, mB = 0, hist = new Uint32Array(256);
    /* balance des blancs mesurée sur les pixels presque neutres (gris, blancs, papier) : un ciel bleu ou un objet coloré ne sont pas « corrigés » */
    var nn = 0; for (var i = 0; i < d.length; i += 4) { var r0 = d[i], g0 = d[i + 1], b0 = d[i + 2], mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0); hist[(r0 * 77 + g0 * 150 + b0 * 29) >> 8]++;
      if (mx > 40 && mx < 250 && (mx - mn) < mx * .2) { mR += r0; mG += g0; mB += b0; nn++; } }
    var kR = 1, kG = 1, kB = 1; if (nn > n * .03) { mR /= nn; mG /= nn; mB /= nn; var m = (mR + mG + mB) / 3; kR = clamp(m / Math.max(1, mR), .88, 1.14); kG = clamp(m / Math.max(1, mG), .88, 1.14); kB = clamp(m / Math.max(1, mB), .88, 1.14); }
    var lo = 0, hi = 255, acc = 0; for (var v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * .005) { lo = v; break; } } acc = 0; for (v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * .005) { hi = v; break; } }
    if (hi - lo < 40) { lo = 0; hi = 255; } var mean = 0; for (v = 0; v < 256; v++) mean += v * hist[v]; mean = (mean / n - lo) / Math.max(1, hi - lo); var gam = clamp(Math.log(.5) / Math.log(clamp(mean, .08, .92)), .7, 1.45);
    var lut = new Uint8ClampedArray(256); for (v = 0; v < 256; v++) lut[v] = 255 * Math.pow(clamp((v - lo) / Math.max(1, hi - lo), 0, 1), gam);
    var C = channels(id); [kR, kG, kB].forEach(function (k, ci) { var ch = C[ci]; for (var q = 0; q < n; q++) ch[q] = lut[clamp(Math.round(ch[q] * k), 0, 255)]; });
    /* débruitage léger + netteté (masque flou) */
    var Y = new Float32Array(n); for (i = 0; i < n; i++) Y[i] = .299 * C[0][i] + .587 * C[1][i] + .114 * C[2][i];
    var Yb = gauss(Y, w, h, 2), out = cx2(c).createImageData(w, h), o = out.data;
    for (i = 0; i < n; i++) { var det = Y[i] - Yb[i], amt = Math.abs(det) < 4 ? -.35 : .55, add = det * amt; o[i * 4] = C[0][i] + add; o[i * 4 + 1] = C[1][i] + add; o[i * 4 + 2] = C[2][i] + add; o[i * 4 + 3] = d[i * 4 + 3]; }
    var r = mk(w, h); r.getContext('2d').putImageData(out, 0, 0); return r;
  }
  /* réglages + filtre (non destructifs) */
  var FILTERS = { none: 'Original', vif: 'Vif', nb: 'Noir & blanc', sepia: 'Sépia', chaud: 'Chaud', froid: 'Froid', cinema: 'Cinéma', doux: 'Doux', pop: 'Pop' };
  function adjusted(c, A, F) {
    A = A || {}; F = F || 'none'; var b = +A.b || 0, ct = +A.c || 0, sa = +A.s || 0, te = +A.t || 0, sh = +A.sh || 0, vg = +A.v || 0;
    if (!b && !ct && !sa && !te && !sh && !vg && F === 'none') return c;
    var w = c.width, h = c.height, id = cx2(c).getImageData(0, 0, w, h), d = id.data, cf = (259 * (ct * 1.28 + 255)) / (255 * (259 - ct * 1.28)), sf = 1 + sa / 100;
    var P = { vif: [1.12, 1.25, 0, 0], nb: [1.08, 0, 0, 0], sepia: [1.02, 0, 0, 0], chaud: [1.03, 1.08, 18, 0], froid: [1.03, 1.02, -18, 0], cinema: [1.18, .82, 8, 0], doux: [.9, .92, 4, 14], pop: [1.25, 1.45, 0, 0] }[F] || [1, 1, 0, 0];
    var cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy);
    for (var y = 0, i = 0; y < h; y++) for (var x = 0; x < w; x++, i += 4) {
      var r = d[i], g = d[i + 1], bl = d[i + 2];
      r += b * 1.6; g += b * 1.6; bl += b * 1.6;
      r = (r - 128) * cf * P[0] + 128; g = (g - 128) * cf * P[0] + 128; bl = (bl - 128) * cf * P[0] + 128;
      var L = .299 * r + .587 * g + .114 * bl, s2 = sf * P[1]; r = L + (r - L) * s2; g = L + (g - L) * s2; bl = L + (bl - L) * s2;
      var T = te * .9 + P[2]; r += T; bl -= T; if (P[3]) { r += P[3]; g += P[3]; bl += P[3]; }
      if (F === 'sepia') { var Ls = .299 * r + .587 * g + .114 * bl; r = Ls + 40; g = Ls + 20; bl = Ls - 12; }
      if (vg) { var dd = Math.hypot(x - cx, y - cy) / md, k = 1 - (vg / 100) * Math.pow(dd, 2.2) * .9; r *= k; g *= k; bl *= k; }
      d[i] = r; d[i + 1] = g; d[i + 2] = bl; }
    if (sh > 0) { var C = channels(id), Yy = new Float32Array(w * h); for (var q = 0; q < w * h; q++) Yy[q] = .299 * C[0][q] + .587 * C[1][q] + .114 * C[2][q]; var Yb = gauss(Yy, w, h, 2), a = sh / 50;
      for (q = 0; q < w * h; q++) { var dt = (Yy[q] - Yb[q]) * a; d[q * 4] += dt; d[q * 4 + 1] += dt; d[q * 4 + 2] += dt; } }
    var o = mk(w, h); o.getContext('2d').putImageData(id, 0, 0); return o;
  }
  /* ✂️ détourage : le fond est trouvé depuis les bords de l'image (couleurs du pourtour), par croissance de région */
  function autoMask(c, tol) {
    var w = c.width, h = c.height, d = cx2(c).getImageData(0, 0, w, h).data, n = w * h, Lab = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { var r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255, Y = .2126 * r + .7152 * g + .0722 * b; Lab[i * 3] = Y * 100; Lab[i * 3 + 1] = (r - g) * 120; Lab[i * 3 + 2] = (g - b) * 70 + (r - b) * 30; }
    /* couleurs du pourtour regroupées (k-moyennes, 4 groupes) */
    var bd = []; for (var x = 0; x < w; x += 2) { bd.push(x); bd.push((h - 1) * w + x); } for (var y = 0; y < h; y += 2) { bd.push(y * w); bd.push(y * w + w - 1); }
    var K = 4, cen = []; for (var k = 0; k < K; k++) { var p = bd[Math.floor(k * bd.length / K)]; cen.push([Lab[p * 3], Lab[p * 3 + 1], Lab[p * 3 + 2]]); }
    for (var it = 0; it < 6; it++) { var sum = cen.map(function () { return [0, 0, 0, 0]; }); bd.forEach(function (p) { var bi = 0, bv = 1e9; for (var k2 = 0; k2 < K; k2++) { var dl = Lab[p * 3] - cen[k2][0], da = Lab[p * 3 + 1] - cen[k2][1], db = Lab[p * 3 + 2] - cen[k2][2], dv = dl * dl + da * da + db * db; if (dv < bv) { bv = dv; bi = k2; } } var s = sum[bi]; s[0] += Lab[p * 3]; s[1] += Lab[p * 3 + 1]; s[2] += Lab[p * 3 + 2]; s[3]++; });
      cen = cen.map(function (cc, k3) { var s = sum[k3]; return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cc; }); }
    var T = tol * tol, bg = new Uint8Array(n), q = new Int32Array(n), qh = 0, qt = 0;
    function near(p) { for (var k4 = 0; k4 < K; k4++) { var dl = Lab[p * 3] - cen[k4][0], da = Lab[p * 3 + 1] - cen[k4][1], db = Lab[p * 3 + 2] - cen[k4][2]; if (dl * dl + da * da + db * db < T) return true; } return false; }
    function push(p, from) { if (bg[p]) return; var ok = near(p); if (!ok && from >= 0) { var dl = Lab[p * 3] - Lab[from * 3], da = Lab[p * 3 + 1] - Lab[from * 3 + 1], db = Lab[p * 3 + 2] - Lab[from * 3 + 2]; ok = dl * dl + da * da + db * db < T * .12 && near2(p); } if (!ok) return; bg[p] = 1; q[qt++] = p; }
    function near2(p) { for (var k5 = 0; k5 < K; k5++) { var dl = Lab[p * 3] - cen[k5][0], da = Lab[p * 3 + 1] - cen[k5][1], db = Lab[p * 3 + 2] - cen[k5][2]; if (dl * dl + da * da + db * db < T * 2.2) return true; } return false; }
    bd.forEach(function (p) { push(p, -1); });
    while (qh < qt) { var p2 = q[qh++], px = p2 % w, py = (p2 / w) | 0; if (px > 0) push(p2 - 1, p2); if (px < w - 1) push(p2 + 1, p2); if (py > 0) push(p2 - w, p2); if (py < h - 1) push(p2 + w, p2); }
    /* nettoyage : on garde les zones du sujet d'une taille raisonnable */
    var lab = new Int32Array(n), sizes = [0], cur = 0; for (i = 0; i < n; i++) { if (bg[i] || lab[i]) continue; cur++; var cnt = 0; qh = qt = 0; q[qt++] = i; lab[i] = cur;
      while (qh < qt) { var a = q[qh++]; cnt++; var ax = a % w, ay = (a / w) | 0; [ax > 0 ? a - 1 : -1, ax < w - 1 ? a + 1 : -1, ay > 0 ? a - w : -1, ay < h - 1 ? a + w : -1].forEach(function (nb) { if (nb >= 0 && !bg[nb] && !lab[nb]) { lab[nb] = cur; q[qt++] = nb; } }); } sizes.push(cnt); }
    var big = Math.max.apply(null, sizes), keep = sizes.map(function (s) { return s >= Math.max(big * .04, n * .002); });
    var M = new Float32Array(n); for (i = 0; i < n; i++) M[i] = (!bg[i] && keep[lab[i]]) ? 255 : 0;
    /* trous du sujet (petites zones « fond » entourées par le sujet) rebouchés, bord adouci */
    M = gauss(M, w, h, 3); var mc = mk(w, h), g2 = mc.getContext('2d'), md = g2.createImageData(w, h);
    for (i = 0; i < n; i++) { var v = M[i] > 200 ? 255 : M[i] < 40 ? 0 : (M[i] - 40) * 255 / 160; md.data[i * 4] = md.data[i * 4 + 1] = md.data[i * 4 + 2] = 255; md.data[i * 4 + 3] = v; } g2.putImageData(md, 0, 0);
    var fg = 0; for (i = 0; i < n; i++) if (M[i] > 128) fg++; return { mask: mc, ratio: fg / n };
  }
  function applyMask(c, m) { var o = copyC(c), g = o.getContext('2d'); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, o.width, o.height); return o; }
  /* 🧽 gomme magique : les pixels marqués sont reconstruits depuis leur entourage (de l'extérieur vers l'intérieur, puis lissés) */
  function inpaint(c, m) {
    var w = c.width, h = c.height, id = cx2(c).getImageData(0, 0, w, h), d = id.data, md = cx2(m).getImageData(0, 0, w, h).data, n = w * h, hole = new Uint8Array(n), any = 0;
    for (var i = 0; i < n; i++) if (md[i * 4 + 3] > 20) { hole[i] = 1; any++; } if (!any) return c;
    var R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n); for (i = 0; i < n; i++) { R[i] = d[i * 4]; G[i] = d[i * 4 + 1]; B[i] = d[i * 4 + 2]; }
    var known = new Uint8Array(n); for (i = 0; i < n; i++) known[i] = hole[i] ? 0 : 1; var left = any, guard = 0;
    while (left > 0 && guard++ < 4000) { var front = []; for (i = 0; i < n; i++) { if (known[i]) continue; var x = i % w, y = (i / w) | 0, sr = 0, sg = 0, sb = 0, sw = 0;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) { var xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; var j = yy * w + xx; if (!known[j]) continue; var wt = 1 / (dx * dx + dy * dy || 1); sr += R[j] * wt; sg += G[j] * wt; sb += B[j] * wt; sw += wt; }
        if (sw > 0) front.push([i, sr / sw, sg / sw, sb / sw]); }
      if (!front.length) break; front.forEach(function (f) { R[f[0]] = f[1]; G[f[0]] = f[2]; B[f[0]] = f[3]; known[f[0]] = 1; }); left -= front.length; }
    /* lissage de la zone reconstruite + léger grain pour éviter l'aspect « tache » */
    for (var pass = 0; pass < 3; pass++) for (i = 0; i < n; i++) { if (!hole[i]) continue; var x2 = i % w, y2 = (i / w) | 0, ar = 0, ag = 0, ab = 0, c2 = 0;
      for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) { var x3 = x2 + ox, y3 = y2 + oy; if (x3 < 0 || y3 < 0 || x3 >= w || y3 >= h) continue; var k = y3 * w + x3; ar += R[k]; ag += G[k]; ab += B[k]; c2++; } R[i] = ar / c2; G[i] = ag / c2; B[i] = ab / c2; }
    for (i = 0; i < n; i++) if (hole[i]) { var nz = (Math.random() - .5) * 6; d[i * 4] = R[i] + nz; d[i * 4 + 1] = G[i] + nz; d[i * 4 + 2] = B[i] + nz; }
    var o = mk(w, h); o.getContext('2d').putImageData(id, 0, 0); return o;
  }
  function rot90(c, dir) { var o = mk(c.height, c.width), g = o.getContext('2d'); g.translate(o.width / 2, o.height / 2); g.rotate(dir * Math.PI / 2); g.drawImage(c, -c.width / 2, -c.height / 2); return o; }
  function flipH(c) { var o = mk(c.width, c.height), g = o.getContext('2d'); g.translate(o.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }

  /* =================== DOCUMENT & RENDU =================== */
  function layerImg(c, docW, docH) { var k = Math.min(docW / c.width, docH / c.height, 1); return { id: nid(), type: 'img', name: 'Photo', src: c, x: docW / 2, y: docH / 2, w: c.width * k, h: c.height * k, rot: 0, op: 1, vis: true, adj: {}, filter: 'none', mask: null, bgfx: null }; }
  function procOf(L, preview) {   /* image traitée (réglages + filtre + détourage), en cache */
    var key = [preview ? 'p' : 'f', L.filter, JSON.stringify(L.adj), L.mask ? L.mask.__id || (L.mask.__id = nid()) : '', L.src.__id || (L.src.__id = nid())].join('|');
    var cache = preview ? '_pc' : '_fc'; if (L[cache] && L[cache].k === key) return L[cache];
    var base = preview ? scaled(L.src, PREV) : L.src, a = adjusted(base, L.adj, L.filter), full = a;
    var cut = L.mask ? applyMask(a, L.mask) : null;
    L[cache] = { k: key, img: full, cut: cut }; return L[cache];
  }
  function drawLayer(g, L, preview) {
    if (!L.vis) return; g.save(); g.globalAlpha = L.op; g.translate(L.x, L.y); g.rotate(L.rot || 0);
    var w = L.w, h = L.h;
    if (L.type === 'img') { var P = procOf(L, preview);
      if (L.mask && L.bgfx) { var fx = L.bgfx;
        if (fx.t === 'blur') { var bk = preview ? '_bp' : '_bf'; if (!L[bk] || L[bk].k !== P.k + fx.r) L[bk] = { k: P.k + fx.r, c: blurCanvas(P.img, Math.max(2, Math.round(fx.r * P.img.width / 1000))) }; g.drawImage(L[bk].c, -w / 2, -h / 2, w, h); }
        else if (fx.t === 'color') { g.fillStyle = fx.c1; g.fillRect(-w / 2, -h / 2, w, h); }
        else if (fx.t === 'grad') { var gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gr.addColorStop(0, fx.c1); gr.addColorStop(1, fx.c2); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h); } }
      g.drawImage(L.mask ? P.cut : P.img, -w / 2, -h / 2, w, h);
      if (L.frame) { g.strokeStyle = L.frame.c; g.lineWidth = L.frame.w; g.strokeRect(-w / 2 + L.frame.w / 2, -h / 2 + L.frame.w / 2, w - L.frame.w, h - L.frame.w); } }
    else if (L.type === 'text') { var fs = L.size, lines = String(L.text || '').split('\n'); g.font = (L.italic ? 'italic ' : '') + (L.bold ? '800 ' : '500 ') + fs + 'px ' + L.font; g.textAlign = 'center'; g.textBaseline = 'middle';
      var lh = fs * 1.18, y0 = -(lines.length - 1) * lh / 2;
      if (L.bgc) { var mw = 0; lines.forEach(function (l) { mw = Math.max(mw, g.measureText(l).width); }); g.fillStyle = L.bgc; rrect(g, -mw / 2 - fs * .4, y0 - lh / 2 - fs * .15, mw + fs * .8, lines.length * lh + fs * .3, fs * .3); g.fill(); }
      if (L.shadow) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = fs * .25; g.shadowOffsetY = fs * .08; }
      lines.forEach(function (l, i) { if (L.sw) { g.lineWidth = L.sw; g.strokeStyle = L.sc; g.lineJoin = 'round'; g.strokeText(l, 0, y0 + i * lh); } g.fillStyle = L.color; g.fillText(l, 0, y0 + i * lh); }); }
    else if (L.type === 'rect' || L.type === 'ellipse') { g.lineWidth = L.lw; g.strokeStyle = L.color; if (L.fill) { g.fillStyle = L.fill; }
      g.beginPath(); if (L.type === 'rect') rrect(g, -w / 2, -h / 2, w, h, L.rad || 0); else g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); if (L.fill) g.fill(); if (L.lw) g.stroke(); }
    else if (L.type === 'arrow') { var lw = L.lw, x1 = -w / 2, x2 = w / 2, hs = Math.max(lw * 3, 18); g.strokeStyle = g.fillStyle = L.color; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, 0); g.lineTo(x2 - hs * .8, 0); g.stroke();
      g.beginPath(); g.moveTo(x2, 0); g.lineTo(x2 - hs, -hs * .6); g.lineTo(x2 - hs, hs * .6); g.closePath(); g.fill(); }
    g.restore();
  }
  function rrect(g, x, y, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function renderDoc(D, g, preview, opts) {
    opts = opts || {}; g.save(); g.clearRect(0, 0, D.w, D.h);
    if (D.bg === 'checker' && !opts.export) { var s = Math.max(10, D.w / 40); for (var y = 0; y < D.h; y += s) for (var x = 0; x < D.w; x += s) { g.fillStyle = ((x / s + y / s) % 2) ? '#e9e9ee' : '#ffffff'; g.fillRect(x, y, s, s); } }
    else if (D.bg && D.bg !== 'checker') { g.fillStyle = D.bg; g.fillRect(0, 0, D.w, D.h); }
    D.layers.forEach(function (L) { drawLayer(g, L, preview); }); g.restore();
  }
  function exportCanvas(D, type) { var c = mk(D.w, D.h), g = c.getContext('2d'); if (type !== 'image/png' && (!D.bg || D.bg === 'checker')) { g.fillStyle = '#fff'; g.fillRect(0, 0, D.w, D.h); } renderDoc(D, g, false, { export: true }); return c; }
  function cloneDoc(D) { return { w: D.w, h: D.h, bg: D.bg, sel: D.sel, layers: D.layers.map(function (L) { var o = {}; for (var k in L) if (k[0] !== '_') o[k] = L[k]; o.adj = Object.assign({}, L.adj || {}); if (L.bgfx) o.bgfx = Object.assign({}, L.bgfx); if (L.frame) o.frame = Object.assign({}, L.frame); return o; }) }; }

  /* =================== INTERFACE =================== */
  var CSS = '.bph{position:fixed;inset:0;z-index:2147483100;background:#0f0d18;color:#eee;display:flex;flex-direction:column;font-family:"Hanken Grotesk",system-ui,sans-serif;overscroll-behavior:contain}'
    + '.bph *{box-sizing:border-box}.bph button{font-family:inherit}'
    + '.bph-top{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.08);flex:none}'
    + '.bph-top b{flex:1;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.bph-ib{min-width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font-size:1.05rem;cursor:pointer;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:background .15s,border-color .15s}'
    + '.bph-ib:hover{background:rgba(255,255,255,.12)}.bph-ib:disabled{opacity:.35;cursor:default}.bph-ib.on{background:#6c5ce7;border-color:#6c5ce7}.bph-ib.go{background:linear-gradient(135deg,#6c5ce7,#4b3fa7);border:0;font-weight:800;font-size:.92rem}'
    + '.bph-ib small{font-size:.8rem;font-weight:700}'
    + '.bph-stage{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none;background:radial-gradient(circle at 50% 40%,#1d1a2e,#0f0d18)}'
    + '.bph-stage canvas{position:absolute;box-shadow:0 12px 40px rgba(0,0,0,.5)}'
    + '.bph-empty{text-align:center;padding:24px;max-width:420px}.bph-empty p{color:#aaa;line-height:1.5}'
    + '.bph-tabs{display:flex;gap:4px;overflow-x:auto;padding:8px 10px 6px;border-top:1px solid rgba(255,255,255,.08);flex:none;scrollbar-width:none}.bph-tabs::-webkit-scrollbar{display:none}'
    + '.bph-tab{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:64px;padding:7px 8px;border-radius:12px;border:0;background:none;color:#bbb;cursor:pointer;font-size:.72rem;font-weight:700}'
    + '.bph-tab i{font-style:normal;font-size:1.2rem}.bph-tab.on{background:rgba(108,92,231,.22);color:#fff}'
    + '.bph-pan{flex:none;max-height:38vh;overflow-y:auto;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:#151224}'
    + '.bph-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}.bph-row:last-child{margin-bottom:0}'
    + '.bph-chip{min-height:40px;padding:8px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#eee;cursor:pointer;font-size:.86rem;font-weight:700}'
    + '.bph-chip.on{border-color:#a99bff;background:rgba(108,92,231,.25);color:#fff}.bph-chip:disabled{opacity:.4}'
    + '.bph-sl{display:grid;grid-template-columns:96px 1fr 38px;gap:10px;align-items:center;font-size:.84rem;margin:0 0 6px}.bph-sl input{width:100%;accent-color:#8b7bff;height:28px}.bph-sl output{text-align:right;color:#aaa;font-variant-numeric:tabular-nums}'
    + '.bph-note{font-size:.8rem;color:#a9a3c8;line-height:1.45;margin:0 0 8px}'
    + '.bph-in{flex:1;min-width:0;min-height:42px;padding:9px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.3);color:#fff;font:inherit;font-size:16px}'
    + '.bph-col{width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.2);padding:3px;background:none;cursor:pointer}'
    + '.bph-filt{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.bph-filt button{flex:none;width:76px;border:2px solid transparent;border-radius:12px;background:none;color:#ccc;font-size:.72rem;font-weight:700;padding:0 0 4px;cursor:pointer}'
    + '.bph-filt button.on{border-color:#8b7bff;color:#fff}.bph-filt canvas{display:block;width:72px;height:72px;border-radius:10px;margin-bottom:3px;object-fit:cover}'
    + '.bph-layers{display:grid;gap:6px}.bph-ly{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid transparent;cursor:pointer;font-size:.85rem}.bph-ly.on{border-color:#8b7bff}.bph-ly span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bph-ly button{min-width:36px;height:36px;border:0;border-radius:9px;background:rgba(255,255,255,.08);color:#fff;cursor:pointer}'
    + '.bph-ba{position:absolute;top:0;bottom:0;width:3px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.3);pointer-events:none}.bph-ba::after{content:"⇆";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;background:#fff;color:#333;display:grid;place-items:center;font-weight:900}'
    + '.bph-tagA,.bph-tagB{position:absolute;top:10px;padding:4px 9px;border-radius:8px;background:rgba(0,0,0,.6);font-size:.72rem;font-weight:800;pointer-events:none}.bph-tagA{left:10px}.bph-tagB{right:10px}'
    + '.bph-busy{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,8,20,.55);font-weight:800;z-index:5}.bph-busy[hidden]{display:none}'
    + '.bph-toast{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(20,16,40,.92);border:1px solid rgba(255,255,255,.15);padding:9px 14px;border-radius:12px;font-size:.85rem;z-index:6;max-width:90%;text-align:center}'
    + '@media(max-width:560px){.bph-top b{font-size:.9rem}.bph-ib{min-width:40px;height:40px;padding:0 8px}.bph-ib .lab{display:none}.bph-sl{grid-template-columns:82px 1fr 34px}}';
  function css() { if (document.getElementById('bphCss')) return; var s = document.createElement('style'); s.id = 'bphCss'; s.textContent = CSS; document.head.appendChild(s); }

  var TABS = [['auto', '🪄', 'Auto'], ['regl', '🎚️', 'Réglages'], ['filt', '🎨', 'Filtres'], ['fond', '✂️', 'Fond'], ['scan', '📄', 'Scanner'], ['gomme', '🧽', 'Gomme'], ['ia', '✨', 'Consigne IA'], ['crop', '⬚', 'Recadrer'], ['calq', '🧩', 'Calques'], ['export', '⬇️', 'Exporter']];

  function open(opts) {
    opts = opts || {}; css();
    var root = document.createElement('div'); root.className = 'bph'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.innerHTML = '<div class="bph-top"><button class="bph-ib" data-a="close" aria-label="Fermer">✕</button><b>🖼️ ' + esc(opts.title || 'Studio photo') + '</b>'
      + '<button class="bph-ib" data-a="undo" title="Annuler" aria-label="Annuler">↶</button><button class="bph-ib" data-a="redo" title="Rétablir" aria-label="Rétablir">↷</button>'
      + '<button class="bph-ib" data-a="ba" title="Comparer avant / après">◐<span class="lab"><small>Avant/Après</small></span></button>'
      + (opts.onDone ? '<button class="bph-ib go" data-a="done">✓ Utiliser</button>' : '<button class="bph-ib go" data-a="dl">⬇ <span class="lab">Télécharger</span></button>') + '</div>'
      + '<div class="bph-stage"><div class="bph-empty"><div style="font-size:2.4rem">🖼️</div><h3>Ouvre une photo</h3><p>Portrait, objet, paysage, affiche, cahier ou document : améliore-la, change le fond, efface un détail, ajoute du texte… tout reste sur ton appareil.</p><button class="bph-ib go" data-a="pick" style="margin:6px auto 0">📂 Choisir une photo</button></div>'
      + '<div class="bph-busy" hidden>⏳ Traitement…</div></div>'
      + '<div class="bph-tabs" role="tablist">' + TABS.map(function (t, i) { return '<button class="bph-tab' + (i ? '' : ' on') + '" data-t="' + t[0] + '" role="tab"><i>' + t[1] + '</i>' + t[2] + '</button>'; }).join('') + '</div>'
      + '<div class="bph-pan"></div><input type="file" accept="image/*" hidden class="bph-file"><input type="file" accept="image/*" hidden class="bph-file2">';
    document.body.appendChild(root); var prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var $ = function (s) { return root.querySelector(s); }, stage = $('.bph-stage'), pan = $('.bph-pan'), busyEl = $('.bph-busy');
    var view = mk(10, 10); view.style.touchAction = 'none'; var vg = view.getContext('2d');
    var D = null, hist = [], fut = [], tab = 'auto', ORIG = null, ba = false, baX = .5, mode = null, brush = { r: 30, keep: true }, strokes = null, cropR = null, cropRatio = null, k = 1, ox = 0, oy = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    function toast(t) { var e = document.createElement('div'); e.className = 'bph-toast'; e.textContent = t; stage.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
    function busy(on) { busyEl.hidden = !on; }
    async function work(fn) { busy(true); await new Promise(function (r) { setTimeout(r, 30); }); try { await fn(); } catch (e) { toast('Opération impossible : ' + (e && e.message || 'erreur')); } busy(false); }
    function sel() { return D && D.layers.filter(function (L) { return L.id === D.sel; })[0]; }
    function selImg() { var L = sel(); if (L && L.type === 'img') return L; if (!D) return null; for (var i = D.layers.length - 1; i >= 0; i--) if (D.layers[i].type === 'img') return D.layers[i]; return null; }
    function commit() { if (!D) return; hist.push(cloneDoc(D)); if (hist.length > 30) hist.shift(); fut = []; updBtns(); }
    function updBtns() { $('[data-a="undo"]').disabled = !hist.length; $('[data-a="redo"]').disabled = !fut.length; }
    function undo() { if (!hist.length) return; fut.push(cloneDoc(D)); D = hist.pop(); layout(); draw(); panel(); updBtns(); }
    function redo() { if (!fut.length) return; hist.push(cloneDoc(D)); D = fut.pop(); layout(); draw(); panel(); updBtns(); }
    /* ---------- mise en page de la zone de travail ---------- */
    function layout() { if (!D) return; var r = stage.getBoundingClientRect(), pad = 16; k = Math.min((r.width - pad * 2) / D.w, (r.height - pad * 2) / D.h); var cw = D.w * k, ch = D.h * k; ox = (r.width - cw) / 2; oy = (r.height - ch) / 2;
      view.width = Math.round(cw * dpr); view.height = Math.round(ch * dpr); view.style.width = cw + 'px'; view.style.height = ch + 'px'; view.style.left = ox + 'px'; view.style.top = oy + 'px'; }
    function draw() {
      if (!D) return; vg.setTransform(view.width / D.w, 0, 0, view.height / D.h, 0, 0); renderDoc(D, vg, true);
      if (ba && ORIG) { vg.save(); vg.beginPath(); vg.rect(0, 0, D.w * baX, D.h); vg.clip(); vg.clearRect(0, 0, D.w * baX, D.h); vg.drawImage(ORIG, 0, 0, D.w, D.h); vg.restore(); }
      var L = sel(); if (L && !ba && mode !== 'brush' && mode !== 'erase' && tab !== 'crop') { vg.save(); vg.translate(L.x, L.y); vg.rotate(L.rot || 0); var s = 1 / k; vg.strokeStyle = '#8b7bff'; vg.lineWidth = 2 * s; vg.setLineDash([6 * s, 4 * s]); vg.strokeRect(-L.w / 2, -L.h / 2, L.w, L.h); vg.setLineDash([]);
        vg.fillStyle = '#fff'; vg.strokeStyle = '#6c5ce7'; [[L.w / 2, L.h / 2]].forEach(function (p) { vg.beginPath(); vg.arc(p[0], p[1], 11 * s, 0, 7); vg.fill(); vg.stroke(); }); vg.beginPath(); vg.moveTo(0, -L.h / 2); vg.lineTo(0, -L.h / 2 - 30 * s); vg.stroke(); vg.beginPath(); vg.arc(0, -L.h / 2 - 30 * s, 10 * s, 0, 7); vg.fill(); vg.stroke(); vg.restore(); }
      if (strokes && (mode === 'brush' || mode === 'erase')) { vg.save(); vg.globalAlpha = .45; vg.drawImage(strokes.c, 0, 0, D.w, D.h); vg.restore(); }
      if (tab === 'crop' && cropR) { vg.save(); vg.fillStyle = 'rgba(0,0,0,.5)'; vg.beginPath(); vg.rect(0, 0, D.w, D.h); vg.rect(cropR.x, cropR.y, cropR.w, cropR.h); vg.fill('evenodd'); vg.strokeStyle = '#fff'; vg.lineWidth = 2 / k; vg.strokeRect(cropR.x, cropR.y, cropR.w, cropR.h);
        vg.strokeStyle = 'rgba(255,255,255,.4)'; for (var q = 1; q < 3; q++) { vg.beginPath(); vg.moveTo(cropR.x + cropR.w * q / 3, cropR.y); vg.lineTo(cropR.x + cropR.w * q / 3, cropR.y + cropR.h); vg.moveTo(cropR.x, cropR.y + cropR.h * q / 3); vg.lineTo(cropR.x + cropR.w, cropR.y + cropR.h * q / 3); vg.stroke(); }
        vg.fillStyle = '#fff'; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (c) { vg.beginPath(); vg.arc(cropR.x + cropR.w * c[0], cropR.y + cropR.h * c[1], 12 / k, 0, 7); vg.fill(); }); vg.restore(); }
      var bb = stage.querySelector('.bph-ba'); if (ba) { if (!bb) { bb = document.createElement('div'); bb.className = 'bph-ba'; stage.appendChild(bb); var ta = document.createElement('div'); ta.className = 'bph-tagA'; ta.textContent = 'Avant'; var tb = document.createElement('div'); tb.className = 'bph-tagB'; tb.textContent = 'Après'; stage.appendChild(ta); stage.appendChild(tb); } bb.style.left = (ox + D.w * k * baX - 1.5) + 'px'; }
      else stage.querySelectorAll('.bph-ba,.bph-tagA,.bph-tagB').forEach(function (e) { e.remove(); });
    }
    async function start(src) {
      var c = await toCanvas(src); D = { w: c.width, h: c.height, bg: 'checker', layers: [], sel: null }; var L = layerImg(c, D.w, D.h); D.layers.push(L); D.sel = L.id;
      ORIG = copyC(c); hist = []; fut = []; updBtns(); var e = stage.querySelector('.bph-empty'); if (e) e.remove(); if (!view.parentNode) stage.insertBefore(view, busyEl); layout(); draw(); panel();
    }
    /* ---------- pointeur : sélectionner, déplacer, agrandir, tourner, pinceaux, recadrage ---------- */
    function docPt(e) { var r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * D.w, y: (e.clientY - r.top) / r.height * D.h }; }
    function local(L, p) { var dx = p.x - L.x, dy = p.y - L.y, c = Math.cos(-(L.rot || 0)), s = Math.sin(-(L.rot || 0)); return { x: dx * c - dy * s, y: dx * s + dy * c }; }
    function hitL(p) { for (var i = D.layers.length - 1; i >= 0; i--) { var L = D.layers[i]; if (!L.vis) continue; var q = local(L, p); if (Math.abs(q.x) <= L.w / 2 && Math.abs(q.y) <= L.h / 2) return L; } return null; }
    var drag = null, pts = {};
    view.addEventListener('pointerdown', function (e) { if (!D) return; view.setPointerCapture(e.pointerId); pts[e.pointerId] = docPt(e); var p = pts[e.pointerId];
      if (ba) { drag = { t: 'ba' }; baX = clamp(p.x / D.w, 0, 1); draw(); return; }
      if (mode === 'brush' || mode === 'erase') { if (!strokes) { var L0 = selImg(); if (!L0) return; strokes = { L: L0, c: mk(D.w, D.h) }; } drag = { t: 'paint', last: p }; paint(p, p); draw(); return; }
      if (tab === 'crop' && cropR) { var hs = 22 / k, cs = [[0, 0], [1, 0], [0, 1], [1, 1]], hi = -1; cs.forEach(function (c, i) { if (Math.hypot(p.x - (cropR.x + cropR.w * c[0]), p.y - (cropR.y + cropR.h * c[1])) < hs) hi = i; });
        drag = hi >= 0 ? { t: 'crop', c: cs[hi], r0: Object.assign({}, cropR) } : (p.x > cropR.x && p.x < cropR.x + cropR.w && p.y > cropR.y && p.y < cropR.y + cropR.h ? { t: 'cmove', p0: p, r0: Object.assign({}, cropR) } : null); return; }
      var L = sel();
      if (L) { var q = local(L, p), s = 1 / k; if (Math.hypot(q.x - L.w / 2, q.y - L.h / 2) < 22 * s) { drag = { t: 'scale', L: L, d0: Math.hypot(p.x - L.x, p.y - L.y), w0: L.w, h0: L.h, sz0: L.size, moved: false, snap: cloneDoc(D) }; return; }
        if (Math.hypot(q.x, q.y + L.h / 2 + 30 * s) < 22 * s) { drag = { t: 'rot', L: L, moved: false, snap: cloneDoc(D) }; return; } }
      var H = hitL(p); if (H) { D.sel = H.id; drag = { t: 'move', L: H, p0: p, x0: H.x, y0: H.y, moved: false }; draw(); if (tab === 'calq') panel(); } else { D.sel = null; draw(); }
      if (drag && drag.L) drag.snap = cloneDoc(D); });
    view.addEventListener('pointermove', function (e) { if (!D || !drag) return; var prev = pts[e.pointerId]; pts[e.pointerId] = docPt(e); var p = pts[e.pointerId], ids = Object.keys(pts);
      if (drag.t === 'ba') { baX = clamp(p.x / D.w, 0, 1); draw(); return; }
      if (drag.t === 'paint') { paint(drag.last, p); drag.last = p; draw(); return; }
      if (drag.t === 'crop') { var r = drag.r0, c = drag.c, x0 = c[0] ? r.x : r.x + r.w, y0 = c[1] ? r.y : r.y + r.h, nx = clamp(p.x, 0, D.w), ny = clamp(p.y, 0, D.h), w = Math.abs(nx - x0), h = Math.abs(ny - y0);
        if (cropRatio) { h = w / cropRatio; if (y0 + (c[1] ? h : -h) > D.h || y0 + (c[1] ? h : -h) < 0) { h = c[1] ? D.h - y0 : y0; w = h * cropRatio; } }
        cropR = { x: c[0] ? x0 : x0 - w, y: c[1] ? y0 : y0 - h, w: Math.max(20, w), h: Math.max(20, h) }; draw(); return; }
      if (drag.t === 'cmove') { var r2 = drag.r0; cropR.x = clamp(r2.x + p.x - drag.p0.x, 0, D.w - r2.w); cropR.y = clamp(r2.y + p.y - drag.p0.y, 0, D.h - r2.h); draw(); return; }
      var L = drag.L; drag.moved = true;
      if (ids.length === 2 && drag.t === 'move') { var a = pts[ids[0]], b = pts[ids[1]], dd = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x);   /* deux doigts : pincer / tourner */
        if (!drag.pd) { drag.pd = dd; drag.pa = an; drag.w0 = L.w; drag.h0 = L.h; drag.r0 = L.rot || 0; drag.sz0 = L.size; } var f = dd / drag.pd; L.w = drag.w0 * f; L.h = drag.h0 * f; if (L.type === 'text') L.size = drag.sz0 * f; L.rot = drag.r0 + an - drag.pa; draw(); return; }
      if (drag.t === 'move') { L.x = drag.x0 + p.x - drag.p0.x; L.y = drag.y0 + p.y - drag.p0.y; }
      else if (drag.t === 'scale') { var f2 = Math.max(.05, Math.hypot(p.x - L.x, p.y - L.y) / Math.max(1, drag.d0)); L.w = drag.w0 * f2; L.h = drag.h0 * f2; if (L.type === 'text') L.size = drag.sz0 * f2; }
      else if (drag.t === 'rot') { L.rot = Math.atan2(p.y - L.y, p.x - L.x) + Math.PI / 2; if (Math.abs(L.rot % (Math.PI / 2)) < .06) L.rot = Math.round(L.rot / (Math.PI / 2)) * (Math.PI / 2); }
      draw(); });
    function endPtr(e) { delete pts[e.pointerId]; if (!drag) return; if (drag.t === 'paint') { drag = null; panel(); return; } if (drag.moved && drag.L && drag.snap) { hist.push(drag.snap); drag.snap = null; fut = []; updBtns(); } if (!Object.keys(pts).length) drag = null; }
    view.addEventListener('pointerup', endPtr); view.addEventListener('pointercancel', endPtr);
    function paint(a, b) { var L = strokes.L, g = strokes.c.getContext('2d'); g.strokeStyle = mode === 'erase' ? '#ff4d6d' : brush.keep ? '#3ddc84' : '#ff4d6d'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = brush.r * 2 * (D.w / 1000); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + .01, b.y); g.stroke(); }
    /* traits du pinceau (en coordonnées du document) → masque dans les coordonnées de la photo */
    function strokesToLayer(L) { var c = mk(L.src.width, L.src.height), g = c.getContext('2d'); g.save(); g.scale(L.src.width / L.w, L.src.height / L.h); g.translate(L.w / 2, L.h / 2); g.rotate(-(L.rot || 0)); g.translate(-L.x, -L.y); g.drawImage(strokes.c, 0, 0); g.restore(); return c; }
    window.addEventListener('resize', onRs); function onRs() { layout(); draw(); }

    /* ---------- panneaux ---------- */
    function slider(lab, key, min, max, val) { return '<label class="bph-sl"><span>' + lab + '</span><input type="range" data-adj="' + key + '" min="' + min + '" max="' + max + '" value="' + val + '"><output>' + val + '</output></label>'; }
    function panel() {
      root.querySelectorAll('.bph-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
      if (!D) { pan.innerHTML = '<p class="bph-note">Ouvre une photo pour commencer.</p>'; return; }
      var L = selImg(), S = sel(), h = '';
      if (tab === 'auto') h = '<p class="bph-note">Un clic : balance des blancs, exposition, contraste, netteté et réduction du bruit, réglés automatiquement pour ta photo.</p><div class="bph-row"><button class="bph-chip on" data-do="auto">🪄 Améliorer automatiquement</button><button class="bph-chip" data-do="reset">↺ Revenir à l’original</button></div>';
      else if (tab === 'regl') { var A = (L && L.adj) || {}; h = !L ? '<p class="bph-note">Sélectionne une photo.</p>' : slider('Luminosité', 'b', -60, 60, A.b || 0) + slider('Contraste', 'c', -60, 60, A.c || 0) + slider('Saturation', 's', -100, 80, A.s || 0) + slider('Chaleur', 't', -50, 50, A.t || 0) + slider('Netteté', 'sh', 0, 100, A.sh || 0) + slider('Vignette', 'v', 0, 80, A.v || 0)
        + '<div class="bph-row"><button class="bph-chip" data-do="rotl">⟲ 90°</button><button class="bph-chip" data-do="rotr">⟳ 90°</button><button class="bph-chip" data-do="flip">⇋ Miroir</button></div>'; }
      else if (tab === 'filt') h = !L ? '<p class="bph-note">Sélectionne une photo.</p>' : '<div class="bph-filt">' + Object.keys(FILTERS).map(function (f) { return '<button data-filt="' + f + '"' + (L.filter === f ? ' class="on"' : '') + '><canvas width="72" height="72" data-fp="' + f + '"></canvas>' + FILTERS[f] + '</button>'; }).join('') + '</div>';
      else if (tab === 'fond') h = !L ? '<p class="bph-note">Sélectionne une photo.</p>' : '<p class="bph-note">Brio isole le sujet en analysant les couleurs du fond (idéal : fond assez uni — mur, ciel, table, feuille). Affine ensuite au pinceau.</p>'
        + '<div class="bph-row"><button class="bph-chip on" data-do="cut">✂️ Détourer le sujet</button>' + (L.mask ? '<button class="bph-chip" data-do="uncut">↺ Annuler le détourage</button>' : '') + '</div>'
        + '<label class="bph-sl"><span>Sensibilité</span><input type="range" data-tol min="8" max="60" value="' + (L._tol || 24) + '"><output>' + (L._tol || 24) + '</output></label>'
        + (L.mask ? '<div class="bph-row"><span class="bph-note" style="margin:0">Nouveau fond :</span><button class="bph-chip' + (!L.bgfx ? ' on' : '') + '" data-bgfx="none">Transparent</button><button class="bph-chip' + (L.bgfx && L.bgfx.t === 'color' ? ' on' : '') + '" data-bgfx="color">Uni</button><button class="bph-chip' + (L.bgfx && L.bgfx.t === 'grad' ? ' on' : '') + '" data-bgfx="grad">Dégradé</button><button class="bph-chip' + (L.bgfx && L.bgfx.t === 'blur' ? ' on' : '') + '" data-bgfx="blur">Flou portrait</button><button class="bph-chip" data-do="bgimg">🖼️ Image…</button></div>'
          + (L.bgfx && (L.bgfx.t === 'color' || L.bgfx.t === 'grad') ? '<div class="bph-row"><input type="color" class="bph-col" data-c="c1" value="' + L.bgfx.c1 + '">' + (L.bgfx.t === 'grad' ? '<input type="color" class="bph-col" data-c="c2" value="' + L.bgfx.c2 + '">' : '') + '</div>' : '')
          + (L.bgfx && L.bgfx.t === 'blur' ? '<label class="bph-sl"><span>Flou</span><input type="range" data-blur min="2" max="40" value="' + L.bgfx.r + '"><output>' + L.bgfx.r + '</output></label>' : '')
          + '<div class="bph-row"><button class="bph-chip' + (mode === 'brush' && brush.keep ? ' on' : '') + '" data-brush="keep">🖌️ Garder</button><button class="bph-chip' + (mode === 'brush' && !brush.keep ? ' on' : '') + '" data-brush="del">🧹 Effacer</button>' + (mode === 'brush' ? '<button class="bph-chip on" data-do="brushok">✓ Appliquer le pinceau</button>' : '') + '</div>' : '');
      else if (tab === 'scan') h = '<p class="bph-note">Pour une feuille d’exercice, un cours ou un cahier photographié : détection de la page, redressement de la perspective, papier blanchi, écriture renforcée.</p><div class="bph-row"><button class="bph-chip on" data-do="scan">📄 Scanner le document</button><button class="bph-chip" data-do="scanman">✋ Ajuster les 4 coins</button><button class="bph-chip" data-do="whiten">✨ Blanchir le papier</button></div>';
      else if (tab === 'gomme') h = '<p class="bph-note">Passe le doigt sur l’élément à faire disparaître (passant, tache, reflet, objet), puis « Effacer » : Brio reconstruit le fond autour.</p><label class="bph-sl"><span>Taille</span><input type="range" data-br min="6" max="90" value="' + brush.r + '"><output>' + brush.r + '</output></label><div class="bph-row"><button class="bph-chip' + (mode === 'erase' ? ' on' : '') + '" data-do="erasemode">🧽 Marquer</button><button class="bph-chip" data-do="eraseok"' + (strokes ? '' : ' disabled') + '>✓ Effacer</button><button class="bph-chip" data-do="erasecancel"' + (strokes ? '' : ' disabled') + '>Annuler la zone</button></div>';
      else if (tab === 'ia') h = '<p class="bph-note">Écris ce que tu veux, en français : « plus lumineuse et plus chaude », « noir et blanc avec un titre Révision en haut », « fond flou », « format carré », « ajoute une flèche rouge ». Brio traduit ta consigne en retouches.</p><div class="bph-row"><input class="bph-in" data-prompt placeholder="Ta consigne…" maxlength="300"><button class="bph-chip on" data-do="prompt">✨ Appliquer</button></div><div class="bph-row">' + ['Plus lumineuse et nette', 'Style rétro chaud', 'Noir et blanc contrasté', 'Fond flou portrait', 'Format story 9:16'].map(function (x) { return '<button class="bph-chip" data-ex="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
      else if (tab === 'crop') h = '<div class="bph-row">' + [['libre', 'Libre'], ['1:1', '1:1'], ['4:5', '4:5'], ['16:9', '16:9'], ['9:16', '9:16']].map(function (r) { return '<button class="bph-chip' + ((cropRatio ? String(cropRatio) : 'libre') === String(ratioOf(r[0]) || 'libre') ? ' on' : '') + '" data-ratio="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div><div class="bph-row"><button class="bph-chip on" data-do="cropok">✓ Recadrer</button><button class="bph-chip" data-do="cropno">Annuler</button></div><p class="bph-note">Fais glisser les coins ou le cadre.</p>';
      else if (tab === 'calq') { h = '<div class="bph-row"><button class="bph-chip" data-do="addimg">🖼️ Photo</button><button class="bph-chip" data-do="addtext">🔤 Texte</button><button class="bph-chip" data-do="addrect">▭ Rectangle</button><button class="bph-chip" data-do="addell">◯ Cercle</button><button class="bph-chip" data-do="addarrow">➜ Flèche</button><button class="bph-chip" data-do="frame">🖼 Cadre</button></div>';
        if (S && S.type === 'text') h += '<div class="bph-row"><input class="bph-in" data-tx value="' + esc(S.text) + '"></div><div class="bph-row">' + [['Hanken Grotesk, sans-serif', 'Moderne'], ['Newsreader, Georgia, serif', 'Élégante'], ['"Comic Sans MS", "Chalkboard SE", cursive', 'Manuscrite'], ['Impact, "Arial Black", sans-serif', 'Affiche'], ['"JetBrains Mono", monospace', 'Machine']].map(function (f) { return '<button class="bph-chip' + (S.font === f[0] ? ' on' : '') + '" data-font="' + esc(f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div><div class="bph-row"><input type="color" class="bph-col" data-tc value="' + S.color + '" title="Couleur"><input type="color" class="bph-col" data-sc value="' + (S.sc || '#000000') + '" title="Contour"><button class="bph-chip' + (S.bold ? ' on' : '') + '" data-tog="bold">Gras</button><button class="bph-chip' + (S.italic ? ' on' : '') + '" data-tog="italic">Italique</button><button class="bph-chip' + (S.shadow ? ' on' : '') + '" data-tog="shadow">Ombre</button><button class="bph-chip' + (S.sw ? ' on' : '') + '" data-tog="sw">Contour</button><button class="bph-chip' + (S.bgc ? ' on' : '') + '" data-tog="bgc">Étiquette</button></div>';
        else if (S && S.type !== 'img') h += '<div class="bph-row"><input type="color" class="bph-col" data-tc value="' + S.color + '" title="Couleur"><label class="bph-sl" style="flex:1;margin:0"><span>Épaisseur</span><input type="range" data-lw min="0" max="40" value="' + S.lw + '"><output>' + S.lw + '</output></label>' + (S.type !== 'arrow' ? '<button class="bph-chip' + (S.fill ? ' on' : '') + '" data-tog="fill">Rempli</button>' : '') + '</div>';
        if (S) h += '<label class="bph-sl"><span>Opacité</span><input type="range" data-op min="10" max="100" value="' + Math.round(S.op * 100) + '"><output>' + Math.round(S.op * 100) + '</output></label>';
        h += '<div class="bph-layers">' + D.layers.slice().reverse().map(function (Ly) { return '<div class="bph-ly' + (Ly.id === D.sel ? ' on' : '') + '" data-ly="' + Ly.id + '"><span>' + ({ img: '🖼️ ', text: '🔤 ', rect: '▭ ', ellipse: '◯ ', arrow: '➜ ' }[Ly.type] || '') + esc(Ly.type === 'text' ? Ly.text : Ly.name || Ly.type) + '</span><button data-lyup="' + Ly.id + '" title="Monter">▲</button><button data-lydn="' + Ly.id + '" title="Descendre">▼</button><button data-lyvis="' + Ly.id + '" title="Afficher / masquer">' + (Ly.vis ? '👁' : '◌') + '</button><button data-lydel="' + Ly.id + '" title="Supprimer">🗑</button></div>'; }).join('') + '</div>'; }
      else if (tab === 'export') h = '<p class="bph-note">Image finale ' + D.w + ' × ' + D.h + ' px.</p><div class="bph-row"><button class="bph-chip on" data-exp="image/png">PNG (transparence)</button><button class="bph-chip" data-exp="image/jpeg">JPG</button><button class="bph-chip" data-exp="image/webp">WebP</button>' + (navigator.share ? '<button class="bph-chip" data-do="share">📤 Partager</button>' : '') + '</div><label class="bph-sl"><span>Qualité</span><input type="range" data-q min="50" max="100" value="92"><output>92</output></label>';
      pan.innerHTML = h; wire();
      if (tab === 'filt' && L) setTimeout(function () { var th = scaled(L.src, 160); pan.querySelectorAll('[data-fp]').forEach(function (cv) { var a = adjusted(th, {}, cv.getAttribute('data-fp')), g = cv.getContext('2d'), s = Math.min(a.width, a.height); g.drawImage(a, (a.width - s) / 2, (a.height - s) / 2, s, s, 0, 0, 72, 72); }); }, 20);
      if (tab === 'crop' && !cropR) { cropR = { x: 0, y: 0, w: D.w, h: D.h }; draw(); }
    }
    function ratioOf(r) { if (r === 'libre') return null; var m = r.split(':'); return (+m[0]) / (+m[1]); }
    function setCropRatio(r) { cropRatio = ratioOf(r); if (!cropRatio) { cropR = { x: 0, y: 0, w: D.w, h: D.h }; return; } var w = D.w, h = w / cropRatio; if (h > D.h) { h = D.h; w = h * cropRatio; } cropR = { x: (D.w - w) / 2, y: (D.h - h) / 2, w: w, h: h }; }
    function applyCrop() { if (!cropR) return; commit(); var r = cropR; D.layers.forEach(function (L) { L.x -= r.x; L.y -= r.y; }); D.w = Math.round(r.w); D.h = Math.round(r.h); cropR = null; layout(); draw(); }
    function textLayer(t) { return { id: nid(), type: 'text', name: 'Texte', text: t || 'Ton texte', font: 'Hanken Grotesk, sans-serif', size: Math.round(D.w / 12), color: '#ffffff', sc: '#000000', sw: Math.max(2, Math.round(D.w / 300)), shadow: true, bold: true, x: D.w / 2, y: D.h * .14, w: D.w * .8, h: D.w / 9, rot: 0, op: 1, vis: true }; }
    function fitText(L) { var g = mk(1, 1).getContext('2d'); g.font = (L.bold ? '800 ' : '500 ') + L.size + 'px ' + L.font; var lines = String(L.text).split('\n'), mw = 0; lines.forEach(function (l) { mw = Math.max(mw, g.measureText(l).width); }); L.w = mw + L.size * .9; L.h = lines.length * L.size * 1.18 + L.size * .4; }
    function shapeLayer(t) { var s = Math.min(D.w, D.h) * .3; return { id: nid(), type: t, name: { rect: 'Rectangle', ellipse: 'Cercle', arrow: 'Flèche' }[t], color: '#ff3b5c', fill: '', lw: Math.max(4, Math.round(D.w / 200)), x: D.w / 2, y: D.h / 2, w: t === 'arrow' ? s * 1.3 : s, h: t === 'arrow' ? Math.max(30, s * .25) : s * (t === 'rect' ? .7 : 1), rot: 0, op: 1, vis: true, rad: Math.round(s * .06) }; }
    function wire() {
      pan.querySelectorAll('[data-do]').forEach(function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-do')); }); });
      pan.querySelectorAll('[data-adj]').forEach(function (r) { var L = selImg(), snap = null; r.addEventListener('pointerdown', function () { snap = cloneDoc(D); });
        r.addEventListener('input', function () { r.nextElementSibling.textContent = r.value; L.adj[r.getAttribute('data-adj')] = +r.value; draw(); });
        r.addEventListener('change', function () { hist.push(snap || cloneDoc(D)); fut = []; updBtns(); }); });
      pan.querySelectorAll('[data-filt]').forEach(function (b) { b.addEventListener('click', function () { commit(); selImg().filter = b.getAttribute('data-filt'); draw(); panel(); }); });
      var tol = pan.querySelector('[data-tol]'); if (tol) tol.addEventListener('input', function () { tol.nextElementSibling.textContent = tol.value; selImg()._tol = +tol.value; });
      if (tol) tol.addEventListener('change', function () { if (selImg().mask) act('cut'); });
      pan.querySelectorAll('[data-bgfx]').forEach(function (b) { b.addEventListener('click', function () { commit(); var L = selImg(), t = b.getAttribute('data-bgfx'); L.bgfx = t === 'none' ? null : t === 'blur' ? { t: 'blur', r: 14 } : { t: t, c1: '#f2efe8', c2: '#c9b8ff' }; draw(); panel(); }); });
      pan.querySelectorAll('[data-c]').forEach(function (inp) { inp.addEventListener('input', function () { selImg().bgfx[inp.getAttribute('data-c')] = inp.value; draw(); }); inp.addEventListener('change', commit); });
      var bl = pan.querySelector('[data-blur]'); if (bl) { bl.addEventListener('input', function () { bl.nextElementSibling.textContent = bl.value; selImg().bgfx.r = +bl.value; draw(); }); }
      pan.querySelectorAll('[data-brush]').forEach(function (b) { b.addEventListener('click', function () { mode = 'brush'; brush.keep = b.getAttribute('data-brush') === 'keep'; panel(); toast(brush.keep ? 'Peins les parties du sujet à GARDER' : 'Peins les parties à EFFACER'); }); });
      var br = pan.querySelector('[data-br]'); if (br) br.addEventListener('input', function () { br.nextElementSibling.textContent = br.value; brush.r = +br.value; });
      pan.querySelectorAll('[data-ex]').forEach(function (b) { b.addEventListener('click', function () { pan.querySelector('[data-prompt]').value = b.getAttribute('data-ex'); act('prompt'); }); });
      var pr = pan.querySelector('[data-prompt]'); if (pr) pr.addEventListener('keydown', function (e) { if (e.key === 'Enter') act('prompt'); });
      pan.querySelectorAll('[data-ratio]').forEach(function (b) { b.addEventListener('click', function () { setCropRatio(b.getAttribute('data-ratio')); draw(); panel(); }); });
      var S = sel();
      var tx = pan.querySelector('[data-tx]'); if (tx) { var sn = null; tx.addEventListener('focus', function () { sn = cloneDoc(D); }); tx.addEventListener('input', function () { S.text = tx.value || ' '; fitText(S); draw(); }); tx.addEventListener('change', function () { hist.push(sn || cloneDoc(D)); fut = []; updBtns(); panel(); }); }
      pan.querySelectorAll('[data-font]').forEach(function (b) { b.addEventListener('click', function () { commit(); S.font = b.getAttribute('data-font'); fitText(S); draw(); panel(); }); });
      var tc = pan.querySelector('[data-tc]'); if (tc) { tc.addEventListener('input', function () { S.color = tc.value; draw(); }); tc.addEventListener('change', commit); }
      var sc = pan.querySelector('[data-sc]'); if (sc) { sc.addEventListener('input', function () { S.sc = sc.value; if (!S.sw) S.sw = Math.max(2, Math.round(D.w / 300)); draw(); }); sc.addEventListener('change', commit); }
      pan.querySelectorAll('[data-tog]').forEach(function (b) { b.addEventListener('click', function () { commit(); var k2 = b.getAttribute('data-tog'); if (k2 === 'sw') S.sw = S.sw ? 0 : Math.max(2, Math.round(D.w / 300)); else if (k2 === 'bgc') S.bgc = S.bgc ? '' : 'rgba(0,0,0,.55)'; else if (k2 === 'fill') S.fill = S.fill ? '' : S.color; else S[k2] = !S[k2]; if (S.type === 'text') fitText(S); draw(); panel(); }); });
      var lw = pan.querySelector('[data-lw]'); if (lw) { lw.addEventListener('input', function () { lw.nextElementSibling.textContent = lw.value; S.lw = +lw.value; draw(); }); lw.addEventListener('change', commit); }
      var op = pan.querySelector('[data-op]'); if (op) { op.addEventListener('input', function () { op.nextElementSibling.textContent = op.value; S.op = op.value / 100; draw(); }); op.addEventListener('change', commit); }
      pan.querySelectorAll('[data-ly]').forEach(function (r) { r.addEventListener('click', function (e) { if (e.target.closest('button')) return; D.sel = r.getAttribute('data-ly'); draw(); panel(); }); });
      function idx(id) { for (var i = 0; i < D.layers.length; i++) if (D.layers[i].id === id) return i; return -1; }
      pan.querySelectorAll('[data-lyup]').forEach(function (b) { b.addEventListener('click', function () { var i = idx(b.getAttribute('data-lyup')); if (i < D.layers.length - 1) { commit(); var t = D.layers[i]; D.layers[i] = D.layers[i + 1]; D.layers[i + 1] = t; draw(); panel(); } }); });
      pan.querySelectorAll('[data-lydn]').forEach(function (b) { b.addEventListener('click', function () { var i = idx(b.getAttribute('data-lydn')); if (i > 0) { commit(); var t = D.layers[i]; D.layers[i] = D.layers[i - 1]; D.layers[i - 1] = t; draw(); panel(); } }); });
      pan.querySelectorAll('[data-lyvis]').forEach(function (b) { b.addEventListener('click', function () { commit(); var L = D.layers[idx(b.getAttribute('data-lyvis'))]; L.vis = !L.vis; draw(); panel(); }); });
      pan.querySelectorAll('[data-lydel]').forEach(function (b) { b.addEventListener('click', function () { commit(); D.layers.splice(idx(b.getAttribute('data-lydel')), 1); D.sel = null; draw(); panel(); }); });
      pan.querySelectorAll('[data-exp]').forEach(function (b) { b.addEventListener('click', function () { var q = pan.querySelector('[data-q]'); download(b.getAttribute('data-exp'), q ? q.value / 100 : .92); }); });
      var q = pan.querySelector('[data-q]'); if (q) q.addEventListener('input', function () { q.nextElementSibling.textContent = q.value; });
    }
    function download(type, qual) { var c = exportCanvas(D, type); c.toBlob(function (blob) { if (!blob) { toast('Export impossible sur ce navigateur.'); return; } var a = document.createElement('a'), ext = type.split('/')[1].replace('jpeg', 'jpg'); a.href = URL.createObjectURL(blob); a.download = 'brio-photo.' + ext; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('✓ Image enregistrée (' + c.width + ' × ' + c.height + ')'); }, type, qual); }
    async function act(a) {
      var L = selImg();
      if (a === 'pick') { $('.bph-file').click(); return; }
      if (!D) return;
      if (a === 'auto' && L) return work(async function () { commit(); L.src = autoEnhance(L.src); draw(); toast('✓ Photo améliorée'); });
      if (a === 'reset' && L) { commit(); if (L === D.layers.filter(function (x) { return x.type === 'img'; })[0]) { L.src = copyC(ORIG); var kr = Math.min(D.w / ORIG.width, D.h / ORIG.height); L.w = ORIG.width * kr; L.h = ORIG.height * kr; L.x = D.w / 2; L.y = D.h / 2; } L.adj = {}; L.filter = 'none'; L.mask = null; L.bgfx = null; draw(); panel(); return; }
      if (a === 'rotl' || a === 'rotr') { if (!L) return; commit(); L.src = rot90(L.src, a === 'rotl' ? -1 : 1); var t = L.w; L.w = L.h; L.h = t; if (L.mask) L.mask = rot90(L.mask, a === 'rotl' ? -1 : 1); if (D.layers.length === 1) { var t2 = D.w; D.w = D.h; D.h = t2; L.x = D.w / 2; L.y = D.h / 2; layout(); } draw(); return; }
      if (a === 'flip' && L) { commit(); L.src = flipH(L.src); if (L.mask) L.mask = flipH(L.mask); draw(); return; }
      if (a === 'cut' && L) return work(async function () { commit(); var s = scaled(L.src, 900), r = autoMask(s, L._tol || 24); var m = mk(L.src.width, L.src.height); m.getContext('2d').drawImage(r.mask, 0, 0, m.width, m.height); L.mask = m; draw(); panel();
        toast(r.ratio < .03 || r.ratio > .97 ? 'Sujet difficile à isoler : change la sensibilité ou affine au pinceau.' : '✓ Sujet détouré — choisis un nouveau fond'); });
      if (a === 'uncut' && L) { commit(); L.mask = null; L.bgfx = null; mode = null; strokes = null; draw(); panel(); return; }
      if (a === 'brushok' && L && strokes) { commit(); var st = strokesToLayer(L), m2 = copyC(L.mask), g = m2.getContext('2d'); var sd = cx2(st).getImageData(0, 0, st.width, st.height); var mid = g.getImageData(0, 0, m2.width, m2.height);
        for (var i = 0; i < sd.data.length; i += 4) if (sd.data[i + 3] > 10) { var keep = sd.data[i + 1] > sd.data[i]; mid.data[i] = mid.data[i + 1] = mid.data[i + 2] = 255; mid.data[i + 3] = keep ? 255 : 0; } g.putImageData(mid, 0, 0); L.mask = m2; strokes = null; mode = null; draw(); panel(); toast('✓ Détourage affiné'); return; }
      if (a === 'bgimg') { $('.bph-file2').__bg = true; $('.bph-file2').click(); return; }
      if (a === 'scan' || a === 'whiten' || a === 'scanman') { if (!L) return; if (!window.BrioScan) { toast('Scanner indisponible sur cette page.'); return; }
        return work(async function () { var url = L.src.toDataURL('image/jpeg', .92), r;
          if (a === 'scanman') { busy(false); r = await window.BrioScan.review(url, { mode: 'chat' }); if (!r || !r.url) return; }
          else r = await window.BrioScan.process(url, { mode: a === 'whiten' ? 'copie' : 'chat' });
          if (!r || !r.url) { toast('Page non détectée : essaie « Ajuster les 4 coins ».'); return; } commit(); var c = await toCanvas(r.url); L.src = c; var k3 = Math.min(D.w / c.width, D.h / c.height); if (D.layers.length === 1) { D.w = c.width; D.h = c.height; L.w = c.width; L.h = c.height; L.x = D.w / 2; L.y = D.h / 2; layout(); } else { L.w = c.width * k3; L.h = c.height * k3; }
          L.mask = null; L.bgfx = null; draw(); toast(r.detected === false ? 'Page non détectée : image améliorée sans redressement.' : '✓ Document redressé et nettoyé'); }); }
      if (a === 'erasemode') { if (!L) return; mode = 'erase'; strokes = null; panel(); toast('Passe le doigt sur l’élément à effacer'); return; }
      if (a === 'erasecancel') { strokes = null; mode = 'erase'; draw(); panel(); return; }
      if (a === 'eraseok' && L && strokes) return work(async function () { commit(); var st2 = strokesToLayer(L); L.src = inpaint(L.src, st2); strokes = null; mode = null; draw(); panel(); toast('✓ Élément effacé'); });
      if (a === 'prompt') { var pi = pan.querySelector('[data-prompt]'), txt = pi ? pi.value.trim() : ''; if (!txt) { toast('Écris une consigne.'); return; } return work(async function () { await runPrompt(txt); }); }
      if (a === 'cropok') { applyCrop(); tab = 'calq'; panel(); return; }
      if (a === 'cropno') { cropR = null; cropRatio = null; tab = 'auto'; draw(); panel(); return; }
      if (a === 'addimg') { $('.bph-file2').__bg = false; $('.bph-file2').click(); return; }
      if (a === 'addtext') { commit(); var T = textLayer(); fitText(T); D.layers.push(T); D.sel = T.id; draw(); panel(); var ti = pan.querySelector('[data-tx]'); if (ti) { ti.focus(); ti.select(); } return; }
      if (a === 'addrect' || a === 'addell' || a === 'addarrow') { commit(); var Sh = shapeLayer(a === 'addrect' ? 'rect' : a === 'addell' ? 'ellipse' : 'arrow'); D.layers.push(Sh); D.sel = Sh.id; draw(); panel(); return; }
      if (a === 'frame' && L) { commit(); L.frame = L.frame ? null : { c: '#ffffff', w: Math.max(6, Math.round(Math.min(L.w, L.h) / 30)) }; draw(); return; }
      if (a === 'share') { var c2 = exportCanvas(D, 'image/png'); c2.toBlob(function (blob) { try { navigator.share({ files: [new File([blob], 'brio-photo.png', { type: 'image/png' })], title: 'Ma photo Brio' }).catch(function () {}); } catch (e) { toast('Partage indisponible.'); } }, 'image/png'); return; }
    }
    /* ✨ consigne en français → retouches (IA de Brio, sinon lecture locale des mots-clés) */
    function localOps(t) { t = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); var ops = [];
      if (/amelior|auto|nette|nettet|propre/.test(t)) ops.push({ op: 'enhance' });
      if (/lumin|clair|eclair/.test(t)) ops.push({ op: 'adjust', b: /tres|beaucoup/.test(t) ? 30 : 18 }); if (/sombre|assombr/.test(t)) ops.push({ op: 'adjust', b: -18 });
      if (/contrast/.test(t)) ops.push({ op: 'adjust', c: 22 }); if (/chaud|retro|soleil/.test(t)) ops.push({ op: 'adjust', t: 22 }); if (/froid|bleut/.test(t)) ops.push({ op: 'adjust', t: -22 });
      if (/noir et blanc|n&b|monochrome|gris/.test(t)) ops.push({ op: 'filter', name: 'nb' }); else if (/sepia|vieilli|ancien|retro/.test(t)) ops.push({ op: 'filter', name: 'sepia' }); else if (/cinema|film/.test(t)) ops.push({ op: 'filter', name: 'cinema' }); else if (/vif|eclatant|saturation/.test(t)) ops.push({ op: 'filter', name: 'vif' });
      if (/fond flou|flou.*fond|portrait/.test(t)) ops.push({ op: 'background', mode: 'blur' }); else if (/fond blanc/.test(t)) ops.push({ op: 'background', mode: 'color', color: '#ffffff' }); else if (/(enleve|supprime|retire|sans).*fond|detour|transparent/.test(t)) ops.push({ op: 'background', mode: 'transparent' });
      if (/carre|1:1|instagram/.test(t)) ops.push({ op: 'crop', ratio: '1:1' }); else if (/story|9:16|vertical|statut/.test(t)) ops.push({ op: 'crop', ratio: '9:16' }); else if (/16:9|paysage|youtube/.test(t)) ops.push({ op: 'crop', ratio: '16:9' });
      var m = t.match(/(?:titre|texte|ecri[st]?)\s*[«"“']?\s*([^»"”']{1,40})/); if (m) ops.push({ op: 'text', text: m[1].trim().replace(/\s+(en haut|en bas|au centre)$/, ''), pos: /en bas/.test(t) ? 'bottom' : /centre/.test(t) ? 'center' : 'top' });
      if (/fleche/.test(t)) ops.push({ op: 'arrow', color: /rouge/.test(t) ? '#ff3b5c' : /bleu/.test(t) ? '#3b82f6' : '#ffd36b' });
      if (/cadre|bordure/.test(t)) ops.push({ op: 'frame' }); if (/vignet/.test(t)) ops.push({ op: 'adjust', v: 40 });
      return ops; }
    async function runPrompt(txt) {
      var ops = null;
      if (typeof window.PB_rawAI === 'function') { try { var raw = await window.PB_rawAI([{ role: 'system', content: 'Tu es le moteur d’un éditeur photo. Traduis la consigne de l’utilisateur en une LISTE d’opérations JSON, uniquement parmi : {"op":"enhance"}, {"op":"adjust","b":-60..60 (luminosité),"c":-60..60 (contraste),"s":-100..80 (saturation),"t":-50..50 (chaleur),"sh":0..100 (netteté),"v":0..80 (vignette)}, {"op":"filter","name":"none|vif|nb|sepia|chaud|froid|cinema|doux|pop"}, {"op":"background","mode":"transparent|blur|color|gradient","color":"#hex","color2":"#hex"}, {"op":"crop","ratio":"1:1|4:5|16:9|9:16"}, {"op":"rotate","deg":90|-90|180}, {"op":"flip"}, {"op":"text","text":"…","pos":"top|bottom|center","color":"#hex","size":"s|m|l"}, {"op":"arrow","color":"#hex"}, {"op":"frame","color":"#hex"}. Une consigne impossible (ajouter un objet réel, changer une personne, générer une scène) : renvoie [] et rien d’autre. Réponds UNIQUEMENT par le tableau JSON.' }, { role: 'user', content: txt }], { temperature: 0.1, maxTokens: 500 });
        var s = String(raw || ''), i = s.indexOf('['), j = s.lastIndexOf(']'); if (i >= 0 && j > i) ops = JSON.parse(s.slice(i, j + 1)); } catch (e) { ops = null; } }
      if (!Array.isArray(ops) || !ops.length) ops = localOps(txt);
      if (!ops.length) { toast('Consigne non applicable ici : je retouche, recadre, change le fond et ajoute du texte, mais je n’invente pas de nouveaux éléments.'); return; }
      commit(); var L = selImg(), n = 0, fut2 = [];
      for (var q = 0; q < ops.length && q < 12; q++) { var o = ops[q] || {};
        if (o.op === 'enhance' && L) { L.src = autoEnhance(L.src); n++; }
        else if (o.op === 'adjust' && L) { ['b', 'c', 's', 't', 'sh', 'v'].forEach(function (k4) { if (isFinite(+o[k4])) L.adj[k4] = clamp((L.adj[k4] || 0) + +o[k4], -100, 100); }); n++; }
        else if (o.op === 'filter' && L && FILTERS[o.name]) { L.filter = o.name; n++; }
        else if (o.op === 'background' && L) { if (!L.mask) { var s2 = scaled(L.src, 900), r = autoMask(s2, L._tol || 24), m = mk(L.src.width, L.src.height); m.getContext('2d').drawImage(r.mask, 0, 0, m.width, m.height); L.mask = m; }
          L.bgfx = o.mode === 'blur' ? { t: 'blur', r: 14 } : o.mode === 'color' ? { t: 'color', c1: o.color || '#ffffff' } : o.mode === 'gradient' ? { t: 'grad', c1: o.color || '#6c5ce7', c2: o.color2 || '#f2c46d' } : null; n++; }
        else if (o.op === 'crop' && o.ratio) fut2.push(o.ratio);
        else if (o.op === 'rotate' && L) { var dg = +o.deg || 90, times = ((Math.round(dg / 90) % 4) + 4) % 4; for (var z = 0; z < times; z++) { L.src = rot90(L.src, 1); var t3 = L.w; L.w = L.h; L.h = t3; if (D.layers.length === 1) { var t4 = D.w; D.w = D.h; D.h = t4; L.x = D.w / 2; L.y = D.h / 2; } } n++; }
        else if (o.op === 'flip' && L) { L.src = flipH(L.src); n++; }
        else if (o.op === 'text' && o.text) { var T = textLayer(String(o.text).slice(0, 80)); if (o.color) T.color = o.color; T.size = Math.round(D.w / ({ s: 18, m: 12, l: 8 }[o.size] || 12)); fitText(T); T.y = o.pos === 'bottom' ? D.h * .88 : o.pos === 'center' ? D.h / 2 : D.h * .12; D.layers.push(T); D.sel = T.id; n++; }
        else if (o.op === 'arrow') { var A2 = shapeLayer('arrow'); if (o.color) A2.color = o.color; D.layers.push(A2); D.sel = A2.id; n++; }
        else if (o.op === 'frame' && L) { L.frame = { c: o.color || '#ffffff', w: Math.max(6, Math.round(Math.min(L.w, L.h) / 30)) }; n++; } }
      if (fut2.length) { setCropRatio(fut2[fut2.length - 1]); applyCrop(); hist.pop(); n++; }
      layout(); draw(); panel(); toast(n ? '✓ ' + n + ' retouche' + (n > 1 ? 's' : '') + ' appliquée' + (n > 1 ? 's' : '') : 'Rien à appliquer.');
    }
    /* ---------- barre du haut + onglets + fichiers ---------- */
    root.querySelectorAll('.bph-tab').forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-t'); if (tab !== 'crop') { cropR = null; } if (tab !== 'fond' && mode === 'brush') { mode = null; strokes = null; } if (tab !== 'gomme' && mode === 'erase') { mode = null; strokes = null; } draw(); panel(); }); });
    function close() { window.removeEventListener('resize', onRs); document.body.style.overflow = prevOverflow; root.remove(); }
    root.querySelector('.bph-top').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'close') { if (hist.length && !confirm2()) return; close(); }
      else if (a === 'undo') undo(); else if (a === 'redo') redo();
      else if (a === 'ba') { if (!D) return; ba = !ba; b.classList.toggle('on', ba); draw(); }
      else if (a === 'dl') { if (!D) { act('pick'); return; } tab = 'export'; panel(); }
      else if (a === 'done') { if (!D) return; var c = exportCanvas(D, 'image/jpeg'); var url = scaled(c, 2000).toDataURL('image/jpeg', .9); close(); try { opts.onDone(url); } catch (x) {} } });
    stage.addEventListener('click', function (e) { if (e.target.closest('[data-a="pick"]')) act('pick'); });
    function confirm2() { return window.confirm ? window.confirm('Fermer le studio ? Les retouches non téléchargées seront perdues.') : true; }
    $('.bph-file').addEventListener('change', async function () { var f = this.files && this.files[0]; this.value = ''; if (!f) return; await work(async function () { await start(await fileToURL(f)); }); });
    $('.bph-file2').addEventListener('change', async function () { var f = this.files && this.files[0], isBg = this.__bg; this.value = ''; if (!f || !D) return; var c = await toCanvas(await fileToURL(f));
      commit(); if (isBg) { var L = selImg(), Lb = layerImg(c, D.w, D.h), kk = Math.max(D.w / c.width, D.h / c.height); Lb.w = c.width * kk; Lb.h = c.height * kk; Lb.name = 'Fond'; D.layers.splice(Math.max(0, D.layers.indexOf(L)), 0, Lb); if (L) L.bgfx = null; }
      else { var L2 = layerImg(c, D.w * .5, D.h * .5); L2.x = D.w / 2; L2.y = D.h / 2; D.layers.push(L2); D.sel = L2.id; }
      draw(); panel(); });
    document.addEventListener('keydown', function kd(e) { if (!document.body.contains(root)) { document.removeEventListener('keydown', kd); return; } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); } else if ((e.key === 'Delete' || e.key === 'Backspace') && D && D.sel && !/input|textarea/i.test((document.activeElement || {}).tagName || '')) { var i = D.layers.findIndex(function (L) { return L.id === D.sel; }); if (i >= 0 && D.layers[i].type !== 'img') { commit(); D.layers.splice(i, 1); D.sel = null; draw(); panel(); } } });
    panel(); updBtns();
    if (opts.src) work(async function () { await start(opts.src); });
    return { close: close, _doc: function () { return D; }, _act: act, _prompt: runPrompt };
  }
  window.BrioPhoto = { open: open, _t: { autoEnhance: autoEnhance, autoMask: autoMask, inpaint: inpaint, adjusted: adjusted, exportCanvas: exportCanvas } };
})();
