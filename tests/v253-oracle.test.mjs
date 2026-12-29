/* v253 — FIABILITÉ SCIENTIFIQUE : corpus indépendant + tests de propriétés.
   • Corpus : résultats calculés à la main (tests/corpus/v253-oracle.json), jamais produits par Brio.
   • Propriétés : oracles NUMÉRIQUES indépendants (balayage de f′ par différences finies, intégration d'Euler de m·dv/dt = ΣF), paramètres aléatoires (graine fixe).
   • QCM : identifiant stable de la bonne réponse, invariance au mélange. Node, sans IA. */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
globalThis.BrioVerify = require('../brio-verify.js'); globalThis.BrioVScript = require('../brio-vscript.js'); globalThis.BrioSymbolic = require('../brio-symbolic.js'); const VP = require('../brio-vplan.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const C = JSON.parse(fs.readFileSync(new URL('./corpus/v253-oracle.json', import.meta.url)));
const num = v => v == null ? NaN : typeof v === 'number' ? v : Array.isArray(v) ? v[0] / v[1] : v.v != null ? v.v : (v.a ? num(v.a) : 0) + (v.b ? num(v.b) * Math.sqrt(v.r || 0) : 0);
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * (1 + Math.abs(b));
let seed = 253; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
/* ---- 1. corpus fonctions ---- */
for (const F of C.fonctions) { const st = VP.study(F.expr); if (!st) { ok(false, 'corpus ' + F.expr + ' : étude impossible'); continue; }
  const ex = st.ext.map(e => ({ x: num(e.x), y: num(e.y), kind: e.kind })), poles = (st.asym.v || []).map(num), holes = st.holes.map(h => [num(h.x != null ? h.x : h[0]), num(h.y != null ? h.y : h[1])]);
  const exOk = ex.length === F.extremums.length && F.extremums.every((e, i) => near(ex[i].x, e.x, 1e-7) && near(ex[i].y, e.y, 1e-7) && ex[i].kind === e.kind);
  ok(exOk && poles.length === F.poles.length && F.poles.every((p, i) => near(poles[i], p)) && holes.length === F.trous.length, 'corpus ' + F.expr + ' : extremums ' + JSON.stringify(ex.map(e => e.kind + '(' + e.x.toFixed(4) + ';' + e.y.toFixed(4) + ')')) + ', pôles ' + JSON.stringify(poles) + ', trous ' + holes.length);
  if (F.oblique) ok(st.asym.o && near(num(st.asym.o[1]), F.oblique[0]) && near(num(st.asym.o[0]), F.oblique[1]), 'corpus ' + F.expr + ' : asymptote oblique y = ' + F.oblique[0] + 'x + ' + F.oblique[1]); }
/* ---- 2. propriétés : oracle numérique de f′ (indépendant du calcul symbolique) ---- */
function numExtrema(f, poles, a = -12, b = 12) { const out = [], h = 1e-5, N = 24000; let prev = null, px = null; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; if (poles.some(p => Math.abs(x - p) < 1e-3)) { prev = null; continue; } const d = (f(x + h) - f(x - h)) / (2 * h); if (!isFinite(d)) { prev = null; continue; }
    if (prev != null && Math.sign(d) !== Math.sign(prev) && Math.sign(d) !== 0 && Math.sign(prev) !== 0) { let lo = px, hi = x; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, dm = (f(mid + h) - f(mid - h)) / (2 * h); if (Math.sign(dm) === Math.sign(prev)) lo = mid; else hi = mid; } const xr = (lo + hi) / 2; out.push({ x: xr, y: f(xr), kind: prev > 0 ? 'max' : 'min' }); }
    if (d !== 0) { prev = d; px = x; } } return out; }
let qOk = 0, qN = 0, qBad = []; for (let n = 0; n < 60; n++) { let a = ri(-5, 5) || 2, b = ri(-9, 9), c = ri(-9, 9); const e = `${a}x^2${b >= 0 ? '+' : ''}${b}x${c >= 0 ? '+' : ''}${c}`, st = VP.study(e), f = x => a * x * x + b * x + c, nx = numExtrema(f, []); qN++;
  const ex = st ? st.ext.map(z => ({ x: num(z.x), y: num(z.y), kind: z.kind })) : []; if (ex.length === nx.length && ex.every((z, i) => near(z.x, nx[i].x, 1e-5) && near(z.y, nx[i].y, 1e-5) && z.kind === nx[i].kind)) qOk++; else qBad.push(e); }
