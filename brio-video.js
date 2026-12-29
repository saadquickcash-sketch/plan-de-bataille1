/* =========================================================================
   Brio — Studio vidéo v2
   • Leçons expliquées par l'IA Brio : chaque point apparaît AU MOMENT où la voix
     en parle (synchronisation phrase par phrase), le point expliqué est mis en
     valeur, les courbes se tracent en direct, les formules s'écrivent, les étapes
     de calcul s'enchaînent, sous-titres karaoké, transitions, 16:9 ou 9:16.
   • Vidéo publicitaire : scènes animées (flamme, rappel sur le téléphone, mat aux
     échecs, synchro multi-appareils, leçon en vidéo), vraies pages du site,
     musique rythmée qui s'efface sous la voix, sous-titres, 30 s ou complète,
     horizontale (YouTube) ou verticale (Reels, TikTok, statut WhatsApp).
   100 % navigateur : canvas + voix neurale (/api/tts) + MediaRecorder.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioVideo && !window.BrioVideo.__stub) return;   /* (le petit « stub » d'app.js charge ce fichier à la demande) */
  function HP() { return window.__brioV || {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeIO(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function back(x) { x = clamp(x, 0, 1); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  /* affichage des maths dans les vidéos : notre convertisseur complet (ℝ∖{3}, ∀x ∈ ℝ, {x ∈ ℝ | x > 0}…) */
  function math(s) { s = String(s == null ? '' : s); try { var t = /\$/.test(s) ? s : (/\\[a-zA-Z{}|]|[\^_]\{/.test(s) ? '$' + s + '$' : s); var r = mathShow(t); return r || (HP().math ? HP().math(s) : s); } catch (e) { try { return HP().math ? HP().math(s) : s; } catch (e2) { return s; } } }
  function cleanSay(s) { try { return (HP().clean ? HP().clean(s) : s) || ''; } catch (e) { return String(s || ''); } }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function wrap(ctx, text, maxW) { var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) { var t = cur ? cur + ' ' + words[i] : words[i]; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t; }
    if (cur) lines.push(cur); if (!lines.length) return [''];
    /* ligne arabe coupée : marque RTL en tête (« 1914؟ » seul sur sa ligne ne s'affiche plus « ؟ » devant le nombre) */
    if (/[\u0600-\u06FF]/.test(String(text || ''))) lines = lines.map(function (l) { return /^[\u200F\u2067]/.test(l) ? l : '\u200F' + l; });
    return lines; }
  /* ---------- ARABE : affichage propre (sans tashkeel), isolement des segments LTR, police Cairo ---------- */
  var AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  function noHarakat(s) { return String(s == null ? '' : s).replace(/[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, ''); }
  /* « x = 2 », « 1914 - 1918 », « v = d/t » dans une phrase arabe : chaque segment latin/math est isolé (LRI…PDI)
     et ses espaces deviennent insécables → le retour à la ligne ne le coupe jamais et l'ordre reste juste.
     Les chaînes ne sont JAMAIS inversées à la main : c'est le moteur bidi du navigateur qui place les lettres. */
  var LTR_RUN = /[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u2070-\u209F\u2200-\u22FF][A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u2070-\u209F\u2200-\u22FF.,%°²³√∞πΔ+\-−×÷=≈≠<>≤≥()\[\]{}\/^_'’|]*(?:[ \u00A0]+[A-Za-z0-9\u00C0-\u024F\u0370-\u03FF\u2070-\u209F\u2200-\u22FF.,%°²³√∞πΔ+\-−×÷=≈≠<>≤≥()\[\]{}\/^_'’|]+)*/g;
  function bidiAr(s) { s = String(s == null ? '' : s); if (!AR_RE.test(s) || /[\u2066-\u2069]/.test(s)) return s;
    return s.split(/(\$[^$]*\$)/).map(function (part, i) { if (i % 2) return part;
      return part.replace(LTR_RUN, function (m) { var t = m.replace(/[.,:]+$/, ''), tail = m.slice(t.length);
        if (!/[A-Za-z\u00C0-\u024F\u0370-\u03FF=+×÷<>≤≥]/.test(t) && !/\s/.test(t)) return m;   /* nombre seul (1914, 20 %) : le bidi natif suffit */
        return '\u2066' + t.replace(/ /g, '\u00A0') + '\u2069' + tail; }); }).join(''); }
  /* ponctuation finale épinglée à droite-à-gauche : « … سنة 1914؟ » (le « ؟ » ne passe plus devant 1914, même en début de ligne) */
  function arPin(s) { s = String(s == null ? '' : s); if (!AR_RE.test(s)) return s; s = s.replace(/([0-9A-Za-z\u2069%)\]])\s*([?؟!.:،؛])(?=\s|$)/g, '$1$2\u200F'); if (/^[\s\u2066]*[0-9A-Za-z(«"]/.test(s)) s = '\u200F' + s; return s; }
  function arShow(s) { s = String(s == null ? '' : s); var h = (s.match(/[\u064B-\u0652]/g) || []).length, l = (s.match(/[\u0621-\u064A]/g) || []).length;
    return arPin(bidiAr(/[﴿﴾]/.test(s) || (l && h / l > 0.45) ? s : noHarakat(s))); }   /* versets / textes entièrement vocalisés : tashkeel conservé */
  function arFix(s, lang) { return lang === 'ar' || AR_RE.test(String(s || '')) ? arShow(s) : s; }
  var SPKC = { studio: '#ffd36b', nicolas: '#6ee7f9', elodie: '#f9a8d4', tariq: '#ffd36b', hoda: '#a7f3d0' };
  var CAIRO_P = null;
  function loadArFonts() { if (CAIRO_P) return CAIRO_P; try { if (!document.fonts || !document.fonts.load) return Promise.resolve(false); } catch (e) { return Promise.resolve(false); }
    CAIRO_P = Promise.all(['400', '700', '800'].map(function (w) { return document.fonts.load(w + ' 40px BrioCairo', 'بسم الله ١٢٣'); }))
      .then(function () { return document.fonts.ready; }).then(function () { return true; }).catch(function () { return false; }); return CAIRO_P; }
  function scenesAr(scenes) { try { return scenes.some(function (sc) { return sc.lang === 'ar' || AR_RE.test(String(sc.title || '')) || (sc.segs || []).some(function (g) { return AR_RE.test(String(g.show || g.sub || '')); }); }); } catch (e) { return false; } }
  /* JSON renvoyé par l'IA (arabe compris) : réparation tolérante avant JSON.parse */
  function jsonRepair(s) { s = String(s || '').replace(/^\uFEFF/, '').replace(/```(?:json)?/gi, ''); var out = '', ins = false, esc = false, typo = false;
    for (var i = 0; i < s.length; i++) { var c = s[i];
      if (ins) { if (esc) { out += c; esc = false; continue; } if (c === '\\') { out += c; esc = true; continue; } if (c === '"' || (typo && c === '”')) { ins = false; typo = false; out += '"'; continue; }
        if (c === '\n') { out += '\\n'; continue; } if (c === '\r') continue; if (c === '\t') { out += ' '; continue; } if (c.charCodeAt(0) < 32) continue; out += c; continue; }
      if (c === '“' || c === '„') { typo = true; c = '"'; } else if (c === '”') c = '"'; if (c === '"') ins = true; out += c; }
    return out.replace(/,\s*([\]}])/g, '$1'); }
  function parseJSONLoose(raw, open, close) { var s = String(raw || ''), a = s.indexOf(open || '['), b = s.lastIndexOf(close || ']'); if (a < 0 || b <= a) return null; var sub = s.slice(a, b + 1);
    try { return JSON.parse(sub); } catch (e) {} try { return JSON.parse(jsonRepair(sub)); } catch (e2) {} try { return JSON.parse(jsonRepair(sub).replace(/\\(?!["\\\/bfnrtu])/g, '\\\\')); } catch (e3) {} return null; }

  /* =====================================================================
     DIRECTEUR DE SCÈNES (v229) — appliqué à TOUTE vidéo de cours avant le rendu :
     1. supprime les fuites de script (« Script pour la vidéo », « Narrateur : », « Conseils de montage »…) ;
     2. domaine de la leçon → visuels autorisés : un schéma de maths/physique n'apparaît JAMAIS hors maths/physique ;
     3. visuels « culture » automatiques : frise chronologique animée (dates) et خطاطة causes → fait → conséquences ;
     4. titres courts (≈ 6 mots), puces brèves, budget de mots, formules ($\vec F_{ext}$, $E_{c,B}$).
  ===================================================================== */
  var SCI_DOM = { maths: 1, pc: 1 };
  var DOM_KW = {
    sci: /\$|\\frac|\bf\s*\(x\)|d[ée]riv|limite|fonction|[ée]quation|vecteur|barycentre|trigo|suite num|int[ée]grale|[ée]nergie|vitesse|acc[ée]l[ée]ration|\bforce|travail|puissance|tension|courant [ée]lectr|r[ée]sistance|champ [ée]lectr|\bmoles?\b|concentration|r[ée]action chimique|dosage|lentille|newton|joule|\bwatt|\bvolt|\bohm|dérivée|دالة|مشتقة|متتالية|متجهة|الطاقة الحركية|السرعة|التسارع|شدة التيار|التوتر|المقاومة|كمية المادة|التركيز|معادلة/gi,
    hg: /histoire|guerre|si[eè]cle|empire|coloni|protectorat|r[ée]volution|trait[ée] de|imp[ée]rialis|g[ée]ograph|mondialisation|d[ée]veloppement durable|التاريخ|تاريخ|الحرب|الاستعمار|الحماية|الإمبريالي|معاهدة|القرن|الجغرافيا|التنمية|المجال المغربي|الاستقلال|المقاومة|الحركة الوطنية|الأزمة الاقتصادية|إعداد التراب|العولمة|الاتحاد الأوربي|الإمبراطورية/gi,
    islam: /coran|sourate|proph[eè]te|hadith|islam|سورة|القرآن|الحديث|الرسول|النبي|الإيمان|الصحابة|الفقه|فقه|الزواج|الطلاق|الأمانة|العفة|الصبر|قال تعالى|ﷺ|رضي الله|التربية الإسلامية|الشريعة/gi,
    lit: /roman|po[eè]me|personnage|narrat|auteur|antigone|bo[iî]te [àa] merveilles|dernier jour|figure de style|m[ée]taphore|trag[ée]die|th[ée][aâ]tre|sefrioui|anouilh|hugo|الخطاب|القصيدة|الشعر|الإنشاء|الاستعارة|التشبيه|البلاغة|الإعراب|النحو|مجزوءة/gi,
    philo: /philosoph|conscience|libert[ée]|v[ée]rit[ée]|kant|descartes|socrate|الفلسفة|الوعي|الحرية|الحقيقة|الفيلسوف/gi,
    svt: /cellule|\badn\b|g[ée]n[ée]tique|photosynth|enzyme|immunit|neurone|chromosome|الخلية|الوراثة|المناعة/gi };
  var DOM_HINT = { maths: 'maths', pc: 'pc', physique: 'pc', svt: 'svt', hg: 'hg', histoire: 'hg', islam: 'islam', francais: 'lit', arabe: 'lit', philo: 'philo', lit: 'lit', sci: 'pc', gen: 'gen' };
  function domainOf(slides, title, lang, hint) {
    if (hint && DOM_HINT[hint]) return DOM_HINT[hint];
    var raw = String(title || '') + ' ' + (slides || []).map(function (s) { return s ? [s.t, s.say].concat(s.p || [], s.steps || [], s.calc || [], s.rel || [], [s.f || '', s.v || '', s.g || '']).join(' ') : ''; }).join(' '), best = 'gen', bs = 0;
    var txt = (String(title || '') + ' ' + (slides || []).map(function (s) { return s ? [s.t, s.say].concat(s.p || []).join(' ') : ''; }).join(' ')).toLowerCase();
    Object.keys(DOM_KW).forEach(function (k) { var n = (raw.match(DOM_KW[k]) || []).length * (k === 'sci' ? .8 : 1); if (n > bs) { bs = n; best = k; } });
    if (best === 'sci') best = /[ée]nergie|vitesse|force|travail|puissance|courant|tension|champ|lentille|mole|concentration|dosage|r[ée]action|الطاقة|السرعة|التيار|التوتر|التركيز/i.test(raw) ? 'pc' : 'maths';
    if (bs < 2) best = 'gen';
    if (best === 'gen' && (slides || []).some(function (s) { if (!s) return false; var V = s.v ? parseVis(s.v) : null; return s.g || s.tv || s.ts || (s.calc && s.calc.length) || (s.rel && s.rel.length) || (s.f && isTex(s.f)) || (V && visTalked(V.type, txt)); })) best = /pendule|chute|projectile|plan|ressort|circuit|champ|laplace|lentille|dosage|rc|avancement|rotation/.test(vt0(slides)) ? 'pc' : 'maths';   /* doute + VRAI contenu scientifique (courbe, calcul, formule) ; une simple ligne « Visuel: cercle » ne suffit plus (vidéo échecs → cercle trigo) */
    return best;
  }
  /* une animation de sciences n'est un signal que si le TEXTE parle de ce concept (vidéo échecs + « Visuel: cercle » → rien) */
  var VIS_WORDS = { cercle: /cercle|trigo|angle|cosinus|sinus|radian|دائرة|مثلثي|زاوية/, tangente: /tangente|d[ée]riv|مماس|مشتق/, suite: /suite|r[ée]curren|متتالي/, vecteurs: /vecteur|متجه/, droite: /intervalle|droite|réels|مجال/, barycentre: /barycentre|مرجح/,
    avancement: /avancement|r[ée]action|تقدم/, rc: /condensateur|dip[ôo]le|مكثف/, chute: /chute|tombe|سقوط/, projectile: /projectile|lanc|tir|قذيف/, plan: /plan inclin|pente|مستوى مائل/, pendule: /pendule|oscill|نواس/, ressort: /ressort|نابض/,
    rotation: /rotation|tourne|دوران/, circuit: /circuit|courant|tension|دارة|تيار/, champ: /champ|حقل|مجال/, laplace: /laplace|لابلاس/, lentille: /lentille|عدسة/, dosage: /dosage|titrage|معايرة/ };
  function visTalked(type, txt) { var r = VIS_WORDS[type]; return r ? r.test(txt) : false; }
  function vt0(slides) { return (slides || []).map(function (s) { var V = s && s.v ? parseVis(s.v) : null; return V ? V.type : ''; }).join(' '); }
  var NOSCI = { hg: 1, islam: 1, lit: 1, philo: 1 };
  var META_T = /^(script|sc[ée]nario|storyboard|d[ée]coupage|plan de (la )?vid[ée]o|conseils?( de| pour( la)?)? (cr[ée]ation|r[ée]alisation|montage|tournage)|notes? (de|pour le) (montage|r[ée]alisat)|musique|ambiance sonore|dur[ée]e (estim[ée]e|totale)|sous-titres?|سيناريو|نصائح (للمونتاج|للإنتاج|للتصوير)|ملاحظات (للمونتاج|الإخراج))/i;
  var META_ANY = /(logiciel de montage|capcut|premiere pro|imovie|davinci|final cut|b-?roll|plan (large|serr[ée]|rapproch[ée])|fondu encha[iî]n[ée]|musique de fond|voix (off|dynamique|pos[ée]e|enjou[ée]e)\s*[:：]|ton\s*[:：]\s*(dynamique|pos[ée])|utilise[rz]? (un|des) (logiciel|outil)s? de|برنامج (المونتاج|التحرير)|موسيقى (خلفية|هادئة)\s*[:：])/i;
  var SPK_LBL = /^\s*(?:\*\*)?\s*(narrat(?:eur|rice)|voix(?:\s+(?:off|studio))?|pr[ée]sentat(?:eur|rice)|professeur|[ée]l[èe]ve|speaker|tariq|hoda|nicolas|[ée]lodie|fran[çc]ois(?:\s+berland)?|berland|طارق|هدى|هدي|نيكولا|إيلودي|الراوي|المعلق|التعليق الصوتي|الأستاذ|التلميذ|المقدم|المقدمة)\s*(?:\([^)]*\))?\s*(?:\*\*)?\s*[:：]\s*/i;
  var SEC_LBL = /^\s*(?:\*\*)?\s*(introduction|partie principale|d[ée]veloppement|conclusion|partie\s*\d+|section\s*\d+|sc[eè]ne\s*\d+|المقدمة|العرض|الخاتمة|الجزء\s*\S+)\s*(?:\*\*)?\s*[:：\-–—]\s*/i;
  function cleanLine(x) { var t = String(x == null ? '' : x);
    t = t.replace(/\*\*|__/g, '').replace(/^\s*#+\s*/, '').replace(/^\s*[-–—_=*]{3,}\s*$/g, '')
      .replace(/\[(?:\s*\d{1,2}:\d{2}[^\]]*|[^\]]*(?:musique|bruitage|son |plan |transition|image|pause|موسيقى|لقطة)[^\]]*)\]/gi, '').replace(/\((?:\s*\d{1,2}:\d{2}[^)]*|[^)]*(?:musique|bruitage|transition|pause|موسيقى)[^)]*)\)/gi, '');
    var pr; do { pr = t; t = t.replace(SPK_LBL, '').replace(SEC_LBL, ''); } while (t !== pr);
    t = t.trim(); if (/^«[^«»]+»$|^"[^"]+"$|^“[^”]+”$/.test(t)) t = t.slice(1, -1).trim();
    return t.replace(/\s{2,}/g, ' ').trim(); }
  function cleanSayTxt(x) { return splitSentences(cleanLine(x)).map(cleanLine).filter(function (z) { return z && !META_ANY.test(z) && !/^(introduction|partie principale|d[ée]veloppement|conclusion|fin de la vid[ée]o|المقدمة|العرض|الخاتمة|نهاية الفيديو|نهاية الدرس)[.!:]?$/i.test(z); }).join(' '); }
  function shortTitle(t) { t = String(t || '').replace(/\s*\([^)]{8,}\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); var w = t.split(' ');
    if (w.length <= 10) return t.replace(/[\s,;:]+$/, '');   /* v253 : les titres sont renvoyés à la ligne à l'écran : jusqu'à 10 mots, jamais coupés au milieu d'une phrase */
    var parts = t.split(/\s*[:—–]\s*/).filter(Boolean); if (parts.length > 1) { var c = parts.filter(function (x) { return x.split(' ').length <= 10; }); if (c.length) return c[c.length - 1]; }
    var cl = t.split(/\s*[,;]\s*/)[0]; if (cl.split(' ').length >= 3 && cl.split(' ').length <= 10) return cl;
    var o = w.slice(0, 10); while (o.length > 3 && /^(de|du|des|la|le|les|l'|d'|et|ou|à|a|au|aux|en|un|une|sur|pour|par|avec|dans)$/i.test(o[o.length - 1])) o.pop(); return o.join(' ').replace(/[\s,;:]+$/, ''); }
  function shortBullet(b) { b = String(b || '').trim(); if (b.length <= 92) return b; var m = b.slice(25, 92).search(/[,;:،؛]\s/); if (m >= 0) return b.slice(0, 25 + m).trim();
    var cut = b.lastIndexOf(' ', 86); return b.slice(0, cut > 40 ? cut : 86).trim(); }
  function visSafe(x) { return String(x || '').replace(/[;=|]/g, ',').replace(/\s+/g, ' ').trim(); }
  var YEAR_RE = /(?:\b\d{1,2}\s+(?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre|يناير|فبراير|مارس|أبريل|ماي|يونيو|يوليوز|غشت|شتنبر|أكتوبر|نونبر|دجنبر)\s+)?\b(1[0-9]\d\d|20[0-4]\d)\b/gi;
  function autoTimeline(s) { var src = (s.p || []).concat(splitSentences(s.say || '')), seen = {}, ev = [];
    src.forEach(function (line) { var L = String(line || ''), m; YEAR_RE.lastIndex = 0; while ((m = YEAR_RE.exec(L))) { var key = m[0].trim(); if (seen[m[1]]) continue;
        var lab = L.replace(m[0], ' ').replace(/^\s*(en|dès|depuis|vers|في|سنة|عام|منذ)\s+/i, '').replace(/\s+/g, ' ').replace(/^[\s,،:–-]+|[\s,،:–-]+$/g, '').trim();
        lab = noHarakat(lab); var pl; do { pl = lab; lab = lab.replace(/[\s,،:–-]+(في|سنة|عام|منذ|خلال|يوم|en|le|du|de|à|au|depuis|vers|in)$/i, '').replace(/^(في|سنة|عام|منذ|en|le|du|depuis|vers)\s+/i, '').trim(); } while (pl !== lab);
        lab = lab.split(/\s+/).slice(0, 7).join(' '); if (lab.length < 3) continue; seen[m[1]] = 1; ev.push([+m[1], key, lab]); } });
    if (ev.length < 2) return ''; ev.sort(function (a, b) { return a[0] - b[0]; });
    return 'frise ; ' + ev.slice(0, 6).map(function (e) { return visSafe(e[1]) + '=' + visSafe(e[2]); }).join(' ; '); }
  function autoSchema(s, ar) { var T = String(s.t || '') + ' ' + (s.p || []).join(' '), P = (s.p || []).filter(Boolean); if (P.length < 2) return '';
    var isC = /cause|facteur|origine|pourquoi|أسباب|عوامل|دوافع|ظروف/i.test(T), isR = /cons[ée]quence|effet|r[ée]sultat|bilan|impact|نتائج|انعكاسات|آثار|مخلفات/i.test(T); if (!isC && !isR) return '';
    var center = shortTitle(String(s.t || '').replace(/^(les |la |le )?(causes?|cons[ée]quences?|facteurs?)\s*(de|du|des|d')?\s*/i, '').replace(/^(أسباب|عوامل|نتائج|انعكاسات|آثار)\s*/, '')) || s.t;
    return 'schema ; centre=' + visSafe(noHarakat(center)) + ' ; ' + P.slice(0, 5).map(function (x) { return (isC ? 'cause' : 'consequence') + '=' + visSafe(noHarakat(shortBullet(x))); }).join(' ; '); }
  var SUBC2 = { a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ', '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', ',': '‚' };
  function subU(x) { var o = ''; for (var i = 0; i < x.length; i++) { if (!SUBC2[x[i]]) return null; o += SUBC2[x[i]]; } return o; }
  /* « F⃗ext », « AB⃗ », « E_c,B » écrits en clair → LaTeX (rendu KaTeX : flèche au-dessus, vrais indices) */
  function uniToTex(x) { var t = String(x || ''), ch = false;
    t = t.replace(/\b([A-Z]{2})\u20D7/g, function (m, a) { ch = true; return '\\overrightarrow{' + a + '}'; })
      .replace(/([A-Za-z])\u20D7(?:_?\{?([A-Za-z0-9,]{1,6})\}?)?/g, function (m, a, sb) { ch = true; return '\\vec{' + a + '}' + (sb ? '_{\\text{' + sb + '}}' : ''); })
      .replace(/\b([A-Za-z])_\{?([A-Za-z0-9]{1,4}(?:,[A-Za-z0-9]{1,3})?)\}?/g, function (m, a, sb) { ch = true; return a + '_{' + sb + '}'; });
    if (!ch) return null; return t.replace(/²/g, '^{2}').replace(/³/g, '^{3}').replace(/·/g, '\\cdot ').replace(/×/g, '\\times ').replace(/Δ/g, '\\Delta ').replace(/→/g, '\\to '); }
  function uniBullet(x) { return String(x || '').replace(/([A-Za-z])\u20D7_?\{?([a-z0-9,]{1,4})\}?/g, function (m, a, sb) { var u = subU(sb); return a + '\u20D7' + (u || '_' + sb); }).replace(/\b([A-Za-z])_\{?([a-z0-9,]{1,4})\}?/g, function (m, a, sb) { var u = subU(sb); return u ? a + u : m; }); }
  function direct(slides, lang, title, dom) {
    var sci = !!SCI_DOM[dom], ar = lang === 'ar', out = [];
    (slides || []).forEach(function (s0, i) { if (!s0 || typeof s0 !== 'object') return; var s = {}; for (var k in s0) s[k] = s0[k];
      if (s.ann && s.ann.length) { s.dom = dom; out.push(s); return; }   /* copie corrigée : contenu exact, intouché */
      if (s.screenTitle && !s.t) s.t = s.screenTitle; if (Array.isArray(s.screenBullets) && !(s.p && s.p.length)) s.p = s.screenBullets.slice(); if (s.narration && !s.say) s.say = s.narration;
      var t = cleanLine(s.t), meta = META_T.test(t);
      if (meta) { var after = t.split(/\s*[:：—–]\s*/).slice(1).join(' : ').trim(); t = after && !META_T.test(after) ? after : (i === 0 ? String(title || '') : ''); }
      var P = (s.p || []).map(cleanLine).filter(function (x) { return x && !META_ANY.test(x) && !META_T.test(x); });
      var say = s.say ? cleanSayTxt(s.say) : '';
      if (s.lines) s.lines = s.lines.map(function (l) { return l ? Object.assign({}, l, { text: cleanSayTxt(l.text) }) : l; }).filter(function (l) { return l && l.text; });
      if (!s.q && s.kind !== 'intro' && s.kind !== 'outro' && ((meta && !say) || (!say && !P.length && !(s.lines && s.lines.length)))) return;   /* diapo « méta » sans contenu : supprimée */
      if (!t) t = P.length ? shortBullet(P[0]) : (i === 0 ? String(title || '') : '');
      s.t = shortTitle(t); s.say = say || s.say && cleanLine(s.say) || ''; s.p = P.map(shortBullet);
      /* jamais de durée annoncée en dur (« En vingt secondes : » alors que la vidéo dure 0:28) */
      if (i < 2 || s.kind === 'intro') s.say = String(s.say).replace(/(^|[.!?]\s+)(?:en|dans cette (?:vid[ée]o|capsule) de)\s+(?:\d+|vingt|trente|quarante|soixante|une|deux|trois|quelques)\s+(?:secondes?|minutes?)\s*[:,]\s*/gi, function (m, a) { return a + 'En bref : '; })
        .replace(/(^|[.!؟]\s+)في\s+(?:\d+|عشرين|ثلاثين|أربعين|ستين)\s+(?:ثانية|ثوان|دقيقة)\s*[:،]\s*/g, function (m, a) { return a + 'باختصار: '; });
      /* champ visualType (scénario JSON strict) */
      var vt = String(s.visualType || '').toLowerCase();
      if (vt === 'timeline_animated' && Array.isArray(s.timeline) && s.timeline.length >= 2) s.v = 'frise ; ' + s.timeline.slice(0, 6).map(function (e) { return visSafe(e.date || e.d || e[0]) + '=' + visSafe(e.label || e.l || e[1]); }).join(' ; ');
      if (vt === 'mindmap_diagram' && s.mindmap && typeof s.mindmap === 'object') { var mm = s.mindmap; s.v = 'schema ; centre=' + visSafe(mm.centre || mm.center || s.t) + [].concat((mm.causes || []).slice(0, 4).map(function (c) { return ' ; cause=' + visSafe(c); }), (mm.consequences || mm.effets || []).slice(0, 4).map(function (c) { return ' ; consequence=' + visSafe(c); })).join(''); }
      if (vt === 'formula_spotlight' && s.formula && sci && !s.f) s.f = String(s.formula);
      if (vt === 'science_simulation' && s.sim && sci && !s.v) s.v = String(s.sim);
      if (vt === 'quiz_card' && s.quiz && s.quiz.q && !s.q) s.q = { q: s.quiz.q, choices: s.quiz.choices || s.quiz.choix || [], ans: +s.quiz.ans || +s.quiz.correct || 0, exp: s.quiz.exp || '' };
      /* RÈGLE ABSOLUE : pas de schéma de sciences hors maths / physique-chimie */
      if (!sci) { var V1 = s.v ? parseVis(s.v) : null; if (!(V1 && /^(frise|carte|schema|art)$/.test(V1.type))) delete s.v; if (!NOSCI[dom]) { delete s.g; delete s.tv; delete s.ts; } }   /* animations maths/physique : seulement si le domaine global est maths ou physique-chimie */
      if (NOSCI[dom]) { var V0 = s.v ? parseVis(s.v) : null; if (!(V0 && /^(frise|carte|schema|art)$/.test(V0.type))) delete s.v; ['g', 'tv', 'ts', 'calc', 'rel', 'f'].forEach(function (k2) { delete s[k2]; });
        if (s.steps) s.steps = s.steps.filter(function (x) { return x && !isTex(x); }); }
      else { if (s.f) { var fr0 = String(s.f).replace(/^\s*\$+|\$+\s*$/g, ''); if (!isTex(fr0) || /\u20D7|_[A-Za-z0-9]{2,}|_[A-Za-z0-9],/.test(fr0)) { var tx = uniToTex(fr0); if (tx) s.f = '$' + tx + '$'; } } var P2 = []; s.p.forEach(function (b) { if (/\u20D7|\b[A-Za-z]_\{?[A-Za-z0-9]/.test(b) && b.length <= 64 && !/\$/.test(b)) { var tb = uniToTex(b); if (tb) { s.rel = (s.rel || []).concat(['$' + tb + '$']); return; } } P2.push(uniBullet(b).replace(/\u20D7/g, '')); }); s.p = P2; }   /* formule en puce → vraie formule KaTeX */
      /* visuels « culture » automatiques */
      if (!sci && !s.v && !s.q && s.kind !== 'intro' && s.kind !== 'outro' && !(s.tv || s.ts)) { var tl = (dom === 'hg' || dom === 'gen' || dom === 'lit') ? autoTimeline(s) : ''; if (tl && parseVis(tl)) s.v = tl; else { var sch = autoSchema(s, ar); if (sch && parseVis(sch)) s.v = sch; } }
      /* toujours un visuel : illustration (photo dans le cadre si une photo est trouvée, sinon infographie animée) */
      /* v254 : plus d'illustration DÉCORATIVE (sablier, globe…) pour « remplir l'écran » : sans frise ni schéma explicatif, la diapositive reste un texte structuré */
      if (NOSCI[dom] && /formul|relation/i.test(String(s.kind || ''))) s.kind = 'conclusion';   /* une relation historique n'est pas une « formule à apprendre » */
      s.dom = dom; out.push(s); });
    return out.length >= 2 ? out : (slides || []).map(function (x) { return x && typeof x === 'object' ? Object.assign({}, x, { dom: dom }) : x; });
  }
  /* budget de mots (durée demandée) : FR ≈ 2,3 mots/s, AR ≈ 2,0 mots/s */
  function wordsOf(slides) { var w = 0; (slides || []).forEach(function (s) { w += String((s && s.say) || '').split(/\s+/).filter(Boolean).length; if (s && s.lines) s.lines.forEach(function (l) { w += String(l.text || '').split(/\s+/).filter(Boolean).length; }); }); return w; }
  function budgetFor(sec, lang) { return Math.round(sec * (lang === 'ar' ? 2.0 : 2.3)); }
  function fitWords(slides, max) { var S = (slides || []).map(function (s) { return Object.assign({}, s); }), tot = wordsOf(S); if (!max || tot <= max) return S;
    var keep = S.filter(function (s) { return s.kind === 'intro' || s.kind === 'outro' || s.q; }), body = S.filter(function (s) { return !(s.kind === 'intro' || s.kind === 'outro' || s.q); });
    var nMax = Math.max(1, Math.round(max / 22) - keep.length); if (body.length > nMax) { var step = body.length / nMax, pick = []; for (var i = 0; i < nMax; i++) pick.push(body[Math.floor(i * step)]); body = pick; }
    var R = S.filter(function (s) { return keep.indexOf(s) >= 0 || body.indexOf(s) >= 0; }), per = Math.max(8, Math.floor(max / Math.max(1, R.length)));
    R.forEach(function (s) { if (s.say) s.say = shortSay(s.say, s.q ? per + 6 : per); if (s.lines) { var w2 = 0; s.lines = s.lines.filter(function (l) { var k = String(l.text).split(/\s+/).length; if (w2 && w2 + k > per * 1.4) return false; w2 += k; return true; }); } });
    return R; }

  /* ---------- CASTING STUDIO (5 voix ElevenLabs, comptes Premium) ---------- */
  var CAST0 = [{ key: 'studio', name: 'Voix Studio', lang: 'fr', ic: '🎙️', role: 'narrateur posé' }, { key: 'nicolas', name: 'Nicolas', lang: 'fr', ic: '⚡', role: 'dynamique' }, { key: 'elodie', name: 'Élodie', lang: 'fr', ic: '✨', role: 'claire, expressive' },
    { key: 'tariq', name: 'Tariq', lang: 'ar', ic: '🎙️', role: 'فصحى رصينة' }, { key: 'hoda', name: 'Hoda', lang: 'ar', ic: '✨', role: 'فصحى واضحة' }];
  function castList(lang) { var C = CAST0; try { if (window.BrioVoice && BrioVoice.cast) { var m = {}; BrioVoice.cast().forEach(function (c) { m[c.key] = c.name; }); C = CAST0.map(function (c) { return Object.assign({}, c, { name: m[c.key] || c.name }); }); } } catch (e) {}
    return lang ? C.filter(function (c) { return c.lang === lang; }) : C; }
  function castName(k) { var c = castList().filter(function (x) { return x.key === k; })[0]; return c ? c.name : k; }
  /* badge dans une vidéo arabe : noms en arabe (طارق، هدى) */
  var CAST_AR = { tariq: 'طارق', hoda: 'هدى', nicolas: 'نيكولا', elodie: 'إيلودي' };
  function castNameL(k, ar) { return ar && CAST_AR[k] ? CAST_AR[k] : castName(k); }
  function studioReady() { try { return !!(window.PB_isPremium && window.PB_isPremium() && window.BrioVoice && BrioVoice._voices && BrioVoice._voices.studio); } catch (e) { return false; } }
  function detectLang(slides, title) { var t = String(title || '') + ' ' + (slides || []).map(function (s) { return [s.t, s.say].concat(s.p || []).join(' '); }).join(' '), ar = (t.match(/[\u0600-\u06FF]/g) || []).length, la = (t.match(/[A-Za-zÀ-ÿ]/g) || []).length; return ar > la * 0.25 ? 'ar' : 'fr'; }
  /* choix automatique : langue + style du sujet → une voix, ou un duo quand le format s'y prête */
  function autoCast(slides, lang, title, len) {
    var t = deacc(String(title || '') + ' ' + (slides || []).map(function (s) { return [s.t, s.say].concat(s.p || []).join(' '); }).join(' ')).slice(0, 6000);
    var duo = /\b(debat|dialogue|interview|entretien|question.?reponse|questions?\s*\/\s*reponses?|professeur et (un |l')?eleve|prof et eleve|deux presentateurs|face a face|pour ou contre)\b/.test(t) || /حوار|مناظرة|سؤال وجواب|أسئلة وأجوبة|الأستاذ والتلميذ|المعلم والتلميذ/.test(String(title || '') + ' ' + (slides || []).map(function (s) { return s.t || ''; }).join(' '));
    if (lang === 'ar') { var hist = /تاريخ|جغرافيا|التربية الإسلامية|الإسلام|سورة|القرآن|الحديث|السيرة|الحماية|الاستعمار|الحرب|حضارة|وثائقي|الإيمان|الصحابة/.test(String(title || '') + ' ' + (slides || []).map(function (s) { return (s.t || '') + ' ' + (s.say || ''); }).join(' ').slice(0, 4000));
      return duo ? { mode: 'duo', voices: hist ? ['tariq', 'hoda'] : ['hoda', 'tariq'] } : { mode: 'single', voice: hist ? 'tariq' : 'hoda' }; }
    var lit = /\b(roman|poeme|poesie|litterature|antigone|boite a merveilles|dernier jour|hugo|sefrioui|anouilh|recit|personnage|narrat|conte|theatre|tragedie|francais)\b/.test(t),
      hist2 = /\b(histoire|guerre|empire|revolution|civilisation|antiquite|siecle|documentaire|culture|philosoph|protectorat|geographi)\b/.test(t),
      sci = /\b(math|derive|limite|fonction|equation|physique|chimie|svt|vecteur|suite|trigo|energie|vitesse|force|atome|cellule|code|programm|informatique|tech|business|economie)\b/.test(t);
    if (duo) return { mode: 'duo', voices: lit ? ['elodie', 'studio'] : hist2 ? ['studio', 'elodie'] : ['nicolas', 'elodie'] };
    if (lit) return { mode: 'single', voice: 'elodie' };
    if (hist2 && len !== 'c' && len !== 'x') return { mode: 'single', voice: 'studio' };
    if (sci || len === 'c' || len === 'x') return { mode: 'single', voice: 'nicolas' };
    return { mode: 'single', voice: len === 'p' ? 'studio' : 'elodie' };
  }
  /* multi-voix : l'IA réécrit la narration en répliques (dialogue / alternance) ; repli : une voix par diapo, en alternance */
  async function dialogize(slides, lang, title, voices, say0) {
    var names = voices.map(castName), out = slides.map(function (s) { return Object.assign({}, s); });
    function alternate() { var j = 0; out.forEach(function (s) { s.voice = voices[j % voices.length]; s.spk = names[j % voices.length]; j++; }); enforceTurns(out, voices, names); return { slides: out, ai: false }; }
    if (typeof window.PB_rawAI !== 'function') return alternate();
    if (say0) say0(lang === 'ar' ? '🎭 Brio يكتب الحوار بين ' + names.join(' و') + '…' : '🎭 Brio écrit le dialogue entre ' + names.join(', ') + '…');
    var src = out.map(function (s, i) { return { i: i, titre: s.t || '', points: (s.p || []).slice(0, 5), narration: String(s.say || '').slice(0, 900), skip: !!(s.q || (s.ann && s.ann.length)) }; });
    var cast = voices.map(function (v, k) { return { voiceId: v, speakerName: names[k] }; });
    var sys = lang === 'ar'
      ? 'تناوب إلزامي: لا يتكلم المتحدث نفسه مرتين متتاليتين أبدا (طارق ثم هدى ثم طارق…)، وإذا قدّم متحدث زميله باسمه («هذه زميلتي هدى») فالزميل هو من يتكلم في المداخلة الموالية مباشرة. لا تكتب أسماء المتحدثين داخل النص ولا عبارات مثل «الراوي:». أنت كاتب سيناريو تربوي. حوّل نص السرد لكل شريحة إلى حوار طبيعي بين المتحدثين المذكورين (أستاذ/تلميذ، أو مقدّمان، أو سؤال وجواب حسب السياق)، دون حذف أي معلومة ودون إضافة معلومات غير موجودة. اكتب بالعربية الفصحى السليمة. في الحقل "tts" ضع النص نفسه مع تشكيل خفيف على الكلمات الملتبسة فقط لضمان نطق سليم، وفي الحقل "text" النص نفسه بلا تشكيل. 1 إلى 4 مداخلات لكل شريحة، والشرائح التي فيها "skip":true تبقى بمداخلة واحدة لأول متحدث. أجب بـ JSON فقط: [{"i":0,"lines":[{"voiceId":"…","speakerName":"…","text":"…","tts":"…"}]}]'
      : 'ALTERNANCE OBLIGATOIRE : une même voix ne parle JAMAIS deux répliques de suite ; une réplique = des phrases COMPLÈTES (jamais une phrase coupée entre deux voix) ; les voix TUTOIENT l\'élève (jamais « vous » pour s\'adresser à lui) ; si un intervenant présente un collègue par son nom, c\'est ce collègue qui parle à la réplique suivante. N\'écris jamais le nom de l\'intervenant ni « Narrateur : » dans le texte. Tu es scénariste pédagogique. Transforme la narration de CHAQUE diapo en un dialogue naturel entre les voix indiquées (professeur/élève, deux présentateurs ou questions/réponses selon le sujet), SANS retirer ni inventer d\'information. 1 à 4 répliques par diapo ; les diapos marquées "skip":true gardent une seule réplique du premier intervenant. Pas de symboles ni de LaTeX dans les répliques (écris les formules en toutes lettres). Réponds UNIQUEMENT en JSON : [{"i":0,"lines":[{"voiceId":"…","speakerName":"…","text":"…"}]}]';
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: JSON.stringify({ titre: title, voix: cast, diapos: src }) }]); } catch (e) { return alternate(); }
    var J = parseJSONLoose(raw, '[', ']'); if (!Array.isArray(J) || !J.length) return alternate();
    var ok = 0, allowed = {}; voices.forEach(function (v, k) { allowed[v] = names[k]; });
    J.forEach(function (x) { if (!x || !Array.isArray(x.lines)) return; var s = out[+x.i]; if (!s || s.q || (s.ann && s.ann.length)) return;
      var L = x.lines.map(function (l, k) { var v = allowed[l && l.voiceId] ? l.voiceId : voices[k % voices.length], txt = String((l && (lang === 'ar' && l.tts ? l.tts : l.text)) || '').trim(); return txt ? { v: v, spk: allowed[v], text: txt.slice(0, 700) } : null; }).filter(Boolean).slice(0, 6);
      if (L.length) { s.lines = L; ok++; } });
    if (!ok) return alternate();
    out.forEach(function (s) { if (!s.lines) { s.voice = voices[0]; s.spk = names[0]; } }); enforceTurns(out, voices, names); return { slides: out, ai: true };
  }
  /* alternance garantie : jamais deux répliques de suite par la même voix (sur toute la vidéo) */
  function enforceTurns(slides, voices, names) { var prev = null, nm = {}; voices.forEach(function (v, k) { nm[v] = names[k]; });
    function next(v) { if (v !== prev || voices.length < 2) return v; return voices[(voices.indexOf(prev) + 1) % voices.length]; }
    slides.forEach(function (s) { if (s.lines && s.lines.length) s.lines.forEach(function (l) { l.v = next(voices.indexOf(l.v) >= 0 ? l.v : voices[0]); l.spk = nm[l.v]; prev = l.v; });
      else { s.voice = next(voices.indexOf(s.voice) >= 0 ? s.voice : voices[0]); s.spk = nm[s.voice]; prev = s.voice; } }); return slides; }
  /* l'arabe dit par Tariq / Hoda : tashkeel léger sur les mots ambigus (le texte affiché, lui, reste sans tashkeel) */
  async function arDiacritize(slides, say0) {
    if (typeof window.PB_rawAI !== 'function') return slides;
    var need = slides.map(function (s, i) { return { i: i, say: String(s.say || '') }; }).filter(function (x) { return x.say && !/[\u064B-\u0652]/.test(x.say); }); if (!need.length) return slides;
    if (say0) say0('✍️ Brio يضيف تشكيلا خفيفا لنطق سليم…');
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: 'أضف تشكيلا خفيفا (على الكلمات الملتبسة وأواخر الكلمات المهمة فقط) إلى كل نص، دون تغيير أي كلمة أو ترتيبها أو علامات الترقيم. أجب بـ JSON فقط: [{"i":0,"say":"…"}]' }, { role: 'user', content: JSON.stringify(need) }]); } catch (e) { return slides; }
    var J = parseJSONLoose(raw, '[', ']'); if (!Array.isArray(J)) return slides;
    var out = slides.map(function (s) { return Object.assign({}, s); });
    J.forEach(function (x) { if (!x || out[+x.i] == null) return; var nv = String(x.say || ''); if (noHarakat(nv).replace(/\s+/g, '') === noHarakat(out[+x.i].say).replace(/\s+/g, '')) out[+x.i].say = nv; });   /* sécurité : mêmes mots exactement */
    return out; }
  /* traduction complète du scénario (Langue : Français ⇄ العربية) */
  async function translateLesson(slides, target, title) {
    if (typeof window.PB_rawAI !== 'function') throw new Error('ia');
    var src = slides.map(function (s, i) { return { i: i, t: s.t || '', p: (s.p || []).slice(0, 6), say: s.say || '', piege: s.piege || '', q: s.q ? { q: s.q.q, choices: s.q.choices, exp: s.q.exp || '' } : undefined }; });
    var sys = target === 'ar'
      ? 'ترجم هذه الشرائح إلى العربية الفصحى السليمة (العناوين والنقاط والسرد والأسئلة)، مع الحفاظ على المعنى العلمي الدقيق والأرقام والصيغ الرياضية كما هي (x² و v = d/t …). ضع في "say" تشكيلا خفيفا على الكلمات الملتبسة فقط. أجب بـ JSON فقط بنفس البنية: [{"i":0,"t":"…","p":["…"],"say":"…","piege":"…","q":{"q":"…","choices":["…"],"exp":"…"}}]'
      : 'Traduis ces diapositives en français clair (titres, points, narration, questions), en TUTOYANT l’élève (tu, jamais vous), en gardant le sens scientifique exact, les nombres et les formules (x², v = d/t…). Réponds UNIQUEMENT en JSON avec la même structure : [{"i":0,"t":"…","p":["…"],"say":"…","piege":"…","q":{"q":"…","choices":["…"],"exp":"…"}}]';
    var raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: JSON.stringify({ titre: title, diapos: src }) }]);
    var J = parseJSONLoose(raw, '[', ']'); if (!Array.isArray(J) || !J.length) throw new Error('json');
    var out = slides.map(function (s) { return Object.assign({}, s); }), n = 0;
    J.forEach(function (x) { var s = x && out[+x.i]; if (!s) return; if (x.t) s.t = String(x.t); if (Array.isArray(x.p) && x.p.length) s.p = x.p.map(String); if (x.say) s.say = String(x.say); if (x.piege) s.piege = String(x.piege);
      if (s.q && x.q && x.q.q && Array.isArray(x.q.choices) && x.q.choices.length === s.q.choices.length) s.q = Object.assign({}, s.q, { q: String(x.q.q), choices: x.q.choices.map(String), exp: String(x.q.exp || '') }); delete s.lines; delete s.voice; delete s.spk; n++; });
    if (n < Math.ceil(slides.length * .7)) throw new Error('incomplet'); return out; }
  function drawSpeaker(ctx, W, H, sg, st, rtl) {   /* repère discret : qui parle */
    var a = clamp(st.segT * 3, 0, 1) * (1 - easeIO(clamp((st.segT - (sg.dur || 2) - .2) / .3, 0, 1))); if (a <= 0.02) return;
    var fs = H > W ? 22 : 19, name = castNameL(sg.vUsed, rtl); sg = Object.assign({}, sg, { spkC: SPKC[sg.vUsed] || '#ffd36b' }); ctx.save(); ctx.globalAlpha = .92 * a; ctx.font = '800 ' + fs + 'px ' + SANS; try { ctx.direction = AR_RE.test(name) || rtl ? 'rtl' : 'ltr'; } catch (e) {}
    var sb = st._sub;
    if (sb && sb.hd) {   /* en-tête interne de la barre de sous-titres */
      var f2 = Math.round(sb.hd * .62); ctx.font = '800 ' + f2 + 'px ' + SANS; var w2 = ctx.measureText(name).width + sb.hd * 1.3, x2 = rtl ? sb.r - w2 - 16 : sb.l + 16, cy2 = sb.top + 6 + sb.hd / 2;
      ctx.fillStyle = sg.spkC; ctx.beginPath(); ctx.arc(rtl ? x2 + w2 - sb.hd * .3 : x2 + sb.hd * .3, cy2, f2 * .3 * (.75 + .25 * Math.sin(st.time * 9)) + 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sg.spkC; ctx.globalAlpha = .95 * a; ctx.textAlign = rtl ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, rtl ? x2 + w2 - sb.hd * .75 : x2 + sb.hd * .75, cy2 + 1); ctx.restore(); return; }
    var w = ctx.measureText(name).width + fs * 2.6, h = fs * 1.85, y = H - h - (H > W ? 40 : 14), x = rtl ? W - w - 24 : 24;   /* sans sous-titres : coin bas, zone sûre */
    ctx.fillStyle = 'rgba(12,10,28,.62)'; rr(ctx, x, y, w, h, h / 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke();
    var cx = rtl ? x + w - fs * .95 : x + fs * .95, cy = y + h / 2, pulse = .75 + .25 * Math.sin(st.time * 9);
    ctx.fillStyle = sg.spkC || '#ffd36b'; ctx.beginPath(); ctx.arc(cx, cy, fs * .28 * pulse + 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, rtl ? x + w - fs * 1.75 : x + fs * 1.75, cy + 1); ctx.restore(); }
  var SANS = '"BrioCairo",system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif', SERIF = 'Newsreader,Georgia,"Times New Roman",serif', MATHF = '"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif';
  /* ===================================================================
     MATHS À L'ORAL ET EN SOUS-TITRES
     L'IA écrit parfois du LaTeX ($\tfrac{1}{2}\times 2\times 3^{2}=9$) ou des
     symboles dans la narration. On ne doit JAMAIS lire ni afficher ce code :
       • mathSay  → français parlé : « un demi fois 2 fois 3 au carré égale 9 »
       • mathShow → affichage propre : « ½ × 2 × 3² = 9 »
  =================================================================== */
  var SUPC = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻', 'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ', '(': '⁽', ')': '⁾' };
  var SUBC = { '=': '₌', '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', 'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ' };
  var GREEK = { alpha: ['α', 'alpha'], beta: ['β', 'bêta'], gamma: ['γ', 'gamma'], Gamma: ['Γ', 'gamma'], delta: ['δ', 'delta'], Delta: ['Δ', 'delta'], epsilon: ['ε', 'epsilon'], varepsilon: ['ε', 'epsilon'], theta: ['θ', 'thêta'], lambda: ['λ', 'lambda'], mu: ['μ', 'mu'],
    pi: ['π', 'pi'], rho: ['ρ', 'rhô'], sigma: ['σ', 'sigma'], Sigma: ['Σ', 'sigma'], tau: ['τ', 'tau'], phi: ['φ', 'phi'], varphi: ['φ', 'phi'], omega: ['ω', 'oméga'], Omega: ['Ω', 'oméga'], eta: ['η', 'êta'],
    Lambda: ['Λ', 'lambda'], Theta: ['Θ', 'thêta'], vartheta: ['ϑ', 'thêta'], Phi: ['Φ', 'phi'], Psi: ['Ψ', 'psi'], psi: ['ψ', 'psi'], chi: ['χ', 'khi'], xi: ['ξ', 'ksi'], Xi: ['Ξ', 'ksi'], zeta: ['ζ', 'dzêta'], kappa: ['κ', 'kappa'], nu: ['ν', 'nu'], iota: ['ι', 'iota'], upsilon: ['υ', 'upsilon'], Pi: ['Π', 'pi'], varrho: ['ϱ', 'rhô'], varpi: ['ϖ', 'pi'], Upsilon: ['Υ', 'upsilon'], ell: ['ℓ', 'l'], hbar: ['ħ', 'h barre'] };
  var OPS = { times: ['×', ' fois '], cdot: ['·', ' fois '], div: ['÷', ' divisé par '], pm: ['±', ' plus ou moins '], mp: ['∓', ' moins ou plus '], leq: ['≤', ' inférieur ou égal à '], le: ['≤', ' inférieur ou égal à '], geq: ['≥', ' supérieur ou égal à '], ge: ['≥', ' supérieur ou égal à '],
    neq: ['≠', ' différent de '], ne: ['≠', ' différent de '], approx: ['≈', ' environ '], simeq: ['≃', ' environ '], to: ['→', ' tend vers '], rightarrow: ['→', ' donne '], longrightarrow: ['→', ' donne '], Rightarrow: ['⇒', ' donc '], implies: ['⇒', ' donc '], Leftrightarrow: ['⇔', ' équivaut à '], iff: ['⇔', ' équivaut à '],
    infty: ['∞', ' l’infini '], in: ['∈', ' appartient à '], notin: ['∉', ' n’appartient pas à '], subset: ['⊂', ' inclus dans '], cup: ['∪', ' union '], cap: ['∩', ' inter '], forall: ['∀', ' pour tout '], exists: ['∃', ' il existe '], perp: ['⊥', ' orthogonal à '], parallel: ['∥', ' parallèle à '],
    sum: ['∑', ' la somme de '], int: ['∫', ' l’intégrale de '], prod: ['∏', ' le produit de '], partial: ['∂', ' d rond '], nabla: ['∇', ' nabla '], degree: ['°', ' degrés '], circ: ['∘', ' rond '], mapsto: ['↦', ' associe '], neg: ['¬', ' non '], lnot: ['¬', ' non '], land: ['∧', ' et '], wedge: ['∧', ' et '], lor: ['∨', ' ou '], vee: ['∨', ' ou '], equiv: ['≡', ' congru à '], mid: ['|', ' divise '], setminus: ['∖', ' privé de '], emptyset: ['∅', ' l’ensemble vide '], varnothing: ['∅', ' l’ensemble vide '], subseteq: ['⊆', ' inclus dans '], supset: ['⊃', ' contient '], leqslant: ['≤', ' inférieur ou égal à '], geqslant: ['≥', ' supérieur ou égal à '], ll: ['≪', ' très inférieur à '], gg: ['≫', ' très supérieur à '], propto: ['∝', ' proportionnel à '], Longrightarrow: ['⟹', ' implique '], Longleftrightarrow: ['⟺', ' équivaut à '], Leftarrow: ['⇐', ' est impliqué par '], angle: ['∠', ' angle '], triangle: ['△', ' triangle '], cong: ['≅', ' isométrique à '], sim: ['∼', ' équivalent à '], ldots: ['…', ' '], cdots: ['…', ' '], dots: ['…', ' '], prime: ['′', ' prime '], cos: ['cos', ' cosinus '], sin: ['sin', ' sinus '], tan: ['tan', ' tangente '],
    ln: ['ln', ' logarithme népérien de '], log: ['log', ' logarithme de '], exp: ['exp', ' exponentielle de '], lim: ['lim', ' limite '], max: ['max', ' maximum '], min: ['min', ' minimum '], det: ['det', ' déterminant '] };
  var FRAC_G = { '1/2': ['½', 'un demi'], '1/3': ['⅓', 'un tiers'], '2/3': ['⅔', 'deux tiers'], '1/4': ['¼', 'un quart'], '3/4': ['¾', 'trois quarts'], '1/5': ['⅕', 'un cinquième'], '1/6': ['⅙', 'un sixième'], '1/8': ['⅛', 'un huitième'], '1/10': ['1/10', 'un dixième'] };
  var ARITY = { frac: 2, dfrac: 2, tfrac: 2, cfrac: 2, binom: 2, sqrt: 1, vec: 1, overrightarrow: 1, overline: 1, bar: 1, hat: 1, widehat: 1, tilde: 1, text: 1, textrm: 1, textbf: 1, mathrm: 1, mathbf: 1, mathit: 1, mathbb: 1, operatorname: 1, boldsymbol: 1, mbox: 1, underline: 1, displaystyle: 0, textstyle: 0 };
  function texParse(s) {
    var i = 0;
    function atom() {
      while (i < s.length && /\s/.test(s[i])) i++; if (i >= s.length) return null; var c = s[i];
      if (c === '{') { i++; var g = seq('}'); i++; return { t: 'grp', seq: g }; }
      if (c === '\\') { var m = s.slice(i + 1).match(/^([a-zA-Z]+|.)/); var nm = m ? m[1] : ''; i += 1 + nm.length;
        if (nm === 'left' || nm === 'right' || nm === 'big' || nm === 'Big' || nm === 'bigl' || nm === 'bigr') { while (s[i] === ' ') i++; var dl = s[i]; if (dl === '\\') { var m2 = s.slice(i + 1).match(/^([a-zA-Z]+|.)/); i += 1 + (m2 ? m2[1].length : 0); return { t: 'ch', c: m2 && m2[1] === '{' ? '(' : m2 && m2[1] === '}' ? ')' : m2 && m2[1] === '|' ? '|' : '' }; } i++; return { t: 'ch', c: dl === '.' ? '' : dl === '[' ? '(' : dl === ']' ? ')' : dl || '' }; }
        if (/^[,;:! ]$/.test(nm) || nm === 'quad' || nm === 'qquad') return { t: 'ch', c: ' ' };
        if (nm === '{' || nm === '}') return { t: 'ch', c: nm === '{' ? '\u0005' : '\u0006' };   /* accolades d'ensemble \{3\} : gardées */ if (nm === '%' || nm === '$' || nm === '&' || nm === '_') return { t: 'ch', c: nm };
        if (/^(text|textrm|mbox|operatorname|textbf|mathrm)$/.test(nm) && s[i] === '{') { var dep = 0, st0 = i; for (; i < s.length; i++) { if (s[i] === '{') dep++; else if (s[i] === '}') { dep--; if (!dep) break; } } var raw = s.slice(st0 + 1, i); i++; return { t: 'txt', v: raw.replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, '') }; }
        var n = ARITY[nm] || 0, args = [], opt = null; if (nm === 'sqrt' && s[i] === '[') { var j = s.indexOf(']', i); opt = s.slice(i + 1, j); i = j + 1; }
        for (var k = 0; k < n; k++) { var a = atom(); args.push(a || { t: 'grp', seq: [] }); }
        return { t: 'cmd', name: nm, args: args, opt: opt };
      }
      i++; return { t: 'ch', c: c };
    }
    function seq(end) { var out = [];
      while (i < s.length && s[i] !== end) {
        if (s[i] === '^' || s[i] === '_') { var op = s[i]; i++; var a = atom() || { t: 'ch', c: '' }; var base = out.pop() || { t: 'ch', c: '' }; out.push({ t: op === '^' ? 'pow' : 'sub', base: base, x: a }); continue; }
        if (s[i] === '\'') { i++; var b = out.pop() || { t: 'ch', c: '' }; out.push({ t: 'prime', base: b }); continue; }
        var at = atom(); if (at) out.push(at); }
      return out; }
    return seq(null);
  }
  function plainOf(n) { if (!n) return ''; if (n.t === 'txt') return n.v; if (n.t === 'ch') return n.c; if (n.t === 'grp') return n.seq.map(plainOf).join(''); if (n.t === 'cmd') { if (GREEK[n.name]) return GREEK[n.name][0]; return n.args.map(plainOf).join(''); } return ''; }
  function simple(n) { var p = n && n.t === 'grp' ? n.seq : [n]; return p.length <= 1 || (p.every(function (x) { return x && x.t === 'ch' && /[\w.,]/.test(x.c); })); }
  function numWord(d) { return { '0': 'zéro', '1': 'un', '2': 'deux', '3': 'trois', '4': 'quatre', '5': 'cinq', '6': 'six', '7': 'sept', '8': 'huit', '9': 'neuf' }[d] || d; }
  function rSay(nodes) {
    var out = '', run = '';
    function flush() { if (!run) return; out += run.length >= 4 ? ' ' + run + ' ' : run.split('').map(function (c) { return ' ' + c + ' '; }).join(''); run = ''; }
    nodes.forEach(function (n, idx) { var nx = nodes[idx + 1];
      if (n && n.t === 'ch' && /^[a-zA-Zà-ÿ]$/.test(n.c) && !(/^[fghuvwPQ]$/.test(n.c) && nx && nx.t === 'ch' && nx.c === '(')) { run += n.c; return; }
      flush(); out += nSay(n, nx); }); flush(); return out;
  }
  var CH_SAY = { '+': ' plus ', '-': ' moins ', '−': ' moins ', '=': ' égale ', '<': ' inférieur à ', '>': ' supérieur à ', '*': ' fois ', '/': ' sur ', '(': ' ', ')': ' ', '[': ' ', ']': ' ', '|': ' ', '&': ' ', '~': ' ', '{': ' ', '}': ' ', ':': ' : ', ';': ' ; ' };
  function nSay(n, next) {
    if (!n) return '';
    if (n.t === 'txt') return ' ' + n.v + ' ';
    if (n.t === 'ch') { if (/^[fghuvwPQ]$/.test(n.c) && next && next.t === 'ch' && next.c === '(') return ' ' + n.c + ' de ';   /* f(x) → « f de x » */
      if (CH_SAY[n.c] != null) return CH_SAY[n.c]; if (n.c === '.') return ','; if (/[a-zA-Z]/.test(n.c)) return ' ' + n.c + ' '; return n.c; }
    if (n.t === 'grp') return rSay(n.seq);
    if (n.t === 'prime') return nSay(n.base) + ' prime ' + (next && next.t === 'ch' && next.c === '(' ? 'de ' : '');
    if (n.t === 'pow' && n.base && n.base.t === 'sub' && n.base.base && n.base.base.t === 'cmd' && /^(sum|prod|int)$/.test(n.base.base.name)) {   /* ∑ de k=1 à n, ∫ de a à b */
      var lo = rSay(n.base.x.t === 'grp' ? n.base.x.seq : [n.base.x]), hi = rSay(n.x.t === 'grp' ? n.x.seq : [n.x]), nmb = n.base.base.name;
      return nmb === 'int' ? ' l’intégrale de ' + lo + ' à ' + hi + ' de ' : (nmb === 'sum' ? ' la somme, pour ' : ' le produit, pour ') + lo + ' jusqu’à ' + hi + ', de '; }
    if (n.t === 'pow') { var e = plainOf(n.x).replace(/\s+/g, ''), b = nSay(n.base); if (/^(°|∘|\\circ)$/.test(e) || (n.x && n.x.t === 'cmd' && n.x.name === 'circ')) return b + ' degrés '; if (n.base.t === 'cmd' && /^(sin|cos|tan)$/.test(n.base.name)) return e === '2' ? b + ' carré de ' : b + ' puissance ' + rSay([n.x]) + ' de ';
      if (e === '2') return b + ' au carré '; if (e === '3') return b + ' au cube '; if (e === '-1' || e === '−1') return b + ' puissance moins un '; return b + ' puissance ' + rSay(n.x.t === 'grp' ? n.x.seq : [n.x]) + ' '; }
    if (n.t === 'sub') { if (n.base.t === 'cmd' && n.base.name === 'lim') return ' limite quand ' + rSay(n.x.t === 'grp' ? n.x.seq : [n.x]) + ', de '; if (n.base.t === 'cmd' && /sum|prod|int/.test(n.base.name)) return nSay(n.base) + ' pour ' + rSay(n.x.t === 'grp' ? n.x.seq : [n.x]) + ' ';
      var ix = plainOf(n.x); return nSay(n.base) + ' ' + (/^\d$/.test(ix) ? numWord(ix) : ix.split('').join(' ')) + ' '; }
    if (n.t === 'cmd') { var nm = n.name, A = n.args;
      if (/^[dtc]?frac$/.test(nm)) { var key = plainOf(A[0]).trim() + '/' + plainOf(A[1]).trim(); if (FRAC_G[key]) return ' ' + FRAC_G[key][1] + ' ';
        var nu = nSay(A[0]), de = nSay(A[1]); return simple(A[0]) && simple(A[1]) ? ' ' + nu + ' sur ' + de + ' ' : ' le quotient de ' + nu + ' par ' + de + ' '; }
      if (nm === 'sqrt') return (n.opt ? ' racine ' + n.opt + '-ième de ' : ' racine de ') + nSay(A[0]) + ' ';
      if (nm === 'vec' || nm === 'overrightarrow') return ' vecteur ' + nSay(A[0]) + ' ';
      if (nm === 'overline' || nm === 'bar') return ' ' + nSay(A[0]) + ' barre ';
      if (nm === 'hat' || nm === 'widehat') return ' angle ' + nSay(A[0]) + ' ';
      if (nm === 'mathbb') { var c = plainOf(A[0]); return ' ' + ({ R: 'R', N: 'N', Z: 'Z', Q: 'Q', C: 'C' }[c] || c) + ' '; }
      if (nm === 'binom') return ' ' + nSay(A[0]) + ' parmi ' + nSay(A[1]) + ' ';
      if (ARITY[nm] === 1) return A.map(function (a) { return nSay(a); }).join('');
      if (GREEK[nm]) return ' ' + GREEK[nm][1] + ' '; if (OPS[nm]) return OPS[nm][1]; return ' '; }
    return '';
  }
  function supStr(s) { s = String(s); var o = ''; for (var k = 0; k < s.length; k++) { if (SUPC[s[k]] == null) return null; o += SUPC[s[k]]; } return o; }
  function subStr(s) { s = String(s); var o = ''; for (var k = 0; k < s.length; k++) { if (SUBC[s[k]] == null) return null; o += SUBC[s[k]]; } return o; }
  var CH_SHOW = { '-': '−', '*': '×', '{': '', '}': '', '~': ' ', '&': ' ' };
  function rShow(nodes) { return nodes.map(nShow).join(''); }
  function wrapP(s) { s = s.trim(); return /^[\w.,′²³√π]+$/.test(s) ? s : '(' + s + ')'; }
  function nShow(n) {
    if (!n) return '';
    if (n.t === 'txt') return ' ' + n.v.trim() + ' ';
    if (n.t === 'ch') { if (CH_SHOW[n.c] != null) return CH_SHOW[n.c]; if (n.c === '=' || n.c === '<' || n.c === '>' || n.c === '+') return ' ' + n.c + ' '; return n.c; }
    if (n.t === 'grp') return rShow(n.seq);
    if (n.t === 'prime') return nShow(n.base) + '′';
    if (n.t === 'pow') { var e = rShow(n.x.t === 'grp' ? n.x.seq : [n.x]).replace(/\s+/g, ''), sp = supStr(e.replace(/−/g, '-')); var b = nShow(n.base); if (e === '×' || e === '*') return b + '*'; if (e === '∘' || e === '°') return b + '°'; if (n.base.t === 'grp' && n.base.seq.length > 1) b = wrapP(b); return b + (sp != null ? sp : '^(' + e + ')'); }
    if (n.t === 'sub') { var ix = rShow(n.x.t === 'grp' ? n.x.seq : [n.x]).replace(/\s+/g, ''); if (n.base.t === 'cmd' && n.base.name === 'lim') return 'lim(' + ix + ') '; var sb = subStr(ix); return nShow(n.base) + (sb != null ? sb : ix); }
    if (n.t === 'cmd') { var nm = n.name, A = n.args;
      if (/^[dtc]?frac$/.test(nm)) { var key = plainOf(A[0]).trim() + '/' + plainOf(A[1]).trim(); if (FRAC_G[key]) return FRAC_G[key][0]; return wrapP(nShow(A[0])) + '/' + wrapP(nShow(A[1])); }
      if (nm === 'sqrt') return (n.opt ? supStr(n.opt) || '' : '') + '√' + wrapP(nShow(A[0]));
      if (nm === 'vec' || nm === 'overrightarrow') return nShow(A[0]);
      if (nm === 'mathbb') { var c = plainOf(A[0]); return { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' }[c] || c; }
      if (nm === 'binom') return 'C(' + nShow(A[0]) + ', ' + nShow(A[1]) + ')';
      if (ARITY[nm] === 1) return A.map(nShow).join('');
      if (GREEK[nm]) return GREEK[nm][0]; if (OPS[nm]) { var g = OPS[nm][0]; return /^[a-z]+$/.test(g) ? g + ' ' : (/[×·÷±=≤≥≠≈→⇒⇔∈⊂∪∩⊥≡↦∉⊆]/.test(g) ? ' ' + g + ' ' : g); } return ''; }
    return '';
  }
  var UNITS = [[/(\d)\s*g\s*\/\s*mol\b/g, '$1 grammes par mole'], [/(\d)\s*kWh\b/g, '$1 kilowattheures'], [/(\d)\s*Pa\b/g, '$1 pascals'], [/(\d)\s*δ(?![a-zα-ω])/g, '$1 dioptries'], [/(\d)\s*mol\b(?!\s*\/)/g, '$1 moles'], [/(\d)\s*mT\b/g, '$1 milliteslas'], [/(\d)\s*L\b(?![a-z])/g, '$1 litres'], [/(\d)\s*kΩ/g, '$1 kiloohms'], [/(\d)\s*Ω/g, '$1 ohms'], [/(\d)\s*km\s*\/\s*h\b/g, '$1 kilomètres par heure'], [/(\d)\s*m\s*[\/.]\s*s\s*(?:\^?\s*\{?-?2\}?|²|-2)/g, '$1 mètres par seconde carrée'], [/(\d)\s*m\s*\/\s*s\b/g, '$1 mètres par seconde'], [/(\d)\s*m\s*\.\s*s\s*\^?\{?-1\}?/g, '$1 mètres par seconde'],
    [/(\d)\s*rad\s*\/\s*s\b/g, '$1 radians par seconde'], [/(\d)\s*tr\s*\/\s*min\b/g, '$1 tours par minute'], [/(\d)\s*mol\s*\/\s*L\b/g, '$1 moles par litre'], [/(\d)\s*mol\s*\.\s*L\s*\^?\{?-1\}?/g, '$1 moles par litre'], [/(\d)\s*N\s*\/\s*m\b/g, '$1 newtons par mètre'], [/(\d)\s*V\s*\/\s*m\b/g, '$1 volts par mètre'],
    [/(\d)\s*kJ\b/g, '$1 kilojoules'], [/(\d)\s*J\b/g, '$1 joules'], [/(\d)\s*kW\b/g, '$1 kilowatts'], [/(\d)\s*W\b/g, '$1 watts'], [/(\d)\s*N\b/g, '$1 newtons'], [/(\d)\s*kg\b/g, '$1 kilogrammes'], [/(\d)\s*mL\b/g, '$1 millilitres'], [/(\d)\s*cm\b/g, '$1 centimètres'], [/(\d)\s*mm\b/g, '$1 millimètres'], [/(\d)\s*km\b/g, '$1 kilomètres'],
    [/(\d)\s*m\b(?![a-zA-Zà-ÿ'’])(?!\s+(?!(?:de|du|des|et|ou|par|sur|en|à)\b|d['’])[A-Za-zα-ω√(])/g, '$1 mètres'], [/(\d)\s*s\b(?![a-zA-Zà-ÿ'’])/g, '$1 secondes'], [/(\d)\s*g\b(?![a-zA-Zà-ÿ'’])(?!\s+(?!(?:de|du|des|et|ou|par|sur|en|à)\b|d['’])[A-Za-zα-ω√(])/g, '$1 grammes'], [/(\d)\s*(?:Ω|\\Omega)/g, '$1 ohms'], [/(\d)\s*mA\b/g, '$1 milliampères'], [/(\d)\s*A\b(?![a-zA-Zà-ÿ'’])/g, '$1 ampères'], [/(\d)\s*V\b(?![a-zA-Zà-ÿ'’])/g, '$1 volts'], [/(\d)\s*T\b(?![a-zA-Zà-ÿ'’])/g, '$1 teslas'], [/(\d)\s*Hz\b/g, '$1 hertz'], [/(\d)\s*°\s*C\b/g, '$1 degrés Celsius'], [/(\d)\s*°/g, '$1 degrés']];
  /* repère les morceaux mathématiques : $…$, $$…$$, \(…\), \[…\] — et le LaTeX « nu » qui aurait échappé aux $ */
  /* « $ » mal appariés : un morceau qui contient des MOTS (« sécante », « titre »…) n'est pas une formule →
     on le laisse en texte (sinon les lettres étaient lues/affichées une par une, sans espaces) */
  function looksMath(m) { m = String(m || ''); if (/\\[a-zA-Z]/.test(m)) return true; if (m.length > 90) return false; return !/[a-zà-ÿ]{3,}[\s,;:]+[a-zà-ÿ]{3,}/i.test(m) && !/[a-zà-ÿ]{5,}/i.test(m.replace(/\\[a-zA-Z]+/g, '')); }
  function mathChunks(text, fn) {
    var s = String(text || '');
    if ((s.match(/\$/g) || []).length % 2) s = s.replace(/\$(?![^$]*\$)/, ' ');   /* un « $ » orphelin */
    s = s.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g, function (_, a, b, c, d) { var m = a || b || c || d || ''; return looksMath(m) ? fn(m) : ' ' + m + ' '; });
    s = s.replace(/\$/g, ' ');
    /* LaTeX orphelin (sans $) : séquence contenant au moins une commande \xxx ou un ^{…}/_{…} */
    s = s.replace(/[A-Za-z0-9()+\-=.,']*(?:\\[a-zA-Z]+|[\^_]\{)[^\s\u00a0]*(?:[ \t]*[=+\-×*\/][ \t]*[^\s]+)*/g, function (m) { return fn(m); });
    return s;
  }
  var SUBM = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', '₊': ' plus ', '₋': ' moins ', 'ₖ': 'k', 'ᵢ': 'i', 'ⱼ': 'j', 'ₘ': 'm', 'ₐ': 'a', 'ₓ': 'x', 'ₚ': 'p', 'ₜ': 't', 'ₑ': 'e', 'ₒ': 'o', 'ᵣ': 'r', 'ₛ': 's', 'ₕ': 'h', 'ₗ': 'l' };
  var SUPM = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': 'moins ', '⁺': 'plus ', 'ⁿ': 'n' };
  /* notations « à la main » : v_B, x_A, h_max, uₙ₊₁, 10⁻⁷, AB→·AC→, f '(x), ≡ 1 [5]… → dites comme un professeur */
  function notationSay(t) {
    t = t.replace(/([A-Za-zα-ωΔΩ])_\{?([A-Za-z0-9]{1,6})\}?/g, '$1 $2');
    t = t.replace(/([A-Za-z0-9)])([₀-₉ₙ₊₋ₖᵢⱼₘₐₓₚₜₑₒᵣₛₕₗ]+)/g, function (m, b, x) { return b + ' ' + x.split('').map(function (c) { return SUBM[c] || c; }).join('') + ' '; });
    t = t.replace(/([0-9A-Za-z)])([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+)/g, function (m, b, x) { if (x === '²' || x === '³') return m; return b + ' puissance ' + x.split('').map(function (c) { return SUPM[c] || c; }).join('') + ' '; });
    t = t.replace(/\b([A-Z]{1,2}|[a-z])→(?=[\s·∧(),.;:=]|$)/g, ' vecteur $1 ').replace(/(vecteur \w+)\s*·\s*(?=vecteur)/g, '$1 scalaire ').replace(/(vecteur \w+)\s*∧\s*(?=vecteur)/g, '$1 vectoriel ');
    t = t.replace(/\b([fghuv])\s?['′]\s?\(/g, '$1 prime de (').replace(/\b([fghk])\(([a-z0-9])\)/g, '$1 de $2').replace(/\b([fghuvF])['′](?![a-zà-ÿA-Z])/g, '$1 prime ');
    t = t.replace(/\)\s*\(/g, '), fois (').replace(/(\d)\s?\((?=[a-z])/g, '$1 fois (').replace(/(^|[\s(;,=])[−-]\s?(\d)/g, '$1moins $2').replace(/(^|[\s(=])[−](?=[a-zA-Zα-ω])/g, '$1moins ');
    t = t.replace(/≡\s*(\S+)\s*\[(\d+)\]/g, ' congru à $1 modulo $2 ').replace(/\s*⟺\s*/g, ', équivaut à ').replace(/\s*⟹\s*/g, ', donc ').replace(/\s*∈\s*/g, ' appartient à ').replace(/\s*∉\s*/g, ' n’appartient pas à ')
      .replace(/∀/g, ' pour tout ').replace(/∃/g, ' il existe ').replace(/\s*∪\s*/g, ' union ').replace(/\s*∩\s*/g, ' inter ').replace(/\s*⊥\s*/g, ' perpendiculaire à ').replace(/\s*∥\s*/g, ' parallèle à ')
      .replace(/ℝ/g, ' R ').replace(/ℕ/g, ' N ').replace(/ℤ/g, ' Z ').replace(/(\d)\s*%/g, '$1 pour cent').replace(/‖([^‖]{1,20})‖/g, ' norme de $1 ').replace(/↦/g, ' associe ');
    return t;
  }
  function plainSay(t) {
    t = notationSay(t);
    UNITS.forEach(function (u) { t = t.replace(u[0], u[1]); });
    t = t.replace(/(\d)\.(\d)/g, '$1,$2');
    t = t.replace(/\b(\d+)\s*\/\s*(\d+)\b/g, function (m, a, b) { return FRAC_G[a + '/' + b] ? FRAC_G[a + '/' + b][1] : a + ' sur ' + b; });
    t = t.replace(/(\S)\s*\^\s*\(?\s*2\s*\)?(?![\d])/g, '$1 au carré').replace(/(\S)\s*\^\s*\(?\s*3\s*\)?(?![\d])/g, '$1 au cube').replace(/(\S)\s*\^\s*\(?\s*([-−]?\w+)\s*\)?/g, '$1 puissance $2');
    t = t.replace(/²/g, ' au carré').replace(/³/g, ' au cube').replace(/√\s*\(([^)]*)\)/g, ' racine de $1').replace(/√\s*/g, ' racine de ');
    t = t.replace(/½/g, ' un demi ').replace(/¼/g, ' un quart ').replace(/¾/g, ' trois quarts ').replace(/⅓/g, ' un tiers ');
    t = t.replace(/[ \t]*=[ \t]*/g, ' égale ').replace(/\s*≈\s*/g, ' environ ').replace(/\s*≠\s*/g, ' différent de ').replace(/\s*≤\s*/g, ' inférieur ou égal à ').replace(/\s*≥\s*/g, ' supérieur ou égal à ')
      .replace(/\s*[×]\s*/g, ' fois ').replace(/(\w)\s*[·∙]\s*(?=\w)/g, '$1 fois ').replace(/\s*÷\s*/g, ' divisé par ').replace(/\s*±\s*/g, ' plus ou moins ').replace(/\s*⇒\s*/g, ', donc ').replace(/\s*⇔\s*/g, ', équivaut à ')
      .replace(/\s*→\s*/g, ' tend vers ').replace(/∞/g, ' l’infini ').replace(/π/g, ' pi ').replace(/Δ/g, ' delta ').replace(/α/g, ' alpha ').replace(/θ/g, ' thêta ').replace(/ω/g, ' oméga ').replace(/λ/g, ' lambda ').replace(/σ/g, ' sigma ').replace(/μ/g, ' mu ').replace(/ρ/g, ' rhô ')
      .replace(/(\w)[ \t]*′/g, '$1 prime').replace(/([a-zA-Z0-9)])[ \t]*\+[ \t]*/g, '$1 plus ').replace(/([\wÀ-ÿ)])[ \t]*[-−][ \t]+([\w(])/g, '$1 moins $2').replace(/(\w)[ \t]*\*[ \t]*(\w)/g, '$1 fois $2')
      .replace(/\b([a-zA-Z]|\d+|\))[ \t]*\/[ \t]*(\d+|[a-zA-Z](?![a-zA-Z])|\()/g, '$1 sur $2').replace(/\bsqrt\s*\(/g, 'racine de (').replace(/[()]/g, ' ');
    return t;
  }
  function mathSay(text, lang) {
    text = setFix(text);
    var ar = lang === 'ar'; var s = mathChunks(text, function (tex) { try { if (!ar) tex = texPre(tex, true);
      if (!ar && /\\\{/.test(tex)) tex = String(tex).replace(/\\mid|\\vert|\|/g, ' \\text{ tel que } ').replace(/\\\{\s*([a-zA-Z])\s*\\in/g, ' \\text{ l’ensemble des } $1 \\in');
      if (!ar) tex = String(tex).replace(/\\pmod\s*\{([^}]*)\}/g, ' \\text{modulo } {$1} ').replace(/\\bmod/g, ' \\text{ modulo } ').replace(/\\\|\s*([\s\S]+?)\s*\\\|/g, ' \\text{la norme de } {$1} ').replace(/\\lVert\s*([\s\S]+?)\s*\\rVert/g, ' \\text{la norme de } {$1} ')
        .replace(/\\left\|([\s\S]+?)\\right\|/g, ' \\text{valeur absolue de } {$1} ').replace(/(^|[^\\])\|([^|]{1,14})\|/g, '$1 \\text{valeur absolue de } {$2} ');
      return ' ' + rSay(texParse(tex)) + ' '; } catch (e) { return ' '; } });
    if (!ar) s = plainSay(s); else s = s.replace(/\s*=\s*/g, ' يساوي ').replace(/\s*[×]\s*/g, ' ضرب ').replace(/²/g, ' مربع ');
    return s.replace(/[\\{}^_$|\u0005\u0006]/g, ' ').replace(/l’ensemble des\s+(\w+)\s+appartient\s+à/g, 'l’ensemble des $1 de').replace(/\s+([,.;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }
  /* pré-traitements TeX communs : intervalles, unités, ∃!, modulo, ℝ* */
  function texPre(tex, forSay) { tex = String(tex || '');
    tex = tex.replace(/\\text\s*\{\s*m\s*\.\s*s\s*\}\s*\^\s*\{?\s*-\s*2\s*\}?/g, forSay ? '\\text{ mètres par seconde carrée}' : '\\text{m·s⁻²}')
      .replace(/\\text\s*\{\s*m\s*\.\s*s\s*\}\s*\^\s*\{?\s*-\s*1\s*\}?/g, forSay ? '\\text{ mètres par seconde}' : '\\text{m·s⁻¹}');
    if (forSay) {
      tex = tex.replace(/\\exists\s*!/g, '\\text{ il existe un unique }').replace(/\^\s*\{?\s*\*\s*\}?/g, '\\text{ étoile }')
        .replace(/(^|(?<!\\(?:left|right|bigl?|bigr?|Bigl?|Bigr?)))([\[\]])\s*([^\[\];]{1,24}?)\s*;\s*([^\[\];]{1,24}?)\s*([\[\]])/g, function (m, pre, l, a, b, r) {
          var lc = l === '[', rc = r === ']', w = lc && rc ? 'l’intervalle fermé de ' : !lc && !rc ? 'l’intervalle ouvert de ' : 'l’intervalle de ';
          return pre + '\\text{ ' + w + '}{' + a + '}\\text{ ' + (lc === rc ? '' : (lc ? 'inclus ' : 'exclu ')) + 'à }{' + b + '}\\text{' + (lc === rc ? '' : (rc ? ' inclus' : ' exclu')) + ' }'; });
    } else tex = tex.replace(/\\pmod\s*\{([^}]*)\}/g, '\\text{ (mod $1)}').replace(/\\bmod/g, '\\text{ mod }');
    return tex; }
  function setFix(t) { return String(t || '').replace(/([ℝℕℤℚℂ])\s*\\\s*\{([^{}$]*)\}/g, function (m, r, x) { return '$\\mathbb{' + ({ 'ℝ': 'R', 'ℕ': 'N', 'ℤ': 'Z', 'ℚ': 'Q', 'ℂ': 'C' })[r] + '}\\setminus\\{' + x + '\\}$'; }); }
  function mathShow(text) {
    text = setFix(text);
    var s = mathChunks(text, function (tex) { try { return rShow(texParse(texPre(tex, false))).replace(/\s{2,}/g, ' ').trim(); } catch (e) { return ''; } });
    s = s.replace(/(\S)\s*\^\s*(?:\(\s*([0-9n+\-−]+)\s*\)|([0-9n]+|[-−][0-9]+))/g, function (m, b, e1, e2) { var sp = supStr(String(e1 || e2).replace(/−/g, '-')); return sp ? b + sp : m; }).replace(/sqrt\s*\(/g, '√(').replace(/\s\*\s/g, ' × ');
    s = s.replace(/\b(cos|sin|tan) ([²³])\s*/g, '$1$2 ').replace(/([;\[\]]) \+ ∞/g, '$1+∞').replace(/= ([+−]) ∞/g, '= $1∞').replace(/∑([ₖᵢⱼₙ]?₌?[₀-₉]?)ⁿ/g, '∑$1ⁿ ');
    s = s.replace(/[\\{}$]/g, '').replace(/\u0005\s*/g, '{').replace(/\s*\u0006/g, '}');
    if (/[\u0600-\u06FF]/.test(s)) return s.replace(/\s+([,.;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    /* français : « mot : » « vrai ? » — espace insécable avant : ; ! ? (fine pour ; ! ?), jamais d'espace avant , et . */
    return s.replace(/\s+([,.])/g, '$1').replace(/\s*([;!?])(?=\s|$)/g, '\u202F$1').replace(/([^\s\d])\s*:(?=\s|$)/g, '$1\u00A0:').replace(/\s{2,}/g, ' ').trim();
  }
  window.BrioSpeak = { say: mathSay, show: mathShow };

  /* découpe en phrases sans casser les formules ($…$) ni les nombres décimaux (2.5) */
  function splitSentences(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim(); if (!s) return [];
    s = s.replace(/\$[^$]*\$/g, function (m) { return m.replace(/[.!?]/g, function (c) { return { '.': '\u0002', '!': '\u0003', '?': '\u0004' }[c]; }); }).replace(/(\d)\.(\d)/g, '$1\u0002$2').replace(/\b(ex|cf|etc|p|n°)\./gi, '$1\u0002');
    var out = (s.match(/[^.!?…؟]+(?:[.!?…؟]+|$)\s*/g) || [s]).map(function (x) { return x.replace(/\u0002/g, '.').replace(/\u0003/g, '!').replace(/\u0004/g, '?'); });
    var res = []; out.forEach(function (x) { x = x.trim(); if (!x) return; if (res.length && x.length < 18) res[res.length - 1] += ' ' + x; else res.push(x); });
    return res;
  }
  var FLAME = 'M12.6 1.2c.5 3.6 2.6 5.6 4.6 7.9 2 2.3 3.6 4.9 3.6 8.6A8.8 8.8 0 0 1 12 26.5a8.8 8.8 0 0 1-8.8-8.8c0-3.2 1.3-5.8 3.2-7.9.2 2.2 1.1 3.8 2.6 4.7-.4-4.9 1.2-9.3 3.6-13.3z';
  var FLAME_IN = 'M12.3 13.6c.4 2 2.3 3.1 3.3 4.6.7 1 1 2 1 3.2a4.6 4.6 0 0 1-9.2 0c0-1.7.8-3 1.9-4 .1 1.1.6 1.9 1.4 2.3-.2-2.4.4-4.4 1.6-6.1z';
  function drawFlame(ctx, cx, cy, size, t, lit) {
    var s = size / 30, fl = lit ? 1 + 0.035 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23) : 1;
    ctx.save(); ctx.translate(cx, cy + size * 0.42); ctx.scale(s * (2 - fl), s * fl); ctx.translate(-12, -27);
    var g = ctx.createLinearGradient(0, 0, 0, 27);
    if (lit) { g.addColorStop(0, '#FFD23F'); g.addColorStop(.55, '#FF8A00'); g.addColorStop(1, '#FF4E1A'); } else { g.addColorStop(0, '#D9D6E3'); g.addColorStop(1, '#9690AB'); }
    try { ctx.fillStyle = g; ctx.fill(new Path2D(FLAME)); ctx.fillStyle = lit ? '#FFF3B0' : 'rgba(255,255,255,.55)'; ctx.fill(new Path2D(FLAME_IN)); } catch (e) {}
    ctx.restore();
  }

  /* ===================================================================
     Expression mathématique sûre (pour tracer les courbes) — sans eval
  =================================================================== */
  function compile(src) {
    var s = String(src || '').toLowerCase().replace(/²/g, '^2').replace(/³/g, '^3').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s+/g, '');
    var toks = [], i = 0, m;
    while (i < s.length) { var r = s.slice(i);
      if ((m = r.match(/^\d+(?:[.,]\d+)?/))) { toks.push({ t: 'n', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      if ((m = r.match(/^(sqrt|sin|cos|tan|exp|ln|log|abs|arctan|pi|e|x)/))) { toks.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
      if ('+-*/^()'.indexOf(s[i]) >= 0) { toks.push({ t: s[i] }); i++; continue; }
      throw new Error('tok');
    }
    var p = 0; function pk() { return toks[p]; } function eat(t) { if (toks[p] && toks[p].t === t) { p++; return true; } return false; }
    var F = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: function (v) { return Math.log(v) / Math.LN10; }, abs: Math.abs, arctan: Math.atan };
    function expr() { var a = term(); while (pk() && (pk().t === '+' || pk().t === '-')) { var op = toks[p++].t, b = term(); a = (function (a, b, op) { return op === '+' ? function (x) { return a(x) + b(x); } : function (x) { return a(x) - b(x); }; })(a, b, op); } return a; }
    function startsPrimary(k) { return k && (k.t === 'n' || k.t === 'id' || k.t === '('); }
    function term() { var a = unary();
      while (pk() && (pk().t === '*' || pk().t === '/' || startsPrimary(pk()))) { var op = '*'; if (pk().t === '*' || pk().t === '/') op = toks[p++].t; var b = unary();
        a = (function (a, b, op) { return op === '*' ? function (x) { return a(x) * b(x); } : function (x) { return a(x) / b(x); }; })(a, b, op); }
      return a; }
    function unary() { if (eat('-')) { var u = unary(); return function (x) { return -u(x); }; } if (eat('+')) return unary(); return power(); }
    function power() { var b = primary(); if (eat('^')) { var e = unary(); return function (x) { return Math.pow(b(x), e(x)); }; } return b; }
    function primary() { var k = toks[p++]; if (!k) throw new Error('eof');
      if (k.t === 'n') return function () { return k.v; };
      if (k.t === '(') { var e = expr(); if (!eat(')')) throw new Error(')'); return e; }
      if (k.t === 'id') { if (k.v === 'x') return function (x) { return x; }; if (k.v === 'pi') return function () { return Math.PI; }; if (k.v === 'e') return function () { return Math.E; };
        var f = F[k.v]; var arg = power(); return function (x) { return f(arg(x)); }; }
      throw new Error('prim'); }
    var fn = expr(); if (p !== toks.length) throw new Error('rest'); return fn;
  }
  function parseGraph(spec) {
    spec = String(spec || '').trim(); if (!spec) return null;
    var dom = spec.match(/\[\s*(-?\d+(?:[.,]\d+)?)\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*\]/), a = -5, b = 5;
    if (dom) { a = parseFloat(dom[1].replace(',', '.')); b = parseFloat(dom[2].replace(',', '.')); spec = spec.replace(dom[0], ''); }
    spec = spec.replace(/[;,]\s*$/, '').replace(/\bsur\b.*$/i, '').trim();
    var label = 'f(x)', ex = spec;
    var mm = spec.match(/^\s*([a-zA-Z]\w*\s*\(\s*x\s*\))\s*=\s*(.+)$/) || spec.match(/^\s*(y)\s*=\s*(.+)$/i);
    if (mm) { label = mm[1].replace(/\s+/g, ''); ex = mm[2]; }
    if (!(b > a)) { a = -5; b = 5; }
    try { var f = compile(ex); var n = 0; for (var i = 0; i <= 40; i++) { var v = f(a + (b - a) * i / 40); if (isFinite(v)) n++; } if (n < 8) return null;
      return { f: f, a: a, b: b, label: label, ex: ex }; } catch (e) { return null; }
  }
  function niceStep(range) { var r = range / 6, p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function drawGraph(ctx, box, g, prog, accent, t) {
    ctx.save(); rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.fillStyle = 'rgba(8,6,20,.38)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.stroke();
    var pad = 34, X = box.x + pad, Y = box.y + pad + 18, Wd = box.w - pad * 2, Ht = box.h - pad * 2 - 18;
    var N = 260, pts = [], ys = [];
    for (var i = 0; i <= N; i++) { var x = g.a + (g.b - g.a) * i / N, y; try { y = g.f(x); } catch (e) { y = NaN; } pts.push([x, y]); if (isFinite(y)) ys.push(y); }
    ys.sort(function (u, v) { return u - v; });
    var lo = ys[Math.floor(ys.length * .03)], hi = ys[Math.ceil(ys.length * .97) - 1]; if (!(hi > lo)) { lo -= 1; hi += 1; }
    var padY = (hi - lo) * .12; lo -= padY; hi += padY; if (lo > 0) lo = Math.min(lo, -(hi - lo) * .08); if (hi < 0) hi = Math.max(hi, (hi - lo) * .08);
    function sx(x) { return X + (x - g.a) / (g.b - g.a) * Wd; } function sy(y) { return Y + Ht - (y - lo) / (hi - lo) * Ht; }
    ctx.save(); rr(ctx, box.x + 2, box.y + 2, box.w - 4, box.h - 4, 16); ctx.clip();
    var stX = niceStep(g.b - g.a), stY = niceStep(hi - lo);
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; ctx.font = '600 15px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.textAlign = 'center';
    for (var gx = Math.ceil(g.a / stX) * stX; gx <= g.b + 1e-9; gx += stX) { ctx.beginPath(); ctx.moveTo(sx(gx), Y); ctx.lineTo(sx(gx), Y + Ht); ctx.stroke(); if (Math.abs(gx) > 1e-9) ctx.fillText(+gx.toFixed(2), sx(gx), clamp(sy(0) + 20, Y + 14, Y + Ht + 18)); }
    ctx.textAlign = 'right';
    for (var gy = Math.ceil(lo / stY) * stY; gy <= hi + 1e-9; gy += stY) { ctx.beginPath(); ctx.moveTo(X, sy(gy)); ctx.lineTo(X + Wd, sy(gy)); ctx.stroke(); if (Math.abs(gy) > 1e-9) ctx.fillText(+gy.toFixed(2), clamp(sx(0) - 7, X + 26, X + Wd), sy(gy) + 5); }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    if (lo <= 0 && hi >= 0) { ctx.beginPath(); ctx.moveTo(X, sy(0)); ctx.lineTo(X + Wd, sy(0)); ctx.stroke(); }
    if (g.a <= 0 && g.b >= 0) { ctx.beginPath(); ctx.moveTo(sx(0), Y); ctx.lineTo(sx(0), Y + Ht); ctx.stroke(); }
    var upto = Math.floor(N * clamp(prog, 0, 1));
    ctx.strokeStyle = accent; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = accent; ctx.shadowBlur = 12;
    ctx.beginPath(); var pen = false, prevY = null;
    for (var k = 0; k <= upto; k++) { var q = pts[k]; if (!isFinite(q[1]) || q[1] < lo - (hi - lo) * 2 || q[1] > hi + (hi - lo) * 2) { pen = false; prevY = null; continue; }
      var py = sy(q[1]); if (prevY != null && Math.abs(py - prevY) > Ht * .9) pen = false;
      if (!pen) { ctx.moveTo(sx(q[0]), py); pen = true; } else ctx.lineTo(sx(q[0]), py); prevY = py; }
    ctx.stroke(); ctx.shadowBlur = 0;
    if (upto > 0 && upto < N && isFinite(pts[upto][1])) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx(pts[upto][0]), sy(pts[upto][1]), 7, 0, 7); ctx.fill(); }
    if (prog >= 1) {   /* racines marquées une fois la courbe tracée */
      var ra = ease((prog - 1) * 2); ctx.globalAlpha = ra;
      for (var j = 1; j <= N; j++) { var p0 = pts[j - 1], p1 = pts[j]; if (!isFinite(p0[1]) || !isFinite(p1[1])) continue;
        if ((p0[1] <= 0 && p1[1] > 0) || (p0[1] >= 0 && p1[1] < 0)) { var xr = p0[0] - p0[1] * (p1[0] - p0[0]) / (p1[1] - p0[1]);
          ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(sx(xr), sy(0), 7 + Math.sin(t * 5) * 1.5, 0, 7); ctx.fill(); } }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = accent; ctx.font = '700 22px ' + MATHF; ctx.fillText(math(g.label + ' = ' + g.ex.replace(/\*/g, '·')), box.x + 20, box.y + 34);
    ctx.restore();
  }

  /* ===================================================================
     VISUELS DYNAMIQUES DES LEÇONS (ligne « Visuel: type ; clé=valeur ; … »)
     Chaque visuel raconte une petite histoire calée sur la voix :
       0 → 14 %  la scène se met en place (repère, objets, légendes)
      14 → 74 %  le phénomène se déroule (vraies lois physiques / vrais calculs)
      74 → 100 % le résultat est mis en évidence + phrase « à retenir »
     Maths : cercle trigo, tangente/variations, suite récurrente, vecteurs.
     Physique : chute libre & énergie, projectile, plan incliné (travail),
     pendule, ressort, rotation, circuit (effet Joule), champ électrostatique,
     rails de Laplace, lentille convergente. Chimie : dosage.
  =================================================================== */
  var GRAV = 9.8;
  function fmtN(v, d) { if (!isFinite(v)) return '—'; var s = (+v).toFixed(d == null ? 2 : d); if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s.replace('.', ',').replace(/^-/, '−'); }
  function fmtSig(v) { v = Math.max(0, +v || 0); if (v >= 100) return fmtN(v, 0); if (v >= 10) return fmtN(v, 1); if (v >= 1) return fmtN(v, 2); if (v < 1e-9) return '0'; return String(+v.toPrecision(2)).replace('.', ','); }
  function deacc(s) { return String(s || '').toLowerCase().normalize ? String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') : String(s || '').toLowerCase(); }
  var VIS_TYPES = [['art', /^(art|illustration|concept|visuel cle)\b/], ['schema', /^(schema(?! relationnel)|mindmap|khatata|causes? ?\/|خطاطة)/], ['frise', /^(frise|chronolog|timeline|dates?\b)/], ['carte', /^(carte|schema relationnel|relations?\b|personnages)/], ['droite', /^droite\b|droite (des reels|reelle|numerique|graduee)|intervalle/], ['barycentre', /barycentre/], ['avancement', /avancement|reactif limitant|tableau d.avancement/], ['rc', /\brc\b|charge du condensateur|decharge|dipole rc/], ['secante', /secante|nombre derive|de la secante/], ['limite', /limite|asymptote|zoom/], ['transfo', /transform|translat|dilat/], ['integrale', /integrale|aire sous|riemann/],
    ['trigo', /cercle|trigo/], ['tangente', /tangent|deriv|variation|pente/], ['suite', /suite|toile|recurren/], ['vecteurs', /vecteur|scalaire|chasles/],
    ['chute', /chute|tombe|energie mecanique|lache/], ['projectile', /projectile|tir|lance|parabol|basket/], ['plan', /plan|inclin|skieur|glissade|pente de ski|travail/], ['pendule', /pendule|balancoire/],
    ['ressort', /ressort|oscillat/], ['rotation', /rotation|roue|disque|manege|tourne/], ['circuit', /circuit|generateur|joule|electrique|resistance/], ['champ', /champ|condensateur|deviation|electrostat/],
    ['laplace', /laplace|rails|electromagn|haut-parleur/], ['lentille', /lentille|optique|loupe|image/], ['dosage', /dosage|titrage|equivalence/]];
  function visVal(s) {
    s = String(s == null ? '' : s).trim(); if (!s) return NaN; var sci = s.replace(/,/g, '.').match(/^\s*(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*[a-zA-Zµ°/²]*\s*$/i); if (sci && !/pi/i.test(s)) return parseFloat(sci[1]); var deg = false;
    var e = s.replace(/°|deg|rad/g, '').replace(/π/g, 'pi').replace(/,/g, '.').replace(/\s+/g, '').replace(/[a-zA-Zµ]+$/, function (u) { return /^pi$/.test(u) ? u : ''; });
    var v; try { v = compile(e)(0); } catch (er) { v = parseFloat(e); } if (!isFinite(v)) return NaN; return deg ? v * Math.PI / 180 * (180 / Math.PI) : v;
  }
  function parseVis(spec) {
    spec = String(spec || '').replace(/[`$*]/g, '').trim(); if (!spec) return null;
    var parts = spec.split(/\s*[;|]\s*/), head = deacc(parts.shift()), type = null;
    for (var i = 0; i < VIS_TYPES.length; i++) if (VIS_TYPES[i][1].test(head)) { type = VIS_TYPES[i][0]; break; }
    if (!type) return null;
    var P = {}, PL = {}; parts.forEach(function (kv) { var m = kv.match(/^\s*([^=:]+?)\s*[=:]\s*(.+)$/); if (!m) return; var key = m[1].trim().replace(/\s+/g, ''), kd = deacc(key);
      P[key.length === 1 ? key : kd] = m[2].trim(); if (PL[kd] == null) PL[kd] = m[2].trim(); });
    var V = { type: type, P: P, raw: spec };
    function look(name, strict) { if (P[name] != null) return P[name]; if (strict) return null; return PL[deacc(name)] != null ? PL[deacc(name)] : null; }
    V.n = function (k, d, strict) { var ks = k.split('|'); for (var j = 0; j < ks.length; j++) { var r = look(ks[j], strict); if (r != null) { var v = visVal(r); if (isFinite(v)) return v; } } return d; };
    V.s = function (k, d) { var ks = k.split('|'); for (var j = 0; j < ks.length; j++) { var r = look(ks[j]); if (r != null) return String(r); } return d; };
    V.rawAng = V.s;
    return V;
  }
  /* angle : « π/3 », « 2pi/3 », « 60° », « 60 » (degrés si > 2π sans π) → radians */
  function angOf(s, defRad) { s = String(s == null ? '' : s); if (!s.trim()) return defRad; var hasPi = /π|pi/.test(s), deg = /°/.test(s); var v = visVal(s); if (!isFinite(v)) return defRad;
    if (deg || (!hasPi && Math.abs(v) > 6.3)) return v * Math.PI / 180; return v; }
  function degOf(s, defDeg) { s = String(s == null ? '' : s); if (!s.trim()) return defDeg; var hasPi = /π|pi/.test(s), v = visVal(s); if (!isFinite(v)) return defDeg; return hasPi ? v * 180 / Math.PI : v; }

  /* ---------- outils de dessin ---------- */
  function arrow(ctx, x1, y1, x2, y2, col, lw, lab, lfs) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 2) return; var ux = dx / L, uy = dy / L, hs = Math.min(16, 6 + lw * 2.2, L * .45);
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * hs * .7, y2 - uy * hs * .7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hs - uy * hs * .55, y2 - uy * hs + ux * hs * .55); ctx.lineTo(x2 - ux * hs + uy * hs * .55, y2 - uy * hs - ux * hs * .55); ctx.closePath(); ctx.fill();
    if (lab) { ctx.font = 'italic 700 ' + (lfs || 18) + 'px ' + MATHF; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,8,24,.75)';
      var lx = x2 + ux * 16 - uy * 4, ly = y2 + uy * 16 + ux * 4 + 6; ctx.strokeText(lab, lx, ly); ctx.fillText(lab, lx, ly); }
    ctx.restore();
  }
  function txt(ctx, s, x, y, col, font, align) { if (font.indexOf('Cambria') < 0) s = String(s).replace(/\u20d7/g, ''); ctx.save(); ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align || 'left'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,8,24,.7)'; ctx.strokeText(s, x, y); ctx.fillText(s, x, y); ctx.restore(); }
  function chips(ctx, box, rows, fs) {   /* valeurs en direct, en colonne */
    ctx.save(); ctx.font = '700 ' + fs + 'px ' + SANS; var y = box.y + 4;
    rows.forEach(function (r) { if (!r) return; r = [String(r[0]).replace(/\u20d7/g, ''), r[1]]; var w = ctx.measureText(r[0]).width + 22; if (y + fs * 1.55 > box.y + box.h + 2) return;
      ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, box.x, y, Math.min(w, box.w), fs * 1.5, fs * .5); ctx.fill();
      ctx.fillStyle = r[1] || '#fff'; ctx.textAlign = 'left'; ctx.fillText(r[0], box.x + 11, y + fs * 1.08); y += fs * 1.5 + 6; });
    ctx.restore();
  }
  function bars(ctx, box, items, vmax, fs, title) {   /* diagramme d'énergies */
    ctx.save(); var n = items.length, top = box.y + (title ? fs * 1.5 : 4), base = box.y + box.h - fs * 1.6, Hb = Math.max(10, base - top - fs * 1.4), slot = box.w / n, bw = Math.min(54, slot * .58);
    if (title) { ctx.font = '700 ' + Math.round(fs * .9) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.textAlign = 'center'; ctx.fillText(title, box.x + box.w / 2, box.y + fs); }
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(box.x, base); ctx.lineTo(box.x + box.w, base); ctx.stroke();
    items.forEach(function (it, i) { var cx = box.x + slot * (i + .5), v = Math.max(0, it.v), h = vmax > 0 ? Hb * Math.min(1.15, v / vmax) : 0;
      var g = ctx.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, it.c); g.addColorStop(1, 'rgba(255,255,255,.15)'); ctx.fillStyle = g; rr(ctx, cx - bw / 2, base - h, bw, Math.max(2, h), 6); ctx.fill();
      ctx.font = '800 ' + Math.round(fs * .82) + 'px ' + SANS; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(it.txt != null ? it.txt : fmtSig(it.v), cx, base - h - 7);
      ctx.font = 'italic 700 ' + Math.round(fs * .95) + 'px ' + MATHF; ctx.fillStyle = it.c; ctx.fillText(it.l, cx, base + fs * 1.2); });
    ctx.restore();
  }
  function ground(ctx, x1, x2, y) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.22)';
    for (var x = x1 + 6; x < x2; x += 14) { ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x - 9, y + 12); ctx.stroke(); } ctx.restore(); }
  function body(ctx, kind, x, y, r) {   /* objet du quotidien dessiné */
    ctx.save(); kind = deacc(kind);
    if (/pomme|apple/.test(kind)) { var g = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#ff8a80'); g.addColorStop(1, '#c62828'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = Math.max(2, r * .14); ctx.beginPath(); ctx.moveTo(x, y - r * .8); ctx.lineTo(x + r * .12, y - r * 1.3); ctx.stroke(); ctx.fillStyle = '#66bb6a'; ctx.beginPath(); ctx.ellipse(x + r * .42, y - r * 1.1, r * .38, r * .17, -.5, 0, 7); ctx.fill(); }
    else if (/basket|ballon/.test(kind)) { var g2 = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g2.addColorStop(0, '#ffb74d'); g2.addColorStop(1, '#e65100'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,0,.7)'; ctx.lineWidth = Math.max(1.5, r * .09); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
      ctx.beginPath(); ctx.arc(x - r * 1.25, y, r * .9, -.75, .75); ctx.stroke(); ctx.beginPath(); ctx.arc(x + r * 1.25, y, r * .9, Math.PI - .75, Math.PI + .75); ctx.stroke(); }
    else if (/tennis|balle/.test(kind)) { ctx.fillStyle = '#d4e157'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, r * .12); ctx.beginPath(); ctx.arc(x - r * 1.1, y, r * .85, -.9, .9); ctx.stroke(); ctx.beginPath(); ctx.arc(x + r * 1.1, y, r * .85, Math.PI - .9, Math.PI + .9); ctx.stroke(); }
    else { var g3 = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g3.addColorStop(0, '#ffffff'); g3.addColorStop(1, '#8fa3b8'); ctx.fillStyle = g3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /* zone « scène » + zone « mesures » selon la forme du panneau */
  function splitBox(b, ratio) { ratio = ratio || .62; if (b.w > b.h * 1.2) { var sw = b.w * ratio; return { wide: true, scene: { x: b.x, y: b.y, w: sw, h: b.h }, side: { x: b.x + sw + 14, y: b.y, w: b.w - sw - 14, h: b.h } }; }
    var sh = b.h * (ratio + .06); return { wide: false, scene: { x: b.x, y: b.y, w: b.w, h: sh }, side: { x: b.x, y: b.y + sh + 10, w: b.w, h: b.h - sh - 10 } }; }
  function sideParts(side) { if (side.h > side.w * .9) { var h1 = side.h * .42; return { a: { x: side.x, y: side.y, w: side.w, h: h1 }, b: { x: side.x, y: side.y + h1 + 6, w: side.w, h: side.h - h1 - 6 } }; }
    var w1 = side.w * .5; return { a: { x: side.x, y: side.y, w: w1 - 6, h: side.h }, b: { x: side.x + w1 + 6, y: side.y, w: side.w - w1 - 6, h: side.h } }; }
  function Q(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  var M0 = .14, M1 = .74;

  /* ---------- MATHS ---------- */
  var TRIG_EX = { 0: ['1', '0', '0', '0'], 30: ['√3/2', '1/2', '√3/3', 'π/6'], 45: ['√2/2', '√2/2', '1', 'π/4'], 60: ['1/2', '√3/2', '√3', 'π/3'], 90: ['0', '1', '∄', 'π/2'], 120: ['−1/2', '√3/2', '−√3', '2π/3'], 135: ['−√2/2', '√2/2', '−1', '3π/4'], 150: ['−√3/2', '1/2', '−√3/3', '5π/6'], 180: ['−1', '0', '0', 'π'],
    210: ['−√3/2', '−1/2', '√3/3', '7π/6'], 225: ['−√2/2', '−√2/2', '1', '5π/4'], 240: ['−1/2', '−√3/2', '√3', '4π/3'], 270: ['0', '−1', '∄', '3π/2'], 300: ['1/2', '−√3/2', '−√3', '5π/3'], 315: ['√2/2', '−√2/2', '−1', '7π/4'], 330: ['√3/2', '−1/2', '−√3/3', '11π/6'] };
  function trigEx(rad) { var d = ((rad * 180 / Math.PI) % 360 + 360) % 360; var k = Math.round(d); return Math.abs(d - k) < .01 && TRIG_EX[k % 360] ? TRIG_EX[k % 360] : null; }
  var SYM = { 'pi-x': [function (x) { return Math.PI - x; }, 'π − x', ['cos(π − x) = −cos x', 'sin(π − x) = sin x']], '-x': [function (x) { return -x; }, '−x', ['cos(−x) = cos x', 'sin(−x) = −sin x']],
    'pi+x': [function (x) { return Math.PI + x; }, 'π + x', ['cos(π + x) = −cos x', 'sin(π + x) = −sin x']], 'pi/2-x': [function (x) { return Math.PI / 2 - x; }, 'π/2 − x', ['cos(π/2 − x) = sin x', 'sin(π/2 − x) = cos x']] };
  function visTrigo(ctx, b, V, ph) {
    var x = angOf(V.rawAng('angle|x|theta|a', ''), Math.PI / 3), symK = deacc(V.s('sym|symetrique|relation', '')).replace(/π/g, 'pi').replace(/\s+/g, '').replace(/−/g, '-'), sym = SYM[symK] || null;
    var L = splitBox(b, .6), sc = L.scene, S = Math.min(sc.w, sc.h), R = S * .4, cx = sc.x + sc.w / 2, cy = sc.y + sc.h / 2 + S * .02, fs = clamp(S * .052, 16, 24), p = ph.p;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.globalAlpha = Q(p, 0, .06);
    ctx.beginPath(); ctx.moveTo(cx - R - 22, cy); ctx.lineTo(cx + R + 26, cy); ctx.moveTo(cx, cy + R + 22); ctx.lineTo(cx, cy - R - 22); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.strokeStyle = ph.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, -Math.PI * 2 * Q(p, 0, .12), true); ctx.stroke();
    txt(ctx, 'I', cx + R + 10, cy + 22, 'rgba(255,255,255,.7)', 'italic 600 ' + fs + 'px ' + MATHF); txt(ctx, 'J', cx - 18, cy - R - 8, 'rgba(255,255,255,.7)', 'italic 600 ' + fs + 'px ' + MATHF); txt(ctx, 'O', cx - 20, cy + 22, 'rgba(255,255,255,.7)', 'italic 600 ' + fs + 'px ' + MATHF);
    var a = x * easeIO(Q(p, .12, .42)), c = Math.cos(a), s = Math.sin(a), mx = cx + R * c, my = cy - R * s;
    if (p > .12) {
      ctx.fillStyle = 'rgba(255,211,107,.16)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * .3, 0, -a, a > 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, -a, a > 0); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke();
      var ex = trigEx(x); ctx.globalAlpha = sym ? 1 - Q(p, .74, .8) : 1; txt(ctx, (p > .42 && ex ? ex[3] : fmtN(a, 2)), cx + R * 1.16 * Math.cos(a / 2), cy - R * 1.16 * Math.sin(a / 2) + 6, '#ffd36b', '700 ' + fs + 'px ' + MATHF, 'center'); ctx.globalAlpha = 1;
    }
    var pc = Q(p, .42, .54), ps = Q(p, .54, .64), pt = Q(p, .64, .74);
    if (pc > 0) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, my + (cy - my) * pc); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (mx - cx) * pc, cy); ctx.stroke(); if (pc >= 1) txt(ctx, 'cos x', (cx + mx) / 2, cy + (s >= 0 ? 26 : -12), '#8fd0ff', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); }
    if (ps > 0) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + (cx - mx) * ps, my); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + (my - cy) * ps); ctx.stroke(); if (ps >= 1) txt(ctx, 'sin x', cx + (c >= 0 ? -14 : 14), (cy + my) / 2 + 6, '#86e3ad', 'italic 700 ' + fs + 'px ' + MATHF, c >= 0 ? 'right' : 'left'); }
    if (pt > 0 && Math.abs(c) > .08) { var ty = cy - R * s / c; if (Math.abs(ty - cy) < R * 1.35) { ctx.strokeStyle = 'rgba(255,122,89,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + R, cy - R * 1.35); ctx.lineTo(cx + R, cy + R * 1.35); ctx.stroke();
      ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R, ty); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + R, cy); ctx.lineTo(cx + R, cy + (ty - cy) * pt); ctx.stroke();
      if (pt >= 1) txt(ctx, 'tan x', cx + R + 10, (cy + ty) / 2 + 6, '#ff7a59', 'italic 700 ' + fs + 'px ' + MATHF); } }
    if (p > .12) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx, my, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(mx, my, 5, 0, 7); ctx.fill(); txt(ctx, 'M', mx + (c >= 0 ? 12 : -26), my - 10, '#fff', 'italic 700 ' + (fs + 2) + 'px ' + MATHF); }
    var rows = [], exv = trigEx(x);
    if (sym && p > .74) { var x2 = sym[0](x), q2 = Q(p, .74, .86), c2 = Math.cos(x2), s2 = Math.sin(x2), m2x = cx + R * c2, m2y = cy - R * s2;
      ctx.globalAlpha = q2; ctx.setLineDash([5, 6]); ctx.strokeStyle = '#d7b3ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(m2x, m2y); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#d7b3ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(m2x, m2y); ctx.stroke(); ctx.fillStyle = '#d7b3ff'; ctx.beginPath(); ctx.arc(m2x, m2y, 8, 0, 7); ctx.fill();
      txt(ctx, 'M′', m2x + (c2 >= 0 ? 12 : -30), m2y - 10, '#d7b3ff', 'italic 700 ' + (fs + 2) + 'px ' + MATHF); ctx.globalAlpha = 1; }
    ctx.restore();
    rows.push(['x = ' + (exv ? exv[3] : fmtN(x, 3)) + '  (' + fmtN(x * 180 / Math.PI, 0) + '°)', '#ffd36b']); if (sym && p > .74) rows.push(['M′ : angle ' + sym[1], '#d7b3ff']);
    if (pc >= 1) rows.push(['cos x = ' + (exv ? exv[0] : fmtN(Math.cos(x), 3)), '#8fd0ff']); if (ps >= 1) rows.push(['sin x = ' + (exv ? exv[1] : fmtN(Math.sin(x), 3)), '#86e3ad']);
    if (pt >= 1) rows.push(['tan x = ' + (exv ? exv[2] : (Math.abs(Math.cos(x)) < 1e-6 ? '∄' : fmtN(Math.tan(x), 3))), '#ff7a59']);
    if (sym && p > .84) sym[2].forEach(function (t) { rows.push([t, '#d7b3ff']); });
    chips(ctx, L.side, rows, Math.round(fs * .92));
    return sym ? 'Les points M et M′ sont symétriques : on lit directement ' + sym[2][0] + ' et ' + sym[2][1] + '.' : 'cos x et sin x sont les coordonnées de M ; on a toujours cos²x + sin²x = 1.';
  }
  function visTangente(ctx, b, V, ph) {
    var ex = String(V.s('f|fonction', 'x^3-3x')).replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i, ''), f; try { f = compile(ex); } catch (e) { return ''; }
    var A = V.n('a|xmin', -3), B = V.n('b|xmax', 3), x0 = V.n('x0', (A + B) / 2 + (B - A) * .17); if (!(B > A)) { A = -3; B = 3; }
    function d(x) { var h = 1e-4 * Math.max(1, Math.abs(x)); return (f(x + h) - f(x - h)) / (2 * h); }
    var N = 220, ys = []; for (var i = 0; i <= N; i++) { var v = f(A + (B - A) * i / N); if (isFinite(v)) ys.push(v); } ys.sort(function (u, w) { return u - w; }); if (!ys.length) return '';
    var lo = ys[Math.floor(ys.length * .02)], hi = ys[Math.ceil(ys.length * .98) - 1]; if (!(hi > lo)) { lo -= 1; hi += 1; } var py = (hi - lo) * .15; lo -= py; hi += py; if (lo > 0) lo = -(hi - lo) * .08; if (hi < 0) hi = (hi - lo) * .08;
    var L = splitBox(b, .66), sc = L.scene, P = 18, X = sc.x + P + 18, Y = sc.y + P, Wd = sc.w - 2 * P - 18, Ht = sc.h - 2 * P, fs = clamp(Math.min(sc.w, sc.h) * .052, 16, 24), p = ph.p;
    function sx(x) { return X + (x - A) / (B - A) * Wd; } function sy(y) { return Y + Ht - (y - lo) / (hi - lo) * Ht; }
    ctx.save(); ctx.beginPath(); ctx.rect(sc.x, sc.y, sc.w, sc.h); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; if (lo <= 0 && hi >= 0) { ctx.beginPath(); ctx.moveTo(X, sy(0)); ctx.lineTo(X + Wd, sy(0)); ctx.stroke(); } if (A <= 0 && B >= 0) { ctx.beginPath(); ctx.moveTo(sx(0), Y); ctx.lineTo(sx(0), Y + Ht); ctx.stroke(); }
    ctx.font = '600 ' + Math.round(fs * .8) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.textAlign = 'center'; var stp = niceStep(B - A); for (var gx = Math.ceil(A / stp) * stp; gx <= B + 1e-9; gx += stp) if (Math.abs(gx) > 1e-9) ctx.fillText(fmtN(gx, 2), sx(gx), clamp(sy(0) + 18, Y + 12, Y + Ht));
    var pd = Q(p, 0, .3), sweep = Q(p, .3, .66), xs = A + (B - A) * easeIO(sweep), xEnd = p < .66 ? xs : B + (x0 - B) * easeIO(Q(p, .66, .76));
    var upto = Math.floor(N * pd), colored = p > .3 ? (p < .66 ? xs : B) : A - 1;
    for (var k = 1; k <= upto; k++) { var xa = A + (B - A) * (k - 1) / N, xb = A + (B - A) * k / N, ya = f(xa), yb = f(xb); if (!isFinite(ya) || !isFinite(yb) || Math.abs(sy(ya) - sy(yb)) > Ht) continue;
      var col = ph.acc; if (xb <= colored) col = d((xa + xb) / 2) > 1e-6 ? '#4ade80' : d((xa + xb) / 2) < -1e-6 ? '#ff6b6b' : '#ffd36b';
      ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx(xa), sy(ya)); ctx.lineTo(sx(xb), sy(yb)); ctx.stroke(); }
    var rows = [['f(x) = ' + ex.replace(/\*/g, '·'), ph.acc]];
    if (p > .3) { var xt = xEnd, yt = f(xt), m = d(xt); if (isFinite(yt)) {
      var span = (B - A) * .28; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.globalAlpha = .9; ctx.beginPath(); ctx.moveTo(sx(xt - span), sy(yt - m * span)); ctx.lineTo(sx(xt + span), sy(yt + m * span)); ctx.stroke(); ctx.globalAlpha = 1;
      if (p > .76) { var u = (B - A) * .12; ctx.setLineDash([5, 5]); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx(xt), sy(yt)); ctx.lineTo(sx(xt + u), sy(yt)); ctx.lineTo(sx(xt + u), sy(yt + m * u)); ctx.stroke(); ctx.setLineDash([]);
        var rightSide = sx(xt + u) + 150 < sc.x + sc.w; txt(ctx, 'pente = f′(x₀)', rightSide ? sx(xt + u) + 8 : sx(xt) - 8, rightSide ? (sy(yt) + sy(yt + m * u)) / 2 + 5 : sy(yt) - 14, '#ffd36b', '700 ' + Math.round(fs * .85) + 'px ' + SANS, rightSide ? 'left' : 'right'); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx(xt), sy(yt), 8, 0, 7); ctx.fill();
      rows.push(['x = ' + fmtN(xt, 2), '#fff']); rows.push(["f′(x) = " + fmtN(m, 2) + (m > 1e-3 ? '  > 0  ↗' : m < -1e-3 ? '  < 0  ↘' : '  = 0  →'), m > 1e-3 ? '#4ade80' : m < -1e-3 ? '#ff6b6b' : '#ffd36b']);
      if (p > .78) { var y0 = f(x0), m0 = d(x0), bb = y0 - m0 * x0; rows.push(['T : y = ' + fmtN(m0, 2) + 'x ' + (bb >= 0 ? '+ ' : '− ') + fmtN(Math.abs(bb), 2), '#ffd36b']); } } }
    ctx.restore(); chips(ctx, L.side, rows, Math.round(fs * .95));
    return 'Quand f′(x) > 0 la courbe monte (vert), quand f′(x) < 0 elle descend (rouge) : le signe de la dérivée donne les variations.';
  }
  function visSuite(ctx, b, V, ph) {
    var ex = String(V.s('f|fonction', 'sqrt(2+x)')).replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i, ''), f; try { f = compile(ex); } catch (e) { return ''; }
    var u0 = V.n('u0', 0), n = Math.round(clamp(V.n('n', 7), 2, 14)), terms = [u0]; for (var i = 0; i < n; i++) { var v = f(terms[i]); if (!isFinite(v)) break; terms.push(v); }
    var mn = Math.min.apply(null, terms), mx = Math.max.apply(null, terms), A = V.n('a|xmin', Math.floor(Math.min(mn, 0) - (mx - mn) * .25 - .5)), B = V.n('b|xmax', Math.ceil(mx + (mx - mn) * .35 + .5));
    var L = splitBox(b, .66), sc = L.scene, S = Math.min(sc.w, sc.h), P = 22, X = sc.x + (sc.w - S) / 2 + P, Y = sc.y + (sc.h - S) / 2 + P, Wd = S - 2 * P, fs = clamp(S * .052, 16, 24), p = ph.p;
    function sx(x) { return X + (x - A) / (B - A) * Wd; } function sy(y) { return Y + Wd - (y - A) / (B - A) * Wd; }
    ctx.save(); ctx.beginPath(); ctx.rect(sc.x, sc.y, sc.w, sc.h); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; if (A <= 0 && B >= 0) { ctx.beginPath(); ctx.moveTo(X, sy(0)); ctx.lineTo(X + Wd, sy(0)); ctx.moveTo(sx(0), Y); ctx.lineTo(sx(0), Y + Wd); ctx.stroke(); }
    var pd = Q(p, 0, .22); ctx.setLineDash([7, 7]); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(sx(A), sy(A)); ctx.lineTo(sx(A + (B - A) * pd), sy(A + (B - A) * pd)); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, 'y = x', sx(B) - 8, sy(B) + 22, 'rgba(255,255,255,.6)', 'italic 600 ' + fs + 'px ' + MATHF, 'right');
    ctx.strokeStyle = ph.acc; ctx.lineWidth = 4.5; ctx.beginPath(); var pen = false; for (var k = 0; k <= 200 * pd; k++) { var xx = A + (B - A) * k / 200, yy = f(xx); if (!isFinite(yy) || yy < A - (B - A) || yy > B + (B - A)) { pen = false; continue; } if (!pen) { ctx.moveTo(sx(xx), sy(yy)); pen = true; } else ctx.lineTo(sx(xx), sy(yy)); } ctx.stroke();
    var steps = Q(p, .22, .78) * (terms.length - 1), full = Math.floor(steps), frac = steps - full;
    ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(sx(terms[0]), sy(0));
    for (var j = 0; j < Math.min(full + 1, terms.length - 1); j++) { var a0 = terms[j], a1 = terms[j + 1], fr = j < full ? 1 : frac;
      if (fr <= .5) { ctx.lineTo(sx(a0), sy((j ? a0 : 0) + ((a1) - (j ? a0 : 0)) * fr * 2)); } else { ctx.lineTo(sx(a0), sy(a1)); ctx.lineTo(sx(a0 + (a1 - a0) * (fr - .5) * 2), sy(a1)); } } ctx.stroke();
    for (var q = 0; q <= Math.min(full, terms.length - 1); q++) { ctx.fillStyle = q ? '#86e3ad' : '#ff7a59'; ctx.beginPath(); ctx.arc(sx(terms[q]), sy(0), q ? 5 : 8, 0, 7); ctx.fill();
      if (q < 2) txt(ctx, 'u' + '₀₁'[q], sx(terms[q]), sy(0) + 24, q ? '#86e3ad' : '#ff7a59', 'italic 700 ' + Math.round(fs * .85) + 'px ' + MATHF, 'center'); }
    var last = terms[terms.length - 1], fix = Math.abs(f(last) - last) < 1e-2 * Math.max(1, Math.abs(last));
    if (p > .8 && fix) { ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(sx(last), sy(last), 9 + Math.sin(ph.time * 5) * 2, 0, 7); ctx.fill(); txt(ctx, 'ℓ ≈ ' + fmtN(last, 3), sx(last) + 12, sy(last) - 12, '#ffd36b', '700 ' + fs + 'px ' + SANS); }
    ctx.restore();
    var rows = [['u(n+1) = f(u(n))', ph.acc], ['f(x) = ' + ex.replace(/\*/g, '·'), ph.acc]]; terms.slice(0, Math.min(full + 1, 6)).forEach(function (t, i) { rows.push(['u' + String(i).replace(/\d/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'[c]; }) + ' = ' + fmtN(t, 3), '#86e3ad']); });
    chips(ctx, L.side, rows, Math.round(fs * .9));
    return fix ? 'La suite se rapproche du point fixe ℓ, solution de f(ℓ) = ℓ (intersection de la courbe et de y = x).' : 'Chaque terme se lit sur la courbe puis se reporte sur l’axe grâce à la droite y = x.';
  }
  function vecOf(s, d) { var m = String(s || '').match(/(-?\d+(?:[.,]\d+)?)\s*[;,]\s*(-?\d+(?:[.,]\d+)?)/); return m ? [parseFloat(m[1].replace(',', '.')), parseFloat(m[2].replace(',', '.'))] : d; }
  function visVecteurs(ctx, b, V, ph) {
    var u = vecOf(V.s('u', ''), [4, 1]), v = vecOf(V.s('v', ''), [1, 3]), op = /scal|produit|proj/.test(deacc(V.s('op|operation', V.raw))) ? 'scal' : 'somme', p = ph.p;
    var L = splitBox(b, .64), sc = L.scene, xs = [0, u[0], v[0], u[0] + v[0]], ys = [0, u[1], v[1], u[1] + v[1]], A = Math.min.apply(null, xs) - 1, B = Math.max.apply(null, xs) + 1, C = Math.min.apply(null, ys) - 1, D = Math.max.apply(null, ys) + 1;
    var k = Math.min((sc.w - 40) / (B - A), (sc.h - 40) / (D - C)), ox = sc.x + (sc.w - (B - A) * k) / 2 - A * k, oy = sc.y + (sc.h + (D - C) * k) / 2 + C * k, fs = clamp(Math.min(sc.w, sc.h) * .052, 16, 24);
    function X(x) { return ox + x * k; } function Y(y) { return oy - y * k; }
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; for (var gx = Math.ceil(A); gx <= B; gx++) { ctx.beginPath(); ctx.moveTo(X(gx), Y(C)); ctx.lineTo(X(gx), Y(D)); ctx.stroke(); } for (var gy = Math.ceil(C); gy <= D; gy++) { ctx.beginPath(); ctx.moveTo(X(A), Y(gy)); ctx.lineTo(X(B), Y(gy)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(A), Y(0)); ctx.lineTo(X(B), Y(0)); ctx.moveTo(X(0), Y(C)); ctx.lineTo(X(0), Y(D)); ctx.stroke(); ctx.restore();
    var pu = Q(p, .04, .2), pv = Q(p, .2, .36), lw = 4.5, rows = [['u⃗ (' + fmtN(u[0]) + ' ; ' + fmtN(u[1]) + ')', '#8fd0ff'], ['v⃗ (' + fmtN(v[0]) + ' ; ' + fmtN(v[1]) + ')', '#86e3ad']];
    if (pu > 0) arrow(ctx, X(0), Y(0), X(u[0] * pu), Y(u[1] * pu), '#8fd0ff', lw, pu >= 1 ? 'u⃗' : '', fs + 2);
    if (pv > 0 && !(op === 'somme' && p > .42)) arrow(ctx, X(0), Y(0), X(v[0] * pv), Y(v[1] * pv), '#86e3ad', lw, pv >= 1 ? 'v⃗' : '', fs + 2);
    if (op === 'somme') {
      var t = easeIO(Q(p, .4, .56)); if (p > .4) { ctx.globalAlpha = .35; arrow(ctx, X(0), Y(0), X(v[0]), Y(v[1]), '#86e3ad', 2.5); ctx.globalAlpha = 1; arrow(ctx, X(u[0] * t), Y(u[1] * t), X(u[0] * t + v[0]), Y(u[1] * t + v[1]), '#86e3ad', lw, 'v⃗', fs + 2); }
      var ps = Q(p, .58, .72); if (ps > 0) { arrow(ctx, X(0), Y(0), X((u[0] + v[0]) * ps), Y((u[1] + v[1]) * ps), '#ffd36b', lw + 1, '', fs + 2); if (ps >= 1) { var sxm = X((u[0] + v[0]) / 2), sym2 = Y((u[1] + v[1]) / 2), sl = Math.hypot(u[0] + v[0], u[1] + v[1]); txt(ctx, 'u⃗ + v⃗', sxm - (u[1] + v[1]) / sl * 30, sym2 - (u[0] + v[0]) / sl * 30, '#ffd36b', 'italic 800 ' + (fs + 2) + 'px ' + MATHF, 'center'); }
        ctx.save(); ctx.globalAlpha = ps * .45; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(u[0]), Y(u[1])); ctx.lineTo(X(u[0] + v[0]), Y(u[1] + v[1])); ctx.lineTo(X(v[0]), Y(v[1])); ctx.stroke(); ctx.restore();
        rows.push(['u⃗ + v⃗ (' + fmtN(u[0] + v[0]) + ' ; ' + fmtN(u[1] + v[1]) + ')', '#ffd36b']); }
      chips(ctx, L.side, rows, Math.round(fs * .92)); return 'Relation de Chasles : on place v⃗ au bout de u⃗ ; la somme a pour coordonnées la somme des coordonnées.';
    }
    var nu = Math.hypot(u[0], u[1]), dot = u[0] * v[0] + u[1] * v[1], tp = dot / (nu * nu), hx = u[0] * tp, hy = u[1] * tp, pp = Q(p, .4, .56);
    if (pp > 0) { ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(v[0]), Y(v[1])); ctx.lineTo(X(v[0] + (hx - v[0]) * pp), Y(v[1] + (hy - v[1]) * pp)); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha = Q(p, .56, .64); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(hx), Y(hy)); ctx.stroke(); txt(ctx, 'H', X(hx) + 8, Y(hy) + 22, '#ffd36b', 'italic 700 ' + fs + 'px ' + MATHF); ctx.restore();
      var an = Math.atan2(u[1], u[0]), av = Math.atan2(v[1], v[0]); ctx.save(); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(0), Y(0), 34, -an, -av, av > an); ctx.stroke(); ctx.restore(); }
    if (p > .6) { rows.push(['u⃗·v⃗ = xx′ + yy′ = ' + fmtN(dot), '#ffd36b']); rows.push(['= ‖u⃗‖ × OH' + (dot < 0 ? ' × (−1)' : '') + ' = ' + fmtN(nu, 2) + ' × ' + fmtN(Math.abs(dot) / nu, 2), '#ffd36b']); rows.push(['angle = ' + fmtN(Math.acos(clamp(dot / (nu * Math.hypot(v[0], v[1])), -1, 1)) * 180 / Math.PI, 1) + '°', '#fff']); }
    chips(ctx, L.side, rows, Math.round(fs * .88));
    return 'Le produit scalaire u⃗·v⃗ = ‖u⃗‖ × OH : il mesure la projection de v⃗ sur u⃗ (nul si les vecteurs sont orthogonaux).';
  }

  /* ---------- PHYSIQUE ---------- */
  function visChute(ctx, b, V, ph) {
    var h = clamp(V.n('h|hauteur', 5), .2, 500), m = V.n('m|masse', .2), kf = clamp(V.n('frottement|f', 0), 0, .6), obj = V.s('objet', 'pomme'), p = ph.p, g = GRAV * (1 - kf);
    var Tf = Math.sqrt(2 * h / g), L = splitBox(b, .52), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24);
    var top = sc.y + (/pomme/.test(deacc(obj)) ? 70 : 34), bot = sc.y + sc.h - 26, k = (bot - top) / h, ax = sc.x + 44, ox = sc.x + sc.w * .58;
    var tau = Tf * Q(p, M0, M1), z = Math.max(0, h - .5 * g * tau * tau), v = g * tau;
    ctx.save(); ground(ctx, sc.x + 8, sc.x + sc.w - 8, bot);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ax, bot); ctx.lineTo(ax, top - 10); ctx.stroke(); arrow(ctx, ax, bot, ax, top - 18, 'rgba(255,255,255,.6)', 1.6);
    txt(ctx, 'z (m)', ax + 8, top - 6, 'rgba(255,255,255,.7)', '600 ' + Math.round(fs * .8) + 'px ' + SANS); var st = niceStep(h); ctx.font = '600 ' + Math.round(fs * .75) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.textAlign = 'right';
    for (var zz = 0; zz <= h + 1e-9; zz += st) { ctx.fillText(fmtN(zz, 1), ax - 6, bot - zz * k + 5); ctx.fillRect(ax - 3, bot - zz * k, 6, 1.5); }
    if (/pomme/.test(deacc(obj))) { ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sc.x + sc.w - 4, top - 30); ctx.quadraticCurveTo(ox + 40, top - 26, ox - 10, top - 4); ctx.stroke();
      ctx.fillStyle = 'rgba(102,187,106,.75)'; [[ox + 30, top - 30, 22], [ox + 70, top - 36, 26], [ox + 4, top - 22, 16]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill(); }); }
    /* chronophotographie : positions à intervalles de temps égaux */
    var nS = 7; for (var i = 1; i < nS; i++) { var ti = Tf * i / nS; if (ti > tau) break; var zi = h - .5 * g * ti * ti; ctx.globalAlpha = .35; body(ctx, obj, ox, bot - zi * k - 12, 11); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(ox + 20, bot - zi * k - 12, 14, 1.5); }
    var y = bot - z * k - 14; body(ctx, obj, ox, y, 14);
    var vmax = Math.sqrt(2 * g * h); if (p > M0 && z > 0 && v > vmax * .04) arrow(ctx, ox + 30, y, ox + 30, y + 95 * v / vmax, '#ff7a59', 3.5, 'v⃗', fs);
    if (z > 0) arrow(ctx, ox - 30, y, ox - 30, y + 50, '#8fd0ff', 3.5, 'P⃗', fs);   /* le poids est constant pendant toute la chute */
    if (p > M0 + .05) txt(ctx, 'une image toutes les ' + fmtN(Tf / 7, 2) + ' s', sc.x + sc.w - 8, bot - 10, 'rgba(255,255,255,.6)', '600 ' + Math.round(fs * .72) + 'px ' + SANS, 'right');
    ctx.restore();
    var Em0 = m * GRAV * h, Ep = m * GRAV * z, Ec = .5 * m * v * v, Qh = Em0 - Ep - Ec, sp = sideParts(L.side);
    chips(ctx, sp.a, [['t = ' + fmtN(tau, 2) + ' s', '#fff'], ['z = ' + fmtN(z, 2) + ' m', '#8fd0ff'], ['v = ' + fmtN(v, 1) + ' m/s  (' + fmtN(v * 3.6, 0) + ' km/h)', '#ff7a59'], ['m = ' + fmtN(m, 2) + ' kg', 'rgba(255,255,255,.7)']], Math.round(fs * .88));
    var it = [{ l: 'Epp', v: Ep, c: '#8fd0ff' }, { l: 'Ec', v: Ec, c: '#ff7a59' }]; if (kf > 0) it.push({ l: 'Q', v: Math.max(0, Qh), c: '#ffb27c' }); it.push({ l: 'Em', v: Ep + Ec, c: '#ffd36b' });
    bars(ctx, sp.b, it, Em0, Math.round(fs * .9), 'Énergies (J)');
    return kf > 0 ? 'Avec les frottements, l’énergie mécanique diminue : une partie devient de la chaleur Q.' : 'Sans frottement, Em = Ec + Epp reste constante : l’énergie potentielle se transforme en énergie cinétique (v = √(2gh) = ' + fmtN(Math.sqrt(2 * GRAV * h), 1) + ' m/s au sol).';
  }
  function visProjectile(ctx, b, V, ph) {
    var v0 = clamp(V.n('v0|vitesse', 8), .5, 200), al = degOf(V.s('angle|alpha', ''), 50) * Math.PI / 180, h0 = Math.max(0, V.n('h0|hauteur', 2)), obj = V.s('objet', 'basket'), p = ph.p;
    var vx = v0 * Math.cos(al), vy0 = v0 * Math.sin(al), Tf = (vy0 + Math.sqrt(vy0 * vy0 + 2 * GRAV * h0)) / GRAV, R = vx * Tf, hm = h0 + vy0 * vy0 / (2 * GRAV), ts = vy0 / GRAV;
    var L = splitBox(b, .62), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), P = 30, k = Math.min((sc.w - 2 * P) / (R * 1.08), (sc.h - 2 * P - 10) / (hm * 1.18)), ox = sc.x + P, oy = sc.y + sc.h - P;
    function X(x) { return ox + x * k; } function Y(y) { return oy - y * k; }
    var tau = Tf * Q(p, M0, M1), x = vx * tau, y = h0 + vy0 * tau - .5 * GRAV * tau * tau, vy = vy0 - GRAV * tau;
    ctx.save(); ground(ctx, sc.x + 6, sc.x + sc.w - 6, oy);
    ctx.font = '600 ' + Math.round(fs * .7) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.textAlign = 'center'; var stx = niceStep(R * 1.08); for (var gx = stx; gx <= R * 1.08; gx += stx) { ctx.fillRect(X(gx) - .75, oy - 4, 1.5, 8); ctx.fillText(fmtN(gx, 1), X(gx), oy + 20); }
    txt(ctx, 'x (m)', sc.x + sc.w - 10, oy + 20, 'rgba(255,255,255,.6)', '600 ' + Math.round(fs * .72) + 'px ' + SANS, 'right');
    arrow(ctx, sc.x + sc.w - 30, sc.y + 14, sc.x + sc.w - 30, sc.y + 60, 'rgba(255,255,255,.75)', 2.5, 'g⃗', Math.round(fs * .9));
    /* panier de basket (3,05 m) si la balle le traverse en redescendant */
    var hoopX = null, HH = 3.05; if (/basket/.test(deacc(obj)) && hm > HH + .05) { var dsc = vy0 * vy0 - 2 * GRAV * (HH - h0); if (dsc >= 0) { var tH = (vy0 + Math.sqrt(dsc)) / GRAV; hoopX = vx * tH; } }
    if (hoopX != null) { var hx0 = X(hoopX), hy0 = Y(HH), hw = Math.max(16, .45 * k); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx0 + hw + 6, hy0 - 70); ctx.lineTo(hx0 + hw + 6, hy0 + 10); ctx.stroke();
      ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx0 - hw, hy0); ctx.lineTo(hx0 + hw, hy0); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5;
      for (var nk = 0; nk <= 4; nk++) { ctx.beginPath(); ctx.moveTo(hx0 - hw + nk * hw / 2, hy0); ctx.lineTo(hx0 - hw * .55 + nk * hw * .28, hy0 + 26); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(hx0 + hw + 6, hy0 + 10); ctx.lineTo(hx0 + hw + 6, oy); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, '3,05 m', hx0 + hw + 12, (hy0 + oy) / 2, 'rgba(255,255,255,.7)', '600 ' + Math.round(fs * .72) + 'px ' + SANS); }
    if (h0 > 0) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(X(0), oy); ctx.lineTo(X(0), Y(h0)); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'h₀ = ' + fmtN(h0, 1) + ' m', X(0) + 8, (oy + Y(h0)) / 2, 'rgba(255,255,255,.7)', '600 ' + Math.round(fs * .78) + 'px ' + SANS); }
    ctx.strokeStyle = 'rgba(255,211,107,.35)'; ctx.setLineDash([3, 7]); ctx.lineWidth = 2; ctx.beginPath(); for (var i = 0; i <= 80; i++) { var tt = Tf * i / 80, px = X(vx * tt), py = Y(h0 + vy0 * tt - .5 * GRAV * tt * tt); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); if (tt > tau) break; } ctx.stroke(); ctx.setLineDash([]);
    var nS = 10; for (var j = 1; j < nS; j++) { var tj = Tf * j / nS; if (tj > tau) break; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(X(vx * tj), Y(h0 + vy0 * tj - .5 * GRAV * tj * tj), 4, 0, 7); ctx.fill(); }
    if (p > M1) { ctx.setLineDash([5, 5]); ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(vx * ts), Y(hm)); ctx.lineTo(X(vx * ts), oy); ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'sommet : vy = 0', X(vx * ts), Y(hm) - 14, '#86e3ad', '700 ' + Math.round(fs * .85) + 'px ' + SANS, 'center'); txt(ctx, 'portée ' + fmtN(R, 1) + ' m', X(R) - 22, oy - 12, '#ffd36b', '700 ' + Math.round(fs * .85) + 'px ' + SANS, 'right'); }
    body(ctx, obj, X(x), Y(y), 13);
    if (p >= M0 * .5 && p < M1) { var s = 62 / v0; arrow(ctx, X(x), Y(y), X(x) + vx * s, Y(y), '#8fd0ff', 3, 'vx', Math.round(fs * .85)); arrow(ctx, X(x), Y(y), X(x), Y(y) - vy * s, '#86e3ad', 3, 'vy', Math.round(fs * .85)); arrow(ctx, X(x), Y(y), X(x) + vx * s, Y(y) - vy * s, '#ff7a59', 3.5, 'v⃗', fs); }
    ctx.restore();
    var inH = hoopX != null && tau * vx >= hoopX; if (inH && p < M1 + .1) txt(ctx, 'PANIER !', X(hoopX), Y(HH) - 30, '#ffd36b', '900 ' + (fs + 4) + 'px ' + SANS, 'center');
    chips(ctx, L.side, [['v₀ = ' + fmtN(v0, 1) + ' m/s · α = ' + fmtN(al * 180 / Math.PI, 0) + '°', '#fff'], ['t = ' + fmtN(tau, 2) + ' s', '#fff'], ['vx = ' + fmtN(vx, 2) + ' m/s (constante)', '#8fd0ff'], ['vy = ' + fmtN(vy, 2) + ' m/s', '#86e3ad'], ['x = ' + fmtN(x, 2) + ' m · y = ' + fmtN(y, 2) + ' m', '#ffd36b'], p > M1 ? ['hauteur max = ' + fmtN(hm, 2) + ' m', '#86e3ad'] : null, p > M1 + .04 ? ['y = −g x² / (2 v₀² cos²α) + x tan α' + (h0 ? ' + h₀' : ''), '#ffd36b'] : null], Math.round(fs * .82));
    return 'La vitesse horizontale vx reste constante, seule vy change sous l’effet du poids : la trajectoire est une parabole.';
  }
  function visPlan(ctx, b, V, ph) {
    var al = degOf(V.s('angle|alpha', ''), 20) * Math.PI / 180, m = V.n('m|masse', 70), d = V.n('d|distance|l', 40), f = Math.max(0, V.n('f|frottement', 0)), obj = deacc(V.s('objet', 'skieur')), p = ph.p;
    var drive = m * GRAV * Math.sin(al) - f, moves = drive > 0, acc = moves ? drive / m : 0, Tf = moves ? Math.sqrt(2 * d / acc) : 1;
    var L = splitBox(b, .58), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24);
    var x0 = sc.x + 20, yb = sc.y + sc.h - 44, len = Math.min((sc.w - 40) / Math.cos(al), (sc.h - 60) / Math.sin(al)), xt = x0, yt = yb - len * Math.sin(al), xe = x0 + len * Math.cos(al);
    var tau = moves ? Tf * Q(p, .3, M1 + .04) : 0, s = .5 * acc * tau * tau, v = acc * tau, fr = .05 + .86 * s / d;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.beginPath(); ctx.moveTo(xt, yt); ctx.lineTo(xe, yb); ctx.lineTo(x0, yb); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = /ski/.test(obj) ? '#e3f2fd' : 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(xt, yt); ctx.lineTo(xe, yb); ctx.stroke(); ground(ctx, sc.x + 4, sc.x + sc.w - 4, yb);
    ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xe, yb, 46, Math.PI, Math.PI + al); ctx.stroke(); txt(ctx, 'α = ' + fmtN(al * 180 / Math.PI, 0) + '°', xe - 62, yb - 12, '#ffd36b', '700 ' + Math.round(fs * .85) + 'px ' + SANS, 'right');
    var bx = xt + (xe - xt) * fr, by = yt + (yb - yt) * fr, ux = Math.cos(al), uy = Math.sin(al), nx = uy, ny = -ux; /* n : normale sortante (vers le haut) */
    ctx.save(); ctx.translate(bx, by); ctx.rotate(al);
    if (/ski/.test(obj)) { ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-26, -3); ctx.lineTo(30, -3); ctx.quadraticCurveTo(36, -3, 36, -10); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(2, -22); ctx.lineTo(-8, -38); ctx.moveTo(8, -5); ctx.lineTo(10, -22); ctx.stroke(); ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-6, -36); ctx.lineTo(8, -56); ctx.stroke();
      ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(11, -64, 8, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -46); ctx.lineTo(-20, -6); ctx.stroke(); }
    else { ctx.fillStyle = '#c58b4f'; rr(ctx, -24, -40, 48, 40, 5); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,10,.6)'; ctx.lineWidth = 2; rr(ctx, -24, -40, 48, 40, 5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(24, -20); ctx.stroke(); }
    ctx.restore();
    var gx = bx + nx * 26, gy = by + ny * 26, sF = Math.min(70, sc.h * .2) / (m * GRAV), pf1 = Q(p, .12, .18), pf2 = Q(p, .18, .24), pf3 = Q(p, .24, .3);
    if (pf1 > 0) { ctx.globalAlpha = pf1; arrow(ctx, gx, gy, gx, gy + m * GRAV * sF, '#8fd0ff', 3.5, 'P⃗', fs); }
    if (pf2 > 0) { ctx.globalAlpha = pf2; var Rn = m * GRAV * Math.cos(al) * sF; arrow(ctx, gx, gy, gx + nx * Rn, gy + ny * Rn, '#86e3ad', 3.5, 'R⃗', fs); }
    if (pf3 > 0 && f > 0) { ctx.globalAlpha = pf3; var fl = Math.max(18, f * sF); arrow(ctx, gx, gy, gx - ux * fl, gy - uy * fl, '#ff6b6b', 3.5, 'f⃗', fs); }
    /* décomposition du poids : la composante le long de la pente fait avancer, l'autre est compensée par R */
    var pc = Q(p, .3, .4); if (pc > 0) { var Pt = m * GRAV * Math.sin(al) * sF, Pn = m * GRAV * Math.cos(al) * sF; ctx.globalAlpha = pc * (p > M1 ? .5 : .9); ctx.save(); ctx.setLineDash([5, 4]);
      arrow(ctx, gx, gy, gx + ux * Pt, gy + uy * Pt, '#8fd0ff', 2.2, p < .55 ? 'P sin α' : '', Math.round(fs * .75)); arrow(ctx, gx, gy, gx - nx * Pn, gy - ny * Pn, '#8fd0ff', 2.2, '', fs); ctx.restore(); }
    ctx.globalAlpha = 1; if (moves && v > .3) { var vl = 26 + 70 * v / Math.sqrt(2 * acc * d); arrow(ctx, bx + nx * 70, by + ny * 70, bx + nx * 70 + ux * vl, by + ny * 70 + uy * vl, '#ff7a59', 3.5, 'v⃗', fs); }
    ctx.globalAlpha = 1; ctx.restore();
    var WP = m * GRAV * s * Math.sin(al), Wf = -f * s, dEc = .5 * m * v * v, sp = sideParts(L.side);
    chips(ctx, sp.a, [['m = ' + fmtN(m, 0) + ' kg · d = ' + fmtN(d, 0) + ' m', '#fff'], ['distance parcourue : ' + fmtN(s, 1) + ' m', '#fff'], ['v = ' + fmtN(v, 1) + ' m/s (' + fmtN(v * 3.6, 0) + ' km/h)', '#ff7a59'], ['W(P⃗) = m·g·ℓ·sin α', '#8fd0ff'], f > 0 ? ['W(f⃗) = −f·ℓ', '#ff6b6b'] : ['W(R⃗) = 0 (R⃗ ⊥ déplacement)', '#86e3ad']], Math.round(fs * .84));
    var wmax = m * GRAV * d * Math.sin(al), it = [{ l: 'W(P)', v: WP, c: '#8fd0ff', txt: fmtN(WP / 1000, 1) + ' kJ' }]; if (f > 0) it.push({ l: 'W(f)', v: -Wf, c: '#ff6b6b', txt: '−' + fmtN(-Wf / 1000, 1) + ' kJ' }); it.push({ l: 'ΔEc', v: dEc, c: '#ffd36b', txt: fmtN(dEc / 1000, 1) + ' kJ' });
    bars(ctx, sp.b, it, wmax, Math.round(fs * .9), 'Travaux et énergie');
    if (!moves) return 'Ici f ≥ m·g·sin α : la force de frottement compense la composante du poids, le corps reste immobile.';
    return 'Théorème de l’énergie cinétique : ΔEc = W(P⃗) + W(R⃗) + W(f⃗)' + (f > 0 ? ' — les frottements « freinent » en retirant de l’énergie.' : ' ; R⃗ ne travaille pas car elle est perpendiculaire au déplacement.');
  }
  function visPendule(ctx, b, V, ph) {
    var Lr = clamp(V.n('l|longueur', 2), .2, 30), th0 = degOf(V.s('angle|theta', ''), 35) * Math.PI / 180, m = V.n('m|masse', 20), obj = deacc(V.s('objet', '')), p = ph.p;
    var T0 = 2 * Math.PI * Math.sqrt(Lr / GRAV), slow = T0 < .9 ? .9 / T0 : T0 > 3.2 ? 3.2 / T0 : 1, tau = Math.max(0, ph.t - ph.T * M0) / slow, th = p < M0 ? th0 * ease(p / M0) : th0 * Math.cos(2 * Math.PI * tau / T0);
    var L = splitBox(b, .56), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), px = sc.x + sc.w / 2, py = sc.y + 26, Lp = Math.min(sc.h - 70, sc.w / (2 * Math.sin(Math.max(th0, .3))) - 30);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px - 80, py); ctx.lineTo(px + 80, py); ctx.stroke();
    ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + Lp + 20); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,211,107,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, Lp, Math.PI / 2 - th0, Math.PI / 2 + th0); ctx.stroke();
    var bx = px + Lp * Math.sin(th), by = py + Lp * Math.cos(th), hz = Lr * (1 - Math.cos(th)), yLow = py + Lp;
    if (/balan/.test(obj)) { ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px - 4, py); ctx.lineTo(bx - 16 * Math.cos(th), by + 16 * Math.sin(th)); ctx.moveTo(px + 4, py); ctx.lineTo(bx + 16 * Math.cos(th), by - 16 * Math.sin(th)); ctx.stroke();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-th); ctx.fillStyle = '#8d6e63'; rr(ctx, -22, -4, 44, 9, 3); ctx.fill(); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(0, -36, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -8); ctx.lineTo(14, 4); ctx.stroke(); ctx.restore(); }
    else { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke(); body(ctx, 'bille', bx, by, 16); }
    if (hz > .002 && yLow - by > 10) { ctx.setLineDash([5, 5]); ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(px, by); ctx.stroke(); ctx.setLineDash([]);
      var hx = px + (bx > px ? -22 : 22); arrow(ctx, hx, yLow, hx, by, '#8fd0ff', 2); arrow(ctx, hx, by, hx, yLow, '#8fd0ff', 2); txt(ctx, 'h', hx + (bx > px ? -14 : 8), (by + yLow) / 2 + 6, '#8fd0ff', 'italic 700 ' + fs + 'px ' + MATHF, bx > px ? 'right' : 'left'); }
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px - Lp * .7, yLow); ctx.lineTo(px + Lp * .7, yLow); ctx.stroke();
    if (p >= M0 * .5) { var Tn = m * GRAV * (3 * Math.cos(th) - 2 * Math.cos(th0)), sc2 = 46 / (m * GRAV); arrow(ctx, bx, by, bx, by + m * GRAV * sc2, '#8fd0ff', 3, 'P⃗', Math.round(fs * .9));
      arrow(ctx, bx, by, bx - Math.sin(th) * Tn * sc2, by - Math.cos(th) * Tn * sc2, '#86e3ad', 3, 'T⃗', Math.round(fs * .9)); }
    var w = th0 * 2 * Math.PI / T0, vv = Math.sqrt(Math.max(0, 2 * GRAV * Lr * (Math.cos(th) - Math.cos(th0)))); if (p >= M0) { var dir = -Math.sin(2 * Math.PI * tau / T0) >= 0 ? 1 : -1, sv = vv * 9 * dir; arrow(ctx, bx, by, bx + Math.cos(th) * sv, by - Math.sin(th) * sv, '#ff7a59', 3.2, Math.abs(sv) > 12 ? 'v⃗' : '', fs); }
    ctx.restore();
    var Em = m * GRAV * Lr * (1 - Math.cos(th0)), Ep = m * GRAV * hz, Ec = Math.max(0, Em - Ep), sp = sideParts(L.side);
    chips(ctx, sp.a, [['L = ' + fmtN(Lr, 2) + ' m · θ₀ = ' + fmtN(th0 * 180 / Math.PI, 0) + '°', '#fff'], ['θ = ' + fmtN(th * 180 / Math.PI, 0) + '°', '#ffd36b'], ['v = ' + fmtN(vv, 2) + ' m/s', '#ff7a59'], ['h = L(1 − cos θ) = ' + fmtN(hz, 2) + ' m', '#8fd0ff'], ['T₀ ≈ 2π√(L/g) = ' + fmtN(T0, 2) + ' s', '#86e3ad'], ['vmax = √(2gL(1 − cos θ₀)) = ' + fmtN(Math.sqrt(2 * GRAV * Lr * (1 - Math.cos(th0))), 2) + ' m/s', '#ff7a59']], Math.round(fs * .8));
    bars(ctx, sp.b, [{ l: 'Epp', v: Ep, c: '#8fd0ff' }, { l: 'Ec', v: Ec, c: '#ff7a59' }, { l: 'Em', v: Em, c: '#ffd36b' }], Em, Math.round(fs * .9), 'Énergies (J)');
    return 'Au point le plus bas, l’énergie est toute cinétique (vitesse maximale) ; aux extrémités, toute potentielle (v = 0). Em reste constante.';
  }
  function visRessort(ctx, b, V, ph) {
    var kk = clamp(V.n('k|raideur', 20), .5, 5000), m = clamp(V.n('m|masse', .5), .01, 100), A = clamp(V.n('a|amplitude|xm', .05), .005, 2), p = ph.p;
    var T0 = 2 * Math.PI * Math.sqrt(m / kk), slow = T0 < .9 ? .9 / T0 : T0 > 3.2 ? 3.2 / T0 : 1, tau = Math.max(0, ph.t - ph.T * M0) / slow, x = p < M0 ? A * ease(p / M0) : A * Math.cos(2 * Math.PI * tau / T0);
    var L = splitBox(b, .6), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), h1 = sc.h * .42, wallX = sc.x + 16, floorY = sc.y + h1, eqX = sc.x + sc.w * .5, sx = (sc.w * .3) / A, bxw = 54;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(wallX - 8, sc.y + 10, 8, h1 - 10); ground(ctx, wallX, sc.x + sc.w - 6, floorY);
    var bxx = eqX + x * sx, coils = 13, sy0 = floorY - 24; ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(wallX, sy0); for (var i = 0; i <= coils; i++) { var xx = wallX + 12 + (bxx - bxw / 2 - wallX - 24) * i / coils; ctx.lineTo(xx, sy0 + (i % 2 ? -12 : 12) * (i && i < coils ? 1 : 0)); } ctx.lineTo(bxx - bxw / 2, sy0); ctx.stroke();
    ctx.fillStyle = '#7e57c2'; rr(ctx, bxx - bxw / 2, floorY - 46, bxw, 46, 6); ctx.fill(); txt(ctx, 'm', bxx, floorY - 16, '#fff', 'italic 700 ' + fs + 'px ' + MATHF, 'center');
    ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(eqX, floorY - 64); ctx.lineTo(eqX, floorY + 4); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'O', eqX, floorY - 70, 'rgba(255,255,255,.7)', 'italic 700 ' + Math.round(fs * .9) + 'px ' + MATHF, 'center');
    if (Math.abs(x) > A * .05) arrow(ctx, bxx, floorY - 56, bxx - x * sx * .55, floorY - 56, '#86e3ad', 3, 'F⃗', Math.round(fs * .9));
    /* courbe x(t) tracée en direct */
    var gy = floorY + 30, gh = sc.h - h1 - 40, gx = sc.x + 10, gw = sc.w - 20, span = 2.2 * T0 * slow, now = Math.max(0, ph.t - ph.T * M0);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.stroke();
    txt(ctx, 'x(t)', gx + 6, gy + 14, 'rgba(255,255,255,.7)', 'italic 600 ' + Math.round(fs * .85) + 'px ' + MATHF);
    ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3; ctx.beginPath(); var t0g = Math.max(0, now - span); for (var j = 0; j <= 160; j++) { var tg = t0g + (now - t0g) * j / 160, xv = A * Math.cos(2 * Math.PI * (tg / slow) / T0), X = gx + (tg - t0g) / span * gw, Yy = gy + gh / 2 - xv / A * gh * .42; if (j) ctx.lineTo(X, Yy); else ctx.moveTo(X, Yy); } if (now > 0) ctx.stroke();
    ctx.restore();
    var Em = .5 * kk * A * A, Ep = .5 * kk * x * x, sp = sideParts(L.side);
    chips(ctx, sp.a, [['k = ' + fmtN(kk, 0) + ' N/m · m = ' + fmtN(m, 2) + ' kg', '#fff'], ['x = ' + fmtN(x * 100, 1) + ' cm', '#ffd36b'], ['T₀ = 2π√(m/k) = ' + fmtN(T0, 2) + ' s', '#86e3ad']], Math.round(fs * .86));
    bars(ctx, sp.b, [{ l: 'Epe', v: Ep, c: '#86e3ad' }, { l: 'Ec', v: Em - Ep, c: '#ff7a59' }, { l: 'Em', v: Em, c: '#ffd36b' }], Em, Math.round(fs * .9), 'Énergies (J)');
    return 'La force de rappel ramène toujours le solide vers O : x(t) est sinusoïdale et Ec + Epe reste constante.';
  }
  function visRotation(ctx, b, V, ph) {
    var R = clamp(V.n('r|rayon', .35), .01, 100), N = V.n('n|tours', NaN), w = V.n('omega|w', isFinite(N) ? N * 2 * Math.PI / 60 : 2 * Math.PI * .5), obj = deacc(V.s('objet', 'roue')), p = ph.p;
    var tau = Math.max(0, ph.t - ph.T * M0), vis = Math.min(Math.abs(w), 2 * Math.PI * .6) * (w < 0 ? -1 : 1), spin = p < M0 ? 0 : vis * tau, thReal = w * tau;
    var L = splitBox(b, .6), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), cx = sc.x + sc.w / 2, cy = sc.y + sc.h / 2, Rp = Math.min(sc.w, sc.h) * .36;
    ctx.save();
    if (/man/.test(obj)) { ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 7); ctx.stroke();
    for (var i = 0; i < 8; i++) { var a = spin + i * Math.PI / 4; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Rp * Math.cos(a), cy - Rp * Math.sin(a)); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill(); txt(ctx, 'Δ', cx + 10, cy + 22, 'rgba(255,255,255,.7)', 'italic 700 ' + fs + 'px ' + MATHF);
    var arcA = Math.min(spin, Math.PI * 2 - .01); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, -arcA, true); ctx.stroke();
    var mx = cx + Rp * Math.cos(spin), my = cy - Rp * Math.sin(spin); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke();
    ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(mx, my, 9, 0, 7); ctx.fill(); txt(ctx, 'M', mx + 12, my - 10, '#fff', 'italic 700 ' + fs + 'px ' + MATHF);
    if (p >= M0) { var vl = 64; arrow(ctx, mx, my, mx - vl * Math.sin(spin) * Math.sign(vis || 1), my - vl * Math.cos(spin) * Math.sign(vis || 1), '#86e3ad', 3.5, 'v⃗', fs); }
    ctx.restore();
    chips(ctx, L.side, [['R = ' + fmtN(R, 2) + ' m', '#fff'], ['ω = ' + fmtN(w, 2) + ' rad/s' + (isFinite(N) ? ' (' + fmtN(N, 0) + ' tr/min)' : ''), '#ffd36b'], ['θ = ω·t = ' + fmtN(thReal, 2) + ' rad', '#ffd36b'], ['tours : ' + fmtN(thReal / (2 * Math.PI), 1), '#fff'], ['v = R·ω = ' + fmtN(R * Math.abs(w), 2) + ' m/s', '#86e3ad'], ['s = R·θ = ' + fmtN(R * Math.abs(thReal), 2) + ' m', '#ff7a59']], Math.round(fs * .86));
    return 'Tous les points tournent avec la même vitesse angulaire ω, mais la vitesse v = R·ω est plus grande loin de l’axe.';
  }
  function visCircuit(ctx, b, V, ph) {
    var E = V.n('E|e|fem', 12), r = Math.max(0, V.n('r|rint|rinterne', 1, true)), R = Math.max(.1, V.n('R|rext|charge|resistance|conducteur', 5, true)), I = E / (R + r), U = E - r * I, p = ph.p;
    var L = splitBox(b, .58), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), x1 = sc.x + 40, x2 = sc.x + sc.w - 40, y1 = sc.y + 36, y2 = sc.y + sc.h - 36;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(x1, y1, x2 - x1, y2 - y1); ctx.stroke();
    var gy = (y1 + y2) / 2; ctx.fillStyle = '#16122e'; ctx.fillRect(x1 - 14, gy - 26, 28, 52); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1 - 22, gy - 8); ctx.lineTo(x1 + 22, gy - 8); ctx.stroke(); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x1 - 11, gy + 8); ctx.lineTo(x1 + 11, gy + 8); ctx.stroke();
    txt(ctx, 'P (+)', x1 + 28, gy - 12, '#ff7a59', '700 ' + Math.round(fs * .8) + 'px ' + SANS); txt(ctx, 'N (−)', x1 + 28, gy + 22, '#8fd0ff', '700 ' + Math.round(fs * .8) + 'px ' + SANS); txt(ctx, '(E, r)', x1 - 6, gy + 50, 'rgba(255,255,255,.8)', 'italic 700 ' + fs + 'px ' + MATHF, 'center');
    var heat = Q(p, M0, M1) * clamp(R * I * I / 30, .25, 1); ctx.fillStyle = '#16122e'; ctx.fillRect(x2 - 16, gy - 44, 32, 88); var hg = ctx.createLinearGradient(0, gy - 44, 0, gy + 44); hg.addColorStop(0, 'rgba(255,120,60,' + (.25 + .6 * heat) + ')'); hg.addColorStop(1, 'rgba(255,200,80,' + (.15 + .5 * heat) + ')');
    ctx.fillStyle = hg; rr(ctx, x2 - 13, gy - 40, 26, 80, 5); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; rr(ctx, x2 - 13, gy - 40, 26, 80, 5); ctx.stroke();
    if (heat > .1) { ctx.globalAlpha = heat * .7; for (var w = 0; w < 3; w++) { var ph2 = (ph.time * 1.3 + w / 3) % 1; ctx.strokeStyle = '#ffb27c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x2 + 22 + w * 9, gy + 30 - ph2 * 60); ctx.quadraticCurveTo(x2 + 30 + w * 9, gy + 15 - ph2 * 60, x2 + 22 + w * 9, gy - ph2 * 60); ctx.stroke(); } ctx.globalAlpha = 1; }
    txt(ctx, 'R', x2 - 26, gy + 6, '#fff', 'italic 700 ' + (fs + 2) + 'px ' + MATHF, 'right');
    /* ampèremètre */ var ax = (x1 + x2) / 2; ctx.fillStyle = '#16122e'; ctx.beginPath(); ctx.arc(ax, y1, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); txt(ctx, 'A', ax, y1 + 7, '#fff', '800 ' + fs + 'px ' + SANS, 'center'); txt(ctx, 'I = ' + fmtN(I, 2) + ' A', ax, y1 + 50, '#ffd36b', '800 ' + fs + 'px ' + SANS, 'center');
    if (p > M0 * .6) { arrow(ctx, ax + 40, y1, ax + 80, y1, '#ffd36b', 3, '', fs); arrow(ctx, ax + 40, y2, ax, y2, '#ffd36b', 3, '', fs); }
    /* électrons (sens inverse du courant) */
    var per = 2 * ((x2 - x1) + (y2 - y1)), speed = clamp(I * 22, 18, 140), off = p < M0 ? 0 : (ph.t - ph.T * M0) * speed, nE = 18;
    for (var e = 0; e < nE; e++) { var sPos = ((per * e / nE - off) % per + per) % per, ex, ey;
      if (sPos < x2 - x1) { ex = x1 + sPos; ey = y1; } else if (sPos < (x2 - x1) + (y2 - y1)) { ex = x2; ey = y1 + sPos - (x2 - x1); } else if (sPos < 2 * (x2 - x1) + (y2 - y1)) { ex = x2 - (sPos - (x2 - x1) - (y2 - y1)); ey = y2; } else { ex = x1; ey = y2 - (sPos - 2 * (x2 - x1) - (y2 - y1)); }
      if (Math.abs(ey - gy) < 30 && (Math.abs(ex - x1) < 4 || Math.abs(ex - x2) < 4)) continue; if (Math.hypot(ex - ax, ey - y1) < 24) continue;
      ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, 7); ctx.fill(); }
    txt(ctx, 'e⁻', x1 + 30, y2 - 12, '#8fd0ff', '700 ' + Math.round(fs * .85) + 'px ' + SANS);
    ctx.restore();
    var t = Q(p, M0, 1) * 60, sp = sideParts(L.side);
    chips(ctx, sp.a, [['E = ' + fmtN(E, 1) + ' V · r = ' + fmtN(r, 1) + ' Ω · R = ' + fmtN(R, 1) + ' Ω', '#fff'], ['I = E / (R + r) = ' + fmtN(I, 2) + ' A', '#ffd36b'], ['U(PN) = E − r·I = ' + fmtN(U, 2) + ' V', '#ff7a59'], ['Δt = ' + fmtN(t, 0) + ' s', 'rgba(255,255,255,.7)']], Math.round(fs * .84));
    bars(ctx, sp.b, [{ l: 'E·I', v: E * I, c: '#ffd36b', txt: fmtN(E * I, 1) + ' W' }, { l: 'R·I²', v: R * I * I, c: '#ff7a59', txt: fmtN(R * I * I, 1) + ' W' }, { l: 'r·I²', v: r * I * I, c: '#8fd0ff', txt: fmtN(r * I * I, 1) + ' W' }], E * I, Math.round(fs * .9), 'Puissances');
    return 'Bilan : la puissance fournie E·I = R·I² (chaleur dans R, effet Joule) + r·I² (perdue dans le générateur).';
  }
  function visChamp(ctx, b, V, ph) {
    var U = V.n('u|tension', 200), dmm = V.n('d|distance', 2), d = dmm / 100, part = /proton|\+/.test(deacc(V.s('particule|charge', 'electron'))) ? 'p' : 'e', p = ph.p;
    var Ef = U / d, q = 1.6e-19, me = part === 'e' ? 9.11e-31 : 1.67e-27, F = q * Ef;
    var L = splitBox(b, .6), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), x1 = sc.x + 40, x2 = sc.x + sc.w - 30, yA = sc.y + 40, yB = sc.y + sc.h - 40, mid = (yA + yB) / 2;
    ctx.save(); ctx.fillStyle = '#ff7a59'; rr(ctx, x1, yA - 12, x2 - x1, 12, 4); ctx.fill(); ctx.fillStyle = '#8fd0ff'; rr(ctx, x1, yB, x2 - x1, 12, 4); ctx.fill();
    txt(ctx, '+ + + + + +', (x1 + x2) / 2, yA - 18, '#ff7a59', '800 ' + fs + 'px ' + SANS, 'center'); txt(ctx, '− − − − − −', (x1 + x2) / 2, yB + 34, '#8fd0ff', '800 ' + fs + 'px ' + SANS, 'center');
    var pl = Q(p, .02, .16); ctx.globalAlpha = .55 * pl; for (var i = 0; i < 6; i++) { var lx = x1 + 30 + (x2 - x1 - 60) * i / 5; arrow(ctx, lx, yA + 6, lx, yA + 6 + (yB - yA - 12) * pl, '#ffd36b', 2); } ctx.globalAlpha = 1;
    if (pl >= 1) txt(ctx, 'E⃗', x1 + 14, mid, '#ffd36b', 'italic 800 ' + (fs + 4) + 'px ' + MATHF);
    var s = Q(p, M0 + .04, M1), xs = x1 - 20 + (x2 - x1 + 10) * s, dy = (part === 'e' ? -1 : 1) * (yB - yA) * .42 * s * s, yP = mid + dy;
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([3, 6]); ctx.lineWidth = 2; ctx.beginPath(); for (var j = 0; j <= 40; j++) { var ss = s * j / 40, xx = x1 - 20 + (x2 - x1 + 10) * ss, yy = mid + (part === 'e' ? -1 : 1) * (yB - yA) * .42 * ss * ss; if (j) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = part === 'e' ? '#8fd0ff' : '#ff7a59'; ctx.beginPath(); ctx.arc(xs, yP, 9, 0, 7); ctx.fill(); txt(ctx, part === 'e' ? 'e⁻' : 'p⁺', xs, yP + 5, '#141019', '800 ' + Math.round(fs * .7) + 'px ' + SANS, 'center');
    if (p > M0) arrow(ctx, xs, yP, xs, yP + (part === 'e' ? -46 : 46), '#86e3ad', 3.5, 'F⃗', fs);
    ctx.restore();
    chips(ctx, L.side, [['U = ' + fmtN(U, 0) + ' V · d = ' + fmtN(dmm, 1) + ' cm', '#fff'], ['E = U / d = ' + fmtN(Ef, 0) + ' V/m', '#ffd36b'], ['F = |q|·E = ' + (F).toExponential(2).replace('.', ',').replace('e', '×10^') + ' N', '#86e3ad'], ['E⃗ dirigé de + vers −', 'rgba(255,255,255,.75)']], Math.round(fs * .84));
    return part === 'e' ? 'q < 0 : la force F⃗ = q·E⃗ est opposée au champ, l’électron est dévié vers la plaque positive.' : 'q > 0 : la force F⃗ = q·E⃗ a le sens du champ, le proton est dévié vers la plaque négative.';
  }
  function visLaplace(ctx, b, V, ph) {
    var B = V.n('b|champ', .1), I = V.n('i|intensite', 5), Lr = V.n('l|longueur', .1), F = I * Lr * B, m = V.n('m|masse', .02), p = ph.p;
    var L = splitBox(b, .6), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), xA = sc.x + 34, xB = sc.x + sc.w - 20, y1 = sc.y + sc.h * .28, y2 = sc.y + sc.h * .72;
    ctx.save(); ctx.fillStyle = 'rgba(143,208,255,.35)'; for (var gx = xA + 20; gx < xB; gx += 38) for (var gy = sc.y + 18; gy < sc.y + sc.h - 6; gy += 38) { ctx.beginPath(); ctx.arc(gx, gy, 6, 0, 7); ctx.strokeStyle = 'rgba(143,208,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.beginPath(); ctx.arc(gx, gy, 2, 0, 7); ctx.fill(); }
    txt(ctx, 'B⃗ ⊙ (sort de l’écran)', xB - 4, sc.y + sc.h - 8, '#8fd0ff', '700 ' + Math.round(fs * .8) + 'px ' + SANS, 'right');
    ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xA, y1); ctx.lineTo(xB, y1); ctx.moveTo(xA, y2); ctx.lineTo(xB, y2); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xA, y1); ctx.lineTo(xA, y2); ctx.stroke(); ctx.fillStyle = '#16122e'; ctx.fillRect(xA - 14, (y1 + y2) / 2 - 18, 28, 36); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(xA - 9, (y1 + y2) / 2 - 7); ctx.lineTo(xA + 9, (y1 + y2) / 2 - 7); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(xA - 18, (y1 + y2) / 2 + 7); ctx.lineTo(xA + 18, (y1 + y2) / 2 + 7); ctx.stroke();
    txt(ctx, '+', xA - 24, (y1 + y2) / 2 + 14, '#ff7a59', '800 ' + fs + 'px ' + SANS, 'right'); txt(ctx, '−', xA - 24, (y1 + y2) / 2 - 2, '#8fd0ff', '800 ' + fs + 'px ' + SANS, 'right');
    if (ph.p > M0 * .5) { ctx.save(); ctx.globalAlpha = .8; arrow(ctx, xA + 30, y2, xA + 80, y2, '#ff7a59', 2.5); arrow(ctx, xA + 80, y1, xA + 30, y1, '#ff7a59', 2.5); ctx.restore(); }
    var s = easeIO(Q(p, M0 + .08, M1)), rx = xA + (xB - xA) * (.3 + .55 * s * s);
    ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rx, y1 - 10); ctx.lineTo(rx, y2 + 10); ctx.stroke();
    if (p > M0 * .5) { arrow(ctx, rx - 18, y2 - 16, rx - 18, y1 + 30, '#ff7a59', 3, 'I', fs); var fl = 50 + 40 * Q(p, M0, M0 + .1); arrow(ctx, rx, (y1 + y2) / 2, rx + fl, (y1 + y2) / 2, '#86e3ad', 4.5, 'F⃗', fs + 2); }
    ctx.restore();
    chips(ctx, L.side, [['I = ' + fmtN(I, 1) + ' A · ℓ = ' + fmtN(Lr * 100, 0) + ' cm', '#ff7a59'], ['B = ' + fmtN(B, 2) + ' T', '#8fd0ff'], ['F = I·ℓ·B = ' + fmtN(F, 3) + ' N', '#86e3ad'], ['a = F / m = ' + fmtN(F / m, 2) + ' m/s²', '#fff']], Math.round(fs * .86));
    return 'Force de Laplace F = I·ℓ·B : (I, B⃗, F⃗) forment un trièdre direct (règle de la main droite). C’est le principe du moteur et du haut-parleur.';
  }
  function visLentille(ctx, b, V, ph) {
    var f = clamp(V.n('f|focale', 10), 1, 200), d = clamp(V.n('d|oa|objet', 25), .5, 500), hAB = V.n('ab|h|taille', 3), p = ph.p, OA = -d, OAi = 1 / (1 / f + 1 / OA), gam = OAi / OA, virt = d < f;
    var L = splitBox(b, .64), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), span = Math.max(d, f) * 1.25 + (virt ? 0 : Math.min(Math.abs(OAi), 4 * f)) * 1.1, xL = Math.max(d, virt ? Math.abs(OAi) : 0, f) * 1.18;
    var xR = virt ? f * 1.6 : Math.max(f * 1.4, Math.min(Math.abs(OAi), 6 * f) * 1.12), k = (sc.w - 30) / (xL + xR), ox = sc.x + 15 + xL * k, oy = sc.y + sc.h / 2, hMax = Math.max(hAB, Math.min(Math.abs(hAB * gam), hAB * 4)), ky = (sc.h / 2 - 30) / hMax * .9;
    function X(x) { return ox + x * k; } function Y(y) { return oy - y * ky; }
    ctx.save(); ctx.beginPath(); ctx.rect(sc.x, sc.y, sc.w, sc.h); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sc.x, oy); ctx.lineTo(sc.x + sc.w, oy); ctx.stroke();
    ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 3.5; var lh = sc.h * .42; arrow(ctx, ox, oy, ox, oy - lh, '#8fd0ff', 3); arrow(ctx, ox, oy, ox, oy + lh, '#8fd0ff', 3);
    [[-f, 'F'], [f, 'F′']].forEach(function (z) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(z[0]), oy, 4.5, 0, 7); ctx.fill(); txt(ctx, z[1], X(z[0]), oy + 24, '#fff', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); });
    txt(ctx, 'O', ox + 8, oy + 24, '#fff', 'italic 700 ' + fs + 'px ' + MATHF);
    var pa = Q(p, .02, .12); if (pa > 0) { ctx.globalAlpha = pa; arrow(ctx, X(OA), oy, X(OA), Y(hAB), '#ffd36b', 4, 'B', fs); txt(ctx, 'A', X(OA), oy + 24, '#ffd36b', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); ctx.globalAlpha = 1; }
    var Bx = X(OA), By = Y(hAB), Bix = X(OAi), Biy = Y(hAB * gam);
    function ray(pr, pts, col, dash) { if (pr <= 0) return; var tot = 0, seg = []; for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
      var left = tot * pr; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.6; if (dash) ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var j = 1; j < pts.length && left > 0; j++) { var u = Math.min(1, left / seg[j - 1]); ctx.lineTo(pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * u, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * u); left -= seg[j - 1]; } ctx.stroke(); ctx.restore(); }
    var far = sc.x + sc.w + 40;
    function extend(x1, y1, x2, y2) { var t = (far - x1) / (x2 - x1); return [far, y1 + (y2 - y1) * t]; }
    var r1 = [[Bx, By], [ox, By], extend(ox, By, X(f), oy)], r2 = [[Bx, By], extend(Bx, By, ox, oy)], yF = By + (oy - By) * (ox - Bx) / (X(-f) - Bx), r3 = [[Bx, By], [ox, yF], [far, yF]];
    if (!virt || Math.abs(X(-f) - Bx) > 2) { ray(Q(p, .14, .3), r1, '#ff7a59'); ray(Q(p, .3, .46), r2, '#86e3ad'); if (!virt) ray(Q(p, .46, .6), r3, '#d7b3ff'); }
    if (virt && p > .5) { var q = Q(p, .5, .62); ray(q, [[ox, By], [Bix, Biy]], 'rgba(255,122,89,.6)', true); ray(q, [[ox, oy], [Bix, Biy]], 'rgba(134,227,173,.6)', true); }
    var pi = Q(p, .62, .72); if (pi > 0) { ctx.globalAlpha = pi; arrow(ctx, Bix, oy, Bix, Biy, '#ffd36b', 4, 'B′', fs); if (virt) { ctx.setLineDash([5, 5]); } txt(ctx, 'A′', Bix, oy + (gam > 0 ? 24 : -12), '#ffd36b', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    ctx.restore();
    chips(ctx, L.side, [["f′ = " + fmtN(f, 1) + ' cm', '#8fd0ff'], ['OA = ' + fmtN(OA, 1) + ' cm', '#ffd36b'], p > .62 ? ["OA′ = " + fmtN(OAi, 1) + ' cm', '#ffd36b'] : null, p > .62 ? ['γ = OA′/OA = ' + fmtN(gam, 2), '#86e3ad'] : null, ['1/OA′ − 1/OA = 1/f′', 'rgba(255,255,255,.75)']], Math.round(fs * .86));
    return virt ? 'Objet entre F et O : l’image est virtuelle, droite et agrandie — c’est le principe de la loupe.' : 'Trois rayons particuliers suffisent : l’image A′B′ est réelle et renversée (γ < 0), on peut la recueillir sur un écran.';
  }
  function visDosage(ctx, b, V, ph) {
    var Ca = V.n('ca', .1), Va = V.n('va', 20), Cb = V.n('cb', .1), mode = /cond|sigma|σ/.test(deacc(V.s('mode|suivi', '') + ' ' + V.raw)) ? 'cond' : 'ph', p = ph.p;
    var Ve = Ca * Va / Cb, Vmax = 2 * Ve, vb = Vmax * Q(p, M0, M1 + .06);
    function pH(v) { var na = Ca * Va, nb = Cb * v, Vt = Va + v, ex = Math.abs(na - nb) / Vt, c = ex / 2 + Math.sqrt(ex * ex / 4 + 1e-14); return na >= nb ? -Math.log10(c) : 14 + Math.log10(c); }
    function sig(v) { var na = Ca * Va, nb = Cb * v, Vt = Va + v; return (35 * Math.max(0, na - nb) + 7.6 * na + 5 * nb + 19.9 * Math.max(0, nb - na)) / Vt; }
    var L = splitBox(b, .44), sc = L.scene, fs = clamp(Math.min(b.w, b.h) * .052, 16, 24), cx = sc.x + sc.w / 2, by = sc.y + sc.h - 34, bw = Math.min(sc.w * .62, 120), bh = Math.min(sc.h * .3, 90);
    ctx.save(); var buT = sc.y + 8, buB = by - bh - 26, buW = 16; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.strokeRect(cx - buW / 2, buT, buW, buB - buT);
    var lev = 1 - vb / (Vmax * 1.1); ctx.fillStyle = 'rgba(143,208,255,.6)'; ctx.fillRect(cx - buW / 2 + 2, buT + (buB - buT) * (1 - lev), buW - 4, (buB - buT) * lev);
    ctx.beginPath(); ctx.moveTo(cx - 4, buB); ctx.lineTo(cx, buB + 12); ctx.lineTo(cx + 4, buB); ctx.stroke();
    if (p > M0 && p < M1 + .06) { var dp = (ph.time * 2.2) % 1; ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.arc(cx, buB + 14 + dp * 16, 3.5, 0, 7); ctx.fill(); }
    /* indicateur coloré : bleu de bromothymol (jaune acide · vert ≈ 7 · bleu basique) */
    var phv = pH(vb), col = phv < 6 ? 'rgba(240,206,60,.72)' : phv < 7.6 ? 'rgba(70,190,110,.75)' : 'rgba(60,120,235,.78)', colN = phv < 6 ? 'jaune (acide)' : phv < 7.6 ? 'vert (neutre)' : 'bleu (basique)';
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - bw / 2, by - bh); ctx.lineTo(cx - bw / 2, by); ctx.lineTo(cx + bw / 2, by); ctx.lineTo(cx + bw / 2, by - bh); ctx.stroke();
    ctx.fillStyle = col; ctx.fillRect(cx - bw / 2 + 2, by - bh * (.55 + .3 * vb / Vmax), bw - 4, bh * (.55 + .3 * vb / Vmax) - 2);
    txt(ctx, 'Vb = ' + fmtN(vb, 1) + ' mL', cx + buW, buT + 18, '#8fd0ff', '700 ' + Math.round(fs * .82) + 'px ' + SANS);
    txt(ctx, 'BBT : ' + colN, cx, by + 22, 'rgba(255,255,255,.75)', '600 ' + Math.round(fs * .72) + 'px ' + SANS, 'center');
    txt(ctx, 'soude Cb', cx + buW, buT + 18 + fs * 1.1, 'rgba(255,255,255,.6)', '600 ' + Math.round(fs * .7) + 'px ' + SANS); txt(ctx, 'acide Ca, Va', cx, by - bh * .22, 'rgba(255,255,255,.6)', '600 ' + Math.round(fs * .7) + 'px ' + SANS, 'center');
    ctx.restore();
    /* courbe */
    var g = L.side, gx = g.x + 30, gy = g.y + 10, gw = g.w - 40, gh = g.h - 40, f = mode === 'ph' ? pH : sig, yMax = mode === 'ph' ? 14 : Math.max(sig(0), sig(Vmax)) * 1.1;
    function X(v) { return gx + v / Vmax * gw; } function Y(y) { return gy + gh - y / yMax * gh; }
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    txt(ctx, mode === 'ph' ? 'pH' : 'σ', gx - 6, gy + 12, 'rgba(255,255,255,.8)', 'italic 700 ' + fs + 'px ' + MATHF, 'right'); txt(ctx, 'Vb (mL)', gx + gw, gy + gh + 30, 'rgba(255,255,255,.7)', '600 ' + Math.round(fs * .8) + 'px ' + SANS, 'right');
    ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3.5; ctx.beginPath(); for (var i = 0; i <= 200; i++) { var v = vb * i / 200; if (i) ctx.lineTo(X(v), Y(f(v))); else ctx.moveTo(X(v), Y(f(v))); } ctx.stroke();
    if (vb > 0) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(vb), Y(f(vb)), 6, 0, 7); ctx.fill(); }
    if (vb >= Ve) { ctx.setLineDash([5, 5]); ctx.strokeStyle = '#ec407a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(Ve), gy); ctx.lineTo(X(Ve), gy + gh); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'Ve = ' + fmtN(Ve, 1) + ' mL', X(Ve), gy + gh + 22, '#ec407a', '800 ' + Math.round(fs * .85) + 'px ' + SANS, 'center'); }
    ctx.restore();
    if (p > .8) txt(ctx, 'Ca·Va = Cb·Ve', gx + 12, gy + 22, '#ffd36b', '800 ' + (fs + 2) + 'px ' + MATHF, 'left');
    return 'À l’équivalence, les réactifs ont été introduits dans les proportions stœchiométriques : Ca·Va = Cb·Ve, d’où Ca = Cb·Ve / Va.';
  }
  /* =====================================================================
     v245 — VIDEO INTELLIGENCE 2.0 : figure CALCULÉE pilotée par un scénario (format BVS, brio-vscript.js)
     Une figure = des éléments (repère, courbe, point, tangente, sécante, aire, droite, plan incliné, bloc, force,
     angle force/déplacement, barres d'énergie, arbre de probabilités, étiquette) + des ACTIONS datées
     (« apparait », « trace », « anime », « surligne », « efface ») ancrées sur un MOT de la narration ou sur une seconde.
     Tout est recalculé à chaque image (aucun dessin figé) : la pente d'une sécante, une énergie, un signe sont vrais.
  ===================================================================== */
  function f2Fn(src) { try { var f = compile(String(src)); return function (x) { var y = f(x); return isFinite(y) ? y : NaN; }; } catch (e) { return function () { return NaN; }; } }
  function f2WordTime(ph, mot) { var sc = ph.sc; if (!sc || !sc.segs) return null; var re = deacc(String(mot || '')).toLowerCase(); if (!re) return null;
    for (var i = 0; i < sc.segs.length; i++) { var sg = sc.segs[i], s = deacc(String(sg.show || sg.say || '')).toLowerCase(), k = s.indexOf(re); if (k < 0 || sg.start == null) continue;
      var d = sg.dur || (sg.buf && sg.buf.duration) || 2, vm = sg._vm === undefined ? (sg._vm = voicedMap(sg.buf)) : sg._vm, f = k / Math.max(1, s.length);
      return sg.start + (vm ? vmInv(vm, f) : f * d); } return null; }
  /* état de chaque élément à l'instant t (secondes de la diapo) */
  function f2State(fig, ph) { var t = ph.lt != null ? ph.lt : ph.t, S = {}, acts = (fig.act || []).map(function (a, i) { var at = typeof a.at === 'number' ? a.at : a.at && a.at.mot ? f2WordTime(ph, a.at.mot) : null;
      if (at == null) at = (i + 1) * 1.2; return { a: a, at: at + (a.at && a.at.dec ? +a.at.dec : 0) }; });
    (fig.el || []).forEach(function (e) { S[e.id] = { vis: e.visible ? 1 : 0, prog: e.visible ? 1 : 0, hi: 0, v: {} }; });
    acts.sort(function (x, y) { return x.at - y.at; }).forEach(function (o) { var a = o.a, s = S[a.cible]; if (!s) return; var d = Math.max(.15, +a.duree || (a.fait === 'trace' ? 1.4 : a.fait === 'anime' ? 2.2 : .5)), u = clamp((t - o.at) / d, 0, 1);
      if (t < o.at) { if (a.fait === 'anime' && a.prop && s.v[a.prop] == null && a.de != null) s.v[a.prop] = +a.de; return; }
      if (a.fait === 'apparait') { s.vis = Math.max(s.vis, ease(u)); s.prog = 1; }
      else if (a.fait === 'trace') { s.vis = 1; s.prog = Math.max(s.prog === 1 && s.vis ? 1 : 0, easeIO(u)); }
      else if (a.fait === 'anime' && a.prop) { var de = a.de != null ? +a.de : (s.v[a.prop] != null ? s.v[a.prop] : 0); s.v[a.prop] = de + (+a.a - de) * easeIO(u); s.vis = Math.max(s.vis, 1); s.prog = Math.max(s.prog, 1); }
      else if (a.fait === 'surligne') { s.hi = Math.max(s.hi, Math.sin(Math.PI * u)); }
      else if (a.fait === 'efface') { s.vis = Math.min(s.vis, 1 - ease(u)); } });
    return S; }
  function f2P(e, st, k, d) { return st && st.v[k] != null ? st.v[k] : e[k] != null ? +e[k] : d; }
  function f2Spot(ctx, x, y, w, h, a) { if (a <= .01) return; ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(255,200,80,.9)'; ctx.shadowBlur = 18; ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, Math.min(14, h / 2)); ctx.stroke(); ctx.restore(); }
  function visFig2(ctx, b, V, ph) { var fig = V.fig || {}, S = f2State(fig, ph), fs = clamp(Math.min(b.w, b.h) * .045, 14, 22), cap = '', COL = { a: ph.acc || '#ffd36b', b: '#8fd0ff', c: '#86e3ad', d: '#ff7a59', e: '#c9b8ff' };
    var R = fig.repere, M = null, els = fig.el || [], byId = {}; els.forEach(function (e) { byId[e.id] = e; });
    if (R && R.x && R.y) M = plotFrame(ctx, b, +R.x[0], +R.x[1], +R.y[0], +R.y[1], fs);
    var U = function (u, v) { return [b.x + u * b.w, b.y + (1 - v) * b.h]; };   /* scène physique : coordonnées 0..1 */
    var planOf = function (id) { var p = byId[id]; if (!p) return null; var ang = f2P(p, S[p.id], 'angle', 30) * Math.PI / 180, L = p.L || .78, x0 = p.x0 != null ? p.x0 : .1, y0 = p.y0 != null ? p.y0 : (p.sens === 'droite' ? .3 : .12), A = U(x0, y0), Wd = L * b.w;
      if (p.sens === 'droite' && !ang) { var R0 = [A[0] + Wd, A[1]]; return { A: R0, B: A, ang: 0, len: Wd, flip: true }; }   /* v251 : sol horizontal, mouvement de gauche à droite */
      return { A: A, B: [A[0] + Wd * Math.cos(ang), A[1] - Wd * Math.sin(ang)], ang: ang, len: Wd }; };
    var blocOf = function (id) { var e = byId[id]; if (!e) return null; var P = planOf(e.sur), s = f2P(e, S[e.id], 's', 0), sz = (e.taille || .09) * b.w; if (!P) return null;
      var px = P.B[0] + (P.A[0] - P.B[0]) * s, py = P.B[1] + (P.A[1] - P.B[1]) * s;   /* glisse du haut (s = 0) vers le bas (s = 1) ; posé SUR le plan */
      return { c: [px, py], G: [px - sz / 2 * Math.sin(P.ang), py - sz / 2 * Math.cos(P.ang)], ang: P.ang, sz: sz, P: P, s: s }; };
    if (M && fig.yticks !== false) { var sty = niceStep(+R.y[1] - +R.y[0]), x0y = clamp(M.sx(0), M.X, M.X + M.W); ctx.save(); ctx.font = '600 ' + Math.round(fs * .68) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.textAlign = 'right'; for (var gy = Math.ceil(+R.y[0] / sty) * sty; gy <= +R.y[1] + 1e-9; gy += sty) if (Math.abs(gy) > 1e-9) { ctx.fillRect(x0y - 4, M.sy(gy) - 1, 8, 2); ctx.fillText(fmtN(gy, 2), x0y - 7, M.sy(gy) + 4); } ctx.restore(); }   /* v250 : graduations de l'axe des ordonnées */
    els.forEach(function (e) { var st = S[e.id]; if (!st || st.vis <= .01) return; ctx.save(); ctx.globalAlpha *= st.vis; var col = COL[e.col] || e.col || COL.a, hi = st.hi; if (M && /^(tangente|secante|droite|aire)$/.test(e.t)) { ctx.beginPath(); ctx.rect(M.X, M.Y, M.W, M.H); ctx.clip(); }   /* rien ne déborde du repère */
      try {
        if (e.t === 'courbe' && M) { var f = f2Fn(e.f), A = e.de != null ? Math.max(+R.x[0], +e.de) : +R.x[0], B = e.a != null ? Math.min(+R.x[1], +e.a) : +R.x[1]; ctx.save(); ctx.beginPath(); ctx.rect(M.X, M.Y, M.W, M.H); ctx.clip();
            if (e.sens) { /* v250 : vert quand f croît, orange quand f décroît (dérivée numérique) */ var N2 = 220, up = st.prog, prevS = null, seg = []; var flush = function () { if (seg.length > 1) { ctx.strokeStyle = prevS > 0 ? '#5fd38d' : '#ff9f5a'; ctx.lineWidth = 3.6; ctx.beginPath(); seg.forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); } seg = []; };
              for (var i2 = 0; i2 <= N2 * up; i2++) { var xx2 = A + (B - A) * i2 / N2, yy2 = f(xx2); if (!isFinite(yy2) || M.sy(yy2) < M.Y - M.H || M.sy(yy2) > M.Y + 2 * M.H) { flush(); continue; } var dd = f(xx2 + 1e-4) - f(xx2 - 1e-4), sg2 = dd >= 0 ? 1 : -1; var pt2 = [M.sx(xx2), M.sy(yy2)]; if (seg.length && Math.abs(pt2[1] - seg[seg.length - 1][1]) > M.H * .8) flush(); if (prevS != null && sg2 !== prevS && seg.length) { seg.push(pt2); flush(); } prevS = sg2; seg.push(pt2); } flush(); }
            else curve(ctx, M, f, A, B, col, 3.2, st.prog); ctx.restore();
            if (e.label && st.prog > .9) { var xlb = B - (B - A) * .18, ylb = f(xlb); if (isFinite(ylb)) txt(ctx, e.label, clamp(M.sx(xlb) + 6, M.X, M.X + M.W - fs * 2), clamp(M.sy(ylb) - 12, M.Y + fs, M.Y + M.H - 4), col, 'italic 700 ' + fs + 'px ' + MATHF); } }
        else if (e.t === 'point' && M) { var x = f2P(e, st, 'x', 0), y = e.f ? f2Fn(e.f)(x) : f2P(e, st, 'y', 0), X = M.sx(x), Y = M.sy(y); if (!isFinite(Y) || Y < M.Y - 2 || Y > M.Y + M.H + 2 || X < M.X - 2 || X > M.X + M.W + 2) { ctx.restore(); return; }   /* v251 : un point hors du repère n'est pas dessiné (plus de chevauchement avec le texte) */
          if (e.ouvert) { ctx.fillStyle = '#141019'; ctx.beginPath(); ctx.arc(X, Y, 7, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, 7, 0, 7); ctx.stroke(); } else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X, Y, 6.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
          if (e.label) { var lt = e.label + (e.coords ? ' (' + fmtN(x, 2) + ' ; ' + fmtN(y, 2) + ')' : ''); ctx.font = '700 ' + Math.round(fs * .85) + 'px ' + SANS; var lw3 = ctx.measureText(lt).width, lx3 = X + 10 + lw3 > M.X + M.W ? X - 10 - lw3 : X + 10, ly3 = Y - 10 < M.Y + fs ? Y + fs + 6 : Y - 10; txt(ctx, lt, lx3, ly3, '#fff', '700 ' + Math.round(fs * .85) + 'px ' + SANS); } if (hi) f2Spot(ctx, X - 16, Y - 16, 32, 32, hi); }
        else if ((e.t === 'tangente' || e.t === 'secante') && M) { var g = f2Fn(e.f), x0 = f2P(e, st, 'x0', 0), h = e.t === 'secante' ? f2P(e, st, 'h', 1) : 1e-4, y0 = g(x0), sl = (g(x0 + h) - y0) / h, A2 = +R.x[0], B2 = +R.x[1];
          var xa = A2, xb = B2; ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.setLineDash(e.t === 'secante' ? [8, 6] : []); ctx.beginPath(); ctx.moveTo(M.sx(xa), M.sy(y0 + sl * (xa - x0))); ctx.lineTo(M.sx(xa + (xb - xa) * st.prog), M.sy(y0 + sl * (xa + (xb - xa) * st.prog - x0))); ctx.stroke(); ctx.setLineDash([]);
          if (e.t === 'secante') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(M.sx(x0 + h), M.sy(g(x0 + h)), 6, 0, 7); ctx.fill(); if (e.labelM) txt(ctx, e.labelM, M.sx(x0 + h) + 9, M.sy(g(x0 + h)) + 22, col, '700 ' + Math.round(fs * .85) + 'px ' + SANS); }
          if (e.affiche) { var pq = y0 - sl * x0, eqT = 'y = ' + (Math.abs(sl) < 5e-3 ? '' : (Math.abs(sl - 1) < 5e-3 ? '' : Math.abs(sl + 1) < 5e-3 ? '−' : fmtN(sl, 2)) + 'x') + (Math.abs(pq) < 5e-3 ? (Math.abs(sl) < 5e-3 ? '0' : '') : (pq < 0 ? ' − ' : (Math.abs(sl) < 5e-3 ? '' : ' + ')) + fmtN(Math.abs(pq), 2)); var lab = String(e.affiche).replace('{pente}', fmtN(sl, 2)).replace('{h}', fmtN(h, 2)).replace('{eq}', eqT).replace('{x0}', fmtN(x0, 2)).replace('{y0}', fmtN(y0, 2)); if (e.legende) cap = cap || lab; chips(ctx, { x: b.x + b.w - Math.min(300, b.w * .56) - 6, y: e.pos === 'bas' ? b.y + 6 + fs * 2.3 : b.y + 6, w: Math.min(300, b.w * .56), h: fs * 1.9 }, [[lab, col]], Math.round(fs * .9)); } }
        else if (e.t === 'aire' && M) { var fa = f2Fn(e.f), a1 = +e.a, b1 = a1 + (+e.b - a1) * st.prog; ctx.fillStyle = (e.col && COL[e.col] || col) + ''; ctx.globalAlpha *= .35; ctx.beginPath(); ctx.moveTo(M.sx(a1), M.sy(0)); for (var i = 0; i <= 80; i++) { var xx = a1 + (b1 - a1) * i / 80; ctx.lineTo(M.sx(xx), M.sy(fa(xx))); } ctx.lineTo(M.sx(b1), M.sy(0)); ctx.closePath(); ctx.fill(); }
        else if (e.t === 'droite' && M) { ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(M.sx(e.a[0]), M.sy(e.a[1])); ctx.lineTo(M.sx(e.a[0] + (e.b[0] - e.a[0]) * st.prog), M.sy(e.a[1] + (e.b[1] - e.a[1]) * st.prog)); ctx.stroke(); }
        else if (e.t === 'plan') { var P = planOf(e.id); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(P.A[0], P.A[1]); ctx.lineTo(P.A[0] + (P.B[0] - P.A[0]) * st.prog, P.A[1] + (P.B[1] - P.A[1]) * st.prog); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P.A[0] - 10, P.A[1]); ctx.lineTo(P.A[0] + P.len * Math.cos(P.ang) + 10, P.A[1]); ctx.stroke();
          if (e.angleLabel && st.prog > .9) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.A[0], P.A[1], 44, -P.ang, 0); ctx.stroke(); txt(ctx, e.angleLabel, P.A[0] + 52, P.A[1] - 10, col, 'italic 700 ' + fs + 'px ' + MATHF); } }
        else if (e.t === 'bloc') { var Bk = blocOf(e.id); if (Bk) { ctx.translate(Bk.c[0], Bk.c[1]); ctx.rotate(-Bk.ang); ctx.fillStyle = col; rr(ctx, -Bk.sz / 2, -Bk.sz, Bk.sz, Bk.sz, 8); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; rr(ctx, -Bk.sz / 2, -Bk.sz, Bk.sz, Bk.sz, 8); ctx.stroke();
          if (e.label) { ctx.fillStyle = '#141019'; ctx.font = '800 ' + Math.round(fs * .8) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(e.label, 0, -Bk.sz / 2 + fs * .3); } } }
        else if (e.t === 'force') { var Bf = blocOf(e.sur); if (Bf) { var g0 = Bf.G, Lf = (e.norme || .18) * b.h * st.prog, dir;
          var fl = Bf.P.flip ? -1 : 1; if (e.type === 'poids') dir = [0, 1]; else if (e.type === 'reaction') dir = [-Math.sin(Bf.ang), -Math.cos(Bf.ang)]; else if (e.type === 'frottement') dir = [fl * Math.cos(Bf.ang), -Math.sin(Bf.ang)]; else if (e.type === 'deplacement') dir = [-fl * Math.cos(Bf.ang), Math.sin(Bf.ang)]; else if (e.type === 'motrice') { var th = (+e.angle || 0) * Math.PI / 180, mv = [-fl * Math.cos(Bf.ang), Math.sin(Bf.ang)], up = [-Math.sin(Bf.ang), -Math.cos(Bf.ang)]; dir = [mv[0] * Math.cos(th) + up[0] * Math.sin(th), mv[1] * Math.cos(th) + up[1] * Math.sin(th)]; } else { var ad = (+e.angle || 0) * Math.PI / 180; dir = [Math.cos(ad), -Math.sin(ad)]; }
          arrow(ctx, g0[0], g0[1], g0[0] + dir[0] * Lf, g0[1] + dir[1] * Lf, col, 4, st.prog > .8 ? e.label : '', Math.round(fs * 1.05)); if (hi) f2Spot(ctx, Math.min(g0[0], g0[0] + dir[0] * Lf) - 14, Math.min(g0[1], g0[1] + dir[1] * Lf) - 14, Math.abs(dir[0] * Lf) + 28, Math.abs(dir[1] * Lf) + 28, hi); } }
        else if (e.t === 'angleW') { /* force F à l'angle α du déplacement : le signe de cos α décide du travail */ var al = f2P(e, st, 'angle', 0), ar = al * Math.PI / 180, O = U(e.x != null ? e.x : .3, e.y != null ? e.y : .45), Ld = .42 * b.w, Lf2 = .26 * b.w, cs = Math.cos(ar);
          arrow(ctx, O[0], O[1], O[0] + Ld, O[1], 'rgba(255,255,255,.85)', 4, e.labelD || 'déplacement', Math.round(fs * .8));
          var cW = Math.abs(cs) < .04 ? '#cfcfcf' : cs > 0 ? '#86e3ad' : '#ff7a59'; arrow(ctx, O[0], O[1], O[0] + Lf2 * Math.cos(ar), O[1] - Lf2 * Math.sin(ar), cW, 5, e.labelF || 'F', Math.round(fs * 1.1));
          ctx.strokeStyle = cW; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(O[0], O[1], 46, -Math.max(0, ar), -Math.min(0, ar)); ctx.stroke(); txt(ctx, 'α = ' + Math.round(al) + '°', O[0] + 54, O[1] - 18, cW, 'italic 700 ' + fs + 'px ' + MATHF);
          var sign = Math.abs(cs) < .04 ? 'cos α = 0 : W = 0 (la force ne travaille pas)' : cs > 0 ? 'cos α > 0 : W > 0, travail moteur' : 'cos α < 0 : W < 0, travail résistant'; if (e.legende) cap = sign;
          chips(ctx, { x: b.x + 8, y: b.y + b.h - fs * 2.2, w: b.w - 16, h: fs * 2 }, [['W = F · d · cos α → ' + sign, cW]], Math.round(fs * .9)); }
        else if (e.t === 'barres') { var lk = e.lie && byId[e.lie], pv = lk ? (lk.t === 'bloc' ? f2P(lk, S[lk.id], 's', 0) : 0) : st.prog, items = e.items || [], bx0 = b.x + b.w * (e.x != null ? e.x : .72), bw = Math.min(46, b.w * .06), base = b.y + b.h * .86, hh = b.h * .55, mx = +e.max || 1;
          items.forEach(function (it, k) { var v = (+it[1]) + ((+it[2]) - (+it[1])) * pv, X2 = bx0 + k * (bw + 18), H2 = clamp(v / mx, 0, 1) * hh; ctx.fillStyle = COL[it[3]] || it[3] || COL.a; ctx.fillRect(X2, base - H2, bw, H2);
            txt(ctx, it[0], X2 + bw / 2, base + fs * 1.1, '#fff', '700 ' + Math.round(fs * .8) + 'px ' + SANS, 'center'); txt(ctx, (it[4] < 0 ? '−' : '') + fmtN(v, 1) + (e.unite ? ' ' + e.unite : ''), X2 + bw / 2, base - H2 - 6, '#fff', '700 ' + Math.round(fs * .72) + 'px ' + SANS, 'center'); }); }
        else if (e.t === 'arbre') { var n1 = (e.branches || []).length, x0b = b.x + 30, xm = b.x + b.w * .42, x2b = b.x + b.w * .82, y0b = b.y + b.h / 2;
          (e.branches || []).forEach(function (br, i) { var y1 = b.y + b.h * (i + .5) / n1, u1 = clamp(st.prog * 2 - i * .2, 0, 1); if (u1 <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0b, y0b); ctx.lineTo(x0b + (xm - x0b) * u1, y0b + (y1 - y0b) * u1); ctx.stroke();
            if (u1 > .9) { txt(ctx, br.label, xm + 8, y1 + 6, '#fff', '800 ' + fs + 'px ' + SANS); txt(ctx, br.p, (x0b + xm) / 2 - 10, (y0b + y1) / 2 - 8, col, '700 ' + Math.round(fs * .85) + 'px ' + MATHF); }
            var ns = (br.sous || []).length; (br.sous || []).forEach(function (sb, j) { var y2 = y1 + (j - (ns - 1) / 2) * b.h / (n1 * Math.max(2, ns)), u2 = clamp(st.prog * 2 - 1 - i * .2, 0, 1); if (u2 <= 0) return; ctx.beginPath(); ctx.moveTo(xm + 40, y1); ctx.lineTo(xm + 40 + (x2b - xm - 40) * u2, y1 + (y2 - y1) * u2); ctx.stroke();
              if (u2 > .9) { txt(ctx, sb.label, x2b + 8, y2 + 6, '#fff', '800 ' + Math.round(fs * .9) + 'px ' + SANS); txt(ctx, sb.p, (xm + 40 + x2b) / 2, (y1 + y2) / 2 - 8, col, '700 ' + Math.round(fs * .8) + 'px ' + MATHF, 'center'); } }); }); }
        else if (e.t === 'valeur') { var lk2 = e.lie && byId[e.lie], sv = lk2 ? f2P(lk2, S[lk2.id], 's', 0) : st.prog, xv = (+e.de || 0) + ((+e.a || 1) - (+e.de || 0)) * sv, yv = f2Fn(e.f)(xv), pt3 = U(+e.u || .05, +e.v || .9); var tv3 = String(e.texte || '{y}').replace('{x}', fmtN(xv, 2)).replace('{y}', fmtN(yv, 2));
            ctx.font = '800 ' + Math.round(fs * 1.05) + 'px ' + SANS; var w3 = ctx.measureText(tv3).width; ctx.fillStyle = 'rgba(8,6,20,.72)'; rr(ctx, pt3[0] - 8, pt3[1] - fs * 1.15, w3 + 16, fs * 1.6, 10); ctx.fill(); txt(ctx, tv3, pt3[0], pt3[1], col, '800 ' + Math.round(fs * 1.05) + 'px ' + SANS); }
        else if (e.t === 'asymptote' && M) { ctx.save(); ctx.beginPath(); ctx.rect(M.X, M.Y, M.W, M.H); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2.6 + 2 * hi; ctx.setLineDash([11, 8]); ctx.beginPath(); var xA = +R.x[0], xB = +R.x[1];
            if (e.x != null) { var XV = M.sx(+e.x); ctx.moveTo(XV, M.Y); ctx.lineTo(XV, M.Y + M.H * st.prog); } else { var ka = +e.a || 0, kb = +e.b || 0, xe = xA + (xB - xA) * st.prog; ctx.moveTo(M.sx(xA), M.sy(ka * xA + kb)); ctx.lineTo(M.sx(xe), M.sy(ka * xe + kb)); }
            ctx.stroke(); ctx.setLineDash([]); ctx.restore();
            if (e.label && st.prog > .85) { var lx, ly; if (e.x != null) { lx = M.sx(+e.x) + 8; ly = M.Y + fs * 1.2; } else { var xl = xA + (xB - xA) * .86, yl = (+e.a || 0) * xl + (+e.b || 0); lx = M.sx(xl); ly = clamp(M.sy(yl) - 12, M.Y + fs, M.Y + M.H - 6); }
              ctx.save(); ctx.font = 'italic 700 ' + Math.round(fs * .92) + 'px ' + MATHF; var lw2 = ctx.measureText(e.label).width; if (lx + lw2 > M.X + M.W - 4) lx = M.X + M.W - 4 - lw2; ctx.fillStyle = 'rgba(8,6,20,.72)'; rr(ctx, lx - 5, ly - fs * .95, lw2 + 10, fs * 1.3, 6); ctx.fill(); ctx.restore(); txt(ctx, e.label, lx, ly, col, 'italic 700 ' + Math.round(fs * .92) + 'px ' + MATHF); } }
        else if (e.t === 'axe') { /* droite des réels, valeurs interdites en cercle ouvert */ var y0a = b.y + b.h * .52, x0a = b.x + b.w * .06, x1a = b.x + b.w * .94, mn = +e.min, mx2 = +e.max, SX = function (v) { return x0a + (v - mn) / (mx2 - mn) * (x1a - x0a); };
            ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; arrow(ctx, x0a, y0a, x0a + (x1a - x0a) * st.prog, y0a, 'rgba(255,255,255,.85)', 3, st.prog > .9 ? (e.label || '') : '', Math.round(fs));
            var stp = niceStep(mx2 - mn); ctx.font = '700 ' + Math.round(fs * .85) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.7)'; for (var gv = Math.ceil(mn / stp) * stp; gv <= mx2 + 1e-9; gv += stp) { if (SX(gv) > x0a + (x1a - x0a) * st.prog) break; ctx.fillRect(SX(gv) - 1, y0a - 7, 2, 14); ctx.fillText(fmtN(gv, 2), SX(gv), y0a + fs * 1.6); }
            (e.trous || []).forEach(function (tv0) { if (st.prog < .95) return; var XT = SX(+tv0), rT = fs * .5 * (1 + .5 * hi); ctx.fillStyle = '#141019'; ctx.beginPath(); ctx.arc(XT, y0a, rT, 0, 7); ctx.fill(); ctx.strokeStyle = COL.d; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(XT, y0a, rT, 0, 7); ctx.stroke(); txt(ctx, 'x ≠ ' + fmtN(+tv0, 2), XT, y0a - fs * 1.3, COL.d, 'italic 800 ' + Math.round(fs * 1.05) + 'px ' + MATHF, 'center'); }); }
        else if (e.t === 'ecart' && M) { var fe = f2Fn(e.f), ge = f2Fn(e.g), xg = f2P(e, st, 'x', 1), yf = fe(xg), yg = ge(xg); if (isFinite(yf) && isFinite(yg)) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(M.sx(xg), M.sy(yf)); ctx.lineTo(M.sx(xg), M.sy(yg)); ctx.stroke();
            [yf, yg].forEach(function (yy) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(M.sx(xg), M.sy(yy), 5, 0, 7); ctx.fill(); }); cap = cap || ('écart = ' + fmtN(yf - yg, 2) + (Math.abs(yf - yg) > 1e-9 ? (yf > yg ? ' > 0 : courbe au-dessus' : ' < 0 : courbe en dessous') : ''));
            chips(ctx, { x: b.x + 8, y: b.y + b.h - fs * 2.2, w: Math.min(b.w - 16, 420), h: fs * 2 }, [['f(x) − (asymptote) = ' + fmtN(yf - yg, 2), col]], Math.round(fs * .9)); } }
        else if (e.t === 'etiquette') { var pt = M && e.repere !== false && e.x != null && e.coord !== 'u' ? [M.sx(+e.x), M.sy(+e.y)] : U(+e.u || 0, +e.v || 0), tx = String(e.texte || '').replace(/\{(\w+)\.(\w+)\}/g, function (m0, id, k) { var o = byId[id]; return o ? fmtN(f2P(o, S[id], k, 0), 2) : m0; });
          ctx.globalAlpha *= st.prog; txt(ctx, tx, pt[0], pt[1], col, (e.math ? 'italic 700 ' : '700 ') + Math.round(fs * (e.taille || 1)) + 'px ' + (e.math ? MATHF : SANS), e.align || 'left');
          if (hi) { ctx.font = '700 ' + Math.round(fs * (e.taille || 1)) + 'px ' + SANS; var tw = ctx.measureText(tx).width; f2Spot(ctx, pt[0] - 8 - (e.align === 'center' ? tw / 2 : 0), pt[1] - fs * 1.2, tw + 16, fs * 1.7, hi); } }
      } catch (err) {}
      ctx.restore(); });
    return fig.retenir ? '' : cap; }
  /* v252 — scène réactive (VisualSpec v2) et morphing d'équations : MÊME moteur que le chat (BrioScene → BrioVisual.drawCanvas) ;
     état(t) calculé à chaque image à partir du temps local de la diapo (lecture, déplacement temporel et export reproductibles) */
  function visMorph(ctx, b, V, ph) { var BS = window.BrioScene, BV = window.BrioVisual; if (!BS || !BV) return ''; var M = V._M || (V._M = BS.morphPlan(V.spec.steps)), n = V.spec.steps.length, t = ph.lt != null ? ph.lt : ph.t, segs = (ph.sc && ph.sc.segs) || [], u = 0;
    var anc = V._anc; if (anc === undefined) { anc = V._anc = null; var mots = V.spec.steps.slice(1).map(function (st) { return st.mot; });   /* v252 : chaque transition s'ancre sur le MOT de la narration qui l'annonce (« écrit », « Or », « simplifie ») */
      if (mots.length && mots.every(Boolean) && segs.length && segs[0].start != null) { var prev = -1, ok = true, ts = mots.map(function (m) { var re = new RegExp('(^|[^a-z])' + deacc(m).toLowerCase().replace(/[^a-z0-9 ]/g, '') + '([^a-z]|$)'); for (var i = 0; i < segs.length; i++) { var sg = segs[i], tx = deacc(String(sg.show || sg.say || '')).toLowerCase(), mm = re.exec(tx); if (!mm || sg.start == null) continue; var d = sg.dur || (sg.buf && sg.buf.duration) || 2, tt = sg.start + (mm.index + mm[1].length) / Math.max(1, tx.length) * d; if (tt > prev) { prev = tt; return tt; } } ok = false; return 0; }); if (ok) { for (var q = 0; q < ts.length; q++) ts[q] = Math.max(ts[q], q ? ts[q - 1] + 1.9 : 1.2); anc = V._anc = ts; } } }   /* v253 : chaque étape (y compris l'expression de départ) reste lisible au moins 0,8 s */
    if (anc) { for (var a = 0; a < anc.length; a++) if (t >= anc[a]) u = a + Math.min(1, (t - anc[a]) / 1.1); }
    else if (segs.length >= 2 && segs[0].start != null) { for (var j = 0; j < segs.length && j < n - 1; j++) { var sg = segs[j], st0 = (sg.start || 0) + .25, d = Math.max(.6, Math.min(1.8, (sg.dur || 2) * .6)); if (t >= st0) u = j + Math.min(1, (t - st0) / d); } }   /* transition i ⇔ phrase i de la narration */
    else { var T = Math.max(1, (ph.dur || 8) * .7); u = Math.min(n - 1, t / T * (n - 1)); }
    if (ph.dur && t > ph.dur - 1.2) u = n - 1;   /* l'état final est toujours atteint avant la fin de la diapositive */
    var fs0 = Math.min(46, b.w / 15), meas = function (s, fs) { ctx.save(); ctx.font = '600 ' + Math.round(fs) + 'px "Hanken Grotesk", system-ui, sans-serif'; var w = ctx.measureText(s).width; ctx.restore(); return w; };
    var sc = BS.morphScene(M, Math.min(n - 1, u), b.w, b.h, meas, { theme: 'dark', fsMax: 54, ruleScale: .5 }); BV.drawCanvas(ctx, sc, b, { ink: '#f3f1ff' }); return ''; }   /* la règle est déjà écrite dans la scène (pas de doublon) */
  function visScene(ctx, b, V, ph) { var BS = window.BrioScene, BV = window.BrioVisual; if (!BS || !BV) return ''; var t = ph.lt != null ? ph.lt : ph.t;
    if (!V._G) { V._G = BS.compile(V.spec); } var G = V._G; if (!G.ok) return '';
    var tr = G.tracks.map(function (k) { var c = JSON.parse(JSON.stringify(k)); if (c.start && typeof c.start === 'object' && c.start.mot) { var w = f2WordTime(ph, c.start.mot); c.start = (w == null ? 0 : w) + (+c.start.dec || 0); } return c; }), G2 = Object.assign({}, G, { tracks: tr }), A = BS.at(G2, t), S = BS.State(G, A.vals);
    var kz = Math.max(1, Math.min(1.7, b.w / 440)), sc = BS.scene(G, S, b.w / kz, b.h / kz, { t: t, props: A.props, camera: A.camera, layout: b.h > b.w * .85 && G.panels.length > 1 ? 'portrait' : null });   /* v252 : en 9:16 les panneaux s'empilent */ BV.drawCanvas(ctx, sc, b, { ink: '#f3f1ff' }); return sc.regime || ''; }
  var VIS = { morph: visMorph, scene: visScene, fig2: visFig2, art: visArt, frise: visFrise, carte: visCarte, schema: visSchema, secante: visSecante, limite: visLimite, transfo: visTransfo, integrale: visIntegrale, droite: visDroite, barycentre: visBarycentre, avancement: visAvancement, rc: visRC, trigo: visTrigo, tangente: visTangente, suite: visSuite, vecteurs: visVecteurs, chute: visChute, projectile: visProjectile, plan: visPlan, pendule: visPendule, ressort: visRessort, rotation: visRotation, circuit: visCircuit, champ: visChamp, laplace: visLaplace, lentille: visLentille, dosage: visDosage };
  var VIS_TITLE_AR = { art: ' ', frise: 'خط زمني', carte: 'شبكة العلاقات', schema: 'خطاطة: الأسباب والنتائج' };
  var VIS_TITLE = { art: ' ', schema: 'Causes et conséquences', frise: 'Frise chronologique', carte: 'Carte des relations', secante: 'De la sécante à la tangente', limite: 'Limite : on zoome', transfo: 'Transformer une courbe', integrale: 'L’intégrale : une aire', droite: 'Droite des réels et intervalles', barycentre: 'Barycentre de deux points', avancement: 'Avancement de la réaction', rc: 'Dipôle RC : charge du condensateur', trigo: 'Cercle trigonométrique', tangente: 'Tangente et variations', suite: 'Suite récurrente', vecteurs: 'Vecteurs', chute: 'Chute libre et énergie', projectile: 'Mouvement d’un projectile', plan: 'Plan incliné : travail et énergie', pendule: 'Pendule : échanges d’énergie', ressort: 'Oscillateur à ressort', rotation: 'Rotation autour d’un axe fixe', circuit: 'Circuit : transferts d’énergie', champ: 'Champ électrostatique', laplace: 'Rails de Laplace', lentille: 'Lentille convergente', dosage: 'Dosage acide-base' };
  /* panneau complet : titre, scène, phrase « à retenir » */
  /* ILLUSTRATION de scène non scientifique : photo (Ken Burns dans le cadre) ou, en repli instantané,
     infographie vectorielle animée selon le thème (échiquier, globe, livre, sablier, arabesque, réseau d'idées) */
  function motifOf(t, dom) { t = deacc(String(t || '')).toLowerCase();
    if (/echec|chess|شطرنج|grand ?maitre|carlsen|kasparov/.test(t)) return 'echecs';
    if (dom === 'islam' || /islam|coran|quran|prophete|الإيمان|القرآن|الحديث|السنة النبوية|فقه/.test(t)) return 'arabesque';
    if (dom === 'lit' || /roman|poesie|poeme|auteur|ecrivain|livre|lecture|theatre|رواية|شعر|كتاب/.test(t)) return 'livre';
    if (/geograph|pays|monde|continent|climat|population|economie|commerce|mondialisation|جغرافيا|العالم|التنمية|الاقتصاد|المجال/.test(t)) return 'globe';
    if (dom === 'hg' || /histoire|guerre|siecle|empire|revolution|traite|التاريخ|الحرب|القرن|معاهدة|الاستعمار/.test(t)) return 'sablier';
    return 'reseau'; }
  function visArt(ctx, b, V, ph) {
    var t = ph.t || 0, tm = ph.time || 0, cx = b.x + b.w / 2, cy = b.y + b.h / 2, R = Math.min(b.w, b.h) * .44, a = ph.acc || '#ffd36b', m = V.s('motif', 'reseau');
    if (ph.photo) { var im = ph.photo, p = clamp(ph.p || 0, 0, 1), z = 1.04 + .12 * p, sca = Math.max(b.w / im.width, b.h / im.height) * z, w = im.width * sca, h = im.height * sca;
      ctx.drawImage(im, b.x + (b.w - w) / 2 + (w - b.w) * .35 * (p - .5), b.y + (b.h - h) / 2 + (h - b.h) * .2 * (.5 - p), w, h);
      var gv = ctx.createLinearGradient(0, b.y, 0, b.y + b.h); gv.addColorStop(0, 'rgba(8,6,20,.05)'); gv.addColorStop(1, 'rgba(8,6,20,.45)'); ctx.fillStyle = gv; ctx.fillRect(b.x, b.y, b.w, b.h); return ''; }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (m === 'echecs') { var n = 8, sz = Math.min(b.w, b.h) * .92 / n, x0 = cx - sz * n / 2, y0 = cy - sz * n / 2, path = [[1, 7], [2, 5], [4, 4], [5, 2], [3, 1], [4, 3], [6, 4], [7, 6]], k = Math.floor(t * 1.6) % (path.length + 3);
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? 'rgba(181,136,99,.92)' : 'rgba(240,217,181,.92)'; ctx.fillRect(x0 + i * sz, y0 + j * sz, sz + .5, sz + .5); }
      path.slice(0, Math.min(k, path.length)).forEach(function (q, qi) { var fade = qi === Math.min(k, path.length) - 1 ? .75 + .25 * Math.sin(tm * 6) : .45; ctx.fillStyle = 'rgba(255,211,107,' + fade + ')'; ctx.fillRect(x0 + q[0] * sz + 2, y0 + q[1] * sz + 2, sz - 4, sz - 4); });
      ctx.strokeStyle = 'rgba(30,20,60,.75)'; ctx.lineWidth = Math.max(2, sz * .07); ctx.beginPath(); path.slice(0, Math.min(k, path.length)).forEach(function (q, qi) { var X = x0 + (q[0] + .5) * sz, Y = y0 + (q[1] + .5) * sz; if (qi) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
      var pc = path[Math.max(0, Math.min(k, path.length) - 1)]; ctx.font = Math.round(sz * .82) + 'px "Noto Sans Symbols 2","Segoe UI Symbol","DejaVu Sans",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#141019'; ctx.fillText('♞', x0 + (pc[0] + .5) * sz, y0 + (pc[1] + .55) * sz);
      ctx.fillText('♛', x0 + 3.5 * sz, y0 + 7.55 * sz); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#141019'; ctx.lineWidth = 1; ctx.fillText('♚', x0 + 4.5 * sz, y0 + .55 * sz); ctx.strokeText('♚', x0 + 4.5 * sz, y0 + .55 * sz);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, sz * n, sz * n); }
    else if (m === 'globe') { var rot = tm * .35; ctx.fillStyle = 'rgba(40,90,160,.35)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(160,210,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      for (var g = 0; g < 6; g++) { var ph2 = ((g / 6 + rot / (Math.PI * 2)) % 1) * Math.PI, rx = Math.abs(Math.cos(ph2)) * R; ctx.globalAlpha = .35 + .5 * Math.sin(ph2); ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(1, rx), R, 0, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = .55; for (var l = -2; l <= 2; l++) { var yy = cy + l * R * .38, rr2 = Math.sqrt(Math.max(0, R * R - (yy - cy) * (yy - cy))); ctx.beginPath(); ctx.ellipse(cx, yy, rr2, rr2 * .12, 0, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1; for (var d = 0; d < 5; d++) { var an = rot * 1.4 + d * 1.26, dx = Math.cos(an) * R * .7, vis = Math.sin(an) > -.2; if (!vis) continue; ctx.fillStyle = a; ctx.beginPath(); ctx.arc(cx + dx, cy + Math.sin(d * 2.1) * R * .5, 5 + 2 * Math.sin(tm * 4 + d), 0, 7); ctx.fill(); } }
    else if (m === 'livre') { var bw = R * 1.9, bh = R * 1.2, bx = cx - bw / 2, by = cy - bh / 2 + R * .1;
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, by + 10); ctx.quadraticCurveTo(cx - bw * .25, by - 8, bx, by); ctx.lineTo(bx, by + bh); ctx.quadraticCurveTo(cx - bw * .25, by + bh - 14, cx, by + bh + 6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx, by + 10); ctx.quadraticCurveTo(cx + bw * .25, by - 8, bx + bw, by); ctx.lineTo(bx + bw, by + bh); ctx.quadraticCurveTo(cx + bw * .25, by + bh - 14, cx, by + bh + 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,30,70,.35)'; ctx.lineWidth = 3; for (var li = 0; li < 6; li++) { var ly = by + bh * (.2 + li * .12), w2 = (bw / 2 - 30) * clamp(t * .8 - li * .15, 0, 1); ctx.beginPath(); ctx.moveTo(bx + 18, ly); ctx.lineTo(bx + 18 + w2, ly); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx + 14, ly); ctx.lineTo(cx + 14 + w2, ly); ctx.stroke(); }
      var fl = (tm * .5) % 1, fw = Math.cos(fl * Math.PI) * bw / 2; ctx.fillStyle = 'rgba(255,240,210,.85)'; ctx.beginPath(); ctx.moveTo(cx, by + 10); ctx.quadraticCurveTo(cx + fw * .5, by - 14, cx + fw, by + 2); ctx.lineTo(cx + fw, by + bh); ctx.quadraticCurveTo(cx + fw * .5, by + bh - 8, cx, by + bh + 6); ctx.closePath(); ctx.fill(); }
    else if (m === 'sablier') { var hw = R * .62, hh = R * .95, sand = (tm * .12) % 1; ctx.strokeStyle = a; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - hw, cy - hh); ctx.lineTo(cx + hw, cy - hh); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx + hw, cy + hh); ctx.lineTo(cx - hw, cy + hh); ctx.lineTo(cx - 6, cy); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,211,107,.85)'; var top = 1 - sand; ctx.beginPath(); ctx.moveTo(cx - hw * top * .95, cy - hh * top); ctx.lineTo(cx + hw * top * .95, cy - hh * top); ctx.lineTo(cx, cy - 4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - hw * .95, cy + hh - 2); ctx.lineTo(cx + hw * .95, cy + hh - 2); ctx.lineTo(cx, cy + hh - hh * sand * .9); ctx.closePath(); ctx.fill();
      ctx.fillRect(cx - 1.5, cy, 3, hh * .9); ctx.fillStyle = a; ctx.fillRect(cx - hw - 14, cy - hh - 10, hw * 2 + 28, 8); ctx.fillRect(cx - hw - 14, cy + hh + 2, hw * 2 + 28, 8); }
    else if (m === 'arabesque') { ctx.translate(cx, cy); ctx.rotate(tm * .12); for (var ring = 0; ring < 3; ring++) { var rr3 = R * (1 - ring * .3); ctx.strokeStyle = ring === 1 ? a : 'rgba(167,243,208,.75)'; ctx.lineWidth = ring === 1 ? 3 : 2;
        for (var sq = 0; sq < 2; sq++) { ctx.save(); ctx.rotate(sq * Math.PI / 4 + ring * .2); ctx.strokeRect(-rr3 * .7, -rr3 * .7, rr3 * 1.4, rr3 * 1.4); ctx.restore(); } }
      ctx.fillStyle = a; ctx.beginPath(); for (var st8 = 0; st8 < 16; st8++) { var an2 = st8 * Math.PI / 8, rr4 = st8 % 2 ? R * .12 : R * .26; ctx.lineTo(Math.cos(an2) * rr4, Math.sin(an2) * rr4); } ctx.closePath(); ctx.fill(); }
    else { var N = 9, pts = []; for (var q2 = 0; q2 < N; q2++) { var an3 = q2 / N * Math.PI * 2 + Math.sin(tm * .4 + q2) * .08, rad = q2 % 3 === 0 ? R * .45 : R * .9; pts.push([cx + Math.cos(an3) * rad, cy + Math.sin(an3) * rad * .8]); }
      var shown = clamp(t * 1.5, 0, N); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
      pts.forEach(function (P, i) { if (i >= shown) return; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(P[0], P[1]); ctx.stroke(); var Q2 = pts[(i + 1) % N]; if (i + 1 < shown) { ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q2[0], Q2[1]); ctx.stroke(); } });
      pts.forEach(function (P, i) { if (i >= shown) return; ctx.fillStyle = i % 3 === 0 ? a : '#cfe6ff'; ctx.beginPath(); ctx.arc(P[0], P[1], 7 + 2 * Math.sin(tm * 3 + i), 0, 7); ctx.fill(); });
      var pu = 1 + .06 * Math.sin(tm * 3); ctx.fillStyle = a; ctx.beginPath(); ctx.arc(cx, cy, R * .16 * pu, 0, 7); ctx.fill(); ctx.strokeStyle = a; ctx.globalAlpha = .4; ctx.beginPath(); ctx.arc(cx, cy, R * .3 * pu, 0, 7); ctx.stroke(); }
    ctx.restore(); return ''; }
  function drawVis(ctx, box, V, ph) {
    ctx.save(); rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.fillStyle = 'rgba(8,6,20,.42)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.stroke();
    var title = V.s('titre|title|contexte', (ph.rtl && VIS_TITLE_AR[V.type]) || VIS_TITLE[V.type] || ''), fs = clamp(Math.min(box.w, box.h) * .05, 17, 24);
    ctx.font = '800 ' + fs + 'px ' + SANS; ctx.fillStyle = ph.acc; ctx.textAlign = ph.rtl ? 'right' : 'left'; try { ctx.direction = ph.rtl ? 'rtl' : 'ltr'; } catch (e) {} var tl = title; while (tl.length > 8 && ctx.measureText(tl).width > box.w - 36) tl = tl.slice(0, -2); if (tl !== title) tl += '…'; ctx.fillText(tl, ph.rtl ? box.x + box.w - 18 : box.x + 18, box.y + fs + 12);
    var capH = Math.round(fs * 2.9), inner = { x: box.x + 14, y: box.y + fs + 26, w: box.w - 28, h: box.h - fs - 26 - capH - 8 };
    ctx.save(); rr(ctx, box.x + 2, box.y + 2, box.w - 4, box.h - 4, 16); ctx.clip();
    var cap = ''; try { cap = VIS[V.type](ctx, inner, V, ph) || ''; } catch (e) { cap = ''; }
    ctx.restore();
    var note = String(V.s('retenir|note', '') || cap).replace(/\u20d7/g, ''), ca = Q(ph.p, M1, M1 + .08);
    if (note && ca > 0) { ctx.globalAlpha = ca; var cy = box.y + box.h - capH - 6; ctx.fillStyle = 'rgba(255,211,107,.12)'; rr(ctx, box.x + 10, cy, box.w - 20, capH, 12); ctx.fill(); ctx.fillStyle = ph.acc; rr(ctx, box.x + 10, cy, 5, capH, 3); ctx.fill();
      ctx.font = '600 ' + Math.round(fs * .8) + 'px ' + SANS; ctx.fillStyle = '#fff'; var lines = wrap(ctx, note, box.w - 52); if (lines.length > 2) { ctx.font = '600 ' + Math.round(fs * .68) + 'px ' + SANS; lines = wrap(ctx, note, box.w - 52).slice(0, 3); }
      var lh = lines.length > 2 ? fs * .8 : fs * 1.02; if (ph.rtl) ctx.textAlign = 'right'; lines.forEach(function (l, i) { ctx.fillText(l, ph.rtl ? box.x + box.w - 26 : box.x + 26, cy + capH / 2 - (lines.length - 1) * lh / 2 + i * lh + fs * .3); }); }
    ctx.restore();
  }




  /* ===================================================================
     ANIMATIONS DE CONSTRUCTION : on voit la notion NAÎTRE
     sécante → tangente · limite (zoom) · transformations · intégrale (aire)
  =================================================================== */
  function fnOf(V, def) { var ex = String(V.s('f|fonction', def)).replace(/^\s*(?:f\s*\(\s*x\s*\)|y)\s*=\s*/i, ''), f; try { f = compile(ex); } catch (e) { return null; } return { f: f, ex: ex }; }
  function plotFrame(ctx, sc, A, B, lo, hi, fs) {   /* repère + graduations ; renvoie les fonctions d'échelle */
    var P = 16, X = sc.x + P + 18, Y = sc.y + P, Wd = sc.w - 2 * P - 18, Ht = sc.h - 2 * P;
    var M = { X: X, Y: Y, W: Wd, H: Ht, sx: function (x) { return X + (x - A) / (B - A) * Wd; }, sy: function (y) { return Y + Ht - (y - lo) / (hi - lo) * Ht; } };
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
    if (lo <= 0 && hi >= 0) { ctx.beginPath(); ctx.moveTo(X, M.sy(0)); ctx.lineTo(X + Wd, M.sy(0)); ctx.stroke(); }
    if (A <= 0 && B >= 0) { ctx.beginPath(); ctx.moveTo(M.sx(0), Y); ctx.lineTo(M.sx(0), Y + Ht); ctx.stroke(); }
    ctx.font = '600 ' + Math.round(fs * .72) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.textAlign = 'center'; var st = niceStep(B - A);
    for (var gx = Math.ceil(A / st) * st; gx <= B + 1e-9; gx += st) if (Math.abs(gx) > 1e-9) ctx.fillText(fmtN(gx, 2), M.sx(gx), clamp(M.sy(0) + 17, Y + 12, Y + Ht));
    return M;
  }
  function curve(ctx, M, f, A, B, col, lw, upto) { upto = upto == null ? 1 : upto; var N = 240, pen = false; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
    var py = null; for (var i = 0; i <= N * upto; i++) { var x = A + (B - A) * i / N, y = f(x); if (!isFinite(y) || M.sy(y) < M.Y - M.H || M.sy(y) > M.Y + 2 * M.H) { pen = false; continue; } var Y = M.sy(y); if (pen && py != null && Math.abs(Y - py) > M.H * .8) pen = false;   /* v250 : saut (asymptote) → on lève le crayon, jamais de trait vertical parasite */
      if (!pen) { ctx.moveTo(M.sx(x), Y); pen = true; } else ctx.lineTo(M.sx(x), Y); py = Y; } ctx.stroke(); }
  function yRange(f, A, B) { var ys = []; for (var i = 0; i <= 200; i++) { var v = f(A + (B - A) * i / 200); if (isFinite(v)) ys.push(v); } ys.sort(function (u, w) { return u - w; }); if (!ys.length) return [-1, 1];
    var lo = ys[Math.floor(ys.length * .03)], hi = ys[Math.ceil(ys.length * .97) - 1]; if (!(hi > lo)) { lo -= 1; hi += 1; } var p = (hi - lo) * .15; lo -= p; hi += p; if (lo > 0) lo = -(hi - lo) * .08; if (hi < 0) hi = (hi - lo) * .08; return [lo, hi]; }
  function visSecante(ctx, b, V, ph) {
    var F = fnOf(V, 'x^2'); if (!F) return ''; var f = F.f, a = V.n('a|x0', 1), A = V.n('xmin', a - 2.5), B = V.n('xmax', a + 3), r = yRange(f, A, B), L = splitBox(b, .66), fs = clamp(Math.min(L.scene.w, L.scene.h) * .052, 15, 22), p = ph.p;
    ctx.save(); ctx.beginPath(); ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h); ctx.clip(); var M = plotFrame(ctx, L.scene, A, B, r[0], r[1], fs);
    curve(ctx, M, f, A, B, ph.acc, 4, Q(p, 0, .15));
    var h0 = Math.min(2.2, B - a - .1), t = Q(p, .18, .82), h = h0 * Math.pow(.004 / h0, easeIO(t)), fa = f(a), fb = f(a + h), m = (fb - fa) / h, d = (f(a + 1e-5) - f(a - 1e-5)) / 2e-5, span = (B - A);
    if (p > .16) { var fin = p > .84, mm = fin ? d : m; ctx.strokeStyle = fin ? '#ffd36b' : '#fff'; ctx.lineWidth = fin ? 3.5 : 2.5; ctx.globalAlpha = .95; ctx.beginPath(); ctx.moveTo(M.sx(a - span), M.sy(fa - mm * span)); ctx.lineTo(M.sx(a + span), M.sy(fa + mm * span)); ctx.stroke(); ctx.globalAlpha = 1;
      if (!fin) { ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(134,227,173,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M.sx(a), M.sy(fa)); ctx.lineTo(M.sx(a + h), M.sy(fa)); ctx.lineTo(M.sx(a + h), M.sy(fb)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#86e3ad'; ctx.beginPath(); ctx.arc(M.sx(a + h), M.sy(fb), 7, 0, 7); ctx.fill(); if (h > .25) txt(ctx, 'h', (M.sx(a) + M.sx(a + h)) / 2, M.sy(fa) + 20, '#86e3ad', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(M.sx(a), M.sy(fa), 8, 0, 7); ctx.fill(); txt(ctx, 'A', M.sx(a) - 12, M.sy(fa) - 12, '#fff', 'italic 700 ' + fs + 'px ' + MATHF, 'right'); }
    ctx.restore();
    chips(ctx, L.side, [['f(x) = ' + F.ex.replace(/\*/g, '·'), ph.acc], p > .16 ? ['h = ' + fmtN(h, 3), '#86e3ad'] : null, p > .16 ? ['pente sécante = ' + fmtN(m, 3), '#fff'] : null, p > .84 ? ['h → 0 : f′(' + fmtN(a, 2) + ') = ' + fmtN(d, 3), '#ffd36b'] : null], Math.round(fs * .92));
    return 'Quand h tend vers 0, la sécante pivote et devient la tangente : sa pente (f(a+h) − f(a))/h tend vers f′(a).';
  }
  function visLimite(ctx, b, V, ph) {
    var F = fnOf(V, 'sin(x)/x'); if (!F) return ''; var f = F.f, a = V.n('a|x0', 0), inf = /inf|∞/.test(String(V.s('a|x0', '') || '') + ' ' + deacc(V.raw).replace(/^[^;]*/, '')) || /infini/.test(deacc(V.raw)), p = ph.p, L = splitBox(b, .66), fs = clamp(Math.min(L.scene.w, L.scene.h) * .052, 15, 22);
    var lim; if (inf) { lim = f(1e6); } else { var l1 = f(a - 1e-6), l2 = f(a + 1e-6); lim = Math.abs(l1 - l2) < 1e-3 * Math.max(1, Math.abs(l1)) ? (l1 + l2) / 2 : NaN; }
    var big = !isFinite(lim) || Math.abs(lim) > 1e5, z = easeIO(Q(p, .25, .85)), W0 = inf ? 10 : 4, Wz = inf ? 60 : .25, Wn = W0 * Math.pow(Wz / W0, z);
    var A = inf ? 0 : a - Wn, B = inf ? Wn : a + Wn, r = yRange(f, A, B); if (!big && isFinite(lim)) { var hh = Math.max(Math.abs(r[1] - lim), Math.abs(lim - r[0]), 1e-3) * (inf ? 1.3 : 1); r = [lim - hh, lim + hh]; }
    ctx.save(); ctx.beginPath(); ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h); ctx.clip(); var M = plotFrame(ctx, L.scene, A, B, r[0], r[1], fs);
    curve(ctx, M, f, A, B, ph.acc, 4, Q(p, 0, .18));
    if (!big && isFinite(lim)) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,211,107,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M.X, M.sy(lim)); ctx.lineTo(M.X + M.W, M.sy(lim)); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'ℓ = ' + fmtN(lim, 3), M.X + M.W - 4, M.sy(lim) - 8, '#ffd36b', '700 ' + fs + 'px ' + SANS, 'right'); }
    if (!inf) { ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(M.sx(a), M.Y); ctx.lineTo(M.sx(a), M.Y + M.H); ctx.stroke(); ctx.setLineDash([]); }
    var xs = inf ? Wn * .85 : a + Wn * .6 * (1 - .9 * Q(p, .2, .9)), ys = f(xs), rows = [['f(x) = ' + F.ex.replace(/\*/g, '·'), ph.acc]];
    if (p > .18 && isFinite(ys)) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(M.sx(xs), clamp(M.sy(ys), M.Y, M.Y + M.H), 8, 0, 7); ctx.fill(); rows.push(['x = ' + fmtN(xs, 4), '#fff']); rows.push(['f(x) = ' + fmtN(ys, 4), '#86e3ad']); }
    if (p > .2) rows.push([(inf ? 'zoom : x jusqu’à ' : 'zoom ×') + fmtN(inf ? Wn : W0 / Wn, 0), 'rgba(255,255,255,.6)']);
    if (p > .86) rows.push([(inf ? 'lim x→+∞ ' : 'lim x→' + fmtN(a, 2) + ' ') + 'f(x) = ' + (big ? (ys > 0 ? '+∞' : '−∞') : fmtN(lim, 3)), '#ffd36b']);
    ctx.restore(); chips(ctx, L.side, rows, Math.round(fs * .9));
    return big ? 'Les valeurs de f deviennent aussi grandes qu’on veut : la limite est infinie (asymptote verticale).' : 'On zoome de plus en plus : les valeurs de f(x) se rapprochent autant qu’on veut de ℓ — c’est la définition de la limite.';
  }
  function visTransfo(ctx, b, V, ph) {
    var F = fnOf(V, 'x^2'); if (!F) return ''; var f = F.f, a = V.n('a|h', 0), k = V.n('k', 1), c = V.n('b|c|v', 0), p = ph.p, t = easeIO(Q(p, .3, .8)), L = splitBox(b, .66), fs = clamp(Math.min(L.scene.w, L.scene.h) * .052, 15, 22);
    if (!a && k === 1 && !c) { a = -2; c = 1; } var A = V.n('xmin', -5), B = V.n('xmax', 5);
    function g(x) { return (1 + (k - 1) * t) * f(x + a * t) + c * t; } function gEnd(x) { return k * f(x + a) + c; }
    var r1 = yRange(f, A, B), r2 = yRange(gEnd, A, B), r = [Math.min(r1[0], r2[0]), Math.max(r1[1], r2[1])];
    ctx.save(); ctx.beginPath(); ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h); ctx.clip(); var M = plotFrame(ctx, L.scene, A, B, r[0], r[1], fs);
    ctx.setLineDash([7, 6]); curve(ctx, M, f, A, B, 'rgba(255,255,255,.45)', 3, Q(p, 0, .2)); ctx.setLineDash([]);
    if (p > .25) { curve(ctx, M, g, A, B, ph.acc, 4.5); var x0 = 0, y0 = f(x0); if (isFinite(y0) && (a || c)) { var x1 = x0 - a * t, y1 = g(x1); arrow(ctx, M.sx(x0), M.sy(y0), M.sx(x1), M.sy(y1), '#ffd36b', 3); } }
    ctx.restore();
    var expr = (k !== 1 ? fmtN(k, 2) + '·' : '') + 'f(x' + (a ? (a > 0 ? ' + ' : ' − ') + fmtN(Math.abs(a), 2) : '') + ')' + (c ? (c > 0 ? ' + ' : ' − ') + fmtN(Math.abs(c), 2) : '');
    chips(ctx, L.side, [['f(x) = ' + F.ex.replace(/\*/g, '·'), 'rgba(255,255,255,.75)'], p > .25 ? ['g(x) = ' + expr, ph.acc] : null, a && p > .5 ? ['translation horizontale ' + (a > 0 ? '← ' : '→ ') + fmtN(Math.abs(a), 2), '#ffd36b'] : null, c && p > .5 ? ['translation verticale ' + (c > 0 ? '↑ ' : '↓ ') + fmtN(Math.abs(c), 2), '#ffd36b'] : null, k !== 1 && p > .5 ? ['dilatation verticale ×' + fmtN(k, 2), '#ffd36b'] : null], Math.round(fs * .9));
    return 'f(x + a) décale la courbe de a vers la GAUCHE (si a > 0) ; f(x) + b la monte de b ; k·f(x) l’étire verticalement.';
  }
  function visIntegrale(ctx, b, V, ph) {
    var F = fnOf(V, 'x^2'); if (!F) return ''; var f = F.f, a = V.n('a|borne1', 0), bb = V.n('b|borne2', 2), p = ph.p, L = splitBox(b, .66), fs = clamp(Math.min(L.scene.w, L.scene.h) * .052, 15, 22); if (!(bb > a)) bb = a + 2;
    var A = a - (bb - a) * .35, B = bb + (bb - a) * .35, r = yRange(f, A, B);
    var S = 0, n2 = 400; for (var i = 0; i <= n2; i++) { var w = (i === 0 || i === n2) ? 1 : (i % 2 ? 4 : 2); S += w * f(a + (bb - a) * i / n2); } S *= (bb - a) / n2 / 3;
    var steps = [2, 4, 8, 16, 32, 64], si = Math.min(steps.length - 1, Math.floor(Q(p, .2, .8) * steps.length)), n = steps[si], dx = (bb - a) / n, R = 0;
    ctx.save(); ctx.beginPath(); ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h); ctx.clip(); var M = plotFrame(ctx, L.scene, A, B, r[0], r[1], fs);
    if (p > .18 && p < .86) { for (var j = 0; j < n; j++) { var xm = a + (j + .5) * dx, y = f(xm); if (!isFinite(y)) continue; R += y * dx;
        ctx.fillStyle = y >= 0 ? 'rgba(143,208,255,.32)' : 'rgba(255,143,143,.32)'; ctx.strokeStyle = 'rgba(143,208,255,.85)'; ctx.lineWidth = 1.2; var x0 = M.sx(a + j * dx), x1 = M.sx(a + (j + 1) * dx), y0 = M.sy(0), y1 = M.sy(y);
        ctx.fillRect(x0, Math.min(y0, y1), x1 - x0, Math.abs(y1 - y0)); ctx.strokeRect(x0, Math.min(y0, y1), x1 - x0, Math.abs(y1 - y0)); } }
    if (p >= .86) { ctx.beginPath(); ctx.moveTo(M.sx(a), M.sy(0)); for (var k2 = 0; k2 <= 120; k2++) { var xx = a + (bb - a) * k2 / 120; ctx.lineTo(M.sx(xx), M.sy(f(xx))); } ctx.lineTo(M.sx(bb), M.sy(0)); ctx.closePath(); ctx.fillStyle = 'rgba(255,211,107,' + (.35 * Q(p, .86, .92)) + ')'; ctx.fill(); }
    curve(ctx, M, f, A, B, ph.acc, 4, Q(p, 0, .18));
    [a, bb].forEach(function (x, i) { ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(M.sx(x), M.Y); ctx.lineTo(M.sx(x), M.Y + M.H); ctx.stroke(); ctx.setLineDash([]); txt(ctx, i ? 'b' : 'a', M.sx(x), M.Y + 14, '#fff', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); });
    ctx.restore();
    chips(ctx, L.side, [['f(x) = ' + F.ex.replace(/\*/g, '·'), ph.acc], p > .18 && p < .86 ? [n + ' rectangles', '#8fd0ff'] : null, p > .18 && p < .86 ? ['somme ≈ ' + fmtN(R, 4), '#fff'] : null, p >= .86 ? ['∫ de ' + fmtN(a, 2) + ' à ' + fmtN(bb, 2) + ' = ' + fmtN(S, 4), '#ffd36b'] : null], Math.round(fs * .9));
    return 'Plus les rectangles sont fins, plus leur somme se rapproche de l’aire sous la courbe : c’est l’intégrale.';
  }

  /* ===================================================================
     LE TABLEAU DU PROF : tableaux de variations / de signes animés,
     calculs écrits ligne par ligne à la craie.
     Syntaxe (une ligne de la leçon) :
       Variations: x: -∞ | -1 | 1 | +∞ ; f'(x): + | 0 | - | 0 | + ; f(x): -∞ ↗ 2 ↘ -2 ↗ +∞
       Signes: x: -∞ | -1 | 2 | +∞ ; x+1: - | 0 | + | + ; x-2: - | - | 0 | + ; P(x): + | 0 | - | 0 | +
  =================================================================== */
  var ARW = /^(↗|↘|→|\/|\\|nearrow|searrow|croit|croît|decroit|décroît|monte|descend|up|down)$/i;
  function tabTok(v) { v = String(v == null ? '' : v).trim();
    return v.replace(/^\+?\s*(inf|infini|infty|∞)$/i, '+∞').replace(/^-\s*(inf|infini|infty|∞)$/i, '−∞').replace(/^\+∞$/, '+∞').replace(/^-/, '−'); }
  function parseTab(spec, kind) {
    spec = String(spec || '').replace(/[`$*]/g, '').replace(/\\infty/g, '∞').replace(/\\nearrow/g, '↗').replace(/\\searrow/g, '↘').trim(); if (!spec) return null;
    var parts = spec.split(/\s*[;\n]\s*/), rows = [];
    parts.forEach(function (p) { var m = p.match(/^([^:|]{1,32}?)\s*:\s*(.*)$/); if (m) rows.push({ lab: m[1].trim(), raw: m[2] }); else if (rows.length && p) rows[rows.length - 1].raw += ';' + p; });
    if (rows.length < 2) return null;
    function cells(raw) { raw = String(raw || '').trim(); return (raw.indexOf('|') >= 0 ? raw.split('|') : raw.split(/\s*,\s*|\s+/)).map(function (x) { return x.trim(); }); }
    var xs = cells(rows[0].raw).filter(function (x) { return x !== ''; }).map(tabTok), n = xs.length; if (n < 2 || n > 7) return null;
    var out = { kind: kind, xs: xs, rows: [] };
    rows.slice(1, 6).forEach(function (r) {
      var raw = r.raw.replace(/([↗↘])/g, ' $1 '), toks = (raw.indexOf('|') >= 0 ? raw.split('|') : raw.split(/\s+/)).map(function (x) { return x.trim(); });
      var isVar = toks.some(function (t) { return ARW.test(t) || /[↗↘]/.test(t); });
      if (isVar) {   /* ligne de variations : valeurs aux colonnes x, flèches entre */
        var flat = []; toks.forEach(function (t) { String(t).split(/\s+/).forEach(function (u) { if (u !== '') flat.push(u); }); });
        var vals = new Array(n).fill(''), arr = new Array(n - 1).fill(null), col = 0, hadVal = false;
        flat.forEach(function (t) { if (col > n - 1) return;
          if (ARW.test(t) || /^[↗↘]$/.test(t)) { if (col < n - 1) arr[col] = /↗|\/|croit|croît|nearrow|monte|up/i.test(t) && !/d[ée]cro/i.test(t) ? 1 : -1; col++; hadVal = false; }
          else if (t === '||') { vals[col] = (vals[col] ? vals[col] + ' ' : '') + '||'; }
          else { if (hadVal && col < n - 1) { col++; } vals[col] = vals[col] ? vals[col] + ' ' + tabTok(t) : tabTok(t); hadVal = true; } });
        var lev = vals.map(function (v, i) { var a = i > 0 ? arr[i - 1] : null, b = i < n - 1 ? arr[i] : null;
          if (a === 1 && b === -1) return 0; if (a === -1 && b === 1) return 1; if (a === 1 || b === -1) return 0; if (a === -1 || b === 1) return 1; return .5; });
        var levLR = vals.map(function (v, i) { if (!/\|\|/.test(v) || String(v).replace(/\|\|/g, ' ').trim().split(/\s+/).length < 2) return null; var a = i > 0 ? arr[i - 1] : null, b = i < n - 1 ? arr[i] : null; return [a === 1 ? 0 : a === -1 ? 1 : .5, b === 1 ? 1 : b === -1 ? 0 : .5]; });   /* v250 : −∞ || +∞ : chaque côté à sa hauteur */
        out.rows.push({ lab: r.lab, type: 'var', vals: vals, arr: arr, lev: lev, levLR: levLR });
      } else {   /* ligne de signes : intervalles (+ éventuellement valeurs aux points intérieurs) */
        var c = toks; if (c.length && c[0] === '' && c.length > n) c = c.slice(1);
        var seg = new Array(n - 1).fill(''), pt = new Array(n).fill('');
        /* lecture séquentielle : « 0 » ou « || » = valeur en un point de x ; un signe = l'intervalle suivant */
        var kk = 0; c.forEach(function (tk) { tk = String(tk || '').trim(); if (!tk) return; if (/^(0|\|\|)$/.test(tk)) { if (kk > 0 && kk < n) pt[kk] = tk; } else if (kk < n - 1) { seg[kk] = tk; kk++; } });
        out.rows.push({ lab: r.lab, type: 'sign', seg: seg.map(tabTok), pt: pt.map(function (v) { return v === '||' ? '||' : tabTok(v); }) });
      }
    });
    return out.rows.length ? out : null;
  }
  /* v251 — tableau de variations UNIVERSEL : construit depuis les données structurées (VariationSpec), jamais reparsé depuis du texte */
  function tabFromSpec(V) { if (!V || !Array.isArray(V.breakpoints)) return null; var bp = V.breakpoints, n = bp.length, arr = V.arrows.slice(), xs = bp.map(function (b) { return b.x + (b.kind === 'interdite' || b.kind === 'trou' ? '||' : ''); });
    var pt = bp.map(function (b) { return b.kind === 'critique' ? '0' : (b.kind === 'interdite' || b.kind === 'trou') ? '||' : ''; }), seg = V.signs.map(function (x) { return x.signe; });
    var vals = bp.map(function (b, i) { var v = V.values.filter(function (z) { return z.at === i; })[0] || {}; return v.gauche != null ? String(v.gauche).replace(/\s+/g, '') + ' ' + String(v.droite).replace(/\s+/g, '') : String(v.val == null ? '' : v.val).replace(/\s+/g, ''); });
    var lev = vals.map(function (v, i) { var a = i > 0 ? arr[i - 1] : null, b = i < n - 1 ? arr[i] : null; if (a === 1 && b === -1) return 0; if (a === -1 && b === 1) return 1; if (a === 1 || b === -1) return 0; if (a === -1 || b === 1) return 1; return .5; });
    var levLR = bp.map(function (b, i) { if (!(b.kind === 'interdite' || b.kind === 'trou')) return null; var a = i > 0 ? arr[i - 1] : null, c = i < n - 1 ? arr[i] : null; return [a === 1 ? 0 : a === -1 ? 1 : .5, c === 1 ? 1 : c === -1 ? 0 : .5]; });
    return { kind: 'var', xs: xs, rows: [{ lab: (V.fn || 'f') + "'(x)", type: 'sign', seg: seg, pt: pt }, { lab: (V.fn || 'f') + '(x)', type: 'var', vals: vals, arr: arr, lev: lev, levLR: levLR }] }; }
  function drawTab(ctx, box, T, p, acc, time, rtl) {
    ctx.save(); rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.fillStyle = 'rgba(8,6,20,.46)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.stroke();
    var n = T.xs.length, units = 1 + T.rows.reduce(function (s, r) { return s + (r.type === 'var' ? 2.3 : 1); }, 0);
    var tfs = clamp(Math.min(box.w, box.h) * .055, 17, 24); ctx.font = '800 ' + tfs + 'px ' + SANS; ctx.fillStyle = acc; ctx.textAlign = 'left';
    ctx.fillText(T.kind === 'sign' ? (rtl ? 'جدول الإشارات' : 'Tableau de signes') : (rtl ? 'جدول التغيرات' : 'Tableau de variations'), box.x + 18, box.y + tfs + 12);
    var gx = box.x + 18, gy = box.y + tfs + 28, gw = box.w - 36, gh = box.h - tfs - 44, U = gh / units, fs = clamp(Math.min(U * .5, gw / (n * 3.2)), 15, 30);
    ctx.font = 'italic 700 ' + fs + 'px ' + MATHF; var lw = 0; T.rows.concat([{ lab: 'x' }]).forEach(function (r) { lw = Math.max(lw, ctx.measureText(math(r.lab)).width); }); lw = clamp(lw + 30, 70, gw * .3);
    var cx0 = gx + lw, cw = gw - lw, colX = function (i) { return cx0 + cw * (0.07 + 0.86 * i / (n - 1)); };
    /* chronologie : grille → valeurs de x → chaque ligne, case par case */
    var pg = Q(p, 0, .12), px = Q(p, .1, .28), cellsTotal = T.rows.reduce(function (s, r) { return s + (r.type === 'var' ? n : 2 * n - 1); }, 0), done = Q(p, .28, .92) * cellsTotal, consumed = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(gx, gy, gw * pg, gh); ctx.stroke();
    var yy = gy; ctx.beginPath(); ctx.moveTo(cx0, gy); ctx.lineTo(cx0, gy + gh * pg); ctx.stroke();
    var rowY = [gy + U]; T.rows.forEach(function (r) { rowY.push(rowY[rowY.length - 1] + U * (r.type === 'var' ? 2.3 : 1)); });
    rowY.slice(0, -1).forEach(function (yv) { ctx.beginPath(); ctx.moveTo(gx, yv); ctx.lineTo(gx + gw * pg, yv); ctx.stroke(); });
    function tx(s, x, y, col, f, al) { var m2 = math(s); ctx.font = /√/.test(m2) ? (String(f || '700').match(/^(italic )?\d+/) || ['700'])[0].replace('italic ', '') + ' ' + Math.round(fs * .92) + 'px ' + SANS : (f || ('700 ' + fs + 'px ' + MATHF)); ctx.fillStyle = col || '#fff'; ctx.textAlign = al || 'center'; ctx.fillText(m2, x, y); }   /* v250 : √ illisible dans la police mathématique → police sans empattement */
    /* x */
    ctx.save(); ctx.globalAlpha = Q(pg, .5, 1); tx('x', gx + lw / 2, gy + U * .62, '#fff', 'italic 700 ' + fs + 'px ' + MATHF); ctx.restore();
    T.xs.forEach(function (v, i) { var a = Q(px * n - i, 0, 1); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; tx(v.replace(/\|\|/g, ''), colX(i), gy + U * .62 + (1 - a) * 8, '#fff'); ctx.restore(); });
    /* barres des valeurs interdites (||) */
    var forb = T.xs.map(function (v) { return /\|\|/.test(v); });
    T.rows.forEach(function (r, ri) {
      var top = rowY[ri], h = rowY[ri + 1] - top, mid = top + h / 2;
      ctx.save(); ctx.globalAlpha = Q(pg, .5, 1); tx(r.lab, gx + lw / 2, mid + fs * .35, acc, 'italic 700 ' + fs + 'px ' + MATHF); ctx.restore();
      if (r.type === 'sign') {
        for (var k = 0; k < 2 * n - 1; k++) { var isPt = k % 2 === 0, idx = isPt ? k / 2 : (k - 1) / 2, a = clamp(done - consumed - k, 0, 1); if (a <= 0) continue;
          var x = isPt ? colX(idx) : (colX(idx) + colX(idx + 1)) / 2, v = isPt ? r.pt[idx] : r.seg[idx];
          ctx.save(); ctx.globalAlpha = a;
          if (isPt && (v === '||' || forb[idx])) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, top); ctx.lineTo(x - 3, top + h); ctx.moveTo(x + 3, top); ctx.lineTo(x + 3, top + h); ctx.stroke(); }
          else if (isPt && idx > 0 && idx < n - 1) { ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + h); ctx.stroke(); ctx.setLineDash([]);
            if (v) { ctx.fillStyle = '#1b1636'; ctx.beginPath(); ctx.arc(x, mid, fs * .55, 0, 7); ctx.fill(); tx(v, x, mid + fs * .36, '#ffd36b'); } }
          else if (!isPt && v) { var pos = /^\+/.test(v), neg = /^[−-]/.test(v), col = pos ? '#86e3ad' : neg ? '#ff8f8f' : '#fff';
            if (a < 1 || (k === Math.floor(done - consumed) && done < cellsTotal)) { ctx.fillStyle = 'rgba(255,211,107,.12)'; rr(ctx, x - cw / (n - 1) * .4, top + 4, cw / (n - 1) * .8, h - 8, 8); ctx.fill(); }
            tx(v, x, mid + fs * .38 + (1 - a) * 10, col, '800 ' + Math.round(fs * 1.15) + 'px ' + MATHF); }
          ctx.restore(); }
        consumed += 2 * n - 1;
      } else {
        var Y = function (lev) { return top + fs * 1.05 + (h - fs * 1.9) * lev; };
        for (var c = 0; c < n; c++) { var a2 = clamp(done - consumed - c, 0, 1); if (a2 <= 0) continue; var x2 = colX(c), vv = r.vals[c] || '';
          ctx.save(); ctx.globalAlpha = a2;
          if (/\|\|/.test(vv) || forb[c]) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x2 - 3, top); ctx.lineTo(x2 - 3, top + h); ctx.moveTo(x2 + 3, top); ctx.lineTo(x2 + 3, top + h); ctx.stroke(); vv = vv.replace(/\|\|/g, '').trim(); }
          if (vv) { var parts2 = vv.split(/\s+/), LR = r.levLR && r.levLR[c]; if (parts2.length > 1 && (/\|\|/.test(r.vals[c]) || forb[c])) { tx(parts2[0], x2 - fs * 1.2, Y(LR ? LR[0] : r.lev[c]) + fs * .35, '#fff'); tx(parts2[1], x2 + fs * 1.2, Y(LR ? LR[1] : r.lev[c]) + fs * .35, '#fff'); }
            else tx(vv, x2, Y(r.lev[c]) + fs * .35, '#fff'); }
          ctx.restore();
          /* flèche vers la colonne suivante, tracée progressivement */
          if (c < n - 1 && r.arr[c]) { var af = clamp(done - consumed - c - .35, 0, 1); if (af > 0) {
            var lv0 = r.levLR && r.levLR[c] ? r.levLR[c][1] : r.lev[c], lv1 = r.levLR && r.levLR[c + 1] ? r.levLR[c + 1][0] : r.lev[c + 1], y0 = Y(lv0) + (r.arr[c] > 0 ? -fs * .25 : fs * .55), y1 = Y(lv1) + (r.arr[c] > 0 ? fs * .55 : -fs * .25), x0 = x2 + fs * (r.levLR && r.levLR[c] ? 2.4 : 1.3), x1 = colX(c + 1) - fs * (r.levLR && r.levLR[c + 1] ? 2.4 : 1.3);
            if (lv0 === lv1) { y0 = Y(r.arr[c] > 0 ? 1 : 0); y1 = Y(r.arr[c] > 0 ? 0 : 1); }
            arrow(ctx, x0, y0, x0 + (x1 - x0) * easeIO(af), y0 + (y1 - y0) * easeIO(af), r.arr[c] > 0 ? '#86e3ad' : '#ff8f8f', 3.2); } } }
        consumed += n;
      }
    });
    ctx.restore();
  }
  /* tableau noir (calculs ligne par ligne) */
  function chalkBoard(ctx, x, y, w, h) { ctx.save(); var g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#1f3a30'); g.addColorStop(1, '#16291f'); ctx.fillStyle = g; rr(ctx, x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = '#8a6a43'; ctx.lineWidth = 6; rr(ctx, x, y, w, h, 16); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1; for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 14, y + h * k / 4 + Math.sin(k) * 4); ctx.lineTo(x + w - 14, y + h * k / 4 - Math.sin(k) * 3); ctx.stroke(); } ctx.restore(); }

  /* ===================================================================
     « À TOI DE JOUER » : question pendant la vidéo (2 × 2 cartes A–D,
     temps de réflexion avec un anneau, puis la bonne réponse).
  =================================================================== */
  function drawQuestion(ctx, W, H, sc, st, k, vert, rtl) {
    var q = sc.q, M = vert ? 46 : 70, acc = k.c, y = vert ? 150 : 128, s0 = sc.segs[0], s1 = sc.segs[1] || null;
    var tThinkA = s0 ? s0.start + s0.dur : 0, tThinkB = s1 ? s1.start : tThinkA + 3, think = clamp((st.t - tThinkA) / Math.max(.5, tThinkB - tThinkA), 0, 1), reveal = s1 && st.t >= s1.start;
    ctx.save(); var ba = ease(st.t * 2.5); ctx.globalAlpha = ba; ctx.font = '800 18px ' + SANS; var lab = rtl ? 'دورك!' : '❓ À TOI DE JOUER', bw = ctx.measureText(lab).width + 28, bx = rtl ? W - M - bw : M;
    ctx.fillStyle = acc; ctx.globalAlpha = ba * .18; rr(ctx, bx, y - 22, bw, 31, 9); ctx.fill(); ctx.globalAlpha = ba; ctx.strokeStyle = acc; ctx.lineWidth = 1.5; rr(ctx, bx, y - 22, bw, 31, 9); ctx.stroke(); ctx.fillStyle = acc; ctx.textAlign = 'center'; ctx.fillText(lab, bx + bw / 2, y); ctx.restore(); y += 34;
    var qfs = vert ? 40 : 40; ctx.font = '800 ' + qfs + 'px ' + SANS; var ql = wrap(ctx, math(q.q), W - 2 * M - (vert ? 0 : 150)); if (ql.length > 3) { qfs = 32; ctx.font = '800 ' + qfs + 'px ' + SANS; ql = wrap(ctx, math(q.q), W - 2 * M - (vert ? 0 : 150)).slice(0, 4); }
    ctx.save(); ctx.globalAlpha = ease(st.t * 2); ctx.fillStyle = '#fff'; ctx.textAlign = rtl ? 'right' : 'left'; ql.forEach(function (l) { y += qfs * 1.15; ctx.fillText(l, rtl ? W - M : M, y); }); ctx.restore(); y += 30;
    /* anneau de réflexion */
    if (st.t >= tThinkA && !reveal) { var R = vert ? 46 : 40, rx = vert ? W / 2 : W - M - R, ry = vert ? H - 330 : 112 + R; ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.arc(rx, ry, R, 0, 7); ctx.stroke();
      ctx.strokeStyle = acc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(rx, ry, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - think)); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(R * .62) + 'px ' + SANS; ctx.textAlign = 'center';
      ctx.fillText(String(Math.max(1, Math.ceil((tThinkB - st.t)))), rx, ry + R * .12); ctx.font = '700 ' + Math.round(R * .26) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.fillText(rtl ? 'فكّر' : 'Réfléchis', rx, ry + R * .5); ctx.restore(); }
    var ch = q.choices, cols = vert ? 1 : 2, gap = 18, cwid = (W - 2 * M - gap * (cols - 1)) / cols, bottom = H - (vert ? 400 : 160), rows = Math.ceil(ch.length / cols), chh = Math.min(vert ? 104 : 96, (bottom - y - gap * (rows - 1)) / rows), cfs = vert ? 30 : 28;
    ch.forEach(function (c, i) { var r = Math.floor(i / cols), cc = i % cols, x = rtl ? W - M - (cc + 1) * cwid - cc * gap : M + cc * (cwid + gap), yy = y + r * (chh + gap), since = st.t - .4 - i * .25, a = ease(since * 2.4); if (a <= 0) return;
      var good = i === q.ans, dim = reveal && !good;
      ctx.save(); ctx.globalAlpha = a * (dim ? .38 : 1); ctx.translate(0, (1 - a) * 16);
      ctx.fillStyle = reveal && good ? 'rgba(134,227,173,.22)' : 'rgba(255,255,255,.07)'; rr(ctx, x, yy, cwid, chh, 18); ctx.fill(); ctx.strokeStyle = reveal && good ? '#86e3ad' : 'rgba(255,255,255,.22)'; ctx.lineWidth = reveal && good ? 3.5 : 1.5; rr(ctx, x, yy, cwid, chh, 18); ctx.stroke();
      var L = (rtl ? 'أبجد' : 'ABCD')[i], lx = rtl ? x + cwid - 40 : x + 40; ctx.fillStyle = reveal && good ? '#86e3ad' : acc; ctx.beginPath(); ctx.arc(lx, yy + chh / 2, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#141019'; ctx.font = '800 22px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(reveal && good ? '✓' : L, lx, yy + chh / 2 + 8);
      ctx.font = '600 ' + cfs + 'px ' + SANS; var tl = wrap(ctx, math(c), cwid - 96); if (tl.length > 2) { ctx.font = '600 ' + Math.round(cfs * .8) + 'px ' + SANS; tl = wrap(ctx, math(c), cwid - 96).slice(0, 2); }
      ctx.fillStyle = '#fff'; ctx.textAlign = rtl ? 'right' : 'left'; var lh = tl.length > 1 ? cfs * 1.08 : 0; tl.forEach(function (l, j) { ctx.fillText(l, rtl ? x + cwid - 76 : x + 76, yy + chh / 2 + cfs * .35 - lh / 2 + j * lh); }); ctx.restore(); });
  }

  /* ===================================================================
     NOUVELLES FIGURES : droite des réels, barycentre, avancement, circuit RC
  =================================================================== */
  function intervalsOf(s) { var out = []; String(s || '').replace(/([\[\]])\s*([^;\[\]]+?)\s*;\s*([^;\[\]]+?)\s*([\[\]])/g, function (m, l, a, b, r) {
      function num(v) { v = String(v).trim(); if (/^\+?\s*(∞|inf)/i.test(v)) return Infinity; if (/^[-−]\s*(∞|inf)/i.test(v)) return -Infinity; return visVal(v); }
      out.push({ a: num(a), b: num(b), lc: l === '[', rc: r === ']', txt: m.replace(/inf(ini)?/gi, '∞').replace(/-/g, '−') }); return m; }); return out; }
  /* ---------- LITTÉRATURE : frise chronologique & carte des relations (œuvres, personnages) ---------- */
  function visPairs(V) { var parts = String(V.raw || '').split(/\s*;\s*/).slice(1), out = []; parts.forEach(function (x) { var m = x.match(/^\s*([^=:]{1,40}?)\s*[=:]\s*(.+)$/); if (m) out.push([m[1].trim(), m[2].trim()]); else if (x.trim()) out.push(['', x.trim()]); }); return out; }
  function visFrise(ctx, b, V, ph) {
    var E0 = visPairs(V).filter(function (e) { return !/^(titre|title|retenir|note)$/i.test(e[0]); }), E = [], cur = null;
    /* « date=1914 ; événement=… » (libellés techniques) → une seule étape « 1914 : … » ; jamais « date » / « événement » à l'écran */
    E0.forEach(function (e) { var k = deacc(e[0]), raw = String(e[0] || '');
      if (/^(date|annee|year|quand)$/.test(k) || /^(التاريخ|السنة|العام)$/.test(raw)) { cur = [String(e[1] || ''), '']; E.push(cur); }
      else if (/^(evenements?|events?|faits?|label|libelle|description|desc|quoi|textes?|text|contenu|details?|nom|name|legende|caption)$/.test(k) || /^(الحدث|الواقعة|النص|الوصف)$/.test(raw)) { if (cur && !cur[1]) cur[1] = String(e[1] || ''); else E.push(['', String(e[1] || '')]); cur = null; }
      else if (/^(textes?|text|evenements?|events?|label|libelle|الحدث|النص)$/i.test(deacc(String(e[1] || '')).trim())) { cur = [raw, '']; E.push(cur); }   /* « 1905=texte » : valeur-gabarit, le vrai texte suit */
      else { E.push([raw, String(e[1] || '')]); cur = null; } });
    E = E.filter(function (e) { return e[0] || e[1]; }).slice(0, 7); if (!E.length) return '';
    var p = ph.p, n = E.length, y0 = b.y + b.h * .52, x0 = b.x + 26, x1 = b.x + b.w - 26, fs = clamp(b.w * .03, 14, 21), cols = ['#ffd36b', '#8fd0ff', '#ffb27c', '#d7b3ff', '#86e3ad', '#ff9db3', '#b8e986'];
    var la = Q(p, 0, .14), R = !!ph.rtl; if (R) arrow(ctx, x1, y0, x1 - (x1 - x0) * easeIO(la), y0, 'rgba(255,255,255,.85)', 3); else arrow(ctx, x0, y0, x0 + (x1 - x0) * easeIO(la), y0, 'rgba(255,255,255,.85)', 3);   /* arabe : la flèche du temps va de droite à gauche */
    E.forEach(function (e, i) { var a = Q(p, .12 + i * (.6 / n), .12 + (i + 1) * (.6 / n)); if (a <= 0) return; var fr = n === 1 ? .5 : i / (n - 1), x = R ? x1 - 30 - (x1 - x0 - 70) * fr : x0 + 30 + (x1 - x0 - 70) * fr, up = i % 2 === 0, c = cols[i % cols.length];
      var len = (b.h * .2) * easeIO(a), yy = up ? y0 - len : y0 + len; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.6); ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, yy); ctx.stroke();
      ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 18 * Math.min(1, a); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y0, 7 + 3 * Math.sin(Math.min(1, a) * Math.PI), 0, 7); ctx.fill(); ctx.restore();   /* nœud lumineux */
      /* bulle adaptée : plus large si la place le permet, police réduite jusqu'à ce que TOUT le texte tienne (jamais coupé) */
      var bw = clamp((x1 - x0) / Math.max(2, n - 1) * 1.8, 120, Math.min(260, (x1 - x0) * .42)), lines, sf = fs * .82; try { ctx.direction = R ? 'rtl' : 'ltr'; } catch (e2) {}
      for (var z = 0; z < 8; z++) { ctx.font = '600 ' + Math.round(sf) + 'px ' + SANS; lines = wrap(ctx, e[1], bw - 14); if (lines.length <= (z < 4 ? 3 : 4) && lines.every(function (l) { return ctx.measureText(l).width <= bw - 10; })) break; sf = Math.max(11, sf * .9); }   /* jamais tronqué : police réduite (≥ 11 px), 4 lignes au plus */
      var bh = fs * 1.25 + lines.length * sf * 1.16 + 10, by = up ? yy - bh : yy, bx = clamp(x - bw / 2, b.x + 6, b.x + b.w - bw - 6);
      ctx.fillStyle = 'rgba(10,8,28,.62)'; rr(ctx, bx, by, bw, bh, 10); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 1.5; rr(ctx, bx, by, bw, bh, 10); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = c; ctx.font = '800 ' + fs + 'px ' + SANS; ctx.fillText(e[0] || '•', bx + bw / 2, by + fs * 1.05);
      ctx.fillStyle = '#fff'; ctx.font = '600 ' + Math.round(sf) + 'px ' + SANS; lines.forEach(function (l, j) { ctx.fillText(l, bx + bw / 2, by + fs * 1.25 + (j + .8) * sf * 1.16); }); ctx.restore(); });
    return '';
  }
  /* خطاطة / schéma conceptuel : causes → fait central → conséquences (flèches progressives, RTL en arabe) */
  function visSchema(ctx, b, V, ph) {
    var E = visPairs(V), C = [], R2 = [], center = '';
    E.forEach(function (e) { var k = deacc(e[0]), raw = String(e[0] || '');
      if (/^(centre|center|evenement|fait|theme)$/.test(k) || /^(الحدث|المحور|الموضوع|المركز)$/.test(raw)) center = e[1];
      else if (/^(causes?|facteurs?|origines?)$/.test(k) || /^(سبب|عامل|أسباب|عوامل|دوافع)$/.test(raw)) C.push(e[1]);
      else if (/^(consequences?|effets?|resultats?)$/.test(k) || /^(نتيجة|أثر|انعكاس|نتائج|آثار)$/.test(raw)) R2.push(e[1]);
      else if (e[1] || e[0]) (C.length <= R2.length ? C : R2).push(e[0] && e[1] ? e[0] + ' : ' + e[1] : (e[1] || e[0])); });
    if (!center && !C.length && !R2.length) return ''; center = center || String(V.s('titre|title', '') || '•');
    var rtl = !!ph.rtl, p = ph.p, cols = (C.length ? 1 : 0) + 1 + (R2.length ? 1 : 0), gap = 34, cw = (b.w - gap * (cols - 1)) / cols, fs = clamp(Math.min(b.w / cols, b.h) * .07, 13, 19);
    var xC = function (ci) { var x = b.x + ci * (cw + gap); return rtl ? b.x + b.w - (x - b.x) - cw : x; };
    var ci0 = C.length ? 0 : -1, ciM = C.length ? 1 : 0, ciR = ciM + 1, cy = b.y + b.h / 2;
    function boxAt(x, y, w, txt, col, a, big) { if (a <= 0) return null; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5); ctx.font = (big ? '800 ' : '700 ') + Math.round(fs * (big ? 1.1 : .92)) + 'px ' + SANS; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
      var L = wrap(ctx, txt, w - 22).slice(0, big ? 3 : 2), lh = fs * (big ? 1.32 : 1.2), h = L.length * lh + 18, yy = y - h / 2 + (1 - Math.min(1, a)) * 10;
      if (big) { var g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,.16)'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(10,8,28,.72)';
      rr(ctx, x, yy, w, h, 12); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = big ? 0 : 2; if (!big) { rr(ctx, x, yy, w, h, 12); ctx.stroke(); }
      ctx.fillStyle = big ? '#141019' : '#fff'; ctx.textAlign = 'center'; L.forEach(function (l, j) { ctx.fillText(l, x + w / 2, yy + 9 + (j + .78) * lh); }); ctx.restore(); return { x: x, y: yy, w: w, h: h }; }
    var mid = boxAt(xC(ciM), cy, cw, center, ph.acc || '#ffd36b', back(Q(p, 0, .16)), true);
    function column(list, ci, col, a0, a1, dirIn) { var n = list.length, span = (b.h - 20) / Math.max(1, n);
      list.slice(0, 5).forEach(function (t, i) { var a = Q(p, a0 + i * (a1 - a0) / n, a0 + (i + 1) * (a1 - a0) / n); var y = b.y + 10 + span * (i + .5), bx = boxAt(xC(ci), y, cw, t, col, a, false); if (!bx || !mid) return;
        var q = easeIO(Q(a, .35, 1)); if (q <= 0) return; var sx, ex; if (dirIn) { sx = rtl ? bx.x : bx.x + bx.w; ex = rtl ? mid.x + mid.w : mid.x; } else { sx = rtl ? mid.x : mid.x + mid.w; ex = rtl ? bx.x + bx.w : bx.x; }
        var sy = dirIn ? y : cy, ey = dirIn ? cy : y; arrow(ctx, sx, sy, sx + (ex - sx) * q, sy + (ey - sy) * q, col, 2.5); }); }
    if (C.length) column(C, ci0, '#ffb27c', .16, .55, true);
    if (R2.length) column(R2, ciR, '#86e3ad', C.length ? .55 : .16, .92, false);
    return '';
  }
  function visCarte(ctx, b, V, ph) {
    var E = visPairs(V), center = null; E = E.filter(function (e) { if (/^(centre|center|heros|héros|personnage)$/i.test(deacc(e[0]))) { center = e[1]; return false; } return !/^(titre|title|retenir|note)$/i.test(e[0]); }).slice(0, 7);
    if (!center && E.length) { center = E[0][0] || E[0][1]; E = E.slice(1); } if (!center) return '';
    var p = ph.p, cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w * .36, ry = b.h * .34, fs = clamp(Math.min(b.w, b.h) * .045, 14, 21), cols = ['#8fd0ff', '#ffb27c', '#d7b3ff', '#86e3ad', '#ff9db3', '#ffd36b', '#b8e986'];
    var ca = back(Q(p, 0, .14));
    E.forEach(function (e, i) { var a = Q(p, .14 + i * (.6 / Math.max(1, E.length)), .14 + (i + 1) * (.6 / Math.max(1, E.length))); if (a <= 0) return; var ang = -Math.PI / 2 + i * 2 * Math.PI / E.length, nx = cx + Math.cos(ang) * rx, ny = cy + Math.sin(ang) * ry, c = cols[i % cols.length], q = easeIO(a);
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (nx - cx) * q, cy + (ny - cy) * q); ctx.stroke(); ctx.setLineDash([]);
      if (a > .6) { var s2 = back(Q(a, .6, 1)); ctx.globalAlpha = Math.min(1, s2); ctx.font = '800 ' + fs + 'px ' + SANS; var w = Math.min(b.w * .34, ctx.measureText(e[0]).width + 26);
        ctx.fillStyle = 'rgba(10,8,28,.75)'; rr(ctx, nx - w / 2, ny - fs * .95, w, fs * 1.9, fs * .95); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; rr(ctx, nx - w / 2, ny - fs * .95, w, fs * 1.9, fs * .95); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(e[0], nx, ny + fs * .35);
        if (e[1]) { ctx.font = 'italic 600 ' + Math.round(fs * .78) + 'px ' + SANS; ctx.fillStyle = c; var mx = (cx + nx) / 2, my = (cy + ny) / 2, lw = ctx.measureText(e[1]).width + 14; ctx.fillStyle = 'rgba(10,8,28,.8)'; rr(ctx, mx - lw / 2, my - fs * .7, lw, fs * 1.25, 6); ctx.fill(); ctx.fillStyle = c; ctx.fillText(e[1], mx, my + fs * .25); } }
      ctx.restore(); });
    if (ca > 0) { ctx.save(); ctx.translate(cx, cy); ctx.scale(ca, ca); ctx.font = '900 ' + Math.round(fs * 1.15) + 'px ' + SANS; var cw = ctx.measureText(center).width + 40;
      var g = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0); g.addColorStop(0, '#6c5ce7'); g.addColorStop(1, '#b7791f'); ctx.fillStyle = g; rr(ctx, -cw / 2, -fs * 1.2, cw, fs * 2.4, fs * 1.2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(center, 0, fs * .42); ctx.restore(); }
    return '';
  }
  function visDroite(ctx, b, V, ph) {
    var specs = [], raw = String(V.raw || '');   /* « I=[-1;3[ » : le « ; » de l'intervalle ne doit pas couper la consigne */
    raw.replace(/\b([A-Z])\s*=\s*([\[\]][^\[\]]{1,30}?[\[\]])/g, function (m, nm, iv) { intervalsOf(iv).forEach(function (x) { x.name = nm; specs.push(x); }); return m; });
    if (!specs.length) intervalsOf(raw).forEach(function (iv, i) { iv.name = 'IJK'[i] || ''; specs.push(iv); });
    if (!specs.length) return ''; var fin = []; specs.forEach(function (s) { if (isFinite(s.a)) fin.push(s.a); if (isFinite(s.b)) fin.push(s.b); }); if (!fin.length) fin = [0];
    var lo = Math.min.apply(null, fin), hi = Math.max.apply(null, fin), pad = Math.max(1, (hi - lo) * .35); lo -= pad; hi += pad;
    var fs = clamp(b.w * .035, 15, 22), X = function (v) { return b.x + 30 + (clamp(v, lo, hi) - lo) / (hi - lo) * (b.w - 60); }, p = ph.p, cols = ['#8fd0ff', '#ffb27c', '#d7b3ff'];
    var yA = b.y + Math.max(30, b.h * .2); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; arrow(ctx, b.x + 10, yA, b.x + 10 + (b.w - 20) * Q(p, 0, .15), yA, 'rgba(255,255,255,.8)', 2.5);
    var st = niceStep(hi - lo); for (var v = Math.ceil(lo / st) * st; v <= hi; v += st) { if (Q(p, 0, .15) < (v - lo) / (hi - lo)) break; ctx.beginPath(); ctx.moveTo(X(v), yA - 6); ctx.lineTo(X(v), yA + 6); ctx.stroke(); txt(ctx, fmtN(v, 2), X(v), yA + 26, 'rgba(255,255,255,.7)', '600 ' + Math.round(fs * .8) + 'px ' + SANS, 'center'); }
    specs.forEach(function (s, i) { var a = Q(p, .18 + i * .22, .36 + i * .22); if (a <= 0) return; var y = yA + 84 + i * (fs * 3.2), x0 = X(isFinite(s.a) ? s.a : lo), x1 = X(isFinite(s.b) ? s.b : hi), c = cols[i % 3];
      ctx.save(); ctx.globalAlpha = .9; ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * easeIO(a), y); ctx.stroke();
      ctx.fillStyle = c; ctx.globalAlpha = .14; ctx.fillRect(x0, yA - 4, (x1 - x0) * easeIO(a), 8); ctx.globalAlpha = 1;
      function br(x, open, left) { ctx.strokeStyle = c; ctx.lineWidth = 3.5; ctx.beginPath(); var d = (open ? -1 : 1) * (left ? 1 : -1) * 9; ctx.moveTo(x + d, y - 15); ctx.lineTo(x, y - 15); ctx.lineTo(x, y + 15); ctx.lineTo(x + d, y + 15); ctx.stroke(); }
      if (isFinite(s.a)) br(x0, !s.lc, true); if (isFinite(s.b) && a >= 1) br(x1, !s.rc, false);
      txt(ctx, (s.name ? s.name + ' = ' : '') + s.txt, x0 + 6, y - 20, c, 'italic 700 ' + fs + 'px ' + MATHF, 'left'); ctx.restore(); });
    if (specs.length >= 2 && p > .8) { var A = specs[0], B = specs[1], ia = Math.max(A.a, B.a), ib = Math.min(A.b, B.b); if (ia < ib) { var y2 = yA; ctx.save(); ctx.globalAlpha = Q(p, .8, .9); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(ia), y2); ctx.lineTo(X(ib), y2); ctx.stroke(); ctx.restore(); return 'L’intersection I ∩ J (en jaune) : les réels qui sont à la fois dans I et dans J.'; } }
    return 'Crochet tourné vers l’intérieur : la borne est incluse ; vers l’extérieur : exclue.';
  }
  function visBarycentre(ctx, b, V, ph) {
    var a = V.n('a|alpha', 1), bb = V.n('b|beta', 2), A = vecOf(V.s('A'), [-3, 0]), B = vecOf(V.s('B'), [3, 0]), s = a + bb; if (!s) return '';
    var G = [(a * A[0] + bb * B[0]) / s, (a * A[1] + bb * B[1]) / s], L = splitBox(b, .66), sc = L.scene, xs = [A[0], B[0], G[0]], ys = [A[1], B[1], G[1]];
    var x0 = Math.min.apply(null, xs) - 1.5, x1 = Math.max.apply(null, xs) + 1.5, y0 = Math.min.apply(null, ys) - 2, y1 = Math.max.apply(null, ys) + 2, S = Math.min(sc.w / (x1 - x0), sc.h / (y1 - y0));
    var P = function (v) { return [sc.x + sc.w / 2 + (v[0] - (x0 + x1) / 2) * S, sc.y + sc.h / 2 - (v[1] - (y0 + y1) / 2) * S]; }, p = ph.p, fs = clamp(b.w * .035, 15, 22);
    var pa = P(A), pb = P(B), pg = P(G); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pa[0] + (pb[0] - pa[0]) * Q(p, 0, .2), pa[1] + (pb[1] - pa[1]) * Q(p, 0, .2)); ctx.stroke();
    [[pa, 'A', a, '#8fd0ff'], [pb, 'B', bb, '#ffb27c']].forEach(function (o, i) { var r = 7 + 5 * Math.abs(o[2]) / Math.max(Math.abs(a), Math.abs(bb)); ctx.fillStyle = o[3]; ctx.beginPath(); ctx.arc(o[0][0], o[0][1], r, 0, 7); ctx.fill(); txt(ctx, o[1] + ' (' + fmtN(o[2], 2) + ')', o[0][0], o[0][1] - r - 10, o[3], 'italic 700 ' + fs + 'px ' + MATHF, 'center'); });
    var t = Q(p, .25, .65), gx = pa[0] + (pg[0] - pa[0]) * easeIO(t), gy = pa[1] + (pg[1] - pa[1]) * easeIO(t);
    if (t > 0) { arrow(ctx, pa[0], pa[1] + 26, gx, gy + 26, '#ffd36b', 3, t >= 1 ? 'AG' : '', fs); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(gx, gy, 10 + Math.sin(ph.time * 5) * 2, 0, 7); ctx.fill(); if (t >= 1) txt(ctx, 'G', gx, gy - 18, '#ffd36b', 'italic 800 ' + Math.round(fs * 1.2) + 'px ' + MATHF, 'center'); }
    ctx.restore();
    chips(ctx, L.side, [['G barycentre de (A ; ' + fmtN(a, 2) + ') et (B ; ' + fmtN(bb, 2) + ')', ph.acc], ['AG = ' + fmtN(bb, 2) + '/' + fmtN(s, 2) + ' · AB', '#ffd36b'], p > .65 ? ['G (' + fmtN(G[0], 2) + ' ; ' + fmtN(G[1], 2) + ')', '#86e3ad'] : null], Math.round(fs * .9));
    return 'G est plus près du point de plus grand poids : ' + fmtN(a, 2) + '·GA + ' + fmtN(bb, 2) + '·GB = 0 (vecteurs).';
  }
  function visAvancement(ctx, b, V, ph) {
    var nA = V.n('nA|A', 2), nB = V.n('nB|B', 3), a = V.n('a', 1), bb = V.n('b', 2), c = V.n('c', 1), d = V.n('d', 0);
    var RA = V.s('RA|reactif1', 'A'), RB = V.s('RB|reactif2', 'B'), PC = V.s('PC|produit1', 'C'), PD = V.s('PD|produit2', 'D'), xm = Math.min(nA / a, nB / bb), lim = nA / a <= nB / bb ? RA : RB;
    var p = ph.p, x = xm * easeIO(Q(p, .12, .75)), fs = clamp(b.w * .034, 14, 21), L = splitBox(b, .64);
    var items = [{ l: RA, v: nA - a * x, c: '#8fd0ff' }, { l: RB, v: nB - bb * x, c: '#ffb27c' }, { l: PC, v: c * x, c: '#86e3ad' }]; if (d) items.push({ l: PD, v: d * x, c: '#d7b3ff' });
    var vmax = Math.max(nA, nB, c * xm, d * xm); items.forEach(function (it) { it.txt = fmtN(it.v, 2) + ' mol'; });
    bars(ctx, L.scene, items, vmax, fs, (a !== 1 ? a : '') + RA + ' + ' + (bb !== 1 ? bb : '') + RB + ' → ' + (c !== 1 ? c : '') + PC + (d ? ' + ' + (d !== 1 ? d : '') + PD : ''));
    chips(ctx, L.side, [['x = ' + fmtN(x, 3) + ' mol', ph.acc], ['xmax = ' + fmtN(xm, 3) + ' mol', '#ffd36b'], p > .75 ? ['Réactif limitant : ' + lim, '#ff8f8f'] : null], Math.round(fs * .95));
    return 'L’avancement x progresse jusqu’à xmax : le réactif limitant (' + lim + ') est alors entièrement consommé.';
  }
  function visRC(ctx, b, V, ph) {
    var E = V.n('E', 5), R = V.n('R', 1000), C = V.n('C', 1e-3), tau = R * C, mode = /decharge|décharge/.test(deacc(V.raw)) ? -1 : 1, p = ph.p, fs = clamp(b.w * .034, 14, 21), L = splitBox(b, .64), sc = L.scene;
    var X0 = sc.x + 46, Y0 = sc.y + sc.h - 34, Wd = sc.w - 70, Hd = sc.h - 70, T = 5 * tau, tt = T * Q(p, .05, .8);
    function u(t) { return mode > 0 ? E * (1 - Math.exp(-t / tau)) : E * Math.exp(-t / tau); }
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; arrow(ctx, X0, Y0, X0 + Wd, Y0, 'rgba(255,255,255,.55)', 2); arrow(ctx, X0, Y0, X0, Y0 - Hd - 10, 'rgba(255,255,255,.55)', 2);
    txt(ctx, 't', X0 + Wd - 6, Y0 + 22, '#fff', 'italic 700 ' + fs + 'px ' + MATHF, 'center'); txt(ctx, 'uC', X0 - 8, Y0 - Hd - 14, '#fff', 'italic 700 ' + fs + 'px ' + MATHF, 'right');
    ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,211,107,.6)'; ctx.beginPath(); ctx.moveTo(X0, Y0 - Hd * .92); ctx.lineTo(X0 + Wd, Y0 - Hd * .92); ctx.stroke(); txt(ctx, 'E = ' + fmtN(E, 2) + ' V', X0 + 6, Y0 - Hd * .92 - 8, '#ffd36b', '700 ' + Math.round(fs * .85) + 'px ' + SANS);
    var xt = X0 + Wd * tau / T; ctx.beginPath(); ctx.moveTo(xt, Y0); ctx.lineTo(xt, Y0 - Hd * .92 * (mode > 0 ? .63 : .37)); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'τ', xt, Y0 + 22, '#ffd36b', 'italic 700 ' + fs + 'px ' + MATHF, 'center');
    ctx.strokeStyle = ph.acc; ctx.lineWidth = 4; ctx.beginPath(); for (var k = 0; k <= 160; k++) { var t = tt * k / 160, xx = X0 + Wd * t / T, yy = Y0 - Hd * .92 * u(t) / E; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke();
    var xe = X0 + Wd * tt / T, ye = Y0 - Hd * .92 * u(tt) / E; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(xe, ye, 6, 0, 7); ctx.fill(); ctx.restore();
    chips(ctx, L.side, [['τ = R·C = ' + fmtSig(tau) + ' s', '#ffd36b'], ['t = ' + fmtSig(tt) + ' s', ph.acc], ['uC = ' + fmtN(u(tt), 2) + ' V', '#86e3ad'], p > .5 ? ['à t = τ : ' + (mode > 0 ? '63 %' : '37 %') + ' de E', '#d7b3ff'] : null], Math.round(fs * .95));
    return mode > 0 ? 'Le condensateur se charge : uC = E(1 − e^(−t/τ)) ; au bout de 5τ il est pratiquement chargé.' : 'Décharge : uC = E·e^(−t/τ) ; la tension est divisée par e ≈ 2,7 à chaque τ.';
  }

  /* ===================================================================
     LE RELECTEUR : vérifie la leçon AVANT de fabriquer la vidéo.
     1) contrôles automatiques (figure cohérente, diapo vide, graphe annoncé…)
     2) relecture par l'IA (maths justes, cohérence voix ↔ écran) — corrections
        ciblées en JSON, appliquées seulement si elles sont valides.
  =================================================================== */
  function fnIn(s) { var m = String(s || '').replace(/\$/g, '').match(/\b([fgh])\s*\(\s*x\s*\)\s*=\s*([^;,$]{1,40}?)(?=\s*(?:[;,.]|\s(?:et|sur|définie|pour)\b|$))/); if (!m) return null; var ex = m[2].trim();
    ex = ex.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^}]*)\}/g, 'sqrt($1)').replace(/[{}\\]/g, '').replace(/²/g, '^2').replace(/³/g, '^3').replace(/−/g, '-');
    try { var f = compile(ex); if (!isFinite(f(0.7)) && !isFinite(f(1.3))) return null; } catch (e) { return null; } return ex; }
  function lintSlides(slides, lang) {
    var notes = [], S = slides.map(function (s) { var o = {}; for (var k in s) o[k] = Array.isArray(s[k]) ? s[k].slice() : s[k]; return o; });
    S.forEach(function (s, i) { var kind = kindOf(s.kind || ''), all = deacc([s.t].concat(s.p || []).join(' ')), sayD = deacc(s.say || '');
      /* consignes de mise en scène tombées dans la narration (« Visuel: … », « Graphe: … ») : retirées de la voix et rangées à leur place */
      var DIR = /(^|[.!?]\s+|\s)[*_]{0,2}(visuels?|graphe|courbe|variations|signes|annotation|bar[èe]me|correcteur|calcul)[*_]{0,2}\s*:\s*[*_]{0,2}([^.!?\n]*?(?:[;=|][^.!?\n]*?)?)(?=\s*(?:[.!?](?:\s|$)|$|\s(?:visuels?|graphe|variations|signes)\s*:))/gi;
      if (s.say && DIR.test(String(s.say))) { var said = String(s.say);
        said = said.replace(DIR, function (m, pre, key, val) { key = deacc(key); val = String(val || '').trim(); var back = '';
          /* « …titre=De la sécante à la tangente Regarde attentivement » : la narration reprend à la majuscule suivante */
          var le = val.lastIndexOf('='); if (le >= 0) { var post = val.slice(le + 1), w1 = post.search(/\S\s/), cut = w1 >= 0 ? post.slice(w1 + 1).search(/\s[A-ZÀ-Ý][a-zà-ÿ]{2,}(\s|$)/) : -1; if (cut >= 0) { var at = le + 1 + w1 + 1 + cut; back = val.slice(at).trim(); val = val.slice(0, at).trim(); } }
          if (!/[;=|]/.test(val) && !/^(visuel|graphe|variations|signes)/.test(key)) return m;   /* « le calcul : on dérive » reste dit */
          if (/^visuel/.test(key) && !s.v && parseVis(val)) s.v = val; else if (/^(graphe|courbe)/.test(key) && !s.g && parseGraph(val)) s.g = val;
          else if (/^variations/.test(key) && !s.tv) s.tv = val; else if (/^signes/.test(key) && !s.ts) s.ts = val;
          return (pre && /[.!?]/.test(pre) ? pre : ' ') + (back ? back + ' ' : ''); }).replace(/\s{2,}/g, ' ').trim();
        if (said !== s.say) { s.say = said; notes.push('Diapo ' + (i + 1) + ' : consigne d’animation retirée de la voix et des sous-titres.'); } }
      if (!String(s.say || '').trim() && kind !== 'question') { s.say = [s.t].concat(s.p || []).filter(Boolean).join('. '); notes.push('Diapo ' + (i + 1) + ' : narration manquante → lue depuis les points affichés.'); }

      if (s.v) { var V = parseVis(s.v); if (!V) { notes.push('Diapo ' + (i + 1) + ' : animation « ' + String(s.v).slice(0, 30) + ' » inconnue → retirée.'); s.v = ''; }
        else if (V.type === 'trigo' && /pair|impair|parite/.test(all) && !/\b(cos|sin|tan|trigo|angle|radian)/.test(all)) { s.v = ''; s.g = s.g || (/impair/.test(deacc(s.t)) && !/\bpaire?s?\b/.test(deacc(s.t)) ? 'f(x)=x^3 ; [-2;2]' : 'f(x)=x^2 ; [-3;3]'); notes.push('Diapo ' + (i + 1) + ' : cercle trigonométrique hors sujet (parité) → remplacé par la bonne courbe.'); } }
      if (!s.g && !s.v && !s.tv && !s.ts && /\b(graphe|courbe|parabole|la droite d.equation|represent)/.test(sayD)) { var ex = fnIn([s.t].concat(s.p || [], [s.f || '']).join(' ; ')) || fnIn(s.say);
        if (ex) { s.g = 'f(x)=' + ex + ' ; [-4;4]'; notes.push('Diapo ' + (i + 1) + ' : la voix parle d’un graphe absent → courbe de f(x) = ' + ex + ' ajoutée.'); } }
      if ((s.p || []).length > 4) { s.p = s.p.slice(0, 4); notes.push('Diapo ' + (i + 1) + ' : trop de points → 4 gardés.'); } });
    var out = S.filter(function (s, i) { var dup = i > 0 && S[i - 1].t === s.t && S[i - 1].say === s.say; if (dup) notes.push('Diapo ' + (i + 1) + ' en double → retirée.'); return !dup; });
    return { slides: out, notes: notes };
  }
  async function aiReview(slides, lang, title, dom, ctext) {
    if (typeof window.PB_rawAI !== 'function') return null;
    var brief = slides.map(function (s, i) { var o = { i: i, type: s.kind || '', t: s.t }; ['p', 'steps', 'rel', 'calc'].forEach(function (k) { if (s[k] && s[k].length) o[k] = s[k]; }); ['f', 'g', 'v', 'tv', 'ts'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.q) o.q = s.q; o.voix = String(s.say || '').slice(0, 600); return o; });
    var hasQ = slides.some(function (s) { return s.q; }), sciR = !dom || !!SCI_DOM[dom];
    var sys = (sciR ? '' : 'ATTENTION : cette leçon N’EST PAS une leçon de maths ni de physique (domaine : ' + dom + '). Tu n’ajoutes JAMAIS de champ g, tv, ts, calc, rel ni f, et pour v uniquement « frise ; date=événement ; … » ou « schema ; centre=… ; cause=… ; consequence=… ». La règle (6) se fait avec 2 à 3 puces p, une frise (dates) ou un schéma (causes / conséquences). ') + 'Vérifie aussi l’ORTHOGRAPHE et les coquilles (français et arabe : ex. « القارة العوبية » → « القارة الأوروبية »), les dates et les noms propres, et corrige-les (champ t, p ou say). Tu es RELECTEUR d’une leçon vidéo de 1ère Bac Sciences Maths (Maroc), avant sa fabrication. Vérifie : (1) les maths/physique sont JUSTES (calculs, formules, tableaux de variations/signes cohérents avec la fonction), (2) l’animation (champ v) ou la courbe (g) correspond bien au sujet de la diapo, (3) la VOIX ne parle pas d’un élément absent de l’écran (graphe, tableau…), (4) aucune diapo n’est vide ou incohérente, (5) la VOIX ne contient AUCUNE consigne de mise en scène (« Visuel: », « Graphe: », « type ; clé=valeur », « titre= ») ni markdown (**), sinon réécris la voix sans elle, (6) CHAQUE diapo de type cours, exemple, méthode, correction a au moins un élément visuel animé : si elle n’en a pas, ajoute le plus parlant (g, v, calc, tv/ts, ou 2 à 3 puces p très courtes reprenant les mots-clés DANS L’ORDRE de la voix). Ne réécris PAS le style ; corrige seulement ce qui est nécessaire (au plus 12). '
      + 'Formats des champs : p, steps, rel, calc = listes de chaînes (calc/steps/rel en LaTeX entre $) ; f = formule LaTeX ; g = « f(x)=… ; [a;b] » ; v = « type ; clé=valeur ; … » (types : cercle, tangente, suite, vecteurs, droite, barycentre, avancement, rc, chute, projectile, plan, pendule, ressort, rotation, circuit, champ, laplace, lentille, dosage) ; tv = « x: a | b | c ; f\'(x): + | 0 | - ; f(x): v1 ↗ v2 ↘ v3 » ; ts = « x: … ; facteur: - | 0 | + ; … » ; voix = texte dit, SANS symboles ni LaTeX. '
      + (hasQ ? '' : 'La leçon n’a AUCUNE question « À toi de jouer » : propose-en UNE (compréhension, pas mémoire) placée après la diapo la plus importante. ')
      + 'Réponds UNIQUEMENT en JSON : {"corrections":[{"i":2,"champ":"say|t|p|f|g|v|steps|rel|calc|tv|ts","valeur":…,"raison":"courte"}],"supprimer":[],"question":' + (hasQ ? 'null' : '{"apres":3,"q":"…","choix":["…","…","…","…"],"bonne":0,"exp":"explication courte"}') + '}'
      + (lang === 'ar' ? ' Les textes (voix, question) restent en arabe.' : ' En français, la voix TUTOIE toujours l’élève (tu, ton, tes ; jamais vous) : corrige tout vouvoiement.')
      + (ctext ? '\nSOURCE DE VÉRITÉ ABSOLUE — cours officiel Brio de ce chapitre : compare CHAQUE date, chiffre, nom propre et fait de la leçon à ce cours et corrige (champ say, t ou p) tout ce qui le contredit (ex. une date décalée d’un an). Ne garde aucune date absente du cours si tu n’es pas certain.\n' + String(ctext).slice(0, 6000) : '');
    var raw = ''; try { raw = await Promise.race([window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: 'Leçon « ' + title + ' » :\n' + JSON.stringify(brief).slice(0, 14000) }]), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('lent')); }, 40000); })]); } catch (e) { return null; }
    var a = String(raw || ''), x = a.indexOf('{'), y = a.lastIndexOf('}'), J = null; try { J = JSON.parse(a.slice(x, y + 1)); } catch (e) { return null; }
    return J && typeof J === 'object' ? J : null;
  }
  function applyReview(slides, J, lang, dom) {
    var notes = [], S = slides.slice(), F = { say: 's', t: 's', f: 's', g: 's', v: 's', tv: 's', ts: 's', p: 'a', steps: 'a', rel: 'a', calc: 'a' };
    (J.corrections || []).slice(0, 16).forEach(function (c) { var i = +c.i, f = String(c.champ || c.field || ''), v = c.valeur != null ? c.valeur : c.value; if (!(i >= 0 && i < S.length) || !F[f]) return;
      if (dom && !SCI_DOM[dom] && /^(g|tv|ts|calc|rel|f)$/.test(f)) return; if (dom && !SCI_DOM[dom] && f === 'v') { var Vv = parseVis(v); if (!Vv || !/^(frise|carte|schema|art)$/.test(Vv.type)) return; }   /* hors sciences : jamais de schéma de physique */
      if (F[f] === 'a') { if (!Array.isArray(v)) v = typeof v === 'string' ? [v] : null; if (!v) return; v = v.map(String).filter(Boolean).slice(0, f === 'p' ? 4 : 7); }
      else { if (typeof v !== 'string') return; v = v.trim(); if (f === 'v' && v && !parseVis(v)) return; if (f === 'g' && v && !parseGraph(v)) return; if ((f === 'tv' || f === 'ts') && v && !parseTab(v, f === 'tv' ? 'var' : 'sign')) return; if (f === 'say') v = mathSay(v, lang) || v; }
      var o = {}; for (var k in S[i]) o[k] = S[i][k]; o[f] = v; S[i] = o; notes.push('Diapo ' + (i + 1) + ' (' + f + ') : ' + String(c.raison || c.reason || 'corrigé').slice(0, 120)); });
    var del = (J.supprimer || []).map(Number).filter(function (i) { return i > 0 && i < S.length - 1; });
    if (del.length && del.length < S.length / 3) { S = S.filter(function (s, i) { return del.indexOf(i) < 0; }); notes.push(del.length + ' diapo(s) inutile(s) retirée(s).'); }
    var q = J.question; if (q && q.q && Array.isArray(q.choix) && q.choix.length >= 3) { var at = clamp(+q.apres || Math.floor(S.length / 2), 1, S.length - 2);
      S.splice(at + 1, 0, { kind: 'question', t: lang === 'ar' ? 'دورك!' : 'À toi de jouer', p: [], say: '', q: { q: String(q.q), choices: q.choix.slice(0, 4).map(String), ans: clamp(+q.bonne || 0, 0, Math.min(3, q.choix.length - 1)), exp: String(q.exp || '') } });
      notes.push('Question « À toi de jouer » ajoutée après la diapo ' + (at + 1) + '.'); }
    return { slides: S, notes: notes };
  }
  async function reviewLesson(slides, lang, title, onMsg, dom, ctext) {
    var L = lintSlides(slides, lang), notes = L.notes.slice(), S = L.slides; dom = dom || domainOf(S, title, lang);
    if (onMsg) onMsg(SCI_DOM[dom] ? '🔎 Brio relit la leçon : maths, figures, cohérence voix ↔ écran…' : (lang === 'ar' ? '🔎 Brio يراجع الدرس: الدقة، الإملاء، الانسجام…' : '🔎 Brio relit la leçon : exactitude, orthographe, cohérence…'));
    var J = await aiReview(S, lang, title, dom, ctext), ai = !!J; if (J) { var R = applyReview(S, J, lang, dom); S = R.slides; notes = notes.concat(R.notes); }
    return { slides: S, notes: notes, ai: ai };
  }
  /* versions : express (≈ 2 min, sans appel) et approfondie (sections ajoutées par l'IA) */
  /* ⏱️ CAPSULE 20 s : accroche → la notion clé (formule / définition, avec son visuel) → à retenir */
  function shortSay(t, n) { var S = splitSentences(String(t || '')), out = [], w = 0; for (var i = 0; i < S.length; i++) { var k = S[i].split(/\s+/).length; if (out.length && w + k > n) break; out.push(S[i]); w += k; }
    var r = out.join(' '); var ws = r.split(/\s+/); if (ws.length > n + 3) r = ws.slice(0, n).join(' ').replace(/[,;:]$/, '') + '.'; return r; }
  /* ⏱️ CAPSULE EXPRESS 20–30 s : 3 scènes obligatoires (+ « À retenir »)
       1. accroche + notion  2. formule / règle en vedette, EXPLIQUÉE à l'oral  3. exemple concret
     Chaque puce affichée est dite par la voix (sinon elle n'est pas affichée). */
  var CAP_GEN = /^(relations?|formules?)\s+(à|a)\s+(apprendre|retenir)|^(formules?|relations?)$|^(العلاقات|الصيغ)/i;
  function fmlLike(b) { b = String(b || ''); return b.length <= 70 && /=/.test(b) && (/[ΔΣ∑⃗²³½√πθαωλ_^]|\\|\b[A-Z][a-z]?\s*\(|\b(?:E|W|F|P|v|m)[a-z]?\b/.test(b)); }
  /* formule en Unicode → mots (« ΔEc = ΣW(F⃗) » → « delta E c égale la somme des travaux W du vecteur F ») */
  function uniSay(f, lang) { var ar = lang === 'ar'; f = String(f || '');
    if (/\$|\\/.test(f)) return f;
    return f.replace(/([A-Za-z])\u20D7/g, ar ? ' المتجهة $1' : ' vecteur $1').replace(/[ΣΣ∑]\s*/g, ar ? ' مجموع ' : ' la somme des ').replace(/Δ\s*/g, ar ? ' تغير ' : ' delta ')
      .replace(/\b([EW])([a-z]{1,2})\b/g, '$1 $2').replace(/\(\s*vecteur\s+([A-Za-z])\s*\)/g, ' du vecteur $1').replace(/\(([^()]{1,12})\)/g, ' de $1').replace(/\s+/g, ' ').trim(); }
  function capWords(t) { return String(t || '').split(/\s+/).filter(Boolean).length; }
  function capsule(slides, title, lang, exAI) {
    var ar = lang === 'ar', S = (slides || []).filter(Boolean), kinds = S.map(function (s, i) { return kindOf(s.kind || (i === 0 ? 'intro' : i === S.length - 1 ? 'outro' : 'cours')); });
    if (S.length < 2) return slides;
    var body = S.filter(function (s, i) { return kinds[i] !== 'intro' && kinds[i] !== 'outro' && kinds[i] !== 'question'; }); if (!body.length) body = S.slice(1);
    /* 1) formule : champ f, relation, ou puce-formule (« ΔEc = ΣW(F⃗) ») */
    var fx = '', fcap = '', fsl = null;
    body.some(function (s) { if (s.f) { fx = String(s.f); fsl = s; return true; } return false; }) ||
    body.some(function (s) { if (s.rel && s.rel.length) { var m = String(s.rel[0]).split(/\s+[—–]\s+/); fx = m[0]; fcap = m.slice(1).join(' '); fsl = s; return true; } return false; }) ||
    body.some(function (s) { var b = (s.p || []).filter(fmlLike)[0]; if (b) { var m2 = String(b).split(/\s+[—–:]\s+(?=[^=]*$)/); fx = m2[0]; fcap = m2.slice(1).join(' '); fsl = s; return true; } return false; });
    var key = fsl || body.filter(function (s, i) { return /definition|cours|formule/.test(kindOf(s.kind)); })[0] || body[0];
    var notion = String(key.t && !CAP_GEN.test(String(key.t).trim()) ? key.t : title || key.t || '').trim();
    var defs = splitSentences(String((body.filter(function (s) { return /definition|cours/.test(kindOf(s.kind)); })[0] || key).say || '')).filter(function (x) { return !CAP_GEN.test(x.trim()) && capWords(x) >= 5; });
    /* scène 1 : accroche + notion (≈ 6 s) */
    var hook = { kind: 'intro', t: title || notion, p: [], say: shortSay((ar ? 'باختصار: ' : 'L’essentiel en une capsule : ') + (title || notion) + '. ' + (defs[0] || ''), 26) };
    /* scène 2 : formule en vedette + sa signification (≈ 9 s) */
    var F = { kind: 'formule', t: notion, p: [], say: '' }; if (fx) F.f = fx; if (key.g && !fx) F.g = key.g; if (key.v && !fx) F.v = key.v;
    var pts = (key.p || []).filter(function (b) { return b && !fmlLike(b) && String(b).trim() !== String(fx).trim(); }).slice(0, 2);
    var fsay = fx ? (mathSay(uniSay(fx, lang), lang) || '') : '';
    var parts = [];
    if (fsay) parts.push((ar ? 'القاعدة: ' : 'La formule : ') + fsay.replace(/[.\s]+$/, '') + '.');
    if (fcap) { var fc = fcap.replace(/[.\s]+$/, ''); parts.push(fc.charAt(0).toUpperCase() + fc.slice(1) + '.'); }
    var ks = splitSentences(String(key.say || '')).filter(function (x) { return !CAP_GEN.test(x.trim()) && capWords(x) >= 4 && !/=/.test(x); });
    if (ks[0] && capWords(parts.join(' ') + ' ' + ks[0]) <= 24) parts.push(ks[0]);
    pts.forEach(function (b) { var bt = String(b).replace(/[.\s]+$/, ''); if (capWords(parts.join(' ') + ' ' + bt) <= 30) { F.p.push(b); if (parts.join(' ').toLowerCase().indexOf(bt.toLowerCase().slice(0, 18)) < 0) parts.push(bt + '.'); } });   /* puce affichée ⇒ puce lue */
    F.say = parts.join(' ') || shortSay(key.say || notion, 26);
    /* scène 3 : exemple concret (≈ 9 s) */
    var exS = exAI || null; if (!exS) for (var e = 0; e < S.length; e++) if (S[e] !== key && /exemple|methode|exercice/.test(kinds[e]) && (S[e].say || (S[e].calc && S[e].calc.length))) { exS = S[e]; break; }
    var EX = null; if (exS) { EX = { kind: 'exemple', t: /^(exemple|مثال)/i.test(String(exS.t || '')) ? exS.t : (ar ? 'مثال: ' : 'Exemple : ') + (exS.t || notion), p: [], calc: (exS.calc || []).slice(0, 3), say: shortSay(exS.say || [exS.t].concat(exS.p || []).join('. '), 24) };
      if (exS.photo) EX.photo = exS.photo; (exS.p || []).slice(0, 2).forEach(function (b) { var bt = String(b).toLowerCase().slice(0, 16); if (EX.say.toLowerCase().indexOf(bt) >= 0) EX.p.push(b); }); }
    var concl = null; for (var j = S.length - 1; j >= 0; j--) if (/conclusion|formules/.test(kinds[j]) && S[j].p && S[j].p.length) { concl = S[j]; break; }
    var retain = concl ? String(concl.p[0]) : (fx || pts[0] || notion), retainSay = (ar ? 'تذكّر: ' : 'Retiens : ') + (mathSay(retain, lang) || retain).replace(/[.\s]+$/, '') + '.';
    if (capWords(retainSay) > 14) retainSay = ar ? 'هذا ما يجب أن تتذكره.' : 'Voilà ce qu’il faut retenir.';
    return [hook, F].concat(EX ? [EX] : [], [{ kind: 'conclusion', t: ar ? 'تذكّر' : 'À retenir', p: [retain], say: retainSay }]);
  }
  function capHasExample(slides) { return (slides || []).some(function (s, i) { return s && /exemple|methode|exercice/.test(kindOf(s.kind)) && (s.say || (s.calc && s.calc.length)); }); }
  /* pas d'exemple dans la leçon : l'IA en écrit UN, court et concret (un seul appel, 15 s max) */
  async function capsuleExample(slides, lang, title) {
    if (typeof window.PB_rawAI !== 'function') return null; var ar = lang === 'ar';
    var brief = (slides || []).slice(0, 8).map(function (s) { return [s.t, (s.p || []).join(' ; '), s.f || '', String(s.say || '').slice(0, 240)].join(' | '); }).join('\n');
    var sys = 'Écris UN exemple concret et très court qui applique la notion de cette leçon (« ' + title + ' ») à une situation de la vie réelle (ex. une voiture qui freine). Réponds UNIQUEMENT en JSON : {"t":"titre ≤ 5 mots","calc":["$…$"],"say":"2 phrases, 20 mots maximum, sans symbole ni LaTeX"}. ' + (ar ? 'Les textes t et say en arabe (فصحى).' : 'En français, tutoie l’élève.');
    var raw = ''; try { raw = await Promise.race([window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: brief }], { json: true }), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('lent')); }, 15000); })]); } catch (e) { return null; }
    var J = parseJSONLoose(raw, '{', '}'); if (!J || !J.say) return null;
    return { kind: 'exemple', t: String(J.t || ''), calc: Array.isArray(J.calc) ? J.calc.map(String).slice(0, 3) : [], say: String(J.say), p: [] };
  }
  function condense(slides) {
    var keepK = /intro|outro|formule|formules|conclusion|question/;
    var cours = 0, ex = 0, out = slides.filter(function (s, i) { var k = kindOf(s.kind || (i === 0 ? 'intro' : i === slides.length - 1 ? 'outro' : 'cours')); if (keepK.test(k)) return true; if (k === 'cours' || k === 'definition') return ++cours <= 2; if (k === 'exemple' || k === 'methode') return ++ex <= 1; return false; });
    return out.map(function (s) { var o = {}; for (var k in s) o[k] = s[k]; o.say = splitSentences(s.say || '').slice(0, 2).join(' '); o.steps = (s.steps || []).slice(0, 3); o.calc = (s.calc || []).slice(0, 3); return o; });
  }
  async function deepen(slides, lang, title, dossier) {
    if (typeof window.PB_rawAI !== 'function' || typeof window.agTextToVideo !== 'function') return null;
    /* v250 : AVANT, seuls le titre et les titres de sections partaient vers l'IA — sans la fonction étudiée, elle inventait un autre sujet (« Chat ») et d'autres exercices. */
    var titles = slides.map(function (s) { return '- ' + (s.t || '') + (s.say ? ' : ' + String(s.say).slice(0, 220) : '') + ((s.steps || s.calc || []).length ? ' [' + (s.steps || s.calc).slice(0, 3).join(' ; ').slice(0, 200) + ']' : ''); }).join('\n').slice(0, 5000);
    var subj = dossier && dossier.sujet ? 'SUJET EXACT (ne jamais en changer) : ' + dossier.sujet + (dossier.expressions && dossier.expressions.length ? ' — ' + dossier.expressions.map(function (e) { return e.nom + '(x) = ' + e.expr; }).join(' ; ') : '') + '. Tous les exemples, exercices et questions portent sur CE sujet (aucune autre fonction, aucune autre notion).\n' : '';
    var sys = subj + 'Tu APPROFONDIS une leçon vidéo déjà écrite (« ' + title + ' », 1ère Bac Sciences Maths). Contenu existant (ne pas répéter) :\n' + titles + '\n\nÉcris 4 à 6 NOUVELLES sections au format EXACT :\n## TYPE | Titre\n- point bref\nVOIX: phrases dites (sans symboles ni LaTeX)\n'
      + 'Lignes possibles : « Formule: $…$ », « Calcul: $…$ » (une ligne de calcul au tableau, 2 à 6 lignes), « Variations: x: … ; f\'(x): … ; f(x): … ↗ … ↘ … », « Signes: x: … ; facteur: - | 0 | + », « Graphe: f(x)=… ; [a;b] », « Visuel: … ». '
      + 'Ajoute : un EXEMPLE résolu au tableau (lignes Calcul:), un EXERCICE et sa CORRECTION, un piège fréquent, et une section ## QUESTION | À toi de jouer avec « Q: … », « A) … » à « D) … », « Réponse: B », « Explication: … ». ' + (lang === 'ar' ? 'Écris en arabe. ' : 'Tutoie l’élève (tu, jamais vous). ') + 'Aucun autre texte.';
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: 'Approfondis.' }]); } catch (e) { return null; }
    var add = null; try { add = window.agTextToVideo(String(raw || '')); } catch (e) { add = null; } if (!add || !add.length) return null;
    add = HP().norm ? HP().norm(add) : add; var at = slides.length - 1; for (var i = slides.length - 1; i > 0; i--) { if (/formules|conclusion/.test(kindOf(slides[i].kind))) at = i; }
    return slides.slice(0, at).concat(add, slides.slice(at));
  }

  /* ===================================================================
     PLAN MODIFIABLE (avant le rendu)
  =================================================================== */
  function planEditor(host, slides, onChange, lang) {
    var ar = lang === 'ar';
    function draw() {
      host.innerHTML = slides.map(function (s, i) { var k = kindOf(s.kind || (i === 0 ? 'intro' : i === slides.length - 1 ? 'outro' : 'cours')), K = KIND[k] || KIND.cours;
        var lab = k === 'question' ? '❓' : k === 'intro' ? '▶' : k === 'outro' ? '■' : (K.l || 'COURS').slice(0, 10);
        var extra = [s.tv ? '📊 variations' : '', s.ts ? '± signes' : '', (s.calc || []).length ? '✍️ ' + s.calc.length + ' calculs' : '', s.v ? '🎞️ animation' : '', s.g ? '📈 courbe' : '', s.q ? '❓ question' : ''].filter(Boolean).join(' · ');
        return '<div class="bv-pl-row" data-i="' + i + '"><span class="bv-pl-n">' + (i + 1) + '</span><span class="bv-pl-k" style="--c:' + K.c + '">' + esc(lab) + '</span>'
          + '<div class="bv-pl-m"><input class="bv-pl-t" value="' + esc(s.t || '') + '" maxlength="120"' + (ar ? ' dir="rtl"' : '') + '>' + (extra ? '<small>' + extra + '</small>' : '')
          + '<details><summary>' + (ar ? 'نص الصوت' : 'Ce que dit la voix') + '</summary><textarea class="bv-pl-s" rows="3"' + (ar ? ' dir="rtl"' : '') + '>' + esc(s.q ? s.q.q : s.say || '') + '</textarea></details></div>'
          + '<div class="bv-pl-b"><button type="button" data-up title="Monter"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-dn title="Descendre"' + (i < slides.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" data-rm title="Retirer">✕</button></div></div>'; }).join('');
      host.querySelectorAll('.bv-pl-row').forEach(function (row) { var i = +row.getAttribute('data-i');
        row.querySelector('.bv-pl-t').addEventListener('change', function (e) { slides[i] = Object.assign({}, slides[i], { t: e.target.value }); onChange(); });
        row.querySelector('.bv-pl-s').addEventListener('change', function (e) { if (slides[i].q) slides[i] = Object.assign({}, slides[i], { q: Object.assign({}, slides[i].q, { q: e.target.value }) }); else slides[i] = Object.assign({}, slides[i], { say: e.target.value }); onChange(); });
        row.querySelector('[data-up]').addEventListener('click', function () { if (!i) return; var t = slides[i - 1]; slides[i - 1] = slides[i]; slides[i] = t; onChange(); draw(); });
        row.querySelector('[data-dn]').addEventListener('click', function () { if (i >= slides.length - 1) return; var t = slides[i + 1]; slides[i + 1] = slides[i]; slides[i] = t; onChange(); draw(); });
        row.querySelector('[data-rm]').addEventListener('click', function () { if (slides.length <= 2) return; slides.splice(i, 1); onChange(); draw(); }); });
    }
    draw();
  }


  /* ===================================================================
     VIDÉO ADAPTATIVE : une mauvaise réponse déclenche, sur le moment,
     une mini-explication différente (dite avec la voix de Brio) puis une
     question de vérification, avant de reprendre la vidéo.
  =================================================================== */
  function lessonExcerpt(ctx, t, v) {
    var sl = (ctx && ctx.ask && ctx.ask.slides) || [], chap = null; (v.chapters || []).forEach(function (c, i) { if (c.t <= t + .05) chap = i; });
    var from = Math.max(0, (chap || 0) - 2), part = sl.slice(from, (chap || 0) + 1);
    return part.map(function (s) { return '## ' + (s.t || '') + '\n' + (s.p || []).join('\n') + (s.f ? '\nFormule : ' + s.f : '') + '\n' + String(s.say || '').slice(0, 500); }).join('\n\n').slice(0, 3500);
  }
  function speakP(text, lang) { return new Promise(function (res) { var done = false, fin = function () { if (!done) { done = true; res(); } };
    try { if (window.BrioVoice) window.BrioVoice.speak(text, lang, 'lesson', { onDone: fin, onFail: fin }); else if (HP().speak) HP().speak(text, lang, fin, 'lesson'); else fin(); } catch (e) { fin(); }
    setTimeout(fin, 9000 + String(text).length * 90); }); }
  async function remediate(box, c, chosen, ctx, v, AR, onEnd) {
    var lang = AR ? 'ar' : 'fr';
    box.innerHTML = '<div class="bv-rm"><div class="bv-rm-h">🧭 ' + (AR ? 'لنشرحها بطريقة أخرى…' : 'Pas grave : Brio t’explique autrement…') + '</div><div class="bv-rm-s"><span class="bm-spin"></span> ' + (AR ? 'يحضّر Brio شرحا قصيرا' : 'Brio prépare une mini-explication sur mesure') + '</div></div>';
    var J = null;
    if (typeof window.PB_rawAI === 'function') {
      var sys = 'Un élève de 1ère Bac Sciences Maths (Maroc) s’est TROMPÉ à une question posée pendant une vidéo de cours. Écris une MINI-EXPLICATION DIFFÉRENTE de la vidéo (autre angle, plus simple, avec un exemple chiffré ou une image concrète), puis UNE question de vérification différente de la première. '
        + 'Réponds UNIQUEMENT en JSON : {"etapes":[{"dit":"phrase dite par la voix, SANS symboles ni LaTeX","ecrit":"ce qui s’affiche, court ; maths en $LaTeX$"}],"question":{"q":"…","choix":["…","…","…","…"],"bonne":0,"exp":"une phrase"}} — 3 ou 4 étapes, 2 phrases max chacune.' + (AR ? ' Écris en arabe.' : '');
      var usr = 'Question : ' + c.q + '\nChoix : ' + c.choices.map(function (x, i) { return 'ABCD'[i] + ') ' + x; }).join(' | ') + '\nRéponse de l’élève : ' + 'ABCD'[chosen] + '\nBonne réponse : ' + 'ABCD'[c.ans] + ' — ' + (c.exp || '') + '\n\nPassage de la leçon :\n' + lessonExcerpt(ctx, c.t, v);
      try { var raw = await Promise.race([window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: usr }]), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('lent')); }, 30000); })]);
        var a = String(raw || ''), x = a.indexOf('{'), y = a.lastIndexOf('}'); J = JSON.parse(a.slice(x, y + 1)); } catch (e) { J = null; }
    }
    if (!J || !Array.isArray(J.etapes) || !J.etapes.length) {
      box.innerHTML = '<div class="bv-rm"><div class="bv-rm-h">🧭 ' + (AR ? 'أعد مشاهدة هذا الجزء' : 'Revois ce passage') + '</div><p>' + esc(math(c.exp || '')) + '</p><div class="bv-qs-a"><button type="button" class="bv-ghost" data-back>↺ ' + (AR ? 'أعد الجزء' : 'Revoir le passage') + '</button><button type="button" class="bv-qs-go" data-go>▶ ' + (AR ? 'تابع' : 'Continuer') + '</button></div></div>';
      box.querySelector('[data-go]').addEventListener('click', function () { onEnd('go'); }); box.querySelector('[data-back]').addEventListener('click', function () { onEnd('back'); }); return; }
    var steps = J.etapes.slice(0, 4);
    box.innerHTML = '<div class="bv-rm"><div class="bv-rm-h">🧭 ' + (AR ? 'شرح آخر، خصيصا لك' : 'Une autre explication, rien que pour toi') + '</div><ol class="bv-rm-l"></ol><div class="bv-rm-q"></div><div class="bv-qs-a"><button type="button" class="bv-ghost" data-skip>' + (AR ? 'تخطّي' : 'Passer') + '</button></div></div>';
    var ol = box.querySelector('.bv-rm-l'), skipped = false; box.querySelector('[data-skip]').addEventListener('click', function () { skipped = true; try { window.BrioVoice && window.BrioVoice.stop(); } catch (e) {} onEnd('go'); });
    for (var i = 0; i < steps.length && !skipped; i++) { var li = document.createElement('li'); li.className = 'in'; var w = steps[i].ecrit || steps[i].dit || '';
      try { var rich = HP().rich ? HP().rich(w) : null; if (rich) li.appendChild(rich); else li.textContent = w; } catch (e) { li.textContent = w; }
      ol.appendChild(li); ol.querySelectorAll('li').forEach(function (x) { x.classList.toggle('cur', x === li); });
      await speakP(steps[i].dit || w, lang); }
    if (skipped) return; ol.querySelectorAll('li').forEach(function (x) { x.classList.remove('cur'); });
    var q2 = J.question; if (!q2 || !q2.q || !Array.isArray(q2.choix) || q2.choix.length < 2) { box.querySelector('.bv-qs-a').innerHTML = '<button type="button" class="bv-qs-go" data-go>▶ ' + (AR ? 'تابع الفيديو' : 'Continuer la vidéo') + '</button>'; box.querySelector('[data-go]').addEventListener('click', function () { onEnd('go'); }); return; }
    var good = clamp(+q2.bonne || 0, 0, q2.choix.length - 1), qb = box.querySelector('.bv-rm-q');
    qb.innerHTML = '<div class="bv-qs-h">' + (AR ? '✔ تحقق' : '✔ Vérifions') + '</div><div class="bv-qs-q">' + esc(math(q2.q)) + '</div><div class="bv-qs-c">' + q2.choix.slice(0, 4).map(function (x, k) { return '<button type="button" data-k="' + k + '"><b>' + (AR ? 'أبجد' : 'ABCD')[k] + '</b><span>' + esc(math(x)) + '</span></button>'; }).join('') + '</div><div class="bv-qs-f"></div>';
    speakP(q2.q, lang);
    qb.querySelectorAll('[data-k]').forEach(function (bt) { bt.addEventListener('click', function () { var k = +bt.getAttribute('data-k'), ok = k === good;
      qb.querySelectorAll('[data-k]').forEach(function (z) { var j = +z.getAttribute('data-k'); z.disabled = true; z.classList.toggle('ok', j === good); z.classList.toggle('ko', j === k && !ok); });
      qb.querySelector('.bv-qs-f').innerHTML = '<div class="' + (ok ? 'g' : 'r') + '">' + (ok ? (AR ? '✓ ممتاز، فهمت!' : '✓ Cette fois c’est compris !') : (AR ? '✗ الجواب: ' : '✗ La bonne réponse : ') + (ok ? '' : (AR ? 'أبجد' : 'ABCD')[good])) + '</div>' + (q2.exp ? '<p>' + esc(math(q2.exp)) + '</p>' : '') + (ok ? '' : '<p class="tip">💡 ' + (AR ? 'استعمل «ارفع يدك» لطرح سؤالك.' : 'Utilise « Lever la main » pour poser ta question à Brio.') + '</p>');
      try { if (ok && window.PB_award) window.PB_award(5, 'notion comprise après réexplication'); if (!ok && HP().remember) HP().remember({ faible: String(c.q).slice(0, 70) }); } catch (e) {}
      try { if (ctx && ctx.track) ctx.track('remed', { ok: ok }); } catch (e) {}
      box.querySelector('.bv-qs-a').innerHTML = '<button type="button" class="bv-qs-go" data-go>▶ ' + (AR ? 'تابع الفيديو' : 'Continuer la vidéo') + '</button>'; box.querySelector('[data-go]').addEventListener('click', function () { onEnd('go'); }); }); });
  }

  /* ===================================================================
     « EXPLIQUE-LE À BRIO » (méthode Feynman) : l'élève explique à voix
     haute ; Brio repère ce qui est flou ou faux, puis propose une
     mini-vidéo ciblée sur ces points.
  =================================================================== */
  function feynman(box, ctx) {
    var A = (ctx && ctx.ask) || {}, AR = A.lang === 'ar', lang = AR ? 'ar' : 'fr', panel = document.createElement('div'); panel.className = 'bv-fy'; box.appendChild(panel);
    var hasSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    panel.innerHTML = '<div class="bv-fy-h"><b>🎤 ' + (AR ? 'اشرحه لـ Brio' : 'Explique-le à Brio') + '</b><span>' + (AR ? 'اشرح الدرس بكلماتك كأنك الأستاذ. سيجد Brio ما هو غير واضح.' : 'Explique la notion avec TES mots, comme si tu étais le prof. Brio repère ce qui est flou ou faux.') + '</span></div>'
      + '<textarea rows="5" placeholder="' + (AR ? 'مثلا: الدالة تكون تزايدية عندما…' : 'Par exemple : une fonction est croissante quand…') + '"' + (AR ? ' dir="rtl"' : '') + '></textarea>'
      + '<div class="bv-fy-b">' + (hasSR ? '<button type="button" class="bv-ghost bv-fy-mic">🎙️ ' + (AR ? 'تكلّم' : 'Parler') + '</button>' : '') + '<button type="button" class="bv-qs-go bv-fy-go">' + (AR ? 'حلّل شرحي' : 'Analyser mon explication') + '</button></div><div class="bv-fy-r"></div>';
    var ta = panel.querySelector('textarea'), mic = panel.querySelector('.bv-fy-mic'), rec = null;
    if (mic) mic.addEventListener('click', function () { if (rec) { try { rec.stop(); } catch (e) {} return; } var SR = window.SpeechRecognition || window.webkitSpeechRecognition; rec = new SR(); rec.lang = AR ? 'ar-MA' : 'fr-FR'; rec.interimResults = true; rec.continuous = true; var base = ta.value ? ta.value + ' ' : '';
      rec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; };
      rec.onend = function () { rec = null; mic.textContent = '🎙️ ' + (AR ? 'تكلّم' : 'Parler'); mic.classList.remove('on'); }; try { rec.start(); mic.textContent = '⏹ ' + (AR ? 'توقف' : 'Arrêter'); mic.classList.add('on'); } catch (e) { rec = null; } });
    panel.querySelector('.bv-fy-go').addEventListener('click', async function () {
      var txt = ta.value.trim(), R = panel.querySelector('.bv-fy-r'), go = this; if (txt.split(/\s+/).length < 8) { R.innerHTML = '<p class="bv-fy-w">' + (AR ? 'اكتب أو قل بضع جمل على الأقل.' : 'Explique en quelques phrases au moins (8 mots).') + '</p>'; return; }
      if (typeof window.PB_rawAI !== 'function') return; go.disabled = true; R.innerHTML = '<div class="bv-rm-s"><span class="bm-spin"></span> ' + (AR ? 'Brio يقرأ شرحك…' : 'Brio écoute ton explication…') + '</div>';
      var lesson = (A.slides || []).map(function (s) { return '## ' + (s.t || '') + '\n' + (s.p || []).join('\n') + (s.f ? '\n' + s.f : '') + '\n' + (s.rel || []).join('\n'); }).join('\n').slice(0, 5000);
      var sys = 'Méthode Feynman. Un élève de 1ère Bac Sciences Maths explique avec ses mots la leçon ci-dessous. Évalue sa COMPRÉHENSION (pas le style, pas l’orthographe). Réponds UNIQUEMENT en JSON : {"score":0-100,"bien":["ce qu’il a bien compris"],"flous":[{"point":"…","pourquoi":"ce qui manque"}],"faux":[{"point":"ce qu’il a dit","correction":"…"}],"conseil":"une phrase","mini":"une mini-leçon vidéo de 3 à 5 sections UNIQUEMENT sur ses points flous ou faux, au format : ## TYPE | Titre (retour à la ligne) - point (retour à la ligne) Formule: $…$ (si utile) (retour à la ligne) VOIX: phrases sans symboles ; termine par une section ## QUESTION | À toi de jouer avec Q:, A) à D), Réponse:, Explication:"}' + (AR ? ' Écris en arabe.' : '');
      var J = null; try { var raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: 'LEÇON « ' + (A.title || '') + ' » :\n' + lesson + '\n\nEXPLICATION DE L’ÉLÈVE :\n' + txt.slice(0, 3000) }]); var a = String(raw || ''), x = a.indexOf('{'), y = a.lastIndexOf('}'); J = JSON.parse(a.slice(x, y + 1)); } catch (e) { J = null; }
      go.disabled = false; if (!J) { R.innerHTML = '<p class="bv-fy-w">' + (AR ? 'تعذر التحليل، أعد المحاولة.' : 'Analyse impossible pour l’instant, réessaie.') + '</p>'; return; }
      var sc = clamp(+J.score || 0, 0, 100), col = sc >= 75 ? '#1d8a52' : sc >= 50 ? '#c98a00' : '#d9534f';
      function lst(arr, cls, f) { return (arr || []).length ? '<ul class="' + cls + '">' + arr.slice(0, 5).map(f).join('') + '</ul>' : ''; }
      R.innerHTML = '<div class="bv-fy-s"><div class="ring" style="--p:' + sc + ';--c:' + col + '"><b>' + sc + '</b><small>/100</small></div><div><b>' + (sc >= 75 ? (AR ? 'فهم ممتاز!' : 'Très bien compris !') : sc >= 50 ? (AR ? 'في الطريق الصحيح' : 'Tu y es presque') : (AR ? 'لنعد إلى بعض النقاط' : 'Quelques points à revoir')) + '</b><p>' + esc(J.conseil || '') + '</p></div></div>'
        + lst(J.bien, 'ok', function (b) { return '<li>✓ ' + esc(math(b)) + '</li>'; })
        + lst(J.flous, 'fl', function (f) { return '<li>〰️ <b>' + esc(math(f.point || '')) + '</b> — ' + esc(math(f.pourquoi || '')) + '</li>'; })
        + lst(J.faux, 'ko', function (f) { return '<li>✗ <b>' + esc(math(f.point || '')) + '</b> → ' + esc(math(f.correction || '')) + '</li>'; })
        + ((J.mini && (J.flous || []).concat(J.faux || []).length) ? '<button type="button" class="bv-qs-go bv-fy-v">🎬 ' + (AR ? 'فيديو قصير عن نقاطي الغامضة' : 'Mini-vidéo sur mes points flous') + '</button>' : '');
      try { if (window.PB_award) window.PB_award(sc >= 75 ? 8 : 4, 'explication à la Feynman'); (J.flous || []).concat(J.faux || []).slice(0, 3).forEach(function (f) { if (HP().remember) HP().remember({ faible: String(f.point || '').slice(0, 70) }); }); } catch (e) {}
      var vb = R.querySelector('.bv-fy-v'); if (vb) vb.addEventListener('click', function () { var sl = null; try { sl = window.agTextToVideo ? window.agTextToVideo(String(J.mini)) : null; } catch (e) { sl = null; }
        if (!sl || !sl.length) { vb.textContent = AR ? 'تعذر إنشاء الفيديو' : 'Vidéo indisponible'; return; }
        if (HP().video) { HP().video((AR ? 'نقاطي الغامضة — ' : 'Mes points flous — ') + (A.title || ''), sl, lang); vb.disabled = true; vb.textContent = AR ? '✓ أضيف في المحادثة' : '✓ Ajoutée dans le chat, juste en dessous'; }
        else { var host = document.createElement('div'); host.className = 'cp-msg ai bmedia'; R.appendChild(host); lessonCard(host, sl, lang, (AR ? 'نقاطي الغامضة' : 'Mes points flous')); vb.remove(); } });
    });
  }


  /* ===================================================================
     TA COPIE CORRIGÉE EN VIDÉO : la photo de la copie de l'élève, annotée
     à l'encre rouge (cercles tracés à la main, notes dans la marge, points).
  =================================================================== */
  function putImg(id, data) { return idb('readwrite', function (st) { return st.put(data, 'img:' + id); }); }
  function getImg(id) { return mget('img:' + id); }
  function loadImgEl(src) { return new Promise(function (res) { if (!src) { res(null); return; } var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  async function prepCopie(it) { var C = it.copie, src = C.img; if (/^idb:/.test(src)) { try { src = await getImg(src.slice(4)); } catch (e) { src = null; } } C.el = await loadImgEl(src); }
  function handCircle(ctx, x, y, rx, ry, prog, col, seed) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); var N = 60, end = Math.PI * 2 * 1.12 * prog;
    for (var i = 0; i <= N; i++) { var a = -1.9 + end * i / N, wob = 1 + .06 * Math.sin(a * 3 + seed) + .03 * Math.sin(a * 7 + seed * 2); var px = x + Math.cos(a) * rx * wob, py = y + Math.sin(a) * ry * wob; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); }
  function drawCopie(ctx, box, C, sc, st, acc) {
    ctx.save(); rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.fillStyle = '#f4f1e8'; ctx.fill(); ctx.clip();
    var n = C.ann.length, im = C.el, wide = !!(C.exact && im && im.width / im.height > 1.45), botH = wide ? Math.min(150, box.h * .3) : 110;
    /* copie recadrée sur une question (large) : l'image prend toute la largeur, l'explication en cours s'écrit dessous */
    var notesW = !wide && box.w > 520 ? Math.min(260, box.w * .36) : 0, ib = { x: box.x + 10, y: box.y + 10, w: box.w - 20 - notesW, h: box.h - 20 - (notesW ? 0 : botH) }, dx = ib.x, dy = ib.y, dw = ib.w, dh = ib.h;
    if (im) { var r = Math.min(ib.w / im.width, ib.h / im.height); dw = im.width * r; dh = im.height * r; dx = ib.x + (ib.w - dw) / 2; dy = ib.y + (ib.h - dh) / 2; ctx.drawImage(im, dx, dy, dw, dh); }
    else { ctx.fillStyle = '#e9e4d6'; ctx.fillRect(ib.x, ib.y, ib.w, ib.h); ctx.fillStyle = '#9a9384'; ctx.font = '700 22px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('📄 Ta copie', ib.x + ib.w / 2, ib.y + ib.h / 2); }
    var segs = sc.segs.length, fsN = clamp(box.w * .028, 14, 19), ny = box.y + 16, cur = -1, curPr = 0;
    C.ann.forEach(function (a, i) { var si = (C.exact && isFinite(+a.at)) ? clamp(+a.at, 0, segs - 1) : Math.min(segs - 1, Math.floor((i + 1) * segs / (n + 1))), sg = sc.segs[si], t0 = sg ? sg.start : 0, pr = clamp((st.t - t0) / .9, 0, 1); if (pr <= 0) return;
      var col = a.ok ? '#1f9d55' : a.kind === 'note' ? '#d97a00' : '#d92d2d', x = dx + dw * clamp(+a.x || 50, 2, 98) / 100, y = dy + dh * clamp(+a.y || 50, 2, 98) / 100,
        rx = a.w ? clamp(dw * a.w / 200 + 12, 30, dw * .47) : Math.max(34, dw * .1), ry = a.h ? clamp(dh * a.h / 200 + 10, 18, dh * .3) : Math.max(20, dh * .045);
      /* la zone dont la voix parle est éclairée (le reste de la copie s'assombrit un peu) */
      var live = sc.segs[si] && st.t >= sc.segs[si].start && (si === segs - 1 || !sc.segs[si + 1] || st.t < sc.segs[si + 1].start);
      if (live && C.exact) { ctx.save(); ctx.fillStyle = 'rgba(30,24,60,' + (.16 * pr) + ')'; ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.ellipse(x, y, rx * 1.15, ry * 1.4, 0, 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.restore(); }
      if (a.ok) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 14 + 10 * Math.min(1, pr * 2), y + 10 * Math.min(1, pr * 2)); if (pr > .5) ctx.lineTo(x - 4 + 22 * (pr - .5) * 2, y + 10 - 26 * (pr - .5) * 2); ctx.stroke(); ctx.restore(); }
      else handCircle(ctx, x, y, rx, ry, pr, col, i * 1.7);
      ctx.save(); ctx.globalAlpha = pr; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + rx * .8, y - ry - 6, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 15px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x + rx * .8, y - ry - 1); ctx.restore();
      if (wide) { cur = i; curPr = pr; return; }   /* (mode large : seule l'annotation en cours est écrite, dessous) */
      /* note dans la marge (ou en bas) */
      ctx.save(); ctx.globalAlpha = pr; ctx.textAlign = 'left'; ctx.direction = 'ltr'; ctx.font = 'italic 600 ' + fsN + 'px ' + SANS; var nx = notesW ? box.x + box.w - notesW : box.x + 14, nw = notesW ? notesW - 14 : box.w - 28, lines = wrap(ctx, (i + 1) + '. ' + String(a.note || '') + (a.pts ? '  (' + a.pts + ')' : ''), nw).slice(0, 3);
      if (!notesW) { ny = box.y + box.h - 104 + (i % 3) * 34; lines = lines.slice(0, 1); }
      ctx.fillStyle = col; lines.forEach(function (l, j) { ctx.fillText(l, nx, ny + fsN + j * fsN * 1.2); }); if (notesW) ny += lines.length * fsN * 1.2 + 4;
      if (notesW && a.exp && !a.ok) { ctx.font = '700 ' + Math.round(fsN * .92) + 'px ' + SANS; ctx.fillStyle = '#1f9d55'; var el2 = wrap(ctx, '→ ' + String(a.exp), nw).slice(0, 3); el2.forEach(function (l, j) { ctx.fillText(l, nx, ny + fsN + j * fsN * 1.15); }); ny += el2.length * fsN * 1.15 + 4; }
      if (notesW) ny += 10; ctx.restore(); });
    if (wide && cur >= 0) { var a = C.ann[cur], col = a.ok ? '#1f9d55' : a.kind === 'note' ? '#d97a00' : '#d92d2d', bx = box.x + 18, bw = box.w - 36, by = box.y + box.h - botH + 6, f1 = clamp(box.w * .03, 15, 21);
      ctx.save(); ctx.globalAlpha = curPr; ctx.textAlign = 'left'; ctx.direction = 'ltr';
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx + 13, by + f1 * .55, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 15px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(String(cur + 1), bx + 13, by + f1 * .55 + 5); ctx.textAlign = 'left';
      ctx.font = 'italic 700 ' + f1 + 'px ' + SANS; ctx.fillStyle = col; var L1 = wrap(ctx, String(a.note || ''), bw - 36).slice(0, 2); L1.forEach(function (l, j) { ctx.fillText(l, bx + 34, by + f1 + j * f1 * 1.2); });
      var yy = by + f1 + L1.length * f1 * 1.2 + 6;
      if (a.exp && !a.ok) { ctx.font = '700 ' + Math.round(f1 * .95) + 'px ' + SANS; ctx.fillStyle = '#1f9d55'; wrap(ctx, 'Il fallait écrire : ' + String(a.exp), bw - 36).slice(0, 2).forEach(function (l, j) { ctx.fillText(l, bx + 34, yy + f1 * .9 + j * f1 * 1.15); }); }
      ctx.restore(); }
    if (C.note) { var lastSeg = sc.segs[segs - 1], tn = lastSeg ? lastSeg.start : 0, pn = clamp((st.t - tn) / .8, 0, 1); if (pn > 0) { var cx = dx + dw - 60, cy = dy + 54; ctx.save(); ctx.globalAlpha = pn; handCircle(ctx, cx, cy, 52, 36, pn, '#d92d2d', 9); ctx.fillStyle = '#d92d2d'; ctx.font = 'italic 800 30px ' + SERIF; ctx.textAlign = 'center'; ctx.fillText(C.note, cx, cy + 10); ctx.restore(); } }
    ctx.restore();
  }


  /* ===================================================================
     RAPPELS ESPACÉS (courbe de l'oubli) : après une vidéo vue à 80 %,
     Brio programme 3 micro-révisions de 30 s (J+1, J+3, J+7) : l'essentiel
     lu par la voix de Brio + une question. Erreur → on recommence à J+1.
  =================================================================== */
  var RK = 'brio_rappels', IVS = [1, 3, 7];
  function rGet() { try { var a = JSON.parse(localStorage.getItem(RK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function rSet(a) { try { localStorage.setItem(RK, JSON.stringify(a.slice(-30))); } catch (e) {} }
  function rSchedule(key, title, lang, slides, checks, quiz) {
    if (!key || rGet().some(function (r) { return r.key === key; })) return false;
    var ess = []; (slides || []).forEach(function (s) { (s.rel || []).forEach(function (r) { if (ess.length < 3) ess.push(mathShow(String(r).replace(/\s+—\s+/, ' — '))); }); });
    if (!ess.length) (slides || []).forEach(function (s) { if (s.f && ess.length < 3) ess.push(mathShow(s.f)); });
    if (ess.length < 2) (slides || []).forEach(function (s) { if (/conclu|retenir|bilan/i.test(String(s.kind || '') + ' ' + (s.t || ''))) (s.p || []).forEach(function (p) { if (ess.length < 3) ess.push(mathShow(p)); }); });
    var qs = []; (checks || []).forEach(function (c) { qs.push({ q: c.q, c: c.choices, a: c.ans, e: c.exp || '' }); }); (quiz || []).forEach(function (q) { qs.push({ q: q.q, c: q.choix, a: q.correct, e: q.exp || '' }); });
    if (!ess.length && !qs.length) return false;
    var a = rGet(); a.push({ key: key, title: String(title || 'Leçon').slice(0, 80), lang: lang || 'fr', ess: ess.slice(0, 3), qs: qs.slice(0, 6), step: 0, due: Date.now() + IVS[0] * 864e5, t: Date.now() }); rSet(a);
    try { if (HP().toast) HP().toast('🔁 3 rappels de 30 s programmés (J+1, J+3, J+7) pour ne pas oublier cette leçon.'); } catch (e) {}
    return true;
  }
  function rDue() { var now = Date.now(); return rGet().filter(function (r) { return r.due <= now && (!r.snooze || r.snooze <= now); }); }
  function rSession(r) {
    css(); var AR = r.lang === 'ar', ov = document.createElement('div'); ov.className = 'bv-rv-ov'; document.body.appendChild(ov);
    function close() { try { window.BrioVoice && window.BrioVoice.stop(); } catch (e) {} ov.remove(); rChip(); }
    ov.innerHTML = '<div class="bv-rv"><button type="button" class="bv-rv-x" aria-label="Fermer">×</button><div class="bv-rv-k">🔁 ' + (AR ? 'تذكير 30 ثانية' : 'Rappel de 30 s') + ' · ' + (r.step + 1) + '/3</div><h3>' + esc(r.title) + '</h3><div class="bv-rv-b"></div></div>';
    ov.querySelector('.bv-rv-x').addEventListener('click', close); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    var B = ov.querySelector('.bv-rv-b'), lang = AR ? 'ar' : 'fr';
    (async function () {
      if (r.ess.length) { B.innerHTML = '<div class="bv-rv-t">' + (AR ? 'الأساسي' : 'L’essentiel') + '</div><ul class="bv-rv-e"></ul>'; var ul = B.querySelector('ul');
        for (var i = 0; i < r.ess.length && document.body.contains(ov); i++) { var li = document.createElement('li'); li.textContent = r.ess[i]; ul.appendChild(li); await speakP(r.ess[i], lang); } }
      if (!document.body.contains(ov)) return;
      var q = r.qs.length ? r.qs[r.step % r.qs.length] : null;
      if (!q) { finish(true); return; }
      var qd = document.createElement('div'); qd.className = 'bv-rv-q'; qd.innerHTML = '<div class="bv-rv-t">' + (AR ? 'سؤال' : 'Une question') + '</div><div class="bv-qs-q">' + esc(math(q.q)) + '</div><div class="bv-qs-c">' + q.c.slice(0, 4).map(function (x, k) { return '<button type="button" data-k="' + k + '"><b>' + 'ABCD'[k] + '</b><span>' + esc(math(x)) + '</span></button>'; }).join('') + '</div><div class="bv-qs-f"></div>';
      B.appendChild(qd); speakP(q.q, lang);
      qd.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { var k = +b.getAttribute('data-k'), ok = k === +q.a;
        qd.querySelectorAll('[data-k]').forEach(function (z) { var j = +z.getAttribute('data-k'); z.disabled = true; z.classList.toggle('ok', j === +q.a); z.classList.toggle('ko', j === k && !ok); });
        qd.querySelector('.bv-qs-f').innerHTML = '<div class="' + (ok ? 'g' : 'r') + '">' + (ok ? '✓ ' + (AR ? 'أحسنت' : 'Bravo') : '✗ ' + (AR ? 'الجواب: ' : 'Réponse : ') + (AR ? 'أبجد' : 'ABCD')[+q.a]) + '</div>' + (q.e ? '<p>' + esc(math(q.e)) + '</p>' : ''); finish(ok); }); });
    })();
    function finish(ok) { var a = rGet(), me = null; a.forEach(function (x) { if (x.key === r.key) me = x; }); if (!me) return;
      if (ok) { me.step++; if (me.step >= IVS.length) { a = a.filter(function (x) { return x.key !== r.key; }); } else me.due = Date.now() + (IVS[me.step] - IVS[me.step - 1]) * 864e5; } else { me.step = 0; me.due = Date.now() + 864e5; }
      delete me.snooze; rSet(a); try { if (window.PB_award) window.PB_award(ok ? 3 : 1, 'rappel espacé'); } catch (e) {}
      var msg = ok ? (me.step >= IVS.length ? (AR ? '🏆 هذا الدرس محفوظ على المدى الطويل!' : '🏆 Leçon ancrée dans ta mémoire à long terme !') : (AR ? 'التذكير القادم بعد ' : 'Prochain rappel dans ') + (IVS[me.step] - IVS[me.step - 1]) + (AR ? ' أيام' : ' jours')) : (AR ? 'سنعيد غدا' : 'On revoit ça demain, c’est comme ça qu’on retient.');
      var f = document.createElement('div'); f.className = 'bv-rv-n'; f.innerHTML = esc(msg) + ' <button type="button" class="bv-qs-go">' + (AR ? 'تم' : 'Terminé') + '</button>'; B.appendChild(f); f.querySelector('button').addEventListener('click', close); }
  }
  function rChip() {
    var old = document.getElementById('bvRvChip'); if (old) old.remove(); var due = rDue(); if (!due.length) return; css();
    var r = due[0], AR = r.lang === 'ar', c = document.createElement('div'); c.id = 'bvRvChip'; c.className = 'bv-rv-chip';
    c.innerHTML = '<span class="i">🔁</span><span class="t"><b>' + (AR ? 'تذكير 30 ثانية' : 'Rappel de 30 s') + (due.length > 1 ? ' (' + due.length + ')' : '') + '</b><small>' + esc(r.title) + '</small></span><button type="button" class="go">' + (AR ? 'هيا' : 'C’est parti') + '</button><button type="button" class="later" title="' + (AR ? 'لاحقا' : 'Plus tard') + '">✕</button>';
    document.body.appendChild(c);
    c.querySelector('.go').addEventListener('click', function () { c.remove(); rSession(r); });
    c.querySelector('.later').addEventListener('click', function () { var a = rGet(); a.forEach(function (x) { if (x.key === r.key) x.snooze = Date.now() + 3 * 36e5; }); rSet(a); c.remove(); });
  }
  function rBoot() { setTimeout(function () { try { rChip(); if (/[?&]rappel=1/.test(location.search)) { var d = rDue(); if (d.length) { var cc = document.getElementById('bvRvChip'); if (cc) cc.remove(); rSession(d[0]); } } } catch (e) {} }, 3500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rBoot); else rBoot();

  /* ===================================================================
     LECTEUR : questions qui arrêtent la vidéo, reprise, série du chapitre
  =================================================================== */
  function quizStops(el, vid, checks, AR, ctx, v) {
    var stage = el.querySelector('.bv-stage'); if (!stage || !checks || !checks.length) return; var ov = document.createElement('div'); ov.className = 'bv-qs'; ov.hidden = true; stage.appendChild(ov);
    var cur = null;
    function open(c) { cur = c; vid.pause(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
      ov.innerHTML = '<div class="bv-qs-in"><div class="bv-qs-h">' + (AR ? '❓ دورك — الفيديو ينتظر جوابك' : '❓ À toi de jouer — la vidéo attend ta réponse') + '</div><div class="bv-qs-q">' + esc(math(c.q)) + '</div><div class="bv-qs-c">'
        + c.choices.map(function (x, i) { return '<button type="button" data-k="' + i + '"><b>' + (AR ? 'أبجد' : 'ABCD')[i] + '</b><span>' + esc(math(x)) + '</span></button>'; }).join('') + '</div><div class="bv-qs-f"></div>'
        + '<div class="bv-qs-a"><button type="button" class="bv-ghost" data-skip>' + (AR ? 'تخطّي' : 'Passer') + '</button></div></div>';
      ov.hidden = false;
      ov.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { var k = +b.getAttribute('data-k'), ok = k === c.ans;
        ov.querySelectorAll('[data-k]').forEach(function (x) { var j = +x.getAttribute('data-k'); x.disabled = true; x.classList.toggle('ok', j === c.ans); x.classList.toggle('ko', j === k && !ok); });
        ov.querySelector('.bv-qs-f').innerHTML = '<div class="' + (ok ? 'g' : 'r') + '">' + (ok ? (AR ? '✓ أحسنت!' : '✓ Bravo, c’est juste !') : (AR ? '✗ ليس تماما — الجواب الصحيح: ' : '✗ Pas tout à fait — la bonne réponse est ') + (ok ? '' : (AR ? 'أبجد' : 'ABCD')[c.ans])) + '</div>' + (c.exp ? '<p>' + esc(math(c.exp)) + '</p>' : '');
        try { if (ok && window.PB_award) window.PB_award(5, 'bonne réponse pendant la vidéo'); if (ctx && ctx.track) ctx.track('answer', { q: c.q, ok: ok, i: checks.indexOf(c) }); } catch (e) {}
        if (!ok) {   /* VIDÉO ADAPTATIVE : réexplication sur mesure + vérification */
          ov.querySelector('.bv-qs-a').innerHTML = '';
          setTimeout(function () { var inBox = ov.querySelector('.bv-qs-in'); if (!inBox || ov.hidden) return; var host = document.createElement('div'); inBox.appendChild(host);
            remediate(host, c, k, ctx, v || {}, AR, function (act) { if (act === 'back') { var st0 = 0; ((v && v.chapters) || []).forEach(function (ch) { if (ch.t <= c.t - 1) st0 = ch.t; }); cur.done = true; ov.hidden = true; try { vid.currentTime = st0; } catch (e) {} c.done = false; cur = null; vid.play().catch(function () {}); return; } close(); });
            try { host.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 1300);
          return; }
        ov.querySelector('.bv-qs-a').innerHTML = '<button type="button" class="bv-qs-go" data-go>▶ ' + (AR ? 'تابع الفيديو' : 'Continuer la vidéo') + '</button>';
        ov.querySelector('[data-go]').addEventListener('click', close); }); });
      ov.querySelector('[data-skip]').addEventListener('click', close); }
    function close() { if (cur) { cur.done = true; try { vid.currentTime = Math.max(vid.currentTime, cur.tr); } catch (e) {} } cur = null; ov.hidden = true; vid.play().catch(function () {}); }
    vid.addEventListener('timeupdate', function () { if (cur || vid.seeking || vid.paused) return; var t = vid.currentTime;
      for (var i = 0; i < checks.length; i++) { var c = checks[i]; if (!c.done && t >= c.t && t < c.tr + .5) { open(c); return; } } });
    vid.addEventListener('seeked', function () { checks.forEach(function (c) { if (vid.currentTime < c.t - .5) c.done = false; }); });
  }
  var POSK = 'brio_vpos';
  function vpos(k, val) { var m = {}; try { m = JSON.parse(localStorage.getItem(POSK) || '{}') || {}; } catch (e) {} if (val === undefined) return m[k] || null;
    m[k] = val; var ks = Object.keys(m); if (ks.length > 80) { ks.sort(function (a, b) { return (m[a].at || 0) - (m[b].at || 0); }); ks.slice(0, ks.length - 80).forEach(function (x) { delete m[x]; }); } try { localStorage.setItem(POSK, JSON.stringify(m)); } catch (e) {} }
  function resumeAndSeries(el, vid, v, ctx, box, AR) {
    var key = (ctx && ctx.ask && ctx.ask.key) || v.name || 'v'; if (!vid) return;
    var saved = vpos(key), bar = el.querySelector('.bv-bar2');
    if (saved && saved.t > 8 && saved.d && saved.t < saved.d - 8 && bar) { var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'bv-ic bv-resume'; rb.innerHTML = '<span class="e">⏯</span>' + (AR ? 'تابع من ' : 'Reprendre à ') + fmtT(saved.t);
      rb.addEventListener('click', function () { try { vid.currentTime = saved.t; vid.play().catch(function () {}); } catch (e) {} rb.remove(); }); bar.insertBefore(rb, bar.firstChild.nextSibling); }
    var last = 0; function store(force) { var d = vid.duration || 0; if (!d || !isFinite(d)) return; var now = Date.now(); if (!force && now - last < 2500) return; last = now; var prev = vpos(key) || {};
      var w = Math.max(prev.w || 0, Math.round(vid.currentTime / d * 100)); vpos(key, { t: vid.currentTime, d: d, w: w, at: now, title: (ctx && ctx.ask && ctx.ask.title) || v.name || '' });
      if (w >= 80 && !(prev.w >= 80)) { try { var md = HP().media ? HP().media(key) : null; rSchedule(key, (ctx && ctx.ask && ctx.ask.title) || v.name, (ctx && ctx.ask && ctx.ask.lang) || 'fr', ctx && ctx.ask && ctx.ask.slides, v.checks, md && md.quiz); } catch (e) {} }
      try { if (ctx && ctx.track) ctx.track('progress', { w: w }); } catch (e) {} }
    vid.addEventListener('timeupdate', function () { store(false); }); vid.addEventListener('pause', function () { store(true); }); vid.addEventListener('ended', function () { var prev = vpos(key) || {}; vpos(key, { t: 0, d: vid.duration || 0, w: 100, at: Date.now(), title: prev.title || '' }); });
    /* série du chapitre : les autres vidéos de cours sur le même sujet */
    var list = []; try { list = HP().videos ? HP().videos() : []; } catch (e) { list = []; }
    var me = deacc((ctx && ctx.ask && ctx.ask.title) || ''), words = me.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 4 && !/(lecon|cours|video|chapitre|introduction|comprendre|minutes)/.test(w); });
    var mine = list.filter(function (x) { if (x.key === key) return false; var t = deacc(x.title); return words.some(function (w) { return t.indexOf(w) >= 0; }); }).slice(0, 6);
    if (!mine.length) return; var all = [{ key: key, title: (ctx && ctx.ask && ctx.ask.title) || '', me: true }].concat(mine);
    var html = '<details class="bv-series"><summary>📚 ' + (AR ? 'سلسلة هذا الدرس' : 'Ta série sur ce chapitre') + ' <span class="n">' + all.length + '</span></summary><div class="bv-ser">' + all.map(function (x) { var p = vpos(x.key) || {}, w = p.w || 0;
      return '<button type="button" data-k="' + esc(x.key) + '"' + (x.me ? ' class="me"' : '') + '><span class="t">' + esc(x.title || 'Vidéo') + (x.me ? ' <em>' + (AR ? '(هذه)' : '(celle-ci)') + '</em>' : '') + '</span><span class="pb"><i style="width:' + w + '%"></i></span><small>' + (w >= 95 ? (AR ? '✓ شوهدت' : '✓ vue') : w ? w + ' %' : (AR ? 'جديدة' : 'à voir')) + '</small></button>'; }).join('') + '</div></details>';
    box.insertAdjacentHTML('beforeend', html);
    box.querySelectorAll('.bv-ser [data-k]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-k'); if (k === key) return; try { if (HP().openVideo) HP().openVideo(k); } catch (e) {} }); });
  }

  /* ===================================================================
     KaTeX → vidéo : KaTeX compose la formule dans la page, puis on recopie
     chaque glyphe (avec sa vraie police), chaque barre de fraction et chaque
     tracé SVG (racines, flèches) sur le canvas. Rendu identique à KaTeX.
  =================================================================== */
  var KTX = null;
  function ensureKatex() {
    if (window.katex) { if (!document.querySelector('link[href*="katex"]')) { var l0 = document.createElement('link'); l0.rel = 'stylesheet'; l0.href = 'katex/katex.min.css'; document.head.appendChild(l0); } return Promise.resolve(true); }
    if (KTX) return KTX;
    KTX = new Promise(function (res) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'katex/katex.min.css'; document.head.appendChild(l);
      var s1 = document.createElement('script'); s1.src = 'katex/katex.min.js';
      s1.onload = function () { res(!!window.katex); };
      s1.onerror = function () { var s2 = document.createElement('script'); s2.src = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js'; s2.onload = function () { res(!!window.katex); }; s2.onerror = function () { res(false); }; document.head.appendChild(s2); };
      document.head.appendChild(s1); setTimeout(function () { res(!!window.katex); }, 9000);
    });
    return KTX;
  }
  function isTex(s) { return /\\[a-zA-Z]|[\^_{}]|\$/.test(String(s || '')); }
  function splitTex(s) {   /* « $x_1=2$ et $x_2=3$ — légende » → {tex: x_1=2 \text{ et } x_2=3, cap: légende} */
    s = String(s || '').trim(); var cap = '', main = s, k = s.lastIndexOf(' — '); if (k < 0) k = s.lastIndexOf(' – ');
    if (k > 0 && s.slice(k).indexOf('$') < 0) { cap = s.slice(k + 3).trim(); main = s.slice(0, k).trim(); }
    if (main.indexOf('$') < 0) return { tex: main, cap: cap };
    var parts = main.split(/\$\$?/), tex = '';
    parts.forEach(function (p, i) { if (i % 2) tex += p; else if (p.trim()) { var t = p.replace(/[{}\\]/g, ''); if (/^[\s:,.;—–-]+$/.test(t)) return; if (i === 0 && i + 1 === parts.length) return; tex += '\\text{ ' + t.trim() + ' }'; } });
    if (!cap) { var lead = parts[0].replace(/^[\s:—–-]+|[\s:—–-]+$/g, '').trim(), tail = parts.length % 2 ? parts[parts.length - 1].replace(/^[\s:,—–-]+|[\s:,—–-]+$/g, '').trim() : '';
      if (tail && parts.length === 3) { cap = tail; tex = parts[1]; if (lead) tex = '\\text{' + lead + ' }' + tex; } }
    return { tex: tex.trim() || main.replace(/\$/g, ''), cap: cap };
  }
  var _mctx = null;
  function ascentOf(font, txt, h) { try { if (!_mctx) _mctx = document.createElement('canvas').getContext('2d'); _mctx.font = font; var m = _mctx.measureText(txt || 'x'); if (m.fontBoundingBoxAscent) return m.fontBoundingBoxAscent; } catch (e) {} return h * 0.78; }
  function inkOf(font, txt) { try { _mctx.font = font; var m = _mctx.measureText(txt); if (m.actualBoundingBoxAscent != null) return { a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, l: m.actualBoundingBoxLeft || 0, r: m.actualBoundingBoxRight || m.width }; } catch (e) {} return null; }
  async function texShape(tex, px, color, display) {
    if (!window.katex) return null;
    var host = document.createElement('div');
    host.style.cssText = 'position:absolute;left:-12000px;top:0;font-size:' + px + 'px;color:' + color + ';white-space:nowrap;line-height:1.2;visibility:visible;';
    try { window.katex.render(tex, host, { displayMode: !!display, throwOnError: false, output: 'html', strict: 'ignore', trust: false }); } catch (e) { return null; }
    if (host.querySelector('.katex-error')) return null;
    document.body.appendChild(host);
    var base = host.querySelector('.katex-html') || host, fonts = {};
    var walker = document.createTreeWalker(base, NodeFilter.SHOW_TEXT), n, texts = [];
    while ((n = walker.nextNode())) { if (!n.nodeValue.trim()) continue; var cs = getComputedStyle(n.parentElement); var f = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; fonts[f] = (fonts[f] || '') + n.nodeValue; texts.push({ node: n, font: f, color: cs.color }); }
    try { await Promise.all(Object.keys(fonts).map(function (f) { return document.fonts.load(f, fonts[f]); })); await document.fonts.ready; } catch (e) {}
    var hr = base.getBoundingClientRect(), ops = [];
    texts.forEach(function (t) { var r = document.createRange(); r.selectNodeContents(t.node); var rc = r.getClientRects()[0]; if (!rc) return;
      var bx = rc.left - hr.left, by = rc.top - hr.top + ascentOf(t.font, t.node.nodeValue, rc.height), ink = inkOf(t.font, t.node.nodeValue);
      ops.push({ k: 't', s: t.node.nodeValue, x: bx, y: by, font: t.font, c: t.color, bb: ink ? [bx - ink.l, by - ink.a, bx + ink.r, by + ink.d] : [bx, rc.top - hr.top, rc.right - hr.left, rc.bottom - hr.top] }); });
    base.querySelectorAll('*').forEach(function (el) { if (el.closest('svg')) return; var cs = getComputedStyle(el);
      ['Top', 'Bottom'].forEach(function (side) { var w = parseFloat(cs['border' + side + 'Width']) || 0; if (w <= 0 || cs['border' + side + 'Style'] === 'none') return; var r = el.getBoundingClientRect(); if (r.width <= 0) return;
        ops.push({ k: 'r', x: r.left - hr.left, y: (side === 'Top' ? r.top : r.bottom - w) - hr.top, w: r.width, h: Math.max(w, 1), c: cs['border' + side + 'Color'] }); }); });
    base.querySelectorAll('svg').forEach(function (svg) { var r = svg.getBoundingClientRect(), vb = svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
      var clip = null, p = svg.parentElement; while (p && p !== host) { var pc = getComputedStyle(p); if (pc.overflow === 'hidden' || pc.overflowX === 'hidden') { var pr = p.getBoundingClientRect(); clip = clip ? { l: Math.max(clip.l, pr.left), t: Math.max(clip.t, pr.top), r: Math.min(clip.r, pr.right), b: Math.min(clip.b, pr.bottom) } : { l: pr.left, t: pr.top, r: pr.right, b: pr.bottom }; } p = p.parentElement; }
      var paths = [], col = getComputedStyle(svg).fill || color; svg.querySelectorAll('path').forEach(function (pa) { paths.push(pa.getAttribute('d')); var pf = getComputedStyle(pa).fill; if (pf && pf !== 'none') col = pf; });
      if (col === 'none' || /^rgb\(0, 0, 0\)$/.test(col)) col = getComputedStyle(svg).color || color;
      ops.push({ k: 's', x: r.left - hr.left, y: r.top - hr.top, w: r.width, h: r.height, vb: [vb.x, vb.y, vb.width, vb.height], par: svg.getAttribute('preserveAspectRatio') || 'xMidYMid meet', d: paths, c: col,
        clip: clip ? { x: clip.l - hr.left, y: clip.t - hr.top, w: clip.r - clip.l, h: clip.b - clip.t } : null }); });
    /* boîte englobante réelle (les grandes fractions débordent de la boîte KaTeX) */
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ops.forEach(function (o) { var b = o.bb || (o.k === 's' && o.clip ? [o.clip.x, o.clip.y, o.clip.x + o.clip.w, o.clip.y + o.clip.h] : [o.x, o.y, o.x + o.w, o.y + o.h]);
      x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); });
    if (!isFinite(x0)) { x0 = 0; y0 = 0; x1 = hr.width; y1 = hr.height; }
    var PAD = Math.round(px * 0.12); x0 -= PAD; y0 -= PAD; x1 += PAD; y1 += PAD;
    ops.forEach(function (o) { o.x -= x0; o.y -= y0; if (o.clip) { o.clip.x -= x0; o.clip.y -= y0; } });
    var out = { w: x1 - x0, h: y1 - y0, ops: ops };
    host.remove(); return out;
  }
  function drawShape(ctx, sh, x, y, scale, reveal, tint) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    if (reveal != null && reveal < 1) { ctx.beginPath(); ctx.rect(-6, -10, (sh.w + 12) * clamp(reveal, 0, 1), sh.h + 20); ctx.clip(); }
    try { ctx.direction = 'ltr'; } catch (e) {} ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    sh.ops.forEach(function (o) {
      if (o.k === 't') { ctx.font = o.font; ctx.fillStyle = tint || o.c; ctx.fillText(o.s, o.x, o.y); }
      else if (o.k === 'r') { ctx.fillStyle = tint || o.c; ctx.fillRect(o.x, o.y, o.w, o.h); }
      else if (o.k === 's') { ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(o.clip.x, o.clip.y, o.clip.w, o.clip.h); ctx.clip(); }
        var vb = o.vb, sx = o.w / vb[2], sy = o.h / vb[3], par = String(o.par).split(/\s+/), al = par[0], sl = par[1] === 'slice';
        if (al === 'none') { ctx.translate(o.x - vb[0] * sx, o.y - vb[1] * sy); ctx.scale(sx, sy); }
        else { var sc = sl ? Math.max(sx, sy) : Math.min(sx, sy), ax = /xMin/.test(al) ? 0 : /xMax/.test(al) ? 1 : .5, ay = /YMin/.test(al) ? 0 : /YMax/.test(al) ? 1 : .5;
          ctx.translate(o.x + (o.w - vb[2] * sc) * ax - vb[0] * sc, o.y + (o.h - vb[3] * sc) * ay - vb[1] * sc); ctx.scale(sc, sc); }
        ctx.fillStyle = tint || o.c; o.d.forEach(function (d) { try { ctx.fill(new Path2D(d)); } catch (e) {} }); ctx.restore(); }
    });
    ctx.restore();
  }
  /* « A = B = C » trop large → écrite en escalier (une égalité par ligne, signes = alignés) */
  function alignedTex(tex) {
    tex = String(tex || ''); if (/\\begin\{/.test(tex) || tex.length < 28) return null;
    var d = 0, cuts = [], i = 0;
    while (i < tex.length) { var c = tex[i];
      if (c === '\\') { var m = /^\\(left|right)\b/.exec(tex.slice(i)); if (m) { d += m[1] === 'left' ? 1 : -1; i += m[0].length; continue; } i += 2; continue; }
      if (c === '{') d++; else if (c === '}') d--; else if (c === '=' && d === 0) cuts.push(i);
      i++; }
    if (cuts.length < 2) return null;
    var parts = [], last = 0; cuts.forEach(function (k) { parts.push(tex.slice(last, k)); last = k + 1; }); parts.push(tex.slice(last));
    return '\\begin{aligned}' + parts[0] + ' &= ' + parts.slice(1).join(' \\\\ &= ') + '\\end{aligned}';
  }
  /* prépare toutes les formules d'une vidéo de leçon (avant l'enregistrement) */
  async function prepareLesson(scenes, vert) {
    for (var c0 = 0; c0 < scenes.length; c0++) for (var c1 = 0; c1 < scenes[c0].items.length; c1++) { var ci = scenes[c0].items[c1]; if (ci.type === 'copie') { try { await prepCopie(ci); } catch (e) {} } }
    var need = scenes.some(function (sc) { return sc.items.some(function (it) { return it.tex; }); });
    if (!need) return;
    var ok = await ensureKatex(); if (!ok) return;
    var base = vert ? 36 : 34;
    for (var i = 0; i < scenes.length; i++) for (var j = 0; j < scenes[i].items.length; j++) { var it = scenes[i].items[j]; if (!it.tex) continue;
      var px = it.type === 'f' ? base + 14 : it.type === 'rel' ? base + 14 : base + 2;
      try { it.sh = await texShape(it.tex, px, it.type === 'calc' ? '#f3efe2' : '#ffffff', it.type !== 'step'); it.shBase = base; } catch (e) { it.sh = null; }
      if (it.type === 'f' && it.sh) { var al = alignedTex(it.tex); if (al) { try { it.shAlt = await texShape(al, px, '#ffffff', true); } catch (e) { it.shAlt = null; } } } }
  }

  /* ===================================================================
     Musique (synthétisée, libre de droits) avec effacement sous la voix
  =================================================================== */
  function music(ac, dests, t0, dur, style, voice) {
    var reel = style === 'reel' || style === 'elegant', promo = style === 'promo' || reel, L = promo ? 0.2 : 0.075, Ld = reel ? 0.2 * 0.126 : promo ? 0.065 : 0.032, end = t0 + dur;   /* reel : −18 dB sous la voix */
    var master = ac.createGain(); var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = promo ? 3800 : 2200;
    master.connect(lp); dests.forEach(function (d) { try { lp.connect(d); } catch (e) {} });
    master.gain.setValueAtTime(0.0001, t0); master.gain.setTargetAtTime(L, t0, 0.5);
    (voice || []).forEach(function (iv) { var a = t0 + iv[0], b = t0 + iv[1]; if (a > t0 + 0.05) master.gain.setTargetAtTime(Ld, a - 0.12, 0.08); master.gain.setTargetAtTime(L, b + 0.1, 0.35); });
    master.gain.setTargetAtTime(0.0001, end - 1.6, 0.45);
    var bpm = promo ? 100 : 72, beat = 60 / bpm, bar = beat * 4;
    var chords = promo ? [[220, 277.18, 329.63], [185, 233.08, 277.18], [246.94, 293.66, 369.99], [207.65, 261.63, 311.13]] : [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 329.63], [196, 246.94, 293.66]];
    var nb = Math.ceil(dur / bar) + 1;
    for (var b = 0; b < nb; b++) { var cs = t0 + b * bar; if (cs >= end) break; var ch = chords[Math.floor(b / (promo ? 1 : 2)) % chords.length];
      var cg = ac.createGain(); cg.connect(master); cg.gain.setValueAtTime(0, cs); cg.gain.linearRampToValueAtTime(promo ? .32 : .5, cs + .5); cg.gain.setValueAtTime(promo ? .32 : .5, cs + bar - .4); cg.gain.linearRampToValueAtTime(0, cs + bar + .3);
      ch.forEach(function (f, n) { var o = ac.createOscillator(); o.type = n ? 'sine' : 'triangle'; o.frequency.value = f; var og = ac.createGain(); og.gain.value = n ? .25 : .35; o.connect(og); og.connect(cg); try { o.start(cs); o.stop(cs + bar + .4); } catch (e) {} });
      for (var k = 0; k < (promo ? 8 : 4); k++) { var bt = cs + k * (promo ? beat / 2 : beat); if (bt >= end) break;   /* arpège cloche */
        var bo = ac.createOscillator(); bo.type = 'sine'; bo.frequency.value = ch[k % 3] * (promo ? 2 : 2) * (k % 4 === 3 ? 1.5 : 1);
        var bg = ac.createGain(); bg.gain.setValueAtTime(0.0001, bt); bg.gain.exponentialRampToValueAtTime(promo ? .13 : .16, bt + .02); bg.gain.exponentialRampToValueAtTime(0.0001, bt + (promo ? .35 : .9));
        bo.connect(bg); bg.connect(master); try { bo.start(bt); bo.stop(bt + 1); } catch (e) {} }
      if (promo) for (var q = 0; q < 4; q++) { var kt = cs + q * beat; if (kt >= end - .5) break;
        /* grosse caisse douce + charleston discret : rythme sans agresser */
        var ko = ac.createOscillator(), kg = ac.createGain(); ko.type = 'sine'; ko.frequency.setValueAtTime(120, kt); ko.frequency.exponentialRampToValueAtTime(45, kt + .18);
        kg.gain.setValueAtTime(q % 2 ? .25 : .55, kt); kg.gain.exponentialRampToValueAtTime(0.0001, kt + .28); ko.connect(kg); kg.connect(master); try { ko.start(kt); ko.stop(kt + .3); } catch (e) {}
        var ht = kt + beat / 2, nl = Math.floor(ac.sampleRate * .05), nb2 = ac.createBuffer(1, nl, ac.sampleRate), dd = nb2.getChannelData(0); for (var z = 0; z < nl; z++) dd[z] = (Math.random() * 2 - 1) * Math.pow(1 - z / nl, 3);
        var hs = ac.createBufferSource(); hs.buffer = nb2; var hf = ac.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 7000; var hg = ac.createGain(); hg.gain.value = .12;
        hs.connect(hf); hf.connect(hg); hg.connect(master); try { hs.start(ht); } catch (e) {} }
    }
  }

  /* ===================================================================
     Moteur d'enregistrement
  =================================================================== */
  function supported() { try { return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && (window.AudioContext || window.webkitAudioContext)); } catch (e) { return false; } }
  function pickMime() { var C = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=h264,aac', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (var i = 0; i < C.length; i++) { try { if (MediaRecorder.isTypeSupported(C[i])) return C[i]; } catch (e) {} } return ''; }
  function decode(ac, ab) { return new Promise(function (res, rej) { try { var p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  function silence(ac, text) { var secs = clamp(Math.round(String(text || '').split(/\s+/).filter(Boolean).length / 2.6) + 1, 2, 14); return ac.createBuffer(1, Math.ceil(ac.sampleRate * secs), ac.sampleRate); }
  /* cache des voix (IndexedDB) : même phrase + même voix + même débit → aucune nouvelle synthèse */
  var TTSV = 'v1', TTSS = 's3', TTSMAX = 90 * 1024 * 1024;   /* TTSS : à changer si la prononciation Studio (phon) change */
  function ttsKey(c, lang, gender, rate, ctx) { var h = 2166136261; c = [TTSV, lang, gender || '', rate || 1, ctx || '', c].join('|'); for (var i = 0; i < c.length; i++) { h ^= c.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return 'tts:' + h.toString(36) + ':' + c.length; }
  async function ttsGet(k) { try { var r = await mget(k); if (r && r.pcm && r.sr) { ttsTouch(k, 0); return r; } } catch (e) {} return null; }
  function ttsPut(k, pcm, sr) { try { var i16 = new Int16Array(pcm.length); for (var i = 0; i < pcm.length; i++) { var v = pcm[i]; i16[i] = v < -1 ? -32768 : v > 1 ? 32767 : v * 32767; }
      idb('readwrite', function (st) { return st.put({ pcm: i16, sr: sr, t: Date.now() }, k); }); ttsTouch(k, i16.byteLength); } catch (e) {} }
  function ttsTouch(k, size) { try { var ix = JSON.parse(localStorage.getItem('brio_tts_ix') || '{}'); var o = ix[k] || { s: 0 }; if (size) o.s = size; o.t = Date.now(); ix[k] = o;
      var keys = Object.keys(ix), tot = keys.reduce(function (a, x) { return a + (ix[x].s || 0); }, 0);
      if (tot > TTSMAX) { keys.sort(function (a, b) { return ix[a].t - ix[b].t; }); while (tot > TTSMAX * .8 && keys.length) { var old = keys.shift(); tot -= ix[old].s || 0; delete ix[old]; (function (kk) { idb('readwrite', function (st) { return st.delete(kk); }); })(old); } }
      localStorage.setItem('brio_tts_ix', JSON.stringify(ix)); } catch (e) {} }
  async function tts(ac, text, lang, gender, rate, ctx, vk, strict, ns) {
    var c = cleanSay(text) || text; c = String(c).slice(0, 1450); if (vk) gender = 'studio';
    /* cache IndexedDB (hash texte + voix) : voix gratuites, et voix Studio en mode strict (là, l'audio est forcément celui d'ElevenLabs : une voix de secours ne peut pas être mémorisée par erreur) */
    var nsx = ns ? ':' + ns : '', ck = gender !== 'studio' ? ttsKey(c, lang, (gender || '') + nsx, rate, ctx) : (vk && strict ? ttsKey(c, lang, 'eleven:' + TTSS + ':' + vk + nsx, rate, ctx) : null), hit = ck ? await ttsGet(ck) : null;
    if (hit) { var hb = ac.createBuffer(1, hit.pcm.length, hit.sr), ch = hb.getChannelData(0); for (var z = 0; z < hit.pcm.length; z++) ch[z] = hit.pcm[z] / 32767; return hb; }
    var out = await ttsRaw(ac, c, lang, gender, rate, ctx, vk, strict); try { if (ck && out && out.length > 0) ttsPut(ck, out.getChannelData(0), out.sampleRate); } catch (e) {} return out;
  }
  async function ttsRaw(ac, c, lang, gender, rate, ctx, vk, strict) {
    /* LA VOIX DE BRIO (mise en scène + voix neuronale locale) ; repli : voix serveur brute.
       Casting Studio (vk) : mode strict → une erreur ElevenLabs remonte (message clair + « Réessayer ») au lieu d'une bascule silencieuse. */
    if (window.BrioVoice && window.BrioVoice.render) { try { var v = await window.BrioVoice.render(c, lang, ctx || 'lesson', { gender: gender, rate: rate, sampleRate: ac.sampleRate, waitHd: 1, voice: vk, strict: !!strict });
      if (v && v.pcm.length) { var b = ac.createBuffer(1, v.pcm.length, v.sr); b.getChannelData(0).set(v.pcm); return b; } } catch (e) { if (strict && e && e.studio) throw e; } }
    if (strict) throw { studio: 'eleven' };
    var r = await fetch('/api/tts?lang=' + encodeURIComponent(lang) + '&ctx=' + (ctx || 'lesson') + (gender === 'male' ? '&g=male' : '') + (rate && rate !== 1 ? '&r=' + rate : '') + '&text=' + encodeURIComponent(c));
    if (!r || !r.ok) throw new Error('tts_' + (r ? r.status : 'net'));
    return decode(ac, await r.arrayBuffer());
  }
  async function pool(items, n, fn) { var i = 0; async function worker() { while (i < items.length) { var k = i++; await fn(items[k], k); } } var w = []; for (var j = 0; j < Math.min(n, items.length); j++) w.push(worker()); await Promise.all(w); }

  /* chronologie commune aux deux moteurs */
  function timeline(o, scenes) {
    var LEAD = o.lead == null ? 0.35 : o.lead, SG = o.segGap == null ? 0.22 : o.segGap, SC = o.sceneGap == null ? 0.55 : o.sceneGap, CAP = 9.7 * 60;
    var t = 0, kept = [], voice = [];
    for (var i = 0; i < scenes.length; i++) { var sc = scenes[i], last = i === scenes.length - 1;
      if (t > CAP && !last) continue;
      var u = LEAD; (sc.segs || []).forEach(function (sg) { sg.start = u; sg.dur = sg.buf.duration; voice.push([t + u, t + u + sg.dur]);
        /* respiration naturelle : un peu plus de silence après une annonce (« : »), une question, ou une formule à lire */
        var said = String(sg.say || ''), br = /[:：]\s*$/.test(said) ? 0.28 : /[?؟]\s*$/.test(said) ? 0.32 : /[=≈]/.test(String(sg.show || said)) ? 0.16 : 0;
        u += sg.dur + SG + br + (sg.after || 0); });
      sc.voiceEnd = u - SG; sc.start = t; sc.dur = Math.max(sc.minDur || o.minScene || 0, u - SG + SC + (sc.tail || 0)); if (sc.q > 0) sc.dur = Math.ceil(sc.dur / sc.q - .03) * sc.q; t += sc.dur;   /* sc.q : durée arrondie au temps musical (Vidéo 4) */ kept.push(sc); }
    return { scenes: kept, voice: voice, total: t + 0.4 };
  }
  /* chapitres + sous-titres (SRT) de la vidéo produite */
  function videoMeta(scenes) {
    var chapters = [], cues = [], checks = [];
    scenes.forEach(function (sc, i) { var tt = String(sc.title || (sc.kind === 'intro' ? 'Introduction' : sc.kind === 'outro' ? 'Fin' : 'Partie ' + (i + 1))).replace(/\$[^$]*\$/g, function (m) { return mathShow(m); }).slice(0, 70);
      chapters.push({ t: Math.max(0, +(sc.start || 0).toFixed(2)), title: mathShow(tt), kind: sc.kind || '' });
      (sc.segs || []).forEach(function (sg) { cues.push({ s: +(sc.start + sg.start).toFixed(2), e: +(sc.start + sg.start + sg.dur).toFixed(2), text: subPunct(String(sg.sub || sg.show || sg.say || '')) }); });
      if (sc.kind === 'question' && sc.q && sc.segs[1]) checks.push({ t: +(sc.start + sc.segs[0].start + sc.segs[0].dur + .2).toFixed(2), tr: +(sc.start + sc.segs[1].start - .05).toFixed(2), q: sc.q.q, choices: sc.q.choices, ans: sc.q.ans, exp: sc.q.exp }); });
    return { chapters: chapters, cues: cues, checks: checks };
  }
  async function loadTTS(o, ac, scenes) {
    if (o.ready && typeof o.ready.then === 'function') { var rd = o.ready; o.ready = null; return Promise.all([loadTTS(o, ac, scenes), rd.catch(function () {})]).then(function (r) { return r[0]; }); }
    var jobs = []; scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { if (!sg.buf) jobs.push(sg); }); });
    var done = 0, total = jobs.length || 1;
    /* la 1re fois : on installe d'abord la voix choisie (ex. la voix de Saad) au lieu de prendre la voix en ligne */
    if (jobs.length && window.BrioVoice && BrioVoice.ensure && !/^ar/i.test(o.lang || 'fr') && !o.voiceKey && !jobs.some(function (sg) { return sg.voice; })) {
      try { await BrioVoice.ensure(o.gender, function (f) { if (o.onProg) o.onProg(0.02, 'inst:' + Math.round(f * 100)); }); } catch (e) { try { console.warn('[Brio] voix HD indisponible :', e && e.message); } catch (_) {} } }
    var cast = jobs.some(function (sg) { return sg.voice; }) || o.gender === 'studio';
    await pool(jobs, 4, async function (sg) {   /* lots de 4 synthèses simultanées (Studio compris) */
      try { var vk0 = sg.voice || o.voiceKey || null; sg.buf = await tts(ac, sg.say, o.lang || 'fr', sg.gender || o.gender, o.rate, o.ctx, vk0, !!vk0 && o.strictVoice, sg.ns); sg.vUsed = vk0; }   /* le badge affichera EXACTEMENT la voix de ce fichier audio */
      catch (e) { if (!o.silentOnFail) throw e; sg.buf = silence(ac, sg.say); }
      done++; if (o.onProg) o.onProg(0.02 + 0.3 * done / total, 'voice');
    });
  }
  /* dessine l'image n° tt (identique pour les deux moteurs) */
  /* o.ss : sur-échantillonnage. La scène est dessinée en coordonnées 1280×720 (ou 720×1280) puis rendue à ×1,5 :
     tout est vectoriel (texte, formules KaTeX, figures) → une vraie image 1080p nette, sans rien redessiner. */
  function makeFramer(o, W, H, scenes, total) {
    var S = o.ss || 1, PW = Math.round(W * S), PH = Math.round(H * S);
    var cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; var ctx = cv.getContext('2d', { alpha: false }) || cv.getContext('2d');
    var snap = document.createElement('canvas'); snap.width = PW; snap.height = PH; var sctx = snap.getContext('2d'), lastIdx = -1, transAt = 0;
    var tmp = document.createElement('canvas'); tmp.width = PW; tmp.height = PH; var tctx = tmp.getContext('2d'), rtlV = o.lang === 'ar';
    return { cv: cv, draw: function (tt) {
      var idx = scenes.length - 1; for (var q = 0; q < scenes.length; q++) { if (tt < scenes[q].start + scenes[q].dur) { idx = q; break; } }
      var sc = scenes[idx], lt = tt - sc.start, seg = -1;
      for (var z = 0; z < (sc.segs || []).length; z++) if (lt >= sc.segs[z].start) seg = z;
      var sg = seg >= 0 ? sc.segs[seg] : null;
      var st = { t: lt, dur: sc.dur, prog: clamp(lt / sc.dur, 0, 1), seg: seg, segT: sg ? lt - sg.start : 0, segProg: sg ? clamp((lt - sg.start) / sg.dur, 0, 1) : 0,
        idx: idx, total: scenes.length, time: tt, vert: H > W, voiceEnd: sc.voiceEnd, scenes: scenes };
      if (idx !== lastIdx) { if (lastIdx >= 0) { sctx.clearRect(0, 0, PW, PH); sctx.drawImage(cv, 0, 0); } transAt = tt; lastIdx = idx; }
      ctx.setTransform(S, 0, 0, S, 0, 0); ctx.save(); try { o.draw(ctx, W, H, sc, st, o.assets); } catch (e) { if (!sc._derr) { sc._derr = 1; try { console.warn('[Brio] dessin de scène :', sc.id || idx, e && e.message); } catch (_) {} } } ctx.restore();
      /* transition « page qui tourne » : la nouvelle diapo POUSSE l'ancienne (léger parallaxe + ombre) — jamais deux textes superposés */
      var tx = tt - transAt, TR = o.trans === 'zoom' ? 0.38 : 0.7, hold = false;
      if (sc.cut && tx < TR) { }   /* coupe franche : la scène assure elle-même la continuité (Vidéo 4) */
      else if (o.trans === 'zoom' && idx > 0 && tx < TR) { var xz = easeIO(tx / TR); hold = xz < .55;   /* fondu + zoom, borné à l'image : aucun texte ne déborde sur la scène suivante */
        ctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, PW, PH); tctx.drawImage(cv, 0, 0); ctx.save(); ctx.clearRect(0, 0, PW, PH); ctx.fillStyle = '#120d26'; ctx.fillRect(0, 0, PW, PH);
        ctx.globalAlpha = 1 - xz; var zo = 1 + .06 * xz; ctx.drawImage(snap, PW * (1 - zo) / 2, PH * (1 - zo) / 2, PW * zo, PH * zo);
        ctx.globalAlpha = xz; var zn = .96 + .04 * xz; ctx.drawImage(tmp, PW * (1 - zn) / 2, PH * (1 - zn) / 2, PW * zn, PH * zn); ctx.restore(); }
      else if (idx > 0 && tx < TR) { var x = easeIO(tx / TR), dir = rtlV ? -1 : 1; hold = x < .6;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        tctx.clearRect(0, 0, PW, PH); tctx.drawImage(cv, 0, 0); ctx.save(); ctx.clearRect(0, 0, PW, PH);
        ctx.globalAlpha = 1 - .35 * x; ctx.drawImage(snap, -dir * PW * .35 * x, 0); ctx.globalAlpha = 1;   /* l'ancienne recule plus lentement (parallaxe) */
        ctx.fillStyle = 'rgba(8,6,20,' + (.55 * x).toFixed(3) + ')'; ctx.fillRect(0, 0, PW, PH);
        var nx = dir * PW * (1 - x); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40 * S; ctx.shadowOffsetX = -dir * 12 * S; ctx.drawImage(tmp, nx, 0); ctx.restore(); }
      ctx.setTransform(S, 0, 0, S, 0, 0);
      if (o.subtitles && sg && !sc.bigText && !hold) drawSubs(ctx, W, H, sg, st, o);
      if (o.multi && sg && sg.vUsed && !hold) drawSpeaker(ctx, W, H, sg, st, rtlV);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    } };
  }
  /* ---------- moteur RAPIDE : WebCodecs + MP4 (bien plus vite que le temps réel) ---------- */
  var MUX = null;
  function ensureMuxer() { if (window.Mp4Muxer) return Promise.resolve(true); if (MUX) return MUX;
    MUX = new Promise(function (res) { var sc = document.createElement('script'); sc.src = 'mp4-muxer.min.js'; sc.onload = function () { res(!!window.Mp4Muxer); }; sc.onerror = function () { MUX = null; res(false); }; document.head.appendChild(sc); }); return MUX; }
  /* 1080p si l'appareil encode vite (WebCodecs, 4 cœurs, mémoire suffisante, pas d'économie de données) */
  function hdOk() { try { var c = navigator.connection || {}; return fastCapable() && (navigator.hardwareConcurrency || 2) >= 4 && (navigator.deviceMemory || 4) >= 3 && !c.saveData && !/[?&]v720\b/.test(location.search); } catch (e) { return false; } }
  function fastCapable() { try { return typeof VideoEncoder === 'function' && typeof AudioEncoder === 'function' && typeof VideoFrame === 'function' && typeof AudioData === 'function' && typeof OfflineAudioContext === 'function'; } catch (e) { return false; } }
  async function pickCodecs(W, H, br) {
    var v = null, a = null, big = W * H > 1280 * 720;
    var L = big ? [['avc1.640028', 'avc'], ['avc1.4D4028', 'avc'], ['avc1.42E028', 'avc'], ['vp09.00.40.08', 'vp9']] : [['avc1.4D401F', 'avc'], ['avc1.42E01F', 'avc'], ['avc1.640028', 'avc'], ['vp09.00.31.08', 'vp9']];
    outer: for (var hw of ['prefer-hardware', 'no-preference']) for (var c of L) {
      try { var r = await VideoEncoder.isConfigSupported({ codec: c[0], width: W, height: H, bitrate: br, framerate: 25, hardwareAcceleration: hw }); if (r && r.supported) { v = [c[0], c[1], hw]; break outer; } } catch (e) {} }
    for (var d of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
      try { var r2 = await AudioEncoder.isConfigSupported({ codec: d[0], sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 }); if (r2 && r2.supported) { a = d; break; } } catch (e) {} }
    return v && a ? { v: v, a: a } : null;
  }
  function tick() { return new Promise(function (r) { var ch = new MessageChannel(); ch.port1.onmessage = function () { r(); }; ch.port2.postMessage(0); }); }
  /* mastering (Vidéo 4) : sonie intégrée ITU-R BS.1770 (filtre K, blocs 400 ms, portes −70 / −10) ramenée à la cible,
     puis limiteur à anticipation (crête d'échantillon ≤ plafond) — mesures écrites dans la console */
  function lufsOf(chs, sr) { var b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], a1 = [-1.69065929318241, .73248077421585], b2 = [1, -2, 1], a2 = [-1.99004745483398, .99007225036621];
    var N = chs[0].length, blk = Math.round(.4 * sr), hop = Math.round(.1 * sr), nb = Math.max(0, Math.floor((N - blk) / hop) + 1), P = new Float64Array(Math.ceil(N / hop) + 1);
    chs.forEach(function (x) { var x1 = 0, x2 = 0, y1 = 0, y2 = 0, u1 = 0, u2 = 0, w1 = 0, w2 = 0; for (var i = 0; i < N; i++) { var v = x[i], y = b1[0] * v + b1[1] * x1 + b1[2] * x2 - a1[0] * y1 - a1[1] * y2; x2 = x1; x1 = v; y2 = y1; y1 = y;
      var w = b2[0] * y + b2[1] * u1 + b2[2] * u2 - a2[0] * w1 - a2[1] * w2; u2 = u1; u1 = y; w2 = w1; w1 = w; P[(i / hop) | 0] += w * w; } });
    var L = []; for (var k = 0; k < nb; k++) { var s = 0; for (var j = 0; j < 4; j++) s += P[k + j] || 0; L.push(s / blk); }
    var lk = function (m) { return -0.691 + 10 * Math.log10(Math.max(1e-12, m)); }, g1 = L.filter(function (m) { return lk(m) > -70; }); if (!g1.length) return -70;
    var m1 = g1.reduce(function (a, b) { return a + b; }, 0) / g1.length, rel = lk(m1) - 10, g2 = g1.filter(function (m) { return lk(m) > rel; }); if (!g2.length) return lk(m1);
    return lk(g2.reduce(function (a, b) { return a + b; }, 0) / g2.length); }
  function masterLoud(buf, target, ceilDb) { var sr = buf.sampleRate, chs = []; for (var c = 0; c < buf.numberOfChannels; c++) chs.push(buf.getChannelData(c)); var N = chs[0].length;
    var L0 = lufsOf(chs, sr); if (!(L0 > -70)) return; var g = Math.pow(10, (target - L0) / 20), ceil = Math.pow(10, ceilDb / 20), req = new Float32Array(N), pk0 = 0;
    for (var i = 0; i < N; i++) { var m = 0; for (var c2 = 0; c2 < chs.length; c2++) { var v = Math.abs(chs[c2][i]); if (v > m) m = v; } if (m > pk0) pk0 = m; req[i] = m * g > ceil ? ceil / (m * g) : 1; }
    var la = Math.round(.005 * sr), st = 1 / la, rel = 1 - Math.exp(-1 / (.12 * sr)); for (var j = N - 2; j >= 0; j--) req[j] = Math.min(req[j], req[j + 1] + st);   /* anticipation 5 ms */
    var e = 1; for (var k = 0; k < N; k++) { e = req[k] < e ? req[k] : e + (1 - e) * rel; if (e > req[k]) e = req[k]; var gk = g * e; for (var c3 = 0; c3 < chs.length; c3++) chs[c3][k] *= gk; }
    var pk = 0; for (var q = 0; q < N; q++) for (var c4 = 0; c4 < chs.length; c4++) { var a = Math.abs(chs[c4][q]); if (a > pk) pk = a; }
    try { console.log('[Brio] mastering : ' + L0.toFixed(1) + ' LUFS → ' + lufsOf(chs, sr).toFixed(1) + ' LUFS (cible ' + target + '), crête ' + (20 * Math.log10(pk0)).toFixed(1) + ' → ' + (20 * Math.log10(Math.max(1e-9, pk))).toFixed(1) + ' dBFS'); } catch (e2) {} }
  async function recordFast(o) {
    if (!fastCapable() || !(await ensureMuxer())) throw new Error('fast_unavailable');
    var W = o.W, H = o.H, FPS = o.fps || 30, SR = 48000, BR = o.bitrate || 2500000;
    var EW = Math.round(W * (o.ss || 1)), EH = Math.round(H * (o.ss || 1)), cod = await pickCodecs(EW, EH, BR);
    if (!cod && o.ss && o.ss !== 1) { o.ss = 1; EW = W; EH = H; BR = Math.min(BR, 3000000); cod = await pickCodecs(EW, EH, BR); }   /* pas d'encodeur 1080p : 720p */
    if (!cod) throw new Error('codec');
    var dec = new OfflineAudioContext(2, SR, SR);
    await loadTTS(o, dec, o.scenes);
    var TL = timeline(o, o.scenes), scenes = TL.scenes, total = TL.total;
    try { window.__brioLastTimeline = { total: total, scenes: scenes.map(function (q) { return { id: q.id, type: q.type, start: +q.start.toFixed(3), dur: +q.dur.toFixed(3), voiceEnd: +(q.voiceEnd || 0).toFixed(3), segs: (q.segs || []).map(function (g) { return { start: +(q.start + g.start).toFixed(3), dur: +(g.dur || 0).toFixed(3), sub: g.sub, voice: g.vUsed || g.voice || g.gender }; }) }; }) }; } catch (e) {}   /* chronologie du dernier rendu (contrôle qualité) */
    if (o.onProg) o.onProg(0.34, 'mix');
    var N = Math.ceil(total * SR), oac = new OfflineAudioContext(2, N, SR);
    /* bus master (promo) : compresseur doux + marge → volume homogène, sans écrêtage */
    var outN = oac.destination; if (o.master) { try { var comp = oac.createDynamicsCompressor(); comp.threshold.value = -6; comp.knee.value = 6; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2; var mk = oac.createGain(); mk.gain.value = 0.94; comp.connect(mk); mk.connect(oac.destination); outN = comp; } catch (e) { outN = oac.destination; } }
    scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { var src = oac.createBufferSource(); src.buffer = sg.buf; src.connect(outN); src.start(sc.start + sg.start); }); });
    if (o.music === 'elegant') { try { musicElegant(oac, outN, scenes, total, TL.voice, o.musicGain); } catch (e) { try { console.warn('[Brio] musique :', e && e.message); music(oac, [outN], 0, total, 'reel', TL.voice); } catch (e2) {} } }
    else if (o.music) { try { music(oac, [outN], 0, total, o.music, TL.voice); } catch (e) {} }
    if (o.sfx) { try { sfxTrack(oac, outN, scenes); } catch (e) {} }
    var mix = await oac.startRendering();
    if (o.loud) { try { masterLoud(mix, o.loud, o.ceil || -1.5); } catch (e) { try { console.warn('[Brio] mastering :', e && e.message); } catch (_) {} } }
    /* lecture IMMÉDIATE : scénario + audio prêts → le lecteur Canvas peut jouer pendant que le MP4 s'encode */
    if (o.onReady) { try { o.onReady({ scenes: scenes, total: total, mix: mix, W: W, H: H, o: o }); } catch (e) {} }
    var M = window.Mp4Muxer, target = new M.ArrayBufferTarget();
    var muxer = new M.Muxer({ target: target, video: { codec: cod.v[1], width: EW, height: EH, frameRate: FPS }, audio: { codec: cod.a[1], sampleRate: SR, numberOfChannels: 2 }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
    var err = null;
    var ve = new VideoEncoder({ output: function (c, m) { muxer.addVideoChunk(c, m); }, error: function (e) { err = e; } });
    var vcfg = { codec: cod.v[0], width: EW, height: EH, bitrate: BR, framerate: FPS, latencyMode: 'quality' }; if (cod.v[2]) vcfg.hardwareAcceleration = cod.v[2];
    try { ve.configure(vcfg); } catch (e) { delete vcfg.hardwareAcceleration; delete vcfg.latencyMode; ve.configure(vcfg); }
    var ae = new AudioEncoder({ output: function (c, m) { muxer.addAudioChunk(c, m); }, error: function (e) { err = e; } });
    ae.configure({ codec: cod.a[0], sampleRate: SR, numberOfChannels: 2, bitrate: 128000 });
    var c0 = mix.getChannelData(0), c1 = mix.numberOfChannels > 1 ? mix.getChannelData(1) : c0, CH = 4800;
    for (var off = 0; off < N; off += CH) { var n = Math.min(CH, N - off), buf = new Float32Array(n * 2); buf.set(c0.subarray(off, off + n), 0); buf.set(c1.subarray(off, off + n), n);
      var ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(off / SR * 1e6), data: buf }); ae.encode(ad); ad.close(); }
    var F = makeFramer(o, W, H, scenes, total), nF = Math.ceil(total * FPS);
    for (var i = 0; i < nF; i++) {
      if (err) throw err;
      F.draw(i / FPS);
      var vf = new VideoFrame(F.cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
      while (ve.encodeQueueSize > 6) await tick();
      if (i % 6 === 0) { if (o.onProg) o.onProg(0.38 + 0.6 * i / nF, 'enc'); await tick(); }
      if (o.liveBusy && o.liveBusy()) await new Promise(function (r) { setTimeout(r, 14); });   /* le lecteur joue : l'export ralentit pour garder une lecture fluide */
    }
    await ve.flush(); await ae.flush(); if (err) throw err; muxer.finalize(); try { ve.close(); ae.close(); } catch (e) {}
    try { F.cv.width = F.cv.height = 0; if (PCV) { PCV.width = PCV.height = 0; PCV = null; } } catch (e) {}   /* mémoire libérée dès l'export */
    var meta = videoMeta(scenes);
    return { blob: new Blob([target.buffer], { type: 'video/mp4' }), mime: 'video/mp4', dur: total, chapters: meta.chapters, cues: meta.cues, checks: meta.checks, fast: true, w: EW, h: EH };
  }
  /* SON DE LA LEÇON : piste audio complète de la vidéo (voix + musique de fond
     déjà mixées), extraite du fichier vidéo puis réencodée en M4A (AAC, lisible
     partout : iPhone, Android, WhatsApp) — repli WAV si l'encodeur manque. */
  function wavOf(buf) {
    var sr = 24000, n = Math.ceil(buf.duration * sr), c0 = buf.getChannelData(0), c1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : c0, r = buf.sampleRate / sr;
    var dv = new DataView(new ArrayBuffer(44 + n * 2)), w = function (o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) { var j = Math.min(c0.length - 1, Math.floor(i * r)), s = Math.max(-1, Math.min(1, (c0[j] + c1[j]) / 2)); dv.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true); }
    return new Blob([dv.buffer], { type: 'audio/wav' });
  }
  var LAME = null;
  function ensureLame() { if (window.lamejs) return Promise.resolve(true); if (LAME) return LAME;
    LAME = new Promise(function (res) { var sc = document.createElement('script'); sc.src = 'lame.min.js'; sc.onload = function () { res(!!window.lamejs); }; sc.onerror = function () { LAME = null; res(false); }; document.head.appendChild(sc); }); return LAME; }
  /* MP3 mono 24 kHz · 64 kb/s (≈ 0,5 Mo par minute) — encodeur LAME (LGPL, lame.sourceforge.net) */
  async function mp3Of(buf) {
    var sr = 24000, n = Math.ceil(buf.duration * sr), c0 = buf.getChannelData(0), c1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : c0, r = buf.sampleRate / sr, pcm = new Int16Array(n);
    for (var i = 0; i < n; i++) { var j = Math.min(c0.length - 1, Math.floor(i * r)), s = Math.max(-1, Math.min(1, (c0[j] + c1[j]) / 2)); pcm[i] = s < 0 ? s * 0x8000 : s * 0x7FFF; }
    var enc = new window.lamejs.Mp3Encoder(1, sr, 64), out = [], B = 1152;
    for (var k = 0; k < n; k += B) { var m = enc.encodeBuffer(pcm.subarray(k, k + B)); if (m.length) out.push(new Uint8Array(m)); if (k % (B * 200) === 0) await tick(); }
    var e = enc.flush(); if (e.length) out.push(new Uint8Array(e));
    return new Blob(out, { type: 'audio/mpeg' });
  }
  async function lessonAudio(blob) {
    var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), buf;
    try { buf = await new Promise(function (res, rej) { blob.arrayBuffer().then(function (ab) { var p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }, rej); }); }
    finally { try { ac.close(); } catch (e) {} }
    if (!buf || !buf.length) throw new Error('no_audio');
    try {
      if (typeof AudioEncoder === 'function' && typeof AudioData === 'function' && (await ensureMuxer())) {
        var SR = buf.sampleRate, CHN = buf.numberOfChannels > 1 ? 2 : 1, cfg = { codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: CHN, bitrate: 128000 };
        var ok = await AudioEncoder.isConfigSupported(cfg); if (!ok || !ok.supported) throw new Error('aac');
        var M = window.Mp4Muxer, target = new M.ArrayBufferTarget(), err = null;
        var muxer = new M.Muxer({ target: target, audio: { codec: 'aac', sampleRate: SR, numberOfChannels: CHN }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
        var ae = new AudioEncoder({ output: function (c, m) { muxer.addAudioChunk(c, m); }, error: function (e) { err = e; } }); ae.configure(cfg);
        var N = buf.length, c0 = buf.getChannelData(0), c1 = CHN > 1 ? buf.getChannelData(1) : null, STEP = 4096;
        for (var off = 0; off < N; off += STEP) { var n = Math.min(STEP, N - off), d = new Float32Array(n * CHN); d.set(c0.subarray(off, off + n), 0); if (c1) d.set(c1.subarray(off, off + n), n);
          var ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: CHN, timestamp: Math.round(off / SR * 1e6), data: d }); ae.encode(ad); ad.close();
          if (err) throw err; if (off % (STEP * 64) === 0) await tick(); }
        await ae.flush(); if (err) throw err; muxer.finalize(); try { ae.close(); } catch (e) {}
        return { blob: new Blob([target.buffer], { type: 'audio/mp4' }), ext: 'm4a', dur: buf.duration };
      }
    } catch (e) { try { console.warn('[Brio] M4A indisponible, essai MP3 :', e && e.message); } catch (_) {} }
    try { if (await ensureLame()) return { blob: await mp3Of(buf), ext: 'mp3', dur: buf.duration }; } catch (e) { try { console.warn('[Brio] MP3 indisponible, son en WAV :', e && e.message); } catch (_) {} }
    return { blob: wavOf(buf), ext: 'wav', dur: buf.duration };
  }
  async function record(o) {
    if (o.lang === 'ar' || scenesAr(o.scenes || [])) { try { await loadArFonts(); } catch (e) {} }   /* police arabe chargée AVANT la 1re image */
    if (!o.realtime && fastCapable()) {
      try { return await recordFast(o); } catch (e) { if (e && e.studio) throw e; try { console.warn('[Brio] rendu rapide indisponible, passage en temps réel :', e && e.message); } catch (_) {} if (o.onProg) o.onProg(0.3, 'voice'); }
    }
    return await recordRT(o);
  }
  async function recordRT(o) {
    var W = o.W, H = o.H, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d');
    var snap = document.createElement('canvas'); snap.width = W; snap.height = H; var sctx = snap.getContext('2d');
    var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); try { await ac.resume(); } catch (e) {}
    var adest = ac.createMediaStreamDestination(), scenes = o.scenes, lang = o.lang || 'fr';
    await loadTTS(o, ac, scenes);
    var TL = timeline(o, scenes), voice = TL.voice; scenes = TL.scenes; var total = TL.total;
    var vstream = cv.captureStream(30), mime = pickMime();
    var stream = new MediaStream(vstream.getVideoTracks().concat(adest.stream.getAudioTracks()));
    var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: o.bitrate || 2500000, audioBitsPerSecond: 128000 } : undefined);
    var parts = []; rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
    return await new Promise(function (resolve, reject) {
      rec.onstop = function () { try { ac.close(); } catch (e) {} var ct = (mime && mime.indexOf('mp4') >= 0) ? 'video/mp4' : 'video/webm'; var meta = videoMeta(scenes); resolve({ blob: new Blob(parts, { type: ct }), mime: ct, dur: total, chapters: meta.chapters, cues: meta.cues, checks: meta.checks }); };
      rec.onerror = function () { try { ac.close(); } catch (e) {} reject(new Error('rec')); };
      try { rec.start(1000); } catch (e) { reject(e); return; }
      var t0 = ac.currentTime + 0.25;
      /* génération SILENCIEUSE : la voix et la musique vont UNIQUEMENT dans l'enregistrement (rien aux haut-parleurs, aucun micro) */
      scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { var src = ac.createBufferSource(); src.buffer = sg.buf; src.connect(adest); src.start(t0 + sc.start + sg.start); }); });
      if (o.music) { try { music(ac, [adest], t0, total, o.music, voice); } catch (e) {} }
      try { var keep = ac.createGain(); keep.gain.value = 0; keep.connect(ac.destination); var osc = ac.createConstantSource ? ac.createConstantSource() : null; if (osc) { osc.connect(keep); osc.start(); } } catch (e) {}   /* horloge audio active (Safari), volume nul */
      var lastIdx = -1, transAt = 0;
      function frame() {
        var tt = ac.currentTime - t0; if (tt < 0) tt = 0;
        var idx = scenes.length - 1; for (var q = 0; q < scenes.length; q++) { if (tt < scenes[q].start + scenes[q].dur) { idx = q; break; } }
        var sc = scenes[idx], lt = tt - sc.start, seg = -1;
        for (var z = 0; z < (sc.segs || []).length; z++) if (lt >= sc.segs[z].start) seg = z;
        var sg = seg >= 0 ? sc.segs[seg] : null;
        var st = { t: lt, dur: sc.dur, prog: clamp(lt / sc.dur, 0, 1), seg: seg, segT: sg ? lt - sg.start : 0, segProg: sg ? clamp((lt - sg.start) / sg.dur, 0, 1) : 0,
          idx: idx, total: scenes.length, time: tt, vert: H > W, voiceEnd: sc.voiceEnd, scenes: scenes };
        if (idx !== lastIdx) { if (lastIdx >= 0) { sctx.clearRect(0, 0, W, H); sctx.drawImage(cv, 0, 0); } transAt = tt; lastIdx = idx; }
        ctx.save(); try { o.draw(ctx, W, H, sc, st, o.assets); } catch (e) {} ctx.restore();
        var tx = tt - transAt; if (idx > 0 && tx < 0.55) { var x = easeIO(tx / 0.55); ctx.save(); ctx.globalAlpha = 1 - x; ctx.translate(W / 2, H / 2); ctx.scale(1 + 0.04 * x, 1 + 0.04 * x); ctx.drawImage(snap, -W / 2, -H / 2); ctx.restore(); }
        if (o.subtitles && sg && !sc.bigText) drawSubs(ctx, W, H, sg, st, o);
        if (o.multi && sg && sg.vUsed) drawSpeaker(ctx, W, H, sg, st, lang === 'ar');
        if (o.onProg) o.onProg(0.36 + 0.64 * Math.min(1, tt / total), 'rec');
        if (tt < total) requestAnimationFrame(frame); else { try { rec.stop(); } catch (e) {} }
      }
      requestAnimationFrame(frame);
    });
  }

  /* sous-titres karaoké : mot par mot, deux lignes maximum, pages successives */
  /* ponctuation des sous-titres : « ?. », « !. », « .. », « . . » → un seul signe (les vrais « … » sont gardés) */
  function subPunct(t) { return String(t || '').replace(/([?!؟])\s*\.+(?!\.)/g, '$1').replace(/([?!؟.])\s+\.(?!\.)/g, '$1').replace(/(^|[^.])\.\.(?!\.)/g, '$1.').replace(/\s+([.,;:!?؟،])(?=\s|$)/g, function (m, c) { return /[:!?;]/.test(c) && !/[؟،]/.test(c) ? ' ' + c : c; }); }
  function drawSubs(ctx, W, H, sg, st, o) {
    var vert = H > W, fs = vert ? 31 : 29, maxW = W - (vert ? 90 : 260), text = subPunct(String(sg.sub || sg.show || sg.say || '').replace(/[ \t\r\n]+/g, ' ').trim()); if (!text) return;   /* (les espaces insécables sont gardés) */
    var pos = o.subPos ? o.subPos(W, H, st) : null, CX = pos ? pos.cx : W / 2; if (pos) { maxW = pos.maxW; fs = pos.fs || fs; }
    var rtl = (o.subLang || o.lang) === 'ar', dur = sg.dur || 2, segT = st.segT || 0;
    /* disparition douce à la fin de la phrase (pendant le silence qui suit) */
    var outA = 1 - easeIO(clamp((segT - dur - .1) / .3, 0, 1)); if (outA <= 0.01) return;
    ctx.save(); ctx.font = '700 ' + fs + 'px ' + SANS; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
    var key = W + 'x' + H + ':' + fs + ':' + maxW, L = sg._subL;
    if (!L || L.key !== key) { L = sg._subL = subLayout(ctx, text, maxW, o.subSync); L.key = key; }
    /* synchro : la surbrillance n'avance que pendant que la voix parle (les pauses de la voix ne la font plus prendre d'avance) */
    var vm = sg._vm === undefined ? (sg._vm = voicedMap(sg.buf)) : sg._vm, frac = vm ? vmAt(vm, segT) : clamp(segT / dur, 0, 1);
    var spoken = frac * L.total * 1.03, pg = 0;
    for (var p = 0; p < L.pages.length; p++) { if (spoken < L.pages[p].c1 || p === L.pages.length - 1) { pg = p; break; } }
    var page = L.pages[pg], tStart = pg ? (L.pages[pg].c0 / (L.total * 1.03)) * dur : 0;
    if (o.subSync && pg) { var fsw = L.pages[pg - 1].c1 / (L.total * 1.03); tStart = vm ? vmInv(vm, fsw) : fsw * dur; }   /* Vidéo 4 : la page suivante apparaît à l'instant exact où elle remplace l'autre (plus de bulle vide) */
    var inA = easeIO(clamp((segT - tStart) / .24, 0, 1)), dy = (1 - inA) * 12;
    /* multi-voix : le nom du locuteur est un en-tête INTERNE à la barre de sous-titres (il ne recouvre plus la dernière puce ni la case C du QCM) */
    var hd = o.multi && sg.vUsed ? Math.round(fs * .95) : 0, cw = 0;
    if (hd) { ctx.save(); ctx.font = '800 ' + Math.round(hd * .62) + 'px ' + SANS; cw = ctx.measureText(castNameL(sg.vUsed, o.lang === 'ar')).width + hd * 1.6; ctx.restore(); }
    var lh = fs * 1.34, bh = page.lines.length * lh + 24 + hd, by = (pos ? pos.bottom : H - (vert ? 150 : 74)) - bh, bw = Math.max(L.boxW + 48, cw + 36);
    st._sub = { top: by, l: CX - bw / 2, r: CX + bw / 2, hd: hd };
    ctx.globalAlpha = outA * (pg ? 1 : Math.min(1, inA * 1.6)); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 18; ctx.fillStyle = 'rgba(10,7,24,.74)'; rr(ctx, CX - bw / 2, by, bw, bh, 18); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1; rr(ctx, CX - bw / 2, by, bw, bh, 18); ctx.stroke();
    ctx.globalAlpha = outA * inA; var y = by + 12 + hd + fs + dy, acc = page.c0, gold = o.subColor || '#ffd36b';
    page.lines.forEach(function (l) { var lw = ctx.measureText(l.join(' ')).width, x = rtl ? CX + lw / 2 : CX - lw / 2;
      l.forEach(function (w, k) { var wt = w + (k < l.length - 1 ? ' ' : ''), ww = ctx.measureText(wt).width, a0 = acc, a1 = acc + w.length; acc += wt.length;
        var f = clamp((spoken - a0) / Math.max(1, a1 - a0), 0, 1);
        ctx.fillStyle = f >= 1 ? gold : f <= 0 ? 'rgba(255,255,255,.92)' : mixCol(f); ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillText(wt, x, y); x += rtl ? -ww : ww; });
      acc += 1; y += lh; });
    /* 2ᵉ langue (sous-titres bilingues) : au-dessus, plus petite */
    if (sg.sub2) { var fs2 = Math.round(fs * .8), rtl2 = /[\u0600-\u06FF]/.test(sg.sub2); ctx.font = '600 ' + fs2 + 'px ' + SANS; try { ctx.direction = rtl2 ? 'rtl' : 'ltr'; } catch (e) {}
      var l2 = wrap(ctx, sg.sub2, maxW - 40).slice(0, 2), w2 = 0; l2.forEach(function (l) { w2 = Math.max(w2, ctx.measureText(l).width); }); var bh2 = l2.length * fs2 * 1.3 + 18, by2 = by - bh2 - 8;
      ctx.globalAlpha = outA * inA * .96; ctx.fillStyle = 'rgba(10,7,24,.6)'; rr(ctx, CX - w2 / 2 - 22, by2, w2 + 44, bh2, 14); ctx.fill(); ctx.fillStyle = '#cfe6ff'; ctx.textAlign = 'center';
      l2.forEach(function (l, i) { ctx.fillText(l, CX, by2 + 9 + fs2 * 1.02 + i * fs2 * 1.3); }); }
    ctx.restore();
  }
  function voicedMap(buf) {
    try { if (!buf || !buf.getChannelData) return null; var ch = buf.getChannelData(0), sr = buf.sampleRate, fr = Math.max(1, Math.round(sr * 0.02)), n = Math.floor(ch.length / fr); if (n < 10) return null;
      var r = new Float32Array(n), pk = 0; for (var i = 0; i < n; i++) { var q = 0, o = i * fr; for (var k = 0; k < fr; k += 4) { var v = ch[o + k]; q += v * v; } r[i] = Math.sqrt(q / (fr / 4)); if (r[i] > pk) pk = r[i]; }
      var thr = Math.max(0.006, pk * 0.08), cum = new Float32Array(n), c = 0; for (var j = 0; j < n; j++) { if (r[j] > thr) c++; cum[j] = c; }
      return c >= 5 ? { cum: cum, tot: c, n: n } : null; } catch (e) { return null; } }
  function vmAt(vm, t) { var i = Math.floor(t / 0.02); if (i < 0) return 0; if (i >= vm.n) return 1; return vm.cum[i] / vm.tot; }
  function mixCol(f) { var r = Math.round(255 + (255 - 255) * f), g = Math.round(255 + (211 - 255) * f), b = Math.round(255 + (107 - 255) * f); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  /* pages de 1 ou 2 lignes équilibrées, coupées de préférence après une virgule */
  function subLayout(ctx, text, maxW, bal) {
    /* une formule (« Ec = ½ × 2 × 3² = 9 ») ne se coupe jamais en deux */
    text = text.replace(/ ([=×+−·≈÷→≤≥⇒]) (?=\S)/g, '\u00a0$1\u00a0').replace(/(\d) (DH|dirhams?|niveaux|jours|mois|QCM|%)(?=[\s.,;!?]|$)/g, '$1\u00a0$2').replace(/(\S) \/ (\S)/g, '$1\u00a0/\u00a0$2').replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');   /* jamais de « : » ou de « ? » en début de ligne */   /* « 49 DH / mois », « 50 niveaux » ne se coupent jamais */
    var words = text.split(' '), sp = ctx.measureText(' ').width, wl = words.map(function (w) { return ctx.measureText(w).width; }), pages = [], cur = [], cw = 0, cap = maxW * 1.86;
    function flush() { if (cur.length) { pages.push(cur); cur = []; cw = 0; } }
    for (var i = 0; i < words.length; i++) { var add = (cur.length ? sp : 0) + wl[i];
      if (cw + add > cap && cur.length) flush();
      cur.push(i); cw += (cur.length > 1 ? sp : 0) + wl[i];
      if (/[,;:]$/.test(words[i]) && cw > cap * (bal ? .28 : .55) && i < words.length - 3) flush(); }
    flush();
    /* bal (Vidéo 4) : une page finale d'un ou deux mots est rééquilibrée avec la précédente (jamais 3 lignes, jamais un mot seul) */
    if (bal && pages.length > 1 && pages[pages.length - 1].length <= 2) { var pa = pages[pages.length - 2].concat(pages[pages.length - 1]), best = null;
      for (var q = 1; q < pa.length; q++) { var wa = 0, wb = 0; pa.forEach(function (ix, j) { if (j < q) wa += wl[ix] + (j ? sp : 0); else wb += wl[ix] + (j > q ? sp : 0); }); if (wa > cap || wb > cap) continue; var sc2 = Math.abs(wa - wb) - (/[,;:]$/.test(words[pa[q - 1]]) ? maxW * .25 : 0); if (!best || sc2 < best.s) best = { s: sc2, q: q }; }
      if (best) { pages.splice(pages.length - 2, 2, pa.slice(0, best.q), pa.slice(best.q)); } }
    if (pages.length > 1 && pages[pages.length - 1].length <= 2) { var last = pages.pop(); pages[pages.length - 1] = pages[pages.length - 1].concat(last); }
    var out = [], c = 0, boxW = 0;
    pages.forEach(function (ix) { var ws = ix.map(function (k) { return words[k]; }), widths = ix.map(function (k) { return wl[k]; });
      function wOf(a, b) { var t = 0; for (var k = a; k < b; k++) t += widths[k] + (k > a ? sp : 0); return t; }
      var whole = wOf(0, ws.length), lines;
      if (whole <= maxW) lines = [ws];
      else { var best = 1, bestM = Infinity; for (var k = 1; k < ws.length; k++) { var m = Math.max(wOf(0, k), wOf(k, ws.length)) + (/[,;:]$/.test(ws[k - 1]) ? -maxW * .08 : 0); if (m < bestM) { bestM = m; best = k; } }
        lines = [ws.slice(0, best), ws.slice(best)];
        if (wOf(0, best) > maxW || wOf(best, ws.length) > maxW) { lines = []; var ln = [], lw2 = 0; ws.forEach(function (w, k) { var a = (ln.length ? sp : 0) + widths[k]; if (lw2 + a > maxW && ln.length) { lines.push(ln); ln = []; lw2 = 0; a = widths[k]; } ln.push(w); lw2 += a; }); if (ln.length) lines.push(ln); } }
      var len = ws.join(' ').length + 1; lines.forEach(function (l) { boxW = Math.max(boxW, ctx.measureText(l.join(' ')).width); });
      out.push({ lines: lines, c0: c, c1: c + len }); c += len; });
    return { pages: out, total: Math.max(1, c), boxW: boxW };
  }


  /* ===================================================================
     LEÇONS — scènes et rendu
  =================================================================== */
  var KIND = {
    intro: { l: '', c: '#ffd36b', g: ['#191338', '#3d2f8f'] }, cours: { l: 'COURS', c: '#8fd0ff', g: ['#121b38', '#2b3b85'] }, definition: { l: 'DÉFINITION', c: '#8fd0ff', g: ['#121b38', '#2b3b85'] },
    exemple: { l: 'EXEMPLE', c: '#86e3ad', g: ['#0d2619', '#1d6a40'] }, methode: { l: 'MÉTHODE', c: '#86e3ad', g: ['#0d2619', '#1d6a40'] }, formule: { l: 'FORMULE', c: '#ffd36b', g: ['#1d1540', '#46349a'] },
    exercice: { l: 'EXERCICE', c: '#ffb27c', g: ['#2c1a0c', '#7c3f16'] }, correction: { l: 'CORRECTION', c: '#86e3ad', g: ['#0d2619', '#1d6a40'] },
    conclusion: { l: 'À RETENIR', c: '#d7b3ff', g: ['#1b1236', '#4f3599'] }, question: { l: 'À TOI DE JOUER', c: '#ff9ecb', g: ['#240d26', '#5e1f5c'] }, formules: { l: 'RELATIONS À APPRENDRE', c: '#ffd36b', g: ['#1a1233', '#3a2a7a'] }, outro: { l: '', c: '#ffd36b', g: ['#191338', '#3d2f8f'] }
  };
  /* direction artistique par domaine (thème « Studio Brio ») */
  var PAL = { hg: { g: ['#17151a', '#3f3024'], c: '#f2b84b' }, islam: { g: ['#04191a', '#0e4434'], c: '#e8c76c' }, maths: { g: ['#040d22', '#0b2b57'], c: '#5fe1ff' }, pc: { g: ['#040d22', '#0b2b57'], c: '#5fe1ff' },
    svt: { g: ['#06170f', '#124632'], c: '#8be39a' }, lit: { g: ['#111014', '#2c2830'], c: '#ffb27c' }, philo: { g: ['#101018', '#2a2740'], c: '#c9b3ff' }, gen: { g: ['#0f0f12', '#28282e'], c: '#ffd36b' } };
  function palK(k, kind, P) { if (kind === 'question') return k; var keep = kind === 'exercice' || kind === 'correction' || kind === 'exemple';
    return { l: k.l, c: keep ? k.c : P.c, g: kind === 'exercice' ? [P.g[0], '#4a2a12'] : kind === 'correction' || kind === 'exemple' ? [P.g[0], '#163f2c'] : P.g }; }
  var KIND_AR = { 'RELATIONS À APPRENDRE': 'علاقات للحفظ', 'COURS': 'درس', 'DÉFINITION': 'تعريف', 'EXEMPLE': 'مثال', 'MÉTHODE': 'طريقة', 'FORMULE': 'صيغة', 'EXERCICE': 'تمرين', 'CORRECTION': 'تصحيح', 'À RETENIR': 'للحفظ', 'À TOI DE JOUER': 'دورك' };
  function kindOf(k) { k = String(k || '').toLowerCase(); if (/question|quiz|[àa] toi de jouer/.test(k)) return 'question'; if (/intro/.test(k)) return 'intro'; if (/outro/.test(k)) return 'outro'; if (/exemple|example/.test(k)) return 'exemple';
    if (/formules|relations|[àa] apprendre/.test(k)) return 'formules'; if (/m[ée]thode/.test(k)) return 'methode'; if (/exerc|applic/.test(k)) return 'exercice'; if (/correc|solution/.test(k)) return 'correction'; if (/formul|th[ée]or/.test(k)) return 'formule';
    if (/conclu|retenir|r[ée]sum|bilan/.test(k)) return 'conclusion'; if (/d[ée]fin/.test(k)) return 'definition'; return 'cours'; }

  /* diapo trop chargée (plus de 5 points, 6 étapes, 7 lignes de calcul) : coupée en deux diapos « (suite) »
     au lieu de perdre silencieusement la fin du contenu ; la narration est partagée au prorata */
  var DMAX = { p: 5, steps: 6, calc: 7, rel: 4 };
  function densify(slides) {
    var out = [];
    (slides || []).forEach(function (s) {
      if (!s || typeof s !== 'object' || s.q) { out.push(s); return; }
      var key = null; Object.keys(DMAX).forEach(function (k) { if (!key && Array.isArray(s[k]) && s[k].filter(function (x) { return String(x || '').trim(); }).length > DMAX[k]) key = k; });
      if (!key) { out.push(s); return; }
      var arr = s[key].filter(function (x) { return String(x || '').trim(); }), cut = Math.ceil(arr.length / 2), A = {}, B = {};
      for (var k in s) { A[k] = s[k]; B[k] = s[k]; }
      A[key] = arr.slice(0, cut); B[key] = arr.slice(cut);
      /* le visuel (courbe, formule, tableau) reste sur la 1re partie ; la 2e ne garde que la suite du texte */
      ['g', 'v', 'f', 'tv', 'ts', 'img', 'ann', 'piege'].forEach(function (k) { delete B[k]; });
      Object.keys(DMAX).forEach(function (k) { if (k !== key) delete B[k]; });
      B.t = String(s.t || '').replace(/\s*\(suite\)\s*$/i, '') + ' (suite)';
      var S = splitSentences(String(s.say || '')), n = Math.max(1, Math.round(S.length * cut / arr.length));
      if (S.length >= 2) { A.say = S.slice(0, Math.min(S.length - 1, n)).join(' '); B.say = S.slice(Math.min(S.length - 1, n)).join(' '); } else { B.say = ''; }
      densify([A]).forEach(function (x) { out.push(x); }); densify([B]).forEach(function (x) { out.push(x); });
    });
    return out;
  }
  function lessonScenes(slides, lang, title, o) {
    o = o || {}; var dom = domainOf(slides, title, lang, o.dom); slides = densify(direct(slides, lang, title, dom));
    return slides.map(function (s, si) {
      var kind = kindOf(s.kind || (si === 0 ? 'intro' : si === slides.length - 1 ? 'outro' : 'cours'));
      if (s.say && /(visuels?|graphe|variations|signes|annotation)\s*:/i.test(s.say)) { try { s = lintSlides([s], lang).slides[0] || s; } catch (e) {} }   /* jamais de consigne lue ni sous-titrée */
      /* « À toi de jouer » : question → temps de réflexion → réponse */
      if (kind === 'question' || s.q) { var q = s.q;
        if (q && q.q && q.choices && q.choices.length >= 2) { var ar = lang === 'ar', L4 = ar ? 'أبجد' : 'ABCD', qa = clamp(+q.ans || 0, 0, q.choices.length - 1);
          var ask = String(s.say || '').trim() || (q.q + ' ' + q.choices.map(function (c, i) { return (ar ? '' : L4[i] + ' : ') + c; }).join(' ; ') + '. ' + (ar ? 'فكّر جيدا.' : 'Réfléchis bien.'));
          var ans = (ar ? 'الجواب الصحيح هو ' : 'La bonne réponse est ') + L4[qa] + '. ' + String(q.exp || ''), ansSay = ar ? 'الجواب الصحيح هو ' + ['أَلِف', 'باء', 'جيم', 'دال'][qa] + '. ' + String(q.exp || '') : ans;   /* l'écran affiche « ج », la voix dit « جيم » */
          return { dom: dom, kind: 'question', title: String(s.t || (ar ? 'دورك' : 'À toi de jouer')), q: { q: q.q, choices: q.choices.slice(0, 4), ans: qa, exp: q.exp || '' }, items: [], cap: title, lang: lang, minDur: 0, bigText: false,
            segs: [{ say: mathSay(ask, lang) || ask, show: arFix(mathShow(ask), lang), reveal: [], after: 3.2, voice: s.voice, spk: s.spk, spkC: SPKC[s.voice] }, { say: mathSay(ansSay, lang) || ansSay, show: arFix(mathShow(ans), lang), reveal: [], voice: s.voice, spk: s.spk, spkC: SPKC[s.voice] }] }; }
        kind = 'cours'; }
      var items = [];
      (s.p || []).slice(0, 5).forEach(function (x) { if (String(x).trim()) items.push({ type: 'p', text: String(x) }); });
      (s.rel || []).slice(0, 4).forEach(function (x) { if (!String(x).trim()) return; var sp = splitTex(x); items.push({ type: 'rel', tex: sp.tex, cap: sp.cap, text: math(sp.tex) }); });
      (s.steps || []).slice(0, 6).forEach(function (x) { if (!String(x).trim()) return; if (isTex(x)) { var sp = splitTex(x); items.push({ type: 'step', tex: sp.tex, cap: sp.cap, text: math(sp.tex) + (sp.cap ? ' — ' + sp.cap : '') }); } else items.push({ type: 'step', text: String(x) }); });
      (s.crit || []).slice(0, 4).forEach(function (x) { if (String(x).trim()) items.push({ type: 'crit', text: String(x) }); });
      (s.calc || []).slice(0, 7).forEach(function (x) { if (!String(x).trim()) return; if (isTex(x)) { var sp = splitTex(x); items.push({ type: 'calc', tex: sp.tex, cap: sp.cap, text: math(sp.tex) + (sp.cap ? ' — ' + sp.cap : '') }); } else items.push({ type: 'calc', text: math(String(x)) }); });
      if (s.f && String(s.f).trim()) { var ft = String(s.f); if (isTex(ft)) items.push({ type: 'f', tex: splitTex(ft).tex, text: math(splitTex(ft).tex) }); else items.push({ type: 'f', text: HP().fml ? HP().fml(ft) : ft }); }
      var vis = s.morph && window.BrioScene && window.BrioVisual ? { type: 'morph', spec: s.morph, raw: 'morph', P: {}, n: function (k, d) { return d; }, s: function (k, d) { return /titre/.test(k) ? 'Transformation' : d; } } : s.scene && window.BrioScene && window.BrioVisual ? { type: 'scene', spec: s.scene, raw: 'scene', P: {}, n: function (k, d) { return d; }, s: function (k, d) { return /titre/.test(k) ? (s.scene.title || '') : d; } } : s.fig && typeof s.fig === 'object' ? { type: 'fig2', fig: s.fig, raw: 'fig2', P: {}, n: function (k, d) { return d; }, s: function (k, d) { return /titre/.test(k) ? (s.fig.titre || d || '') : /retenir/.test(k) ? (s.fig.retenir || d || '') : d; } } : s.v ? parseVis(s.v) : null, g = (!vis && s.g) ? parseGraph(s.g) : null;   /* v245 : figure calculée d'un scénario BVS */
      /* garde-fou : l'IA demande parfois le cercle trigo pour la PARITÉ → on montre la bonne courbe (x² paire, x³ impaire) */
      var txt0 = deacc([s.t].concat(s.p || []).join(' ') + ' ' + (s.v || ''));
      if (vis && vis.type === 'trigo' && /pair|impair|parite/.test(txt0) && !/\b(cos|sin|tan|cosinus|sinus|trigo|radian|angle)/.test(deacc([s.t].concat(s.p || []).join(' ')))) {
        vis = null; g = parseGraph(/impair/.test(deacc(String(s.t || '') + ' ' + (s.v || ''))) && !/\bpaire?s?\b.*\bimpaire|\bimpaire.*\bpaire/.test(deacc(String(s.t || ''))) ? 'f(x)=x^3 ; [-2;2]' : 'f(x)=x^2 ; [-3;3]'); }
      if (s.piege && String(s.piege).trim()) items.push({ type: 'warn', text: String(s.piege) });
      var copie = (s.ann && s.ann.length && s.img) ? { img: s.img, ann: s.ann.slice(0, 8), note: s.note || '' } : null;
      var tab = s.vspec ? tabFromSpec(s.vspec) : s.tv ? parseTab(s.tv, 'var') : s.ts ? parseTab(s.ts, 'sign') : null; if (tab) { vis = null; g = null; items.unshift({ type: 'tab', tab: tab }); }
      if (copie) { vis = null; g = null; tab = null; items = items.filter(function (it) { return it.type !== 'tab'; }); items.unshift({ type: 'copie', copie: copie }); }   /* tableau de variations / de signes */
      if (g) items.unshift({ type: 'g', g: g });   /* la courbe se trace dès le début de la diapo (pas à la dernière phrase) */
      if (vis) items.unshift({ type: 'v', v: vis });   /* le visuel apparaît dès la 2ᵉ phrase et vit pendant toute la diapo */
      if (kind === 'intro' || kind === 'outro') items = [];
      var say = String(s.say || '').trim() || [s.t].concat(s.p || []).join('. ');
      var S = splitSentences(say), R = items.length, segs = [];
      if (!copie && Array.isArray(s.lines) && s.lines.length) {   /* multi-voix : une réplique = un segment, avec sa voix */
        s.lines.forEach(function (l) { if (l && String(l.text || '').trim()) segs.push({ say: String(l.text).trim(), reveal: [], voice: l.v, spk: l.spk, spkC: SPKC[l.v] }); });
        for (var kl = 0; kl < R && segs.length; kl++) segs[Math.floor(kl * segs.length / R)].reveal.push(kl); }
      else if (copie && Array.isArray(s.parts) && s.parts.length) { s.parts.forEach(function (x) { segs.push({ say: String(x || '').trim() || '…', reveal: [] }); }); copie.exact = true; }   /* copie corrigée : chaque annotation apparaît PILE quand la voix en parle */
      else if (copie) { S.forEach(function (x) { segs.push({ say: x, reveal: [] }); }); }   /* copie annotée : une phrase = une annotation */
      else if (!R) { var buf = ''; S.forEach(function (x) { if (buf && (buf + ' ' + x).length > 260) { segs.push({ say: buf, reveal: [] }); buf = x; } else buf = buf ? buf + ' ' + x : x; }); if (buf) segs.push({ say: buf, reveal: [] }); }
      else if (S.length > R) {
        segs.push({ say: S[0], reveal: [] }); var rest = S.slice(1);
        for (var k = 0; k < R; k++) { var a = Math.floor(k * rest.length / R), b = Math.floor((k + 1) * rest.length / R); segs.push({ say: rest.slice(a, b).join(' '), reveal: [k] }); }
      } else {
        S.forEach(function (x) { segs.push({ say: x, reveal: [] }); });
        for (var k2 = 0; k2 < R; k2++) segs[Math.floor(k2 * S.length / R)].reveal.push(k2);
      }
      segs = segs.filter(function (x) { return x.say && x.say.trim(); });
      segs.forEach(function (x) { var raw = x.say; x.show = arFix(mathShow(raw), lang); x.say = mathSay(raw, lang) || mathShow(raw); if (!x.voice && s.voice) { x.voice = s.voice; x.spk = s.spk; } if (x.voice) x.spkC = SPKC[x.voice]; });
      if (lang === 'ar') items.forEach(function (it) { if (it.text && (it.type === 'p' || it.type === 'crit' || it.type === 'warn' || (it.type === 'step' && !it.tex))) it.text = arShow(it.text); if (it.cap) it.cap = arShow(it.cap); });
      if (!segs.length) segs = [{ say: s.t || '…', reveal: items.map(function (_, i) { return i; }) }];
      items.forEach(function (it, i) { for (var z = 0; z < segs.length; z++) if (segs[z].reveal.indexOf(i) >= 0) { it.seg = z; break; } if (it.seg == null) it.seg = 0; if (it.type === 'v' || it.type === 'g' || it.type === 'tab' || it.type === 'copie') it.seg = 0; });   /* figure / courbe visibles dès la 1re phrase */
      return { dom: dom, kind: kind, title: arFix(String(s.t || ''), lang), photoQ: s.photo ? String(s.photo).slice(0, 80) : '', items: items, segs: segs, cap: title, lang: lang, minDur: vis && vis.type === 'fig2' ? Math.max(6, (s.fig.act || []).reduce(function (m, x) { return typeof x.at === 'number' ? Math.max(m, x.at + (+x.duree || 1.5) + 1.2) : m; }, 0)) : vis || tab ? 6 : copie ? 4 + (copie.exact ? 1.2 : 2.2) * copie.ann.length : 0, pts: s.pts || '', temps: s.temps || '', bigText: !items.length && kind !== 'intro' && kind !== 'outro' };
    });
  }

  /* ===================================================================
     v218 — VRAIES IMAGES (Wikimedia Commons, licences libres, auteur affiché)
     L'IA indique pour certaines diapos des mots-clés anglais (champ « photo ») ;
     on cherche une photo libre, l'élève peut retirer celles qui ne conviennent pas.
  =================================================================== */
  var PH_CACHE = {};
  function stripTags(h) { return String(h || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim(); }
  function commonsPhoto(q, vert) {
    q = String(q || '').trim(); if (!q) return Promise.resolve(null); var ck = q.toLowerCase() + (vert ? '|v' : '|h');
    if (PH_CACHE[ck]) return PH_CACHE[ck];
    var api = window.PB_COMMONS_API || 'https://commons.wikimedia.org/w/api.php';
    var url = api + '?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap -logo -icon -map -flag') + '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=' + (vert ? 1080 : 1600);
    return (PH_CACHE[ck] = fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      var pages = (j && j.query && j.query.pages) ? Object.keys(j.query.pages).map(function (k) { return j.query.pages[k]; }) : [];
      pages.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
      var best = null, bs = -1;
      pages.forEach(function (p) { var ii = p.imageinfo && p.imageinfo[0]; if (!ii || !/jpe?g|png|webp/i.test(ii.mime || '')) return;
        var md = ii.extmetadata || {}, lic = stripTags(md.LicenseShortName && md.LicenseShortName.value), w = ii.width || 0, h = ii.height || 0;
        if (w < 800 || h < 500 || !/cc|public domain|pd|domaine public|gfdl/i.test(lic)) return;
        if (/logo|icon|map|flag|coat of arms|diagram|chart|signature/i.test(p.title || '')) return;
        var ratio = w / h, score = 10 - (p.index || 0) * 0.5 + (vert ? (ratio < 1 ? 3 : 0) : (ratio > 1.2 ? 3 : 0)) + Math.min(2, w / 2000);
        if (score > bs) { bs = score; best = { url: ii.thumburl || ii.url, page: ii.descriptionurl || '', lic: lic, by: stripTags(md.Artist && md.Artist.value).slice(0, 48) || 'auteur inconnu', title: String(p.title || '').replace(/^File:/, '') }; } });
      return best;
    }).catch(function () { delete PH_CACHE[ck]; return null; }));
  }
  function loadPhotoEl(url) { return new Promise(function (res) { var im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = url; setTimeout(function () { res(null); }, 15000); }); }
  function photoCredit(ph) { return '📷 ' + ph.by + ' · ' + ph.lic + ' · Wikimedia Commons'; }
  async function attachPhotos(scenes, vert, skip) {
    var list = scenes.filter(function (sc) { return sc.photoQ && !(skip && skip[sc.photoQ.toLowerCase()]); }).slice(0, 10);
    await Promise.all(list.map(async function (sc) { var ph = await commonsPhoto(sc.photoQ, vert); if (!ph) return; var im = await loadPhotoEl(ph.url); if (!im) return; sc.photoEl = im; sc.credit = photoCredit(ph); }));
    return list.filter(function (sc) { return sc.photoEl; }).length;
  }
  /* fond photo : mouvement de caméra lent (Ken Burns), voile pour la lisibilité, vignettage, fondu d'entrée */
  function drawPhotoBg(ctx, W, H, sc, st) {
    var im = sc.photoEl, p = clamp(st.prog || 0, 0, 1), z = 1.06 + 0.1 * p, dir = ((st.idx || 0) % 2) ? 1 : -1;
    var sca = Math.max(W / im.width, H / im.height) * z, w = im.width * sca, h = im.height * sca;
    var x = (W - w) / 2 + dir * (w - W) * 0.4 * (p - 0.5), y = (H - h) / 2 + (h - H) * 0.25 * (0.5 - p);
    ctx.fillStyle = '#0b0820'; ctx.fillRect(0, 0, W, H); ctx.drawImage(im, x, y, w, h);
    var title = sc.kind === 'intro' || sc.kind === 'outro', busy = sc.items && sc.items.some(function (it) { return it.type === 'v' || it.type === 'g' || it.type === 'tab'; });
    ctx.fillStyle = 'rgba(10,6,30,' + (title ? 0.42 : busy ? 0.8 : 0.64) + ')'; ctx.fillRect(0, 0, W, H);
    var vert = H > W, g = vert ? ctx.createLinearGradient(0, H * .35, 0, H) : ctx.createLinearGradient(0, 0, W * .75, 0);
    g.addColorStop(0, 'rgba(10,6,30,' + (vert ? 0 : .55) + ')'); g.addColorStop(1, 'rgba(10,6,30,' + (vert ? .7 : 0) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    var fi = 1 - ease((st.t || 0) * 1.7); if (fi > 0) { ctx.fillStyle = 'rgba(5,3,15,' + fi * 0.85 + ')'; ctx.fillRect(0, 0, W, H); }
    if (sc.credit) { ctx.save(); ctx.font = '600 ' + (vert ? 15 : 14) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      var cr = sc.credit; while (cr.length > 20 && ctx.measureText(cr).width > W * .6) cr = cr.slice(0, -4) + '…'; ctx.fillText(cr, W - 18, H - 14); ctx.restore(); }
  }
  function bgLesson(ctx, W, H, k, time) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, k.g[0]); g.addColorStop(1, k.g[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var o1x = W * (0.82 + 0.05 * Math.sin(time * 0.25)), o1y = H * (0.18 + 0.05 * Math.cos(time * 0.2)), o2x = W * (0.1 + 0.04 * Math.cos(time * 0.18)), o2y = H * (0.9 + 0.03 * Math.sin(time * 0.22));
    [[o1x, o1y, Math.max(W, H) * 0.34, 'rgba(255,255,255,.07)'], [o2x, o2y, Math.max(W, H) * 0.42, 'rgba(0,0,0,.18)']].forEach(function (o) {
      var r = ctx.createRadialGradient(o[0], o[1], 0, o[0], o[1], o[2]); r.addColorStop(0, o[3]); r.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); });
    ctx.fillStyle = 'rgba(255,255,255,.045)'; for (var x = 30; x < W; x += 44) for (var y = 30; y < H; y += 44) ctx.fillRect(x, y, 2, 2);
  }

  /* ===== THÈMES VISUELS : Studio Brio (défaut) · Tableau noir moderne · Cahier millimétré clair ===== */
  function bgTableau(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#26453c'); g.addColorStop(1, '#17302a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    [[.2, .3, .5], [.75, .2, .35], [.55, .8, .45], [.1, .85, .3]].forEach(function (o) { var r = ctx.createRadialGradient(W * o[0], H * o[1], 0, W * o[0], H * o[1], Math.max(W, H) * o[2]); r.addColorStop(0, 'rgba(255,255,255,.055)'); r.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); });
    ctx.save(); ctx.strokeStyle = '#7a5534'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, W - 16, H - 16); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.strokeRect(17, 17, W - 34, H - 34);
    ctx.fillStyle = '#6a4a2e'; ctx.fillRect(W * .62, H - 22, W * .2, 8); ctx.fillStyle = '#f3efe2'; ctx.fillRect(W * .64, H - 27, 46, 7); ctx.restore();   /* rebord + craie */
  }
  /* « cahier » : la diapo est dessinée sur fond sombre puis sa CLARTÉ est inversée en gardant les teintes
     (fond crème, texte encre, couleurs conservées), puis le quadrillage millimétré est posé par-dessus */
  var PCV = null;
  function postCahier(ctx) {
    var cv = ctx.canvas, w = cv.width, h = cv.height; if (!PCV) PCV = document.createElement('canvas'); if (PCV.width !== w || PCV.height !== h) { PCV.width = w; PCV.height = h; }
    var p = PCV.getContext('2d'); p.globalCompositeOperation = 'copy'; p.drawImage(cv, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'hue'; ctx.drawImage(PCV, 0, 0);
    ctx.globalCompositeOperation = 'multiply'; var u = Math.max(6, Math.round(Math.min(w, h) / 120)); ctx.lineWidth = Math.max(1, u / 9);
    for (var x = 0, i = 0; x < w; x += u, i++) { ctx.strokeStyle = i % 5 ? 'rgba(160,190,225,.38)' : 'rgba(120,160,210,.6)'; ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); ctx.stroke(); }
    for (var y = 0, j = 0; y < h; y += u, j++) { ctx.strokeStyle = j % 5 ? 'rgba(160,190,225,.38)' : 'rgba(120,160,210,.6)'; ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,70,70,.55)'; ctx.lineWidth = Math.max(1.5, u / 5); var mx = Math.round(w * (w > h ? .035 : .05)); ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, h); ctx.stroke();
    ctx.restore();
  }
  function drawLesson(ctx, W, H, sc, st, assets, opt) {
    opt = opt || {}; var vert = H > W, rtl = sc.lang === 'ar', k = KIND[sc.kind] || KIND.cours, M = vert ? 46 : 70;
    if (opt.theme !== 't' && opt.theme !== 'c' && sc.dom && PAL[sc.dom]) k = palK(k, sc.kind, PAL[sc.dom]); var acc = k.c;
    if (opt.theme === 't') bgTableau(ctx, W, H); else if (opt.theme === 'c') { ctx.fillStyle = '#15120a'; ctx.fillRect(0, 0, W, H); } else if (sc.photoEl && opt.photos !== false && !(sc.artPh != null ? sc.artPh : (sc.artPh = (sc.items || []).some(function (it) { return it.type === 'v' && it.v && it.v.type === 'art'; })))) drawPhotoBg(ctx, W, H, sc, st); else bgLesson(ctx, W, H, k, st.time);   /* photo d'une scène illustrée : dans le cadre, pas en fond */
    ctx.textBaseline = 'alphabetic'; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
    var L = rtl ? W - M : M, sideR = rtl ? M : W - M;
    /* en-tête */
    ctx.font = '800 ' + (vert ? 26 : 26) + 'px ' + SANS; ctx.fillStyle = '#ffd36b'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillText('✦ Brio', L, vert ? 68 : 58);
    if (!opt.mini) { ctx.font = '600 ' + (vert ? 19 : 20) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.textAlign = rtl ? 'left' : 'right';
      try { ctx.direction = AR_RE.test(String(sc.cap || '')) ? 'rtl' : 'ltr'; } catch (e) {} var cap = arPin(String(sc.cap || '')); while (cap.length > 6 && ctx.measureText(cap).width > (vert ? W * .58 : W * .55)) cap = cap.slice(0, -2); if (cap !== arPin(String(sc.cap || ''))) cap += '…'; ctx.fillText(cap, sideR, vert ? 68 : 58); try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {} }
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(M, vert ? 90 : 78); ctx.lineTo(W - M, vert ? 90 : 78); ctx.stroke();
    /* progression (fine barre en bas) */
    var pb = (st.idx + st.prog) / Math.max(1, st.total); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, H - 6, W, 6); ctx.fillStyle = acc; ctx.fillRect(rtl ? W - W * pb : 0, H - 6, W * pb, 6);
    if (sc.kind === 'intro' || sc.kind === 'outro') { drawLessonTitle(ctx, W, H, sc, st, k, vert, rtl); return; }
    if (sc.kind === 'question' && sc.q) { drawQuestion(ctx, W, H, sc, st, k, vert, rtl); return; }
    var y = vert ? 150 : 128;
    if (k.l) { var lab = rtl ? (KIND_AR[k.l] || k.l) : k.l, ba = ease(st.t * 2.5); ctx.save(); ctx.globalAlpha = ba; ctx.font = '800 18px ' + SANS;
      var bw = ctx.measureText(lab).width + 28, bx = rtl ? W - M - bw : M; ctx.fillStyle = acc; ctx.globalAlpha = ba * 0.18; rr(ctx, bx, y - 22, bw, 31, 9); ctx.fill(); ctx.globalAlpha = ba;
      ctx.strokeStyle = acc; ctx.lineWidth = 1.5; rr(ctx, bx, y - 22, bw, 31, 9); ctx.stroke(); ctx.fillStyle = acc; ctx.textAlign = 'center'; ctx.fillText(lab, bx + bw / 2, y); ctx.restore(); y += 30; }
    /* mode examen : points de la question + temps conseillé */
    if (sc.pts || sc.temps) { var bt = (sc.pts ? '📝 ' + sc.pts + ' pt' + (+sc.pts > 1 ? 's' : '') : '') + (sc.pts && sc.temps ? '  ·  ' : '') + (sc.temps ? '⏱ ' + sc.temps + ' min' : ''); ctx.save(); ctx.font = '800 20px ' + SANS; var bw2 = ctx.measureText(bt).width + 30, bx2 = rtl ? M : W - M - bw2, by2 = (vert ? 150 : 128) - 24;
      ctx.globalAlpha = ease(st.t * 2); ctx.fillStyle = 'rgba(255,211,107,.16)'; rr(ctx, bx2, by2, bw2, 34, 17); ctx.fill(); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 1.5; rr(ctx, bx2, by2, bw2, 34, 17); ctx.stroke(); ctx.fillStyle = '#ffd36b'; ctx.textAlign = 'center'; ctx.fillText(bt, bx2 + bw2 / 2, by2 + 24); ctx.restore(); }
    /* titre */
    var sideV = !vert && sc.items.some(function (it) { return it.type === 'v' || it.type === 'copie'; }), TW = sideV ? (W - 2 * M) * .4 - 34 : W - 2 * M;
    var ta = ease(st.t * 2), tfs = vert ? 48 : (sideV ? 42 : 52); ctx.font = '800 ' + tfs + 'px ' + SANS; var tl = wrap(ctx, math(sc.title), TW);
    if (tl.length > 2) { tfs = vert ? 38 : (sideV ? 32 : 40); ctx.font = '800 ' + tfs + 'px ' + SANS; tl = wrap(ctx, math(sc.title), TW).slice(0, 3); }
    /* titre : les mots montent un par un (révélation en cascade) */
    ctx.save(); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; var wk = 0;
    tl.forEach(function (l) { y += tfs * 1.12; var ws = l.split(' '), x0 = L; ctx.textAlign = rtl ? 'right' : 'left';
      ws.forEach(function (w, wi) { var wt = w + (wi < ws.length - 1 ? ' ' : ''), aw = ease((st.t - .05 - wk * .07) * 3.2); wk++; if (aw > 0) { ctx.globalAlpha = aw; ctx.fillText(wt, x0, y + (1 - aw) * 16); } x0 += (rtl ? -1 : 1) * ctx.measureText(wt).width; }); });
    ctx.restore();
    var ul = ease((st.t - .3) * 2) * Math.min(TW, 160); ctx.fillStyle = acc; ctx.fillRect(rtl ? W - M - ul : M, y + 14, ul, 4); y += 40;
    /* zone de contenu */
    var bottom = H - (opt.subs === false ? 40 : (vert ? 230 : 150));
    var items = sc.items, gIt = null, list = []; items.forEach(function (it, i) { it.i = i; if (it.type === 'g' || it.type === 'v' || it.type === 'tab' || it.type === 'copie') gIt = it; else list.push(it); });
    if (sc.bigText) { bigSentence(ctx, W, H, sc, st, acc, y, H - (vert ? 140 : 80), M, rtl, vert); return; }
    var colX = M, colW = W - 2 * M, gBox = null, isV = gIt && (gIt.type === 'v' || gIt.type === 'copie'), isTab = gIt && gIt.type === 'tab';
    if (gIt && gIt.type === 'copie') { if (vert) gBox = { x: M, y: y - 6, w: W - 2 * M, h: bottom - y + 6 }; else { var cw0 = (W - 2 * M) * .62; gBox = { x: rtl ? M : W - M - cw0, y: 96, w: cw0, h: bottom - 96 + 10 }; colW = W - 2 * M - cw0 - 30; colX = rtl ? W - M - colW : M; } }
    else if (isTab && !list.length) { gBox = { x: M, y: y - 6, w: W - 2 * M, h: bottom - y + 6 }; }
    else if (isTab) { if (vert) { var th = Math.min(560, (bottom - y) * 0.62); gBox = { x: M, y: bottom - th, w: W - 2 * M, h: th }; bottom = gBox.y - 18; }
      else { var tw = (W - 2 * M) * 0.56; gBox = { x: rtl ? M : W - M - tw, y: y - 6, w: tw, h: bottom - y + 6 }; colW = W - 2 * M - tw - 30; colX = rtl ? W - M - colW : M; } }
    else if (gIt) { if (vert) { var needL = 0; if (isV && list.length && gIt.v && gIt.v.type === 'fig2') { try { needL = measureList(ctx, list, W - 2 * M, 30).h + 30; } catch (eL) { needL = 0; } }   /* v250 : la figure laisse la place réellement nécessaire aux équations (plus de chevauchement) */
      var gh = isV ? (list.length ? Math.max((bottom - y) * 0.48, Math.min(720, (bottom - y) * 0.7, bottom - y - needL)) : bottom - y) : Math.min(430, (bottom - y) * 0.55); gBox = { x: M, y: bottom - gh, w: W - 2 * M, h: gh }; bottom = gBox.y - 18; }
      else if (isV) { var gwv = (W - 2 * M) * 0.6, gy0 = 96; gBox = { x: rtl ? M : W - M - gwv, y: gy0, w: gwv, h: bottom - gy0 - 26 }; colW = W - 2 * M - gwv - 34; colX = rtl ? W - M - colW : M; }
      else { var gw = (W - 2 * M) * 0.47; gBox = { x: rtl ? M : W - M - gw, y: y - 6, w: gw, h: bottom - y + 6 }; colW = W - 2 * M - gw - 34; colX = rtl ? W - M - colW : M; } }
    /* mise en page stable : on mesure tout, on réduit la police si besoin */
    var fs = vert ? 36 : 34, layout;
    /* 3-4 relations en 16:9 : grille 2 × 2 de cartes */
    if (!vert && !gIt && list.length >= 3 && list.every(function (it) { return it.type === 'rel'; })) {
      var cw = (colW - 26) / 2, lays;
      for (var tr = 0; tr < 9; tr++) { lays = measureList(ctx, list, cw, fs); var r1 = Math.max(lays.items[0].h, lays.items[1].h), r2 = Math.max(lays.items[2].h, (lays.items[3] || { h: 0 }).h);
        if (r1 + r2 + 28 <= bottom - y || fs <= 17) break; fs -= 2; }
      var rowsH = [Math.max(lays.items[0].h, lays.items[1].h), Math.max(lays.items[2].h, (lays.items[3] || { h: 0 }).h)];
      list.forEach(function (it, n) { var lay = lays.items[n], r = n >> 1, c = n & 1, gx = colX + c * (cw + 26), gy = y + (r ? rowsH[0] + 28 : 0);
        if (st.seg < it.seg) return; var since = st.t - (sc.segs[it.seg] ? sc.segs[it.seg].start : 0), cur = st.seg === it.seg, a = ease(since * 2.2);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 18);
        ctx.fillStyle = cur ? 'rgba(255,211,107,.13)' : 'rgba(255,255,255,.06)'; rr(ctx, gx, gy, cw, rowsH[r], 18); ctx.fill();
        ctx.strokeStyle = acc; ctx.globalAlpha = a * (cur ? 1 : .45); ctx.lineWidth = cur ? 2.5 : 1.5; rr(ctx, gx, gy, cw, rowsH[r], 18); ctx.stroke(); ctx.globalAlpha = a;
        var ry = gy + (rowsH[r] - lay.h) / 2 + 12;
        if (it.sh) { drawShape(ctx, it.sh, gx + (cw - it.sh.w * lay.s) / 2, ry, lay.s, ease(since * 1.4)); ry += it.sh.h * lay.s + 6; }
        else { ctx.fillStyle = '#fff'; ctx.font = '600 ' + (fs + 4) + 'px ' + MATHF; ctx.textAlign = 'center'; lay.lines.forEach(function (l) { ry += (fs + 4) * 1.15; ctx.fillText(l, gx + cw / 2, ry); }); ry += 8; }
        if (lay.cap.length) { ctx.globalAlpha = a * ease((since - .5) * 2); ctx.fillStyle = acc; ctx.font = '600 ' + Math.round(fs * .74) + 'px ' + SANS; ctx.textAlign = 'center'; lay.cap.forEach(function (l) { ry += fs * .86; ctx.fillText(l, gx + cw / 2, ry); }); }
        ctx.restore(); });
      return;
    }
    for (var tries = 0; tries < 8; tries++) { layout = measureList(ctx, list, colW, fs); if (layout.h <= bottom - y || fs <= 17) break; fs -= 2; }
    /* en vertical, le contenu se place au centre de l'espace libre (au lieu de laisser un grand vide) */
    if (vert && !gBox) y += Math.min(Math.max(0, bottom - y - layout.h) * .38, 190);
    var cy = y, calcDrawn = false, ptrY = null, spoken = null;
    if (st.seg >= 0 && sc.segs[st.seg]) { var sw = String(sc.segs[st.seg].show || '').split(/\s+/), upto = Math.ceil(sw.length * clamp((st.segProg || 0) * 1.08, 0, 1)); spoken = {}; sw.slice(0, upto).forEach(function (w) { var k = deacc(w).replace(/[^a-z0-9]/g, ''); if (k.length >= 4) spoken[k] = 1; }); }
    list.forEach(function (it, n) {
      if (it.type === 'calc' && !calcDrawn && st.seg >= it.seg) { calcDrawn = true; var bh = 0, j = n; while (j < list.length && list[j].type === 'calc') { bh += layout.items[j].h + layout.gap; j++; }
        ctx.save(); ctx.globalAlpha = ease((st.t - (sc.segs[it.seg] ? sc.segs[it.seg].start : 0)) * 3); chalkBoard(ctx, colX - 20, cy - 16, colW + 40, bh - layout.gap + 28); ctx.restore(); }
      var lay = layout.items[n], rev = st.seg >= it.seg, cur = st.seg === it.seg, since = st.t - (sc.segs[it.seg] ? sc.segs[it.seg].start : 0);
      if (!rev) { cy += lay.h + layout.gap; return; }
      var a = ease(since * 2.2), dx = (1 - a) * (rtl ? -26 : 26);
      ctx.save(); ctx.globalAlpha = a * (cur ? 1 : 0.8);
      if (it.type === 'calc') {   /* ligne écrite à la craie, de gauche à droite, au rythme de la voix */
        var wr3 = ease(since * .7), chalk = '#f3efe2', h3 = it.sh ? Math.max(it.sh.h * lay.s, fs * 1.15) : lay.h;
        if (cur) { ctx.fillStyle = 'rgba(255,240,180,.07)'; rr(ctx, colX - 10, cy - 6, colW + 20, h3 + 10, 10); ctx.fill(); }
        /* dernière ligne du calcul = le RÉSULTAT : encadré à la craie quand elle est écrite (comme au tableau) */
        var lastCalc = !(list[n + 1] && list[n + 1].type === 'calc') && n > 0 && list[n - 1].type === 'calc';
        if (lastCalc && wr3 > .92) { var bxp = easeIO((wr3 - .92) / .08), bwid = (it.sh ? it.sh.w * lay.s : (lay.lines && lay.lines.length ? Math.min(colW, (function () { ctx.font = '600 ' + fs + 'px ' + MATHF; return Math.max.apply(null, lay.lines.map(function (l) { return ctx.measureText(l).width; })); })()) : colW * .6)) + 22, bx0 = rtl ? colX + colW - bwid : colX - 2;
          ctx.save(); ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([bwid * 2 + (h3 + 12) * 2, 9999]); ctx.lineDashOffset = (1 - bxp) * (bwid * 2 + (h3 + 12) * 2); rr(ctx, bx0, cy - 7, bwid, h3 + 14, 10); ctx.stroke(); ctx.restore(); }
        if (it.sh) { var lx3 = rtl ? colX + colW - 10 - it.sh.w * lay.s : colX + 10; drawShape(ctx, it.sh, lx3, cy + Math.max(0, (fs * 1.15 - it.sh.h * lay.s) / 2), lay.s, wr3);
          if (wr3 < 1) { var dxc = lx3 + it.sh.w * lay.s * wr3; ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(dxc, cy + h3 * .55, 5, 0, 7); ctx.fill(); ctx.globalAlpha = .25; ctx.beginPath(); ctx.arc(dxc + 4, cy + h3 * .7, 9, 0, 7); ctx.fill(); } }
        else { ctx.save(); ctx.beginPath(); ctx.rect(colX, cy - 4, colW * wr3, lay.h + 8); ctx.clip(); ctx.fillStyle = chalk; ctx.font = '600 ' + fs + 'px ' + MATHF; ctx.textAlign = rtl ? 'right' : 'left'; lay.lines.forEach(function (l, j) { ctx.fillText(l, rtl ? colX + colW - 10 : colX + 10, cy + fs * 0.95 + j * fs * 1.28); }); ctx.restore(); }
        if (lay.cap && lay.cap.length && wr3 > .85) { var cy3 = cy + h3; ctx.globalAlpha = a * ease((wr3 - .85) * 6); ctx.fillStyle = '#f3e3a1'; ctx.font = 'italic 500 ' + Math.round(fs * .66) + 'px ' + SANS; ctx.textAlign = rtl ? 'right' : 'left'; lay.cap.forEach(function (l) { cy3 += fs * .76; ctx.fillText('↳ ' + l, rtl ? colX + colW - 30 : colX + 30, cy3); }); }
      } else if (it.type === 'rel') {
        var rr0 = ease(since * 1.4);
        ctx.fillStyle = cur ? 'rgba(255,211,107,.12)' : 'rgba(255,255,255,.06)'; rr(ctx, colX - 8, cy - 6, colW + 16, lay.h + 4, 16); ctx.fill();
        ctx.strokeStyle = acc; ctx.globalAlpha = a * (cur ? 1 : .45); ctx.lineWidth = cur ? 2.5 : 1.5; rr(ctx, colX - 8, cy - 6, colW + 16, lay.h + 4, 16); ctx.stroke(); ctx.globalAlpha = a * (cur ? 1 : .85);
        var ry = cy + 10;
        if (it.sh) { drawShape(ctx, it.sh, rtl ? colX + colW - 14 - it.sh.w * lay.s : colX + 14, ry, lay.s, rr0); ry += it.sh.h * lay.s + 6; }
        else { ctx.fillStyle = '#fff'; ctx.font = '600 ' + (fs + 4) + 'px ' + MATHF; ctx.textAlign = rtl ? 'right' : 'left'; lay.lines.forEach(function (l) { ry += (fs + 4) * 1.15; ctx.fillText(l, rtl ? colX + colW - 14 : colX + 14, ry); }); ry += 8; }
        if (lay.cap.length) { ctx.globalAlpha = a * ease((since - .5) * 2); ctx.fillStyle = acc; ctx.font = '600 ' + Math.round(fs * .74) + 'px ' + SANS; ctx.textAlign = rtl ? 'right' : 'left';
          lay.cap.forEach(function (l) { ry += fs * .86; ctx.fillText(l, rtl ? colX + colW - 14 : colX + 14, ry); }); }
      } else if (it.type === 'f' && it.sh) {
        var fw2 = Math.min(colW, it.sh.w * lay.s + 70), fx2 = colX + (colW - fw2) / 2, wr2 = ease(since * 1.1);
        ctx.fillStyle = acc; ctx.globalAlpha = a * .15; rr(ctx, fx2, cy, fw2, lay.h, 18); ctx.fill(); ctx.globalAlpha = a; ctx.strokeStyle = acc; ctx.lineWidth = cur ? 3 : 2; rr(ctx, fx2, cy, fw2, lay.h, 18); ctx.stroke();
        drawShape(ctx, it.sh, fx2 + 35, cy + 20, lay.s, wr2);
        if (wr2 < 1) { ctx.fillStyle = '#fff'; ctx.fillRect(fx2 + 35 + it.sh.w * lay.s * wr2, cy + 14, 3, lay.h - 28); }
        else if (cur) { var swx = fx2 + 35 + it.sh.w * lay.s * clamp((st.segProg || 0) * 1.1, 0, 1), sg2 = ctx.createRadialGradient(swx, cy + lay.h / 2, 4, swx, cy + lay.h / 2, 70); sg2.addColorStop(0, 'rgba(255,211,107,.28)'); sg2.addColorStop(1, 'rgba(255,211,107,0)'); ctx.fillStyle = sg2; ctx.fillRect(swx - 70, cy + 4, 140, lay.h - 8); }   /* le terme dont parle la voix */
      } else if (it.type === 'step' && it.sh) {
        if (cur) { ctx.fillStyle = 'rgba(255,255,255,.09)'; rr(ctx, colX - 12, cy - 8, colW + 24, lay.h + 8, 14); ctx.fill(); ctx.fillStyle = acc; rr(ctx, rtl ? colX + colW + 6 : colX - 12, cy - 8, 6, lay.h + 8, 3); ctx.fill(); }
        var mx2 = rtl ? colX + colW - 4 : colX + 4, midY = cy + Math.max(it.sh.h * lay.s, fs * 1.15) / 2;
        ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(mx2 + (rtl ? -17 : 17) + dx, midY, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#141019'; ctx.font = '800 18px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(String(lay.num), mx2 + (rtl ? -17 : 17) + dx, midY + 6);
        drawShape(ctx, it.sh, (rtl ? colX + colW - 52 - it.sh.w * lay.s : colX + 52) + dx, cy + Math.max(0, (fs * 1.15 - it.sh.h * lay.s) / 2), lay.s, ease(since * 1.6));
        if (lay.cap.length) { var cyy = cy + Math.max(it.sh.h * lay.s, fs * 1.15); ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = '500 ' + Math.round(fs * .7) + 'px ' + SANS; ctx.textAlign = rtl ? 'right' : 'left';
          lay.cap.forEach(function (l) { cyy += fs * .78; ctx.fillText(l, rtl ? colX + colW - 52 : colX + 52, cyy); }); }
      } else if (it.type === 'f') {
        var fw = Math.min(colW, lay.w + 60), fx = colX + (colW - fw) / 2, wr = ease(since * 1.3);
        ctx.fillStyle = acc; ctx.globalAlpha = a * .16; rr(ctx, fx, cy, fw, lay.h, 16); ctx.fill(); ctx.globalAlpha = a; ctx.strokeStyle = acc; ctx.lineWidth = cur ? 3 : 2; rr(ctx, fx, cy, fw, lay.h, 16); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.rect(fx, cy, fw * wr, lay.h); ctx.clip(); ctx.fillStyle = '#fff'; ctx.font = '700 ' + (fs + 8) + 'px ' + MATHF; ctx.textAlign = 'center'; try { ctx.direction = 'ltr'; } catch (e) {}
        lay.lines.forEach(function (l, j) { ctx.fillText(l, fx + fw / 2, cy + 18 + (fs + 8) * (j + 1) * 1.08); }); ctx.restore();
        if (wr < 1) { ctx.fillStyle = '#fff'; ctx.fillRect(fx + fw * wr - 2, cy + 12, 3, lay.h - 24); }
      } else {
        if (cur) { ctx.fillStyle = 'rgba(255,255,255,.09)'; rr(ctx, colX - 12, cy - 8, colW + 24, lay.h + 8, 14); ctx.fill(); ctx.fillStyle = acc; rr(ctx, rtl ? colX + colW + 6 : colX - 12, cy - 8, 6, lay.h + 8, 3); ctx.fill(); }
        var mx = rtl ? colX + colW - 4 : colX + 4, txx = rtl ? colX + colW - 52 : colX + 52;
        if (it.type === 'warn') { ctx.fillStyle = 'rgba(255,143,90,.16)'; rr(ctx, colX - 12, cy - 8, colW + 24, lay.h + 8, 14); ctx.fill(); ctx.strokeStyle = '#ff9f5a'; ctx.lineWidth = 2; rr(ctx, colX - 12, cy - 8, colW + 24, lay.h + 8, 14); ctx.stroke(); ctx.font = '800 ' + fs + 'px ' + SANS; ctx.fillStyle = '#ff9f5a'; ctx.textAlign = 'center'; ctx.fillText('⚠', mx + (rtl ? -17 : 17) + dx, cy + fs * 0.92); }
        else if (it.type === 'crit') { var tick = ease((since - .8) * 2.5); ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 2.5; rr(ctx, mx + (rtl ? -32 : 2) + dx, cy + fs * .12, 28, 28, 7); ctx.stroke();
          if (tick > 0) { ctx.save(); ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); var bx3 = mx + (rtl ? -32 : 2) + dx, by3 = cy + fs * .12; ctx.moveTo(bx3 + 6, by3 + 15); ctx.lineTo(bx3 + 6 + 6 * Math.min(1, tick * 2), by3 + 15 + 6 * Math.min(1, tick * 2)); if (tick > .5) ctx.lineTo(bx3 + 12 + 10 * (tick - .5) * 2, by3 + 21 - 15 * (tick - .5) * 2); ctx.stroke(); ctx.restore(); } }
        else if (it.type === 'step') { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(mx + (rtl ? -17 : 17) + dx, cy + fs * 0.62, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#141019'; ctx.font = '800 18px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(String(lay.num), mx + (rtl ? -17 : 17) + dx, cy + fs * 0.62 + 6); }
        else { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(mx + (rtl ? -10 : 10) + dx, cy + fs * 0.58, 7, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.font = (it.type === 'step' ? '600 ' : '500 ') + fs + 'px ' + (it.type === 'step' ? MATHF : SANS); ctx.textAlign = rtl ? 'right' : 'left';
        if (cur && it.type === 'p' && spoken) {   /* les mots que la voix vient de dire s'allument dans la puce */
          lay.lines.forEach(function (l, j) { var ws = l.split(' '), xx = txx + dx, yy = cy + fs * 0.95 + j * fs * 1.28;
            ws.forEach(function (w, wi) { var wt = w + (wi < ws.length - 1 ? ' ' : ''), key = deacc(w).replace(/[^a-z0-9]/g, ''), hot = key.length >= 4 && spoken[key];
              ctx.fillStyle = hot ? '#ffd36b' : '#fff'; ctx.fillText(wt, xx, yy); var ww = ctx.measureText(wt).width;
              if (hot) { ctx.fillStyle = 'rgba(255,211,107,.55)'; ctx.fillRect(rtl ? xx - ctx.measureText(w).width : xx, yy + 6, ctx.measureText(w).width, 2.5); }
              xx += (rtl ? -1 : 1) * ww; }); }); }
        else lay.lines.forEach(function (l, j) { ctx.fillText(l, txx + dx, cy + fs * 0.95 + j * fs * 1.28); });
      }
      if (cur && (it.type === 'p' || it.type === 'step' || it.type === 'crit')) ptrY = cy + fs * .58;
      ctx.restore(); cy += lay.h + layout.gap;
    });
    /* pointeur lumineux qui glisse d'une puce à l'autre, au rythme de l'explication */
    if (ptrY != null && !vert) { sc._py = sc._py == null || Math.abs(sc._py - ptrY) > 400 ? ptrY : sc._py + (ptrY - sc._py) * .2; var px = rtl ? colX + colW + 34 : colX - 34, pul = .5 + .5 * Math.sin(st.time * 5);
      ctx.save(); var gr = ctx.createRadialGradient(px, sc._py, 1, px, sc._py, 18); gr.addColorStop(0, 'rgba(255,211,107,.95)'); gr.addColorStop(1, 'rgba(255,211,107,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px, sc._py, 14 + 4 * pul, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(px, sc._py, 4.5, 0, 7); ctx.fill(); ctx.restore(); }
    if (gIt && gBox && gIt.type === 'copie') { drawCopie(ctx, gBox, gIt.copie, sc, st, acc); }
    else if (gIt && gBox && gIt.type === 'v') { var rvv = st.seg >= gIt.seg, s0 = sc.segs[gIt.seg] ? sc.segs[gIt.seg].start : 0, lastSg = sc.segs[sc.segs.length - 1], endT = sc.dur ? sc.dur - .35 : (lastSg ? (lastSg.start || 0) + (lastSg.dur || 3) : s0 + 6), Tv = Math.max(4, endT - s0), since = Math.max(0, st.t - s0);
      ctx.save(); ctx.globalAlpha = rvv ? ease(since * 3) : 0.3; drawVis(ctx, gBox, gIt.v, { p: rvv ? clamp(since / Tv, 0, 1) : 0, t: rvv ? since : 0, T: Tv, acc: acc, time: st.time, vert: vert, rtl: rtl, sc: sc, lt: st.t, photo: gIt.v && gIt.v.type === 'art' ? sc.photoEl : null }); ctx.restore(); }
    else if (gIt && gBox && gIt.type === 'tab') { var s0t = sc.segs[gIt.seg] ? sc.segs[gIt.seg].start : 0, endTT = Math.max(s0t + 3, (sc.voiceEnd || sc.dur || 6) - .6);
      ctx.save(); ctx.globalAlpha = ease((st.t - s0t) * 3); drawTab(ctx, gBox, gIt.tab, clamp((st.t - s0t) / (endTT - s0t), 0, 1), acc, st.time, rtl); ctx.restore(); }
    else if (gIt && gBox) { var rv = st.seg >= gIt.seg, sinceG = st.t - (sc.segs[gIt.seg] ? sc.segs[gIt.seg].start : 0);
      ctx.save(); ctx.globalAlpha = rv ? ease(sinceG * 3) : 0.35; drawGraph(ctx, gBox, gIt.g, rv ? sinceG / 1.8 : 0, acc, st.time); ctx.restore(); }
  }
  /* diapo sans puces (« À retenir ») : la phrase dite s'affiche en grand, au centre, mot à mot */
  function bigSentence(ctx, W, H, sc, st, acc, top, bottom, M, rtl, vert) {
    var sg = st.seg >= 0 ? sc.segs[st.seg] : null; if (!sg) return; var text = String(sg.sub || sg.show || sg.say || '').trim(); if (!text) return;
    var fs = vert ? 48 : 44, maxW = W - 2 * M - (vert ? 10 : 120), lines;
    for (var k = 0; k < 6; k++) { ctx.font = '700 ' + fs + 'px ' + SANS; lines = wrap(ctx, text, maxW); if (lines.length * fs * 1.3 <= bottom - top - 60 || fs <= 28) break; fs -= 4; }
    var a = ease(st.segT * 3) * (1 - easeIO(clamp((st.segT - sg.dur - .1) / .3, 0, 1))), lh = fs * 1.3, hh = lines.length * lh, y0 = top + (bottom - top - hh) / 2 + fs * .9 + (1 - a) * 14;
    var subRtl = /[\u0600-\u06FF]/.test(text) || rtl;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = acc; ctx.font = '900 ' + Math.round(fs * 2.2) + 'px ' + SERIF; ctx.textAlign = 'center'; ctx.globalAlpha = a * .35; ctx.fillText(subRtl ? '”' : '“', W / 2, y0 - fs * 1.1); ctx.globalAlpha = a;
    var spoken = clamp(st.segT / (sg.dur || 2), 0, 1) * text.length * 1.03, acc2 = 0; ctx.font = '700 ' + fs + 'px ' + SANS; try { ctx.direction = subRtl ? 'rtl' : 'ltr'; } catch (e) {}
    lines.forEach(function (l, i) { var ws = l.split(' '), lw = ctx.measureText(l).width, x = subRtl ? W / 2 + lw / 2 : W / 2 - lw / 2, y = y0 + i * lh;
      ws.forEach(function (w, j) { var wt = w + (j < ws.length - 1 ? ' ' : ''), ww = ctx.measureText(wt).width; acc2 += wt.length; ctx.fillStyle = acc2 <= spoken ? acc : 'rgba(255,255,255,.95)'; ctx.textAlign = subRtl ? 'right' : 'left'; ctx.fillText(wt, x, y); x += subRtl ? -ww : ww; }); acc2 += 1; });
    ctx.restore();
  }
  function measureList(ctx, list, colW, fs) {
    var out = [], h = 0, gap = Math.round(fs * 0.55), num = 0;
    list.forEach(function (it) {
      var k = it.sh ? fs / (it.shBase || fs) : 1;
      if (it.type === 'f') {
        if (it.sh) { var s1 = Math.min(k, (colW - 70) / it.sh.w);
          if (s1 < k * .66 && it.shAlt) { var sA = Math.min(k, (colW - 70) / it.shAlt.w); if (sA > s1 * 1.18) { it.shOne = it.sh; it.sh = it.shAlt; it.shAlt = null; s1 = sA; } }
          var hh = it.sh.h * s1 + 40; out.push({ s: s1, h: hh, w: it.sh.w * s1 }); h += hh + gap; return; }
        ctx.font = '700 ' + (fs + 8) + 'px ' + MATHF; var lines = wrap(ctx, math(it.text), colW - 60); var w = 0; lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
        var hf = 36 + lines.length * (fs + 8) * 1.08; out.push({ lines: lines, h: hf, w: w }); h += hf + gap; return; }
      if ((it.type === 'rel' || it.type === 'step' || it.type === 'calc') && it.sh && Math.min(k, (colW - 60) / it.sh.w) < k * .7 && it.text) { it.shOff = it.sh; it.sh = null; k = 1; }   /* formule trop serrée : écrite en texte, sur plusieurs lignes */
      if (it.type === 'rel') {
        ctx.font = '600 ' + Math.round(fs * .74) + 'px ' + SANS; var cl = it.cap ? wrap(ctx, it.cap, colW - 40) : [], ch = cl.length * fs * .9;
        if (it.sh) { var s2 = Math.min(k, (colW - 44) / it.sh.w), hr2 = it.sh.h * s2 + 26 + ch; out.push({ s: s2, h: hr2, cap: cl }); h += hr2 + gap; return; }
        ctx.font = '600 ' + (fs + 4) + 'px ' + MATHF; var tl = wrap(ctx, it.text, colW - 40), hr3 = tl.length * (fs + 4) * 1.2 + 26 + ch; out.push({ lines: tl, h: hr3, cap: cl }); h += hr3 + gap; return; }
      if (it.type === 'step') num++;
      if (it.sh) { var s3 = Math.min(k, (colW - 60) / it.sh.w); ctx.font = '500 ' + Math.round(fs * .7) + 'px ' + SANS; var cl2 = it.cap ? wrap(ctx, it.cap, colW - 60) : [];
        var hs = Math.max(it.sh.h * s3, fs * 1.15) + cl2.length * fs * .82 + 4; out.push({ s: s3, h: hs, cap: cl2, num: num }); h += hs + gap; return; }
      ctx.font = (it.type === 'step' ? '600 ' : '500 ') + fs + 'px ' + (it.type === 'step' ? MATHF : SANS);
      var ls = wrap(ctx, math(it.text), colW - 56), hh2 = fs * 0.35 + ls.length * fs * 1.28; out.push({ lines: ls, h: hh2, num: num }); h += hh2 + gap;
    });
    return { items: out, h: h - gap, gap: gap };
  }
  function drawLessonTitle(ctx, W, H, sc, st, k, vert, rtl) {
    var cy = H * (vert ? 0.42 : 0.47), a = ease(st.t * 1.6);
    ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = a;
    if (sc.kind === 'intro') {
      var sp = back(clamp(st.t / .9, 0, 1)); ctx.save(); ctx.translate(W / 2, cy - (vert ? 210 : 150)); ctx.rotate((1 - sp) * -1.2); ctx.scale(sp, sp);
      ctx.fillStyle = '#ffd36b'; ctx.font = '900 ' + (vert ? 110 : 96) + 'px ' + SANS; ctx.fillText('✦', 0, 34); ctx.restore();
      for (var r = 0; r < 3; r++) { var rp = ((st.time * .45 + r / 3) % 1); ctx.strokeStyle = 'rgba(255,211,107,' + (0.28 * (1 - rp)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, cy - (vert ? 245 : 185), 40 + rp * 160, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#fff'; var fs = vert ? 58 : 66; ctx.font = '800 ' + fs + 'px ' + SERIF; var tl = wrap(ctx, math(sc.title), W - (vert ? 90 : 220)); if (tl.length > 3) { fs = vert ? 46 : 52; ctx.font = '800 ' + fs + 'px ' + SERIF; tl = wrap(ctx, math(sc.title), W - 160).slice(0, 4); }
      var y = cy - (tl.length - 1) * fs * .55 + (1 - a) * 30; tl.forEach(function (l) { ctx.fillText(l, W / 2, y); y += fs * 1.12; });
      ctx.font = '600 ' + (vert ? 26 : 26) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.fillText(rtl ? 'درس يشرحه لك الذكاء الاصطناعي Brio' : 'Leçon expliquée par l’IA Brio', W / 2, y + 26);
    } else {
      drawFlame(ctx, W / 2, cy - (vert ? 200 : 150), vert ? 150 : 120, st.time, true);
      ctx.fillStyle = '#fff'; var fo = vert ? 64 : 66, ot = math(sc.title || (rtl ? 'أحسنت!' : 'Bravo !')); ctx.font = '800 ' + fo + 'px ' + SERIF; var ol = wrap(ctx, ot, W - (vert ? 90 : 200)); if (ol.length > 2) { fo = vert ? 48 : 52; ctx.font = '800 ' + fo + 'px ' + SERIF; ol = wrap(ctx, ot, W - (vert ? 80 : 180)).slice(0, 3); }   /* v252 : titre de fin renvoyé à la ligne (il débordait du cadre) */
      var oy = cy + 20 - (ol.length - 1) * fo * .56; ol.forEach(function (l) { ctx.fillText(l, W / 2, oy); oy += fo * 1.12; });
      ctx.font = '600 28px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fillText(rtl ? 'واصل سلسلتك مع Brio 🔥' : 'Garde ta flamme allumée avec Brio 🔥', W / 2, oy - fo * 1.12 + 58);
    }
    ctx.restore();
  }

  /* ===================================================================
     VIDÉO PUBLICITAIRE — scènes
  =================================================================== */
  var CHESS = { fens: ['B1Qn4/1rn3kp/5pp1/8/7R/2P5/4R3/7K', 'B1Qn4/1rn1R1kp/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn1Rnkp/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn2Rkp/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn2k1p/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn2k1R/5pp1/8/8/2P5/8/7K'],
    moves: [{ f: 'e2', t: 'e7' }, { f: 'd8', t: 'f7' }, { f: 'e7', t: 'f7' }, { f: 'g7', t: 'f7' }, { f: 'h4', t: 'h7' }], mate: 'f7' };
  var PROMO = [
    { id: 'intro', type: 'intro', short: 1, title: 'Brio', tag: 'La nouvelle version est là. Le Bac Sciences Maths, comme jamais.',
      say: 'Voici la nouvelle version de Brio. Le Bac Sciences Maths, comme tu ne l’as jamais préparé.', sayShort: 'Voici la nouvelle version de Brio.' },
    { id: 'onglets', type: 'fx-tabs', short: 1, eyebrow: 'TOUT EN UNE APPLI', title: 'Tout le Bac, dans une seule appli', tag: 'Cours, QCM, examens, classe, échecs, code…',
      bullets: ['48 chapitres de cours complets', 'Plus de 800 QCM corrigés', 'Ta progression, sur tous tes appareils'],
      say: 'Tout est réuni dans une seule application. Les cours complets des quarante-huit chapitres. Plus de huit cents QCM corrigés. Des cartes mémoire, des outils de calcul, ta progression, les examens du régional, une académie d’échecs, un éditeur de code, ta classe en ligne, et même le Coran.',
      sayShort: 'Cours, QCM, examens, classe en ligne, échecs : tout le Bac dans une seule appli.' },
    { id: 'tuteur', type: 'phone', img: 'promo/tuteur.jpg', eyebrow: 'TUTEUR IA', title: 'Un prof particulier, 24h/24', tag: 'Pose ta question, envoie une photo.',
      bullets: ['Explications pas à pas', 'Lit la photo de ton exercice', 'Répond à l’écrit et à l’oral'],
      say: 'Bloqué sur un exercice ? Le tuteur IA t’explique tout, pas à pas, à toute heure. Envoie même la photo de ton exercice.' },
    { id: 'inedit', type: 'fx-inedit', eyebrow: 'SUJETS INÉDITS', title: 'Un nouveau sujet, à chaque fois', tag: 'Comme le vrai régional, jamais le même.',
      bullets: ['Données et figures exactes', 'Chrono et barème sur 20', 'Corrigé calculé et vérifié'],
      say: 'Fini les sujets que tu connais par cœur. Brio crée un sujet inédit à chaque fois, avec ses données, ses figures exactes, un chrono et un barème sur vingt. Exactement comme le jour de l’examen.' },
    { id: 'copie', type: 'fx-copie', short: 1, eyebrow: 'CORRECTION DE TA COPIE', title: 'Corrigée comme par un prof', tag: 'Prends ta copie en photo, Brio fait le reste.',
      bullets: ['Lit ton écriture, et la relit si besoin', 'Chaque erreur entourée et expliquée', 'Ce qu’il fallait écrire, au bon endroit'],
      say: 'Ensuite, prends ta copie en photo. Brio lit ton écriture, et la relit quand il hésite. Chaque erreur est entourée à l’encre rouge, avec la raison, et ce qu’il fallait écrire.',
      sayShort: 'Prends ta copie en photo : Brio la corrige comme un prof, et entoure chaque erreur.' },
    { id: 'bareme', type: 'fx-bareme', eyebrow: 'BARÈME PAR ÉTAPES', title: 'Chaque point est justifié', tag: 'Méthode, calcul, unité, conclusion.',
      bullets: ['Les points de méthode comptent', 'Tu vois où tu perds des points', 'Ta note sur 20 et ta mention'],
      say: 'Ta note est détaillée étape par étape : la méthode, le calcul, l’unité, la conclusion. Tu sais exactement où tu as perdu des points, et comment les récupérer.' },
    { id: 'modele', type: 'fx-modele', eyebrow: 'COPIE MODÈLE', title: 'La rédaction parfaite', tag: 'Puisque, donc, d’où : comme au Bac.',
      bullets: ['Rédigée pas à pas', 'Calculs vérifiés', 'Pour apprendre à bien rédiger'],
      say: 'Pour chaque question, Brio te montre la copie modèle : une rédaction bien structurée, avec puisque, donc, d’où, et des calculs vérifiés.' },
    { id: 'vidcopie', type: 'fx-vidcopie', short: 1, eyebrow: 'LA VIDÉO DE TA COPIE', title: 'Ton prof t’explique ta copie', tag: 'Exercice par exercice, question par question.',
      bullets: ['Ta copie à l’écran, agrandie', 'Les erreurs entourées en direct', 'Voix naturelle et sous-titres'],
      say: 'Et le plus fort : Brio fabrique la vidéo de ta propre copie. Exercice par exercice, question par question, ta copie s’affiche, et chaque erreur est entourée au moment où la voix l’explique. Comme un prof, rien que pour toi.',
      sayShort: 'Puis il te fait la vidéo de ta propre copie, question par question, comme un prof.' },
    { id: 'lecon', type: 'fx-lesson', eyebrow: 'LEÇONS EN VIDÉO', title: 'Chaque leçon s’anime, en HD', tag: 'Courbes tracées, formules écrites, voix naturelle.',
      bullets: ['Vidéos 1080p fluides', 'Sous-titres synchronisés', 'Format vertical pour ton téléphone'],
      say: 'Chaque leçon peut aussi devenir une vidéo animée en haute définition : les courbes se tracent, les formules s’écrivent, avec une voix naturelle et des sous-titres synchronisés.' },
    { id: 'classe', type: 'fx-classe', short: 1, eyebrow: 'CLASSE EN LIGNE', title: 'Le cours en direct, qualité studio', tag: 'Caméra, partage d’écran, enregistrement.',
      bullets: ['Anti-bruit par intelligence artificielle', 'Partage d’écran net, jusqu’en 1440p', 'Séances enregistrées en 1080p'],
      say: 'Les professeurs ouvrent leur classe en ligne. Le son est nettoyé par une intelligence artificielle anti-bruit, la voix du prof passe toujours en priorité, le partage d’écran est net, et chaque séance peut être enregistrée en haute définition.',
      sayShort: 'En classe en ligne : son anti-bruit, écran partagé net, séances enregistrées en HD.' },
    { id: 'rang', type: 'fx-rank', short: 1, eyebrow: 'CONTRÔLES DE CLASSE', title: 'Le même sujet pour toute la classe', tag: 'Notes vérifiées, classement en direct.',
      bullets: ['Notes vérifiées par le serveur', 'Classement et podium', 'Statistiques pour le professeur'],
      say: 'Le prof donne un contrôle : toute la classe compose le même sujet inédit. Les notes sont vérifiées par le serveur de Brio, impossibles à truquer, et le classement s’affiche avec le podium.',
      sayShort: 'Et des contrôles de classe, notés et vérifiés, avec le classement.' },
    { id: 'defis', type: 'phone', img: 'promo/defi.jpg', eyebrow: 'QCM & DÉFIS', title: 'Défie tes amis', tag: 'Mêmes questions, score et temps comparés.',
      bullets: ['Mêmes questions pour ton ami', 'Envoi direct sur WhatsApp', 'Score et temps comparés'],
      say: 'Entre deux révisions, défie tes amis sur WhatsApp : mêmes questions, et que le meilleur gagne !' },
    { id: 'flamme', type: 'fx-flame', eyebrow: 'TA SÉRIE', title: 'Allume ta flamme', tag: 'Chaque jour de travail compte.',
      bullets: ['Un jour révisé = une flamme', 'Gels de série et paliers', 'Des rappels au bon moment'],
      say: 'Chaque jour de travail allume ta flamme, et Brio te rappelle de ne pas casser la série.' },
    { id: 'echecs', type: 'fx-chess', eyebrow: 'ACADÉMIE D’ÉCHECS', title: 'Muscle ton cerveau', tag: '40 niveaux, de zéro au grand maître.',
      bullets: ['Près de 1 500 problèmes prouvés', 'Classement comme sur lichess', 'Problème du jour à partager'],
      say: 'Et pour muscler ton cerveau, une académie d’échecs complète, jusqu’au niveau grand maître.' },
    { id: 'premium', type: 'phone', img: 'promo/premium.jpg', eyebrow: 'PREMIUM', title: 'Passe à la vitesse supérieure', tag: 'Une IA encore plus puissante.',
      bullets: ['Messages illimités', 'Voix Studio', 'Échecs et éditeur de code'],
      say: 'Avec Premium : une intelligence encore plus puissante, la voix studio, et aucune limite.' },
    { id: 'outro', type: 'outro', short: 1, title: 'Révise mieux, chaque jour.', tag: '',
      say: 'Brio. Révise mieux, chaque jour. Rejoins-nous dès maintenant !', sayShort: 'Brio. Révise mieux, chaque jour.' }
  ];
  function promoHost() { try { var h = location.host; if (h && !/^(localhost|127\.|\[::1\])/.test(h)) return h; } catch (e) {} return 'plan-de-bataille1.pages.dev'; }
  /* ===================================================================
     PUB v213 — animations des nouveautés (dessinées sur le canevas)
  =================================================================== */
  var INK = '#22348a', RED = '#d92d2d', GRN = '#1f9d55', AMB = '#d97a00';
  function pf(st, a, b) { var e = Math.max(1.2, (st.voiceEnd || st.dur || 6)); return clamp((st.t - a * e) / Math.max(.2, (b - a) * e), 0, 1); }
  function paper(ctx, x, y, w, h, tilt) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt || 0); ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#f7f4ec'; rr(ctx, 0, 0, w, h, 14); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(80,110,170,.16)'; ctx.lineWidth = 1; for (var yy = 46; yy < h - 10; yy += Math.max(26, h / 16)) { ctx.beginPath(); ctx.moveTo(16, yy); ctx.lineTo(w - 16, yy); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,80,80,.25)'; ctx.beginPath(); ctx.moveTo(54, 10); ctx.lineTo(54, h - 10); ctx.stroke(); }
  function hand(ctx, t, x, y, fs, col) { ctx.fillStyle = col || INK; ctx.font = 'italic 500 ' + Math.round(fs) + 'px ' + SERIF; ctx.fillText(t, x, y); }
  function chip(ctx, x, y, txt, bg, fg, fs) { ctx.font = '800 ' + (fs || 18) + 'px ' + SANS; var w = ctx.measureText(txt).width + 26, h = (fs || 18) * 1.9; ctx.fillStyle = bg; rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + (fs || 18) * .36); return w; }
  function tickMark(ctx, x, y, s, p, col) { ctx.save(); ctx.strokeStyle = col || GRN; ctx.lineWidth = Math.max(3, s * .16); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s * .5, y);
    var a = Math.min(1, p * 2); ctx.lineTo(x - s * .5 + s * .35 * a, y + s * .35 * a); if (p > .5) { var b2 = (p - .5) * 2; ctx.lineTo(x - s * .15 + s * .75 * b2, y + s * .35 - s * .8 * b2); } ctx.stroke(); ctx.restore(); }

  /* 1. tous les onglets de l'appli, qui s'allument un par un */
  var TABS = [['📚', 'Cours', '48 chapitres', '#5b4bd6'], ['✅', 'QCM', '800+ questions', '#1f9d55'], ['🃏', 'Cartes', 'mémoire', '#0e8fb8'], ['🧮', 'Outils', 'calculs, courbes', '#8a5cf6'],
    ['📈', 'Progrès', 'tes statistiques', '#e0a100'], ['📝', 'Examens', 'régional + inédits', '#d64545'], ['♞', 'Échecs', '40 niveaux', '#3b3355'], ['⟨/⟩', 'Code', 'éditeur', '#1b6b8f'],
    ['🏫', 'Classe', 'cours en direct', '#c2410c'], ['📖', 'Coran', 'Sourate Yusuf', '#0f766e'], ['★', 'Premium', 'IA puissante', '#b8860b'], ['✦', 'Créations', 'tes pages', '#7c3aed']];
  function fxTabs(ctx, b, st) {
    var cols = 3, rows = 4, g = 14, tw = (b.w - g * (cols - 1)) / cols, th = Math.min((b.h - g * (rows - 1)) / rows, tw * .86), y0 = b.y + (b.h - (th * rows + g * (rows - 1))) / 2, last = -1;
    TABS.forEach(function (T, k) { var p0 = pf(st, .05 + k * .072, .05 + k * .072 + .1); if (p0 <= 0) return; var a = back(p0); last = k;
      var c = k % cols, r = Math.floor(k / cols), x = b.x + c * (tw + g), y = y0 + r * (th + g);
      ctx.save(); ctx.translate(x + tw / 2, y + th / 2); ctx.scale(a, a); ctx.globalAlpha = clamp(a, 0, 1);
      var gr = ctx.createLinearGradient(-tw / 2, -th / 2, tw / 2, th / 2); gr.addColorStop(0, T[3]); gr.addColorStop(1, 'rgba(20,14,40,.9)'); ctx.fillStyle = gr; rr(ctx, -tw / 2, -th / 2, tw, th, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; rr(ctx, -tw / 2, -th / 2, tw, th, 18); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(th * .32) + 'px ' + SANS; ctx.fillText(T[0], 0, -th * .06);
      ctx.font = '800 ' + Math.round(Math.min(26, th * .17)) + 'px ' + SANS; ctx.fillText(T[1], 0, th * .24);
      ctx.font = '600 ' + Math.round(Math.min(17, th * .115)) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText(T[2], 0, th * .39); ctx.restore(); });
    if (last >= 0) { var c2 = last % cols, r2 = Math.floor(last / cols), gx = b.x + c2 * (tw + g) + tw / 2, gy = y0 + r2 * (th + g) + th / 2, pu = .5 + .5 * Math.sin(st.time * 6);
      ctx.save(); ctx.strokeStyle = 'rgba(255,211,107,' + (.5 + .4 * pu) + ')'; ctx.lineWidth = 3; rr(ctx, gx - tw / 2 - 4, gy - th / 2 - 4, tw + 8, th + 8, 21); ctx.stroke(); ctx.restore(); }
  }

  /* 2. sujet inédit : les données « tournent » puis se fixent, la figure se trace, le chrono défile */
  function fxInedit(ctx, b, st) {
    var w = Math.min(b.w, b.h * .86), h = Math.min(b.h - 30, w * 1.18), x = b.x + (b.w - w) / 2, y = b.y + 30 + (b.h - 30 - h) / 2, fs = w * .037;
    paper(ctx, x, y, w, h, -.015);
    ctx.textAlign = 'left'; ctx.fillStyle = '#2a2350'; ctx.font = '800 ' + Math.round(fs * 1.15) + 'px ' + SANS; ctx.fillText('Sujet inédit — Physique-Chimie', 70, 40);
    ctx.font = '600 ' + Math.round(fs * .8) + 'px ' + SANS; ctx.fillStyle = '#6b6880'; ctx.fillText('Durée : 2 h · Barème : /20 · Calculatrice autorisée', 70, 40 + fs * 1.3);
    var roll = pf(st, .02, .38), seed = Math.floor(st.time * 14), R = function (a, v, dec) { return roll < 1 ? (a[(seed + v) % a.length]) : dec; };
    var L = ['Exercice 1 — Énergie cinétique (7 pts)', 'Un solide de masse m = ' + R(['0,2', '0,8', '1,5', '0,4', '2,0'], 1, '0,5') + ' kg glisse sur', 'un plan incliné AB = ' + R(['1,6', '3,2', '2,8', '1,2'], 2, '2,4') + ' m, d’angle α = ' + R(['20', '45', '15', '35'], 3, '30') + '°.', '1) Calculer sa vitesse v_B en B.', '2) En déduire la force f sur BC.'];
    L.forEach(function (l, i) { ctx.fillStyle = i ? '#2a2350' : '#5b4bd6'; ctx.font = (i ? '500 ' : '800 ') + Math.round(fs) + 'px ' + SANS; ctx.fillText(l.replace('v_B', 'vʙ'), 70, 40 + fs * (3.4 + i * 1.65)); });
    /* figure : plan incliné tracé à la règle */
    var fp = easeIO(pf(st, .25, .7)), fx0 = 80, fy0 = h * .86, fw = w - 160, fh = fw * Math.tan(30 * Math.PI / 180) * .75;
    ctx.save(); ctx.strokeStyle = '#2a2350'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.lineTo(fx0 + fw * Math.min(1, fp * 3), fy0); ctx.stroke();
    if (fp > .33) { var q = Math.min(1, (fp - .33) * 3); ctx.beginPath(); ctx.moveTo(fx0 + fw, fy0); ctx.lineTo(fx0 + fw - fw * q, fy0 - fh * q); ctx.stroke(); }
    if (fp > .66) { var q2 = Math.min(1, (fp - .66) * 3); ctx.globalAlpha = q2; ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.lineTo(fx0, fy0 - fh); ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = RED; ctx.beginPath(); ctx.arc(fx0 + fw, fy0, 54, Math.PI, Math.PI + Math.atan2(fh, fw), false); ctx.stroke(); ctx.fillStyle = RED; ctx.font = 'italic 700 ' + Math.round(fs * 1.1) + 'px ' + SERIF; ctx.fillText('α', fx0 + fw - 84, fy0 - 12);
      var bx = fx0 + fw * .35, by = fy0 - fh * .65, an = Math.atan2(fh, fw); ctx.save(); ctx.translate(bx, by); ctx.rotate(an); ctx.fillStyle = '#5b4bd6'; ctx.fillRect(-22, -36, 44, 36); ctx.restore();
      ctx.fillStyle = '#2a2350'; ctx.font = '800 ' + Math.round(fs) + 'px ' + SANS; ctx.fillText('A', fx0 - 26, fy0 - fh - 4); ctx.fillText('B', fx0 + fw + 8, fy0 + 6); }
    ctx.restore(); ctx.restore();
    /* chrono + tampon INÉDIT */
    var sec = 7200 - Math.floor(st.t * 7), cs = String(Math.floor(sec / 3600)).padStart(2, '0') + ':' + String(Math.floor(sec % 3600 / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    ctx.save(); ctx.globalAlpha = ease(pf(st, .1, .2)); chip(ctx, x + w - 80, y - 8, '⏱ ' + cs, '#2a1858', '#ffd36b', 18); ctx.restore();
    var sa = back(pf(st, .62, .78)); if (sa > 0) { ctx.save(); ctx.translate(b.x + b.w * .74, b.y + b.h * .5); ctx.rotate(-.22); ctx.scale(sa * 1.0, sa * 1.0); ctx.globalAlpha = clamp(sa, 0, 1) * .92;
      ctx.strokeStyle = RED; ctx.lineWidth = 5; rr(ctx, -110, -38, 220, 76, 12); ctx.stroke(); ctx.fillStyle = RED; ctx.font = '900 40px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('INÉDIT', 0, 14); ctx.restore(); }
  }

  /* 3. la copie photographiée : lecture (balayage), erreurs entourées, notes dans la marge, note finale */
  function copySheet(ctx, b, st, cfg) {
    var w = Math.min(b.w, b.h * .8), h = Math.min(b.h, w * 1.25), x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2, fs = w * .052, lh = fs * 2.05;
    paper(ctx, x, y, w, h, .012);
    var lines = ['Exercice 1', '1) ½ m v² − 0 = m g AB sin α', '    v = √(2 g AB sin α) = 4,9', '2) 0 − ½ m v² = f × BC', '    f = m v² / (2 BC) = 2', '3) P = m g = 5'];
    ctx.textAlign = 'left'; lines.forEach(function (l, i) { hand(ctx, l, 70, 56 + i * lh, i ? fs : fs * 1.05); });
    ctx.restore();
    var L = function (i) { return y + 56 + i * lh - fs * .35; }, cx = x + w * .46;
    if (cfg.scan) { var sp = pf(st, 0, .28); if (sp < 1) { var sy = y + h * sp; ctx.save(); var gg = ctx.createLinearGradient(0, sy - 40, 0, sy + 4); gg.addColorStop(0, 'rgba(124,92,255,0)'); gg.addColorStop(1, 'rgba(124,92,255,.45)'); ctx.fillStyle = gg; ctx.fillRect(x, sy - 40, w, 44); ctx.fillStyle = '#7c5cff'; ctx.fillRect(x, sy, w, 3); ctx.restore();
        ctx.save(); chip(ctx, x + w / 2, y - 14, '🔍 Lecture de ta copie…', '#2a1858', '#fff', 17); ctx.restore(); } }
    var M = cfg.marks || [], lastNy = -1e9;
    M.forEach(function (m, k) { var p = pf(st, m.at, m.at + .12); if (p <= 0) return; var my = L(m.line), col = m.ok ? GRN : m.kind === 'note' ? AMB : RED;
      if (m.ok) tickMark(ctx, x + w - 24, my + 6, 28, p, col); else handCircle(ctx, cx, my, w * .4, lh * .48, p, col, k * 2.1);
      if (m.note && cfg.notes) { ctx.save(); ctx.globalAlpha = ease((p - .5) * 2); var nx = x + w + 22, ny = Math.max(my - 8, lastNy + 64); lastNy = ny;
        ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.font = 'italic 700 ' + Math.round(Math.min(22, Math.max(17, fs * .9))) + 'px ' + SANS; ctx.beginPath(); ctx.moveTo(x + w - 4, my); ctx.lineTo(nx - 6, ny - 6); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillText(m.note, nx, ny); if (m.exp) { ctx.fillStyle = '#86e3ad'; ctx.font = '800 ' + Math.round(Math.min(21, Math.max(16, fs * .85))) + 'px ' + SANS; ctx.fillText('→ ' + m.exp, nx, ny + 26); } ctx.restore(); } });
    if (cfg.score) { var sp2 = pf(st, cfg.score.at, cfg.score.at + .12); if (sp2 > 0) { var sx = x + w * .8, sy2 = y + 44; handCircle(ctx, sx, sy2, 74, 40, sp2, RED, 7); ctx.save(); ctx.globalAlpha = ease(sp2 * 1.5); ctx.fillStyle = RED; ctx.font = 'italic 800 ' + Math.round(fs * 1.25) + 'px ' + SERIF; ctx.textAlign = 'center'; ctx.fillText(cfg.score.t, sx, sy2 + fs * .42); ctx.restore(); } }
    return { x: x, y: y, w: w, h: h };
  }
  function fxCopie(ctx, b, st) {
    var vert = st.vert, bb = vert ? { x: b.x + 40, y: b.y + 10, w: b.w - 80, h: b.h - 120 } : { x: b.x - 10, y: b.y + 20, w: b.w * .6, h: b.h - 40 };
    var r = copySheet(ctx, bb, st, { scan: true, notes: !vert, marks: [{ line: 1, ok: true, at: .32 }, { line: 3, at: .5, note: 'travail résistant', exp: '−f × BC' }, { line: 4, at: .66, kind: 'note', note: 'unité oubliée', exp: 'f = 2 N' }], score: { at: .82, t: '14,5/20' } });
    if (vert) { var a = ease(pf(st, .55, .7)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '800 26px ' + SANS; ctx.fillText('✗ travail résistant  →  −f × BC', b.x + b.w / 2, r.y + r.h + 46); ctx.restore(); } }
  }
  /* 4. barème par étapes : chaque ligne se remplit */
  function fxBareme(ctx, b, st) {
    var R = [['Méthode / loi utilisée', 1, 1], ['Calcul', .75, 1], ['Unité', 0, .5], ['Conclusion', .5, .5]], w = Math.min(b.w, 560), x = b.x + (b.w - w) / 2, rh = Math.min(96, b.h / 6.2), y = b.y + (b.h - rh * 5.6) / 2;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.06)'; rr(ctx, x - 20, y - 24, w + 40, rh * 5.6 + 30, 24); ctx.fill(); ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd36b'; ctx.font = '800 22px ' + SANS; ctx.fillText('Question 2 · Calculer f', x, y + 8);
    var tot = 0; R.forEach(function (r, k) { var a = ease(pf(st, .12 + k * .16, .24 + k * .16)); if (a <= 0) return; var yy = y + 40 + k * rh, fill = r[1] / r[2], col = fill >= 1 ? '#22c55e' : fill > 0 ? '#f5a524' : '#ef4444';
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, x, yy, w, rh - 14, 14); ctx.fill(); ctx.fillStyle = col; rr(ctx, x, yy, 6, rh - 14, 3); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(rh * .24) + 'px ' + SANS; ctx.fillText((fill >= 1 ? '✓ ' : fill > 0 ? '◐ ' : '✗ ') + r[0], x + 22, yy + rh * .36);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, x + 22, yy + rh * .52, w - 170, 12, 6); ctx.fill(); ctx.fillStyle = col; rr(ctx, x + 22, yy + rh * .52, Math.max(6, (w - 170) * fill * a), 12, 6); ctx.fill();
      ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.font = '800 ' + Math.round(rh * .28) + 'px ' + SANS; ctx.fillText(String(r[1]).replace('.', ',') + ' / ' + String(r[2]).replace('.', ','), x + w - 18, yy + rh * .5); ctx.textAlign = 'left'; ctx.restore(); tot += r[1] * a; });
    var ta = ease(pf(st, .78, .9)); if (ta > 0) { ctx.save(); ctx.globalAlpha = ta; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(rh * .5) + 'px ' + SANS; ctx.fillText('= ' + String(Math.round(tot * 4) / 4).replace('.', ',') + ' / 3', x + w / 2, y + 40 + 4 * rh + rh * .55); ctx.restore(); }
  }
  /* 5. copie modèle : rédaction tapée, mots de liaison surlignés */
  function fxModele(ctx, b, st) {
    var w = Math.min(b.w, b.h * .95), h = Math.min(b.h, w * 1.0), x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2, fs = Math.min(25, w * .045);
    paper(ctx, x, y, w, h, 0); ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = '#5b4bd6'; ctx.font = '800 ' + Math.round(fs * 1.05) + 'px ' + SANS; ctx.fillText('📝 Copie modèle — question 2', x + 70, y + 44);
    var S = [['Puisque', ' le repère est orthonormé,'], ['donc', ' AB · AC = 3×1 + 1×4 = 7.'], ['Or', ' AB = √10 et AC = √17,'], ['d’où', ' cos(BÂC) = 7 / (√10 × √17).'], ['Alors', ' BÂC ≈ 57,5°.']];
    var tot = S.reduce(function (a, s) { return a + s[0].length + s[1].length; }, 0), shown = Math.floor(tot * pf(st, .08, .85)), used = 0;
    S.forEach(function (s, i) { var yy = y + 100 + i * fs * 2.1, all = s[0] + s[1], n = Math.max(0, Math.min(all.length, shown - used)); used += all.length; if (!n) return;
      ctx.font = '800 ' + Math.round(fs) + 'px ' + SANS; var kw = ctx.measureText(s[0]).width; var hk = Math.min(1, n / s[0].length);
      ctx.fillStyle = 'rgba(255,200,60,.45)'; rr(ctx, x + 66, yy - fs * .95, (kw + 8) * hk, fs * 1.3, 6); ctx.fill();
      ctx.fillStyle = '#7a4b00'; ctx.fillText(s[0].slice(0, n), x + 70, yy); if (n > s[0].length) { ctx.font = '500 ' + Math.round(fs) + 'px ' + SANS; ctx.fillStyle = '#2a2350'; ctx.fillText(s[1].slice(0, n - s[0].length), x + 70 + kw, yy); } });
    var va = back(pf(st, .86, .96)); if (va > 0) { ctx.save(); ctx.translate(x + w - 120, y + h - 44); ctx.scale(va, va); chip(ctx, 0, 0, '✓ calculs vérifiés', '#dcfce7', '#166534', 18); ctx.restore(); }
  }
  /* 6. la vidéo de TA copie : lecteur vidéo, copie agrandie, cercle tracé pendant la voix, sous-titre */
  function fxVidCopie(ctx, b, st) {
    var w = b.w, h = w * 9 / 16; if (h > b.h * .9) { h = b.h * .9; w = h * 16 / 9; } var x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = '#0d2a1f'; rr(ctx, x, y, w, h, 16); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip(); var gg = ctx.createLinearGradient(x, y, x + w, y + h); gg.addColorStop(0, '#0f3b2a'); gg.addColorStop(1, '#1a6b45'); ctx.fillStyle = gg; ctx.fillRect(x, y, w, h);
    var k = w / 640; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd36b'; ctx.font = '800 ' + Math.round(13 * k) + 'px ' + SANS; ctx.fillText('✦ Brio', x + 22 * k, y + 28 * k);
    ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(26 * k) + 'px ' + SANS; ctx.fillText('Question 1.2', x + 22 * k, y + 74 * k);
    ctx.font = '700 ' + Math.round(17 * k) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.9)'; ['Note : 2,5 / 5', '✓ Méthode', '✗ Calcul', '✗ Unité'].forEach(function (l, i) { ctx.fillText(l, x + 24 * k, y + (112 + i * 34) * k); });
    var px = x + 250 * k, py = y + 50 * k, pw = 365 * k, ph = 230 * k; ctx.fillStyle = '#f4f1e8'; rr(ctx, px, py, pw, ph, 10 * k); ctx.fill();
    ctx.strokeStyle = 'rgba(80,110,170,.2)'; for (var yy = py + 30 * k; yy < py + ph; yy += 30 * k) { ctx.beginPath(); ctx.moveTo(px + 8, yy); ctx.lineTo(px + pw - 8, yy); ctx.stroke(); }
    hand(ctx, '2) 0 − ½ m v² = f × BC', px + 20 * k, py + 70 * k, 23 * k); hand(ctx, '    f = m v² / (2 BC) = 2', px + 20 * k, py + 130 * k, 23 * k); hand(ctx, '3) P = m g = 5', px + 20 * k, py + 190 * k, 23 * k);
    var c1 = pf(st, .3, .45), c2 = pf(st, .55, .7); if (c1 > 0) handCircle(ctx, px + pw * .48, py + 64 * k, pw * .45, 24 * k, c1, RED, 1.3); if (c2 > 0) handCircle(ctx, px + pw * .42, py + 124 * k, pw * .4, 22 * k, c2, AMB, 3.1);
    if (c1 > 0) { ctx.save(); ctx.globalAlpha = ease(c1); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(px + pw * .9, py + 40 * k, 11 * k, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(13 * k) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('1', px + pw * .9, py + 45 * k); ctx.restore(); }
    var sub = c2 > 0 ? 'Attention, ici : unité oubliée. Il fallait écrire f = 2 N.' : c1 > 0 ? 'Regarde ici : le travail de f est résistant, donc négatif.' : 'Question 2. On te demandait : calculer f.';
    ctx.font = '700 ' + Math.round(17 * k) + 'px ' + SANS; var sw = Math.min(w - 30 * k, ctx.measureText(sub).width + 30 * k); ctx.fillStyle = 'rgba(10,10,20,.8)'; rr(ctx, x + (w - sw) / 2, y + h - 80 * k, sw, 38 * k, 8 * k); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.fillText(sub, x + w / 2, y + h - 55 * k);
    var pr = clamp(st.t / Math.max(2, st.dur), 0, 1); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + 20 * k, y + h - 22 * k, w - 40 * k, 5 * k); ctx.fillStyle = '#86e3ad'; ctx.fillRect(x + 20 * k, y + h - 22 * k, (w - 40 * k) * (.32 + pr * .3), 5 * k);
    ctx.restore();
    var la = back(pf(st, .05, .18)); if (la > 0) { ctx.save(); ctx.translate(x + w - 70, y - 4); ctx.scale(la, la); chip(ctx, 0, 0, '🎬 Ta copie', '#ffd36b', '#2a1858', 18); ctx.restore(); }
  }
  /* 7. classe en ligne : écran partagé net, vignettes, anti-bruit, REC 1080p */
  function fxClasse(ctx, b, st) {
    var g = 12, big = { x: b.x, y: b.y, w: b.w, h: b.h * .56 }, sm = (b.w - 2 * g) / 3, sy = big.y + big.h + g, sh = Math.min(sm * .72, b.h * .25);
    ctx.save(); ctx.fillStyle = '#10131f'; rr(ctx, big.x, big.y, big.w, big.h, 16); ctx.fill(); rr(ctx, big.x, big.y, big.w, big.h, 16); ctx.clip();
    /* écran partagé : courbe tracée nette sur un repère */
    var ox = big.x + big.w * .12, oy = big.y + big.h * .82, sx = big.w * .8, syy = big.h * .64; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
    for (var i = 0; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(ox + sx * i / 10, oy); ctx.lineTo(ox + sx * i / 10, oy - syy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ox, oy - syy * i / 10); ctx.lineTo(ox + sx, oy - syy * i / 10); ctx.stroke(); }
    ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3.5; ctx.beginPath(); var dp = easeIO(pf(st, .05, .6));
    for (var j = 0; j <= 120 * dp; j++) { var u = j / 120, xx = -2.2 + 4.4 * u, yv = (xx * xx * xx - 3 * xx) / 5; var X = ox + sx * u, Y = oy - syy * (.5 + yv * .45); if (j) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'italic 700 22px ' + SERIF; ctx.textAlign = 'left'; ctx.fillText('f(x) = x³ − 3x', ox + 10, big.y + 34);
    ctx.restore();
    chip(ctx, big.x + 112, big.y + big.h - 24, '🖥️ Écran du prof · 1440p', 'rgba(0,0,0,.6)', '#fff', 15);
    var on = Math.floor(st.time * 1.6) % 2; ctx.save(); ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, big.x + big.w - 150, big.y + 12, 138, 34, 17); ctx.fill(); ctx.fillStyle = on ? '#ff4d4d' : '#922'; ctx.beginPath(); ctx.arc(big.x + big.w - 130, big.y + 29, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 15px ' + SANS; ctx.fillText('REC 1080p', big.x + big.w - 116, big.y + 34); ctx.restore();
    var P = [['Prof. Alaoui', '#7c5cff', 1], ['Yasmine', '#0e8fb8', 0], ['Amine', '#c2410c', 0]];
    P.forEach(function (p, k) { var x = b.x + k * (sm + g), a = ease(pf(st, .15 + k * .08, .25 + k * .08)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1a1d2e'; rr(ctx, x, sy, sm, sh, 14); ctx.fill();
      var talk = p[2] && Math.sin(st.time * 9) > -.2, lvl = p[2] ? .6 + .4 * Math.abs(Math.sin(st.time * 7)) : .15; ctx.strokeStyle = 'rgba(134,227,173,' + (talk ? .9 : .2) + ')'; ctx.lineWidth = 3 + lvl * 4; ctx.beginPath(); ctx.arc(x + sm / 2, sy + sh * .42, sh * .24 + lvl * 4, 0, 7); ctx.stroke();
      ctx.fillStyle = p[1]; ctx.beginPath(); ctx.arc(x + sm / 2, sy + sh * .42, sh * .24, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '800 ' + Math.round(sh * .22) + 'px ' + SANS; ctx.fillText(p[0].replace('Prof. ', '')[0], x + sm / 2, sy + sh * .5);
      ctx.font = '700 ' + Math.round(Math.min(16, sh * .14)) + 'px ' + SANS; ctx.fillText((p[2] ? '🎙️ ' : '') + p[0], x + sm / 2, sy + sh * .9); ctx.restore(); });
    /* anti-bruit : signal brouillé → voix propre */
    var wy = sy + sh + g + 6, wh = b.y + b.h - wy; if (wh > 50) { var cl = ease(pf(st, .45, .7)); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.06)'; rr(ctx, b.x, wy, b.w, wh, 14); ctx.fill();
      ctx.strokeStyle = cl > .5 ? '#86e3ad' : '#ef8b8b'; ctx.lineWidth = 2.5; ctx.beginPath(); for (var q = 0; q <= 200; q++) { var xx2 = b.x + 150 + (b.w - 170) * q / 200, tt = q / 200 * 12 + st.time * 4, voice = Math.sin(tt * 2.1) * Math.sin(tt * .35) * .8, noise = (Math.sin(q * 12.9898 + st.time * 40) * 43758.5453 % 1) * 1.4;
        var v = voice + noise * (1 - cl), Y2 = wy + wh / 2 - v * wh * .3; if (q) ctx.lineTo(xx2, Y2); else ctx.moveTo(xx2, Y2); } ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '800 16px ' + SANS; ctx.fillText(cl > .5 ? '✓ Anti-bruit IA' : 'Bruit de fond…', b.x + 14, wy + wh / 2 + 6); ctx.restore(); }
  }
  /* 8. contrôle de classe : podium + classement vérifié */
  function fxRank(ctx, b, st) {
    var vert = st.vert, pw = Math.min(150, b.w / 3.6), base = b.y + b.h * (vert ? .5 : .52), cx = b.x + b.w / 2, H = [b.h * .24, b.h * .32, b.h * .18], N = [['Salma', '17,5'], ['Yasmine', '19'], ['Amine', '16,25']], C = ['#9aa4b2', '#d4a017', '#c07a3a'], M = ['🥈', '🥇', '🥉'];
    [0, 1, 2].forEach(function (i) { var a = back(pf(st, .1 + [1, 0, 2][i] * .1, .25 + [1, 0, 2][i] * .1)); if (a <= 0) return; var x = cx + (i - 1) * (pw + 14) - pw / 2, h = H[i] * clamp(a, 0, 1.08);
      ctx.save(); ctx.fillStyle = C[i]; rr(ctx, x, base - h, pw, h, 12); ctx.fill(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(pw * .2) + 'px ' + SANS; ctx.fillText(N[i][1], x + pw / 2, base - h + pw * .3);
      ctx.font = '700 ' + Math.round(pw * .3) + 'px ' + SANS; ctx.fillText(M[i], x + pw / 2, base - h - pw * .38); ctx.font = '800 ' + Math.round(Math.min(20, pw * .13)) + 'px ' + SANS; ctx.fillText(N[i][0], x + pw / 2, base - h - pw * .1); ctx.restore(); });
    var T = [['1', 'Yasmine', '19/20'], ['2', 'Salma', '17,5/20'], ['3', 'Amine', '16,25/20'], ['4', 'Karim', '14/20']], tw = Math.min(b.w, 520), tx = cx - tw / 2, ty = base + 24, rh = Math.min(44, (b.y + b.h - ty) / 5);
    T.forEach(function (r, k) { var a = ease(pf(st, .45 + k * .07, .55 + k * .07)); if (a <= 0) return; var yy = ty + k * rh; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.1)'; rr(ctx, tx, yy, tw, rh - 6, 10); ctx.fill();
      ctx.textAlign = 'left'; ctx.fillStyle = '#ffd36b'; ctx.font = '800 ' + Math.round(rh * .42) + 'px ' + SANS; ctx.fillText(r[0], tx + 16, yy + rh * .56); ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(rh * .42) + 'px ' + SANS; ctx.fillText(r[1], tx + 52, yy + rh * .56);
      ctx.textAlign = 'right'; ctx.fillText(r[2] + '  🔒', tx + tw - 16, yy + rh * .56); ctx.restore(); });
    var va = back(pf(st, .74, .86)); if (va > 0) { ctx.save(); ctx.translate(cx, b.y + 18); ctx.scale(va, va); chip(ctx, 0, 0, '🔒 Notes vérifiées par le serveur', '#dcfce7', '#166534', 18); ctx.restore(); }
  }
  function promoScenes(cut) {
    return PROMO.filter(function (s) { return cut !== 'short' || s.short; }).map(function (s) {
      var say = cut === 'short' && s.sayShort ? s.sayShort : s.say, o = {}; for (var k in s) o[k] = s[k]; if (s.type === 'outro' && !o.tag) o.tag = promoHost();
      o.segs = splitSentences(say).map(function (x) { return { say: x }; });
      o.minDur = s.type.indexOf('fx-') === 0 ? (cut === 'short' ? 4.2 : 5.6) : (cut === 'short' ? 3.4 : 4.2);
      if (s.type === 'intro') o.minDur = 3.6; if (s.type === 'outro') o.minDur = 4.6;
      if (cut === 'short') o.bullets = (s.bullets || []).slice(0, 2);
      return o;
    });
  }

  function bgPromo(ctx, W, H, time) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#120d26'); g.addColorStop(.55, '#1c1442'); g.addColorStop(1, '#2a1858'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var o = [[W * (.15 + .05 * Math.sin(time * .3)), H * (.18 + .04 * Math.cos(time * .25)), Math.max(W, H) * .42, 'rgba(124,92,255,.22)'], [W * (.88 + .04 * Math.cos(time * .2)), H * (.85 + .04 * Math.sin(time * .28)), Math.max(W, H) * .5, 'rgba(255,120,40,.12)']];
    o.forEach(function (c) { var r = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], c[2]); r.addColorStop(0, c[3]); r.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); });
    for (var i = 0; i < 26; i++) { var px = (i * 137.5 % 100) / 100 * W, py = H - ((time * (10 + i % 7 * 4) + i * 83) % (H + 40)), a = .08 + (i % 5) * .03;
      ctx.fillStyle = 'rgba(255,220,150,' + a + ')'; ctx.beginPath(); ctx.arc(px, py, 1.5 + i % 3, 0, 7); ctx.fill(); }
  }
  function drawPromo(ctx, W, H, sc, st, assets) {
    var vert = st.vert; bgPromo(ctx, W, H, st.time);
    ctx.textAlign = 'left'; try { ctx.direction = 'ltr'; } catch (e) {}
    if (sc.type === 'intro' || sc.type === 'outro') { drawPromoTitle(ctx, W, H, sc, st); return; }
    ctx.font = '800 26px ' + SANS; ctx.fillStyle = '#ffd36b'; ctx.textAlign = vert ? 'center' : 'left'; ctx.fillText('✦ Brio', vert ? W / 2 : 64, vert ? 70 : 62);
    if (!vert) { var n = st.total, dg = 16, dx0 = W - 64 - (n - 1) * dg; for (var d = 0; d < n; d++) { ctx.fillStyle = d === st.idx ? '#ffd36b' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(dx0 + d * dg, 54, d === st.idx ? 6 : 4, 0, 7); ctx.fill(); } }
    var vis = vert ? { x: 40, y: 110, w: W - 80, h: 660 } : { x: W * .52, y: 86, w: W * .48 - 50, h: H - 130 };
    var txt = vert ? { x: 56, y: 806, w: W - 112, center: true } : { x: 78, y: 150, w: W * .44 - 60, center: false };
    var vin = ease(st.t / .7);
    ctx.save(); ctx.globalAlpha = vin; ctx.translate(0, (1 - vin) * 40);
    if (sc.type === 'phone') fxPhone(ctx, vis, st, assets && assets[sc.img]);
    else if (sc.type === 'fx-flame') fxFlame(ctx, vis, st);
    else if (sc.type === 'fx-notif') fxNotif(ctx, vis, st);
    else if (sc.type === 'fx-chess') fxChess(ctx, vis, st);
    else if (sc.type === 'fx-sync') fxSync(ctx, vis, st);
    else if (sc.type === 'fx-lesson') fxLesson(ctx, vis, st);
    else if (sc.type === 'fx-tabs') fxTabs(ctx, vis, st);
    else if (sc.type === 'fx-inedit') fxInedit(ctx, vis, st);
    else if (sc.type === 'fx-copie') fxCopie(ctx, vis, st);
    else if (sc.type === 'fx-bareme') fxBareme(ctx, vis, st);
    else if (sc.type === 'fx-modele') fxModele(ctx, vis, st);
    else if (sc.type === 'fx-vidcopie') fxVidCopie(ctx, vis, st);
    else if (sc.type === 'fx-classe') fxClasse(ctx, vis, st);
    else if (sc.type === 'fx-rank') fxRank(ctx, vis, st);
    ctx.restore();
    promoText(ctx, sc, st, txt, vert);
  }
  function promoText(ctx, sc, st, b, vert) {
    var x = b.center ? b.x + b.w / 2 : b.x, y = b.y; ctx.textAlign = b.center ? 'center' : 'left';
    var ea = ease((st.t - .1) / .5); ctx.save(); ctx.globalAlpha = ea; ctx.font = '800 18px ' + SANS; ctx.fillStyle = '#ffd36b';
    ctx.fillText('✦ ' + (sc.eyebrow || ''), x, y); ctx.restore(); y += 18;
    var ta = ease((st.t - .2) / .55), fs = vert ? 50 : 54; ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = '#fff'; ctx.font = '800 ' + fs + 'px ' + SERIF;
    var tl = wrap(ctx, sc.title, b.w); tl.forEach(function (l) { y += fs * 1.1; ctx.fillText(l, x + (b.center ? 0 : (1 - ta) * -24), y); }); ctx.restore(); y += 12;
    if (sc.tag) { var ga = ease((st.t - .4) / .5); ctx.save(); ctx.globalAlpha = ga; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '500 ' + (vert ? 27 : 26) + 'px ' + SANS;
      wrap(ctx, sc.tag, b.w).forEach(function (l) { y += 36; ctx.fillText(l, x, y); }); ctx.restore(); y += 16; }
    var bs = sc.bullets || [], vEnd = Math.max(1.5, (st.voiceEnd || st.dur) - .3);
    if (vert) {   /* téléphone : puces centrées sous le titre, les sous-titres restent en bas */
      bs.slice(0, y > 960 ? 2 : 3).forEach(function (t, k) { var at = .7 + (vEnd - .7) * (k / Math.max(1, bs.length)), a = ease((st.t - at) / .4); if (a <= 0.01) return;
        ctx.save(); ctx.globalAlpha = a; y += 46; ctx.font = '600 24px ' + SANS; var tw2 = ctx.measureText(t).width, x0 = b.x + b.w / 2 - (tw2 + 44) / 2;
        ctx.fillStyle = 'rgba(134,227,173,.16)'; rr(ctx, x0, y - 25, 32, 32, 10); ctx.fill(); ctx.textAlign = 'left'; ctx.fillStyle = '#86e3ad'; ctx.font = '800 21px ' + SANS; ctx.fillText('✓', x0 + 8, y - 2);
        ctx.fillStyle = '#fff'; ctx.font = '600 24px ' + SANS; ctx.fillText(t, x0 + 44, y - 1); ctx.restore(); });
      return; }
    bs.forEach(function (t, k) { var at = .7 + (vEnd - .7) * (k / Math.max(1, bs.length)), a = ease((st.t - at) / .4); if (a <= 0.01) return;
      ctx.save(); ctx.globalAlpha = a; y += 46; ctx.fillStyle = 'rgba(134,227,173,.16)'; rr(ctx, x, y - 26, 34, 34, 10); ctx.fill();
      ctx.fillStyle = '#86e3ad'; ctx.font = '800 22px ' + SANS; ctx.fillText('✓', x + 8, y - 2); ctx.fillStyle = '#fff'; ctx.font = '600 25px ' + SANS; ctx.fillText(t, x + 50 + (1 - a) * -16, y - 1); ctx.restore(); });
  }
  /* sous-titres de la pub : sous la colonne de texte en 16:9 (le visuel reste dégagé), en bas en 9:16 */
  function promoSubPos(W, H, st) { var sc = st.scenes && st.scenes[st.idx]; if (H > W) return sc && sc.type !== 'intro' && sc.type !== 'outro' ? { cx: W / 2, maxW: W - 90, bottom: H - 44, fs: 30 } : null; if (!sc || sc.type === 'intro' || sc.type === 'outro') return null; return { cx: 78 + (W * .44 - 60) / 2, maxW: W * .44 - 40, bottom: H - 56, fs: 26 }; }
  function drawPromoTitle(ctx, W, H, sc, st) {
    var vert = st.vert, cy = H * (vert ? .44 : .48), a = ease(st.t / .8); ctx.save(); ctx.textAlign = 'center';
    if (sc.type === 'intro') {
      var sp = back(clamp(st.t / 1, 0, 1)); ctx.save(); ctx.translate(W / 2, cy - (vert ? 190 : 140)); ctx.rotate((1 - sp) * -1.4); ctx.scale(sp, sp);
      var gl = ctx.createRadialGradient(0, 0, 0, 0, 0, 160); gl.addColorStop(0, 'rgba(255,211,107,.35)'); gl.addColorStop(1, 'rgba(255,211,107,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 160, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd36b'; ctx.font = '900 130px ' + SANS; ctx.fillText('✦', 0, 46); ctx.restore();
      ctx.globalAlpha = ease((st.t - .5) / .6); ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 120 : 120) + 'px ' + SERIF; ctx.fillText('Brio', W / 2, cy + 40);
      ctx.globalAlpha = ease((st.t - 1) / .6); ctx.font = '500 ' + (vert ? 32 : 32) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.85)';
      wrap(ctx, sc.tag, W - 120).forEach(function (l, i) { ctx.fillText(l, W / 2, cy + 110 + i * 42); });
    } else {
      drawFlame(ctx, W / 2, cy - (vert ? 230 : 175), vert ? 120 : 96, st.time, true);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffd36b'; ctx.font = '800 34px ' + SANS; ctx.fillText('✦ Brio', W / 2, cy - (vert ? 70 : 52));
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 62 : 64) + 'px ' + SERIF; var tl = wrap(ctx, sc.title, W - 120), y = cy + 22; tl.forEach(function (l) { ctx.fillText(l, W / 2, y); y += 70; });
      var pa = ease((st.t - .8) / .5), pulse = 1 + .03 * Math.sin(st.time * 5); ctx.globalAlpha = pa; ctx.font = '700 30px ' + SANS; var tw = ctx.measureText(sc.tag).width + 70;
      ctx.save(); ctx.translate(W / 2, y + 26); ctx.scale(pulse, pulse); ctx.fillStyle = '#ffd36b'; rr(ctx, -tw / 2, -32, tw, 64, 32); ctx.fill(); ctx.fillStyle = '#2a1858'; ctx.fillText(sc.tag, 0, 11); ctx.restore();
      ctx.globalAlpha = ease((st.t - 1.3) / .5); ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = '600 25px ' + SANS;
      ctx.fillText(vert ? '📝 Copies corrigées · 🎬 Vidéos · 🏫 Classe' : '📝 Copies corrigées · 🎬 Vidéo de ta copie · 🏫 Classe en ligne · ♞ Échecs', W / 2, y + (vert ? 120 : 104));
    }
    ctx.restore();
  }
  /* téléphone avec vraie page qui défile */
  function phoneFrame(ctx, cx, cy, h) { var w = h * .49, x = cx - w / 2, y = cy - h / 2;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#07070d'; rr(ctx, x - 9, y - 9, w + 18, h + 18, 46); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 2; rr(ctx, x - 9, y - 9, w + 18, h + 18, 46); ctx.stroke();
    return { x: x, y: y, w: w, h: h }; }
  function notch(ctx, s) { ctx.fillStyle = '#07070d'; rr(ctx, s.x + s.w / 2 - 44, s.y + 8, 88, 22, 11); ctx.fill(); }
  function fxPhone(ctx, b, st, img) {
    var h = Math.min(b.h, b.w * 1.7), s = phoneFrame(ctx, b.x + b.w / 2, b.y + b.h / 2, h);
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 36); ctx.clip(); ctx.fillStyle = '#f2f0ea'; ctx.fillRect(s.x, s.y, s.w, s.h);
    if (img && img.width) { var sc = s.w / img.width, dh = img.height * sc, max = Math.max(0, dh - s.h), p = easeIO(clamp((st.t - .8) / Math.max(1.5, st.dur - 1.6), 0, 1));
      try { ctx.drawImage(img, s.x, s.y - max * p, s.w, dh); } catch (e) {} }
    ctx.restore(); notch(ctx, s);
  }
  function fxFlame(ctx, b, st) {
    var vert = st.vert, cx = b.x + b.w / 2, cy = b.y + b.h * (vert ? .4 : .42), fs = Math.min(b.w, b.h) * (vert ? .42 : .4);
    var cp = st.flameFast ? ease((st.t - .12) / Math.max(.6, (st.dur || 1.8) * .62)) : ease((st.t - .9) / Math.max(1.5, (st.voiceEnd || st.dur) - 1.3)), n = Math.max(1, Math.round(1 + 29 * cp));   /* montage : 1 → 30 en ~1 s */
    var gk = st.flameFast ? cp : 1, gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, fs * (1.05 + .55 * gk)); gl.addColorStop(0, 'rgba(255,' + Math.round(150 - 30 * gk) + ',0,' + (.22 + .4 * gk).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,140,0,0)'); ctx.fillStyle = gl; ctx.fillRect(b.x, b.y, b.w, b.h);   /* lueur ambre qui grandit avec la série */
    var grow = back(clamp(st.t / .9, 0, 1)) * (st.flameFast ? .82 + .18 * cp : 1); ctx.save(); ctx.translate(cx, cy); ctx.scale(grow, grow); drawFlame(ctx, 0, -fs * .1, fs, st.time, true); ctx.restore();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(fs * .62) + 'px ' + SANS; ctx.fillText(String(n), cx, cy + fs * .95);
    ctx.font = '700 26px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(n === 1 ? 'jour de suite' : 'jours de suite', cx, cy + fs * .95 + 40);
    var J = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], dw = 54, x0 = cx - dw * 3, yy = cy + fs * .95 + 98, lit = Math.min(7, Math.floor(cp * 9));
    for (var i = 0; i < 7; i++) { var on = i < lit, px = x0 + i * dw; ctx.fillStyle = on ? '#FF8A00' : 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(px, yy, 19, 0, 7); ctx.fill();
      if (on) { ctx.save(); drawFlame(ctx, px, yy - 4, 18, st.time + i, true); ctx.restore(); } ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '800 15px ' + SANS; ctx.fillText(J[i], px, yy + 40); }
    var ra = back(clamp((st.t - (st.voiceEnd || st.dur) + .4) / .5, 0, 1));
    if (ra > 0) { ctx.save(); ctx.translate(cx, b.y + 36); ctx.scale(ra, ra); ctx.font = '800 22px ' + SANS; var lab = '🏆 Palier 30 jours  ·  ❄️ +1 gel de série', tw = ctx.measureText(lab).width + 40;
      ctx.fillStyle = '#FFE08A'; rr(ctx, -tw / 2, -24, tw, 46, 23); ctx.fill(); ctx.fillStyle = '#6B3B00'; ctx.fillText(lab, 0, 7); ctx.restore(); }
  }
  function fxNotif(ctx, b, st) {
    var h = Math.min(b.h, b.w * 1.7), s = phoneFrame(ctx, b.x + b.w / 2, b.y + b.h / 2, h);
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 36); ctx.clip();
    var g = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h); g.addColorStop(0, '#3b1d8f'); g.addColorStop(.6, '#b14cff'); g.addColorStop(1, '#ff8a3d'); ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '300 ' + Math.round(s.w * .26) + 'px ' + SANS; ctx.fillText('18:00', s.x + s.w / 2, s.y + s.h * .24);
    ctx.font = '600 ' + Math.round(s.w * .055) + 'px ' + SANS; ctx.fillText('mardi 3 décembre', s.x + s.w / 2, s.y + s.h * .24 + s.w * .1);
    var N = [{ at: .9, t: '🔥 Ta série de 12 jours est en danger', b: '10 minutes suffisent pour la garder. On révise ?' }, { at: 2.6, t: '♞ Problème d’échecs du jour', b: 'Un mat en 3 pour réveiller ton cerveau.' }];
    N.forEach(function (n, i) { var a = back(clamp((st.t - n.at) / .55, 0, 1)); if (a <= 0) return;
      var cw = s.w - 24, ch = s.w * .27, cx2 = s.x + 12, cyy = s.y + s.h * .36 + i * (ch + 12) - (1 - a) * 80;
      ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = 'rgba(255,255,255,.93)'; rr(ctx, cx2, cyy, cw, ch, 18); ctx.fill();
      var ic = s.w * .1; ctx.fillStyle = '#4b3fa7'; rr(ctx, cx2 + 12, cyy + 12, ic, ic, 9); ctx.fill(); ctx.fillStyle = '#ffd36b'; ctx.font = '900 ' + Math.round(ic * .6) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✦', cx2 + 12 + ic / 2, cyy + 12 + ic * .72);
      ctx.textAlign = 'left'; ctx.fillStyle = '#6b6577'; ctx.font = '700 ' + Math.round(s.w * .04) + 'px ' + SANS; ctx.fillText('BRIO · maintenant', cx2 + 20 + ic, cyy + 12 + ic * .4);
      ctx.fillStyle = '#211f2b'; ctx.font = '800 ' + Math.round(s.w * .046) + 'px ' + SANS; wrap(ctx, n.t, cw - 30).slice(0, 1).forEach(function (l) { ctx.fillText(l, cx2 + 14, cyy + ic + 34); });
      ctx.fillStyle = '#4a4656'; ctx.font = '500 ' + Math.round(s.w * .042) + 'px ' + SANS; wrap(ctx, n.b, cw - 30).slice(0, 2).forEach(function (l, j) { ctx.fillText(l, cx2 + 14, cyy + ic + 60 + j * s.w * .052); });
      ctx.restore(); });
    ctx.restore(); notch(ctx, s);
  }
  var GLY = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function fenBoard(f) { var B = {}, r = 7; f.split('/').forEach(function (row) { var c = 0; for (var i = 0; i < row.length; i++) { var ch = row[i]; if (/\d/.test(ch)) c += +ch; else { B['abcdefgh'[c] + (r + 1)] = ch; c++; } } r--; }); return B; }
  function fxChess(ctx, b, st) {
    var vert = st.vert, size = Math.min(b.w, b.h) * (vert ? .92 : .86), x0 = b.x + (b.w - size) / 2, y0 = b.y + (b.h - size) / 2 + (vert ? 10 : 18), q = size / 8;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 36; ctx.fillStyle = '#5d3a1a'; rr(ctx, x0 - 12, y0 - 12, size + 24, size + 24, 16); ctx.fill(); ctx.restore();
    var vEnd = Math.max(3, (st.voiceEnd || st.dur) - .2), n = CHESS.moves.length, t0 = .8, step = (vEnd - t0) / n, mi = Math.floor((st.t - t0) / step), mp = clamp(((st.t - t0) - mi * step) / Math.min(.55, step * .8), 0, 1);
    if (st.t < t0) { mi = -1; } if (mi >= n) { mi = n - 1; mp = 1; }
    var base = fenBoard(CHESS.fens[Math.max(0, mi)]), mv = mi >= 0 ? CHESS.moves[mi] : null;
    function sq(s) { return { x: x0 + 'abcdefgh'.indexOf(s[0]) * q, y: y0 + (8 - +s[1]) * q }; }
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? '#b58863' : '#f0d9b5'; ctx.fillRect(x0 + c * q, y0 + r * q, q, q); }
    if (mv && mp >= 1) { [mv.f, mv.t].forEach(function (s) { var p = sq(s); ctx.fillStyle = 'rgba(255,214,0,.42)'; ctx.fillRect(p.x, p.y, q, q); }); }
    var done = mi === n - 1 && mp >= 1;
    if (done) { var mk = sq(CHESS.mate), pulse = .5 + .5 * Math.sin(st.time * 6), rg = ctx.createRadialGradient(mk.x + q / 2, mk.y + q / 2, 0, mk.x + q / 2, mk.y + q / 2, q * .8);
      rg.addColorStop(0, 'rgba(255,40,40,' + (.75 + .2 * pulse) + ')'); rg.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = rg; ctx.fillRect(mk.x - q / 2, mk.y - q / 2, q * 2, q * 2); }
    function piece(ch, px, py) { var w = ch === ch.toUpperCase(); ctx.font = Math.round(q * .86) + 'px "DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols 2",' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = q * .06; ctx.strokeStyle = w ? '#1a1410' : '#000'; ctx.fillStyle = w ? '#fffdf6' : '#1d1a17'; var gch = GLY[ch.toLowerCase()];
      if (w) ctx.strokeText(gch, px, py + q * .04); ctx.fillText(gch, px, py + q * .04); ctx.textBaseline = 'alphabetic'; }
    var B2 = mv && mp < 1 ? fenBoard(CHESS.fens[mi]) : fenBoard(CHESS.fens[Math.max(0, mi + 1)]);
    if (mi < 0) B2 = fenBoard(CHESS.fens[0]);
    for (var s in B2) { if (mv && mp < 1 && s === mv.f) continue; var p0 = sq(s); piece(B2[s], p0.x + q / 2, p0.y + q / 2); }
    if (mv && mp < 1) { var a = sq(mv.f), bb = sq(mv.t), e = easeIO(mp); var pc = fenBoard(CHESS.fens[mi])[mv.f]; if (pc) piece(pc, a.x + (bb.x - a.x) * e + q / 2, a.y + (bb.y - a.y) * e + q / 2 - Math.sin(e * Math.PI) * q * .25); }
    if (done) { var ba = back(clamp((st.t - (t0 + n * step)) / .5, 0, 1)); ctx.save(); ctx.translate(x0 + size / 2, y0 + size / 2); ctx.scale(ba, ba);
      ctx.fillStyle = 'rgba(20,12,40,.88)'; rr(ctx, -170, -44, 340, 88, 20); ctx.fill(); ctx.textAlign = 'center'; ctx.fillStyle = '#ffd36b'; ctx.font = '900 36px ' + SANS; ctx.fillText('Échec et mat !', 0, 3); ctx.fillStyle = '#86e3ad'; ctx.font = '800 20px ' + SANS; ctx.fillText('Classement 1500 → 1527 ▲', 0, 32); ctx.restore(); }
  }
  function miniUI(ctx, x, y, w, h, st, flameN) {
    ctx.fillStyle = '#f2f0ea'; ctx.fillRect(x, y, w, h); var u = w / 20;
    ctx.fillStyle = '#4A3EA0'; rr(ctx, x + u, y + u, u * 1.8, u * 1.8, u * .4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(u * 1.2) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✦', x + u * 1.9, y + u * 2.3);
    ctx.fillStyle = 'rgba(255,138,0,.16)'; rr(ctx, x + w - u * 5.6, y + u * 1.05, u * 4.6, u * 1.7, u * .85); ctx.fill(); drawFlame(ctx, x + w - u * 4.5, y + u * 1.6, u * 1.1, st.time, true);
    ctx.fillStyle = '#E8590C'; ctx.font = '800 ' + Math.round(u * 1.1) + 'px ' + SANS; ctx.textAlign = 'left'; ctx.fillText(String(flameN), x + w - u * 3.5, y + u * 2.3);
    var cy = y + u * 4; ctx.fillStyle = '#7B2FF7'; rr(ctx, x + u, cy, w - 2 * u, h * .3, u * .8); ctx.fill(); drawFlame(ctx, x + u * 3, cy + h * .1, h * .1, st.time + 1, true);
    ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(h * .09) + 'px ' + SANS; ctx.fillText(String(flameN), x + u * 5, cy + h * .2);
    var c2 = cy + h * .3 + u; ctx.fillStyle = '#fff'; rr(ctx, x + u, c2, w - 2 * u, h * .22, u * .8); ctx.fill(); ctx.fillStyle = '#211f2b'; ctx.font = '800 ' + Math.round(u * 1.05) + 'px ' + SANS; ctx.fillText('♞ Échecs · niveau 34', x + u * 2, c2 + h * .09);
    ctx.fillStyle = '#e0dacd'; rr(ctx, x + u * 2, c2 + h * .13, w - 4 * u, u * .7, u * .35); ctx.fill(); ctx.fillStyle = '#4A3EA0'; rr(ctx, x + u * 2, c2 + h * .13, (w - 4 * u) * .72, u * .7, u * .35); ctx.fill();
  }
  function fxSync(ctx, b, st) {
    var vert = st.vert, flip = st.t > 2.4 ? 12 : 11;
    var lw = b.w * (vert ? .8 : .7), lh = lw * .62, lx = b.x + (vert ? b.w * .02 : 0), ly = b.y + (vert ? 30 : b.h * .16);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.fillStyle = '#0b0a12'; rr(ctx, lx, ly, lw, lh, 18); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, lx + 12, ly + 12, lw - 24, lh - 24, 8); ctx.clip(); miniUI(ctx, lx + 12, ly + 12, lw - 24, lh - 24, st, flip); ctx.restore();
    ctx.fillStyle = '#2b2838'; ctx.beginPath(); ctx.moveTo(lx - 30, ly + lh + 4); ctx.lineTo(lx + lw + 30, ly + lh + 4); ctx.lineTo(lx + lw + 6, ly + lh + 26); ctx.lineTo(lx - 6, ly + lh + 26); ctx.closePath(); ctx.fill();
    var ph = vert ? b.h * .5 : b.h * .56, px = vert ? b.x + b.w - ph * .49 / 2 - 10 : b.x + b.w - ph * .49 / 2 - 14, py = vert ? Math.min(ly + lh - 50 + ph / 2, b.y + b.h - ph / 2 - 12) : b.y + b.h * .6;
    var s = phoneFrame(ctx, px, py, ph); ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); miniUI(ctx, s.x, s.y + 24, s.w, s.h - 24, st, flip); ctx.restore(); notch(ctx, s);
    var ax = lx + lw * .5, ay = ly + lh * .55, bx = s.x + s.w * .5, by = s.y + s.h * .4, mx = (ax + bx) / 2, my = Math.min(ay, by) - 120;
    for (var i = 0; i < 6; i++) { var tt = ((st.time * .7 + i / 6) % 1), u = 1 - tt, x = u * u * ax + 2 * u * tt * mx + tt * tt * bx, y = u * u * ay + 2 * u * tt * my + tt * tt * by;
      ctx.fillStyle = 'rgba(255,211,107,' + (0.9 - Math.abs(tt - .5)) + ')'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
    var ca = back(clamp((st.t - 2.6) / .5, 0, 1)); if (ca > 0) { ctx.save(); ctx.translate(mx, my - 6); ctx.scale(ca, ca); ctx.fillStyle = '#1E8266'; rr(ctx, -120, -26, 240, 52, 26); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 24px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✓ Synchronisé', 0, 8); ctx.restore(); }
  }
  var MINI = null;
  function fxLesson(ctx, b, st) {
    if (!MINI) MINI = lessonScenes([{ t: 'Étude de la fonction f', kind: 'cours', p: ['f est dérivable sur ℝ', 'f′(x) = 3x² − 3', 'f′ s’annule en −1 et 1'], g: 'f(x)=x^3-3x ; [-2.4;2.4]', say: 'Étudions maintenant la fonction f. Elle est dérivable sur l’ensemble des réels. Sa dérivée vaut trois x carré moins trois. Cette dérivée s’annule en moins un et en un. Voici enfin sa courbe représentative.' }], 'fr', 'Leçon vidéo — Brio')[0];
    var W0 = 1280, H0 = 720, w = b.w, h = w * H0 / W0; if (h > b.h * .8) { h = b.h * .8; w = h * W0 / H0; }
    var x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2 - 10;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 36; ctx.fillStyle = '#000'; rr(ctx, x - 8, y - 8, w + 16, h + 52, 18); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 10); ctx.clip(); ctx.translate(x, y); ctx.scale(w / W0, h / H0);
    var segT = [0, .9, 1.8, 2.7, 3.4], seg = 0; for (var i = 0; i < segT.length; i++) if (st.t >= segT[i] + .4) seg = i;
    MINI.segs.forEach(function (sg, i) { sg.start = segT[i] + .4; });
    drawLesson(ctx, W0, H0, MINI, { t: st.t, dur: st.dur, prog: st.prog, seg: seg, idx: 1, total: 3, time: st.time }, null, { mini: true, subs: false });
    ctx.restore();
    var pr = clamp(st.t / st.dur, 0, 1); ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, x + 50, y + h + 20, w - 70, 6, 3); ctx.fill(); ctx.fillStyle = '#ffd36b'; rr(ctx, x + 50, y + h + 20, (w - 70) * pr, 6, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + 18, y + h + 13); ctx.lineTo(x + 34, y + h + 23); ctx.lineTo(x + 18, y + h + 33); ctx.closePath(); ctx.fill();
  }

  /* ===================================================================
     Cartes dans le chat (options, génération, résultat)
  =================================================================== */

  var CSS2 = '.bv-rev{margin:8px 0 2px;font-size:.8rem;font-weight:700;color:var(--muted);display:flex;align-items:center;gap:6px}.bv-rev.ok{color:#1d8a52}'
    + '.bv-plan-t{display:flex;align-items:center;gap:8px;width:100%;margin:10px 0 0;padding:10px 14px;border:1px dashed var(--border);border-radius:14px;background:transparent;color:inherit;font:inherit;font-weight:800;font-size:.86rem;cursor:pointer;text-align:left}'
    + '.bv-plan-t span{margin-left:auto;font-size:.72rem;color:var(--muted);background:var(--surface-2,rgba(0,0,0,.05));border-radius:999px;padding:2px 9px}.bv-plan-t:hover{border-color:var(--royal,#4b3fa7)}'
    + '.bv-plan{margin-top:8px;border:1px solid var(--border);border-radius:14px;background:var(--surface);overflow:hidden}.bv-pl-h{display:flex;align-items:center;gap:8px;padding:10px 12px;font-size:.78rem;color:var(--muted);border-bottom:1px solid var(--border)}.bv-pl-h .bv-ghost{margin-left:auto}'
    + '.bv-pl{max-height:420px;overflow:auto;scrollbar-width:thin}.bv-pl-row{display:flex;align-items:flex-start;gap:10px;padding:9px 12px;border-bottom:1px solid var(--border)}.bv-pl-row:last-child{border-bottom:0}'
    + '.bv-pl-n{flex:0 0 22px;font-size:.74rem;font-weight:800;color:var(--muted);padding-top:8px;text-align:right}.bv-pl-k{flex:0 0 84px;box-sizing:border-box;text-align:center;font-size:.6rem;font-weight:900;letter-spacing:.04em;color:var(--c);border:1px solid var(--c);border-radius:7px;padding:3px 4px;margin-top:6px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'
    + '.bv-pl-m{flex:1;min-width:0}.bv-pl-t{width:100%;box-sizing:border-box;font:inherit;font-weight:700;font-size:.88rem;border:1px solid transparent;border-radius:9px;background:transparent;color:inherit;padding:5px 8px}.bv-pl-t:hover,.bv-pl-t:focus{border-color:var(--border);background:var(--surface-2,rgba(0,0,0,.03));outline:0}'
    + '.bv-pl-m small{display:block;padding:0 8px;font-size:.72rem;color:var(--muted)}.bv-pl-m details summary{cursor:pointer;font-size:.74rem;color:var(--royal,#4b3fa7);padding:3px 8px;font-weight:700}.bv-pl-s{width:100%;box-sizing:border-box;font:inherit;font-size:.82rem;line-height:1.45;border:1px solid var(--border);border-radius:10px;background:var(--surface-2,rgba(0,0,0,.03));color:inherit;padding:8px 10px;resize:vertical}'
    + '.bv-pl-b{display:flex;gap:4px;padding-top:4px}.bv-pl-b button{width:28px;height:28px;border:1px solid var(--border);border-radius:8px;background:transparent;color:inherit;cursor:pointer;font-size:.8rem}.bv-pl-b button:hover:not(:disabled){border-color:var(--royal,#4b3fa7);color:var(--royal,#4b3fa7)}.bv-pl-b button:disabled{opacity:.3;cursor:default}.bv-pl-b [data-rm]:hover{border-color:#d9534f!important;color:#d9534f!important}'
    + '.bv-qs{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:14px;background:rgba(12,9,28,.72);backdrop-filter:blur(4px);animation:bvqsIn .25s ease}@keyframes bvqsIn{from{opacity:0}to{opacity:1}}'
    + '.bv-qs-in{width:min(560px,100%);max-height:100%;overflow:auto;background:var(--surface,#fff);color:var(--text,#1c1a2e);border-radius:18px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.35)}'
    + '.bv-qs-h{font-size:.74rem;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:#c2368a;margin-bottom:6px}.bv-qs-q{font-weight:800;font-size:1rem;line-height:1.4;margin-bottom:12px}'
    + '.bv-qs-c{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:520px){.bv-qs-c{grid-template-columns:1fr}}.bv-qs-c button{display:flex;align-items:center;gap:10px;text-align:left;font:inherit;font-size:.86rem;padding:10px 12px;border:1.5px solid var(--border);border-radius:12px;background:transparent;color:inherit;cursor:pointer;transition:border-color .15s,background .15s}'
    + '.bv-qs-c button b{flex:0 0 26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--royal,#4b3fa7);color:#fff;font-size:.78rem}.bv-qs-c button:hover:not(:disabled){border-color:var(--royal,#4b3fa7)}'
    + '.bv-qs-c button.ok{border-color:#1d8a52;background:rgba(29,138,82,.1)}.bv-qs-c button.ok b{background:#1d8a52}.bv-qs-c button.ko{border-color:#d9534f;background:rgba(217,83,79,.08)}.bv-qs-c button.ko b{background:#d9534f}.bv-qs-c button:disabled{cursor:default}'
    + '.bv-qs-f>div{margin-top:12px;font-weight:800}.bv-qs-f .g{color:#1d8a52}.bv-qs-f .r{color:#d9534f}.bv-qs-f p{margin:6px 0 0;font-size:.86rem;line-height:1.5;color:var(--muted)}.bv-qs-a{display:flex;justify-content:flex-end;margin-top:12px}'
    + '.bv-qs-go{font:inherit;font-weight:800;font-size:.88rem;border:0;border-radius:999px;padding:9px 18px;background:var(--royal,#4b3fa7);color:#fff;cursor:pointer}'
    + '.bv-revd,.bv-series{border:1px solid var(--border);border-radius:14px;background:var(--surface);overflow:hidden;margin-top:8px}.bv-revd>summary,.bv-series>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:11px 14px;font-weight:800;font-size:.86rem}'
    + '.bv-revd>summary::-webkit-details-marker,.bv-series>summary::-webkit-details-marker{display:none}.bv-revd>summary .n,.bv-series>summary .n{font-size:.72rem;font-weight:800;color:var(--muted);background:var(--surface-2,rgba(0,0,0,.05));border-radius:999px;padding:2px 8px}'
    + '.bv-revd ul{margin:0;padding:4px 18px 12px 34px;font-size:.8rem;line-height:1.5;color:var(--muted)}.bv-revd p{margin:0;padding:0 14px 12px;font-size:.8rem;color:var(--muted)}'
    + '.bv-ser{display:flex;flex-direction:column;padding:0 8px 8px}.bv-ser button{display:grid;grid-template-columns:1fr 90px 64px;align-items:center;gap:10px;text-align:left;border:0;background:none;color:inherit;font:inherit;font-size:.84rem;padding:8px 8px;border-radius:10px;cursor:pointer}.bv-ser button:hover{background:var(--surface-2,rgba(0,0,0,.04))}.bv-ser button.me{cursor:default}'
    + '.bv-ser .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bv-ser em{font-style:normal;color:var(--muted);font-size:.76rem}.bv-ser .pb{height:6px;border-radius:9px;background:var(--surface-2,rgba(0,0,0,.08));overflow:hidden}.bv-ser .pb i{display:block;height:100%;background:linear-gradient(90deg,#4b3fa7,#86e3ad)}.bv-ser small{font-size:.72rem;color:var(--muted);text-align:right}'
    + '.bv-rm{margin-top:12px;border-top:1px solid var(--border);padding-top:12px}.bv-rm-h{font-weight:900;font-size:.9rem;color:var(--royal,#4b3fa7);margin-bottom:8px}.bv-rm-s{display:flex;align-items:center;gap:8px;font-size:.84rem;color:var(--muted)}'
    + '.bv-rm-l{margin:0 0 10px;padding-left:22px;display:grid;gap:8px}.bv-rm-l li{font-size:.9rem;line-height:1.5;animation:bvqsIn .35s ease;padding:6px 10px;border-radius:10px}.bv-rm-l li.cur{background:rgba(255,211,107,.18)}.bv-rm-l li .bv-rich p{margin:0}'
    + '.bv-rm-q{margin-top:6px}.bv-qs-f .tip{font-size:.8rem;color:var(--royal,#4b3fa7)}'
    + '.bv-fy{border:1px solid var(--border);border-radius:14px;background:var(--surface);padding:14px;display:grid;gap:10px;animation:bvqsIn .25s ease}.bv-fy-h b{display:block;font-size:.92rem}.bv-fy-h span{font-size:.8rem;color:var(--muted)}'
    + '.bv-fy textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.88rem;line-height:1.5;border:1px solid var(--border);border-radius:12px;background:var(--surface-2,rgba(0,0,0,.03));color:inherit;padding:10px 12px;resize:vertical}'
    + '.bv-fy-b{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.bv-fy-mic.on{border-color:#d9534f;color:#d9534f}.bv-fy-w{font-size:.82rem;color:#d9534f;margin:0}'
    + '.bv-fy-s{display:flex;gap:14px;align-items:center}.bv-fy-s .ring{flex:0 0 74px;height:74px;border-radius:50%;display:grid;place-items:center;align-content:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--surface-2,rgba(0,0,0,.08)) 0);position:relative}'
    + '.bv-fy-s .ring::before{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--surface,#fff)}.bv-fy-s .ring b,.bv-fy-s .ring small{position:relative;line-height:1}.bv-fy-s .ring b{font-size:1.3rem}.bv-fy-s .ring small{font-size:.66rem;color:var(--muted)}.bv-fy-s p{margin:4px 0 0;font-size:.84rem;color:var(--muted)}'
    + '.bv-fy-r ul{margin:8px 0 0;padding-left:4px;list-style:none;display:grid;gap:5px;font-size:.84rem;line-height:1.45}.bv-fy-r ul.ok li{color:#1d8a52}.bv-fy-r ul.fl li{color:#b07a00}.bv-fy-r ul.ko li{color:#c0392b}.bv-fy-v{margin-top:10px}.bv-tool.on{border-color:var(--royal,#4b3fa7)}'
    + '.bv-rv-chip{position:fixed;left:16px;bottom:18px;z-index:10045;display:flex;align-items:center;gap:10px;max-width:min(420px,calc(100vw - 32px));background:var(--surface,#fff);color:var(--text,#1c1a2e);border:1px solid var(--border,#ddd);border-radius:16px;padding:10px 10px 10px 14px;box-shadow:0 14px 36px rgba(20,16,50,.22);animation:bvqsIn .3s ease}'
    + '.bv-rv-chip .i{font-size:1.3rem}.bv-rv-chip .t{flex:1;min-width:0}.bv-rv-chip b{display:block;font-size:.86rem}.bv-rv-chip small{display:block;font-size:.76rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.bv-rv-chip .go{font:inherit;font-weight:800;font-size:.8rem;border:0;border-radius:999px;padding:8px 14px;background:var(--royal,#4b3fa7);color:#fff;cursor:pointer}.bv-rv-chip .later{border:0;background:none;color:var(--muted);cursor:pointer;font-size:1rem;padding:4px 6px}'
    + '.bv-rv-ov{position:fixed;inset:0;z-index:10055;background:rgba(14,12,30,.5);backdrop-filter:blur(3px);display:grid;place-items:center;padding:16px}.bv-rv{position:relative;width:min(520px,100%);max-height:92vh;overflow:auto;background:var(--surface,#fff);color:var(--text,#1c1a2e);border-radius:20px;padding:18px;box-shadow:0 24px 60px rgba(20,16,50,.3)}'
    + '.bv-rv h3{margin:4px 0 10px;font-size:1.08rem}.bv-rv-k{font-size:.72rem;font-weight:900;letter-spacing:.05em;text-transform:uppercase;color:var(--royal,#4b3fa7)}.bv-rv-x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:1.4rem;cursor:pointer;color:var(--muted)}'
    + '.bv-rv-t{font-size:.74rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin:10px 0 6px}.bv-rv-e{margin:0;padding-left:20px;display:grid;gap:6px}.bv-rv-e li{font-weight:700;font-size:.95rem;animation:bvqsIn .35s ease}.bv-rv-n{margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:700;font-size:.88rem}'
    + '.bv-resume{border-color:var(--royal,#4b3fa7)!important;color:var(--royal,#4b3fa7)!important}.bv-chap button.q span{color:#c2368a;font-weight:700}';
  var CSS = '.bv-vwrap{position:relative}.bv-vwrap video{display:block}.bv-askchip{position:absolute;left:50%;top:12px;transform:translate(-50%,-8px);opacity:0;pointer-events:none;transition:.25s;border:0;border-radius:999px;padding:9px 16px;font:inherit;font-weight:800;font-size:.86rem;color:#141019;background:#ffd36b;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer;white-space:nowrap;z-index:2}'
    + '.bv-askchip.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.bv-hand{border-color:#e0a100!important;font-weight:800!important}'
    + '.bv-ask{border:1px solid var(--border);border-radius:16px;background:var(--surface);box-shadow:0 10px 30px rgba(31,26,70,.12);padding:12px;display:grid;gap:10px;animation:bvIn .25s ease}@keyframes bvIn{from{opacity:0;transform:translateY(6px)}}'
    + '.bv-ask-h{display:flex;align-items:center;gap:10px}.bv-ask-h b{display:block;font-size:.95rem}.bv-ask-h span{font-size:.78rem;color:var(--muted)}.bv-ask-av{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#4b3fa7,#7c5cff);color:#ffd36b;font-weight:900}'
    + '.bv-ask-x{margin-left:auto;border:0;background:none;font-size:1.4rem;line-height:1;color:var(--muted);cursor:pointer}.bv-ask-q{margin:0;padding:8px 12px;border-left:3px solid #ffd36b;background:var(--surface-2);border-radius:0 10px 10px 0;font-size:.85rem;color:var(--muted)}'
    + '.bv-ask-chips{display:flex;flex-wrap:wrap;gap:6px}.bv-ask-chips button{font:inherit;font-size:.8rem;font-weight:700;border:1px solid var(--border);background:var(--surface-2);color:var(--text);border-radius:999px;padding:7px 11px;cursor:pointer}.bv-ask-chips button:hover{border-color:var(--royal)}.bv-ask-chips button:disabled{opacity:.5}'
    + '.bv-ask-in{display:flex;gap:6px}.bv-ask-in input{flex:1;min-width:0;font:inherit;font-size:.9rem;border:1px solid var(--border);border-radius:12px;padding:10px 12px;background:var(--surface);color:var(--text)}.bv-ask-in button{border:0;border-radius:12px;width:42px;font-size:1rem;cursor:pointer;background:var(--surface-2);color:var(--text)}.bv-ask-in .bv-send{background:var(--royal,#4b3fa7);color:#fff}.bv-mic.rec{background:#ff6b6b;color:#fff}'
    + '.bv-ask-log{display:grid;gap:8px}.bv-ask-log:empty{display:none}.bv-ask-me{justify-self:end;max-width:85%;background:var(--royal,#4b3fa7);color:#fff;border-radius:14px 14px 4px 14px;padding:8px 12px;font-size:.88rem}'
    + '.bv-ask-ans{background:var(--surface-2);border-radius:14px 14px 14px 4px;padding:10px 12px;font-size:.9rem;line-height:1.55}.bv-ask-ans.in{animation:bvIn .35s ease}.bv-ask-ans .bv-rich>*:first-child{margin-top:0}.bv-ask-ans .bv-rich>*:last-child{margin-bottom:0}.bv-ask-err{color:#c0392b}'
    + '.bv-reveal{font:inherit;font-size:.8rem;font-weight:800;border:1px dashed var(--royal,#4b3fa7);background:none;color:var(--royal,#4b3fa7);border-radius:8px;padding:2px 8px;cursor:pointer}.bv-revealed{font-weight:700;color:var(--good,#1e8266)}'
    + '.bv-dots{display:inline-flex;gap:3px;vertical-align:middle}.bv-dots i{width:6px;height:6px;border-radius:50%;background:var(--royal,#4b3fa7);animation:bvDot 1s infinite}.bv-dots i:nth-child(2){animation-delay:.15s}.bv-dots i:nth-child(3){animation-delay:.3s}@keyframes bvDot{50%{opacity:.25;transform:translateY(-3px)}}'
    + '.bv-ask-foot{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.bv-ask-vo{margin-left:auto;font-size:.78rem;color:var(--muted);display:flex;gap:5px;align-items:center;cursor:pointer}'
    + '.bv-asked{display:flex;gap:6px;overflow-x:auto;align-items:center}.bv-asked:empty{display:none}.bv-asked>span{font-size:.78rem;font-weight:800;color:var(--muted);white-space:nowrap}.bv-asked button{flex:0 0 auto;font:inherit;font-size:.78rem;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:10px;padding:6px 10px;cursor:pointer}.bv-asked button b{color:#e0a100;margin-right:4px}'
    + '.bv-extra{margin-top:8px;display:grid;gap:8px}'
    + ''
    + '.bv-row2{display:flex;flex-wrap:wrap;gap:6px}.bv-qz{border-color:var(--royal,#4b3fa7)!important;font-weight:800!important}.bv-quizw{margin:4px 0 0!important;max-width:100%!important}'
    + '.bv-vers{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 8px;font-size:.8rem;font-weight:700;color:var(--muted)}.bv-saved{font-size:.78rem;margin-top:6px;color:var(--good,#1e8266)!important}.bv-opts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}.bv-o{font:inherit;font-size:.8rem;font-weight:700;padding:6px 11px;border-radius:999px;border:1px solid var(--border,#ddd);background:transparent;color:inherit;cursor:pointer}'
    + '.bv-o.on{background:var(--royal,#4b3fa7);border-color:var(--royal,#4b3fa7);color:#fff}.bv-sep{width:100%;height:0}.bv-lab{font-size:.74rem;color:var(--muted,#888);width:100%;margin-top:2px}'
    /* ---- carte vidéo : scène, barre d'actions, outils, sommaire ---- */
    + '.bv-stage{position:relative;border-radius:16px;overflow:hidden;background:#000;box-shadow:0 12px 34px rgba(20,16,50,.22);margin:2px 0 0}.bv-stage video.bm-video{margin:0;border-radius:0}.bv-stage .bv-vwrap{position:static}'
    + '.bv-bar2{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}.bv-bar2 .bm-dl{border-radius:999px;padding:0 18px;height:40px;box-shadow:0 6px 16px rgba(75,63,167,.28)}'
    + '.bv-bar2 .bm-dl small{font-size:.7rem;font-weight:800;letter-spacing:.04em;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.2)}'
    + '.bv-ic{display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:inherit;font-size:.85rem;font-weight:700;cursor:pointer;transition:border-color .15s,transform .15s}'
    + '.bv-ic:hover{border-color:var(--royal,#4b3fa7);transform:translateY(-1px)}.bv-ic .e{font-size:1rem;line-height:1}'
    + '.bv-saved2{margin-left:auto;font-size:.76rem;font-weight:700;color:var(--good,#1e8266);display:inline-flex;align-items:center;gap:5px;white-space:nowrap}'
    + '.bv-extra{margin-top:12px;display:grid;gap:10px}.bv-tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}'
    + '.bv-tool{display:flex;align-items:center;gap:11px;text-align:left;padding:10px 12px;border-radius:14px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:inherit;cursor:pointer;transition:border-color .15s,box-shadow .15s}'
    + '.bv-tool:hover{border-color:var(--royal,#4b3fa7);box-shadow:0 6px 18px rgba(31,26,70,.08)}.bv-tool>i{font-style:normal;width:36px;height:36px;flex:none;border-radius:11px;display:grid;place-items:center;font-size:1.1rem;background:var(--surface-2)}'
    + '.bv-tool b{display:block;font-size:.87rem;font-weight:800}.bv-tool small{display:block;font-size:.74rem;color:var(--muted);line-height:1.3;margin-top:1px}'
    + '.bv-tool.bv-hand>i{background:color-mix(in srgb,#ffd36b 35%,transparent)}.bv-tool.bv-qz>i{background:color-mix(in srgb,var(--royal,#4b3fa7) 15%,transparent)}'
    + '.bv-toc{border:1px solid var(--border);border-radius:14px;background:var(--surface);overflow:hidden}.bv-toc>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:11px 14px;font-weight:800;font-size:.88rem;user-select:none}'
    + '.bv-toc>summary::-webkit-details-marker{display:none}.bv-toc>summary .n{font-size:.72rem;font-weight:800;color:var(--muted);background:var(--surface-2);border-radius:999px;padding:2px 8px}'
    + '.bv-toc>summary .now{margin-left:auto;font-size:.76rem;font-weight:700;color:var(--royal,#4b3fa7);max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bv-toc>summary::after{content:"▾";color:var(--muted);transition:transform .2s}.bv-toc:not([open])>summary::after{transform:rotate(-90deg)}'
    + '.bv-chap{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:2px 10px;padding:0 8px 10px;max-height:300px;overflow:auto;scrollbar-width:thin;border-top:1px solid var(--border)}'
    + '.bv-chap button{position:relative;display:flex;align-items:baseline;gap:10px;width:100%;text-align:left;border:0;background:none;color:var(--text);font:inherit;font-size:.85rem;line-height:1.35;padding:8px 10px;border-radius:10px;cursor:pointer}'
    + '.bv-chap button time{flex:none;min-width:36px;font-variant-numeric:tabular-nums;font-weight:800;font-size:.76rem;color:var(--royal,#4b3fa7)}.bv-chap button span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    + '.bv-chap button:hover{background:var(--surface-2)}.bv-chap button.on{background:color-mix(in srgb,var(--royal,#4b3fa7) 11%,transparent);font-weight:700}.bv-chap button.on::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--royal,#4b3fa7)}'
    + '.bv-chap button.past time{opacity:.55}'
    + '.bmedia video.bm-video.bv-vert{max-height:70vh;width:auto;max-width:100%;margin-left:auto;margin-right:auto}'
    + '.bv-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bv-ghost{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border,#ddd);background:transparent;color:inherit;border-radius:12px;padding:8px 13px;font-weight:700;font-size:.88rem;cursor:pointer}';
  var CSS3 = '.bv-photos{margin:10px 0 4px}.bv-ph-h{font-size:.78rem;color:var(--muted,#777);margin-bottom:6px}.bv-ph-l{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.bv-ph{position:relative;flex:none;width:92px;height:60px;border-radius:10px;overflow:hidden;border:1px solid var(--border,#ddd);background:var(--surface-2,#f3f0fa);padding:0;cursor:pointer}.bv-ph img{width:100%;height:100%;object-fit:cover;display:block}.bv-ph i{position:absolute;top:2px;right:4px;font-style:normal;color:#fff;text-shadow:0 1px 3px #000;font-weight:900}.bv-ph.off img{filter:grayscale(1) brightness(.5)}.bv-ph.off i{color:#ff8a80}.bv-ph-w{font-size:.7rem;color:var(--muted,#777)}.bv-ph.none{cursor:default;opacity:.6}'
    + '.bm-head{display:flex;align-items:center;gap:8px}.bm-hic{display:inline-flex;color:var(--royal,#4b3fa7)}.bm-hic .pbi{width:19px;height:19px}'
    + '.bv-live{margin:8px 0 10px;border-radius:16px;overflow:hidden;background:#0b0918;border:1px solid rgba(255,255,255,.08);max-width:100%;animation:bvLiveIn .35s ease-out}.bv-live.v{max-width:400px;margin-left:auto;margin-right:auto}@keyframes bvLiveIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
    + '.bv-live .pbi{width:20px;height:20px}.bv-live-s{position:relative;background:#000;line-height:0}.bv-live-cv{display:block;width:100%;height:auto;cursor:pointer}'
    + '.bv-live-s:fullscreen{display:flex;align-items:center;justify-content:center}.bv-live-s:fullscreen .bv-live-cv{width:auto;height:auto;max-width:100vw;max-height:100vh}'
    + '.bv-live-c{display:flex;align-items:center;gap:10px;padding:8px 10px 6px}.bv-live-c button{flex:0 0 auto;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:0;background:#ffd36b;color:#141019;cursor:pointer;padding:0}.bv-live-c .bv-lf{background:transparent;color:#e8e6f5}.bv-live-c .bv-lf:hover{background:rgba(255,255,255,.1)}'
    + '.bv-rail{position:relative;flex:1 1 auto;min-width:0;height:28px;cursor:pointer;touch-action:none;outline:none}.bv-rail-t{position:absolute;left:0;right:0;top:50%;height:4px;margin-top:-2px;border-radius:4px;background:rgba(255,255,255,.18)}.bv-rail-t b{position:absolute;top:0;width:2px;height:4px;margin-left:-1px;background:rgba(11,9,24,.9)}'
    + '.bv-rail-f{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:4px;background:#ffd36b}.bv-rail-k{position:absolute;top:50%;left:0;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:#ffd36b;box-shadow:0 0 0 4px rgba(255,211,107,.18);transform:translateX(-50%);transition:transform .12s}.bv-rail:hover .bv-rail-k,.bv-rail.drag .bv-rail-k,.bv-rail:focus-visible .bv-rail-k{transform:translateX(-50%) scale(1.2)}.bv-rail:focus-visible .bv-rail-t{box-shadow:0 0 0 2px rgba(255,211,107,.5)}'
    + '.bv-lt{flex:0 0 auto;font:600 12px system-ui,sans-serif;color:#ddd;font-variant-numeric:tabular-nums;min-width:74px;text-align:center}'
    + '.bv-lch{display:flex;gap:6px;overflow-x:auto;padding:2px 10px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}.bv-lch::-webkit-scrollbar{display:none}'
    + '.bv-lch button{flex:0 0 auto;display:inline-flex;align-items:center;gap:7px;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#d9d6ea;border-radius:999px;padding:6px 12px 6px 7px;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer;scroll-snap-align:center;transition:background .15s,border-color .15s,color .15s}'
    + '.bv-lch button span{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:rgba(255,255,255,.1);font-size:10.5px}.bv-lch button:hover{background:rgba(255,255,255,.1)}.bv-lch button.on{border-color:rgba(255,211,107,.55);background:rgba(255,211,107,.12);color:#ffe7a8}.bv-lch button.on span{background:#ffd36b;color:#141019}'
    + '.bv-lact{display:flex;justify-content:flex-end;padding:0 10px 10px}.bv-exp{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#d9d6ea;font:600 13px system-ui,sans-serif;font-variant-numeric:tabular-nums;cursor:default;transition:background .25s,color .25s,border-color .25s}'
    + '.bv-exp-f{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,211,107,.12);transition:width .4s ease}.bv-exp>span{position:relative}.bv-exp-ic svg{width:16px;height:16px;display:block;animation:bvSpin .9s linear infinite}@keyframes bvSpin{to{transform:rotate(360deg)}}'
    + '.bv-exp.ok{background:#ffd36b;border-color:#ffd36b;color:#141019;cursor:pointer;animation:bvLiveIn .3s ease-out}.bv-exp.ok:hover{filter:brightness(1.05)}.bv-exp .pbi{width:18px;height:18px;position:relative}'
    + '.bv-has-live .bv-steps,.bv-has-live .bm-stat,.bv-has-live .bm-bar,.bv-has-live .bm-note{opacity:0;max-height:0!important;margin-top:0!important;margin-bottom:0!important;padding-top:0!important;padding-bottom:0!important;overflow:hidden;pointer-events:none;border-width:0!important}'
    + '.bv-steps,.bm-stat,.bm-bar,.bm-note{transition:opacity .35s ease,max-height .45s ease,margin .45s ease,padding .45s ease;max-height:220px}'
    + '.bv-steps{list-style:none;display:flex;gap:6px;padding:0;margin:8px 0 10px;flex-wrap:wrap}.bv-steps li{display:flex;align-items:center;gap:6px;font-size:.78rem;font-weight:700;color:var(--muted,#777);padding:5px 9px 5px 5px;border-radius:999px;border:1px solid var(--border,#ddd);transition:all .25s}'
    + '.bv-steps li i{font-style:normal;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:.7rem;background:var(--surface-2,#eee)}'
    + '.bv-steps li.on{color:var(--text,#222);border-color:#6c5ce7;background:rgba(108,92,231,.08)}.bv-steps li.on i{background:#6c5ce7;color:#fff;animation:bvPulse 1.2s infinite}'
    + '.bv-steps li.ok{color:#1f9d55;border-color:rgba(31,157,85,.4)}.bv-steps li.ok i{background:#1f9d55;color:#fff}.bv-steps li.ok i::before{content:"✓"}.bv-steps li.ok i{font-size:0}.bv-steps li.ok i::before{font-size:.72rem}'
    + '@keyframes bvPulse{50%{box-shadow:0 0 0 5px rgba(108,92,231,.18)}}@media(max-width:430px){.bv-steps li span{font-size:.72rem}}';
  var CSS4 = '@font-face{font-family:"BrioCairo";font-weight:400;font-display:swap;src:url(fonts/cairo-arabic-400.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011,U+204F,U+2E41}'
    + '@font-face{font-family:"BrioCairo";font-weight:700;font-display:swap;src:url(fonts/cairo-arabic-700.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011,U+204F,U+2E41}'
    + '@font-face{font-family:"BrioCairo";font-weight:800 900;font-display:swap;src:url(fonts/cairo-arabic-800.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011,U+204F,U+2E41}'
    + '.bv-vp{border:1px solid var(--border,#e3dff0);border-radius:14px;padding:8px 10px;margin:0 0 10px;background:color-mix(in srgb,var(--royal,#4b3fa7) 4%,transparent);max-width:100%;box-sizing:border-box}'
    + '.bv-vrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0}.bv-vrow .bv-lab{min-width:44px}.bv-vh{font-size:.76rem;color:var(--muted,#777);margin:4px 2px 0;line-height:1.4;overflow-wrap:anywhere}.bv-vrow .bv-vh{margin:0 0 0 4px}'
    + '.bv-mv.on{background:linear-gradient(135deg,#4b3fa7,#7c5cff);color:#fff;border-color:transparent}'
    + '.bv-err{border:1px solid #f0b4b4;background:color-mix(in srgb,#e5484d 7%,transparent);border-radius:14px;padding:12px 14px;margin:6px 0}.bv-err p{margin:6px 0 10px;font-size:.88rem;line-height:1.45}.bv-err-b{display:flex;flex-wrap:wrap;gap:8px}'
    + '[dir=rtl] .bv-vrow .bv-vh{margin:0 4px 0 0}'
    + '.bv-src{font-size:.76rem;color:var(--muted,#777);margin:4px 0 6px;overflow-wrap:anywhere}.bv-src.ok{color:var(--good,#1e8266)}.bv-src b{font-weight:800}';
  function css() { if (document.getElementById('bvCss')) return; var s = document.createElement('style'); s.id = 'bvCss'; s.textContent = CSS + CSS2 + CSS3 + CSS4; document.head.appendChild(s); }
  function optsHTML(groups, state) {
    return '<div class="bv-opts">' + groups.map(function (g) {
      return '<span class="bv-lab">' + esc(g.label) + '</span>' + g.items.map(function (it) { var on = g.multi ? !!state[it.k] : state[g.k] === it.v;
        return '<button type="button" class="bv-o' + (on ? ' on' : '') + '" data-g="' + g.k + '" data-k="' + (it.k || '') + '" data-v="' + (it.v || '') + '">' + esc(it.t) + '</button>'; }).join('');
    }).join('') + '</div>';
  }
  function wireOpts(el, state, onChange) {
    el.querySelectorAll('.bv-o').forEach(function (b) { b.addEventListener('click', function () {
      var g = b.getAttribute('data-g'), k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
      if (k) state[k] = !state[k]; else state[g] = v; onChange(); }); });
  }
  function estimate(scenes, extra) { var w = 0; scenes.forEach(function (s) { (s.segs || []).forEach(function (g) { w += String(g.say).split(/\s+/).filter(Boolean).length; }); }); var sec = Math.round(w / 2.45 + scenes.length * (extra || 0.9)); return sec < 90 ? '~' + sec + ' s' : '~' + Math.round(sec / 60) + ' min'; }
  var STEPS = ['Scénario', 'Voix off (silencieuse)', 'Animation', 'Assemblage'];
  function progressUI(el, head) { el.innerHTML = head + '<ol class="bv-steps">' + STEPS.map(function (t, i) { return '<li data-s="' + i + '"' + (i ? '' : ' class="on"') + '><i>' + (i + 1) + '</i><span>' + t + '</span></li>'; }).join('') + '</ol><div class="bm-stat"><span class="bm-spin"></span> <span class="bm-msg">Préparation de la voix…</span></div><div class="bm-bar"><i></i></div><div class="bm-note">Garde cet onglet <b>ouvert et au premier plan</b> : la vidéo s’enregistre en temps réel.</div>';
    var bar = el.querySelector('.bm-bar>i'), msg = el.querySelector('.bm-msg'), cur = 0;
    var note = el.querySelector('.bm-note');
    function step(n) { if (n < cur) return; cur = n; el.querySelectorAll('.bv-steps li').forEach(function (li, i) { li.className = i < n ? 'ok' : i === n ? 'on' : ''; }); }
    var f = function (p, ph) { step(/^inst|voice/.test(ph || '') ? 1 : ph === 'mix' ? 1 : (ph === 'enc' || ph === 'rec') ? (p > .97 ? 3 : 2) : cur); if (bar) bar.style.width = Math.round(p * 100) + '%'; if (msg) msg.textContent = /^inst/.test(ph || '') ? '🎙️ Installation de la voix de Brio (une seule fois)… ' + (String(ph).split(':')[1] || 0) + ' %' : ph === 'voice' ? 'L’IA Brio prépare la voix…' : ph === 'img' ? 'Chargement des vraies pages…' : ph === 'mix' ? 'Mixage de la voix et de la musique…' : ph === 'enc' ? '⚡ Rendu rapide de la vidéo… ' + Math.round(p * 100) + ' %' : 'Enregistrement de la vidéo… ' + Math.round(p * 100) + ' %';
      if (note && ph === 'enc' && !note.__f) { note.__f = 1; note.innerHTML = '⚡ <b>Rendu rapide</b> : la vidéo se fabrique plus vite que sa durée, en silence — tu peux continuer à utiliser le chat.'; } };
    f.step = step; return f; }
  /* LECTEUR INSTANTANÉ (Canvas 2D + Web Audio) : la leçon se regarde dès que la voix est prête,
     l'export MP4 continue en arrière-plan. Le son ne démarre qu'au clic (silence total pendant le rendu). */
  function livePlayer(host, R, lang) {
    var AR = lang === 'ar', o2 = Object.assign({}, R.o, { ss: 1, onProg: null }), F = makeFramer(o2, R.W, R.H, R.scenes, R.total), total = R.total, meta = videoMeta(R.scenes), chs = meta.chapters;
    var I = window.PB_icon || function (n) { return { play: '▶', pause: '❚❚', expand: '⛶', download: '⬇' }[n] || ''; };
    var wrap = document.createElement('div'); wrap.className = 'bv-live' + (R.H > R.W ? ' v' : ''); wrap.setAttribute('dir', 'ltr');
    wrap.innerHTML = '<div class="bv-live-s"></div>'
      + '<div class="bv-live-c"><button type="button" class="bv-lp" aria-label="' + (AR ? 'تشغيل' : 'Lecture') + '">' + I('play') + '</button>'
      + '<div class="bv-rail" role="slider" tabindex="0" aria-label="' + (AR ? 'الموضع' : 'Position') + '" aria-valuemin="0" aria-valuemax="' + Math.round(total) + '" aria-valuenow="0"><div class="bv-rail-t"><i class="bv-rail-f"></i>' + chs.slice(1).map(function (c) { return '<b style="left:' + (100 * c.t / total).toFixed(2) + '%"></b>'; }).join('') + '</div><span class="bv-rail-k"></span></div>'
      + '<span class="bv-lt">0:00 / ' + mmss(total) + '</span><button type="button" class="bv-lf" aria-label="' + (AR ? 'ملء الشاشة' : 'Plein écran') + '">' + I('expand') + '</button></div>'
      + (chs.length > 1 ? '<div class="bv-lch" role="tablist">' + chs.map(function (c, i) { return '<button type="button" role="tab" data-i="' + i + '" data-t="' + c.t + '"' + (i ? '' : ' class="on" aria-selected="true"') + '><span>' + (i + 1) + '</span>' + esc(String(c.title).slice(0, 40)) + '</button>'; }).join('') + '</div>' : '')
      + '<div class="bv-lact"><button type="button" class="bv-exp" disabled aria-live="polite"><i class="bv-exp-f"></i><span class="bv-exp-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" opacity=".25"/><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span><span class="bv-exp-t">' + (AR ? 'تصدير MP4… ' : 'Export MP4… ') + '0 %</span></button></div>';
    host.insertBefore(wrap, host.firstChild ? host.firstChild.nextSibling : null);
    host.classList.add('bv-has-live');   /* les 4 étapes et le bandeau se replient (transition douce) */
    var stage = wrap.querySelector('.bv-live-s'); F.cv.className = 'bv-live-cv'; stage.appendChild(F.cv);
    var bp = wrap.querySelector('.bv-lp'), rail = wrap.querySelector('.bv-rail'), fill = wrap.querySelector('.bv-rail-f'), knob = wrap.querySelector('.bv-rail-k'), lt = wrap.querySelector('.bv-lt'), xb = wrap.querySelector('.bv-exp'), xf = wrap.querySelector('.bv-exp-f'), xt = wrap.querySelector('.bv-exp-t'), chB = wrap.querySelectorAll('.bv-lch button');
    var ac = null, srcN = null, playing = false, t0 = 0, off = 0, raf = 0, last = -1, dead = false, onDone = null, drag = false, curCh = 0, dl = null;
    function mmss(x) { x = Math.max(0, Math.floor(x)); return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
    function now() { return playing && ac ? Math.min(total, off + ac.currentTime - t0) : off; }
    function setPos(t) { var f = total ? clamp(t / total, 0, 1) : 0, pc = (100 * f).toFixed(3) + '%'; fill.style.width = pc; knob.style.left = pc; rail.setAttribute('aria-valuenow', String(Math.round(t))); lt.textContent = mmss(t) + ' / ' + mmss(total);
      var c = 0; for (var i = 0; i < chs.length; i++) if (t >= chs[i].t - .05) c = i; if (c !== curCh && chB.length) { if (chB[curCh]) { chB[curCh].classList.remove('on'); chB[curCh].removeAttribute('aria-selected'); } curCh = c; if (chB[c]) { chB[c].classList.add('on'); chB[c].setAttribute('aria-selected', 'true'); try { var sc = chB[c].parentNode; sc.scrollTo({ left: chB[c].offsetLeft - (sc.clientWidth - chB[c].offsetWidth) / 2, behavior: 'smooth' }); } catch (e) {} } } }
    /* image : t (au début on montre l'image à 0,6 s, déjà composée) ; curseur : la VRAIE position (0:00 → 0 %) */
    function paint(t, pos) { try { F.draw(Math.min(total - 0.01, Math.max(0, t))); } catch (e) {} if (!drag) setPos(pos == null ? t : pos); }
    function loop() { if (!playing || dead) return; var t = now(); if (t >= total - 0.02) { pause(); off = 0; paint(0.6, 0); if (onDone) { var d = onDone; onDone = null; d(); } return; }
      if (t - last >= 1 / 30 || t < last) { last = t; paint(t); } raf = requestAnimationFrame(loop); }
    function play() { if (dead) return; try { if (!ac) { var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); } if (ac.resume) ac.resume(); } catch (e) {}
      try { srcN = ac.createBufferSource(); srcN.buffer = R.mix; srcN.connect(ac.destination); srcN.start(0, Math.min(off, Math.max(0, R.mix.duration - 0.05))); } catch (e) { srcN = null; }
      t0 = ac ? ac.currentTime : 0; playing = true; bp.innerHTML = I('pause'); bp.setAttribute('aria-label', AR ? 'إيقاف مؤقت' : 'Pause'); last = -1; raf = requestAnimationFrame(loop); }
    function pause() { if (playing) off = now(); playing = false; bp.innerHTML = I('play'); bp.setAttribute('aria-label', AR ? 'تشغيل' : 'Lecture'); try { if (srcN) srcN.stop(); } catch (e) {} srcN = null; cancelAnimationFrame(raf); }
    function seek(t) { var was = playing; if (was) { playing = false; try { if (srcN) srcN.stop(); } catch (e) {} srcN = null; cancelAnimationFrame(raf); } off = clamp(t, 0, total - 0.05); paint(off); if (was) play(); }
    bp.addEventListener('click', function () { playing ? pause() : play(); });
    function railT(e) { var r = rail.getBoundingClientRect(); return total * clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1); }
    rail.addEventListener('pointerdown', function (e) { drag = true; try { rail.setPointerCapture(e.pointerId); } catch (e2) {} rail.classList.add('drag'); setPos(railT(e)); });
    rail.addEventListener('pointermove', function (e) { if (drag) setPos(railT(e)); });
    rail.addEventListener('pointerup', function (e) { if (!drag) return; drag = false; rail.classList.remove('drag'); seek(railT(e)); });
    rail.addEventListener('pointercancel', function () { drag = false; rail.classList.remove('drag'); });
    rail.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0; if (e.key === 'Home') { e.preventDefault(); seek(0); } else if (e.key === 'End') { e.preventDefault(); seek(total); } else if (d) { e.preventDefault(); seek(now() + d); } else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playing ? pause() : play(); } });
    Array.prototype.forEach.call(chB, function (b) { b.addEventListener('click', function () { seek(+b.getAttribute('data-t') + 0.01); if (!playing) play(); }); });
    wrap.querySelector('.bv-lf').addEventListener('click', function () { try { var d = document; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } else { var rq = stage.requestFullscreen || stage.webkitRequestFullscreen; if (rq) rq.call(stage); } } catch (e) {} });
    F.cv.addEventListener('click', function () { playing ? pause() : play(); });
    xb.addEventListener('click', function () { if (dl) dl(); });
    paint(0.6, 0);
    return { playing: function () { return playing && !dead; },
      /* progression de l'export MP4 sur le bouton lui-même */
      prog: function (p, ph) { if (dl || dead) return; var v = clamp(Math.round(p * 100), 0, 99); xf.style.width = v + '%'; xt.textContent = (AR ? 'تصدير MP4… ' : 'Export MP4… ') + v + ' %'; },
      /* MP4 prêt : le bouton devient « Télécharger MP4 » ; la carte complète remplace le lecteur à la fin de la lecture */
      ready: function (fn, out, name) { dl = function () { try { var x = String(out.mime || '').indexOf('mp4') >= 0 ? 'mp4' : 'webm'; (HP().dl || function () {})(out.blob, name + '.' + x); if (HP().toast) HP().toast(AR ? 'تم حفظ الفيديو.' : 'Vidéo enregistrée.'); } catch (e) {} };
        xb.disabled = false; xb.classList.add('ok'); xb.innerHTML = I('download') + '<span>' + (AR ? 'تحميل MP4' : 'Télécharger MP4') + '</span>'; onDone = fn; },
      stop: function () { dead = true; pause(); host.classList.remove('bv-has-live'); try { if (ac && ac.close) ac.close(); } catch (e) {} try { F.cv.width = F.cv.height = 0; } catch (e) {} } };
  }
  function resultUI(el, head, out, name, vert, again, versions, pick) {
    var url = out.url || (out.url = URL.createObjectURL(out.blob)), ext = String(out.mime || out.blob.type || '').indexOf('mp4') >= 0 ? 'mp4' : 'webm', fn = name + '.' + ext;
    var vrow = versions && versions.length > 1 ? '<div class="bv-vers"><span>🎞️ Versions enregistrées :</span>' + versions.map(function (v, i) { return '<button type="button" class="bv-o' + (v === out ? ' on' : '') + '" data-ver="' + i + '">' + esc(v.label || (v.vert ? '📱 9:16' : '🖥️ 16:9')) + '</button>'; }).join('') + '</div>' : '';
    var savedTxt = out.cloud ? '☁️ Synchronisée depuis ton compte' : out.url2 ? '☁️ Sur tous tes appareils' : '✓ Gardée dans ce chat', savedTip = out.cloud ? 'Vidéo synchronisée depuis ton compte.' : out.url2 ? 'Enregistrée et synchronisée sur tous tes appareils.' : 'Enregistrée dans ce chat sur cet appareil : elle reste disponible même après d’autres messages.';
    el.innerHTML = head + vrow + '<div class="bv-stage"><video class="bm-video' + (vert ? ' bv-vert' : '') + '" controls playsinline preload="metadata" src="' + url + '"></video></div>'
      + '<div class="bv-bar2 bv-row"><button class="bm-dl" type="button">⬇ Télécharger <small>' + ext.toUpperCase() + '</small></button>'
      + '<button class="bv-ic" type="button" data-aud title="Télécharger le son de toute la leçon (voix + musique de fond)"><span class="e">🎧</span>Son de la leçon</button>'
      + (navigator.canShare ? '<button class="bv-ic" type="button" data-sh><span class="e">📤</span>Partager</button>' : '') + '<button class="bv-ic" type="button" data-again><span class="e">＋</span>Autre version</button>'
      + (out.saved ? '<span class="bv-saved2 bv-saved" title="' + savedTip + '">' + savedTxt + '</span>' : '') + '</div>';
    if (pick) el.querySelectorAll('[data-ver]').forEach(function (b) { b.addEventListener('click', function () { pick(versions[+b.getAttribute('data-ver')]); }); });
    el.querySelector('.bm-dl').addEventListener('click', function () {
      if (!out.blob && out.url) { fetch(out.url).then(function (r) { return r.blob(); }).then(function (b) { out.blob = b; (HP().dl || function () {})(b, fn); }).catch(function () { window.open(out.url, '_blank'); }); return; }
      try { (HP().dl || function () {})(out.blob, fn); if (HP().toast) HP().toast('Vidéo enregistrée.'); } catch (e) {} });
    var sh = el.querySelector('[data-sh]'); if (sh) sh.addEventListener('click', function () { if (!out.blob) { if (out.url) window.open(out.url, '_blank'); return; } try { var f = new File([out.blob], fn, { type: out.blob.type }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: name }).catch(function () {}); else (HP().dl || function () {})(out.blob, fn); } catch (e) {} });
    var aud = el.querySelector('[data-aud]'); if (aud) aud.addEventListener('click', function () {
      if (aud.disabled) return; var lab = aud.innerHTML, toast = HP().toast || function () {};
      var save = function (a) { (HP().dl || function () {})(a.blob, name + ' - son.' + a.ext); toast('🎧 Son de la leçon enregistré (' + a.ext.toUpperCase() + ').'); };
      if (out.audio) { save(out.audio); return; }
      aud.disabled = true; aud.innerHTML = '<span class="e">⏳</span>Préparation du son…';
      (out.blob ? Promise.resolve(out.blob) : fetch(out.url).then(function (r) { return r.blob(); })).then(function (b) { out.blob = out.blob || b; return lessonAudio(b); })
        .then(function (a) { out.audio = a; save(a); })
        .catch(function () { toast('Impossible d’extraire le son de cette vidéo sur ce navigateur.'); })
        .then(function () { aud.disabled = false; aud.innerHTML = lab; });
    });
    el.querySelector('[data-again]').addEventListener('click', again);
  }
  function unsupported(el, head, fallbackSay, lang, title) {
    el.innerHTML = head + '<div class="bm-note">La création vidéo n’est pas disponible sur ce navigateur (souvent un ancien iPhone). ' + (fallbackSay ? 'Voici la version <b>audio</b> :' : 'Ouvre Brio sur Android ou un ordinateur.') + '</div>';
    if (fallbackSay && HP().mp3) { var sub = document.createElement('div'); el.appendChild(sub); HP().mp3(sub, title, fallbackSay, lang); }
  }
  /* ===================================================================
     MÉMOIRE DES VIDÉOS : chaque vidéo générée reste attachée à son message.
     • même élément réutilisé quand le chat se redessine (aucune perte, même
       pendant l'enregistrement) ;
     • fichier vidéo gardé dans l'appareil (IndexedDB) → toujours là après un
       rechargement, un autre message ou le lendemain ;
     • plusieurs versions (16:9, 9:16, courte…) par vidéo.
  =================================================================== */
  var MEM = {}, BUSY = {}, MDB = null, MAX_KEEP = 24;
  function mdb() { if (MDB) return MDB; MDB = new Promise(function (res) { try { var r = indexedDB.open('brio-media', 1); r.onupgradeneeded = function () { r.result.createObjectStore('v'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } }); return MDB; }
  function idb(mode, fn) { return mdb().then(function (db) { if (!db) return null; return new Promise(function (res) { try { var tx = db.transaction('v', mode), st = tx.objectStore('v'), q = fn(st); if (q) { q.onsuccess = function () { res(q.result == null ? null : q.result); }; q.onerror = function () { res(null); }; } else { tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(null); }; } } catch (e) { res(null); } }); }); }
  function mget(k) { return idb('readonly', function (st) { return st.get(k); }); }
  function mput(k, list) {
    var rec = list.map(function (v) { return { blob: v.blob, mime: v.mime, name: v.name, vert: v.vert, label: v.label, t: v.t, chapters: v.chapters, cues: v.cues, checks: v.checks, review: v.review, noBurn: v.noBurn, subLang: v.subLang, url2: v.url2 }; });
    return idb('readwrite', function (st) { return st.put(rec, k); }).then(function () {
      return mget('__index').then(function (ix) { ix = (ix || []).filter(function (x) { return x.k !== k; }); ix.push({ k: k, t: Date.now() });
        var drop = ix.length > MAX_KEEP ? ix.splice(0, ix.length - MAX_KEEP) : [];
        return idb('readwrite', function (st) { st.put(ix, '__index'); drop.forEach(function (d) { st.delete(d.k); }); return null; }); }); });
  }
  /* ---------- option : copie des vidéos dans Firebase Storage (tous les appareils) ---------- */
  var STO = null;
  function ensureStorage() { if (STO) return STO; STO = new Promise(function (res) {
      if (!window.PB_VIDEO_CLOUD || !window.firebase || !firebase.apps || !firebase.apps.length) { res(null); return; }
      function ok() { try { res(firebase.storage()); } catch (e) { res(null); } }
      if (firebase.storage) { ok(); return; } var v = (firebase.SDK_VERSION || '10.12.5'), sc = document.createElement('script'); sc.src = 'https://www.gstatic.com/firebasejs/' + v + '/firebase-storage-compat.js'; sc.onload = ok; sc.onerror = function () { res(null); }; document.head.appendChild(sc); });
    return STO; }
  function cloudUp(key, v, onDone) {
    ensureStorage().then(function (st) { var u = st && firebase.auth && firebase.auth().currentUser; if (!u || !v.blob) return;
      var slug = String(v.label || 'video').normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'video', ext = String(v.mime).indexOf('mp4') >= 0 ? 'mp4' : 'webm';
      var ref = st.ref('users/' + u.uid + '/videos/' + key + '/' + slug + '.' + ext);
      return ref.put(v.blob, { contentType: v.mime }).then(function () { return ref.getDownloadURL(); }).then(function (url) {
        v.url2 = url; var md = HP().media ? HP().media(key) : null, cl = ((md && md.cloud) || []).filter(function (c) { return c.label !== v.label; });
        cl.push({ label: v.label, url: url, vert: !!v.vert, name: v.name }); if (HP().patch) HP().patch(key, { cloud: cl }); if (onDone) onDone(); });
    }).catch(function () {}); }
  function persist(el, head, idle, show) {
    var key = el.dataset && el.dataset.mkey; if (!key) { idle(); return null; }
    function restore(list) { MEM[key] = list; var last = list[list.length - 1]; last.saved = true; show(last, list); }
    el.__brioRestore = restore;
    if (BUSY[key]) { var f = progressUI(el, head); BUSY[key].subs.push(f); f(BUSY[key].last[0], BUSY[key].last[1]); }
    else if (MEM[key] && MEM[key].length) restore(MEM[key]);
    else { idle(); mget(key).then(function (list) {
      if (list && list.length && el.querySelector('.bm-btn') && !BUSY[key]) { restore(list); return; }
      /* rien sur cet appareil : versions synchronisées dans le cloud ? */
      var md = HP().media ? HP().media(key) : null; if (md && md.cloud && md.cloud.length && el.querySelector('.bm-btn') && !BUSY[key]) restore(md.cloud.map(function (c) { return { url: c.url, mime: 'video/mp4', name: c.name || 'brio-video', vert: c.vert, label: c.label + ' · ☁️', cloud: true }; })); }); }
    if (!el.__brioListen) { el.__brioListen = true; window.addEventListener('brio-media-saved', function (e) { if (e.detail && e.detail.key === key && !el.__live && el.querySelector('.bm-btn,.bm-stat') && MEM[key]) restore(MEM[key]); }); }
    return {
      start: function (prog) { BUSY[key] = { subs: [], last: [0, 'voice'] }; var w = function (v, ph) { prog(v, ph); var B = BUSY[key]; if (!B) return; B.last = [v, ph]; B.subs.forEach(function (g) { try { g(v, ph); } catch (e) {} }); }; w.step = prog.step; return w; },
      fail: function () { delete BUSY[key]; },
      done: function (out, meta) { delete BUSY[key]; var v = { blob: out.blob, mime: out.mime, name: meta.name, vert: meta.vert, label: meta.label, t: Date.now(), chapters: out.chapters, cues: out.cues, checks: out.checks, review: out.review, noBurn: out.noBurn, subLang: out.subLang };
        var list = (MEM[key] || []).filter(function (x) { return x.label !== meta.label; }); list.push(v); MEM[key] = list; v.saved = true;
        mput(key, list).catch(function () {}); try { window.dispatchEvent(new CustomEvent('brio-media-saved', { detail: { key: key } })); } catch (e) {}
        if (window.PB_VIDEO_CLOUD) cloudUp(key, v, function () { mput(key, MEM[key] || list).catch(function () {}); var n = el.querySelector('.bv-saved'); if (n) n.textContent = '☁️ Sur tous tes appareils'; });
        return { v: v, list: list }; }
    };
  }

  /* traduction des sous-titres (vidéo française → sous-titres arabes, et inversement) */
  async function translateSubs(scenes, to, second) {
    var segs = []; scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { segs.push(sg); }); });
    if (!segs.length || typeof window.PB_rawAI !== 'function') return false;
    var tgt = to === 'ar' ? 'arabe standard (الفصحى), clair pour un lycéen marocain' : 'français simple';
    for (var i = 0; i < segs.length; i += 40) {
      var part = segs.slice(i, i + 40), src = part.map(function (g, k) { return (k + 1) + '. ' + String(g.show || g.say).replace(/[\u2066-\u2069]/g, '').replace(/\u00A0/g, ' '); }).join('\n'), raw = '';
      try { raw = await window.PB_rawAI([{ role: 'system', content: 'Tu traduis des sous-titres de cours en ' + tgt + '. Garde les formules, nombres et unités tels quels (ex. Ec = ½ × 2 × 3² = 9 J). Réponds UNIQUEMENT par un tableau JSON de chaînes, exactement ' + part.length + ' éléments, dans le même ordre.' }, { role: 'user', content: src }]); } catch (e) { return false; }
      var arr = parseJSONLoose(raw, '[', ']');
      if (!Array.isArray(arr) || arr.length !== part.length) return false;
      part.forEach(function (g, k) { var tr = String(arr[k] || '').trim(); tr = arFix(tr, ''); if (second) g.sub2 = tr; else g.sub = tr || g.show; g._subL = null; });
    }
    return true;
  }
  function fmtT(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function srtOf(cues) { function ts(x) { var ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sx = Math.floor(ms / 1000) % 60, r = ms % 1000; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(sx).padStart(2, '0') + ',' + String(r).padStart(3, '0'); }
    return cues.map(function (c, i) { return (i + 1) + '\n' + ts(c.s) + ' --> ' + ts(c.e) + '\n' + c.text; }).join('\n\n') + '\n'; }
  function vttOf(cues) { return 'WEBVTT\n\n' + srtOf(cues).replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, '$1.$2'); }
  /* sous la vidéo : chapitres cliquables, sous-titres .srt, mini-quiz de compréhension */
  function extras(el, v, ctx) {
    var box = document.createElement('div'); box.className = 'bv-extra'; var vid = el.querySelector('video');
    var ch = (v.chapters || []).filter(function (c) { return c.kind !== 'outro'; });
    var AR = ctx && ctx.ask && ctx.ask.lang === 'ar';
    var row = '<div class="bv-tools bv-row2">';
    if (ctx && ctx.ask && ctx.ask.slides) row += '<button type="button" class="bv-tool bv-fyb" data-fy><i>🎤</i><span><b>' + (AR ? 'اشرحه لـ Brio' : 'Explique-le à Brio') + '</b><small>' + (AR ? 'تشرح، Brio يجد ما ينقص' : 'Tu expliques, Brio trouve tes trous') + '</small></span></button>';
    if (ctx && ctx.ask && ctx.ask.slides) row += '<button type="button" class="bv-tool" data-memo><i>🗂️</i><span><b>' + (AR ? 'بطاقة ملخص' : 'Fiche mémo') + '</b><small>' + (AR ? 'الدرس في صورة واحدة' : 'La leçon en une image') + '</small></span></button>';
    if (ctx && ctx.quiz) row += '<button type="button" class="bv-tool bv-qz" data-qz><i>🧠</i><span><b>' + (AR ? 'تحقق من فهمك' : 'Vérifie que tu as compris') + '</b><small>' + (AR ? '3 أسئلة سريعة مصححة' : '3 questions rapides, corrigées') + '</small></span></button>';
    box.innerHTML += row + '</div>';
    if (ch.length > 2) box.innerHTML += '<details class="bv-toc" open><summary>📑 ' + (AR ? 'الفصول' : 'Chapitres') + ' <span class="n">' + ch.length + '</span><span class="now"></span></summary><div class="bv-chap"' + (AR ? ' dir="rtl" lang="ar"' : ' dir="ltr"') + '>'
      + ch.map(function (c) { return '<button type="button" data-t="' + c.t + '"' + (c.kind === 'question' ? ' class="q"' : '') + '><time>' + fmtT(c.t) + '</time><span>' + (c.kind === 'question' ? '❓ ' : '') + esc(c.title) + '</span></button>'; }).join('') + '</div></details>';
    if (v.review && (v.review.n || v.review.ai)) box.innerHTML += '<details class="bv-revd"><summary>🔎 ' + (AR ? 'راجعها Brio قبل الإنشاء' : 'Relue par Brio avant la fabrication') + ' <span class="n">' + (v.review.n ? v.review.n + (AR ? ' تصحيح' : ' correction' + (v.review.n > 1 ? 's' : '')) : (AR ? 'لا أخطاء' : 'aucune erreur')) + '</span></summary>'
      + (v.review.notes && v.review.notes.length ? '<ul>' + v.review.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '<p>' + (AR ? 'الرياضيات والأشكال والصوت متناسقة.' : 'Maths, figures et voix sont cohérentes : rien à corriger.') + '</p>') + '</details>';
    el.appendChild(box);
    var bar = el.querySelector('.bv-bar2');
    if (v.cues && v.cues.length && bar) { var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'bv-ic'; sb.setAttribute('data-srt', ''); sb.title = AR ? 'تحميل الترجمة (.srt)' : 'Télécharger les sous-titres (.srt)'; sb.innerHTML = '<span class="e">📝</span>' + (AR ? 'الترجمة' : 'Sous-titres'); var sv = bar.querySelector('.bv-saved2'); bar.insertBefore(sb, sv || null); }
    var mb = box.querySelector('[data-memo]'); if (mb) mb.addEventListener('click', function () { if (window.PB_memo) window.PB_memo({ slides: ctx.ask.slides, title: ctx.ask.title }); });
    box.querySelectorAll('[data-t]').forEach(function (b) { b.addEventListener('click', function () { if (!vid) return; try { vid.currentTime = +b.getAttribute('data-t') + .05; vid.play().catch(function () {}); } catch (e) {} box.querySelectorAll('[data-t]').forEach(function (x) { x.classList.toggle('on', x === b); }); }); });
    if (vid && ch.length > 2) vid.addEventListener('timeupdate', function () { var t = vid.currentTime, on = null; box.querySelectorAll('[data-t]').forEach(function (b) { if (+b.getAttribute('data-t') <= t + .1) on = b; }); box.querySelectorAll('[data-t]').forEach(function (b) { b.classList.toggle('on', b === on); }); });
    var now = box.querySelector('.bv-toc .now');
    if (vid && ch.length > 2) vid.addEventListener('timeupdate', function () { var on = box.querySelector('.bv-chap button.on'); if (now) now.textContent = on ? on.querySelector('span').textContent : '';
      box.querySelectorAll('.bv-chap button').forEach(function (b) { b.classList.toggle('past', +b.getAttribute('data-t') < vid.currentTime && !b.classList.contains('on')); }); });
    var srt = el.querySelector('[data-srt]'); if (srt) srt.addEventListener('click', function () { try { (HP().dl || function () {})(new Blob([srtOf(v.cues)], { type: 'application/x-subrip' }), (v.name || 'brio-video') + '.srt'); } catch (e) {} });
    /* vidéo sans sous-titres incrustés : sous-titres activables dans le lecteur */
    if (vid && v.cues && v.cues.length && v.noBurn) { try { var tr = document.createElement('track'); tr.kind = 'subtitles'; tr.label = v.subLang === 'ar' ? 'العربية' : 'Français'; tr.srclang = v.subLang || 'fr'; tr.src = URL.createObjectURL(new Blob([vttOf(v.cues)], { type: 'text/vtt' })); vid.appendChild(tr); } catch (e) {} }
    var qz = box.querySelector('[data-qz]'); if (qz) qz.addEventListener('click', function () { ctx.quiz(box, qz); });
    var fyb = box.querySelector('[data-fy]'); if (fyb) fyb.addEventListener('click', function () { var ex = box.querySelector('.bv-fy'); if (ex) { ex.remove(); fyb.classList.remove('on'); return; } fyb.classList.add('on'); feynman(box.querySelector('.bv-tools') ? box : box, ctx); var np = box.querySelector('.bv-fy'); if (np) { box.querySelector('.bv-tools').after(np); try { np.querySelector('textarea').focus(); } catch (e) {} } });
    if (ctx && ctx.ask && vid) { try { askTeacher(el, v, vid, box, ctx.ask); } catch (e) {} }
    if (vid && v.checks && v.checks.length) { try { quizStops(el, vid, v.checks.map(function (c) { return Object.assign({}, c); }), AR, ctx, v); } catch (e) {} }
    try { resumeAndSeries(el, vid, v, ctx, box, AR); } catch (e) {}
    /* mode classe : retours en arrière (passages revus) + envoi des résultats */
    if (vid && ctx && ctx.track) { var lastT = 0; vid.addEventListener('timeupdate', function () { if (!vid.seeking) lastT = vid.currentTime; });
      vid.addEventListener('seeking', function () { if (vid.currentTime < lastT - 3) { var ci = 0; (v.chapters || []).forEach(function (c, i) { if (c.t <= vid.currentTime + .05) ci = i; }); ctx.track('rewind', { c: ci }); } lastT = vid.currentTime; });
      ['pause', 'ended'].forEach(function (ev) { vid.addEventListener(ev, function () { ctx.track('flush'); }); }); }
    /* professeur : envoyer cette vidéo à une de ses classes */
    if (ctx && !ctx.cls && ctx.ask && ctx.ask.slides && window.BrioClasse && window.BrioClasse.owned().length) {
      var tl = box.querySelector('.bv-tools'); if (tl) { var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'bv-tool'; cb.innerHTML = '<i>🏫</i><span><b>' + (AR ? 'أرسل إلى قسمي' : 'Envoyer à ma classe') + '</b><small>' + (AR ? 'تابع نتائج التلاميذ' : 'Suis les résultats de tes élèves') + '</small></span>'; tl.appendChild(cb);
        cb.addEventListener('click', function () { var O = window.BrioClasse.owned(), pick = O.length === 1 ? O[0] : null;
          if (!pick) { var nm = prompt((AR ? 'أي قسم؟ ' : 'Quelle classe ? ') + O.map(function (c, i) { return (i + 1) + ') ' + c.name; }).join('  '), '1'); pick = O[(+nm || 1) - 1]; } if (!pick) return;
          cb.disabled = true; window.BrioClasse.assign(pick.code, { title: ctx.ask.title, slides: ctx.ask.slides, lang: ctx.ask.lang }).then(function () { cb.querySelector('small').textContent = '✓ ' + (AR ? 'أرسلت إلى ' : 'Envoyée à ') + pick.name; if (HP().toast) HP().toast('🏫 Vidéo envoyée à « ' + pick.name + ' »'); })
            .catch(function (e) { cb.disabled = false; if (HP().toast) HP().toast(window.BrioClasse.errMsg(e)); }); }); } }
  }
  /* ===================================================================
     « LÈVE LA MAIN » : l'élève met la vidéo en pause et pose sa question.
     Brio sait exactement où il en est (chapitre, phrases qui viennent d'être
     dites, cours officiel du site) et répond comme un professeur : il
     reformule, réexplique autrement, donne un exemple, vérifie par une
     mini-question — à l'écrit et à voix haute — puis la vidéo reprend.
  =================================================================== */
  var ASKCHIPS = [['🤔 Je n’ai pas compris ce passage', 'Je n’ai pas compris ce passage. Peux-tu me le réexpliquer plus en détail, étape par étape ?'], ['🪜 Plus simplement', 'Explique-moi ce passage plus simplement, avec des mots de tous les jours.'],
    ['🔢 Un autre exemple', 'Donne-moi un autre exemple chiffré pour bien comprendre ce passage.'], ['❓ Pourquoi ?', 'Pourquoi c’est comme ça ? Explique-moi l’idée qui se cache derrière.'], ['🎯 Un exercice ciblé', 'Donne-moi un exercice court et ciblé sur ce passage, adapté à mon niveau, puis corrige-moi étape par étape.']];
  var ASKCHIPS_AR = [['🤔 لم أفهم هذا الجزء', 'لم أفهم هذا الجزء، هل يمكنك شرحه بتفصيل خطوة بخطوة؟'], ['🪜 بشكل أبسط', 'اشرح لي هذا الجزء بطريقة أبسط.'], ['🔢 مثال آخر', 'أعطني مثالاً آخر بالأرقام.'], ['❓ لماذا؟', 'لماذا؟ اشرح لي الفكرة.'], ['🎯 تمرين موجّه', 'أعطني تمرينا قصيرا وموجّها حول هذا الجزء، ثم صحّح لي خطوة بخطوة.']];
  function askTeacher(el, v, vid, box, A) {
    var ar = A.lang === 'ar', key = A.key, course = null, hist = [], speakOn = true;
    try { speakOn = localStorage.getItem('brio_ask_voice') !== '0'; } catch (e) {}
    var wrap = document.createElement('div'); wrap.className = 'bv-vwrap'; vid.parentNode.insertBefore(wrap, vid); wrap.appendChild(vid);
    var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'bv-askchip'; chip.innerHTML = ar ? '✋ سؤال عن هذا الجزء؟' : '✋ Une question sur ce passage ?'; wrap.appendChild(chip);
    var hand = document.createElement('button'); hand.type = 'button'; hand.className = 'bv-tool bv-hand'; hand.innerHTML = ar ? '<i>✋</i><span><b>اطرح سؤالاً على Brio</b><small>يوقف الفيديو ويشرح لك هذا الجزء</small></span>' : '<i>✋</i><span><b>Lever la main</b><small>Brio met en pause et réexplique ce passage</small></span>'; box.querySelector('.bv-row2').prepend(hand);
    var panel = document.createElement('div'); panel.className = 'bv-ask'; panel.hidden = true; box.querySelector('.bv-row2').after(panel);
    vid.addEventListener('pause', function () { if (!vid.ended && vid.currentTime > .4 && panel.hidden) chip.classList.add('on'); });
    vid.addEventListener('play', function () { chip.classList.remove('on'); try { HP().hush && HP().hush(); } catch (e) {} });
    chip.addEventListener('click', function () { open(); }); hand.addEventListener('click', function () { open(); });
    function where() {
      var t = vid.currentTime || 0, ch = null; (v.chapters || []).forEach(function (c) { if (c.t <= t + .05) ch = c; });
      var said = (v.cues || []).filter(function (c) { return c.s <= t + .3 && c.e >= t - 22; }).map(function (c) { return c.text; }), cur = (v.cues || []).filter(function (c) { return c.s <= t + .3; }).pop();
      if (!said.length && ch) { var sl = A.slides.filter(function (s) { return mathShow(String(s.t || '')) === ch.title; })[0]; if (sl) said = [String(sl.say || '').slice(0, 400)]; }
      return { t: t, chap: ch ? ch.title : '', said: said.slice(-4).join(' '), cur: cur ? cur.text : '', from: cur ? cur.s : (ch ? ch.t : Math.max(0, t - 8)) };
    }
    function open(preset) {
      try { vid.pause(); } catch (e) {} chip.classList.remove('on'); var w = where(); panel.__w = w; panel.hidden = false;
      panel.innerHTML = '<div class="bv-ask-h"><span class="bv-ask-av">✦</span><div><b>' + (ar ? 'Brio يستمع إليك' : 'Brio t’écoute') + '</b><span>' + (ar ? 'توقف عند ' : 'Pause à ') + fmtT(w.t) + (w.chap ? ' · ' + esc(w.chap) : '') + '</span></div>'
        + '<button type="button" class="bv-ask-x" title="Fermer">×</button></div>'
        + (w.cur ? '<blockquote class="bv-ask-q">« ' + esc(w.cur) + ' »</blockquote>' : '')
        + '<div class="bv-ask-log"></div>'
        + '<div class="bv-ask-chips">' + (ar ? ASKCHIPS_AR : ASKCHIPS).map(function (c, i) { return '<button type="button" data-c="' + i + '">' + c[0] + '</button>'; }).join('') + '</div>'
        + '<form class="bv-ask-in"><input type="text" placeholder="' + (ar ? 'اكتب سؤالك…' : 'Écris ta question sur ce passage…') + '" maxlength="400"' + (ar ? ' dir="rtl"' : '') + '>' + ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="bv-mic" title="Dicter">🎤</button>' : '') + '<button type="submit" class="bv-send" title="Envoyer">➤</button></form>'
        + '<div class="bv-ask-foot"><button type="button" class="bv-ghost" data-back>↺ ' + (ar ? 'أعد هذا الجزء' : 'Revoir ce passage') + '</button><button type="button" class="bv-ghost" data-resume>▶ ' + (ar ? 'تابع الفيديو' : 'Reprendre la vidéo') + '</button><label class="bv-ask-vo"><input type="checkbox"' + (speakOn ? ' checked' : '') + '> 🔊 ' + (ar ? 'الإجابة بالصوت' : 'Réponse à voix haute') + '</label></div>';
      var log = panel.querySelector('.bv-ask-log'), inp = panel.querySelector('input[type=text]');
      hist.forEach(function (h) { if (Math.abs(h.t - w.t) < 40) addQA(log, h.q, h.a); });
      panel.querySelector('.bv-ask-x').addEventListener('click', close);
      panel.querySelector('[data-resume]').addEventListener('click', function () { close(); try { vid.play(); } catch (e) {} });
      panel.querySelector('[data-back]').addEventListener('click', function () { try { HP().hush && HP().hush(); vid.currentTime = Math.max(0, w.from - .2); vid.play(); } catch (e) {} close(); });
      panel.querySelector('.bv-ask-vo input').addEventListener('change', function (e) { speakOn = e.target.checked; try { localStorage.setItem('brio_ask_voice', speakOn ? '1' : '0'); } catch (x) {} if (!speakOn && HP().hush) HP().hush(); });
      panel.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { send((ar ? ASKCHIPS_AR : ASKCHIPS)[+b.getAttribute('data-c')][1]); }); });
      panel.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var q = inp.value.trim(); if (q) { inp.value = ''; send(q); } });
      var mic = panel.querySelector('.bv-mic'); if (mic) mic.addEventListener('click', function () { var SR = window.SpeechRecognition || window.webkitSpeechRecognition, r = new SR(); r.lang = ar ? 'ar-SA' : 'fr-FR'; r.interimResults = true; mic.classList.add('rec');
        r.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; inp.value = t; }; r.onend = function () { mic.classList.remove('rec'); if (inp.value.trim()) { var q = inp.value.trim(); inp.value = ''; send(q); } }; try { r.start(); } catch (x) { mic.classList.remove('rec'); } });
      try { panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      if (preset) send(preset); else try { inp.focus({ preventScroll: true }); } catch (e) {}
    }
    function close() { panel.hidden = true; try { HP().hush && HP().hush(); } catch (e) {} }
    function addQA(log, q, a) { var u = document.createElement('div'); u.className = 'bv-ask-me'; u.textContent = q; log.appendChild(u);
      var r = document.createElement('div'); r.className = 'bv-ask-ans'; if (a) r.appendChild(HP().rich ? HP().rich(a) : document.createTextNode(a)); log.appendChild(r); return r; }
    async function send(q) {
      var w = panel.__w || where(), log = panel.querySelector('.bv-ask-log'), r = addQA(log, q, ''); r.innerHTML = '<span class="bv-dots"><i></i><i></i><i></i></span> ' + (ar ? 'Brio يفكر…' : 'Brio réfléchit à la meilleure explication…');
      panel.querySelectorAll('[data-c],.bv-send').forEach(function (b) { b.disabled = true; });
      if (course === null) { course = ''; try { var cf = window.__brioCourseFor && await window.__brioCourseFor(A.title + ' ' + (w.chap || '')); if (cf && cf.text) course = cf.text.slice(0, 3000); } catch (e) {} }
      var script = A.slides.map(function (s) { return '• ' + mathShow(String(s.t || '')) + ' : ' + mathShow(String(s.say || '')).slice(0, 320); }).join('\n').slice(0, 3500);
      var sys = 'Tu es Brio, un professeur de lycée (1ère Bac Sciences Maths, Maroc) exceptionnel, chaleureux et précis. Un élève regarde TA vidéo de cours « ' + A.title + ' ». Il vient de la mettre en PAUSE et lève la main pour te poser une question. '
        + 'Réponds comme un vrai professeur en classe : 1) montre que tu as compris ce qui le bloque (une phrase) ; 2) réexplique CE PASSAGE autrement et plus en détail, en remontant à l\'ORIGINE (d\'où vient l\'idée, pourquoi c\'est vrai) avant le calcul : étapes numérotées, une image ou analogie concrète, un exemple chiffré ; 3) relie au passage de la vidéo ; 4) termine par UNE mini-question de vérification (avec la réponse cachée entre parenthèses à la fin : « (Réponse : …) »). '
        + 'Ton bref et élégant : 120 à 220 mots, Markdown léger (gras, listes), formules en LaTeX entre $…$. Ne répète pas toute la leçon, concentre-toi sur le passage. ' + (ar ? 'Réponds entièrement en arabe standard clair. ' : 'Réponds en français. ')
        + '\n\nPLAN DE LA VIDÉO :\n' + script + (course ? '\n\nCOURS OFFICIEL DU SITE (référence, reste fidèle) :\n' + course : '');
      var msgs = [{ role: 'system', content: sys }];
      hist.slice(-3).forEach(function (h) { msgs.push({ role: 'user', content: h.q }); msgs.push({ role: 'assistant', content: h.a }); });
      msgs.push({ role: 'user', content: 'Moment de la vidéo : ' + fmtT(w.t) + (w.chap ? ' — partie « ' + w.chap + ' »' : '') + '.\nCe que tu venais de dire : « ' + (w.said || w.cur || '…') + ' »\n\nMa question : ' + q });
      var ans = ''; try { ans = typeof window.PB_rawAI === 'function' ? await window.PB_rawAI(msgs) : ''; } catch (e) { ans = ''; }
      panel.querySelectorAll('[data-c],.bv-send').forEach(function (b) { b.disabled = false; });
      if (!ans) { r.innerHTML = '<span class="bv-ask-err">' + (ar ? 'تعذر الاتصال بـ Brio. حاول مرة أخرى.' : 'Brio n’a pas pu répondre (connexion ?). Réessaie dans un instant.') + '</span>'; return; }
      ans = String(ans).trim(); r.innerHTML = '';
      /* la mini-question finale : réponse masquée, révélée au clic */
      var hid = null, show2 = ans.replace(/\s*\(\s*(?:Réponse|réponse|الجواب|الإجابة)\s*:\s*([^)]+)\)\s*\.?\s*$/, function (m, x) { hid = x.trim(); return ''; });
      var rich = HP().rich ? HP().rich(show2) : document.createTextNode(show2); r.appendChild(rich); r.classList.add('in');
      if (hid) { var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'bv-reveal'; rb.textContent = ar ? 'إظهار الجواب' : 'Voir la réponse'; var tgt = rich.lastElementChild || rich; tgt.appendChild(document.createTextNode(' ')); tgt.appendChild(rb);
        rb.addEventListener('click', function () { var sp = document.createElement('span'); sp.className = 'bv-revealed'; sp.textContent = '✓ ' + hid; rb.replaceWith(sp); }); }
      try { r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      if (speakOn && HP().speak) HP().speak(show2, ar ? 'ar' : 'fr', null, 'lesson');
      var item = { t: +w.t.toFixed(1), q: q, a: ans, ctx: w.chap }; hist.push(item);
      if (key && HP().patch) { var md = HP().media ? HP().media(key) : null; HP().patch(key, { qa: ((md && md.qa) || []).concat([item]).slice(-12) }); }
      try { if (window.PB_award) window.PB_award(3, 'question posée pendant la vidéo'); } catch (e) {}
      paintHist();
    }
    /* questions déjà posées sur cette vidéo : repères cliquables */
    var hl = document.createElement('div'); hl.className = 'bv-asked'; box.appendChild(hl);
    function paintHist() { if (!hist.length) { hl.innerHTML = ''; return; }
      hl.innerHTML = '<span>💬 ' + (ar ? 'أسئلتك' : 'Tes questions') + '</span>' + hist.map(function (h, i) { return '<button type="button" data-h="' + i + '"><b>' + fmtT(h.t) + '</b> ' + esc(String(h.q).slice(0, 42)) + (h.q.length > 42 ? '…' : '') + '</button>'; }).join('');
      hl.querySelectorAll('[data-h]').forEach(function (b) { b.addEventListener('click', function () { var h = hist[+b.getAttribute('data-h')]; try { vid.currentTime = h.t; } catch (e) {} open(); var log = panel.querySelector('.bv-ask-log'); log.innerHTML = ''; addQA(log, h.q, h.a); }); }); }
    try { var md0 = key && HP().media ? HP().media(key) : null; if (md0 && md0.qa) hist = md0.qa.slice(); } catch (e) {}
    paintHist();
  }
  function hasImg(sl) { return (sl || []).some(function (s) { return s && (s.img || (s.ann && s.ann.length)); }); }
  /* v245 — scénario BVS (brio-vscript.js) → vidéo : validé AVANT le rendu (structure, synchronisation, calculs), puis rendu par le moteur de cours */
  function scenarioCard(el, sc, opts) { opts = opts || {}; var VS = window.BrioVScript; if (!VS) { el.textContent = 'Module de scénario absent.'; return null; }
    var v = VS.validate(sc, { compile: compile }); el.__bvs = v;
    if (!v.ok) { css(); el.innerHTML = '<div class="bm-head">' + esc(sc && sc.titre || 'Scénario') + '</div><div class="bm-note"><b>Scénario refusé avant le rendu</b> :<br>' + v.errors.slice(0, 6).map(esc).join('<br>') + '</div>'; return v; }
    lessonCard(el, VS.compile(sc), opts.lang || 'fr', sc.titre, Object.assign({ bvs: 1 }, opts)); return v; }
  function lessonCard(el, slides, lang, title, opts) {
    css(); slides = HP().norm ? HP().norm(slides) : slides; title = title || 'Vidéo de cours'; opts = opts || {};
    var head = '<div class="bm-head">' + (window.PB_icon ? '<span class="bm-hic">' + window.PB_icon('video') + '</span>' : '🎬 ') + '<span dir="auto">' + esc(title) + '</span></div>', AR = lang === 'ar';
    if (!slides || !slides.length) { el.innerHTML = head + '<div class="bm-note">Diapositives manquantes.</div>'; return; }
    var say = slides.map(function (s) { return s.say || ((s.t || '') + '. ' + (s.p || []).join('. ')); }).join(' ');
    if (!supported() && !fastCapable()) { unsupported(el, head, say, lang, title); return; }
    var key = el.dataset && el.dataset.mkey, md0 = key && HP().media ? HP().media(key) : null;
    var orig = (md0 && md0.orig) ? (HP().norm ? HP().norm(md0.orig) : md0.orig) : slides.slice();   /* plan d'origine (avant modifications) */
    var work = slides.slice(), reviewed = !!(md0 && md0.reviewed) || !!opts.cls || !!opts.exact || !!opts.local, revNotes = (md0 && md0.revNotes) || [], deep = null, planOpen = false;
    var pref = {}; try { pref = JSON.parse(localStorage.getItem('brio_video_pref') || '{}') || {}; } catch (e) {}
    var other = AR ? 'fr' : 'ar', both = AR ? 'ar+fr' : 'fr+ar';
    var state = { fmt: opts.fmt === 'v' ? 'v' : (opts.fmt === 'h' ? 'h' : (pref.fmt || 'h')), mus: pref.mus !== false, len: 's', voice: (function () { var own = !!(window.BrioVoice && BrioVoice._voices && BrioVoice._voices.own), g = window.BrioVoice ? BrioVoice.pref().g : 'female', v = g === 'studio' ? 's' : g === 'own' && own ? 'o' : g === 'male' ? 'm' : g === 'female' ? 'f' : 'o';   /* toujours la voix choisie dans 🎙️ */ return v === 's' && !(window.PB_isPremium && window.PB_isPremium()) ? (own ? 'o' : 'f') : v === 'o' && !own ? 'f' : v; })(), rate: pref.rate || '1', sl: AR ? 'ar' : (pref.sl && pref.sl !== 'ar' && pref.sl !== 'ar+fr' ? pref.sl : 'fr') };
    if (studioReady()) { var pv = String(pref.vk || ''); state.voice = /^(A|M|k:(studio|nicolas|elodie|tariq|hoda))$/.test(pv) ? pv : state.voice === 's' ? 'k:studio' : 'A'; }   /* casting Studio : Auto par défaut */
    state.lg = 'auto'; var trCache = {}, dlgCache = {}, diaCache = null, lgBusy = false, lgErr = '';
    var DOMH = opts.subj || (md0 && md0.subj) || '', SEC = +(opts.sec || (md0 && md0.sec) || 0), COURSE = opts.course != null ? opts.course : (md0 && md0.course != null ? md0.course : null);
    function domNow(cur) { return domainOf(cur || work, title, lang, DOMH); }
    /* texte du cours officiel (grounding) : mémoire de la page, sinon on le retrouve à partir du titre du cours */
    async function courseText() { if (!COURSE) return ''; try { var m = window.__brioCourseTxt && window.__brioCourseTxt[COURSE]; if (m) return m; if (window.__brioCourseFor) { var r = await Promise.race([window.__brioCourseFor(String(COURSE)), new Promise(function (ok) { setTimeout(ok, 6000); })]); if (r && r.text) return r.text; } } catch (e) {} return ''; }
    /* carte ouverte sans cours connu (vidéo demandée par l'IA, ancienne vidéo) : on cherche quand même le cours Brio correspondant */
    if (COURSE == null && !opts.cls && !opts.exact && window.findMatchingBrioLesson) { try { var q0 = [title].concat(slides.slice(0, 3).map(function (s) { return s && s.t || ''; })).join(' ');
      window.findMatchingBrioLesson(q0).then(function (r) { COURSE = r && r.title ? r.title : ''; if (!DOMH && r && r.subj) DOMH = r.subj; try { if (key && HP().patch) HP().patch(key, { course: COURSE, subj: DOMH || undefined }); } catch (e) {} try { if (el.querySelector('.bm-btn') && !el.querySelector('.bv-src')) idle(); } catch (e) {} }).catch(function () {}); } catch (e) {} }
    var VLOCK = String(opts.voice || (md0 && md0.voice) || ''); if (/^(M|k:(studio|nicolas|elodie|tariq|hoda))$/.test(VLOCK) && studioReady()) state.voice = VLOCK;   /* voix demandée dans le message : verrouillée pour toutes les scènes */
    try { if (window.BrioVoice && BrioVoice.studioCast && studioReady()) BrioVoice.studioCast().then(function () { try { if (VLOCK && /^(M|k:)/.test(VLOCK) && state.voice !== VLOCK && studioReady()) state.voice = VLOCK; if (el.querySelector('.bv-vp')) idle(); } catch (e) {} }); } catch (e) {}   /* noms affichés du casting (ex. narrateur) */
    if (!state.th) state.th = /^[stc]$/.test(pref.th || '') ? pref.th : 's';
    state.img = pref.img !== false; state.noimg = {};
    function photoStrip(host, cur, vert) { if (!host) return; var qs = []; cur.forEach(function (s) { if (s.photo && qs.indexOf(s.photo) < 0) qs.push(s.photo); });
      qs.slice(0, 10).forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.className = 'bv-ph' + (state.noimg[q.toLowerCase()] ? ' off' : ''); b.title = q; b.innerHTML = '<span class="bv-ph-w">…</span>'; host.appendChild(b);
        commonsPhoto(q, vert).then(function (ph) { if (!ph) { b.classList.add('none'); b.innerHTML = '<span class="bv-ph-w">' + (AR ? 'بلا صورة' : 'aucune image') + '</span>'; b.disabled = true; return; } b.innerHTML = '<img alt="" src="' + ph.url.replace(/"/g, '') + '"><i>×</i>'; b.title = q + ' — ' + photoCredit(ph); });
        b.addEventListener('click', function () { var k = q.toLowerCase(); state.noimg[k] = !state.noimg[k]; b.classList.toggle('off', !!state.noimg[k]); }); }); }
    function savePref() { try { localStorage.setItem('brio_video_pref', JSON.stringify({ img: state.img, th: state.th, fmt: state.fmt, mus: state.mus, rate: state.rate, sl: state.sl === 'none' ? 'none' : state.sl === both ? both : 'fr', vk: /^(A|M|k:)/.test(state.voice) ? state.voice : (pref.vk || '') })); } catch (e) {} }
    /* ---- Langue : Auto | Français | العربية (le scénario est traduit par l'IA, l'original reste en mémoire) ---- */
    function setLang(nl) { lang = nl; AR = nl === 'ar'; other = AR ? 'fr' : 'ar'; both = AR ? 'ar+fr' : 'fr+ar'; state.sl = AR ? 'ar' : 'fr';
      if (/^k:/.test(state.voice) && castList(nl).every(function (c) { return 'k:' + c.key !== state.voice; })) state.voice = 'A'; }
    var lang0 = lang;
    async function switchLang(target) {
      if (target === 'auto') target = lang0; if (target === lang || lgBusy) { idle(); return; }
      if (trCache[target]) { trCache[lang] = work; work = trCache[target]; setLang(target); dlgCache = {}; diaCache = null; idle(); return; }
      lgBusy = true; lgErr = ''; idle();
      try { var tr = await translateLesson(work, target, title); trCache[lang] = work; trCache[target] = tr; work = tr; orig = tr.slice(); setLang(target); dlgCache = {}; diaCache = null;
        if (key && HP().patch) HP().patch(key, { slides: work, orig: orig, lang: lang }); }
      catch (e) { try { console.warn('[Brio] traduction du scénario :', e && (e.message || e)); } catch (_) {} lgErr = target; state.lg = lang === lang0 ? 'auto' : lang; }
      lgBusy = false; idle(); }
    function voicePanel() {
      var prem = studioReady(), L = castList(lang), ap = prem ? autoCast(work, lang, title, state.len) : null;
      var lgRow = '<div class="bv-vrow"><span class="bv-lab">' + (AR ? 'اللغة' : 'Langue') + '</span>' + [['auto', 'Auto'], ['fr', 'Français'], ['ar', 'العربية']].map(function (x) { var on = (state.lg === x[0]) || (x[0] !== 'auto' && state.lg === 'auto' && false); return '<button type="button" class="bv-o' + (state.lg === x[0] ? ' on' : '') + '" data-lg="' + x[0] + '"' + (x[0] === 'ar' ? ' lang="ar" dir="rtl"' : '') + '>' + x[1] + '</button>'; }).join('')
        + '<span class="bv-vh">' + (lgBusy ? '<span class="bm-spin"></span> ' + (lang === 'ar' ? 'Traduction du scénario en français…' : 'ترجمة السيناريو إلى العربية…') : lgErr ? '⚠️ ' + (lgErr === 'ar' ? 'Traduction en arabe impossible pour l’instant.' : 'Traduction en français impossible pour l’instant.') + ' <button type="button" class="bv-ghost" data-lgretry="' + lgErr + '">↻ Réessayer</button>' : (AR ? 'الفيديو بالعربية' : 'Vidéo en français')) + '</span></div>';
      if (!prem) return '<div class="bv-vp">' + lgRow + '<div class="bv-vh">★ ' + (AR ? '5 أصوات استوديو (فرنسية/عربية) ووضع تعدد الأصوات مع Premium' : '5 voix Studio (FR / عربي) et le mode multi-voix avec Premium') + '</div></div>';
      var vRow = '<div class="bv-vrow"><span class="bv-lab">' + (AR ? 'الصوت' : 'Voix') + '</span>'
        + '<button type="button" class="bv-o' + (state.voice === 'A' ? ' on' : '') + '" data-vk="A">🤖 Auto</button>'
        + L.map(function (c) { return '<button type="button" class="bv-o' + (state.voice === 'k:' + c.key ? ' on' : '') + '" data-vk="k:' + c.key + '" title="' + esc(c.role) + '">' + c.ic + ' ' + esc(c.name) + '</button>'; }).join('')
        + '<button type="button" class="bv-o bv-mv' + (state.voice === 'M' ? ' on' : '') + '" data-vk="M">🎭 ' + (AR ? 'تعدد الأصوات' : 'Multi-voix') + '</button>'
        + '<button type="button" class="bv-o' + (/^[fmo]$/.test(state.voice) ? ' on' : '') + '" data-vk="' + (window.BrioVoice && BrioVoice._voices && BrioVoice._voices.own ? 'o' : 'f') + '">' + (AR ? 'صوت مجاني' : 'Voix gratuite') + '</button></div>';
      var hint = state.voice === 'A' ? (ap.mode === 'duo' ? (AR ? 'تلقائي : حوار بين ' : 'Auto : dialogue entre ') + ap.voices.map(castName).join(' & ') : (AR ? 'تلقائي : ' : 'Auto : ') + castName(ap.voice)) + (AR ? ' (حسب اللغة وأسلوب الموضوع)' : ' (selon la langue et le style du sujet)')
        : state.voice === 'M' ? (AR ? 'حوار / تناوب بين ' : 'Dialogue / alternance entre ') + (AR ? ['tariq', 'hoda'] : ['studio', 'elodie', 'nicolas']).map(castName).join(AR ? ' و' : ', ') + (AR ? ' — شارة صغيرة تُظهر من يتكلم' : ' — un petit badge indique qui parle')
        : /^k:/.test(state.voice) ? (castList().filter(function (c) { return 'k:' + c.key === state.voice; })[0] || {}).role || '' : (AR ? 'صوت Brio المجاني' : 'Voix gratuite de Brio');
      return '<div class="bv-vp">' + lgRow + vRow + '<div class="bv-vh"' + (AR ? ' dir="rtl" lang="ar"' : '') + '>' + esc(hint) + '</div></div>';
    }
    function wireVoice() {
      el.querySelectorAll('[data-lg]').forEach(function (b) { b.addEventListener('click', function () { var v = b.getAttribute('data-lg'); state.lg = v; lgErr = ''; switchLang(v); }); });
      var rb = el.querySelector('[data-lgretry]'); if (rb) rb.addEventListener('click', function () { var v = rb.getAttribute('data-lgretry'); state.lg = v; lgErr = ''; switchLang(v); });
      el.querySelectorAll('[data-vk]').forEach(function (b) { b.addEventListener('click', function () { state.voice = b.getAttribute('data-vk'); savePref(); idle(); }); }); }
    function saveWork() { reviewed = false; if (key && HP().patch) HP().patch(key, { slides: work, orig: orig, reviewed: 0, revNotes: [] }); }
    var capEx = null;
    function current() { var c = state.len === 'c' ? capsule(work, title, lang, capEx) : state.len === 'x' ? condense(work) : state.len === 'p' && deep ? deep : work;
      var max = state.len === 'c' ? (wordsOf(c) > 90 ? 90 : 0) : SEC && state.len === 's' ? budgetFor(SEC, lang) : 0; return max ? fitWords(c, max) : c; }   /* capsule : déjà construite pour 20–30 s (pas de coupe qui ferait sauter une puce) ; durée demandée → budget de mots */
    function idle() {
      var cur = current(), sc = lessonScenes(cur, lang, title, { dom: domNow(cur) }), nPh = cur.filter(function (s) { return s.photo; }).length, nG = cur.filter(function (s) { return s.g || s.v || s.tv || s.ts || s.fig || s.vspec; }).length, nQ = cur.filter(function (s) { return s.q; }).length, nC = cur.filter(function (s) { return s.calc && s.calc.length; }).length;
      var feat = [nG ? nG + ' animation' + (nG > 1 ? 's' : '') + ' (courbes, tableaux, expériences)' : '', nC ? nC + ' calcul' + (nC > 1 ? 's' : '') + ' au tableau' : '', nQ ? nQ + ' question' + (nQ > 1 ? 's' : '') + ' « À toi de jouer »' : ''].filter(Boolean).join(' · ');
      el.innerHTML = head + '<div class="bm-note">' + cur.length + (opts.local ? ' scènes calculées par Brio (aucun appel IA) · durée ' : ' diapositives expliquées par l’IA Brio · durée ') + estimate(sc, 0.9) + (feat ? ' · ' + feat : '') + '. Chaque point apparaît au moment où la voix l’explique.</div>'
        + (COURSE != null && !opts.local ? '<div class="bv-src' + (COURSE ? ' ok' : '') + '">' + (COURSE ? '📘 ' + (AR ? 'مبني على الدرس الرسمي في Brio: ' : 'Basé sur le cours officiel Brio : ') + '<b>' + esc(String(COURSE).replace(/^(تاريخ|جغرافيا)\s*—\s*/, '')) + '</b>' : '🌐 ' + (AR ? 'ثقافة عامة: لا يوجد درس مطابق في Brio' : 'Culture générale : aucun cours Brio correspondant')) + '</div>' : '')
        + (opts.local && opts.gate ? '<div class="bv-rev ok">🔬 ' + (AR ? 'دراسة محسوبة من طرف Brio' : 'Étude calculée et vérifiée par Brio : ' + opts.gate.faits + ' résultats exacts, figures calculées, aucune donnée inventée') + '</div>' : opts.gate && (opts.gate.corrections || opts.gate.retraits) ? '<div class="bv-rev">🔬 Contrôle scientifique : ' + (opts.gate.corrections ? opts.gate.corrections + ' correction' + (opts.gate.corrections > 1 ? 's' : '') : '') + (opts.gate.corrections && opts.gate.retraits ? ' · ' : '') + (opts.gate.retraits ? opts.gate.retraits + ' passage' + (opts.gate.retraits > 1 ? 's' : '') + ' hors sujet ou faux retiré' + (opts.gate.retraits > 1 ? 's' : '') : '') + '</div>' : '')
        + (opts.gate && opts.gate.manquants && opts.gate.manquants.length ? '<div class="bv-rev">⚠ ' + (AR ? 'أهداف غير مغطاة : ' : 'Objectifs demandés non couverts : ') + esc(opts.gate.manquants.slice(0, 6).join(', ')) + '</div>' : '')   /* v254 : couverture pédagogique signalée AVANT la fabrication */
        + (opts.exact ? '<div class="bv-rev ok">✅ ' + (AR ? 'محتوى مأخوذ من تصحيح ورقتك' : 'Contenu tiré de la correction de ta copie (rien d’inventé)') + '</div>' : reviewed ? '<div class="bv-rev ok">🔎 ' + (AR ? 'راجعها Brio' : 'Leçon relue par Brio') + (revNotes.length ? ' · ' + revNotes.length + ' correction' + (revNotes.length > 1 ? 's' : '') : ' · rien à corriger') + '</div>' : '<div class="bv-rev">🔎 ' + (AR ? 'سيراجع Brio الدرس قبل إنشاء الفيديو' : 'Brio relira la leçon (maths, figures, cohérence) avant de fabriquer la vidéo') + '</div>')
        + optsHTML([{ label: 'Version', k: 'len', items: opts.local ? [{ t: '🔬 Étude complète', v: 's' }, { t: '⚡ Express', v: 'x' }] : [{ t: '⏱️ Capsule 20 s', v: 'c' }, { t: '⚡ Express ~2 min', v: 'x' }, { t: 'Standard', v: 's' }, { t: '🔬 Approfondie', v: 'p' }] },
          { label: 'Format', k: 'fmt', items: [{ t: '🖥️ Horizontal 16:9', v: 'h' }, { t: '📱 Vertical 9:16', v: 'v' }] },
          { label: 'Voix', k: 'voice', items: studioReady() ? [] : (window.BrioVoice && BrioVoice._voices && BrioVoice._voices.own ? [{ t: '✨ ' + BrioVoice._voices.own.name, v: 'o' }] : []).concat([{ t: '👩 Féminine', v: 'f' }, { t: '👨 Masculine', v: 'm' }]) },
          { label: 'Thème', k: 'th', items: [{ t: '✦ Studio Brio', v: 's' }, { t: '🟩 Tableau noir', v: 't' }].concat(hasImg(cur) ? [] : [{ t: '📓 Cahier clair', v: 'c' }]) },
          { label: 'Débit', k: 'rate', items: [{ t: '🐢 Posé', v: '0.88' }, { t: 'Normal', v: '1' }, { t: '⚡ Rapide', v: '1.12' }] },
          { label: 'Sous-titres', k: 'sl', items: [{ t: AR ? 'العربية' : 'Français', v: AR ? 'ar' : 'fr' }, { t: other === 'ar' ? 'العربية' : 'Français', v: other }, { t: AR ? 'عربي + FR' : 'FR + عربي', v: both }, { t: 'Aucun', v: 'none' }] },
          { label: 'Options', multi: true, items: [{ t: 'Musique douce', k: 'mus' }].concat(nPh ? [{ t: '📷 Vraies images (' + nPh + ')', k: 'img' }] : []) }].filter(function (g) { return g.items.length; }), state) + voicePanel()
        + (nPh && state.img ? '<div class="bv-photos" aria-label="Images de la vidéo"><div class="bv-ph-h">' + (state.th === 's' ? (AR ? 'صور حقيقية حرة (ويكيميديا) — المس صورة لحذفها' : 'Images libres (Wikimedia Commons) — touche une image pour la retirer') : (AR ? 'الصور تظهر مع موضوع Studio Brio فقط' : 'Les images s’affichent avec le thème « Studio Brio »')) + '</div><div class="bv-ph-l"></div></div>' : '')
        + '<button type="button" class="bv-plan-t">✏️ ' + (planOpen ? (AR ? 'إخفاء الخطة' : 'Masquer le plan') : (AR ? 'عرض الخطة وتعديلها' : 'Voir et modifier le plan')) + ' <span>' + work.length + '</span></button><div class="bv-plan"' + (planOpen ? '' : ' hidden') + '></div>'
        + '<button class="bm-btn" type="button">▶ Générer la vidéo</button>';
      wireOpts(el, state, function () { savePref(); idle(); }); wireVoice();
      if (lgBusy) { var gb = el.querySelector('.bm-btn'); if (gb) gb.disabled = true; }
      if (nPh && state.img) photoStrip(el.querySelector('.bv-ph-l'), cur, state.fmt === 'v');
      var pt = el.querySelector('.bv-plan-t'), ph = el.querySelector('.bv-plan');
      function fillPlan() { ph.innerHTML = '<div class="bv-pl-h">' + (AR ? 'رتّب أو احذف أو عدّل الشرائح، ثم أنشئ الفيديو.' : 'Réordonne, retire ou modifie les diapos, puis génère la vidéo.') + ' <button type="button" class="bv-ghost" data-reset>↺ ' + (AR ? 'الخطة الأصلية' : 'Plan d’origine') + '</button></div><div class="bv-pl"></div>';
        planEditor(ph.querySelector('.bv-pl'), work, function () { saveWork(); var n = el.querySelector('.bm-note'); if (n) { var sc2 = lessonScenes(current(), lang, title, { dom: domNow() }); n.textContent = current().length + ' diapositives · durée ' + estimate(sc2, 0.9) + ' (plan modifié)'; } pt.querySelector('span').textContent = work.length; var rv = el.querySelector('.bv-rev'); if (rv) { rv.className = 'bv-rev'; rv.textContent = '🔎 Brio relira la leçon modifiée avant de fabriquer la vidéo'; } }, lang);
        ph.querySelector('[data-reset]').addEventListener('click', function () { work = orig.slice(); saveWork(); fillPlan(); pt.querySelector('span').textContent = work.length; }); }
      if (planOpen) fillPlan();
      pt.addEventListener('click', function () { planOpen = !planOpen; if (planOpen) { ph.hidden = false; fillPlan(); } else ph.hidden = true; pt.firstChild.textContent = '✏️ ' + (planOpen ? (AR ? 'إخفاء الخطة' : 'Masquer le plan') : (AR ? 'عرض الخطة وتعديلها' : 'Voir et modifier le plan')) + ' '; });
      el.querySelector('.bm-btn').addEventListener('click', go);
    }
    var P = null, fname = (HP().safe ? HP().safe(title) : 'brio-video');
    /* mini-quiz de compréhension, généré une fois puis gardé avec la vidéo */
    var quiz = function (box, btn) {
      var md = key && HP().media ? HP().media(key) : null, title2 = 'Quiz : ' + title;
      function run(qs) { var host = el.closest('.cp-msgs') || el.parentNode || document.body; if (typeof window.agQuizBuild !== 'function') return; var w = window.agQuizBuild(host, title2, qs); w.classList.add('bv-quizw'); box.appendChild(w); btn.remove(); try { w.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
      if (md && md.quiz && md.quiz.length) { run(md.quiz); return; }
      if (typeof window.PB_rawAI !== 'function') return;
      btn.disabled = true; btn.textContent = '⏳ Brio prépare 3 questions…';
      var lesson = work.map(function (s) { return '## ' + (s.t || '') + '\n' + (s.p || []).join('\n') + '\n' + (s.f ? 'Formule : ' + s.f + '\n' : '') + (s.rel || []).join('\n') + '\n' + (s.steps || []).join('\n') + '\n' + (s.say || ''); }).join('\n\n').slice(0, 7000);
      window.PB_rawAI([{ role: 'system', content: 'Tu es professeur (1ère Bac Sciences Maths, Maroc). À partir de cette leçon vidéo, écris 3 questions QCM qui vérifient la COMPRÉHENSION (pas la mémoire) : une question de sens, une application numérique, un piège classique. 4 choix chacune, une seule juste. Maths en clair (x², √, ½), sans LaTeX. ' + (AR ? 'Écris en arabe. ' : '') + 'Réponds UNIQUEMENT en JSON : [{"q":"…","choix":["…","…","…","…"],"correct":0,"exp":"explication courte"}]' }, { role: 'user', content: lesson }])
        .then(function (raw) { var a = String(raw || ''), x = a.indexOf('['), y = a.lastIndexOf(']'); var qs = JSON.parse(a.slice(x, y + 1)); qs = qs.filter(function (q) { return q && q.q && Array.isArray(q.choix) && q.choix.length >= 3; }).slice(0, 4);
          if (!qs.length) throw new Error('vide'); qs.forEach(function (q) { q.correct = Math.max(0, Math.min(q.choix.length - 1, +q.correct || 0)); });
          return window.BrioAI && window.BrioAI.verifyQuiz ? window.BrioAI.verifyQuiz(qs).then(function (r) { return r && r.checked ? r.questions : qs; }) : qs; })
        .then(function (qs) { if (key && HP().patch) HP().patch(key, { quiz: qs }); run(qs); })
        .catch(function () { btn.disabled = false; btn.textContent = '🧠 Réessayer le quiz'; });
    };
    var trackFn = null;
    function ctxOf() { if (opts.cls && !trackFn && window.BrioClasse) { try { trackFn = window.BrioClasse.tracker(opts.cls.code, opts.cls.vid, title); } catch (e) { trackFn = null; } }
      return { quiz: quiz, ask: { slides: work, title: title, lang: lang, key: key || (opts.cls ? 'cls_' + opts.cls.code + '_' + opts.cls.vid : null) }, track: trackFn, cls: opts.cls || null }; }
    function show(v, list) { resultUI(el, head, v, v.name, v.vert, idle, list, function (w) { show(w, list); }); extras(el, v, ctxOf()); }
    function voicePlanOf(src) { if (!studioReady()) return null; var v = state.voice, L = castList(lang);
      if (v === 'A') { var a = autoCast(src, lang, title, state.len); return a.mode === 'duo' ? { mode: 'multi', voices: a.voices } : { mode: 'single', voices: [a.voice] }; }
      if (v === 'M') return { mode: 'multi', voices: lang === 'ar' ? ['tariq', 'hoda'] : ['studio', 'elodie', 'nicolas'] };
      if (/^k:/.test(v)) { var k = v.slice(2); return { mode: 'single', voices: [L.some(function (c) { return c.key === k; }) ? k : L[0].key] }; }
      return null; }
    var STERR = { quota: ['Crédits ElevenLabs épuisés', 'Le crédit mensuel de la Voix Studio est épuisé. Tu peux générer la vidéo avec la voix gratuite, ou réessayer après la recharge des crédits.'],
      jour: ['Quota Studio du jour atteint', 'Tu as utilisé toute la Voix Studio prévue pour aujourd’hui. Elle revient demain ; en attendant, la voix gratuite fonctionne.'],
      occupe: ['ElevenLabs est très sollicité', 'Trop de demandes en même temps côté ElevenLabs. Réessaie dans quelques secondes : les phrases déjà fabriquées sont gardées.'],
      reseau: ['Connexion interrompue', 'La connexion a été perdue pendant la fabrication de la voix. Vérifie Internet puis réessaie : ton scénario est conservé.'],
      voix_indispo: ['Voix indisponible', 'Cette voix n’est plus disponible chez ElevenLabs. Choisis une autre voix du casting ou passe en Auto.'],
      premium: ['Voix Studio réservée à Premium', 'Les 5 voix Studio et le multi-voix sont inclus dans Premium.'], auth: ['Connexion requise', 'Connecte-toi à ton compte pour utiliser la Voix Studio.'],
      eleven: ['ElevenLabs n’a pas répondu', 'Le service de voix n’a pas répondu correctement. Réessaie : ton scénario et les phrases déjà prêtes sont conservés.'] };
    function studioError(code) { var m = STERR[code] || STERR.eleven, free = window.BrioVoice && BrioVoice._voices && BrioVoice._voices.own ? 'o' : 'f';
      el.innerHTML = head + '<div class="bv-err" role="alert"><b>⚠️ ' + esc(m[0]) + '</b><p>' + esc(m[1]) + '</p><div class="bv-err-b">'
        + (code === 'premium' || code === 'auth' ? '' : '<button type="button" class="bm-btn" data-e="retry">🔁 Réessayer</button>')
        + '<button type="button" class="bv-ghost" data-e="free">' + (AR ? 'المتابعة بالصوت المجاني' : 'Continuer avec la voix gratuite') + '</button><button type="button" class="bv-ghost" data-e="back">← ' + (AR ? 'الخيارات' : 'Options') + '</button></div></div>';
      var r = el.querySelector('[data-e="retry"]'); if (r) r.addEventListener('click', go);
      el.querySelector('[data-e="free"]').addEventListener('click', function () { state.voice = free; go(); });
      el.querySelector('[data-e="back"]').addEventListener('click', idle); }
    async function go() {
      savePref();
      var vert = state.fmt === 'v', prog = progressUI(el, head), sl = state.sl; if (P) prog = P.start(prog);
      var msg0 = el.querySelector('.bm-msg'); function say0(t) { if (msg0) msg0.textContent = t; }
      try {
        /* 0) capsule sans exemple dans la leçon : un exemple concret écrit par l'IA (une fois) */
        if (state.len === 'c' && !capEx && !capHasExample(work)) { say0(AR ? '💡 Brio يحضّر مثالا ملموسا…' : '💡 Brio prépare un exemple concret…'); capEx = await capsuleExample(work, lang, title); }
        /* 1) version approfondie : l'IA ajoute des sections (une seule fois) */
        if (state.len === 'p' && !deep) { say0(AR ? '🔬 Brio يعمّق الدرس…' : '🔬 Brio approfondit la leçon (exemple au tableau, exercice, question)…'); deep = opts.local ? work.slice() : await deepen(work, lang, title, opts.dossier); if (deep && !opts.local && window.BrioVPlan) { var gD = window.BrioVPlan.gate(deep, opts.dossier || null); deep = gD.slides; try { console.log('[Brio] approfondissement contrôlé : ' + gD.verifies + ' QCM vérifiés, ' + gD.corrections.length + ' corrections, ' + gD.retraits.length + ' retraits' + (gD.retraits.length ? ' · ' + gD.retraits.join(' · ') : '')); } catch (e) {} } if (!deep) { state.len = 's'; if (HP().toast) HP().toast('Approfondissement indisponible : version standard.'); } }
        if ((state.len === 'p' && deep ? deep : work).some(function (x) { return x && (x.morph || x.scene); }) && window.PB_ensureVisual) { try { await window.PB_ensureVisual(); } catch (e) {} }   /* v252 : moteur de scène partagé avec le chat */
        /* 2) relecture (contrôles + IA) avant de fabriquer */
        var rv = null, phMap = {}; (state.len === 'p' && deep ? deep : work).forEach(function (s) { if (s && s.photo && s.t) phMap[String(s.t).toLowerCase()] = s.photo; });
        var ctext = (state.len === 'p' ? (deep && !deep.__rev) : !reviewed) ? await courseText() : '';
        if (state.len === 'p' && deep && !deep.__rev) { rv = await reviewLesson(deep, lang, title, say0, domNow(deep), ctext); deep = rv.slides; deep.__rev = true; }
        else if (state.len !== 'p' && !reviewed) { rv = await reviewLesson(work, lang, title, say0, domNow(), ctext); work = rv.slides; reviewed = true; revNotes = rv.notes; if (key && HP().patch) HP().patch(key, { slides: work, orig: orig, reviewed: 1, revNotes: revNotes }); }
        var src = current(); src.forEach(function (s) { if (s && !s.photo && s.t && phMap[String(s.t).toLowerCase()]) s.photo = phMap[String(s.t).toLowerCase()]; });
        /* v250 — SCIENTIFIC GATE : dernier contrôle AVANT la voix (crédits) et le rendu ; un QCM faux n'est jamais lu ni montré */
        if (window.BrioVPlan && !src.__gated) { try { var gF = window.BrioVPlan.gate(src, opts.dossier || null, { local: !!opts.local }); if (gF.corrections.length || gF.retraits.length) { src = gF.slides; if (state.len === 'p' && deep) deep = src; else work = src; } src.__gated = true; window.__brioLastGate = { verifies: gF.verifies, nonVerifies: gF.nonVerifies, corrections: gF.corrections, retraits: gF.retraits, bloquant: gF.bloquant }; if (gF.bloquant.length && opts.local) throw new Error('contrôle scientifique : ' + gF.bloquant[0]); } catch (e) { if (/contrôle scientifique/.test(e.message)) throw e; } }
        /* casting Studio : une voix, ou plusieurs (dialogue / alternance) — chaque réplique porte sa voix */
        var vp = voicePlanOf(src), sk = src.map(function (x) { return (x.t || '') + '|' + (x.say || ''); }).join('§');
        if (vp && lang === 'ar') { if (!diaCache || diaCache.k !== sk) diaCache = { k: sk, v: await arDiacritize(src, say0) }; src = diaCache.v; }
        if (vp) { try { if (window.BrioVoice && BrioVoice.studioCast) await BrioVoice.studioCast(); } catch (e) {} }
        if (vp && vp.mode === 'multi') { var dk = vp.voices.join(',') + '#' + sk; if (!dlgCache[dk]) dlgCache[dk] = await dialogize(src, lang, title, vp.voices, say0); src = dlgCache[dk].slides; }
        var scenes = lessonScenes(src, lang, title, { dom: domNow(src) });
        if (sl !== 'none' && sl.indexOf('+') > 0) { var sec = sl.split('+')[1]; say0(sec === 'ar' ? 'Traduction des sous-titres en arabe…' : 'Traduction des sous-titres en français…'); if (!(await translateSubs(scenes, sec, true))) { sl = AR ? 'ar' : 'fr'; if (HP().toast) HP().toast('Traduction indisponible : sous-titres dans la langue de la vidéo.'); } else sl = AR ? 'ar' : 'fr'; }
        else if (sl !== 'none' && sl !== (AR ? 'ar' : 'fr')) { say0(sl === 'ar' ? 'Traduction des sous-titres en arabe…' : 'Traduction des sous-titres en français…'); if (!(await translateSubs(scenes, sl))) { sl = AR ? 'ar' : 'fr'; if (HP().toast) HP().toast('Traduction indisponible : sous-titres dans la langue de la vidéo.'); } }
        /* formules (KaTeX) préparées EN MÊME TEMPS que la voix */
        var usePh = state.img && state.th === 's' && scenes.some(function (sc) { return sc.photoQ; });
        var ready = Promise.all([prepareLesson(scenes, vert).catch(function () {}), usePh ? attachPhotos(scenes, vert, state.noimg).catch(function () { return 0; }) : 0]); if (prog.step) prog.step(1);
        var th = state.th === 'c' && !hasImg(src) ? 'c' : state.th === 't' ? 't' : 's';
        var live = null, HD = hdOk(), out = await record({ ready: ready, theme: state.th, W: vert ? 720 : 1280, H: vert ? 1280 : 720, ss: HD ? 1.5 : 1, bitrate: HD ? 5000000 : 3000000, fps: 24, scenes: scenes,
          onReady: function (R) { try { if (el.querySelector('.bv-steps') && !el.querySelector('.bv-live')) live = livePlayer(el, R, lang); } catch (e) { live = null; } }, liveBusy: function () { return !!(live && live.playing()); }, lang: lang, subLang: sl, gender: vp ? 'studio' : state.voice === 'm' ? 'male' : state.voice === 'o' ? 'own' : state.voice === 's' ? 'studio' : 'female', rate: +state.rate || 1,
          voiceKey: vp && vp.mode === 'single' ? vp.voices[0] : null, multi: !!(vp && vp.mode === 'multi'), strictVoice: !!vp,
          draw: function (c, W, H, s, st, a) { drawLesson(c, W, H, s, st, a, { subs: sl !== 'none', theme: th }); if (th === 'c') postCahier(c); }, music: state.mus ? 'calm' : null, subtitles: sl !== 'none', onProg: function (p, ph) { prog(p, ph); if (live) live.prog(p, ph); }, lead: .45, segGap: .25, sceneGap: .7 });
        var nm = fname + (state.len === 'c' ? '-capsule' : state.len === 'x' ? '-express' : state.len === 'p' ? '-approfondie' : '') + (vert ? '-vertical' : ''), lab = (state.len === 'c' ? '⏱️ Capsule · ' : state.len === 'x' ? '⚡ Express · ' : state.len === 'p' ? '🔬 Approfondie · ' : '') + (vert ? '📱 9:16' : '🖥️ 16:9') + ((out.w || 0) * (out.h || 0) > 1280 * 720 ? ' · HD 1080p' : '') + (sl === 'none' ? ' · sans sous-titres' : state.sl.indexOf('+') > 0 ? ' · s-t bilingues' : sl !== (AR ? 'ar' : 'fr') ? (sl === 'ar' ? ' · s-t arabes' : ' · s-t français') : '') + (vp ? ' · 🎙️ ' + vp.voices.map(castName).join(' & ') : state.voice === 'm' ? ' · voix ♂' : state.voice === 's' ? ' · 🎙️ Studio' : '');
        out.noBurn = sl === 'none'; out.subLang = sl === 'none' ? (AR ? 'ar' : 'fr') : sl; out.review = rv ? { n: rv.notes.length, notes: rv.notes.slice(0, 12), ai: rv.ai } : (reviewed ? { n: revNotes.length, notes: revNotes.slice(0, 12), ai: true } : null);
        var keep = !!(live && live.playing() && el.querySelector('.bv-live')); if (keep) el.__live = true;
        var r = P ? P.done(out, { name: nm, vert: vert, label: lab }) : null;   /* sauvegarde tout de suite (même si l'élève regarde encore) */
        var finish = function () { el.__live = false; if (live) { live.stop(); live = null; } if (r) show(r.v, r.list); else { resultUI(el, head, out, nm, vert, idle); extras(el, out, ctxOf()); } };
        if (keep) live.ready(finish, out, nm); else finish();   /* l'élève regarde : on ne coupe pas sa lecture ; le bouton devient « Télécharger MP4 » */
      } catch (e) { try { if (live) { live.stop(); live = null; } } catch (_) {} try { console.warn('[Brio] vidéo :', e && (e.message || e.studio)); } catch (_) {} if (P) P.fail();
        if (e && e.studio) { studioError(e.studio); return; }
        unsupported(el, head, say, lang, title); var nt = el.querySelector('.bm-note'); if (nt) nt.innerHTML = 'La voix n’a pas pu être préparée (connexion ?). Voici l’<b>audio</b>, ou réessaie dans un instant :'; }
    }
    P = persist(el, head, idle, show);
  }
  /* ===================================================================
     BRIO PROMO ENGINE v3 — « Reel Instagram » 9:16 (≈ 50 s) et « Vitrine » 16:9 (≈ 80 s)
     • vraies pages de Brio (captures haute fidélité promo/v2/*.jpg, régénérables avec tools/promo-shots.mjs)
       dans un téléphone, avec défilement, zoom et doigt qui touche ; repli vectoriel : jamais d'écran vide
     • casting : Nicolas (accroche, rythme) · Élodie (IA, copie, régional) · narrateur Studio (Premium, fin)
       — en arabe : Tariq + Hoda ; sans voix Studio : voix gratuites (homme / femme)
     • sous-titres mot à mot dans la zone sûre Instagram (y ≤ 1030, x ≤ 600 sur le tiers bas)
     • musique synthétisée (ducking −18 dB sous la voix) + whoosh / pop, transitions fondu-zoom bornées
  =================================================================== */
  var PV = 'promo/v2/';
  var REEL_FR = [
    { id: 'hook', type: 'hook', v: 'nicolas', g: 'male', flash: [PV + 'home.jpg', PV + 'ia.jpg', PV + 'examen.jpg'], title: 'Ton Bac, en un clic',
      say: 'Tu révises ton Bac avec des PDF éparpillés ? Regarde ce que Brio fait en un clic.' },
    { id: 'accueil', type: 'shot', v: 'nicolas', g: 'male', img: PV + 'home.jpg', scroll: [0, .62], eyebrow: 'TOUT EN UNE APPLI', title: 'Tout ton Bac, au même endroit', tag: 'Cours · 800+ QCM · Régional · Classe · Échecs · Code · Coran',
      say: 'Tous tes cours de première année Bac Sciences Maths et plus de 800 QCM corrigés, au même endroit.' },
    { id: 'ia', type: 'ia', v: 'elodie', g: 'female', eyebrow: 'LA NOUVELLE IA BRIO', title: 'Pose ta question, ou fais-en une vidéo', tag: 'En français ou en arabe · 5 voix studio',
      say: 'La nouvelle IA Brio répond à tes questions, lit tes photos et transforme tes cours en vidéos, en français ou en arabe.' },
    { id: 'copie', type: 'fx-copie', v: 'elodie', g: 'female', eyebrow: 'CORRECTION DE TA COPIE', title: 'Corrigée comme par un prof', tag: 'Méthode · Calcul · Unité — note sur 20',
      say: 'Prends ta copie en photo : Brio entoure chaque erreur en rouge et te montre la copie modèle.' },
    { id: 'examen', type: 'shot', v: 'elodie', g: 'female', img: PV + 'examen.jpg', scroll: [0, .18], chrono: 1, print: 1, eyebrow: 'RÉGIONAUX OFFICIELS', title: 'Les vrais sujets du régional', tag: 'Français · Arabe · Histoire-Géo · Éducation islamique',
      say: 'Entraîne-toi sur de vrais examens régionaux, chronométrés, avec corrigé et impression A4.' },
    { id: 'montage', type: 'montage', v: 'nicolas', g: 'male', cuts: ['fx-rank', 'img:promo/defi.jpg', 'fx-flame', 'img:' + PV + 'echecs.jpg'], cutLab: ['Classe en ligne', 'Défis WhatsApp', 'Ta flamme', '50 niveaux d’échecs'], eyebrow: 'CLASSE · DÉFIS · FLAMME · ÉCHECS', title: 'Réviser devient un jeu',
      say: 'Défie tes amis sur WhatsApp, allume ta flamme et muscle ton cerveau avec 50 niveaux d’échecs.' },
    { id: 'premium', type: 'premium', v: 'studio', g: 'male', eyebrow: 'GRATUIT OU PREMIUM', title: 'Commence gratuitement',
      say: 'Commence gratuitement, ou passe à Brio Premium pour 49 DH / mois.' },
    { id: 'cta', type: 'cta', v: 'studio', g: 'male', title: 'Rejoins Brio', reel: 1,
      say: 'Rejoins Brio maintenant. Le lien est dans la bio.' }
  ];
  var VITRINE_FR = [
    { id: 'hook', type: 'hook', v: 'nicolas', g: 'male', flash: [PV + 'home.jpg', PV + 'ia.jpg', PV + 'examen.jpg'], title: 'Ton Bac, en un clic',
      say: 'Tu révises ton Bac avec des PDF éparpillés ? Découvre Brio : tout le programme de première année Bac Sciences Maths, dans une seule application.' },
    { id: 'accueil', type: 'shot', v: 'nicolas', g: 'male', img: PV + 'home.jpg', scroll: [0, .7], eyebrow: 'TOUT EN UNE APPLI', title: 'Tout ton Bac, au même endroit', tag: 'Cours, QCM, régional, classe, échecs, code, Coran',
      bullets: ['Les cours complets du programme', 'Plus de 800 QCM auto-corrigés', 'Ta progression sur tous tes appareils'],
      say: 'Les cours complets, plus de 800 QCM corrigés, des cartes mémoire, des outils de calcul et ta progression, sur tous tes appareils.' },
    { id: 'ia', type: 'ia', v: 'elodie', g: 'female', eyebrow: 'LA NOUVELLE IA BRIO', title: 'Ton professeur particulier', tag: 'Questions, photos, explications pas à pas',
      bullets: ['Pose ta question à l’écrit ou à l’oral', 'Envoie la photo d’un exercice', 'Raisonnement étape par étape'],
      say: 'La nouvelle IA Brio est ton professeur particulier : pose ta question, envoie la photo d’un exercice, et obtiens une explication pas à pas.' },
    { id: 'lecon', type: 'shot', v: 'elodie', g: 'female', imgs: [PV + 'lecon-formule.jpg', PV + 'lecon-courbe.jpg'], eyebrow: 'VIDÉOS IA', title: 'Chaque cours devient une vidéo', tag: 'Formules écrites, courbes tracées, sous-titres',
      bullets: ['En français ou en arabe', '5 voix studio', 'Format vertical pour ton téléphone'],
      say: 'Chaque cours peut devenir une vidéo animée : les formules s’écrivent, les courbes se tracent, en français ou en arabe, avec cinq voix studio.' },
    { id: 'copie', type: 'fx-copie', v: 'elodie', g: 'female', eyebrow: 'CORRECTION DE TA COPIE', title: 'Corrigée comme par un prof', tag: 'Chaque erreur entourée et expliquée',
      bullets: ['Lit ton écriture', 'Entoure chaque erreur en rouge', 'Te dit ce qu’il fallait écrire'],
      say: 'Prends ta copie en photo : chaque erreur est entourée en rouge et expliquée, avec ce qu’il fallait écrire.' },
    { id: 'bareme', type: 'fx-bareme', v: 'elodie', g: 'female', eyebrow: 'BARÈME ET COPIE MODÈLE', title: 'Chaque point est justifié', tag: 'Méthode, calcul, unité, conclusion',
      bullets: ['Ta note sur 20', 'Où tu perds des points', 'La copie modèle : puisque, donc, d’où'],
      say: 'Ta note est justifiée étape par étape, méthode, calcul, unité, puis Brio te montre la copie modèle.' },
    { id: 'examen', type: 'shot', v: 'elodie', g: 'female', img: PV + 'examen.jpg', scroll: [0, .2], chrono: 1, print: 1, eyebrow: 'RÉGIONAUX OFFICIELS', title: 'Les vrais sujets du régional', tag: 'Français · Arabe · Histoire-Géo · Éducation islamique',
      bullets: ['Chronomètre officiel', 'Corrigé détaillé', 'Impression A4'],
      say: 'Entraîne-toi sur les vrais sujets du régional, en français, en arabe, en histoire-géographie et en éducation islamique, chronométrés et imprimables en A4.' },
    { id: 'classe', type: 'fx-rank', v: 'nicolas', g: 'male', eyebrow: 'CLASSE EN LIGNE', title: 'Ta classe, en direct', tag: 'Cours en direct et contrôles notés',
      bullets: ['Contrôles notés', 'Notes vérifiées par le serveur', 'Classement et podium'],
      say: 'Les professeurs ouvrent leur classe en ligne et donnent des contrôles notés, avec le classement de la classe.' },
    { id: 'montage', type: 'montage', v: 'nicolas', g: 'male', cuts: ['img:promo/defi.jpg', 'fx-flame', 'img:' + PV + 'echecs.jpg'], cutLab: ['Défis WhatsApp', 'Ta flamme', '50 niveaux d’échecs'], eyebrow: 'DÉFIS · FLAMME · ÉCHECS', title: 'Réviser devient un jeu', tag: 'Défie tes amis, garde ta série',
      say: 'Défie tes amis sur WhatsApp, allume ta flamme chaque jour et progresse dans l’académie d’échecs de 50 niveaux.' },
    { id: 'premium', type: 'premium', v: 'studio', g: 'male', eyebrow: 'GRATUIT OU PREMIUM', title: 'Commence gratuitement',
      say: 'Brio est gratuit pour commencer. Avec Brio Premium, à 49 DH / mois, l’IA devient plus puissante et les messages sont illimités.' },
    { id: 'cta', type: 'cta', v: 'studio', g: 'male', title: 'Révise mieux, chaque jour.',
      say: 'Brio. Révise mieux, chaque jour. Rejoins-nous dès maintenant.' }
  ];
  var REEL_AR = [
    { id: 'hook', type: 'hook', v: 'tariq', g: 'male', flash: [PV + 'home.jpg', PV + 'ia.jpg', PV + 'examen.jpg'], title: 'الباكالوريا بنقرة واحدة',
      say: 'هل ما زلت تراجع للباكالوريا بملفات PDF مبعثرة؟ شاهد ما يفعله بريو بنقرة واحدة.' },
    { id: 'accueil', type: 'shot', v: 'tariq', g: 'male', img: PV + 'home.jpg', scroll: [0, .62], eyebrow: 'كل شيء في تطبيق واحد', title: 'كل الباكالوريا في مكان واحد', tag: 'دروس · أكثر من 800 سؤال · الجهوي · القسم · الشطرنج',
      say: 'كل دروس السنة الأولى باكالوريا علوم رياضية، وأكثر من 800 سؤال مصحَّح، في مكان واحد.' },
    { id: 'ia', type: 'ia', v: 'hoda', g: 'female', eyebrow: 'الذكاء الاصطناعي بريو', title: 'اسأل، أو حوِّل الدرس إلى فيديو', tag: 'بالعربية أو بالفرنسية',
      say: 'الذكاء الاصطناعي بريو يجيب عن أسئلتك، ويقرأ صورك، ويحوِّل أي درس إلى فيديو متحرك بالعربية أو بالفرنسية.' },
    { id: 'copie', type: 'fx-copie', v: 'hoda', g: 'female', eyebrow: 'تصحيح ورقتك', title: 'تصحيح كأستاذ حقيقي', tag: 'المنهجية · الحساب · الوحدة',
      say: 'صوِّر ورقتك: يحيط بريو كل خطأ باللون الأحمر، ويبرِّر كل نقطة، ويريك الورقة النموذجية.' },
    { id: 'examen', type: 'shot', v: 'hoda', g: 'female', img: PV + 'examen.jpg', scroll: [0, .18], chrono: 1, print: 1, eyebrow: 'الامتحانات الجهوية الرسمية', title: 'مواضيع الجهوي الحقيقية', tag: 'الفرنسية · العربية · الاجتماعيات · التربية الإسلامية',
      say: 'تدرَّب على امتحانات جهوية حقيقية، بالتوقيت الرسمي، مع تصحيح مفصَّل وطباعة بحجم A4.' },
    { id: 'montage', type: 'montage', v: 'tariq', g: 'male', cuts: ['fx-rank', 'img:promo/defi.jpg', 'fx-flame', 'img:' + PV + 'echecs.jpg'], cutLab: ['القسم عبر الإنترنت', 'تحديات واتساب', 'شعلتك اليومية', '50 مستوى من الشطرنج'], eyebrow: 'القسم · التحديات · الشعلة · الشطرنج', title: 'المراجعة تصبح لعبة',
      say: 'تحدَّ أصدقاءك عبر واتساب، وأشعل شعلتك كل يوم، ونمِّ ذكاءك مع 50 مستوى من الشطرنج.' },
    { id: 'premium', type: 'premium', v: 'tariq', g: 'male', eyebrow: 'مجانا أو بريميوم', title: 'ابدأ مجانا',
      say: 'ابدأ مجانا، أو انتقل إلى بريو بريميوم مقابل 49 درهما في الشهر.' },
    { id: 'cta', type: 'cta', v: 'hoda', g: 'female', title: 'انضم إلى بريو', reel: 1,
      say: 'انضم إلى بريو الآن. الرابط في الملف الشخصي.' }
  ];
  /* ===== VIDÉO 2 — « Cours, examens blancs et régionaux » (Reel 9:16, ≈ 40 s)
     Uniquement de vraies pages de Brio (captures promo/v2/v2-*.jpg, régénérées par tools/promo-shots.mjs) :
     cours « Travail et énergie cinétique » (PC), devoir surveillé n°1 de PC (examen blanc, en-tête « Non officiel »),
     liste des 32 sujets officiels, Régional Fès-Meknès 2024 (français) et sa vraie feuille d'impression A4.
     shots : [{ img, p1, kf: [[p, y, zoom, cx]], hl: [[p0, p1, x, y, w, h]], tap: [[p, x, y]], chime }] — coordonnées en pixels de l'image (600 px de large), p = avancement de la voix ===== */
  var REEL2_FR = [
    { id: 'hook', type: 'hook2', v: 'nicolas', g: 'male', tail: .45, title: 'Cours · Examens blancs · Régionaux',
      say: 'Des PDF flous, des cours incomplets, des corrigés introuvables ?' },
    { id: 'cours', type: 'tour', v: 'elodie', g: 'female', eyebrow: 'COURS · 1RE BAC SCIENCES MATHS', title: 'Des cours pour vraiment comprendre', tag: '8 matières · cours, exemples et exercices corrigés',
      shots: [{ img: PV + 'v2-matieres.jpg', p1: .3, kf: [[0, 0, 1]], tap: [[.14, 182, 174]] },
        { img: PV + 'v2-cours.jpg', p1: 1, kf: [[.3, 0, 1], [.4, 0, 1], [.5, 560, 1.12], [.6, 560, 1.12], [.68, 1380, 1.12], [.8, 2090, 1.28], [1, 2100, 1.31]], hl: [[.44, .6, 80, 648, 440, 305], [.82, 1.2, 82, 2450, 436, 186]] }],
      chips: [[.4, 'L’intuition d’abord'], [.56, 'Démonstration pas à pas'], [.8, 'Formule encadrée']],
      say: 'Les cours de Brio vont droit au but : l’intuition d’abord, la démonstration pas à pas, puis la formule à retenir, encadrée.' },
    { id: 'blancs', type: 'tour', v: 'nicolas', g: 'male', eyebrow: 'EXAMENS BLANCS BRIO', title: 'Entraîne-toi en conditions réelles', tag: 'Maths · Physique-Chimie · SVT — chronométrés, notés sur 20',
      shots: [{ img: PV + 'v2-ds.jpg', p1: .5, bx: [26, 577], kf: [[0, 0, 1], [.22, 0, 1], [.34, 640, 1.2]], hl: [[.06, .28, 28, 205, 545, 160], [.38, .52, 484, 779, 94, 32]] },
        { img: PV + 'v2-ds-corr.jpg', p1: 1, chime: .52, bx: [26, 577], kf: [[.5, 640, 1.2], [.74, 640, 1.2], [.86, 2353, 1.15]], hl: [[.54, .76, 24, 1010, 556, 186], [.88, 1.2, 22, 2824, 558, 270]] }],
      chips: [[.38, 'Barème précis'], [.54, 'Corrigé pas à pas']],
      say: 'Ensuite, entraîne-toi sur des examens blancs : un barème précis, et un corrigé qui t’explique la méthode, pas seulement la réponse.' },
    { id: 'regional', type: 'tour', v: 'elodie', g: 'female', eyebrow: 'RÉGIONAUX OFFICIELS', title: 'Les vrais sujets du régional', tag: '32 sujets officiels · 7 régions · 2021 à 2025',
      shots: [{ img: PV + 'v2-reg-liste.jpg', p1: .56, kf: [[0, 0, 1], [.3, 0, 1], [.42, 80, 1.04]], hl: [[.04, .2, 484, 244, 92, 32], [.22, .42, 298, 422, 152, 38], [.44, .58, 344, 718, 176, 58]], tap: [[.49, 432, 746]] },
        { img: PV + 'v2-reg.jpg', p1: .72, bx: [24, 576], kf: [[.56, 0, 1.1]], hl: [[.58, .76, 104, 272, 392, 30]] },
        { print: PV + 'v2-a4.jpg' }],
      chips: [[.26, 'Français · Arabe · Histoire-Géo · Islamique'], [.46, 'Avec leur corrigé'], [.72, 'Impression A4']],
      say: 'Et pour le jour J : les vrais sujets officiels du régional, avec leur corrigé, et une impression A4 propre, comme le jour de l’examen.' },
    { id: 'cta', type: 'cta', v: 'studio', g: 'male', title: 'Prêt pour le jour J', reel: 1, outro: 1, ctaLine: 'Enregistre pour tes révisions • Lien en bio', ctaSmall: 'Gratuit pour commencer · Premium 49 DH / mois (Cash Plus)',
      say: 'Brio est gratuit pour commencer. Enregistre cette vidéo pour tes révisions : le lien est dans la bio.' }
  ];
  /* ===== VIDÉO 3 — « La veille du contrôle » : mode Contrôle demain + IA Brio (Reel 9:16, ≈ 35 s, français)
     Vraies pages : module « Contrôle demain » (examens.html), plan en 4 étapes, résultat du contrôle blanc avec les
     « 3 erreurs qui t'ont coûté le plus de points » (vraies questions du contrôle « Travail et énergie cinétique »),
     bouton « Comprendre avec Brio » → chat IA Brio. Élève de démonstration ; réponse IA = exemple rédigé et vérifié
     (voir tools/promo-shots.mjs). rev : [p0, p1, yA, yB, couleur] = réponse qui s'écrit (effet de diffusion). ===== */
  var REEL3_FR = [
    { id: 'hook', type: 'hook3', v: 'nicolas', g: 'male', tail: .2,
      say: '22 h 47, contrôle de physique demain, et tu bloques encore ?', vsay: ['Vingt-deux heures quarante-sept, contrôle de physique demain, et tu bloques encore ?'] },
    { id: 'plan', type: 'tour', v: 'elodie', g: 'female', eyebrow: 'MODE CONTRÔLE DEMAIN', title: 'Ton plan jusqu’à demain matin', tag: 'Fiche express · QCM ciblés · exercices · contrôle blanc',
      shots: [{ img: PV + 'v3-hero.jpg', p1: .24, kf: [[0, 0, 1]], tap: [[.12, 186, 310]] },
        { img: PV + 'v3-wizard.jpg', p1: .62, kf: [[.24, 0, 1]], tap: [[.33, 400, 178], [.42, 115, 302], [.52, 232, 689]], hl: [[.33, .62, 287, 146, 226, 64], [.42, .62, 56, 273, 118, 58], [.52, .62, 58, 658, 350, 62]] },
        { img: PV + 'v3-plan.jpg', p1: 1, kf: [[.62, 0, 1]], hl: [[.66, .82, 418, 52, 124, 46], [.76, 1.2, 56, 219, 488, 757]] }],
      chips: [[.33, 'Physique-Chimie · demain'], [.68, '4 étapes jusqu’au contrôle']],
      say: 'Ouvre le mode Contrôle demain. Choisis ta matière et ton chapitre : Brio te construit un plan jusqu’à demain matin.' },
    { id: 'blanc', type: 'tour', v: 'nicolas', g: 'male', eyebrow: 'CONTRÔLE BLANC CHRONOMÉTRÉ', title: 'Ton contrôle blanc, corrigé', tag: 'Corrigé au barème · note estimée sur 20',
      shots: [{ img: PV + 'v3-result.jpg', p1: 1, bx: [40, 560], kf: [[0, 380, 1], [.22, 380, 1], [.36, 820, 1], [.58, 1120, 1]], hl: [[.3, .56, 60, 962, 480, 222], [.6, .74, 58, 1277, 484, 225], [.72, .86, 58, 1517, 484, 195], [.84, 1.2, 58, 1728, 484, 170]] }],
      chips: [[.3, 'Note estimée : 13,5/20'], [.6, 'Les 3 erreurs les plus coûteuses']],
      say: 'Au contrôle blanc chronométré, tu obtiens ta note estimée sur 20 et les 3 erreurs qui t’ont coûté le plus.' },
    { id: 'ia', type: 'tour', v: 'elodie', g: 'female', eyebrow: 'IA BRIO', title: 'L’IA Brio t’explique ton erreur', tag: 'Explication pas à pas · vidéo en français ou en arabe',
      shots: [{ img: PV + 'v3-result.jpg', p1: .1, bx: [40, 560], kf: [[0, 1120, 1]], tap: [[.02, 204, 1469]], hl: [[0, .11, 58, 1277, 484, 225]] },
        { img: PV + 'v3-ia.jpg', p1: .74, bx: [14, 586], rev: [.12, .5, 360, 1398, '#f5f2eb', 26, 574], kf: [[.1, 150, 1], [.3, 150, 1], [.48, 560, 1], [.62, 735, 1]], hl: [[.33, .47, 30, 878, 540, 74], [.47, .6, 30, 996, 540, 78], [.65, .76, 376, 1634, 134, 58]], tap: [[.68, 443, 1663]] },
        { img: PV + 'v3-video-ar.jpg', p1: 1, contain: '#0b1a33', chime: .75 }],
      chips: [[.1, 'Comprendre avec Brio'], [.33, 'La méthode, pas à pas'], [.74, 'Vidéo IA · FR ou العربية']],
      say: 'Un clic sur ton erreur : l’IA Brio t’explique la méthode, étape par étape. Et elle peut en faire une vidéo, en français ou en arabe.' },
    { id: 'cta', type: 'cta', v: 'studio', g: 'male', title: 'Prêt pour demain 8 h', reel: 1, outro: 1, ctaLine: 'Envoie-la à ton binôme • Lien en bio', ctaSmall: ['Gratuit pour commencer', 'Premium : 49 DH / mois', 'Cash Plus, sans carte bancaire'],
      say: 'Tu peux commencer gratuitement sur Brio. Envoie cette vidéo à ton binôme de révision : le lien est dans la bio.' }
  ];
  /* ===== VIDÉO 4 — MASTER EDITION (v243) — « Correction photo de copie /20 » (Reel 9:16, ≈ 28 s, français)
     Une promesse : « Comprends où tu perds des points. Apprends à mieux rédiger. »
     Exemple vérifié dans examens-sciences.js : DS n°1 de PC (sujet d'entraînement Brio, NON officiel), exercice 2, question 3 (2 points) :
     W(f) = −200 000 J ; l'élève écrit +200 000 J sans justifier W(P) = W(R) = 0. Note globale 14,5/20 (somme des notes de démonstration
     de tools/promo-shots.mjs). Copie manuscrite et retours du correcteur = DÉMONSTRATION (mention affichée à l'écran).
     Scènes propres à la Vidéo 4 (sc.v4) : dessinées par drawV4, sans toucher aux Vidéos 1 à 3.
     Voix : Nicolas (scènes 1-3) puis Élodie (4-6), sans le narrateur Studio. Cache audio : espace « promo4_v5 » (« promo4_v4 » intact).
     q : durée arrondie à 2 temps de la musique (112 BPM → 1,071 s) : chaque coupe tombe sur un temps fort. ===== */
  var V4_Q = 120 / 112;
  var REEL4_FR = [
    { id: 'hook', type: 'hook4', v4: 1, bigText: 1, v: 'nicolas', g: 'male', title: 'Ta copie vaut combien sur 20 ?', tfs: 62, minDur: 2.5,
      say: 'Ta copie vaut combien sur 20 ?' },
    { id: 'photo', type: 'photo4', v4: 1, cut: 1, q: V4_Q, minDur: 4.2, v: 'nicolas', g: 'male', eyebrow: '01 · PHOTO', title: 'Prends ta copie en photo.', demo: 'DÉMONSTRATION · TEMPS RACCOURCI',
      say: 'Prends-la en photo, puis vérifie la lecture.' },
    { id: 'annot', type: 'annot4', v4: 1, q: V4_Q, minDur: 6.3, v: 'nicolas', g: 'male', eyebrow: '02 · CORRECTION', title: 'Comprends où tu perds des points.', demo: 'DÉMONSTRATION',
      say: 'Brio valide ton raisonnement, signale les oublis et repère les erreurs.' },
    { id: 'note', type: 'note4', v4: 1, cut: 1, q: V4_Q, minDur: 4.2, v: 'elodie', g: 'female', eyebrow: '03 · NOTE', title: 'Chaque point est expliqué.', demo: 'DÉMONSTRATION',
      say: 'Une note indicative, expliquée étape par étape.' },
    { id: 'modele', type: 'modele4', v4: 1, q: V4_Q, minDur: 5.3, musBreath: 1, v: 'elodie', g: 'female', eyebrow: '04 · MÉTHODE', title: 'Apprends à mieux rédiger.', demo: 'DÉMONSTRATION',
      say: 'La copie modèle te montre comment mieux justifier tes réponses.' },
    { id: 'cta', type: 'cta4', v4: 1, q: V4_Q, minDur: 5.3, outro: 1, bigText: 1, v: 'elodie', g: 'female', title: 'Brio. Chaque point compte.',
      say: 'Brio : chaque point compte. Découvre Brio gratuitement.' }
  ];
  REEL4_FR.forEach(function (s) { s.assets4 = [PV + 'v4-copie.jpg', PV + 'v4-lecture.jpg']; });
  var PROMO_VIDS = { 1: 'Vidéo 1 — Lancement Brio', 2: 'Vidéo 2 — Cours, examens blancs et régionaux', 3: 'Vidéo 3 — La veille du contrôle avec l’IA Brio', 4: 'Vidéo 4 — Correction photo de copie /20' };
  function promoWords(x, lang) { if (lang === 'ar') return x;   /* l'arabe passe par normalizeArabicForTTS (chiffres → lettres vocalisées) */
    return String(x).replace(/\b22 h 47\b/g, 'vingt-deux heures quarante-sept').replace(/\bsur 20\b/g, 'sur vingt').replace(/\b3 erreurs\b/g, 'trois erreurs').replace(/\b8 h\b/g, 'huit heures').replace(/\b49\s*DH\s*\/\s*mois\b/g, 'quarante-neuf dirhams par mois').replace(/\b49\s*DH\b/g, 'quarante-neuf dirhams').replace(/\b50 niveaux\b/g, 'cinquante niveaux').replace(/\b800\b/g, 'huit cents'); }
  function promo3Scenes(fmt, lang, vid) {
    var vn = /^[234]$/.test(String(vid)) ? +vid : 1, v2 = vn > 1, reel = v2 || fmt !== 'h', ar = !v2 && lang === 'ar', src = vn === 4 ? REEL4_FR : vn === 3 ? REEL3_FR : vn === 2 ? REEL2_FR : ar ? REEL_AR : reel ? REEL_FR : VITRINE_FR, studio = studioReady();   /* Vidéos 2 et 3 : Reel 9:16 en français */
    return src.map(function (s0) { var o = {}; for (var k in s0) o[k] = s0[k]; o.lang = ar ? 'ar' : 'fr'; o.reel = reel; o.v3 = 1; if (o.type === 'cta' && !reel) o.reel = 0;
      var P = window.BrioVoice && BrioVoice.phon ? BrioVoice.phon : function (x) { return x; };
      o.segs = splitSentences(o.say).map(function (x, si) { var vx = o.vsay && o.vsay[si] ? o.vsay[si] : promoWords(x, o.lang); return { say: P(vx, o.lang), sub: x, voice: studio ? o.v : null, gender: studio ? null : o.g, ns: vn === 4 ? 'promo4_v5' : vn === 3 ? 'promo3_v2' : vn > 1 ? 'promo' + vn : null }; });   /* vsay : texte exact envoyé à la voix pour cette phrase */   /* ns : clé de cache IndexedDB propre à la Vidéo 2 */   /* voix : nombres en toutes lettres + phonétique ; sous-titres : chiffres lisibles (50 niveaux, 49 DH / mois) */
      if (!o.v4) o.minDur = o.type === 'montage' ? (reel ? 7.2 : 6.6) : o.type === 'hook2' ? 4.2 : o.type === 'hook3' ? 3.6 : o.type === 'hook4' ? 3.4 : o.type === 'annot4' ? 5 : o.type === 'hook' ? 3.4 : o.type === 'cta' ? 3.6 : reel ? 4.2 : 5.2;
      if (reel) delete o.bullets; return o; }); }
  /* zones : Reel 720×1280 (zone sûre Instagram) / Vitrine 1280×720 */
  function p3Lay(W, H) { if (H > W) return { vis: { x: 140, y: 334, w: 440, h: 574 }, txt: { x: 60, y: 150, w: 600, center: true }, rtl: false };
    return { vis: { x: W * .56, y: 74, w: W * .38, h: H - 128 }, txt: { x: 80, y: 168, w: W * .44 - 60, center: false } }; }
  function p3SubPos(W, H, st) { var sc = st.scenes && st.scenes[st.idx]; if (H > W) return { cx: 330, maxW: 492, bottom: 1018, fs: 31 };
    if (!sc || sc.type === 'hook' || sc.type === 'cta') return { cx: W / 2, maxW: W - 260, bottom: H - 40, fs: 27 }; return { cx: 80 + (W * .44 - 60) / 2, maxW: W * .44 - 40, bottom: H - 46, fs: 25 }; }
  /* écran du téléphone : capture réelle (défilement + zoom), jamais vide (repli vectoriel) */
  function p3Screen(ctx, s, img, p, o) { o = o || {};
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip();
    /* barre d'état sous l'encoche (~28 px) : la page capturée commence en dessous, l'encoche ne cache jamais son texte */
    var pad = Math.round(s.h * .049); if (img && img.naturalWidth > 0) { try { ctx.drawImage(img, 0, 0, img.naturalWidth, 1, s.x, s.y, s.w, pad + 2); } catch (e) {} } else { ctx.fillStyle = '#f6f3ec'; ctx.fillRect(s.x, s.y, s.w, pad + 2); }
    ctx.beginPath(); ctx.rect(s.x, s.y + pad, s.w, s.h - pad); ctx.clip(); s = { x: s.x, y: s.y + pad, w: s.w, h: s.h - pad };
    if (img && img.naturalWidth > 0) { var sc = s.w / img.naturalWidth, dh = img.naturalHeight * sc, max = Math.max(0, dh - s.h), z = 1 + (o.zoom || 0) * easeIO(p), oy = (o.scroll ? (o.scroll[0] + (o.scroll[1] - o.scroll[0]) * easeIO(p)) : 0) * max;
      ctx.translate(s.x + s.w / 2, s.y + s.h * (o.zy || .5)); ctx.scale(z, z); ctx.translate(-(s.x + s.w / 2), -(s.y + s.h * (o.zy || .5)));
      try { ctx.drawImage(img, s.x, s.y - oy, s.w, dh); } catch (e) {} }
    else { var g = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.h); g.addColorStop(0, '#f6f3ec'); g.addColorStop(1, '#ebe6f7'); ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);   /* repli : page Brio stylisée */
      ctx.fillStyle = '#4b3fa7'; rr(ctx, s.x + 16, s.y + 46, 30, 30, 9); ctx.fill(); ctx.fillStyle = '#ffd36b'; ctx.font = '900 18px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✦', s.x + 31, s.y + 67);
      ctx.fillStyle = '#1d1640'; ctx.font = '800 ' + Math.round(s.w * .085) + 'px ' + SERIF; ctx.textAlign = 'left'; wrap(ctx, o.label || 'Brio', s.w - 36).slice(0, 2).forEach(function (l, i) { ctx.fillText(l, s.x + 18, s.y + 118 + i * s.w * .1); });
      for (var k = 0; k < 4; k++) { var yy = s.y + 170 + k * (s.h - 200) / 4, sh = ease(clamp(p * 4 - k * .4, 0, 1)); ctx.globalAlpha = .4 + .6 * sh; ctx.fillStyle = '#fff'; rr(ctx, s.x + 14, yy, s.w - 28, (s.h - 230) / 4, 14); ctx.fill();
        ctx.fillStyle = 'rgba(75,63,167,.18)'; rr(ctx, s.x + 26, yy + 14, (s.w - 52) * .6, 12, 6); ctx.fill(); rr(ctx, s.x + 26, yy + 34, (s.w - 52) * .85, 9, 5); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.restore(); }
  function p3Phone(ctx, b, img, p, o) { var h = Math.min(b.h, b.w * 2.04), s = phoneFrame(ctx, b.x + b.w / 2, b.y + b.h / 2, h); p3Screen(ctx, s, img, p, o); notch(ctx, s);
    /* reflet discret */ ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); var gl = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h * .6); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(.35, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.restore(); return s; }
  function p3Tap(ctx, x, y, t) { if (t < 0 || t > 1.1) return; var a = t < .25 ? t / .25 : 1 - (t - .25) / .85, r = 14 + 26 * ease(t / .9);
    ctx.save(); ctx.globalAlpha = Math.max(0, a) * .9; ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.restore(); }
  function p3Chip(ctx, x, y, txt, a, gold, rtl) { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.font = '700 22px ' + SANS; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {} var w = ctx.measureText(txt).width + 34, s = .7 + .3 * back(clamp(a, 0, 1));
    ctx.translate(x, y); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 16; ctx.fillStyle = gold ? '#ffd36b' : 'rgba(22,16,48,.92)'; rr(ctx, -w / 2, -22, w, 44, 22); ctx.fill(); ctx.shadowBlur = 0;
    if (!gold) { ctx.strokeStyle = 'rgba(255,211,107,.55)'; ctx.lineWidth = 1.5; rr(ctx, -w / 2, -22, w, 44, 22); ctx.stroke(); } ctx.fillStyle = gold ? '#141019' : '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, 0, 8); ctx.restore(); }
  /* titres équilibrés : 2 lignes de longueurs proches, jamais un mot orphelin sur la 2e ligne */
  function wrapBal(ctx, text, maxW) { var L = wrap(ctx, text, maxW); if (L.length !== 2) return L; var w = String(text).split(/\s+/).filter(Boolean), best = null;
    for (var k = 1; k < w.length; k++) { var a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), wa = ctx.measureText(a).width, wb = ctx.measureText(b).width; if (wa > maxW || wb > maxW) continue; var sc = Math.abs(wa - wb) + (k === w.length - 1 ? 1e4 : 0) + (/[,:;]$/.test(a) ? -40 : 0); if (!best || sc < best.s) best = { s: sc, l: [a, b] }; }
    if (!best) return L; return /[\u0600-\u06FF]/.test(String(text)) ? best.l.map(function (l) { return '\u200F' + l; }) : best.l; }
  function p3Text(ctx, sc, st, b, W, H) { var rtl = sc.lang === 'ar', vert = H > W; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
    var x = b.center ? b.x + b.w / 2 : rtl ? b.x + b.w : b.x, y = b.y, al = b.center ? 'center' : rtl ? 'right' : 'left'; ctx.textAlign = al;
    var ea = ease((st.t - .05) / .4); if (sc.eyebrow) { ctx.save(); ctx.globalAlpha = ea; ctx.font = '800 ' + (vert ? 20 : 18) + 'px ' + SANS; ctx.fillStyle = '#ffd36b'; ctx.fillText(arPin((rtl ? '' : '✦ ') + sc.eyebrow + (rtl ? ' ✦' : '')), x, y); ctx.restore(); }
    y += vert ? 14 : 18; var ta = ease((st.t - .12) / .45), fs = vert ? 48 : 52; ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = '#fff'; ctx.font = '800 ' + fs + 'px ' + (rtl ? SANS : SERIF);
    var tl = wrapBal(ctx, arPin(sc.title || ''), b.w); if (tl.length > 2) { fs = vert ? 40 : 44; ctx.font = '800 ' + fs + 'px ' + (rtl ? SANS : SERIF); tl = wrapBal(ctx, arPin(sc.title || ''), b.w).slice(0, 2); }
    tl.forEach(function (l) { y += fs * 1.12; ctx.fillText(l, x, y); }); ctx.restore();
    if (sc.tag) { var ga = ease((st.t - .3) / .45); if (sc.type === 'ia') { var pq = clamp(st.t / Math.max(1, (st.voiceEnd || st.dur || 5)), 0, 1); ga *= 1 - ease((pq - .44) / .06); } else if (sc.chips && sc.chips.length && vert) { var pq2 = clamp(st.t / Math.max(1, (st.voiceEnd || st.dur || 5)), 0, 1); ga *= 1 - ease((pq2 - (sc.chips[0][0] - .05)) / .045); }   /* la ligne « En français ou en arabe · 5 voix » s'efface quand les badges du même contenu arrivent (pas de chevauchement) */ ctx.save(); ctx.globalAlpha = ga; ctx.fillStyle = 'rgba(255,255,255,.78)'; var tf = vert ? 22 : 24, gl;
      for (var zz = 0; zz < 6; zz++) { ctx.font = '600 ' + tf + 'px ' + SANS; gl = wrap(ctx, arPin(sc.tag), b.w); if (gl.length <= (vert ? 1 : 2)) break; tf -= 2; }   /* le sous-titre de scène tient toujours en entier */
      gl = gl.slice(0, 2); gl.forEach(function (l, i) { y += vert ? tf + (i ? 8 : rtl ? 20 : 12) : 36; ctx.fillText(l, x, y); }); ctx.restore(); }
    var bs = sc.bullets || []; if (!vert && bs.length) { y += 22; var vEnd = Math.max(1.5, (st.voiceEnd || st.dur) - .3);
      bs.forEach(function (t, k) { var at = .6 + (vEnd - .6) * (k / bs.length), a = ease((st.t - at) / .35); if (a <= .01) return; ctx.save(); ctx.globalAlpha = a; y += 48;
        var bx = rtl ? x - 34 : x; ctx.fillStyle = 'rgba(134,227,173,.16)'; rr(ctx, bx, y - 26, 34, 34, 10); ctx.fill(); ctx.fillStyle = '#86e3ad'; ctx.font = '800 22px ' + SANS; ctx.textAlign = 'left'; ctx.fillText('✓', bx + 8, y - 2);
        ctx.fillStyle = '#fff'; ctx.font = '600 24px ' + SANS; ctx.textAlign = al; ctx.fillText(arPin(t), rtl ? x - 50 : x + 50, y - 1); ctx.restore(); }); } }
  /* VRAI logo Brio : disque indigo #372981 + étoile à 4 branches concaves blanche (tracé exact du site : icons/brio.svg) */
  var BRIO_SPARK = 'M12 1.8c.45 3.2 1.35 5.4 2.95 7 1.6 1.6 3.8 2.5 7 2.95-3.2.45-5.4 1.35-7 2.95-1.6 1.6-2.5 3.8-2.95 7-.45-3.2-1.35-5.4-2.95-7-1.6-1.6-3.8-2.5-7-2.95 3.2-.45 5.4-1.35 7-2.95 1.6-1.6 2.5-3.8 2.95-7z', SPK2D = null;
  function p3Logo(ctx, cx, cy, R, sc, halo) { if (sc <= 0) return; R *= sc;
    if (halo > 0) { var hg = ctx.createRadialGradient(cx, cy, R * .8, cx, cy, R * 2.1); hg.addColorStop(0, 'rgba(110,92,240,' + (.55 * halo).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(92,72,214,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, R * 2.1, 0, 7); ctx.fill(); }
    ctx.save(); ctx.fillStyle = '#372981'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = Math.max(1.5, R * .025); ctx.strokeStyle = 'rgba(167,155,242,.55)'; ctx.stroke();   /* liseré clair : le disque reste net sur le fond sombre */
    try { if (!SPK2D && window.Path2D) SPK2D = new Path2D(BRIO_SPARK); } catch (e) { SPK2D = null; }
    var k = R * 1.36 / 24; ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-12, -12); ctx.fillStyle = '#FFFFFF';
    if (SPK2D) ctx.fill(SPK2D); else { ctx.beginPath(); for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4 - Math.PI / 2, r2 = i % 2 ? 2.6 : 10.2; ctx.lineTo(12 + Math.cos(an) * r2, 12 + Math.sin(an) * r2); } ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  function p3Star(ctx, cx, cy, R, t, glow) { var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.4); g.addColorStop(0, 'rgba(255,211,107,' + (.45 * glow).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,211,107,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 2.4, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 1.3) * .06); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4 - Math.PI / 2, rr2 = i % 2 ? R * .26 : R; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  /* ===== Vidéo 2 : visite guidée d'une vraie page (caméra par images-clés, projecteur, toucher, impression A4) ===== */
  function p3Key(sh, p) { var k = sh.kf || [[0, 0, 1]], i = 0; if (p <= k[0][0]) return { y: k[0][1], z: k[0][2] || 1, cx: k[0][3] };
    while (i < k.length - 1 && k[i + 1][0] <= p) i++; var a = k[i], b = k[i + 1]; if (!b) return { y: a[1], z: a[2] || 1, cx: a[3] };
    var u = easeIO((p - a[0]) / Math.max(1e-3, b[0] - a[0])), L = function (x, y) { return x == null || y == null ? (x == null ? y : x) : x + (y - x) * u; };
    return { y: L(a[1], b[1]), z: L(a[2] || 1, b[2] || 1), cx: L(a[3], b[3]) }; }
  function p3CamScreen(ctx, s, img, cam, bx) {   /* écran : barre d'état sous l'encoche, marge intérieure gauche/droite, puis la région (y, zoom) de la capture */
    var pad = Math.round(s.h * .049), hp = Math.max(4, Math.round(s.w * .02)); ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip();
    if (!img || !(img.naturalWidth > 0)) { ctx.restore(); p3Screen(ctx, s, null, 0, { label: 'Brio' }); return null; }
    var iw = img.naturalWidth, ih = img.naturalHeight, z = Math.max(1, cam.z || 1), cx = cam.cx == null ? iw / 2 : cam.cx;
    if (bx) { var bw = bx[1] - bx[0] + 8; z = Math.min(z, Math.max(1, iw / bw)); }   /* bornes du contenu (feuille, carte) : le zoom ne les rogne jamais */
    var vw = iw / z, iw2 = s.w - 2 * hp, k = iw2 / vw, vh = (s.h - pad) / k, x0 = clamp(cx - vw / 2, 0, iw - vw); if (bx) x0 = clamp(x0, Math.max(0, bx[1] + 4 - vw), Math.min(iw - vw, Math.max(0, bx[0] - 4)));
    var y0 = clamp(cam.y || 0, 0, Math.max(0, ih - vh)), sh = Math.min(vh, ih - y0);
    try { ctx.drawImage(img, 0, 0, iw, 1, s.x, s.y, s.w, pad + 2); } catch (e) {}
    ctx.beginPath(); ctx.rect(s.x, s.y + pad, s.w, s.h - pad); ctx.clip(); ctx.fillStyle = '#f6f3ec'; ctx.fillRect(s.x, s.y + pad, s.w, s.h - pad);
    try { ctx.drawImage(img, x0, y0, 1, sh, s.x, s.y + pad, hp + 1, sh * k); ctx.drawImage(img, x0 + vw - 1, y0, 1, sh, s.x + s.w - hp - 1, s.y + pad, hp + 1, sh * k); } catch (e) {}   /* bords : prolongement de la page (marge sans couture) */
    try { ctx.drawImage(img, x0, y0, vw, sh, s.x + hp, s.y + pad, iw2, sh * k); } catch (e) {}
    ctx.restore(); return { X: function (x) { return s.x + hp + (x - x0) * k; }, Y: function (y) { return s.y + pad + (y - y0) * k; }, k: k, top: s.y + pad }; }
  function p3Reveal(ctx, s, M, r, p) { if (!M) return; var u = clamp((p - r[0]) / Math.max(.01, r[1] - r[0]), 0, 1); if (u >= 1) return; var yR = r[2] + (r[3] - r[2]) * u, x = M.X(r[5] == null ? 0 : r[5]), x2 = M.X(r[6] == null ? 600 : r[6]), y = M.Y(yR), y2 = M.Y(r[3]);
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); ctx.beginPath(); ctx.rect(s.x, M.top, s.w, s.y + s.h - M.top); ctx.clip(); var g = ctx.createLinearGradient(0, y - 18, 0, y + 6); g.addColorStop(0, 'rgba(245,242,235,0)'); g.addColorStop(1, r[4] || '#f5f2eb');
    ctx.fillStyle = g; ctx.fillRect(x, y - 18, x2 - x, 24); ctx.fillStyle = r[4] || '#f5f2eb'; ctx.fillRect(x, y + 6, x2 - x, Math.max(0, y2 - y - 6));
    if (u > 0 && Math.sin(p * 90) > -.2) { ctx.fillStyle = '#6c5ce7'; ctx.fillRect(x + 6, y - 14, 3, 18); }   /* curseur de saisie */
    ctx.restore(); }
  function rrAdd(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function p3Spot(ctx, s, M, r, a) { if (!M || a <= .01) return; var m = 5, x = M.X(r[0]) - m, y = M.Y(r[1]) - m, w = r[2] * M.k + 2 * m, h = r[3] * M.k + 2 * m, R = Math.min(14, h / 2);
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(s.x, M.top, s.w, s.y + s.h - M.top); rrAdd(ctx, x, y, w, h, R); ctx.fillStyle = 'rgba(14,9,36,.36)'; ctx.fill('evenodd');
    ctx.shadowColor = 'rgba(255,200,80,.85)'; ctx.shadowBlur = 16; ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3; ctx.beginPath(); rrAdd(ctx, x, y, w, h, R); ctx.stroke(); ctx.restore(); }
  function p3Env(t, a0, a1, ve) { var on = ease((t - a0 * ve) / .3); return a1 >= 1 ? on : on * (1 - ease((t - (a1 * ve - .28)) / .28)); }
  function p3ShotAt(ctx, s, sh, A, t, p, ve) {
    if (sh.cam) return p3Cam(ctx, s, sh, A, t, p, ve);
    if (sh.contain) { var im = A[sh.img]; ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); ctx.fillStyle = sh.contain; ctx.fillRect(s.x, s.y, s.w, s.h);   /* image entière (vidéo 9:16), centrée sur fond sombre */
      if (im && im.naturalWidth > 0) { var pad0 = Math.round(s.h * .049), k0 = Math.min(s.w / im.naturalWidth, (s.h - pad0) / im.naturalHeight), dw = im.naturalWidth * k0, dh = im.naturalHeight * k0; try { ctx.drawImage(im, s.x + (s.w - dw) / 2, s.y + pad0 + (s.h - pad0 - dh) / 2, dw, dh); } catch (e) {} }
      ctx.restore(); return null; }
    var M = p3CamScreen(ctx, s, A[sh.img], p3Key(sh, p), sh.bx); if (sh.rev) p3Reveal(ctx, s, M, sh.rev, p);
    (sh.hl || []).forEach(function (h) { p3Spot(ctx, s, M, h.slice(2), p3Env(t, h[0], h[1], ve)); });
    if (M) (sh.tap || []).forEach(function (tp) { p3Tap(ctx, M.X(tp[1]), M.Y(tp[2]), (t - tp[0] * ve) / 1.1); }); return M; }
  function drawTour(ctx, W, H, sc, st, A, vis, rtl) { var t = st.t, ve = Math.max(1, st.voiceEnd || st.dur || 5), p = clamp(t / ve, 0, 1), vert = H > W, shots = sc.shots || [];
    var hP = Math.min(vis.h, vis.w * 2.04), cx = vis.x + vis.w / 2, cy = vis.y + vis.h / 2, i = 0, p0 = 0;
    for (var q = 0; q < shots.length; q++) { var st0 = q ? (shots[q - 1].p1 || 1) : 0; if (p >= st0) { i = q; p0 = st0; } }
    var cur = shots[i], prt = cur && (cur.print || cur.card) ? cur : null, base = prt ? shots[i - 1] : cur, bp = prt ? p0 : p, pu = prt ? ease((t - p0 * ve - (cur.card ? .05 : .3)) / (cur.card ? .5 : .85)) : 0;
    ctx.save(); if (prt) { var ds = 1 - .08 * pu; ctx.translate(cx, cy); ctx.scale(ds, ds); ctx.translate(-cx, -cy); ctx.globalAlpha = 1 - .55 * pu; }
    var s = phoneFrame(ctx, cx, cy, hP);
    if (base) { var ft = i > 0 && !prt ? (t - p0 * ve) / .35 : 1; if (ft < 1) { p3ShotAt(ctx, s, shots[i - 1], A, t, p0, ve); ctx.save(); ctx.globalAlpha *= ease(ft); p3ShotAt(ctx, s, base, A, t, bp, ve); ctx.restore(); } else p3ShotAt(ctx, s, base, A, t, bp, ve); }
    notch(ctx, s); ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); var gl = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h * .6); gl.addColorStop(0, 'rgba(255,255,255,.08)'); gl.addColorStop(.35, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.restore();
    if (prt && prt.print) { var ca = ease((t - p0 * ve + .25) / .3) * (1 - pu); p3Chip(ctx, s.x + s.w / 2, s.y + s.h - 64, '⎙ Imprimer A4', ca, true, false); p3Tap(ctx, s.x + s.w / 2 + 24, s.y + s.h - 60, (t - p0 * ve) / 1.1); }
    ctx.restore();
    if (prt && prt.card && pu > 0) { var cw4 = vert ? 540 : vis.w + 120, cx4 = vert ? 50 : vis.x - 60, ch4 = vert ? 560 : vis.h, cy4 = vert ? vis.y - 6 : vis.y;   /* bord droit ≤ 600 : zone sûre Instagram */
      ctx.save(); ctx.translate(0, (1 - pu) * 60); p3Card(ctx, prt.card, cx4, cy4, cw4, ch4, t - p0 * ve, pu); ctx.restore(); }
    if (prt && prt.print && pu > 0) { var im = A[prt.print], pw = vert ? 420 : vis.h * .66, ph = pw * 1.414, fx = vert ? W / 2 : cx, fy = vert ? vis.y - 12 + ph / 2 : cy, hold = clamp((t - p0 * ve - 1.15) / 3, 0, 1), sc2 = (.72 + .28 * pu) * (1 + .035 * easeIO(hold));
      ctx.save(); ctx.translate(fx, fy + (1 - pu) * 420); ctx.rotate((1 - pu) * .16 - .022); ctx.scale(sc2, sc2); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = '#fff'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      if (im && im.naturalWidth > 0) { try { ctx.drawImage(im, -pw / 2, -ph / 2, pw, ph); } catch (e) {} } else { ctx.fillStyle = '#d9d4c7'; for (var l = 0; l < 22; l++) ctx.fillRect(-pw / 2 + 30, -ph / 2 + 40 + l * 24, (pw - 60) * (.6 + .4 * ((l * 37) % 10) / 10), 7); }
      ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 1; ctx.strokeRect(-pw / 2, -ph / 2, pw, ph); ctx.restore(); }
    var ch = sc.chips || [], ci = -1; for (var c = 0; c < ch.length; c++) if (p >= ch[c][0]) ci = c;
    if (ci >= 0) { var ct = t - ch[ci][0] * ve, chx = vert ? W / 2 : vis.x + vis.w / 2, chy = vert ? vis.y - 30 : vis.y + vis.h - 6;
      if (ci > 0 && ct < .16) p3Chip(ctx, chx, chy, ch[ci - 1][1], 1 - ct / .16, ci - 1 === ch.length - 1, rtl);   /* l'ancien badge sort avant que le nouveau n'entre : jamais deux textes superposés */
      p3Chip(ctx, chx, chy, ch[ci][1], ci > 0 ? ease((ct - .16) / .28) : ease(ct / .3), ci === ch.length - 1, rtl); } }
  /* accroche Vidéo 3 : écran verrouillé à 22:47, rappel « Contrôle de physique demain 8 h », compte à rebours qui file */
  function drawHook3(ctx, W, H, sc, st) { var t = st.t, ve = Math.max(1.5, st.voiceEnd || st.dur || 4), vert = H > W, cx = W / 2, k = vert ? 1 : .8, y0 = vert ? 300 : 120;
    var vg = ctx.createRadialGradient(cx, y0 + 260 * k, 40, cx, y0 + 260 * k, 620); vg.addColorStop(0, 'rgba(229,72,77,' + (.12 + .06 * Math.sin(t * 5)).toFixed(3) + ')'); vg.addColorStop(1, 'rgba(229,72,77,0)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.textAlign = 'center'; try { ctx.direction = 'ltr'; } catch (e) {} var a0 = ease(t / .25);
    ctx.globalAlpha = a0; ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = '600 ' + Math.round(28 * k) + 'px ' + SANS; ctx.fillText('mercredi', cx, y0);
    ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(172 * k) + 'px ' + SANS; ctx.fillText('22:47', cx, y0 + 170 * k);
    /* notification de rappel */
    var na = ease((t - .25) / .35), ny = y0 + 230 * k + (1 - na) * -40, nw = vert ? 560 : 520, nh = 124, nx = cx - nw / 2; ctx.globalAlpha = na;
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 30; ctx.fillStyle = 'rgba(38,30,70,.92)'; rr(ctx, nx, ny, nw, nh, 26); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; rr(ctx, nx, ny, nw, nh, 26); ctx.stroke();
    p3Logo(ctx, nx + 52, ny + nh / 2, 28, 1, 0); ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.font = '700 18px ' + SANS; ctx.fillText('BRIO · RAPPEL', nx + 98, ny + 38);
    ctx.fillStyle = '#fff'; ctx.font = '800 27px ' + SANS; ctx.fillText('Contrôle de physique', nx + 98, ny + 72); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '600 21px ' + SANS; ctx.fillText('Demain 8 h 00 · Travail et énergie cinétique', nx + 98, ny + 103);
    /* compte à rebours : les secondes filent */
    var ca = ease((t - .55) / .3); if (ca > .01) { var left = 9 * 3600 + 12 * 60 + 47 - Math.floor(t), hh = Math.floor(left / 3600), mm = Math.floor(left % 3600 / 60), ss = left % 60, txt = 'dans ' + hh + ' h ' + ('0' + mm).slice(-2) + ' min ' + ('0' + ss).slice(-2) + ' s';
      ctx.globalAlpha = ca; ctx.textAlign = 'center'; ctx.font = '800 26px ' + SANS; var tw = ctx.measureText(txt).width + 44, cy = ny + nh + 58; ctx.fillStyle = '#e5484d'; rr(ctx, cx - tw / 2, cy - 26, tw, 52, 26); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(txt, cx, cy + 9); }
    /* la bulle de l'élève : « je bloque » */
    var ba = ease((t - .55 * ve) / .3); if (ba > .01) { var bw = vert ? 470 : 440, bx = cx - bw / 2 - 10, by = ny + nh + 110, sh = Math.sin(t * 38) * 4 * Math.max(0, 1 - (t - .55 * ve) / .5);
      ctx.globalAlpha = ba; ctx.translate(sh, (1 - ba) * 26); ctx.fillStyle = '#fff'; rr(ctx, bx, by, bw, 104, 26); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx + 30, by + 104); ctx.lineTo(bx + 20, by + 124); ctx.lineTo(bx + 56, by + 104); ctx.fill();
      ctx.fillStyle = '#1d1640'; ctx.textAlign = 'left'; ctx.font = '700 25px ' + SANS; ctx.fillText('Je bloque sur l’exercice 2…', bx + 26, by + 44); ctx.fillStyle = '#6b6488'; ctx.font = '600 21px ' + SANS; ctx.fillText('le théorème de l’énergie cinétique', bx + 26, by + 78); }
    ctx.restore(); }
  /* Vidéo 4 : cartes lisibles en grand (barème réel de la question, copie modèle réelle) — dessinées, jamais d'écran vide */
  var V4_BAREME = [['Théorème de l’énergie cinétique', '0,5 / 0,5', 'juste', ''], ['Forces qui ne travaillent pas', '0 / 0,5', 'faux', 'Justifier W(P) = W(R) = 0'], ['Calcul et signe', '0,25 / 0,75', 'note', 'Ec(f) = 0 donc W(f) = −Ec(i)'], ['Résultat et unité', '0 / 0,25', 'faux', 'W(f) = −200 000 J']];
  var V4_MODELE = [['Puisque', ' le déplacement est horizontal, P et R sont perpendiculaires au déplacement : W(P) = W(R) = 0.'], ['D’après', ' le théorème de l’énergie cinétique entre le début du freinage et l’arrêt : Ec(f) − Ec(i) = W(P) + W(R) + W(f).'], ['Or', ' la voiture s’arrête : Ec(f) = 0, et Ec(i) = ½ m v₀² = ½ × 1000 × 20² = 200 000 J.'], ['Donc', ' W(f) = 0 − 200 000 = −200 000 J : le travail de la force de freinage est résistant.']];
  function wrapRich(ctx, head, rest, maxW, fB, fR) {   /* mot de liaison en gras + suite, coupés en lignes */
    var words = rest.trim().split(/\s+/), lines = [], cur = [{ t: head, b: 1 }], cw = (ctx.font = fB, ctx.measureText(head + ' ').width);
    words.forEach(function (w) { ctx.font = fR; var ww = ctx.measureText(w + ' ').width; if (cw + ww > maxW && cur.length) { lines.push(cur); cur = []; cw = 0; } cur.push({ t: w, b: 0 }); cw += ww; });
    if (cur.length) lines.push(cur); return lines; }
  function p3Card(ctx, kind, x, y, w, h, t, a) {
    ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = '#fbfaf6'; rr(ctx, x, y, w, h, 22); ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.textAlign = 'left'; try { ctx.direction = 'ltr'; } catch (e) {} var px = x + 26, iw = w - 52, yy = y + 52, COLS = { juste: '#1e9e6a', note: '#c98a00', faux: '#d64545' };
    if (kind === 'bareme') {
      ctx.fillStyle = '#7a5a00'; ctx.font = '800 17px ' + SANS; ctx.fillText('BARÈME DE LA QUESTION 3', px, yy); ctx.fillStyle = '#1d1640'; ctx.font = '800 30px ' + SANS; ctx.textAlign = 'right'; ctx.fillText('0,75 / 2', x + w - 26, yy + 6); ctx.textAlign = 'left';
      ctx.fillStyle = '#c98a00'; ctx.font = '700 19px ' + SANS; ctx.fillText('◐ Partiellement juste', px, yy + 32); yy += 62;
      V4_BAREME.forEach(function (e, i) { var ea = ease((t - .25 - i * .35) / .3); if (ea <= .01) return; var c = COLS[e[2]], bh = e[3] ? 92 : 64;
        ctx.save(); ctx.globalAlpha *= ea; ctx.translate((1 - ea) * 24, 0); ctx.fillStyle = c + '1a'; rr(ctx, px, yy, iw, bh, 12); ctx.fill(); ctx.fillStyle = c; ctx.fillRect(px, yy, 5, bh);
        var lab = (e[2] === 'juste' ? '✓ ' : e[2] === 'note' ? '◐ ' : '✗ ') + e[0], fz = 22; ctx.font = '800 22px ' + SANS; var pwid = ctx.measureText(e[1]).width; do { ctx.font = '700 ' + fz + 'px ' + SANS; fz--; } while (ctx.measureText(lab).width + pwid + 46 > iw && fz > 15);   /* l'intitulé ne touche jamais les points */
        ctx.fillStyle = '#1d1640'; ctx.fillText(lab, px + 16, yy + 39); ctx.fillStyle = c; ctx.font = '800 22px ' + SANS; ctx.textAlign = 'right'; ctx.fillText(e[1], px + iw - 16, yy + 39); ctx.textAlign = 'left';
        if (e[3]) { ctx.fillStyle = '#5c5670'; ctx.font = '600 19px ' + SANS; ctx.fillText(e[3], px + 42, yy + 72); } ctx.restore(); yy += bh + 12; });
    } else {
      ctx.fillStyle = '#5b4bd6'; ctx.font = '800 21px ' + SANS; ctx.fillText('📝 Copie modèle', px, yy); ctx.fillStyle = '#6b6488'; ctx.font = '600 16px ' + SANS; ctx.fillText('rédigée par Brio à partir du corrigé du sujet', px, yy + 26); yy += 62;
      var fB = '800 25px ' + SERIF, fR = '500 25px ' + SERIF;
      V4_MODELE.forEach(function (m, i) { var ea = ease((t - .2 - i * .45) / .35); if (ea <= .01) return; var L = wrapRich(ctx, m[0], m[1], iw - 8, fB, fR);
        var hi = false; ctx.save(); ctx.globalAlpha *= ea; L.forEach(function (ln) { var xx = px; ln.forEach(function (wd) { if (i === 3 && wd.t === '−200') hi = true;   /* le résultat final, en gras comme dans Brio */
          ctx.font = wd.b || hi ? fB : fR; ctx.fillStyle = wd.b || hi ? '#5b4bd6' : '#1d1640'; ctx.fillText(wd.t, xx, yy); xx += ctx.measureText(wd.t + ' ').width; if (hi && wd.t === 'J') hi = false; }); yy += 34; }); ctx.restore(); yy += 12; });
    }
    ctx.restore(); }
  function p3Cam(ctx, s, sh, A, t, p, ve) {   /* écran : appareil photo cadrant la copie, déclencheur, puis la photo prise et le faisceau de scan */
    var shot = p >= sh.shutter, im = A[shot ? sh.img : sh.cam]; ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); ctx.fillStyle = '#05050a'; ctx.fillRect(s.x, s.y, s.w, s.h);
    if (im && im.naturalWidth > 0) { var k = shot ? s.w / im.naturalWidth : Math.max(s.w / im.naturalWidth, s.h / im.naturalHeight) * 1.05, dw = im.naturalWidth * k, dh = im.naturalHeight * k, dx = shot ? s.x + (s.w - dw) / 2 : Math.min(s.x, s.x + 10 - 26 * k);   /* viseur : bord gauche de la feuille à 10 px du bord de l'écran (le « E » d'« Exercice 2 » n'est jamais rogné) */
      try { ctx.drawImage(im, dx, s.y + (s.h - dh) / 2 + (shot ? 0 : -20), dw, dh); } catch (e) {} }
    if (!shot) { var m = 18, bw = s.w - 2 * m, bh = s.h * .62, bx = s.x + m, by = s.y + s.h * .17; ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 4; [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(function (c) { ctx.beginPath(); ctx.moveTo(c[0], c[1] + 26 * c[3]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0] + 26 * c[2], c[1]); ctx.stroke(); });
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(s.x, s.y, s.w, 54); ctx.fillStyle = '#fff'; ctx.font = '700 15px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('Photo de ta copie', s.x + s.w / 2, s.y + 42);
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(s.x, s.y + s.h - 92, s.w, 92); ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h - 46, 27, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h - 46, 33, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.stroke();
      p3Tap(ctx, s.x + s.w / 2, s.y + s.h - 46, (t - (sh.shutter - .05) * ve) / 1.1); }
    else { var u = clamp((p - sh.scan[0]) / (sh.scan[1] - sh.scan[0]), 0, 1), pad = Math.round(s.h * .049);
      if (u > 0 && u < 1) { var dh2 = im && im.naturalWidth > 0 ? im.naturalHeight * s.w / im.naturalWidth : s.h * .5, y0 = s.y + (s.h - dh2) / 2, yy = y0 + dh2 * u, gg = ctx.createLinearGradient(0, yy - 60, 0, yy + 4); gg.addColorStop(0, 'rgba(108,92,231,0)'); gg.addColorStop(1, 'rgba(108,92,231,.45)'); ctx.fillStyle = gg; ctx.fillRect(s.x, yy - 60, s.w, 64); ctx.fillStyle = '#8f7dff'; ctx.fillRect(s.x, yy, s.w, 3); }
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(s.x, s.y + s.h - 70, s.w, 70); ctx.fillStyle = '#fff'; ctx.font = '700 16px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(u < 1 ? 'Brio lit ta copie…' : '✓ Copie lue', s.x + s.w / 2, s.y + s.h - 30);
      var fl = (t - sh.shutter * ve) / .25; if (fl < 1) { ctx.fillStyle = 'rgba(255,255,255,' + (Math.max(0, 1 - fl) * .9).toFixed(3) + ')'; ctx.fillRect(s.x, s.y, s.w, s.h); } }
    ctx.restore(); return null; }
  /* accroche Vidéo 2 : la douleur (PDF scannés flous, incomplets, sans corrigé) → coupure nette vers Brio */
  var SCANC = {};
  function scanSheet(kind) { if (SCANC[kind]) return SCANC[kind]; var w = 300, h = 406, S = 1.6, c; try { c = document.createElement('canvas'); c.width = w * S; c.height = h * S; } catch (e) { return null; }
    var x = c.getContext('2d'); x.scale(S, S); var sd = 7 + kind * 13, R = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    x.fillStyle = kind === 1 ? '#d3cdbd' : '#dcd7ca'; x.fillRect(0, 0, w, h); var g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,.32)'); g.addColorStop(.18, 'rgba(0,0,0,0)'); g.addColorStop(.85, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    try { x.filter = 'blur(' + (kind === 0 ? 2.3 : 1.3) + 'px)'; } catch (e) {}
    x.fillStyle = '#4c483f'; x.font = '700 21px ' + SERIF; x.fillText(['Exercice 2', 'Chapitre 3 — suite', 'Devoir n°2'][kind], 26, 44);
    for (var l = 0; l < 15; l++) { var yy = 70 + l * 21; if (kind === 2 && yy > 250) break; x.fillStyle = 'rgba(60,56,48,' + (.55 + .3 * R()).toFixed(2) + ')'; x.fillRect(26, yy, (w - 52) * (.45 + .55 * R()), 7); if (l === 4 || l === 10) { x.font = 'italic 19px ' + SERIF; x.fillText(l === 4 ? 'Ec = ½ m v² ...' : 'W(F) = F·d·cos α', 40, yy + 26); l++; } }
    try { x.filter = 'none'; } catch (e) {}
    if (kind === 2) { x.strokeStyle = 'rgba(60,56,48,.6)'; x.setLineDash([6, 5]); x.lineWidth = 1.5; x.strokeRect(22, 266, w - 44, 112); x.setLineDash([]); x.fillStyle = '#4c483f'; x.font = '700 17px ' + SANS; x.fillText('Corrigé :', 34, 292); x.font = '800 54px ' + SANS; x.fillStyle = 'rgba(60,56,48,.45)'; x.fillText('?', w / 2 - 14, 358); }
    for (var d = 0; d < 700; d++) { x.fillStyle = 'rgba(0,0,0,' + (.08 + .22 * R()).toFixed(2) + ')'; x.fillRect(R() * w, R() * h, 1 + R() * 1.4, 1 + R() * 1.4); }
    if (kind === 1) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * .66); for (var zx = 0; zx <= w; zx += 15) x.lineTo(zx, h * .66 + (zx / 15 % 2 ? 13 : -6) + R() * 6); x.lineTo(w, h); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over'; }
    SCANC[kind] = c; return c; }
  function drawHook2(ctx, W, H, sc, st) { var t = st.t, ve = Math.max(1.5, st.voiceEnd || st.dur || 4), vert = H > W, cx = W / 2, cy = H * (vert ? .4 : .42), tL = Math.max(2, ve - .3);   /* logo : fin de la voix + 0,45 s de tenue (sc.tail) */
    var P = vert ? [[236, 560, -.15], [470, 520, .11], [352, 640, -.035]] : [[W * .36, 380, -.15], [W * .64, 350, .11], [W * .5, 420, -.035]], IN = [0, .3, .58], ST = [.2, .53, .84], LAB = ['FLOU', 'INCOMPLET', 'SANS CORRIGÉ'], sw = vert ? 300 : 230;
    var out = ease((t - tL) / .3);
    if (out < 1) for (var k = 0; k < 3; k++) { var a = ease((t - IN[k] * ve) / .3); if (a <= .01) continue; var sh = scanSheet(k), sx = P[k][0], sy = P[k][1], z = (1.18 - .18 * a) * (1 + .5 * out);
      ctx.save(); ctx.globalAlpha = a * (1 - out); ctx.translate(sx, sy + (1 - a) * -60); ctx.rotate(P[k][2]); ctx.scale(z, z); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; var hh = sw * 406 / 300;
      if (sh) ctx.drawImage(sh, -sw / 2, -hh / 2, sw, hh); else { ctx.fillStyle = '#d8d3c4'; ctx.fillRect(-sw / 2, -hh / 2, sw, hh); } ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(ctx, -sw / 2 + 10, -hh / 2 + 10, 58, 26, 7); ctx.fill(); ctx.fillStyle = '#ff6b6b'; ctx.font = '800 15px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('PDF', -sw / 2 + 39, -hh / 2 + 28);
      var sa = ease((t - ST[k] * ve) / .18); if (sa > .01) { var ss = 1.5 - .5 * back(clamp((t - ST[k] * ve) / .25, 0, 1)); ctx.save(); ctx.globalAlpha *= sa; ctx.rotate(-.2 - P[k][2] * .5); ctx.scale(ss, ss); ctx.font = '900 ' + (vert ? 30 : 25) + 'px ' + SANS; var tw = ctx.measureText(LAB[k]).width + 30;
        ctx.strokeStyle = '#e5484d'; ctx.lineWidth = 4; rr(ctx, -tw / 2, -26, tw, 52, 9); ctx.fillStyle = 'rgba(255,240,240,.88)'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d93036'; ctx.fillText(LAB[k], 0, 11); ctx.restore(); }
      ctx.restore(); }
    if (t >= tL) { var fl = (t - tL) / .2; if (fl < 1) { ctx.fillStyle = 'rgba(255,255,255,' + ((1 - fl) * .6).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
      var a2 = ease((t - tL - .05) / .4); p3Logo(ctx, cx, cy - (vert ? 84 : 72), 62, back(clamp((t - tL - .05) / .45, 0, 1)), a2); ctx.save(); ctx.globalAlpha = a2; ctx.textAlign = 'center'; try { ctx.direction = 'ltr'; } catch (e) {} ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 86 : 80) + 'px ' + SERIF; ctx.fillText('Brio', cx, cy + (vert ? 70 : 60));
      ctx.fillStyle = '#ffd36b'; ctx.font = '700 ' + (vert ? 30 : 28) + 'px ' + SANS; ctx.fillText(sc.title, cx, cy + (vert ? 124 : 108)); ctx.restore(); } }
  /* ===== Vidéo 4 — MASTER EDITION : moteur de dessin (720 × 1280 logiques, rendu ×1,5 en 1080 × 1920) =====
     Charte Brio : royal #4A3EA0, indigo #292258, or #E0BC63 / #FFD36B (accent de valeur seulement), crème, nuit #131219 ;
     vert #1E9E6A (juste), ambre #E0A100 (à justifier), rouge #D64545 (erreur), toujours accompagnés d'un symbole et d'un texte.
     Newsreader (titres, note), Hanken Grotesk (textes), JetBrains Mono (étiquettes, chiffres). Logo : tracé exact d'icons/brio.svg. */
  var V4F = { sans: '"Hanken Grotesk",' + SANS, mono: '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace' };
  var V4C = { royal: '#4A3EA0', indigo: '#292258', lav: '#A79BF2', gold: '#E0BC63', goldL: '#FFD36B', cream: '#FBFAF6', ink: '#211F2B', muted: '#6B6577', ok: '#1E9E6A', amb: '#E0A100', err: '#D64545' };
  var V4P = { x: 40, y: 352, w: 640, h: 442 }, V4IW = 720, V4IH = 497;   /* la copie (photo 720 × 497) à l'écran */
  /* annotations (coordonnées de la photo, mesurées sur l'encre) : ligne visée, point de mise au point [x, y, zoom], commentaire */
  var V4_MK = [
    { c: 'ok', ico: '✓', ln: [103, 553, 296], disc: [40, 276], foc: [300, 280, 1.3], t: 'Théorème bien posé.', s: '', chip: 'Bien posé' },
    { c: 'amb', ico: '!', ln: [100, 252, 343], disc: [40, 322], foc: [262, 322, 1.48], t: 'Travail nul : à justifier.', s: 'W(P) = W(R) = 0', chip: 'À justifier' },
    { c: 'err', ico: '✗', ln: [205, 318, 401], disc: [40, 400], foc: [300, 430, 1.34], t: 'Attention au signe.', s: 'Ec(f) = 0, donc W(f) = −Ec(i)', chip: 'Erreur de signe' }];
  var V4_BAR = [['Théorème de l’énergie cinétique', .5, .5, ''], ['Forces qui ne travaillent pas', 0, .5, 'Justifier W(P) = W(R) = 0'], ['Calcul et signe', .25, .75, 'Ec(f) = 0, donc W(f) = −Ec(i)'], ['Résultat et unité', 0, .25, 'W(f) = −200 000 J']];
  var V4_LEC = { thumb: [55, 224, 490, 338], box: [55, 705, 490, 300], btn: [55, 1068, 348, 52], gap: 1037, scroll: 575 };   /* repères de la vraie page « Vérifie ce que Brio a lu » (v4-lecture.jpg, 600 px) */
  function v4ls(ctx, v) { try { ctx.letterSpacing = v; } catch (e) {} }
  function v4fmt(x) { return x.toFixed(2).replace('.', ','); }
  function vmInv(vm, f) { for (var i = 0; i < vm.n; i++) if (vm.cum[i] / vm.tot >= f) return i * 0.02; return vm.n * 0.02; }
  /* instant (dans la scène) où la voix prononce le mot cherché : synchronisation image ↔ narration */
  function v4WordT(sc, re, fb) { var segs = sc.segs || [], key = String(re);
    if (sc._wt && sc._wt[key] != null) return sc._wt[key];
    for (var i = 0; i < segs.length; i++) { var sg = segs[i], s = String(sg.sub || ''), m = s.search(re); if (m < 0) continue;
      var d = sg.buf ? sg.buf.duration : sg.dur; if (!(d > 0) || sg.start == null) return fb;
      var f = m / Math.max(1, s.length), vm = sg._vm === undefined ? (sg._vm = voicedMap(sg.buf)) : sg._vm, r = sg.start + (vm ? vmInv(vm, f) : f * d);
      (sc._wt = sc._wt || {})[key] = r; return r; }
    return fb; }
  function v4PhotoT(sc) { var tPh = v4WordT(sc, /photo/, 1.0), tV = v4WordT(sc, /vérifie/, 2.1), tS = clamp(tPh, .8, 1.35), tM = clamp(tV - .3, tS + .85, 2.5), tSc = tM + .62;
    return { tS: tS, tM: tM, tSc: tSc, tT: Math.min(tSc + .85, (sc.dur || 4.3) - .75) }; }
  function v4AnnT(sc, ve) { var m1 = v4WordT(sc, /valide/, .35 * ve), m2 = Math.max(m1 + .9, v4WordT(sc, /signale/, .55 * ve)), m3 = Math.max(m2 + .9, v4WordT(sc, /repère/, .78 * ve));
    var tO = Math.max(m3 + 1.3, Math.min(ve + .15, (sc.dur || 6.4) - 1.5)); return { m: [m1, m2, m3], tO: tO }; }
  function v4Bg(ctx, W, H, time, cta) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cta ? '#211b52' : '#16132c'); g.addColorStop(1, cta ? '#100e20' : '#0e0c1a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var cx = W * (.5 + .05 * Math.sin(time * .2)), cy = H * (cta ? .38 : .45), r = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * (cta ? .9 : 1.05));
    r.addColorStop(0, cta ? 'rgba(74,62,160,.62)' : 'rgba(74,62,160,.30)'); r.addColorStop(1, 'rgba(74,62,160,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); }
  /* en-tête : étape (mono), titre (serif, révélé par un masque), mention « Démonstration » */
  var V4NOHEAD = false;
  function v4Head(ctx, sc, t, W, a0) { if (V4NOHEAD) return;
    ctx.save(); ctx.textAlign = 'center'; try { ctx.direction = 'ltr'; } catch (e) {} var x = W / 2, fs = sc.tfs || 52, top = sc.eyebrow ? 148 : 150;
    if (sc.eyebrow) { ctx.globalAlpha = a0 != null ? a0 : ease((t - .04) / .3); ctx.font = '700 17px ' + V4F.mono; v4ls(ctx, '3px'); ctx.fillStyle = V4C.lav; ctx.fillText(sc.eyebrow, x + 1.5, top); v4ls(ctx, '0px'); }
    ctx.font = '600 ' + fs + 'px ' + SERIF; var L = wrapBal(ctx, sc.title, 610), y = top + (sc.eyebrow ? 8 : -12);
    L.forEach(function (l, i) { y += fs * 1.08; var a = a0 != null ? a0 : ease((t - .1 - i * .07) / .42); if (a <= .01) return; ctx.save(); ctx.beginPath(); ctx.rect(0, y - fs * 1.02, W, fs * 1.32); ctx.clip();
      ctx.globalAlpha = Math.min(1, a * 1.4); ctx.fillStyle = '#fff'; ctx.fillText(l, x, y + (1 - a) * fs * .7); ctx.restore(); });
    if (sc.demo) { var da = a0 != null ? a0 : ease((t - .35) / .35); if (da > .01) { ctx.globalAlpha = da * .95; ctx.font = '700 17px ' + V4F.mono; v4ls(ctx, '1.4px'); var w = ctx.measureText(sc.demo).width + 28, py = 302;
      ctx.fillStyle = 'rgba(255,255,255,.07)'; rr(ctx, x - w / 2, py - 16, w, 32, 16); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; rr(ctx, x - w / 2, py - 16, w, 32, 16); ctx.stroke();
      ctx.fillStyle = 'rgba(236,234,242,.88)'; ctx.fillText(sc.demo, x + .7, py + 6); v4ls(ctx, '0px'); } }
    ctx.restore(); }
  /* la copie : feuille Seyès + écriture ; « over » dessine dans le repère de la photo (720 × 497) */
  function v4Paper(ctx, A, x, y, w, h, rot, sh, over) { var im = A[PV + 'v4-copie.jpg'];
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (rot) ctx.rotate(rot);
    if (sh > 0) { ctx.shadowColor = 'rgba(0,0,0,' + sh + ')'; ctx.shadowBlur = 38; ctx.shadowOffsetY = 18; } ctx.fillStyle = '#fbfaf4'; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.clip(); if (im && im.naturalWidth > 0) { try { ctx.drawImage(im, -w / 2, -h / 2, w, h); } catch (e) {} }
    if (over) { ctx.translate(-w / 2, -h / 2); ctx.scale(w / V4IW, h / V4IH); over(ctx); }
    ctx.restore(); }
  /* encre du correcteur : traits progressifs, pastille de marge, cercle, correction écrite à côté (le texte de l'élève n'est jamais caché) */
  function v4Ink(ctx, m, p, k) { if (p <= 0) return; var col = V4C[m.c], u = clamp(p / .7, 0, 1), L = m.ln;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 3.6;
    if (m.c === 'ok') { ctx.beginPath(); var x1 = L[0] + (L[1] - L[0]) * easeIO(u); for (var x = L[0]; x <= x1; x += 6) { var yy = L[2] + Math.sin(x * .05) * 1.2; if (x === L[0]) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); } ctx.stroke(); }
    else if (m.c === 'amb') { ctx.beginPath(); var x2 = L[0] + (L[1] - L[0]) * easeIO(u); for (var xa = L[0]; xa <= x2; xa += 3) { var ya = L[2] + Math.sin((xa - L[0]) * .32) * 3.4; if (xa === L[0]) ctx.moveTo(xa, ya); else ctx.lineTo(xa, ya); } ctx.stroke();
      var ca = ease((p - .55) / .3); if (ca > 0) { ctx.globalAlpha = ca; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L[0] - 12, 306); ctx.lineTo(L[0] - 4, 294); ctx.lineTo(L[0] + 4, 306); ctx.stroke(); ctx.globalAlpha = 1; } }   /* ∧ : il manque une ligne ici */
    else { handCircle(ctx, (L[0] + L[1]) / 2, L[2], (L[1] - L[0]) / 2 + 22, 25, easeIO(u), col, 2.2);
      var wa = clamp((p - .62) / .38, 0, 1); if (wa > 0) { ctx.save(); ctx.translate(112, 470); ctx.rotate(-.02); ctx.font = 'italic 500 31px ' + SERIF; var tx = 'W(f) = −200 000 J', tw = ctx.measureText(tx).width; ctx.beginPath(); ctx.rect(-4, -40, (tw + 10) * easeIO(wa), 56); ctx.clip(); ctx.fillStyle = col; ctx.fillText(tx, 0, 0); ctx.restore(); } }
    var da = clamp((p - .1) / .5, 0, 1); if (da > 0) { var s = .55 + .45 * back(da); ctx.translate(m.disc[0], m.disc[1]); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 21px ' + V4F.sans; ctx.textAlign = 'center'; ctx.fillText(m.ico, 0, 7.5); }
    ctx.restore(); }
  function v4Bubble(ctx, m, x, y, a, up) { if (a <= .01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 12); ctx.textAlign = 'left'; try { ctx.direction = 'ltr'; } catch (e) {}
    var col = V4C[m.c]; ctx.font = '800 25px ' + V4F.sans; var w1 = ctx.measureText(m.t).width; ctx.font = '600 18px ' + V4F.mono; var w2 = m.s ? ctx.measureText(m.s).width : 0, bw = Math.min(516, Math.max(w1, w2) + 92), bh = m.s ? 90 : 64;
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.fillStyle = V4C.cream; rr(ctx, x, y, bw, bh, 16); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)';
    ctx.beginPath(); if (up) { ctx.moveTo(x + 30, y + bh - 1); ctx.lineTo(x + 42, y + bh + 11); ctx.lineTo(x + 54, y + bh - 1); } else { ctx.moveTo(x + 30, y + 1); ctx.lineTo(x + 42, y - 11); ctx.lineTo(x + 54, y + 1); } ctx.fill();   /* pointe vers la ligne */
    ctx.fillStyle = col; rr(ctx, x, y, 6, bh, 3); ctx.fill(); ctx.beginPath(); ctx.arc(x + 38, y + 32, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 19px ' + V4F.sans; ctx.textAlign = 'center'; ctx.fillText(m.ico, x + 38, y + 39);
    ctx.textAlign = 'left'; ctx.fillStyle = V4C.ink; ctx.font = '800 25px ' + V4F.sans; ctx.fillText(m.t, x + 66, y + 41); if (m.s) { ctx.fillStyle = '#4d475e'; ctx.font = '600 18px ' + V4F.mono; ctx.fillText(m.s, x + 66, y + 72); }
    ctx.restore(); }
  function v4Legend(ctx, W, y, a) { if (a <= .01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '700 19px ' + V4F.sans; ctx.textAlign = 'left'; var gap = 12, ws = V4_MK.map(function (m) { return ctx.measureText(m.chip).width + 52; }), tot = ws.reduce(function (s, v) { return s + v; }, 0) + gap * 2, x = W / 2 - tot / 2;
    V4_MK.forEach(function (m, i) { var w = ws[i]; ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, x, y - 19, w, 38, 19); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; rr(ctx, x, y - 19, w, 38, 19); ctx.stroke();
      ctx.fillStyle = V4C[m.c]; ctx.beginPath(); ctx.arc(x + 20, y, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 14px ' + V4F.sans; ctx.textAlign = 'center'; ctx.fillText(m.ico, x + 20, y + 5);
      ctx.font = '700 19px ' + V4F.sans; ctx.textAlign = 'left'; ctx.fillText(m.chip, x + 38, y + 7); x += w + gap; }); ctx.restore(); }
  /* caméra de la scène 3 : images-clés (point visé, zoom) synchronisées sur « valide », « signale », « repère » */
  function v4Focus(m) { return { x: V4P.x + m.foc[0] * V4P.w / V4IW, y: V4P.y + m.foc[1] * V4P.h / V4IH, z: m.foc[2] }; }
  function v4CamAt(t, T) { var O = { x: V4P.x + V4P.w / 2, y: V4P.y + V4P.h / 2, z: 1 }, f = V4_MK.map(v4Focus), m = T.m;
    var f0 = { x: f[0].x, y: f[0].y + 8, z: 1.1 }, K = [[0, f0], [m[0] + .38, f[0]], [m[1] - .5, f[0]], [m[1] - .08, f[1]], [m[2] - .5, f[1]], [m[2] - .08, f[2]], [T.tO, f[2]], [T.tO + .62, O]];
    for (var i = 1; i < K.length; i++) K[i][0] = Math.max(K[i][0], K[i - 1][0] + .01);
    if (t <= K[0][0]) return O; for (var j = 0; j < K.length - 1; j++) if (t < K[j + 1][0]) { var u = easeIO((t - K[j][0]) / (K[j + 1][0] - K[j][0])), a = K[j][1], b = K[j + 1][1]; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u }; }
    return O; }
  function v4AnnPaper(ctx, A, W, cam, prog, clipA) { var C = { x: V4P.x + V4P.w / 2, y: V4P.y + V4P.h / 2 };
    ctx.save(); if (cam.z > 1.001) { ctx.beginPath(); ctx.rect(0, 330, W, 580); ctx.clip(); }
    ctx.translate(C.x, C.y); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    v4Paper(ctx, A, V4P.x, V4P.y, V4P.w, V4P.h, 0, .5, function (c) { V4_MK.forEach(function (m, i) { v4Ink(c, m, prog[i], i); }); }); ctx.restore();
    if (cam.z > 1.001) { var fa = clamp((cam.z - 1) / .1, 0, 1); [[330, 1, '21,18,42'], [910, -1, '15,13,28']].forEach(function (e) { var g = ctx.createLinearGradient(0, e[0], 0, e[0] + 64 * e[1]); g.addColorStop(0, 'rgba(' + e[2] + ',' + fa.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + e[2] + ',0)'); ctx.fillStyle = g; ctx.fillRect(0, Math.min(e[0], e[0] + 64 * e[1]), W, 64); }); }   /* la feuille se fond dans le fond, sans arête */
    return { X: function (ix) { return C.x + cam.z * (V4P.x + ix * V4P.w / V4IW - cam.x); }, Y: function (iy) { return C.y + cam.z * (V4P.y + iy * V4P.h / V4IH - cam.y); } }; }
  /* 1 — accroche : la copie, « ?/20 » tracé à l'encre rouge (image forte dès la 1re image : sert aussi de miniature) */
  function v4Hook(ctx, W, H, sc, st, A, cover) { var t = cover ? 3 : st.t, z = 1 + .045 * easeIO(t / 2.6), oy = cover ? 150 : 0, w = V4P.w * z, h = V4P.h * z, x = V4P.x + V4P.w / 2 - w / 2, y = V4P.y + V4P.h / 2 - h / 2 + oy;
    v4Paper(ctx, A, x, y, w, h, -.018, .55, function (c) { var p = clamp((t - .06) / .55, 0, 1); if (p > 0) { c.save(); c.translate(498, 128); c.rotate(-.06); c.font = 'italic 500 82px ' + SERIF; var tx = '?/20', tw = c.measureText(tx).width;
        c.beginPath(); c.rect(-6, -80, (tw + 14) * easeIO(p), 110); c.clip(); c.fillStyle = V4C.err; c.fillText(tx, 0, 0); c.restore(); }
      var q = clamp((t - .56) / .45, 0, 1); if (q > 0) handCircle(c, 572, 101, 118, 60, easeIO(q), V4C.err, 1.3); });
    if (cover) { ctx.save(); ctx.translate(0, 170); v4Head(ctx, sc, 9, W, 1); ctx.restore(); ctx.save(); ctx.font = '600 40px ' + SERIF; var bw2 = ctx.measureText('Brio').width, gx = W / 2 - (46 + 14 + bw2) / 2; v4Logo(ctx, gx + 23, 1046, 46, 1, 0); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('Brio', gx + 60, 1060); ctx.restore(); }   /* miniature : tout l'essentiel dans le recadrage 3:4 */
    else v4Head(ctx, sc, t, W, 1); }
  /* 2 — la même feuille dans le viseur → déclencheur → lecture → la vraie page « Vérifie ce que Brio a lu » → validation */
  function v4Photo(ctx, W, H, sc, st, A) { var t = st.t, T = v4PhotoT(sc), im = A[PV + 'v4-lecture.jpg'];
    var ph = 540, pw = ph * .49, pcx = W / 2, pcy = 625, S = { x: pcx - pw / 2, y: pcy - ph / 2, w: pw, h: ph }, pps = { w: S.w - 20 }; pps.h = pps.w * V4IH / V4IW; pps.x = S.x + 10; pps.y = S.y + S.h * .43 - pps.h / 2;
    var Z0 = V4P.w * 1.045 / pps.w, zt = easeIO(t / .78), Z = Z0 + (1 - Z0) * zt, fx = V4P.x + V4P.w / 2, fy = V4P.y + V4P.h / 2, sx = pps.x + pps.w / 2, sy = pps.y + pps.h / 2;   /* zoom arrière : la feuille de l'accroche devient l'image du viseur */
    var shot = t >= T.tS, mu = easeIO((t - T.tM) / .55), rot = shot ? -.018 * (1 - ease((t - T.tS) / .3)) : -.018;
    var C = { x: 70, y: 346, w: 580, h: 546 }, R = { x: S.x + (C.x - S.x) * mu, y: S.y + (C.y - S.y) * mu, w: S.w + (C.w - S.w) * mu, h: S.h + (C.h - S.h) * mu }, rad = 30 - 12 * mu, k = R.w / 600;
    var scrollY = V4_LEC.scroll * easeIO((t - T.tSc) / .65), thumbR = { x: R.x + V4_LEC.thumb[0] * k, y: R.y + (V4_LEC.thumb[1] - scrollY) * k, w: V4_LEC.thumb[2] * k, h: V4_LEC.thumb[3] * k };
    ctx.save(); ctx.translate(fx, fy); ctx.scale(Z, Z); ctx.translate(-sx, -sy);
    if (mu < 1) { ctx.save(); ctx.globalAlpha = (1 - mu) * ease(t / .5); phoneFrame(ctx, pcx, pcy, ph); ctx.restore(); }
    ctx.save(); if (mu > 0) { ctx.shadowColor = 'rgba(0,0,0,' + (.45 * mu).toFixed(3) + ')'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; }
    var za = mu > 0 ? 1 : ease(t / .5); ctx.globalAlpha = za; ctx.fillStyle = mu > 0 ? '#f6f3ec' : '#05050a'; rr(ctx, R.x, R.y, R.w, R.h, rad); ctx.fill(); ctx.restore();   /* l'écran apparaît pendant le zoom arrière : la 1re image est celle de l'accroche */
    ctx.save(); rr(ctx, R.x, R.y, R.w, R.h, rad); ctx.clip();
    if (mu < 1) { ctx.fillStyle = shot ? '#17142a' : '#05050a'; ctx.globalAlpha = (1 - mu) * ease(t / .5); ctx.fillRect(R.x, R.y, R.w, R.h); ctx.globalAlpha = 1; }
    if (mu > 0 && im && im.naturalWidth > 0) { ctx.globalAlpha = ease(mu * 1.25); try { ctx.drawImage(im, 0, scrollY, 600, R.h / k, R.x, R.y, R.w, R.h); } catch (e) {} ctx.globalAlpha = 1; }
    var P = mu > 0 ? { x: pps.x + (thumbR.x - pps.x) * mu, y: pps.y + (thumbR.y - pps.y) * mu, w: pps.w + (thumbR.w - pps.w) * mu, h: pps.h + (thumbR.h - pps.h) * mu } : pps, pa = 1 - ease((mu - .55) / .45);
    if (pa > .01) { ctx.save(); ctx.globalAlpha = pa; v4Paper(ctx, A, P.x, P.y, P.w, P.h, rot, mu > 0 ? 0 : .35); ctx.restore(); }
    if (!shot) { ctx.save(); ctx.globalAlpha = ease((t - .5) / .3); var bw = S.w - 28, bh = pps.h + 40, bx = S.x + 14, by = pps.y - 20; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 3; ctx.lineCap = 'round';   /* viseur */
      [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(function (c) { ctx.beginPath(); ctx.moveTo(c[0], c[1] + 22 * c[3]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0] + 22 * c[2], c[1]); ctx.stroke(); });
      ctx.fillStyle = 'rgba(255,255,255,.86)'; ctx.font = '700 14px ' + V4F.sans; ctx.textAlign = 'center'; ctx.fillText('Photo de ta copie', S.x + S.w / 2, S.y + 62);
      ctx.beginPath(); ctx.arc(S.x + S.w / 2, S.y + S.h - 62, 26, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(S.x + S.w / 2, S.y + S.h - 62, 33, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    else if (mu <= 0) { var u = clamp((t - T.tS - .12) / .7, 0, 1); if (u > 0 && u < 1) { var yy = pps.y + pps.h * u, gg = ctx.createLinearGradient(0, yy - 56, 0, yy + 3); gg.addColorStop(0, 'rgba(167,155,242,0)'); gg.addColorStop(1, 'rgba(167,155,242,.5)'); ctx.fillStyle = gg; ctx.fillRect(pps.x, yy - 56, pps.w, 59); ctx.fillStyle = '#c9c0ff'; ctx.fillRect(pps.x, yy, pps.w, 2.5); }
      var la = ease((t - T.tS - .15) / .25) * (1 - ease((t - T.tM + .1) / .2)); if (la > .01) { ctx.globalAlpha = la; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = '700 15px ' + V4F.sans; ctx.textAlign = 'center'; ctx.fillText(u < 1 ? 'Brio lit ta copie…' : '✓ Copie lue', S.x + S.w / 2, pps.y + pps.h + 52); ctx.globalAlpha = 1; } }
    var fl = (t - T.tS) / .16; if (fl >= 0 && fl < 1) { ctx.fillStyle = 'rgba(255,255,255,' + (.75 * (1 - fl)).toFixed(3) + ')'; ctx.fillRect(R.x, R.y, R.w, R.h); }   /* un seul flash, bref */
    if (mu > .5) { var M = { X: function (x) { return R.x + x * k; }, Y: function (y) { return R.y + (y - scrollY) * k; }, k: k, top: R.y };
      var sa = ease((t - T.tSc - .35) / .3); if (sa > .01) p3Spot(ctx, R, M, V4_LEC.box, sa);
      var tp = (t - T.tT) / 1.1; if (tp >= 0) { var b = V4_LEC.btn; p3Tap(ctx, M.X(b[0] + b[2] * .55), M.Y(b[1] + b[3] / 2), tp); } }
    ctx.restore();
    if (!shot) p3Tap(ctx, S.x + S.w / 2, S.y + S.h - 62, (t - T.tS + .08) / 1.1);
    ctx.restore();
    var ca = ease((t - T.tT - .12) / .3); if (ca > .01) { ctx.save(); ctx.globalAlpha = ca; ctx.font = '800 20px ' + V4F.sans; var tx = '✓ Lecture vérifiée', tw = ctx.measureText(tx).width + 40, cy = C.y + (V4_LEC.gap - V4_LEC.scroll) * C.w / 600, s = .8 + .2 * back(ca); ctx.translate(W / 2, cy); ctx.scale(s, s);   /* entre la transcription et le bouton : ne cache rien */
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 16; ctx.fillStyle = V4C.ok; rr(ctx, -tw / 2, -22, tw, 44, 22); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(tx, 0, 7); ctx.restore(); }
    v4Head(ctx, sc, t, W); }
  /* 3 — le moment fort : la correction vit sur la copie, la caméra guide le regard */
  function v4Annot(ctx, W, H, sc, st, A) { var t = st.t, ve = Math.max(1, st.voiceEnd || st.dur || 5), T = v4AnnT(sc, ve), cam = v4CamAt(t, T), prog = T.m.map(function (m) { return clamp((t - m + .06) / .55, 0, 1); });
    var M = v4AnnPaper(ctx, A, W, cam, prog);
    V4_MK.forEach(function (m, i) { var end = i < 2 ? T.m[i + 1] - .12 : T.tO, a = ease((t - T.m[i] - .12) / .3) * (1 - ease((t - end) / .22)); if (a <= .01) return;
      var bh = m.s ? 90 : 64; v4Bubble(ctx, m, 84, Math.min(M.Y(V4IH) + 16, 902 - bh), a, 0); });   /* le commentaire se pose sous la feuille : aucune ligne de la copie n'est cachée */
    v4Legend(ctx, W, 842, ease((t - T.tO - .4) / .4));
    v4Head(ctx, sc, t, W); }
  function v4Score(ctx, W, cy, a, s) { if (a <= .01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, cy); ctx.scale(s, s); ctx.textAlign = 'left'; try { ctx.direction = 'ltr'; } catch (e) {}
    ctx.font = '600 168px ' + SERIF; var w1 = ctx.measureText('14,5').width; ctx.font = '500 70px ' + SERIF; var w2 = ctx.measureText(' / 20').width, x = -(w1 + w2) / 2;
    ctx.font = '600 168px ' + SERIF; ctx.fillStyle = V4C.goldL; ctx.fillText('14,5', x, 0); ctx.font = '500 70px ' + SERIF; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText(' / 20', x + w1, 0); ctx.restore(); }
  /* 4 — la note (copie entière), puis le barème détaillé de la question 3 */
  function v4Note(ctx, W, H, sc, st, A) { var t = st.t, r = easeIO(t / .4), tB = clamp(v4WordT(sc, /expliquée/, 1.55), 1.45, 2.05), mv = easeIO((t - tB) / .55);
    if (r < 1) { var s = 1 - .1 * r; ctx.save(); ctx.globalAlpha = 1 - .9 * r; ctx.translate(360, 573); ctx.scale(s, s); ctx.translate(-360, -573); v4AnnPaper(ctx, A, W, { x: 360, y: 573, z: 1 }, [1, 1, 1]); ctx.restore(); v4Legend(ctx, W, 842, 1 - ease(t / .25)); }
    var sa = ease((t - .3) / .42), big = (1 - ease((t - tB) / .35)); if (big > .01) { ctx.save(); ctx.beginPath(); ctx.rect(0, 380, W, 220); ctx.clip(); v4Score(ctx, W, 575 + (1 - sa) * 90, Math.min(1, sa * 1.3) * big, .94 + .06 * back(clamp((t - .3) / .5, 0, 1))); ctx.restore();
      ctx.save(); ctx.globalAlpha = ease((t - .3) / .35) * big; ctx.textAlign = 'center'; ctx.fillStyle = V4C.lav; ctx.font = '600 22px ' + V4F.sans; ctx.fillText('Copie entière · DS n°1 de physique', W / 2, 404);
      var ma = ease((t - .62) / .3) * big; ctx.globalAlpha = ma; ctx.font = '800 22px ' + V4F.sans; var mw = ctx.measureText('Bien').width + 40; ctx.fillStyle = V4C.ok; rr(ctx, W / 2 - mw / 2, 618, mw, 40, 20); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText('Bien', W / 2, 645);
      ctx.globalAlpha = ease((t - .78) / .3) * big; ctx.font = '700 16px ' + V4F.mono; v4ls(ctx, '2px'); ctx.fillStyle = 'rgba(236,234,242,.78)'; ctx.fillText('NOTE INDICATIVE', W / 2 + 1, 704); v4ls(ctx, '0px'); ctx.restore(); }
    var ha = ease((t - tB - .15) / .35); if (ha > .01) { ctx.save(); ctx.globalAlpha = ha; ctx.textAlign = 'center'; ctx.font = '600 44px ' + SERIF; var a1 = '14,5', a2 = ' / 20', w1 = ctx.measureText(a1).width; ctx.font = '500 26px ' + SERIF; var w2 = ctx.measureText(a2).width; ctx.font = '600 20px ' + V4F.sans; var lab = '  copie entière · note indicative', w3 = ctx.measureText(lab).width, x0 = W / 2 - (w1 + w2 + w3) / 2;
      ctx.textAlign = 'left'; ctx.font = '600 44px ' + SERIF; ctx.fillStyle = V4C.goldL; ctx.fillText(a1, x0, 384); ctx.font = '500 26px ' + SERIF; ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillText(a2, x0 + w1, 384); ctx.font = '600 20px ' + V4F.sans; ctx.fillStyle = 'rgba(236,234,242,.72)'; ctx.fillText(lab, x0 + w1 + w2, 382); ctx.restore(); }
    var ca = ease((t - tB - .05) / .5); if (ca > .01) { var C = { x: 70, y: 418, w: 580, h: 472 }; ctx.save(); ctx.globalAlpha = ca; ctx.translate(0, (1 - ca) * 70);
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = V4C.cream; rr(ctx, C.x, C.y, C.w, C.h, 22); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)';
      var px = C.x + 28, R2 = C.x + C.w - 28; ctx.textAlign = 'left'; ctx.fillStyle = V4C.royal; ctx.font = '700 17px ' + V4F.mono; v4ls(ctx, '2.5px'); ctx.fillText('QUESTION 3', px, C.y + 46); v4ls(ctx, '0px');
      ctx.fillStyle = V4C.muted; ctx.font = '600 19px ' + V4F.sans; ctx.fillText('Travail de la force de freinage', px, C.y + 76);
      ctx.textAlign = 'right'; ctx.font = '500 28px ' + SERIF; ctx.fillStyle = V4C.muted; var d2 = ctx.measureText(' / 2').width; ctx.fillText(' / 2', R2, C.y + 66); ctx.font = '600 50px ' + SERIF; ctx.fillStyle = V4C.ink; ctx.fillText('0,75', R2 - d2, C.y + 66);
      ctx.fillStyle = 'rgba(33,31,43,.1)'; ctx.fillRect(px, C.y + 98, C.w - 56, 1.5);
      var ry = C.y + 116; V4_BAR.forEach(function (e, i) { var ea = ease((t - tB - .42 - i * .26) / .3), c = e[1] >= e[2] ? V4C.ok : e[1] > 0 ? V4C.amb : V4C.err, ic = e[1] >= e[2] ? '✓' : e[1] > 0 ? '◐' : '✗', rh = e[3] ? 80 : 58;
        if (ea > .01) { ctx.save(); ctx.globalAlpha = ca * ea; ctx.translate((1 - ea) * 26, 0); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px + 14, ry + 21, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 15px ' + V4F.sans; ctx.textAlign = 'center'; ctx.fillText(ic, px + 14, ry + 26.5);
          ctx.textAlign = 'left'; ctx.fillStyle = V4C.ink; ctx.font = '700 21px ' + V4F.sans; ctx.fillText(e[0], px + 40, ry + 29); if (e[3]) { ctx.fillStyle = '#5c5670'; ctx.font = '500 18px ' + V4F.sans; ctx.fillText(e[3], px + 40, ry + 58); }
          ctx.textAlign = 'right'; ctx.font = '700 19px ' + V4F.mono; ctx.fillStyle = c; ctx.fillText(v4fmt(e[1]) + ' / ' + v4fmt(e[2]), R2, ry + 29);
          var bw = 118, bx = R2 - bw, by = ry + 40, fr = clamp(e[1] / e[2], 0, 1) * ease((t - tB - .55 - i * .26) / .35); ctx.fillStyle = 'rgba(33,31,43,.1)'; rr(ctx, bx, by, bw, 7, 3.5); ctx.fill(); if (fr > 0) { ctx.fillStyle = c; rr(ctx, bx, by, bw * fr, 7, 3.5); ctx.fill(); }   /* points obtenus (couleur) / manquants (gris) */
          ctx.restore(); }
        ry += rh + 10; });
      ctx.restore(); }
    v4Head(ctx, sc, t - .12, W); }
  /* 5 — la méthode : la rédaction de l'élève, puis la copie modèle (mots de liaison mis en évidence, résultat exact) */
  function v4Modele(ctx, W, H, sc, st, A) { var t = st.t, cmp = easeIO((t - .95) / .45), a0 = ease(t / .35);
    var big = { x: 150, y: 372, w: 420 }, sm = { x: 70, y: 336, w: 196 }, cw = big.w + (sm.w - big.w) * cmp, cx0 = big.x + (sm.x - big.x) * cmp, cy0 = big.y + (sm.y - big.y) * cmp, crop = [86, 294, 360, 190], ch = cw * crop[3] / crop[2], im = A[PV + 'v4-copie.jpg'];
    ctx.save(); ctx.globalAlpha = a0; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fbfaf4'; rr(ctx, cx0, cy0, cw, ch, 10); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.save(); rr(ctx, cx0, cy0, cw, ch, 10); ctx.clip();
    if (im && im.naturalWidth > 0) { try { ctx.drawImage(im, crop[0], crop[1], crop[2], crop[3], cx0, cy0, cw, ch); } catch (e) {} }
    var k = cw / crop[2]; ctx.translate(cx0 - crop[0] * k, cy0 - crop[1] * k); ctx.scale(k, k); var gp = ease((t - .25) / .35); v4Ink(ctx, V4_MK[1], gp, 1); v4Ink(ctx, V4_MK[2], 1, 2); ctx.restore(); ctx.restore();
    var la = ease((t - .35) / .3); if (la > .01) { ctx.save(); ctx.globalAlpha = la * a0; ctx.textAlign = 'left'; var lx = cmp > .5 ? sm.x + sm.w + 22 : big.x, ly = cmp > .5 ? sm.y + 30 : big.y + ch + 40, fa = cmp > .5 ? ease((cmp - .5) / .5) : 1 - ease(cmp / .5); ctx.globalAlpha *= fa;
      ctx.fillStyle = V4C.lav; ctx.font = '700 15px ' + V4F.mono; v4ls(ctx, '2px'); ctx.fillText('TA RÉDACTION', lx, ly); v4ls(ctx, '0px');
      var fixd = ease((t - 1.62) / .3); ctx.font = '700 19px ' + V4F.sans; ctx.fillStyle = fixd > .5 ? '#86e3ad' : V4C.amb; ctx.fillText(fixd > .5 ? '✓ justification ajoutée ci-dessous' : '! justification manquante', lx, ly + 30); ctx.restore(); }
    var ca = ease((t - 1.28) / .24); if (ca > .01) { var C = { x: 70, y: 450, w: 580, h: 442 }; ctx.save(); ctx.globalAlpha = ca; ctx.translate(0, (1 - ca) * 40);
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = V4C.cream; rr(ctx, C.x, C.y, C.w, C.h, 22); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)';
      var px = C.x + 26, iw = C.w - 52, yy = C.y + 44; ctx.textAlign = 'left'; ctx.fillStyle = V4C.royal; ctx.font = '700 17px ' + V4F.mono; v4ls(ctx, '2.5px'); ctx.fillText('COPIE MODÈLE', px, yy); v4ls(ctx, '0px');
      ctx.fillStyle = V4C.muted; ctx.font = '500 17px ' + V4F.sans; ctx.fillText('Rédigée par Brio à partir du corrigé du sujet', px, yy + 26); yy += 70;
      var fB = '700 23px ' + SERIF, fR = '500 23px ' + SERIF;
      V4_MODELE.forEach(function (m, i) { var t0 = 1.42 + i * .5, ea = clamp((t - t0) / .42, 0, 1); var L = wrapRich(ctx, m[0], m[1], iw - 14, fB, fR), hi = false;
        L.forEach(function (ln, li) { var lu = clamp(ea * L.length - li, 0, 1); if (lu > 0) { ctx.save(); ctx.beginPath(); ctx.rect(px - 8, yy - 26, (iw + 16) * easeIO(lu), 36); ctx.clip(); var xx = px;
            ln.forEach(function (wd) { if (i === 3 && wd.t === '−200') hi = true; ctx.font = wd.b || hi ? fB : fR; var ww = ctx.measureText(wd.t).width;
              if (wd.b) { var pp = back(clamp((t - t0) / .35, 0, 1)); ctx.fillStyle = '#E5E2F5'; rr(ctx, xx - 6, yy - 22, ww + 12, 30, 8); ctx.fill(); ctx.fillStyle = V4C.royal; ctx.save(); ctx.translate(xx + ww / 2, yy - 7); ctx.scale(pp, pp); ctx.translate(-(xx + ww / 2), -(yy - 7)); ctx.fillText(wd.t, xx, yy); ctx.restore(); }
              else if (hi) { var ga = ease((t - t0 - .5) / .3); ctx.fillStyle = 'rgba(224,188,99,' + (.32 * ga).toFixed(3) + ')'; rr(ctx, xx - 4, yy - 22, ww + 8 + (wd.t === 'J' ? 0 : ctx.measureText(' ').width), 30, 6); ctx.fill(); ctx.font = fB; ctx.fillStyle = ga > .5 ? '#7a5a12' : V4C.ink; ctx.fillText(wd.t, xx, yy); }
              else { ctx.fillStyle = V4C.ink; ctx.fillText(wd.t, xx, yy); }
              var wasHi = hi; if (hi && wd.t === 'J') hi = false; ctx.font = wd.b || wasHi ? fB : fR; xx += ww + ctx.measureText(' ').width + (wd.b ? 6 : 0); }); ctx.restore(); }
          else ln.forEach(function (wd) { if (i === 3 && wd.t === '−200') hi = true; if (hi && wd.t === 'J') hi = false; });
          yy += 31; }); yy += 9; });
      ctx.restore(); }
    v4Head(ctx, sc, t, W); }
  /* 6 — signature : vrai logo Brio (carré arrondi, dégradé #4A3EA0 → #292258, étoile exacte), un seul appel à l'action */
  function v4Logo(ctx, cx, cy, S, sc, shine) { if (sc <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); var k = S / 64; ctx.translate(-S / 2, -S / 2);
    var hg = ctx.createRadialGradient(S / 2, S / 2, S * .3, S / 2, S / 2, S * 1.15); hg.addColorStop(0, 'rgba(167,155,242,.34)'); hg.addColorStop(1, 'rgba(167,155,242,0)'); ctx.fillStyle = hg; ctx.fillRect(-S * .7, -S * .7, S * 2.4, S * 2.4);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; var g = ctx.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#4A3EA0'); g.addColorStop(1, '#292258'); ctx.fillStyle = g; rr(ctx, 0, 0, S, S, 14 * k); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)';
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1.5; rr(ctx, 0, 0, S, S, 14 * k); ctx.stroke();
    try { if (!SPK2D && window.Path2D) SPK2D = new Path2D(BRIO_SPARK); } catch (e) { SPK2D = null; }
    ctx.save(); ctx.translate(32 * k, 32 * k); ctx.scale(1.7 * k, 1.7 * k); ctx.translate(-12, -12); ctx.fillStyle = '#FFFFFF'; if (SPK2D) ctx.fill(SPK2D); ctx.restore();   /* transform(32,32) scale(1.7) translate(-12,-12) : comme icons/brio.svg */
    if (shine > 0 && shine < 1) { ctx.save(); rr(ctx, 0, 0, S, S, 14 * k); ctx.clip(); var x = -S * .6 + S * 2.2 * shine, sg = ctx.createLinearGradient(x - S * .3, 0, x + S * .3, S * .4); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.32)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, S, S); ctx.restore(); }
    ctx.restore(); }
  function v4Cta(ctx, W, H, sc, st) { var t = st.t, cx = W / 2, la = ease((t - .08) / .45);
    v4Logo(ctx, cx, 408, 148, (.62 + .38 * back(clamp((t - .08) / .6, 0, 1))) * (la > 0 ? 1 : 0), clamp((t - .7) / .7, 0, 1));
    ctx.save(); ctx.textAlign = 'center'; try { ctx.direction = 'ltr'; } catch (e) {}
    [['Brio.', '600 96px ' + SERIF, '#fff', 596, .42], ['Chaque point compte.', '500 50px ' + SERIF, '#fff', 664, .7]].forEach(function (q) { var a = ease((t - q[4]) / .45); if (a <= .01) return; ctx.save(); ctx.font = q[1]; ctx.beginPath(); ctx.rect(0, q[3] - 100, W, 126); ctx.clip(); ctx.globalAlpha = Math.min(1, a * 1.4); ctx.fillStyle = q[2]; ctx.fillText(q[0], cx, q[3] + (1 - a) * 44); ctx.restore(); });
    var ua = ease((t - 1.05) / .4); if (ua > .01) { var uw = 210 * easeIO(ua); ctx.fillStyle = V4C.gold; ctx.fillRect(cx - uw / 2, 690, uw, 2.5); }   /* un trait d'or, seul accent de l'écran */
    var ba = ease((t - 1.0) / .4); if (ba > .01) { ctx.globalAlpha = ba; ctx.font = '600 22px ' + V4F.sans; v4ls(ctx, '1px'); ctx.fillStyle = V4C.lav; ctx.fillText('1re Bac · Sciences Maths', cx + .5, 738); v4ls(ctx, '0px'); }
    var pa = ease((t - 1.3) / .45); if (pa > .01) { ctx.globalAlpha = pa; var s = .9 + .1 * back(pa); ctx.save(); ctx.translate(cx, 810); ctx.scale(s, s); ctx.font = '800 29px ' + V4F.sans; var tx = 'Découvre Brio gratuitement', tw = ctx.measureText(tx).width + 64;
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff'; rr(ctx, -tw / 2, -34, tw, 68, 34); ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.fillStyle = V4C.indigo; ctx.fillText(tx, 0, 10); ctx.restore(); }
    var ka = ease((t - 1.6) / .4); if (ka > .01) { ctx.globalAlpha = ka; ctx.font = '600 23px ' + V4F.sans; ctx.fillStyle = 'rgba(236,234,242,.86)'; ctx.fillText('Lien en bio · @brio.bac', cx, 892); }
    ctx.restore(); }
  function drawV4(ctx, W, H, sc, st, A) { A = A || {}; v4Bg(ctx, W, H, st.time || 0, sc.type === 'cta4'); ctx.textBaseline = 'alphabetic';
    if (sc.type === 'hook4') v4Hook(ctx, W, H, sc, st, A, !!st.cover);
    else if (sc.type === 'photo4') v4Photo(ctx, W, H, sc, st, A);
    else { var fn = { annot4: v4Annot, note4: v4Note, modele4: v4Modele, cta4: v4Cta }[sc.type]; if (fn) { var pk = 1 + .018 * easeIO(clamp(st.t / Math.max(1, st.dur || 5), 0, 1));   /* poussée lente et continue : aucune image figée pendant les temps de lecture */
      ctx.save(); ctx.translate(360, 620); ctx.scale(pk, pk); ctx.translate(-360, -620); V4NOHEAD = true; try { fn(ctx, W, H, sc, st, A); } finally { V4NOHEAD = false; ctx.restore(); }
      if (sc.type !== 'cta4') v4Head(ctx, sc, sc.type === 'note4' ? st.t - .12 : st.t, W); } }
    if (sc.cut && st.idx > 0 && st.t < .3 && st.scenes) { var pv = st.scenes[st.idx - 1]; if (pv && pv.v4) v4Head(ctx, pv, 9, W, 1 - ease(st.t / .22)); } }   /* coupe franche : l'ancien titre s'efface pendant que le nouveau se révèle */
  /* polices de la Vidéo 4 : chargées et vérifiées AVANT le rendu (sinon rendu interrompu, jamais un MP4 en police de secours) */
  function v4Fonts() { try { if (!document.fonts || !document.fonts.load) return Promise.resolve(true); } catch (e) { return Promise.resolve(true); }
    var F = ['600 60px Newsreader', '500 40px Newsreader', 'italic 500 60px Newsreader', '500 22px "Hanken Grotesk"', '600 22px "Hanken Grotesk"', '700 22px "Hanken Grotesk"', '800 22px "Hanken Grotesk"', '700 18px "JetBrains Mono"', '600 18px "JetBrains Mono"'];
    return Promise.all(F.map(function (f) { return document.fonts.load(f, 'Brio 14,5 / 20 ÉéèàçÀ−'); })).then(function (r) { return r.every(function (x) { return x && x.length > 0; }); }).catch(function () { return false; }); }
  function drawPromo3(ctx, W, H, sc, st, A) { A = A || {}; if (sc.v4) { drawV4(ctx, W, H, sc, st, A); return; } var vert = H > W, rtl = sc.lang === 'ar', lay = p3Lay(W, H), t = st.t, dur = st.dur || 5, p = clamp(t / Math.max(1, (st.voiceEnd || dur)), 0, 1);
    bgPromo(ctx, W, H, st.time); ctx.textBaseline = 'alphabetic';
    if (!vert && sc.type !== 'hook' && sc.type !== 'cta') { ctx.font = '800 24px ' + SANS; ctx.fillStyle = '#ffd36b'; ctx.textAlign = 'left'; try { ctx.direction = 'ltr'; } catch (e) {} ctx.fillText('✦ Brio', 64, 58); var n = st.total, dx0 = W - 64 - (n - 1) * 16; for (var d = 0; d < n; d++) { ctx.fillStyle = d === st.idx ? '#ffd36b' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(dx0 + d * 16, 52, d === st.idx ? 6 : 4, 0, 7); ctx.fill(); } }
    var vis = lay.vis; if (!vert && rtl) vis = { x: 70, y: vis.y, w: vis.w, h: vis.h };
    var txt = lay.txt; if (!vert && rtl) txt = { x: W * .5, y: txt.y, w: W * .44 - 60, center: false };
    var vin = ease(t / .55);
    if (sc.type === 'hook2') { drawHook2(ctx, W, H, sc, st); return; }
    if (sc.type === 'hook3') { drawHook3(ctx, W, H, sc, st); return; }
    if (sc.type === 'hook') { var cx = W / 2, cy = H * (vert ? .4 : .42), z = back(clamp(t / .7, 0, 1));
      if (t < .85) { p3Logo(ctx, cx, cy, vert ? 110 : 92, z, 1); }
      else if (t < 2.05) { var k = Math.min(2, Math.floor((t - .85) / .4)), lt = (t - .85 - k * .4) / .4, im = A[sc.flash[k]];   /* 3 pages réelles en flash */
        ctx.save(); var zs = 1.08 - .08 * ease(lt); ctx.translate(cx, cy); ctx.scale(zs, zs); ctx.translate(-cx, -cy); p3Phone(ctx, { x: cx - 200, y: cy - (vert ? 330 : 280), w: 400, h: vert ? 660 : 560 }, im, .2, { label: 'Brio' }); ctx.restore();
        if (lt < .18) { ctx.fillStyle = 'rgba(255,255,255,' + ((.18 - lt) / .18 * .55).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); } }
      else { var a2 = ease((t - 2.05) / .5); p3Logo(ctx, cx, cy - (vert ? 84 : 72), 62, back(clamp((t - 2.05) / .5, 0, 1)), a2); ctx.save(); ctx.globalAlpha = a2; ctx.textAlign = 'center'; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {} ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 86 : 80) + 'px ' + SERIF; ctx.fillText('Brio', cx, cy + (vert ? 70 : 60));
        ctx.fillStyle = '#ffd36b'; ctx.font = '700 ' + (vert ? 34 : 30) + 'px ' + SANS; ctx.fillText(arPin(sc.title), cx, cy + (vert ? 128 : 112)); ctx.restore(); }
      return; }
    if (sc.type === 'cta') { var cx2 = W / 2, cy2 = vert ? 330 : H * .28, a3 = ease(t / .5), lz = back(clamp(t / .7, 0, 1)), LR = vert ? 84 : 58;
      p3Logo(ctx, cx2, cy2, LR, lz, .85 + .15 * Math.sin(st.time * 3));   /* vrai logo Brio (disque #372981 + étoile blanche), halo indigo discret */
      ctx.save(); ctx.globalAlpha = a3; ctx.textAlign = 'center'; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {} ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 60 : 54) + 'px ' + (rtl ? SANS : SERIF); var tl2 = wrapBal(ctx, arPin(sc.title), W - 160); tl2.forEach(function (l, i) { ctx.fillText(l, cx2, cy2 + LR + (vert ? 86 : 64) + i * 62); }); ctx.restore();
      var yb = cy2 + LR + (vert ? 86 : 64) + (tl2.length - 1) * 62, gp = vert ? 1 : .86;
      p3Chip(ctx, cx2, yb + 62 * gp, '@brio.bac', ease((t - .45) / .4), true, false);
      p3Chip(ctx, cx2, yb + 120 * gp, promoHost(), ease((t - .7) / .4), false, false);
      var ab = ease((t - .95) / .4); ctx.save(); ctx.globalAlpha = ab; ctx.textAlign = 'center'; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {} ctx.fillStyle = 'rgba(255,255,255,.9)'; var cla = Array.isArray(sc.ctaLine) ? sc.ctaLine : null, cl = cla ? cla[0] : sc.ctaLine || (sc.reel ? (rtl ? 'ابدأ مجانا • الرابط في الملف الشخصي' : 'Commence gratuitement • Lien en bio') : (rtl ? 'ابدأ مجانا' : 'Commence gratuitement')), cf = vert ? 26 : 23; do { ctx.font = '700 ' + cf + 'px ' + SANS; cf -= 1; } while (ctx.measureText(cl).width > 470 && cf > 16);   /* reste dans la zone sûre */
      ctx.fillText(cl, cx2, yb + 182 * gp); if (cla) for (var cq = 1; cq < cla.length; cq++) { ctx.fillStyle = '#ffd36b'; ctx.fillText(cla[cq], cx2, yb + 182 * gp + cq * (vert ? 34 : 30)); } ctx.restore();
      if (cla) yb += (cla.length - 1) * (vert ? 34 : 30) - (vert ? 6 : 4);   /* le bloc Premium passe sous les lignes d'appel */
      if (sc.ctaSmall) { var asm = ease((t - 1.25) / .45); ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
        if (Array.isArray(sc.ctaSmall)) { ctx.globalAlpha = asm * .86; sc.ctaSmall.forEach(function (ln, li) { var sf2 = vert ? 25 : 21; do { ctx.font = (li ? '600 ' : '700 ') + sf2 + 'px ' + SANS; sf2 -= 1; } while (ctx.measureText(ln).width > 470 && sf2 > 16); ctx.fillText(ln, cx2, yb + 182 * gp + (vert ? 46 : 38) + li * (vert ? 32 : 28)); }); }   /* lignes lisibles sur téléphone, dans la zone sûre */
        else { ctx.globalAlpha = asm * .72; var sf = vert ? 20 : 18; do { ctx.font = '600 ' + sf + 'px ' + SANS; sf -= 1; } while (ctx.measureText(sc.ctaSmall).width > 470 && sf > 14); ctx.fillText(sc.ctaSmall, cx2, yb + 182 * gp + (vert ? 44 : 36)); }
        ctx.restore(); }   /* mention Premium discrète */
      return; }
    ctx.save(); ctx.globalAlpha = vin; ctx.translate(0, (1 - vin) * 30);
    if (sc.type === 'shot') { var ims = sc.imgs || [sc.img], seg = ims.length > 1 ? Math.min(ims.length - 1, Math.floor(p * ims.length)) : 0, pp = ims.length > 1 ? clamp(p * ims.length - seg, 0, 1) : p;
      var s = p3Phone(ctx, vis, A[ims[seg]], pp, { scroll: ims.length > 1 ? null : sc.scroll, zoom: ims.length > 1 ? .04 : 0, label: sc.title });
      if (sc.chrono) { var left = 7200 - Math.floor(t), hh = Math.floor(left / 3600), mm = Math.floor(left % 3600 / 60), ss2 = left % 60; p3Chip(ctx, s.x + s.w - 40, s.y + 70, '⏱ ' + ('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2) + ':' + ('0' + ss2).slice(-2), ease((t - .5) / .4), false, false); }
      if (sc.print) { var pa = ease(pf(st, .62, .74)); p3Chip(ctx, s.x + s.w / 2, s.y + s.h - 60, (rtl ? 'طباعة A4 ⎙' : '⎙ Imprimer A4'), pa, true, rtl); p3Tap(ctx, s.x + s.w / 2 + 20, s.y + s.h - 56, (p - .78) * (st.voiceEnd || dur) / 1.1); }
      if (sc.id === 'accueil') { p3Tap(ctx, s.x + s.w * .5, s.y + s.h * .38, t - 1.1); } }
    else if (sc.type === 'ia') { var I = [A[PV + 'ia.jpg'], A[PV + 'ia-video.jpg'], A[PV + 'lecon-formule.jpg'], A[PV + 'lecon-courbe.jpg']], q = clamp(p * 4, 0, 3.999), qi = Math.floor(q), ql = q - qi;
      var hP = Math.min(vis.h, vis.w * 2.04), s2 = phoneFrame(ctx, vis.x + vis.w / 2, vis.y + vis.h / 2, hP);
      p3Screen(ctx, s2, I[qi], ql, { label: 'IA Brio', zoom: qi >= 2 ? .03 : 0 }); if (ql < .16 && qi > 0) { ctx.save(); ctx.globalAlpha = 1 - ql / .16; p3Screen(ctx, s2, I[qi - 1], 1, { label: 'IA Brio' }); ctx.restore(); }
      notch(ctx, s2); if (qi === 0) p3Tap(ctx, s2.x + s2.w * .77, s2.y + s2.h * .495, (ql - .45) * 1.6);
      /* badges posés sur le haut du cadre, hors de l'écran (ne recouvrent plus le titre de la page) ; la ligne de scène s'efface juste avant */
      p3Chip(ctx, s2.x + 52, s2.y - 14, rtl ? 'العربية · Français' : 'Français · العربية', ease((p - .5) / .08), false, false);
      if (!rtl) p3Chip(ctx, s2.x + s2.w - 34, s2.y - 14, '5 voix', ease((p - .6) / .08), true, false); }
    else if (sc.type === 'montage') { var nC = sc.cuts.length, cd = Math.max(1.4, dur / nC), ci = Math.min(nC - 1, Math.floor(t / cd)), ct = t - ci * cd, cut = sc.cuts[ci], st2 = Object.assign({}, st, { t: ct, dur: cd, voiceEnd: cd, flameFast: 1 }), zi = 1.05 - .05 * ease(ct / .35);
      ctx.save(); ctx.translate(vis.x + vis.w / 2, vis.y + vis.h / 2); ctx.scale(zi, zi); ctx.translate(-(vis.x + vis.w / 2), -(vis.y + vis.h / 2)); ctx.beginPath(); ctx.rect(0, vis.y - 40, W, vis.h + 80); ctx.clip();
      var fb = vert ? { x: 40, y: vis.y, w: W - 80, h: vis.h } : vis;
      if (cut === 'fx-rank') fxRank(ctx, fb, st2); else if (cut === 'fx-flame') fxFlame(ctx, { x: fb.x, y: fb.y - (vert ? 45 : 20), w: fb.w, h: fb.h }, st2); else if (cut === 'fx-chess') fxChess(ctx, fb, st2); else if (/^img:/.test(cut)) { var s3 = p3Phone(ctx, vis, A[cut.slice(4)], clamp(ct / cd, 0, 1), { scroll: [0, .35], label: sc.cutLab[ci] }); }
      ctx.restore(); p3Chip(ctx, vert ? W / 2 : vis.x + vis.w / 2, vert ? vis.y - 34 : vis.y + vis.h - 6, sc.cutLab[ci] || '', ease(ct / .3), true, rtl); }
    else if (sc.type === 'premium') { var cw = vert ? 480 : vis.w, cxp = vert ? W / 2 : vis.x + vis.w / 2, y0 = vert ? vis.y + 6 : vis.y + 20, f1 = ease(t / .5), f2 = ease((t - .6) / .5);   /* 480 px : bord droit ≤ 600 dans le tiers bas */
      ctx.save(); ctx.globalAlpha = f1; ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(ctx, cxp - cw / 2, y0, cw, 136, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; rr(ctx, cxp - cw / 2, y0, cw, 136, 22); ctx.stroke();
      try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {} ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '800 32px ' + SANS; ctx.fillText(rtl ? 'مجاني · 0 درهم' : 'Gratuit · 0 DH', cxp, y0 + 56); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '600 21px ' + SANS; ctx.fillText(rtl ? 'الدروس · الأسئلة · الامتحانات' : 'Cours · QCM · Examens · IA gratuite', cxp, y0 + 96); ctx.restore();
      var y1 = y0 + 166, ch = vert ? 352 : vis.h - 200; ctx.save(); ctx.globalAlpha = f2; ctx.translate(0, (1 - f2) * 30); var gg = ctx.createLinearGradient(cxp - cw / 2, y1, cxp + cw / 2, y1 + ch); gg.addColorStop(0, '#ffe39a'); gg.addColorStop(1, '#e0a92e'); ctx.shadowColor = 'rgba(255,190,60,.45)'; ctx.shadowBlur = 40; ctx.fillStyle = gg; rr(ctx, cxp - cw / 2, y1, cw, ch, 26); ctx.fill(); ctx.shadowBlur = 0;
      var shine = clamp((t - 1) / .9, 0, 1); if (shine > 0 && shine < 1) { ctx.save(); rr(ctx, cxp - cw / 2, y1, cw, ch, 26); ctx.clip(); var sx = cxp - cw / 2 - 120 + (cw + 240) * shine, sg2 = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); sg2.addColorStop(0, 'rgba(255,255,255,0)'); sg2.addColorStop(.5, 'rgba(255,255,255,.45)'); sg2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg2; ctx.fillRect(sx - 60, y1, 120, ch); ctx.restore(); }
      ctx.fillStyle = '#2a1a00'; ctx.textAlign = 'center'; ctx.font = '800 25px ' + SANS; ctx.fillText(rtl ? '★ بريو بريميوم' : '★ Brio Premium', cxp, y1 + 50); ctx.font = '900 ' + (vert ? 72 : 64) + 'px ' + SANS; ctx.fillText(rtl ? '49 درهم' : '49 DH', cxp, y1 + 128); ctx.font = '700 24px ' + SANS; ctx.fillText(rtl ? 'في الشهر' : '/ mois', cxp, y1 + (rtl ? 170 : 162));
      var pl = rtl ? 'دفع محلي Cash Plus · بدون بطاقة بنكية' : 'Paiement local Cash Plus • Sans carte bancaire', pa2 = ease((t - .9) / .35); if (pa2 > 0) { ctx.save(); ctx.globalAlpha = f2 * pa2; ctx.font = '800 18px ' + SANS; var pw = Math.min(cw - 28, ctx.measureText(pl).width + 30); ctx.fillStyle = '#2a1a00'; rr(ctx, cxp - pw / 2, y1 + 182, pw, 36, 18); ctx.fill(); ctx.fillStyle = '#ffe39a'; ctx.fillText(pl, cxp, y1 + 206); ctx.restore(); }
      (rtl ? ['ذكاء اصطناعي أقوى بكثير', 'رسائل غير محدودة', 'الأصوات الاستوديو'] : ['IA beaucoup plus puissante', 'Messages illimités', 'Voix studio']).forEach(function (b2, i) { var ba = ease((t - 1.2 - i * .3) / .3); if (ba <= 0) return; ctx.globalAlpha = f2 * ba; ctx.fillStyle = '#2a1a00'; ctx.font = '700 22px ' + SANS; ctx.fillText('✓ ' + b2, cxp, y1 + 254 + i * 32); });
      ctx.restore(); }
    else if (sc.type === 'tour') drawTour(ctx, W, H, sc, st, A, vis, rtl);
    else if (sc.type === 'fx-copie') { fxCopie(ctx, vert ? { x: 40, y: vis.y - 10, w: W - 80, h: vis.h + 20 } : vis, st); }
    else if (sc.type === 'fx-bareme') fxBareme(ctx, vis, st);
    else if (sc.type === 'fx-rank') fxRank(ctx, vis, st);
    ctx.restore();
    if (!vert || sc.type !== 'premium' || true) p3Text(ctx, sc, st, txt, W, H);
  }
  /* ===== MUSIQUE « Uplifting Pop-Tech » — 112 BPM, Ré majeur : Dmaj9 → Aadd9 → Bm9 → Gmaj7
     Synthèse directe en JavaScript (table de sinus, enveloppes incrémentales, 24 kHz) : Rhodes chaud (FM douce),
     pad, mélodie « soft pluck » filtrée 2,2 kHz, basse sinus + triangle filtrée 200 Hz, kick rond, snap 2 et 4,
     shaker, réverbération stéréo (Freeverb). Accroche : accords + pulse + riser ; démonstration : groove complet ;
     Premium → fin : accord majeur lumineux, fondu sur la dernière seconde.
     Niveaux : musique normalisée à −11 dB RMS ; ducking −10 dB sous la voix (jamais à moins de 7 dB de la voix),
     −4 dB sur les pauses, transitions et les 2 dernières secondes ; creux −2,5 dB à 2 kHz (Q 1,2). ===== */
  var SINT = null; function sinT() { if (SINT) return SINT; SINT = new Float32Array(4097); for (var i = 0; i <= 4096; i++) SINT[i] = Math.sin(i / 4096 * Math.PI * 2); return SINT; }
  function voiceRmsDb(scenes) { var s = 0, n = 0; scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { var b = sg.buf; if (!b || !b.length) return; var d = b.getChannelData(0); for (var i = 0; i < d.length; i += 4) { var x = d[i]; if (x > .003 || x < -.003) { s += x * x; n++; } } }); }); return n ? 10 * Math.log10(s / n) : -19; }
  function musicElegant(ac, dest, scenes, total, voice, gainMul) {
    var sr = 24000, N = Math.ceil(total * sr), Lb = new Float32Array(N), Rb = new Float32Array(N), S = new Float32Array(N), T = sinT();
    var BPM = 112, beat = 60 / BPM, bar = beat * 4, end = total;
    var hookEnd = scenes[1] ? scenes[1].start : Math.min(4, total * .1), outro = scenes.filter(function (s) { return s.type === 'premium' || s.outro; })[0], outroAt = outro ? outro.start : total - 8;
    function put(i, v, pan, send) { if (i < 0 || i >= N) return; Lb[i] += v * (1 - pan); Rb[i] += v * (1 + pan); if (send) S[i] += v * send; }
    var CH = [{ b: 73.42, n: [146.83, 185, 220, 277.18, 329.63] }, { b: 55, n: [110, 138.59, 164.81, 220, 246.94] }, { b: 61.74, n: [123.47, 146.83, 185, 220, 277.18] }, { b: 49, n: [98, 123.47, 146.83, 185, 220] }];
    var MEL = [[739.99, 880, 987.77, 880, 739.99, 659.25], [659.25, 739.99, 880, 739.99, 659.25, 554.37], [739.99, 880, 739.99, 587.33, 659.25, 739.99], [587.33, 659.25, 739.99, 880, 987.77, 880]], MPOS = [0, 1.5, 3, 4, 5.5, 6.5];   /* pentatonique de Ré, rythme syncopé (en croches) */
    function adsr(a, dTau, sus, dur, rTau) { return { a: Math.max(1, Math.round(a * sr)), dk: Math.exp(-1 / (dTau * sr)), sus: sus, d: Math.round(dur * sr), rk: Math.exp(-1 / (rTau * sr)) }; }
    function rhodes(f, t0, dur, v, pan) { var i0 = Math.floor(t0 * sr), E = adsr(.012, .6, .36, dur, .4), n = E.d + Math.round(1.1 * sr), p = 0, df = f / sr, x = 1, e = 0, I = 1.4 / 6.2832, Ik = Math.exp(-1 / (.28 * sr)), gl = v * (1 - pan), gr = v * (1 + pan);
      for (var k = 0; k < n; k++) { var ii = i0 + k; if (ii >= N) break; if (k < E.a) e = k / E.a; else if (k < E.d) { x *= E.dk; e = E.sus + (1 - E.sus) * x; } else e *= E.rk;
        p += df; if (p >= 1) p -= 1; I *= Ik; var m = p + 2 + (I + .016) * T[(p * 4096) | 0]; m -= m | 0; var y = e * T[(m * 4096) | 0]; if (ii >= 0) { Lb[ii] += y * gl; Rb[ii] += y * gr; S[ii] += y * v * .5; } } }
    function pad(fs, t0, dur, v) { var i0 = Math.floor(t0 * sr), E = adsr(.8, 1.5, .85, dur, .8), n = E.d + Math.round(2.6 * sr), P = new Float32Array(fs.length * 2), D = new Float32Array(fs.length * 2), x = 1, e = 0, g = v / fs.length * .8;
      fs.forEach(function (f, j) { P[2 * j] = Math.random(); P[2 * j + 1] = Math.random(); D[2 * j] = f * .9965 / sr; D[2 * j + 1] = f * 1.0035 / sr; });
      for (var k = 0; k < n; k++) { var ii = i0 + k; if (ii >= N) break; if (k < E.a) e = k / E.a; else if (k < E.d) { x *= E.dk; e = E.sus + (1 - E.sus) * x; } else { e *= E.rk; if (e < 1e-4) break; }
        var sL = 0, sR = 0; for (var j = 0; j < P.length; j++) { var ph = P[j] + D[j]; if (ph >= 1) ph -= 1; P[j] = ph; var h = ph * 2; if (h >= 1) h -= 1; var y = T[(ph * 4096) | 0] + .3 * T[(h * 4096) | 0]; if (j & 1) sR += y; else sL += y; }
        if (ii >= 0) { var a = g * e; Lb[ii] += sL * a; Rb[ii] += sR * a; S[ii] += (sL + sR) * a * .5; } } }
    var lpc = function (fc) { return 1 - Math.exp(-2 * Math.PI * fc / sr); };
    function pluck(f, t0, v, pan) { var i0 = Math.floor(t0 * sr), n = Math.floor(.5 * sr), p = 0, df = f / sr, a = Math.round(.003 * sr), e = 0, ek = Math.exp(-1 / (.16 * sr)), lp = 0, c = lpc(2200);   /* « soft pluck » filtré 2,2 kHz */
      for (var k = 0; k < n; k++) { var ii = i0 + k; if (ii >= N) break; p += df; if (p >= 1) p -= 1; if (k < a) e = k / a; else e *= ek; var tri = p < .5 ? 4 * p - 1 : 3 - 4 * p, y = .6 * T[(p * 4096) | 0] + .4 * tri; lp += c * (y - lp); if (ii >= 0) { var o = v * e * lp; Lb[ii] += o * (1 - pan); Rb[ii] += o * (1 + pan); S[ii] += o * .6; } } }
    function bass(f, t0, dur, v) { var i0 = Math.floor(t0 * sr), E = adsr(.012, .25, .75, dur, .08), n = E.d + Math.round(.4 * sr), p = 0, df = f / sr, x = 1, e = 0, lp = 0, c = lpc(200);   /* sinus + triangle, passe-bas 200 Hz */
      for (var k = 0; k < n; k++) { var ii = i0 + k; if (ii >= N) break; if (k < E.a) e = k / E.a; else if (k < E.d) { x *= E.dk; e = E.sus + (1 - E.sus) * x; } else e *= E.rk; p += df; if (p >= 1) p -= 1; var tri = p < .5 ? 4 * p - 1 : 3 - 4 * p, y = .7 * T[(p * 4096) | 0] + .5 * tri; lp += c * (y - lp); if (ii >= 0) { var o = v * e * lp * 1.6; Lb[ii] += o; Rb[ii] += o; } } }
    function kick(t0, v) { var i0 = Math.floor(t0 * sr), n = Math.floor(.3 * sr), p = 0, ek = Math.exp(-1 / (.09 * sr)), fk = Math.exp(-1 / (.04 * sr)), e = v, fx = 64;
      for (var k = 0; k < n; k++) { var ii = i0 + k; if (ii >= N) break; fx *= fk; p += (50 + fx) / sr; if (p >= 1) p -= 1; e *= ek; var y = e * T[(p * 4096) | 0]; if (ii >= 0) { Lb[ii] += y; Rb[ii] += y; } } }
    var RN = new Float32Array(8192); for (var z = 0; z < 8192; z++) RN[z] = Math.random() * 2 - 1; var rp = 0; function rnd() { rp = (rp + 1) & 8191; return RN[rp]; }
    function snap(t0, v) { var i0 = Math.floor(t0 * sr), n = Math.floor(.1 * sr), b1 = 0, b2 = 0, w = 2 * Math.PI * 2300 / sr, r = .93, c1 = 2 * r * Math.cos(w), c2 = -r * r, e = v * 3, ek = Math.exp(-1 / (.028 * sr));
      for (var k = 0; k < n; k++) { var y = rnd() * (1 - r) + c1 * b1 + c2 * b2; b2 = b1; b1 = y; e *= ek; put(i0 + k, e * y, .15, .35); } }
    function shaker(t0, v, pan) { var i0 = Math.floor(t0 * sr), n = Math.floor(.06 * sr), xp = 0, a = Math.round(.008 * sr), e = 0, ek = Math.exp(-1 / (.016 * sr)); for (var k = 0; k < n; k++) { var x = rnd(), y = x - xp; xp = x; if (k < a) e = k / a; else e *= ek; put(i0 + k, v * .5 * y * e, pan, 0); } }
    /* accroche : accords + pulse léger + riser ; impact doux à l'entrée du groove */
    for (var h = 0; h * bar < hookEnd; h++) { var th = h * bar, Ch = CH[h % 4]; Ch.n.slice(0, 4).forEach(function (f, q) { rhodes(f * 2, th + q * .015, Math.min(bar, hookEnd - th) - .04, .055, (q - 1.5) * .15); }); pad(Ch.n, th, Math.min(bar, hookEnd - th), .45);
      for (var hb = 0; hb < 4; hb++) { var tb = th + hb * beat; if (tb >= hookEnd - .05) break; kick(tb, .18); shaker(tb + beat / 2, .03, .2); } }
    (function () { var n = Math.floor(hookEnd * sr), lo = 0, bp = 0; for (var k = 0; k < n; k++) { var x = k / Math.max(1, n), g = 2 * Math.sin(Math.PI * Math.min(.45, 300 * (1 + 16 * x * x) / sr)), hi = rnd() - lo - .8 * bp; bp += g * hi; lo += g * bp; put(k, bp * .1 * x * x, 0, .3); } })();
    (function () { var i0 = Math.floor(hookEnd * sr), n = Math.floor(.6 * sr), p = 0, e = .45, ek = Math.exp(-1 / (.18 * sr)), fx = 30; for (var k = 0; k < n; k++) { fx *= ek; p += (40 + fx) / sr; if (p >= 1) p -= 1; e *= ek; put(i0 + k, e * T[(p * 4096) | 0], 0, .5); } })();
    /* démonstration : groove complet */
    for (var m = 0; m < 400; m++) { var t0 = hookEnd + m * bar; if (t0 >= outroAt - .05) break; var C = CH[m % 4], t1 = Math.min(t0 + bar, outroAt), dur = t1 - t0 - .04;
      C.n.slice(0, 4).forEach(function (f, q) { rhodes(f * 2, t0 + q * .012, dur, q ? .052 : .07, (q - 1.5) * .16); }); rhodes(C.n[2] * 2, t0 + beat * 2.5, dur - beat * 2.5, .035, .25);
      pad(C.n, t0, dur, .24);
      [[0, 1.4], [1.5, .9], [2.5, 1.4], [3.5, .5]].forEach(function (bq, q) { var tb = t0 + bq[0] * beat; if (tb < t1 - .05) bass(C.b * (q === 3 ? 2 : 1), tb, Math.min(bq[1] * beat, t1 - tb - .03), .42); });
      MEL[m % 4].forEach(function (f, q) { var tm = t0 + MPOS[q] * beat / 2; if (tm < t1 - .05 && !(m % 8 === 7 && q > 3)) pluck(f, tm, .06, q % 2 ? .25 : -.25); });
      var brth = scenes.some(function (q) { return q.musBreath && t0 >= q.start - .3 && t0 < q.start + q.dur - .3; });   /* respiration (Vidéo 4, copie modèle) : une seule pulsation par mesure, pas de claquement */
      for (var k = 0; k < 16; k++) { var tk = t0 + k * beat / 4; if (tk >= t1) break; if (k % 4 === 0 && !(brth && k > 0)) kick(tk, brth ? .3 : k === 0 ? .55 : .42); if (!brth && (k === 4 || k === 12)) snap(tk, .17); shaker(tk, (k % 2 ? .055 : .032) * (brth ? .55 : 1), k % 2 ? .3 : -.3); } }
    /* Premium → fin : accord majeur lumineux (Ré 6/9), arpège lent, pas de batterie */
    var Dm = [146.83, 185, 220, 246.94, 329.63, 440], fin = Math.max(1, end - outroAt);
    pad(Dm, outroAt, fin - .6, .55); Dm.slice(0, 5).forEach(function (f, q) { rhodes(f * 2, outroAt + q * .05, Math.min(3.2, fin - .8), .055, (q - 2) * .16); }); bass(73.42, outroAt, fin - 1, .34);
    if (fin > 3.4) Dm.slice(0, 5).forEach(function (f, q) { rhodes(f * 2, outroAt + 3.3 + q * .05, fin - 4.2, .045, (q - 2) * .16); });
    for (var a2 = 0; a2 * beat < fin - 1.2; a2++) pluck([587.33, 739.99, 880, 987.77, 1174.66, 987.77, 880, 739.99][a2 % 8], outroAt + .3 + a2 * beat, .038, a2 % 2 ? .3 : -.3);
    /* réverbération stéréo (Freeverb mono → stéréo) */
    (function verb() { var q = sr / 44100, d0 = Math.round(1557 * q), d1 = Math.round(1617 * q), d2 = Math.round(1491 * q), d3 = Math.round(1422 * q), a0 = Math.round(556 * q), a1 = Math.round(441 * q), sp = Math.round(23 * q);
      var B0 = new Float32Array(d0), B1 = new Float32Array(d1), B2 = new Float32Array(d2), B3 = new Float32Array(d3), A0 = new Float32Array(a0), A1 = new Float32Array(a1), i0 = 0, i1 = 0, i2 = 0, i3 = 0, j0 = 0, j1 = 0, f0 = 0, f1 = 0, f2 = 0, f3 = 0, fb = .84, dm = .25, nd = 1 - dm, W = new Float32Array(N);
      for (var i = 0; i < N; i++) { var x = S[i] * .015, o, y;
        o = B0[i0]; f0 = o * nd + f0 * dm; B0[i0] = x + f0 * fb; if (++i0 >= d0) i0 = 0; y = o;
        o = B1[i1]; f1 = o * nd + f1 * dm; B1[i1] = x + f1 * fb; if (++i1 >= d1) i1 = 0; y += o;
        o = B2[i2]; f2 = o * nd + f2 * dm; B2[i2] = x + f2 * fb; if (++i2 >= d2) i2 = 0; y += o;
        o = B3[i3]; f3 = o * nd + f3 * dm; B3[i3] = x + f3 * fb; if (++i3 >= d3) i3 = 0; y += o;
        o = A0[j0]; A0[j0] = y + o * .5; if (++j0 >= a0) j0 = 0; y = o - y;
        o = A1[j1]; A1[j1] = y + o * .5; if (++j1 >= a1) j1 = 0; y = o - y; W[i] = y * 1.1; }
      for (var k = 0; k < N; k++) { Lb[k] += W[k]; Rb[k] += k >= sp ? W[k - sp] * .96 + W[k] * .04 : 0; } })();
    /* normalisation : −11 dB RMS (crête plafonnée), fondu d'entrée 50 ms et de sortie sur la dernière seconde */
    var ss = 0, cnt = 0, pk = 0, i1s = Math.floor(hookEnd * sr), i2s = Math.floor(Math.min(N, outroAt * sr)); for (var i = i1s; i < i2s; i += 2) { ss += Lb[i] * Lb[i] + Rb[i] * Rb[i]; cnt += 2; }
    for (var i3 = 0; i3 < N; i3++) { var q2 = Math.abs(Lb[i3]); if (q2 > pk) pk = q2; q2 = Math.abs(Rb[i3]); if (q2 > pk) pk = q2; }
    var rms = cnt ? Math.sqrt(ss / cnt) : .1, nk = Math.min(Math.pow(10, -11 / 20) / Math.max(1e-6, rms), .95 / Math.max(1e-6, pk)), fo = Math.floor(Math.max(0, end - 1) * sr);
    for (var i4 = 0; i4 < N; i4++) { var g4 = nk * (i4 > fo ? Math.max(0, 1 - (i4 - fo) / Math.max(1, N - fo)) : 1) * (i4 < sr * .05 ? i4 / (sr * .05) : 1); Lb[i4] *= g4; Rb[i4] *= g4; }
    var buf = ac.createBuffer(2, N, sr); buf.getChannelData(0).set(Lb); buf.getChannelData(1).set(Rb);
    var src = ac.createBufferSource(); src.buffer = buf;
    var eq = ac.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 2000; eq.Q.value = 1.2; eq.gain.value = -2.5;
    var duck = ac.createGain(), mg = ac.createGain(); mg.gain.value = gainMul > 0 ? gainMul : 1; src.connect(eq); eq.connect(duck); duck.connect(mg); mg.connect(dest);   /* gainMul : présence de la musique propre à une vidéo (Vidéo 4 : ×1,15) */
    /* ducking : −10 dB sous la voix (au besoin davantage pour rester ≥ 7 dB sous la voix), −4 dB sur les pauses et transitions */
    var vDb = voiceRmsDb(scenes), dVdb = Math.max(-16, Math.min(-10, vDb - 7 - (-11))), dV = Math.pow(10, dVdb / 20), dP = Math.pow(10, -4 / 20), dH = Math.pow(10, (dVdb + 2) / 20);
    var iv = (voice || []).slice().sort(function (a, b) { return a[0] - b[0]; }), pts = [[.3, dP]];
    iv.forEach(function (v, k) { var a = Math.max(.42, v[0] - .12), b = v[1], nx = iv[k + 1], gap = nx ? nx[0] - b : 9, dv = v[0] < hookEnd - .2 ? dH : dV; pts.push([a, pts[pts.length - 1][1]]); pts.push([a + .12, dv]); pts.push([b, dv]);
      pts.push([b + .12, gap < .45 ? dv : dP]); });
    duck.gain.setValueAtTime(dP, 0); var lastT = 0; pts.forEach(function (q) { var tt = Math.max(lastT + .001, q[0]); if (tt > end) return; duck.gain.linearRampToValueAtTime(q[1], tt); lastT = tt; });
    try { src.start(0); } catch (e) {}
    try { console.log('[Brio] musique : voix ' + vDb.toFixed(1) + ' dB RMS, musique −11 dB RMS, ducking ' + dVdb.toFixed(1) + ' dB sous la voix, −4 dB sur les pauses'); } catch (e) {}
  }
  /* effets sonores synthétisés (≈ −14 dB) : whoosh aérien aux transitions, clic aux touchers simulés, carillon (note, flamme 30 jours, Premium) */
  function sfxTrack(ac, dest, scenes) { var sr = ac.sampleRate, out = ac.createGain(); out.gain.value = Math.pow(10, -14 / 20) * 1.6; out.connect(dest);
    function whoosh(t0) { var n = Math.floor(sr * .5), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); for (var i = 0; i < n; i++) { var x = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * x), 1.6); }
      var s = ac.createBufferSource(); s.buffer = b; var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(420, t0); f.frequency.exponentialRampToValueAtTime(3000, t0 + .45); var g = ac.createGain(); g.gain.value = .22; s.connect(f); f.connect(g); g.connect(out); try { s.start(t0); } catch (e) {} }
    function click(t0) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(1500, t0); o.frequency.exponentialRampToValueAtTime(900, t0 + .03); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(.32, t0 + .004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + .07); o.connect(g); g.connect(out); try { o.start(t0); o.stop(t0 + .09); } catch (e) {} }
    function noiseB(t0, d, f0, f1, q, gain) { var n = Math.floor(sr * d), b = ac.createBuffer(1, n, sr), dd = b.getChannelData(0); for (var i = 0; i < n; i++) { var x = i / n; dd[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * x), 1.4); }
      var s = ac.createBufferSource(); s.buffer = b; var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + d); var g = ac.createGain(); g.gain.value = gain; s.connect(f); f.connect(g); g.connect(out); try { s.start(t0); } catch (e) {} }
    function swish(t0) { noiseB(t0, .32, 900, 2600, .8, .08); }
    function paperS(t0) { noiseB(t0, .5, 2400, 700, 1.4, .16); }
    function tick(t0) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 2200; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(.07, t0 + .003); g.gain.exponentialRampToValueAtTime(0.0001, t0 + .06); o.connect(g); g.connect(out); try { o.start(t0); o.stop(t0 + .08); } catch (e) {} }
    function thud(t0) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(55, t0 + .14); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(.42, t0 + .006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + .22); o.connect(g); g.connect(out); try { o.start(t0); o.stop(t0 + .25); } catch (e) {} noiseB(t0, .06, 1800, 900, .7, .12); }
    function chime2(t0, k) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = [1318.5, 1568, 1046.5][k % 3]; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(.09, t0 + .005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + .5); o.connect(g); g.connect(out); try { o.start(t0); o.stop(t0 + .55); } catch (e) {} }
    function chime(t0) { [1760, 2349.3, 2637].forEach(function (f, k) { var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; var tt = t0 + k * .07; g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(.16 - k * .03, tt + .005); g.gain.exponentialRampToValueAtTime(0.0001, tt + 1.1); o.connect(g); g.connect(out); try { o.start(tt); o.stop(tt + 1.2); } catch (e) {} }); }
    /* Vidéo 4 : identité sonore propre (pas de whoosh répétitif ; l'erreur n'est jamais soulignée par un son agressif) */
    function tone(t0, f, g, d) { var o = ac.createOscillator(), gg = ac.createGain(); o.type = 'sine'; o.frequency.value = f; gg.gain.setValueAtTime(0.0001, t0); gg.gain.exponentialRampToValueAtTime(g, t0 + .006); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(gg); gg.connect(out); try { o.start(t0); o.stop(t0 + d + .05); } catch (e) {} }
    function pen(t0, d, g) { noiseB(t0, d, 3400, 4600, 2.6, g); }   /* plume sur le papier */
    function v4fx(sc) { var s0 = sc.start, ve = Math.max(1, sc.voiceEnd || sc.dur || 5);
      if (sc.type === 'hook4') { pen(s0 + .06, .5, .055); pen(s0 + .58, .4, .035); tone(s0 + .62, 440, .09, .5); tone(s0 + .62, 659.25, .05, .6); }   /* « ?/20 » tracé, impact discret */
      else if (sc.type === 'photo4') { var T = v4PhotoT(sc); click(s0 + T.tS); noiseB(s0 + T.tS, .1, 4200, 1600, .7, .16); swish(s0 + T.tS + .12); swish(s0 + T.tM); click(s0 + T.tT); tone(s0 + T.tT + .12, 1318.5, .07, .45); }   /* déclencheur, lecture, interface, validation */
      else if (sc.type === 'annot4') { var A4 = v4AnnT(sc, ve); [[1318.5, 1975.5], [1174.66, 1567.98], [987.77, 1318.5]].forEach(function (f, k) { var tt = s0 + A4.m[k]; pen(tt, .34, .04); tone(tt + .05, f[0], .085, .5); tone(tt + .09, f[1], .04, .45); }); swish(s0 + A4.tO); }   /* vert, ambre, rouge : trois notes douces */
      else if (sc.type === 'note4') { chime(s0 + .3); var tB = clamp(v4WordT(sc, /expliquée/, 1.55), 1.45, 2.05); swish(s0 + tB); for (var r = 0; r < 4; r++) tick(s0 + tB + .45 + r * .26); }
      else if (sc.type === 'modele4') { swish(s0 + 1.28); for (var m = 0; m < 4; m++) tick(s0 + 1.44 + m * .5); tone(s0 + 1.42 + 3 * .5 + .5, 1174.66, .07, .6); }
      else if (sc.type === 'cta4') { chime(s0 + .2); tone(s0 + 1.32, 880, .05, .5); } }
    scenes.forEach(function (sc, i) { if (sc.v4) { v4fx(sc); return; } if (i > 0) whoosh(Math.max(0, sc.start - .16)); var dur = sc.dur || 5, ve = Math.max(1.2, sc.voiceEnd || dur);
      if (sc.type === 'montage') { var n = sc.cuts.length, cd = Math.max(1.4, dur / n); for (var k = 1; k < n; k++) whoosh(sc.start + k * cd - .12); var fi = sc.cuts.indexOf('fx-flame'); if (fi >= 0) chime(sc.start + fi * cd + .12 + Math.max(.6, cd * .62)); }   /* flamme : 30 jours */
      if (sc.type === 'fx-copie') chime(sc.start + .82 * ve);   /* note 14,5/20 */
      if (sc.type === 'premium') chime(sc.start + .65);
      if (sc.type === 'cta') click(sc.start + .5);
      if (sc.id === 'accueil') click(sc.start + 1.1);
      if (sc.type === 'ia') click(sc.start + .1125 * ve);
      if (sc.type === 'shot' && sc.print) click(sc.start + .78 * ve);
      if (sc.type === 'shot' && sc.chrono) click(sc.start + .5);
      if (sc.type === 'hook4') { tick(sc.start + .35); tick(sc.start + .9); }
      if (sc.type === 'annot4') (sc.marks || []).forEach(function (q, k) { if (k === 2) thud(sc.start + q * ve); else tick(sc.start + q * ve); chime2(sc.start + q * ve + .02, k); });   /* annotations : petite note, l'erreur plus marquée */
      if (sc.type === 'tour') (sc.shots || []).forEach(function (sh) { if (sh.cam) { click(sc.start + sh.shutter * ve); noiseB(sc.start + sh.shutter * ve, .12, 4000, 1500, .7, .2); swish(sc.start + sh.scan[0] * ve); } });   /* déclencheur photo + scan */
      if (sc.type === 'hook3') { click(sc.start + .3); for (var tk = 0; tk < 6; tk++) tick(sc.start + .6 + tk * .4); thud(sc.start + .55 * ve); }   /* rappel, secondes qui filent, bulle */
      if (sc.type === 'tour') (sc.shots || []).forEach(function (sh) { if (sh.rev) for (var ty = 0; ty < 9; ty++) tick(sc.start + (sh.rev[0] + (sh.rev[1] - sh.rev[0]) * ty / 8) * ve); });   /* frappe discrète pendant que la réponse s'écrit */
      if (sc.type === 'hook2') [.2, .53, .84].forEach(function (q) { thud(sc.start + q * ve); });   /* tampons FLOU / INCOMPLET / SANS CORRIGÉ */
      if (sc.type === 'tour') { (sc.shots || []).forEach(function (sh, k) { var a0 = k ? (sc.shots[k - 1].p1 || 1) : 0;
          (sh.tap || []).forEach(function (tp) { click(sc.start + tp[0] * ve); }); if (sh.chime != null) chime(sc.start + sh.chime * ve);
          if (sh.print) { click(sc.start + a0 * ve + .05); paperS(sc.start + a0 * ve + .3); }
          var kf = sh.kf || []; for (var j = 1; j < kf.length; j++) if (Math.abs(kf[j][1] - kf[j - 1][1]) > 300) swish(sc.start + kf[j - 1][0] * ve); });   /* micro-souffle sur les défilements */
        (sc.chips || []).forEach(function (c) { tick(sc.start + c[0] * ve); }); } }); }
  function promoCard(el, media) {
    css(); media = media || {}; var title = String(media.title || 'Brio — Vidéo publicitaire'), I = window.PB_icon, head = '<div class="bm-head">' + (I ? '<span class="bm-hic">' + I('video') + '</span>' : '🎬 ') + '<span>' + esc(title) + '</span></div>';
    if (!supported() && !fastCapable()) { unsupported(el, head, '', 'fr', title); return; }
    var state = { vid: /^[234]$/.test(String(media.vid)) ? String(media.vid) : '1', fmt: media.fmt === 'h' ? 'h' : 'v', lang: media.lang === 'ar' ? 'ar' : 'fr', subs: true, mus: true };
    var P = null;
    function eff() { return state.vid !== '1' ? { fmt: 'v', lang: 'fr' } : { fmt: state.fmt, lang: state.lang }; }   /* Vidéos 2 et 3 : Reel 9:16 en français */
    function idle() {
      var E = eff(), v2 = state.vid !== '1', reel = E.fmt !== 'h', st0 = studioReady(), sc = promo3Scenes(E.fmt, E.lang, state.vid);
      var groups = [{ label: 'Vidéo', k: 'vid', items: [{ t: PROMO_VIDS[1], v: '1' }, { t: PROMO_VIDS[2], v: '2' }, { t: PROMO_VIDS[3], v: '3' }, { t: PROMO_VIDS[4], v: '4' }] }];
      if (!v2) groups.push({ label: 'Format', k: 'fmt', items: [{ t: 'Reel Instagram 9:16', v: 'v' }, { t: 'Vitrine 16:9 (YouTube, site)', v: 'h' }] }, { label: 'Langue', k: 'lang', items: [{ t: 'Français', v: 'fr' }, { t: 'العربية', v: 'ar' }] });
      groups.push({ label: 'Options', multi: true, items: [{ t: 'Sous-titres', k: 'subs' }, { t: 'Musique et effets', k: 'mus' }] });
      el.innerHTML = head + '<div class="bm-note">' + (state.vid === '4' ? '<b>' + esc(PROMO_VIDS[4]) + '</b> · Master Edition · Reel Instagram 9:16 · ≈ 28 s · en français · ' + sc.length + ' scènes : la copie et « ?/20 », la photo et la vérification de la lecture, la correction sur la copie, la note indicative et son barème, la copie modèle, la signature Brio. '
          : state.vid === '3' ? '<b>' + esc(PROMO_VIDS[3]) + '</b> · Reel Instagram 9:16 · ≈ 35 s · en français · ' + sc.length + ' scènes : 22 h 47, contrôle demain → le mode Contrôle demain, le contrôle blanc corrigé et ses 3 erreurs, puis l’IA Brio qui explique la méthode. '
          : v2 ? '<b>' + esc(PROMO_VIDS[2]) + '</b> · Reel Instagram 9:16 · ≈ 40 s · en français · ' + sc.length + ' scènes : un vrai cours, un examen blanc avec son corrigé, les sujets officiels du régional et leur impression A4. '
          : (reel ? '<b>Reel Instagram</b> · 9:16 · ≈ 50 s · ' : '<b>Vitrine complète</b> · 16:9 · ≈ 80 s · ') + sc.length + ' scènes rythmées avec les vraies pages de Brio. ')
        + (st0 ? (E.lang === 'ar' ? 'Voix Studio : Tariq et Hoda.' : state.vid === '4' ? 'Voix Studio : Nicolas, puis Élodie (sans narrateur).' : v2 ? 'Voix Studio : Nicolas et Élodie, puis ' + esc(castName('studio')) + ' pour la fin.' : 'Voix Studio : Nicolas (accroche), Élodie (démonstration), ' + esc(castName('studio')) + ' (fin).') : 'Voix gratuites (les voix Studio sont réservées à Premium).') + ' Sous-titres dans la zone sûre Instagram, musique et effets sans droits d’auteur.</div>'
        + optsHTML(groups, state)
        + '<button class="bm-btn" type="button">Générer la vidéo</button>';
      wireOpts(el, state, idle); el.querySelector('.bm-btn').addEventListener('click', function () { go(false); });
    }
    function show(v, list) { resultUI(el, head, v, v.name, v.vert, idle, list, function (w) { show(w, list); }); }
    function load(urls) { return Promise.all(urls.map(function (u) { return new Promise(function (res) { var done = false, fin = function (v) { if (!done) { done = true; res([u, v]); } };
      function one(src, k) { var im = new Image(); im.decoding = 'async'; im.onload = function () { (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { if (im.naturalWidth > 0) fin(im); else if (k < 2) one(u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now(), k + 1); else fin(null); }); };
        im.onerror = function () { if (k < 2) setTimeout(function () { one(u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now(), k + 1); }, 700); else fin(null); }; im.src = src; }
      one(u, 0); setTimeout(function () { fin(null); }, 30000); }); })); }   /* 2 nouvelles tentatives, 30 s max : sur réseau lent, plus d'écran « squelette » */
    function go(freeVoices) {
      var E = eff(), v2 = state.vid !== '1', vert = E.fmt !== 'h', prog = progressUI(el, head), sc = promo3Scenes(E.fmt, E.lang, state.vid); if (P) prog = P.start(prog); prog(0.01, 'img');
      if (freeVoices) sc.forEach(function (s) { s.segs.forEach(function (g) { g.gender = s.g; g.voice = null; }); });
      var studio = !freeVoices && studioReady(), urls = {}; sc.forEach(function (s) { [s.img].concat(s.imgs || [], s.flash || [], (s.cuts || []).filter(function (c) { return /^img:/.test(c); }).map(function (c) { return c.slice(4); }), s.type === 'ia' ? [PV + 'ia.jpg', PV + 'ia-video.jpg', PV + 'lecon-formule.jpg', PV + 'lecon-courbe.jpg'] : [], (s.shots || []).map(function (h) { return h.img || h.print; }), (s.shots || []).map(function (h) { return h.cam; }), s.assets4 || []).forEach(function (u) { if (u) urls[u] = 1; }); });
      var live = null;
      var v4 = state.vid === '4';
      Promise.all([load(Object.keys(urls)), v4 ? v4Fonts() : true]).then(function (rr2) { var pairs = rr2[0], assets = {}; pairs.forEach(function (p) { if (p[1]) assets[p[0]] = p[1]; });   /* image absente → repli vectoriel (jamais un écran blanc) */
        if (v4) { var miss = Object.keys(urls).filter(function (u) { return !assets[u]; }); if (miss.length || !rr2[1]) throw { v4miss: miss.length ? miss : ['polices'] }; }   /* Vidéo 4 : ressource essentielle absente → rendu interrompu, aucun MP4 défectueux */
        return record({ W: vert ? 720 : 1280, H: vert ? 1280 : 720, ss: hdOk() ? 1.5 : 1, fps: 24, scenes: sc, lang: E.lang, gender: 'male', draw: drawPromo3, assets: assets, music: state.mus ? 'elegant' : null, musicGain: state.vid === '4' ? 1.15 : 1, sfx: state.mus, master: true, trans: 'zoom', subtitles: state.subs, subPos: p3SubPos, subColor: '#ffd36b',
          strictVoice: studio, silentOnFail: !studio, bitrate: hdOk() ? (v4 ? 8000000 : 6000000) : 4000000, subSync: v4, loud: v4 ? -15 : 0, ceil: -2, lead: vert ? .2 : .28, segGap: vert ? .07 : .1, sceneGap: vert ? .16 : .22,
          onReady: function (R) { try { if (el.querySelector('.bv-steps') && !el.querySelector('.bv-live')) live = livePlayer(el, R, E.lang); } catch (e) { live = null; } }, liveBusy: function () { return !!(live && live.playing()); },
          onProg: function (p, ph) { prog(p, ph); if (live) live.prog(p, ph); } }); })
        .then(function (out) { var nm = state.vid === '4' ? 'brio-reel-correction-copie' : state.vid === '3' ? 'brio-reel-veille-controle' : v2 ? 'brio-reel-cours-examens' : 'brio-' + (vert ? 'reel-instagram' : 'vitrine') + (E.lang === 'ar' ? '-ar' : ''), lab = (state.vid === '4' ? 'Vidéo 4 · Correction de copie · Reel 9:16' : state.vid === '3' ? 'Vidéo 3 · Veille de contrôle · Reel 9:16' : v2 ? 'Vidéo 2 · Cours et examens · Reel 9:16' : (vert ? 'Reel 9:16' : 'Vitrine 16:9') + (E.lang === 'ar' ? ' · العربية' : '')) + (studio ? ' · voix Studio' : '');
          var keep = !!(live && live.playing() && el.querySelector('.bv-live')); if (keep) el.__live = true;
          var r = P ? P.done(out, { name: nm, vert: vert, label: lab }) : null;
          var finish = function () { el.__live = false; if (live) { live.stop(); live = null; } if (r) show(r.v, r.list); else resultUI(el, head, out, nm, vert, idle); };
          if (keep) live.ready(finish, out, nm); else finish(); })
        .catch(function (e) { try { if (live) { live.stop(); live = null; } } catch (_) {} if (P) P.fail();
          if (e && e.v4miss) { try { console.warn('[Brio] Vidéo 4 : ressource manquante', e.v4miss.join(', ')); } catch (_) {} el.innerHTML = head + '<div class="bm-note">Une ressource de la vidéo n’a pas pu être chargée (' + esc(e.v4miss.length > 1 ? e.v4miss.length + ' fichiers' : String(e.v4miss[0]).replace(/^.*\//, '')) + '). Aucune vidéo incomplète n’a été exportée : vérifie ta connexion et réessaie.</div><button class="bm-btn" type="button">Réessayer</button>'; el.querySelector('.bm-btn').addEventListener('click', idle); return; }
          if (e && e.studio && !freeVoices) { if (HP().toast) HP().toast(e.studio === 'quota' || e.studio === 'jour' ? 'Voix Studio indisponible (quota) : la vidéo est générée avec les voix gratuites.' : 'Voix Studio indisponible : la vidéo est générée avec les voix gratuites.'); go(true); return; }
          el.innerHTML = head + '<div class="bm-note">La création de la vidéo a échoué (réseau ou navigateur). Réessaie dans un instant.</div><button class="bm-btn" type="button">Réessayer</button>'; el.querySelector('.bm-btn').addEventListener('click', idle); });
    }
    P = persist(el, head, idle, show);
  }

  window.BrioVideo = { scenarioCard: scenarioCard, __dialog: dialogize, __capsule: capsule, __review: reviewLesson, __fit: fitWords, __words: wordsOf, direct: direct, domainOf: domainOf, parseVis: parseVis, drawVis: drawVis, supported: supported, record: record, lessonCard: lessonCard, promoCard: promoCard, lessonScenes: lessonScenes, promoScenes: promoScenes,
    capsule: capsule, postCahier: postCahier, commonsPhoto: commonsPhoto, attachPhotos: attachPhotos, drawPhotoBg: drawPhotoBg, drawLesson: drawLesson, drawPromo: drawPromo, measureList: measureList, prepareLesson: prepareLesson, ensureKatex: ensureKatex, lessonAudio: lessonAudio, texShape: texShape, drawShape: drawShape, putImg: putImg, parseTab: parseTab, reviewLesson: reviewLesson, promoSubPos: promoSubPos, promo3Scenes: promo3Scenes, drawPromo3: drawPromo3, parseGraph: parseGraph, compile: compile, splitSentences: splitSentences, mathSay: mathSay, mathShow: mathShow };
})();
