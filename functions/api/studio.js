/**
 * Brio — VOIX STUDIO (ElevenLabs), réservée aux comptes Premium.
 * -----------------------------------------------------------------------
 * La clé ElevenLabs reste sur le serveur : variable SECRÈTE Cloudflare
 * « ELEVENLABS_API_KEY » (jamais dans le code, jamais dans le navigateur).
 *
 *   POST /api/studio   { text, voice: "studio"|"nicolas"|"elodie"|"tariq"|"hoda", voiceId?, lang }
 *                      + en-tête Authorization: Bearer <jeton Firebase>
 *   → audio/mpeg   |   JSON { error: "premium" | "quota" | "jour" | "occupe" | "voix" | "auth" | "origine" | … }
 *   GET  /api/studio   → { voices: [{ key, name, lang, role }] }   (le casting, sans secret)
 *
 * Modèle : eleven_multilingual_v2 (français ET arabe prononcés naturellement).
 *
 * Protections :
 *  1. seulement depuis le site lui-même (Origin / Referer) ;
 *  2. jeton Firebase VÉRIFIÉ (signature RSA de Google, projet, expiration) ;
 *  3. compte Premium actif (users/{uid}.plan lu avec le jeton de l'élève) ;
 *  4. voix autorisées uniquement (LISTE BLANCHE ci-dessous : 5 voix) ; texte ≤ 900 caractères ;
 *  5. quota par élève et par jour (ELEVEN_DAILY_CHARS, 6000 par défaut ≈ une vidéo de 6 min) ;
 *  6. cache : un même texte n'est jamais payé deux fois ;
 *  7. limite de crédits posée sur la clé elle-même (tableau de bord ElevenLabs).
 */
const PROJECT = 'plan-de-bataille-fffbd';
const ADMIN = 'saad.quickcash@gmail.com';
/* LISTE BLANCHE des voix (l'identifiant d'une voix n'est pas un secret). Toute autre voix est refusée.
   « studio » = la voix déjà configurée (narrateur FR). Son nom affiché se règle par la variable STUDIO_NARRATOR_NAME. */
const VOICES = {
  studio:  { id: '2Kq7CyAYFCD4htNaglDX', name: 'Voix Studio', lang: 'fr', role: 'Narrateur documentaire, posé : histoire, culture, cours approfondis' },
  nicolas: { id: 'AmMsHJaCw4BtwV3KoUXF', name: 'Nicolas', lang: 'fr', role: 'Dynamique, moderne : capsules courtes, sciences, tech' },
  elodie:  { id: 'n9w8pJiXGGWBHpXrLmAm', name: 'Élodie', lang: 'fr', role: 'Claire, expressive : pédagogie, littérature, récit, duo FR' },
  tariq:   { id: '18HMWpalD7cscJTD8lEY', name: 'Tariq', lang: 'ar', role: 'فصحى رصينة : التاريخ والجغرافيا، التربية الإسلامية، الوثائقي' },
  hoda:    { id: 'meAbY2VpJkt1q46qk56T', name: 'Hoda', lang: 'ar', role: 'فصحى واضحة وتربوية : الشرح، اللغة العربية، الحوار' }
};
/* modèle : eleven_flash_v2_5 en priorité (≈ 4× plus rapide, coût réduit), repli automatique eleven_multilingual_v2
   si le modèle rapide refuse la requête. Surcharge possible : variables ELEVEN_MODEL / ELEVEN_MODEL_AR (Cloudflare). */
