/* v255.1 — moteur de raisonnement étendu (Node, sans IA) : suites, logique, cohérence des points critiques (P0-2), figures depuis le graphe.
   Attendus À LA MAIN ; propriétés aléatoires contre des ORACLES écrits dans ce test (indépendants du moteur). */
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
globalThis.BrioScene = require('../brio-scene.js'); globalThis.BrioVPlan = require('../brio-vplan.js'); globalThis.BrioSymbolic = require('../brio-symbolic.js');
const C = require('../brio-cognition.js'); globalThis.BrioCognition = C; globalThis.BrioCore = require('../brio-core.js'); const B = require('../brio-reason.js'); const V = require('../brio-visual.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const R = (r, id) => r.results[id], near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
let seed = 2551; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

/* ---------- SUITES (à la main) : u₀ = 5, u(n+1) = 0,5·u(n) + 1 → u₁ = 7/2, u₂ = 11/4, u₃ = 19/8 ; ℓ = 2 ; v = u − 2 géométrique (1/2, v₀ = 3) ; Σ u₀..u₁₀ = 22 + 6(1 − 2⁻¹¹) = 28669/1024 ---------- */
let r = await B.run('Soit (u_n) la suite définie par u_0 = 5 et u_{n+1} = 0,5u_n + 1. 1) Calcule u_1, u_2 et u_3. 2) La suite est-elle arithmétique ou géométrique ? 3) On pose v_n = u_n - 2. Montre que (v_n) est géométrique. 4) En déduire u_n en fonction de n. 5) Étudie le sens de variation de (u_n). 6) Détermine la limite de (u_n). 7) Calcule la somme u_0 + u_1 + ... + u_10. 8) Montre que u_n ≥ 2 pour tout n.');
ok(r.plan.domain === 'suite' && r.plan.questions.length === 8 && r.plan.nodes.length === 8, 'suite : 8 questions → 8 sous-problèmes (la marque « u_n − 2. » n’est pas une question)');
ok(/u_1 = 7\/2/.test(R(r, 'q1').text) && /u_3 = 19\/8/.test(R(r, 'q1').text) && R(r, 'q1').certitude === 'preuve', 'suite : u₁ = 7/2, u₃ = 19/8 (preuve : forme explicite)');
ok(R(r, 'q2').value === 'aucune' && R(r, 'q3').value === true && /raison 1\/2/.test(R(r, 'q3').text) && /v_0 = 3/.test(R(r, 'q3').text), 'suite : ni arithmétique ni géométrique ; (vₙ) géométrique de raison 1/2, v₀ = 3');
ok(R(r, 'q4').text === 'u_n = 2 + 3 × (1/2)^n' && R(r, 'q5').value === -1 && near(R(r, 'q6').value, 2) && /28669\/1024/.test(R(r, 'q7').text) && R(r, 'q8').value === true, 'suite : uₙ = 2 + 3·(1/2)ⁿ, décroissante, limite 2, somme 28669/1024, uₙ ≥ 2');
ok(r.complete && !r.needsModel && /```brio-visual/.test(B.localAnswer(r)), 'suite : tout prouvé → réponse locale avec la figure des termes');
r = await B.run('Soit (u_n) la suite géométrique de raison -2 et de premier terme u_0 = 1. 1) Calcule u_5. 2) Étudie le sens de variation. 3) La suite converge-t-elle ?');
ok(/u_5 = −32/.test(R(r, 'q1').text) && R(r, 'q2').value === 'alternee' && isNaN(R(r, 'q3').value), 'suite géométrique de raison −2 : u₅ = −32, non monotone, pas de limite');
r = await B.run('Soit (u_n) la suite définie par u_{n+1} = 2u_n + 1. Calcule u_3.'); ok(r.plan.nodes[0].kind === 'redaction' && /premier terme/.test(r.plan.nodes[0].goal), 'suite sans premier terme : donnée manquante signalée, rien d’inventé');
/* propriétés : 20 récurrences affines aléatoires contre un oracle à fractions écrit ici */
const F = (n, d = 1n) => { const g = (a, b) => b ? g(b, a % b) : (a < 0n ? -a : a); const k = g(n, d) || 1n; return d < 0n ? [-n / k, -d / k] : [n / k, d / k]; };
const fa = (x, y) => F(x[0] * y[1] + y[0] * x[1], x[1] * y[1]), fm = (x, y) => F(x[0] * y[0], x[1] * y[1]), fs = x => (x[1] === 1n ? '' + x[0] : x[0] + '/' + x[1]).replace('-', '−');
let okS = 0, NS = 20; for (let i = 0; i < NS; i++) { const an = ri(-4, 6), ad = 2, b = ri(-5, 5), u0 = ri(-6, 6); if (an === 2) continue; const a = F(BigInt(an), BigInt(ad)), bb = F(BigInt(b));
  let u = F(BigInt(u0)); const exp = []; for (let k = 1; k <= 4; k++) { u = fa(fm(a, u), bb); exp.push('u_' + k + ' = ' + fs(u)); }
  const aTxt = (an % 2 === 0 ? String(an / 2) : String(an / 2).replace('.', ',')), q = `Soit (u_n) la suite définie par u_0 = ${u0} et u_{n+1} = ${aTxt}u_n ${b >= 0 ? '+' : '-'} ${Math.abs(b)}. 1) Calcule u_1, u_2, u_3 et u_4. 2) Détermine la limite de (u_n).`;
  const rr = await B.run(q), t = R(rr, 'q1') && R(rr, 'q1').text, A = an / ad, l = b / (1 - A), lim = R(rr, 'q2') && R(rr, 'q2').value;
  const limOk = Math.abs(A) < 1 ? near(lim, l, 1e-9) : u0 === l ? near(lim, l) : A > 1 ? lim === (u0 > l ? Infinity : -Infinity) : A === 1 ? (b === 0 ? near(lim, u0) : lim === (b > 0 ? Infinity : -Infinity)) : isNaN(lim) || near(lim, l);
  if (t && exp.every(e => t.includes(e)) && limOk) okS++; else console.log('   cas', q, '→', t, lim, exp.join(' | ')); NS = NS; }
ok(okS >= 18, 'suite : récurrences affines aléatoires — termes exacts et limite = oracle à fractions du test (' + okS + ' cas)');

/* ---------- LOGIQUE (à la main) ---------- */
r = await B.run('1) Montre que (P ⇒ Q) ⇔ (non Q ⇒ non P) est une tautologie. 2) Donne la négation de « P et (Q ou R) ». 3) Les propositions « P ⇒ Q » et « Q ⇒ P » sont-elles équivalentes ?');
ok(R(r, 'q1').value === true && R(r, 'q2').value === '¬P ∨ (¬Q ∧ ¬R)' && R(r, 'q3').value === false && /P vraie, Q fausse/.test(R(r, 'q3').text), 'logique : contraposée = tautologie ; non(P ∧ (Q ∨ R)) = ¬P ∨ (¬Q ∧ ¬R) ; P ⇒ Q non équivalente à Q ⇒ P (P vraie, Q fausse)');
r = await B.run('L\'énoncé ∀x ∈ ℝ, x² ≥ x est-il vrai ?'); ok(R(r, 'q1').value === false && R(r, 'q1').witness > 0 && R(r, 'q1').witness < 1 && R(r, 'q1').certitude === 'preuve', '∀x ∈ ℝ, x² ≥ x : FAUX, contre-exemple exact dans ]0 ; 1[');
r = await B.run('L\'énoncé ∀x ∈ ℝ, x² + 1 ≥ 2x est-il vrai ?'); ok(R(r, 'q1').value === true && R(r, 'q1').certitude === 'preuve', '∀x ∈ ℝ, x² + 1 ≥ 2x : VRAI, prouvé par le minimum exact (x − 1)² ≥ 0');
r = await B.run('L\'énoncé ∃x ∈ ℝ, x² + x + 1 = 0 est-il vrai ?'); ok(R(r, 'q1').value === false && R(r, 'q1').certitude === 'preuve', '∃x ∈ ℝ, x² + x + 1 = 0 : FAUX (aucune solution, Δ = −3)');
r = await B.run('L\'énoncé ∀x ∈ ℝ, x² ≥ 0 est-il vrai ? Donne sa négation.'); ok(R(r, 'q1a').value === '∃x ∈ ℝ, x² < 0' && R(r, 'q1b').value === true, 'négation d’un énoncé quantifié : ∃x ∈ ℝ, x² < 0');
r = await B.run('« x² = 4 » est-elle une condition suffisante pour « x = 2 » ?'); ok(R(r, 'q1').value.suff === false && R(r, 'q1').certitude === 'preuve', 'x² = 4 n’est pas suffisante pour x = 2 (contre-exemple −2, solutions exactes)');
r = await B.run('« x > 2 » est-elle une condition suffisante pour « x² > 4 » ?'); ok(R(r, 'q1').value.suff === true && R(r, 'q1').certitude === 'preuve', 'x > 2 est suffisante pour x² > 4 (étude exacte sur ]2 ; +∞[)');
/* propriétés : 24 formules aléatoires — tautologie selon un évaluateur écrit ici */
const VARS = ['P', 'Q', 'R'], gen = d => { if (d <= 0 || rnd() < .25) return { v: VARS[ri(0, 2)] }; const k = ri(0, 4); if (k === 0) return { op: '¬', a: gen(d - 1) }; return { op: ['∧', '∨', '⇒', '⇔'][k - 1], a: gen(d - 1), b: gen(d - 1) }; };
const str = e => e.v ? e.v : e.op === '¬' ? 'non (' + str(e.a) + ')' : '(' + str(e.a) + ' ' + e.op + ' ' + str(e.b) + ')', ev = (e, s) => e.v ? s[e.v] : e.op === '¬' ? !ev(e.a, s) : e.op === '∧' ? ev(e.a, s) && ev(e.b, s) : e.op === '∨' ? ev(e.a, s) || ev(e.b, s) : e.op === '⇒' ? !ev(e.a, s) || ev(e.b, s) : ev(e.a, s) === ev(e.b, s);
let okL = 0, NL = 24; for (let i = 0; i < NL; i++) { const e = i % 3 === 0 ? { op: '⇒', a: { op: '∧', a: { v: 'P' }, b: gen(2) }, b: { v: 'P' } } : gen(3); let taut = true; for (let m = 0; m < 8; m++) { if (!ev(e, { P: !!(m & 4), Q: !!(m & 2), R: !!(m & 1) })) taut = false; }
  const rr = await B.run('Montre que « ' + str(e) + ' » est une tautologie.'); const x = rr && R(rr, rr.plan.nodes[0].id); if (x && x.value === taut) okL++; else console.log('   formule', str(e), taut, x && x.text); }
ok(okL === NL, 'logique : ' + NL + ' formules aléatoires — verdict « tautologie » = évaluateur du test (' + okL + '/' + NL + ')');
/* propriétés : 16 inégalités ∀x ∈ ℝ, ax² + bx + c ≥ 0 — oracle : a > 0 et Δ ≤ 0 */
let okQ = 0, NQ = 16; for (let i = 0; i < NQ; i++) { const a = ri(1, 3) * (rnd() < .2 ? -1 : 1), b = ri(-6, 6), c = ri(-4, 9), exp = a > 0 && b * b - 4 * a * c <= 0;
  const rr = await B.run(`L'énoncé ∀x ∈ ℝ, ${a}x^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)} ≥ 0 est-il vrai ?`), x = R(rr, 'q1'); if (x && x.value === exp && x.certitude === 'preuve') okQ++; else console.log('   ∀', a, b, c, exp, x && x.text); }
