/**
 * Brio — Fonction serverless « IA Premium » (Cloudflare Pages Functions)
 * ------------------------------------------------------------------------------
 * Appelle un modèle IA PUISSANT en gardant la ou les clés SECRÈTES côté serveur.
 * Les clés n'apparaissent JAMAIS dans le site public.
 *
 * ▶ BASCULEMENT AUTOMATIQUE (plusieurs clés) — NOUVEAU
 *   Tu peux configurer PLUSIEURS clés/fournisseurs. Si l'un se bloque
 *   (limite de débit 429, clé invalide 401/403, panne serveur, délai dépassé),
 *   le suivant prend le relais AUTOMATIQUEMENT, sans que l'élève voie d'erreur.
 *
 *   Clé n°1 (principale) :   AI_API_KEY   (+ AI_PROVIDER / AI_BASE / AI_MODEL / AI_VISION_MODEL)
 *   Clé n°2 (secours)    :   AI_API_KEY2  (+ AI_PROVIDER2 / AI_BASE2 / AI_MODEL2 / AI_VISION_MODEL2)
 *   Clé n°3 (secours)    :   AI_API_KEY3  (+ …3)   … jusqu'à AI_API_KEY6
 *
 *   • Si tu ajoutes SEULEMENT AI_API_KEY2, AI_API_KEY3 (sans les autres variables),
 *     elles héritent du même fournisseur/modèle que la clé n°1 → simple rotation de
 *     clés pour NE PLUS être bloqué par les limites de débit. C'est le cas le plus courant.
 *   • Si tu ajoutes AI_PROVIDER2 = gemini + AI_MODEL2 + AI_API_KEY2, la clé n°2 devient
 *     un fournisseur DIFFÉRENT (ex. Gemini) utilisé en secours de Groq.
 *
 * ▶ SPÉCIALISATION PAR DOMAINE (facultatif)  —  AI_ROLE{n}
 *   AI_ROLE   = text | vision | all   (défaut : all)
 *   Ex. : une clé dédiée aux PHOTOS (analyse d'image) et une autre au TEXTE :
 *       AI_ROLE    = text            (clé n°1 = seulement le texte)
 *       AI_ROLE2   = vision          (clé n°2 = seulement l'analyse de photos)
 *   Pour une question TEXTE : on essaie les clés « text » et « all ».
 *   Pour une PHOTO          : on essaie les clés « vision » et « all ».
 *
 *   Fournisseurs pris en charge :
 *   • GOOGLE GEMINI  : AI_PROVIDER=gemini, AI_MODEL=gemini-flash-latest, AI_API_KEY=AQ.… / AIza…
 *   • Compatible OpenAI (OpenAI, Groq, OpenRouter…) : AI_API_KEY, AI_MODEL, AI_BASE (endpoint /chat/completions)
 */

const SLOTS = ['', '2', '3', '4', '5', '6'];           // AI_API_KEY, AI_API_KEY2 … AI_API_KEY6
const REQUEST_TIMEOUT_MS = 40000;                       // au-delà, on bascule vers la clé suivante
// Clé PUBLIQUE Firebase (déjà présente dans firebase-config.js du site) — sert à VÉRIFIER
// les jetons de connexion, jamais à écrire. Surchargeable par la variable AUTH_API_KEY.
const FIREBASE_API_KEY = 'AIzaSyB_Y5zr_G-BdPP81Hj4IhY2i22hhIPQVLg';
import { adminToken } from './premium.js';
import { validate, GUARD, gate, record } from './ai-guard.js';
import { gradeContext, serverSys, parsePoints, signGrade } from './grade.js';

const ADMIN_EMAIL = 'saad.quickcash@gmail.com';

