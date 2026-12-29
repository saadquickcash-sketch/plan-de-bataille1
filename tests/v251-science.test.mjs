/* v251 — Scientific Video Engine : modèle scientifique, planificateur conditionnel, tableau universel, physique, contrôle de la narration et de la couverture. Node, sans IA. */
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
globalThis.BrioVerify = require('../brio-verify.js'); globalThis.BrioVScript = require('../brio-vscript.js'); globalThis.BrioSymbolic = require('../brio-symbolic.js'); const VP = require('../brio-vplan.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const run = q => { const d = VP.intent(q, []).dossier, p = VP.plan(d), v = p ? VP.validatePlan(p, d) : null; return { d, p, v, say: v ? v.slides.map(s => s.say || '').join(' ') : '' }; };
const has = (t, re) => re.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
/* 1. f : deux extremums */
let R = run('Étude de f(x) = (x² + 1)/(x − 1) en vidéo'); let V = R.p.vspec;
ok(R.v.ok && V.extrema.length === 2 && V.extrema[0].kind === 'max' && V.extrema[1].kind === 'min' && R.p.model.props.extremums === 2, '1. f(x) = (x²+1)/(x−1) : deux extremums (max puis min), scénario validé');
ok(V.breakpoints.map(b => b.x).join(' | ') === '−∞ | 1 − √2 | 1 | 1 + √2 | +∞' && V.values.map(v => v.val != null ? v.val : v.gauche + '‖' + v.droite).join(' | ') === '−∞ | 2−2√2 | −∞‖+∞ | 2+2√2 | +∞' && V.arrows.join(',') === '1,-1,-1,1', 'tableau universel : chaque valeur sous SA colonne, −∞ ‖ +∞ en 1, 4 flèches (la dernière croissante) — défaut de production corrigé');
ok(VP.vspecCheck(V).length === 0, 'tableau : contrôle de cohérence (une flèche et un signe par intervalle, extremums = changements de sens)');
/* 2. g : aucun extremum, deux branches croissantes */
R = run('Étude de g(x) = (x² − 4)/(x − 1) en vidéo'); const pg = R.p.model.props;
ok(R.v.ok && pg.extremums === 0 && pg.monotone === '+' && R.p.vspec.arrows.join(',') === '1,1', '2. g(x) = (x²−4)/(x−1) : aucun extremum, croissante sur chaque intervalle');
ok(!has(R.say, /(maximum|minimum) local(?! et)/) || has(R.say, /aucun extremum/), 'g : la narration n’annonce AUCUN extremum (défaut de production corrigé)');
ok(!has(R.say.replace(/aucun[^.]*\./g, ''), /pente[^.]*(negative|nulle)|s.annule au sommet/), 'g : la narration ne parle plus de pente négative ou nulle');
ok(R.p.model.facts.some(f => f.id === 'dc') && R.v.slides.some(s => (s.steps || []).some(e => /g'\(x\) = 1 \+ \\dfrac\{3\}\{\(x - 1\)\^\{2\}\}/.test(e))), 'g′(x) = 1 + 3/(x − 1)² écrit et utilisé pour conclure g′ > 0');
const tg = R.v.slides.find(s => /tangente/i.test(s.t)), Wg = R.p.study.win, mv = tg.fig.act.filter(a => a.cible === 'M' && a.fait === 'anime'); ok(mv.every(a => { const y = R.p.study.f(a.a); return y > Wg.y[0] && y < Wg.y[1] && a.a > 1; }), 'g : le point de tangence reste dans le repère et sur sa branche (défaut de production corrigé)');
/* 3. h : discontinuité amovible */
R = run('Étude de h(x) = (x² − 1)/(x − 1) en vidéo'); const ph = R.p.model.props;
ok(R.v.ok && ph.trous.join() === '1' && !ph.poles.length && R.p.vspec.discontinuities[0].type === 'amovible', '3. h(x) = (x²−1)/(x−1) : discontinuité amovible en 1, AUCUN pôle');
ok(!R.v.slides.some(s => (s.fig && s.fig.el || []).some(e => e.t === 'asymptote' && e.x === 1)) && R.v.slides.some(s => (s.fig && s.fig.el || []).some(e => e.ouvert)) && !has(R.say, /est donc une asymptote verticale/), 'h : cercle ouvert, pas d’asymptote verticale inventée');
ok(R.p.facts.some(f => f.id === 'trou0' && /= 2/.test(f.tex)) && R.v.slides.some(s => /trou, pas une asymptote/.test(s.t)), 'h : limite en 1 = 2 (fait exact) et scène « Un trou, pas une asymptote » conservée par le contrôle (défaut trouvé au rendu : « lim h(x) = 2 » pris pour une autre fonction)');
/* 4. x³ : dérivée nulle sans extremum */
R = run('Étude de p(x) = x³ en vidéo');
ok(R.v.ok && R.p.model.props.extremums === 0 && R.p.model.props.racineDouble && R.p.vspec.zeros.length === 1 && has(R.say, /pas un extremum|n.est pas un extremum/), '4. p(x) = x³ : p′(0) = 0 mais AUCUN extremum (dit explicitement)');
/* 5. minimum −5 */
const c5 = VP.checkQuestion({ q: 'Quel est le minimum de h(x) = 3x² − 12x + 7 ?', choices: ['1', '−5', '7', '2'], ans: 0 }); ok(c5.expected === -5 && c5.correctIndex === 1, '5. h(x) = 3x² − 12x + 7 : minimum −5 en x = 2');
/* 6. physique de référence */
const TXT = 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice horizontale constante de 10 N agit dans le sens du déplacement. Une force de frottement constante de 2 N agit dans le sens opposé. La vitesse initiale est de 3 m/s. Fais une vidéo approfondie avec le bilan des forces, une simulation, l’application numérique et un exercice.';
R = run(TXT); const F = id => R.p.facts.find(f => f.id === id).valeur;
ok(R.d.type === 'physique_tec' && F('Ec0') === 9 && F('W0') === 40 && F('W1') === -8 && F('WP') === 0 && F('WR') === 0 && F('dEc') === 32 && F('Ecf') === 41 && Math.abs(F('vf') - Math.sqrt(41)) < 1e-12, '6. physique : Ec,i = 9 J ; W = 40 J ; W(f) = −8 J ; W(P) = W(R) = 0 ; ΔEc = 32 J ; Ec,f = 41 J ; v = √41 ≈ 6,40 m/s');
ok(R.v.ok && R.v.slides.some(s => s.composition === 'forces') && R.v.slides.some(s => s.composition === 'simulation') && R.v.slides.some(s => s.q) && R.v.gate.couverture.manquants.length === 0, 'couverture : bilan des forces, simulation, application numérique, exercice — tous présents');
ok(R.v.slides.some(s => (s.steps || []).some(e => /\\sqrt\{41\} \\approx 6\{,\}4/.test(e))), 'résultat final exact : v = √41 ≈ 6,40 m/s');
ok(!R.p.model.givens.some(g => g.id === 'g') && /Sans la valeur de g/.test(R.v.slides.find(s => s.composition === 'forces').say), 'g non fourni → jamais supposé ; poids et réaction sans valeur numérique');
const sim = R.v.slides.find(s => s.composition === 'simulation'); ok(/paramètre de l’animation est la distance/.test(sim.say) && sim.fig.el.some(e => e.t === 'valeur' && /sqrt\(9\+8\*x\)/.test(e.f)), 'simulation : Ec(x) = 9 + 8x, v(x) = √(2Ec/m) calculés localement ; paramètre = distance (annoncé)');
const qq = R.v.slides.find(s => s.q); const cq = VP.checkQuestion(qq.q, R.d); ok(cq.checked && cq.ok && cq.kind === 'physique', 'exercice : variante calculée INDÉPENDAMMENT par le modèle, QCM vérifié (' + qq.q.choices[qq.q.ans] + ')');
ok(R.p.model.assumptions.length >= 3 && R.p.model.laws.some(l => /cos/.test(l)) && R.p.facts.every(f => f.statut === 'verifie' && f.unite), 'modèle physique explicite : hypothèses, lois, chaque fait avec unité et statut « vérifié »');
/* 7. variante : travail total négatif → faisabilité */
R = run('Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s’oppose au mouvement. Vitesse initiale 3 m/s. Vidéo.');
ok(R.v.ok && F('dEc') === -32 && Math.abs(F('stop') - 1.125) < 1e-12 && F('vf') === 0 && R.v.slides.some(s => /s’arrête/.test(s.t)), '7. variante ΣW < 0 : déplacement de 4 m impossible détecté, arrêt à 1,125 m (aucune racine d’un nombre négatif)');
ok(VP.checkQuestion(R.v.slides.find(s => s.q).q, R.d).ok, 'variante : l’exercice proposé est faisable et vérifié');
ok(VP.intent('Un solide de 2 kg glisse sur un plan incliné de 30° sur 4 m, frottement de 2 N, vitesse initiale 3 m/s. Vidéo.', []).ask, 'plan incliné sans g → Brio demande g au lieu de le supposer');
/* 8. référence au message précédent (physique) + format hérité */
const H = [{ role: 'user', content: TXT.replace('Fais une vidéo approfondie avec le bilan des forces, une simulation, l’application numérique et un exercice.', 'Je veux la réponse en format vertical.') }, { role: 'assistant', content: 'Voici la solution…' }];
const d8 = VP.intent('Fais-en une vidéo approfondie', H).dossier; ok(d8 && d8.type === 'physique_tec' && d8.refs.length && d8.format.ratio === '9:16' && d8.format.source === 'conversation', '8. « Fais-en une vidéo » → problème physique du message précédent ; format vertical écrit plus tôt TRANSMIS (défaut de production corrigé)');
/* 9. non scientifique : moteur général préservé */
const d9 = VP.intent('Fais une vidéo sur les causes de la Première Guerre mondiale', []).dossier; ok(d9.type === 'notion' && VP.plan(d9) === null, '9. notion d’histoire : pas de planificateur scientifique, chemin général conservé');
/* narrations contradictoires volontaires */
const pf = VP.fnModel('(x^2-4)/(x-1)').props; const bad = VP.claimsCheck('La fonction atteint un maximum local en 2. Puis la pente devient négative.', pf);
ok(bad.length === 2, 'narration piégée sur g (« maximum local », « pente négative ») → 2 contradictions détectées');
ok(VP.claimsCheck('La fonction n’a aucun extremum local.', pf).length === 0 && VP.claimsCheck('La droite x = 1 est une asymptote verticale.', VP.fnModel('(x^2-1)/(x-1)').props).length === 1, 'négation comprise (« aucun extremum ») ; asymptote verticale inventée pour h détectée');
const dh = VP.intent('Étude de g(x) = (x² − 4)/(x − 1) en vidéo', []).dossier; const gAI = VP.gate([{ t: 'g', say: 'Étudions g.' }, { t: 'Variations', say: 'g est croissante. Elle atteint un maximum en 0. Elle décroît ensuite.' }], dh);
ok(gAI.slides[1].say === 'g est croissante.' && gAI.corrections.length === 2, 'scénario IA contradictoire : les 2 phrases fausses sont retirées AVANT la voix, le reste est gardé');
const dP = VP.intent(TXT, []).dossier, gP = VP.gate([{ t: 'A', say: 'Le solide arrive à 5 mètres par seconde.' }], dP, { local: true }); ok(!gP.ok && /5 mètres par seconde/.test(gP.bloquant[0]), 'narration physique avec une vitesse fausse (5 m/s) → bloquante');
/* contrôle de couverture */
const cov = VP.coverage('vidéo approfondie avec bilan des forces, simulation et exercice', [{ t: 'Intro', say: 'Bonjour' }, { t: 'Forces', composition: 'forces' }]); ok(cov.manquants.join() === 'simulation,exercice', 'couverture : objectifs absents identifiés (simulation, exercice) avant la voix');
/* tableau universel : faux tableau rejeté */
const Vx = JSON.parse(JSON.stringify(run('Étude de f(x) = (x² + 1)/(x − 1) en vidéo').p.vspec)); Vx.arrows.pop(); ok(VP.vspecCheck(Vx).length > 0, 'tableau incomplet (flèche manquante) → refusé');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
