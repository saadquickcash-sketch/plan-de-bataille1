/* v255.0.1 — corrections de l'audit indépendant de BrioReason (Node, sans IA).
   Chaque cas a été REPRODUIT sur la v255 avant correction (tests/.out/v2550/repro-avant.txt). Attendus calculés À LA MAIN ou par des oracles écrits ici. */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
globalThis.BrioScene = require('../brio-scene.js'); globalThis.BrioVPlan = require('../brio-vplan.js'); globalThis.BrioSymbolic = require('../brio-symbolic.js');
globalThis.BrioCognition = require('../brio-cognition.js'); globalThis.BrioCore = require('../brio-core.js'); const B = require('../brio-reason.js'); const S = globalThis.BrioSymbolic;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b)); const R = (r, id) => r.results[id];
const noSolve = async fn => { const s = S.solve; S.solve = () => ({ ok: false }); try { return await fn(); } finally { S.solve = s; } };

/* ---------- 1. physique : arrêt avant la fin (m = 2 kg, v₀ = 3 m/s, F = 2 N, f = 10 N, d = 4 m : Ec₀ = 9 J, résultante −8 N → arrêt à 9/8 = 1,125 m) ---------- */
let r = await B.run('Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s\'oppose. Sa vitesse initiale est 3 m/s. 1) Calcule la vitesse finale. 2) Calcule son énergie cinétique finale. 3) Calcule le travail de la force motrice.');
ok(R(r, 'q1').value === 0 && near(R(r, 'q1').stop.x, 1.125) && R(r, 'q1').status === 'verifie' && R(r, 'q1').checks.some(c => /physSolve/.test(c.detail) && c.ok && c.force === 'exacte'), '1. v = 0 : arrêt à 1,125 m, confirmé par BrioVPlan.physSolve (avant : « donnée manquante »)');
ok(R(r, 'q2').value === 0 && !/−23/.test(R(r, 'q2').text), '1. Ec = 0 J (avant : Ec = −23 J « vérifié »)');
ok(R(r, 'q3').status === 'incoherent' && /n’est pas atteint/.test(R(r, 'q3').incoherent) && !r.complete && !B.localAnswer(r), '1. W(F) sur 4 m signalé sans objet (déplacement non atteint) ; pas de validation complète');
ok(R(await B.run('Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 10 N agit dans le sens du déplacement, un frottement de 2 N s\'oppose. Sa vitesse initiale est 3 m/s. 1) Calcule la vitesse finale.'), 'q1').checks.some(c => /2e loi de Newton/.test(c.detail) && c.ok), '1. sans arrêt : v = √41 m/s confirmé par la 2e loi de Newton (cinématique)');
/* propriétés : 20 cas horizontaux aléatoires — oracle du test : x_arrêt = ½ m v₀² / (f − F) si f > F, sinon v = √(v₀² + 2 (F − f) d / m) */
let seed = 2550; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
let okP = 0, NP = 20; for (let i = 0; i < NP; i++) { const m = ri(1, 5), v0 = ri(1, 6), F = ri(0, 8), f = ri(1, 12), d = ri(2, 10); const Ec0 = .5 * m * v0 * v0, W = (F - f) * d, stops = Ec0 + W < 0, xs = stops ? Ec0 / (f - F) : null, v = stops ? 0 : Math.sqrt(v0 * v0 + 2 * (F - f) * d / m);
  const t = `Un solide de masse ${m} kg se déplace horizontalement sur ${d} m.${F ? ` Une force motrice de ${F} N agit dans le sens du déplacement,` : ''} un frottement de ${f} N s'oppose. Sa vitesse initiale est ${v0} m/s. 1) Calcule la vitesse finale.`;
  const x = R(await B.run(t), 'q1'); if (x && x.status === 'verifie' && near(x.value, v, 1e-9) && (stops ? near(x.stop.x, xs, 1e-9) : !x.stop)) okP++; else console.log('   cas', m, v0, F, f, d, JSON.stringify(x && { v: x.value, s: x.status, stop: x.stop }).slice(0, 150)); }
ok(okP === NP, '1. propriétés : ' + okP + '/' + NP + ' mouvements horizontaux (arrêt ou vitesse finale) = oracle du test');