// Vérifie un jeton d'identité Firebase auprès de Google (pas de secret nécessaire).
// Renvoie {uid, email, emailVerified} si valide, sinon null.
async function verifyFirebaseToken(env, idToken) {
  if (!idToken || typeof idToken !== 'string' || idToken.length < 20) return null;
  const key = (env && env.AUTH_API_KEY) || FIREBASE_API_KEY;
  try {
    const res = await fetchWithTimeout(
      'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(key),
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const u = data && data.users && data.users[0];
    if (!u || !u.localId) return null;
    return { uid: u.localId, email: (u.email || '').toLowerCase(), emailVerified: !!u.emailVerified };
  } catch (e) { return null; }
}

const BRIO_SERVER_VERSION = '255.1';   // non exporté : Pages Functions n'exporte que les gestionnaires onRequest*
export async function onRequestPost(context) {
  const { request, env } = context;
  const cors = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': 'same-origin',
    'Cache-Control': 'no-store',
    'X-Brio-Version': BRIO_SERVER_VERSION   /* v254.1 : version du serveur visible par le navigateur (compatibilité front/back) */
  };
  const bad = (status, error) => new Response(JSON.stringify({ error }), { status, headers: cors });

  const backends = buildBackends(env);
  if (!backends.length) {
    return bad(503, "L'IA Premium n'est pas encore configurée (AI_API_KEY manquante).");
  }

  let body, rawLen = 0;
  try { const raw = await request.text(); rawLen = raw.length; body = JSON.parse(raw); } catch (e) { return bad(400, 'Requête invalide.'); }
  const t0 = Date.now();

  // ---- SÉCURITÉ : seuls les élèves CONNECTÉS (jeton Firebase valide) peuvent appeler l'IA ----
  // Empêche n'importe qui de vider tes quotas d'IA sans compte.
  const authUser = await verifyFirebaseToken(env, body && body.idToken);
  if (!authUser) {
    return bad(401, "Connecte-toi à ton compte pour utiliser l'IA.");
  }

  const messages = Array.isArray(body && body.messages) ? body.messages : null;
  if (!messages || !messages.length) return bad(400, 'Aucun message.');
  /* v244 — Brio Intelligence, lot 1 : requête bornée, plan relu sur le serveur, quota quotidien par compte */
  const vd = validate(messages, rawLen); if (!vd.ok) return bad(vd.status, vd.why);
  const isAdmin = authUser.email === ADMIN_EMAIL && authUser.emailVerified;
  const g = await gate(env, authUser, isAdmin);
  if (!g.ok) return new Response(JSON.stringify({ error: g.why, quota: { used: g.n, limit: g.lim, premium: g.prem } }), { status: g.status || 429, headers: Object.assign({}, cors, { 'X-AI-Quota': g.off ? 'indisponible' : g.n + '/' + g.lim }) });
  const qh = g.off ? 'off' : g.n + '/' + (g.lim === Infinity ? '∞' : g.lim);   /* v245 : la requête est déjà réservée (compteur atomique) */
  /* v246 : activité déclarée par le client (liste fermée) — mesure seulement, n'accorde aucun droit */
  const FEATS = ['local', 'retrieval', 'hybrid', 'deep', 'classic', 'brio2', 'raison', 'vision', 'autofix', 'video', 'outil', 'grade'];
  const feat = (() => { const f = String(((body && body.opts) || {}).feature || ''); return FEATS.indexOf(f) >= 0 ? f : (body && body.opts && body.opts.grade ? 'grade' : 'autre'); })();
  const loc = Math.max(0, Math.min(50, parseInt(((body && body.opts) || {}).loc, 10) || 0));   /* réponses données localement par Brio Core depuis la dernière requête */
  /* v247 : nombre d'appels RÉELS aux fournisseurs pour cette requête (tentatives + bascules), plafonné et mesuré */
  const MAXA = Math.max(1, Math.min(6, parseInt(env.AI_MAX_ATTEMPTS, 10) || 3)); let att = 0;
  const rec = (ok, cout, stream) => { try { const p = record(g, { ok, ms: Date.now() - t0, cin: vd.chars, cout: cout || 0, img: vd.imgs, stream, feat, loc, att }); if (context.waitUntil) context.waitUntil(p); } catch (e) {} };

  // borne la taille pour maîtriser le coût ; garde le contenu "vision" (tableau texte+image) tel quel
  // les consignes (system) sont toujours gardées, même dans une longue conversation ; on garde les 16 derniers échanges
  const sysMsgs = messages.filter(m => m && m.role === 'system').slice(0, 10);
  const convMsgs = messages.filter(m => m && m.role !== 'system').slice(-16);
  let trimmed = sysMsgs.concat(convMsgs).map(m => {
    const role = (m.role === 'system' || m.role === 'assistant' || m.role === 'user') ? m.role : 'user';
    if (Array.isArray(m.content)) return { role, content: m.content }; // message avec image (vision)
    return { role, content: String(m.content == null ? '' : m.content).slice(0, role === 'system' ? 24000 : 8000) };
  });

  // Y a-t-il une image dans la requête ? (analyse de photo)
  const hasImage = trimmed.some(m => Array.isArray(m.content) && m.content.some(p => p && p.type === 'image_url'));

  // On ne garde que les clés adaptées au domaine demandé (texte ou vision)
  const usable = backends.filter(b => hasImage ? (b.role === 'vision' || b.role === 'all')
                                               : (b.role === 'text'   || b.role === 'all'));
  const chain = usable.length ? usable : backends;   // filet de sécurité : jamais vide

  /* options de la requête (lecture de copie / correction) : température basse et réponse plus longue */
  const o = (body && typeof body.opts === 'object' && body.opts) || {};
  const temp = Number.isFinite(+o.temperature) ? Math.max(0, Math.min(1, +o.temperature)) : 0.6;
  const wantTok = Number.isFinite(+o.maxTokens) ? Math.max(200, Math.min(4096, Math.round(+o.maxTokens))) : 0;
  const tune = { temperature: temp, timeout: hasImage ? 70000 : REQUEST_TIMEOUT_MS, json: o.json === true };
  /* v255.1 — BUDGET TEMPOREL GLOBAL de la requête : les tentatives (clés, flux puis JSON) ne s'additionnent plus au-delà de SERVER_BUDGET_MS ;
     chaque tentative reçoit au plus le temps restant (plus de 3 × 40 s = 120 s avant la réponse d'erreur). */
  const SERVER_BUDGET_MS = Math.max(10000, Math.min(120000, parseInt(env.AI_SERVER_BUDGET_MS, 10) || (hasImage ? 90000 : 45000))), baseTimeout = tune.timeout, deadline = t0 + SERVER_BUDGET_MS;
  const leftMs = () => deadline - Date.now();   /* opts.json : sortie JSON stricte (scénarios vidéo) */

  /* ---- contrôle de classe : correction faite et SIGNÉE par le serveur ----
     consignes du serveur (celles du navigateur sont ignorées), corrigé vérifié, points lus ici */
  let gradeCtx = null;
  if (o.grade && typeof o.grade === 'object') {
    try {
      const um = convMsgs.filter(m => m && m.role === 'user').slice(-1)[0];
      const parts = um && Array.isArray(um.content) ? um.content : null;
      const utext = parts ? parts.filter(p => p && p.type === 'text').map(p => String(p.text || '')).join('\n') : String((um && um.content) || '');
      const nImg = parts ? parts.filter(p => p && p.type === 'image_url').length : 0;
      const at = await adminToken(env);
      const gc = at ? await gradeContext(at, authUser.uid, o.grade, utext) : { why: 'serveur non configuré' };
      if (gc.ok) {
        gradeCtx = { code: o.grade.code, aid: o.grade.aid, q: o.grade.q, max: gc.max };
        trimmed = [{ role: 'system', content: serverSys(gc.ctrl, gc.max, nImg, /\[Transcription de la copie, relue et validée/.test(utext)) }, trimmed.filter(m => m.role === 'user').slice(-1)[0] || um];
      } else gradeCtx = { why: gc.why };
    } catch (e) { gradeCtx = { why: 'vérification impossible' }; }
  }

  trimmed = [{ role: 'system', content: GUARD }].concat(trimmed);   /* v244 : consignes du serveur, toujours en premier */
  const errors = [];
  /* ---- v218 : réponse EN DIRECT (le texte s'affiche au fur et à mesure) ----
     Le navigateur demande opts.stream = true. On essaie les clés dans l'ordre : tant qu'aucun mot n'est parti,
     on peut encore basculer vers la clé suivante. Jamais pour une correction notée (gradeCtx). */
  if (o.stream === true && !gradeCtx) {
    for (let i = 0; i < chain.length; i++) {
      if (att >= MAXA) break; if (leftMs() < 6000) { errors.push('budget de ' + Math.round(SERVER_BUDGET_MS / 1000) + ' s atteint'); break; } att++; tune.timeout = Math.min(baseTimeout, leftMs());
      const b = chain[i];
      const model = hasImage ? b.visionModel : b.model;
      const maxTokens = Math.max(hasImage ? b.visionMax : b.textMax, wantTok);
      try {
        const up = b.isGemini ? await openGeminiStream(b, trimmed, model, maxTokens, tune) : await openOpenAIStream(b, trimmed, model, maxTokens, tune);
        if (!up) { errors.push('clé#' + b.idx + ' : flux vide'); continue; }
        const stream = relayStream(up.body, b.isGemini ? 'gemini' : 'openai', up.ctrl, n => rec(n > 0, n, true), o.fin === 1);
        return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Brio-Version': BRIO_SERVER_VERSION, 'X-AI-Stream': '1', 'X-AI-Backend': String(b.idx), 'X-AI-Quota': qh, 'X-Accel-Buffering': 'no' } });
      } catch (e) { errors.push('clé#' + b.idx + ' : ' + ((e && e.message) ? e.message : 'erreur')); }
    }
    /* aucune clé ne diffuse : on retombe sur la réponse classique ci-dessous */
  }
  for (let i = 0; i < chain.length; i++) {
    if (att >= MAXA) break; if (leftMs() < 6000) { errors.push('budget de ' + Math.round(SERVER_BUDGET_MS / 1000) + ' s atteint'); break; } att++; tune.timeout = Math.min(baseTimeout, leftMs());
    const b = chain[i];
    const model = hasImage ? b.visionModel : b.model;
    const maxTokens = Math.max(hasImage ? b.visionMax : b.textMax, wantTok);
    try {
      let reply = b.isGemini
        ? await callGemini(b, trimmed, model, maxTokens, tune)
        : await callOpenAICompat(b, trimmed, model, maxTokens, tune);
      reply = stripThink(reply);
      if (reply) {
        const outBody = { reply, fin: normFin(tune.__fin) };   /* v254 : raison de fin du fournisseur (stop / length / filtre) transmise au navigateur */
        if (gradeCtx && gradeCtx.max) {
          const pts = parsePoints(reply, gradeCtx.max);
          if (pts != null) { try { const tok = await signGrade(env, { u: authUser.uid, c: gradeCtx.code, a: gradeCtx.aid, q: gradeCtx.q, p: pts, m: gradeCtx.max, t: Date.now() }); if (tok) outBody.grade = tok; } catch (e) {} }
          else outBody.gradeWhy = 'réponse illisible';
        } else if (gradeCtx && gradeCtx.why) outBody.gradeWhy = gradeCtx.why;
        rec(true, reply.length, false);
        return new Response(JSON.stringify(outBody), {
          status: 200,
          headers: Object.assign({}, cors, { 'X-AI-Backend': String(b.idx), 'X-AI-Tried': String(i + 1), 'X-AI-Quota': qh })
        });
      }
      errors.push('clé#' + b.idx + ' : réponse vide');   // on tente la suivante
    } catch (e) {
      errors.push('clé#' + b.idx + ' : ' + ((e && e.message) ? e.message : 'erreur'));
      // on continue vers la clé suivante (basculement automatique)
    }
  }

  // Toutes les clés ont échoué
  rec(false, 0, false);
  return bad(502, "Toutes les IA configurées sont momentanément indisponibles. " + redactKeys(errors.join(' | ')).slice(0, 400));
}

/* ---------- v218 : flux SSE des fournisseurs → texte brut relayé au navigateur ---------- */
async function openWithHeadTimeout(url, opts, ms) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms || REQUEST_TIMEOUT_MS);
  let res; try { res = await fetch(url, Object.assign({}, opts, { signal: ctrl.signal })); }
  catch (e) { clearTimeout(t); throw new Error(e && e.name === 'AbortError' ? 'délai dépassé' : (e && e.message) || 'réseau'); }
  clearTimeout(t);                                     /* les en-têtes sont arrivés : plus de délai global */
  if (!res.ok) { let d = ''; try { d = (await res.text()).slice(0, 200); } catch (e) {} throw new Error('HTTP ' + res.status + ' ' + redactKeys(d)); }
  if (!res.body) return null;
  return { body: res.body, ctrl };
}
async function openOpenAIStream(backend, trimmed, model, maxTokens, tune) {
  return openWithHeadTimeout(backend.base, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + backend.key },
    body: JSON.stringify({ model: model || backend.model, messages: trimmed, temperature: tune.temperature != null ? tune.temperature : 0.6, max_tokens: maxTokens || 1800, stream: true }) }, tune.timeout);
}
async function openGeminiStream(backend, trimmed, model, maxTokens, tune) {
  const wanted = model || backend.model || 'gemini-flash-latest';
  const sysText = trimmed.filter(m => m.role === 'system').map(m => (typeof m.content === 'string' ? m.content : '')).join('\n\n');
  const toParts = (content) => { if (Array.isArray(content)) { const parts = []; for (const p of content) { if (p && p.type === 'text') parts.push({ text: p.text || '' }); else if (p && p.type === 'image_url' && p.image_url && p.image_url.url) { const mm = /^data:([^;]+);base64,(.*)$/.exec(p.image_url.url); if (mm) parts.push({ inline_data: { mime_type: mm[1], data: mm[2] } }); } } return parts.length ? parts : [{ text: '' }]; } return [{ text: String(content == null ? '' : content) }]; };
  const payload = { contents: trimmed.filter(m => m.role !== 'system').map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: toParts(m.content) })),
    generationConfig: { temperature: tune.temperature != null ? tune.temperature : 0.6, maxOutputTokens: (maxTokens || 1600) + (/2\.5|latest|gemini-3/i.test(wanted) ? 3072 : 0) } };
  if (sysText) payload.systemInstruction = { parts: [{ text: sysText }] };
  const candidates = [wanted].concat(GEMINI_FALLBACK_MODELS.filter(m => m !== wanted)); let last = null;
  for (const m of candidates) {
    try { return await openWithHeadTimeout('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':streamGenerateContent?alt=sse',
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': backend.key }, body: JSON.stringify(payload) }, tune.timeout); }
    catch (e) { last = e; if (!/HTTP (404|429|500|503)/.test(String(e && e.message))) throw e; await new Promise(r => setTimeout(r, 300)); }
  }
  throw last || new Error('Gemini : aucun modèle disponible.');
}
/* lit le flux SSE, extrait le texte, retire un éventuel <think>…</think>, et le renvoie au fur et à mesure */
/* v254 : raison de fin normalisée : stop (terminée), length (limite de tokens), filtre (filtre du fournisseur), coupure (flux interrompu), delai (inactivité) */
function normFin(r) { const x = String(r || '').toLowerCase(); if (!x) return 'inconnue'; if (x === 'stop' || x === 'end_turn' || x === 'eos') return 'stop'; if (/length|max_tokens|max-tokens/.test(x)) return 'length'; if (/safety|content_filter|recitation|blocklist|prohibited/.test(x)) return 'filtre'; return x; }
function relayStream(body, kind, ctrl, onDone, wantFin) {
  const enc = new TextEncoder(), dec = new TextDecoder();
  let buf = '', full = '', sent = 0, idle = null, fin = '', cut = '';
  return new ReadableStream({
    async start(controller) {
      const reader = body.getReader();
      const arm = () => { clearTimeout(idle); idle = setTimeout(() => { try { ctrl && ctrl.abort(); } catch (e) {} }, 45000); };
      const flush = (final) => {
        let clean = stripThink(full);
        if (!final) { const lt = clean.lastIndexOf('<'); if (lt >= 0 && clean.length - lt < 8 && '<think>'.indexOf(clean.slice(lt)) === 0) clean = clean.slice(0, lt); if (/<think>/i.test(full) && !/<\/think>/i.test(full)) return; }
        if (clean.length > sent) { controller.enqueue(enc.encode(clean.slice(sent))); sent = clean.length; }
      };
      try {
        arm();
        while (true) {
          const { value, done } = await reader.read(); if (done) break; arm();
          buf += dec.decode(value, { stream: true });
          let i; while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
            if (!line.startsWith('data:')) continue; const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
            try { const j = JSON.parse(data);
              if (kind === 'gemini') { const c0 = j.candidates && j.candidates[0]; const ps = c0 && c0.content && c0.content.parts; if (Array.isArray(ps)) full += ps.map(p => (p && p.text && !p.thought) ? p.text : '').join(''); if (c0 && c0.finishReason) fin = c0.finishReason; }
              else { const c0 = j.choices && j.choices[0]; const d = c0 && (c0.delta || c0.message); if (d && typeof d.content === 'string') full += d.content; if (c0 && c0.finish_reason) fin = c0.finish_reason; }
            } catch (e) {}
          }
          flush(false);
        }
      } catch (e) { /* coupure : on garde ce qui est déjà parti — et on le SIGNALE (v254) */ cut = (e && e.name === 'AbortError') ? 'delai' : 'coupure'; }
      clearTimeout(idle); flush(true); if (wantFin) { try { controller.enqueue(enc.encode('\u0003BRIO_FIN:' + (cut || (fin ? normFin(fin) : 'inconnue')))); } catch (e) {} } controller.close(); try { onDone && onDone(sent); } catch (e) {}
    },
    cancel() { try { ctrl && ctrl.abort(); } catch (e) {} }   /* l'élève a cliqué « Arrêter » */
  });
}

