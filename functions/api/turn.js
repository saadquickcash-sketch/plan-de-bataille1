/**
 * Brio — SALLE VOCALE : serveurs ICE (STUN/TURN) pour les appels de classe.
 * -----------------------------------------------------------------------
 *   POST /api/turn   + en-tête Authorization: Bearer <jeton Firebase>
 *   → { iceServers: [...], turn: true|false }
 *
 * Sans configuration : STUN seulement (marche sur la plupart des Wi-Fi).
 * Relais TURN (4G/5G, réseaux d'école, NAT strict) — variables SECRÈTES
 * Cloudflare Pages (jamais dans le code). Au choix :
 *  0. ExpressTURN (gratuit 1000 Go/mois, SANS carte bancaire) — ou tout serveur TURN fixe :
 *       TURN_SERVER   = adresse du relais (ex. relay1.expressturn.com:3478)
 *       TURN_USERNAME = nom d'utilisateur TURN
 *       TURN_PASSWORD = mot de passe TURN
 *  A. Open Relay / Metered (20 Go/mois) :
 *       METERED_APP      = nom de l'appli (ex. « brio » pour brio.metered.live)
 *       METERED_API_KEY  = clé API de l'identifiant TURN
 *  B. Cloudflare Realtime TURN (1000 Go/mois, carte bancaire demandée) :
 *       TURN_KEY_ID          = identifiant de la clé TURN
 *       TURN_KEY_API_TOKEN   = jeton API de cette clé
 * Identifiants TURN temporaires (4 h), seulement pour un compte Brio connecté
 * et depuis le site lui-même.
 */
const PROJECT = 'plan-de-bataille-fffbd';
const JSON_H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const STUN = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
function out(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: JSON_H }); }

/* ---------- vérification du jeton Firebase (sans bibliothèque) ---------- */
let JWKS = null, JWKS_AT = 0;
function b64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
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
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]));
  return ok ? { uid: body.sub, email: body.email || '' } : null;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const self = new URL(request.url).host, src = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let srcHost = ''; try { srcHost = new URL(src).host; } catch (e) {}
  const extra = String(env.ALLOWED_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!srcHost || (srcHost !== self && extra.indexOf(srcHost) < 0)) return out({ error: 'origine' }, 403);
  const tok = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  let who = null; try { who = await verifyToken(tok); } catch (e) { who = null; } if (!who) return out({ error: 'auth' }, 401);
  const hasTurn = l => l.some(x => [].concat(x.urls || []).some(u => /^turns?:/.test(u)));
  const clean = l => (l || []).map(x => Object.assign({}, x, { urls: [].concat(x.urls || []).filter(u => !/:53(\?|$)/.test(u)) })).filter(x => x.urls.length);
  const cf = !!(env.TURN_KEY_ID && env.TURN_KEY_API_TOKEN);
  /* 0. relais TURN fixe (ExpressTURN gratuit, ou autre) */
  if (!cf && env.TURN_SERVER && env.TURN_USERNAME && env.TURN_PASSWORD) {
    const list = String(env.TURN_SERVER).split(/[,\s]+/).map(x => x.trim()).filter(Boolean), urls = [];
    list.forEach(x => { if (/^turns?:/i.test(x)) { urls.push(x); return; }
      const h = x.replace(/^[a-z]+:\/\//i, '').replace(/\/.*$/, ''), hp = /:\d+$/.test(h) ? h : h + ':3478';
      urls.push('turn:' + hp + '?transport=udp', 'turn:' + hp + '?transport=tcp'); });
    if (urls.length) return out({ iceServers: STUN.concat([{ urls: urls, username: String(env.TURN_USERNAME).trim(), credential: String(env.TURN_PASSWORD).trim() }]), turn: true });
  }
  /* A. Open Relay / Metered */
  if (env.METERED_APP && env.METERED_API_KEY && !cf) {
    try {
      const app = String(env.METERED_APP).trim().replace(/^https?:\/\//, '').replace(/\.metered\.live.*$/, '').replace(/[^a-z0-9-]/gi, '');
      const r = await fetch('https://' + app + '.metered.live/api/v1/turn/credentials?apiKey=' + encodeURIComponent(String(env.METERED_API_KEY).trim()));
      if (!r.ok) return out({ iceServers: STUN, turn: false, status: r.status });
      let ice = await r.json(); if (ice && !Array.isArray(ice)) ice = ice.iceServers || [ice]; ice = clean(ice);
      return out({ iceServers: ice.length ? STUN.concat(ice) : STUN, turn: hasTurn(ice) });
    } catch (e) { return out({ iceServers: STUN, turn: false }); }
  }
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return out({ iceServers: STUN, turn: false });
  try {
    const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + env.TURN_KEY_ID + '/credentials/generate-ice-servers', {
      method: 'POST', headers: { Authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: 14400, customIdentifier: String(who.uid).slice(0, 60) }) });
    if (!r.ok) return out({ iceServers: STUN, turn: false, status: r.status });
    const j = await r.json(); let ice = j.iceServers; if (ice && !Array.isArray(ice)) ice = [ice];
    /* le port 53 est bloqué par les navigateurs : on le retire */
    ice = (ice || []).map(s => Object.assign({}, s, { urls: [].concat(s.urls || []).filter(u => !/:53(\?|$)/.test(u)) })).filter(s => s.urls.length);
    return out({ iceServers: ice.length ? ice : STUN, turn: ice.some(s => s.urls.some(u => /^turns?:/.test(u))) });
  } catch (e) { return out({ iceServers: STUN, turn: false }); }
}
export async function onRequestGet() { return out({ ok: true, info: 'POST avec un jeton Firebase' }); }
