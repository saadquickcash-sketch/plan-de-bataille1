/**
 * Brio — ACTIVATION D'UN CODE PREMIUM, entièrement côté serveur.
 * -----------------------------------------------------------------------
 *   POST /api/premium  { code }   + en-tête Authorization: Bearer <jeton Firebase>
 *   → { ok:true, days, until }  |  { ok:false, error }
 *   GET  /api/premium → état du plan du compte, relu côté serveur (voir plus bas)
 *
 * Pourquoi côté serveur : les règles Firestore interdisent désormais au navigateur d'écrire le champ
 * « plan » d'un compte et de lire/modifier les codes. Seul ce serveur, avec le compte de service
 * Firebase (secret FIREBASE_SERVICE_ACCOUNT, ou à défaut FCM_SERVICE_ACCOUNT), vérifie le code,
 * le marque comme utilisé et accorde Premium — en une seule opération atomique (impossible
 * d'utiliser deux fois le même code, même en cliquant deux fois en même temps).
 */
const PROJECT = 'plan-de-bataille-fffbd';
const JSON_H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: JSON_H });
const te = new TextEncoder();
function b64u(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
function ub64(u) { u = new Uint8Array(u); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

/* ---------- jeton Firebase de l'élève (signature RSA de Google vérifiée) ---------- */
let JWKS = null, JWKS_AT = 0;
async function jwks() {
  if (JWKS && Date.now() - JWKS_AT < 3600e3) return JWKS;
  const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  const j = await r.json(); JWKS = {}; (j.keys || []).forEach(k => { JWKS[k.kid] = k; }); JWKS_AT = Date.now(); return JWKS;
}
export async function verifyToken(tok) {
  const p = String(tok || '').split('.'); if (p.length !== 3) return null;
  let head, body; try { head = JSON.parse(new TextDecoder().decode(b64u(p[0]))); body = JSON.parse(new TextDecoder().decode(b64u(p[1]))); } catch (e) { return null; }
  if (head.alg !== 'RS256') return null; const now = Math.floor(Date.now() / 1000);
  if (body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || !body.sub || body.exp < now || body.iat > now + 300) return null;
  let keys = await jwks(), jwk = keys[head.kid]; if (!jwk) { JWKS = null; keys = await jwks(); jwk = keys[head.kid]; } if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), te.encode(p[0] + '.' + p[1]));
  return ok ? { uid: body.sub, email: String(body.email || '').toLowerCase(), verified: body.email_verified === true } : null;
}

/* ---------- compte de service Firebase → accès administrateur à Firestore ---------- */
const ATS = {};
function account(env) { try { const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT || env.FCM_SERVICE_ACCOUNT || ''); return sa && sa.client_email && sa.private_key ? sa : null; } catch (e) { return null; } }
/* jeton OAuth du compte de service pour une portée donnée (Firestore, gestion des comptes…) */
export async function saToken(env, scope) {
  const sa = account(env); if (!sa) return null;
  const k = scope + '|' + sa.client_email, c = ATS[k];
  if (c && c.exp > Date.now() + 60000) return c.tok;
  const now = Math.floor(Date.now() / 1000);
  const h = ub64(te.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))), cl = ub64(te.encode(JSON.stringify({ iss: sa.client_email, scope, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })));
  const der = b64u(String(sa.private_key).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '').replace(/\+/g, '-').replace(/\//g, '_'));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, te.encode(h + '.' + cl));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + h + '.' + cl + '.' + ub64(sig) });
  if (!r.ok) throw new Error('oauth ' + r.status);
  const j = await r.json(); ATS[k] = { tok: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }; return j.access_token;
}
export async function adminToken(env) { return saToken(env, 'https://www.googleapis.com/auth/datastore'); }

/* ---------- Firestore REST ---------- */
export const DOCS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
function val(f) { if (!f) return null; if ('stringValue' in f) return f.stringValue; if ('integerValue' in f) return +f.integerValue; if ('doubleValue' in f) return f.doubleValue; if ('booleanValue' in f) return f.booleanValue; if ('nullValue' in f) return null;
  if (f.mapValue) { const o = {}; Object.keys(f.mapValue.fields || {}).forEach(k => { o[k] = val(f.mapValue.fields[k]); }); return o; } return null; }