/* ---------- Construit la liste des « backends » (une par clé configurée) ---------- */
function buildBackends(env) {
  if (!env) return [];
  const list = [];
  const dflBase = 'https://api.openai.com/v1/chat/completions';
  for (let n = 0; n < SLOTS.length; n++) {
    const s = SLOTS[n];
    const key = env['AI_API_KEY' + s];
    if (!key) continue;
    // Chaque variable numérotée hérite de la variable de base si elle n'est pas définie
    const base = env['AI_BASE' + s] || env.AI_BASE || dflBase;
    // Une clé Google (AIza… / AQ.…) est reconnue AUTOMATIQUEMENT comme Gemini,
    // même si AI_PROVIDER{n} n'a pas été renseigné — évite l'erreur « Invalid API Key ».
    const looksGemini = /^AIza[\w\-]{20,}$/.test(key) || /^AQ\.[\w\-.]{10,}$/.test(key);
    const slotProv = env['AI_PROVIDER' + s];                 // fournisseur défini pour CETTE clé (ou rien)
    let isGemini;
    if (slotProv) {
      isGemini = String(slotProv).toLowerCase() === 'gemini';
    } else {
      isGemini = String(env.AI_PROVIDER || '').toLowerCase() === 'gemini'
        || /generativelanguage\.googleapis\.com/i.test(base)
        || looksGemini;                                      // détection par la forme de la clé
    }
    // Modèle : pour Gemini on force un modèle Gemini valide si l'hérité n'en est pas un.
    let model = env['AI_MODEL' + s] || env.AI_MODEL || '';
    if (isGemini && !/gemini|gemma/i.test(model)) model = 'gemini-flash-latest';
    if (!isGemini && !model) model = 'gpt-4o';
    // Modèle « vision » : Gemini est multimodal (même modèle) ; sinon modèle vision dédié.
    let visionModel;
    if (isGemini) visionModel = env['AI_VISION_MODEL' + s] || model;
    else visionModel = env['AI_VISION_MODEL' + s] || env.AI_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';
    const textMax = Number(env['AI_MAXTOK' + s] || env.AI_MAXTOK) || 1800;
    const visionMax = Number(env['AI_VISION_MAXTOK' + s] || env.AI_VISION_MAXTOK) || 2200;   // lecture d'une copie : transcription + correction
    let role = String(env['AI_ROLE' + s] || 'all').toLowerCase();
    if (role !== 'text' && role !== 'vision') role = 'all';
    list.push({ idx: n + 1, key, base, isGemini, model, visionModel, textMax, visionMax, role });
  }
  return list;
}

