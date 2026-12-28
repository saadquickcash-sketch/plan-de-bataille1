/* Brio Intelligence — test « hors corpus » : le vérificateur relit les corrigés DÉJÀ présents dans Brio (textes non écrits pour le test).
   Toute alerte est soit une vraie erreur du contenu, soit une fausse alerte du vérificateur : chaque cas est listé pour relecture. */
import fs from 'fs'; import vm from 'vm'; import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const V = require('../brio-verify.js'); const R = new URL('..', import.meta.url).pathname;
const ctx = { window: {}, console }; ctx.window.window = ctx.window; vm.createContext(ctx);
const files = ['examens-sciences.js', 'exos_maths.js', 'exos_pc.js', 'controles-maths.js', 'controles-pc.js', 'data.js'];
for (const f of files) { try { vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('(chargement partiel de ' + f + ' : ' + e.message.slice(0, 60) + ')'); } }
const texts = []; const seen = new Set();
(function walk(o, d) { if (d > 9 || o == null) return; if (typeof o === 'string') { if (/[=≈]/.test(o) && /\d/.test(o) && !seen.has(o)) { seen.add(o); texts.push(o.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')); } return; }
  if (typeof o === 'object') { if (seen.has(o)) return; seen.add(o); for (const k of Object.keys(o)) { try { walk(o[k], d + 1); } catch (e) {} } } })(ctx.window, 0);
let eqs = 0, checked = 0; const flags = [];
texts.forEach(t => { eqs += (t.match(/[=≈]/g) || []).length; const r = V.check(t); r.forEach(x => flags.push({ x, t: t.slice(0, 160) })); });
console.log('Textes relus : ' + texts.length + ' · signes « = » ou « ≈ » : ' + eqs + ' · alertes : ' + flags.length);
flags.slice(0, 40).forEach(f => console.log(' - ' + f.x.expr + ' = ' + f.x.shown + ' (texte : ' + f.x.given + ')  ⟵  « ' + f.t.replace(/\s+/g, ' ') + ' »'));
fs.writeFileSync('/tmp/verify-site-flags.json', JSON.stringify(flags, null, 1));
/* comparaison avec l'ancien vérificateur (app.js de la version précédente, si fourni : node … /chemin/app.js) */
if (process.argv[2]) { const app = fs.readFileSync(process.argv[2], 'utf8'); const i0 = app.indexOf('function agEvalNum('), i1 = app.indexOf('/* Normalise les maths pour un rendu fiable');
  const OLD = new Function(app.slice(i0, i1) + '; return agVerifyArithmetic;')(); let n = 0; texts.forEach(t => { if (/🔎/.test(OLD(t))) n++; });
  console.log('AVANT (ancien vérificateur) : textes signalés à tort ou à raison : ' + n + ' / ' + texts.length + ' · APRÈS : ' + new Set(flags.map(f => f.t)).size); }
