/* v253 — INTÉGRITÉ DE PRODUCTION : imports, versions des ressources, cache PWA, anciens chemins d'exécution. Node, aucune dépendance. */
import fs from 'fs'; import path from 'path'; const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const ver = JSON.parse(fs.readFileSync(path.join(R, 'version.json'), 'utf8')).v, sw = fs.readFileSync(path.join(R, 'sw.js'), 'utf8'), html = fs.readdirSync(R).filter(f => f.endsWith('.html'));
ok(new RegExp("^var CACHE='pb-v" + ver + "';").test(sw), 'cache PWA pb-v' + ver + ' = version.json');
const assets = (sw.match(/var ASSETS=\[([^\]]*)\]/) || [, ''])[1].split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
const missingA = assets.filter(a => a !== './' && !fs.existsSync(path.join(R, a.replace(/^\.\//, '').split('?')[0]))); ok(missingA.length === 0, 'cache PWA : ' + assets.length + ' ressources, toutes présentes ' + missingA.join(' '));
let badRef = [], badVer = [], order = [], used = new Set();
for (const h of html) { const s = fs.readFileSync(path.join(R, h), 'utf8'), srcs = [...s.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]).filter(u => !/^(https?:)?\/\//.test(u));
  srcs.forEach(u => { const f = u.split('?')[0]; used.add(f); if (!fs.existsSync(path.join(R, f))) badRef.push(h + ' → ' + f); const v = (u.match(/[?&]v=(\d+)/) || [])[1]; if (v && v !== ver && !/^vendor\//.test(f)) badVer.push(h + ' → ' + u); });
  const ia = srcs.findIndex(u => /^app\.js/.test(u)); if (ia >= 0) ['brio-vplan.js', 'brio-scene.js', 'brio-router.js', 'brio-render.js'].forEach(dep => { const j = srcs.findIndex(u => u.startsWith(dep)); if (j < 0 || j > ia) order.push(h + ' : ' + dep + (j < 0 ? ' absent' : ' après app.js')); }); }
ok(badRef.length === 0, 'aucun script référencé manquant ' + badRef.slice(0, 4).join(' ; '));
ok(badVer.length === 0, 'toutes les ressources Brio versionnées en ?v=' + ver + ' (bibliothèques vendor/ à leur propre version) ' + badVer.slice(0, 4).join(' ; '));
ok(order.length === 0, 'pages du chat : moteurs (vplan, scène, routeur, rendu) chargés AVANT app.js ' + order.slice(0, 4).join(' ; '));
['brio-visual.js', 'brio-video.js'].forEach(f => used.add(f)); const brio = [...used].filter(f => /^brio-.*\.js$/.test(f)), notCached = brio.filter(f => !assets.includes(f)); ok(notCached.length === 0, 'moteurs Brio utilisés par les pages tous en cache hors ligne ' + notCached.join(' '));
const app = fs.readFileSync(path.join(R, 'app.js'), 'utf8'), d = {}; app.split('\n').forEach(l => { const m = /^function ([A-Za-z_$][\w$]*)\(/.exec(l); if (m) d[m[1]] = (d[m[1]] || 0) + 1; });
const dup = Object.keys(d).filter(k => d[k] > 1); ok(dup.length === 0, 'app.js : aucune fonction déclarée deux fois (ancien chemin mort qui masquerait une correction) ' + dup.join(' '));
ok(/BrioRouter\.decide/.test(app) && !/var _gx=agWantsPlot\(text\); if\(_gx\)/.test(app), 'chat : décision par le routeur unifié (l’ancien appel direct au traceur de courbe n’est plus actif)');
const router = fs.readFileSync(path.join(R, 'brio-router.js'), 'utf8'); ok(!/eval\(|new Function/.test(router), 'routeur : ni eval ni Function');
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