/* ---------- fetch avec délai maximal (bascule plus vite en cas de blocage) ---------- */
async function fetchWithTimeout(url, opts, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms || REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, Object.assign({}, opts, { signal: ctrl.signal }));
  } catch (e) {
    if (e && e.name === 'AbortError') throw new Error('délai dépassé');
    throw e;
  } finally {
    clearTimeout(t);
  }
}

/* ---------- Retire le raisonnement interne <think>…</think> des modèles "reasoning" ---------- */
function stripThink(s) {
  if (!s) return s;
  s = String(s);
  s = s.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();   // bloc complet
  s = s.replace(/<think>[\s\S]*$/i, '').trim();             // bloc ouvert non fermé (réponse tronquée)
  s = s.replace(/^[\s\S]*?<\/think>/i, '').trim();          // fin de bloc sans début
  return s;
}

/* ---------- Masque toute clé API dans un texte d'erreur (sécurité) ---------- */
function redactKeys(s) {
  return String(s == null ? '' : s)
    .replace(/AQ\.[A-Za-z0-9._\-]+/g, '[clé masquée]')
    .replace(/AIza[A-Za-z0-9._\-]+/g, '[clé masquée]')
    .replace(/gsk_[A-Za-z0-9._\-]+/g, '[clé masquée]')
    .replace(/sk-[A-Za-z0-9._\-]+/g, '[clé masquée]')
    .replace(/api[_-]?key["'\s:=]+[A-Za-z0-9._\-]+/gi, 'api_key:[masquée]');
}

/* ---------- Fournisseur « compatible OpenAI » (OpenAI, Groq, OpenRouter…) ---------- */
async function callOpenAICompat(backend, trimmed, modelOverride, maxTokens, tune) {
  const model = modelOverride || backend.model || 'gpt-4o';
  tune = tune || {};
  /* OpenAI : « detail: high » = l'image est lue en haute définition (écriture manuscrite) */
  const hiDef = /api\.openai\.com/.test(backend.base || '');
  const msgs = hiDef ? trimmed.map(m => Array.isArray(m.content) ? { role: m.role, content: m.content.map(p => (p && p.type === 'image_url' && p.image_url) ? { type: 'image_url', image_url: { url: p.image_url.url, detail: 'high' } } : p) } : m) : trimmed;
  const mk = (json) => JSON.stringify(Object.assign({ model, messages: msgs, temperature: tune.temperature != null ? tune.temperature : 0.6, max_tokens: maxTokens || 1800 }, json ? { response_format: { type: 'json_object' } } : {}));
  let res = await fetchWithTimeout(backend.base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + backend.key },
    body: mk(!!tune.json)
  }, tune.timeout);
  if (!res.ok && tune.json && res.status === 400) {   /* fournisseur sans response_format : même demande, sans l'option */
    res = await fetchWithTimeout(backend.base, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + backend.key }, body: mk(false) }, tune.timeout); }
  if (!res.ok) { let d = ''; try { d = (await res.text()).slice(0, 200); } catch (e) {} throw new Error("HTTP " + res.status + " " + redactKeys(d)); }
  const data = await res.json(); try { tune.__fin = data && data.choices && data.choices[0] && data.choices[0].finish_reason; } catch (e) {}
  return (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ||
         (data && data.content && Array.isArray(data.content) && data.content[0] && data.content[0].text) || '';
}

