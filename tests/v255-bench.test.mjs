/* v255 — banc comparatif, côté v255 : les 6 problèmes inédits de tests/bench/v255-score.js dans la VRAIE page (IA SIMULÉE quand elle est appelée).
   Compare avec les mesures RÉELLES de la v254.1 en production (work/v255/prod-bench.json, si présent). Écrit work/v255/bench-v255.json.
   Attendus : calculés à la main (fichier de banc), notés par le MÊME code que la production. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs'; import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const SC = require('./bench/v255-score.js');
const TO = +process.env.TEST_TIMEOUT_MS || 300000; const killer = setTimeout(() => { console.log('FAIL délai global dépassé'); process.exit(1); }, TO);
const PORT = +(process.argv[2] || 8972), site = await start(PORT); const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const pg = await page(b, PORT, { w: 1100, h: 900, dpr: 1 }); const calls = []; const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.route(/puter\.com|pollinations\.ai/, r => r.abort());
await pg.route('**/api/chat', async r => { const body = r.request().postData() || '{}'; const j = JSON.parse(body); const u = (j.messages || []).filter(m => m.role === 'user').map(m => String(m.content)).slice(-1)[0] || '';
  if (/titre court/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Titre' }) });
  calls.push({ req: body.length, sys: (j.messages || []).filter(m => m.role === 'system').map(m => String(m.content)).join('\n') });
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Le travail des frottements vaut $W(\\vec f) = 22$ J : ces données sont incohérentes, car la vitesse dépasse celle d’une chute sans frottement.', fin: 'stop' }) }); });
await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); });
await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForTimeout(900); await pg.evaluate(() => { window.PB_isPremium = () => true; window.PB_openTutor(); }); await pg.waitForTimeout(300);
const idle = async () => { await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur'), null, { timeout: 40000 }).catch(() => {}); };
const out = [];
for (const id of Object.keys(SC.PROBLEMS)) { const P = SC.PROBLEMS[id]; await idle(); await pg.evaluate(() => document.getElementById('cfNew').click()); await pg.waitForTimeout(400);
  const n0 = calls.length, t0 = Date.now(); await pg.evaluate(q => window.PB_ASK(q), P.text);
  await pg.waitForFunction(q => { const L = JSON.parse(localStorage.getItem('pb_convos') || '[]'); const c = L.find(x => x.msgs && x.msgs.some(m => m.content === q)); return c && c.msgs.some(m => m.role === 'assistant'); }, P.text, { timeout: 40000 }).catch(() => {});
  const ms = Date.now() - t0; await idle();
  const md = await pg.evaluate(q => { const L = JSON.parse(localStorage.getItem('pb_convos') || '[]'); const c = L.find(x => x.msgs && x.msgs.some(m => m.content === q)); return c ? String((c.msgs.filter(m => m.role === 'assistant').pop() || {}).content || '') : ''; }, P.text);
  const steps = await pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent); const m = ms[ms.length - 1]; return m ? m.querySelectorAll('.brio-trace li').length : 0; });
  const s = SC.score(id, md), cs = calls.slice(n0); out.push({ id, model: 'v255', ms, calls: cs.length, req: cs.reduce((a, x) => a + x.req, 0), resp: md.length, found: s.found.length, total: s.total, miss: s.miss, wrong: s.wrong, verified: (md.match(/✓ Vérifié/g) || []).length, steps });
  console.log(id, JSON.stringify(out[out.length - 1])); }
fs.mkdirSync(__OUT + 'v255', { recursive: true }); fs.writeFileSync(__OUT + 'v255/bench-v255.json', JSON.stringify(out, null, 1));
const by = id => out.find(x => x.id === id);
ok(['B1', 'B2', 'B3', 'B4', 'B6'].every(id => by(id).calls === 0 && by(id).found === by(id).total && !by(id).wrong.length), 'v255 : B1, B2, B3, B4, B6 entièrement justes SANS appel IA (' + ['B1', 'B2', 'B3', 'B4', 'B6'].map(id => by(id).found + '/' + by(id).total).join(' ') + ')');
ok(by('B5').calls === 1 && /DONNÉES INCOHÉRENTES/.test(calls[calls.length - 1].sys), 'v255 : B5 (données incohérentes) → 1 appel, l’incohérence est imposée au modèle');
ok(out.filter(x => x.id !== 'B5').every(x => x.verified >= 2 && x.steps >= 4), 'v255 : chaque réponse locale porte ses vérifications et ses étapes réelles');
let prod = null; try { prod = JSON.parse(fs.readFileSync(new URL('./bench/v255-prod-v2541.json', import.meta.url), 'utf8')); } catch (_) {}
if (prod) { const sum = (L, k) => L.reduce((a, x) => a + x[k], 0), B2 = prod.runs.filter(x => x.model === 'brio2'), CL = prod.runs.filter(x => x.model === 'classic');
  const R5 = L => L.filter(x => x.id !== 'B5');   /* B5 : la réponse de la v255 dépend du modèle réel (non mesurable avant déploiement) → exclue de l'exactitude comparée */
  const tab = { perimetre: 'exactitude sur B1, B2, B3, B4, B6 (B5 exclu : réponse du modèle simulée pour la v255) ; appels, tokens et latence sur les 6 problèmes', classic: { exact: sum(R5(CL), 'found') + '/' + sum(R5(CL), 'total'), calls: sum(CL, 'calls'), tokensReq: Math.round(sum(CL, 'req') / 4), ms: Math.round(sum(CL, 'ms') / CL.length) }, v2541: { exact: sum(R5(B2), 'found') + '/' + sum(R5(B2), 'total'), calls: sum(B2, 'calls'), tokensReq: Math.round(sum(B2, 'req') / 4), ms: Math.round(sum(B2, 'ms') / B2.length) }, v255: { exact: sum(R5(out), 'found') + '/' + sum(R5(out), 'total'), calls: sum(out, 'calls'), tokensReq: Math.round(sum(out, 'req') / 4), ms: Math.round(sum(out, 'ms') / out.length) } };
  fs.writeFileSync(__OUT + 'v255/bench-compare.json', JSON.stringify(tab, null, 1)); console.log('COMPARE', JSON.stringify(tab));
  ok(sum(R5(out), 'found') >= sum(R5(B2), 'found') && sum(out, 'calls') < sum(B2, 'calls'), 'v255 ≥ v254.1 en exactitude, avec moins d’appels IA'); }
ok(!errs.length, 'aucune erreur JavaScript ' + errs.join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); clearTimeout(killer); await b.close(); site.close && site.close(); process.exit(fail ? 1 : 0);
