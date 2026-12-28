/* =========================================================================
   Brio Intelligence — vérification DÉTERMINISTE des calculs (v244)
   Relit une réponse et recalcule chaque égalité purement numérique (« 0,5 × 1000 × 20² = 200 000 J »).
   • Notation française : virgule décimale, espaces des milliers (200 000), ×, ·, ÷, −, ², ³, ⁻¹, ½, √, 10^-3, 2,5.10^-3,
     LaTeX simple (\times, \frac{a}{b}, \sqrt{…}, ^{…}). Unités ignorées à droite (J, N, m/s…).
   • Prudent : une égalité qui contient une lettre (variable, fonction, unité au milieu) n'est PAS jugée.
     Arrondi accepté selon le nombre de décimales affichées ; « ≈ » tolère en plus 1 %.
   • Aucune dépendance, aucun eval : utilisable dans le navigateur (window.BrioVerify) et dans Node (tests).
========================================================================= */
(function (root) {
  'use strict';
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  var FRAC = { '½': '(1/2)', '¼': '(1/4)', '¾': '(3/4)', '⅓': '(1/3)', '⅔': '(2/3)', '⅕': '(1/5)' };
  function norm(s) {
    s = String(s || '');
    s = s.replace(/\{,\}/g, ',').replace(/\\[dt]frac/g, '\\frac').replace(/\\left|\\right|\\,|\\;|\\!|\\quad/g, ' ').replace(/\\times|\\cdot/g, '×').replace(/\\div/g, '÷').replace(/\\approx/g, '≈').replace(/\\simeq/g, '≈');
    for (var k = 0; k < 4; k++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
    s = s.replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\$+/g, ' ');
    s = s.replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 1776); }).replace(/(\d)٫(\d)/g, '$1,$2');   /* chiffres arabes */
    s = s.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[−–]/g, '-').replace(/[·∙⋅]/g, '×');
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, function (m) { return '^(' + m.split('').map(function (c) { return SUP[c]; }).join('') + ')'; });
    s = s.replace(/[½¼¾⅓⅔⅕]/g, function (c) { return FRAC[c]; });
    s = s.replace(/(\d,\d+)\.(?=10\^)/g, '$1×');   /* 2,5.10^-3 */
    s = s.replace(/(\d)\s*x\s*(?=\d)/g, '$1×');     /* 3 x 4 */
    return s; }
  /* nombre français : 200 000 ; 1 000,5 ; 3,14 ; 0.25 */
  var NUM = /\d{1,3}(?: \d{3})+(?:[.,]\d+)?(?!\d)|\d+(?:[.,]\d+)?/y;
  function tokens(s) { var out = [], i = 0;
    while (i < s.length) { var c = s[i];
      if (c === ' ') { i++; continue; }
      if (/\d/.test(c)) { NUM.lastIndex = i; var m = NUM.exec(s); if (!m) return null; out.push({ t: 'n', v: parseFloat(m[0].replace(/ /g, '').replace(',', '.')), s: m[0] }); i += m[0].length; continue; }
      if ('+-×*/÷^()√'.indexOf(c) >= 0) { out.push({ t: c === '*' ? '×' : c === '÷' ? '/' : c }); i++; continue; }
      return null; }
    return out; }
  /* analyse descendante : expr → terme → unaire → puissance → atome (multiplication implicite devant « ( » et « √ ») */
  function evalTokens(T) { var p = 0;
    function peek() { return T[p] && (T[p].t); }
    function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = T[p++].t, w = term(); v = o === '+' ? v + w : v - w; } return v; }
    function term() { var v = unary(); while (true) { var k = peek(); if (k === '×' || k === '/') { p++; var w = unary(); if (k === '/') { if (w === 0) throw 0; v = v / w; } else v = v * w; } else if (k === '(' || k === '√') { v = v * unary(); } else break; } return v; }
    function unary() { if (peek() === '-') { p++; return -unary(); } if (peek() === '+') { p++; return unary(); } return power(); }
    function power() { var b = atom(); if (peek() === '^') { p++; var e = unary(); return Math.pow(b, e); } return b; }
    function atom() { var k = peek(); if (k === 'n') return T[p++].v; if (k === '(') { p++; var v = expr(); if (peek() !== ')') throw 0; p++; return v; } if (k === '√') { p++; var a = power(); if (a < 0) throw 0; return Math.sqrt(a); } throw 0; }
    try { var v = expr(); if (p !== T.length || !isFinite(v)) return null; return v; } catch (e) { return null; } }
  function evalExpr(s) { var T = tokens(norm(s)); return T && T.length ? evalTokens(T) : null; }
  var OPS = /[+\-×*/÷^√]/;
  function hasOp(T) { for (var i = 0; i < T.length; i++) { var k = T[i].t; if (k === '+' || k === '×' || k === '/' || k === '^' || k === '√' || (k === '-' && i > 0)) return true; } return false; }
  var EXPR_CH = /[0-9 .,+\-×*/÷^()√]/;
  /* partie numérique à la fin d'un membre gauche (« Donc 3 × 4 » → « 3 × 4 ») ; null si une variable la précède */
  function balanced(c) { var d = 0; for (var i = 0; i < c.length; i++) { if (c[i] === '(') d++; else if (c[i] === ')') { d--; if (d < 0) return false; } } return d === 0; }
  function leftCore(seg) {
    var t = seg.replace(/\s+$/, ''), i = t.length; while (i > 0 && EXPR_CH.test(t[i - 1])) i--;
    var core = t.slice(i).trim(); if (!core) return null; var prev = i > 0 ? t[i - 1] : '';
    if (/^[+×*/÷^)]/.test(core)) return null;                                            /* « 2x + 3 », « m × 3 », « W(P) + W(R) » */
    if (core[0] === '-' && prev && /[A-Za-zÀ-ÿα-ωΑ-Ω0-9_)\]}′'’]/.test(prev)) return null;    /* « x - 3 » */
    if (prev && /[A-Za-zÀ-ÿα-ωΑ-Ω_)\]}′'’]/.test(prev) && t[i] !== ' ') return null;         /* « v2 + 3 » : chiffre collé à une variable */
    return balanced(core) ? core : null; }
  function rightCore(seg) {
    var t = seg.replace(/^\s+/, ''), i = 0; while (i < t.length && EXPR_CH.test(t[i])) i++;
    var core = t.slice(0, i).replace(/[\s.,]+$/, '').trim(); if (!core) return null; var rest = t.slice(i);
    if (/[×*/÷^+\-(√]$/.test(core)) return null;                                          /* « 2 × m » : le calcul continue avec une variable */
    if (rest && t[i - 1] !== ' ' && /^[A-Za-zÀ-ÿα-ω]/.test(rest)) return null;            /* « 2x » */
    if (/^%/.test(rest) || /^[A-Za-zÀ-ÿα-ω°]+\s*[×*/^]/.test(rest)) return null;          /* « 25 % », « 2 m × 3 s » */
    if (OPS.test(core.replace(/^-/, '')) && /^[A-Za-zÀ-ÿα-ω]/.test(rest) && !/^(et|donc|soit|ou|car|alors|puis|d'où|c'est)\b/i.test(rest)) return null;   /* « 5,0 − 2,0 f′ » : la lettre multiplie */
    return balanced(core) ? core : null; }
  function PREFIX(u) { if (!u || u.length < 2 || /^(mol|min|mmHg)$/.test(u)) return 0; var p = u[0], two = u.slice(0, 2); if (two === 'da') return -1;
    var M = { m: 3, c: 2, d: 1, k: -3, h: -2, M: -6, G: -9, 'µ': 6, 'μ': 6, n: 9 }; if (u === 'kWh') return -3; return M[p] != null && /^[mcdkhMGµμn](g|L|m|J|W|s|A|V|mol|Pa|N|Hz|Ω)$/.test(u) ? M[p] : 0; }
  function decimals(core) { var m = core.replace(/ /g, '').match(/[.,](\d+)\s*$/); return m ? m[1].length : 0; }
  function fmt(v) { var a = Math.abs(v), r = a >= 1e6 || (a > 0 && a < 1e-3) ? v.toPrecision(4) : String(Math.round(v * 1e6) / 1e6);
    if (/e/.test(r)) return r.replace('.', ',');
    var sp = r.split('.'), ip = sp[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return ip + (sp[1] ? ',' + sp[1] : ''); }
  /* vérifie un texte : liste des égalités numériques FAUSSES */
  function check(text) {
    var src = String(text || '').replace(/```[\s\S]*?```/g, '\n').replace(/`[^`\n]*`/g, ' '), out = [], seen = {};
    src.split(/\n|(?<=[.;!?])\s+(?=[A-ZÀ-Ý])/).forEach(function (line) {
      var L = norm(line); if (!/[=≈≃]/.test(L) || !/\d/.test(L)) return;
      var parts = L.split(/(=|≈|≃)/);   /* [seg, sep, seg, sep, …] */
      for (var k = 1; k < parts.length - 1; k += 2) {
        var lseg = parts[k - 1], rseg = parts[k + 1], approx = parts[k] !== '=';
        var whole = lseg.trim().replace(/[\s.,;:]+$/, ''), lc = (tokens(whole) && evalExpr(whole) != null) ? whole : leftCore(lseg), rc = rightCore(rseg);
        if (!lc || !rc) continue; var TL = tokens(lc), TR = tokens(rc); if (!TL || !TR) continue;
        if (!hasOp(TL) && !hasOp(TR)) continue;
        var a = evalTokens(TL), b = evalTokens(TR); if (a == null || b == null) continue;
        if (TR.length === 3 && TR[0].t === 'n' && TR[1].t === '/' && TR[2].t === 'n' && Math.abs(TR[0].v - a) <= Math.max(1e-9, 0.5 * Math.pow(10, -decimals(rc.split('/')[0])))) continue;   /* « = 14,5 / 20 », « = 0,75 / 2 » : une note, pas une division */
        var sci = rc.replace(/ /g, '').match(/^-?\d+(?:[.,](\d+))?×10\^\((-?\d+)\)$/), dl = decimals(rc), tol = Math.max(0.5 * Math.pow(10, -dl) * 1.0001, Math.abs(a) * 1e-9), hasRound = dl > 0 || approx || !!sci;
        if (sci) tol = Math.max(tol, 0.5 * Math.pow(10, -(sci[1] ? sci[1].length : 0)) * Math.pow(10, +sci[2]) * 1.0001);   /* −7,18 × 10⁴ : précision de la mantisse */
        if (approx) tol = Math.max(tol, Math.abs(a) * 0.01);
        if (!hasRound && Math.abs(Math.round(a) - a) > 1e-9 && Math.abs(a) >= 100) tol = 0.5;   /* « 100√3 = 173 » : arrondi à l'unité toléré au-delà de 100 */
        var unitAfter = (rseg.replace(/^\s+/, '').slice(rc.length).match(/^\s*([A-Za-zµμ]{1,4})/) || [])[1] || '';
        var pe = PREFIX(unitAfter); if (Math.abs(a - b) > tol && a !== 0 && b !== 0 && pe) { var a2 = a * Math.pow(10, pe), t2 = Math.max(tol, Math.abs(a2) * (approx ? 0.01 : 1e-9), 0.5 * Math.pow(10, -dl) * 1.0001); if (Math.abs(a2 - b) <= t2) continue; }   /* « ≈ 69,8 mg » : résultat converti (g → mg), seul le facteur exact du préfixe est accepté */
        if (Math.abs(a - b) > tol) { var key = lc.replace(/\s/g, '') + '=' + rc.replace(/\s/g, ''); if (seen[key]) continue; seen[key] = 1;
          out.push({ expr: lc.trim(), given: rc.trim(), exact: a, shown: fmt(a), approx: approx }); }
      } });
    return out; }
  /* note de vérification ajoutée sous la réponse (3 au plus) */
  function annotate(text) { var bad = check(text); if (!bad.length) return { text: text, bad: bad };
    var SUPR = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }, pretty = function (z) { return String(z).replace(/\^\((-?\d+)\)/g, function (m, e) { return e.split('').map(function (c) { return SUPR[c]; }).join(''); }).replace(/\(\(([^()]+)\)\/\(([^()]+)\)\)/g, '$1/$2').replace(/\(1\/2\)/g, '½').replace(/\*/g, '×').replace(/(^|[^\d])-/g, '$1−').replace(/ - /g, ' − '); }, notes = bad.slice(0, 3).map(function (x) { return pretty(x.expr) + ' = ' + pretty(x.shown) + ' (et non ' + pretty(x.given) + ')'; });
    return { text: String(text) + '\n\n> 🔎 *Vérification automatique de Brio : ' + notes.join(' ; ') + '.*', bad: bad }; }
  var api = { check: check, annotate: annotate, evalExpr: evalExpr, _norm: norm, version: 1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioVerify = api;
})(typeof window !== 'undefined' ? window : null);