/* ---------- Google Gemini (endpoint NATIF — marche avec les clés AQ.… et AIza…) ----------
   Auto-guérison : si le modèle demandé n'existe plus (404), on réessaie
   automatiquement avec des alias Gemini valides, pour résister aux
   changements de nom de modèle côté Google. */
const GEMINI_FALLBACK_MODELS = ['gemini-flash-latest', 'gemini-2.0-flash', 'gemini-flash-lite-latest', 'gemini-2.0-flash-lite'];

async function callGemini(backend, trimmed, modelOverride, maxTokens, tune) {
  tune = tune || {};
  const wanted = modelOverride || backend.model || 'gemini-flash-latest';
  // systemInstruction = tous les messages "system" réunis ; le reste en user/model
  const sysText = trimmed.filter(m => m.role === 'system').map(m => (typeof m.content === 'string' ? m.content : '')).join('\n\n');
  const toParts = (content) => {
    if (Array.isArray(content)) {
      const parts = [];
      for (const p of content) {
        if (p && p.type === 'text') parts.push({ text: p.text || '' });
        else if (p && p.type === 'image_url' && p.image_url && p.image_url.url) {
          const mm = /^data:([^;]+);base64,(.*)$/.exec(p.image_url.url);
          if (mm) parts.push({ inline_data: { mime_type: mm[1], data: mm[2] } });
        }
      }
      return parts.length ? parts : [{ text: '' }];
    }
    return [{ text: String(content == null ? '' : content) }];
  };
  const contents = trimmed
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: toParts(m.content) }));
  const payload = {
    contents,
    /* les modèles Gemini récents « réfléchissent » AVANT de répondre et ces jetons comptent dans la limite :
       on ajoute une marge, sinon la réponse (ex. la lecture d'une copie) est coupée et illisible */
    generationConfig: Object.assign({ temperature: tune.temperature != null ? tune.temperature : 0.6, maxOutputTokens: (maxTokens || 1600) + (/2\.5|latest|gemini-3/i.test(wanted) ? 3072 : 0) }, tune.json ? { responseMimeType: 'application/json' } : {})
  };
  if (sysText) payload.systemInstruction = { parts: [{ text: sysText }] };
  const bodyStr = JSON.stringify(payload);

  // Liste de modèles à essayer : celui demandé d'abord, puis les alias de secours (sans doublon)
  const candidates = [wanted].concat(GEMINI_FALLBACK_MODELS.filter(m => m !== wanted));
  let lastErr = '';
  for (const model of candidates) {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
                encodeURIComponent(model) + ':generateContent';
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': backend.key },
      body: bodyStr
    }, tune.timeout);
    if (res.ok) {
      const data = await res.json();
      const cand = data && data.candidates && data.candidates[0];
      const parts = cand && cand.content && cand.content.parts; try { tune.__fin = cand && cand.finishReason; } catch (e) {}
      if (Array.isArray(parts)) return parts.map(p => p && p.text ? p.text : '').join('');
      return '';
    }
    let d = ''; try { d = (await res.text()).slice(0, 220); } catch (e) {}
    lastErr = "Gemini HTTP " + res.status + " " + redactKeys(d);
    // On réessaie un AUTRE modèle Gemini si le modèle est introuvable (404) OU si le
    // service est momentanément surchargé/indisponible (429/500/503) — un modèle « lite »
    // ou une autre version est souvent disponible quand le modèle par défaut est saturé.
    if (res.status !== 404 && res.status !== 429 && res.status !== 500 && res.status !== 503) throw new Error(lastErr);
    // petite pause avant de tenter le modèle suivant en cas de surcharge transitoire
    if (res.status === 503 || res.status === 500 || res.status === 429) { try { await new Promise(r => setTimeout(r, 350)); } catch (e) {} }
  }
  throw new Error(lastErr || 'Gemini : aucun modèle disponible.');
}