ok(qOk === qN, `propriété — 60 trinômes aléatoires : sommet et nature identiques à l’oracle numérique (${qOk}/${qN}) ${qBad.slice(0, 3).join(' ; ')}`);
let rOk = 0, rN = 0, rBad = []; for (let n = 0; n < 60; n++) { const a = ri(1, 3) * (rnd() < .5 ? -1 : 1), b = ri(-6, 6), c = ri(-6, 6), d = ri(-3, 3); if (a * d * d + b * d + c === 0) continue; const e = `(${a}x^2${b >= 0 ? '+' : ''}${b}x${c >= 0 ? '+' : ''}${c})/(x${d > 0 ? '-' + d : d < 0 ? '+' + (-d) : ''})`, st = VP.study(e); if (!st) { rBad.push(e + ' (pas d’étude)'); rN++; continue; }
  const f = x => (a * x * x + b * x + c) / (x - d), nx = numExtrema(f, [d]), ex = st.ext.map(z => ({ x: num(z.x), y: num(z.y), kind: z.kind })); rN++;
  if (ex.length === nx.length && ex.every((z, i) => near(z.x, nx[i].x, 1e-4) && near(z.y, nx[i].y, 1e-4) && z.kind === nx[i].kind) && (st.asym.v || []).map(num).some(p => near(p, d))) rOk++; else rBad.push(e); }
ok(rOk === rN, `propriété — ${rN} fractions (ax²+bx+c)/(x−d) aléatoires : extremums et pôle identiques à l’oracle numérique (${rOk}/${rN}) ${rBad.slice(0, 3).join(' ; ')}`);
/* ---- 3. corpus physique ---- */
for (const P of C.physique) { const p = VP.physParse(P.texte), S = p && VP.physSolve(p).props;
  const okP = S && near(S.Ec0, P.Ec0, 1e-9) && (P.arret != null ? S.stop != null && near(S.stop, P.arret, 1e-9) : S.stop == null && near(S.vf, P.vf, 1e-5));
  ok(okP, 'corpus physique : « ' + P.texte.slice(0, 60) + '… » → ' + (S ? 'Ec0 = ' + S.Ec0 + (S.stop != null ? ', arrêt à ' + S.stop + ' m' : ', vf = ' + (S.vf && S.vf.toFixed(4))) : 'non résolu') + ' (attendu ' + (P.arret != null ? 'arrêt ' + P.arret : 'vf ' + P.vf) + ')'); }
/* ---- 4. propriétés physiques : intégration d'Euler indépendante + phrasés générés ---- */
function euler(m, v0, F, f, d) { let x = 0, v = v0; const dt = 1e-5; for (let t = 0; t < 200 && x < d; t += dt) { const a = (F - f) / m; v += a * dt; if (v <= 0) return { stop: x }; x += v * dt; } return { vf: v }; }
const TPL = [(m, v0, F, f, d) => `Un solide de masse ${m} kg se déplace horizontalement sur ${d} m. Une force motrice de ${F} N agit dans le sens du déplacement, un frottement de ${f} N s’oppose au mouvement. Vitesse initiale ${v0} m/s.`,
  (m, v0, F, f, d) => `Un solide de masse ${m} kg, vitesse initiale ${v0} m/s, subit un frottement de ${f} N et une force motrice de ${F} N sur ${d} m.`,
  (m, v0, F, f, d) => `m = ${m} kg, v0 = ${v0} m/s, f = ${f} N, F = ${F} N, d = ${d} m. Trouve la vitesse finale.`,
  (m, v0, F, f, d) => `Un chariot de ${m} kg lancé à ${v0} m/s parcourt ${d} m ; il est tiré par une force de ${F} N dans le sens du mouvement et freiné par des frottements de ${f} N.`];
let pOk = 0, pN = 0, pBad = []; for (let n = 0; n < 48; n++) { const m = ri(1, 6), v0 = ri(1, 6), F = ri(1, 20), f = ri(1, 20), d = ri(1, 12), tpl = TPL[n % TPL.length]; if (F === f) continue; const p = VP.physParse(tpl(m, v0, F, f, d)), S = VP.physSolve(p).props, E = euler(m, v0, F, f, d); pN++;
  const parsed = p.forces.filter(z => z.type === 'motrice').map(z => z.F).join() === String(F) && p.forces.filter(z => z.type === 'frottement').map(z => z.F).join() === String(f) && p.m === m && p.v0 === v0 && p.d === d;
  const agree = E.stop != null ? S.stop != null && Math.abs(S.stop - E.stop) < 2e-3 : S.stop == null && Math.abs(S.vf - E.vf) < 2e-3; if (parsed && agree) pOk++; else pBad.push(`modèle ${n % TPL.length} m=${m} v0=${v0} F=${F} f=${f} d=${d} → ${JSON.stringify(p.forces)} ${S.stop != null ? 'arrêt ' + S.stop : 'vf ' + S.vf} / Euler ${JSON.stringify(E)}`); }
