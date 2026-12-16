/* =========================================================================
   Brio — FIGURES 2D EXACTES pour les sujets de contrôle (SVG)
   Chaque figure est CALCULÉE à partir des données de l'exercice (aucune
   image approximative) : plan incliné et forces, circuit électrique,
   lentille mince avec construction exacte des rayons, repère avec points /
   droites / cercles, courbe de fonction avec asymptotes et tangente,
   solénoïde, rails de Laplace, cercle trigonométrique, lancer vertical,
   disque en rotation, montage de dosage.
   Conventions inspirées des manuels marocains et des sites de référence
   (vecteurs-forces en couleur, cotes en pointillés, axe optique, etc.).
   API : BrioFigs.<type>(options) → chaîne SVG ; BrioFigs.css() ajoute le style.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.BrioFigs) return;
  var COLF = { P: '#d64545', R: '#1e7fd6', f: '#e08a00', F: '#2e9e5b', T: '#8b5cf6', B: '#0f8b8d' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function n(v) { return Math.round(v * 10) / 10; }
  function fr(v, d) { var r = +(+v).toFixed(d == null ? 2 : d); return String(r).replace('.', ',').replace('-', '−'); }
  function svg(w, h, body, title) { return '<svg class="bf" viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="max-width:' + w + 'px" role="img" aria-label="' + esc(title || 'figure') + '" xmlns="http://www.w3.org/2000/svg">' + DEFS + body + '</svg>'; }
  var DEFS = '<defs>' + Object.keys(COLF).map(function (k) { return '<marker id="bfa' + k + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="' + COLF[k] + '"/></marker>'; }).join('')
    + '<marker id="bfak" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="bf-fk"/></marker>'
    + '<pattern id="bfh" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" class="bf-hat"/></pattern></defs>';
  function line(x1, y1, x2, y2, cls, extra) { return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" class="' + (cls || 'bf-l') + '"' + (extra || '') + '/>'; }
  function arrow(x1, y1, x2, y2, col) { var m = COLF[col] ? 'bfa' + col : 'bfak'; return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" stroke="' + (COLF[col] || 'currentColor') + '" class="' + (COLF[col] ? 'bf-v' : 'bf-l') + '" stroke-width="2.4" marker-end="url(#' + m + ')"/>'; }
  function sub(t) { return esc(t).replace(/_\{([^}]+)\}|_([A-Za-z0-9'′]+)/g, function (m, a, b) { return '<tspan baseline-shift="sub" font-size="72%">' + (a || b) + '</tspan>'; }); }
  function text(x, y, t, cls, anchor) {
    var v = /^→(.+)$/.exec(String(t)), an = anchor === 'start' || anchor === 'end' ? anchor : 'middle', body = '<text x="' + n(x) + '" y="' + n(y) + '" class="' + esc(cls || 'bf-t') + '" text-anchor="' + an + '">' + sub(v ? v[1] : t) + '</text>';
    if (!v) return body;
    /* vecteur : petite flèche tracée au-dessus de la lettre (rendu identique sur tous les appareils) */
    var w = 9 + 7 * (String(v[1]).replace(/_.*/, '').length - 1), x0 = an === 'start' ? x : an === 'end' ? x - w : x - w / 2, yy = y - 15;
    var col = /\bv[PRfFB]\b/.exec(cls || ''), cl = col ? col[0] : 'bf-vk';
    return body + '<path d="M' + n(x0) + ',' + n(yy) + 'h' + n(w) + 'm-4,-3l4,3l-4,3" fill="none" stroke-width="1.3" stroke-linecap="round" class="' + cl + '" style="stroke:currentColor"/>';
  }
  function vlab(t) { return '<tspan font-style="italic">' + t + '</tspan>'; }   /* étiquette de vecteur : P⃗ */
  function vec(t) { return '→' + t; }

  /* ---------------- 1. Plan incliné (+ plan horizontal) ---------------- */
  /* o : {alpha (°), labels:['A','B','C'], horiz:true, forces:['P','R','f','F'], betaF (° de F avec la pente), solid:'A'|'mid', h:true} */
  function plan(o) {
    o = o || {}; var a = (o.alpha || 30) * Math.PI / 180, W = 520, H = 280, L = o.horiz ? 250 : 330;
    var Bx = o.horiz ? 300 : 430, By = 230, Ax = Bx - L * Math.cos(a), Ay = By - L * Math.sin(a);
    if (Ay < 40) { var k = (By - 40) / (By - Ay); Ax = Bx - L * k * Math.cos(a); Ay = 40; }
    var s = '';
    s += '<path d="M' + n(Ax) + ',' + n(Ay) + ' L' + n(Bx) + ',' + n(By) + (o.horiz ? ' L' + (W - 20) + ',' + By : '') + ' L' + (o.horiz ? W - 20 : Bx) + ',' + (By + 14) + ' L' + n(Ax) + ',' + (By + 14) + ' L' + n(Ax) + ',' + n(Ay) + 'z" fill="url(#bfh)" class="bf-sol"/>';
    s += line(Ax, By, Bx, By, 'bf-d');   // horizontale de référence
    var r = 46; s += '<path d="M' + n(Bx - r) + ',' + By + ' A' + r + ',' + r + ' 0 0,1 ' + n(Bx - r * Math.cos(a)) + ',' + n(By - r * Math.sin(a)) + '" class="bf-arc"/>' + text(Bx - r - 18, By - 8, 'α' + (o.alphaLabel !== false ? ' = ' + fr(o.alpha || 30, 1) + '°' : ''), 'bf-t sm', 'end');
    var lab = o.labels || ['A', 'B', 'C'];
    s += '<circle cx="' + n(Ax) + '" cy="' + n(Ay) + '" r="3.5" class="bf-pt"/>' + text(Ax - 10, Ay - 8, lab[0]) + '<circle cx="' + n(Bx) + '" cy="' + By + '" r="3.5" class="bf-pt"/>' + text(Bx + 2, By + 30, lab[1]);
    if (o.horiz) s += '<circle cx="' + (W - 60) + '" cy="' + By + '" r="3.5" class="bf-pt"/>' + text(W - 60, By + 30, lab[2] || 'C');
    if (o.h) { s += line(Ax, Ay, Ax, By, 'bf-d') + text(Ax - 8, (Ay + By) / 2, 'h', 'bf-t it', 'end'); }
    /* solide (rectangle posé sur la pente) */
    var t = o.solid === 'mid' ? 0.45 : 0.12, cx = Ax + (Bx - Ax) * t, cy = Ay + (By - Ay) * t, bw = 46, bh = 28;
    var ux = Math.cos(a), uy = Math.sin(a), nx = Math.sin(a), ny = -Math.cos(a);   // u = vers le bas de la pente ; n = normale sortante
    var p1 = [cx - ux * bw / 2, cy - uy * bw / 2], p2 = [cx + ux * bw / 2, cy + uy * bw / 2], p3 = [p2[0] + nx * bh, p2[1] + ny * bh], p4 = [p1[0] + nx * bh, p1[1] + ny * bh];
    s += '<path d="M' + p1.map(n) + 'L' + p2.map(n) + 'L' + p3.map(n) + 'L' + p4.map(n) + 'z" class="bf-blk"/>';
    var G = [cx + nx * bh / 2, cy + ny * bh / 2]; s += '<circle cx="' + n(G[0]) + '" cy="' + n(G[1]) + '" r="2.5" class="bf-pt"/>' + text(G[0] + 9, G[1] + 4, 'G', 'bf-t sm', 'start');
    var F = o.forces || [], len = 62;
    if (F.indexOf('P') >= 0) s += arrow(G[0], G[1], G[0], G[1] + len * 1.15, 'P') + text(G[0] + 8, G[1] + len * 1.15, vec('P'), 'bf-t vP', 'start');
    if (F.indexOf('R') >= 0) s += arrow(cx + nx * 2, cy + ny * 2, cx + nx * (len + 8), cy + ny * (len + 8), 'R') + text(cx + nx * (len + 16) - 6, cy + ny * (len + 16), vec('R'), 'bf-t vR', 'end');
    if (F.indexOf('f') >= 0) {   /* frottement : opposé au mouvement (vers le haut de la pente si le solide descend) */
      var sg = o.up ? 1 : -1, st0 = o.up ? p2 : p1, fe = [st0[0] + sg * ux * 52, st0[1] + sg * uy * 52];
      s += arrow(st0[0], st0[1], fe[0], fe[1], 'f') + text(fe[0] + sg * ux * 10, fe[1] + sg * uy * 10 + 16, vec('f'), 'bf-t vf'); }
    if (F.indexOf('F') >= 0) { var b = (o.betaF || 0) * Math.PI / 180, dx = -ux * Math.cos(b) + nx * Math.sin(b), dy = -uy * Math.cos(b) + ny * Math.sin(b), st = [p4[0], p4[1]];
      s += arrow(st[0], st[1], st[0] + dx * 80, st[1] + dy * 80, 'F') + text(st[0] + dx * 90, st[1] + dy * 90 - 4, vec('F'), 'bf-t vF');
      if (o.betaF) s += text(st[0] + dx * 40 - 14, st[1] + dy * 40 - 10, 'β', 'bf-t sm'); }
    if (o.v) s += text(Ax + 30, Ay - 16, o.v, 'bf-t sm', 'start');
    return svg(W, H, s, 'Plan incliné');
  }

  /* ---------------- 2. Circuit électrique en série (+ dérivation) ---------------- */
  /* o : {parts:[{t:'gen'|'res'|'mot'|'amp'|'lamp'|'par', l:'R', items:[…] (par)}], I:true} */
  function comp(c, x, y, horiz) {   /* composant centré en (x,y), le fil passe horizontalement */
    var s = '';
    if (c.t === 'gen') { s += line(x - 30, y, x - 6, y) + line(x + 6, y, x + 30, y) + line(x - 6, y - 18, x - 6, y + 18, 'bf-l b') + line(x + 6, y - 10, x + 6, y + 10, 'bf-l b') + text(x - 16, y - 22, '+', 'bf-t sm') + text(x + 14, y - 22, '−', 'bf-t sm'); }
    else if (c.t === 'res') { s += line(x - 30, y, x - 22, y) + line(x + 22, y, x + 30, y) + '<rect x="' + (x - 22) + '" y="' + (y - 9) + '" width="44" height="18" class="bf-cmp"/>'; }
    else if (c.t === 'mot') { s += line(x - 30, y, x - 16, y) + line(x + 16, y, x + 30, y) + '<circle cx="' + x + '" cy="' + y + '" r="16" class="bf-cmp"/>' + text(x, y + 6, 'M', 'bf-t b'); }
    else if (c.t === 'amp') { s += line(x - 30, y, x - 14, y) + line(x + 14, y, x + 30, y) + '<circle cx="' + x + '" cy="' + y + '" r="14" class="bf-cmp"/>' + text(x, y + 5, 'A', 'bf-t b'); }
    else if (c.t === 'lamp') { s += line(x - 30, y, x - 14, y) + line(x + 14, y, x + 30, y) + '<circle cx="' + x + '" cy="' + y + '" r="14" class="bf-cmp"/>' + line(x - 10, y - 10, x + 10, y + 10) + line(x - 10, y + 10, x + 10, y - 10); }
    else if (c.t === 'sw') { s += line(x - 30, y, x - 12, y) + line(x + 12, y, x + 30, y) + line(x - 12, y, x + 10, y - 12) + '<circle cx="' + (x - 12) + '" cy="' + y + '" r="2.5" class="bf-pt"/><circle cx="' + (x + 12) + '" cy="' + y + '" r="2.5" class="bf-pt"/>'; }
    if (c.l) s += text(x, y + (c.t === 'gen' ? 38 : 34), c.l, 'bf-t sm');
    return s;
  }
  function circuit(o) {
    o = o || {}; var parts = o.parts || [], top = parts.filter(function (p, i) { return i % 2 === 0; }), bot = parts.filter(function (p, i) { return i % 2 === 1; });
    var slot = 120, W = Math.max(top.length, bot.length) * slot + 80, hasPar = parts.some(function (p) { return p.t === 'par'; }), H = hasPar ? 300 : 230, y1 = 50, y2 = H - 50, xL = 40, xR = W - 40;
    var s = line(xL, y1, xR, y1) + line(xL, y2, xR, y2) + line(xL, y1, xL, y2) + line(xR, y1, xR, y2);
    function row(list, y) {
      var w = (xR - xL) / list.length, out = '';
      list.forEach(function (c, i) { var cx = xL + w * (i + 0.5);
        if (c.t === 'par') { var k = c.items.length, dy = 56, ys = c.items.map(function (_, j) { return y + (j - (k - 1) / 2) * dy; });
          out += '<rect x="' + (cx - 52) + '" y="' + (y - 4) + '" width="104" height="8" class="bf-bg"/>';
          out += line(cx - 52, ys[0], cx - 52, ys[k - 1]) + line(cx + 52, ys[0], cx + 52, ys[k - 1]);
          c.items.forEach(function (it, j) { var lab = it.l; out += line(cx - 52, ys[j], cx - 30, ys[j]) + line(cx + 30, ys[j], cx + 52, ys[j]) + comp({ t: it.t }, cx, ys[j]) + (lab ? text(cx + 60, ys[j] + 5, lab, 'bf-t sm', 'start') : ''); }); }
        else out += '<rect x="' + (cx - 30) + '" y="' + (y - 4) + '" width="60" height="8" class="bf-bg"/>' + comp(c, cx, y); });
      return out;
    }
    s += row(top, y1) + row(bot, y2);
    if (o.I !== false) s += arrow(xR, y1 + 40, xR, y1 + 80, 'k') + text(xR + 12, y1 + 66, 'I', 'bf-t it', 'start');
    return svg(W, H, s, 'Circuit électrique');
  }

  /* ---------------- 3. Lentille mince : construction EXACTE de l'image ---------------- */
  /* o : {f (cm, >0 convergente, <0 divergente), OA (cm, algébrique, <0), AB (cm)} */
  function lentille(o) {
    o = o || {}; var f = o.f || 20, OA = o.OA || -30, AB = o.AB || 2, OAp = 1 / (1 / f + 1 / OA), g = OAp / OA, ApBp = g * AB;
    var W = 620, H = 300, cy = H / 2, xs = [OA, o.obj ? Math.abs(f) * 1.6 : OAp, f, -f, 0].filter(isFinite), lo = Math.min.apply(null, xs) * 1.15 - 4, hi = Math.max.apply(null, xs) * 1.15 + 4;
    var sx = (W - 40) / (hi - lo), ox = 20 - lo * sx, maxY = Math.max(Math.abs(AB), Math.abs(ApBp)), sy = Math.min(sx * 4, (H / 2 - 36) / (maxY || 1));
    var X = function (c) { return ox + c * sx; }, Y = function (c) { return cy - c * sy; };
    var s = line(10, cy, W - 10, cy, 'bf-axe') + text(W - 14, cy - 8, 'Δ', 'bf-t sm', 'end');
    var lh = Math.max(Math.abs(Y(AB) - cy), Math.abs(Y(ApBp) - cy), 60) + 26;
    s += arrow(X(0), cy, X(0), cy - lh, 'k') + arrow(X(0), cy, X(0), cy + lh, 'k');
    if (f < 0) s = s.replace(/marker-end="url\(#bfak\)"/g, 'marker-end="url(#bfak)" marker-start="url(#bfak)"');
    s += text(X(0) + 6, cy + 18, 'O', 'bf-t sm', 'start');
    [[f, "F'"], [-f, 'F']].forEach(function (p) { s += '<circle cx="' + n(X(p[0])) + '" cy="' + cy + '" r="3" class="bf-pt"/>' + text(X(p[0]), cy + 20, p[1], 'bf-t sm'); });
    s += arrow(X(OA), cy, X(OA), Y(AB), 'F') + text(X(OA) - 6, cy + 18, 'A', 'bf-t sm') + text(X(OA) - 8, Y(AB) - 4, 'B', 'bf-t sm', 'end');
    if (o.obj) return svg(W, H, s, 'Lentille mince');   /* énoncé : la lentille et l\'objet seulement (l\'élève construit l\'image) */
    var virt = OAp < 0, Bp = [X(OAp), Y(ApBp)], Bo = [X(OA), Y(AB)];
    s += arrow(X(OAp), cy, Bp[0], Bp[1], 'R').replace('class="bf-v"', 'class="bf-v' + (virt ? ' bf-dash' : '') + '"') + text(X(OAp) + 6, cy + 18, "A'", 'bf-t sm', 'start') + text(Bp[0] + 6, Bp[1] + (ApBp < 0 ? 14 : -4), "B'", 'bf-t sm', 'start');
    /* rayon 1 : par O, non dévié */
    var r1end = W - 10, sl = (Bo[1] - cy) / (Bo[0] - X(0)); s += line(Bo[0], Bo[1], r1end, cy + sl * (r1end - X(0)), 'bf-ray'); if (virt) s += line(X(0), cy, Bp[0], Bp[1], 'bf-ray bf-dash');
    /* rayon 2 : parallèle à l'axe → passe par F' */
    var I = [X(0), Bo[1]], sl2 = (cy - I[1]) / (X(f) - I[0]);
    s += line(Bo[0], Bo[1], I[0], I[1], 'bf-ray') + line(I[0], I[1], r1end, I[1] + sl2 * (r1end - I[0]), 'bf-ray'); if (virt || f < 0) s += line(I[0], I[1], Bp[0], Bp[1], 'bf-ray bf-dash');
    /* rayon 3 : passant par F (foyer objet) → émerge parallèle */
    if (Math.abs(OA + f) > 1e-6 && f > 0 && OA < -f) { var sl3 = (cy - Bo[1]) / (X(-f) - Bo[0]), J = [X(0), Bo[1] + sl3 * (X(0) - Bo[0])]; s += line(Bo[0], Bo[1], J[0], J[1], 'bf-ray b3') + line(J[0], J[1], r1end, J[1], 'bf-ray b3'); }
    return svg(W, H, s, 'Lentille mince');
  }

  /* ---------------- 4. Repère orthonormé ---------------- */
  /* o : {x:[min,max], y:[min,max], pts:[{x,y,l}], seg:[[x1,y1,x2,y2]], poly:[[x,y],…], circ:[{cx,cy,r}], lines:[{a,b,c,l}], vecs:[[x1,y1,x2,y2,l]]} */
  var UID = 0;
  function repere(o) {
    o = o || {}; var xm = o.x || [-5, 5], ym = o.y || [-5, 5], W = o.w || 420, u = (W - 40) / (xm[1] - xm[0]), H = Math.round(u * (ym[1] - ym[0]) + 40);
    var X = function (v) { return 20 + (v - xm[0]) * u; }, Y = function (v) { return H - 20 - (v - ym[0]) * u; }, s = '';
    for (var i = Math.ceil(xm[0]); i <= xm[1]; i++) s += line(X(i), Y(ym[0]), X(i), Y(ym[1]), 'bf-grid');
    for (var j = Math.ceil(ym[0]); j <= ym[1]; j++) s += line(X(xm[0]), Y(j), X(xm[1]), Y(j), 'bf-grid');
    if (xm[0] <= 0 && xm[1] >= 0) s += arrow(X(0), Y(ym[0]), X(0), Y(ym[1]) - 2, 'k');
    if (ym[0] <= 0 && ym[1] >= 0) s += arrow(X(xm[0]), Y(0), X(xm[1]) - 2, Y(0), 'k');
    s += text(X(0) - 6, Y(0) + 14, 'O', 'bf-t sm', 'end') + text(X(1), Y(0) + 15, '1', 'bf-t xs') + text(X(0) - 6, Y(1) + 4, '1', 'bf-t xs', 'end');
    var cid = 'bfc' + (o.id || 'r') + (++UID), clip = 'clip-path="url(#' + cid + ')"';
    s += '<clipPath id="' + cid + '"><rect x="' + X(xm[0]) + '" y="' + Y(ym[1]) + '" width="' + (X(xm[1]) - X(xm[0])) + '" height="' + (Y(ym[0]) - Y(ym[1])) + '"/></clipPath><g ' + clip + '>';
    (o.circ || []).forEach(function (c) { s += '<circle cx="' + n(X(c.cx)) + '" cy="' + n(Y(c.cy)) + '" r="' + n(c.r * u) + '" class="bf-c"/>'; });
    (o.lines || []).forEach(function (d) { var p = []; if (Math.abs(d.b) > 1e-9) { [xm[0], xm[1]].forEach(function (x) { p.push([x, -(d.a * x + d.c) / d.b]); }); } else { var x0 = -d.c / d.a; p = [[x0, ym[0]], [x0, ym[1]]]; }
      s += line(X(p[0][0]), Y(p[0][1]), X(p[1][0]), Y(p[1][1]), 'bf-dr'); });
    if (o.poly) s += '<polygon points="' + o.poly.map(function (p) { return n(X(p[0])) + ',' + n(Y(p[1])); }).join(' ') + '" class="bf-poly"/>';
    (o.seg || []).forEach(function (g) { s += line(X(g[0]), Y(g[1]), X(g[2]), Y(g[3]), 'bf-l b'); });
    s += '</g>';
    (o.lines || []).forEach(function (d) { if (d.l) { var x = xm[1] - 0.6, y = Math.abs(d.b) > 1e-9 ? -(d.a * x + d.c) / d.b : ym[1] - 0.6; if (Math.abs(d.b) < 1e-9) x = -d.c / d.a + 0.2; if (y > ym[1] - 0.3) { y = ym[1] - 0.4; if (Math.abs(d.a) > 1e-9) x = -(d.b * y + d.c) / d.a + 0.2; } s += text(X(x), Y(y) - 6, d.l, 'bf-t sm vR', 'start'); } });
    (o.vecs || []).forEach(function (v) { s += arrow(X(v[0]), Y(v[1]), X(v[2]), Y(v[3]), v[5] || 'F') + (v[4] ? text((X(v[0]) + X(v[2])) / 2 + 6, (Y(v[1]) + Y(v[3])) / 2 - 6, v[4], 'bf-t sm', 'start') : ''); });
    (o.pts || []).forEach(function (p) { s += '<circle cx="' + n(X(p.x)) + '" cy="' + n(Y(p.y)) + '" r="3.5" class="bf-pt"/>' + text(X(p.x) + (p.dx || 7), Y(p.y) + (p.dy || -7), p.l || '', 'bf-t sm', 'start'); });
    return svg(W, H, s, 'Repère');
  }

  /* ---------------- 5. Courbe d'une fonction ---------------- */
  /* o : {f: function, x:[a,b], y:[c,d], va:[x0…], ha:[y0…], ob:[{a,b}], tan:{x0, m, y0}, pts:[{x,y,l}], name:'C_f'} */
  function courbe(o) {
    o = o || {}; var xm = o.x || [-5, 5], ym = o.y || [-5, 5], W = o.w || 460, ux = (W - 40) / (xm[1] - xm[0]), uy = o.uy || Math.min(ux, 380 / (ym[1] - ym[0])), H = Math.round(uy * (ym[1] - ym[0]) + 40);
    var X = function (v) { return 20 + (v - xm[0]) * ux; }, Y = function (v) { return H - 20 - (v - ym[0]) * uy; }, s = '';
    for (var i = Math.ceil(xm[0]); i <= xm[1]; i++) s += line(X(i), Y(ym[0]), X(i), Y(ym[1]), 'bf-grid');
    for (var j = Math.ceil(ym[0]); j <= ym[1]; j++) s += line(X(xm[0]), Y(j), X(xm[1]), Y(j), 'bf-grid');
    if (xm[0] <= 0 && xm[1] >= 0) s += arrow(X(0), Y(ym[0]), X(0), Y(ym[1]) - 2, 'k');
    if (ym[0] <= 0 && ym[1] >= 0) s += arrow(X(xm[0]), Y(0), X(xm[1]) - 2, Y(0), 'k');
    s += text(X(0) - 6, Y(0) + 14, 'O', 'bf-t sm', 'end') + text(X(1), Y(0) + 15, '1', 'bf-t xs') + text(X(0) - 6, Y(1) + 4, '1', 'bf-t xs', 'end');
    var cid = 'bfcc' + (++UID); s += '<clipPath id="' + cid + '"><rect x="' + X(xm[0]) + '" y="' + Y(ym[1]) + '" width="' + (X(xm[1]) - X(xm[0])) + '" height="' + (Y(ym[0]) - Y(ym[1])) + '"/></clipPath><g clip-path="url(#' + cid + ')">';
    (o.va || []).forEach(function (a) { s += line(X(a), Y(ym[0]), X(a), Y(ym[1]), 'bf-as'); });
    (o.ha || []).forEach(function (b) { s += line(X(xm[0]), Y(b), X(xm[1]), Y(b), 'bf-as'); });
    (o.ob || []).forEach(function (d) { s += line(X(xm[0]), Y(d.a * xm[0] + d.b), X(xm[1]), Y(d.a * xm[1] + d.b), 'bf-as'); });
    if (o.tan) { var t = o.tan; s += line(X(xm[0]), Y(t.y0 + t.m * (xm[0] - t.x0)), X(xm[1]), Y(t.y0 + t.m * (xm[1] - t.x0)), 'bf-tan'); }
    /* tracé : on coupe le chemin aux discontinuités (asymptotes verticales) */
    var N = 900, d = '', pen = false, va = o.va || [];
    for (var k = 0; k <= N; k++) { var x = xm[0] + (xm[1] - xm[0]) * k / N, y; try { y = o.f(x); } catch (e) { y = NaN; }
      var near = va.some(function (a) { return Math.abs(x - a) < (xm[1] - xm[0]) / N * 1.5; });
      if (!isFinite(y) || near || y > ym[1] + 50 || y < ym[0] - 50) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + n(X(x)) + ',' + n(Y(y)); pen = true; }
    s += '<path d="' + d + '" class="bf-cf"/></g>';
    (o.pts || []).forEach(function (p) { s += '<circle cx="' + n(X(p.x)) + '" cy="' + n(Y(p.y)) + '" r="3.5" class="bf-pt"/>' + text(X(p.x) + 7, Y(p.y) - 7, p.l || '', 'bf-t sm', 'start'); });
    if (o.name) { var xn = xm[1] - (xm[1] - xm[0]) * 0.12, yn = o.f(xn); if (isFinite(yn) && yn < ym[1] && yn > ym[0]) s += text(X(xn), Y(yn) - 10, o.name, 'bf-t sm vR'); }
    return svg(W, H, s, 'Courbe');
  }

  /* ---------------- 6. Solénoïde ---------------- */
  function solenoide(o) {
    o = o || {}; var W = 520, H = 220, x0 = 110, x1 = 410, cy = 110, turns = 12, s = '';
    for (var i = 0; i < turns; i++) { var x = x0 + (x1 - x0) * (i + 0.5) / turns; s += '<ellipse cx="' + n(x) + '" cy="' + cy + '" rx="9" ry="42" class="bf-coil"/>'; }
    s += line(x0 - 6, cy + 42, x0 - 50, cy + 42) + line(x1 + 6, cy + 42, x1 + 50, cy + 42) + arrow(x0 - 50, cy + 60, x0 - 14, cy + 60, 'k') + text(x0 - 34, cy + 80, 'I', 'bf-t it');
    s += line(x0 - 30, cy, x1 + 30, cy, 'bf-axe') + arrow(x0 + 60, cy, x1 - 60, cy, 'B') + text((x0 + x1) / 2, cy - 10, vec('B'), 'bf-t vB');
    s += text(x0 - 26, cy - 52, o.left || 'face Sud', 'bf-t sm') + text(x1 + 26, cy - 52, o.right || 'face Nord', 'bf-t sm');
    if (o.L) s += line(x0, cy - 62, x1, cy - 62, 'bf-d') + text((x0 + x1) / 2, cy - 68, 'L = ' + o.L, 'bf-t sm');
    if (o.compass) { s += '<circle cx="' + (x1 + 70) + '" cy="' + cy + '" r="16" class="bf-cmp"/>' + '<path d="M' + (x1 + 70) + ',' + (cy - 13) + ' L' + (x1 + 75) + ',' + cy + ' L' + (x1 + 65) + ',' + cy + 'z" fill="#d64545"/>'; }
    return svg(W, H, s, 'Solénoïde');
  }

  /* ---------------- 7. Rails de Laplace ---------------- */
  function rails(o) {
    o = o || {}; var W = 520, H = 240, s = '', y1 = 60, y2 = 180;
    s += line(40, y1, 470, y1, 'bf-l b') + line(40, y2, 470, y2, 'bf-l b') + line(40, y1, 40, y2) ;
    s += comp({ t: 'gen', l: o.gen || 'G' }, 40, 120).replace(/<line x1="10"/, '<line x1="10"');
    for (var i = 0; i < 5; i++) for (var j = 0; j < 3; j++) { var bx = 110 + i * 80, by = 85 + j * 35; s += o.out ? '<circle cx="' + bx + '" cy="' + by + '" r="7" class="bf-B"/><circle cx="' + bx + '" cy="' + by + '" r="1.8" fill="#0f8b8d"/>' : '<circle cx="' + bx + '" cy="' + by + '" r="7" class="bf-B"/>' + line(bx - 4, by - 4, bx + 4, by + 4, 'bf-Bx') + line(bx - 4, by + 4, bx + 4, by - 4, 'bf-Bx'); }
    s += text(470, by + 6, vec('B'), 'bf-t vB', 'end');
    s += '<rect x="292" y="' + (y1 - 8) + '" width="10" height="' + (y2 - y1 + 16) + '" class="bf-blk"/>' + text(310, y1 - 14, 'M', 'bf-t sm') + text(310, y2 + 26, 'N', 'bf-t sm');
    s += arrow(297, y1 + 10, 297, y1 + 50, 'k') + text(286, y1 + 36, 'I', 'bf-t it', 'end');
    if (o.F) s += arrow(302, 120, 372, 120, 'F') + text(380, 116, vec('F'), 'bf-t vF', 'start');
    if (o.l) s += text(334, 150, 'ℓ = ' + o.l, 'bf-t sm', 'start');
    return svg(W, H, s, 'Rails de Laplace');
  }

  /* ---------------- 8. Cercle trigonométrique ---------------- */
  function trigo(o) {
    o = o || {}; var W = 300, H = 300, c = 150, r = 110, a = (o.angle == null ? 30 : o.angle) * Math.PI / 180, s = '';
    s += arrow(20, c, W - 14, c, 'k') + arrow(c, H - 20, c, 14, 'k') + '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" class="bf-c"/>';
    var px = c + r * Math.cos(a), py = c - r * Math.sin(a);
    s += line(c, c, px, py, 'bf-l b') + line(px, py, px, c, 'bf-d') + line(px, py, c, py, 'bf-d') + '<circle cx="' + n(px) + '" cy="' + n(py) + '" r="4" class="bf-pt"/>' + text(px + 8, py - 6, 'M', 'bf-t sm', 'start');
    s += '<path d="M' + (c + 30) + ',' + c + ' A30,30 0 ' + (a > Math.PI ? 1 : 0) + ',0 ' + n(c + 30 * Math.cos(a)) + ',' + n(c - 30 * Math.sin(a)) + '" class="bf-arc"/>' + text(c + 40, c - 10, o.label || 'x', 'bf-t sm it', 'start');
    s += text(px, c + 16, 'cos x', 'bf-t xs') + text(c - 6, py + 4, 'sin x', 'bf-t xs', 'end') + text(c + r + 6, c + 16, '1', 'bf-t xs', 'start') + text(c - 6, c - r - 4, '1', 'bf-t xs', 'end');
    return svg(W, H, s, 'Cercle trigonométrique');
  }

  /* ---------------- 9. Lancer vertical ---------------- */
  function chute(o) {
    o = o || {}; var W = 300, H = 300, g0 = 260, s = '', hA = o.hA || 1.5, hM = o.hmax || 4.7, sc = (g0 - 40) / (hM * 1.1);
    s += '<rect x="20" y="' + g0 + '" width="260" height="14" fill="url(#bfh)" class="bf-sol"/>' + line(20, g0, 280, g0, 'bf-l b') + text(270, g0 + 30, 'sol (Ep = 0)', 'bf-t xs', 'end');
    var yA = g0 - hA * sc, yM = g0 - hM * sc;
    s += '<circle cx="150" cy="' + n(yA) + '" r="8" class="bf-blk"/>' + text(166, yA + 5, 'A', 'bf-t sm', 'start') + arrow(150, yA - 10, 150, yA - 60, 'F') + text(158, yA - 44, o.v || vec('v_A'), 'bf-t sm vF', 'start');
    s += line(60, yA, 60, g0, 'bf-d') + text(54, (yA + g0) / 2, 'h_A', 'bf-t sm', 'end');
    if (o.top !== false) s += line(120, yM, 180, yM, 'bf-d') + text(186, yM + 4, 'altitude max.', 'bf-t xs', 'start') + line(90, yM, 90, g0, 'bf-d') + text(84, (yM + g0) / 2 - 20, 'h_max', 'bf-t sm', 'end');
    return svg(W, H, s, 'Lancer vertical');
  }

  /* ---------------- 10. Disque en rotation ---------------- */
  function disque(o) {
    o = o || {}; var W = 280, H = 260, c = [140, 130], r = 95, a = (o.theta == null ? 30 : o.theta) * Math.PI / 180, s = '';
    s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '" class="bf-disk"/>' + '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4" class="bf-pt"/>' + text(c[0] - 8, c[1] + 16, 'O', 'bf-t sm', 'end');
    var m = [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; s += line(c[0], c[1], m[0], m[1], 'bf-l b') + '<circle cx="' + n(m[0]) + '" cy="' + n(m[1]) + '" r="4" class="bf-pt"/>' + text(m[0] + 8, m[1] - 6, 'M', 'bf-t sm', 'start');
    if (o.N) { var nn = [c[0] + r * 0.35 * Math.cos(a + 1.4), c[1] - r * 0.35 * Math.sin(a + 1.4)]; s += '<circle cx="' + n(nn[0]) + '" cy="' + n(nn[1]) + '" r="3.5" class="bf-pt"/>' + text(nn[0] - 6, nn[1] - 6, 'N', 'bf-t sm', 'end'); }
    s += line(c[0], c[1], c[0] + r + 22, c[1], 'bf-d') + '<path d="M' + (c[0] + 28) + ',' + c[1] + ' A28,28 0 0,0 ' + n(c[0] + 28 * Math.cos(a)) + ',' + n(c[1] - 28 * Math.sin(a)) + '" class="bf-arc"/>' + text(c[0] + 36, c[1] - 8, 'θ', 'bf-t sm it', 'start');
    s += '<path d="M' + n(c[0] + (r + 14) * Math.cos(2.2)) + ',' + n(c[1] - (r + 14) * Math.sin(2.2)) + ' A' + (r + 14) + ',' + (r + 14) + ' 0 0,0 ' + n(c[0] + (r + 14) * Math.cos(2.9)) + ',' + n(c[1] - (r + 14) * Math.sin(2.9)) + '" class="bf-arc" marker-end="url(#bfak)"/>' + text(c[0] + (r + 30) * Math.cos(2.55), c[1] - (r + 30) * Math.sin(2.55), 'ω', 'bf-t sm it');
    if (o.R) s += text(c[0] + 0.62 * (m[0] - c[0]) - 4, c[1] + 0.62 * (m[1] - c[1]) - 8, 'R', 'bf-t sm it', 'end');
    return svg(W, H, s, 'Disque en rotation');
  }

  /* ---------------- 11. Montage de dosage ---------------- */
  function dosage(o) {
    o = o || {}; var W = 320, H = 330, s = '';
    s += '<rect x="148" y="18" width="24" height="170" rx="3" class="bf-cmp"/>'; for (var i = 0; i < 9; i++) s += line(148, 34 + i * 17, 158, 34 + i * 17, 'bf-l xs');
    s += '<rect x="150" y="60" width="20" height="126" class="bf-liq1"/>' + '<path d="M152,188 L168,188 L162,212 L158,212z" class="bf-cmp"/>' + line(160, 212, 160, 226, 'bf-d');
    s += line(130, 40, 148, 40) + line(110, 30, 110, 300) + line(96, 300, 200, 300, 'bf-l b') + text(178, 30, 'burette', 'bf-t xs', 'start') + text(178, 46, o.titrant || 'solution titrante', 'bf-t xs', 'start');
    s += '<path d="M120,236 L120,296 Q120,300 124,300 L196,300 Q200,300 200,296 L200,236" class="bf-cmp"/><rect x="122" y="262" width="76" height="36" class="bf-liq2"/>' + text(208, 280, 'bécher', 'bf-t xs', 'start') + text(208, 294, o.titre || 'solution titrée', 'bf-t xs', 'start');
    s += '<rect x="150" y="290" width="20" height="5" rx="2" fill="#888"/>' + text(160, 322, 'agitateur magnétique', 'bf-t xs');
    if (o.cellule) s += '<rect x="176" y="226" width="8" height="58" class="bf-cmp"/>' + text(188, 230, 'cellule', 'bf-t xs', 'start');
    return svg(W, H, s, 'Montage de dosage');
  }

  var CSS = '.bf{display:block;margin:10px auto;height:auto;font-family:inherit;color:var(--text,#1f1d2b)}'
    + '.bf .bf-l{stroke:var(--text,#1f1d2b);stroke-width:1.8;fill:none}.bf .bf-l.b{stroke-width:2.6}.bf .bf-l.xs{stroke-width:1}'
    + '.bf .bf-d{stroke:var(--muted,#6b6880);stroke-width:1.3;stroke-dasharray:5 4;fill:none}.bf .bf-dash{stroke-dasharray:6 5}'
    + '.bf .bf-axe{stroke:var(--muted,#6b6880);stroke-width:1.2;stroke-dasharray:10 4 2 4}.bf .bf-grid{stroke:var(--border,#e6e3f0);stroke-width:.8}'
    + '.bf .bf-t{fill:var(--text,#1f1d2b);font-size:15px;font-weight:700}.bf .bf-t.sm{font-size:13px}.bf .bf-t.xs{font-size:11px;font-weight:600;fill:var(--muted,#6b6880)}.bf .bf-t.it{font-style:italic}.bf .bf-t.b{font-weight:800}'
    + '.bf .vP{fill:#d64545;color:#d64545}.bf .vR{fill:#1e7fd6;color:#1e7fd6}.bf .vf{fill:#e08a00;color:#e08a00}.bf .vF{fill:#2e9e5b;color:#2e9e5b}.bf .vB{fill:#0f8b8d;color:#0f8b8d}.bf .bf-vk{color:var(--text,#1f1d2b)}'
    + '.bf .bf-pt{fill:var(--text,#1f1d2b)}.bf .bf-fk{fill:var(--text,#1f1d2b)}.bf .bf-hat{stroke:var(--muted,#8a86a0);stroke-width:1.2}'
    + '.bf .bf-sol{stroke:var(--text,#1f1d2b);stroke-width:2}.bf .bf-blk{fill:#cfc8ff;stroke:#4b3fa7;stroke-width:2}.bf .bf-arc{fill:none;stroke:var(--text,#1f1d2b);stroke-width:1.4}'
    + '.bf .bf-cmp{fill:var(--surface,#fff);stroke:var(--text,#1f1d2b);stroke-width:2}.bf .bf-bg{fill:var(--surface,#fff)}'
    + '.bf .bf-ray{stroke:#e08a00;stroke-width:1.6;fill:none}.bf .bf-ray.b3{stroke:#8b5cf6}.bf .bf-c{fill:none;stroke:#1e7fd6;stroke-width:2}.bf .bf-dr{stroke:#2e9e5b;stroke-width:2}'
    + '.bf .bf-poly{fill:rgba(108,92,231,.12);stroke:#4b3fa7;stroke-width:2}.bf .bf-cf{fill:none;stroke:#4b3fa7;stroke-width:2.6}.bf .bf-as{stroke:#d64545;stroke-width:1.4;stroke-dasharray:7 5}.bf .bf-tan{stroke:#2e9e5b;stroke-width:1.8}'
    + '.bf .bf-coil{fill:none;stroke:#b45309;stroke-width:2.4}.bf .bf-B{fill:none;stroke:#0f8b8d;stroke-width:1.5}.bf .bf-Bx{stroke:#0f8b8d;stroke-width:1.5}'
    + '.bf .bf-disk{fill:rgba(108,92,231,.08);stroke:#4b3fa7;stroke-width:2.2}.bf .bf-liq1{fill:rgba(124,58,237,.35)}.bf .bf-liq2{fill:rgba(30,127,214,.25)}'
    + '.exam-fig{margin:8px 0 12px;padding:6px;border-radius:12px;background:var(--raised,#fff);border:1px solid var(--border,#e6e3f0)}';
  function css() { if (typeof document === 'undefined' || document.getElementById('bfCss')) return; var s = document.createElement('style'); s.id = 'bfCss'; s.textContent = CSS; document.head.appendChild(s); }
  var API = { plan: plan, circuit: circuit, lentille: lentille, repere: repere, courbe: courbe, solenoide: solenoide, rails: rails, trigo: trigo, chute: chute, disque: disque, dosage: dosage, css: css,
    /* rend une description {type, …options} (stockable en JSON) */
    render: function (d) { if (!d) return ''; if (typeof d === 'string') return d; var f = API[d.type]; if (!f) return ''; var o = {}; for (var k in d) o[k] = d[k];
      if (d.type === 'courbe') { o.f = fnOf(d.fk); if (!o.f) return ''; }
      try { return f(o); } catch (e) { return ''; } } };
  /* fonction décrite par des NOMBRES (jamais de code) : polynôme ou fraction rationnelle */
  function poly(c, x) { var v = 0; for (var i = c.length - 1; i >= 0; i--) v = v * x + (+c[i] || 0); return v; }
  function fnOf(k) { if (!k || typeof k !== 'object') return null;
    if (k.k === 'poly' && Array.isArray(k.c)) return function (x) { return poly(k.c, x); };
    if (k.k === 'rat' && Array.isArray(k.num) && Array.isArray(k.den)) return function (x) { var d = poly(k.den, x); return Math.abs(d) < 1e-12 ? NaN : poly(k.num, x) / d; };
    if (k.k === 'cos') return function (x) { return (+k.a || 1) * Math.cos((+k.w || 1) * x + (+k.p || 0)); };
    return null; }
  API.fnOf = fnOf;
  if (typeof window !== 'undefined') { window.BrioFigs = API; if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', css); else css(); } }
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