// Sonde de disponibilité : GET /api/chat -> {ok, configured, provider, keys}
// Diagnostic par clé : GET /api/chat?selftest=1 -> teste CHAQUE clé une par une
//   et renvoie pour chacune si elle répond, sans jamais dévoiler la clé.
export async function onRequestGet(context) {
  const env = context.env || {};
  const url = new URL(context.request.url);
  const backends = buildBackends(env);
  const configured = backends.length > 0;
  const first = backends[0];
  const provider = first ? (first.isGemini ? 'gemini' : (env.AI_BASE ? 'openai-compatible' : 'openai')) : 'none';
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };

  if (url.searchParams.get('selftest') === '1') {
    // Diagnostic réservé à l'administrateur (il consomme un peu de quota par clé).
    const tok = (context.request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const who = await verifyFirebaseToken(env, tok);
    if (!who || who.email !== ADMIN_EMAIL) {
      return new Response(JSON.stringify({ error: "Diagnostic réservé à l'administrateur." }), { status: 403, headers });
    }
    const ping = [{ role: 'user', content: 'ping' }];
    const results = [];
    for (const b of backends) {
      const t0 = Date.now();
      let ok = false, info = '';
      try {
        const rep = b.isGemini ? await callGemini(b, ping, b.model, 20)
                               : await callOpenAICompat(b, ping, b.model, 20);
        ok = !!(rep && String(rep).trim());
        info = ok ? 'OK' : 'réponse vide';
      } catch (e) { info = (e && e.message) ? e.message : 'erreur'; }
      results.push({
        cle: b.idx,
        fournisseur: b.isGemini ? 'gemini' : b.base.replace(/^https?:\/\//, '').split('/')[0],
        modele: b.model,
        role: b.role,
        ok,
        info: redactKeys(info).slice(0, 160),
        ms: Date.now() - t0
      });
    }
    return new Response(JSON.stringify({ ok: true, keys: backends.length, selftest: results }, null, 2), { headers });
  }

  return new Response(JSON.stringify({ ok: true, configured, provider, keys: backends.length }), { headers });
}