ok(pOk === pN, `propriété — ${pN} énoncés de physique générés (4 tournures, ordre des forces varié) : forces lues correctement et résultat = intégration d’Euler (${pOk}/${pN})`); pBad.slice(0, 3).forEach(x => console.log('   ', x));
/* ---- 5. QCM : identifiant stable, invariance au mélange ---- */
{ let bad = 0; for (let n = 0; n < 40; n++) { const choix = ['A' + n, 'B' + n, 'C' + n, 'D' + n], ans = ri(0, 3), sc = [{ question: { q: 'q', choix: choix.slice(), ans } }]; for (let i = 0; i < n % 7; i++) sc.unshift({}); VP.rotateQ ? VP.rotateQ(sc) : null; const q = sc[sc.length - 1].question; if (q.choix[q.ans] !== choix[ans] || q.ids[q.ans] !== q.ansId) bad++; } ok(bad === 0, 'QCM : après 40 mélanges, la bonne réponse désignée par identifiant reste la même proposition'); }
{ const d = VP.intent('Étude de f(x) = (x² + 1)/(x − 1) en vidéo', []).dossier, v = VP.validatePlan(VP.plan(d), d), q = v.slides.find(s => s.q).q; ok(q.ids && q.ansId && q.ids[q.ans] === q.ansId && /jamais nul/.test(q.choices[q.ans]), 'QCM du plan vidéo : identifiants stables transmis jusqu’à la diapositive, bonne réponse vérifiée après mélange'); }
/* ---- 6. morphings : CHAQUE étape est une identité (égalité numérique en 25 points avec l'expression de départ) — oracle : évaluation directe ---- */
const BS = require('../brio-scene.js'); const stepExpr = st => st.blocks.map(b => b.frac ? '(' + b.frac.num.map(t => t.s).join(' ') + ')/(' + b.frac.den.map(t => t.s).join(' ') + ')' : b.s).join(' ').replace(/f′\(x\)\s*=/, '').replace(/\[/g, '(').replace(/\]/g, ')');
const evalAt = (src, x) => BS.evaluate(BS.parse(src), { x }); let mBad = [], mN = 0;
const MCASES = [['canon', '3x^2-12x+7', null], ['canon', '2x^2+3x-1', null], ['canon', 'x^2-4x+3', null], ['canon', '-x^2+6x-5', null], ['canon', '(1/2)x^2+x', null], ['decomp', '(x^2+1)/(x-1)', null], ['decomp', '(x^2-4)/(x-1)', null], ['decomp', '(2x^2-3x+1)/(x+2)', null], ['deriv', '(x^2+1)/(x-1)', '(x^2-2x-1)/(x-1)^2'], ['deriv', '(2x+3)/(x+1)', '(-1)/(x+1)^2'], ['deriv', '(x^2-4)/(x-1)', '(x^2-2x+4)/(x-1)^2']];
for (let n = 0; n < 12; n++) { const a = ri(1, 4) * (rnd() < .5 ? -1 : 1), b = ri(-8, 8) || 3, c = ri(-8, 8); MCASES.push(['canon', `${a}x^2${b >= 0 ? '+' : ''}${b}x${c >= 0 ? '+' : ''}${c}`, null]); }
for (const [kind, e, ref] of MCASES) { const steps = kind === 'canon' ? VP.morphCanon(e) : kind === 'decomp' ? VP.morphDecomp(e) : VP.morphDeriv(e); if (!steps) { mBad.push(kind + ' ' + e + ' : aucun morphing'); continue; } mN++;
  const f0 = ref ? (x => evalAt(ref, x)) : (x => evalAt(e, x)); steps.forEach((st, i) => { if (kind === 'deriv' && i === 0) return; const src = stepExpr(st); for (let k = 0; k < 25; k++) { const x = -7.3 + k * 0.61; let y; try { y = evalAt(src, x); } catch (er) { mBad.push(kind + ' ' + e + ' étape ' + i + ' illisible : ' + src); return; } const y0 = f0(x); if (isFinite(y0) && Math.abs(y - y0) > 1e-7 * (1 + Math.abs(y0))) { mBad.push(kind + ' ' + e + ' étape ' + i + ' « ' + src + ' » ≠ départ en x = ' + x.toFixed(2)); return; } } }); }
ok(mBad.length === 0 && mN >= 20, `morphings (forme canonique, décomposition, dérivée d’un quotient) : chaque étape est égale à l’expression de départ en 25 points (${mN} cas) ${mBad.slice(0, 3).join(' ; ')}`);
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
