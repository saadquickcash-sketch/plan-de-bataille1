/* Brio Intelligence — tests reproductibles de /api/chat (aucun réseau : Google, Firestore et le fournisseur IA sont simulés).
   node tests/ai-server.test.mjs [chemin/vers/functions/api/chat.js]   → compare avant/après en changeant le chemin. */
import { OUT as __OUT } from './harness/paths.mjs';
import { generateKeyPairSync } from 'crypto'; import path from 'path'; import { pathToFileURL } from 'url';
const target = path.resolve(process.env.CHAT_JS || (await import('url')).fileURLToPath(new URL('../functions/api/chat.js', import.meta.url)));
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const SA = JSON.stringify({ client_email: 'test@brio.iam', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
const USERS = { 'tok-free-0123456789abcdef': { localId: 'uFree', email: 'eleve@test.ma', emailVerified: true }, 'tok-0123456789abcdefghij': { localId: 'uPrem', email: 'prem@test.ma', emailVerified: true } };
const DB = { 'users/uPrem': { plan: { mapValue: { fields: { plan: { stringValue: 'premium' }, until: { integerValue: String(Date.now() + 864e5) } } } } } };
let lastProviderBody = null, providerCalls = 0, fsWrites = [], utime = 0, FS_DOWN = false;
const DBT = {};   /* updateTime par document (préconditions) */
const tick = () => new Promise(r => setTimeout(r, Math.random() * 3));   /* latence réseau simulée : entrelace les requêtes concurrentes */
const realFetch = global.fetch; global.fetch = async (url, o = {}) => { url = String(url); if (/localhost/.test(url)) return realFetch(url, o); await tick();
  const J = (obj, st) => new Response(JSON.stringify(obj), { status: st || 200, headers: { 'content-type': 'application/json' } });
  if (url.includes('identitytoolkit')) { const t = JSON.parse(o.body).idToken; return USERS[t] ? J({ users: [USERS[t]] }) : J({ error: 1 }, 400); }
  if (url.includes('oauth2.googleapis.com/token')) return J({ access_token: 'at', expires_in: 3600 });
  if (url.includes('firestore.googleapis.com')) { if (FS_DOWN) return J({ error: 'UNAVAILABLE' }, 503);
    if (url.endsWith(':commit')) { const w = JSON.parse(o.body).writes[0];
      if (w.update) { const p = w.update.name.split('/documents/')[1], cd = w.currentDocument || {};
        if (cd.exists === false && DB[p]) return J({ error: { status: 'ALREADY_EXISTS' } }, 409);
        if (cd.updateTime && DBT[p] !== cd.updateTime) return J({ error: { status: 'FAILED_PRECONDITION' } }, 400);
        DB[p] = w.updateMask ? Object.assign(DB[p] || {}, w.update.fields) : Object.assign({}, w.update.fields); DBT[p] = 't' + (++utime); fsWrites.push({ p, f: w.update.fields }); return J({ writeResults: [{}] }); }   /* sans updateMask, Firestore REMPLACE le document */
      if (w.transform) { const p = w.transform.document.split('/documents/')[1]; DB[p] = DB[p] || {};
        w.transform.fieldTransforms.forEach(t => { const cur = DB[p][t.fieldPath] ? +DB[p][t.fieldPath].integerValue : 0; DB[p][t.fieldPath] = { integerValue: String(cur + (+t.increment.integerValue)) }; });
        DBT[p] = 't' + (++utime); fsWrites.push({ p, transform: w.transform.fieldTransforms }); return J({ writeResults: [{}] }); } }
    const p = decodeURIComponent(url.split('/documents/')[1].split('?')[0]);
    if ((o.method || 'GET') === 'PATCH') { DB[p] = Object.assign(DB[p] || {}, JSON.parse(o.body).fields); DBT[p] = 't' + (++utime); fsWrites.push({ p, f: JSON.parse(o.body).fields }); return J({ name: p }); }   /* écriture non conditionnelle (ancienne version) */
    return DB[p] ? J({ fields: DB[p], updateTime: DBT[p] || 't0' }) : J({ error: 'NOT_FOUND' }, 404); }
  if (url.includes('fail.test')) { providerCalls++; return J({ error: 'panne' }, 500); }
  if (url.includes('provider.test')) { providerCalls++; lastProviderBody = JSON.parse(o.body); if (lastProviderBody.stream) { const enc = new TextEncoder(); const parts = ['Bonjour, ', 'voici la réponse ', 'complète.'];
      return new Response(new ReadableStream({ start(c) { parts.forEach((p, i) => c.enqueue(enc.encode('data: ' + JSON.stringify({ choices: [{ delta: { content: p }, finish_reason: i === parts.length - 1 ? 'stop' : null }] }) + '\n\n'))); c.enqueue(enc.encode('data: [DONE]\n\n')); c.close(); } }), { status: 200, headers: { 'content-type': 'text/event-stream' } }); }
    return J({ choices: [{ message: { content: 'Réponse de test.' }, finish_reason: 'stop' }] }); }
  if (url.includes('generativelanguage.googleapis.com')) { providerCalls++; const enc = new TextEncoder(); return new Response(new ReadableStream({ start(c) { c.enqueue(enc.encode('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Réponse Gemini.' }] }, finishReason: 'STOP' }] }) + '\n\n')); c.close(); } }), { status: 200, headers: { 'content-type': 'text/event-stream' } }); }
  return realFetch(url, o); };