const MODEL = 'eleven_flash_v2_5', MODEL_FB = 'eleven_multilingual_v2';
/* arabe : eleven_multilingual_v2 par défaut (Flash déforme les années et nombres arabes : « 1914 », « 28 يونيو ») */
function modelsFor(env, lang) { const m = String(lang === 'ar' ? (env.ELEVEN_MODEL_AR || MODEL_FB) : (env.ELEVEN_MODEL || MODEL)).trim(); return m === MODEL_FB ? [MODEL_FB] : [m, MODEL_FB]; }
function voiceOf(b) {
  const k = String(b.voice || '').toLowerCase(); if (VOICES[k]) return Object.assign({ key: k }, VOICES[k]);
  const id = String(b.voiceId || ''); if (id) { for (const kk in VOICES) if (VOICES[kk].id === id) return Object.assign({ key: kk }, VOICES[kk]); return null; }
  return b.voice ? null : Object.assign({ key: 'studio' }, VOICES.studio);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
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
  const V = voiceOf(b); if (!V) return err('voix', 400);
  const text = String(b.text || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 900); if (!text) return err('vide', 400);
  const lang = /^ar/i.test(b.lang || '') ? 'ar' : 'fr', models = modelsFor(env, lang), model = models[0];
  const cache = caches.default, ck = new Request('https://studio.cache/' + (await sha(V.id + '|' + model + '|' + text)), { method: 'GET' });
  /* 6. déjà fabriqué ? gratuit */
  try { const hit = await cache.match(ck); if (hit) { const h = new Headers(hit.headers); h.set('X-Studio', 'cache'); return new Response(hit.body, { status: 200, headers: h }); } } catch (e) {}
  /* 5. quota du jour (compteur au bord, par élève) */
  const day = new Date().toISOString().slice(0, 10), qk = new Request('https://studio.quota/' + who.uid + '/' + day, { method: 'GET' }), daily = +(env.ELEVEN_DAILY_CHARS || 6000);
  let used = 0; try { const q = await cache.match(qk); if (q) used = +(await q.text()) || 0; } catch (e) {}
  if (who.email !== ADMIN && used + text.length > daily) return err('jour', 429, { used: used, limit: daily });
  /* appel ElevenLabs — JSON UTF-8 strict ; « trop de requêtes simultanées » (429) : 2 nouvelles tentatives espacées */
  const vs = lang === 'ar' ? { stability: 0.55, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true } : { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true };
  const mkPayload = m => new TextEncoder().encode(JSON.stringify(Object.assign({ text: text, model_id: m, voice_settings: vs }, /flash_v2_5|turbo_v2_5/.test(m) ? { language_code: lang } : {})));
  let r = null, body = '', used_model = model, payload = mkPayload(model);
  for (let a = 0, mi = 0; a < 4; a++) {
    r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + V.id + '?output_format=mp3_44100_128', {
      method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json; charset=utf-8', Accept: 'audio/mpeg' }, body: payload });
    if (r.ok) break;
    body = await r.text().catch(() => '');
    if ((r.status === 429 && !/quota|credit/i.test(body)) || r.status === 503) { if (a < 3) { await sleep(700 * (a + 1) + Math.floor(Math.random() * 300)); continue; } return err('occupe', 429, { status: r.status }); }
    /* le modèle rapide refuse (modèle/langue non pris en charge, erreur interne) → même requête avec eleven_multilingual_v2 */
    const quotaE = r.status === 402 || /quota_exceeded|credits|insufficient/i.test(body), voiceE = /voice_not_found|voice does not exist/i.test(body);
    if (!quotaE && !voiceE && mi + 1 < models.length && [400, 404, 422, 500, 502].indexOf(r.status) >= 0) { mi++; used_model = models[mi]; payload = mkPayload(used_model); continue; }
    break;
  }
  if (!r.ok) { const quota = r.status === 402 || /quota_exceeded|credits|insufficient/i.test(body) || (r.status === 401 && /quota|credit|limit/i.test(body));
    if (quota) return err('quota', 402, { status: r.status });
    if (r.status === 404 || /voice_not_found|voice does not exist/i.test(body)) return err('voix_indispo', 502, { status: r.status, voice: V.key });
    return err('eleven', 502, { status: r.status }); }
  const audio = await r.arrayBuffer();
  const res = new Response(audio, { status: 200, headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400', 'X-Studio': 'new', 'X-Studio-Voice': V.key, 'X-Studio-Model': used_model } });
  try { context.waitUntil(Promise.all([
    cache.put(ck, new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=2592000' } })),
    cache.put(qk, new Response(String(used + text.length), { headers: { 'Cache-Control': 'public, max-age=90000' } }))
  ])); } catch (e) {}
  return res;
}
export async function onRequestGet(context) {
  const env = (context && context.env) || {}, nn = String(env.STUDIO_NARRATOR_NAME || '').trim().slice(0, 40);
  return new Response(JSON.stringify({ model: modelsFor(env, 'fr')[0], fallback: MODEL_FB, voices: Object.keys(VOICES).map(k => ({ key: k, name: k === 'studio' && nn ? nn : VOICES[k].name, lang: VOICES[k].lang, role: VOICES[k].role })) }), { headers: JSON_H });
}
