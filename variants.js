/* =========================================================================
   Brio — SUJETS À VARIANTES INFINIES (format examen, corrigés CALCULÉS)
   Chaque générateur fabrique un exercice de contrôle avec des données
   tirées au hasard (choisies pour donner des résultats « propres ») ; le
   corrigé, la copie modèle et la figure sont calculés par le programme à
   partir des MÊMES données : aucune erreur possible de l'IA.
   Un sujet est entièrement déterminé par (générateurs, graine) : le prof
   peut donc donner le même sujet inédit à toute sa classe.
   API : BrioVariants.build(subject, chapters, seed, opts) → objet examen
         BrioVariants.gens / chaptersWithGens(subject)
   ========================================================================= */
(function (root) {
  'use strict';
  /* ---------------- hasard reproductible ---------------- */
  function rng(seed) { var a = (seed >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function R(r) { return { f: r, int: function (a, b) { return a + Math.floor(r() * (b - a + 1)); }, pick: function (L) { return L[Math.floor(r() * L.length)]; }, sign: function () { return r() < 0.5 ? -1 : 1; }, nz: function (a, b) { var v; do { v = a + Math.floor(r() * (b - a + 1)); } while (v === 0); return v; } }; }

  /* ---------------- écriture des nombres ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Fr(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function fa(p, q) { return Fr(p.n * q.d + q.n * p.d, p.d * q.d); } function fs(p, q) { return Fr(p.n * q.d - q.n * p.d, p.d * q.d); }
  function fm(p, q) { return Fr(p.n * q.n, p.d * q.d); } function fdv(p, q) { return Fr(p.n * q.d, p.d * q.n); } function fv(p) { return p.n / p.d; }
  function M(v) { return String(v).replace(/^-/, '−'); }   /* signe moins typographique */
  function fq(p) { return p.d === 1 ? M(p.n) : (p.n < 0 ? '−' : '') + Math.abs(p.n) + '/' + p.d; }
  function fqp(p) { var s = fq(p); return (p.d !== 1 || p.n < 0) ? '(' + s + ')' : s; }   /* entre parenthèses si besoin */
  function dec(x, d) { if (!isFinite(x)) return '—'; var r = +(+x).toFixed(d == null ? 2 : d); if (Object.is(r, -0)) r = 0; return M(String(r).replace('.', ',')); }
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(k) { return String(k).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  function sci(x, k) {   /* k chiffres significatifs, puissance de 10 si besoin */
    k = k || 3; if (!isFinite(x)) return '—'; if (x === 0) return '0';
    var ex4 = +x.toPrecision(4); if (Math.abs(x) >= 1e-3 && Math.abs(x) < 1e5 && Math.abs(ex4 - x) < 1e-9 * Math.max(1, Math.abs(x)) && Math.abs(ex4 * 1000 - Math.round(ex4 * 1000)) < 1e-6) return dec(ex4, 3);   /* valeur exacte courte (8,125) : écrite telle quelle */
    var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e), r = +m.toFixed(k - 1); if (Math.abs(r) >= 10) { r = +(r / 10).toFixed(k - 1); e++; }
    if (e >= -2 && e <= 4) { var v = +x.toPrecision(k); return dec(v, Math.max(0, k - 1 - e)); }
    return dec(r, k - 1) + ' × 10' + sup(e);
  }
  function sq(n) { var k = 1, m = n; for (var i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return { k: k, m: m }; }   /* √n = k√m */
  function fsq(n) { var s = sq(n); return s.m === 1 ? String(s.k) : (s.k === 1 ? '' : s.k) + '√' + s.m; }
  function lin(a, b, v) { /* écrit a·v + b proprement */ v = v || 'x'; if (!a) return M(b); var s = (a === 1 ? '' : a === -1 ? '−' : M(a)) + v; if (b) s += (b > 0 ? ' + ' : ' − ') + Math.abs(b); return s; }
  function polyS(c, v) {   /* c[i] = coefficient de v^i, affichage décroissant */
    v = v || 'x'; var out = '';
    for (var i = c.length - 1; i >= 0; i--) { var a = c[i]; if (!a) continue; var abs = Math.abs(a), pw = i === 0 ? '' : i === 1 ? v : v + sup(i), coef = (abs === 1 && i > 0) ? '' : String(abs);
      out += (out ? (a < 0 ? ' − ' : ' + ') : (a < 0 ? '−' : '')) + coef + pw; }
    return out || '0';
  }
  function binom(n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
  function arr(n, k) { var r = 1; for (var i = 0; i < k; i++) r *= (n - i); return r; }
  function Q(q, points, correction, modele, lines) { return { q: q, points: points, lines: lines || 5, correction: correction, modele: modele }; }
  function X(v, a) { return a === 0 ? v : a > 0 ? v + ' − ' + a : v + ' + ' + (-a); }
  function PX(v, a) { return a === 0 ? v : '(' + X(v, a) + ')'; }
  function SG(c) { return c === 0 ? '' : c > 0 ? ' + ' + c : ' − ' + (-c); }
  function K(a) { return a === 1 ? '' : a === -1 ? '−' : M(a); }
  function L2(u, x0, w, y0) {   /* u(x − x0) + w(y − y0), sans termes nuls */
    var out = ''; [[u, 'x', x0], [w, 'y', y0]].forEach(function (t) { if (!t[0]) return; var c = Math.abs(t[0]), body = (c === 1 ? '' : c) + PX(t[1], t[2]);
      out += out ? (t[0] > 0 ? ' + ' : ' − ') + body : (t[0] < 0 ? '−' : '') + body; }); return out || '0'; }
  function sgf(p) { return p.n === 0 ? '' : p.n > 0 ? ' + ' + fq(p) : ' − ' + fq(Fr(-p.n, p.d)); }
  function rt(n) { var f = fsq(n); return f === '√' + n ? f : '√' + n + ' = ' + f; }
  function mono(p) { return (p.n === p.d ? '' : fq(p)) + 'x'; }
  var B = function (t) { return '<b>' + t + '</b>'; };

  var G = {};
  /* =========================== MATHÉMATIQUES =========================== */

  /* --- logique : équation irrationnelle par conditions + raisonnement --- */
  G.m_logique = { subject: 'maths', ch: [0], pts: 6, gen: function (r) {
    var s, t, b, a, ok = false, g = 0;
    while (!ok && g++ < 200) { s = r.int(-2, 6); t = r.int(-9, 4); if ((s + t) % 2 === 0 || s === t) continue; b = (1 - s - t) / 2; a = b * b - s * t; ok = (s >= -b) && (t < -b) && (s + a >= 0) && a !== 0 && b !== 0; }
    var n0 = r.int(2, 5);
    return { titre: 'Raisonnements et équation', ch: [0], questions: [
      Q('Résoudre dans ℝ l\'équation (E) : √' + PX('x', -a) + ' = ' + lin(1, b) + '.', 3,
        'Conditions : ' + X('x', -a) + ' ≥ 0 et ' + lin(1, b) + ' ≥ 0, soit x ≥ ' + M(Math.max(-a, -b)) + '.<br>En élevant au carré : x ' + (a > 0 ? '+ ' + a : '− ' + (-a)) + ' = (' + lin(1, b) + ')² ⟺ ' + polyS([b * b - a, 2 * b - 1, 1]) + ' = 0 ⟺ x = ' + M(s) + ' ou x = ' + M(t) + '.<br>' + M(t) + ' < ' + M(-b) + ' est rejeté. ' + B('S = {' + M(s) + '}') + '.',
        '<b>Puisqu\'</b>une racine carrée est positive, l\'équation impose ' + lin(1, b) + ' ≥ 0, c\'est-à-dire x ≥ ' + M(-b) + ' ; de plus ' + X('x', -a) + ' ≥ 0.<br>Pour x ≥ ' + M(Math.max(-a, -b)) + ', les deux membres sont positifs, <b>donc</b> (E) ⟺ x ' + (a > 0 ? '+ ' + a : '− ' + (-a)) + ' = (' + lin(1, b) + ')².<br><b>Alors</b> ' + polyS([b * b - a, 2 * b - 1, 1]) + ' = 0, <b>d\'où</b> ' + PX('x', s) + '' + PX('x', t) + ' = 0.<br><b>Or</b> ' + M(t) + ' < ' + M(-b) + ' : cette valeur ne vérifie pas la condition. <b>Par conséquent</b> S = {' + M(s) + '}.', 6),
      Q('Montrer par récurrence que pour tout entier n ≥ 1 : 1 + 3 + 5 + … + (2n − 1) = n².', 2,
        'Initialisation : pour n = 1, 1 = 1² ✓.<br>Hérédité : si 1 + 3 + … + (2n − 1) = n², alors 1 + 3 + … + (2n − 1) + (2n + 1) = n² + 2n + 1 = (n + 1)².<br>' + B('La propriété est vraie pour tout n ≥ 1') + '.',
        '<b>Initialisation :</b> pour n = 1, le membre de gauche vaut 1 et 1² = 1, <b>donc</b> la propriété est vraie au rang 1.<br><b>Hérédité :</b> soit n ≥ 1 ; supposons que 1 + 3 + … + (2n − 1) = n². <b>Alors</b> 1 + 3 + … + (2n − 1) + (2n + 1) = n² + 2n + 1 = (n + 1)², <b>donc</b> la propriété est vraie au rang n + 1.<br><b>Conclusion :</b> d\'après le principe de récurrence, pour tout n ≥ 1, 1 + 3 + … + (2n − 1) = n².', 7),
      Q('Écrire la négation de la proposition P : (∀x ∈ ℝ) : x² + ' + n0 + 'x + ' + (n0 * n0) + ' > 0, puis dire si P est vraie.', 1,
        'Négation : (∃x ∈ ℝ) : x² + ' + n0 + 'x + ' + (n0 * n0) + ' ≤ 0. Δ = ' + (n0 * n0) + ' − ' + (4 * n0 * n0) + ' = ' + M(-3 * n0 * n0) + ' < 0 : le trinôme est toujours strictement positif, ' + B('P est vraie') + '.',
        'La négation de « ∀ … > 0 » est « ∃ … ≤ 0 » : non(P) : (∃x ∈ ℝ) : x² + ' + n0 + 'x + ' + (n0 * n0) + ' ≤ 0.<br><b>Or</b> Δ = ' + M(-3 * n0 * n0) + ' < 0 et le coefficient de x² est positif, <b>donc</b> le trinôme est strictement positif pour tout réel x. <b>Ainsi</b> P est vraie.', 4)
    ], check: { s: s, t: t, a: a, b: b } };
  } };

  /* --- ensembles : intervalle par valeur absolue + application --- */
  G.m_ensembles = { subject: 'maths', ch: [1], pts: 6, gen: function (r) {
    var k = r.pick([2, 3, 4]), c = r.int(1, 6) * k, m = r.nz(-6, 6), lo = Fr(m - c, k), hi = Fr(m + c, k), p = r.int(-3, 3), q = r.int(-5, 3), y0 = q + r.pick([1, 4, 9, 16]);
    var root = Math.sqrt(y0 - q);
    return { titre: 'Ensembles et applications', ch: [1], questions: [
      Q('Écrire sous forme d\'intervalle A = {x ∈ ℝ : |' + k + 'x ' + (m > 0 ? '− ' + m : '+ ' + (-m)) + '| ≤ ' + c + '}.', 2,
        '−' + c + ' ≤ ' + k + 'x ' + (m > 0 ? '− ' + m : '+ ' + (-m)) + ' ≤ ' + c + ' ⟺ ' + M(m - c) + ' ≤ ' + k + 'x ≤ ' + M(m + c) + ' ⟺ ' + fq(lo) + ' ≤ x ≤ ' + fq(hi) + '. ' + B('A = [' + fq(lo) + ' ; ' + fq(hi) + ']') + '.',
        '|X| ≤ ' + c + ' ⟺ −' + c + ' ≤ X ≤ ' + c + ', <b>donc</b> |' + k + 'x ' + (m > 0 ? '− ' + m : '+ ' + (-m)) + '| ≤ ' + c + ' ⟺ ' + M(m - c) + ' ≤ ' + k + 'x ≤ ' + M(m + c) + '.<br><b>Puisque</b> ' + k + ' > 0, on divise sans changer le sens : ' + fq(lo) + ' ≤ x ≤ ' + fq(hi) + '. <b>D\'où</b> A = [' + fq(lo) + ' ; ' + fq(hi) + '].', 4),
      Q('Soit f : ℝ → ℝ, f(x) = (x ' + (p >= 0 ? '− ' + p : '+ ' + (-p)) + ')²' + SG(q) + '. Montrer que f n\'est ni injective ni surjective.', 2,
        'f(' + M(p - 1) + ') = f(' + M(p + 1) + ') = ' + M(q + 1) + ' avec ' + M(p - 1) + ' ≠ ' + M(p + 1) + ' : f n\'est pas injective. f(x) ≥ ' + M(q) + ' pour tout x, donc ' + M(q - 1) + ' n\'a pas d\'antécédent : ' + B('f n\'est pas surjective') + '.',
        'On a f(' + M(p - 1) + ') = (−1)²' + SG(q) + ' = ' + M(q + 1) + ' et f(' + M(p + 1) + ') = 1²' + SG(q) + ' = ' + M(q + 1) + '. <b>Donc</b> deux réels distincts ont la même image : f n\'est pas injective.<br><b>Puisqu\'</b>un carré est positif, f(x) ≥ ' + M(q) + ' pour tout x ; <b>alors</b> ' + M(q - 1) + ' n\'a aucun antécédent. <b>Par conséquent</b> f n\'est pas surjective.', 5),
      Q('Déterminer f⁻¹({' + M(y0) + '}).', 2,
        '' + PX('x', p) + '² = ' + (y0 - q) + ' ⟺ ' + X('x', p) + ' = ' + root + ' ou ' + X('x', p) + ' = −' + root + '. ' + B('f⁻¹({' + M(y0) + '}) = {' + M(p - root) + ' ; ' + M(p + root) + '}') + '.',
        'f(x) = ' + M(y0) + ' ⟺ ' + PX('x', p) + '² = ' + (y0 - q) + ' ⟺ ' + X('x', p) + ' = ±' + root + ', <b>donc</b> x = ' + M(p - root) + ' ou x = ' + M(p + root) + '. <b>D\'où</b> f⁻¹({' + M(y0) + '}) = {' + M(p - root) + ' ; ' + M(p + root) + '}.', 4)
    ], check: { lo: fv(lo), hi: fv(hi), k: k, m: m, c: c, p: p, q: q, y0: y0, sol: [p - root, p + root] } };
  } };

  /* --- généralités sur les fonctions : forme canonique, variations, position --- */
  G.m_fonctions = { subject: 'maths', ch: [2], pts: 6, gen: function (r) {
    var a = r.pick([1, 2, 3]), al = r.nz(-3, 3), be = r.int(-5, 5), c2 = [a * al * al + be, -2 * a * al, a];   // h(x) = a(x−α)² + β
    var x1 = al + r.int(1, 2), x2 = x1 + r.int(1, 3), dA = [a * x1 * x2, -a * (x1 + x2), a];   // h − D = a(x−x1)(x−x2)
    var D = [c2[0] - dA[0], c2[1] - dA[1]];   // droite y = D[1] x + D[0]
    return { titre: 'Trinôme, variations et position relative', ch: [2], questions: [
      Q('Soit h(x) = ' + polyS(c2) + '. Écrire h(x) sous forme canonique.', 2,
        'h(x) = ' + (a === 1 ? '' : a) + '' + PX('x', al) + '²' + SG(be) + ' (on vérifie en développant).',
        (a === 1 ? 'On complète le carré' : 'On factorise par ' + a + ' et on complète le carré') + ' : h(x) = ' + (a === 1 ? '' : a) + '[' + polyS([0, -2 * al, 1]) + ']' + SG(c2[0]) + ' = ' + (a === 1 ? '' : a) + '[' + PX('x', al) + '² − ' + (al * al) + ']' + SG(c2[0]) + '.<br><b>Donc</b> h(x) = ' + (a === 1 ? '' : a) + PX('x', al) + '²' + SG(be) + '.', 5),
      Q('Dresser le tableau de variations de h et préciser son extremum.', 2,
        'h décroissante sur ]−∞ ; ' + M(al) + '], croissante sur [' + M(al) + ' ; +∞[ ; ' + B('minimum ' + M(be) + ' en x = ' + M(al)) + '.',
        '<b>Puisque</b> ' + a + ' > 0 et que ' + PX('x', al) + '² ≥ 0, on a h(x) ≥ ' + M(be) + ' avec égalité pour x = ' + M(al) + '. <b>Donc</b> h admet un minimum égal à ' + M(be) + ' en ' + M(al) + '.<br>De plus, x ↦ ' + PX('x', al) + '² est décroissante sur ]−∞ ; ' + M(al) + '] et croissante sur [' + M(al) + ' ; +∞[ ; <b>alors</b> h a les mêmes variations.', 5),
      Q('Étudier la position de la courbe de h par rapport à la droite (D) : y = ' + polyS(D) + '.', 2,
        'h(x) − (' + polyS(D) + ') = ' + polyS(dA) + ' = ' + (a === 1 ? '' : a) + '' + PX('x', x1) + '' + PX('x', x2) + ' : courbe ' + B('au-dessus') + ' de (D) sur ]−∞ ; ' + M(x1) + '[ ∪ ]' + M(x2) + ' ; +∞[, ' + B('au-dessous') + ' sur ]' + M(x1) + ' ; ' + M(x2) + '[ ; points communs d\'abscisses ' + M(x1) + ' et ' + M(x2) + '.',
        'On étudie le signe de h(x) − (' + polyS(D) + ') = ' + polyS(dA) + ' = ' + (a === 1 ? '' : a) + '' + PX('x', x1) + '' + PX('x', x2) + '.<br><b>Puisque</b> ' + a + ' > 0, ce trinôme est positif à l\'extérieur des racines et négatif entre elles. <b>Donc</b> la courbe est au-dessus de (D) sur ]−∞ ; ' + M(x1) + '[ ∪ ]' + M(x2) + ' ; +∞[ et au-dessous sur ]' + M(x1) + ' ; ' + M(x2) + '[, et elles se coupent aux points d\'abscisses ' + M(x1) + ' et ' + M(x2) + '.', 6)
    ], figCorr: { type: 'courbe', fk: { k: 'poly', c: c2 }, x: [al - 4, al + 4], y: [Math.min(be, Math.min(D[0] + D[1] * (al - 4), D[0] + D[1] * (al + 4))) - 2, be + 12], ob: [{ a: D[1], b: D[0] }], pts: [{ x: al, y: be, l: 'S' }], name: '(C_h)' },
      check: { c2: c2, al: al, be: be, x1: x1, x2: x2, D: D, a: a } };
  } };

  /* --- barycentre en repère --- */
  G.m_barycentre = { subject: 'maths', ch: [3], pts: 6, gen: function (r) {
    var P, w, S, g = 0; do { P = [[r.int(-3, 3), r.int(-3, 3)], [r.int(-3, 4), r.int(-3, 4)], [r.int(-3, 4), r.int(-3, 4)]]; w = [r.int(1, 3), r.int(1, 3), r.pick([-1, 1, 2])]; S = w[0] + w[1] + w[2]; }
    while ((S === 0 || (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]) === 0) && g++ < 200);
    var Gx = Fr(w[0] * P[0][0] + w[1] * P[1][0] + w[2] * P[2][0], S), Gy = Fr(w[0] * P[0][1] + w[1] * P[1][1] + w[2] * P[2][1], S);
    var s01 = w[0] + w[1], Ix = Fr(w[0] * P[0][0] + w[1] * P[1][0], s01), Iy = Fr(w[0] * P[0][1] + w[1] * P[1][1], s01);
    var nm = ['A', 'B', 'C'], pt = function (i) { return nm[i] + '(' + M(P[i][0]) + ' ; ' + M(P[i][1]) + ')'; };
    return { titre: 'Barycentre de trois points', ch: [3], questions: [
      Q('Dans un repère, ' + pt(0) + ', ' + pt(1) + ', ' + pt(2) + '. Justifier l\'existence de G = bar{(A ; ' + w[0] + '), (B ; ' + w[1] + '), (C ; ' + M(w[2]) + ')} et calculer ses coordonnées.', 2.5,
        'Somme des coefficients : ' + S + ' ≠ 0. x_G = (' + w[0] + '×' + fqp(Fr(P[0][0])) + ' + ' + w[1] + '×' + fqp(Fr(P[1][0])) + ' + ' + fqp(Fr(w[2])) + '×' + fqp(Fr(P[2][0])) + ')/' + S + ' = ' + fq(Gx) + ' ; y_G = ' + fq(Gy) + '. ' + B('G(' + fq(Gx) + ' ; ' + fq(Gy) + ')') + '.',
        '<b>Puisque</b> la somme des coefficients vaut ' + w[0] + ' + ' + w[1] + ' + ' + fqp(Fr(w[2])) + ' = ' + S + ' ≠ 0, le barycentre G existe.<br><b>Alors</b> x_G = (' + K(w[0]) + 'x_A + ' + K(w[1]) + 'x_B ' + (w[2] < 0 ? '− ' + K(-w[2]) : '+ ' + K(w[2])) + 'x_C)/' + S + ' = ' + fq(Gx) + ' et y_G = (' + K(w[0]) + 'y_A + ' + K(w[1]) + 'y_B ' + (w[2] < 0 ? '− ' + K(-w[2]) : '+ ' + K(w[2])) + 'y_C)/' + S + ' = ' + fq(Gy) + '.<br><b>D\'où</b> G(' + fq(Gx) + ' ; ' + fq(Gy) + ').', 5),
      Q('Soit I = bar{(A ; ' + w[0] + '), (B ; ' + w[1] + ')}. Calculer les coordonnées de I et montrer que G = bar{(I ; ' + s01 + '), (C ; ' + M(w[2]) + ')}.', 2,
        'I(' + fq(Ix) + ' ; ' + fq(Iy) + ') ; par associativité du barycentre (' + w[0] + ' + ' + w[1] + ' = ' + s01 + ' ≠ 0), ' + B('G = bar{(I ; ' + s01 + '), (C ; ' + M(w[2]) + ')}') + '.',
        '<b>Puisque</b> ' + w[0] + ' + ' + w[1] + ' = ' + s01 + ' ≠ 0, I existe et I(' + fq(Ix) + ' ; ' + fq(Iy) + ').<br>D\'après la propriété d\'associativité, on peut remplacer (A ; ' + w[0] + ') et (B ; ' + w[1] + ') par (I ; ' + s01 + ') ; <b>donc</b> G = bar{(I ; ' + s01 + '), (C ; ' + M(w[2]) + ')}. <b>Par conséquent</b> G, I et C sont alignés.', 5),
      Q('En déduire une relation vectorielle entre IG→ et IC→.', 1.5,
        B('IG→ = ' + fq(Fr(w[2], S)) + ' IC→') + ' (car G = bar{(I ; ' + s01 + '), (C ; ' + M(w[2]) + ')}).',
        '<b>Puisque</b> G = bar{(I ; ' + s01 + '), (C ; ' + M(w[2]) + ')}, on a IG→ = ' + M(w[2]) + '/(' + s01 + ' + ' + fqp(Fr(w[2])) + ') IC→, <b>d\'où</b> IG→ = ' + fq(Fr(w[2], S)) + ' IC→.', 3)
    ], fig: { type: 'repere', x: [Math.min(P[0][0], P[1][0], P[2][0], fv(Gx)) - 1.5, Math.max(P[0][0], P[1][0], P[2][0], fv(Gx)) + 1.5], y: [Math.min(P[0][1], P[1][1], P[2][1], fv(Gy)) - 1.5, Math.max(P[0][1], P[1][1], P[2][1], fv(Gy)) + 1.5], pts: [{ x: P[0][0], y: P[0][1], l: 'A' }, { x: P[1][0], y: P[1][1], l: 'B' }, { x: P[2][0], y: P[2][1], l: 'C' }], poly: P, id: 'b' },
      check: { P: P, w: w, G: [fv(Gx), fv(Gy)], I: [fv(Ix), fv(Iy)], k: w[2] / S } };
  } };

  /* --- produit scalaire en repère orthonormé --- */
  G.m_pscalaire = { subject: 'maths', ch: [4], pts: 7, gen: function (r) {
    var A, Bp, C, det, g = 0;
    do { A = [r.int(-2, 2), r.int(-2, 2)]; Bp = [A[0] + r.int(2, 4), A[1] + r.int(-1, 2)]; C = [A[0] + r.int(-1, 2), A[1] + r.int(3, 5)]; det = (Bp[0] - A[0]) * (C[1] - A[1]) - (Bp[1] - A[1]) * (C[0] - A[0]); } while ((det === 0) && g++ < 100);
    var u = [Bp[0] - A[0], Bp[1] - A[1]], v = [C[0] - A[0], C[1] - A[1]], dot = u[0] * v[0] + u[1] * v[1], ab2 = u[0] * u[0] + u[1] * u[1], ac2 = v[0] * v[0] + v[1] * v[1];
    var hc = -(u[0] * C[0] + u[1] * C[1]);   // hauteur : u0 x + u1 y + hc = 0
    var na = u[1], nb = -u[0], nc = -(na * A[0] + nb * A[1]);   // (AB) : u1 x − u0 y + nc = 0
    var num = Math.abs(na * C[0] + nb * C[1] + nc), sqa = sq(ab2), dist = num + '/' + fsq(ab2);
    var distR = (function () { var g2 = gcd(num, ab2), nn = num / g2, dd = ab2 / g2; var s = sq(ab2); return s.m === 1 ? fq(Fr(num, s.k)) : (nn === 1 ? '' : nn) + '√' + ab2 + '/' + dd; })();
    var pt = function (n0, p) { return n0 + '(' + M(p[0]) + ' ; ' + M(p[1]) + ')'; };
    return { titre: 'Produit scalaire dans un repère orthonormé', ch: [4], questions: [
      Q('Dans un repère orthonormé, ' + pt('A', A) + ', ' + pt('B', Bp) + ', ' + pt('C', C) + '. Calculer AB→·AC→ puis cos(BÂC).', 2,
        'AB→(' + M(u[0]) + ' ; ' + M(u[1]) + '), AC→(' + M(v[0]) + ' ; ' + M(v[1]) + ') : ' + B('AB→·AC→ = ' + M(dot)) + ' ; AB = ' + fsq(ab2) + ', AC = ' + fsq(ac2) + ', ' + B('cos(BÂC) = ' + M(dot) + '/(' + fsq(ab2) + ' × ' + fsq(ac2) + ')') + '.',
        'On a AB→(' + M(u[0]) + ' ; ' + M(u[1]) + ') et AC→(' + M(v[0]) + ' ; ' + M(v[1]) + '). <b>Puisque</b> le repère est orthonormé, AB→·AC→ = ' + fqp(Fr(u[0])) + '×' + fqp(Fr(v[0])) + ' + ' + fqp(Fr(u[1])) + '×' + fqp(Fr(v[1])) + ' = ' + M(dot) + '.<br>De plus AB = ' + rt(ab2) + ' et AC = ' + rt(ac2) + '. <b>Or</b> AB→·AC→ = AB × AC × cos(BÂC), <b>donc</b> cos(BÂC) = ' + M(dot) + '/(' + fsq(ab2) + ' × ' + fsq(ac2) + ').', 6),
      Q('Déterminer une équation cartésienne de la hauteur (h) issue de C du triangle ABC.', 2,
        '(h) passe par C et AB→ en est un vecteur normal : ' + B(polyS([0, u[0]]).replace('x', 'x') + (u[1] ? (u[1] > 0 ? ' + ' : ' − ') + (Math.abs(u[1]) === 1 ? '' : Math.abs(u[1])) + 'y' : '') + ' ' + (hc >= 0 ? '+ ' + hc : '− ' + (-hc)) + ' = 0') + '.',
        'Soit M(x ; y). <b>Puisque</b> (h) est perpendiculaire à (AB) et passe par C, M ∈ (h) ⟺ CM→·AB→ = 0 ⟺ ' + L2(u[0], C[0], u[1], C[1]) + ' = 0.<br><b>D\'où</b> (h) : ' + polyS([0, u[0]]) + (u[1] ? (u[1] > 0 ? ' + ' : ' − ') + (Math.abs(u[1]) === 1 ? '' : Math.abs(u[1])) + 'y' : '') + ' ' + (hc >= 0 ? '+ ' + hc : '− ' + (-hc)) + ' = 0.', 5),
      Q('Calculer la distance du point C à la droite (AB), puis l\'aire du triangle ABC.', 3,
        '(AB) : ' + polyS([0, na]) + (nb ? (nb > 0 ? ' + ' : ' − ') + (Math.abs(nb) === 1 ? '' : Math.abs(nb)) + 'y' : '') + ' ' + (nc >= 0 ? '+ ' + nc : '− ' + (-nc)) + ' = 0 ; ' + B('d(C ; (AB)) = ' + distR) + ' ; ' + B('aire = ' + fq(Fr(Math.abs(det), 2))) + '.',
        'Un vecteur directeur de (AB) est AB→(' + M(u[0]) + ' ; ' + M(u[1]) + '), <b>donc</b> n→(' + M(na) + ' ; ' + M(nb) + ') est normal à (AB) : (AB) : ' + polyS([0, na]) + (nb ? (nb > 0 ? ' + ' : ' − ') + (Math.abs(nb) === 1 ? '' : Math.abs(nb)) + 'y' : '') + ' ' + (nc >= 0 ? '+ ' + nc : '− ' + (-nc)) + ' = 0 (A vérifie l\'équation).<br><b>Alors</b> d(C ; (AB)) = |' + M(na) + '×' + fqp(Fr(C[0])) + ' + ' + fqp(Fr(nb)) + '×' + fqp(Fr(C[1])) + ' + ' + fqp(Fr(nc)) + '|/√(' + (na * na) + ' + ' + (nb * nb) + ') = ' + num + '/' + fsq(ab2) + ' = ' + distR + '.<br><b>D\'où</b> aire(ABC) = ½ × AB × d(C ; (AB)) = ½ × ' + fsq(ab2) + ' × ' + num + '/' + fsq(ab2) + ' = ' + fq(Fr(Math.abs(det), 2)) + '.', 7)
    ], fig: { type: 'repere', x: [Math.min(A[0], Bp[0], C[0]) - 1.5, Math.max(A[0], Bp[0], C[0]) + 1.5], y: [Math.min(A[1], Bp[1], C[1]) - 1.5, Math.max(A[1], Bp[1], C[1]) + 1.5], pts: [{ x: A[0], y: A[1], l: 'A' }, { x: Bp[0], y: Bp[1], l: 'B' }, { x: C[0], y: C[1], l: 'C' }], poly: [A, Bp, C], id: 'p' },
      check: { A: A, B: Bp, C: C, dot: dot, h: [u[0], u[1], hc], dist: num / Math.sqrt(ab2), area: Math.abs(det) / 2 } };
  } };

  /* --- trigonométrie : a cos x + b sin x = r cos(x − φ) --- */
  var TR = [{ a: '1', b: '√3', av: 1, bv: Math.sqrt(3), r: 2, phi: 4 }, { a: '√3', b: '1', av: Math.sqrt(3), bv: 1, r: 2, phi: 2 }, { a: '1', b: '1', av: 1, bv: 1, r: '√2', rv: Math.SQRT2, phi: 3 }, { a: '√3', b: '−1', av: Math.sqrt(3), bv: -1, r: 2, phi: -2 }, { a: '1', b: '−√3', av: 1, bv: -Math.sqrt(3), r: 2, phi: -4 }, { a: '−1', b: '√3', av: -1, bv: Math.sqrt(3), r: 2, phi: 8 }];
  var CV = [{ c: '1/2', k: 4, cv: 0.5 }, { c: '√2/2', k: 3, cv: Math.SQRT1_2 }, { c: '√3/2', k: 2, cv: Math.sqrt(3) / 2 }, { c: '0', k: 6, cv: 0 }, { c: '−1/2', k: 8, cv: -0.5 }];
  function piS(k) { k = ((k % 24) + 24) % 24; if (k === 0) return '0'; var f = Fr(k, 12); return (f.n === 1 ? '' : f.n) + 'π' + (f.d === 1 ? '' : '/' + f.d); }
  G.m_trigo = { subject: 'maths', ch: [5], pts: 7, gen: function (r) {
    var t = r.pick(TR), c = r.pick(CV), rv = t.rv || t.r, rhs = t.r === 2 ? (c.c === '0' ? '0' : c.c === '1/2' ? '1' : c.c === '−1/2' ? '−1' : c.c.replace('/2', '')) : (c.c === '0' ? '0' : c.c === '1/2' ? '√2/2' : c.c === '−1/2' ? '−√2/2' : c.c === '√2/2' ? '1' : '√6/2');
    var sols = [t.phi + c.k, t.phi - c.k].map(function (k) { return ((k % 24) + 24) % 24; }).filter(function (v, i, s) { return s.indexOf(v) === i; }).sort(function (x, y) { return x - y; });
    var bAbs = t.b[0] === '−' ? t.b.slice(1) : t.b, expr = (t.a === '1' ? '' : t.a === '−1' ? '−' : t.a + ' ') + 'cos x ' + (t.b[0] === '−' ? '− ' : '+ ') + (bAbs === '1' ? '' : bAbs + ' ') + 'sin x';
    var phiS = t.phi < 0 ? '−' + piS(-t.phi) : piS(t.phi), xph = t.phi < 0 ? 'x + ' + piS(-t.phi) : 'x − ' + piS(t.phi);
    return { titre: 'Transformation de a cos x + b sin x', ch: [5], questions: [
      Q('Écrire ' + expr + ' sous la forme r cos(x − φ) avec r > 0.', 3,
        'r = √(a² + b²) = ' + t.r + ' et cos φ = a/r, sin φ = b/r donnent φ = ' + phiS + '. ' + B(expr + ' = ' + t.r + ' cos(' + xph + ')') + '.',
        'On pose r = √(a² + b²) = ' + t.r + '. <b>Alors</b> ' + expr + ' = ' + t.r + '[(' + t.a + '/' + t.r + ') cos x + (' + t.b + '/' + t.r + ') sin x].<br><b>Or</b> cos(' + phiS + ') = ' + t.a + '/' + t.r + ' et sin(' + phiS + ') = ' + t.b + '/' + t.r + ', <b>donc</b> ' + expr + ' = ' + t.r + '[cos φ cos x + sin φ sin x] = ' + t.r + ' cos(x − φ) avec φ = ' + phiS + '.', 6),
      Q('Résoudre dans [0 ; 2π[ l\'équation ' + expr + ' = ' + rhs + '.', 4,
        'cos(x − φ) = ' + c.c + ' = cos(' + piS(c.k) + ') ⟺ x = φ ± ' + piS(c.k) + ' + 2kπ. ' + B('S = {' + sols.map(piS).join(' ; ') + '}') + '.',
        'D\'après la question précédente, l\'équation s\'écrit ' + t.r + ' cos(' + xph + ') = ' + rhs + ', <b>c\'est-à-dire</b> cos(' + xph + ') = ' + c.c + ' = cos(' + piS(c.k) + ').<br><b>Donc</b> x − φ = ' + piS(c.k) + ' + 2kπ ou x − φ = −' + piS(c.k) + ' + 2kπ (k ∈ ℤ), <b>d\'où</b> x = ' + phiS + ' + ' + piS(c.k) + ' + 2kπ ou x = ' + phiS + ' − ' + piS(c.k) + ' + 2kπ.<br><b>Puisque</b> x ∈ [0 ; 2π[, on obtient S = {' + sols.map(piS).join(' ; ') + '}.', 7)
    ], figCorr: { type: 'trigo', angle: (t.phi * 15 + 360) % 360, label: 'φ' }, check: { av: t.av, bv: t.bv, r: rv, phi: t.phi * Math.PI / 12, rhs: rv * c.cv, sols: sols.map(function (k) { return k * Math.PI / 12; }) } };
  } };

  /* --- suites : récurrente affine + suite auxiliaire géométrique --- */
  G.m_suites = { subject: 'maths', ch: [6], pts: 8, gen: function (r) {
    var q = r.pick([Fr(1, 2), Fr(1, 3), Fr(2, 3), Fr(1, 4), Fr(3, 4)]), l = r.nz(-4, 8), b = Fr(l * (q.d - q.n), q.d), u0 = l + r.nz(-6, 6);
    var u1 = fa(fm(q, Fr(u0)), b), u2 = fa(fm(q, u1), b), v0 = u0 - l;
    var qs = fq(q), bs = b.n >= 0 ? '+ ' + fq(b) : '− ' + fq(Fr(-b.n, b.d));
    return { titre: 'Suite récurrente et suite auxiliaire', ch: [6], questions: [
      Q('Soit (uₙ) définie par u₀ = ' + M(u0) + ' et uₙ₊₁ = ' + qs + ' uₙ ' + bs + '. Calculer u₁ et u₂.', 1.5,
        B('u₁ = ' + fq(u1)) + ' et ' + B('u₂ = ' + fq(u2)) + '.',
        'Par définition, u₁ = ' + qs + ' × ' + fqp(Fr(u0)) + ' ' + bs + ' = ' + fq(u1) + ', <b>puis</b> u₂ = ' + qs + ' × ' + fqp(u1) + ' ' + bs + ' = ' + fq(u2) + '.', 3),
      Q('On pose vₙ = ' + X('uₙ', l) + '. Montrer que (vₙ) est une suite géométrique ; préciser sa raison et son premier terme.', 2.5,
        'vₙ₊₁ = ' + X('uₙ₊₁', l) + ' = ' + qs + ' uₙ ' + bs + SG(-l) + ' = ' + qs + ' uₙ' + sgf(fs(b, Fr(l))) + ' = ' + qs + '(' + X('uₙ', l) + ') = ' + qs + ' vₙ : ' + B('géométrique de raison ' + qs + ', v₀ = ' + M(v0)) + '.',
        'Pour tout n ∈ ℕ, vₙ₊₁ = ' + X('uₙ₊₁', l) + ' = ' + qs + ' uₙ ' + bs + SG(-l) + ' = ' + qs + ' uₙ' + sgf(fs(b, Fr(l))) + '.<br><b>Or</b> ' + fq(fs(b, Fr(l))) + ' = ' + qs + ' × ' + fqp(Fr(-l)) + ', <b>donc</b> vₙ₊₁ = ' + qs + '(' + X('uₙ', l) + ') = ' + qs + ' vₙ.<br><b>Ainsi</b> (vₙ) est géométrique de raison ' + qs + ' et de premier terme v₀ = ' + X('u₀', l) + ' = ' + M(v0) + '.', 7),
      Q('Exprimer vₙ puis uₙ en fonction de n.', 2,
        B('vₙ = ' + M(v0) + ' × (' + qs + ')ⁿ') + ' et ' + B('uₙ = ' + fq(Fr(l)) + ' ' + (v0 > 0 ? '+ ' + v0 : '− ' + (-v0)) + ' × (' + qs + ')ⁿ') + '.',
        '<b>Puisque</b> (vₙ) est géométrique, vₙ = v₀ × qⁿ = ' + M(v0) + ' × (' + qs + ')ⁿ. <b>Or</b> uₙ = ' + X('vₙ', -l) + ', <b>d\'où</b> uₙ = ' + M(l) + ' ' + (v0 > 0 ? '+ ' + v0 : '− ' + (-v0)) + ' × (' + qs + ')ⁿ.', 4),
      Q('En déduire la limite de la suite (uₙ).', 2,
        '−1 < ' + qs + ' < 1 donc (' + qs + ')ⁿ → 0 : ' + B('lim uₙ = ' + M(l)) + '.',
        '<b>Puisque</b> −1 < ' + qs + ' < 1, on a lim (' + qs + ')ⁿ = 0. <b>Donc</b> lim vₙ = 0 <b>et par conséquent</b> lim uₙ = lim (' + X('vₙ', -l) + ') = ' + M(l) + '. La suite (uₙ) converge vers ' + M(l) + '.', 4)
    ], check: { q: fv(q), b: fv(b), u0: u0, l: l, u1: fv(u1), u2: fv(u2), v0: v0 } };
  } };

  /* --- suite arithmétique --- */
  G.m_arith = { subject: 'maths', ch: [6], pts: 5, gen: function (r) {
    var rr = r.nz(-5, 6), u0 = r.int(-10, 10), i = r.int(2, 5), j = i + r.int(3, 8), N = r.int(10, 25), ui = u0 + i * rr, uj = u0 + j * rr, S = (N + 1) * (2 * u0 + N * rr) / 2;
    return { titre: 'Suite arithmétique', ch: [6], questions: [
      Q('(uₙ) est arithmétique avec u' + sub(i) + ' = ' + M(ui) + ' et u' + sub(j) + ' = ' + M(uj) + '. Déterminer sa raison r et u₀.', 2,
        'u' + sub(j) + ' = u' + sub(i) + ' + ' + (j - i) + 'r donc ' + B('r = ' + M(rr)) + ' et ' + B('u₀ = ' + M(u0)) + '.',
        '<b>Puisque</b> (uₙ) est arithmétique, u' + sub(j) + ' = u' + sub(i) + ' + (' + j + ' − ' + i + ')r, <b>donc</b> ' + M(uj) + ' = ' + M(ui) + ' + ' + (j - i) + 'r <b>d\'où</b> r = (' + M(uj) + ' − ' + fqp(Fr(ui)) + ')/' + (j - i) + ' = ' + M(rr) + '.<br><b>Alors</b> u₀ = u' + sub(i) + ' − ' + i + 'r = ' + M(ui) + ' − ' + i + ' × ' + fqp(Fr(rr)) + ' = ' + M(u0) + '.', 5),
      Q('Calculer S = u₀ + u₁ + … + u' + sub(N) + '.', 3,
        'S compte ' + (N + 1) + ' termes : S = ' + (N + 1) + ' × (u₀ + u' + sub(N) + ')/2 = ' + B(M(S)) + '.',
        'u' + sub(N) + ' = u₀ + ' + N + 'r = ' + M(u0 + N * rr) + '. <b>Or</b> la somme de termes consécutifs d\'une suite arithmétique vaut (nombre de termes) × (premier + dernier)/2, <b>donc</b> S = ' + (N + 1) + ' × (' + M(u0) + ' + ' + fqp(Fr(u0 + N * rr)) + ')/2 = ' + M(S) + '.', 4)
    ], check: { r: rr, u0: u0, S: S, i: i, j: j, N: N } };
    function sub(k) { return String(k).split('').map(function (c) { return '₀₁₂₃₄₅₆₇₈₉'[+c]; }).join(''); }
  } };

  /* --- limites --- */
  G.m_limites = { subject: 'maths', ch: [7], pts: 6, gen: function (r) {
    var a = r.nz(-4, 4), p = r.nz(-5, 5); while (p === -a) p = r.nz(-5, 5);
    var num = [-a * p, p - a, 1];   // (x − a)(x + p)
    var k = r.pick([2, 4, 6, 8, 3, 5]), m = r.int(2, 5), dd = r.int(1, 4), nn = r.int(1, 6) * (r.f() < 0.5 ? -1 : 1);
    return { titre: 'Calculs de limites', ch: [7], questions: [
      Q('Calculer la limite en ' + M(a) + ' de (' + polyS(num) + ')/' + PX('x', a) + '.', 2,
        'Forme 0/0 : ' + polyS(num) + ' = ' + PX('x', a) + '' + PX('x', -p) + ', donc la limite vaut ' + M(a) + ' ' + (p > 0 ? '+ ' + p : '− ' + (-p)) + ' = ' + B(M(a + p)) + '.',
        'En x = ' + M(a) + ', le numérateur et le dénominateur s\'annulent : c\'est une forme indéterminée « 0/0 ». <b>Or</b> ' + M(a) + ' est racine du numérateur, <b>donc</b> ' + polyS(num) + ' = ' + PX('x', a) + '' + PX('x', -p) + '.<br><b>Alors</b> pour x ≠ ' + M(a) + ', l\'expression vaut x ' + (p > 0 ? '+ ' + p : '− ' + (-p)) + ', <b>d\'où</b> la limite : ' + M(a + p) + '.', 5),
      Q('Calculer la limite en +∞ de √(x² + ' + k + 'x) − x.', 2,
        'Conjugué : ' + k + 'x/(√(x² + ' + k + 'x) + x) = ' + k + '/(√(1 + ' + k + '/x) + 1) → ' + B(fq(Fr(k, 2))) + '.',
        'C\'est une forme indéterminée « ∞ − ∞ ». On multiplie par l\'expression conjuguée : √(x² + ' + k + 'x) − x = ((x² + ' + k + 'x) − x²)/(√(x² + ' + k + 'x) + x) = ' + k + 'x/(√(x² + ' + k + 'x) + x).<br><b>Puisque</b> x > 0, on factorise par x : = ' + k + '/(√(1 + ' + k + '/x) + 1). <b>Or</b> ' + k + '/x → 0, <b>donc</b> la limite vaut ' + (k % 2 ? k + '/2' : k + '/2 = ' + fq(Fr(k, 2))) + '.', 6),
      Q('Calculer la limite en +∞ de (' + polyS([nn, 0, m]) + ')/(' + polyS([1, dd, 0]) + ').', 2,
        'Quotient des termes de plus haut degré : ' + m + 'x²/(' + (dd === 1 ? '' : dd) + 'x) → ' + B('+∞') + ' (degré 2 sur degré 1).',
        'En +∞, une fraction rationnelle a la même limite que le quotient de ses termes de plus haut degré : ' + m + 'x²/(' + (dd === 1 ? '' : dd) + 'x) = ' + mono(Fr(m, dd)) + '. <b>Or</b> ' + mono(Fr(m, dd)) + ' → +∞, <b>donc</b> la limite est +∞.', 4)
    ], check: { a: a, p: p, L1: a + p, k: k, L2: k / 2, num: num, m: m, dd: dd, nn: nn } };
  } };

  /* --- dérivation : polynôme de degré 3 --- */
  G.m_derivation = { subject: 'maths', ch: [9], pts: 8, gen: function (r) {
    var al, be; do { al = r.int(-3, 2); be = al + 2 * r.int(1, 2); } while (0);
    var s = al + be, P = al * be, d = r.int(-4, 6), c = [d, 3 * P, -3 * s / 2, 1];   // f'(x) = 3(x−α)(x−β)
    var f = function (x) { return c[0] + c[1] * x + c[2] * x * x + x * x * x; }, x0 = r.int(-2, 3), m = 3 * (x0 - al) * (x0 - be), y0 = f(x0);
    return { titre: 'Dérivée, variations et tangente', ch: [9], questions: [
      Q('Soit f(x) = ' + polyS(c) + '. Calculer f \'(x) et la factoriser.', 2,
        B('f \'(x) = ' + polyS([3 * P, -3 * s, 3]) + ' = 3' + PX('x', al) + '' + PX('x', be) + '') + '.',
        'f est une fonction polynôme, <b>donc</b> elle est dérivable sur ℝ et f \'(x) = ' + polyS([3 * P, -3 * s, 3]) + ' = 3(' + polyS([P, -s, 1]) + ').<br><b>Or</b> ' + M(al) + ' et ' + M(be) + ' sont les racines de ' + polyS([P, -s, 1]) + ' (leur somme vaut ' + M(s) + ' et leur produit ' + M(P) + '), <b>d\'où</b> f \'(x) = 3' + PX('x', al) + '' + PX('x', be) + '.', 5),
      Q('Étudier le signe de f \'(x) et dresser le tableau de variations de f.', 3,
        'f croissante sur ]−∞ ; ' + M(al) + '], décroissante sur [' + M(al) + ' ; ' + M(be) + '], croissante sur [' + M(be) + ' ; +∞[ ; ' + B('max local f(' + M(al) + ') = ' + M(f(al))) + ', ' + B('min local f(' + M(be) + ') = ' + M(f(be))) + '.',
        '<b>Puisque</b> f \'(x) est un trinôme de coefficient 3 > 0 et de racines ' + M(al) + ' et ' + M(be) + ', il est positif sur ]−∞ ; ' + M(al) + '] ∪ [' + M(be) + ' ; +∞[ et négatif sur [' + M(al) + ' ; ' + M(be) + '].<br><b>Donc</b> f est croissante sur ]−∞ ; ' + M(al) + '], décroissante sur [' + M(al) + ' ; ' + M(be) + '] et croissante sur [' + M(be) + ' ; +∞[.<br><b>Alors</b> f admet un maximum local f(' + M(al) + ') = ' + M(f(al)) + ' et un minimum local f(' + M(be) + ') = ' + M(f(be)) + '.', 7),
      Q('Déterminer une équation de la tangente (T) à la courbe de f au point d\'abscisse ' + M(x0) + '.', 3,
        'f(' + M(x0) + ') = ' + M(y0) + ', f \'(' + M(x0) + ') = ' + M(m) + ' : ' + B('(T) : y = ' + polyS([y0 - m * x0, m])) + '.',
        'L\'équation de la tangente en x₀ = ' + M(x0) + ' est y = f \'(x₀)(x − x₀) + f(x₀). <b>Or</b> f(' + M(x0) + ') = ' + M(y0) + ' et f \'(' + M(x0) + ') = ' + M(m) + ', <b>donc</b> (T) : y = ' + (m === 0 ? M(y0) : K(m) + PX('x', x0) + SG(y0)) + ', <b>soit</b> y = ' + polyS([y0 - m * x0, m]) + '.', 5)
    ], figCorr: { type: 'courbe', fk: { k: 'poly', c: c }, x: [al - 2.5, be + 2.5], y: [Math.min(f(be), f(al - 2.5)) - 2, Math.max(f(al), f(be + 2.5)) + 2], tan: { x0: x0, m: m, y0: y0 }, pts: [{ x: al, y: f(al), l: '' }, { x: be, y: f(be), l: '' }], name: '(C_f)' },
      check: { c: c, al: al, be: be, x0: x0, m: m, y0: y0, fal: f(al), fbe: f(be) } };
  } };

  /* --- étude d'une fonction homographique + courbe --- */
  G.m_etude = { subject: 'maths', ch: [10, 2], pts: 10, gen: function (r) {
    var a = r.nz(-3, 3), c = r.int(-3, 3), k = r.nz(-6, 6), b = k - a * c;   // f(x) = (ax+b)/(x−c) = a + k/(x−c)
    var f = function (x) { return (a * x + b) / (x - c); }, inc = k < 0, m = r.nz(-5, 5); while (m === a) m = r.nz(-5, 5);
    var xs = Fr(k + (m - a) * c, m - a);   // f(x) = m ⟺ x − c = k/(m − a)
    return { titre: 'Étude d\'une fonction homographique', ch: [10, 2], questions: [
      Q('Soit f(x) = (' + lin(a, b) + ')/' + PX('x', c) + '. Déterminer Df et montrer que f(x) = ' + M(a) + ' ' + (k > 0 ? '+ ' + k : '− ' + (-k)) + '/' + PX('x', c) + '.', 2,
        B('Df = ℝ \\ {' + M(c) + '}') + ' ; ' + K(a) + PX('x', c) + ' + ' + fqp(Fr(k)) + ' = ' + lin(a, b) + ' ✓.',
        'f est définie si ' + X('x', c) + ' ≠ 0, <b>donc</b> Df = ℝ \\ {' + M(c) + '}.<br>Pour x ∈ Df, ' + M(a) + ' + ' + fqp(Fr(k)) + '/' + PX('x', c) + ' = (' + K(a) + PX('x', c) + ' + ' + fqp(Fr(k)) + ')/' + PX('x', c) + ' = (' + lin(a, b) + ')/' + PX('x', c) + ' = f(x).', 5),
      Q('Calculer les limites de f aux bornes de Df et en déduire les asymptotes de sa courbe (C).', 2.5,
        'lim f = ' + M(a) + ' en ±∞ : ' + B('asymptote horizontale y = ' + M(a)) + ' ; en ' + M(c) + ' : limites infinies, ' + B('asymptote verticale x = ' + M(c)) + '.',
        '<b>Puisque</b> ' + fqp(Fr(k)) + '/' + PX('x', c) + ' → 0 quand x → ±∞, on a lim f(x) = ' + M(a) + ' en −∞ et en +∞ : <b>donc</b> la droite y = ' + M(a) + ' est asymptote horizontale.<br>Quand x → ' + M(c) + '⁺, ' + X('x', c) + ' → 0⁺ <b>donc</b> f(x) → ' + (k > 0 ? '+∞' : '−∞') + ' ; quand x → ' + M(c) + '⁻, f(x) → ' + (k > 0 ? '−∞' : '+∞') + '. <b>D\'où</b> la droite x = ' + M(c) + ' est asymptote verticale.', 6),
      Q('Calculer f \'(x) et dresser le tableau de variations de f.', 2.5,
        B('f \'(x) = ' + M(-k) + '/' + PX('x', c) + '²') + ' : f est ' + B(inc ? 'croissante' : 'décroissante') + ' sur ]−∞ ; ' + M(c) + '[ et sur ]' + M(c) + ' ; +∞[.',
        'f(x) = ' + M(a) + ' + ' + (k === 1 ? '' : fqp(Fr(k))) + PX('x', c) + '⁻¹, <b>donc</b> f \'(x) = ' + (k < 0 ? '−' + fqp(Fr(k)) + '/' + PX('x', c) + '² = ' : '') + M(-k) + '/' + PX('x', c) + '².<br><b>Puisque</b> ' + PX('x', c) + '² > 0, f \'(x) est du signe de ' + M(-k) + ', <b>donc</b> f \'(x) ' + (inc ? '> 0' : '< 0') + ' : f est ' + (inc ? 'strictement croissante' : 'strictement décroissante') + ' sur chacun des intervalles ]−∞ ; ' + M(c) + '[ et ]' + M(c) + ' ; +∞[.', 6),
      Q('Montrer que le point I(' + M(c) + ' ; ' + M(a) + ') est centre de symétrie de (C), puis résoudre f(x) = ' + M(m) + '.', 3,
        'f(' + M(c) + ' + h) + f(' + M(c) + ' − h) = 2 × ' + fqp(Fr(a)) + ' ; ' + B('S = {' + fq(xs) + '}') + '.',
        'Pour h ≠ 0, f(' + M(c) + ' + h) = ' + M(a) + ' + ' + fqp(Fr(k)) + '/h et f(' + M(c) + ' − h) = ' + M(a) + ' − ' + fqp(Fr(k)) + '/h. <b>Donc</b> f(' + M(c) + ' + h) + f(' + M(c) + ' − h) = ' + M(2 * a) + ' = 2 × ' + fqp(Fr(a)) + ' : I(' + M(c) + ' ; ' + M(a) + ') est centre de symétrie.<br>f(x) = ' + M(m) + ' ⟺ ' + fqp(Fr(k)) + '/' + PX('x', c) + ' = ' + M(m - a) + ' ⟺ ' + X('x', c) + ' = ' + fq(Fr(k, m - a)) + ', <b>d\'où</b> x = ' + fq(xs) + ' (qui appartient bien à Df). S = {' + fq(xs) + '}.', 7)
    ], figCorr: { type: 'courbe', fk: { k: 'rat', num: [b, a], den: [-c, 1] }, x: [c - 6, c + 6], y: [a - 7, a + 7], va: [c], ha: [a], pts: [{ x: c, y: a, l: 'I' }], name: '(C)' },
      check: { a: a, b: b, c: c, k: k, m: m, xs: fv(xs) } };
  } };

  /* --- cercle : équation, tangente, intersection avec une droite --- */
  var PY = [[3, 4, 5], [4, 3, 5], [0, 5, 5], [5, 0, 5], [6, 8, 10], [8, 6, 10], [0, 3, 3], [3, 0, 3], [0, 2, 2], [2, 0, 2]];
  G.m_cercle = { subject: 'maths', ch: [11], pts: 7, gen: function (r) {
    var a = r.int(-3, 3), b = r.int(-3, 3), rr = r.pick([2, 3, 5, 5, 10]), off = PY.filter(function (p) { return p[2] === rr; }), o1 = r.pick(off), sg = [r.sign(), r.sign()];
    var T = [a + sg[0] * o1[0], b + sg[1] * o1[1]], o2 = r.pick(off.filter(function (p) { return p !== o1; }).concat([[o1[1], o1[0], rr]])), sg2 = [r.sign(), r.sign()], U = [a + sg2[0] * o2[0], b + sg2[1] * o2[1]];
    if (U[0] === T[0] && U[1] === T[1]) U = [2 * a - T[0], 2 * b - T[1]];
    var c0 = a * a + b * b - rr * rr, eq = ('x² + y² ' + (a ? (a > 0 ? '− ' + 2 * a : '+ ' + (-2 * a)) + 'x ' : '') + (b ? (b > 0 ? '− ' + 2 * b : '+ ' + (-2 * b)) + 'y ' : '') + (c0 ? (c0 > 0 ? '+ ' + c0 : '− ' + (-c0)) : '')).replace(/\s+$/, '') + ' = 0';
    var tn = [T[0] - a, T[1] - b], tc = -(tn[0] * T[0] + tn[1] * T[1]);
    var dl = [U[1] - T[1], -(U[0] - T[0])], g = gcd(dl[0], dl[1]); dl = [dl[0] / g, dl[1] / g]; if (dl[0] < 0 || (dl[0] === 0 && dl[1] < 0)) dl = [-dl[0], -dl[1]]; var dc = -(dl[0] * T[0] + dl[1] * T[1]);
    var tsg = (tn[0] < 0 || (tn[0] === 0 && tn[1] < 0)) ? -1 : 1, tnN = [tsg * tn[0], tsg * tn[1]], tcN = tsg * tc;   /* équation affichée avec un premier coefficient positif */
    /* résolution du système (D) ∩ (C) par substitution, comme sur une copie */
    var solve = (function () { var u = dl[0], w = dl[1], A0, B0, C0, gg, r1, r2, v1, v2, sub, varN, othN;
      if (Math.abs(w) === 1) { var m = -u / w, p = -dc / w; A0 = 1 + m * m; B0 = 2 * m * p - 2 * a - 2 * b * m; C0 = p * p - 2 * b * p + c0; sub = 'y = ' + polyS([p, m]); varN = 'x'; othN = 'y'; r1 = T[0]; r2 = U[0]; v1 = T[1]; v2 = U[1]; }
      else if (Math.abs(u) === 1) { var m2 = -w / u, p2 = -dc / u; A0 = 1 + m2 * m2; B0 = 2 * m2 * p2 - 2 * b - 2 * a * m2; C0 = p2 * p2 - 2 * a * p2 + c0; sub = 'x = ' + polyS([p2, m2], 'y'); varN = 'y'; othN = 'x'; r1 = T[1]; r2 = U[1]; v1 = T[0]; v2 = U[0]; }
      else return null;
      gg = gcd(gcd(A0, B0), C0); var eqq = polyS([C0 / gg, B0 / gg, A0 / gg], varN);
      return { chk: [A0, B0, C0, r1, r2], txt: 'De (D), on tire ' + sub + '. En remplaçant dans l\'équation de (C), on obtient ' + polyS([C0, B0, A0], varN) + ' = 0' + (gg !== 1 ? ' ⟺ ' + eqq + ' = 0' : '') + ' ⟺ ' + (A0 / gg === 1 ? '' : A0 / gg) + PX(varN, r1) + PX(varN, r2) + ' = 0, <b>donc</b> ' + varN + ' = ' + M(r1) + ' ou ' + varN + ' = ' + M(r2) + '.<br><b>Alors</b> ' + othN + ' = ' + M(v1) + ' ou ' + othN + ' = ' + M(v2) + ' respectivement. ' }; })();
    function deq(u, w, c) { var s = ''; if (u) s += (u === 1 ? '' : u === -1 ? '−' : M(u)) + 'x'; if (w) s += (s ? (w > 0 ? ' + ' : ' − ') : (w < 0 ? '−' : '')) + (Math.abs(w) === 1 ? '' : Math.abs(w)) + 'y'; if (c) s += (c > 0 ? ' + ' : ' − ') + Math.abs(c); return s + ' = 0'; }
    return { titre: 'Étude analytique d\'un cercle', ch: [11], questions: [
      Q('Dans un repère orthonormé, soit (C) : ' + eq + '. Déterminer son centre Ω et son rayon.', 2,
        '' + PX('x', a) + '² + ' + PX('y', b) + '² = ' + (rr * rr) + ' : ' + B('Ω(' + M(a) + ' ; ' + M(b) + '), r = ' + rr) + '.',
        'On complète les carrés : ' + eq.replace(' = 0', '') + ' = ' + PX('x', a) + '² + ' + PX('y', b) + '² − ' + (a * a + b * b) + ' ' + (c0 >= 0 ? '+ ' + c0 : '− ' + (-c0)) + '.<br><b>Donc</b> (C) : ' + PX('x', a) + '² + ' + PX('y', b) + '² = ' + (rr * rr) + ' ; <b>puisque</b> ' + (rr * rr) + ' > 0, (C) est le cercle de centre Ω(' + M(a) + ' ; ' + M(b) + ') et de rayon √' + (rr * rr) + ' = ' + rr + '.', 5),
      Q('Vérifier que T(' + M(T[0]) + ' ; ' + M(T[1]) + ') ∈ (C) et donner une équation de la tangente à (C) en T.', 2.5,
        '(' + M(T[0] - a) + ')² + (' + M(T[1] - b) + ')² = ' + (rr * rr) + ' ✓ ; ΩT→(' + M(tn[0]) + ' ; ' + M(tn[1]) + ') normal : ' + B(deq(tnN[0], tnN[1], tcN)) + '.',
        '(' + M(T[0]) + ' − ' + fqp(Fr(a)) + ')² + (' + M(T[1]) + ' − ' + fqp(Fr(b)) + ')² = ' + (tn[0] * tn[0]) + ' + ' + (tn[1] * tn[1]) + ' = ' + (rr * rr) + ', <b>donc</b> T ∈ (C).<br>La tangente en T est perpendiculaire au rayon [ΩT], <b>donc</b> ΩT→(' + M(tn[0]) + ' ; ' + M(tn[1]) + ') est un vecteur normal : M(x ; y) ∈ (T) ⟺ TM→·ΩT→ = 0 ⟺ ' + L2(tn[0], T[0], tn[1], T[1]) + ' = 0.<br><b>D\'où</b> (T) : ' + deq(tnN[0], tnN[1], tcN) + '.', 6),
      Q('Soit (D) : ' + deq(dl[0], dl[1], dc) + '. Montrer que (D) coupe (C) et déterminer les points d\'intersection.', 2.5,
        'd(Ω ; (D)) = |' + M(dl[0] * a + dl[1] * b + dc) + '|/√' + (dl[0] * dl[0] + dl[1] * dl[1]) + ' < ' + rr + ' : sécante ; ' + B('points (' + M(T[0]) + ' ; ' + M(T[1]) + ') et (' + M(U[0]) + ' ; ' + M(U[1]) + ')') + '.',
        'd(Ω ; (D)) = |' + M(dl[0]) + '×' + fqp(Fr(a)) + ' + ' + fqp(Fr(dl[1])) + '×' + fqp(Fr(b)) + ' + ' + fqp(Fr(dc)) + '|/√(' + (dl[0] * dl[0]) + ' + ' + (dl[1] * dl[1]) + ') = ' + dec(Math.abs(dl[0] * a + dl[1] * b + dc) / Math.sqrt(dl[0] * dl[0] + dl[1] * dl[1]), 2) + ' < ' + rr + ', <b>donc</b> (D) coupe (C) en deux points.<br>' + (solve ? solve.txt + '<b>D\'où</b>' : 'On résout le système formé par les équations de (D) et de (C) : T(' + M(T[0]) + ' ; ' + M(T[1]) + ') et (' + M(U[0]) + ' ; ' + M(U[1]) + ') vérifient les deux équations. <b>D\'où</b>') + ' (D) ∩ (C) = {(' + M(T[0]) + ' ; ' + M(T[1]) + ') ; (' + M(U[0]) + ' ; ' + M(U[1]) + ')}.', 6)
    ], figCorr: { type: 'repere', x: [a - rr - 1.5, a + rr + 1.5], y: [b - rr - 1.5, b + rr + 1.5], circ: [{ cx: a, cy: b, r: rr }], lines: [{ a: dl[0], b: dl[1], c: dc, l: '(D)' }], pts: [{ x: a, y: b, l: 'Ω' }, { x: T[0], y: T[1], l: 'T' }], id: 'c', w: 380 },
      check: { a: a, b: b, r: rr, T: T, U: U, tan: [tnN[0], tnN[1], tcN], D: [dl[0], dl[1], dc], c0: c0, solve: solve ? solve.chk : null } };
  } };

  /* --- dénombrement --- */
  G.m_denombrement = { subject: 'maths', ch: [12], pts: 7, gen: function (r) {
    var R0 = r.int(3, 6), V = r.int(2, 4), Bw = r.int(2, 4), N = R0 + V + Bw, k = 3;
    var tot = binom(N, 3), uni = binom(R0, 3) + binom(V, 3) + binom(Bw, 3), two = binom(V, 2) * (N - V), atl = tot - binom(N - Bw, 3), ord = arr(N, 3), tri = R0 * V * Bw * 6;
    return { titre: 'Dénombrement : tirages dans une urne', ch: [12], questions: [
      Q('Une urne contient ' + R0 + ' boules rouges, ' + V + ' vertes et ' + Bw + ' blanches. On tire simultanément 3 boules. Combien y a-t-il de tirages possibles ?', 1.5, 'C(' + N + ' ; 3) = ' + B(tot) + '.',
        'Un tirage simultané de 3 boules parmi ' + N + ' est une combinaison, <b>donc</b> le nombre de tirages est C(' + N + ' ; 3) = ' + N + '×' + (N - 1) + '×' + (N - 2) + '/6 = ' + tot + '.', 3),
      Q('Combien de tirages sont unicolores ?', 1.5, 'C(' + R0 + ' ; 3) + C(' + V + ' ; 3) + C(' + Bw + ' ; 3) = ' + B(uni) + '.',
        'Un tirage unicolore contient 3 rouges, ou 3 vertes, ou 3 blanches ; ces cas sont incompatibles, <b>donc</b> on additionne : C(' + R0 + ' ; 3) + C(' + V + ' ; 3) + C(' + Bw + ' ; 3) = ' + binom(R0, 3) + ' + ' + binom(V, 3) + ' + ' + binom(Bw, 3) + ' = ' + uni + '.', 3),
      Q('Combien de tirages contiennent exactement 2 boules vertes ? au moins une boule blanche ?', 2, B(two) + ' tirages ; ' + B(atl) + ' tirages.',
        'Exactement 2 vertes : on choisit 2 vertes parmi ' + V + ' et 1 boule parmi les ' + (N - V) + ' autres, <b>donc</b> C(' + V + ' ; 2) × ' + (N - V) + ' = ' + two + '.<br>Au moins une blanche : c\'est le contraire de « aucune blanche », <b>donc</b> ' + tot + ' − C(' + (N - Bw) + ' ; 3) = ' + tot + ' − ' + binom(N - Bw, 3) + ' = ' + atl + '.', 5),
      Q('On tire maintenant successivement et sans remise 3 boules. Combien de tirages ? Combien comportent les trois couleurs ?', 2, 'A(' + N + ' ; 3) = ' + B(ord) + ' ; ' + R0 + '×' + V + '×' + Bw + '×3! = ' + B(tri) + '.',
        'Un tirage successif sans remise est un arrangement, <b>donc</b> A(' + N + ' ; 3) = ' + N + '×' + (N - 1) + '×' + (N - 2) + ' = ' + ord + '.<br>Trois couleurs : on choisit une boule de chaque couleur (' + R0 + '×' + V + '×' + Bw + ' choix) puis l\'ordre des couleurs (3! = 6), <b>d\'où</b> ' + tri + ' tirages.', 5)
    ], check: { R: R0, V: V, B: Bw, tot: tot, uni: uni, two: two, atl: atl, ord: ord, tri: tri } };
  } };

  /* --- arithmétique --- */
  var PR = [2, 3, 5, 7, 11];
  G.m_arith2 = { subject: 'maths', ch: [13], pts: 7, gen: function (r) {
    var e1 = [r.int(1, 3), r.int(0, 2), r.int(0, 1), r.int(0, 1)], e2 = [r.int(0, 3), r.int(1, 2), r.int(0, 1), r.int(0, 1)];
    if (!e1[2] && !e2[2]) e1[2] = 1; if (e1[3] && e2[3]) e2[3] = 0;
    var P4 = [2, 3, 5, 7], val = function (e) { return e.reduce(function (acc, x, i) { return acc * Math.pow(P4[i], x); }, 1); }, a = val(e1), b = val(e2);
    var fac = function (e) { return e.map(function (x, i) { return x ? P4[i] + (x > 1 ? sup(x) : '') : ''; }).filter(Boolean).join(' × '); };
    var gE = e1.map(function (x, i) { return Math.min(x, e2[i]); }), lE = e1.map(function (x, i) { return Math.max(x, e2[i]); }), pg = val(gE), pp = val(lE);
    var m = r.pick([5, 7, 11, 13]), bs = r.int(2, 6) % m || 2, per = 1; while (Math.pow(bs, per) % m !== 1 && per < 20) per++;
    var ex = r.int(50, 2100), rem = 1; for (var i = 0; i < ex % per; i++) rem = rem * bs % m;
    var nn = -r.int(20, 99), dv = r.int(4, 9), qq = Math.floor(nn / dv), rr = nn - dv * qq;
    return { titre: 'Arithmétique dans ℤ', ch: [13], questions: [
      Q('Effectuer la division euclidienne de ' + M(nn) + ' par ' + dv + '.', 1.5, M(nn) + ' = ' + dv + ' × (' + M(qq) + ') + ' + rr + ' : ' + B('quotient ' + M(qq) + ', reste ' + rr) + '.',
        'On cherche q ∈ ℤ et r ∈ ℕ tels que ' + M(nn) + ' = ' + dv + 'q + r avec 0 ≤ r < ' + dv + '. <b>Or</b> ' + dv + ' × (' + M(qq) + ') = ' + M(dv * qq) + ' ≤ ' + M(nn) + ' < ' + M(dv * (qq + 1)) + ', <b>donc</b> q = ' + M(qq) + ' et r = ' + M(nn) + ' − (' + M(dv * qq) + ') = ' + rr + '.', 3),
      Q('Décomposer a = ' + a + ' et b = ' + b + ' en produits de facteurs premiers ; en déduire pgcd(a ; b) et ppcm(a ; b).', 3,
        'a = ' + fac(e1) + ', b = ' + fac(e2) + ' ; ' + B('pgcd = ' + pg) + ', ' + B('ppcm = ' + pp) + '.',
        'On a a = ' + fac(e1) + ' et b = ' + fac(e2) + '.<br>Le pgcd est le produit des facteurs premiers communs, chacun avec le plus petit exposant : <b>donc</b> pgcd(a ; b) = ' + (fac(gE) && fac(gE) !== String(pg) ? fac(gE) + ' = ' : '') + pg + '.<br>Le ppcm est le produit de tous les facteurs premiers, chacun avec le plus grand exposant : <b>d\'où</b> ppcm(a ; b) = ' + fac(lE) + ' = ' + pp + '. (<i>Contrôle :</i> pgcd × ppcm = ' + (pg * pp) + ' = a × b.)', 6),
      Q('Déterminer le reste de la division euclidienne de ' + bs + sup(ex) + ' par ' + m + '.', 2.5,
        bs + sup(per) + ' ≡ 1 [' + m + '] et ' + ex + ' = ' + per + ' × ' + Math.floor(ex / per) + ' + ' + (ex % per) + ' : ' + B('le reste est ' + rem) + '.',
        'On cherche la plus petite puissance de ' + bs + ' congrue à 1 modulo ' + m + ' : ' + bs + sup(per) + ' ≡ 1 [' + m + '].<br><b>Or</b> ' + ex + ' = ' + per + ' × ' + Math.floor(ex / per) + ' + ' + (ex % per) + ', <b>donc</b> ' + bs + sup(ex) + ' = (' + bs + sup(per) + ')' + sup(Math.floor(ex / per)) + ' × ' + bs + sup(ex % per) + ' ≡ 1 × ' + Math.pow(bs, ex % per) + ' [' + m + '].<br><b>D\'où</b> ' + bs + sup(ex) + ' ≡ ' + rem + ' [' + m + '] : le reste est ' + rem + '.', 5)
    ], check: { a: a, b: b, pg: pg, pp: pp, bs: bs, ex: ex, m: m, rem: rem, nn: nn, dv: dv, qq: qq, rr: rr } };
  } };

  /* --- géométrie dans l'espace : plan par 3 points, droite et plan --- */
  G.m_espace = { subject: 'maths', ch: [15, 14], pts: 7, gen: function (r) {
    var A, Bv, C, n, g = 0;
    do { A = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)]; Bv = [A[0] + r.int(-2, 2), A[1] + r.int(-2, 2), A[2] + r.int(-2, 2)]; C = [A[0] + r.int(-2, 2), A[1] + r.int(-2, 2), A[2] + r.int(-2, 2)];
      var u = [Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; }
    while ((n.every(function (x) { return x === 0; }) || n.filter(function (x) { return x; }).length < 2) && g++ < 300);
    var gg = gcd(gcd(n[0], n[1]), n[2]); n = n.map(function (x) { return x / gg; }); if (n[0] < 0 || (n[0] === 0 && n[1] < 0)) n = n.map(function (x) { return -x; });
    var d = -(n[0] * A[0] + n[1] * A[1] + n[2] * A[2]), dir, M0, g2 = 0; do { dir = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)]; M0 = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]; } while ((n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] === 0) && g2++ < 100);
    var dot = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2], tt = Fr(-(n[0] * M0[0] + n[1] * M0[1] + n[2] * M0[2] + d), dot), I = [0, 1, 2].map(function (i) { return fa(Fr(M0[i]), fm(tt, Fr(dir[i]))); });
    var pe = function (nm, p) { return nm + '(' + p.map(M).join(' ; ') + ')'; }, plane = (function () { var s = ''; ['x', 'y', 'z'].forEach(function (vv, i) { var c = n[i]; if (!c) return; s += (s ? (c > 0 ? ' + ' : ' − ') : (c < 0 ? '−' : '')) + (Math.abs(c) === 1 ? '' : Math.abs(c)) + vv; }); return s + (d ? (d > 0 ? ' + ' : ' − ') + Math.abs(d) : '') + ' = 0'; })();
    var u2 = [Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]], v2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    return { titre: 'Plan défini par trois points, droite et plan', ch: [15, 14], questions: [
      Q('Dans un repère orthonormé de l\'espace, ' + pe('A', A) + ', ' + pe('B', Bv) + ', ' + pe('C', C) + '. Montrer que A, B, C définissent un plan et en déterminer une équation cartésienne.', 3.5,
        'AB→(' + u2.map(M).join(' ; ') + ') et AC→(' + v2.map(M).join(' ; ') + ') non colinéaires ; n→(' + n.map(M).join(' ; ') + ') leur est orthogonal : ' + B('(ABC) : ' + plane) + '.',
        'AB→(' + u2.map(M).join(' ; ') + ') et AC→(' + v2.map(M).join(' ; ') + ') ne sont pas colinéaires (leurs coordonnées ne sont pas proportionnelles), <b>donc</b> A, B, C ne sont pas alignés et définissent un plan.<br>Le vecteur n→(' + n.map(M).join(' ; ') + ') vérifie n→·AB→ = 0 et n→·AC→ = 0, <b>donc</b> il est normal au plan (ABC). <b>Alors</b> (ABC) : ' + plane.replace(/ [+−] \d+ = 0$/, '') + ' + d = 0, et A ∈ (ABC) donne d = ' + M(d) + '. <b>D\'où</b> (ABC) : ' + plane + '.', 7),
      Q('Soit (Δ) la droite passant par ' + pe('M', M0) + ' et dirigée par u→(' + dir.map(M).join(' ; ') + '). Montrer que (Δ) coupe (ABC) et déterminer le point d\'intersection.', 3.5,
        'u→·n→ = ' + M(dot) + ' ≠ 0 : (Δ) coupe le plan ; t = ' + fq(tt) + ', ' + B('I(' + I.map(fq).join(' ; ') + ')') + '.',
        '<b>Puisque</b> u→·n→ = ' + M(dot) + ' ≠ 0, la droite (Δ) n\'est pas parallèle au plan : elle le coupe en un point I.<br>Une représentation paramétrique de (Δ) est x = ' + lin(dir[0], M0[0], 't') + ', y = ' + lin(dir[1], M0[1], 't') + ', z = ' + lin(dir[2], M0[2], 't') + ' (t ∈ ℝ). En remplaçant dans l\'équation du plan, on obtient ' + M(dot) + 't ' + ((n[0] * M0[0] + n[1] * M0[1] + n[2] * M0[2] + d) >= 0 ? '+ ' : '− ') + Math.abs(n[0] * M0[0] + n[1] * M0[1] + n[2] * M0[2] + d) + ' = 0, <b>donc</b> t = ' + fq(tt) + '.<br><b>D\'où</b> I(' + I.map(fq).join(' ; ') + ').', 7)
    ], check: { A: A, B: Bv, C: C, n: n, d: d, M0: M0, dir: dir, I: I.map(fv) } };
  } };

  /* --- sphère --- */
  G.m_sphere = { subject: 'maths', ch: [16], pts: 6, gen: function (r) {
    var c = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], R0 = r.pick([3, 5, 7, 9]), Q4 = { 3: [[1, 2, 2]], 5: [[0, 3, 4], [3, 0, 4]], 7: [[2, 3, 6], [3, 2, 6], [6, 2, 3]], 9: [[1, 4, 8], [4, 4, 7], [8, 1, 4]] }, q = r.pick(Q4[R0]).map(function (x) { return x * r.sign(); });
    var A = [c[0] + q[0], c[1] + q[1], c[2] + q[2]], d0 = -(q[0] * A[0] + q[1] * A[1] + q[2] * A[2]), K = c[0] * c[0] + c[1] * c[1] + c[2] * c[2] - R0 * R0;
    var eqS = 'x² + y² + z² ' + ['x', 'y', 'z'].map(function (v, i) { var k = -2 * c[i]; return k ? (k > 0 ? '+ ' : '− ') + Math.abs(k) + v + ' ' : ''; }).join('') + (K ? (K > 0 ? '+ ' : '− ') + Math.abs(K) + ' ' : '') + '= 0';
    var pl = ['x', 'y', 'z'].map(function (v, i) { var k = q[i]; return k ? (k > 0 ? ' + ' : ' − ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + v : ''; }).join('').replace(/^ \+ /, '').replace(/^ − /, '−') + (d0 ? (d0 > 0 ? ' + ' : ' − ') + Math.abs(d0) : '') + ' = 0';
    return { titre: 'Sphère et plan tangent', ch: [16], questions: [
      Q('Dans un repère orthonormé de l\'espace, soit (S) : ' + eqS + '. Déterminer son centre Ω et son rayon.', 2,
        '' + PX('x', c[0]) + '² + ' + PX('y', c[1]) + '² + ' + PX('z', c[2]) + '² = ' + (R0 * R0) + ' : ' + B('Ω(' + c.map(M).join(' ; ') + '), R = ' + R0) + '.',
        'En complétant les carrés, (S) : ' + PX('x', c[0]) + '² + ' + PX('y', c[1]) + '² + ' + PX('z', c[2]) + '² = ' + (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]) + ' ' + (K > 0 ? '− ' + K : '+ ' + (-K)) + ' = ' + (R0 * R0) + '. <b>Puisque</b> ' + (R0 * R0) + ' > 0, (S) est la sphère de centre Ω(' + c.map(M).join(' ; ') + ') et de rayon ' + R0 + '.', 5),
      Q('Vérifier que A(' + A.map(M).join(' ; ') + ') ∈ (S), puis donner une équation du plan (P) tangent à (S) en A.', 2.5,
        'ΩA = √(' + q.map(function (x) { return x * x; }).join(' + ') + ') = ' + R0 + ' ✓ ; ΩA→ normal : ' + B('(P) : ' + pl) + '.',
        'ΩA→(' + q.map(M).join(' ; ') + ') et ΩA = √(' + q.map(function (x) { return x * x; }).join(' + ') + ') = ' + R0 + ' = R, <b>donc</b> A ∈ (S).<br>Le plan tangent en A est perpendiculaire au rayon [ΩA], <b>donc</b> ΩA→ est un vecteur normal : (P) : ' + pl.replace(/ [+−] \d+ = 0$/, '') + ' + d = 0, <b>et</b> A ∈ (P) donne d = ' + M(d0) + '. <b>D\'où</b> (P) : ' + pl + '.', 6),
      Q('Calculer la distance de Ω au plan (P) et conclure.', 1.5,
        'd(Ω ; (P)) = ' + R0 + ' = R : ' + B('(P) est tangent à (S) en A') + '.',
        'd(Ω ; (P)) = |' + q.map(function (x, i) { return fqp(Fr(x)) + '×' + fqp(Fr(c[i])); }).join(' + ') + ' + ' + fqp(Fr(d0)) + '|/' + R0 + ' = ' + (R0 * R0) + '/' + R0 + ' = ' + R0 + '. <b>Puisque</b> cette distance est égale au rayon, le plan (P) est bien tangent à (S) (en A).', 4)
    ], check: { c: c, R: R0, A: A, q: q, d0: d0, K: K } };
  } };

  /* --- produit vectoriel --- */
  G.m_vectoriel = { subject: 'maths', ch: [17], pts: 7, gen: function (r) {
    var A = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)], a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 4);
    var Bv = [A[0] + a, A[1], A[2]], C = [A[0], A[1] + b, A[2] + c];   /* vecteurs simples → calculs lisibles */
    var u = [a, 0, 0], v = [0, b, c], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], N2 = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
    var g = gcd(gcd(w[0], w[1]), w[2]), nn = w.map(function (x) { return x / g; }); if ((nn[0] || nn[1] || nn[2]) < 0) nn = nn.map(function (x) { return -x; }); var d = -(nn[0] * A[0] + nn[1] * A[1] + nn[2] * A[2]);
    var pl = ['x', 'y', 'z'].map(function (vv, i) { var k = nn[i]; return k ? (k > 0 ? ' + ' : ' − ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + vv : ''; }).join('').replace(/^ \+ /, '').replace(/^ − /, '−') + (d ? (d > 0 ? ' + ' : ' − ') + Math.abs(d) : '') + ' = 0';
    var area = sq(N2), areaS = (area.m === 1 ? fq(Fr(area.k, 2)) : (area.k % 2 === 0 ? (area.k / 2 === 1 ? '' : area.k / 2) + '√' + area.m : (area.k === 1 ? '' : area.k) + '√' + area.m + '/2'));
    return { titre: 'Produit vectoriel : aire et plan', ch: [17], questions: [
      Q('Dans un repère orthonormé direct, A(' + A.map(M).join(' ; ') + '), B(' + Bv.map(M).join(' ; ') + '), C(' + C.map(M).join(' ; ') + '). Calculer AB→ ∧ AC→.', 2.5,
        'AB→(' + u.map(M).join(' ; ') + '), AC→(' + v.map(M).join(' ; ') + ') : ' + B('AB→ ∧ AC→ = (' + w.map(M).join(' ; ') + ')') + '.',
        'On a AB→(' + u.map(M).join(' ; ') + ') et AC→(' + v.map(M).join(' ; ') + '). <b>Alors</b> AB→ ∧ AC→ = (0×' + fqp(Fr(c)) + ' − 0×' + b + ' ; 0×0 − ' + a + '×' + c + ' ; ' + a + '×' + b + ' − 0×0) = (' + w.map(M).join(' ; ') + ').', 5),
      Q('En déduire l\'aire du triangle ABC.', 2,
        'Aire = ½‖AB→ ∧ AC→‖ = ½√' + N2 + ' = ' + B(areaS) + '.',
        '<b>Puisque</b> l\'aire d\'un triangle ABC vaut ½‖AB→ ∧ AC→‖, on obtient aire(ABC) = ½√(' + w.map(function (x) { return x * x; }).join(' + ') + ') = ½√' + N2 + ' = ' + areaS + '.', 4),
      Q('Déterminer une équation cartésienne du plan (ABC).', 2.5,
        'n→(' + nn.map(M).join(' ; ') + ') normal : ' + B('(ABC) : ' + pl) + '.',
        '<b>Puisque</b> AB→ ∧ AC→ est orthogonal à AB→ et à AC→, il est normal au plan (ABC) ; on peut prendre n→(' + nn.map(M).join(' ; ') + '). <b>Donc</b> (ABC) : ' + pl.replace(/ [+−] \d+ = 0$/, '') + ' + d = 0, <b>et</b> A ∈ (ABC) donne d = ' + M(d) + '. <b>D\'où</b> (ABC) : ' + pl + '.', 5)
    ], check: { A: A, B: Bv, C: C, w: w, N2: N2, n: nn, d: d } };
  } };

  /* =========================== PHYSIQUE-CHIMIE =========================== */
  var DEG = Math.PI / 180;
  G.p_tec = { subject: 'pc', ch: [2], pts: 12, gen: function (r) {
    var m = r.pick([0.2, 0.4, 0.5, 0.8, 1, 2]), al = r.pick([20, 30, 30, 45]), AB = r.pick([1.5, 2, 2.5, 3, 4]), g = 10, sa = Math.sin(al * DEG);
    var vB = Math.sqrt(2 * g * AB * sa), BC = r.pick([2, 3, 4, 5, 6]), f = m * vB * vB / (2 * BC), vB2 = +(vB * r.pick([0.8, 0.85, 0.9])).toFixed(1), fp = m * (g * AB * sa - vB2 * vB2 / 2) / AB, vI = Math.sqrt(vB * vB - 2 * f * (BC / 2) / m);
    var sat = al === 30 ? '0,5' : dec(sa, 3);
    return { titre: 'Théorème de l\'énergie cinétique', ch: [2], data: 'Données : m = ' + dec(m) + ' kg ; α = ' + al + '° (sin α = ' + sat + ') ; AB = ' + dec(AB) + ' m ; BC = ' + dec(BC) + ' m ; g = 10 N/kg.',
      fig: { type: 'plan', alpha: al, horiz: true, forces: ['P', 'R'], labels: ['A', 'B', 'C'] }, questions: [
      Q('Un solide S de masse m, lâché sans vitesse en A, glisse sans frottement sur le plan incliné AB. En appliquant le théorème de l\'énergie cinétique, calculer sa vitesse v_B en B.', 3,
        '½ m v_B² − 0 = W(P) + W(R) = m g AB sin α + 0 ⟹ v_B = √(2 g AB sin α) = ' + B(sci(vB) + ' m/s') + '.',
        '<b>Système :</b> le solide S ; <b>référentiel :</b> terrestre, supposé galiléen. <b>Bilan des forces :</b> le poids P→ et la réaction R→ du plan, perpendiculaire au plan (pas de frottement).<br>D\'après le théorème de l\'énergie cinétique entre A et B : ½ m v_B² − ½ m v_A² = W(P→) + W(R→).<br><b>Or</b> v_A = 0, W(R→) = 0 (R→ ⊥ déplacement) et W(P→) = m g AB sin α, <b>donc</b> ½ m v_B² = m g AB sin α, <b>d\'où</b> v_B = √(2 g AB sin α) = √(2 × 10 × ' + dec(AB) + ' × ' + sat + ') ≈ ' + sci(vB) + ' m/s.', 7),
      Q('Sur le plan horizontal BC, S est soumis à une force de frottement f constante et s\'arrête en C. Calculer f.', 3,
        '0 − ½ m v_B² = −f × BC ⟹ f = m v_B²/(2 BC) = ' + B(sci(f) + ' N') + '.',
        'Entre B et C, le poids et la composante normale de la réaction ne travaillent pas (perpendiculaires au déplacement) ; seule f→ travaille : W(f→) = −f × BC.<br>D\'après le théorème de l\'énergie cinétique : 0 − ½ m v_B² = −f × BC, <b>donc</b> f = m v_B²/(2 BC) = ' + dec(m) + ' × ' + dec(vB * vB, 2) + '/(2 × ' + dec(BC) + ') ≈ ' + sci(f) + ' N.', 6),
      Q('Calculer la vitesse de S au milieu I de [BC].', 3,
        '½ m v_I² = ½ m v_B² − f × BC/2 ⟹ ' + B('v_I ≈ ' + sci(vI) + ' m/s') + '.',
        'Le théorème de l\'énergie cinétique entre B et I donne ½ m v_I² − ½ m v_B² = −f × BI, <b>avec</b> BI = BC/2 = ' + dec(BC / 2) + ' m. <b>Donc</b> v_I = √(v_B² − 2 f BI/m) = √(' + dec(vB * vB, 2) + ' − 2 × ' + sci(f) + ' × ' + dec(BC / 2) + '/' + dec(m) + ') ≈ ' + sci(vI) + ' m/s.', 6),
      Q('En réalité, on mesure v_B = ' + dec(vB2, 1) + ' m/s : il existe sur AB une force de frottement f\' constante. Calculer f\'.', 3,
        '½ m v_B² = m g AB sin α − f\' AB ⟹ ' + B('f\' ≈ ' + sci(fp) + ' N') + '.',
        'Avec frottements, le théorème de l\'énergie cinétique entre A et B s\'écrit ½ m v_B² = m g AB sin α − f\' × AB, <b>d\'où</b> f\' = (m g AB sin α − ½ m v_B²)/AB = (' + dec(m * g * AB * sa, 3) + ' − ' + dec(m * vB2 * vB2 / 2, 3) + ')/' + dec(AB) + ' ≈ ' + sci(fp) + ' N.', 6)
    ], check: { m: m, al: al, AB: AB, BC: BC, vB: vB, f: f, vI: vI, vB2: vB2, fp: fp } };
  } };

  G.p_em = { subject: 'pc', ch: [3], pts: 12, gen: function (r) {
    var m = r.pick([0.1, 0.2, 0.25, 0.5]), hA = r.pick([1, 1.2, 1.5, 2, 2.5]), vA = r.pick([5, 6, 8, 10]), g = 10, Ep = m * g * hA, Ec = 0.5 * m * vA * vA, Em = Ep + Ec, hmax = Em / (m * g), vs = Math.sqrt(2 * Em / m);
    var hr = +(hmax * r.pick([0.85, 0.9])).toFixed(1), dE = m * g * hr - Em, fr = -dE / (hr - hA);
    return { titre: 'Énergie potentielle de pesanteur et énergie mécanique', ch: [3], data: 'Données : m = ' + dec(m) + ' kg ; h_A = ' + dec(hA) + ' m ; v_A = ' + vA + ' m/s ; g = 10 N/kg ; état de référence de l\'énergie potentielle : le sol.',
      fig: { type: 'chute', hA: hA, hmax: hmax }, questions: [
      Q('Une bille est lancée verticalement vers le haut depuis le point A, avec la vitesse v_A. Calculer Ep(A), Ec(A) et l\'énergie mécanique Em(A).', 3,
        'Ep(A) = m g h_A = ' + B(sci(Ep) + ' J') + ' ; Ec(A) = ½ m v_A² = ' + B(sci(Ec) + ' J') + ' ; Em(A) = ' + B(sci(Em) + ' J') + '.',
        'L\'état de référence étant le sol, Ep(A) = m g h_A = ' + dec(m) + ' × 10 × ' + dec(hA) + ' = ' + sci(Ep) + ' J. <b>De plus</b> Ec(A) = ½ m v_A² = ½ × ' + dec(m) + ' × ' + vA + '² = ' + sci(Ec) + ' J. <b>Donc</b> Em(A) = Ec(A) + Ep(A) = ' + sci(Em) + ' J.', 6),
      Q('Les frottements étant négligés, calculer l\'altitude maximale atteinte.', 3,
        'Conservation de Em : m g h_max = Em(A) ⟹ ' + B('h_max = ' + sci(hmax) + ' m') + '.',
        '<b>Puisque</b> les frottements sont négligés, la bille n\'est soumise qu\'à son poids : son énergie mécanique se conserve. Au sommet, la vitesse est nulle, <b>donc</b> Em = m g h_max. <b>D\'où</b> h_max = Em(A)/(m g) = ' + sci(Em) + '/' + dec(m * g) + ' = ' + sci(hmax) + ' m.', 6),
      Q('Calculer la vitesse de la bille quand elle arrive au sol.', 3,
        '½ m v² = Em ⟹ ' + B('v = ' + sci(vs) + ' m/s') + '.',
        'Au sol, Ep = 0 ; la conservation de l\'énergie mécanique donne ½ m v² = Em(A), <b>donc</b> v = √(2 Em/m) = √(2 × ' + sci(Em) + '/' + dec(m) + ') ≈ ' + sci(vs) + ' m/s.', 5),
      Q('En réalité, la bille ne monte qu\'à ' + dec(hr, 1) + ' m. Calculer la variation de l\'énergie mécanique pendant la montée et l\'intensité de la force de frottement (supposée constante).', 3,
        'ΔEm = m g h − Em(A) = ' + B(sci(dE) + ' J') + ' ; f = −ΔEm/(h − h_A) ≈ ' + B(sci(fr) + ' N') + '.',
        'Au sommet réel, Em = m g h = ' + dec(m * g) + ' × ' + dec(hr, 1) + ' = ' + sci(m * g * hr) + ' J, <b>donc</b> ΔEm = ' + sci(m * g * hr) + ' − ' + sci(Em) + ' = ' + sci(dE) + ' J.<br><b>Or</b> la variation de l\'énergie mécanique est égale au travail des frottements : ΔEm = −f (h − h_A), <b>d\'où</b> f = ' + sci(-dE) + '/' + dec(hr - hA, 2) + ' ≈ ' + sci(fr) + ' N.', 6)
    ], check: { Ep: Ep, Ec: Ec, Em: Em, hmax: hmax, vs: vs, hr: hr, dE: dE, fr: fr } };
  } };

  G.p_rotation = { subject: 'pc', ch: [0], pts: 12, gen: function (r) {
    var N = r.pick([600, 900, 1200, 1500, 1800, 3000]), Rc = r.pick([10, 15, 20, 25, 30]), d2 = r.pick([5, 8, 10]), t = r.pick([2, 3, 5, 10]), th0 = r.pick([0, 30, 45, 60]);
    var w = 2 * Math.PI * N / 60, fq_ = N / 60, T = 1 / fq_, v = Rc / 100 * w, v2 = d2 / 100 * w, ang = w * t, tours = N / 60 * t;
    var wS = (2 * N / 60) + 'π', thS = th0 ? ({ 30: 'π/6', 45: 'π/4', 60: 'π/3' })[th0] : '0';
    return { titre: 'Rotation d\'un solide autour d\'un axe fixe', ch: [0], data: 'Un disque de rayon R = ' + Rc + ' cm tourne autour de son axe fixe à ' + N + ' tr/min.', fig: { type: 'disque', theta: th0 || 30, N: true, R: true }, questions: [
      Q('Calculer la vitesse angulaire ω en rad/s, la fréquence et la période.', 3,
        B('ω = ' + wS + ' ≈ ' + sci(w) + ' rad/s') + ' ; ' + B('f = ' + dec(fq_, 2) + ' Hz') + ' ; ' + B('T = ' + sci(T) + ' s') + '.',
        'Un tour correspond à 2π rad, <b>donc</b> ω = 2π × N/60 = 2π × ' + N + '/60 = ' + wS + ' rad/s ≈ ' + sci(w) + ' rad/s. <b>Alors</b> f = N/60 = ' + dec(fq_, 2) + ' Hz <b>et</b> T = 1/f = ' + sci(T) + ' s.', 6),
      Q('Calculer la vitesse linéaire d\'un point M de la périphérie, puis celle d\'un point N situé à ' + d2 + ' cm de l\'axe.', 3,
        'v_M = R ω ≈ ' + B(sci(v) + ' m/s') + ' ; v_N = ' + B(sci(v2) + ' m/s') + '.',
        'Pour un point situé à la distance r de l\'axe, v = r ω. <b>Donc</b> v_M = ' + dec(Rc / 100, 2) + ' × ' + sci(w) + ' ≈ ' + sci(v) + ' m/s <b>et</b> v_N = ' + dec(d2 / 100, 2) + ' × ' + sci(w) + ' ≈ ' + sci(v2) + ' m/s. <b>Puisque</b> tous les points ont la même vitesse angulaire, la vitesse linéaire est proportionnelle à la distance à l\'axe.', 6),
      Q('Calculer l\'angle balayé en ' + t + ' s et le nombre de tours effectués.', 3,
        'Δθ = ω Δt ≈ ' + B(sci(ang) + ' rad') + ' ; ' + B(dec(tours, 2) + ' tours') + '.',
        'Le mouvement est uniforme, <b>donc</b> Δθ = ω Δt = ' + sci(w) + ' × ' + t + ' ≈ ' + sci(ang) + ' rad, <b>soit</b> Δθ/2π = ' + dec(tours, 2) + ' tours.', 4),
      Q('À t = 0, l\'abscisse angulaire de M est θ₀ = ' + thS + ' rad. Écrire θ(t) et l\'abscisse curviligne s(t).', 3,
        B('θ(t) = ' + wS + ' t' + (th0 ? ' + ' + thS : '')) + ' ; ' + B('s(t) = R θ(t)') + ' (en m, R = ' + dec(Rc / 100, 2) + ' m).',
        'Pour une rotation uniforme, θ(t) = ω t + θ₀, <b>donc</b> θ(t) = ' + wS + ' t' + (th0 ? ' + ' + thS : '') + ' (rad). <b>Or</b> s = R θ, <b>d\'où</b> s(t) = ' + dec(Rc / 100, 2) + '(' + wS + ' t' + (th0 ? ' + ' + thS : '') + ') (m).', 5)
    ], check: { w: w, f: fq_, T: T, v: v, v2: v2, ang: ang, tours: tours } };
  } };

  G.p_travail = { subject: 'pc', ch: [1], pts: 12, gen: function (r) {
    var m = r.pick([60, 65, 70, 75, 80]), al = r.pick([10, 15, 20, 25]), L = r.pick([200, 250, 300, 400]), be = r.pick([20, 25, 30]), f = r.pick([40, 50, 60]), v = r.pick([2, 2.5, 3]), g = 10;
    var sa = Math.sin(al * DEG), cb = Math.cos(be * DEG), WP = -m * g * L * sa, Wf = -f * L, F = (m * g * sa + f) / cb, WF = F * L * cb, t = L / v, PF = WF / t;
    return { titre: 'Travail et puissance d\'une force', ch: [1], data: 'Données : m = ' + m + ' kg ; α = ' + al + '° (sin α = ' + dec(sa, 3) + ') ; L = ' + L + ' m ; β = ' + be + '° (cos β = ' + dec(cb, 3) + ') ; f = ' + f + ' N ; v = ' + dec(v) + ' m/s ; g = 10 N/kg.',
      fig: { type: 'plan', alpha: al, forces: ['P', 'R', 'f', 'F'], betaF: be, up: true, solid: 'mid' }, questions: [
      Q('Un skieur est tiré à vitesse constante sur une piste rectiligne de longueur L inclinée de α ; la force F→ du câble fait un angle β avec la piste et les frottements équivalent à une force f opposée au mouvement. Calculer les travaux du poids et de la force de frottement.', 3,
        B('W(P→) = −m g L sin α ≈ ' + sci(WP) + ' J') + ' ; ' + B('W(f→) = −f L = ' + sci(Wf) + ' J') + '.',
        'Le skieur s\'élève de h = L sin α, <b>donc</b> le travail du poids est résistant : W(P→) = −m g L sin α = −' + m + ' × 10 × ' + L + ' × ' + dec(sa, 3) + ' ≈ ' + sci(WP) + ' J.<br>f→ est opposée au déplacement, <b>donc</b> W(f→) = −f L = −' + f + ' × ' + L + ' = ' + sci(Wf) + ' J.', 6),
      Q('En appliquant le principe d\'inertie, calculer F.', 3,
        'F cos β = m g sin α + f ⟹ ' + B('F ≈ ' + sci(F) + ' N') + '.',
        '<b>Puisque</b> le mouvement est rectiligne uniforme, d\'après le principe d\'inertie la somme des forces est nulle. En projetant sur l\'axe de la piste orienté vers le haut : F cos β − m g sin α − f = 0, <b>donc</b> F = (m g sin α + f)/cos β = (' + dec(m * g * sa, 1) + ' + ' + f + ')/' + dec(cb, 3) + ' ≈ ' + sci(F) + ' N.', 6),
      Q('Calculer le travail de F→ et vérifier que la somme des travaux est nulle.', 3,
        B('W(F→) = F L cos β ≈ ' + sci(WF) + ' J') + ' ; W(P→) + W(f→) + W(R_N) + W(F→) = 0 ✓.',
        'W(F→) = F L cos β = ' + sci(F) + ' × ' + L + ' × ' + dec(cb, 3) + ' ≈ ' + sci(WF) + ' J (travail moteur). <b>Or</b> la réaction normale ne travaille pas, <b>donc</b> ΣW = ' + sci(WP) + ' ' + sci(Wf).replace('−', '− ') + ' + ' + sci(WF) + ' ≈ 0 : <b>c\'est cohérent</b> avec une énergie cinétique constante.', 5),
      Q('Calculer la durée de la montée et la puissance moyenne de la force F→.', 3,
        'Δt = L/v = ' + B(dec(t, 1) + ' s') + ' ; ' + B('P(F→) = W(F→)/Δt ≈ ' + sci(PF) + ' W') + '.',
        'Le mouvement est uniforme, <b>donc</b> Δt = L/v = ' + L + '/' + dec(v) + ' = ' + dec(t, 1) + ' s. <b>Alors</b> P(F→) = W(F→)/Δt = ' + sci(WF) + '/' + dec(t, 1) + ' ≈ ' + sci(PF) + ' W (<i>on retrouve</i> P = F v cos β).', 5)
    ], check: { WP: WP, Wf: Wf, F: F, WF: WF, t: t, PF: PF, m: m, al: al, be: be, L: L, f: f, v: v } };
  } };

  G.p_circuit = { subject: 'pc', ch: [10, 11], pts: 12, gen: function (r) {
    var I = r.pick([0.25, 0.4, 0.5, 0.75, 1, 1.25]), r1 = r.pick([0.5, 1, 1.5, 2]), r2 = r.pick([1, 2, 3, 4]), Rr = r.pick([2, 3, 4, 5, 6, 8]), E2 = r.pick([3, 4.5, 6, 9]);
    var E = +(E2 + I * (r1 + r2 + Rr)).toFixed(3), Pt = E * I, PJg = r1 * I * I, Pf = Pt - PJg, Prm = (E2 + r2 * I) * I, Pu = E2 * I, PJm = r2 * I * I, PR = Rr * I * I, rho = Pu / Prm, rhoG = Pu / Pt;
    return { titre: 'Transfert d\'énergie dans un circuit électrique', ch: [10, 11], data: 'Un générateur (E = ' + dec(E, 3) + ' V ; r = ' + dec(r1) + ' Ω) alimente en série un moteur (E\' = ' + dec(E2) + ' V ; r\' = ' + dec(r2) + ' Ω) et un conducteur ohmique R = ' + dec(Rr) + ' Ω.',
      fig: { type: 'circuit', parts: [{ t: 'gen', l: '(E, r)' }, { t: 'res', l: 'R' }, { t: 'mot', l: "(E', r')" }, { t: 'amp' }] }, questions: [
      Q('Calculer l\'intensité I du courant (loi de Pouillet).', 3,
        'I = (E − E\')/(r + r\' + R) = ' + B(dec(I, 3) + ' A') + '.',
        'Dans le circuit série, la loi d\'additivité des tensions donne E − r I = (E\' + r\' I) + R I, <b>donc</b> I = (E − E\')/(r + r\' + R) = (' + dec(E, 3) + ' − ' + dec(E2) + ')/(' + dec(r1) + ' + ' + dec(r2) + ' + ' + dec(Rr) + ') = ' + dec(I, 3) + ' A.', 5),
      Q('Calculer la puissance électrique totale produite par le générateur, la puissance perdue par effet Joule dans le générateur et celle qu\'il fournit au circuit.', 3,
        'P_tot = E I ≈ ' + B(sci(Pt) + ' W') + ' ; P_J = r I² ≈ ' + B(sci(PJg) + ' W') + ' ; P_fournie ≈ ' + B(sci(Pf) + ' W') + '.',
        'P_tot = E I = ' + dec(E, 3) + ' × ' + dec(I, 3) + ' ≈ ' + sci(Pt) + ' W. Une partie est dissipée par effet Joule dans le générateur : P_J = r I² ≈ ' + sci(PJg) + ' W. <b>Donc</b> la puissance fournie au circuit vaut P_tot − P_J ≈ ' + sci(Pf) + ' W.', 6),
      Q('Calculer la puissance reçue par le moteur, sa puissance utile et son rendement.', 3,
        'P_reçue = (E\' + r\' I) I ≈ ' + B(sci(Prm) + ' W') + ' ; P_utile = E\' I ≈ ' + B(sci(Pu) + ' W') + ' ; ' + B('ρ ≈ ' + dec(rho * 100, 1) + ' %') + '.',
        'Le moteur reçoit P_reçue = U I = (E\' + r\' I) I ≈ ' + sci(Prm) + ' W ; il en convertit en travail mécanique P_utile = E\' I ≈ ' + sci(Pu) + ' W, le reste (r\' I² ≈ ' + sci(PJm) + ' W) étant dissipé par effet Joule. <b>D\'où</b> ρ = P_utile/P_reçue ≈ ' + dec(rho * 100, 1) + ' %.', 6),
      Q('Calculer la puissance dissipée dans R, le rendement global et vérifier le bilan des puissances.', 3,
        'P_R = R I² ≈ ' + B(sci(PR) + ' W') + ' ; ' + B('ρ_global = E\' I/(E I) ≈ ' + dec(rhoG * 100, 1) + ' %') + ' ; E I = r I² + R I² + r\' I² + E\' I ✓.',
        'P_R = R I² ≈ ' + sci(PR) + ' W. Le rendement global est ρ = P_utile/P_tot = ' + dec(E2) + '/' + dec(E, 3) + ' ≈ ' + dec(rhoG * 100, 1) + ' %.<br><b>Bilan :</b> r I² + R I² + r\' I² + E\' I ≈ ' + sci(PJg + PR + PJm + Pu) + ' W = E I : la conservation de l\'énergie est vérifiée.', 6)
    ], check: { E: E, E2: E2, r1: r1, r2: r2, R: Rr, I: I, Pt: Pt, PJg: PJg, Pf: Pf, Prm: Prm, Pu: Pu, PR: PR, rho: rho, rhoG: rhoG } };
  } };

  G.p_lentille = { subject: 'pc', ch: [14], pts: 12, gen: function (r) {
    var f = r.pick([10, 15, 20, 25]), k = r.pick([1.5, 2, 3, 4]), OA = -f * k, AB = r.pick([1, 2, 3]);
    var OAp = 1 / (1 / f + 1 / OA), g = OAp / OA, ApBp = g * AB, Cv = 100 / f, OA2 = -f / 2, OAp2 = 1 / (1 / f + 1 / OA2), g2 = OAp2 / OA2;
    return { titre: 'Image donnée par une lentille mince convergente', ch: [14], data: 'Lentille convergente de distance focale f\' = ' + f + ' cm ; objet AB = ' + AB + ' cm perpendiculaire à l\'axe, A sur l\'axe, OA = ' + M(OA) + ' cm (mesure algébrique).',
      fig: { type: 'lentille', f: f, OA: OA, AB: AB, obj: true }, figCorr: { type: 'lentille', f: f, OA: OA, AB: AB }, questions: [
      Q('Calculer la vergence de la lentille.', 2, 'C = 1/f\' = 1/' + dec(f / 100, 2) + ' = ' + B(dec(Cv, 2) + ' δ') + '.',
        'La vergence est l\'inverse de la distance focale exprimée en mètres : C = 1/f\' = 1/' + dec(f / 100, 2) + ' ≈ ' + dec(Cv, 2) + ' δ.', 2),
      Q('Déterminer, par le calcul, la position de l\'image A\'B\'.', 3.5,
        '1/OA\' = 1/f\' + 1/OA ⟹ ' + B('OA\' = ' + dec(OAp, 1) + ' cm') + ' (image réelle).',
        'D\'après la relation de conjugaison, 1/OA\' − 1/OA = 1/f\', <b>donc</b> 1/OA\' = 1/' + f + ' + 1/(' + M(OA) + '). <b>D\'où</b> OA\' ≈ ' + dec(OAp, 1) + ' cm. <b>Puisque</b> OA\' > 0, l\'image est réelle, située après la lentille.', 5),
      Q('Calculer le grandissement γ et la taille algébrique A\'B\'. Préciser les caractéristiques de l\'image.', 3.5,
        'γ = OA\'/OA = ' + B(dec(g, 2)) + ' ; ' + B('A\'B\' = ' + dec(ApBp, 2) + ' cm') + ' : image réelle, renversée, ' + (Math.abs(g) > 1 ? 'agrandie' : 'réduite') + '.',
        'γ = OA\'/OA = ' + dec(OAp, 1) + '/(' + M(OA) + ') ≈ ' + dec(g, 2) + ', <b>donc</b> A\'B\' = γ × AB ≈ ' + dec(ApBp, 2) + ' cm.<br><b>Puisque</b> γ < 0, l\'image est renversée ; <b>et puisque</b> |γ| ' + (Math.abs(g) > 1 ? '> 1, elle est agrandie' : '< 1, elle est réduite') + '. La construction graphique (rayon passant par O, rayon parallèle à l\'axe émergeant par F\') le confirme.', 6),
      Q('On place l\'objet à OA = ' + M(OA2) + ' cm. Déterminer la nature de l\'image et nommer l\'instrument ainsi réalisé.', 3,
        B('OA\' = ' + dec(OAp2, 1) + ' cm') + ', γ = ' + B(dec(g2, 2)) + ' : image virtuelle, droite, agrandie : c\'est une ' + B('loupe') + '.',
        '1/OA\' = 1/' + f + ' + 1/(' + M(OA2) + '), <b>donc</b> OA\' = ' + dec(OAp2, 1) + ' cm < 0 : l\'image est virtuelle. <b>De plus</b> γ = ' + dec(g2, 2) + ' > 1 : elle est droite et agrandie. <b>Ainsi</b>, un objet placé entre F et O donne une image virtuelle agrandie : c\'est le principe de la loupe.', 5)
    ], check: { f: f, OA: OA, OAp: OAp, g: g, ApBp: ApBp, C: Cv, OA2: OA2, OAp2: OAp2, g2: g2 } };
  } };

  G.p_solenoide = { subject: 'pc', ch: [12], pts: 12, gen: function (r) {
    var L = r.pick([0.25, 0.4, 0.5]), N = r.pick([200, 400, 500, 800, 1000]), I = r.pick([0.1, 0.2, 0.5, 1]), mu = 4 * Math.PI * 1e-7, Bv = mu * N * I / L;
    var I2 = r.pick([5, 8, 10, 15]) / 1000, B2 = mu * N * I2 / L, BH = 2e-5, al = Math.atan(B2 / BH) / DEG, Bt = Math.sqrt(B2 * B2 + BH * BH), If = r.pick([2, 5, 10]), d = r.pick([1, 2, 4, 5]) / 100, Bf = 2e-7 * If / d;
    return { titre: 'Champ magnétique créé par un courant', ch: [12], data: 'μ₀ = 4π × 10⁻⁷ SI ; composante horizontale du champ magnétique terrestre B_H = 2,0 × 10⁻⁵ T.', fig: { type: 'solenoide', L: dec(L * 100, 0) + ' cm', compass: true }, questions: [
      Q('Un solénoïde de longueur L = ' + dec(L * 100, 0) + ' cm comporte N = ' + N + ' spires et est parcouru par I = ' + dec(I, 2) + ' A. Calculer le champ magnétique en son centre.', 3,
        'B = μ₀ N I/L ≈ ' + B(sci(Bv) + ' T') + '.',
        'À l\'intérieur d\'un solénoïde long, le champ est uniforme, parallèle à l\'axe, et B = μ₀ (N/L) I. <b>Donc</b> B = 4π × 10⁻⁷ × ' + N + ' × ' + dec(I, 2) + '/' + dec(L, 2) + ' ≈ ' + sci(Bv) + ' T.', 5),
      Q('On réduit l\'intensité à I\' = ' + dec(I2 * 1000, 0) + ' mA ; l\'axe est perpendiculaire au méridien magnétique. Calculer B\' et l\'angle de déviation α d\'une boussole placée au centre.', 3,
        'B\' ≈ ' + B(sci(B2) + ' T') + ' ; tan α = B\'/B_H ⟹ ' + B('α ≈ ' + dec(al, 1) + '°') + '.',
        'B\' = μ₀ N I\'/L ≈ ' + sci(B2) + ' T. L\'aiguille s\'oriente selon le champ total B\'→ + B_H→, avec B\'→ ⊥ B_H→, <b>donc</b> tan α = B\'/B_H = ' + dec(B2 / BH, 3) + ', <b>d\'où</b> α ≈ ' + dec(al, 1) + '°.', 6),
      Q('Calculer l\'intensité du champ magnétique total au centre du solénoïde.', 3,
        B('B_tot = √(B\'² + B_H²) ≈ ' + sci(Bt) + ' T') + '.',
        '<b>Puisque</b> B\'→ et B_H→ sont perpendiculaires, B_tot = √(B\'² + B_H²) = √((' + sci(B2) + ')² + (2,0 × 10⁻⁵)²) ≈ ' + sci(Bt) + ' T.', 4),
      Q('Calculer le champ créé par un fil rectiligne très long parcouru par ' + If + ' A, à ' + dec(d * 100, 0) + ' cm du fil.', 3,
        'B = μ₀ I/(2π d) = ' + B(sci(Bf) + ' T') + '.',
        'Pour un fil rectiligne infini, B = μ₀ I/(2π d) = 2 × 10⁻⁷ × ' + If + '/' + dec(d, 2) + ' = ' + sci(Bf) + ' T ; les lignes de champ sont des cercles centrés sur le fil.', 4)
    ], check: { B: Bv, B2: B2, al: al, Bt: Bt, Bf: Bf, N: N, I: I, L: L, I2: I2, If: If, d: d } };
  } };

  G.p_laplace = { subject: 'pc', ch: [13], pts: 12, gen: function (r) {
    var I = r.pick([2, 3, 4, 5]), l = r.pick([5, 8, 10, 12]) / 100, Bv = r.pick([0.02, 0.05, 0.08, 0.1]), F = I * l * Bv, d = r.pick([10, 20, 30]) / 100, W = F * d, v = r.pick([0.2, 0.5, 1]), P = F * v, m = r.pick([2, 5, 10]) / 1000;
    var sa = F / (m * 10), ok = sa < 1, al = ok ? Math.asin(sa) / DEG : null;
    if (!ok) { m = Math.ceil(F / 10 * 1.6 * 1000) / 1000; sa = F / (m * 10); al = Math.asin(sa) / DEG; }
    return { titre: 'Force de Laplace : rails de Laplace', ch: [13], data: 'Tige MN : longueur entre les rails ℓ = ' + dec(l * 100, 0) + ' cm, intensité I = ' + I + ' A ; champ magnétique uniforme vertical B = ' + dec(Bv, 2) + ' T ; g = 10 N/kg.', fig: { type: 'rails', F: true, l: dec(l * 100, 0) + ' cm' }, questions: [
      Q('Calculer l\'intensité de la force de Laplace qui s\'exerce sur la tige.', 3, 'F = I ℓ B = ' + B(sci(F) + ' N') + '.',
        'La tige est perpendiculaire au champ, <b>donc</b> F = I ℓ B sin(π/2) = ' + I + ' × ' + dec(l, 2) + ' × ' + dec(Bv, 2) + ' = ' + sci(F) + ' N.', 3),
      Q('Préciser la direction et le sens de cette force.', 3, 'F→ est ' + B('horizontale, parallèle aux rails') + ' ; sens donné par la règle de la main droite (trièdre (Iℓ→, B→, F→) direct).',
        'F→ est perpendiculaire à la fois à la tige et à B→ : <b>donc</b> elle est horizontale et parallèle aux rails. Son sens est tel que le trièdre (I ℓ→, B→, F→) soit direct (règle des trois doigts de la main droite).', 4),
      Q('Calculer le travail de F→ lorsque la tige se déplace de ' + dec(d * 100, 0) + ' cm, puis sa puissance quand la tige se déplace à ' + dec(v) + ' m/s.', 3,
        B('W = F d = ' + sci(W) + ' J') + ' ; ' + B('P = F v = ' + sci(P) + ' W') + '.',
        'F→ est colinéaire au déplacement et de même sens, <b>donc</b> W = F d = ' + sci(F) + ' × ' + dec(d, 2) + ' = ' + sci(W) + ' J (travail moteur). <b>De plus</b> P = F v = ' + sci(F) + ' × ' + dec(v) + ' = ' + sci(P) + ' W.', 4),
      Q('On incline les rails d\'un angle α ; la tige de masse m = ' + dec(m * 1000, 0) + ' g reste immobile, F→ étant parallèle aux rails et dirigée vers le haut de la pente (frottements négligés). Calculer α.', 3,
        'F = m g sin α ⟹ sin α = ' + dec(sa, 3) + ' ⟹ ' + B('α ≈ ' + dec(al, 1) + '°') + '.',
        'La tige est en équilibre sous l\'action de son poids, de la réaction des rails (perpendiculaire) et de F→. En projetant sur la ligne de plus grande pente : F − m g sin α = 0, <b>donc</b> sin α = F/(m g) = ' + sci(F) + '/' + dec(m * 10, 3) + ' = ' + dec(sa, 3) + ', <b>d\'où</b> α ≈ ' + dec(al, 1) + '°.', 5)
    ], check: { F: F, W: W, P: P, sa: sa, al: al, m: m, I: I, l: l, B: Bv, d: d, v: v } };
  } };

  G.p_calor = { subject: 'pc', ch: [5, 4], pts: 8, gen: function (r) {
    var me = r.pick([0.2, 0.3, 0.5, 1]), th1 = r.pick([15, 18, 20, 22]), mm = r.pick([0.1, 0.2, 0.3]), th2 = r.pick([80, 100, 150, 200]), met = r.pick([{ n: 'fer', c: 450 }, { n: 'cuivre', c: 385 }, { n: 'aluminium', c: 900 }]);
    var ce = 4185, thf = (me * ce * th1 + mm * met.c * th2) / (me * ce + mm * met.c), Qe = me * ce * (thf - th1), P = r.pick([1000, 1500, 2000]), V = r.pick([0.5, 1, 1.5]), tt = V * ce * (100 - th1) / P;
    return { titre: 'Transferts thermiques et calorimétrie', ch: [5, 4], data: 'c_eau = 4185 J·kg⁻¹·°C⁻¹ ; c_' + met.n + ' = ' + met.c + ' J·kg⁻¹·°C⁻¹ ; calorimètre de capacité thermique négligeable.', questions: [
      Q('On plonge un bloc de ' + met.n + ' (m = ' + dec(mm * 1000, 0) + ' g, θ = ' + th2 + ' °C) dans ' + dec(me * 1000, 0) + ' g d\'eau à ' + th1 + ' °C. Calculer la température d\'équilibre.', 4,
        'Σ Q = 0 ⟹ θ_f = (m_e c_e θ₁ + m c θ₂)/(m_e c_e + m c) ≈ ' + B(dec(thf, 1) + ' °C') + '.',
        'Le système {eau + bloc} est isolé (calorimètre parfait), <b>donc</b> la somme des énergies échangées est nulle : m_e c_e (θ_f − θ₁) + m c (θ_f − θ₂) = 0.<br><b>D\'où</b> θ_f = (m_e c_e θ₁ + m c θ₂)/(m_e c_e + m c) = (' + dec(me * ce * th1, 0) + ' + ' + dec(mm * met.c * th2, 0) + ')/(' + dec(me * ce, 1) + ' + ' + dec(mm * met.c, 1) + ') ≈ ' + dec(thf, 1) + ' °C.', 6),
      Q('Calculer l\'énergie reçue par l\'eau. Quelle est la variation d\'énergie interne de l\'eau ?', 2,
        'Q = m_e c_e (θ_f − θ₁) ≈ ' + B(sci(Qe) + ' J') + ' = ΔU_eau.',
        'L\'eau reçoit Q = m_e c_e (θ_f − θ₁) = ' + dec(me) + ' × 4185 × ' + dec(thf - th1, 2) + ' ≈ ' + sci(Qe) + ' J. <b>Puisque</b> l\'eau ne reçoit pas de travail, ΔU = Q ≈ ' + sci(Qe) + ' J.', 4),
      Q('Une bouilloire de ' + P + ' W chauffe ' + dec(V) + ' L d\'eau de ' + th1 + ' °C à 100 °C sans pertes. Calculer la durée de chauffage.', 2,
        'Δt = m c Δθ/P ≈ ' + B(dec(tt, 0) + ' s') + '.',
        'L\'énergie électrique reçue sert entièrement à chauffer l\'eau : P Δt = m c (100 − θ₁), <b>donc</b> Δt = ' + dec(V) + ' × 4185 × ' + (100 - th1) + '/' + P + ' ≈ ' + dec(tt, 0) + ' s.', 4)
    ], check: { thf: thf, Q: Qe, tt: tt, me: me, mm: mm, c: met.c, th1: th1, th2: th2, P: P, V: V } };
  } };

  G.c_avancement = { subject: 'pc', ch: [9], pts: 8, gen: function (r) {
    var mZn = r.pick([0.65, 1.3, 1.95, 2.6]), C = r.pick([0.2, 0.3, 0.5, 1]), V = r.pick([50, 100, 150]) / 1000, nZn = mZn / 65, nH = C * V, x = Math.min(nZn, nH / 2), lim = nZn < nH / 2 - 1e-12 ? 'Zn' : 'H⁺', VH2 = x * 24;
    return { titre: 'Suivi d\'une transformation chimique', ch: [9], data: 'On fait réagir m = ' + dec(mZn) + ' g de zinc avec V = ' + dec(V * 1000, 0) + ' mL d\'acide chlorhydrique à C = ' + dec(C, 2) + ' mol/L : Zn(s) + 2H⁺(aq) → Zn²⁺(aq) + H₂(g). M(Zn) = 65 g/mol ; V_m = 24 L/mol.', questions: [
      Q('Calculer les quantités de matière initiales des réactifs.', 2,
        'n(Zn) = m/M = ' + B(sci(nZn) + ' mol') + ' ; n(H⁺) = C V = ' + B(sci(nH) + ' mol') + '.',
        'n(Zn) = m/M = ' + dec(mZn) + '/65 = ' + sci(nZn) + ' mol <b>et</b> n(H⁺) = C × V = ' + dec(C, 2) + ' × ' + dec(V, 3) + ' = ' + sci(nH) + ' mol.', 3),
      Q('Dresser le tableau d\'avancement ; déterminer x_max et le réactif limitant.', 3,
        B('x_max = ' + sci(x) + ' mol') + ', réactif limitant : ' + B(lim) + '.',
        'À l\'état intermédiaire : n(Zn) = ' + sci(nZn) + ' − x ; n(H⁺) = ' + sci(nH) + ' − 2x ; n(Zn²⁺) = n(H₂) = x.<br>Si Zn est limitant : x = ' + sci(nZn) + ' mol ; si H⁺ est limitant : x = ' + sci(nH / 2) + ' mol. <b>Or</b> x_max est la plus petite de ces valeurs, <b>donc</b> x_max = ' + sci(x) + ' mol et le réactif limitant est ' + lim + '.', 6),
      Q('Donner la composition finale du système et le volume de dihydrogène dégagé.', 3,
        'n(Zn) = ' + sci(nZn - x) + ' mol, n(H⁺) = ' + sci(Math.max(0, nH - 2 * x)) + ' mol, n(Zn²⁺) = n(H₂) = ' + sci(x) + ' mol ; ' + B('V(H₂) = ' + sci(VH2) + ' L') + '.',
        'À l\'état final, x = x_max = ' + sci(x) + ' mol, <b>donc</b> n(Zn) = ' + sci(nZn - x) + ' mol, n(H⁺) = ' + sci(Math.max(0, nH - 2 * x)) + ' mol et n(Zn²⁺) = n(H₂) = ' + sci(x) + ' mol. <b>D\'où</b> V(H₂) = n × V_m = ' + sci(x) + ' × 24 ≈ ' + sci(VH2) + ' L.', 5)
    ], check: { nZn: nZn, nH: nH, x: x, lim: lim, VH2: VH2 } };
  } };

  G.c_dosage = { subject: 'pc', ch: [17, 15], pts: 8, gen: function (r) {
    var Cb = r.pick([0.05, 0.1, 0.2]), Va = r.pick([10, 20, 25]), Ve = r.pick([8, 10, 12, 12.5, 14, 15, 16, 18]), Ca = Cb * Ve / Va, mHCl = Ca * 36.5;
    return { titre: 'Dosage d\'une solution d\'acide chlorhydrique', ch: [17, 15], data: 'On dose V_A = ' + Va + ' mL d\'acide chlorhydrique par une solution d\'hydroxyde de sodium de concentration C_B = ' + dec(Cb, 2) + ' mol/L ; l\'équivalence est obtenue pour V_E = ' + dec(Ve, 1) + ' mL. M(HCl) = 36,5 g/mol.', fig: { type: 'dosage', titrant: 'soude C_B', titre: 'acide V_A', cellule: true }, questions: [
      Q('Écrire l\'équation de la réaction de dosage et définir l\'équivalence.', 2, B('H₃O⁺ + HO⁻ → 2H₂O') + ' ; à l\'équivalence, les réactifs ont été mélangés dans les proportions stœchiométriques.',
        'La réaction de dosage est rapide, totale et unique : H₃O⁺ + HO⁻ → 2H₂O. À l\'équivalence, les réactifs ont été mélangés dans les proportions stœchiométriques, <b>donc</b> ils sont entièrement consommés.', 4),
      Q('Calculer la concentration C_A de l\'acide.', 3, 'C_A V_A = C_B V_E ⟹ ' + B('C_A = ' + sci(Ca) + ' mol/L') + '.',
        'À l\'équivalence, n(H₃O⁺)_initial = n(HO⁻)_versé, <b>donc</b> C_A V_A = C_B V_E, <b>d\'où</b> C_A = C_B V_E/V_A = ' + dec(Cb, 2) + ' × ' + dec(Ve, 1) + '/' + Va + ' = ' + sci(Ca) + ' mol/L.', 4),
      Q('Calculer la masse de chlorure d\'hydrogène dissous dans 1,0 L de cette solution.', 3, B('m = C_A × M = ' + sci(mHCl) + ' g') + '.',
        'Dans 1,0 L, n = C_A × 1,0 = ' + sci(Ca) + ' mol, <b>donc</b> m = n × M(HCl) = ' + sci(Ca) + ' × 36,5 ≈ ' + sci(mHCl) + ' g.', 3)
    ], check: { Ca: Ca, mHCl: mHCl, Cb: Cb, Va: Va, Ve: Ve } };
  } };

  G.c_conductance = { subject: 'pc', ch: [8], pts: 8, gen: function (r) {
    var U = r.pick([1, 1.2, 1.5, 2]), I = r.pick([2.4, 3.6, 4.8, 6, 7.2]) / 1000, S = r.pick([1, 2]) * 1e-4, L = r.pick([1, 0.5]) * 1e-2, G0 = I / U, k = S / L, sig = G0 / k, lam = 12.64e-3, C = sig / lam / 1000;
    return { titre: 'Conductance et conductivité d\'une solution', ch: [8], data: 'Cellule : plaques de surface S = ' + dec(S * 1e4, 1) + ' cm², distantes de L = ' + dec(L * 100, 1) + ' cm ; solution de chlorure de sodium ; λ(Na⁺) + λ(Cl⁻) = 12,64 mS·m²·mol⁻¹.', questions: [
      Q('Sous U = ' + dec(U, 2) + ' V, l\'intensité vaut I = ' + dec(I * 1000, 1) + ' mA. Calculer la conductance G.', 2, 'G = I/U = ' + B(sci(G0) + ' S') + '.', 'Par définition G = I/U = ' + sci(I) + '/' + dec(U, 2) + ' = ' + sci(G0) + ' S.', 2),
      Q('Calculer la constante de cellule k = S/L puis la conductivité σ.', 3, 'k = ' + B(sci(k) + ' m') + ' ; σ = G/k = ' + B(sci(sig) + ' S/m') + '.',
        'k = S/L = ' + sci(S) + '/' + sci(L) + ' = ' + sci(k) + ' m. <b>Or</b> G = σ k, <b>donc</b> σ = G/k = ' + sci(G0) + '/' + sci(k) + ' = ' + sci(sig) + ' S/m.', 4),
      Q('En déduire la concentration C de la solution en mol/L.', 3, 'C = σ/(λ(Na⁺) + λ(Cl⁻)) ≈ ' + B(sci(C) + ' mol/L') + '.',
        '<b>Puisque</b> σ = (λ(Na⁺) + λ(Cl⁻)) C, on a C = σ/12,64 × 10⁻³ ≈ ' + sci(C * 1000) + ' mol/m³, <b>soit</b> C ≈ ' + sci(C) + ' mol/L.', 4)
    ], check: { G: G0, k: k, sig: sig, C: C } };
  } };

  G.c_gaz = { subject: 'pc', ch: [7, 6], pts: 8, gen: function (r) {
    var P = r.pick([1, 1.5, 2, 2.5]) * 1e5, V = r.pick([1, 2, 5, 10]) * 1e-3, th = r.pick([0, 20, 27, 37]), T = th + 273, gas = r.pick([{ n: 'dioxygène O₂', M: 32 }, { n: 'diazote N₂', M: 28 }, { n: 'dioxyde de carbone CO₂', M: 44 }]);
    var n0 = P * V / (8.31 * T), m = n0 * gas.M, d = gas.M / 29, N = n0 * 6.02e23;
    return { titre: 'Quantité de matière d\'un gaz', ch: [7, 6], data: 'Un flacon de ' + dec(V * 1000, 1) + ' L contient du ' + gas.n + ' à ' + th + ' °C sous ' + sci(P) + ' Pa. R = 8,31 SI ; N_A = 6,02 × 10²³ mol⁻¹ ; M(O) = 16, M(N) = 14, M(C) = 12 g/mol.', questions: [
      Q('Calculer la quantité de matière de gaz.', 3, 'n = PV/(RT) ≈ ' + B(sci(n0) + ' mol') + '.',
        'D\'après la loi des gaz parfaits PV = nRT, <b>donc</b> n = PV/(RT) = ' + sci(P) + ' × ' + sci(V) + '/(8,31 × ' + T + ') ≈ ' + sci(n0) + ' mol (V en m³, T = θ + 273 = ' + T + ' K).', 4),
      Q('En déduire la masse de gaz et le nombre de molécules.', 3, B('m ≈ ' + sci(m) + ' g') + ' ; ' + B('N ≈ ' + sci(N) + ' molécules') + '.',
        'M = ' + gas.M + ' g/mol, <b>donc</b> m = n M ≈ ' + sci(m) + ' g. <b>De plus</b> N = n N_A ≈ ' + sci(N) + ' molécules.', 3),
      Q('Calculer la densité de ce gaz par rapport à l\'air.', 2, 'd = M/29 ≈ ' + B(dec(d, 2)) + '.',
        'Pour un gaz, d = M/29, <b>donc</b> d = ' + gas.M + '/29 ≈ ' + dec(d, 2) + (d > 1 ? ' : il est plus dense que l\'air.' : ' : il est moins dense que l\'air.'), 2)
    ], check: { n: n0, m: m, N: N, d: d, P: P, V: V, T: T, M: gas.M } };
  } };

  G.c_redox = { subject: 'pc', ch: [16], pts: 8, gen: function (r) {
    var C = r.pick([0.05, 0.1, 0.2]), V = r.pick([50, 100, 200]) / 1000, nAg = C * V, x = nAg / 2, mAg = nAg * 108, mCu = x * 63.5, cCu = x / V;
    return { titre: 'Réaction d\'oxydoréduction', ch: [16], data: 'On plonge une plaque de cuivre (en excès) dans V = ' + dec(V * 1000, 0) + ' mL de nitrate d\'argent à C = ' + dec(C, 2) + ' mol/L. M(Ag) = 108 g/mol ; M(Cu) = 63,5 g/mol.', questions: [
      Q('Écrire les demi-équations des couples Cu²⁺/Cu et Ag⁺/Ag puis l\'équation bilan.', 3, B('Cu → Cu²⁺ + 2e⁻ ; Ag⁺ + e⁻ → Ag ; Cu + 2Ag⁺ → Cu²⁺ + 2Ag') + '.',
        'Le cuivre est oxydé : Cu → Cu²⁺ + 2e⁻ ; les ions argent sont réduits : Ag⁺ + e⁻ → Ag. <b>Pour</b> échanger le même nombre d\'électrons, on multiplie la 2e par 2, <b>d\'où</b> Cu + 2Ag⁺ → Cu²⁺ + 2Ag.', 4),
      Q('Calculer la masse d\'argent déposée et la masse de cuivre consommée.', 3, B('m(Ag) ≈ ' + sci(mAg) + ' g') + ' ; ' + B('m(Cu) ≈ ' + sci(mCu) + ' g') + '.',
        'n(Ag⁺) = C V = ' + sci(nAg) + ' mol. Le cuivre étant en excès, Ag⁺ est limitant : x_max = n(Ag⁺)/2 = ' + sci(x) + ' mol. <b>Donc</b> m(Ag) = 2x_max × 108 ≈ ' + sci(mAg) + ' g <b>et</b> m(Cu) = x_max × 63,5 ≈ ' + sci(mCu) + ' g.', 5),
      Q('Calculer la concentration finale des ions Cu²⁺.', 2, B('[Cu²⁺] = ' + sci(cCu) + ' mol/L') + '.', '[Cu²⁺] = x_max/V = ' + sci(x) + '/' + dec(V, 3) + ' = ' + sci(cCu) + ' mol/L.', 2)
    ], check: { nAg: nAg, x: x, mAg: mAg, mCu: mCu, cCu: cCu } };
  } };

  G.c_organique = { subject: 'pc', ch: [18], pts: 8, gen: function (r) {
    var n = r.pick([3, 4, 5, 6]), M0 = 14 * n + 2, mass = r.pick([1, 2, 5]) * M0 / 10, nn = mass / M0, nCO2 = n * nn, V = nCO2 * 24, O2 = (3 * n + 1) / 2;
    var iso = { 3: 1, 4: 2, 5: 3, 6: 5 }[n], names = { 3: 'propane', 4: 'butane', 5: 'pentane', 6: 'hexane' };
    return { titre: 'Chimie organique : les alcanes', ch: [18], data: 'M(C) = 12 g/mol ; M(H) = 1 g/mol ; V_m = 24 L/mol.', questions: [
      Q('Un alcane a pour masse molaire M = ' + M0 + ' g/mol. Déterminer sa formule brute.', 3, '14n + 2 = ' + M0 + ' ⟹ n = ' + n + ' : ' + B('C' + sub2(n) + 'H' + sub2(2 * n + 2)) + '.',
        'La formule générale d\'un alcane est CₙH₂ₙ₊₂, <b>donc</b> M = 12n + 2n + 2 = 14n + 2. <b>Alors</b> 14n + 2 = ' + M0 + ', <b>d\'où</b> n = ' + n + ' : C' + sub2(n) + 'H' + sub2(2 * n + 2) + ' (' + names[n] + ' et ses isomères).', 4),
      Q('Combien d\'isomères de constitution possède-t-il ? (sans les dessiner tous)', 2, B(iso + ' isomère' + (iso > 1 ? 's' : '')) + '.',
        'Pour C' + sub2(n) + 'H' + sub2(2 * n + 2) + ', on peut écrire ' + iso + ' squelette' + (iso > 1 ? 's carbonés différents (chaîne linéaire et chaînes ramifiées)' : ' carboné (chaîne linéaire)') + ', <b>donc</b> ' + iso + ' isomère' + (iso > 1 ? 's' : '') + ' de constitution.', 3),
      Q('Écrire l\'équation de sa combustion complète et calculer le volume de CO₂ produit par la combustion de ' + dec(mass, 2) + ' g d\'alcane.', 3,
        'C' + sub2(n) + 'H' + sub2(2 * n + 2) + ' + ' + fq(Fr(3 * n + 1, 2)) + ' O₂ → ' + n + ' CO₂ + ' + (n + 1) + ' H₂O ; ' + B('V(CO₂) ≈ ' + sci(V) + ' L') + '.',
        'Combustion complète : C' + sub2(n) + 'H' + sub2(2 * n + 2) + ' + ' + fq(Fr(3 * n + 1, 2)) + ' O₂ → ' + n + ' CO₂ + ' + (n + 1) + ' H₂O.<br>n(alcane) = ' + dec(mass, 2) + '/' + M0 + ' = ' + sci(nn) + ' mol ; <b>or</b> 1 mol d\'alcane donne ' + n + ' mol de CO₂, <b>donc</b> n(CO₂) = ' + sci(nCO2) + ' mol <b>et</b> V = ' + sci(nCO2) + ' × 24 ≈ ' + sci(V) + ' L.', 5)
    ], check: { n: n, M: M0, iso: iso, V: V, O2: O2 } };
    function sub2(k) { return String(k).split('').map(function (c) { return '₀₁₂₃₄₅₆₇₈₉'[+c]; }).join(''); }
  } };

  /* =========================== COMPOSITION D'UN SUJET =========================== */
  var SUBJ = { maths: { label: 'Mathématiques', coef: 9, base: 60 }, pc: { label: 'Physique-Chimie', coef: 7, base: 120 } };
  function gensFor(subject, chs) { return Object.keys(G).filter(function (k) { var g = G[k]; return g.subject === subject && (!chs || !chs.length || g.ch.some(function (c) { return chs.indexOf(c) >= 0; })); }); }
  function chaptersWithGens(subject) { var s = {}; gensFor(subject).forEach(function (k) { G[k].ch.forEach(function (c) { s[c] = 1; }); }); return Object.keys(s).map(Number).sort(function (a, b) { return a - b; }); }
  function scale(sections, target) {
    var sum = 0; sections.forEach(function (s) { s.questions.forEach(function (q) { sum += q.points; }); }); var k = target / sum, acc = 0, last = null;
    sections.forEach(function (s) { var st = 0; s.questions.forEach(function (q) { q.points = Math.max(0.25, Math.round(q.points * k * 4) / 4); acc += q.points; st += q.points; last = q; }); s.points = st; });
    if (last && Math.abs(acc - target) > 1e-9) { last.points = Math.max(0.25, Math.round((last.points + target - acc) * 4) / 4); sections.forEach(function (s) { s.points = s.questions.reduce(function (a, q) { return a + q.points; }, 0); }); }
  }
  /* choisit les générateurs : chaque chapitre demandé au moins une fois, puis on complète jusqu'à ≈ 20 points (physique avant chimie) */
  function plan(subject, chs, seed, opts) {
    var r = R(rng(seed)), pool = gensFor(subject, chs), keys = [], pts = 0, target = (opts && opts.points) || 20, maxN = (opts && opts.max) || 4;
    if (!pool.length) return [];
    var byCh = (chs && chs.length ? chs : chaptersWithGens(subject)).map(function (c) { return pool.filter(function (k) { return G[k].ch.indexOf(c) >= 0; }); }).filter(function (l) { return l.length; });
    var guard = 0;
    while (pts < target * 0.85 && keys.length < maxN && guard++ < 40) {
      var progressed = false;
      for (var i = 0; i < byCh.length && pts < target * 0.85 && keys.length < maxN; i++) { var cand = byCh[i].filter(function (k) { return keys.indexOf(k) < 0; }); if (!cand.length) continue; var k = r.pick(cand); keys.push(k); pts += G[k].pts; progressed = true; }
      if (!progressed) break;
    }
    return keys.sort(function (a, b) { return (a[0] === 'c') - (b[0] === 'c'); });
  }
  function lt(t) { return String(t).replace(/<(?![\/a-z])/gi, '&lt;'); }
  /* indices écrits « v_B », « h_max » → vrais indices HTML (corrigé et copie modèle) */
  function subs(t) { return String(t).replace(/([A-Za-zα-ωΔ])_\{?([A-Za-z0-9]{1,6})\}?/g, '$1<sub>$2</sub>'); }   /* « < » mathématique → entité HTML */
  function build(subject, chs, seed, opts) {
    opts = opts || {}; seed = (seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
    var keys = opts.gens || plan(subject, chs, seed, opts); if (!keys.length) return null;
    var S = SUBJ[subject], sections = keys.map(function (k, i) { var g = G[k], r = R(rng(seed * 31 + i * 7919 + 17)), e = g.gen(r);
      return { titre: (subject === 'pc' ? (k[0] === 'c' ? 'Chimie' : 'Physique') : 'Exercice ' + (i + 1)) + ' — ' + e.titre, points: 0, ch: e.ch || g.ch, gen: k, fig: e.fig || null, figCorr: e.figCorr || null, data: e.data || '', questions: e.questions.map(function (q) { return { q: lt(q.q), points: q.points, lines: q.lines, correction: subs(lt(q.correction)), modele: subs(lt(q.modele)) }; }), _check: e.check }; });
    var raw = sections.reduce(function (a, s) { return a + s.questions.reduce(function (b, q) { return b + q.points; }, 0); }, 0), target = opts.points || 20;
    scale(sections, target);
    var dur = Math.max(30, Math.round(S.base * Math.min(1, raw / 20) / 5) * 5);
    return { id: 'var-' + subject + '-' + seed + '-' + keys.join('.'), subject: subject, matiere: S.label, coef: S.coef, official: false, kind: 'contrôle', ctrl: true, variant: { gens: keys, seed: seed },
      session: 'Sujet inédit', label: opts.label || ('🎲 Sujet inédit — ' + sections.map(function (s) { return s.titre.replace(/^(Exercice \d+|Physique|Chimie) — /, ''); }).join(' · ')),
      durationMin: opts.durationMin || dur, total: target, semestre: 0,
      consignes: (subject === 'pc' ? 'Contrôle de physique-chimie, 1ère année du baccalauréat Sciences Maths. Calculatrice scientifique non programmable autorisée. Donner les expressions littérales avant toute application numérique, et les résultats avec leur unité.'
        : 'Contrôle de mathématiques, 1ère année du baccalauréat Sciences Maths. Les exercices sont indépendants. Toute réponse doit être justifiée ; la rigueur et la clarté de la rédaction sont prises en compte. Calculatrice non autorisée.')
        + ' Sujet inédit généré par Brio : données tirées au hasard, corrigé calculé exactement.',
      sections: sections };
  }
  var API = { build: build, plan: plan, gens: G, gensFor: gensFor, chaptersWithGens: chaptersWithGens, _h: { Fr: Fr, fq: fq, sci: sci, dec: dec, fsq: fsq, polyS: polyS, binom: binom, rng: rng } };
  if (typeof root !== 'undefined') root.BrioVariants = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