/* ---------- 2. nombre de solutions : racines multiples, extremums, bornes ---------- */
const nb = async (expr, k = 0, off) => { const q = `Soit f(x) = ${expr}. 1) Combien de solutions l'équation f(x) = ${k} admet-elle ?`; const x = R(off ? await noSolve(() => B.run(q)) : await B.run(q), 'q1'); return x; };
let x = await nb('(x-0.123)^2'); ok(x.value === 1 && x.status === 'verifie', '2. (x − 0,123)² = 0 : 1 solution (avant : 0 « vérifié »)');
x = await nb('(x-0.123)^2', 0, true); ok(x.value === 1 && x.provenance.method === 'variations_TVI' && x.status === 'verifie', '2. même équation SANS résolution exacte : le théorème des valeurs intermédiaires compte la racine à l’extremum (1)');
x = await nb('x^3-3x+2'); ok(x.value === 2, '2. x³ − 3x + 2 = 0 : 2 solutions (−2 simple, 1 double)');
x = await nb('x^3-3x+3', 1, true); ok(x.value === 2 && x.provenance.method === 'variations_TVI', '2. x³ − 3x + 3 = 1 sans résolution exacte : 2 (minimum g(1) = 1 atteint)');
x = await nb('x^3-3x+1'); ok(x.value === 3 && x.provenance.method === 'variations_TVI' && x.certitude === 'preuve', '2. x³ − 3x + 1 = 0 (pas de racine rationnelle) : 3 par le TVI, certitude « preuve »');
x = await nb('(x^2-1)/(x-1)', 2); ok(x.value === 0, '2. (x² − 1)/(x − 1) = 2 : 0 solution (x = 1 exclu)');
x = await nb('(x^2-1)/(x-1)', 2, true); ok(x.value === 0, '2. même équation par le TVI : bornes OUVERTES au trou → 0');
x = await nb('x^2+1', 1, true); ok(x.value === 1, '2. x² + 1 = 1 par le TVI : la valeur du minimum est atteinte → 1');
/* propriétés : 24 polynômes (x − a)²(x − b) développés, racines doubles ; oracle = nombre de valeurs distinctes ; deux chemins (exact, TVI) */
let okR = 0, okT = 0, NR = 24; for (let i = 0; i < NR; i++) { const a = ri(-4, 4), b = ri(-4, 4), c2 = -(2 * a + b), c1 = a * a + 2 * a * b, c0 = -a * a * b, e = `x^3${c2 >= 0 ? '+' : ''}${c2}x^2${c1 >= 0 ? '+' : ''}${c1}x${c0 >= 0 ? '+' : ''}${c0}`, exp = a === b ? 1 : 2;
  if ((await nb(e)).value === exp) okR++; if ((await nb(e, 0, true)).value === exp) okT++; }
ok(okR === NR && okT === NR, '2. propriétés : ' + NR + ' cubiques à racine double — résolution exacte ' + okR + '/' + NR + ', TVI ' + okT + '/' + NR);

/* ---------- 3. budget : aucun objectif supprimé ---------- */
const many = n => 'Soit f(x) = x^2 + 1. ' + Array.from({ length: n }, (_, i) => `${i + 1}) Calcule f(${i + 1}) et f(${-(i + 1)}).`).join(' ');
r = await B.run(many(20)); ok(r.plan.nodes.length === 40 && r.complete && r.plan.nodes.every(n => R(r, n.id).status === 'verifie') && near(R(r, 'q20b').value, 401), '3. 20 questions / 40 calculs : tous conservés et vérifiés (f(−20) = 401)');
r = await B.run(many(35)); ok(r.plan.nodes.length === 70 && r.untreated.length === 10 && !r.complete && !B.localAnswer(r) && /NON TRAITÉS/.test(B.promptBlock(r)), '3. 70 calculs : 60 traités, 10 marqués « non traités », validation complète interdite');
r = await B.run(many(80)); ok(r.plan.dropped > 0 && !r.complete && r.untreated.some(u => /au-delà/.test(u)), '3. au-delà de 150 objectifs : comptés, signalés, jamais une validation complète');

/* ---------- 4. cache : résultat canonique, présentation propre à la requête, ±∞ conservés ---------- */
B.clearCache(); await B.run('Soit f(x) = x^2. 1) Calcule f(2). 2) Calcule f(3).'); r = await B.run('Soit g(x) = x^2. 1) Calcule g(2). 2) Calcule g(3).');
ok(R(r, 'q1').cached && R(r, 'q1').text === 'g(2) = 4' && R(r, 'q2').text === 'g(3) = 9', '4. après f(x) = x², g(x) = x² réutilise le cache avec SON nom : « g(2) = 4 » (avant : « f(2) = 4 »)');
B.clearCache(); const L1 = 'Soit f(x) = (x^2+1)/(x-1). 1) Donne les limites de f.'; await B.run(L1); r = await B.run(L1); const lv = R(r, 'q1').value;
ok(R(r, 'q1').cached && lv.some(l => l.v === Infinity) && lv.some(l => l.v === -Infinity), '4. limites ±∞ intactes après le cache (avant : null)');
r = await B.run('Soit h(x) = (x^2+1)/(x-1). 1) Donne les limites de h.'); ok(!/\bf\b/.test(R(r, 'q1').text.replace(/\(x\)/g, '')) && /h/.test(R(r, 'q1').text), '4. limites réutilisées pour h : aucun « f » résiduel');

