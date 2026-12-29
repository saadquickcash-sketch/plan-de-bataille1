/* v254 — Cognitive Consistency Engine : faits, contrôle du texte, résolution des références, Visual Truth Gate. Node, sans IA.
   Résultats attendus calculés À LA MAIN (cas imposés) ou par des oracles NUMÉRIQUES indépendants (propriétés aléatoires). */
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
globalThis.BrioScene = require('../brio-scene.js'); globalThis.BrioVPlan = require('../brio-vplan.js'); const C = require('../brio-cognition.js'); globalThis.BrioCognition = C; const VG = require('../brio-visgen.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const ent = (sym, e) => C.register(C.newRegistry('t'), [{ type: 'fonction', symbol: sym, expression: e, source: 'user' }])[0];
/* 1. cas imposé g (attendus à la main : N(1) = −3 ; 1⁻ → +∞ ; 1⁺ → −∞ ; g = x + 1 − 3/(x − 1) ; g′ = 1 + 3/(x − 1)² > 0 ; aucun extremum ; AV x = 1 ; AO y = x + 1) */
const g = C.facts(ent('g', '(x^2-4)/(x-1)')), F = k => g.facts.find(f => f.id === 'g1.' + k);
ok(F('numerateur:0').value === -3 && F('limg:0').value === Infinity && F('limd:0').value === -Infinity && F('extremum:aucun') && F('av:0') && /y = x \+ 1/.test(F('ao').text) && /x \+ 1/.test(F('decomposition').text) && /−3|- ?3/.test(F('decomposition').text) && F('variation:reunion'), 'g : faits attendus (numérateur −3, limites +∞ / −∞, décomposition, aucun extremum, asymptotes, croissante par intervalle)');
let r = C.claimsCheck('g est strictement croissante sur ]−∞ ; 1[ et sur ]1 ; +∞[. Quand x → 1 à gauche, g(x) → +∞. g(0) = 4 et g(2) = 0. g admet une asymptote oblique y = x + 1.', g, {});
ok(r.issues.length === 0 && r.checked >= 4, 'g : un texte JUSTE n’est pas modifié (aucun faux positif, ' + r.checked + ' affirmations contrôlées)');
const BAD = [['Le numérateur s’annule en 1.', 'numerateur'], ['Quand $x \\to 1^-$, $g(x) \\to -\\infty$.', 'limite'], ['g est strictement croissante sur $\\mathbb{R} \\setminus \\{1\\}$.', 'monotonie'], ['g admet un minimum local.', 'extremum'], ["On trouve $g'(x) = 1 - \\dfrac{3}{(x-1)^2}$ donc g croît.", 'derivee'], ['g(2) = 1.', 'valeur'], ['g est décroissante sur ]1 ; +∞[.', 'monotonie'], ['L’asymptote oblique est y = x − 1.', 'asymptote']];
const det = BAD.map(([t, k]) => { const x = C.claimsCheck(t, g, {}); return x.issues.some(i => i.kind === k); }); ok(det.every(Boolean), 'g : les 8 erreurs typiques sont détectées (' + det.map((d, i) => BAD[i][1] + (d ? '✓' : '✗')).join(' ') + ')');
ok(/~~g est strictement croissante sur \$\\mathbb\{R\} \\setminus \\\{1\\\}\$\.~~ \*\*✓ Correction Brio\*\* : .*g\(0\) = 4 > g\(2\) = 0/.test(C.claimsCheck(BAD[2][0], g, {}).text), 'g : correction citée avec contre-exemple g(0) = 4 > g(2) = 0');
/* 2. f : deux extremums, quatre intervalles, limites inverses de g */
const f = C.facts(ent('f', '(x^2+1)/(x-1)')), Ff = k => f.facts.find(x => x.id === 'f1.' + k);
ok(Ff('limg:0').value === -Infinity && Ff('limd:0').value === Infinity && f.facts.filter(x => x.kind === 'extremum').length === 2 && f.mono.length === 4, 'f : limites −∞ / +∞ en 1 (inverses de g), 2 extremums, 4 intervalles de variation');
ok(C.claimsCheck('f n’admet aucun extremum.', f, {}).issues.length === 1 && C.claimsCheck('f admet deux extremums.', f, {}).issues.length === 0, 'f : « aucun extremum » corrigé, « deux extremums » accepté');
/* 3. propriétés : 40 fractions (ax² + bx + c)/(x − d) — limites unilatérales vs évaluation directe ; texte « croissante sur ℝ∖{d} » corrigé SSI faux */
let seed = 254; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
let okL = 0, nL = 0, okM = 0, nM = 0; for (let n = 0; n < 40; n++) { const a = ri(1, 3) * (rnd() < .5 ? -1 : 1), b = ri(-5, 5), c = ri(-6, 6), d = ri(-2, 3); if (a * d * d + b * d + c === 0) continue; const e = `(${a}x^2${b >= 0 ? '+' : ''}${b}x${c >= 0 ? '+' : ''}${c})/(x${d > 0 ? '-' + d : d < 0 ? '+' + -d : ''})`, pk = C.facts(ent('h', e)); if (!pk) continue; nL++;
  const fx = x => (a * x * x + b * x + c) / (x - d), L = fx(d - 1e-6) > 0 ? Infinity : -Infinity, Rr = fx(d + 1e-6) > 0 ? Infinity : -Infinity; if (pk.facts.find(x => x.kind === 'limg').value === L && pk.facts.find(x => x.kind === 'limd').value === Rr) okL++;
  /* oracle : « croissante sur ℝ∖{d} » est FAUX dès qu'il existe x1 < d < x2 avec f(x1) > f(x2) (balayage indépendant) */
  let falseClaim = false; for (let i = 1; i <= 30 && !falseClaim; i++) for (let j = 1; j <= 30 && !falseClaim; j++) { const x1 = d - i * .3, x2 = d + j * .3; if (fx(x1) > fx(x2)) falseClaim = true; }
  const res = C.claimsCheck('h est strictement croissante sur ℝ ∖ {' + d + '}.', pk, {}); nM++; if (res.issues.some(i => i.kind === 'monotonie') === (falseClaim || pk.mono.some(I => I.s === '−'))) okM++; }
ok(okL === nL && nL >= 30, `propriété — ${nL} fractions aléatoires : limites unilatérales identiques à l’évaluation directe (${okL}/${nL})`);
ok(okM === nM, `propriété — « croissante sur ℝ ∖ {d} » corrigé exactement quand c’est faux (${okM}/${nM})`);
/* 4. résolution des références */
const reg = C.newRegistry('c1'); C.register(reg, C.extract('Étudie g(x) = (x² − 4)/(x − 1)', { messageId: 'm0' })); C.register(reg, C.extract('Étudie maintenant f(x) = (x² + 1)/(x − 1)', { messageId: 'm2' }));
const R = q => C.resolve(q, reg); ok(R('Fais une vidéo de la première fonction').refs[0] === 'g1' && R('la deuxième fonction en vidéo').refs[0] === 'f1' && R('Compare-les').refs.join() === 'g1,f1' && R('Trace la tangente de cette fonction').refs[0] === 'f1' && R('La dérivée de g ?').refs[0] === 'g1', 'références : première → g, deuxième → f, « compare-les » → g et f, « cette fonction » → f (la plus récente), « g » → g');
ok(R('Fais une vidéo sur la Première Guerre mondiale').kind === 'none' && R('Explique la notion de limite en détail').kind === 'none', 'références : « Première Guerre mondiale » n’est PAS « la première fonction » ; une notion générale n’est rattachée à aucune fonction');
const empty = C.newRegistry('c2'); ok(C.resolve('Trace la tangente de cette fonction', empty).ask && C.resolve('Compare-les', empty).ask && C.resolve('Fais une vidéo de la troisième fonction', reg).ask, 'références introuvables (conversation vide, troisième fonction absente) → question, jamais une fonction inventée');
ok(reg.conversationId === 'c1' && reg.items.every(x => x.conversationId === 'c1'), 'registre limité à SA conversation (aucun objet d’une autre conversation)');
/* 5. Visual Truth Gate */
const ge = { entities: [ent('f', '(x^2+1)/(x-1)')] };
ok(!C.visualGate({ type: 'fonction', f: 'a*x^2+b*x+c', params: { a: [-3, 3, 1] } }, ge).ok && !C.visualGate({ version: 2, kind: 'scene', parameters: [{ id: 'a', min: -3, max: 3, value: 1 }], objects: [{ id: 'c', type: 'curve', expr: 'a*x^2+b*x+c' }] }, ge).ok, 'Visual Gate : parabole générique refusée pour f rationnelle (outil figure et scène v2)');
ok(C.visualGate(VG.functionScene(ge.entities[0]), ge).ok && C.visualGate({ version: 1, kind: 'plot', objects: [{ type: 'function', expr: '(x^2+1)/(x-1)' }] }, ge).ok, 'Visual Gate : la courbe de f (scène native ou courbe du modèle) est acceptée');
ok(!C.visualGate({ version: 2, kind: 'scene', objects: [{ id: 'c', type: 'circle', cx: '0', cy: '0', r: '1' }] }, { capabilities: ['cercle', 'sinus', 'cosinus', 'tangente_trigo'] }).ok && C.visualGate(VG.trigScene({ curves: ['sin', 'cos', 'tan'] }), { capabilities: ['cercle', 'sinus', 'cosinus', 'tangente_trigo'] }).ok, 'Visual Gate : un cercle seul est refusé quand sinus, cosinus et tangente sont demandés ; la composition complète est acceptée');
ok(!C.visualGate({ version: 2, kind: 'scene', title: 'Parabole', objects: [{ id: 'c', type: 'curve', expr: 'x^2' }] }, { tec: true }).ok, 'Visual Gate : pour un problème de physique, une figure qui n’en représente pas le modèle est refusée');
/* 6. placement par section */
const md = '## Domaine\n\nD.\n\n## Décomposition\n\nOn écrit.\n\n## Dérivée\n\nOn dérive (la décomposition aide).\n\n## Variations\n\nV.';
const out = C.placeBySection(md, [{ section: 'derivee', md: 'FIG_DER' }, { section: 'decomposition', md: 'FIG_DEC' }, { section: 'variations', md: 'FIG_VAR' }]);
ok(out.indexOf('FIG_DEC') > out.indexOf('## Décomposition') && out.indexOf('FIG_DEC') < out.indexOf('## Dérivée') && out.indexOf('FIG_DER') > out.indexOf('## Dérivée') && out.indexOf('FIG_DER') < out.indexOf('## Variations') && out.indexOf('FIG_VAR') > out.indexOf('## Variations'), 'placement : chaque figure à la fin de SA section (décomposition ≠ dérivée)');
/* 7. aucun eval / Function */
const fs = await import('fs'); ok(!['brio-cognition.js', 'brio-visgen.js'].some(fn => /\beval\(|new Function|Function\(/.test(fs.readFileSync(new URL('../' + fn, import.meta.url), 'utf8'))), 'aucun eval ni Function dans les nouveaux moteurs');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
