/* Brio Knowledge dans le tuteur (vraie page, serveur IA SIMULÉ) : réponse documentaire sans IA, sources du nouvel index
   envoyées au modèle et rendues cliquables, outils non répertoriés refusés, rien de personnel vers les services gratuits. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs';
const site = await start(8983); const b = await chromium.launch(); const pg = await page(b, 8983, { w: 1100, h: 900, dpr: 1 });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const errs = []; pg.on('pageerror', e => errs.push(e.message));
const reqs = []; let script = [];
await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'); reqs.push(body); const rep = script.shift() || 'Réponse.'; await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep }) }); });
await pg.addInitScript(() => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true });
  localStorage.setItem('brio_notify_v1', JSON.stringify({ dismissed: Date.now(), autoAsk: Date.now() })); });
await pg.goto('http://localhost:8983/index.html'); await pg.waitForTimeout(1200);
await pg.evaluate(() => { window.PB_isPremium = () => false; window.__inc = 0; window.PB_quota = { check: () => ({ allowed: true }), inc: () => { window.__inc++; } }; });
await pg.evaluate(() => window.PB_ASK && window.PB_ASK('')); await pg.waitForTimeout(1000);
const lastAI = () => pg.evaluate(() => { const ms = document.querySelectorAll('.cp-msg.ai, .cf-msg.ai'); return ms.length ? ms[ms.length - 1].innerText : ''; });
const syst = r => (r && r.messages || []).filter(m => m.role === 'system').map(m => m.content).join('\n');
/* 1 — définition demandée telle quelle : extrait du cours, aucune IA, aucun quota */
await pg.evaluate(() => window.PB_ASK('C’est quoi le barycentre ?')); await pg.waitForFunction(() => /Extrait du cours Brio/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {});
let t = await lastAI();
ok(reqs.length === 0 && /Définition/.test(t) && /barycentre/i.test(t) && /Extrait du cours Brio, sans IA/.test(t), 'définition → extrait du cours Brio, 0 requête IA');
ok(await pg.evaluate(() => window.__inc) === 0, 'compte gratuit : quota non consommé'); await pg.screenshot({ path: __OUT + 'v247/reponse-doc.png' });
ok(await pg.evaluate(() => { const ms = document.querySelectorAll('.cp-msg.ai, .cf-msg.ai'), m = ms[ms.length - 1]; return !!m.querySelector('a[href="revision.html#lz-maths-3"]') && /Cours Brio/.test((m.querySelector('.msg-src') || {}).textContent || ''); }), 'lien réel vers le chapitre + indication discrète « 📖 Cours Brio »');
await pg.evaluate(() => { window.PB_isPremium = () => true; });
/* 2 — explication : le modèle reçoit les passages du NOUVEL index, numérotés ; la note de sources est cliquable */
script = ['Le barycentre G vérifie α·GA + β·GB = 0 [S1]. [[PB]]{"outil":"pirate","args":{}}[[/PB]]'];
await pg.evaluate(() => window.PB_ASK('Explique-moi le barycentre de deux points avec un exemple')); await pg.waitForFunction(() => /Sources Brio/.test(document.body.innerText) && !/▍/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(800);
const r = reqs.filter(x => JSON.stringify(x.messages).indexOf('avec un exemple') >= 0)[0] || {}, s = syst(r);
ok(/\[S1\] Le barycentre dans le plan — /.test(s) && (s.match(/\[S\d\]/g) || []).length >= 2, 'sources du nouvel index envoyées au modèle (chapitre — passage)');
ok(await pg.evaluate(() => { const ms = document.querySelectorAll('.cp-msg.ai, .cf-msg.ai'), m = ms[ms.length - 1]; return !!m.querySelector('a[href^="revision.html#lz-maths-3"]') && /IA/.test((m.querySelector('.msg-src') || {}).textContent || ''); }), 'note « Sources Brio » cliquable + indication « ✨ IA »');
ok(await pg.evaluate(() => (window.__coreBlocked || 0) >= 1), 'outil non répertorié (« pirate ») refusé par défaut');
/* 3 — services gratuits : ni prénom, ni mémoire, ni profil */
const fs2 = await pg.evaluate(() => JSON.stringify(window.__freeSafe([{ role: 'system', content: 'PROFIL PÉDAGOGIQUE CALCULÉ PAR BRIO — lacune : dérivation' }, { role: 'user', content: 'Explique la dérivée' }])));
ok(!/PROFIL PÉDAGOGIQUE/.test(fs2) && /Explique la dérivée/.test(fs2), 'service gratuit : profil calculé retiré, question conservée');
const fs3 = await pg.evaluate(() => { window.PB_USERNAME = 'Yasmine'; localStorage.setItem('pb_profile', JSON.stringify({ faibles: ['dérivation'], objectif: '18 au régional' })); const full = JSON.stringify(window.__brioMsgs()), safe = JSON.stringify(window.__freeSafe(window.__brioMsgs())); return { full: /Yasmine/.test(full) && /Points faibles connus/.test(full), safe: /Yasmine|Points faibles connus|18 au régional/.test(safe) }; });
ok(fs3.full && !fs3.safe, 'service gratuit : prénom et mémoire présents pour le serveur Brio, absents pour Puter / Pollinations');
ok(errs.length === 0, 'aucune erreur JavaScript ' + errs.slice(0, 2).join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
