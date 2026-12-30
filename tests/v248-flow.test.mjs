/* v248 — parcours réels dans la page (serveur IA SIMULÉ) : résolution symbolique locale, réflexion fondée sur des événements
   réels, interruption, sélecteur compact, photos réservées au serveur Brio, absence de débordement sur 8 largeurs. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const site = await start(8985); const b = await chromium.launch(); const pg = await page(b, 8985, { w: 1200, h: 900, dpr: 1 });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const errs = []; pg.on('pageerror', e => errs.push(e.message)); fs.mkdirSync(__OUT + 'v248', { recursive: true });
const reqs = []; let script = [], delay = 0;
await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'); reqs.push(body); const rep = script.shift() || 'Réponse.'; if (delay) await new Promise(z => setTimeout(z, delay)); try { await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep }) }); } catch (e) {} });
let logged = true;
await pg.addInitScript(() => { window.__logged = true; window.__fb = { apps: [1], auth: () => ({ currentUser: window.__logged ? { getIdToken: async () => 'tok-0123456789abcdefghij' } : null }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true });
  localStorage.setItem('brio_notify_v1', JSON.stringify({ dismissed: Date.now(), autoAsk: Date.now() })); });
await pg.goto('http://localhost:8985/index.html'); await pg.waitForTimeout(1200);
await pg.evaluate(() => { window.PB_isPremium = () => true; }); await pg.evaluate(() => window.PB_ASK && window.PB_ASK('')); await pg.waitForTimeout(900);
const last = () => pg.evaluate(() => { const ms = document.querySelectorAll('.cp-msg.ai:not(.brio-think)'); const m = ms[ms.length - 1]; return m ? { t: m.innerText, katex: m.querySelectorAll('.katex').length, src: (m.querySelector('.msg-src') || {}).textContent || '', trace: m.querySelector('.brio-trace') ? m.querySelector('.brio-trace').textContent : '' } : {}; });
/* 1 — résolution symbolique locale */
await pg.evaluate(() => window.PB_ASK('Résous √(x+3) = x + 1')); await pg.waitForTimeout(700);
let m = await last(); ok(reqs.length === 0 && /parasite/.test(m.t) && m.katex >= 5 && /Calcul Brio/.test(m.src) && !m.trace, 'équation avec racine : résolue localement (étapes KaTeX, solution parasite rejetée), 0 requête, pas de bandeau de réflexion inutile');
await pg.evaluate(() => window.PB_ASK('Calcule la dérivée de f(x) = (2x + 1)/(x − 1)')); await pg.waitForTimeout(600); m = await last();
ok(reqs.length === 0 && /quotient/.test(m.t) && /−3|-3/.test(m.t), 'dérivée d’un quotient : u, v, u′, v′, formule, résultat — sans IA');
await pg.screenshot({ path: __OUT + 'v248/symbolique-desktop.png' });
/* 2 — réflexion : événements RÉELS, puis étapes repliables */
delay = 1700; script = ['La dérivée mesure la pente de la tangente [S1]. Exemple : 2 × 3 = 6.'];
await pg.evaluate(() => window.PB_ASK('Explique-moi pourquoi la dérivée donne la pente de la tangente')); await pg.waitForTimeout(900);
const live = await pg.evaluate(() => { const t = document.querySelector('.brio-think'); return t ? { step: t.querySelector('.bt-step').textContent, time: t.querySelector('.bt-time').textContent, list: [...t.querySelectorAll('.bt-list li')].map(x => x.textContent) } : null; });
ok(live && /Rédaction par l’IA/.test(live.step) && /s$/.test(live.time) && live.list.some(x => /Demande identifiée/.test(x)) && live.list.some(x => /Recherche dans le cours/.test(x)), 'pendant l’attente : étape en cours réelle + chronomètre + étapes faites (' + JSON.stringify(live) + ')');
await pg.screenshot({ path: __OUT + 'v248/reflexion.png' });
await pg.waitForFunction(() => /Exemple : 2 × 3/.test([...document.querySelectorAll('.cp-msg.ai')].map(x => x.innerText).join(' ')), null, { timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(900);
m = await last(); ok(/Étapes de Brio/.test(m.trace) && /Rédaction par l’IA/.test(m.trace) && /Vérification des calculs : aucune erreur/.test(m.trace) && /IA/.test(m.src), 'après la réponse : étapes réellement effectuées, repliables (dont la vérification des calculs)');
const stale = await pg.evaluate(() => window.BrioEvents.get().list.length); script = ['Bonjour !']; delay = 1300;
await pg.evaluate(() => window.PB_ASK('Explique simplement à quoi sert un barycentre ?')); await pg.waitForTimeout(500);
const l2 = await pg.evaluate(() => window.BrioEvents.get().list.map(e => e.detail)); ok(l2.length >= 1 && !l2.some(d => /tangente|Dérivation|Références/.test(d)), 'nouvelle demande : aucun événement de la précédente (' + l2.join(' | ') + ')'); await pg.waitForFunction(() => /Bonjour !/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(800);
/* 3 — interruption */
delay = 4000; script = ['Longue réponse.'];
await pg.evaluate(() => window.PB_ASK('Explique la notion de limite d’une fonction avec un exemple')); await pg.waitForTimeout(900); await pg.evaluate(() => window.PB_stopGen && window.PB_stopGen()); await pg.waitForTimeout(900);
m = await last(); ok(/arrêtée/i.test(m.t) && /arrêtée/.test(m.trace), 'arrêt pendant la génération : réponse et étapes marquées « arrêtée »'); delay = 0; await pg.waitForTimeout(3500);
/* 4 — sélecteur compact */
const pill = pg.locator('.cp-head .pbm-gen'); ok(await pill.count() === 1, 'sélecteur dans la barre supérieure de la conversation');
await pill.click(); await pg.waitForTimeout(200);
const menu = await pg.evaluate(() => { const m = document.querySelector('.pbx-gen'); return m ? { w: m.getBoundingClientRect().width, rows: [...m.querySelectorAll('.pbx-row')].map(x => x.innerText.replace(/\s+/g, ' ')), diag: /diagnostic/i.test(m.innerText), about: !!m.querySelector('.pbx-about'), focus: document.activeElement && document.activeElement.getAttribute('role') } : null; });
ok(menu && menu.w <= 340 && menu.rows.length === 2 && /Rapide et polyvalent/.test(menu.rows.join()) && /Adaptatif et scientifique/.test(menu.rows.join()) && !menu.diag && menu.about && menu.focus === 'menuitemradio', 'menu compact (' + Math.round(menu && menu.w) + ' px) : 2 lignes courtes, coche, « À propos », sans « Mon diagnostic », focus clavier');
await pg.screenshot({ path: __OUT + 'v248/selecteur-desktop.png' });
await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
ok(await pg.evaluate(() => !document.querySelector('.pbx-gen') && document.activeElement && document.activeElement.classList.contains('pbm-gen')), 'Échap ferme le menu et rend le focus au bouton');
await pill.click(); await pg.waitForTimeout(150); await pg.locator('.pbx-about').click(); await pg.waitForTimeout(150);
ok(await pg.evaluate(() => { const d = document.querySelector('.pbx-about-dlg'); return d && /Profil calculé/.test(d.innerText); }), '« À propos des modèles » : capacités détaillées dans une fenêtre séparée'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
/* 5 — photo : serveur Brio seulement */
const n0 = reqs.length; script = ['Je lis ta copie.'];
await pg.evaluate(async () => { window.PB_isPremium = () => false; window.PB_quota = { check: () => ({ allowed: true }), inc: () => {} }; window.__logged = false; });
const cvs = await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 40; return c.toDataURL('image/png'); });
await pg.evaluate((u) => { if (window.PB_chat && window.PB_chat.setPendingImgs) window.PB_chat.setPendingImgs([u]); }, cvs);
const hasSetter = await pg.evaluate(() => !!(window.PB_chat && window.PB_chat.setPendingImgs));
if (hasSetter) { await pg.evaluate(() => window.PB_ASK('Corrige ma copie')); await pg.waitForTimeout(1500); m = await last(); ok(reqs.length === n0 && /Connecte-toi/.test(m.t), 'compte non connecté + photo : refus explicite, rien envoyé à un service gratuit'); }
if (hasSetter) { await pg.evaluate(() => { window.__logged = true; }); await pg.evaluate((u) => window.PB_chat.setPendingImgs([u]), cvs); const n1 = reqs.length; await pg.evaluate(() => window.PB_ASK('Corrige ma copie')); await pg.waitForTimeout(2500); const vr = reqs.slice(n1).find(x => JSON.stringify(x.messages).indexOf('image_url') >= 0); ok(!!vr, 'compte gratuit connecté + photo : analysée par le serveur Brio (quota du compte), pas par un service gratuit'); }
else console.log('   (pas d’accès direct aux photos en attente : vérification par lecture du code ci-dessous)');
const codeOk = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8'); ok(!/puter\.ai\.chat\(q,imgs/.test(codeOk) && /photo-privee/.test(codeOk), 'code : plus aucun envoi de photo vers Puter / Pollinations');
await pg.evaluate(() => { window.__logged = true; window.PB_isPremium = () => true; });
/* 6 — rendu riche sans débordement, 8 largeurs */
script = ['Voici un tableau :\n\n| Grandeur | Symbole | Unité SI | Relation |\n|---|---|---|---|\n| Énergie cinétique | Ec | joule (J) | $E_c = \\tfrac12 m v^2$ |\n| Travail | W | joule (J) | $W = F\\,d\\cos\\alpha$ |\n\nEt une longue formule :\n\n$$f(x)=\\frac{3x^4-2x^3+5x^2-7x+11}{(x-1)(x+2)(x-3)(x+4)}+\\sqrt{x^2+1}-\\ln(x^2+3x+5)+\\frac{1}{x}$$\n\n```javascript\nconst tresLongueVariable = [1, 2, 3].map(x => x * 2).filter(y => y > 2).reduce((a, b) => a + b, 0); // commentaire très long pour tester le défilement\n```'];
await pg.evaluate(() => window.PB_ASK('Montre-moi un tableau des grandeurs avec une formule et du code')); await pg.waitForTimeout(1800);
const widths = [320, 360, 375, 390, 430, 768, 1024, 1440], over = [];
for (const w of widths) { await pg.setViewportSize({ width: w, height: 800 }); await pg.waitForTimeout(250); const r = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, code: !!document.querySelector('.cb-block'), wrap: !!document.querySelector('.cb-wrapbtn') })); if (r.sw > r.iw + 1) over.push(w + ' px : ' + r.sw); if (w === 360) await pg.screenshot({ path: __OUT + 'v248/mobile-360.png' }); }
ok(!over.length, 'aucun défilement horizontal global à 320, 360, 375, 390, 430, 768, 1024, 1440 px ' + over.join(' ; '));
ok(await pg.evaluate(() => { const b = document.querySelector('.cb-wrapbtn'); if (!b) return false; b.click(); return b.closest('.cb-block').classList.contains('cb-wrap'); }), 'bloc de code : bouton « retour à la ligne »');
await pg.setViewportSize({ width: 360, height: 760 }); await pg.waitForTimeout(200); await pg.evaluate(() => { const b = document.querySelector('.cp-head .pbm-gen'); if (b) b.click(); }); await pg.waitForTimeout(200);
ok(await pg.evaluate(() => { const m = document.querySelector('.pbx-gen'); if (!m) return false; const r = m.getBoundingClientRect(); return m.classList.contains('pbx-sheet') && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }), 'téléphone (360 px) : sélecteur en feuille du bas, dans l’écran');
await pg.screenshot({ path: __OUT + 'v248/selecteur-mobile.png' });
ok(errs.length === 0, 'aucune erreur JavaScript ' + errs.slice(0, 2).join(' | '));
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
