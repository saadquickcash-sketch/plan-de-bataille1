/* Brio Symbolic — tests (Node, sans réseau ni IA) : pièges obligatoires, corpus dev / validation, analyse dimensionnelle, routeur */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
globalThis.BrioVerify = require('../brio-verify.js'); const S = require('../brio-symbolic.js'); globalThis.BrioSymbolic = S; const C = require('../brio-core.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
const src = fs.readFileSync(new URL('../brio-symbolic.js', import.meta.url), 'utf8'); ok(!/\beval\s*\(|new Function\s*\(/.test(src), 'aucun eval / new Function : AST seulement');
/* pièges obligatoires */
let r = S.simplify('x/x'); ok(r.result === '1' && r.conditions.join() === 'x ≠ 0', 'x/x = 1 uniquement pour x ≠ 0');
r = S.simplify('sqrt(x^2)'); ok(r.result === '|x|', '√(x²) = |x| sur ℝ');
r = S.solve('sqrt(x+3)=x+1'); ok(r.result === '1' && r.rejected.length === 1 && r.rejected[0].num === -2 && r.steps.some(s => s.rule === 'verification'), 'élévation au carré : candidat −2 vérifié puis rejeté (solution parasite)');
r = S.derive('sqrt(x)'); ok(/\\left\[0/.test(r.domain) && /\\left\]0/.test(r.derivDomain), 'dérivée de √x : définie sur [0 ; +∞[, dérivable sur ]0 ; +∞[ (restriction conservée)');
r = S.derive('(2x+1)/(x-1)'); ok(/setminus \\left\\{1\\right\\}/.test(r.domain) && r.result === '−3/(x − 1)²', 'dérivée d’un quotient : domaine ℝ \\ {1} conservé, résultat −3/(x − 1)²');
r = S.solve('x^2-2=0'); ok(r.resultTex.indexOf('\\sqrt{2}') >= 0 && r.approx.length === 2 && r.limits.some(l => /approchées/.test(l)), 'exact (√2) distingué de l’approché (≈ 1,4142)');
r = S.homogeneous('Ec = 1/2*m*v^2', { Ec: 'J', m: 'kg', v: 'm/s' }); const r2 = S.homogeneous('Ec = m*v', { Ec: 'J', m: 'kg', v: 'm/s' }), r3 = S.homogeneous('x = v*t + a', { x: 'm', v: 'm/s', t: 's', a: 'm/s^2' });
ok(r.homogeneous && !r2.homogeneous && r3.homogeneous === false, 'homogénéité : Ec = ½mv² homogène ; Ec = mv non homogène ; somme de grandeurs de dimensions différentes détectée');
/* les 9 formules locales de BrioCore sont dimensionnellement homogènes */
const LAWS = { ec: ['Ec = 1/2*m*v^2', { Ec: 'J', m: 'kg', v: 'm/s' }], epp: ['Epp = m*g*h', { Epp: 'J', m: 'kg', g: 'N/kg', h: 'm' }], poids: ['P = m*g', { P: 'N', m: 'kg', g: 'N/kg' }], travail: ['W = F*d', { W: 'J', F: 'N', d: 'm' }], puissance: ['P = W/t', { P: 'W', W: 'J', t: 's' }], n: ['n = mm/M', { n: 'mol', mm: 'g', M: 'g/mol' }], conc: ['C = n/V', { C: 'mol/L', n: 'mol', V: 'L' }], vitesse: ['v = d/t', { v: 'm/s', d: 'm', t: 's' }], chaleur: ['Q = m*c*T', { Q: 'J', m: 'kg', c: 'J/(kg*K)', T: 'K' }] };
ok(C.formulas.every(f => LAWS[f.id] && S.homogeneous(LAWS[f.id][0], LAWS[f.id][1]).homogeneous), 'les 9 formules du calcul local sont homogènes (analyse dimensionnelle)');
ok(S.plausible('V', 4e8).impossible && S.plausible('V', 20).ok, 'ordre de grandeur : 4 × 10⁸ m/s signalé comme IMPOSSIBLE (pas une simple anomalie)');
ok(C.route('Calcule l’énergie cinétique d’un objet de 2 kg à 400000000 m/s', { model: 'brio2' }).strategy !== 'LOCAL', 'donnée physiquement impossible → pas de réponse locale');
/* corpus */
const K = JSON.parse(fs.readFileSync(new URL('./bench/sym-cases.json', import.meta.url), 'utf8')).cases, tally = { dev: [0, 0], val: [0, 0], val2: [0, 0] }, wrongLocal = [];
for (const c of K) { const d = C.route(c.q, { model: 'brio2' }), loc = d.strategy === 'LOCAL'; let good = loc === c.local, why = '';
  if (loc && !c.local) wrongLocal.push(c.id);
  if (c.local && d.symbolic) { const q = S.fromText(c.q), x = S.run(q); if (!x || !x.ok) { good = false; why = 'non résolu'; } else {
      const fac = z => (z.replace(/\s/g, '').match(/\([^()]*\)[⁰¹²³⁴⁵⁶⁷⁸⁹]*|[^()]+/g) || []).sort().join('|');   /* l'ordre des facteurs ne compte pas */
      if (c.res && x.result.replace(/\s/g, '') !== c.res.replace(/\s/g, '') && !(c.op === 'factor' && fac(x.result) === fac(c.res))) { good = false; why = x.result + ' ≠ ' + c.res; }
      if (c.resTex && x.resultTex !== c.resTex) { good = false; why = x.resultTex + ' ≠ ' + c.resTex; }
      if (c.cond && c.cond.some(k => (x.conditions || []).indexOf(k) < 0)) { good = false; why = 'conditions ' + (x.conditions || []).join(', '); }
      if (c.sol) { const got = (x.solutions || []).map(s => s.num).sort((a, b) => a - b); if (got.length !== c.sol.length || !got.every((v, i) => near(v, c.sol[i]))) { good = false; why = 'solutions ' + got.join(', '); } }
      if (c.reject && !c.reject.every(v => (x.rejected || []).some(s => near(s.num, v)))) { good = false; why = 'parasites non rejetés'; }
      if (c.exact && x.resultTex.indexOf('\\sqrt{2}') < 0) { good = false; why = 'valeur exacte absente'; }
      if (c.sys) { const m = {}; (x.solutions || []).forEach(s => m[s.v] = s.val.n / s.val.d); if (!Object.keys(c.sys).every(k => near(m[k], c.sys[k]))) { good = false; why = 'système ' + JSON.stringify(m); } }
      if (c.sysEmpty && (x.solutions || [1]).length) { good = false; why = 'système compatible ?'; }
      if (c.val != null && !(x.value && near(x.value.n / x.value.d, c.val)) && !(x.value === true)) { if (!(typeof x.value === 'object' && x.value && near(x.value.n / x.value.d, c.val))) { good = false; why = 'valeur ' + JSON.stringify(x.value); } }
      if (c.resNum) { const fp = S.fn(x.result.replace(/−/g, '-').replace(/×/g, '*')); const v = fp.f(c.resNum.x); if (!near(v, c.resNum.v)) { good = false; why = "f'(1) = " + v; } }
      if (c.derivDomain && (x.derivDomain || '').indexOf('\\left]0') < 0) { good = false; why = 'domaine de dérivabilité'; } } }
  tally[c.set][1]++; if (good) tally[c.set][0]++; else console.log('   ✗ ' + c.id + ' [' + c.set + '] ' + c.q + ' → ' + d.strategy + ' ' + why); }
ok(tally.dev[0] === tally.dev[1], 'corpus symbolique — développement : ' + tally.dev[0] + '/' + tally.dev[1]);
ok(tally.val[0] >= tally.val[1] - 1, 'corpus symbolique — VALIDATION (jamais utilisé pour régler) : ' + tally.val[0] + '/' + tally.val[1]);
console.log('   val2 (écrit après les corrections, exécuté une fois) : ' + tally.val2[0] + '/' + tally.val2[1]);
ok(!wrongLocal.length, 'aucune réponse locale sur une demande non entièrement prise en charge ' + wrongLocal.join(', '));
const ex = C.route('Résous √(x+3) = x + 1', { model: 'brio2' }); ok(/solution parasite/.test(ex.answer) && /sans IA/.test(ex.answer) && /\$\$/.test(ex.answer), 'réponse locale autonome : étapes en KaTeX, parasite expliquée, mention « sans IA »');
const part = C.route('Calcule la dérivée de f(x) = x³ − 2x + 1 puis étudie ses variations', { model: 'brio2' }); ok(part.strategy !== 'LOCAL' && /3x² − 2/.test(part.facts.join(' ')), 'demande partielle : f′ calculée par Brio et fournie au modèle (pas de réponse locale)');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
