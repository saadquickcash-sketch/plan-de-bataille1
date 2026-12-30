import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const R = process.argv[2] || new URL('../../', import.meta.url).pathname;
globalThis.BrioScene = require(R + 'brio-scene.js'); globalThis.BrioVPlan = require(R + 'brio-vplan.js'); globalThis.BrioSymbolic = require(R + 'brio-symbolic.js');
globalThis.BrioCognition = require(R + 'brio-cognition.js'); globalThis.BrioCore = require(R + 'brio-core.js'); const B = require(R + 'brio-reason.js');
const show = (t, r) => console.log(t, '\n   ', r ? r.plan.nodes.map(n => n.id + ' ' + n.kind + (n.target ? ':' + n.target : '') + ' → ' + r.results[n.id].status + ' | ' + String(r.results[n.id].text || '').slice(0, 90)).join('\n    ') + '\n    complete=' + r.complete + ' needsModel=' + r.needsModel + ' noeuds=' + r.plan.nodes.length : 'null');
// 1. physique : arrêt avant la fin
let r = await B.run('Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 2 N agit dans le sens du déplacement, un frottement de 10 N s\'oppose. Sa vitesse initiale est 3 m/s. 1) Calcule la vitesse finale. 2) Calcule son énergie cinétique finale.'); show('D1 physique arrêt', r);
// 2. racine double
r = await B.run('Soit f(x) = (x-0.123)^2. 1) Combien de solutions l\'équation f(x) = 0 admet-elle ?'); show('D2 racine double', r);
r = await B.run('Soit f(x) = x^2-2x+1. 1) Combien de solutions l\'équation f(x) = 0 admet-elle ?'); show('D2b x²−2x+1', r);
r = await B.run('Soit f(x) = x^3-3x+2. 1) Combien de solutions l\'équation f(x) = 0 admet-elle ?'); show('D2c x³−3x+2 (racine double en 1, simple en −2)', r);
// 3. budget
const qs = Array.from({ length: 20 }, (_, i) => `${i + 1}) Calcule f(${i + 1}) et f(${-(i + 1)}).`).join(' ');
r = await B.run('Soit f(x) = x^2 + 1. ' + qs); console.log('D3 budget : questions=', r.plan.questions.length, 'noeuds=', r.plan.nodes.length, 'complete=', r.complete, 'local=', !!B.localAnswer(r));
// 4. cache contextuel + Infinity
B.clearCache(); await B.run('Soit f(x) = x^2. 1) Calcule f(2). 2) Calcule f(3).'); r = await B.run('Soit g(x) = x^2. 1) Calcule g(2). 2) Calcule g(3).'); console.log('D4 cache : ', r.results.q1.text, '|', r.results.q2.text, '| cached', !!r.results.q1.cached);
B.clearCache(); await B.run('Soit f(x) = (x^2+1)/(x-1). 1) Donne les limites de f. 2) Calcule f(2).'); r = await B.run('Soit f(x) = (x^2+1)/(x-1). 1) Donne les limites de f. 2) Calcule f(2).'); console.log('D4 Infinity : ', JSON.stringify(r.results.q1.value, (k, v) => v === Infinity ? '+∞' : v === -Infinity ? '−∞' : v).slice(0, 200), 'cached', !!r.results.q1.cached);
// 5. tangente sans abscisse ; fonction constante ; objectifs ignorés
r = await B.run('Soit f(x) = x^2 + 1. 1) Donne l\'équation de la tangente à la courbe de f. 2) Calcule f(1).'); show('D5a tangente sans abscisse', r);
r = await B.run('Soit f(x) = 5. 1) Calcule f\'(x). 2) Dresse les variations de f.'); show('D5b constante', r);
r = await B.run('Soit f(x) = x^2 - 4x + 3. 1) Résous f(x) = 0 et calcule f(4). 2) Étudie la parité de f et calcule l\'intégrale de f entre 0 et 1.'); show('D5c objectifs secondaires', r);
// 6. trou
r = await B.run('Soit f(x) = (x^2-1)/(x-1). 1) Donne le domaine de f. 2) Calcule f(1). 3) Résous f(x) = 2.'); show('D6 trou', r);
// 7. statuts : vérificateur vide
r = await B.run('Soit f(x) = x^2 - 4. 1) Étudie le signe de f.'); show('D7 signe (vérif vide)', r);
r = await B.run('Résous l\'équation x^2 - 5x + 6 = 0 puis calcule f(2) pour f(x) = x^2.'); show('D7b equation', r);
