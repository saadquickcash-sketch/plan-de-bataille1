/* Brio Knowledge — tests unitaires (Node, sans réseau) sur le VRAI index (knowledge/*.json) */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
const K = require('../brio-knowledge.js'); const R = new URL('..', import.meta.url).pathname;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const man = JSON.parse(fs.readFileSync(R + 'knowledge/manifest.json', 'utf8')); const all = [];
for (const s of Object.keys(man.shards)) { const d = JSON.parse(fs.readFileSync(R + 'knowledge/kb-' + s + '.json', 'utf8')); K._set(s, d); all.push(...d.units); }
ok(Object.keys(man.shards).length === 8 && all.length > 2500, 'index : 8 matières, ' + all.length + ' unités documentaires');
const ids = new Set(all.map(u => u.id)); ok(ids.size === all.length, 'identifiants uniques et stables (matière:chapitre:type:empreinte)');
ok(all.every(u => u.s && u.k && u.x && u.h && u.st && u.l && u.v && u.src), 'chaque unité : matière, type, texte, lien interne, statut, langue, version, provenance');
ok(all.filter(u => u.k === 'examen' && u.st === 'officiel').every(u => u.cst === 'officiel' || u.cst === 'propose'), 'examens officiels : énoncé « officiel », corrigé « officiel » ou « proposé » (jamais confondus)');
ok(all.filter(u => u.k === 'exercice' && u.src === 'revision').filter(u => u.cor).length >= 20, 'exercices du cours reliés à leur correction (structure conservée)');
ok(all.some(u => u.s === 'maths' && u.c === 3 && u.k === 'definition' && /α·GA\u20d7 \+ β·GB\u20d7 = 0\u20d7/.test(u.x)), 'notation conservée à l’extraction : α·GA⃗ + β·GB⃗ = 0⃗ reste une égalité de VECTEURS (défaut trouvé en relisant une réponse)');
/* normalisation */
ok(K.tokens('Dérivées des fonctions').join() === 'derive,fonction', 'français : accents, pluriels, mots vides');
ok(K.tokens('المشتقة').join() === 'مشتقه' && K.tokens('الطاقةُ الحركيّة').join() === 'طاقه,حركيه', 'arabe : article, tachkil, tā’ marbūṭa normalisés');
ok(K.tokens('x² et √x').indexOf('x^2') >= 0 && K.tokens('x² et √x').indexOf('racine') >= 0, 'notations : x² → x^2, √ → racine (le signe et l’exposant restent)');
const S = (q, o) => K.searchLoaded(q, Object.assign({ k: 5, intent: 'cours' }, o || {}));
let r = S('définition du nombre dérivé'); ok(r.status === 'ok' && r.results[0].chapter === 'maths:9' && r.results[0].kind === 'definition', 'BM25 : « définition du nombre dérivé » → définition du chapitre Dérivation en tête');
ok(['score', 'rel', 'text', 'link', 'statut', 'source', 'version', 'chapterTitle'].every(f => r.results[0][f] != null), 'contrat de résultat : score, pertinence, contenu, lien, statut, provenance, version');
r = S('المشتقة'); ok(r.results.slice(0, 3).some(x => x.chapter === 'maths:9'), 'arabe → cours de maths en français (synonymes bilingues)');
r = S('barycentr de deu points'); ok(r.results[0] && r.results[0].chapter === 'maths:3', 'fautes de frappe : correspondance approchée');
r = S('rotation'); ok(r.status === 'ambigu' && r.interpretations.length >= 2 && new Set(r.interpretations.map(i => i.subject)).size >= 2, 'recherche ambiguë → plusieurs interprétations (maths / physique)');
r = S('rotation', { subject: 'pc' }); ok(r.status === 'ok' && r.results[0].subject === 'pc', 'avec la matière du routeur, l’ambiguïté est levée');
r = S('recette du couscous aux sept légumes'); ok(r.status === 'faible' || r.status === 'vide', 'hors programme → « faible » : pas de fausse source');
r = S('travail du poids', { only: ['pc'] }); ok(r.results.every(x => x.subject === 'pc'), 'filtre strict par matière (only)');
r = S('exercice sur le théorème de l’énergie cinétique', { intent: 'exercices' }); ok(['exercice', 'serie', 'examen'].indexOf(r.results[0].kind) >= 0, 'reclassement selon l’intention : un exercice en tête quand l’élève veut s’entraîner');
const r2 = S('produit scalaire'); const tx = r2.results.map(x => x.text.slice(0, 60)); ok(new Set(tx).size === tx.length, 'déduplication : aucun passage répété');
/* graphe */
const g = JSON.parse(fs.readFileSync(R + 'knowledge/graph-v1.json', 'utf8')); K._graph(g); const G = await K.graph();
ok(g.edges.filter(e => e.status === 'justifie').every(e => ids.has(e.justif)), 'graphe : chaque relation utilisée est justifiée par une unité RÉELLE de l’index');
const pre = await K.prereqs('maths:9'), pn = await K.prereqs('nb_derive'); ok(pre.some(p => p.node.id === 'limite' && p.node.ch === 'maths:7') && pn.some(p => p.node.id === 'taux'), 'prérequis : chapitre Dérivation → Limites (autre chapitre) ; nombre dérivé → taux d’accroissement');
ok(!G.ok.some(e => e.status !== 'justifie'), 'relations non justifiées jamais utilisées (' + g.edges.filter(e => e.status !== 'justifie').length + ' écartée(s))');
const intel = { compute: () => ({ 'maths:7': { m: .3, status: 'lacune' }, 'pc:1': { m: .9, status: 'acquis' } }) };
const wp = await K.weakPrereqs('maths:9', intel); ok(wp.length === 1 && wp[0].id === 'limite' && wp[0].mastery === 30, 'prérequis fragiles = maîtrise MESURÉE faible ; « inconnu » n’est pas présenté comme une lacune');
const wp2 = await K.weakPrereqs('pc:2', intel); ok(wp2.length === 0, 'prérequis acquis (travail, 90 %) → rien à signaler');
const src = fs.readFileSync(R + 'brio-knowledge.js', 'utf8'); ok(!/\beval\s*\(|new Function/.test(src), 'aucun eval');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