const mod = await import(pathToFileURL(target).href);
const { chromium, start, page } = await import('./harness/lib.mjs');
const PORT = +(process.env.PORT || 8945), site = await start(PORT), b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const BASE = { AI_API_KEY: 'k', AI_BASE: 'https://provider.test/v1/chat/completions', AI_MODEL: 'm', FIREBASE_SERVICE_ACCOUNT: SA };
const report = [];
async function scenario(name, envX, token, qs) { const env = Object.assign({}, BASE, envX || {}); const pg = await page(b, PORT, { w: 1100, h: 900, dpr: 1 }); const S = { net: [], free: 0, errs: [] }; const p0 = providerCalls;
  pg.on('pageerror', e => S.errs.push(e.message)); pg.on('console', m => { if (/\[Brio\] (IA|échec|route)/.test(m.text())) S.net.push(m.text().slice(0, 200)); });
  await pg.route('**/api/chat', async r => { const req = new Request('https://x/api/chat', { method: 'POST', body: r.request().postData() }); const waits = []; let res; try { res = await mod.onRequestPost({ request: req, env, waitUntil: p => waits.push(p) }); } catch (e) { S.net.push('server-throw ' + e.message); return r.fulfill({ status: 500, body: 'throw' }); }
    const txt = await res.text(); await Promise.all(waits); const hdr = {}; res.headers.forEach((v, k) => hdr[k] = v); S.net.push('HTTP ' + res.status + ' ' + (hdr['x-ai-stream'] ? 'flux' : 'json') + ' v' + (hdr['x-brio-version'] || '?') + ' ' + JSON.stringify(txt.slice(0, 110))); await r.fulfill({ status: res.status, headers: hdr, body: txt }); });
  await pg.route(/puter|pollinations/, r => { if (!/js\.puter\.com\/v2/.test(r.request().url())) S.free++; r.abort(); });
  await pg.addInitScript(t => { window.__fb = { apps: [1], auth: () => ({ currentUser: { getIdToken: async () => t } }) }; Object.defineProperty(window, 'firebase', { get() { return window.__fb; }, set(v) {}, configurable: true }); try { localStorage.setItem('pb_plan', JSON.stringify({ plan: 'premium', until: Date.now() + 864e5 })); } catch (_) {} }, token || 'tok-0123456789abcdefghij');
  await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForTimeout(1100); await pg.evaluate(() => window.PB_openTutor()); await pg.waitForTimeout(300); const out = [];
  for (const q of qs) { await pg.evaluate(q => window.PB_ASK(q), q); await pg.waitForTimeout(800); await pg.waitForFunction(() => !document.querySelector('#chatSend.is-stop, #cfSend.is-stop, .cp-typing, .cb-cur'), null, { timeout: 45000 }).catch(() => {}); await pg.waitForTimeout(1600);
    out.push(await pg.evaluate(() => { const ms = [...document.querySelectorAll('.cp-msg.ai:not(.brio-think)')].filter(x => x.offsetParent); const m = ms[ms.length - 1]; return { txt: m ? m.textContent.replace(/\s+/g, ' ').slice(0, 4000) : '', figs: m ? m.querySelectorAll('.bv-fig[data-status="ok"]').length : 0, badge: (document.querySelector('.pb-aibadge') || {}).textContent || '', prem: !!(window.PB_isPremium && window.PB_isPremium()), plan: localStorage.getItem('pb_plan') }; })); }
  const R = { name, out, free: S.free, provider: providerCalls - p0, net: S.net, errs: S.errs }; report.push(R); await pg.close(); return R; }
