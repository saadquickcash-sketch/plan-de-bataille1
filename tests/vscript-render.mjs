/* Video Intelligence 2.0 — rendu RÉEL des scénarios pilotes par le moteur Brio (voix SIMULÉES : un son de 200 Hz)
   node tests/vscript-render.mjs derivee|tec|remediation [sortie.mp4] */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page, calls } from './harness/lib.mjs'; import fs from 'fs';
const WHICH = process.argv[2] || 'derivee', OUT = process.argv[3] || __OUT + 'v245/pilote-' + WHICH + '.mp4';
const site = await start(8960 + ['derivee', 'tec', 'remediation'].indexOf(WHICH)); const b = await chromium.launch(); const pg = await page(b, 8960 + ['derivee', 'tec', 'remediation'].indexOf(WHICH), { w: 1000, h: 900, dpr: 1 });
const errs = [], logs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (/\[Brio\]/.test(m.text())) logs.push(m.text()); });
await pg.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 }); window.PB_isPremium = () => true;
  window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true });
  localStorage.setItem('brio_notify_v1', JSON.stringify({ dismissed: Date.now(), autoAsk: Date.now() }));
  localStorage.setItem('errors', JSON.stringify([{ k: 'pc', ch: 'Devoir surveillé n°1 · Q2.3', er: 'Le conducteur freine et la voiture s’arrête. En appliquant le théorème de l’énergie cinétique, calculer le travail de la force de freinage.', co: 'Erreur de signe : W(f) = +200 000 J au lieu de −200 000 J (travail résistant).', done: false, t: Date.now() }]));
  localStorage.setItem('brio_intel_v1', JSON.stringify({ ev: [{ key: 'pc:2', s: .1, src: 'exam', d: 1.6, t: Date.now() }, { key: 'pc:2', s: 0, src: 'qcm', d: 1, t: Date.now() }, { key: 'pc:1', s: .3, src: 'qcm', d: 1, t: Date.now() }], recs: [] })); });
await pg.goto('http://localhost:' + (8960 + ['derivee', 'tec', 'remediation'].indexOf(WHICH)) + '/index.html'); await pg.waitForTimeout(1200);
const info = await pg.evaluate(async (W) => { await window.BrioVideo.load(); window.PB_isPremium = () => true; window.PB_rawAI = async () => ''; if (window.BrioVoice && BrioVoice.studioCast) await BrioVoice.studioCast();
  const VS = window.BrioVScript, sc = W === 'remediation' ? VS.remediation(window.BrioIntel.diagnose()) : VS.pilots[W]; window.__sc = sc;
  const el = document.createElement('div'); el.id = 'vf'; el.className = 'cp-msg ai bmedia'; el.style.cssText = 'max-width:900px;margin:10px auto'; document.body.prepend(el);
  const v = window.BrioVideo.scenarioCard(el, sc); return { ok: v.ok, errors: v.errors, warnings: v.warnings, stats: v.stats, titre: sc && sc.titre, perso: sc && sc.personnalise, scenes: sc && sc.scenes.map(s => s.role + ' · ' + s.titre) }; }, WHICH);
console.log('SCÉNARIO', JSON.stringify(info, null, 1));
await pg.waitForTimeout(500); const t0 = Date.now(); await pg.evaluate(() => document.querySelector('#vf .bm-btn').click());
let vid = false; for (let i = 0; i < 1200 && !vid; i++) { await pg.waitForTimeout(250); vid = await pg.evaluate(() => !!document.querySelector('#vf video')); }
console.log('MP4', vid, ((Date.now() - t0) / 1000).toFixed(1) + ' s');
if (vid) { const blob = await pg.evaluate(async () => { const v = document.querySelector('#vf video'); const bl = await (await fetch(v.src)).blob(); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.readAsDataURL(bl); }); }); fs.writeFileSync(OUT, Buffer.from(blob, 'base64')); }
const tl = await pg.evaluate(() => window.__brioLastTimeline); fs.writeFileSync(OUT.replace(/\.mp4$/, '-timeline.json'), JSON.stringify({ scenario: info, timeline: tl, voix: calls.length }, null, 1));
console.log('VOIX (requêtes simulées)', calls.length, '· erreurs JS', errs.length, errs.slice(0, 3).join(' | ')); console.log(logs.slice(0, 4).join('\n'));
await b.close(); site.close();