/* ---------- 5. tangente sans abscisse, fonction constante, couverture ---------- */
r = await B.run('Soit f(x) = x^2 + 1. 1) Donne l\'équation de la tangente à la courbe de f. 2) Calcule f(1).');
ok(R(r, 'q1').status === 'echec' && R(r, 'q1').missing[0] === 'abscisse' && !r.complete, '5. tangente sans abscisse : demandée à l’élève, aucune valeur choisie (avant : x = 0)');
r = await B.run('Soit f(x) = 5. 1) Calcule f\'(x). 2) Dresse les variations de f.'); ok(/constante/.test(R(r, 'q2').text) && R(r, 'q2').certitude === 'preuve', '5. fonction constante : « constante » prouvé par f′ = 0 (avant : liste vide « vérifiée »)');
r = await B.run('Soit f(x) = x^3 - 3x. 1) Calcule f\'(x) et étudie la parité de f. 2) Calcule l\'intégrale de f entre 0 et 1.');
ok(r.plan.coverage.missing.some(m => m.key === 'parite') && r.plan.nodes.some(n => n.coverage && /parité/.test(n.goal)) && R(r, 'q2').status === 'delegue' && r.needsModel && !B.localAnswer(r), '5. couverture : la parité (sans outil) est confiée au modèle, jamais ignorée');

/* ---------- 6. discontinuité amovible ---------- */
r = await B.run('Soit f(x) = (x^2-1)/(x-1). 1) Donne le domaine de f. 2) Calcule f(1). 3) Résous f(x) = 2. 4) Donne l\'équation de la tangente au point d\'abscisse 1.');
ok(/∖ \{1\}/.test(R(r, 'q1').text) && R(r, 'q1').status === 'verifie', '6. D = ℝ ∖ {1}');
ok(R(r, 'q2').status === 'echec' && /n’existe pas/.test(R(r, 'q2').text) && /simplifiée/.test(R(r, 'q2').text), '6. f(1) n’existe pas, même si l’expression simplifiée vaut 2 (avant : « f(1) = 2 »)');
ok(R(r, 'q3').value.length === 0 && /1 exclu/.test(R(r, 'q3').text), '6. f(x) = 2 : S = ∅ (1 exclu)');
ok(R(r, 'q4').status === 'echec', '6. pas de tangente en x = 1');

/* ---------- 7. statuts : preuve / contrôle numérique / non vérifié ---------- */
const g = B._grade, C = (kind, ok, force) => ({ kind, ok, force });
ok(g([]).status === 'calcule' && g([C('contre_exemple', true, 'numerique')]).status === 'calcule' && g([C('unite', true, 'coherence'), C('plausible', true, 'coherence')]).status === 'calcule', '7. vérificateur vide, seule absence de contre-exemple, ou seules unités : NON vérifié');
ok(g([C('a', true, 'numerique'), C('b', true, 'numerique')]).certitude === 'controle_numerique' && g([C('a', true, 'exacte')]).certitude === 'preuve' && g([C('a', true, 'exacte'), C('b', false, 'numerique')]).status === 'incertain', '7. deux contrôles numériques distincts → « contrôle numérique » ; une vérification exacte → « preuve » ; un échec → incertain');
const all = []; for (const t of ['Soit f(x) = (x^2-3x+2)/(x+1). 1) Donne le domaine de f. 2) Calcule f\'(x). 3) En déduire les variations de f. 4) Donne l\'équation de la tangente à la courbe au point d\'abscisse 0. 5) Résous f(x) = 0.', 'Soit g(x) = x^3 - 3x + 1. 1) Calcule g\'(x). 2) Dresse les variations de g. 3) Combien de solutions l\'équation g(x) = 0 admet-elle sur R ? 4) Calcule g(2).', 'Soit f(x) = (x^2+1)/(x-1). 1) Donne les limites de f. 2) Donne les asymptotes de f. 3) Étudie le signe de f.']) { const rr = await B.run(t); rr.plan.nodes.forEach(n => all.push(R(rr, n.id))); }
ok(all.filter(x => x.status === 'verifie').every(x => (x.checks || []).some(c => c.ok && c.force === 'exacte') || new Set((x.checks || []).filter(c => c.ok && c.force === 'numerique').map(c => c.kind)).size >= 2), '7. tout résultat « vérifié » a une vérification exacte ou deux contrôles numériques distincts (' + all.filter(x => x.status === 'verifie').length + ' résultats)');
ok(/preuve exacte/.test(B.promptBlock(await B.run('Soit f(x) = x^2 - 4. 1) Résous f(x) = 0.'))), '7. le modèle reçoit la nature de la vérification (preuve exacte / contrôle numérique)');

/* ---------- 8. tests portables ---------- */
const files = fs.readdirSync(new URL('.', import.meta.url)).filter(f => /\.mjs$/.test(f)).concat(fs.readdirSync(new URL('./harness/', import.meta.url)).map(f => 'harness/' + f));
const abs = files.filter(f => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8').includes('/home/' + 'claude'));
const lock = JSON.parse(fs.readFileSync(new URL('./package-lock.json', import.meta.url), 'utf8')), pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
ok(!abs.length && pkg.devDependencies.playwright === '1.63.0' && lock.packages['node_modules/playwright'] && lock.packages['node_modules/playwright'].version === '1.63.0', '8. aucun chemin absolu dans les tests (' + files.length + ' fichiers) ; playwright 1.63.0 figé (package.json + package-lock.json)' + (abs.length ? ' : ' + abs.join(', ') : ''));

console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
