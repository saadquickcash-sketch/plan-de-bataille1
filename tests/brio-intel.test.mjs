/* Brio Intelligence — moteur adaptatif : profils d'élèves SYNTHÉTIQUES, résultats reproductibles (Node, sans réseau) */
import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const store = {}; const listeners = {};
global.window = { localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  addEventListener: (n, f) => { (listeners[n] = listeners[n] || []).push(f); }, dispatchEvent: () => {}, CustomEvent: function (n, o) { this.type = n; this.detail = o && o.detail; } };
const R = new URL('..', import.meta.url).pathname; require(R + 'data.js'); require(R + 'examens-sciences.js');
window.PB_examAPI = { find: id => (window.PB_EXAMS || window.EXAMS_SCI || []).find(x => x.id === id) };
const I = require(R + 'brio-intel.js');
const fire = (n, d) => (listeners[n] || []).forEach(f => f({ detail: d }));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const Q = window.EDU_QUIZ, keyOf = (s, ch, j) => { let n = 0; for (let i = 0; i < Q[s].length; i++) if (Q[s][i].ch === ch && n++ === (j || 0)) return s + '#' + i; return null; };
const reset = () => { Object.keys(store).forEach(k => delete store[k]); };
/* --- élève A : bon en dérivation, en difficulté sur le travail et l'énergie cinétique --- */
reset();
for (let j = 0; j < 6; j++) fire('brio-qcm-answer', { key: keyOf('maths', 9, j % 3), ok: true });
for (let j = 0; j < 4; j++) fire('brio-qcm-answer', { key: keyOf('pc', 1, j % 2), ok: j === 0 });
for (let j = 0; j < 3; j++) fire('brio-qcm-answer', { key: keyOf('pc', 2, j), ok: false });
const ds = (window.PB_EXAMS || []).find(x => x.id === 'ds-pc-1'); ok(!!ds, 'sujet DS n°1 chargé pour les tests');
fire('pb-exam-graded', { id: 'ds-pc-1', items: [{ q: '1-2', p: .75, m: 2 }, { q: '1-1', p: 1.5, m: 1.5 }, { q: '0-1', p: 1, m: 1.5 }] });
store.errors = JSON.stringify([{ k: 'pc', ch: 'Devoir surveillé n°1 — Travail, énergie cinétique et énergie mécanique · Q2.3', er: ds.sections[1].questions[2].q, co: 'Erreur de signe : la voiture s’arrête, donc W(f) = −Ec(i) = −200 000 J.', done: false, t: Date.now(), fromExam: true }]);   /* entrée réelle du carnet (examens.html, addToCarnet) */
let D = I.diagnose(), M = D.map;
ok(M['maths:9'] && M['maths:9'].status === 'acquis', 'dérivation : acquis (' + Math.round(M['maths:9'].m * 100) + ' %)');
ok(M['pc:2'] && M['pc:2'].status === 'lacune', 'travail et énergie cinétique : lacune (' + Math.round(M['pc:2'].m * 100) + ' %, ' + M['pc:2'].n + ' preuves)');
ok(M['pc:2'].why.some(w => w.src === 'exam') && M['pc:2'].why.some(w => w.src === 'err'), 'diagnostic explicable : preuves listées (examen, carnet d’erreurs, QCM)');
ok(D.weak.length >= 2 && D.weak.every((c, i) => i === 0 || (1 - c.m) * c.conf <= (1 - D.weak[i - 1].m) * D.weak[i - 1].conf + 1e-9 || c.subj !== D.weak[i - 1].subj), 'lacunes classées par priorité (écart × confiance × coefficient) : ' + D.weak.map(c => c.key + ' ' + Math.round(c.m * 100) + ' %').join(', '));
const rec = I.recommend(); const rp = rec.find(r => r.key === 'pc:1'); ok(M['pc:1'].status === 'lacune' && rp && rec.filter(r => r.key === 'pc:1').length === 1 && !rec.some(r => r.key === 'pc:2'), 'prérequis en lacune : « Travail et puissance » est recommandé AVANT « Travail et énergie cinétique » (' + rec.map(r => r.title + ' — ' + r.why).join(' | ') + ')');
ok(rec.every(r => r.actions.some(a => a.k === 'lecon' && /revision\.html#lz-/.test(a.href)) && r.actions.some(a => a.k === 'qcm')), 'actions concrètes : lien vers la leçon exacte, QCM ciblé, exercice adapté');
const m0 = M['pc:1'].m; for (let j = 0; j < 4; j++) fire('brio-qcm-answer', { key: keyOf('pc', 1, j % 2), ok: true });
const h = I.history().find(r => r.key === 'pc:1'); ok(h && h.done && h.delta > 0, 'réévaluation après l’activité : recommandation close, maîtrise ' + Math.round(m0 * 100) + ' % → ' + Math.round(h.m1 * 100) + ' % (+' + h.delta + ' pts)');
const ctx = I.context('Comment calculer le travail de la force de freinage avec le théorème de l’énergie cinétique ?');
ok(/Travail et énergie cinétique/.test(ctx) && /Erreur de signe/.test(ctx) && ctx.length <= 900, 'contexte compact pour Brio 2.0 (' + ctx.length + ' car.) : chapitre de la question + erreur relevée');
/* --- règles de calcul --- */
reset(); const t0 = Date.now(); I.add({ key: 'maths:7', s: 1, src: 'qcm', d: 1, t: t0 }); const c1 = I.compute()['maths:7'].conf; for (let j = 0; j < 8; j++) I.add({ key: 'maths:7', s: 1, src: 'qcm', d: 1, t: t0 });
ok(I.compute()['maths:7'].conf > c1, 'la confiance croît avec le nombre de preuves');
reset(); for (let j = 0; j < 6; j++) I.add({ key: 'maths:7', s: 0, src: 'qcm', d: 1, t: Date.now() - 120 * 864e5 }); const old = I.compute()['maths:7'];
reset(); for (let j = 0; j < 6; j++) I.add({ key: 'maths:7', s: 0, src: 'qcm', d: 1, t: Date.now() }); const fresh = I.compute()['maths:7'];
ok(old.m > fresh.m && old.conf < fresh.conf, 'récence : des erreurs vieilles de 4 mois pèsent moins (' + Math.round(old.m * 100) + ' % contre ' + Math.round(fresh.m * 100) + ' %)');
reset(); I.add({ key: 'pc:3', s: 1, src: 'ai', d: 1 }); I.add({ key: 'pc:3', s: 0, src: 'exam', d: 1.6 });
ok(I.compute()['pc:3'].m < .5, 'fiabilité : une note d’examen l’emporte sur une estimation de l’IA');
reset(); ok(I.compute()['pc:2'] === undefined && I.context('limite') === '', 'aucune preuve : aucun niveau inventé, aucun contexte envoyé');
reset(); I.add({ key: 'maths:7', s: 0, src: 'qcm', d: 1 }); I.add({ key: 'maths:7', s: 0, src: 'qcm', d: 1 }); I.add({ key: 'maths:7', s: 0, src: 'qcm', d: 1 });
store.pb_profile = JSON.stringify({ pause: true }); ok(I.context('limite en +∞') === '', 'mémoire désactivée : rien n’est transmis à l’IA');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
