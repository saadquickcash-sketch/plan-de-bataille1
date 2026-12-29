/* Brio Knowledge — graphe pédagogique : chaque relation rédigée à la main (tools/graph-spec.json) doit être JUSTIFIÉE
   par un passage du cours qui cite les deux notions ; sinon elle est marquée « non justifiée » et Brio ne l'utilise pas.
     node tools/graph-build.mjs   → knowledge/graph-v1.json */
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname, spec = JSON.parse(fs.readFileSync(R + 'tools/graph-spec.json', 'utf8'));
const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
const units = []; for (const s of ['maths', 'pc']) JSON.parse(fs.readFileSync(R + 'knowledge/kb-' + s + '.json', 'utf8')).units.forEach(u => { if (['qcm', 'examen'].indexOf(u.k) < 0) units.push(Object.assign({ _t: nrm(u.t + ' ' + u.x + ' ' + (u.cor || '')) }, u)); });
const N = {}; spec.nodes.forEach(n => N[n.id] = n);
const has = (u, n) => n.kw.some(k => u._t.indexOf(nrm(k)) >= 0);
const PREF = { definition: 5, propriete: 5, intuition: 4, cours: 4, exemple: 3, piege: 3, fiche: 2, flashcard: 2, exercice: 1, serie: 1, intro: 2 };
const edges = spec.edges.map(([a, rel, b]) => { const A = N[a], B = N[b]; if (!A || !B) throw new Error('nœud inconnu ' + a + ' / ' + b);
  const ok = units.filter(u => has(u, A) && has(u, B) && ((u.s + ':' + u.c) === A.ch || (u.s + ':' + u.c) === B.ch));
  ok.sort((x, y) => (PREF[y.k] || 0) - (PREF[x.k] || 0) || x.x.length - y.x.length);
  const j = ok[0]; return { from: a, rel, to: b, status: j ? 'justifie' : 'non_justifie', justif: j ? j.id : null, extrait: j ? j.x.replace(/\s+/g, ' ').slice(0, 160) : null, supports: ok.length }; });
const out = { v: 1, built: new Date().toISOString().slice(0, 10), nodes: spec.nodes.map(n => ({ id: n.id, label: n.label, ch: n.ch, type: n.type })), edges };
fs.writeFileSync(R + 'knowledge/graph-v1.json', JSON.stringify(out, null, 1));
edges.forEach(e => console.log((e.status === 'justifie' ? '✓' : '✗') + ' ' + e.from + ' —' + e.rel + '→ ' + e.to + (e.justif ? '  [' + e.justif + ', ' + e.supports + ' passages]' : '')));
console.log(edges.filter(e => e.status === 'justifie').length + '/' + edges.length + ' relations justifiées par le cours');
