/* Brio Core — banc d'essai v1 dans la vraie page (Playwright). SIMULÉ : aucun modèle n'est appelé.
   Mesure : intention, stratégie, matière, valeur des réponses locales (corpus 122 cas + jeu de contrôle 40 cas),
   et, à demande identique, ce que v245 (Brio 2.0) et Brio Core envoient : appels IA, contexte, plafond de réponse. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const site = await start(8976); const b = await chromium.launch(); const pg = await page(b, 8976, { w: 900, h: 700, dpr: 1 });
await pg.addInitScript(() => { localStorage.setItem('brio_intel_v1', JSON.stringify({ ev: [{ key: 'pc:2', s: 0, src: 'exam', d: 1.6, t: Date.now() }, { key: 'pc:2', s: .2, src: 'qcm', d: 1, t: Date.now() }, { key: 'maths:9', s: .9, src: 'exam', d: 1.4, t: Date.now() }], recs: [] })); });
await pg.goto('http://localhost:8976/index.html'); await pg.waitForTimeout(1500);
const sets = { corpus: JSON.parse(fs.readFileSync(new URL('./bench/core-cases.json', import.meta.url), 'utf8')).cases, controle: JSON.parse(fs.readFileSync(new URL('./bench/core-holdout.json', import.meta.url), 'utf8')).cases };
const R = await pg.evaluate((sets) => { const C = window.BrioCore, B2 = window.__brio2, TUNE = { simple: 700, standard: 1600, complexe: 3000 }, out = {};
  for (const name in sets) { const S = out[name] = { n: 0, intent: [0, 0], strategy: [0, 0], subject: [0, 0], value: [0, 0], fails: [], local: 0, v245: { api: 0, ctx: 0, maxTok: 0 }, core: { api: 0, ctx: 0, maxTok: 0 }, byStrat: {} };
    sets[name].forEach(c => { const x = c.ctx || {}, d = C.route(c.text, { model: x.model || 'brio2', mode: x.mode || '', img: x.img || 0, doc: x.doc || '' }), e = c.expect, it = d.intent || {}; S.n++;
      const f = []; if (e.intent) { S.intent[1]++; if (it.intent === e.intent) S.intent[0]++; else f.push('intention ' + it.intent + ' ≠ ' + e.intent); }
      if (e.strategy) { S.strategy[1]++; if (d.strategy === e.strategy) S.strategy[0]++; else f.push('stratégie ' + d.strategy + ' ≠ ' + e.strategy); }
      if (e.subject) { S.subject[1]++; if (it.subject === e.subject) S.subject[0]++; else f.push('matière ' + it.subject + ' ≠ ' + e.subject); }
      if (e.strategy === 'LOCAL' && !e.symbolic) { S.value[1]++; const v = it.solved && it.solved.value; if ((e.value == null && it.solved && it.solved.error) || (v != null && e.value != null && Math.abs(v - e.value) <= 1e-4 * Math.max(1, Math.abs(e.value)))) S.value[0]++; else f.push('valeur ' + v + ' ≠ ' + e.value); }
      if (f.length) S.fails.push(c.id + ' : ' + f.join(' ; '));
      S.byStrat[d.strategy] = (S.byStrat[d.strategy] || 0) + 1; if (d.strategy === 'LOCAL') S.local++;
      if (d.strategy === 'CLASSIC') return;   /* comparaison à génération identique (Brio 2.0) */
      const conv = { msgs: [] }; window._pbCore = null; B2.retrieve(c.text); const b0 = B2.blocksFor(conv, c.text).join('\n'); S.v245.api++; S.v245.ctx += b0.length; S.v245.maxTok += x.mode === 'raison' ? 3600 : TUNE[B2.level(c.text)];
      if (d.strategy === 'LOCAL') return; window._pbCore = d; B2.retrieve(c.text); const b1 = B2.blocksFor({ msgs: [] }, c.text).join('\n'); S.core.api++; S.core.ctx += b1.length; S.core.maxTok += x.mode === 'raison' ? 3600 : d.budget.maxTokens; window._pbCore = null; }); }
  return out; }, sets);
const pct = a => a[1] ? Math.round(a[0] / a[1] * 1000) / 10 + ' % (' + a[0] + '/' + a[1] + ')' : '—';
for (const k in R) { const S = R[k]; console.log('\n=== ' + k + ' (' + S.n + ' cas)'); console.log('intention', pct(S.intent), '· stratégie', pct(S.strategy), '· matière', pct(S.subject), '· valeur des réponses locales', pct(S.value));
  console.log('répartition', JSON.stringify(S.byStrat), '· traités sans IA', S.local + '/' + S.n);
  console.log('v245 (Brio 2.0) : appels', S.v245.api, '· contexte ajouté', S.v245.ctx, 'car. · plafond de réponse', S.v245.maxTok, 'jetons');
  console.log('Brio Core      : appels', S.core.api, '· contexte ajouté', S.core.ctx, 'car. · plafond de réponse', S.core.maxTok, 'jetons');
  if (S.fails.length) console.log('échecs :\n  ' + S.fails.join('\n  ')); }
fs.mkdirSync(__OUT + 'v246', { recursive: true }); fs.writeFileSync(__OUT + 'v246/core-bench.json', JSON.stringify(R, null, 1));
await b.close(); site.close();