export function enc(v) { if (v === null || v === undefined) return { nullValue: null }; if (typeof v === 'boolean') return { booleanValue: v }; if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v }; const f = {}; Object.keys(v).forEach(k => { f[k] = enc(v[k]); }); return { mapValue: { fields: f } }; }
export async function getDoc(path, at) { const r = await fetch(DOCS + '/' + path, { headers: { Authorization: 'Bearer ' + at } }); if (r.status === 404) return null; if (!r.ok) throw new Error('lecture ' + r.status);
  const d = await r.json(), o = {}; Object.keys(d.fields || {}).forEach(k => { o[k] = val(d.fields[k]); }); return { data: o, updateTime: d.updateTime }; }

/* même calcul que premium.js (côté navigateur, pour l'affichage) */
export function computeRedeem(codeDoc, uid, now, currentUntil) {
  if (!codeDoc) return { error: 'Code introuvable. Vérifie les lettres et réessaie.' };
  if (codeDoc.usedBy && codeDoc.usedBy !== uid) return { error: 'Ce code a déjà été utilisé sur un autre compte.' };
  if (codeDoc.active === false && codeDoc.usedBy === uid) return { error: 'Tu as déjà utilisé ce code sur ton compte.' };
  if (codeDoc.active === false) return { error: 'Ce code n’est plus valable.' };
  if (codeDoc.expires && Number(codeDoc.expires) < now) return { error: 'Ce code a expiré.' };
  const days = Number(codeDoc.days || (codeDoc.months ? codeDoc.months * 30 : 0) || 0);
  if (!(days > 0) || days > 3660) return { error: 'Ce code est invalide (durée manquante).' };
  const base = Math.max(now, Number(currentUntil || 0) || 0);
  return { days, newUntil: base + days * 86400000 };
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const self = new URL(request.url).host, src = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let srcHost = ''; try { srcHost = new URL(src).host; } catch (e) {}
  const extra = String(env.ALLOWED_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!srcHost || (srcHost !== self && extra.indexOf(srcHost) < 0)) return out({ ok: false, error: 'Requête refusée.' }, 403);
  const who = await verifyToken((request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')).catch(() => null);
  if (!who) return out({ ok: false, error: 'Connecte-toi d’abord (bouton « Compte »), puis entre ton code.' }, 401);
  if (!who.verified) return out({ ok: false, error: 'Confirme d’abord ton adresse e-mail (lien reçu par e-mail), puis entre ton code.' }, 403);
  let b = {}; try { b = await request.json(); } catch (e) {}
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24);
  if (code.length < 4) return out({ ok: false, error: 'Entre un code valide.' }, 400);
  /* anti-essais en rafale : 8 tentatives / 10 min / compte */
  try { const cache = caches.default, k = new Request('https://premium.essais/' + who.uid + '/' + Math.floor(Date.now() / 600000)), q = await cache.match(k), n = q ? +(await q.text()) || 0 : 0;
    if (n >= 8) return out({ ok: false, error: 'Trop d’essais. Réessaie dans quelques minutes.' }, 429);
    context.waitUntil(cache.put(k, new Response(String(n + 1), { headers: { 'Cache-Control': 'public, max-age=700' } }))); } catch (e) {}
  let at; try { at = await adminToken(env); } catch (e) { at = null; }
  if (!at) return out({ ok: false, error: 'L’activation des codes est momentanément indisponible. Réessaie plus tard.', why: 'compte_service' }, 503);
  try {
    const [cd, ud] = await Promise.all([getDoc('premium_codes/' + code, at), getDoc('users/' + who.uid, at)]);
    const cur = ud && ud.data.plan && ud.data.plan.plan === 'premium' ? Number(ud.data.plan.until || 0) : 0;
    const now = Date.now(), res = computeRedeem(cd && cd.data, who.uid, now, cur);
    if (res.error) return out({ ok: false, error: res.error });
    const plan = { plan: 'premium', until: res.newUntil, since: now, code: code };
    /* une seule écriture atomique : le code n'est accepté que s'il n'a pas changé depuis la lecture */
    const r = await fetch(DOCS.replace(/\/documents$/, '/documents:commit'), { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [
      { update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/premium_codes/' + code, fields: { usedBy: enc(who.uid), usedAt: enc(now), active: enc(false), usedEmail: enc(who.email) } },
        updateMask: { fieldPaths: ['usedBy', 'usedAt', 'active', 'usedEmail'] }, currentDocument: { updateTime: cd.updateTime } },
      { update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/users/' + who.uid, fields: { plan: enc(plan), updatedAt: enc(now) } },
        updateMask: { fieldPaths: ['plan', 'updatedAt'] } }
    ] }) });
    if (r.status === 400 || r.status === 409 || r.status === 412) return out({ ok: false, error: 'Ce code vient d’être utilisé. Réessaie ou contacte-nous.' });
    if (!r.ok) throw new Error('écriture ' + r.status);
    return out({ ok: true, days: res.days, until: res.newUntil, plan });
  } catch (e) {
    return out({ ok: false, error: 'Impossible de valider le code pour le moment. Réessaie plus tard.', why: String(e && e.message || e).slice(0, 80) }, 502);
  }
}

