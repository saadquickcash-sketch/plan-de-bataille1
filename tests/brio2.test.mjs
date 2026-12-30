/* Brio 2.0 — sélecteur de génération + orchestration adaptative, dans la vraie page (Playwright, IA SIMULÉE)
   Ce test vérifie ce que Brio 2.0 ENVOIE au modèle et ce qu'il fait de la réponse ; il ne mesure pas la qualité d'un vrai modèle. */
import { OUT as __OUT } from './harness/paths.mjs';
import { chromium, start, page } from './harness/lib.mjs'; import fs from 'fs';
const site = await start(8953); const b = await chromium.launch(); const pg = await page(b, 8953, { w: 1100, h: 900, dpr: 1 });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const errs = []; pg.on('pageerror', e => errs.push(e.message));
const reqs = []; let script = [];
await pg.route('**/api/chat', async r => { const body = JSON.parse(r.request().postData() || '{}'); reqs.push(body); const rep = script.shift() || 'Réponse.'; await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: rep }) }); });
await pg.addInitScript(() => { window.PB_isPremium = () => true; window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => 'tok-0123456789abcdefghij' } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true });
  localStorage.setItem('brio_intel_v1', JSON.stringify({ ev: [{ key: 'pc:2', s: 0, src: 'exam', d: 1.6, t: Date.now(), note: 'DS n°1 · Q2.3' }, { key: 'pc:2', s: 0, src: 'qcm', d: 1, t: Date.now() }, { key: 'pc:2', s: .2, src: 'qcm', d: 1, t: Date.now() }], recs: [] })); });
