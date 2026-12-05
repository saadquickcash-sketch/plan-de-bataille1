/**
 * Brio — voix EN LIGNE de repli (gratuite, sans clé ni API payante).
 * -----------------------------------------------------------------------
 * La vraie « voix de Brio » est construite dans le navigateur (brio-voice.js) :
 * voix neuronale locale + mise en scène (tempo, hauteur, silences) + mastering.
 * Ce point d'accès ne sert qu'au repli et à l'arabe : il renvoie le timbre brut,
 * phrase par phrase ; c'est brio-voice.js qui le met en scène.
 *
 *   GET /api/tts?lang=fr|ar&text=…   (ctx accepté et ignoré : il ne sert qu'au cache)
 * Réponses mises en cache au bord (edge) : une phrase déjà lue ne coûte plus rien.
 */
export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const cors = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=604800' };
  let text = url.searchParams.get('text') || '';
  let lang = (url.searchParams.get('lang') || 'fr').toLowerCase();
  if (!text && request.method === 'POST') { try { const b = await request.json(); text = b.text || ''; lang = (b.lang || lang).toLowerCase(); } catch (e) {} }
  const short = lang.slice(0, 2) === 'ar' ? 'ar' : 'fr';
  text = prepare(String(text || ''), short).slice(0, 1600);
  if (!text) return new Response('no text', { status: 400, headers: cors });
  let cache = null, cacheKey = null;
  try { cache = caches.default; cacheKey = new Request(url.toString(), { method: 'GET' }); const hit = await cache.match(cacheKey); if (hit) return hit; } catch (e) { cache = null; }
  try {
    const bytes = await translateTTS(text, short);
    const res = new Response(bytes, { status: 200, headers: Object.assign({}, cors, { 'Content-Type': 'audio/mpeg', 'X-TTS-Engine': 'gtx' }) });
    if (cache && cacheKey) { try { context.waitUntil(cache.put(cacheKey, res.clone())); } catch (e) {} }
    return res;
  } catch (e) {
    return new Response(JSON.stringify({ error: 'tts_error', detail: String((e && e.message) || e) }), { status: 502, headers: Object.assign({ 'Content-Type': 'application/json' }, cors) });
  }
}

/* ---------- Préparation du texte pour une diction naturelle ---------- */
function prepare(t, short) {
  t = t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')          // émojis : jamais lus
       .replace(/[*_#`>|~]/g, ' ').replace(/\s+/g, ' ').trim();
  if (short === 'fr') {
    t = t.replace(/\bQCM\b/g, 'Q.C.M.').replace(/\bSVT\b/g, 'S.V.T.').replace(/\bPC\b/g, 'physique-chimie')
         .replace(/\b1(?:ère|re|ʳᵉ)\s+Bac\b/gi, 'première bac').replace(/\b2(?:ème|e|ᵉ)\s+Bac\b/gi, 'deuxième bac')
         .replace(/\bSM\b/g, 'sciences maths').replace(/\bIA\b/g, 'I.A.').replace(/\bXP\b/g, 'points d\'expérience')
         .replace(/(\d)\s*%/g, '$1 pour cent').replace(/\s*&\s*/g, ' et ');
  }
  return t;
}

/* ---------- Google Translate TTS (découpé en <=180 caractères) ---------- */
async function translateTTS(text, short) {
  const chunks = chunkText(text, 180);
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';
  const parts = [];
  for (const c of chunks) {
    const g = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' +
              encodeURIComponent(short) + '&q=' + encodeURIComponent(c);
    const r = await fetch(g, { headers: { 'User-Agent': UA, 'Referer': 'https://translate.google.com/', 'Accept': 'audio/mpeg,*/*' } });
    if (!r.ok) throw new Error('gtx_http_' + r.status);
    const ab = new Uint8Array(await r.arrayBuffer());
    if (!ab.length) throw new Error('gtx_empty');
    parts.push(ab);
  }
  let total = 0; for (const p of parts) total += p.length;
  const out = new Uint8Array(total); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
function chunkText(t, max) {
  const out = [];
  const sentences = t.split(/([\.\!\?؟،؛;:\n])/).reduce((acc, cur, i) => {
    if (i % 2 === 0) acc.push(cur); else acc[acc.length - 1] += cur;
    return acc;
  }, []);
  let cur = '';
  for (let s of sentences) {
    s = (s || '').trim(); if (!s) continue;
    while (s.length > max) {
      let cut = s.lastIndexOf(' ', max); if (cut <= 0) cut = max;
      const piece = s.slice(0, cut).trim(); if (piece) out.push(piece);
      s = s.slice(cut).trim();
    }
    if (!s) continue;
    if ((cur + ' ' + s).trim().length <= max) cur = (cur ? cur + ' ' : '') + s;
    else { if (cur) out.push(cur); cur = s; }
  }
  if (cur) out.push(cur);
  return out;
}