/* ---------- ÉTAT DU PLAN (lecture serveur, source de vérité) ----------
 *   GET /api/premium   + Authorization: Bearer <jeton Firebase>
 *   → { ok:true, active, plan }   (plan = celui du compte, relu côté serveur)
 * Si le compte a utilisé des codes mais que son plan manque (écriture perdue, ancienne version…),
 * le plan est RECONSTRUIT à partir des codes utilisés par ce compte, puis réécrit (auto-réparation). */
export function planOk(p, now) { return !!(p && p.plan === 'premium' && (!Number(p.until || 0) || Number(p.until) > (now || Date.now()))); }
export function planFromCodes(codes, now) {
  const list = (codes || []).filter(c => c && Number(c.usedAt) > 0).sort((a, b) => Number(a.usedAt) - Number(b.usedAt));
  let until = 0, since = 0, last = '';
  list.forEach(c => { const days = Number(c.days || (c.months ? c.months * 30 : 0) || 0); if (!(days > 0) || days > 3660) return;
    const base = Math.max(Number(c.usedAt), until); until = base + days * 86400000; if (!since) since = Number(c.usedAt); last = c.id || last; });
  return until > (now || Date.now()) ? { plan: 'premium', until, since, code: last } : null;
}
async function usedCodes(uid, at) {
  const r = await fetch(DOCS + ':runQuery', { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: {
    from: [{ collectionId: 'premium_codes' }], where: { fieldFilter: { field: { fieldPath: 'usedBy' }, op: 'EQUAL', value: { stringValue: uid } } }, limit: 60 } }) });
  if (!r.ok) throw new Error('codes ' + r.status);
  const rows = await r.json(); const outL = [];
  (Array.isArray(rows) ? rows : []).forEach(x => { if (!x || !x.document) return; const o = {}; Object.keys(x.document.fields || {}).forEach(k => { o[k] = val(x.document.fields[k]); }); o.id = String(x.document.name || '').split('/').pop(); outL.push(o); });
  return outL;
}
export async function onRequestGet(context) {
  const { request, env } = context;
  const who = await verifyToken((request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')).catch(() => null);
  if (!who) return out({ ok: false, error: 'auth' }, 401);
  try { const cache = caches.default, k = new Request('https://premium.etat/' + who.uid + '/' + Math.floor(Date.now() / 600000)), q = await cache.match(k), n = q ? +(await q.text()) || 0 : 0;
    if (n >= 40) return out({ ok: false, error: 'trop' }, 429);
    context.waitUntil(cache.put(k, new Response(String(n + 1), { headers: { 'Cache-Control': 'public, max-age=700' } }))); } catch (e) {}
  let at; try { at = await adminToken(env); } catch (e) { at = null; }
  if (!at) return out({ ok: false, why: 'compte_service' }, 503);
  try {
    const now = Date.now(), ud = await getDoc('users/' + who.uid, at), p = ud && ud.data.plan && typeof ud.data.plan === 'object' ? ud.data.plan : null;
    if (planOk(p, now)) return out({ ok: true, active: true, plan: p });
    if (!(p && p.revoked)) {
      const fix = planFromCodes(await usedCodes(who.uid, at), now);
      if (fix) {
        const r = await fetch(DOCS.replace(/\/documents$/, '/documents:commit'), { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [
          { update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/users/' + who.uid, fields: { plan: enc(fix), updatedAt: enc(now) } }, updateMask: { fieldPaths: ['plan', 'updatedAt'] } } ] }) });
        return out({ ok: true, active: true, plan: fix, repaired: r.ok });
      }
    }
    return out({ ok: true, active: false, plan: p });
  } catch (e) {
    return out({ ok: false, why: String(e && e.message || e).slice(0, 80) }, 502);
  }
}
