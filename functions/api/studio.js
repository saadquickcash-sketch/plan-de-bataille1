/**
 * Brio — VOIX STUDIO (ElevenLabs), réservée aux comptes Premium.
 * -----------------------------------------------------------------------
 * La clé ElevenLabs reste sur le serveur : variable SECRÈTE Cloudflare
 * « ELEVENLABS_API_KEY » (jamais dans le code, jamais dans le navigateur).
 *
 *   POST /api/studio   { text, voice: "studio", lang }   + en-tête Authorization: Bearer <jeton Firebase>
 *   → audio/mpeg   |   JSON { error: "premium" | "quota" | "jour" | "auth" | "origine" | … }
 *
 * Protections :
 *  1. seulement depuis le site lui-même (Origin / Referer) ;
 *  2. jeton Firebase VÉRIFIÉ (signature RSA de Google, projet, expiration) ;
 *  3. compte Premium actif (users/{uid}.plan lu avec le jeton de l'élève) ;
 *  4. voix autorisées uniquement (liste ci-dessous) ; texte ≤ 900 caractères ;
 *  5. quota par élève et par jour (ELEVEN_DAILY_CHARS, 6000 par défaut ≈ une vidéo de 6 min) ;
 *  6. cache : un même texte n'est jamais payé deux fois ;
 *  7. limite de crédits posée sur la clé elle-même (tableau de bord ElevenLabs).
 */
const PROJECT = 'plan-de-bataille-fffbd';
const ADMIN = 'saad.quickcash@gmail.com';
/* voix autorisées (l'identifiant d'une voix n'est pas un secret). Pour en ajouter : une ligne de plus. */
const VOICES = {
  studio: { id: '2Kq7CyAYFCD4htNaglDX', name: 'Voix Studio' }
};
const JSON_H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
function err(code, status, extra) { return new Response(JSON.stringify(Object.assign({ error: code }, extra || {})), { status: status || 400, headers: JSON_H }); }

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
/* ---------- compte Premium ? (lecture du seul champ « plan », avec le jeton de l'élève) ---------- */
async function isPremium(uid, tok) {
  const u = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/users/' + encodeURIComponent(uid) + '?mask.fieldPaths=plan';
  const r = await fetch(u, { headers: { Authorization: 'Bearer ' + tok } }); if (!r.ok) return false;
  const d = await r.json(), f = d && d.fields && d.fields.plan && d.fields.plan.mapValue && d.fields.plan.mapValue.fields; if (!f) return false;
  const plan = f.plan && f.plan.stringValue, untilV = f.until ? Number(f.until.integerValue || f.until.doubleValue || 0) : 0;
  return plan === 'premium' && (!untilV || untilV > Date.now());
}
async function sha(s) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }

export async function onRequestPost(context) {
  const { request, env } = context;
  const key = env.ELEVENLABS_API_KEY; if (!key) return err('non_configure', 503);
  /* 1. origine */
  const self = new URL(request.url).host, src = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let srcHost = ''; try { srcHost = new URL(src).host; } catch (e) {}
  const extra = String(env.ALLOWED_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!srcHost || (srcHost !== self && extra.indexOf(srcHost) < 0)) return err('origine', 403);
  /* 2-3. élève connecté + Premium */
  const tok = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  let who = null; try { who = await verifyToken(tok); } catch (e) { who = null; } if (!who) return err('auth', 401);
  let prem = who.email === ADMIN; if (!prem) { try { prem = await isPremium(who.uid, tok); } catch (e) { prem = false; } } if (!prem) return err('premium', 403);
  /* 4. requête */
  let b = {}; try { b = await request.json(); } catch (e) {}
  const V = VOICES[String(b.voice || 'studio')]; if (!V) return err('voix', 400);
  const text = String(b.text || '').replace(/\s+/g, ' ').trim().slice(0, 900); if (!text) return err('vide', 400);
  const model = env.ELEVENLABS_MODEL || 'eleven_flash_v2_5', lang = /^ar/i.test(b.lang || '') ? 'ar' : 'fr';
  const cache = caches.default, ck = new Request('https://studio.cache/' + (await sha(V.id + '|' + model + '|' + text)), { method: 'GET' });
  /* 6. déjà fabriqué ? gratuit */
  try { const hit = await cache.match(ck); if (hit) { const h = new Headers(hit.headers); h.set('X-Studio', 'cache'); return new Response(hit.body, { status: 200, headers: h }); } } catch (e) {}
  /* 5. quota du jour (compteur au bord, par élève) */
  const day = new Date().toISOString().slice(0, 10), qk = new Request('https://studio.quota/' + who.uid + '/' + day, { method: 'GET' }), daily = +(env.ELEVEN_DAILY_CHARS || 6000);
  let used = 0; try { const q = await cache.match(qk); if (q) used = +(await q.text()) || 0; } catch (e) {}
  if (who.email !== ADMIN && used + text.length > daily) return err('jour', 429, { used: used, limit: daily });
  /* appel ElevenLabs */
  const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + V.id + '?output_format=mp3_44100_128', {
    method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: text, model_id: model, language_code: model.indexOf('v2_5') >= 0 || model.indexOf('v3') >= 0 ? lang : undefined, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true } })
  });
  if (!r.ok) { const t = await r.text().catch(() => ''); const quota = r.status === 401 && /quota|credit|limit/i.test(t) || r.status === 402 || /quota_exceeded|credits/i.test(t);
    return err(quota ? 'quota' : 'eleven', quota ? 402 : 502, { status: r.status }); }
  const audio = await r.arrayBuffer();
  const res = new Response(audio, { status: 200, headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400', 'X-Studio': 'new' } });
  try { context.waitUntil(Promise.all([
    cache.put(ck, new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=2592000' } })),
    cache.put(qk, new Response(String(used + text.length), { headers: { 'Cache-Control': 'public, max-age=90000' } }))
  ])); } catch (e) {}
  return res;
}
export async function onRequestGet() { return new Response(JSON.stringify({ voices: Object.keys(VOICES).map(k => ({ key: k, name: VOICES[k].name })) }), { headers: JSON_H }); }
