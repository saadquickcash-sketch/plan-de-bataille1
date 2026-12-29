/* v254 — /api/chat : RAISON DE FIN transmise au navigateur (terminée, limite de longueur, coupure du flux). Fournisseur simulé (SSE et JSON), aucun réseau.
   node tests/ai-server.test.mjs [chemin/vers/functions/api/chat.js]   → compare avant/après en changeant le chemin. */
import { generateKeyPairSync } from 'crypto'; import path from 'path'; import { pathToFileURL } from 'url';
const target = path.resolve(process.argv[2] || new URL('../functions/api/chat.js', import.meta.url).pathname);
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const SA = JSON.stringify({ client_email: 'test@brio.iam', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
const USERS = { 'tok-free-0123456789abcdef': { localId: 'uFree', email: 'eleve@test.ma', emailVerified: true }, 'tok-prem-0123456789abcdef': { localId: 'uPrem', email: 'prem@test.ma', emailVerified: true } };
const DB = { 'users/uPrem': { plan: { mapValue: { fields: { plan: { stringValue: 'premium' }, until: { integerValue: String(Date.now() + 864e5) } } } } } };
let lastProviderBody = null, providerCalls = 0, fsWrites = [], utime = 0, FS_DOWN = false;
const DBT = {};   /* updateTime par document (préconditions) */
const tick = () => new Promise(r => setTimeout(r, Math.random() * 3));   /* latence réseau simulée : entrelace les requêtes concurrentes */
global.fetch = async (url, o = {}) => { url = String(url); await tick();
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
  if (url.includes('provider.test')) { providerCalls++; lastProviderBody = JSON.parse(o.body); const MODE = global.__MODE || 'stop';
    if (lastProviderBody.stream) { const enc = new TextEncoder(); const chunks = ['data: ' + JSON.stringify({ choices: [{ delta: { content: 'La distance vaut 1,125 m. Le solide ' } }] }) + '\n\n', 'data: ' + JSON.stringify({ choices: [{ delta: { content: 'ralentit car' }, finish_reason: MODE === 'cut' ? null : MODE }] }) + '\n\n'];
      return new Response(new ReadableStream({ start(c) { chunks.forEach(x => c.enqueue(enc.encode(x))); if (MODE === 'cut') setTimeout(() => c.error(new Error('reset')), 30); else { c.enqueue(enc.encode('data: [DONE]\n\n')); c.close(); } } }), { status: 200, headers: { 'content-type': 'text/event-stream' } }); }
    return J({ choices: [{ message: { content: 'Réponse de test.' }, finish_reason: MODE }] }); }
  throw new Error('réseau inattendu ' + url); };
const mod = await import(pathToFileURL(target).href);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const ENV = (x) => Object.assign({ AI_API_KEY: 'k', AI_BASE: 'https://provider.test/v1/chat/completions', AI_MODEL: 'm', FIREBASE_SERVICE_ACCOUNT: SA }, x || {});
const call = async (body, env) => { const waits = []; const r = await mod.onRequestPost({ request: new Request('https://x/api/chat', { method: 'POST', body: JSON.stringify(body) }), env: env || ENV(), waitUntil: p => waits.push(p) }); await Promise.all(waits); return r; };
const msg = [{ role: 'user', content: 'Un solide de 2 kg…' }], T = 'tok-prem-0123456789abcdef';
for (const [mode, want] of [['stop', 'stop'], ['length', 'length'], ['cut', 'coupure']]) { global.__MODE = mode; const r = await call({ messages: msg, idToken: T, opts: { stream: true, fin: 1 } }); const t = await r.text(), m = t.match(/\u0003BRIO_FIN:(\w+)$/);
  ok(r.headers.get('X-AI-Stream') === '1' && m && m[1] === want && /ralentit car/.test(t), 'flux SSE (' + mode + ') : marqueur de fin « ' + (m && m[1]) + ' » en dernier, texte intact'); }
global.__MODE = 'length'; { const r = await call({ messages: msg, idToken: T, opts: { stream: true } }); const t = await r.text(); ok(!/BRIO_FIN/.test(t), 'ancien navigateur (sans opts.fin) : aucun marqueur ajouté (compatibilité)'); }
for (const [mode, want] of [['stop', 'stop'], ['length', 'length']]) { global.__MODE = mode; const r = await call({ messages: msg, idToken: T }); const j = await r.json(); ok(j.fin === want && j.reply, 'réponse JSON (' + mode + ') : fin = « ' + j.fin + ' »'); }
console.log(pass + ' PASS / ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
