/**
 * Brio — NOTIFICATIONS DE CLASSE (Web Push standard, gratuit, sans service tiers payant)
 * -----------------------------------------------------------------------
 *   GET  /api/push                → { publicKey }  (clé publique VAPID)
 *   POST /api/push  { code, kind, title, body, url, tag, to?, except?, fromEp?, delay? (test) }
 *        + en-tête Authorization: Bearer <jeton Firebase>
 *        → envoie la notification à tous les membres abonnés de la classe (sauf l'expéditeur).
 *
 * Deux variables SECRÈTES Cloudflare Pages (générées par admin.html → « Clés de notification ») :
 *   VAPID_PUBLIC   = clé publique (base64url, 65 octets)
 *   VAPID_PRIVATE  = clé privée  (base64url, 32 octets)
 *
 * Sécurité :
 *  1. seulement depuis le site lui-même (Origin / Referer) ;
 *  2. jeton Firebase VÉRIFIÉ (signature RSA de Google, projet, expiration) ;
 *  3. les abonnements de la classe sont lus AVEC LE JETON de l'expéditeur : Firestore
 *     refuse si l'expéditeur n'est pas membre (ou prof) de la classe ;
 *  4. limite : 40 envois / minute / personne ; texte tronqué ; contenu chiffré de bout en
 *     bout (RFC 8291, aes128gcm) : le service de push ne peut pas le lire.
 */
const PROJECT = 'plan-de-bataille-fffbd';
const JSON_H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
function out(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: JSON_H }); }
const te = new TextEncoder();
function b64u(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
function ub64(u) { u = new Uint8Array(u); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function cat() { const parts = [].slice.call(arguments).map(p => new Uint8Array(p)), n = parts.reduce((a, p) => a + p.length, 0), r = new Uint8Array(n); let o = 0; parts.forEach(p => { r.set(p, o); o += p.length; }); return r; }

/* ---------- vérification du jeton Firebase (sans bibliothèque) ---------- */
let JWKS = null, JWKS_AT = 0;
async function jwks() {
  if (JWKS && Date.now() - JWKS_AT < 3600e3) return JWKS;
  const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  const j = await r.json(); JWKS = {}; (j.keys || []).forEach(k => { JWKS[k.kid] = k; }); JWKS_AT = Date.now(); return JWKS;
}
async function verifyToken(tok) {
  const p = String(tok || '').split('.'); if (p.length !== 3) return null;
  let head, body; try { head = JSON.parse(new TextDecoder().decode(b64u(p[0]))); body = JSON.parse(new TextDecoder().decode(b64u(p[1]))); } catch (e) { return null; }
  if (head.alg !== 'RS256') return null; const now = Math.floor(Date.now() / 1000);
  if (body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || !body.sub || body.exp < now || body.iat > now + 300) return null;
  let keys = await jwks(), jwk = keys[head.kid]; if (!jwk) { JWKS = null; keys = await jwks(); jwk = keys[head.kid]; } if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), te.encode(p[0] + '.' + p[1]));
  return ok ? { uid: body.sub, name: body.name || '' } : null;
}

