/* =====================================================================
   Brio — serveur de rappels (Cloudflare Worker, offre gratuite)
   ---------------------------------------------------------------------
   • Les élèves qui ont autorisé les notifications s'abonnent ici.
   • Chaque heure (Cron Trigger « 0 * * * * »), le Worker envoie un
     « signal » Web Push aux abonnés dont c'est l'heure de rappel
     (heure LOCALE de l'élève, 18 h par défaut).
   • Le message affiché est choisi par le service worker du site, sur
     l'appareil : il est personnalisé (série de jours, cartes à revoir…)
     sans qu'aucune donnée de l'élève ne quitte son téléphone.
   • Clés VAPID générées automatiquement au premier appel (stockées dans KV).
   Liaison requise : un espace KV nommé BRIO_PUSH.
   ===================================================================== */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...CORS } });

/* ---------- base64url ---------- */
function b64u(buf) {
  const b = new Uint8Array(buf); let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const b64uStr = (str) => b64u(new TextEncoder().encode(str));

/* ---------- clés VAPID (créées une seule fois) ---------- */
async function vapidKeys(env) {
  const saved = await env.BRIO_PUSH.get('vapid', 'json');
  if (saved && saved.priv && saved.pub) return saved;
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const priv = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));   // 65 octets, non compressée
  const k = { priv, pub };
  await env.BRIO_PUSH.put('vapid', JSON.stringify(k));
  return k;
}

/* ---------- jeton VAPID (JWT ES256) ---------- */
async function vapidJWT(keys, endpoint, subject) {
  const aud = new URL(endpoint).origin;
  const header = b64uStr(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const payload = b64uStr(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject }));
  const key = await crypto.subtle.importKey('jwk', keys.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(header + '.' + payload));
  return header + '.' + payload + '.' + b64u(sig);   // WebCrypto renvoie r||s (64 o) = format JWS
}

/* ---------- envoi d'un signal (sans contenu : pas de chiffrement nécessaire) ---------- */
async function sendTickle(env, keys, sub, subject) {
  const jwt = await vapidJWT(keys, sub.endpoint, subject);
  return fetch(sub.endpoint, {
    method: 'POST',
    headers: { TTL: '43200', Urgency: 'normal', Authorization: 'vapid t=' + jwt + ', k=' + keys.pub, 'Content-Length': '0' },
  });
}

async function subKey(endpoint) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  return 'sub:' + [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
const validHour = (h) => Number.isInteger(h) && h >= 0 && h <= 23;
const validTz = (t) => Number.isFinite(t) && t >= -14 * 60 && t <= 14 * 60;

/* heure locale de l'élève (tz = getTimezoneOffset() du navigateur, en minutes) */
function localHour(nowMs, tz) { return new Date(nowMs - tz * 60000).getUTCHours(); }
function localDay(nowMs, tz) { return new Date(nowMs - tz * 60000).toISOString().slice(0, 10); }
const validDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
/* faut-il envoyer maintenant ? heure prévue, pas encore révisé aujourd'hui, et rythme allégé si l'élève a décroché */
function isDue(s, nowMs) {
  const tz = s.tz || 0, hours = Array.isArray(s.hours) ? s.hours : [s.hour ?? 18];
  const h = localHour(nowMs, tz); if (!hours.includes(h)) return false;
  const today = localDay(nowMs, tz);
  if (s.seen === today) return false;                                   /* déjà révisé aujourd'hui : on ne dérange pas */
  if (s.seen) {
    const gap = Math.round((Date.parse(today) - Date.parse(s.seen)) / 86400000);
    if (gap > 60) return false;                                          /* abandon long : on arrête */
    if (gap > 14) return h === Math.min(...hours) && gap % 3 === 0;      /* 1 rappel tous les 3 jours */
  }
  return true;
}

async function runSchedule(env, nowMs) {
  const keys = await vapidKeys(env);
  const subject = env.CONTACT || 'https://brio.example';
  let cursor, sent = 0, removed = 0, due = 0;
  do {
    const page = await env.BRIO_PUSH.list({ prefix: 'sub:', cursor });
    for (const k of page.keys) {
      const s = await env.BRIO_PUSH.get(k.name, 'json'); if (!s) continue;
      if (!isDue(s, nowMs)) continue;
      due++;
      try {
        const r = await sendTickle(env, keys, s, subject);
        if (r.status === 404 || r.status === 410) { await env.BRIO_PUSH.delete(k.name); removed++; }
        else if (r.ok) sent++;
      } catch (e) { /* réseau : on réessaiera à la prochaine échéance */ }
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return { due, sent, removed };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    try {
      if (url.pathname === '/vapid') {                       // clé publique pour l'abonnement
        const k = await vapidKeys(env); return json({ publicKey: k.pub });
      }
      if (url.pathname === '/subscribe' && req.method === 'POST') {
        const body = await req.json();
        const s = body && body.subscription;
        if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 1000) return json({ ok: false, error: 'abonnement invalide' }, 400);
        let hours = Array.isArray(body.hours) ? body.hours.map(Number).filter(validHour).slice(0, 3) : [];
        if (!hours.length) hours = [18];
        const tz = validTz(Number(body.tz)) ? Number(body.tz) : 0;
        const seen = validDay(body.seen) ? body.seen : undefined;
        await env.BRIO_PUSH.put(await subKey(s.endpoint), JSON.stringify({ endpoint: s.endpoint, hours, tz, seen, t: Date.now() }));
        return json({ ok: true, hours, tz, seen });
      }
      if (url.pathname === '/unsubscribe' && req.method === 'POST') {
        const body = await req.json();
        if (body && typeof body.endpoint === 'string') await env.BRIO_PUSH.delete(await subKey(body.endpoint));
        return json({ ok: true });
      }
      if (url.pathname === '/test' && req.method === 'POST') {   // « Envoyer un rappel test » depuis le site
        const body = await req.json();
        const s = body && body.subscription;
        if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 1000) return json({ ok: false }, 400);
        const r = await sendTickle(env, await vapidKeys(env), s, env.CONTACT || 'https://brio.example');
        return json({ ok: r.ok, status: r.status });
      }
      if (url.pathname === '/' ) return json({ ok: true, service: 'Brio rappels' });
      return json({ ok: false, error: 'introuvable' }, 404);
    } catch (e) {
      return json({ ok: false, error: String(e && e.message || e) }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runSchedule(env, event.scheduledTime || Date.now()));
  },
  /* exporté pour les tests */
  _test: { vapidJWT, vapidKeys, localHour, localDay, isDue, runSchedule, subKey },
};
