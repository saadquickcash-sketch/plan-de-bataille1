/* =========================================================================
   Brio — LA VOIX DE BRIO  (100 % dans le navigateur, sans API ni clé)
   -------------------------------------------------------------------------
   Une voix, ce sont trois couches. Brio les construit toutes les trois :

   1) LE TIMBRE — un réseau de neurones de synthèse vocale (VITS / Piper,
      open source) qui tourne DIRECTEMENT sur l'appareil de l'élève :
      le texte est converti en phonèmes (eSpeak-NG), puis le modèle produit
      l'onde sonore. Téléchargé une seule fois, ensuite il marche hors ligne.
      (Arabe : la voix du serveur, car aucun modèle libre ne lit correctement
      l'arabe sans voyelles — mais avec la même mise en scène ci-dessous.)

   2) LA MISE EN SCÈNE (prosodie) — c'est ce qui rend une voix vivante ou
      ennuyeuse. Le « réalisateur » de Brio découpe le texte en groupes de
      souffle, reconnaît le rôle de chaque phrase (ouverture, question,
      encouragement, idée-clé, énumération, conclusion) et règle pour chacune :
        • le TEMPO (plus lent sur une définition ou un résultat),
        • la HAUTEUR (montée sur une question, élan sur un encouragement,
          voix posée sur une conclusion, légère déclinaison dans un paragraphe
          comme dans la parole naturelle, micro-variations pour casser la
          monotonie),
        • l'EXPRESSIVITÉ du modèle (variabilité de l'intonation et du rythme),
        • les SILENCES (respiration après une phrase, suspense avant un
          résultat, pause plus longue entre deux idées).
      La hauteur est changée sans changer la durée : on synthétise un peu plus
      lentement puis on rééchantillonne (le tempo revient, la voix monte).

   3) LE SON — chaîne de « mastering » comme en studio : coupe des graves
      parasites, chaleur (bas-médiums), présence (3 kHz) pour l'intelligibilité,
      adoucissement des sifflantes, compression douce et volume constant.

   API : BrioVoice.speak(text, lang, ctx, {onChunk,onDone,onFail}) / stop / pause / resume
         BrioVoice.render(text, lang, ctx, {gender,rate}) → {pcm, sr}  (vidéos, MP3)
         ctx = lesson (cours) | chat | motiv | quiz
========================================================================= */
(function () {
  'use strict';
  if (window.BrioVoice) return;

  /* ---------------- ressources (CDN publics, mises en cache sur l'appareil) ---------------- */
  var STORE = 'brio-voice-v1';
  var HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/';
  /* Le moteur est servi PAR LE SITE (voix/moteur/, rapide via Cloudflare) ; les CDN publics ne servent que de secours
     (jsDelivr était très lent depuis le Maroc : la voix HD n'avait jamais le temps de s'installer). */
  var CDN = {
    ortJs: 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/ort.wasm.min.js',
    ortWasm: 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/ort-wasm-simd.wasm',
    phonJs: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.js',
    phonWasm: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm',
    phonData: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data'
  };
  var ME = location.origin + '/voix/moteur/', FILES = { ortJs: ME + 'ort.wasm.min.js', ortWasm: ME + 'ort-wasm-simd.wasm', phonJs: ME + 'piper_phonemize.js', phonWasm: ME + 'piper_phonemize.wasm', phonData: ME + 'piper_phonemize.data', alt: {} };
  for (var ck in CDN) FILES.alt[FILES[ck]] = CDN[ck];
  var ENGINE_MB = 29;
  /* deux timbres français : Siwis (féminine, claire et chaleureuse) ; Pierre (masculine, posée) */
  var VOICES = {
    female: { key: 'siwis', file: 'fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx', mb: 63, sid: 0, name: 'Siwis' },
    male: { key: 'upmc', file: 'fr/fr_FR/upmc/medium/fr_FR-upmc-medium.onnx', mb: 77, sid: 1, name: 'Pierre' }
  };
  /* LA VOIX PROPRE DE BRIO (entraînée sur les enregistrements du créateur du site).
     Le modèle est servi par le site lui-même, découpé en morceaux de moins de 25 Mo
     (limite de GitHub) : voix/brio.onnx.part1 … partN + voix/brio.onnx.json.
     Il suffit de renseigner OWN quand les fichiers sont en ligne. */
  /* voix/ : modèle entraîné le 8/12/2026 (329 époques, 368 phrases enregistrées). PB_BRIO_VOICE = false la désactive. */
  var OWN = window.PB_BRIO_VOICE === false ? null : (window.PB_BRIO_VOICE || { parts: 6, mb: 64, name: 'Saad', ver: 1 });
  if (OWN) VOICES.own = { key: 'own' + (OWN.ver || 1), own: true, parts: OWN.parts, mb: OWN.mb || 61, sid: 0, name: OWN.name || 'Brio' };
  /* VOIX STUDIO (ElevenLabs, comptes Premium) : synthèse sur le serveur (/api/studio), la clé n'est jamais dans le navigateur */
  VOICES.studio = { key: 'studio', studio: true, name: 'Voix Studio', sid: 0, mb: 0 };
  var studioOff = '', studioMem = {};
  function isPrem() { try { return !!(window.PB_isPremium && window.PB_isPremium()); } catch (e) { return false; } }
  function fbUser() { try { return window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser; } catch (e) { return null; } }
  function studioOk() { return !studioOff && isPrem() && !!fbUser(); }
  function baseG() { return VOICES.own ? 'own' : 'female'; }
  function resolveG(g) { return g === 'studio' && !studioOk() ? baseG() : g; }
  var STUDIO_MSG = { premium: 'La Voix Studio est réservée aux comptes Premium : Brio parle avec la voix de Saad.', auth: 'Connecte-toi pour utiliser la Voix Studio.', jour: 'Quota Studio du jour atteint : Brio continue avec la voix de Saad (de retour demain).', quota: 'Crédits Studio du mois épuisés : Brio continue avec la voix de Saad.', non_configure: '', origine: '' };
  /* CASTING STUDIO (miroir de la liste blanche du serveur /api/studio) */
  var CAST = [
    { key: 'studio', name: 'Voix Studio', lang: 'fr', role: 'Narrateur posé · histoire, culture, cours approfondis' },
    { key: 'nicolas', name: 'Nicolas', lang: 'fr', role: 'Dynamique · capsules, sciences, tech' },
    { key: 'elodie', name: 'Élodie', lang: 'fr', role: 'Claire, expressive · pédagogie, littérature, récit' },
    { key: 'tariq', name: 'Tariq', lang: 'ar', role: 'فصحى رصينة · التاريخ والجغرافيا، التربية الإسلامية' },
    { key: 'hoda', name: 'Hoda', lang: 'ar', role: 'فصحى واضحة · الشرح، اللغة العربية، الحوار' }];
  var castP = null;
  function studioCast() { if (castP) return castP; castP = fetch('/api/studio', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.voices) j.voices.forEach(function (v) { CAST.forEach(function (c) { if (c.key === v.key && v.name) c.name = v.name; }); if (v.key === 'studio' && v.name && VOICES.studio) VOICES.studio.name = v.name; }); return CAST; })
      .catch(function () { return CAST; }); return castP; }
  /* au plus 4 synthèses Studio en même temps (quota de concurrence ElevenLabs) */
  var SLOTS = 4, busyN = 0, waitQ = [];
  function slot() { return new Promise(function (res) { if (busyN < SLOTS) { busyN++; res(); } else waitQ.push(res); }); }
  function free() { var n = waitQ.shift(); if (n) n(); else busyN = Math.max(0, busyN - 1); }
  /* prononciation ElevenLabs : « l'IA Brio » était lu « li abrio », « Brio » en arabe « بيريو » */
  /* nombres en toutes lettres (arabe) : « 100% » était lu « مئة ألف في المئة » */
  var AU = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'],
    AT = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'], AH = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
  function arNum(n) { n = Math.floor(+n); if (!isFinite(n) || n < 0 || n > 999999) return String(n); if (n < 20) return AU[n];
    if (n < 100) { var u = n % 10, d = Math.floor(n / 10); return u ? AU[u] + ' و' + AT[d] : AT[d]; }
    if (n < 1000) { var h = Math.floor(n / 100), r = n % 100; return AH[h] + (r ? ' و' + arNum(r) : ''); }
    var th = Math.floor(n / 1000), r2 = n % 1000, ts = th === 1 ? 'ألف' : th === 2 ? 'ألفان' : th <= 10 ? arNum(th) + ' آلاف' : arNum(th) + ' ألف'; return ts + (r2 ? ' و' + arNum(r2) : ''); }
  function arDec(x) { x = String(x).replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }); var m = x.split(/[.,٫]/); return arNum(m[0]) + (m[1] ? ' فاصلة ' + (/^0/.test(m[1]) ? m[1].split('').map(arNum).join(' ') : arNum(m[1])) : ''); }
  /* ===== normalizeArabicForTTS : UNIQUEMENT le texte envoyé à ElevenLabs (jamais l'affichage) =====
     années et nombres en toutes lettres, vocalisés (forme du génitif, la plus fréquente : « سنةَ ألفٍ وتسعِ مئةٍ وأربعةَ عَشَرَ ») */
  var GU = ['صِفْر', 'واحِدٍ', 'اثْنَيْنِ', 'ثَلاثَةٍ', 'أَرْبَعَةٍ', 'خَمْسَةٍ', 'سِتَّةٍ', 'سَبْعَةٍ', 'ثَمانِيَةٍ', 'تِسْعَةٍ', 'عَشَرَةٍ', 'أَحَدَ عَشَرَ', 'اثْنَيْ عَشَرَ', 'ثَلاثَةَ عَشَرَ', 'أَرْبَعَةَ عَشَرَ', 'خَمْسَةَ عَشَرَ', 'سِتَّةَ عَشَرَ', 'سَبْعَةَ عَشَرَ', 'ثَمانِيَةَ عَشَرَ', 'تِسْعَةَ عَشَرَ'],
    GT = ['', '', 'عِشْرِينَ', 'ثَلاثِينَ', 'أَرْبَعِينَ', 'خَمْسِينَ', 'سِتِّينَ', 'سَبْعِينَ', 'ثَمانِينَ', 'تِسْعِينَ'],
    GH = ['', 'مِئَةٍ', 'مِئَتَيْنِ', 'ثَلاثِ مِئَةٍ', 'أَرْبَعِ مِئَةٍ', 'خَمْسِ مِئَةٍ', 'سِتِّ مِئَةٍ', 'سَبْعِ مِئَةٍ', 'ثَمانِي مِئَةٍ', 'تِسْعِ مِئَةٍ'];
  function arGen(n) { n = Math.floor(+n); if (!isFinite(n) || n < 0) return String(n); if (n > 999999) return arNum(n);
    if (n < 20) return GU[n];
    if (n < 100) { var u = n % 10, d = Math.floor(n / 10); return u ? GU[u] + ' وَ' + GT[d] : GT[d]; }
    if (n < 1000) { var h = Math.floor(n / 100), r = n % 100; return GH[h] + (r ? ' وَ' + arGen(r) : ''); }
    var th = Math.floor(n / 1000), r2 = n % 1000, ts = th === 1 ? 'أَلْفٍ' : th === 2 ? 'أَلْفَيْنِ' : th <= 10 ? arGen(th).replace(/ٍ$/, 'ِ') + ' آلافٍ' : arGen(th) + ' أَلْفٍ';
    return ts + (r2 ? ' وَ' + arGen(r2) : ''); }
  function arDigits(x) { return String(x).replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }); }
  function arDecG(x) { var m = arDigits(x).split(/[.,٫]/); return arGen(m[0]) + (m[1] ? ' فاصِلَة ' + (/^0/.test(m[1]) ? m[1].split('').map(function (d) { return GU[+d]; }).join(' ') : arGen(m[1])) : ''); }
  var AR_LET = { 'أ': 'أَلِف', 'ا': 'أَلِف', 'ب': 'باء', 'ج': 'جيم', 'د': 'دال' };
  function normalizeArabicForTTS(t) { t = String(t || '');
    /* marqueurs techniques jamais lus */
    t = t.replace(/(?:^|[\s.،!])(?:نهاية الفيديو|نهاية الفيديو\.|\(?نهاية\)?)[.!،]?(?=\s|$)/g, ' ');
    /* lettre de réponse du QCM : « أ » était lue « أَلْف » (mille) */
    t = t.replace(/(الجواب(?:\s+الصحيح)?(?:\s+هو)?\s*[:：]?\s*|الاختيار\s+|الخيار\s+)([أابجد])(?=$|[\s.،:؛!)])/g, function (m, a, l) { return a + AR_LET[l]; });
    /* expressions fréquentes, vocalisées (« فكّر » était lu au passé) */
    t = t.replace(/فكّ?ر\s+جيّ?دً?ا/g, 'فَكِّرْ جَيِّدًا').replace(/أعد\s+مشاهدة\s+الفيديو/g, 'أَعِدْ مُشاهَدَةَ الفِيديو');
    /* intervalles d'années : « بين 1914 - 1918 » → « … و… », sinon « من … إلى … » */
    t = t.replace(/(بين\s+)?([0-9٠-٩]{3,4})\s*[-–—]\s*([0-9٠-٩]{3,4})/g, function (m, b, x, y) { return (b || '') + x + (b ? ' وَ' : ' إِلى ') + y; });
    /* pourcentages puis nombres (pas ceux collés à une lettre latine : F1, x2, m/s gardent leur sens) */
    t = t.replace(/([0-9٠-٩]+(?:[.,٫][0-9٠-٩]+)?)\s*[%٪]/g, function (m, n) { return arDecG(n) + ' في المِئَة'; });
    t = t.replace(/(^|[^A-Za-z0-9٠-٩_^])([0-9٠-٩]+(?:[.,٫][0-9٠-٩]+)?)(?![A-Za-z0-9٠-٩])/g, function (m, pre, n) { return pre + arDecG(n); });
    return t.replace(/\bBrio\b|برِيو|بريو|بيريو|بْرِيو/g, 'بْرِيُو').replace(/\s{2,}/g, ' ').trim(); }
  function phon(t, lang) { t = String(t || '');
    if (lang === 'ar') return normalizeArabicForTTS(t);
    /* « Brio » se dit d'un seul mot, comme « avec brio » (l'ancien « Bri-o » coupait le mot) ; BRIO_SAY permet de passer à « Briyo » si une voix coupe encore */
    t = t.replace(/\bWhats\s?App\b/gi, 'Ouat-sap').replace(/\bPremium\b/g, 'Prémium').replace(/\bQCM\b/g, 'Q C M').replace(/\b1(?:re|ère|ere)\s+(?:ann[ée]e\s+)?Bac\b/gi, 'première année Bac')
      .replace(/(\d+)\s*DH\b/g, '$1 dirhams').replace(/\bDH\b/g, 'dirhams').replace(/\bPDF\b/g, 'P D F').replace(/\bA4\b/g, 'A quatre').replace(/\bBIOF\b/g, 'Biof').replace(/\bSM\b/g, 'S M').replace(/\bSVT\b/g, 'S V T').replace(/Q C M\s+/g, 'Q C M ').replace(/ {2,}/g, ' ');
    return t.replace(/\b([lL])['’]\s?I\.?\s?A\b\.?/g, '$1\'intelligence artificielle').replace(/\bIA\b\.?/g, 'I.A.').replace(/\bBri-o\b/g, 'Brio').replace(/\bBrio\b/g, BRIO_SAY); }
  var BRIO_SAY = 'Brio';
  async function studioFetch(text, lang, vk) {
    vk = vk || 'studio'; var k = vk + '|' + lang + '|' + text; if (studioMem[k]) return studioMem[k].slice(0); text = phon(text, lang);
    var u = fbUser(); if (!u) throw { studio: 'auth' }; var tok = await u.getIdToken();
    await slot();
    try {
      for (var a = 0; a < 5; a++) {
        var r = null; try { r = await fetch('/api/studio', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ text: text, voice: vk, lang: lang }) }); } catch (ne) { r = null; }
        if (r && r.ok) { var ab = await r.arrayBuffer(); studioMem[k] = ab.slice(0); return ab; }
        var j = {}; if (r) { try { j = await r.json(); } catch (e) {} }
        var again = !r || j.error === 'occupe' || (j.error === 'eleven' && (j.status === 429 || j.status >= 500));
        if (again && a < 4) { await new Promise(function (z) { setTimeout(z, 800 * Math.pow(1.7, a) + Math.random() * 400); }); continue; }   /* réseau / trop de demandes simultanées : on réessaie */
        throw { studio: !r ? 'reseau' : (j.error || 'eleven') }; }
      throw { studio: 'eleven' };
    } finally { free(); }
  }
  function studioFail(e) { var c = (e && e.studio) || 'eleven'; if (c === 'eleven') return; if (!studioOff) { studioOff = c; if (STUDIO_MSG[c]) toast(STUDIO_MSG[c]); } }
  /* ElevenLabs lit mieux des phrases entières : on regroupe les petits groupes de souffle */
  function mergeUnits(units) { var out = [], cur = null;
    units.forEach(function (u) { if (cur && cur.pause < 700 && (cur.t + ' ' + u.t).length <= 420) { cur.t += ' ' + u.t; cur.pause = u.pause; } else { cur = Object.assign({}, u); out.push(cur); } }); return out; }
  function modelUrl(V) { return V.own ? location.origin + '/voix/brio.onnx?v=' + (OWN.ver || 1) : HF + V.file; }
  function cfgUrl(V) { return V.own ? location.origin + '/voix/brio.onnx.json?v=' + (OWN.ver || 1) : HF + V.file + '.json'; }
  function partUrls(V) { var a = []; for (var i = 1; i <= (V.parts || 0); i++) a.push(location.origin + '/voix/brio.onnx.part' + i + '?v=' + (OWN.ver || 1)); return a; }

  /* ---------------- préférences élève ---------------- */
  var K = 'brio_voice', RATES = ['0.9', '1', '1.1'];
  function pref() { var p = {}; try { p = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) {}
    /* migration (v183) : les réglages enregistrés AVANT la voix de Saad contenaient « female » par défaut (et parfois
       « voix en ligne ») → la voix de femme restait choisie. Ils passent à la voix de Saad, en HD. */
    if (p.v !== 2) { if (VOICES.own && p.g !== 'male') p.g = 'own'; p.hd = true; p.v = 2; save(p); }
    var g = p.g === 'male' ? 'male' : p.g === 'female' ? 'female' : p.g === 'studio' ? 'studio' : (VOICES.own ? 'own' : 'female');
    if (g === 'own' && !VOICES.own) g = 'female';
    return { g: g, r: RATES.indexOf(String(p.r)) >= 0 ? String(p.r) : '1', hd: p.hd !== false, auto: p.auto !== false, v: 2 }; }
  function save(p) { try { localStorage.setItem(K, JSON.stringify(p)); } catch (e) {} }
  function url(text, lang, ctx) {   /* voix serveur (repli + arabe) */
    lang = /^ar/i.test(lang || '') ? 'ar' : 'fr';
    return '/api/tts?lang=' + lang + '&ctx=' + (ctx || 'chat') + '&text=' + encodeURIComponent(String(text || ''));
  }

  /* =====================================================================
     1) LE RÉALISATEUR : texte → plan de jeu (unités + réglages)
  ===================================================================== */
  var KEY_FR = /\b(retiens|à retenir|retenez|important|attention|en résumé|résumons|conclusion|donc|ainsi|par conséquent|on obtient|on trouve|le résultat|la réponse|c'est-à-dire|autrement dit|définition|théorème|propriété|la règle)\b|=/i;
  var KEY_AR = /(تذكر|احفظ|مهم|انتبه|إذن|اذن|وبالتالي|النتيجة|نستنتج|نحصل على|أي أن|تعريف|مبرهنة|خاصية|القاعدة)/;
  var CHEER_FR = /\b(bravo|super|excellent|génial|parfait|courage|allez|tu peux|tu vas y arriver|on y va|c'est parti|félicitations|bien joué|continue)\b/i;
  var CHEER_AR = /(أحسنت|ممتاز|رائع|هيا|بالتوفيق|تستطيع|واصل|مبروك|برافو)/;
  var LIST = /^(\s*[-•▸*]|\s*\d+[\).]|\s*(étape|premièrement|deuxièmement|troisièmement|d'abord|ensuite|enfin|puis)\b|\s*(أولا|ثانيا|ثالثا|أخيرا))/i;
  var MARK_FR = /\s(?=(donc|mais|car|alors|puis|ensuite|parce que|c'est-à-dire|autrement dit|sinon|cependant|pourtant|or)\b)/i;
  var MARK_AR = /\s(?=(لكن|لأن|ثم|إذن|أي|بينما|حيث)\s)/;

  var CTX = {
    lesson: { ls: 1.06, pause: 1.18, ns: 0, st: 0 },
    chat: { ls: 1.0, pause: 1.0, ns: 0.02, st: 0.1 },
    motiv: { ls: 0.95, pause: 0.85, ns: 0.06, st: 0.35 },
    quiz: { ls: 0.97, pause: 0.92, ns: 0.04, st: 0.2 }
  };
  /* rôle → tempo (ls), expressivité (ns, nw), hauteur en demi-tons (st), volume (dB), silence après (ms) */
  var ROLE = {
    open:  { ls: 1.0,  ns: 0.66, nw: 0.62, st: 0.5,  db: 0.5, pause: 360 },
    norm:  { ls: 1.0,  ns: 0.62, nw: 0.6,  st: 0,    db: 0,   pause: 330 },
    cont:  { ls: 0.98, ns: 0.62, nw: 0.6,  st: 0.25, db: 0,   pause: 170 },
    quest: { ls: 1.02, ns: 0.68, nw: 0.62, st: 0.75, db: 0.3, pause: 480 },
    cheer: { ls: 0.96, ns: 0.72, nw: 0.66, st: 0.9,  db: 1.0, pause: 400 },
    key:   { ls: 1.09, ns: 0.52, nw: 0.45, st: -0.35, db: 0.6, pause: 520, before: 160 },
    list:  { ls: 1.02, ns: 0.6,  nw: 0.55, st: 0.15, db: 0,   pause: 300 },
    close: { ls: 1.04, ns: 0.58, nw: 0.55, st: -0.5, db: -0.3, pause: 0 }
  };
  var WOBBLE = [0, 0.25, -0.15, 0.3, -0.2, 0.1];   /* micro-variations : jamais deux phrases sur la même note */

  /* ---------- LECTEUR MATHÉMATIQUE : le moteur phonétique ne connaît pas la notation
     scientifique (il saute « = », « ≤ », « √ », lit « − » en anglais, « 5 J » comme « ji »…).
     On transforme donc toute la notation en français parlé AVANT la synthèse. ---------- */
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '\u00b9': '1', '\u00b2': '2', '\u00b3': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+', 'ⁿ': 'n', 'ˣ': 'x', 'ᵖ': 'p', 'ᵏ': 'k' };
  var SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '-', 'ₙ': 'n', 'ₖ': 'k', 'ᵢ': 'i', 'ₚ': 'p' };
  var GREEK_FR = { 'α': 'alpha', 'β': 'bêta', 'γ': 'gamma', 'δ': 'delta', 'Δ': 'delta', 'ε': 'epsilon', 'θ': 'têta', 'λ': 'lambda', 'μ': 'mu', 'π': 'pi', 'ρ': 'rhô', 'σ': 'sigma', 'Σ': 'somme', 'τ': 'tau', 'φ': 'phi', 'ω': 'oméga', 'Ω': 'ohm', 'η': 'êta', 'ν': 'nu', 'ψ': 'psi', 'Ψ': 'psi', 'χ': 'khi', 'ξ': 'ksi', 'ζ': 'dzêta', 'κ': 'kappa', 'Φ': 'phi', 'ϕ': 'phi', 'Λ': 'lambda', 'Θ': 'têta', 'ϑ': 'têta', 'Γ': 'gamma', 'Π': 'pi', 'ϵ': 'epsilon', 'ℓ': 'l', 'ħ': 'h barre', 'ι': 'iota', 'υ': 'upsilon' };
  var UNITS_FR = [   /* nombre + unité → unité dite en toutes lettres */
    [/m\s*[\/·.]\s*s\s*(?:\^?2|²)|m\s*·?\s*s\s*(?:\^?-2|⁻²)/, 'mètres par seconde au carré'], [/km\s*\/\s*h|km\s*·?\s*h\s*⁻¹/, 'kilomètres par heure'],
    [/m\s*\/\s*s|m\s*·?\s*s\s*⁻¹/, 'mètres par seconde'], [/rad\s*\/\s*s|rad\s*·?\s*s\s*⁻¹/, 'radians par seconde'], [/N\s*\/\s*m|N\s*·?\s*m\s*⁻¹/, 'newtons par mètre'],
    [/N\s*·\s*m|N\.m/, 'newtons mètres'], [/kg\s*\/\s*m\s*(?:3|³)|kg\s*·?\s*m\s*⁻³/, 'kilogrammes par mètre cube'], [/g\s*\/\s*mol|g\s*·?\s*mol\s*⁻¹/, 'grammes par mole'],
    [/mol\s*\/\s*L|mol\s*·?\s*L\s*⁻¹/, 'moles par litre'], [/m\s*(?:3|³)/, 'mètres cubes'], [/m\s*(?:2|²)/, 'mètres carrés'], [/cm\s*(?:3|³)/, 'centimètres cubes'], [/cm\s*(?:2|²)/, 'centimètres carrés'],
    [/°\s*C/, 'degrés Celsius'], [/kJ/, 'kilojoules'], [/MJ/, 'mégajoules'], [/J/, 'joules'], [/kW/, 'kilowatts'], [/W/, 'watts'], [/kN/, 'kilonewtons'], [/N/, 'newtons'],
    [/mV/, 'millivolts'], [/kV/, 'kilovolts'], [/V/, 'volts'], [/mA/, 'milliampères'], [/kA/, 'kiloampères'], [/kΩ/, 'kilohms'], [/Ω/, 'ohms'], [/kHz/, 'kilohertz'], [/Hz/, 'hertz'],
    [/kPa/, 'kilopascals'], [/hPa/, 'hectopascals'], [/Pa/, 'pascals'], [/mol/, 'moles'], [/mL/, 'millilitres'], [/km/, 'kilomètres'], [/cm/, 'centimètres'], [/mm/, 'millimètres'],
    [/nm/, 'nanomètres'], [/µm|μm/, 'micromètres'], [/m/, 'mètres'], [/kg/, 'kilogrammes'], [/mg/, 'milligrammes'], [/g/, 'grammes'], [/ms/, 'millisecondes'], [/min/, 'minutes'], [/s/, 'secondes'],
    [/h/, 'heures'], [/eV/, 'électronvolts'], [/rad/, 'radians'], [/°/, 'degrés'], [/mF|µF|μF/, 'microfarads']
  ];
  var KEEP2 = /^(Le|La|Les|Un|Une|On|Il|Et|En|Du|De|Au|Je|Tu|Ce|Ne|Se|Si|Ou|Où|Ma|Ta|Sa|Me|Te|Ok|Oh|Ah|Eh|Ex|Va|As|Es|Ni|Ça|Là|Lu|Vu|Mi|Ré|Do|Fa|Sol|Mr|Dr|Pr|St)$/;
  var ORD = ['zéro', 'premier', 'deux'];
  function supRun(r) {   /* exposant : ² → au carré, ³ → au cube, ⁻¹ → puissance moins un */
    var v = r.split('').map(function (c) { return SUP[c] || c; }).join('');
    if (v === '2') return ' au carré '; if (v === '3') return ' au cube '; if (v === '-1') return ' puissance moins un ';
    return ' puissance ' + v.replace(/^-/, 'moins ').replace(/^\+/, '') + ' ';
  }
  function unitWord(n, w) { if (/^[01]$/.test(n)) { var parts = w.split(' '); parts[0] = parts[0].replace(/s$/, ''); return parts.join(' '); } return w; }
  /* le phonétiseur prend pour de l'ANGLAIS les mots en « th », « oo »… (« algorithme » → /ˈalɡəɹɪθm/) :
     en français « th » se dit toujours /t/, et quelques mots sont réécrits comme ils se prononcent */
  var SAY_FR = [[/\bnewtons?\b/gi, function (m) { return /s$/i.test(m) ? 'nioutones' : 'nioutone'; }], [/\bFaraday\b/g, 'Faradé'], [/\bcoachs?\b/gi, 'kotche'], [/\bfeedbacks?\b/gi, 'fidbak'],
    [/\bGoogle\b/g, 'Gougueule'], [/\bweek-?ends?\b/gi, 'ouikènde'], [/\bplannings?\b/gi, 'planing'], [/\bWikip[ée]dia\b/g, 'Ouikipédia'], [/\bWatson\b/g, 'Ouatsonne'], [/\bFehling\b/g, 'Féling'],
    [/\bStahl\b/g, 'Stal'], [/\bexpress\b/gi, 'exprèsse'], [/\bstreaks?\b/gi, 'strik'], [/\be-?mails?\b/gi, 'imèle'], [/\bcool\b/gi, 'coule'], [/\bOK\b/g, 'okay'], [/\bquiz\b/gi, 'kouiz'],
    [/\bBoole(an)?\b/g, 'Boule'], [/\bGriffith\b/g, 'Grifite'], [/\bMohammed\b/g, 'Mohamed'], [/\bchallenge\b/gi, 'tchalènje'], [/\btop\b/gi, 'tope'], [/\bscore\b/gi, 'score'], [/\b([a-z])-uplets?\b/g, '$1 huplé'], [/\buplets?\b/gi, 'huplé'], [/\bmoy\b/g, 'moyenne']];
  function sayFR(t) {
    SAY_FR.forEach(function (r) { t = t.replace(r[0], r[1]); });
    return t.replace(/th/g, 't').replace(/T[hH]/g, 'T');
  }
  function spokenFR(t) {
    t = sayFR(t);
    t = t.replace(/[½]/g, ' un demi ').replace(/[¼]/g, ' un quart ').replace(/[¾]/g, ' trois quarts ')
      .replace(/\b([fghuvwPQFGH])['’′]\s*\(\s*([^()]{1,14}?)\s*\)/g, '$1 prime de $2 ')                    /* f'(x) */
      .replace(/\b([A-Z])['’](?=[A-Z](?![A-Za-zÀ-ÿ])|[\s,.;:)]|$)/g, '$1 prime ')   /* A', A'B'C' — mais L'ADN, D'Alembert = élisions */                         /* A', B'C' */
      .replace(/(\)|\b[a-z]{1,2})['’](?![A-Za-zÀ-ÿ])/g, '$1 prime ')                       /* (uv)', f' */
      .replace(/\b([abefghikopqruvwxyz])['’](?=[a-z])/g, '$1 prime ')                          /* u'v (pas l', d', j', m', n', s', t', c') */
      .replace(/\b([a-zA-Z]|\d+)!(?=[\s,.;:)]|$)/g, 'factorielle $1');
    t = t.replace(/[\u2009\u202f\u00a0]/g, ' ').replace(/[′']{2}|″/g, ' seconde ').replace(/\b([a-zA-Z])\s*[′']\s*\(\s*([^()]{1,14}?)\s*\)/g, '$1 prime de $2 ').replace(/(\w)\s*′/g, '$1 prime ').replace(/\b([a-zA-Z])'(?=\()/g, '$1 prime ')
      .replace(/([A-Za-zα-ω])([₀-₉₊₋ₙₖᵢₚ]+)/g, function (m, a, b) { return a + ' ' + b.split('').map(function (c) { return SUB[c]; }).join('').replace(/\+/g, ' plus ').replace(/-/g, ' moins ') + ' '; });
    /* fractions simples (avant les unités : « 1/2 m v² ») */
    t = t.replace(/(^|[^\w\/])1\s*\/\s*2(?![\d\/])/g, '$1un demi').replace(/(^|[^\w\/])1\s*\/\s*3(?![\d\/])/g, '$1un tiers').replace(/(^|[^\w\/])1\s*\/\s*4(?![\d\/])/g, '$1un quart')
      .replace(/(^|[^\w\/])3\s*\/\s*4(?![\d\/])/g, '$1trois quarts').replace(/\bet\s*\/\s*ou\b/g, 'et ou');
    /* unités après un nombre (pas quand une autre variable suit : « 2 m v ») */
    t = t.replace(/(\d+(?:[.,]\d+)?[⁰-⁹⁻⁺\u00b9\u00b2\u00b3]*)\s*(°\s*C|[A-Za-zµμΩ°][A-Za-zµμΩ°]*(?:\s*[\/·.]\s*[A-Za-z]+)?(?:\s*(?:\^?-?\d|[⁻²³¹]+))?)(?![\wàâçéèêëîïôûùüÿœ'’(])(?!\s+[a-zA-Z]\b(?!['’]))/g, function (m, n, u) {
      for (var i = 0; i < UNITS_FR.length; i++) { var re = new RegExp('^(?:' + UNITS_FR[i][0].source + ')$'); if (re.test(u.trim())) return n + ' ' + unitWord(n, UNITS_FR[i][1]); }
      return m; });
    /* unité seule après « en » / « par » : « v en m/s », « F en N » */
    t = t.replace(/\b(en|par)\s+(m\s*\/\s*s²?|m\s*\/\s*s\^?2|km\s*\/\s*h|kg|g|J|kJ|N|W|kW|V|s|ms|m|cm|mm|km|mol|Pa|hPa|Hz|°C|min|rad\s*\/\s*s|rad)(?![\wàâçéèêëîïôûùüÿœ'’(\/])/g, function (m, p, u) {
      for (var i = 0; i < UNITS_FR.length; i++) { var re = new RegExp('^(?:' + UNITS_FR[i][0].source + ')$'); if (re.test(u.replace(/\s/g, ''))) return p + ' ' + UNITS_FR[i][1]; } return m; });
    var U1 = { mol: 'mole', g: 'gramme', kg: 'kilogramme', m: 'mètre', s: 'seconde', L: 'litre', J: 'joule', K: 'kelvin', h: 'heure', W: 'watt', N: 'nioutone', cm: 'centimètre', km: 'kilomètre', rad: 'radian' };
    t = t.replace(/\b(mol|kg|g|m|J|W|N|km|cm|rad)\s*[·.]\s*(L|m|s|h|K|kg|mol)\s*(?:⁻¹|\^\s*-1)/g, function (m, a, b) { return U1[a] + ' par ' + U1[b]; })
      .replace(/\b(mol|kg|g|m|J|W|N|km|cm|rad)\s*[·.]\s*(m|s|cm)\s*(?:⁻²|\^\s*-2)/g, function (m, a, b) { return U1[a] + ' par ' + U1[b] + ' carré'; })
      .replace(/\b([fgh])\s*(?:⁻¹|\^\s*\(?-1\)?)/g, '$1 moins un')                             /* f⁻¹ : « f moins un » (réciproque) */
      .replace(/\b(sin|cos|tan)\s*(?:²|\^2)\s*/g, function (m, f) { return { sin: 'sinus carré de ', cos: 'cosinus carré de ', tan: 'tangente carrée de ' }[f]; });
    t = t.replace(/(\d)([.,]\d+)?\s*[×x·]\s*10\s*([⁻⁺]?[⁰-⁹\u00b9\u00b2\u00b3]+)/g, function (m, a, b, e) { return a + (b || '') + ' fois dix' + supRun(e); })
      .replace(/([⁰-⁹⁻⁺ⁿˣᵖᵏ\u00b9\u00b2\u00b3]+)/g, function (m) { return supRun(m); })
      .replace(/\^\s*\(?\s*(-?\s*[\w.,]+)\s*\)?/g, function (m, e) { e = e.replace(/\s/g, ''); return e === '2' ? ' au carré ' : e === '3' ? ' au cube ' : ' puissance ' + e.replace(/^-/, 'moins ') + ' '; });
    /* fonctions usuelles */
    t = t.replace(/\bln\s*\(/g, 'logarithme népérien de (').replace(/\bln\s+(?=\w)/g, 'logarithme népérien de ').replace(/\bexp\s*\(/g, 'exponentielle de (')
      .replace(/\b(sin|cos|tan)(?![a-zà-ÿ])\s*\(?(?=\s*[\wα-ω])/g, function (m, f) { return { sin: 'sinus de ', cos: 'cosinus de ', tan: 'tangente de ' }[f] + (/\($/.test(m) ? '(' : ''); })
      .replace(/\blim\b/g, 'limite').replace(/\bmax\b/g, 'maximum').replace(/\bmin\b(?!\s*utes)/g, 'minimum')
      .replace(/(?<![A-Za-z])([fghuvwPQFGH])\(\s*([^()]{1,14}?)\s*\)/g, function (m, f, x) { return f + ' de ' + x; })   /* f(x), u(n) — mais n(n+1) reste un produit */
      .replace(/‖\s*([^‖]{1,20}?)\s*‖/g, ' la norme de $1 ').replace(/\|\s*([^|\n]{1,16}?)\s*\|/g, ' valeur absolue de $1 ');
    /* symboles et opérateurs */
    var OPS = [[/\s*⟺|\s*⇔/g, ' équivaut à '], [/\s*⟹|\s*⇒/g, ' implique '], [/\s*⇐/g, ' est impliqué par '], [/\s*↦/g, ' associe '], [/\s*(?:→|->)\s*/g, ' tend vers '],
      [/\s*≠\s*/g, ' différent de '], [/\s*≈\s*/g, ' environ égal à '], [/\s*≃\s*/g, ' environ égal à '], [/\s*≡\s*/g, ' congru à '], [/\s*≢\s*/g, ' non congru à '], [/\s*≤\s*|\s*<=\s*/g, ' inférieur ou égal à '], [/\s*≥\s*|\s*>=\s*/g, ' supérieur ou égal à '],
      [/\s*≪\s*/g, ' très inférieur à '], [/\s*≫\s*/g, ' très supérieur à '], [/\s*<\s*/g, ' inférieur à '], [/\s*>\s*/g, ' supérieur à '], [/\s*=\s*/g, ' égale '],
      [/\s*±\s*/g, ' plus ou moins '], [/\s*[×∗]\s*/g, ' fois '], [/(\w)\s*·\s*(?=\w)/g, '$1 fois '], [/\s*÷\s*/g, ' divisé par '], [/√\s*\(/g, ' racine carrée de ('], [/√\s*/g, ' racine carrée de '],
      [/∞/g, ' l\'infini '], [/\s*∉\s*/g, ' n\'appartient pas à '], [/\s*∈\s*/g, ' appartient à '], [/\s*⊄\s*/g, ' n\'est pas inclus dans '], [/\s*⊂\s*|\s*⊆\s*/g, ' est inclus dans '],
      [/\s*∪\s*/g, ' union '], [/\s*∩\s*/g, ' inter '], [/∅/g, ' l\'ensemble vide '], [/\s*∖\s*/g, ' privé de '], [/∁/g, ' le complémentaire de '], [/∀\s*/g, ' pour tout '], [/∃\s*!\s*/g, ' il existe un unique '], [/∃\s*/g, ' il existe '],
      [/¬\s*|⌐\s*/g, ' non '], [/\s*∧\s*/g, ' et '], [/\s*∨\s*/g, ' ou '], [/\s*∘\s*/g, ' rond '], [/\s*⊥\s*/g, ' perpendiculaire à '], [/\s*∥\s*|\s*\/\/\s*/g, ' parallèle à '], [/∑/g, ' somme '], [/∫/g, ' intégrale '],
      [/ℝ/g, ' R '], [/ℕ/g, ' N '], [/ℤ/g, ' Z '], [/ℚ/g, ' Q '], [/ℂ/g, ' C '], [/\s*−\s*/g, ' moins ']];
    OPS.forEach(function (o) { t = t.replace(o[0], o[1]); });
    t = t.replace(/[αβγδΔεθλμπρσΣτφωΩηνψΨχξζκΦϕΛΘϑΓΠϵℓħιυ]/g, function (c) { return ' ' + GREEK_FR[c] + ' '; })
      .replace(/(^|[\s(=,;])-\s*(?=\d)/g, '$1moins ')                                   /* -3 → moins 3 */
      .replace(/(\b[a-zA-Z0-9]|\))\s*-\s*(?!t-(?:il|elle|on|ils|elles)\b)(?=\d|\b[a-zA-Z]\b|\()/g, '$1 moins ')            /* n-1, x - y, (a)-(b) */
      .replace(/(\w|\))\s*\+\s*(?=[\w(])/g, '$1 plus ')
      .replace(/(\b[\w)])\s*\/\s*(?=[\w(])/g, '$1 sur ')
      .replace(/(\d+)\s*°(?!\s*C)/g, '$1 degrés')
      .replace(/(?<![A-Za-zÀ-ÿ])([A-Z])([A-Z])([A-Z])?(?![A-Za-zÀ-ÿ])/g, function (m, a, b, c) { return /^(QCM|SVT|PC|SM|IA|XP|OK|BAC|USA|PDF|ADN|ATP)$/.test(m) ? m : ' ' + a + ' ' + b + (c ? ' ' + c : '') + ' '; })   /* AB, ABC : on épelle */
      .replace(/(?<![A-Za-zÀ-ÿ'’])([A-Z])([a-z])(?![A-Za-zÀ-ÿ'’])/g, function (m, a, b) { return KEEP2.test(m) ? m : a + ' ' + b; })        /* Ec, Ep, Em : on épelle */
      .replace(/[\[\]{}]/g, ' ')
      .replace(/°\s*C\b/g, ' degrés Celsius ').replace(/(^|[\s(\/·])kg(?=[\s)·.,;]|$)/g, '$1kilogramme')
      .replace(/\b(joules|watts|mètres|grammes|kilogrammes|kilogramme|moles|newtons|volts|ampères|litres|secondes|degrés|kilomètres)\s*\/\s*/g, '$1 par ')
      .replace(/\b(mètres?|m|kilomètres?|km|moles?|mol|kilogrammes?|kg|grammes?|g|joules?|J|nioutones?|N|radians?|rad)\s+(?:fois\s+)?(s|L|m|kg|h|K|mol)\s+puissance\s+moins\s+(un|1|2|deux|3|trois)\b/g, function (m, a, b, e) {
        var A = { m: 'mètres', km: 'kilomètres', mol: 'moles', kg: 'kilogrammes', g: 'grammes', J: 'joules', N: 'nioutones', rad: 'radians' }[a] || a, B = { s: 'seconde', L: 'litre', m: 'mètre', kg: 'kilogramme', h: 'heure', K: 'kelvin', mol: 'mole' }[b];
        return A + ' par ' + B + (/^(2|deux)$/.test(e) ? ' au carré' : /^(3|trois)$/.test(e) ? ' cube' : ''); })
      .replace(/\+\s*…\s*\+/g, ' plus, et ainsi de suite, plus ').replace(/\s*\+\s*/g, ' plus ').replace(/\s*·\s*/g, ' fois ').replace(/\s*\/\s*/g, ' sur ').replace(/\s*%/g, ' pour cent').replace(/′/g, ' prime ').replace(/\s*↔\s*/g, ' correspond à ');
    return sayFR(t);   /* une 2e fois : les mots produits ci-dessus (« newtons », « logarithme ») */
  }
  var OPS_AR = [[/\s*⇔\s*/g, ' يكافئ '], [/\s*⇒\s*/g, ' يستلزم '], [/\s*≠\s*/g, ' يخالف '], [/\s*≈\s*/g, ' تقريبًا '], [/\s*≤\s*/g, ' أصغر من أو يساوي '], [/\s*≥\s*/g, ' أكبر من أو يساوي '],
    [/\s*<\s*/g, ' أصغر من '], [/\s*>\s*/g, ' أكبر من '], [/\s*=\s*/g, ' يساوي '], [/\s*[×·∗]\s*/g, ' ضرب '], [/\s*÷\s*/g, ' قسمة '], [/\s*[−]\s*/g, ' ناقص '], [/(\w)\s*\+\s*/g, '$1 زائد '],
    [/√\s*/g, ' جذر '], [/∞/g, ' ما لا نهاية '], [/\s*∈\s*/g, ' ينتمي إلى '], [/\s*∉\s*/g, ' لا ينتمي إلى '], [/∀\s*/g, ' لكل '], [/∃\s*/g, ' يوجد '], [/\s*∪\s*/g, ' اتحاد '], [/\s*∩\s*/g, ' تقاطع '],
    [/²/g, ' مربع '], [/³/g, ' مكعب '], [/π/g, ' باي '], [/Δ/g, ' دلتا '], [/m\s*\/\s*s/g, ' متر في الثانية '], [/km\s*\/\s*h/g, ' كيلومتر في الساعة '], [/(\d)\s*kg\b/g, '$1 كيلوغرام '],
    [/(\d)\s*N\b/g, '$1 نيوتن '], [/(\d)\s*J\b/g, '$1 جول '], [/(\d)\s*W\b/g, '$1 واط '], [/(\d)\s*V\b/g, '$1 فولت '], [/(\d)\s*m\b/g, '$1 متر '], [/(\d)\s*s\b/g, '$1 ثانية ']];
  function prep(t, lang) {
    t = String(t || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ').replace(/[\ud800-\udfff]/g, ' ').replace(/^\s*>\s?/gm, '');
    t = t.replace(/([!?;؟])(?=[A-Za-zÀ-ÿ\u0600-\u06FF«])/g, '$1 ').replace(/([a-zà-ÿ\)»])\.(?=[A-ZÀ-Ý«])/g, '$1. ').replace(/:(?=[A-Za-zÀ-ÿ«])/g, ': ');
    /* mots collés par la mise en page (« IntuitionImagine », « Exercice 4Par ») et numéros de rubrique en début de phrase */
    t = t.replace(/([a-zàâçéèêëîïôûùüÿœ]{3,})([A-ZÀÂÉÈÊÎÔ][a-zàâçéèêëîïôûùüÿœ])/g, '$1. $2').replace(/(\d)([A-ZÀÂÉÈÊ][a-zàâçéèêëîïôûùüÿœ]{2,})/g, '$1. $2')
      .replace(/(^|[.!?:\n]\s*)\d{1,2}\s+(?=[A-ZÀÂÉÈÊ][a-zàâçéèêëîïôûùüÿœ’'])/g, '$1');
    if (lang === 'fr') {
      t = t.replace(/\bQCM\b/g, 'Q C M').replace(/\bSVT\b/g, 'S V T').replace(/\bPC\b/g, 'physique-chimie').replace(/\bIA\b/g, 'I A')
           .replace(/\b1(?:ère|re|ʳᵉ)\s+[Bb]ac\b/g, 'première bac').replace(/\b2(?:ème|e|ᵉ)\s+[Bb]ac\b/g, 'deuxième bac').replace(/\bSM\b/g, 'sciences maths')
           .replace(/(\d)\s*%/g, '$1 pour cent').replace(/\s*&\s*/g, ' et ').replace(/\bXP\b/g, 'points d\'expérience').replace(/\bvs\.?\b/gi, 'contre')
           .replace(/\bp\.\s?ex\.(?=\s)/g, 'par exemple').replace(/\bcf\.\s*/gi, 'voir ').replace(/\betc\./gi, 'et cetera').replace(/\bi\.\s*e\./gi, 'c\'est-à-dire').replace(/\bn°\s*/g, 'numéro ')
           .replace(/\s*\.\.\.\s*/g, '… ').replace(/\s+—\s+/g, ', ').replace(/\s+–\s+/g, ', ');
      t = spokenFR(t);
    } else {
      OPS_AR.forEach(function (o) { t = t.replace(o[0], o[1]); });
    }
    t = t.replace(/[*_#`|~^]/g, ' ').replace(/\(\s*\)/g, ' ');
    return t.replace(/[ \t ]+/g, ' ').replace(/ +([,.;:!?])/g, '$1').replace(/ *\n+ */g, '\n').trim();
  }
  /* découpe en phrases sans casser « 3.5 », « M. Dupont » ni les sigles épelés */
  function sentences(p) {
    var out = [], cur = '', re = /([.!?…؟]+)(\s+|$)/g, last = 0, m;
    while ((m = re.exec(p))) {
      var seg = p.slice(last, m.index + m[1].length); last = m.index + m[0].length;
      cur += (cur ? ' ' : '') + seg.trim();
      var prev = seg.trim().slice(0, -m[1].length).split(/\s+/).pop() || '';
      if (/^[A-Z]$/.test(prev) || /^(M|Mme|Dr|Pr|cf|ex|p|fig|éq|n°)$/i.test(prev)) continue;
      out.push(cur); cur = '';
    }
    var rest = p.slice(last).trim(); if (rest) cur += (cur ? ' ' : '') + rest; if (cur) out.push(cur);
    return out;
  }
  function splitLong(s, max, lang) {   /* coupe une phrase trop longue à un endroit naturel */
    var out = [];
    while (s.length > max) {
      var head = s.slice(0, max), cut = -1, m, re = /[;:,،؛]\s/g;
      while ((m = re.exec(head))) if (m.index > max * 0.35) cut = m.index + 1;
      if (cut < 0) { var mk = (lang === 'ar' ? MARK_AR : MARK_FR), sub = s.slice(Math.round(max * 0.35), max), mm = sub.search(mk); if (mm >= 0) cut = Math.round(max * 0.35) + mm; }
      if (cut < 0) { cut = head.lastIndexOf(' '); if (cut < max * 0.3) cut = max; }
      out.push(s.slice(0, cut).trim()); s = s.slice(cut).trim();
    }
    if (s) out.push(s); return out;
  }
  function plan(text, lang, ctx, rate) {
    lang = lang === 'ar' ? 'ar' : 'fr'; var C = CTX[ctx] || CTX.chat; rate = +rate || 1;
    var paras = prep(text, lang).split('\n').filter(function (p) { return /[\wء-ي]/.test(p); });
    var units = [], w = 0;
    paras.forEach(function (p, pi) {
      var sents = sentences(p), k = 0;
      sents.forEach(function (s) { s = s.trim(); if (!s) return;
        var parts = splitLong(s, units.length ? 190 : 95, lang);
        parts.forEach(function (part, j) {
          if (!/[\wء-ي]/.test(part)) return;
          var last = j === parts.length - 1, role = 'norm', end = part.slice(-1);
          if (!last) role = 'cont';
          else if (end === '?' || end === '؟') role = 'quest';
          else if ((lang === 'ar' ? CHEER_AR : CHEER_FR).test(part) && (end === '!' || part.length < 90)) role = 'cheer';
          else if ((lang === 'ar' ? KEY_AR : KEY_FR).test(part)) role = 'key';
          else if (LIST.test(part)) role = 'list';
          else if (end === '!') role = 'cheer';
          if (!units.length && (role === 'norm' || role === 'cont')) role = 'open';
          var R = ROLE[role], u = { t: part, role: role, para: pi };
          u.ls = R.ls * C.ls / rate;
          u.ns = Math.min(0.8, R.ns + C.ns); u.nw = R.nw;
          var decl = (role === 'quest' || role === 'cheer' || role === 'open') ? 0 : -Math.min(0.6, 0.15 * k);   /* déclinaison dans le paragraphe (pas sur les élans) */
          u.st = Math.max(-1.4, Math.min(1.4, R.st + C.st * (role === 'key' || role === 'close' ? 0 : 1) + decl + WOBBLE[w++ % WOBBLE.length]));
          u.db = R.db; u.before = R.before || 0;
          u.pause = Math.round((last && j === parts.length - 1 && /[:]$/.test(part) ? 300 : R.pause) * C.pause / Math.sqrt(rate));
          units.push(u); k++;
        });
      });
      if (units.length) units[units.length - 1].pause = Math.round(Math.max(units[units.length - 1].pause, 650) * C.pause);   /* nouvelle idée */
    });
    if (units.length > 1) { var L = units[units.length - 1]; if (L.role === 'norm' || L.role === 'key') { var R2 = ROLE.close; L.role = 'close'; L.st = R2.st; L.ls = R2.ls * C.ls / rate; } }
    if (units.length) units[units.length - 1].pause = 0;
    return units;
  }

  /* =====================================================================
     2) LE TIMBRE : modèle neuronal dans un Worker (l'interface reste fluide)
  ===================================================================== */
  function workerMain() {
    var ort = null, phon = null, Q = [], S = {}, C = {}, STORE = 'brio-voice-v1', PW = null, PD = null, uses = 0, ALT = {};
    /* téléchargement fiable : 3 essais, puis le CDN de secours */
    async function fetchOk(url) { var last = null;
      for (var k = 0; k < 3; k++) { try { var r = await fetch(url, { cache: 'no-cache' }); if (r.ok) return r; last = new Error('http_' + r.status); } catch (e) { last = e; } await new Promise(function (z) { setTimeout(z, 800 * (k + 1)); }); }
      if (ALT[url]) { var r2 = await fetch(ALT[url]); if (r2.ok) return r2; }
      throw last || new Error('reseau'); }
    function post(m, tr) { self.postMessage(m, tr || []); }
    async function getBlob(url, id, label) {
      var c = null; try { c = await caches.open(STORE); var hit = await c.match(url); if (hit) { var hb = await hit.blob(); return /\.wasm$/.test(url) ? new Blob([hb], { type: 'application/wasm' }) : hb; } } catch (e) { c = null; }
      var r = await fetchOk(url);
      var total = +(r.headers.get('Content-Length') || 0), got = 0, parts = [], rd = r.body && r.body.getReader(), lastT = 0;
      if (rd) { for (;;) { var x = await rd.read(); if (x.done) break; parts.push(x.value); got += x.value.length;
        var now = Date.now(); if (id != null && now - lastT > 150) { lastT = now; post({ id: id, prog: { label: label, got: got, total: total } }); } } }
      else parts.push(new Uint8Array(await r.arrayBuffer()));
      var b = new Blob(parts, { type: /\.wasm$/.test(url) ? 'application/wasm' : /\.js$/.test(url) ? 'text/javascript' : 'application/octet-stream' });
      if (c) { try { await c.put(url, new Response(b, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) {} }
      return b;
    }
    /* modèle découpé en morceaux : téléchargés l'un après l'autre, recollés, puis gardés en un seul bloc */
    async function getParts(key, parts, id) {
      var c = null; try { c = await caches.open(STORE); var hit = await c.match(key); if (hit) return await hit.blob(); } catch (e) { c = null; }
      var blobs = [];
      for (var i = 0; i < parts.length; i++) { var r = await fetchOk(parts[i]);
        var total = +(r.headers.get('Content-Length') || 0), got = 0, rd = r.body && r.body.getReader(), chunks = [], lastT = 0;
        if (rd) { for (;;) { var x = await rd.read(); if (x.done) break; chunks.push(x.value); got += x.value.length; var now = Date.now(); if (now - lastT > 150) { lastT = now; post({ id: id, prog: { label: 'voix' + i, got: got, total: total } }); } } }
        else chunks.push(new Uint8Array(await r.arrayBuffer()));
        blobs.push(new Blob(chunks)); }
      var b = new Blob(blobs);
      if (c) { try { await c.put(key, new Response(b, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) {} }
      return b;
    }
    function ids(ph, cfg) {
      var M = cfg.phoneme_id_map, out = [].concat(M['^'], M['_']), chars = Array.from(String(ph).normalize('NFD'));
      for (var i = 0; i < chars.length; i++) { var v = M[chars[i]]; if (!v) continue; for (var j = 0; j < v.length; j++) out.push(v[j]); for (j = 0; j < M['_'].length; j++) out.push(M['_'][j]); }
      return out.concat(M['$']);
    }
    /* le module phonétique (eSpeak compilé) s'épuise après ~120 appels : on le renouvelle régulièrement */
    async function newPhon() { phon = await self.createPiperPhonemize({ print: function (d) { try { Q.push(JSON.parse(d)); } catch (_) {} }, printErr: function () {}, locateFile: function (u) { return /\.wasm$/.test(u) ? PW : /\.data$/.test(u) ? PD : u; } }); uses = 0; }
    async function phonemes(text, voice) {
      if (uses >= 45) await newPhon();
      for (var k = 0; k < 2; k++) {
        try { Q.length = 0; uses++; phon.callMain(['-l', voice, '--input', JSON.stringify([{ text: text }]), '--espeak_data', '/espeak-ng-data']);
          return Q.map(function (o) { var p = o.phonemes; return Array.isArray(p) ? p.join('') : String(p || ''); }).join(' '); }   /* phonèmes d'une phrase : SANS espace entre eux */
        catch (err) { await newPhon(); }
      }
      throw new Error('phonemize');
    }
    self.onmessage = async function (e) {
      var m = e.data, id = m.id;
      try {
        if (m.t === 'init') {
          var F = m.files; ALT = F.alt || {};
          if (!ort) { importScripts(URL.createObjectURL(await getBlob(F.ortJs, id, 'moteur'))); ort = self.ort;
            var w = URL.createObjectURL(await getBlob(F.ortWasm, id, 'moteur'));
            ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': w, 'ort-wasm.wasm': w }; ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; }
          if (!phon) { importScripts(URL.createObjectURL(await getBlob(F.phonJs, id, 'phonétique')));
            PW = URL.createObjectURL(await getBlob(F.phonWasm, id, 'phonétique')); PD = URL.createObjectURL(await getBlob(F.phonData, id, 'phonétique'));
            await newPhon(); }
          post({ id: id, ok: 1 });
        } else if (m.t === 'load') {
          if (!S[m.key]) {
            C[m.key] = JSON.parse(await (await getBlob(m.cfg || (m.url + '.json'), null, 'voix')).text());
            var mb = m.parts && m.parts.length ? await getParts(m.url, m.parts, id) : await getBlob(m.url, id, 'voix');
            S[m.key] = await ort.InferenceSession.create(new Uint8Array(await mb.arrayBuffer()), { executionProviders: ['wasm'] });
          }
          post({ id: id, ok: 1, sr: C[m.key].audio.sample_rate });
        } else if (m.t === 'synth') {
          var cfg = C[m.key], ph = await phonemes(m.text, cfg.espeak.voice);
          var I = ids(ph, cfg); if (I.length < 5) { post({ id: id, pcm: new Float32Array(0), sr: cfg.audio.sample_rate }); return; }
          var feeds = { input: new ort.Tensor('int64', BigInt64Array.from(I.map(BigInt)), [1, I.length]),
            input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(I.length)]), [1]),
            scales: new ort.Tensor('float32', Float32Array.from([m.ns, m.ls, m.nw]), [3]) };
          if ((cfg.num_speakers || 1) > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(m.sid || 0)]), [1]);
          var t0 = performance.now(), o = await S[m.key].run(feeds), pcm = new Float32Array(o.output.data);
          post({ id: id, pcm: pcm, sr: cfg.audio.sample_rate, ms: performance.now() - t0 }, [pcm.buffer]);
        } else if (m.t === 'ping') post({ id: id, ok: 1, loaded: Object.keys(S) });
      } catch (err) { post({ id: id, err: String((err && err.message) || err) }); }
    };
  }
  var WK = null, wkInit = null, seq = 0, pend = {}, loaded = {}, loading = {}, rtf = null;
  function worker() {
    if (WK) return WK;
    WK = new Worker(URL.createObjectURL(new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' })));
    WK.onmessage = function (e) { var m = e.data, p = pend[m.id]; if (!p) return;
      if (m.prog) { if (p.prog) try { p.prog(m.prog); } catch (_) {} return; }
      delete pend[m.id]; if (m.err) p.rej(new Error(m.err)); else p.res(m); };
    WK.onerror = function (e) { WK = null; wkInit = null; loaded = {}; loading = {}; Object.keys(pend).forEach(function (k) { pend[k].rej(new Error('worker')); delete pend[k]; }); };
    return WK;
  }
  var synthQ = Promise.resolve();   /* une seule synthèse à la fois (le modèle n'est pas ré-entrant) */
  function synthCall(msg) { var p = synthQ.then(function () { return call(msg); }); synthQ = p.catch(function () {}); return p; }
  function call(msg, prog, tr) { var w = worker(); return new Promise(function (res, rej) { var id = ++seq; pend[id] = { res: res, rej: rej, prog: prog }; msg.id = id; w.postMessage(msg, tr || []); }); }
  function initEngine(prog) { if (!wkInit) wkInit = call({ t: 'init', files: FILES }, prog).catch(function (e) { wkInit = null; throw e; }); return wkInit; }
  function loadVoice(g, prog) {
    var V = VOICES[g]; if (V && V.studio) return Promise.resolve(true); if (loaded[V.key]) return Promise.resolve(loaded[V.key]);
    if (!loading[V.key]) loading[V.key] = initEngine(prog).then(function () { return call({ t: 'load', key: V.key, url: modelUrl(V), cfg: cfgUrl(V), parts: V.own ? partUrls(V) : null }, prog); })
      .then(function (r) { loaded[V.key] = r.sr; delete loading[V.key]; return r.sr; }, function (e) { delete loading[V.key]; throw e; });
    return loading[V.key];
  }
  /* la voix HD est-elle déjà sur l'appareil ? */
  var instCache = {};
  function installed(g) {
    var V = VOICES[g || pref().g]; if (V && V.studio) return Promise.resolve(true); if (instCache[V.key] != null) return Promise.resolve(instCache[V.key]);
    if (!window.caches) return Promise.resolve(false);
    return caches.open(STORE).then(function (c) { return Promise.all([c.match(modelUrl(V)), c.match(FILES.phonData), c.match(FILES.ortWasm)]); })
      .then(function (a) { return (instCache[V.key] = !!(a[0] && a[1] && a[2])); }).catch(function () { return false; });
  }
  /* INSTALLATION AUTOMATIQUE : dès que Brio parle pour la première fois, la voix HD se télécharge
     en arrière-plan (sauf « économie de données » ou réseau lent) ; la lecture continue en voix en
     ligne et la voix HD prend le relais dès qu'elle est prête — l'élève n'a rien à faire. */
  var auto = { on: false, got: 0, total: 0, done: false };
  function goodNet() { try { var c = navigator.connection; if (!c) return true; if (c.saveData) return false; return !/(^|-)2g|3g/.test(String(c.effectiveType || '')); } catch (e) { return true; } }
  function autoInstall(g) {
    if (VOICES[g] && VOICES[g].studio) return false; var p = pref(); if (!p.auto || !p.hd || auto.on || !window.caches || !goodNet()) return false;
    auto.on = true; auto.got = 0; auto.total = (VOICES[g].mb + ENGINE_MB) * 1048576; var seen = {};
    install(g, function (pr) { seen[pr.label + (pr.total || '')] = pr.got; var s2 = 0; for (var k in seen) s2 += seen[k]; auto.got = s2; paintAll(); })
      .then(function () { auto.on = false; auto.done = true; paintAll(); toast('✨ Voix Brio HD prête : elle prend le relais dès la prochaine phrase.'); })
      .catch(function () { auto.on = false; paintAll(); });
    return true;
  }
  var instP = {};   /* progression de l'installation, partagée par tous ceux qui l'attendent */
  function install(g, prog) { g = g || pref().g; if (VOICES[g] && VOICES[g].studio) return Promise.resolve(true); var V = VOICES[g], st = instP[V.key] || (instP[V.key] = { seen: {}, got: 0 });
    return loadVoice(g, function (pr) { st.seen[pr.label + (pr.total || '')] = pr.got; var s2 = 0; for (var k in st.seen) s2 += st.seen[k]; st.got = s2; if (prog) prog(pr); })
      .then(function () { instCache[V.key] = true; var p = pref(); p.hd = true; save(p); paintAll(); return true; }); }
  function gOf(gender) { var p = pref(); return gender === 'male' ? 'male' : gender === 'female' ? 'female' : gender === 'studio' ? 'studio' : (gender === 'own' && VOICES.own) ? 'own' : p.g; }
  /* vidéos / MP3 : s'assurer que la voix choisie est installée AVANT de parler (cb reçoit 0…1) */
  function ensure(gender, cb) { var p = pref(), g = resolveG(gOf(gender)), V = VOICES[g]; if (V && V.studio) return Promise.resolve(true);
    if (!p.hd || !window.caches || !V) return Promise.resolve(false);
    return installed(g).then(function (ok) { if (ok) return true;
      var tot = (V.mb + ENGINE_MB) * 1048576, iv = setInterval(function () { var st = instP[V.key]; if (st && cb) cb(Math.min(0.99, st.got / tot)); }, 400);
      return install(g).then(function () { clearInterval(iv); if (cb) cb(1); return true; }, function (e) { clearInterval(iv); throw e; }); }); }
  function uninstall() {
    try { if (WK) WK.terminate(); } catch (e) {} WK = null; wkInit = null; loaded = {}; loading = {}; instCache = {};
    return (window.caches ? caches.delete(STORE) : Promise.resolve()).then(function () { paintAll(); });
  }

  /* =====================================================================
     3) TRAITEMENT DU SIGNAL : silences, hauteur, mastering
  ===================================================================== */
  function trim(pcm, sr) {   /* retire les silences de début/fin (les pauses sont ensuite dosées par le réalisateur) */
    var th = 0.012, win = Math.max(1, Math.round(sr * 0.004)), a = 0, b = pcm.length - 1, i, s;
    for (i = 0; i < pcm.length; i += win) { s = 0; for (var j = i; j < Math.min(pcm.length, i + win); j++) s = Math.max(s, Math.abs(pcm[j])); if (s > th) { a = i; break; } }
    for (i = pcm.length - 1; i > 0; i -= win) { s = 0; for (var k = i; k > Math.max(0, i - win); k--) s = Math.max(s, Math.abs(pcm[k])); if (s > th) { b = i; break; } }
    a = Math.max(0, a - Math.round(sr * 0.02)); b = Math.min(pcm.length, b + Math.round(sr * 0.06));
    return b > a ? pcm.subarray(a, b) : pcm;
  }
  function resample(pcm, f) {   /* lecture à la vitesse f (Catmull-Rom) : f>1 = voix plus aiguë et plus courte */
    if (Math.abs(f - 1) < 1e-3) return pcm;
    var n = Math.floor((pcm.length - 2) / f), out = new Float32Array(Math.max(0, n)), L = pcm.length - 1;
    for (var i = 0; i < n; i++) { var x = i * f, k = Math.floor(x), t = x - k;
      var p0 = pcm[k > 0 ? k - 1 : 0], p1 = pcm[k], p2 = pcm[k + 1 > L ? L : k + 1], p3 = pcm[k + 2 > L ? L : k + 2];
      out[i] = p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); }
    return out;
  }
  function toRate(pcm, from, to) { return from === to ? pcm : resample(pcm, from / to); }
  function fade(pcm, sr) { var n = Math.min(Math.round(sr * 0.008), pcm.length >> 2); for (var i = 0; i < n; i++) { var g = i / n; pcm[i] *= g; pcm[pcm.length - 1 - i] *= g; } return pcm; }
  function master(pcm, sr, db) {
    var s = 0, n = 0; for (var i = 0; i < pcm.length; i++) { var a = pcm[i]; if (a > 0.02 || a < -0.02) { s += a * a; n++; } }
    var rms = n ? Math.sqrt(s / n) : 0.1, gain = Math.min(5, 0.13 / Math.max(rms, 1e-4)) * Math.pow(10, (db || 0) / 20);
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC || !pcm.length) { for (i = 0; i < pcm.length; i++) pcm[i] = Math.max(-0.98, Math.min(0.98, pcm[i] * gain)); return Promise.resolve(pcm); }
    var oc = new OAC(1, pcm.length, sr), buf = oc.createBuffer(1, pcm.length, sr); buf.getChannelData(0).set(pcm);
    var src = oc.createBufferSource(); src.buffer = buf;
    function bq(type, f, g, q) { var b = oc.createBiquadFilter(); b.type = type; b.frequency.value = Math.min(f, sr / 2 - 200); if (g != null) b.gain.value = g; if (q != null) b.Q.value = q; return b; }
    var chain = [bq('highpass', 75, null, 0.7), bq('lowshelf', 190, 2.2), bq('peaking', 330, -1.6, 1.1), bq('peaking', 3100, 2.2, 0.9), bq('highshelf', 8000, -2.2)];
    var g = oc.createGain(); g.gain.value = gain;
    var cmp = oc.createDynamicsCompressor(); cmp.threshold.value = -19; cmp.knee.value = 9; cmp.ratio.value = 3; cmp.attack.value = 0.004; cmp.release.value = 0.14;
    var node = src; chain.forEach(function (b) { node.connect(b); node = b; }); node.connect(g); g.connect(cmp); cmp.connect(oc.destination); src.start();
    return oc.startRendering().then(function (r) { var o = new Float32Array(r.getChannelData(0)), pk = 0; for (var i = 0; i < o.length; i++) pk = Math.max(pk, Math.abs(o[i]));
      if (pk > 0.97) { var k = 0.97 / pk; for (i = 0; i < o.length; i++) o[i] *= k; } return o; });
  }
  var DAC = null;
  function decodeCtx() { if (!DAC) { var A = window.AudioContext || window.webkitAudioContext; DAC = A ? new A() : null; } return DAC; }
  function decode(ab) { var c = decodeCtx(); return new Promise(function (res, rej) { try { var p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }

  /* une unité → son traité. engine: 'hd' (modèle local) | 'srv' (voix serveur) */
  function renderUnit(u, lang, engine, g, vk) {
    if (engine === 'studio') return studioFetch(u.t, lang, vk).then(decode).then(function (b) { var sr = b.sampleRate, pcm = trim(b.getChannelData(0), sr);
      return master(fade(new Float32Array(pcm), sr), sr, u.db).then(function (o) { return { pcm: o, sr: sr }; }); });
    if (engine === 'hd') {
      var V = VOICES[g], f = Math.pow(2, u.st / 12);
      return loadVoice(g).then(function () { return synthCall({ t: 'synth', key: V.key, text: u.t, ns: u.ns, ls: u.ls * f, nw: u.nw, sid: V.sid }); })
        .then(function (r) { if (r.ms && r.pcm.length) { var x = (r.ms / 1000) / (r.pcm.length / r.sr); rtf = rtf == null ? x : rtf * 0.7 + x * 0.3; }
          var pcm = resample(trim(r.pcm, r.sr), f); return master(fade(new Float32Array(pcm), r.sr), r.sr, u.db).then(function (o) { return { pcm: o, sr: r.sr }; }); });
    }
    return fetch(url(u.t, lang, 'chat')).then(function (r) { if (!r.ok) throw new Error('tts_' + r.status); return r.arrayBuffer(); }).then(decode).then(function (b) {
      var sr = b.sampleRate, pcm = trim(b.getChannelData(0), sr);
      var f = Math.pow(2, Math.max(-0.6, Math.min(0.6, u.st)) / 12);   /* serveur : légère couleur de hauteur (tempo lié) */
      pcm = resample(pcm, f); return master(fade(new Float32Array(pcm), sr), sr, u.db).then(function (o) { return { pcm: o, sr: sr }; });
    });
  }
  function chooseEngine(lang, g) {
    if (g === 'studio') return Promise.resolve(studioOk() ? 'studio' : 'srv');
    var p = pref(); if (lang !== 'fr' || !p.hd) return Promise.resolve('srv');
    if (loaded[VOICES[g].key]) return Promise.resolve('hd');
    return installed(g).then(function (ok) { return ok ? 'hd' : 'srv'; });
  }

  /* =====================================================================
     4) LECTURE EN DIRECT : synthèse en avance + enchaînement sans couture
  ===================================================================== */
  var AC = null, run = null, gen = 0;
  function ac() { if (!AC) { var A = window.AudioContext || window.webkitAudioContext; AC = new A(); } return AC; }
  document.addEventListener('pointerdown', function () { try { if (AC && AC.state === 'suspended' && !(run && run.paused)) AC.resume(); } catch (e) {} }, true);
  function stop() { gen++; if (run) { run.srcs.forEach(function (s) { try { s.stop(); } catch (e) {} }); clearInterval(run.tick); run = null; } }
  function speak(text, lang, ctx, cb) {
    cb = cb || {}; stop(); var my = gen, c; try { c = ac(); if (c.state === 'suspended') c.resume(); } catch (e) { if (cb.onFail) cb.onFail(); return false; }
    lang = /^ar/i.test(lang || '') ? 'ar' : 'fr'; var p = pref(), g = resolveG(cb.voice && VOICES[cb.voice] && !VOICES[cb.voice].studio ? cb.voice : p.g);   /* cb.voice : timbre imposé (ex. « male » = Pierre, gratuit) */
    var units = plan(text, lang, ctx, cb.rate ? +cb.rate : +p.r); if (g === 'studio') units = mergeUnits(units); if (!units.length) { if (cb.onDone) cb.onDone(); return false; }
    var R = run = { srcs: [], sched: [], next: 0, fired: -1, all: false, paused: false, okCount: 0, tick: 0 };
    R.tick = setInterval(function () { if (my !== gen) return; var t = c.currentTime;
      for (var i = R.fired + 1; i < R.sched.length; i++) { if (R.sched[i].start <= t + 0.03) { R.fired = i; if (cb.onChunk) try { cb.onChunk(R.sched[i].text, i); } catch (e) {} } else break; }
      if (R.all && R.fired >= R.sched.length - 1 && t >= R.end - 0.02) { clearInterval(R.tick); run = null; gen++; if (cb.onChunk) try { cb.onChunk(null, -1); } catch (e) {} if (cb.onDone) try { cb.onDone(); } catch (e) {} } }, 70);
    chooseEngine(lang, g).then(async function (engine) {
      /* 1re lecture : on installe la voix choisie (≈ 15 s depuis le site) au lieu de parler avec la voix en ligne */
      if (engine === 'srv' && lang === 'fr' && p.hd && window.caches) {
        var lastPct = -1, okHd = await Promise.race([
          ensure(g, function (f) { var pc = Math.floor(f * 10) * 10; if (pc !== lastPct && pc < 100) { lastPct = pc; toast('🎙️ Installation de la voix de Brio (une seule fois)… ' + pc + ' %'); } }).then(function (x) { return !!x; }, function () { return false; }),
          new Promise(function (z) { setTimeout(function () { z(false); }, 45000); })]);
        if (my !== gen) return;
        if (okHd) engine = 'hd'; else if (!auto.on) autoInstall(g);
      }
      var end = 0;
      for (var i = 0; i < units.length; i++) {
        if (my !== gen) return; var u = units[i], r = null;
        if (engine === 'srv' && lang === 'fr' && loaded[VOICES[g].key] && i > 0 && units[i - 1].pause >= 600) engine = 'hd';   /* la voix HD vient d'arriver : relais à la prochaine idée */
        try { r = await renderUnit(u, lang, engine, g); }
        catch (e) { if (engine === 'studio') { studioFail(e); g = baseG(); engine = await chooseEngine(lang, g); try { r = await renderUnit(u, lang, engine, g); } catch (e3) { r = null; } }
          else if (engine === 'hd') { engine = 'srv'; try { r = await renderUnit(u, lang, 'srv', g); } catch (e2) { r = null; } } }
        if (my !== gen) return;
        if (!r || !r.pcm.length) continue;
        R.okCount++;
        var buf = c.createBuffer(1, r.pcm.length, r.sr); buf.getChannelData(0).set(r.pcm);
        var s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination);
        var start = Math.max(c.currentTime + 0.05, end + (u.before || 0) / 1000);
        s.start(start); R.srcs.push(s); R.sched.push({ start: start, text: u.t });
        end = start + buf.duration + u.pause / 1000; R.end = start + buf.duration;
      }
      if (my !== gen) return;
      if (!R.okCount) { stop(); if (cb.onFail) cb.onFail(); else if (cb.onDone) cb.onDone(); return; }
      R.all = true;
    });
    return true;
  }
  function pause() { if (run && AC) { run.paused = true; try { AC.suspend(); } catch (e) {} } }
  function resume() { if (run && AC) { run.paused = false; try { AC.resume(); } catch (e) {} } }

  /* ---------- rendu complet (vidéos de cours, MP3) ---------- */
  async function render(text, lang, ctx, o) {
    o = o || {}; lang = /^ar/i.test(lang || '') ? 'ar' : 'fr'; var p = pref(), g = resolveG(gOf(o.gender));
    var units = plan(text, lang, ctx || 'lesson', +(o.rate || p.r) || 1); if (g === 'studio') units = mergeUnits(units); var engine = await chooseEngine(lang, g), SR = o.sampleRate || 24000, parts = [], total = 0;
    /* vidéo / MP3 : on ATTEND la voix HD (celle choisie, ex. la voix de Saad) plutôt que de basculer sur la voix en ligne */
    if (engine === 'srv' && lang === 'fr' && p.hd && o.waitHd && window.caches) {
      try { await install(g); engine = 'hd'; } catch (e) {}
    }
    if (engine === 'srv' && lang === 'fr' && p.hd) autoInstall(g);
    var vk = o.voice && /^(studio|nicolas|elodie|tariq|hoda)$/.test(o.voice) ? o.voice : 'studio';
    if (o.strict && g !== 'studio') throw { studio: studioOff || (isPrem() ? 'auth' : 'premium') };   /* casting Studio demandé : jamais de bascule silencieuse */
    for (var i = 0; i < units.length; i++) { var u = units[i], r;
      try { r = await renderUnit(u, lang, engine, g, vk); } catch (e) {
        if (engine === 'studio' && o.strict) throw (e && e.studio ? e : { studio: 'eleven' });
        if (engine === 'studio') { studioFail(e); g = baseG(); engine = await chooseEngine(lang, g); if (engine === 'srv' && lang === 'fr' && p.hd && window.caches) { try { await install(g); engine = 'hd'; } catch (e4) {} } r = await renderUnit(u, lang, engine, g); }
        else { if (engine !== 'hd') throw e; engine = 'srv'; r = await renderUnit(u, lang, 'srv', g); } }
      var pcm = toRate(r.pcm, r.sr, SR), gap = Math.round(SR * ((i < units.length - 1 ? u.pause : 0) + (units[i + 1] && units[i + 1].before || 0)) / 1000);
      parts.push(pcm, gap); total += pcm.length + gap; }
    var out = new Float32Array(total), off = 0;
    for (var j = 0; j < parts.length; j += 2) { out.set(parts[j], off); off += parts[j].length + parts[j + 1]; }
    return { pcm: out, sr: SR, engine: engine };
  }
  function wav(pcm, sr) {
    var b = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(b), w = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
    for (var i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 32767, true);
    return new Blob([b], { type: 'audio/wav' });
  }

  /* =====================================================================
     5) INTERFACE : bouton 🎙️ « La voix de Brio »
  ===================================================================== */
  var SAMPLE = {
    fr: 'Salut, moi c\'est Brio ! Aujourd\'hui, on ne va pas juste apprendre des formules : on va comprendre d\'où elles viennent. Pourquoi une pomme tombe-t-elle ? Retiens bien ceci : la force de pesanteur vaut m fois g. Allez, on y va !',
    ar: 'مرحبًا، أنا بريو! اليوم لن نحفظ القوانين فقط، بل سنفهم من أين جاءت. لماذا تسقط التفاحة؟ تذكّر جيدًا: قوة الثقالة تساوي الكتلة في شدة الثقالة. هيا بنا!'
  };
  var CSS = '.bv-ov{position:fixed;inset:0;z-index:10050;background:rgba(14,12,30,.45);display:grid;place-items:center;padding:16px;backdrop-filter:blur(3px)}'
    + '.bv{width:min(460px,100%);max-height:92vh;overflow:auto;background:var(--surface,#fff);color:var(--text,#1c1a2e);border:1px solid var(--border,rgba(140,130,210,.3));border-radius:20px;box-shadow:0 24px 60px rgba(20,16,50,.28);padding:18px 18px 16px;font-family:inherit}'
    + '.bv h3{margin:0 0 2px;font-size:1.12rem;display:flex;align-items:center;gap:8px}.bv .bv-x{margin-left:auto;border:0;background:none;font-size:1.4rem;line-height:1;cursor:pointer;color:var(--muted)}'
    + '.bv p.bv-sub{margin:0 0 12px;color:var(--muted);font-size:.86rem;line-height:1.45}'
    + '.bv-hd{border:1.5px solid var(--border);border-radius:14px;padding:12px;margin-bottom:6px}.bv-hd.on{border-color:var(--royal,#4b3fa7);background:color-mix(in srgb,var(--royal,#4b3fa7) 7%,transparent)}'
    + '.bv-hd b{display:block;font-size:.95rem;margin-bottom:2px}.bv-hd span{font-size:.82rem;color:var(--muted);line-height:1.45;display:block}'
    + '.bv-hd .bv-go{margin-top:9px;font:inherit;font-weight:800;font-size:.88rem;padding:10px 14px;border-radius:11px;border:0;cursor:pointer;background:var(--royal,#4b3fa7);color:#fff;width:100%}'
    + '.bv-bar{height:7px;border-radius:5px;background:color-mix(in srgb,var(--royal,#4b3fa7) 15%,transparent);overflow:hidden;margin-top:9px}.bv-bar i{display:block;height:100%;width:0;background:var(--royal,#4b3fa7);transition:width .2s}'
    + '.bv-un{border:0;background:none;color:var(--muted);font:inherit;font-size:.76rem;text-decoration:underline;cursor:pointer;padding:6px 0 0}'
    + '.bv-l{font-size:.78rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin:12px 0 6px}'
    + '.bv-seg{display:grid;grid-template-columns:repeat(var(--n,2),1fr);gap:6px}.bv-star{display:inline-block;font-size:.6rem;font-weight:900;color:#8a5a00;background:#ffe39a;border-radius:999px;padding:1px 6px;margin-left:4px;vertical-align:middle}.bv-seg button{font:inherit;font-size:.86rem;font-weight:700;padding:10px 8px;border-radius:12px;border:1.5px solid var(--border);background:var(--surface);color:var(--text);cursor:pointer;line-height:1.25}'
    + '.bv-seg button small{display:block;font-weight:500;color:var(--muted);font-size:.74rem;margin-top:2px}.bv-seg button.on{border-color:var(--royal,#4b3fa7);background:color-mix(in srgb,var(--royal,#4b3fa7) 10%,transparent)}'
    + '.bv-play{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.bv-play button{font:inherit;font-weight:800;font-size:.9rem;padding:11px;border-radius:12px;border:1.5px solid var(--royal,#4b3fa7);cursor:pointer;background:transparent;color:var(--text)}'
    + '.bv-play button.ar{font-family:Amiri,serif;font-size:1rem}.bv-play button[disabled]{opacity:.6;cursor:wait}'
    + '.bv-note{margin-top:12px;font-size:.76rem;color:var(--muted);line-height:1.5}.bv-hb{font-size:1rem}'
    + ':root[data-theme="dark"] .bv-hd .bv-go{color:#141019}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .bv-hd .bv-go{color:#141019}}';
  function css() { if (document.getElementById('bvoCss')) return; var s = document.createElement('style'); s.id = 'bvoCss'; s.textContent = CSS; document.head.appendChild(s); }
  function toast(t) { var T = document.getElementById('toast'); if (!T) return; T.textContent = t; T.classList.add('on'); setTimeout(function () { T.classList.remove('on'); }, 3200); }
  var hinted = false;
  function hint() { if (hinted) return; hinted = true; try { var d = localStorage.getItem('brio_voice_hint'), now = Date.now(); if (d && now - +d < 3 * 864e5) return; localStorage.setItem('brio_voice_hint', String(now)); } catch (e) {}
    setTimeout(function () { toast('✨ Essaie la voix Brio HD : bouton 🎙️ dans le chat'); }, 1500); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mb(n) { return (n / 1048576).toFixed(0); }
  var paintFns = [];
  function paintAll() { paintFns.forEach(function (f) { try { f(); } catch (e) {} }); }

  function open() {
    css(); if (document.querySelector('.bv-ov')) return;
    var ov = document.createElement('div'); ov.className = 'bv-ov';
    ov.innerHTML = '<div class="bv" role="dialog" aria-modal="true" aria-label="La voix de Brio">'
      + '<h3>🎙️ La voix de Brio <button class="bv-x" type="button" aria-label="Fermer">&times;</button></h3>'
      + '<p class="bv-sub">Une voix de prof qui raconte : posée sur les définitions, plus vive sur les encouragements, une vraie respiration entre les idées.</p>'
      + '<div class="bv-hd" id="bvHd"></div>'
      + '<div class="bv-l">Timbre</div><div class="bv-seg" style="--n:' + (VOICES.own ? 2 : 2) + '" data-k="g">' + (VOICES.own ? '<button type="button" data-v="own">✨ ' + esc(VOICES.own.name) + '<small>voix principale de Brio</small></button>' : '') + '<button type="button" data-v="female">👩‍🏫 Féminine<small>Siwis · claire et chaleureuse</small></button><button type="button" data-v="male">👨‍🏫 Masculine<small>Pierre · grave et posée</small></button><button type="button" data-v="studio" class="bv-studio">🎙️ Voix Studio <b class="bv-star">★ Premium</b><small>qualité studio · ElevenLabs</small></button></div>'
      + '<div class="bv-l">Débit</div><div class="bv-seg" style="--n:3" data-k="r"><button type="button" data-v="0.9">🐢 Posé</button><button type="button" data-v="1">Normal</button><button type="button" data-v="1.1">⚡ Dynamique</button></div>'
      + '<div class="bv-play"><button type="button" data-l="fr">▶ Écouter en français</button><button type="button" class="ar" data-l="ar">▶ استمع بالعربية</button></div>'
      + '<div class="bv-note">La voix HD est générée <b>sur ton appareil</b> par une intelligence artificielle libre : aucune clé, aucun compte, et elle fonctionne même hors connexion une fois installée. En arabe, Brio garde la voix en ligne (meilleure prononciation) avec la même mise en scène.</div></div>';
    document.body.appendChild(ov);
    var hd = ov.querySelector('#bvHd'), busy = false;
    function paintHd() {
      var q = pref(), V = VOICES[q.g];
      if (busy) return;
      if (V && V.studio) { hd.className = 'bv-hd on';
        hd.innerHTML = studioOk() ? '<b>🎙️ Voix Studio activée</b><span>Voix de qualité studio générée par ElevenLabs sur le serveur de Brio (aucune clé dans ton navigateur). Les phrases déjà lues ne consomment rien ; si le quota du jour est atteint, Brio continue avec la voix de Saad.</span>'
          : '<b>🎙️ Voix Studio — réservée aux comptes Premium</b><span>' + (isPrem() ? (fbUser() ? 'Indisponible pour l’instant : Brio utilise la voix de Saad.' : 'Connecte-toi (bouton Compte) pour l’activer.') : 'Passe à Premium pour l’activer. En attendant, Brio parle avec la voix de Saad.') + '</span>' + (isPrem() ? '' : '<a class="bv-un" href="premium.html">★ Voir Premium</a>');
        return; }
      installed(q.g).then(function (ok) {
        if (busy) return;
        hd.className = 'bv-hd' + (ok && q.hd ? ' on' : '');
        if (ok) hd.innerHTML = '<b>✓ Voix Brio HD installée — ' + V.name + '</b><span>Générée sur cet appareil, disponible hors connexion.' + (rtf != null ? ' Vitesse de synthèse : ' + (rtf < 0.8 ? 'excellente' : rtf < 1.2 ? 'bonne' : 'un peu lente — Brio prépare la phrase suivante en avance') + '.' : '') + '</span>'
          + '<button type="button" class="bv-un" data-a="toggle">' + (q.hd ? 'Utiliser la voix en ligne à la place' : 'Réactiver la voix HD') + '</button> · <button type="button" class="bv-un" data-a="rm">Désinstaller (libérer l\'espace)</button>';
        else if (auto.on) hd.innerHTML = '<b>⏳ La voix Brio HD s\'installe toute seule…</b><span>Tu peux continuer : Brio parle avec la voix en ligne en attendant, puis passe à la voix HD automatiquement.</span><div class="bv-bar"><i style="width:' + Math.min(99, auto.got / Math.max(1, auto.total) * 100).toFixed(1) + '%"></i></div><span>' + mb(auto.got) + ' / ' + mb(auto.total) + ' Mo</span>';
        else hd.innerHTML = '<b>✨ Voix Brio HD — ' + V.name + '</b><span>Une voix neuronale naturelle, générée sur ton appareil. ' + (q.auto ? 'Elle s\'installe <b>toute seule</b> la première fois que Brio parle (≈ ' + (V.mb + ENGINE_MB) + ' Mo, une seule fois, pas en mode économie de données). Tu peux aussi l\'installer maintenant :' : 'Téléchargement unique d\'environ ' + (V.mb + ENGINE_MB) + ' Mo (le Wi-Fi est conseillé).') + '</span><button type="button" class="bv-go" data-a="inst">Installer la voix HD maintenant</button>'
          + '<button type="button" class="bv-un" data-a="auto">' + (q.auto ? 'Désactiver l\'installation automatique' : 'Activer l\'installation automatique') + '</button>';
      });
    }
    paintFns.push(paintHd);
    function paintSeg() { var q = pref(); ov.querySelectorAll('.bv-seg').forEach(function (sg) { var k = sg.dataset.k; sg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === q[k]); }); }); }
    paintSeg(); paintHd();
    hd.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a;
      if (a === 'inst') { if (auto.on) { toast('Installation déjà en cours…'); return; }
        busy = true; var q = pref(), V = VOICES[q.g]; b.disabled = true; b.textContent = 'Préparation…';
        var bar = document.createElement('div'); bar.className = 'bv-bar'; bar.innerHTML = '<i></i>'; hd.appendChild(bar);
        var seen = {}, totalMB = (V.mb + ENGINE_MB) * 1048576;
        install(q.g, function (p) { seen[p.label + (p.total || '')] = p.got; var got = 0; for (var k in seen) got += seen[k];
          bar.firstChild.style.width = Math.min(99, got / totalMB * 100).toFixed(1) + '%'; b.textContent = 'Téléchargement… ' + mb(got) + ' / ' + (V.mb + ENGINE_MB) + ' Mo'; })
          .then(function () { busy = false; bar.firstChild.style.width = '100%'; toast('✓ Voix Brio HD installée'); paintHd(); play('fr', ov.querySelector('.bv-play button[data-l="fr"]')); })
          .catch(function (err) { busy = false; toast('Installation interrompue — vérifie ta connexion et réessaie.'); paintHd(); });
      } else if (a === 'auto') { var q3 = pref(); q3.auto = !q3.auto; save(q3); paintHd(); }
      else if (a === 'toggle') { var q2 = pref(); q2.hd = !q2.hd; save(q2); paintHd(); }
      else if (a === 'rm') { uninstall().then(function () { toast('Voix HD désinstallée.'); paintHd(); }); }
    });
    ov.querySelectorAll('.bv-seg').forEach(function (sg) { sg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
      if (sg.dataset.k === 'g' && b.dataset.v === 'studio' && !isPrem()) { try { if (window.PB_premiumGate) window.PB_premiumGate('la Voix Studio'); else toast('La Voix Studio est réservée aux comptes Premium.'); } catch (e2) {} return; }
      if (sg.dataset.k === 'g' && b.dataset.v === 'studio') studioOff = '';
      var q = pref(); q[sg.dataset.k] = b.dataset.v; save(q); paintSeg(); paintHd(); stop(); resetBtns(); }); });
    function resetBtns() { ov.querySelectorAll('.bv-play button').forEach(function (b) { b.disabled = false; b.textContent = b.dataset.l === 'ar' ? '▶ استمع بالعربية' : '▶ Écouter en français'; b._on = false; }); }
    function play(l, btn) {
      if (btn._on) { stop(); resetBtns(); return; }
      resetBtns(); btn.disabled = true; btn.textContent = l === 'ar' ? '… جارٍ التحضير' : '… préparation';
      try { if (window.__brioV && window.__brioV.hush) window.__brioV.hush(); } catch (e) {}
      speak(SAMPLE[l], l, 'motiv', { onChunk: function (t) { if (t != null && !btn._on) { btn._on = true; btn.disabled = false; btn.textContent = l === 'ar' ? '■ إيقاف' : '■ Stop'; } },
        onDone: resetBtns, onFail: function () { resetBtns(); toast('Voix indisponible pour le moment.'); } });
    }
    ov.querySelectorAll('.bv-play button').forEach(function (b) { b.addEventListener('click', function () { play(b.dataset.l, b); }); });
    function close() { stop(); paintFns = paintFns.filter(function (f) { return f !== paintHd; }); ov.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.bv-x')) close(); });
  }
  function mount() {
    css();
    ['chatExpand', 'cfReduce'].forEach(function (id) {
      var ref = document.getElementById(id); if (!ref || ref.parentNode.querySelector('.bv-hb')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cp-ic bv-hb'; b.title = 'La voix de Brio'; b.setAttribute('aria-label', 'La voix de Brio'); if (window.PB_icon) b.innerHTML = window.PB_icon('voice'); else b.textContent = '🎙️';
      b.addEventListener('click', function (e) { e.stopPropagation(); open(); });
      ref.parentNode.insertBefore(b, ref);
    });
  }

  window.BrioVoice = {
    pref: pref, set: function (p) { var q = pref(); for (var k in p) q[k] = p[k]; save(q); }, url: url,
    speak: speak, stop: stop, pause: pause, resume: resume, render: render, wav: wav, open: open,
    installed: installed, install: install, uninstall: uninstall, plan: plan,
    _dsp: { trim: trim, resample: resample, master: master }, prep: prep, _files: FILES, _voices: VOICES, ensure: ensure, _hf: HF,
    cast: function () { return CAST.slice(); }, studioCast: studioCast, phon: phon, normalizeArabicForTTS: normalizeArabicForTTS, studioOk: studioOk, studioMsg: STUDIO_MSG
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