/* ---------- VAPID (RFC 8292) ---------- */
let VKEY = null;
async function vapidKey(env) {
  if (VKEY && VKEY.pub === env.VAPID_PUBLIC) return VKEY.key;
  const pub = b64u(String(env.VAPID_PUBLIC).replace(/\s+/g, '').replace(/=+$/, ''));
  if (pub.length !== 65 || pub[0] !== 4) throw new Error('VAPID_PUBLIC invalide (' + pub.length + ' octets)');
  const jwk = { kty: 'EC', crv: 'P-256', d: String(env.VAPID_PRIVATE).replace(/\s+/g, '').replace(/=+$/, ''), x: ub64(pub.slice(1, 33)), y: ub64(pub.slice(33, 65)), ext: true };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  VKEY = { pub: env.VAPID_PUBLIC, key }; return key;
}
async function vapidAuth(env, endpoint, subject) {
  const aud = new URL(endpoint).origin, now = Math.floor(Date.now() / 1000);
  const h = ub64(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), p = ub64(te.encode(JSON.stringify({ aud: aud, exp: now + 12 * 3600, sub: subject })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, await vapidKey(env), te.encode(h + '.' + p));
  return 'vapid t=' + h + '.' + p + '.' + ub64(sig) + ', k=' + String(env.VAPID_PUBLIC).replace(/\s+/g, '').replace(/=+$/, '');
}

/* ---------- chiffrement du message (RFC 8291, aes128gcm) ---------- */
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: salt, info: info }, k, len * 8));
}
async function encrypt(sub, payload) {
  const uaPub = b64u(sub.keys.p256dh), auth = b64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);                       /* taille d'enregistrement 4096 */
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
async function sendOne(env, sub, payload, opt) {
  const body = await encrypt(sub, payload);
  const r = await fetch(sub.endpoint, { method: 'POST', body: body, headers: {
    'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(opt.ttl), Urgency: opt.urgency,
    Topic: opt.topic, Authorization: await vapidAuth(env, sub.endpoint, opt.subject) } });
  return r.status;
}

/* ---------- APPLI ANDROID : Firebase Cloud Messaging (HTTP v1), envoi direct au téléphone ----------
   Secret Cloudflare FCM_SERVICE_ACCOUNT = contenu du fichier JSON « clé privée » du compte de service Firebase. */