const F = 'Étudie f(x) = (x² + 1)/(x − 1)';
let R = await scenario('premium-simple', {}, null, ['Bonjour, qui es-tu ?']); ok(R.out[0].badge === 'IA Premium' && /voici la réponse complète/.test(R.out[0].txt) && R.free === 0, '1. question simple, compte Premium : réponse du serveur, badge « IA Premium », aucun service extérieur');
R = await scenario('premium-scientifique', {}, null, [F]); ok(R.out[0].figs >= 3 && /voici la réponse/.test(R.out[0].txt) && R.out[0].badge === 'IA Premium', '2. étude de f : réponse du serveur + ' + R.out[0].figs + ' figures calculées');
R = await scenario('quota-epuise', { AI_PREM_DAILY: '1' }, null, ['Bonjour', 'Encore une question simple', F]);
ok(/quota du jour atteint/i.test(R.out[1].txt) && /HTTP 429/.test(R.out[1].txt) && R.free === 0 && R.out[1].prem && /^IA Premium/.test(R.out[1].badge), '3. quota épuisé : catégorie « quota (429) » affichée, AUCUN contournement par un service extérieur, abonnement et badge Premium intacts');
ok(/Étude calculée par Brio/.test(R.out[2].txt) && R.out[2].figs >= 3 && /quota du jour/i.test(R.out[2].txt) && /calcul local/.test(R.out[2].badge), '3. quota épuisé + étude de f : résultats calculés localement (domaine, limites, dérivée, tableau, figures), badge « IA Premium · calcul local »');
R = await scenario('session-invalide', {}, 'tok-inconnu-0123456789', ['Bonjour']); ok(/session expirée|reconnecte/i.test(R.out[0].txt) && /HTTP 401/.test(R.out[0].txt) && R.free === 0 && /^IA Premium/.test(R.out[0].badge), '4. session invalide : catégorie 401 affichée (« reconnecte-toi »), pas de repli extérieur, badge Premium intact');
R = await scenario('fournisseur-en-panne', { AI_BASE: 'https://fail.test/v1' }, null, ['Bonjour', F]); const p1 = R.provider;
ok(/erreur du serveur|serveur IA de Brio n’a pas pu répondre/i.test(R.out[0].txt) && /HTTP 502/.test(R.out[0].txt) && /^IA Premium/.test(R.out[0].badge), '5. fournisseur en panne : « erreur du serveur Brio (502) » (repli de secours bloqué ici), badge Premium intact');
ok(/Étude calculée par Brio/.test(R.out[1].txt) && R.out[1].figs >= 3, '5. fournisseur en panne + étude de f : résultats locaux complets');
ok(p1 <= 2 * 2 * 3, '5. tentatives bornées : ' + p1 + ' appels fournisseur pour 2 demandes (1 nouvel essai côté navigateur, AI_MAX_ATTEMPTS côté serveur)');
R = await scenario('toutes-cles-en-panne', { AI_BASE: 'https://fail.test/v1', AI_API_KEY2: 'k2', AI_BASE2: 'https://fail.test/v2' }, null, ['Bonjour']); ok(/HTTP 502/.test(R.out[0].txt) && /^IA Premium/.test(R.out[0].badge) && !R.errs.length, '6. toutes les clés en panne : catégorie affichée, aucune erreur JavaScript, badge Premium intact');
R = await scenario('local', {}, null, ['Calcule l’énergie cinétique : m = 2 kg, v = 3 m/s']); ok(/9 J/.test(R.out[0].txt) && R.provider === 0, '7. résolution entièrement locale (Ec = 9 J) : 0 appel au fournisseur');
ok(report.every(x => x.out.every(o => o.prem && /"plan":"premium"/.test(o.plan || ''))), '8. l’abonnement Premium n’est JAMAIS modifié par une erreur d’API (8 scénarios)');
const fs = await import('fs'); fs.writeFileSync(process.env.REPORT || __OUT + 'v2541/integration.json', JSON.stringify(report, null, 1));
console.log(pass + ' PASS / ' + fail + ' FAIL'); await b.close(); site.close(); process.exit(fail ? 1 : 0);