await pg.goto('http://localhost:8953/index.html'); await pg.waitForTimeout(1200); await pg.evaluate(() => { window.PB_isPremium = () => true; });
await pg.evaluate(() => window.PB_ASK && window.PB_ASK('')); await pg.waitForTimeout(1500);
const pill = pg.locator('.pbm-gen').first(); await pill.waitFor({ timeout: 8000 }).catch(() => {});
ok(await pill.count() > 0, 'sélecteur de génération présent dans le tuteur');
ok(/Brio 2\.0/.test(await pill.innerText()), 'nouvelle conversation : Brio 2.0 par défaut (' + (await pill.innerText()).replace(/\s+/g, ' ') + ')');
await pill.click(); await pg.waitForTimeout(250); const items = await pg.locator('.pbx-gen [role=menuitemradio]').allInnerTexts();
ok(items.length === 2 && /Brio Classic/.test(items.join()) && /Brio 2\.0/.test(items.join()), 'menu : Brio Classic et Brio 2.0, avec leurs capacités réelles');
await pg.screenshot({ path: __OUT + 'v245/selecteur.png' }); await pg.keyboard.press('Escape');
/* --- Brio 2.0 : question complexe avec un calcul faux dans la 1re réponse --- */
script = ['Ec = ½ × m × v² = ½ × 1000 × 20² = 20 000 J [S1] [S9]', 'Ec = ½ × m × v² = ½ × 1000 × 20² = 200 000 J [S1]'];
await pg.evaluate(() => window.PB_ASK('Calcule l’énergie cinétique d’une voiture de masse 1000 kg qui roule à 20 m/s, puis justifie.'));
await pg.waitForFunction(() => /200\s?000 J/.test(document.body.innerText) && !/20 000 J \[S1\]/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
await pg.waitForFunction(() => /Sources Brio : \[S1\]/.test(document.body.innerText) && !/▍/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {}); await pg.waitForTimeout(400);
const r1 = reqs[0] || { messages: [] }, sys1 = r1.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
ok(/STRATÉGIE BRIO 2\.0 — question standard/.test(sys1) && /CALCULS EXACTS DÉJÀ FAITS PAR BRIO/.test(sys1) && /200\u202f000 J/.test(sys1), 'Brio 2.0 + Brio Core (v246) : un calcul d’une seule formule avec justification → HYBRID (stratégie « standard ») et calcul exact fourni au modèle');
ok(/PROFIL PÉDAGOGIQUE CALCULÉ PAR BRIO/.test(sys1) && /Travail et énergie cinétique/.test(sys1), 'Brio 2.0 : profil calculé (lacune sur le chapitre de la question) envoyé au modèle');
ok(/SOURCES DU COURS BRIO/.test(sys1) && /\[S1\]/.test(sys1), 'Brio 2.0 : ressources du cours fournies, numérotées');
ok(r1.opts && r1.opts.maxTokens === 1600 && Math.abs(r1.opts.temperature - .35) < 1e-9, 'Brio 2.0 : réglages fixés par le routeur (HYBRID : 1600 jetons, température 0,35 ; v245 : 3000 / 0,25)');
/* v255 : le graphe de raisonnement vérifié corrige la valeur SANS nouvel appel au modèle (appel redondant supprimé) */
ok(reqs.filter(r => r.messages.some(m => m.role === 'system')).length === 1 && /RÉSOLUTION VÉRIFIÉE PAR BRIO/.test(sys1), 'calcul faux détecté → corrigé par le graphe vérifié, sans seconde passe du modèle (v255)');
const txt = await pg.evaluate(() => { const ms = document.querySelectorAll('.cp-msg.ai, .msg.ai, .cf-msg.ai'); return ms.length ? ms[ms.length - 1].innerText : document.body.innerText.slice(-1500); });
ok(/200\s?000 J/.test(txt) && !/\b20 000 J/.test(txt) && /Contrôle Brio[^\n]*20 000 → 200000/.test(txt), 'réponse affichée corrigée, avec la mention de la vérification');
ok(/Sources Brio : \[S1\]/.test(txt) && !/\[S9\]/.test(txt), 'sources citées listées ; la citation inventée [S9] est retirée');
await pg.screenshot({ path: __OUT + 'v245/brio2-reponse.png' });
/* --- Brio Classic dans une autre conversation --- */
await pg.evaluate(() => { const nb = document.getElementById('chatNew') || document.getElementById('cfNew'); if (nb) nb.click(); }); await pg.waitForTimeout(500);
await pg.locator('.pbm-gen').first().click(); await pg.waitForTimeout(200); await pg.locator('.pbx-gen [role=menuitemradio]', { hasText: 'Brio Classic' }).click(); await pg.waitForTimeout(200);
const n0 = reqs.length; script = ['Ec = ½ × 1000 × 20² = 20 000 J'];
await pg.evaluate(() => window.PB_ASK('Calcule l’énergie cinétique d’une voiture de masse 1000 kg qui roule à 20 m/s, puis justifie.')); await pg.waitForTimeout(2500);
const rc = reqs[n0] || { messages: [] }, sysc = rc.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
const mainC = reqs.slice(n0).filter(r => r.messages.some(m => m.role === 'system')); ok(mainC.length === 1 && !/STRATÉGIE BRIO 2\.0|PROFIL PÉDAGOGIQUE CALCULÉ/.test(sysc), 'Brio Classic : comportement historique (aucun bloc 2.0, aucune passe supplémentaire)');
const txtc = await pg.evaluate(() => { const ms = document.querySelectorAll('.cp-msg.ai, .msg.ai, .cf-msg.ai'); return ms.length ? ms[ms.length - 1].innerText : ''; });
ok(/Vérification automatique de Brio/.test(txtc), 'Brio Classic : le calcul faux reste signalé (vérification v244)');
const models = await pg.evaluate(() => JSON.parse(localStorage.getItem('pb_convos') || '[]').map(c => c.model));
ok(models.includes('brio2') && models.includes('classic'), 'génération mémorisée PAR conversation (' + models.filter(Boolean).join(', ') + ')');
ok(errs.length === 0, 'aucune erreur JavaScript ' + errs.slice(0, 2).join(' | '));
fs.writeFileSync(__OUT + 'v245/brio2-requetes.json', JSON.stringify(reqs.map(r => ({ opts: r.opts, sys: r.messages.filter(m => m.role === 'system').map(m => String(m.content).slice(0, 160)) })), null, 1));
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