let FCM_AT = null;
function pemToDer(pem) { return b64u(String(pem).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '').replace(/\+/g, '-').replace(/\//g, '_')); }
function fcmAccount(env) { try { const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT || ''); return sa && sa.client_email && sa.private_key && sa.project_id ? sa : null; } catch (e) { return null; } }
let FCM_P = null;
function fcmAccess(sa) {
  if (FCM_AT && FCM_AT.exp > Date.now() + 60000 && FCM_AT.email === sa.client_email) return Promise.resolve(FCM_AT.tok);
  if (!FCM_P) FCM_P = fcmNewToken(sa).finally(() => { FCM_P = null; });   /* une seule demande, même pour 20 envois simultanés */
  return FCM_P;
}
async function fcmNewToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const h = ub64(te.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))), c = ub64(te.encode(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })));
  const key = await crypto.subtle.importKey('pkcs8', pemToDer(sa.private_key), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, te.encode(h + '.' + c));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + h + '.' + c + '.' + ub64(sig) });
  if (!r.ok) throw new Error('oauth ' + r.status);
  const j = await r.json(); FCM_AT = { tok: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: sa.client_email }; return FCM_AT.tok;
}
async function sendFcm(env, sub, payload, opt) {
  const sa = fcmAccount(env); if (!sa) return 0;
  const tok = await fcmAccess(sa), p = JSON.parse(payload), data = {};
  Object.keys(p).forEach(k => { data[k] = String(p[k] == null ? '' : p[k]); });
  const r = await fetch('https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { token: sub.fcm, data: data, android: { priority: 'HIGH', ttl: opt.ttl + 's', direct_boot_ok: true } } }) });
  if (r.status === 404) return 404;                                               /* jeton désinstallé (UNREGISTERED) */
  if (r.status === 400) { const t = await r.text().catch(() => ''); return /registration token|UNREGISTERED|INVALID_ARGUMENT.*token/i.test(t) ? 410 : 400; }
  return r.status;
}

/* ---------- lecture des abonnements de la classe (avec le jeton de l'expéditeur) ---------- */
function val(f) { if (!f) return null; if ('stringValue' in f) return f.stringValue; if ('integerValue' in f) return +f.integerValue; if ('doubleValue' in f) return f.doubleValue; if ('booleanValue' in f) return f.booleanValue;
  if (f.mapValue) { const o = {}; Object.keys(f.mapValue.fields || {}).forEach(k => { o[k] = val(f.mapValue.fields[k]); }); return o; } return null; }
async function subsOf(code, tok) {
  const base = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/classes/' + encodeURIComponent(code) + '/push';
  const res = []; let page = '';
  for (let i = 0; i < 5; i++) {
    const r = await fetch(base + '?pageSize=300' + (page ? '&pageToken=' + encodeURIComponent(page) : ''), { headers: { Authorization: 'Bearer ' + tok } });
    if (r.status === 403 || r.status === 401) return null; if (!r.ok) break;
    const j = await r.json(); (j.documents || []).forEach(d => { const o = {}; Object.keys(d.fields || {}).forEach(k => { o[k] = val(d.fields[k]); }); o._id = d.name.split('/').pop(); if (!o.uid) o.uid = o._id.split('__')[0]; res.push(o); });
    if (!j.nextPageToken) break; page = j.nextPageToken;
  }
  return res;
}

export async function onRequestGet(context) {
  const env = context.env;
  if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return out({ error: 'non_configure' }, 503);
  const publicKey = String(env.VAPID_PUBLIC).replace(/\s+/g, '').replace(/=+$/, '');
  /* ?check=1 : vérifie que la clé privée correspond bien à la clé publique (sinon aucune notification ne part) */
  if (new URL(context.request.url).searchParams.get('check')) {
    let vapid = true, err = ''; try { VKEY = null; await vapidKey(env); } catch (e) { vapid = false; err = String(e && e.message || e).slice(0, 120); }
    let fcm = !!fcmAccount(env), fcmErr = ''; if (fcm) { try { await fcmAccess(fcmAccount(env)); } catch (e) { fcm = false; fcmErr = String(e && e.message || e).slice(0, 120); } }
    return out({ publicKey, vapid, err, fcm, fcmSet: !!env.FCM_SERVICE_ACCOUNT, fcmErr });
  }
  return new Response(JSON.stringify({ publicKey }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' } });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return out({ error: 'non_configure' }, 503);
  const self = new URL(request.url), src = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let srcHost = ''; try { srcHost = new URL(src).host; } catch (e) {}
  const extra = String(env.ALLOWED_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!srcHost || (srcHost !== self.host && extra.indexOf(srcHost) < 0)) return out({ error: 'origine' }, 403);
  const tok = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  let who = null; try { who = await verifyToken(tok); } catch (e) { who = null; } if (!who) return out({ error: 'auth' }, 401);
  let b = {}; try { b = await request.json(); } catch (e) {}
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (!code) return out({ error: 'code' }, 400);
  /* limite : 40 envois / minute / personne (compteur au bord) */
  try { const cache = caches.default, min = Math.floor(Date.now() / 60000), qk = new Request('https://push.quota/' + who.uid + '/' + min);
    const q = await cache.match(qk), n = q ? +(await q.text()) || 0 : 0; if (n >= 40) return out({ error: 'trop' }, 429);
    context.waitUntil(cache.put(qk, new Response(String(n + 1), { headers: { 'Cache-Control': 'public, max-age=70' } }))); } catch (e) {}
  const subs = await subsOf(code, tok); if (subs === null) return out({ error: 'classe' }, 403);
  const kind = String(b.kind || 'msg').slice(0, 12), to = Array.isArray(b.to) ? b.to.map(String) : null, except = Array.isArray(b.except) ? b.except.map(String) : [];
  const payload = JSON.stringify({ k: kind, c: code, t: String(b.title || 'Brio').slice(0, 80), b: String(b.body || '').slice(0, 220), u: String(b.url || ('classe.html?classe=' + code)).slice(0, 200), g: String(b.tag || ('cls-' + code + '-' + kind)).slice(0, 60), f: who.uid });
  const fromEp = String(b.fromEp || b.ep || ''), fromFcm = String(b.fcm || '');
  const hasFcm = !!fcmAccount(env);
  /* appareils qui ont l'appli Android : on les joint directement (FCM) et on ne double pas avec la notification du navigateur */
  const viaApp = new Set(hasFcm ? subs.filter(s => s.fcm && s.wep).map(s => s.wep) : []);
  const web = s => s.endpoint && s.keys && s.keys.p256dh && s.keys.auth && /^https:\/\//.test(s.endpoint) && !viaApp.has(s.endpoint);
  const app = s => hasFcm && typeof s.fcm === 'string' && s.fcm.length > 20;
  const valid = s => web(s) || app(s);
  let targets;
  if (kind === 'test') {
    /* TEST DE SONNERIE : uniquement CET appareil de l'expéditeur (son abonnement exact) */
    targets = subs.filter(s => s.uid === who.uid && ((web(s) && fromEp && s.endpoint === fromEp) || (app(s) && fromFcm && s.fcm === fromFcm) || (valid(s) && !fromEp && !fromFcm)));
    if (!targets.length) return out({ ok: false, error: 'pas_abonne', mine: subs.filter(s => s.uid === who.uid).length });
  } else {
    /* appel : tous les appareils des autres membres + les AUTRES appareils de l'expéditeur (pas celui d'où il appelle) ;
       autres envois : jamais à l'expéditeur */
    targets = subs.filter(s => valid(s) && (s.uid !== who.uid || (kind === 'appel' && (fromEp || fromFcm) && s.endpoint !== fromEp && (!s.fcm || s.fcm !== fromFcm) && (!s.wep || s.wep !== fromEp)))
      && (!to || to.indexOf(s.uid) >= 0) && except.indexOf(s.uid) < 0 && !(s.mute && s.mute[kind === 'appel' ? 'appel' : 'msg']));
  }
  const opt = { ttl: kind === 'appel' || kind === 'test' ? 120 : kind === 'seance' ? 3600 : 86400, urgency: 'high', topic: ('c' + code + kind).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32), subject: 'https://' + self.host };
  const run = async () => {
    let sent = 0, gone = 0, failed = 0; const goneD = [], codes = [], detail = [];
    for (let i = 0; i < targets.length; i += 20) {
      const res = await Promise.allSettled(targets.slice(i, i + 20).map(s => app(s) ? sendFcm(env, s, payload, opt) : sendOne(env, s, payload, opt)));
      res.forEach((r, k) => { const st = r.status === 'fulfilled' ? r.value : 0; codes.push(st); detail.push({ via: app(targets[i + k]) ? 'app' : 'web', st: st, err: r.status === 'rejected' ? String(r.reason && r.reason.message || r.reason).slice(0, 80) : undefined }); if (st >= 200 && st < 300) sent++; else if (st === 404 || st === 410) { gone++; goneD.push(targets[i + k]._id); } else failed++; });
    }
    /* abonnements expirés : supprimés (réussit pour ses propres appareils ou si l'expéditeur est le prof) */
    if (goneD.length) await Promise.all(goneD.map(id => fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/classes/' + encodeURIComponent(code) + '/push/' + encodeURIComponent(id), { method: 'DELETE', headers: { Authorization: 'Bearer ' + tok } }).catch(() => {})));
    return { sent, gone, failed, total: targets.length, codes: codes.slice(0, 10), detail: detail.slice(0, 10), fcm: hasFcm };
  };
  /* test différé : laisse le temps de verrouiller le téléphone ou de quitter l'appli */
  const delay = kind === 'test' ? Math.max(0, Math.min(15, +b.delay || 0)) : 0;
  if (delay) { context.waitUntil(new Promise(z => setTimeout(z, delay * 1000)).then(run).catch(() => {})); return out({ ok: true, scheduled: delay, total: targets.length }); }
  const r = await run();
  return out(Object.assign({ ok: true }, r));
}
