/* v254.1 — régressions trouvées pendant le correctif (Node, sans IA). Attendus écrits à la main. */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url);
globalThis.BrioScene = require('../brio-scene.js'); globalThis.BrioVPlan = require('../brio-vplan.js'); const C = require('../brio-cognition.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const reg = C.newRegistry('t'); C.register(reg, [{ type: 'fonction', symbol: 'f', expression: '(2x+1)/(x-1)', source: 'user' }]);
/* 1. une fonction usuelle nommée est un sujet propre */
['Montre la courbe de la fonction carré', 'Trace la fonction exponentielle', 'Étudie la fonction logarithme népérien', 'Trace la fonction sinus'].forEach(q => { const r = C.resolve(q, reg); ok(!r.refs.length && !r.ask, '« ' + q + ' » : pas rattachée à f de la conversation (' + r.kind + ')'); });
/* contrôle : les références restent résolues */
['Trace la tangente', 'Et la dérivée ?', 'Trace la courbe de cette fonction'].forEach(q => { const r = C.resolve(q, reg); ok(r.refs.length === 1, '« ' + q + ' » : toujours rattachée à f (' + r.kind + ')'); });
/* 2. agMathNormalize ne touche jamais l’intérieur des blocs de code */
const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8'), i = src.indexOf('/* v254.1 : les blocs de code'), j = src.indexOf('/* ---- 2e passe');
const agMathNormalize = new Function(src.slice(i, j) + '\nreturn agMathNormalize;')();   /* code de Brio (fichier du dépôt), pas du code produit par une IA */
const blk = '```brio-visual\n{"version":1,"kind":"plot","objects":[{"type":"function","id":"f","expr":"x^2"}],"alt":"\\\\frac{1}{2}"}\n```';
const out = agMathNormalize('Schéma :\n\n' + blk + '\n\nOn a \\frac{1}{2}\n\\[x^2\\]');
ok(out.indexOf(blk) >= 0, 'bloc ```brio-visual``` intact (avant : la ligne JSON était encadrée par $$ → figure « illisible »)');
ok(/\$\$On a \\frac\{1\}\{2\}\$\$/.test(out) && /\$\$x\^2\$\$/.test(out), 'hors bloc : normalisation des maths inchangée');
ok(agMathNormalize('a\n```js\nconst s = "\\\\[x\\\\]";\n```') === 'a\n```js\nconst s = "\\\\[x\\\\]";\n```', 'bloc de code JavaScript intact');
/* 3. « Régénérer » : la variable du message n’est plus écrasée par le bouton mémo */
ok(!/var mm=document\.createElement\('button'\)/.test(src) && /bar\.appendChild\(memoB\)/.test(src), 'bouton mémo renommé : « Régénérer » reste sur les réponses longues');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
