/* v250 — Video Intent Engine, Scientific Video Planner, Scientific Gate (Node, sans réseau ni IA). */
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
globalThis.BrioVerify = require('../brio-verify.js'); globalThis.BrioVScript = require('../brio-vscript.js'); globalThis.BrioSymbolic = require('../brio-symbolic.js');
const VP = require('../brio-vplan.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
/* 1. intention : la fonction de la conversation est retrouvée, jamais « Chat » */
const H = [{ role: 'user', content: 'Étudie la fonction f(x) = (x² + 1)/(x − 1)' }, { role: 'assistant', content: '## Étude\n$f(x)=\\dfrac{x^2+1}{x-1}$, $D_f=\\mathbb R\\setminus\\{1\\}$' }];
const asks = ['Fais une vidéo approfondie sur la fonction précédente', 'Fais-en une vidéo approfondie', 'Fais une vidéo approfondie sur le chat', 'Fais une vidéo sur cette conversation', 'Une vidéo sur ça stp'];
const got = asks.map(q => VP.intent(q, H).dossier);
ok(got.every(d => d && d.type === 'etude_fonction' && d.sujet === 'Étude de f(x) = (x² + 1)/(x − 1)' && d.refs.length >= 1), 'référence à la conversation résolue pour 5 formulations (« précédente », « fais-en », « sur le chat », « cette conversation », « ça ») → f(x) = (x² + 1)/(x − 1)');
ok(got.every(d => !/chat|conversation/i.test(d.titre)) && got[2].titre === 'Étude d’une fonction rationnelle', 'titre = sujet pédagogique (jamais « Chat » ni le titre de la conversation)');
const a0 = VP.intent('Fais une vidéo sur le chat', []); ok(a0.ask && !a0.dossier, 'aucune conversation à laquelle se référer → Brio demande une précision au lieu d’inventer');
ok(VP.intent('Fais une vidéo', [{ role: 'user', content: 'Bonjour' }, { role: 'assistant', content: 'Bonjour ! Comment puis-je t’aider ?' }]).ask, 'conversation sans sujet exploitable → précision demandée');
const dN = VP.intent('Fais une vidéo sur les causes de la Première Guerre mondiale', []).dossier; ok(dN && dN.type === 'notion' && /Première Guerre mondiale/.test(dN.sujet), 'notion non scientifique : sujet exact conservé (' + dN.sujet + ')');
const dV = VP.intent('Étude approfondie de f(x) = (x² + 1)/(x − 1) en vidéo verticale', []).dossier; ok(dV.format.ratio === '9:16' && dV.profondeur === 'approfondie' && Object.isFrozen(dV) && Object.isFrozen(dV.expressions), 'dossier immuable (gelé) ; format 9:16 et profondeur lus dans la demande');
/* 2. planificateur : étude calculée */
const st = VP.study('(x^2+1)/(x-1)'); const P = VP._ptxt, Q = VP._qtxt;
ok(st.forb.length === 1 && st.forb[0][0] === 1 && P(st.S, 'txt') === 'x + 1' && P(st.R, 'txt') === '2', 'décomposition exacte : f(x) = x + 1 + 2/(x − 1) ; valeur interdite 1');
ok(P(st.N, 'txt') === 'x² − 2x − 1' && st.canon && st.canon.k[0] === -2, 'dérivée : f′(x) = (x² − 2x − 1)/(x − 1)² = ((x − 1)² − 2)/(x − 1)²');
ok(st.ext.length === 2 && Q(st.ext[0].x.q) === '1 − √2' && Q(st.ext[0].y) === '2 − 2√2' && st.ext[0].kind === 'max' && Q(st.ext[1].x.q) === '1 + √2' && Q(st.ext[1].y) === '2 + 2√2' && st.ext[1].kind === 'min', 'extremums EXACTS : max f(1 − √2) = 2 − 2√2, min f(1 + √2) = 2 + 2√2');
ok(Math.abs(st.f(1 - Math.SQRT2) - (2 - 2 * Math.SQRT2)) < 1e-12 && Math.abs(st.f(1 + Math.SQRT2) - (2 + 2 * Math.SQRT2)) < 1e-12, 'contre-vérification numérique indépendante des valeurs exactes');
ok(st.lims[0].l === -Infinity && st.lims[0].r === Infinity && st.sgn.join('') === '+−−+', 'limites en 1 : −∞ à gauche, +∞ à droite ; signe de f′ : + − − +');
ok(st.tan.x === 2 && st.tan.y[0] === 5 && st.tan.m[0] === -1 && st.tan.p[0] === 7, 'tangente en 2 : f(2) = 5, f′(2) = −1, y = −x + 7');
ok(st.pos && !st.pos[0].au_dessus && st.pos[1].au_dessus, 'position : courbe SOUS l’asymptote pour x < 1, AU-DESSUS pour x > 1');
const pl = VP.plan(dV), v = VP.validatePlan(pl, dV);
ok(v.ok && !v.errors.length, 'scénario BVS local validé (structure, synchronisation, calculs revérifiés, contrôle scientifique) : ' + pl.bvs.scenes.length + ' scènes, ' + pl.facts.length + ' faits');
ok(v.stats.duree >= 180 && v.stats.duree <= 300, 'durée estimée ' + v.stats.duree + ' s (cible 3 min 30 – 4 min 30 avant mesure réelle)');
const tvS = v.slides.find(s => s.vspec); const BP = tvS && tvS.vspec.breakpoints.map(b => b.x + (b.kind === 'interdite' ? '||' : '')).join(' | '); ok(tvS && BP === '−∞ | 1 − √2 | 1|| | 1 + √2 | +∞' && tvS.vspec.values[2].gauche === '−∞' && tvS.vspec.values[2].droite === '+∞' && tvS.vspec.signs.map(x => x.signe).join('') === '+−−+', 'tableau (v251 : données structurées) : 4 intervalles, double barre en 1, −∞ || +∞ de part et d’autre');
const roles = pl.bvs.scenes.map(s => s.role); ok(roles[0] === 'accroche' && pl.bvs.scenes[0].figure && roles.includes('question') && roles[roles.length - 1] === 'bilan', 'progression : accroche visuelle (courbe dès la 1re image) → … → question → bilan');
ok(pl.bvs.scenes.every(s => Array.isArray(s.faits) && s.faits.every(id => pl.facts.some(f => f.id === id))), 'chaque scène cite des faits existants (une seule source de vérité)');
const q = v.slides.find(s => s.q); ok(q && /ne traverse-t-elle jamais la droite y = x \+ 1/.test(q.q.q) && /jamais nul/.test(q.q.choices[q.q.ans]), 'question liée à CETTE fonction (pourquoi la courbe ne traverse jamais y = x + 1)');
const curves = v.slides.flatMap(s => (s.fig && s.fig.el || []).filter(e => e.t === 'courbe')); ok(curves.length && curves.every(e => e.a <= 1 || e.de >= 1), 'chaque branche est tracée sur un intervalle qui ne franchit jamais x = 1');
ok(!JSON.stringify(v.slides).match(/"photo"/), 'aucune photo décorative');
/* généricité : autres fonctions */
const dP = VP.intent('Fais une vidéo sur l’étude de f(x) = x³ − 3x', []).dossier, vP = VP.validatePlan(VP.plan(dP), dP);
ok(dP.titre === 'Étude d’une fonction polynôme' && vP.ok && vP.slides.some(s => s.vspec && s.vspec.breakpoints.map(b => b.x).join('|') === '−∞|−1|1|+∞'), 'polynôme x³ − 3x : plan local validé, tableau aux bornes −1 et 1');
const d2 = VP.intent('Vidéo : étude de g(x) = (2x² − 3x + 1)/(x + 2)', []).dossier, p2 = VP.plan(d2), v2 = p2 && VP.validatePlan(p2, d2);
ok(v2 && v2.ok && Math.abs(p2.study.f(-5) - (2 * 25 + 15 + 1) / -3) < 1e-9 && p2.study.ext.length === 2 && VP._ptxt(p2.study.S, 'txt') === '2x − 7', 'autre fraction (2x² − 3x + 1)/(x + 2) : asymptote y = 2x − 7, plan validé');
ok(VP.plan(VP.intent('Vidéo : étude de f(x) = sin(x)/x', []).dossier) === null, 'fonction hors champ (sin(x)/x) → pas de plan local (repli IA + contrôle), rien d’inventé');
/* 3. contrôle scientifique */
const hq = { q: 'Quel est le minimum de h(x) = 3x² − 12x + 7 ?', choices: ['1', '−5', '7', '2'], ans: 0, exp: 'Le minimum vaut 1.' };
const c1 = VP.checkQuestion(hq); ok(c1.checked && c1.expected === -5 && c1.correctIndex === 1 && !c1.ok && /3\(x − 2\)² − 5/.test(c1.preuve), 'TEST OBLIGATOIRE : h(x) = 3x² − 12x + 7 → minimum −5 en x = 2 (la réponse « 1 » est détectée fausse)');
const g1 = VP.gate([{ t: 'Intro', say: 'Bonjour' }, { t: 'QCM', kind: 'question', q: hq }], null); ok(g1.slides[1].q.ans === 1 && /−5/.test(g1.slides[1].q.exp) && !/vaut 1/.test(g1.slides[1].q.exp) && g1.corrections.length === 1, 'QCM faux corrigé de façon bornée : bonne réponse B (−5) et explication cohérente (voix, carte et correction disent la même chose)');
const g2 = VP.gate([{ t: 'Intro', say: 'x' }, { t: 'QCM', kind: 'question', q: { q: 'Quel est le minimum de h(x) = 3x² − 12x + 7 ?', choices: ['1', '7', '2', '0'], ans: 0 } }], null); ok(g2.slides.length === 1 && g2.bloquant.length === 1, 'QCM faux sans aucune proposition juste → retiré (erreur bloquante signalée)');
ok(VP.checkQuestion({ q: 'Quel est le maximum de g(x) = −x² + 4x ?', choices: ['2', '4', '0', '−4'], ans: 1 }).ok && VP.checkQuestion({ q: 'Pour f(x) = x², que vaut f′(3) ?', choices: ['3', '6', '9', '2'], ans: 1 }).ok, 'QCM justes reconnus (maximum, nombre dérivé)');
const cU = VP.checkQuestion({ q: 'Quelle est la capitale du Maroc ?', choices: ['Rabat', 'Fès'], ans: 0 }); const gU = VP.gate([{ t: 'Q', kind: 'question', q: { q: 'Quelle est la capitale du Maroc ?', choices: ['Rabat', 'Fès'], ans: 0 } }], null);
ok(!cU.checked && gU.nonVerifies === 1 && gU.slides[0].q.verifie === 'non_verifie', 'question hors capacité → marquée « non vérifiée » (jamais présentée comme vérifiée)');
const g3 = VP.gate([{ t: 'Étude de f', say: 'Étudions f.' }, { t: 'Exercice', kind: 'exercice', say: 'Soit h(x) = 3x² − 12x + 7. Cherchons son minimum.' }, { t: 'Tangente', say: 'La tangente à f en 2.' }], dV);
ok(g3.slides.length === 2 && /exercice étranger/.test(g3.retraits[0]), 'exercice sur une autre fonction (h) dans une vidéo sur f → retiré');
const g4 = VP.gate([{ t: 'Intro', say: 'f' }, { t: 'Courbe', say: 'La courbe de f.', fig: { repere: { x: [-4, 6], y: [-7, 11] }, el: [{ id: 'c', t: 'courbe', pts: [[-2, 0.33], [0, -1], [0.9, -18], [1.1, 22], [2, 5]] }] } }], dV, { local: true });
ok(!g4.ok && /à travers la valeur interdite x = 1/.test(g4.bloquant[0]) && g4.slides[1].fig.el[0].f, 'courbe tracée à travers l’asymptote verticale → erreur bloquante, remplacée par la courbe calculée');
const g5 = VP.gate([{ t: 'A', say: 'x' }, { t: 'B', photo: 'cat portrait', say: 'f(2) = 5.', steps: ['$2 \\times 3 = 7$', '$f(2) = 5$'] }], dV);
ok(!g5.slides[1].photo && g5.slides[1].steps.length === 1 && g5.corrections.length === 2, 'photo décorative retirée (vidéo de maths) ; ligne de calcul fausse (2 × 3 = 7) retirée');
const g6 = VP.gate([{ t: 'A', say: 'x' }, { t: 'B', say: 'max', fig: { repere: { x: [-4, 6], y: [-7, 11] }, el: [{ id: 'm', t: 'point', x: 1 - Math.SQRT2, y: 3, label: 'max' }] } }], dV);
ok(Math.abs(g6.slides[1].fig.el[0].y - (2 - 2 * Math.SQRT2)) < 1e-9, 'coordonnées d’un point remarquable fausses → recalées sur la courbe');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