ok(okQ === NQ, 'logique : ' + NQ + ' inégalités du second degré — verdict prouvé = oracle « a > 0 et Δ ≤ 0 » (' + okQ + '/' + NQ + ')');

/* ---------- P0-2 : points critiques faux et leurs conséquences (sections recalculées) ---------- */
let okP = 0, NP = 12; for (let i = 0; i < NP; i++) { const p = ri(1, 9) / 10, q = ri(1, 4), e = C.register(C.newRegistry('t'), [{ type: 'fonction', symbol: 'f', expression: `(x-${p})^2(x+${q})`, source: 'user' }])[0], pk = C.facts(e);
  const c1 = p, c2 = (2 * p - 2 * q + p) / 3 * 0 + (p - 2 * q) / 3, wrong = (c2 - 0.3).toFixed(4).replace('.', ',');   /* f′ = (x − p)(3x + 2q − p) : racines p et (p − 2q)/3 (calcul à la main) */
  const md = `## Dérivée\nOn résout $f'(x) = 0$ : $x_1 = ${wrong}$ et $x_2 = ${String(p).replace('.', ',')}$.\n\n## Variations\nf est croissante sur $]-\\infty ; ${wrong}]$ et le maximum est atteint en $x = ${wrong}$.\n\n## Conclusion\nFin.`;
  const r0 = C.claimsCheck(md, pk, {}), rs = C.repairSections(md, r0, pk), c2t = String(Math.round(c2 * 10000) / 10000).replace('.', ',').replace('-', '−'), gd = (a, b) => b ? gd(b, a % b) : Math.abs(a), kk = Math.round(p * 10) - 20 * q, g0 = gd(kk, 30), c2f = (kk < 0 ? '−' : '') + Math.abs(kk / g0) + '/' + 30 / g0;
  if (r0.issues.some(x => x.kind === 'point_critique') && !rs.text.includes(wrong.replace('-', '−')) && !rs.text.includes(wrong) && (rs.text.includes(c2t) || rs.text.includes(c2f)) && rs.replaced.length === 2 && /## Conclusion\nFin\./.test(rs.text)) okP++; else console.log('   P0-2', p, q, wrong, c2t, JSON.stringify(rs.replaced), rs.text.slice(0, 300)); }
ok(okP === NP, 'P0-2 : ' + NP + ' fonctions (x − p)²(x + q) — point critique faux détecté, sa section ET ses conséquences recalculées, le reste intact (' + okP + '/' + NP + ')');
const e0 = C.register(C.newRegistry('t'), [{ type: 'fonction', symbol: 'f', expression: '(x-0.37)^2(x+2)', source: 'user' }])[0], pk0 = C.facts(e0);
ok(C.claimsCheck('## Dérivée\nOn résout $f\'(x) = 0$ : $x = -1,21$ ou $x = 0,37$.', pk0, {}).issues.length === 0, 'P0-2 : points critiques justes (−1,21 et 0,37) : aucun faux positif');

/* ---------- figures depuis le graphe : spécifications valides ---------- */
const figs = B.figuresFor(await B.run('Soit f(x) = (x^2-3x+2)/(x+1). 1) Donne l\'équation de la tangente au point d\'abscisse 0. 2) Résous f(x) = 0.')).concat(B.figuresFor(await B.run('Soit (u_n) la suite définie par u_0 = 4 et u_{n+1} = 0,5u_n + 1. 1) Calcule u_1. 2) Détermine la limite de (u_n).')));
ok(figs.length === 3 && figs.every(f => V.validate(JSON.stringify(f.spec)).ok), 'figures (tangente, solutions, termes de la suite) : ' + figs.length + ' spécifications VisualSpec valides');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
