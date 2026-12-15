/**
 * Brio — GESTION DES COMPTES (administrateur uniquement, vérifié par le serveur)
 * -----------------------------------------------------------------------
 *   GET  /api/comptes                     → { ok, users:[{uid,email,name,verified,providers,createdAt,lastLoginAt,disabled}] }
 *        (liste officielle de Firebase Authentication : on voit les adresses NON confirmées)
 *   POST /api/comptes  { uids:[...] }     → { ok, deleted:[uid], failed:[{uid,error}] }
 *        supprime DÉFINITIVEMENT : le compte de connexion (Firebase Authentication), sa fiche « users »
 *        et ses mesures d'audience. Un compte administrateur ne peut jamais être supprimé ici.
 * Le compte de service (secret FIREBASE_SERVICE_ACCOUNT ou FCM_SERVICE_ACCOUNT) fait l'opération.
 */
import { verifyToken, saToken } from './premium.js';
import { admins } from './admin.js';

const PROJECT = 'plan-de-bataille-fffbd';
const IDT = 'https://identitytoolkit.googleapis.com/v1/projects/' + PROJECT;
const DOCS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const S_AUTH = 'https://www.googleapis.com/auth/identitytoolkit';
const S_DB = 'https://www.googleapis.com/auth/datastore';
const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: H });

async function admin(request, env) {
  const who = await verifyToken((request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')).catch(() => null);
  if (!who || !who.verified || admins(env).indexOf(who.email) < 0) return null;
  return who;
}
function sameSite(request, env) {
  const self = new URL(request.url).host, src = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let h = ''; try { h = new URL(src).host; } catch (e) {}
  const extra = String(env.ALLOWED_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
  return !!h && (h === self || extra.indexOf(h) >= 0);
}
function droits(status, txt) {
  if (status === 403 || /PERMISSION|insufficient/i.test(txt || ''))
    return 'Le compte de service n’a pas le droit de gérer les comptes. Utilise la clé « Firebase Admin SDK » (Paramètres du projet → Comptes de service) dans le secret FIREBASE_SERVICE_ACCOUNT.';
  return 'Erreur du service des comptes (' + status + ').';
}
export function liste(raw) {
  return (raw || []).map(u => ({
    uid: u.localId, email: String(u.email || '').toLowerCase(), name: u.displayName || '', photo: u.photoUrl || '',
    verified: u.emailVerified === true, providers: (u.providerUserInfo || []).map(p => p.providerId),
    createdAt: Number(u.createdAt || 0), lastLoginAt: Number(u.lastLoginAt || 0) || Date.parse(u.lastRefreshAt || '') || 0, disabled: u.disabled === true
  }));
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!(await admin(request, env))) return out({ ok: false, error: 'Réservé à l’administrateur.' }, 403);
  let at; try { at = await saToken(env, S_AUTH); } catch (e) { at = null; }
  if (!at) return out({ ok: false, error: 'Compte de service absent ou invalide (secret FIREBASE_SERVICE_ACCOUNT).' }, 503);
  const all = []; let next = '';
  for (let i = 0; i < 20; i++) {
    const r = await fetch(IDT + '/accounts:batchGet?maxResults=1000' + (next ? '&nextPageToken=' + encodeURIComponent(next) : ''), { headers: { Authorization: 'Bearer ' + at } });
    if (!r.ok) { const t = await r.text().catch(() => ''); return out({ ok: false, error: droits(r.status, t) }, 502); }
    const j = await r.json(); (j.users || []).forEach(u => all.push(u)); next = j.nextPageToken || ''; if (!next) break;
  }
  return out({ ok: true, users: liste(all), admins: admins(env) });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameSite(request, env)) return out({ ok: false, error: 'Requête refusée.' }, 403);
  const me = await admin(request, env);
  if (!me) return out({ ok: false, error: 'Réservé à l’administrateur.' }, 403);
  let b = {}; try { b = await request.json(); } catch (e) {}
  const uids = Array.from(new Set((Array.isArray(b.uids) ? b.uids : []).map(x => String(x || '').trim()).filter(x => /^[A-Za-z0-9_-]{6,128}$/.test(x)))).slice(0, 50);
  if (!uids.length) return out({ ok: false, error: 'Aucun compte sélectionné.' }, 400);
  let at, ad; try { at = await saToken(env, S_AUTH); ad = await saToken(env, S_DB); } catch (e) { at = null; }
  if (!at || !ad) return out({ ok: false, error: 'Compte de service absent ou invalide (secret FIREBASE_SERVICE_ACCOUNT).' }, 503);
  /* sécurité : jamais un administrateur (ni soi-même) */
  const lk = await fetch(IDT + '/accounts:lookup', { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ localId: uids }) });
  if (!lk.ok) { const t = await lk.text().catch(() => ''); return out({ ok: false, error: droits(lk.status, t) }, 502); }
  const found = {}; ((await lk.json()).users || []).forEach(u => { found[u.localId] = String(u.email || '').toLowerCase(); });
  const adm = admins(env), deleted = [], failed = [];
  for (const uid of uids) {
    if (uid === me.uid || (found[uid] && adm.indexOf(found[uid]) >= 0)) { failed.push({ uid, error: 'Compte administrateur : jamais supprimé.' }); continue; }
    try {
      if (found[uid] !== undefined) {
        const r = await fetch(IDT + '/accounts:delete', { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ localId: uid }) });
        if (!r.ok) { const t = await r.text().catch(() => ''); if (!/USER_NOT_FOUND/.test(t)) throw new Error(droits(r.status, t)); }
      }
      const d = await fetch(DOCS + '/users/' + encodeURIComponent(uid), { method: 'DELETE', headers: { Authorization: 'Bearer ' + ad } });
      if (!d.ok && d.status !== 404) throw new Error('fiche ' + d.status);
      /* mesures d'audience rattachées à ce compte (au mieux) */
      try {
        const q = await fetch(DOCS + ':runQuery', { method: 'POST', headers: { Authorization: 'Bearer ' + ad, 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'analytics_visitors' }], where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: uid } } }, limit: 50 } }) });
        if (q.ok) { const rows = await q.json(); for (const x of (Array.isArray(rows) ? rows : [])) { if (x && x.document && x.document.name) await fetch('https://firestore.googleapis.com/v1/' + x.document.name, { method: 'DELETE', headers: { Authorization: 'Bearer ' + ad } }); } }
      } catch (e) {}
      deleted.push(uid);
    } catch (e) { failed.push({ uid, error: String(e && e.message || e).slice(0, 200) }); }
  }
  return out({ ok: true, deleted, failed });
}
