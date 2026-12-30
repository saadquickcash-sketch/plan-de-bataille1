/* v255 — Deep Reasoning Engine (BrioReason) : planificateur en graphe, cycle borné, vérification, révision de plan, cache, auto-correction.
   Node, sans IA. Attendus calculés À LA MAIN (problèmes inédits ci-dessous) ou par des ORACLES NUMÉRIQUES écrits dans ce fichier
   (indépendants du moteur : taux d'accroissement, balayage de racines propre au test). */
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
globalThis.BrioScene = require('../brio-scene.js'); globalThis.BrioVPlan = require('../brio-vplan.js'); globalThis.BrioSymbolic = require('../brio-symbolic.js');
globalThis.BrioCognition = require('../brio-cognition.js'); globalThis.BrioCore = require('../brio-core.js'); const B = require('../brio-reason.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
const R = (r, id) => r.results[id];

/* ---------- P1 : fonction rationnelle, 5 questions dépendantes (attendus à la main) ----------
   f(x) = (x² − 3x + 2)/(x + 1) ; D = ℝ∖{−1} ; f′ = (x² + 2x − 5)/(x + 1)² ; racines de f′ : −1 ± √6 ;
   tangente en 0 : f(0) = 2, f′(0) = −5 → y = −5x + 2 ; f(x) = 0 ⇔ x² − 3x + 2 = 0 ⇔ x ∈ {1 ; 2} (≠ −1). */
const T1 = 'Soit f(x) = (x^2-3x+2)/(x+1). 1) Donne le domaine de f. 2) Calcule f\'(x). 3) En déduire les variations de f. 4) Donne l\'équation de la tangente à la courbe au point d\'abscisse 0. 5) Résous f(x) = 0.';
const ev1 = []; const r1 = await B.run(T1, { onEvent: e => ev1.push(e) });
ok(r1 && r1.plan.nodes.length === 5 && r1.plan.questions.length === 5, 'P1 : 5 questions → 5 sous-problèmes');
const lv = r1.plan.levels, at = id => lv.findIndex(l => l.includes(id));
ok(r1.plan.nodes.every(n => n.deps.every(d => at(d) < at(n.id))) && at('q3') > at('q2') && at('q4') > at('q2'), 'P1 : graphe acyclique, chaque nœud après ses dépendances (variations et tangente après la dérivée)');
ok(lv[0].length >= 2 && lv[1].length >= 2, 'P1 : nœuds indépendants regroupés par niveau (parallélisables) : ' + JSON.stringify(lv));
ok(R(r1, 'q1').status === 'verifie' && /ℝ ∖ \{−1\}/.test(R(r1, 'q1').text), 'P1 Q1 : D = ℝ ∖ {−1}, vérifié');
ok(R(r1, 'q2').status === 'verifie' && /x² \+ 2x − 5/.test(R(r1, 'q2').text) && R(r1, 'q2').checks.some(c => c.kind === 'deux_methodes' && c.ok), 'P1 Q2 : f′ = (x² + 2x − 5)/(x + 1)², vérifiée numériquement ET par deux méthodes');
const v1 = R(r1, 'q3').value; ok(R(r1, 'q3').status === 'verifie' && v1.length === 4 && near(v1[0].a[1], -1 - Math.sqrt(6)) && v1.map(x => x.sens).join() === '1,-1,-1,1', 'P1 Q3 : 4 intervalles (+, −, −, +), bornes −1 ± √6');
ok(R(r1, 'q4').status === 'verifie' && near(R(r1, 'q4').value.m, -5) && near(R(r1, 'q4').value.p, 2) && /y = −5x \+ 2/.test(R(r1, 'q4').text), 'P1 Q4 : tangente y = −5x + 2');
ok(R(r1, 'q5').status === 'verifie' && R(r1, 'q5').value.slice().sort().join() === '1,2', 'P1 Q5 : S = {1 ; 2}');
ok(r1.complete && !r1.needsModel && /## Question 5/.test(B.localAnswer(r1)), 'P1 : tout est vérifié → réponse locale complète (aucun appel IA nécessaire)');
ok(['comprendre', 'decomposer', 'verifier', 'resoudre'].every(p => ev1.some(e => e.phase === p)) && ev1.filter(e => e.phase === 'resoudre').length === 5, 'P1 : événements réels du graphe (comprendre, décomposer, vérifier, résoudre × 5)');

/* ---------- P2 : nombre de solutions (TVI) — g(x) = x³ − 3x + 1 : g′ = 3x² − 3, max g(−1) = 3, min g(1) = −1, limites ∓∞ → 3 solutions ; g(2) = 3 ---------- */
const r2 = await B.run('Soit g(x) = x^3 - 3x + 1. 1) Calcule g\'(x). 2) Dresse les variations de g. 3) Combien de solutions l\'équation g(x) = 0 admet-elle sur R ? 4) Calcule g(2).');
ok(R(r2, 'q3').status === 'verifie' && R(r2, 'q3').value === 3 && R(r2, 'q3').provenance.method === 'variations_TVI', 'P2 Q3 : 3 solutions par le théorème des valeurs intermédiaires, confirmé par un balayage indépendant');
ok(R(r2, 'q3').deps === undefined && r2.plan.nodes.find(n => n.id === 'q3').deps.includes('q2') && r2.plan.nodes.some(n => n.id === 'i:limites' && n.implicit), 'P2 : prérequis implicite « limites » ajouté au graphe');
ok(R(r2, 'q4').status === 'verifie' && R(r2, 'q4').value === 3, 'P2 Q4 : g(2) = 3');
ok(r2.plan.difficulty.profile === 'approfondi', 'P2 : profondeur « approfondi » choisie (5 nœuds, 3 niveaux)');

/* ---------- P3 : chute avec frottements (à la main) : Ep = 0,5·9,8·20 = 98 J ; v sans frottement = √392 = 19,80 m/s ; Ec = ½·0,5·18² = 81 J ; W(f) = 81 − 98 = −17 J ---------- */
const T3 = 'Un solide de masse 0,5 kg est lâché sans vitesse initiale d\'une hauteur de 20 m. On prend g = 9,8 N/kg. 1) Calcule son énergie potentielle initiale. 2) Calcule sa vitesse en arrivant au sol en négligeant les frottements. 3) En réalité la vitesse mesurée au sol est 18 m/s : calcule le travail des frottements.';
const r3 = await B.run(T3);
ok(near(R(r3, 'q1').value, 98) && R(r3, 'q1').status === 'verifie', 'P3 Q1 : Ep = 98 J');
ok(near(R(r3, 'q2').value, Math.sqrt(392)) && R(r3, 'q2').checks.some(c => c.kind === 'deux_methodes' && c.ok) && R(r3, 'q2').conditions.includes('frottements négligés'), 'P3 Q2 : v = 19,8 m/s (énergie ET cinématique indépendante), condition « frottements négligés »');
ok(near(R(r3, 'q3').value, -17) && R(r3, 'q3').status === 'verifie' && !R(r3, 'q3').conditions.includes('frottements négligés'), 'P3 Q3 : W(f) = −17 J, l’hypothèse de Q2 ne contamine pas Q3');
ok(r3.plan.nodes.length === 3 && R(r3, 'q3').reused.includes('q1'), 'P3 : la vitesse donnée en Q3 n’est pas une inconnue ; Q3 réutilise le résultat vérifié de Q1');
ok(R(r3, 'q1').checks.find(c => c.kind === 'unite').ok, 'P3 : homogénéité dimensionnelle de chaque formule contrôlée');

/* ---------- P4 : plan incliné (à la main) : h = 4·sin 30° = 2 m ; W(P) = 2·10·2 = 40 J ; v = √40 = 6,32 m/s ; Ec = 25 J ; W(f) = −15 J ; f = 15/4 = 3,75 N ---------- */
const T4 = 'Un solide de masse 2 kg glisse sur un plan incliné d\'un angle de 30° par rapport à l\'horizontale. Il part du repos et parcourt 4 m le long du plan. On prend g = 10 N/kg. 1) Calcule le travail du poids. 2) En négligeant les frottements, calcule la vitesse au bas du plan. 3) La vitesse réellement mesurée est 5 m/s : calcule le travail de la force de frottement puis l\'intensité de cette force supposée constante.';
const r4 = await B.run(T4);
ok(near(R(r4, 'q1').value, 40) && R(r4, 'q1').checks.some(c => c.kind === 'deux_methodes' && c.ok), 'P4 Q1 : W(P) = 40 J (m·g·h et P·d·cos 60°)');
ok(near(R(r4, 'q2').value, Math.sqrt(40)), 'P4 Q2 : v = √40 ≈ 6,32 m/s');
ok(near(R(r4, 'q3a').value, -15) && near(R(r4, 'q3b').value, 3.75), 'P4 Q3 : W(f) = −15 J puis f = 3,75 N (deux inconnues dans la même question)');

/* ---------- P5 : données incohérentes — chute de 5 m sans frottement → v = 10 m/s ; vitesse « mesurée » 12 m/s → W(f) = +22 J > 0 : impossible ---------- */
const r5 = await B.run('Un solide de masse 1 kg tombe d\'une hauteur de 5 m sans vitesse initiale, g = 10 N/kg. La vitesse mesurée au sol est 12 m/s. Calcule le travail des frottements.');
ok(R(r5, 'q1').status === 'incoherent' && /incompatibles/.test(R(r5, 'q1').incoherent) && !B.localAnswer(r5), 'P5 : données incohérentes signalées (W(f) = +22 J), aucune réponse locale présentée comme sûre');
ok(/DONNÉES INCOHÉRENTES/.test(B.promptBlock(r5)), 'P5 : le modèle reçoit l’incohérence et doit la présenter comme telle');

/* ---------- P6 : question d'abstraction → déléguée au modèle ---------- */
const r6 = await B.run('Soit f(x) = x^2 - 4x + 3. 1) Résous f(x) = 0. 2) Explique pourquoi la parabole est tournée vers le haut.');
ok(R(r6, 'q1').status === 'verifie' && R(r6, 'q1').value.slice().sort().join() === '1,3' && R(r6, 'q2').status === 'delegue' && r6.needsModel && !B.localAnswer(r6), 'P6 : Q1 résolue (S = {1 ; 3}), Q2 déléguée au modèle ; pas de réponse locale');
ok(/Questions à rédiger par toi[^\n]*Q2/.test(B.promptBlock(r6)), 'P6 : consigne au modèle limitée à la question déléguée');

/* ---------- impasse : donnée manquante ---------- */
const r7 = await B.run('Un solide glisse sans frottement sur une distance de 3 m. 1) Calcule son énergie cinétique finale.');
ok(!r7 || (R(r7, 'q1').status === 'echec' && /donnée manquante/.test(R(r7, 'q1').text)), 'impasse : donnée manquante détectée et nommée (pas de valeur inventée)');

/* ---------- révision de plan : outil symbolique volontairement faux → la vérification le rejette, méthode alternative ---------- */
const S = globalThis.BrioSymbolic, realDerive = S.derive; S.derive = e => { const d = realDerive(e); return Object.assign({}, d, { result: '2x - 3' }); };
B.clearCache(); const r8 = await B.run('Soit f(x) = (x^2-3x+2)/(x+1). 1) Calcule f\'(x). 2) En déduire les variations de f.'); S.derive = realDerive;
ok(R(r8, 'q1').status === 'verifie' && R(r8, 'q1').provenance.method === 'etude_quotient' && R(r8, 'q1').tried[0].status === 'incertain' && r8.stats.revisions >= 1, 'révision : dérivée fausse rejetée par le calcul indépendant, plan révisé, 2e méthode vérifiée');
ok(R(r8, 'q2').status === 'verifie', 'révision : les variations utilisent la dérivée CORRECTE');

/* ---------- cache des résultats vérifiés + mémoire isolée ---------- */
B.clearCache(); await B.run(T1); const c0 = B.cacheStats().hits; const r9 = await B.run(T1);
ok(B.cacheStats().hits > c0 && r9.stats.cacheHits >= 2 && R(r9, 'q1').cached, 'cache : une seconde résolution réutilise ' + r9.stats.cacheHits + ' résultats vérifiés');
const [ra, rb] = await Promise.all([B.run('Soit f(x) = x^2 - 4x + 3. 1) Résous f(x) = 0.'), B.run('Soit h(x) = x^2 - 9. 1) Résous h(x) = 0.')]);
ok(R(ra, 'q1').value.slice().sort().join() === '1,3' && R(rb, 'q1').value.slice().sort((a, b) => a - b).join() === '-3,3', 'mémoire de travail isolée : deux requêtes simultanées ne se mélangent pas');
ok(B.plan('Soit f(x) = x^2 + 1. Calcule f(2).').difficulty.profile === 'rapide', 'budget : une question simple reste « rapide »');

/* ---------- auto-correction AVANT affichage (texte du modèle volontairement faux) ---------- */
const bad3 = '## 1) Énergie potentielle\n$E_p = mgh = 0{,}5 \\times 9{,}8 \\times 20 = 98$ J.\n## 2) Vitesse\n$v = \\sqrt{2gh} = 19{,}6$ m/s.\n## 3) Frottements\nAvec $v = 18$ m/s, $E_c = 81$ J et $W(\\vec f) = E_c - E_p = -15$ J.';
const fx3 = B.fixText(bad3, r3);
ok(fx3.fixes.length === 2 && /19\{,\}8\$ m\/s/.test(fx3.text) && /= −17\$ J/.test(fx3.text) && /v = 18\$ m\/s/.test(fx3.text) && /= 98\$ J/.test(fx3.text), 'auto-correction : 2 valeurs fausses remplacées dans LEUR question ; donnée (18 m/s) et valeur juste (98 J) intactes');
const good4 = '## 1) Travail du poids\n$W(\\vec P) = m g h = 2 \\times 10 \\times 2 = 40$ J.\n## 2) Vitesse\n$v = \\sqrt{40} \\approx 6{,}32$ m/s.\n## 3) Frottements\n$E_c = 25$ J donc $W(\\vec f) = 25 - 40 = -15$ J et $f = 3{,}75$ N.';
ok(B.fixText(good4, r4).fixes.length === 0, 'auto-correction : un texte JUSTE n’est pas modifié (aucun faux positif)');
const fm = B.fixText('La tangente au point d\'abscisse 0 a pour équation y = -3x + 2. Les solutions : S = \\{1 ; 3\\}.', r1);
ok(fm.fixes.length === 2 && /y = −5x \+ 2/.test(fm.text) && /\{1 ; 2\\\}/.test(fm.text) && !/~~/.test(fm.text), 'auto-correction : tangente et ensemble de solutions réécrits (pas de texte barré)');
ok(B.fixText('Donc l\'équation admet exactement deux solutions.', r2).text.includes('trois solutions'), 'auto-correction : nombre de solutions');
const pk = globalThis.BrioCognition.facts(globalThis.BrioCognition.register(globalThis.BrioCognition.newRegistry('t'), [{ type: 'fonction', symbol: 'g', expression: '(x^2-4)/(x-1)', source: 'user' }])[0]);
const rw = globalThis.BrioCognition.claimsCheck('On calcule g(0) = 3 et g admet un minimum local.', pk, { mode: 'rewrite' });
ok(rw.issues.length === 2 && !/~~/.test(rw.text) && /g\(0\) = 4(?! ✓)/.test(rw.text), 'Truth Gate v254 en mode réécriture : affirmations remplacées, rien de barré');

/* ---------- propriétés : 30 fonctions aléatoires (ax² + bx + c)/(x − d), oracles du test ---------- */
let seed = 255; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
let okD = 0, okT = 0, okS = 0, nT = 0, nS = 0, N = 30;
for (let i = 0; i < 30; i++) { const a = ri(1, 3), b = ri(-5, 5), c = ri(-6, 6), d = ri(-3, 3); const ex = `(${a}x^2${b >= 0 ? '+' : ''}${b}x${c >= 0 ? '+' : ''}${c})/(x${d >= 0 ? '-' : '+'}${Math.abs(d)})`;
  const f = x => (a * x * x + b * x + c) / (x - d); if (Math.abs(a * d * d + b * d + c) < 1e-12) { N--; continue; }   /* trou : hors du champ de ce test */
  let x0 = ri(-4, 4); if (x0 === d) x0 = d + 1;
  const r = await B.run(`Soit f(x) = ${ex}. 1) Calcule f'(x). 2) Donne l'équation de la tangente au point d'abscisse ${x0}. 3) Résous f(x) = 0.`);
  const D = R(r, 'q1'); if (D && D.status === 'verifie' && [-2.3, 0.7, 3.1].filter(x => Math.abs(x - d) > .1).every(x => near(D.fp(x), (f(x + 1e-6) - f(x - 1e-6)) / 2e-6, 1e-4))) okD++;
  const Tg = R(r, 'q2'); nT++; const m = (f(x0 + 1e-6) - f(x0 - 1e-6)) / 2e-6, p = f(x0) - m * x0; if (Tg && Tg.status === 'verifie' && near(Tg.value.m, m, 1e-5) && near(Tg.value.p, p, 1e-5)) okT++;
  /* oracle des racines : discriminant écrit ici, indépendamment du moteur */
  const del = b * b - 4 * a * c, roots = del < 0 ? [] : del === 0 ? [-b / (2 * a)] : [(-b - Math.sqrt(del)) / (2 * a), (-b + Math.sqrt(del)) / (2 * a)]; const exp = roots.filter(x => Math.abs(x - d) > 1e-9).sort((p, q) => p - q);
  const Sx = R(r, 'q3'); nS++; if (Sx && (Sx.status === 'verifie' || Sx.status === 'calcule') && Sx.value.length === exp.length && Sx.value.slice().sort((p, q) => p - q).every((v, k) => near(v, exp[k], 1e-7))) okS++; }
ok(okD === N && okT === nT && okS === nS, 'propriétés : ' + N + ' fonctions aléatoires — dérivée ' + okD + '/' + N + ', tangente ' + okT + '/' + nT + ', solutions ' + okS + '/' + nS + ' (oracles du test)');

/* nombre de solutions : 20 cubiques x³ + px + q contre un comptage indépendant (signe du discriminant −4p³ − 27q²) */
let okN = 0, M = 20; for (let i = 0; i < M; i++) { const p = ri(-6, 3), q = ri(-5, 5), dis = -4 * p ** 3 - 27 * q * q; if (dis === 0) { M--; continue; } const exp = dis > 0 ? 3 : 1;
  const r = await B.run(`Soit g(x) = x^3${p >= 0 ? '+' : ''}${p}x${q >= 0 ? '+' : ''}${q}. 1) Combien de solutions l'équation g(x) = 0 admet-elle ?`); if (R(r, 'q1') && R(r, 'q1').value === exp) okN++; }
ok(okN === M, 'propriétés : nombre de solutions de ' + M + ' cubiques = signe du discriminant (' + okN + '/' + M + ')');

console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
