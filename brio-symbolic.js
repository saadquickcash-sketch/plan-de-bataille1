/* =========================================================================
   BRIO SYMBOLIC — moteur de calcul symbolique propriétaire (Brio Core, lot B, 2e partie, v248)
   Pourquoi un moteur propre plutôt qu'une bibliothèque : évaluation de math.js 15.3 (Apache-2.0, 177 Ko gzip) —
   simplify('x/x') rend 1 SANS la condition x ≠ 0, (x²−1)/(x−1) n'est pas simplifié, aucune résolution d'équation,
   aucune trace d'étapes. Le besoin de Brio (programme de 1re Bac, étapes justifiées, domaines) est étroit et exigeant :
   un moteur ciblé, testé, sans dépendance. L'API ci-dessous est l'ABSTRACTION : le reste de Brio n'appelle qu'elle.
   • parse(texte) → AST sûr (aucun eval, aucune exécution) · latex(ast) · text(ast)
   • simplify · expand · factor · derive · solve (1er/2e degré, rationnelles, racines, valeur absolue) · system (linéaires)
   • sequence (arithmétique / géométrique) · trig (valeurs exactes) · vectors · dims / homogeneous (analyse dimensionnelle)
   • fromText(question FR) → opération reconnue ou null · explain(résultat) → réponse pédagogique (Markdown + KaTeX)
   Chaque résultat : { ok, op, input, result, resultTex, steps[{from, rule, property, to, conditions[]}], domain, conditions[],
   method, status: 'exact' | 'approche' | 'partiel' | 'non_supporte', limits[] }.
========================================================================= */
(function (root) {
  'use strict';
  /* ---------- fractions exactes ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { d = d == null ? 1 : d; if (d === 0) throw new Error('division par zéro'); if (!isFinite(n) || !isFinite(d) || Math.abs(n) > 1e15 || Math.abs(d) > 1e15) throw new Error('nombres trop grands'); if (n % 1 || d % 1) { var k = 1; while ((n * k % 1 || d * k % 1) && k < 1e9) k *= 10; n = Math.round(n * k); d = Math.round(d * k); } if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  var Z = F(0), O = F(1);
  function fa(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); } function fs(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function fm(a, b) { return F(a.n * b.n, a.d * b.d); } function fd(a, b) { if (!b.n) throw new Error('division par zéro'); return F(a.n * b.d, a.d * b.n); }
  function fz(a) { return a.n === 0; } function fv(a) { return a.n / a.d; } function feq(a, b) { return a.n === b.n && a.d === b.d; } function fneg(a) { return F(-a.n, a.d); }
  function fpow(a, k) { var r = O; for (var i = 0; i < Math.abs(k); i++) r = fm(r, a); return k < 0 ? fd(O, r) : r; }
  function ftex(a) { return a.d === 1 ? String(a.n) : (a.n < 0 ? '-' : '') + '\\frac{' + Math.abs(a.n) + '}{' + a.d + '}'; }
  function ftxt(a) { return a.d === 1 ? String(a.n).replace('-', '−') : (a.n < 0 ? '−' : '') + Math.abs(a.n) + '/' + a.d; }
  /* ---------- analyseur : texte → AST (liste blanche de symboles et de fonctions) ---------- */
  var FN = { sqrt: 'sqrt', racine: 'sqrt', sin: 'sin', cos: 'cos', tan: 'tan', ln: 'ln', exp: 'exp', abs: 'abs' };
  function lex(s) { s = String(s).replace(/[−–]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^' + (m[0] === '⁻' ? '-' : '') + m.replace('⁻', '').split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }).join(''); }).replace(/√/g, ' sqrt ').replace(/π/g, ' pi ').replace(/(\d),(\d)/g, '$1.$2');
    var T = [], i = 0; while (i < s.length) { var c = s[i]; if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) { var m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (!m) throw new Error('nombre illisible'); T.push({ t: 'n', v: m[0] }); i += m[0].length; continue; }
      if (/[a-zA-Z]/.test(c)) { var w = /^[a-zA-Z]+/.exec(s.slice(i))[0], lw = w.toLowerCase(); if (FN[lw]) { T.push({ t: 'f', v: FN[lw] }); i += w.length; continue; } if (lw === 'pi') { T.push({ t: 'pi' }); i += 2; continue; }
        var fk = Object.keys(FN).filter(function (k) { return lw.length > k.length && lw.slice(-k.length) === k; })[0]; if (fk) { for (var j0 = 0; j0 < w.length - fk.length; j0++) T.push({ t: 'v', v: w[j0] }); T.push({ t: 'f', v: FN[fk] }); i += w.length; continue; }   /* « xcos » = x · cos */
        for (var j = 0; j < w.length; j++) T.push({ t: 'v', v: w[j] }); i += w.length; continue; }
      if ('+-*/^()|'.indexOf(c) >= 0) { T.push({ t: c }); i++; continue; }
      throw new Error('symbole non pris en charge « ' + c + ' »'); }
    return T; }
  function parse(s) { var T = lex(s), p = 0, absOpen = 0;
    function peek() { return T[p] && T[p].t; }
    function expr() { var a = [term()]; while (peek() === '+' || peek() === '-') { var o = T[p++].t, b = term(); a.push(o === '-' ? { k: 'neg', a: [b] } : b); } return a.length === 1 ? a[0] : { k: '+', a: a }; }
    function term() { var a = [unary()]; while (true) { var k = peek(); if (k === '*' || k === '/') { p++; var b = unary(); a.push(k === '/' ? { k: 'inv', a: [b] } : b); } else if (k === 'n' || k === 'v' || k === 'f' || k === '(' || k === 'pi' || (k === '|' && !absOpen)) { a.push(unary()); } else break; } return a.length === 1 ? a[0] : mulOf(a); }
    function unary() { if (peek() === '-') { p++; return { k: 'neg', a: [unary()] }; } if (peek() === '+') { p++; return unary(); } return power(); }
    function power() { var b = atom(); if (peek() === '^') { p++; var e = unary(); return { k: '^', a: [b, e] }; } return b; }
    function atom() { var t = T[p]; if (!t) throw new Error('expression incomplète'); p++;
      if (t.t === 'n') { var dec = t.v.split('.'); return { k: 'n', v: dec[1] ? F(+(dec[0] + dec[1]), Math.pow(10, dec[1].length)) : F(+t.v) }; }
      if (t.t === 'v') return { k: 'v', n: t.v }; if (t.t === 'pi') return { k: 'pi' };
      if (t.t === '(') { var e = expr(); if (peek() !== ')') throw new Error('parenthèse non fermée'); p++; return e; }
      if (t.t === '|') { absOpen++; var e2 = expr(); if (peek() !== '|') throw new Error('valeur absolue non fermée'); p++; absOpen--; return { k: 'f', n: 'abs', a: [e2] }; }
      if (t.t === 'f') { var arg; if (peek() === '(') { p++; arg = expr(); if (peek() !== ')') throw new Error('parenthèse non fermée'); p++; } else arg = power(); var fn = { k: 'f', n: t.v, a: [arg] }; if (peek() === '^') { p++; return { k: '^', a: [fn, unary()] }; } return fn; }
      throw new Error('expression illisible'); }
    var r = expr(); if (p !== T.length) throw new Error('expression illisible près de « ' + (T[p].v || T[p].t) + ' »'); return r; }
  function mulOf(a) { var num = [], den = []; a.forEach(function (x) { if (x.k === 'inv') den.push(x.a[0]); else num.push(x); }); var N = num.length === 1 ? num[0] : num.length ? { k: '*', a: num } : { k: 'n', v: O };
    if (!den.length) return N; var D = den.length === 1 ? den[0] : { k: '*', a: den }; return { k: '/', a: [N, D] }; }
  /* ---------- polynômes à plusieurs variables, coefficients rationnels exacts ---------- */
  function mkey(m) { return Object.keys(m).filter(function (v) { return m[v]; }).sort().map(function (v) { return v + m[v]; }).join('.'); }
  function P(terms) { var o = {}; (terms || []).forEach(function (t) { var k = mkey(t.m); o[k] = o[k] ? { m: o[k].m, c: fa(o[k].c, t.c) } : { m: t.m, c: t.c }; if (fz(o[k].c)) delete o[k]; }); return o; }
  function pc(c) { return fz(c) ? {} : P([{ m: {}, c: c }]); } function pv(v) { var m = {}; m[v] = 1; return P([{ m: m, c: O }]); }
  function list(p) { return Object.keys(p).map(function (k) { return p[k]; }); }
  function padd(a, b) { return P(list(a).concat(list(b))); } function pneg(a) { return P(list(a).map(function (t) { return { m: t.m, c: fneg(t.c) }; })); }
  function psub(a, b) { return padd(a, pneg(b)); }
  function pmul(a, b) { var out = []; list(a).forEach(function (s) { list(b).forEach(function (t) { var m = {}; Object.keys(s.m).forEach(function (v) { m[v] = (m[v] || 0) + s.m[v]; }); Object.keys(t.m).forEach(function (v) { m[v] = (m[v] || 0) + t.m[v]; }); out.push({ m: m, c: fm(s.c, t.c) }); }); }); return P(out); }
  function ppow(a, k) { var r = pc(O); for (var i = 0; i < k; i++) r = pmul(r, a); return r; }
  function pzero(a) { return !Object.keys(a).length; } function pconst(a) { var L = list(a); return !L.length ? Z : L.length === 1 && !mkey(L[0].m) ? L[0].c : null; }
  function pvars(a) { var s = {}; list(a).forEach(function (t) { Object.keys(t.m).forEach(function (v) { if (t.m[v]) s[v] = 1; }); }); return Object.keys(s).sort(); }
  function pdeg(a, v) { var d = -Infinity; list(a).forEach(function (t) { d = Math.max(d, t.m[v] || 0); }); return d; }
  /* univarié : tableau des coefficients (indice = degré) */
  function coeffs(a, v) { var n = Math.max(0, pdeg(a, v)), c = []; for (var i = 0; i <= n; i++) c.push(Z); list(a).forEach(function (t) { c[t.m[v] || 0] = fa(c[t.m[v] || 0], t.c); }); while (c.length > 1 && fz(c[c.length - 1])) c.pop(); return c; }
  function fromC(c, v) { return P(c.map(function (x, i) { var m = {}; if (i) m[v] = i; return { m: m, c: x }; })); }
  function cdiv(a, b) { a = a.slice(); var q = [], db = b.length - 1; if (a.length - 1 < db) return { q: [Z], r: a }; for (var i = a.length - 1 - db; i >= 0; i--) { var co = fd(a[i + db], b[db]); q[i] = co; for (var j = 0; j <= db; j++) a[i + j] = fs(a[i + j], fm(co, b[j])); } for (var k = 0; k < q.length; k++) if (!q[k]) q[k] = Z; a = a.slice(0, db || 1); while (a.length > 1 && fz(a[a.length - 1])) a.pop(); return { q: q, r: a }; }
  function czero(c) { return c.every(fz); }
  function cgcd(a, b) { a = a.slice(); b = b.slice(); while (!czero(b)) { var r = cdiv(a, b).r; a = b; b = r; } var lc = a[a.length - 1]; return a.map(function (x) { return fd(x, lc); }); }
  function ceval(c, x) { var r = Z; for (var i = c.length - 1; i >= 0; i--) r = fa(fm(r, x), c[i]); return r; }
  /* ---------- AST → fraction rationnelle {n, d} (null si fonction non polynomiale) ---------- */
  function rat(e) { switch (e.k) {
    case 'n': return { n: pc(e.v), d: pc(O) }; case 'v': return { n: pv(e.n), d: pc(O) }; case 'pi': return null;
    case 'neg': var a = rat(e.a[0]); return a && { n: pneg(a.n), d: a.d };
    case '+': var s = { n: pc(Z), d: pc(O) }; for (var i = 0; i < e.a.length; i++) { var t = rat(e.a[i]); if (!t) return null; s = { n: padd(pmul(s.n, t.d), pmul(t.n, s.d)), d: pmul(s.d, t.d) }; } return s;
    case '*': var m = { n: pc(O), d: pc(O) }; for (var j = 0; j < e.a.length; j++) { var u = rat(e.a[j]); if (!u) return null; m = { n: pmul(m.n, u.n), d: pmul(m.d, u.d) }; } return m;
    case '/': var A = rat(e.a[0]), B = rat(e.a[1]); if (!A || !B) return null; if (pzero(B.n)) throw new Error('division par zéro'); return { n: pmul(A.n, B.d), d: pmul(A.d, B.n) };
    case '^': var ex = e.a[1].k === 'n' ? e.a[1].v : e.a[1].k === 'neg' && e.a[1].a[0].k === 'n' ? fneg(e.a[1].a[0].v) : null; if (!ex || ex.d !== 1 || Math.abs(ex.n) > 12) return null; var b = rat(e.a[0]); if (!b) return null; return ex.n >= 0 ? { n: ppow(b.n, ex.n), d: ppow(b.d, ex.n) } : { n: ppow(b.d, -ex.n), d: ppow(b.n, -ex.n) };
    default: return null; } }
  /* ---------- écriture (LaTeX et texte) ---------- */
  function ptex(p, txt) { var L = list(p); if (!L.length) return '0'; var vs = pvars(p);
    L.sort(function (a, b) { var da = 0, db = 0; Object.keys(a.m).forEach(function (v) { da += a.m[v]; }); Object.keys(b.m).forEach(function (v) { db += b.m[v]; }); if (db !== da) return db - da; for (var i = 0; i < vs.length; i++) { var x = (b.m[vs[i]] || 0) - (a.m[vs[i]] || 0); if (x) return x; } return 0; });
    return L.map(function (t, i) { var mono = vs.filter(function (v) { return t.m[v]; }).map(function (v) { return t.m[v] === 1 ? v : txt ? v + sup(t.m[v]) : v + '^{' + t.m[v] + '}'; }).join(txt ? '' : ' '), c = t.c, neg = c.n < 0, a = F(Math.abs(c.n), c.d), cs;
      if (mono && feq(a, O)) cs = ''; else cs = txt ? ftxt(a) : ftex(a); var body = mono ? (cs && a.d !== 1 && !txt ? cs + mono : cs + mono) : cs;
      return (i === 0 ? (neg ? (txt ? '−' : '-') : '') : (neg ? (txt ? ' − ' : ' - ') : ' + ')) + body; }).join(''); }
  function sup(n) { return String(n).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }).join(''); }
  function rtex(r, txt) { var c = pconst(r.d), kn = pconst(r.n);
    if (!c && kn && !fz(kn)) { var dd = ptex(r.d, txt), simpleD = list(r.d).length === 1, kk = F(Math.abs(kn.n), kn.d), sg = kn.n < 0 ? (txt ? '−' : '-') : ''; var bareD = simpleD && /^[a-z]+[⁰¹²³⁴⁵⁶⁷⁸⁹]*$/.test(dd); return txt ? sg + ftxt(kk) + '/' + (bareD ? dd : '(' + dd + ')') : sg + '\\frac{' + ftex(kk) + '}{' + dd + '}'; } if (c && feq(c, O)) return ptex(r.n, txt); if (c && !fz(c)) return ptex(P(list(r.n).map(function (t) { return { m: t.m, c: fd(t.c, c) }; })), txt);
    var n = ptex(r.n, txt), d = ptex(r.d, txt); return txt ? '(' + n + ')/(' + d + ')' : '\\frac{' + n + '}{' + d + '}'; }
  var PREC = { '+': 1, neg: 2, '*': 3, '/': 3, '^': 4 };
  function latex(e, txt) { var L = function (x) { return latex(x, txt); }, par = function (x, lv) { var s = L(x); return (PREC[x.k] || 9) < lv ? (txt ? '(' + s + ')' : '\\left(' + s + '\\right)') : s; };
    switch (e.k) { case 'n': return txt ? ftxt(e.v) : ftex(e.v); case 'v': return e.n; case 'pi': return txt ? 'π' : '\\pi';
      case 'neg': return (txt ? '−' : '-') + par(e.a[0], 3);
      case '+': return e.a.map(function (x, i) { if (x.k === 'neg') return (txt ? ' − ' : ' - ') + par(x.a[0], 2); return (i ? ' + ' : '') + par(x, 1); }).join('').replace(/^ [−-] /, txt ? '−' : '-');
      case '*': var prevS = ''; return e.a.map(function (x, i) { var s = par(x, 3), out = i && (x.k === 'n' || /^\d/.test(s)) ? (txt ? ' × ' : ' \\times ') + s : (i ? (txt ? (/[a-zA-Z)]$/.test(prevS) && /^[a-zA-Z√(|]/.test(s) && (x.k === 'f' || /[a-z]{2}/.test(s.slice(0, 2))) ? '·' : '') : ' ') : '') + s; prevS = s; return out; }).join('');
      case '/': return txt ? par(e.a[0], 4) + '/' + par(e.a[1], 4) : '\\frac{' + L(e.a[0]) + '}{' + L(e.a[1]) + '}';
      case '^': return par(e.a[0], 5) + (txt ? (e.a[1].k === 'n' && e.a[1].v.d === 1 && e.a[1].v.n >= 0 ? sup(e.a[1].v.n) : '^(' + L(e.a[1]) + ')') : '^{' + L(e.a[1]) + '}');
      case 'f': if (e.n === 'sqrt') return txt ? '√(' + L(e.a[0]) + ')' : '\\sqrt{' + L(e.a[0]) + '}'; if (e.n === 'abs') return txt ? '|' + L(e.a[0]) + '|' : '\\left|' + L(e.a[0]) + '\\right|';
        return (txt ? e.n : '\\' + e.n) + (txt ? '(' + L(e.a[0]) + ')' : '\\left(' + L(e.a[0]) + '\\right)'); } return '?'; }
  function text(e) { return latex(e, true); }
  /* ---------- racines exactes (√ simplifiées) ---------- */
  function sqrtSplit(n) { var k = 1, m = n; for (var i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } return { k: k, m: m }; }
  function surd(f) { /* √(p/q) = (k/ q') √m exact */ var num = f.n * f.d, s = sqrtSplit(num); return { c: F(s.k, f.d), m: s.m }; }
  /* racines d'un polynôme univarié de degré ≤ 2 (exactes) ; degré > 2 : racines rationnelles puis quotient */
  function roots(c, v, steps) { var deg = c.length - 1, out = [];
    if (deg < 1) return { roots: [], deg: deg };
    if (deg === 1) { var r = fd(fneg(c[0]), c[1]); return { roots: [{ exact: true, val: r, tex: ftex(r), txt: ftxt(r), num: fv(r) }], deg: 1 }; }
    if (deg === 2) { var a = c[2], b = c[1], cc = c[0], D = fs(fm(b, b), fm(F(4), fm(a, cc)));
      if (steps) steps.push({ from: rtex({ n: fromC(c, v), d: pc(O) }) + ' = 0', rule: 'discriminant', property: '$\\Delta = b^2 - 4ac$', to: '\\Delta = ' + ftex(D), conditions: [] });
      if (D.n < 0) return { roots: [], deg: 2, delta: D };
      if (fz(D)) { var r0 = fd(fneg(b), fm(F(2), a)); return { roots: [{ exact: true, val: r0, tex: ftex(r0), txt: ftxt(r0), num: fv(r0), double: true }], deg: 2, delta: D }; }
      var s = surd(D), den = fm(F(2), a), base = fd(fneg(b), den), coef = fd(s.c, den);
      if (s.m === 1) { var r1 = fs(base, coef), r2 = fa(base, coef); [r1, r2].sort(function (x, y) { return fv(x) - fv(y); }).forEach(function (r) { out.push({ exact: true, val: r, tex: ftex(r), txt: ftxt(r), num: fv(r) }); }); return { roots: out, deg: 2, delta: D }; }
      var ca = F(Math.abs(coef.n), coef.d), Lc = base.d * ca.d / gcd(base.d, ca.d), pp = base.n * (Lc / base.d), qq = ca.n * (Lc / ca.d), g3 = gcd(gcd(Math.abs(pp) || qq, qq), Lc); pp /= g3; qq /= g3; Lc /= g3;
      [-1, 1].forEach(function (sg) { var nv = fv(base) + sg * fv(ca) * Math.sqrt(s.m), qs = (qq === 1 ? '' : qq) + '\\sqrt{' + s.m + '}', qt = (qq === 1 ? '' : qq) + '√' + s.m, nt = (pp ? pp + (sg < 0 ? ' - ' : ' + ') : (sg < 0 ? '-' : '')) + qs, ntt = (pp ? String(pp).replace('-', '−') + (sg < 0 ? ' − ' : ' + ') : (sg < 0 ? '−' : '')) + qt;
        out.push({ exact: true, surd: true, sgn: sg, rad: s.m, tex: Lc === 1 ? nt : '\\frac{' + nt + '}{' + Lc + '}', txt: Lc === 1 ? ntt : '(' + ntt + ')/' + Lc, num: nv }); });
      out.sort(function (x, y) { return x.num - y.num; }); return { roots: out, deg: 2, delta: D }; }
    /* degré ≥ 3 : racines rationnelles (théorème des diviseurs), puis degré ≤ 2 */
    var cand = [], a0 = c[0], an = c[deg], L = 1; c.forEach(function (x) { L = L * x.d / gcd(L, x.d); });
    var ic = c.map(function (x) { return x.n * (L / x.d); }); if (ic[0] === 0) { var q0 = c.slice(1); var r0b = roots(q0, v, steps); var have = r0b.roots.some(function (r) { return r.num === 0; }); return { roots: (have ? [] : [{ exact: true, val: Z, tex: '0', txt: '0', num: 0 }]).concat(r0b.roots).sort(function (x, y) { return x.num - y.num; }), deg: deg, partial: r0b.partial }; }
    var divs = function (n) { n = Math.abs(n); var d = []; for (var i = 1; i <= Math.min(n, 2000); i++) if (n % i === 0) d.push(i); return d; };
    divs(ic[0]).forEach(function (p) { divs(ic[deg]).forEach(function (q) { [p / q, -p / q].forEach(function (x) { var fx = F(x * q, q); if (!cand.some(function (y) { return feq(y, fx); })) cand.push(fx); }); }); });
    for (var i = 0; i < cand.length; i++) if (fz(ceval(c, cand[i]))) { var dv = cdiv(c, [fneg(cand[i]), O]).q, rest = roots(dv, v, steps), found = rest.roots.some(function (r) { return r.val && feq(r.val, cand[i]); });
      return { roots: (found ? [] : [{ exact: true, val: cand[i], tex: ftex(cand[i]), txt: ftxt(cand[i]), num: fv(cand[i]) }]).concat(rest.roots).sort(function (x, y) { return x.num - y.num; }), deg: deg, partial: rest.partial, factorRoot: cand[i] }; }
    return { roots: [], deg: deg, partial: true }; }
  /* ---------- résultat type ---------- */
  function R(op, input) { return { ok: true, op: op, input: input, result: null, resultTex: '', steps: [], domain: null, conditions: [], method: '', status: 'exact', limits: [] }; }
  function fail(op, input, why, status) { return { ok: false, op: op, input: input, status: status || 'non_supporte', why: why, steps: [], conditions: [], limits: [why] }; }
  function uvar(r) { var vs = pvars(r.n).concat(pvars(r.d)).filter(function (v, i, a) { return a.indexOf(v) === i; }); return vs; }
  function forbidden(r, v) { if (pconst(r.d)) return []; var rr = roots(coeffs(r.d, v), v); return rr.roots; }
  function domTex(v, forb) { if (!forb.length) return '\\mathbb{R}'; return '\\mathbb{R} \\setminus \\left\\{' + forb.map(function (x) { return x.tex; }).join(' ; ') + '\\right\\}'; }
  /* ---------- simplification ---------- */
  function simplify(s) { var e; try { e = parse(s); } catch (x) { return fail('simplify', s, x.message); } var out = R('simplify', s);
    /* √(u²) = |u| ; (√u)² = u si u ≥ 0 */
    if (e.k === 'f' && e.n === 'sqrt' && e.a[0].k === '^' && e.a[0].a[1].k === 'n' && feq(e.a[0].a[1].v, F(2))) { var u = e.a[0].a[0], ab = { k: 'f', n: 'abs', a: [u] };
      out.steps.push({ from: latex(e), rule: 'racine_carre', property: '$\\sqrt{a^2} = |a|$ pour tout réel $a$', to: latex(ab), conditions: [] }); out.result = text(ab); out.resultTex = latex(ab); out.domain = '\\mathbb{R}'; out.method = 'propriété de la racine carrée';
      out.limits.push('Écrire √(' + text(u) + '²) = ' + text(u) + ' est faux pour ' + text(u) + ' < 0.'); return out; }
    if (e.k === '^' && e.a[0].k === 'f' && e.a[0].n === 'sqrt' && e.a[1].k === 'n' && feq(e.a[1].v, F(2))) { var u2 = e.a[0].a[0]; out.steps.push({ from: latex(e), rule: 'carre_racine', property: '$(\\sqrt{a})^2 = a$ pour $a \\geq 0$', to: latex(u2), conditions: [latex(u2) + ' \\geq 0'] }); out.result = text(u2); out.resultTex = latex(u2); out.conditions = [text(u2) + ' ≥ 0']; out.method = 'propriété de la racine carrée'; return out; }
    var r; try { r = rat(e); } catch (x) { return fail('simplify', s, x.message, 'partiel'); } if (!r) return fail('simplify', s, 'expression avec fonctions : simplification non prise en charge');
    var vs = uvar(r); if (vs.length > 1 && !pconst(r.d)) return fail('simplify', s, 'fraction à plusieurs variables : non prise en charge');
    var v = vs[0] || 'x'; if (pconst(r.d)) { out.result = rtex(r, true); out.resultTex = rtex(r); out.method = 'réduction'; out.domain = '\\mathbb{R}'; out.steps.push({ from: latex(e), rule: 'reduire', property: 'réduction des termes semblables', to: out.resultTex, conditions: [] }); return out; }
    var nc = coeffs(r.n, v), dc = coeffs(r.d, v), forb = forbidden(r, v); out.domain = domTex(v, forb); out.conditions = forb.map(function (x) { return v + ' ≠ ' + x.txt; });
    out.steps.push({ from: latex(e), rule: 'domaine', property: 'un dénominateur ne doit pas s’annuler', to: v + ' \\in ' + out.domain, conditions: forb.map(function (x) { return v + ' \\neq ' + x.tex; }) });
    var g = cgcd(nc, dc), q;
    if (g.length > 1) { var qn = cdiv(nc, g).q, qd = cdiv(dc, g).q; var gt = rtex({ n: fromC(g, v), d: pc(O) }); q = { n: fromC(qn, v), d: fromC(qd, v) };
      out.steps.push({ from: '\\frac{' + ptex(fromC(nc, v)) + '}{' + ptex(fromC(dc, v)) + '}', rule: 'facteur_commun', property: 'on simplifie par le facteur commun $' + gt + '$, non nul sur le domaine', to: rtex(q), conditions: out.conditions.map(function (c) { return c.replace('≠', '\\neq').replace('−', '-'); }) }); }
    else q = { n: fromC(nc, v), d: fromC(dc, v) };
    var c0 = pconst(q.d); if (c0 && !feq(c0, O)) q = { n: P(list(q.n).map(function (t) { return { m: t.m, c: fd(t.c, c0) }; })), d: pc(O) };
    else if (!c0) { var dl = coeffs(q.d, v), ld = dl[dl.length - 1]; if (!feq(ld, O)) { var dv2 = function (pp) { return P(list(pp).map(function (t) { return { m: t.m, c: fd(t.c, ld) }; })); }; var nn = dv2(q.n), kq = pconst(nn); if (kq && kq.d !== 1) { q = { n: pc(F(kq.n)), d: P(list(dv2(q.d)).map(function (t) { return { m: t.m, c: fm(t.c, F(kq.d)) }; })) }; } else q = { n: nn, d: dv2(q.d) }; } }   /* 2/(4x) → 1/(2x) */
    out.result = rtex(q, true); out.resultTex = rtex(q); out.method = g.length > 1 ? 'factorisation et simplification' : 'mise au même dénominateur';
    if (g.length > 1) out.limits.push('L’égalité ' + text(e) + ' = ' + out.result + ' n’est vraie que pour ' + out.conditions.join(' et ') + '.');
    return out; }
  /* ---------- développement ---------- */
  function expand(s) { var e; try { e = parse(s); } catch (x) { return fail('expand', s, x.message); } var r; try { r = rat(e); } catch (x) { return fail('expand', s, x.message); }
    if (!r || !pconst(r.d)) return fail('expand', s, 'développement : seulement des polynômes'); var out = R('expand', s), c = pconst(r.d), p = P(list(r.n).map(function (t) { return { m: t.m, c: fd(t.c, c) }; }));
    var id = e.k === '^' && e.a[0].k === '+' && e.a[0].a.length === 2 && e.a[1].k === 'n' ? (e.a[1].v.n === 2 ? (e.a[0].a[1].k === 'neg' ? '(a-b)^2 = a^2 - 2ab + b^2' : '(a+b)^2 = a^2 + 2ab + b^2') : e.a[1].v.n === 3 ? (e.a[0].a[1].k === 'neg' ? '(a-b)^3 = a^3 - 3a^2b + 3ab^2 - b^3' : '(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3') : null) : null;
    if (!id && e.k === '*' && e.a.length === 2 && e.a.every(function (x) { return x.k === '+' && x.a.length === 2; })) { var A = e.a[0].a, B = e.a[1].a; if (text(A[0]) === text(B[0]) && ((A[1].k === 'neg') !== (B[1].k === 'neg')) && text(A[1].k === 'neg' ? A[1].a[0] : A[1]) === text(B[1].k === 'neg' ? B[1].a[0] : B[1])) id = '(a+b)(a-b) = a^2 - b^2'; }
    out.steps.push({ from: latex(e), rule: id ? 'identite' : 'distributivite', property: id ? 'identité remarquable : $' + id + '$' : 'distributivité : $k(a + b) = ka + kb$', to: ptex(p), conditions: [] });
    out.result = ptex(p, true); out.resultTex = ptex(p); out.method = id ? 'identité remarquable' : 'distributivité'; out.domain = '\\mathbb{R}'; return out; }
  /* ---------- factorisation (univariée) ---------- */
  function factor(s) { var e; try { e = parse(s); } catch (x) { return fail('factor', s, x.message); } var r = null; try { r = rat(e); } catch (x) {} if (!r || !pconst(r.d)) return fail('factor', s, 'factorisation : seulement des polynômes');
    var vs = uvar(r); if (vs.length !== 1) return fail('factor', s, 'factorisation : une seule variable prise en charge'); var v = vs[0], cst = pconst(r.d), c = coeffs(P(list(r.n).map(function (t) { return { m: t.m, c: fd(t.c, cst) }; })), v), out = R('factor', s);
    var lead = c[c.length - 1], rr = roots(c, v, out.steps), facs = [], rem = c.slice(); out.domain = '\\mathbb{R}';
    rr.roots.forEach(function (x) { if (x.val) { var times = 0; while (rem.length > 1 && fz(ceval(rem, x.val))) { rem = cdiv(rem, [fneg(x.val), O]).q; times++; } if (times) facs.push({ tex: fz(x.val) ? v : '(' + v + (x.val.n < 0 ? ' + ' + ftex(F(-x.val.n, x.val.d)) : ' - ' + ftex(x.val)) + ')', txt: fz(x.val) ? v : '(' + v + (x.val.n < 0 ? ' + ' + ftxt(F(-x.val.n, x.val.d)) : ' − ' + ftxt(x.val)) + ')', k: times }); } });
    if (!facs.length && rr.roots.length === 2 && rr.roots[0].surd) { facs = rr.roots.map(function (x) { var simple = !/frac|\+|-/.test(x.tex.replace(/^-/, '')); return simple ? { tex: '(' + v + (x.sgn < 0 ? ' + ' : ' - ') + x.tex.replace(/^-/, '') + ')', txt: '(' + v + (x.sgn < 0 ? ' + ' : ' − ') + x.txt.replace(/^−/, '') + ')', k: 1 } : { tex: '\\left(' + v + ' - ' + x.tex + '\\right)', txt: '(' + v + ' − ' + x.txt + ')', k: 1 }; }); rem = [lead]; }
    if (!facs.length) { out.status = rr.partial ? 'non_supporte' : 'exact'; out.result = ptex(fromC(c, v), true); out.resultTex = ptex(fromC(c, v)); out.method = rr.delta && rr.delta.n < 0 ? 'Δ < 0 : aucune racine réelle' : 'aucune racine rationnelle';
      out.steps.push({ from: out.resultTex, rule: 'irreductible', property: rr.delta && rr.delta.n < 0 ? '$\\Delta < 0$ : le trinôme ne se factorise pas dans ℝ' : 'pas de racine trouvée par le théorème des diviseurs', to: out.resultTex, conditions: [] }); if (rr.partial) out.limits.push('Degré ≥ 3 sans racine rationnelle : factorisation non prise en charge.'); return out; }
    var restP = fromC(rem, v), restC = pconst(restP), pre = restC ? (feq(restC, O) ? '' : feq(restC, F(-1)) ? '-' : ftex(restC)) : '\\left(' + ptex(restP) + '\\right)', pret = restC ? (feq(restC, O) ? '' : feq(restC, F(-1)) ? '−' : ftxt(restC)) : '(' + ptex(restP, true) + ')';
    var tex = pre + facs.map(function (f) { return f.tex + (f.k > 1 ? '^{' + f.k + '}' : ''); }).join(''), tx = pret + facs.map(function (f) { return f.txt + (f.k > 1 ? sup(f.k) : ''); }).join('');
    out.steps.push({ from: ptex(fromC(c, v)), rule: 'factorisation_racines', property: 'si $r$ est racine, le polynôme se factorise par $(' + v + ' - r)$', to: tex, conditions: [] }); out.result = tx; out.resultTex = tex; out.method = rr.deg === 2 ? 'racines du trinôme' : 'racine évidente puis division'; return out; }
  /* ---------- dérivation (règles avec étapes) ---------- */
  function isConst(e, v) { if (e.k === 'v') return e.n !== v; if (e.k === 'n' || e.k === 'pi') return true; return (e.a || []).every(function (x) { return isConst(x, v); }); }
  function D(e, v, st) { var push = function (rule, prop, to) { st.push({ from: '\\left(' + latex(e) + '\\right)\'', rule: rule, property: '$' + prop + '$', to: to, conditions: [] }); };
    if (isConst(e, v)) return { k: 'n', v: Z };
    switch (e.k) {
      case 'v': return { k: 'n', v: O };
      case 'neg': return { k: 'neg', a: [D(e.a[0], v, st)] };
      case '+': push('somme', "(u + v)' = u' + v'", ''); return { k: '+', a: e.a.map(function (x) { return D(x, v, st); }) };
      case '*': var cs = e.a.filter(function (x) { return isConst(x, v); }), vs = e.a.filter(function (x) { return !isConst(x, v); });
        if (cs.length && vs.length === 1) { push('constante', "(k\\,u)' = k\\,u'", ''); return { k: '*', a: cs.concat([D(vs[0], v, st)]) }; }
        var u = vs[0], w = vs.length === 2 ? vs[1] : { k: '*', a: vs.slice(1) }, kk = cs.length ? cs : []; push('produit', "(uv)' = u'v + uv'", '');
        var pr = { k: '+', a: [{ k: '*', a: [D(u, v, st), w] }, { k: '*', a: [u, D(w, v, st)] }] }; return kk.length ? { k: '*', a: kk.concat([pr]) } : pr;
      case '/': if (isConst(e.a[1], v)) { push('constante', "\\left(\\frac{u}{k}\\right)' = \\frac{u'}{k}", ''); return { k: '/', a: [D(e.a[0], v, st), e.a[1]] }; }
        if (isConst(e.a[0], v)) { push('inverse', "\\left(\\frac{1}{v}\\right)' = -\\frac{v'}{v^2}", ''); return { k: 'neg', a: [{ k: '/', a: [{ k: '*', a: [e.a[0], D(e.a[1], v, st)] }, { k: '^', a: [e.a[1], { k: 'n', v: F(2) }] }] }] }; }
        push('quotient', "\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}", ''); return { k: '/', a: [{ k: '+', a: [{ k: '*', a: [D(e.a[0], v, st), e.a[1]] }, { k: 'neg', a: [{ k: '*', a: [e.a[0], D(e.a[1], v, st)] }] }] }, { k: '^', a: [e.a[1], { k: 'n', v: F(2) }] }] };
      case '^': if (!isConst(e.a[1], v)) throw new Error('exposant variable : non pris en charge');
        var n = e.a[1].k === 'n' ? e.a[1].v : e.a[1].k === 'neg' && e.a[1].a[0].k === 'n' ? fneg(e.a[1].a[0].v) : null; if (!n) throw new Error('exposant non numérique');
        var base = e.a[0], inner = base.k === 'v' && base.n === v; push(inner ? 'puissance' : 'puissance_composee', inner ? "(x^n)' = n\\,x^{n-1}" : "(u^n)' = n\\,u'\\,u^{n-1}", '');
        var dp = { k: '*', a: [{ k: 'n', v: n }, { k: '^', a: [base, { k: 'n', v: fs(n, O) }] }] }; return inner ? dp : { k: '*', a: [{ k: 'n', v: n }, D(base, v, st), { k: '^', a: [base, { k: 'n', v: fs(n, O) }] }] };
      case 'f': var a0 = e.a[0], da = D(a0, v, st), simple = a0.k === 'v';
        if (e.n === 'sqrt') { push('racine', simple ? "(\\sqrt{x})' = \\frac{1}{2\\sqrt{x}}" : "(\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}}", ''); return { k: '/', a: [da, { k: '*', a: [{ k: 'n', v: F(2) }, e] }] }; }
        if (e.n === 'sin') { push('sinus', simple ? "(\\sin x)' = \\cos x" : "(\\sin u)' = u'\\cos u", ''); return { k: '*', a: [da, { k: 'f', n: 'cos', a: [a0] }] }; }
        if (e.n === 'cos') { push('cosinus', simple ? "(\\cos x)' = -\\sin x" : "(\\cos u)' = -u'\\sin u", ''); return { k: 'neg', a: [{ k: '*', a: [da, { k: 'f', n: 'sin', a: [a0] }] }] }; }
        if (e.n === 'ln') { push('logarithme', simple ? "(\\ln x)' = \\frac{1}{x}" : "(\\ln u)' = \\frac{u'}{u}", ''); return { k: '/', a: [da, a0] }; }
        if (e.n === 'exp') { push('exponentielle', simple ? "(e^x)' = e^x" : "(e^u)' = u'e^u", ''); return { k: '*', a: [da, e] }; }
        throw new Error('fonction « ' + e.n + ' » : dérivée hors programme de ce moteur'); } throw new Error('dérivée non prise en charge'); }
  /* simplification « présentable » d'un AST : fraction rationnelle si possible, sinon nettoyage léger */
  function tidy(e) { var r = null; try { r = rat(e); } catch (x) {} if (r) { var vs = uvar(r); if (pconst(r.d)) return { tex: rtex(r), txt: rtex(r, true), rat: r }; if (vs.length === 1) { var v = vs[0], nc = coeffs(r.n, v), dc = coeffs(r.d, v), g = cgcd(nc, dc); if (g.length > 1) { nc = cdiv(nc, g).q; dc = cdiv(dc, g).q; } var q = { n: fromC(nc, v), d: fromC(dc, v) }; return { tex: rtex(q), txt: rtex(q, true), rat: q }; } }
    return { tex: latex(clean(e)), txt: text(clean(e)) }; }
  function clean(e) { if (!e.a) return e; var a = e.a.map(clean); if (e.k === '*') { a = a.filter(function (x) { return !(x.k === 'n' && feq(x.v, O)); }); if (a.some(function (x) { return x.k === 'n' && fz(x.v); })) return { k: 'n', v: Z }; if (!a.length) return { k: 'n', v: O }; if (a.length === 1) return a[0]; }
    if (e.k === '+') { a = a.filter(function (x) { return !(x.k === 'n' && fz(x.v)); }); if (!a.length) return { k: 'n', v: Z }; if (a.length === 1) return a[0]; }
    if (e.k === '^' && a[1].k === 'n' && feq(a[1].v, O)) return a[0]; return { k: e.k, n: e.n, v: e.v, a: a }; }
  /* domaine de définition et de dérivabilité (dénominateurs, racines, logarithmes, valeur absolue) */
  function domainOf(e, v) { var cond = [], deriv = [], ok = true;
    (function walk(x) { if (!x || !x.a) return; if (x.k === '/') { cond.push({ k: 'ne0', e: x.a[1] }); } if (x.k === '^' && x.a[1].k === 'neg') cond.push({ k: 'ne0', e: x.a[0] }); if (x.k === 'f' && x.n === 'sqrt') { cond.push({ k: 'ge0', e: x.a[0] }); deriv.push({ k: 'gt0', e: x.a[0] }); } if (x.k === 'f' && x.n === 'ln') cond.push({ k: 'gt0', e: x.a[0] }); if (x.k === 'f' && x.n === 'abs') deriv.push({ k: 'ne0', e: x.a[0] }); x.a.forEach(walk); })(e);
    var tx = function (c) { var t = latex(c.e); return c.k === 'ne0' ? t + ' \\neq 0' : c.k === 'ge0' ? t + ' \\geq 0' : t + ' > 0'; };
    var D0 = solveSet(cond, v), D1 = solveSet(cond.concat(deriv), v);
    return { conditions: cond.map(tx), derivConditions: deriv.map(tx), domain: D0, derivDomain: D1 }; }
  /* intervalle explicite pour des conditions sur des polynômes de degré ≤ 1 (sinon : conditions laissées littérales) */
  function solveSet(cond, v) { if (!cond.length) return '\\mathbb{R}'; var lo = -Infinity, loS = '', loC = false, hi = Infinity, ex = [], lit = false;
    cond.forEach(function (c) { var r = null; try { r = rat(c.e); } catch (x) {} if (!r || !pconst(r.d)) { lit = true; return; } var cc = coeffs(r.n, v); if (cc.length === 1) return; if (cc.length > 2) { var rq = roots(cc, v); if (c.k === 'ne0') { rq.roots.forEach(function (x) { ex.push(x); }); return; } if (cc.length === 3 && !rq.roots.length && cc[2].n > 0) return; /* trinôme sans racine, a > 0 : toujours positif */ lit = true; return; }
      var rt = fd(fneg(cc[0]), cc[1]), pos = cc[1].n > 0; if (c.k === 'ne0') { ex.push({ tex: ftex(rt), num: fv(rt) }); return; }
      if (pos) { if (fv(rt) > lo || (fv(rt) === lo && c.k === 'gt0')) { lo = fv(rt); loS = ftex(rt); loC = c.k === 'gt0'; } } else { lit = true; } });
    if (lit) return null; var base = lo === -Infinity ? '\\mathbb{R}' : (loC ? '\\left]' : '\\left[') + loS + ' ; +\\infty\\right[';
    ex = ex.filter(function (x) { return x.num > lo || (x.num === lo && !loC && false); }); var uniq = []; ex.forEach(function (x) { if (!uniq.some(function (y) { return Math.abs(y.num - x.num) < 1e-12; })) uniq.push(x); });
    return uniq.length ? base + ' \\setminus \\left\\{' + uniq.map(function (x) { return x.tex; }).join(' ; ') + '\\right\\}' : base; }
  function derive(s, v) { v = v || 'x'; var src = String(s).replace(/^\s*[a-z]\s*\(\s*x\s*\)\s*=\s*/i, ''), e; try { e = parse(src); } catch (x) { return fail('derive', s, x.message); }
    var out = R('derive', s), st = [], d; try { d = D(e, v, st); } catch (x) { return fail('derive', s, x.message); }
    var seen = {}; out.steps = st.filter(function (x) { if (seen[x.rule]) return false; seen[x.rule] = 1; return true; }).map(function (x) { x.from = "f'(" + v + ')'; x.to = ''; return x; });
    var raw = clean(d), t = tidy(d), dom = domainOf(e, v);
    if (raw.k === '*') { var pw = raw.a.filter(function (x) { return x.k === '^' && x.a[0].k === '+' && !isConst(x, v); }), others = raw.a.filter(function (x) { return pw.indexOf(x) < 0; }), mono = null; try { mono = rat({ k: '*', a: others.length ? others : [{ k: 'n', v: O }] }); } catch (x) {}
      if (pw.length === 1 && mono && pconst(mono.d) && list(mono.n).length === 1) { var mp = P(list(mono.n).map(function (q) { return { m: q.m, c: fd(q.c, pconst(mono.d)) }; })), mt = ptex(mp), mtt = ptex(mp, true); mt = mt === '1' ? '' : mt === '-1' ? '-' : mt; mtt = mtt === '1' ? '' : mtt === '−1' ? '−' : mtt;
        t = { tex: mt + latex(pw[0]), txt: mtt + text(pw[0]) }; } }   /* (u^n)' = n u' u^(n−1) : forme factorisée gardée */
    if (raw.k === '/' && raw.a[1].k === '^' && !isConst(raw.a[1], v)) { var nr = null; try { nr = rat(raw.a[0]); } catch (x) {} if (nr && pconst(nr.d)) { var c1 = pconst(nr.d), np = P(list(nr.n).map(function (q) { return { m: q.m, c: fd(q.c, c1) }; })), k0 = pconst(np), dt = latex(raw.a[1]), dtt = text(raw.a[1]);
        t = k0 && k0.n < 0 ? { tex: '-\\frac{' + ftex(fneg(k0)) + '}{' + dt + '}', txt: '−' + ftxt(fneg(k0)) + '/' + dtt } : k0 ? { tex: '\\frac{' + ftex(k0) + '}{' + dt + '}', txt: ftxt(k0) + '/' + dtt } : { tex: '\\frac{' + ptex(np) + '}{' + dt + '}', txt: '(' + ptex(np, true) + ')/' + dtt }; t.num = np; } }   /* quotient : dénominateur v² gardé factorisé (utile pour le signe) */
    if (raw.k === '/' && raw.a[1].k === '*' && raw.a[1].a[0].k === 'n') { var c2 = raw.a[1].a[0].v, nr2 = null; try { nr2 = rat(raw.a[0]); } catch (x) {} if (nr2 && pconst(nr2.d)) { var np2 = P(list(nr2.n).map(function (q) { return { m: q.m, c: fd(fd(q.c, pconst(nr2.d)), c2) }; })), okDiv = list(np2).every(function (q) { return q.c.d === 1; }), rest = raw.a[1].a.length === 2 ? raw.a[1].a[1] : { k: '*', a: raw.a[1].a.slice(1) };
        if (okDiv) t = { tex: '\\frac{' + ptex(np2) + '}{' + latex(rest) + '}', txt: '(' + ptex(np2, true) + ')/' + text(rest) }; else t = { tex: '\\frac{' + ptex(P(list(nr2.n).map(function (q) { return { m: q.m, c: fd(q.c, pconst(nr2.d)) }; }))) + '}{' + latex(raw.a[1]) + '}', txt: text(raw) }; } }   /* (2x)/(2√u) → x/√u ; 1/(2√x) gardé tel quel */ out.domain = dom.domain; out.derivDomain = dom.derivDomain; out.conditions = dom.conditions;
    /* étapes pédagogiques : identification de u et v, application de la formule, substitution */
    var top = e.k === '/' && !isConst(e.a[0], v) && !isConst(e.a[1], v) ? 'quotient' : e.k === '*' && e.a.filter(function (x) { return !isConst(x, v); }).length === 2 && e.a.length === 2 ? 'produit' : null;
    if (top) { var u = e.a[0], w = e.a[1], du = tidy(D(u, v, [])), dw = tidy(D(w, v, [])), lu = latex(u), lw = latex(w), P2 = function (x) { return '\\left(' + x + '\\right)'; };
      out.steps = [{ from: 'f(' + v + ') = ' + latex(e), rule: 'identifier', property: top === 'quotient' ? 'la fonction est un quotient $\\frac{u}{v}$' : 'la fonction est un produit $u \\times v$', to: 'u = ' + lu + ' \\; ; \\; v = ' + lw + " \\; ; \\; u' = " + du.tex + " \\; ; \\; v' = " + dw.tex, conditions: [] },
        { from: '', rule: top, property: top === 'quotient' ? "$\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}$" : "$(uv)' = u'v + uv'$", to: "f'(" + v + ') = ' + (top === 'quotient' ? '\\frac{' + P2(du.tex) + P2(lw) + ' - ' + P2(lu) + P2(dw.tex) + '}{' + P2(lw) + '^{2}}' : P2(du.tex) + P2(lw) + ' + ' + P2(lu) + P2(dw.tex)), conditions: top === 'quotient' ? [lw + ' \\neq 0'] : [] }]; }
    out.steps.unshift({ from: 'f(' + v + ') = ' + latex(e), rule: 'domaine', property: 'domaine de définition, puis domaine de dérivabilité', to: (dom.domain ? 'D_f = ' + dom.domain : 'conditions : ' + dom.conditions.join(', ')) + (dom.derivDomain && dom.derivDomain !== dom.domain ? ' \\; ; \\; f \\text{ dérivable sur } ' + dom.derivDomain : ''), conditions: dom.conditions });
    if (!top && e.k === '+') out.steps.push({ from: '', rule: 'terme_a_terme', property: 'on dérive terme à terme', to: e.a.map(function (x) { var tx = x.k === 'neg' ? x.a[0] : x, dd = tidy(D(tx, v, [])); return '\\left(' + latex(tx) + "\\right)' = " + dd.tex; }).join(' \\; ; \\; '), conditions: [] });
    out.steps.push({ from: "f'(" + v + ') = ' + latex(raw), rule: 'simplifier', property: t.rat && pconst(t.rat.d) ? 'on réduit' : 'réduction au même dénominateur et simplification', to: "f'(" + v + ') = ' + t.tex, conditions: dom.derivConditions });
    out.result = t.txt; out.resultTex = t.tex; out.fTex = latex(e); out.method = 'règles de dérivation'; out.rules = st.map(function (x) { return x.rule; }).filter(function (r, i, a) { return a.indexOf(r) === i; });
    if (dom.domain == null) out.limits.push('Domaine exprimé par des conditions (non résolues sous forme d’intervalle).');
    if (!t.rat && !t.num && raw.k === '+' && JSON.stringify(raw).indexOf('"f"') >= 0) out.limits.push('Résultat exact mais non réduit (somme de termes avec racines ou fonctions).');
    var numP = t.num || (t.rat && t.rat.n); if (numP) { var nc = coeffs(numP, v); if (nc.length <= 3) { var zr = roots(nc, v); out.signRoots = zr.roots.map(function (x) { return x.tex; }); } }
    return out; }
  /* ---------- équations ---------- */
  function solve(s, v) { v = v || 'x'; var parts = String(s).split('='); if (parts.length !== 2) return fail('solve', s, 'une équation doit contenir exactement un signe « = »');
    var L, Rr; try { L = parse(parts[0]); Rr = parse(parts[1]); } catch (x) { return fail('solve', s, x.message); } var out = R('solve', s), st = out.steps;
    var hasF = function (e) { return e.k === 'f' || (e.a || []).some(hasF); }, eqTex = latex(L) + ' = ' + latex(Rr);
    /* |u| = k */
    if (L.k === 'f' && L.n === 'abs' && !hasF(L.a[0]) && isConst(Rr, v)) { var kr = rat(Rr), k = kr && pconst(kr.n) && fd(pconst(kr.n), pconst(kr.d)); if (!k) return fail('solve', s, 'second membre non numérique');
      if (k.n < 0) { st.push({ from: eqTex, rule: 'abs_negatif', property: 'une valeur absolue est toujours positive ou nulle', to: '\\mathcal{S} = \\varnothing', conditions: [] }); out.solutions = []; out.result = '∅'; out.resultTex = '\\varnothing'; out.method = 'valeur absolue'; return out; }
      st.push({ from: eqTex, rule: 'abs', property: '$|u| = k \\iff u = k$ ou $u = -k$ (pour $k \\geq 0$)', to: latex(L.a[0]) + ' = ' + ftex(k) + ' \\text{ ou } ' + latex(L.a[0]) + ' = ' + ftex(fneg(k)), conditions: [] });
      var s1 = solve(text(L.a[0]) + '=' + ftxt(k).replace('−', '-'), v), s2 = solve(text(L.a[0]) + '=' + ftxt(fneg(k)).replace('−', '-'), v); if (!s1.ok || !s2.ok) return fail('solve', s, 'valeur absolue : membre intérieur non pris en charge');
      var sol = s1.solutions.concat(s2.solutions).filter(function (x, i, a) { return a.findIndex(function (y) { return Math.abs(y.num - x.num) < 1e-12; }) === i; }).sort(function (a, b) { return a.num - b.num; }); out.solutions = sol; out.method = 'valeur absolue'; return finish(out, v); }
    /* √u = w : élévation au carré (implication) puis VÉRIFICATION de chaque candidat */
    var sq = L.k === 'f' && L.n === 'sqrt' ? [L, Rr] : Rr.k === 'f' && Rr.n === 'sqrt' ? [Rr, L] : null;
    if (sq && !hasF(sq[0].a[0]) && !hasF(sq[1])) { var U = sq[0].a[0], W = sq[1];
      st.push({ from: eqTex, rule: 'conditions_racine', property: '$\\sqrt{u}$ existe si $u \\geq 0$, et $\\sqrt{u} \\geq 0$', to: latex(U) + ' \\geq 0 \\text{ et } ' + latex(W) + ' \\geq 0', conditions: [latex(U) + ' \\geq 0', latex(W) + ' \\geq 0'] });
      st.push({ from: eqTex, rule: 'carre', property: 'élever au carré donne une IMPLICATION, pas une équivalence : il faudra vérifier les solutions', to: latex(U) + ' = \\left(' + latex(W) + '\\right)^2', conditions: [] });
      var cand = solve(text(U) + '=(' + text(W) + ')^2', v); if (!cand.ok) return fail('solve', s, 'équation obtenue après élévation au carré : non prise en charge');
      cand.steps.forEach(function (x) { st.push(x); }); var keep = [], rej = [];
      cand.solutions.forEach(function (c) { var uv = evalNum(U, v, c.num), wv = evalNum(W, v, c.num), okc = uv >= -1e-12 && wv >= -1e-12 && Math.abs(Math.sqrt(Math.max(0, uv)) - wv) < 1e-9 * Math.max(1, Math.abs(wv)); (okc ? keep : rej).push({ c: c, w: wv }); });
      st.push({ from: 'candidats : ' + cand.solutions.map(function (c) { return v + ' = ' + c.tex; }).join(' ; '), rule: 'verification', property: 'on remplace chaque candidat dans l’équation de départ', to: keep.map(function (k) { return v + ' = ' + k.c.tex + ' \\text{ convient}'; }).concat(rej.map(function (r) { return v + ' = ' + r.c.tex + ' \\text{ est rejeté (solution parasite : } ' + latex(W) + ' = ' + fmtN(r.w) + ' < 0)'; })).join(' \\; ; \\; '), conditions: [] });
      out.solutions = keep.map(function (k) { return k.c; }); out.rejected = rej.map(function (r) { return r.c; }); out.method = 'élévation au carré puis vérification'; return finish(out, v); }
    if (hasF(L) || hasF(Rr)) return fail('solve', s, 'équation avec fonctions (sin, ln…) : non prise en charge par le moteur');
    var A, B; try { A = rat(L); B = rat(Rr); } catch (x) { return fail('solve', s, x.message); } if (!A || !B) return fail('solve', s, 'équation non polynomiale');
    var vs = uvar(A).concat(uvar(B)).filter(function (x, i, a) { return a.indexOf(x) === i; }); if (vs.length > 1) return fail('solve', s, 'plusieurs inconnues : utilise un système'); if (vs.length === 1) v = vs[0];
    var forb = forbidden(A, v).concat(forbidden(B, v)), rational = !pconst(A.d) || !pconst(B.d);
    if (rational) { out.domain = domTex(v, forb); st.push({ from: eqTex, rule: 'domaine', property: 'valeurs interdites : les dénominateurs ne s’annulent pas', to: v + ' \\in ' + out.domain, conditions: forb.map(function (x) { return v + ' \\neq ' + x.tex; }) }); }
    var N = psub(pmul(A.n, B.d), pmul(B.n, A.d)), c = coeffs(N, v), lc = c[c.length - 1]; if (!fz(lc) && c.length > 1) c = c.map(function (x) { return fd(x, lc); }).map(function (x) { return x; });
    if (czero(c)) { out.solutions = null; out.all = true; st.push({ from: eqTex, rule: 'identite', property: 'l’égalité est vraie pour toute valeur ' + (rational ? 'du domaine' : 'réelle'), to: '\\mathcal{S} = ' + (rational ? out.domain : '\\mathbb{R}'), conditions: [] }); out.result = rational ? 'domaine' : 'ℝ'; out.resultTex = rational ? out.domain : '\\mathbb{R}'; out.method = 'identité'; return out; }
    if (c.length === 1) { out.solutions = []; st.push({ from: eqTex, rule: 'impossible', property: 'on obtient une égalité fausse entre deux nombres', to: '\\mathcal{S} = \\varnothing', conditions: [] }); out.result = '∅'; out.resultTex = '\\varnothing'; out.method = 'équation impossible'; return out; }
    var norm = ptex(fromC(c, v)) + ' = 0';
    st.push({ from: eqTex, rule: rational ? 'produit_en_croix' : 'regrouper', property: rational ? 'on multiplie par les dénominateurs (non nuls sur le domaine)' : 'on regroupe tous les termes dans le premier membre', to: norm, conditions: [] });
    if (c.length === 2) st.push({ from: norm, rule: 'isoler', property: 'on isole $' + v + '$ : $ax + b = 0 \\iff x = -\\frac{b}{a}$ (avec $a \\neq 0$)', to: v + ' = ' + ftex(fd(fneg(c[0]), c[1])), conditions: [] });
    var rr = roots(c, v, st); if (rr.partial) return fail('solve', s, 'degré ' + (c.length - 1) + ' sans racine rationnelle : non pris en charge', 'partiel');
    if (c.length === 3) st.push({ from: '\\Delta = ' + ftex(rr.delta), rule: 'signe_delta', property: rr.delta.n > 0 ? '$\\Delta > 0$ : deux racines $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$' : fz(rr.delta) ? '$\\Delta = 0$ : une racine double $x = -\\frac{b}{2a}$' : '$\\Delta < 0$ : aucune solution réelle', to: rr.roots.length ? rr.roots.map(function (x) { return v + ' = ' + x.tex; }).join(' \\text{ ou } ') : '\\mathcal{S} = \\varnothing', conditions: [] });
    var sols = rr.roots, rej2 = []; if (rational) { sols = sols.filter(function (x) { var bad = forb.some(function (f) { return Math.abs(f.num - x.num) < 1e-12; }); if (bad) rej2.push(x); return !bad; }); if (rej2.length) st.push({ from: rej2.map(function (x) { return v + ' = ' + x.tex; }).join(' ; '), rule: 'valeur_interdite', property: 'valeur interdite : elle annule un dénominateur, elle est rejetée', to: '', conditions: [] }); }
    out.solutions = sols; out.rejected = rej2; out.method = c.length === 2 ? 'équation du premier degré' : c.length === 3 ? 'discriminant' : 'racine évidente puis factorisation'; return finish(out, v); }
  function finish(out, v) { var S = out.solutions; out.result = S.length ? S.map(function (x) { return x.txt; }).join(' ; ') : '∅'; out.resultTex = S.length ? '\\left\\{' + S.map(function (x) { return x.tex; }).join(' ; ') + '\\right\\}' : '\\varnothing';
    out.approx = S.filter(function (x) { return x.surd; }).map(function (x) { return x.txt + ' ≈ ' + fmtN(x.num); }); if (out.approx.length) out.limits.push('Les valeurs approchées (≈) ne remplacent pas les valeurs exactes.'); return out; }
  function evalNum(e, v, x) { switch (e.k) { case 'n': return fv(e.v); case 'pi': return Math.PI; case 'v': return e.n === v ? x : NaN; case 'neg': return -evalNum(e.a[0], v, x);
      case '+': return e.a.reduce(function (s, y) { return s + evalNum(y, v, x); }, 0); case '*': return e.a.reduce(function (s, y) { return s * evalNum(y, v, x); }, 1); case '/': return evalNum(e.a[0], v, x) / evalNum(e.a[1], v, x);
      case '^': return Math.pow(evalNum(e.a[0], v, x), evalNum(e.a[1], v, x)); case 'f': var a = evalNum(e.a[0], v, x); return { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, exp: Math.exp, abs: Math.abs }[e.n](a); } return NaN; }
  function fmtN(x) { if (!isFinite(x)) return '—'; var r = +x.toPrecision(5); return String(r).replace('.', ',').replace('-', '−'); }
  /* fonction numérique sûre (pour les figures) : évalue l'AST, rien d'autre */
  function fn(s, v) { var e = parse(String(s).replace(/^\s*[a-z]\s*\(\s*x\s*\)\s*=\s*/i, '')); v = v || 'x'; return { ast: e, f: function (x) { return evalNum(e, v, x); }, domain: domainOf(e, v) }; }
  /* ---------- systèmes linéaires (pivot de Gauss, fractions exactes) ---------- */
  function system(eqs) { var rows = [], vars = [], out = R('system', eqs.join(' ; '));
    try { eqs.forEach(function (q) { var p = q.split('='); if (p.length !== 2) throw new Error('équation sans « = »'); var a = rat(parse(p[0])), b = rat(parse(p[1])); if (!a || !b || !pconst(a.d) || !pconst(b.d)) throw new Error('système non linéaire');
        var N = psub(P(list(a.n).map(function (t) { return { m: t.m, c: fd(t.c, pconst(a.d)) }; })), P(list(b.n).map(function (t) { return { m: t.m, c: fd(t.c, pconst(b.d)) }; }))); list(N).forEach(function (t) { var ks = Object.keys(t.m).filter(function (v) { return t.m[v]; }); if (ks.length > 1 || (ks.length === 1 && t.m[ks[0]] !== 1)) throw new Error('système non linéaire'); if (ks.length && vars.indexOf(ks[0]) < 0) vars.push(ks[0]); }); rows.push(N); }); }
    catch (x) { return fail('system', eqs.join(' ; '), x.message); }
    vars.sort(); var n = vars.length, M = rows.map(function (N) { var r = vars.map(function () { return Z; }), c = Z; list(N).forEach(function (t) { var ks = Object.keys(t.m).filter(function (v) { return t.m[v]; }); if (ks.length) r[vars.indexOf(ks[0])] = t.c; else c = t.c; }); return r.concat([fneg(c)]); });
    if (rows.length !== n || n < 2 || n > 3) return fail('system', eqs.join(' ; '), 'système de 2 ou 3 équations à autant d’inconnues');
    var rowTex = function (r) { return ptex(P(vars.map(function (v, i) { var m = {}; m[v] = 1; return { m: m, c: r[i] }; }))) + ' = ' + ftex(r[n]); };
    if (n === 2) { var a = M[0][0], b = M[0][1], c2 = M[1][0], d = M[1][1], det = fs(fm(a, d), fm(b, c2)); out.steps.push({ from: '\\begin{cases} ' + rowTex(M[0]) + ' \\\\ ' + rowTex(M[1]) + ' \\end{cases}', rule: 'determinant', property: '$\\det = ad - bc$', to: '\\det = ' + ftex(det), conditions: [] }); }
    for (var col = 0, r0 = 0; col < n; col++) { var piv = -1; for (var i = r0; i < n; i++) if (!fz(M[i][col])) { piv = i; break; } if (piv < 0) continue; var tmp = M[r0]; M[r0] = M[piv]; M[piv] = tmp; var pv0 = M[r0][col]; M[r0] = M[r0].map(function (x) { return fd(x, pv0); });
      for (var j = 0; j < n; j++) if (j !== r0 && !fz(M[j][col])) { var f = M[j][col]; M[j] = M[j].map(function (x, k) { return fs(x, fm(f, M[r0][k])); }); } r0++; }
    var rank = 0; for (var q = 0; q < n; q++) if (M[q].slice(0, n).some(function (x) { return !fz(x); })) rank++;
    var incons = M.some(function (r) { return r.slice(0, n).every(fz) && !fz(r[n]); });
    if (incons) { out.solutions = []; out.result = '∅'; out.resultTex = '\\varnothing'; out.method = 'pivot de Gauss'; out.steps.push({ from: '', rule: 'incompatible', property: 'on obtient $0 = k$ avec $k \\neq 0$', to: '\\mathcal{S} = \\varnothing', conditions: [] }); return out; }
    if (rank < n) { out.status = 'partiel'; out.result = 'infinité de solutions'; out.resultTex = '\\text{infinité de solutions}'; out.method = 'pivot de Gauss'; out.limits.push('Système de rang ' + rank + ' : expression paramétrique non rédigée.'); return out; }
    out.solutions = vars.map(function (v, i) { return { v: v, val: M[i][n], tex: v + ' = ' + ftex(M[i][n]), txt: v + ' = ' + ftxt(M[i][n]) }; });
    out.steps.push({ from: '', rule: n === 2 ? 'combinaison' : 'pivot', property: n === 2 ? 'combinaison linéaire des lignes (le déterminant est non nul : solution unique)' : 'pivot de Gauss', to: out.solutions.map(function (x) { return x.tex; }).join(' \\; ; \\; '), conditions: [] });
    var chk = eqs.every(function (q) { var p = q.split('='); var env = {}; out.solutions.forEach(function (x) { env[x.v] = fv(x.val); }); var ev = function (e) { return evalMulti(parse(e), env); }; return Math.abs(ev(p[0]) - ev(p[1])) < 1e-9; });
    out.steps.push({ from: '', rule: 'verification', property: 'on remplace dans chaque équation', to: chk ? '\\text{toutes les équations sont vérifiées}' : '\\text{ÉCHEC}', conditions: [] }); if (!chk) out.status = 'partiel';
    out.result = out.solutions.map(function (x) { return x.txt; }).join(' ; '); out.resultTex = '\\left(' + out.solutions.map(function (x) { return ftex(x.val); }).join(' ; ') + '\\right)'; out.method = n === 2 ? 'combinaison linéaire' : 'pivot de Gauss'; return out; }
  function evalMulti(e, env) { if (e.k === 'v') return env[e.n]; if (e.k === 'n') return fv(e.v); var a = (e.a || []).map(function (x) { return evalMulti(x, env); });
    switch (e.k) { case 'neg': return -a[0]; case '+': return a.reduce(function (s, y) { return s + y; }, 0); case '*': return a.reduce(function (s, y) { return s * y; }, 1); case '/': return a[0] / a[1]; case '^': return Math.pow(a[0], a[1]); } return NaN; }
  /* ---------- suites ---------- */
  function sequence(o) { var out = R('sequence', JSON.stringify(o)), u0 = F(o.u0), i0 = o.i0 || 0, st = out.steps;
    if (o.kind === 'arith') { var r = F(o.r); st.push({ from: 'u_{n+1} = u_n ' + (r.n < 0 ? '- ' + ftex(fneg(r)) : '+ ' + ftex(r)), rule: 'suite_arith', property: '$u_{n+1} - u_n = r$ constant : suite arithmétique de raison $r$', to: 'r = ' + ftex(r), conditions: [] });
      st.push({ from: '', rule: 'terme_general_arith', property: 'terme général : $u_n = u_p + (n - p)\\,r$', to: 'u_n = ' + ftex(u0) + (i0 ? ' + (n - ' + i0 + ')' : ' + n') + ' \\times ' + (r.n < 0 ? '(' + ftex(r) + ')' : ftex(r)), conditions: [] });
      var term = function (n) { return fa(u0, fm(F(n - i0), r)); }; if (o.n != null) { var un = term(o.n); st.push({ from: '', rule: 'calcul_terme', property: 'on remplace $n$ par ' + o.n, to: 'u_{' + o.n + '} = ' + ftex(un), conditions: [] }); out.value = un; }
      if (o.sum != null) { var last = term(o.sum), cnt = o.sum - i0 + 1, S = fd(fm(F(cnt), fa(u0, last)), F(2)); st.push({ from: '', rule: 'somme_arith', property: 'somme : $S = \\text{(nombre de termes)} \\times \\frac{\\text{premier} + \\text{dernier}}{2}$', to: 'S = ' + cnt + ' \\times \\frac{' + ftex(u0) + ' + ' + ftex(last) + '}{2} = ' + ftex(S), conditions: [] }); out.sumValue = S; }
      out.method = 'suite arithmétique'; }
    else if (o.kind === 'geom') { var q = F(o.q); if (fz(q)) return fail('sequence', out.input, 'raison nulle'); st.push({ from: 'u_{n+1} = ' + ftex(q) + '\\,u_n', rule: 'suite_geom', property: '$\\frac{u_{n+1}}{u_n} = q$ constant : suite géométrique de raison $q$', to: 'q = ' + ftex(q), conditions: ['u_n \\neq 0'] });
      st.push({ from: '', rule: 'terme_general_geom', property: 'terme général : $u_n = u_p \\times q^{\\,n-p}$', to: 'u_n = ' + ftex(u0) + ' \\times ' + (q.n < 0 || q.d !== 1 ? '\\left(' + ftex(q) + '\\right)' : ftex(q)) + '^{' + (i0 ? 'n-' + i0 : 'n') + '}', conditions: [] });
      if (o.n != null) { var gn = fm(u0, fpow(q, o.n - i0)); st.push({ from: '', rule: 'calcul_terme', property: 'on remplace $n$ par ' + o.n, to: 'u_{' + o.n + '} = ' + ftex(gn), conditions: [] }); out.value = gn; }
      if (o.sum != null) { if (feq(q, O)) return fail('sequence', out.input, 'q = 1 : somme = (n+1)u₀'); var cntg = o.sum - i0 + 1, Sg = fm(u0, fd(fs(O, fpow(q, cntg)), fs(O, q))); st.push({ from: '', rule: 'somme_geom', property: 'somme : $S = \\text{premier} \\times \\frac{1 - q^{\\text{nombre de termes}}}{1 - q}$ (avec $q \\neq 1$)', to: 'S = ' + ftex(Sg), conditions: ['q \\neq 1'] }); out.sumValue = Sg; }
      out.method = 'suite géométrique'; }
    else return fail('sequence', out.input, 'suite ni arithmétique ni géométrique : non prise en charge');
    out.result = out.value ? ftxt(out.value) : out.sumValue ? ftxt(out.sumValue) : ''; out.resultTex = out.value ? 'u_{' + o.n + '} = ' + ftex(out.value) : out.sumValue ? ftex(out.sumValue) : ''; return out; }
  /* ---------- trigonométrie : valeurs exactes des angles remarquables ---------- */
  var TRIG = { 0: ['1', '0', '0'], 30: ['\\frac{\\sqrt{3}}{2}', '\\frac{1}{2}', '\\frac{\\sqrt{3}}{3}'], 45: ['\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{2}}{2}', '1'], 60: ['\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\sqrt{3}'], 90: ['0', '1', null] };
  function trig(fnm, deg) { var out = R('trig', fnm + '(' + deg + '°)'); var d = ((deg % 360) + 360) % 360, ref = d % 180 > 90 ? 180 - d % 180 : d % 180, i = { cos: 0, sin: 1, tan: 2 }[fnm];
    if (TRIG[ref] == null) return fail('trig', out.input, 'angle non remarquable : valeur exacte non tabulée');
    var sgn = fnm === 'cos' ? (d > 90 && d < 270 ? -1 : 1) : fnm === 'sin' ? (d > 180 ? -1 : 1) : ((d > 90 && d < 180) || d > 270 ? -1 : 1), v = TRIG[ref][i]; if (v == null) return fail('trig', out.input, 'tan n’est pas définie en ' + deg + '°', 'exact');
    var tex = (sgn < 0 && v !== '0' ? '-' : '') + v; out.steps.push({ from: '\\' + fnm + '(' + deg + '^\\circ)', rule: 'angle_associe', property: ref !== d ? 'angle associé : on se ramène à ' + ref + '° (signe selon le quadrant)' : 'valeur remarquable', to: tex, conditions: [] });
    out.result = tex; out.resultTex = tex; out.num = Math[fnm](deg * Math.PI / 180); out.method = 'valeurs remarquables'; return out; }
  /* ---------- vecteurs ---------- */
  function vectors(op, u, v) { var out = R('vectors', op), n = u.length; var t = function (a) { return '\\begin{pmatrix}' + a.map(ftex).join(' \\\\ ') + '\\end{pmatrix}'; }; u = u.map(function (x) { return F(x); }); v = v ? v.map(function (x) { return F(x); }) : null;
    if (op === 'scalaire') { if (!v || v.length !== n) return fail('vectors', op, 'deux vecteurs de même dimension'); var s = Z; u.forEach(function (x, i) { s = fa(s, fm(x, v[i])); }); out.steps.push({ from: '\\vec u \\cdot \\vec v', rule: 'produit_scalaire', property: n === 2 ? "$\\vec u \\cdot \\vec v = xx' + yy'$ (repère orthonormé)" : "$\\vec u \\cdot \\vec v = xx' + yy' + zz'$ (repère orthonormé)", to: u.map(function (x, i) { return ftex(x) + ' \\times ' + (v[i].n < 0 ? '(' + ftex(v[i]) + ')' : ftex(v[i])); }).join(' + ') + ' = ' + ftex(s), conditions: ['repère orthonormé'] }); out.value = s; out.result = ftxt(s); out.resultTex = ftex(s); out.orthogonal = fz(s); out.method = 'coordonnées'; return out; }
    if (op === 'vectoriel') { if (n !== 3 || !v || v.length !== 3) return fail('vectors', op, 'produit vectoriel : deux vecteurs de l’espace'); var w = [fs(fm(u[1], v[2]), fm(u[2], v[1])), fs(fm(u[2], v[0]), fm(u[0], v[2])), fs(fm(u[0], v[1]), fm(u[1], v[0]))];
      out.steps.push({ from: '\\vec u \\wedge \\vec v', rule: 'produit_vectoriel', property: "$\\vec u \\wedge \\vec v = (yz' - zy' \\, ; \\, zx' - xz' \\, ; \\, xy' - yx')$", to: t(w), conditions: ['base orthonormée directe'] }); out.value = w; out.result = '(' + w.map(ftxt).join(' ; ') + ')'; out.resultTex = t(w); out.method = 'coordonnées'; return out; }
    if (op === 'norme') { var s2 = Z; u.forEach(function (x) { s2 = fa(s2, fm(x, x)); }); var sd = surd(s2), tex = sd.m === 1 ? ftex(sd.c) : (feq(sd.c, O) ? '' : ftex(sd.c)) + '\\sqrt{' + sd.m + '}'; out.steps.push({ from: '\\|\\vec u\\|', rule: 'norme', property: '$\\|\\vec u\\| = \\sqrt{x^2 + y^2' + (n === 3 ? ' + z^2' : '') + '}$', to: '\\sqrt{' + ftex(s2) + '} = ' + tex, conditions: ['repère orthonormé'] }); out.result = tex; out.resultTex = tex; out.method = 'coordonnées'; return out; }
    if (op === 'colineaires') { var det = n === 2 ? fs(fm(u[0], v[1]), fm(u[1], v[0])) : null; if (det == null) return fail('vectors', op, 'colinéarité : vecteurs du plan'); out.steps.push({ from: '\\det(\\vec u, \\vec v)', rule: 'colinearite', property: "$\\vec u$ et $\\vec v$ colinéaires $\\iff xy' - yx' = 0$", to: ftex(det) + (fz(det) ? ' = 0' : ' \\neq 0'), conditions: [] }); out.value = fz(det); out.result = fz(det) ? 'colinéaires' : 'non colinéaires'; out.resultTex = '\\text{' + out.result + '}'; out.method = 'déterminant'; return out; }
    return fail('vectors', op, 'opération vectorielle inconnue'); }
  /* ---------- ANALYSE DIMENSIONNELLE : dimensions [M, L, T, I, Θ, N] ---------- */
  var BASE = { kg: [1, 0, 0, 0, 0, 0], m: [0, 1, 0, 0, 0, 0], s: [0, 0, 1, 0, 0, 0], A: [0, 0, 0, 1, 0, 0], K: [0, 0, 0, 0, 1, 0], mol: [0, 0, 0, 0, 0, 1] };
  var DERIVED = { N: 'kg*m/s^2', J: 'kg*m^2/s^2', W: 'kg*m^2/s^3', Pa: 'kg/(m*s^2)', V: 'kg*m^2/(A*s^3)', C: 'A*s', Hz: '1/s', L: 'm^3', g: 'kg', h: 's', min: 's', rad: '1', 'Ω': 'kg*m^2/(A^2*s^3)', S: 'A^2*s^3/(kg*m^2)' };
  var PREF = { k: 1, m: 1, c: 1, µ: 1, M: 1, G: 1, n: 1, d: 1 };
  function unitDim(u) { u = String(u).replace(/\s+/g, '').replace(/[·.]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/°C/g, 'K').replace(/⁻¹/g, '^-1');
    if (u === '' || u === '1') return [0, 0, 0, 0, 0, 0]; var words = u.split(/([*/^()]|-?\d+(?:\.\d+)?)/).filter(Boolean), bad = false;
    var expr = words.map(function (w) { if (/^([*/^()]|-?\d+(\.\d+)?)$/.test(w)) return w; var b0 = sym(w); if (!b0) { bad = true; return ''; } return '(' + b0 + ')'; }).join('');
    return bad ? null : dimOf(expr); }
  function sym(w) { if (BASE[w]) return w; if (DERIVED[w]) return DERIVED[w]; if (w.length > 1 && PREF[w[0]] && (BASE[w.slice(1)] || DERIVED[w.slice(1)]) && w !== 'min' && w !== 'mol') return w.slice(1) === 'g' ? 'kg' : BASE[w.slice(1)] ? w.slice(1) : DERIVED[w.slice(1)]; return null; }
  function dimOf(expr) { /* expression d'unités de base (kg, m, s, A, K, mol) → vecteur de dimensions */ var toks = expr.match(/kg|mol|[msAK]|\d+(\.\d+)?|[*/^()-]/g); if (!toks) return [0, 0, 0, 0, 0, 0]; var p = 0;
    function pe() { return toks[p]; } function ex() { var v = tm(); while (pe() === '*' || pe() === '/') { var o = toks[p++], w = tm(); v = v.map(function (a, i) { return o === '*' ? a + w[i] : a - w[i]; }); } return v; }
    function tm() { var b = at(); if (pe() === '^') { p++; var neg = false; if (pe() === '-') { neg = true; p++; } var n = +toks[p++]; b = b.map(function (a) { return a * (neg ? -n : n); }); } return b; }
    function at() { var t = toks[p++]; if (t === '(') { var v = ex(); p++; return v; } if (BASE[t]) return BASE[t].slice(); return [0, 0, 0, 0, 0, 0]; }
    try { return ex(); } catch (x) { return null; } }
  function dimTex(d) { if (!d) return '?'; var n = ['M', 'L', 'T', 'I', 'Θ', 'N'], s = d.map(function (v, i) { return v ? n[i] + (v !== 1 ? '^{' + v + '}' : '') : ''; }).filter(Boolean).join('\\,'); return s || '1'; }
  /* homogénéité d'une loi : « Ec = 1/2*m*v^2 » avec les unités de chaque grandeur */
  function homogeneous(law, units) { var out = R('homogeneous', law), p = String(law).split('='); if (p.length !== 2) return fail('homogeneous', law, 'loi sans « = »');
    var dimE = function (s) { var e = parse(s.replace(/[A-Z][a-z]*|[a-z]+/g, function (w) { return w.length > 1 ? 'q' + Object.keys(units).indexOf(w) + 'q' : w; })); return e; };
    var D2 = {}; Object.keys(units).forEach(function (k) { D2[k] = unitDim(units[k]); });
    function dimAst(s) { var names = Object.keys(units).sort(function (a, b) { return b.length - a.length; }), t = s; names.forEach(function (n, i) { t = t.split(n).join(' Q' + i + ' '); }); var tk = t.match(/Q\d+|\d+(\.\d+)?|[*/^()+-]|\S/g) || [], q = 0, terms = [];
      function pe() { return tk[q]; } function sum() { var a = prod(); while (pe() === '+' || pe() === '-') { q++; var b = prod(); if (a && b && a.join() !== b.join()) { out.badSum = true; } } return a; }
      function prod() { var v = pw(); while (pe() === '*' || pe() === '/' || (pe() && /^Q|^\(|^\d/.test(pe()))) { var o = pe() === '*' || pe() === '/' ? tk[q++] : '*', w = pw(); v = v && w ? v.map(function (a, i) { return o === '/' ? a - w[i] : a + w[i]; }) : null; } return v; }
      function pw() { var b = at(); if (pe() === '^') { q++; var neg = pe() === '-'; if (neg) q++; var n = +tk[q++]; b = b ? b.map(function (a) { return a * (neg ? -n : n); }) : null; } return b; }
      function at() { var x = tk[q++]; if (x === '(') { var v = sum(); q++; return v; } if (/^Q\d+$/.test(x)) { var nm = names[+x.slice(1)]; return D2[nm] ? D2[nm].slice() : null; } if (/^\d/.test(x)) return [0, 0, 0, 0, 0, 0]; if (x === 'g') return D2.g || [0, 1, -2, 0, 0, 0]; return null; }
      return sum(); }
    var a = dimAst(p[0]), b = dimAst(p[1]); if (!a || !b) return fail('homogeneous', law, 'unité inconnue dans la loi');
    var okh = a.join() === b.join() && !out.badSum; out.homogeneous = okh; out.left = dimTex(a); out.right = dimTex(b); out.steps.push({ from: law, rule: 'dimensions', property: 'une égalité physique relie des grandeurs de même dimension', to: '[' + p[0].trim() + '] = ' + out.left + ' \\quad ; \\quad [' + p[1].trim() + '] = ' + out.right, conditions: [] });
    out.result = okh ? 'homogène' : 'non homogène'; out.resultTex = '\\text{' + out.result + '}'; out.method = 'analyse dimensionnelle'; if (!okh) out.status = 'exact'; return out; }
  /* ordre de grandeur : signale une valeur physiquement impossible (pas une simple « anomalie ») */
  function plausible(kind, siValue) { var R0 = { V: [0, 3e8, 'une vitesse ne dépasse pas celle de la lumière (3 × 10⁸ m/s)'], M: [0, Infinity, 'une masse est positive'], K: [0, Infinity, 'une température absolue est positive'], C: [0, 40, 'une concentration de plus de 40 mol/L n’existe pas pour une solution aqueuse'], T: [0, Infinity, 'une durée est positive'] };
    var r = R0[kind]; if (!r) return { ok: true }; if (siValue < r[0] || siValue > r[1]) return { ok: false, why: r[2], impossible: true }; return { ok: true }; }
  /* ---------- compréhension de la demande (FR) ---------- */
  function deacc(s) { try { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); } catch (e) { return String(s || '').toLowerCase(); } }
  function grab(raw, re) { var m = raw.match(re); return m ? m[m.length - 1].trim().replace(/[.?!;]+$/, '').replace(/\s+(et|puis)\s+(explique|justifie|donne|precise).*$/i, '') : null; }
  function fromText(raw, opt) { raw = String(raw || '').replace(/[’]/g, "'").replace(/[−–]/g, '-'); var t = deacc(raw), m;
    if (/\b(puis|ensuite|et (etudie|trace|deduis|calcule))\b/.test(t) && !/\bsysteme\b/.test(t)) { if (!opt || !opt.partial) return null;   /* plusieurs demandes : jamais de réponse locale à la moitié d'une question… */
      var first = raw.split(/\b(?:puis|ensuite|et (?:étudie|etudie|trace|déduis|deduis|calcule))\b/i)[0], q0 = fromText(first); if (q0) q0.partial = true; return q0; }   /* …mais la 1re partie peut être calculée et fournie au modèle */
    if (/\bsysteme\b|\{/.test(t) && /=/.test(t)) { var body = raw.replace(/^.*?(syst[eè]me|:)\s*/i, '').replace(/[{}]/g, ''), eqs = body.split(/\s*(?:;|,|\bet\b|\n)\s*/).filter(function (x) { return /=/.test(x); }); if (eqs.length >= 2) return { op: 'system', args: [eqs.map(function (x) { return x.trim().replace(/[.?!]+$/, ''); })] }; }
    if (/(resou|resoudre|resolution|resolvez|trouve x|determine x)/.test(t) && /=/.test(raw)) { var eq = grab(raw, /(?:r[ée]sou\w*|r[ée]solution de|trouve x tel que|d[ée]termine x tel que)\s*(?:dans\s*(?:ℝ|r)\s*)?(?:l'[ée]quation\s*)?:?\s*(.+)$/i); if (eq) return { op: 'solve', args: [eq] }; }
    if (/(deriv)/.test(t) && !/nombre derive|definition|c'est quoi|qu'est/.test(t)) { var fx = grab(raw, /(?:f\s*\(\s*x\s*\)\s*=|d[ée]riv[ée]e?\s*(?:de|du)?\s*(?:la fonction)?\s*(?:f\s*:\s*x\s*↦)?)\s*(.+)$/i); if (fx && /x/.test(fx)) return { op: 'derive', args: [fx.replace(/^f\s*\(\s*x\s*\)\s*=\s*/i, '')] }; }
    if (/^(simplifie|simplifier|simplification de|reduis|reduire)/.test(t)) { var se = grab(raw, /^(?:simplifie[rz]?|simplification de|r[ée]dui[st]\w*)\s*:?\s*(?:l'expression\s*)?(.+)$/i); if (se) return { op: 'simplify', args: [se] }; }
    if (/^(developpe|developper|developpement de)/.test(t)) { var de = grab(raw, /^(?:d[ée]velopp\w*(?:\s+de)?)\s*:?\s*(?:et r[ée]duis\s*)?(.+)$/i); if (de) return { op: 'expand', args: [de] }; }
    if (/^(factorise|factoriser|factorisation de)/.test(t)) { var fe = grab(raw, /^(?:factoris\w*(?:\s+de)?)\s*:?\s*(.+)$/i); if (fe) return { op: 'factor', args: [fe] }; }
    if ((m = t.match(/\b(cos|sin|tan)\s*\(?\s*(-?\d+)\s*°/))) return { op: 'trig', args: [m[1], +m[2]] };
    if ((m = t.match(/\b(cos|sin|tan)\s*\(?\s*(-?\d*)\s*(?:π|pi)\s*(?:\/\s*(\d+))?\s*\)?/)) && !/x/.test(m[0])) { var k = m[2] === '' ? 1 : m[2] === '-' ? -1 : +m[2], dn = m[3] ? +m[3] : 1; return { op: 'trig', args: [m[1], 180 * k / dn] }; }
    if (/\bsuite\b|\bu_?0\b|\bu_?n/.test(t) && (m = t.match(/u_?(\d+)\s*=\s*(-?\d+(?:[.,]\d+)?)/))) { var i0 = +m[1], u0 = +m[2].replace(',', '.'), ar = t.match(/u_?\(?n\s*\+\s*1\)?\s*=\s*u_?n\s*([+-])\s*(\d+(?:[.,]\d+)?)/), ge = t.match(/u_?\(?n\s*\+\s*1\)?\s*=\s*(-?\d+(?:[.,]\d+)?)\s*(?:×|\*|x)?\s*u_?n\b/) || t.match(/u_?\(?n\s*\+\s*1\)?\s*=\s*u_?n\s*\/\s*(\d+)/);
      var rr = t.match(/raison\s*(?:r|q)?\s*=?\s*(-?\d+(?:[.,]\d+)?)/), kind = /arithmetique/.test(t) ? 'arith' : /geometrique/.test(t) ? 'geom' : ar ? 'arith' : ge ? 'geom' : null, want = t.match(/(?:calcule|determine|donne|trouve)?\s*u_?(\d+)\s*(?!=)/g), sum = t.match(/somme[^.]*?u_?(\d+)/);
      var r = ar ? (ar[1] === '-' ? -1 : 1) * +ar[2].replace(',', '.') : ge ? (/\//.test(ge[0]) ? 1 / +ge[1] : +ge[1].replace(',', '.')) : rr ? +rr[1].replace(',', '.') : null;
      var target = null; (t.match(/u_?(\d+)/g) || []).forEach(function (x) { var n = +x.replace(/\D/g, ''); if (n !== i0 && !new RegExp('u_?' + n + '\\s*=').test(t)) target = n; });
      if (kind && r != null && /[\d)]$|\d/.test(t)) { var o = { kind: kind, u0: u0, i0: i0 }; if (kind === 'arith') o.r = r; else o.q = r; if (sum) o.sum = +sum[1]; else if (target != null) o.n = target; if (o.n == null && o.sum == null) return null; return { op: 'sequence', args: [o] }; } }
    var V2 = /\(\s*(-?\d+(?:[.,]\d+)?)\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*(?:[;,]\s*(-?\d+(?:[.,]\d+)?))?\s*\)/g, vs = [], mm; while ((mm = V2.exec(raw))) vs.push([mm[1], mm[2], mm[3]].filter(function (x) { return x != null; }).map(function (x) { return +x.replace(',', '.'); }));
    if (vs.length && /vecteur|⃗|produit scalaire|produit vectoriel|norme|colineaire/.test(t)) { var op = /vectoriel/.test(t) ? 'vectoriel' : /scalaire/.test(t) ? 'scalaire' : /norme/.test(t) ? 'norme' : /colineaire/.test(t) ? 'colineaires' : null; if (op && (op === 'norme' ? vs.length >= 1 : vs.length >= 2)) return { op: 'vectors', args: [op, vs[0], vs[1]] }; }
    return null; }
  function run(q) { if (!q) return null; try { switch (q.op) { case 'solve': return solve(q.args[0]); case 'derive': return derive(q.args[0]); case 'simplify': return simplify(q.args[0]); case 'expand': return expand(q.args[0]); case 'factor': return factor(q.args[0]); case 'system': return system(q.args[0]); case 'sequence': return sequence(q.args[0]); case 'trig': return trig(q.args[0], q.args[1]); case 'vectors': return vectors(q.args[0], q.args[1], q.args[2]); } } catch (e) { return fail(q.op, '', e.message); } return null; }
  /* ---------- explication pédagogique autonome (Markdown + KaTeX), sans IA ---------- */
  var TITLE = { solve: 'Résolution', derive: 'Dérivée', simplify: 'Simplification', expand: 'Développement', factor: 'Factorisation', system: 'Résolution du système', sequence: 'Suite', trig: 'Valeur exacte', vectors: 'Calcul vectoriel', homogeneous: 'Analyse dimensionnelle' };
  function explain(r, lang) { if (!r || !r.ok) return null; var L = [], head = TITLE[r.op] || 'Calcul';
    if (r.op === 'derive') L.push('**' + head + ' de** $f(x) = ' + r.fTex + '$');
    else if (r.op === 'solve') L.push('**' + head + ' de** $' + r.steps[0].from + '$'); else if (r.op === 'simplify' || r.op === 'expand' || r.op === 'factor') { var ie = ''; try { ie = latex(parse(r.input)); } catch (x) {} L.push('**' + head + ' de** $' + ie + '$'); } else L.push('**' + head + '**');
    var n = 0; r.steps.forEach(function (s) { if (!s.property && !s.to) return; n++; var pr = String(s.property || ''), line = n + '. ' + (/^[a-zà-ÿ]/.test(pr) ? pr.charAt(0).toUpperCase() + pr.slice(1) : pr);   /* propriété = texte + mathématiques entre $…$ */
      if (s.from && r.op !== 'solve' && r.op !== 'simplify' && r.op !== 'derive' && n > 1 && s.from.length < 60 && !/^candidats/.test(s.from)) line += ' : $' + s.from + '$'; if (/^candidats/.test(s.from)) line += ' — ' + s.from.replace(/^candidats : /, 'candidats $') + '$';
      if (s.to) line += '\n\n   $$' + s.to + '$$'; if (s.conditions && s.conditions.length && s.rule !== 'domaine' && s.rule !== 'conditions_racine') line += '\n\n   Condition : $' + s.conditions.join(' \\; ; \\; ') + '$'; L.push(line); });
    if (r.op === 'solve') L.push('**Solution :** $\\mathcal{S} = ' + r.resultTex + '$' + (r.approx && r.approx.length ? ' (soit ' + r.approx.join(' ; ') + ')' : ''));
    else if (r.op === 'derive') L.push("**Résultat :** $f'(x) = " + r.resultTex + '$' + (r.derivDomain ? ' pour $x \\in ' + r.derivDomain + '$' : ''));
    else if (r.op === 'simplify') L.push('**Résultat :** $' + r.resultTex + '$' + (r.conditions.length ? ', valable pour $' + r.conditions.join(' ; ').replace(/≠/g, '\\neq').replace(/≥/g, '\\geq').replace(/−/g, '-') + '$' : ''));
    else L.push('**Résultat :** $' + r.resultTex + '$');
    (r.limits || []).forEach(function (x) { L.push('> ⚠ ' + x); });
    L.push('> ✓ Résolu par le moteur symbolique de Brio (calcul exact, étapes vérifiables), sans IA. Pour une explication plus détaillée, écris « explique ».');
    return L.join('\n\n'); }
  /* libellés des règles (FR / AR) : même structure d'étapes pour une explication arabophone (lot suivant) */
  var RULES = { domaine: ['Domaine de définition', 'مجموعة التعريف'], discriminant: ['Discriminant', 'المميز'], signe_delta: ['Signe du discriminant', 'إشارة المميز'], isoler: ['Isoler l’inconnue', 'عزل المجهول'],
    regrouper: ['Regrouper les termes', 'تجميع الحدود'], carre: ['Élévation au carré', 'التربيع'], verification: ['Vérification', 'التحقق'], valeur_interdite: ['Valeur interdite', 'قيمة ممنوعة'], quotient: ['Dérivée d’un quotient', 'مشتقة خارج'],
    produit: ['Dérivée d’un produit', 'مشتقة جداء'], puissance: ['Dérivée d’une puissance', 'مشتقة قوة'], somme: ['Dérivée d’une somme', 'مشتقة مجموع'], racine: ['Dérivée de la racine', 'مشتقة الجذر'], identite: ['Identité remarquable', 'متطابقة هامة'],
    facteur_commun: ['Facteur commun', 'عامل مشترك'], racine_carre: ['Racine d’un carré', 'جذر مربع'], suite_arith: ['Suite arithmétique', 'متتالية حسابية'], suite_geom: ['Suite géométrique', 'متتالية هندسية'], produit_scalaire: ['Produit scalaire', 'الجداء السلمي'], dimensions: ['Analyse dimensionnelle', 'التحليل البعدي'] };
  var api = { version: 1, rules: RULES, parse: parse, latex: latex, text: text, simplify: simplify, expand: expand, factor: factor, derive: derive, solve: solve, system: system, sequence: sequence, trig: trig, vectors: vectors,
    unitDim: unitDim, homogeneous: homogeneous, plausible: plausible, fromText: fromText, run: run, explain: explain, fn: fn, evalNum: evalNum, _F: F };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioSymbolic = api;
})(typeof window !== 'undefined' ? window : null);
