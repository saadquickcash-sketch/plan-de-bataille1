import { chromium, start, page } from '/home/claude/gen/promo/lib.mjs';
const site = await start(8984); const b = await chromium.launch(); const pg = await page(b, 8984, { w: 390, h: 800, dpr: 1 });
const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await pg.goto('http://localhost:8984/index.html'); await pg.waitForTimeout(1500);
console.log(await pg.evaluate(async () => { const K = window.BrioKnowledge; let t = performance.now(); await K.ready(['maths']); const a = performance.now() - t; t = performance.now(); const r = K.searchLoaded('dérivée d un produit', { intent: 'cours' }); const s1 = performance.now() - t; t = performance.now(); await K.ready(); const all = performance.now() - t; t = performance.now(); K.searchLoaded('théorème de l énergie cinétique', { intent: 'cours' }); const s2 = performance.now() - t;
  return 'CPU ×4 (téléphone simulé) — maths seul : ' + a.toFixed(0) + ' ms ; recherche : ' + s1.toFixed(1) + ' ms ; 7 autres matières : ' + all.toFixed(0) + ' ms ; recherche toutes matières : ' + s2.toFixed(1) + ' ms'; }));
await b.close(); site.close();
