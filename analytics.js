/* ===== Brio — Mesure d'audience (respectueuse de la vie privée) — v211 =====
 * -----------------------------------------------------------------------
 * Enregistre l'USAGE du site pour le propriétaire (tableau « Audience ») :
 *   • temps RÉELLEMENT actif sur chaque onglet (page) : l'écran visible ET
 *     l'élève actif (doigt, clavier, défilement) ou en train de regarder une
 *     vidéo / d'écouter / de composer un examen / en salle de classe.
 *     Un onglet oublié ouvert ne compte plus au-delà de 3 minutes sans geste ;
 *   • activité JOUR PAR JOUR (temps, pages, visites, heures d'usage) → courbes
 *     exactes par période, fidélité (retours J+1, J+7…), heures de travail ;
 *   • visites réelles (une visite = une suite de pages sans pause de 30 min) ;
 *   • fonctionnalités utilisées (QCM, cartes, examens, vidéos, classe…),
 *     résultats chiffrés (notes /20 par matière, chapitres ratés — jamais le
 *     contenu des copies), messages au tuteur IA (compteur, jamais le texte) ;
 *   • qualité technique : erreurs JavaScript par page, temps de chargement,
 *     version de l'application, type de réseau (3G/4G), app installée ;
 *   • appareil / système / navigateur, écran, langue, fuseau, provenance, et —
 *     si l'élève est CONNECTÉ — son compte (nom + e-mail qu'il a fournis).
 *
 * Ce script NE collecte PAS : numéro de téléphone, adresse, géolocalisation,
 * contenu des messages, des copies ou des réponses. Suivi pseudonyme
 * (identifiant aléatoire local) tant que la personne ne se connecte pas.
 * Tout est enveloppé dans des try/catch : la page n'est jamais gênée.
 * -----------------------------------------------------------------------*/
/* page pré-chargée en arrière-plan (navigation instantanée) : on ne compte la visite qu'au moment où l'élève l'ouvre vraiment */
function __pbAnalytics() {
(function () {
  'use strict';
  try {
    if (window.__PB_ANALYTICS__) return; window.__PB_ANALYTICS__ = 1;
    var OWNER = 'saad.quickcash@gmail.com', IDLE = window.__PB_IDLE || 180000, VISIT_GAP = 30 * 60000, KEEP_DAYS = 150;
    var LS = { visitor: 'pb_vid', first: 'pb_vfirst', visit: 'pb_visit', days: 'pb_days', src: 'pb_src' };
    var page = (window.PB_PAGE && window.PB_PAGE.id) || (location.pathname.replace(/[^a-z0-9]/gi, '') || 'index');
    var pageLabel = (window.PB_PAGE && window.PB_PAGE.label) || document.title || page;
    page = String(page).replace(/[^\w-]/g, '_').slice(0, 40);

    function uuid() { try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {} return 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function dayKey(t) { var d = new Date(t || Date.now()); return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }   /* date LOCALE de l'élève */
    function hourKey(t) { return 'h' + pad(new Date(t || Date.now()).getHours()); }
    function safeKey(s) { return String(s || '').replace(/[^\w-]/g, '_').slice(0, 40) || 'x'; }

    var visitorId = lsGet(LS.visitor), isNewVisitor = false;
    if (!visitorId) { visitorId = uuid(); lsSet(LS.visitor, visitorId); isNewVisitor = true; lsSet(LS.first, String(Date.now())); }
    var sessionId = uuid();

    /* ---------- visite réelle : nouvelle si plus de 30 min sans activité ---------- */
    var lastVisitAct = Number(lsGet(LS.visit)) || 0, newVisit = !lastVisitAct || (Date.now() - lastVisitAct) > VISIT_GAP;
    lsSet(LS.visit, String(Date.now()));

    /* ---------- contexte technique (ce que le navigateur expose) ---------- */
    function detect() {
      var ua = navigator.userAgent || '';
      var mobile = /Mobi|Android|iPhone|iPod/i.test(ua);
      var tablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
      var device = tablet ? 'Tablette' : (mobile ? 'Mobile' : 'Ordinateur');
      var os = 'Autre';
      if (/Windows/i.test(ua)) os = 'Windows'; else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS'; else if (/Mac OS X/i.test(ua)) os = 'macOS'; else if (/Android/i.test(ua)) os = 'Android'; else if (/CrOS/i.test(ua)) os = 'ChromeOS'; else if (/Linux/i.test(ua)) os = 'Linux';
      var br = 'Autre';
      if (/Edg\//i.test(ua)) br = 'Edge'; else if (/OPR\/|Opera/i.test(ua)) br = 'Opera'; else if (/SamsungBrowser/i.test(ua)) br = 'Samsung'; else if (/; wv\)/.test(ua)) br = 'WebView'; else if (/Chrome\//i.test(ua)) br = 'Chrome'; else if (/Firefox\//i.test(ua)) br = 'Firefox'; else if (/Safari\//i.test(ua)) br = 'Safari';
      var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      var standalone = false; try { standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) {}
      var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
      if (ref && (ref === location.hostname || /(^|\.)(plan-de-bataille1\.pages\.dev|localhost)$/i.test(ref))) ref = '';
      var net = ''; try { var c = navigator.connection; if (c) net = (c.effectiveType || '') + (c.saveData ? '·éco' : ''); } catch (e) {}
      var ver = ''; try { var sc = document.querySelector('script[src*="app.js?v="],script[src*="analytics.js?v="]'); var m = sc && /[?&]v=(\d+)/.exec(sc.getAttribute('src')); if (m) ver = 'v' + m[1]; } catch (e) {}
      var app = lsGet('brio_isapp') ? 'android' : standalone ? 'pwa' : 'web';
      return { device: device, os: os, browser: br, lang: (navigator.language || '').slice(0, 5), tz: tz,
        screen: (function () { try { return (screen.width || 0) + '×' + (screen.height || 0); } catch (e) { return ''; } })(), pwa: !!standalone, referrer: ref || 'direct', net: net, ver: ver, app: app,
        mem: navigator.deviceMemory || 0, cpu: navigator.hardwareConcurrency || 0 };
    }
    var ctx = detect();
    /* provenance d'une campagne (lien partagé ?src=whatsapp, ?utm_source=…) : premier contact gardé */
    var srcTag = ''; try { var qs = new URLSearchParams(location.search); srcTag = (qs.get('utm_source') || qs.get('src') || '').replace(/[^\w.-]/g, '').slice(0, 30); } catch (e) {}
    var firstSrc = lsGet(LS.src); if (srcTag && !firstSrc) { firstSrc = srcTag; lsSet(LS.src, srcTag); }

    /* ---------- temps ACTIF (écran visible + élève réellement présent) ---------- */
    var lastTick = Date.now(), lastInput = Date.now(), visible = (document.visibilityState !== 'hidden');
    function onInput() { lastInput = Date.now(); }
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (ev) { window.addEventListener(ev, onInput, { passive: true, capture: true }); });
    var mmT = 0; window.addEventListener('mousemove', function () { var n = Date.now(); if (n - mmT > 5000) { mmT = n; onInput(); } }, { passive: true });
    function engaged() {   /* sans toucher l'écran, l'élève est quand même là : vidéo, écoute, examen chronométré, salle de classe */
      try {
        var media = document.querySelectorAll('video,audio');
        for (var i = 0; i < media.length; i++) { var m = media[i]; if (!m.paused && !m.ended && m.readyState > 2 && !(m.muted && m.tagName === 'AUDIO')) return true; }
        if (window.BrioSalle && window.BrioSalle.active && window.BrioSalle.active()) return true;
        if (window.speechSynthesis && window.speechSynthesis.speaking) return true;
        var ex = document.getElementById('examMode'); if (ex && !ex.hidden) return true;
        if (document.querySelector('.bm-stat,.bv-rv-ov,.bcv-ov video')) return true;
      } catch (e) {}
      return false;
    }
    /* compteurs en attente d'écriture (millisecondes exactes, le reste est reporté) */
    var acc = { ms: 0, days: {} }, lessons = {}, lessonsWritten = {}, curLessonKey = null, lastLessonLabel = '';
    function D(dk) { return acc.days[dk] || (acc.days[dk] = { ms: 0, p: {}, h: {}, v: 0, n: 0, a: 0, e: {}, q: {}, x: {}, er: 0 }); }
    function addTime(d, t) {
      if (d <= 0) return; acc.ms += d; var dd = D(dayKey(t)); dd.ms += d; dd.p[page] = (dd.p[page] || 0) + d; var hk = hourKey(t); dd.h[hk] = (dd.h[hk] || 0) + d;
      if (curLessonKey && lessons[curLessonKey]) lessons[curLessonKey].ms += d;
    }
    function tickAccumulate() {
      var now = Date.now();
      if (visible) { var end = engaged() ? now : Math.min(now, lastInput + IDLE), d = Math.min(end - lastTick, 60000); if (d > 0) addTime(d, now); }
      lastTick = now;
    }
    function onVis() { tickAccumulate(); visible = (document.visibilityState !== 'hidden'); lastTick = Date.now(); if (visible) onInput(); if (!visible) flush('hidden'); else scheduleFlush(); }
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', function () { tickAccumulate(); visible = false; });
    window.addEventListener('focus', function () { tickAccumulate(); visible = (document.visibilityState !== 'hidden'); lastTick = Date.now(); onInput(); });
    var secsWritten = 0;

    /* ---------- événements (fonctionnalités) / résultats / erreurs ---------- */
    function ev(name, n) { name = safeKey(name); var dd = D(dayKey()); dd.e[name] = (dd.e[name] || 0) + (n || 1); scheduleSoon(); }
    var pend = { ai: null, ex: {}, wk: {}, qz: {}, err: {}, errLast: null, perf: null, xp: 0, stk: null };

    /* ---------- écriture Firestore ---------- */
    var db = null, FV = null, authUser = null, wrote0 = false, flushT = null, soonT = null, lastWrite = 0;
    function tryInitDB() {
      try {
        if (db) return true;
        if (typeof firebase === 'undefined' || !firebase.firestore) return false;
        var cfg = window.FIREBASE_CONFIG || {};
        if (!cfg.apiKey || String(cfg.apiKey).indexOf('VOTRE_') === 0) return false;
        try { if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(cfg); } catch (e) {}
        db = firebase.firestore();
        try { FV = firebase.firestore.FieldValue; } catch (e) {}
        try { firebase.auth().onAuthStateChanged(function (u) { authUser = u || null; if (authUser) flush('auth'); }); } catch (e) {}
        return true;
      } catch (e) { return false; }
    }
    function identity() {
      if (!authUser) return { signedIn: false };
      return { signedIn: true, uid: authUser.uid || '', email: (authUser.email || '').toLowerCase(), name: authUser.displayName || '', photo: authUser.photoURL || '' };
    }
    function inc(n) { return FV ? FV.increment(n) : n; }
    /* jours anciens retirés de la fiche (elle reste légère) */
    function pruneDays(vdoc) {
      try { var list = JSON.parse(lsGet(LS.days) || '[]'); if (!Array.isArray(list)) list = []; var today = dayKey(), lim = dayKey(Date.now() - KEEP_DAYS * 86400000), keep = [], del = [];
        Object.keys(acc.days).forEach(function (k) { if (list.indexOf(k) < 0) list.push(k); });
        list.forEach(function (k) { if (k < lim) del.push(k); else keep.push(k); });
        if (del.length && FV && FV.delete) { vdoc.dy = vdoc.dy || {}; del.slice(0, 20).forEach(function (k) { if (k !== today) vdoc.dy[k] = FV.delete(); }); }
        lsSet(LS.days, JSON.stringify(keep.slice(-KEEP_DAYS - 5))); } catch (e) {}
    }

    function flush(reason) {
      try {
        if (!tryInitDB()) return;
        tickAccumulate();
        var now = Date.now();
        if (reason === 'interval' && (now - lastWrite) < 12000) return;
        lastWrite = now; lsSet(LS.visit, String(Math.max(lastInput, now - 1)));
        var id = identity(), isAdmin = !!(id.signedIn && id.email === OWNER);

        /* secondes entières à écrire (le reste en millisecondes est reporté) */
        var totS = Math.floor(acc.ms / 1000); acc.ms -= totS * 1000;
        var dy = {}, anyDay = false;
        Object.keys(acc.days).forEach(function (dk) { var d = acc.days[dk], o = {}, s = Math.floor(d.ms / 1000), has = false;
          if (s > 0) { o.s = inc(s); d.ms -= s * 1000; has = true; }
          Object.keys(d.p).forEach(function (k) { var v = Math.floor(d.p[k] / 1000); if (v > 0) { o.p = o.p || {}; o.p[k] = inc(v); d.p[k] -= v * 1000; has = true; } });
          Object.keys(d.h).forEach(function (k) { var v = Math.floor(d.h[k] / 1000); if (v > 0) { o.h = o.h || {}; o.h[k] = inc(v); d.h[k] -= v * 1000; has = true; } });
          if (d.v) { o.v = inc(d.v); d.v = 0; has = true; } if (d.n) { o.n = inc(d.n); d.n = 0; has = true; } if (d.a) { o.a = inc(d.a); d.a = 0; has = true; } if (d.er) { o.er = inc(d.er); d.er = 0; has = true; }
          Object.keys(d.e).forEach(function (k) { if (d.e[k]) { o.e = o.e || {}; o.e[k] = inc(d.e[k]); d.e[k] = 0; has = true; } });
          Object.keys(d.q).forEach(function (k) { var q = d.q[k]; if (q.n) { o.q = o.q || {}; o.q[k] = { n: inc(q.n), s: inc(q.s), t: inc(q.t) }; d.q[k] = { n: 0, s: 0, t: 0 }; has = true; } });
          Object.keys(d.x).forEach(function (k) { var x = d.x[k]; if (x.n) { o.x = o.x || {}; o.x[k] = { n: inc(x.n), s: inc(Math.round(x.s * 100) / 100) }; d.x[k] = { n: 0, s: 0 }; has = true; } });
          if (has) { dy[dk] = o; anyDay = true; }
          if (dk !== dayKey()) delete acc.days[dk]; });

        /* --- document de session (une ligne par page ouverte) --- */
        secsWritten += totS;
        var sess = { visitorId: visitorId, page: page, pageLabel: pageLabel, activeSec: secsWritten, device: ctx.device, os: ctx.os, browser: ctx.browser,
          lang: ctx.lang, tz: ctx.tz, screen: ctx.screen, pwa: ctx.pwa, referrer: ctx.referrer, signedIn: id.signedIn, updatedAt: now, ver: ctx.ver, net: ctx.net };
        if (!wrote0) { sess.startedAt = now; sess.startedAtTs = FV ? FV.serverTimestamp() : now; }
        if (id.signedIn) { sess.uid = id.uid; sess.email = id.email; sess.name = id.name; sess.photo = id.photo; }
        if (isAdmin) sess.admin = true;
        db.collection('analytics_sessions').doc(sessionId).set(sess, { merge: true });

        /* --- fiche agrégée par visiteur (tableau de bord) --- */
        var vdoc = { visitorId: visitorId, lastSeen: now, lastPage: pageLabel, device: ctx.device, os: ctx.os, browser: ctx.browser, lang: ctx.lang, tz: ctx.tz,
          screen: ctx.screen, pwa: ctx.pwa, referrer: ctx.referrer, signedIn: id.signedIn, ver: ctx.ver, net: ctx.net, app: ctx.app };
        if (ctx.mem || ctx.cpu) vdoc.hw = { mem: ctx.mem, cpu: ctx.cpu };
        if (!wrote0) { var fs = Number(lsGet(LS.first)) || 0; if (fs) vdoc.firstSeen = fs; }   /* jamais « déplacé » : seulement la vraie 1re visite connue */
        if (firstSrc) vdoc.src = firstSrc;
        if (id.signedIn) { vdoc.uid = id.uid; vdoc.email = id.email; vdoc.name = id.name; vdoc.photo = id.photo; }
        if (isAdmin) vdoc.admin = true;
        if (FV) {
          if (totS > 0) { vdoc.totalSec = inc(totS); }
          if (anyDay) vdoc.dy = dy;
          if (!wrote0) { vdoc.sessions = inc(1); vdoc.perPageViews = {}; vdoc.perPageViews[page] = inc(1); if (newVisit) vdoc.visits = inc(1); }
          if (totS > 0) { vdoc.perPageSec = {}; vdoc.perPageSec[page] = inc(totS); vdoc.perPageLabel = {}; vdoc.perPageLabel[page] = pageLabel; }
          /* leçons */
          if (lastLessonLabel) vdoc.lastLesson = lastLessonLabel;
          Object.keys(lessons).forEach(function (lk) {
            var L = lessons[lk], secNow = Math.round((L.ms || 0) / 1000), w = lessonsWritten[lk] || { sec: 0, views: 0 };
            var dSec = Math.max(0, secNow - w.sec), dViews = Math.max(0, (L.views || 0) - w.views);
            if (dSec > 0) { vdoc.perLessonSec = vdoc.perLessonSec || {}; vdoc.perLessonSec[lk] = inc(dSec); }
            if (dViews > 0) { vdoc.perLessonViews = vdoc.perLessonViews || {}; vdoc.perLessonViews[lk] = inc(dViews); }
            if (L.label) { vdoc.perLessonLabel = vdoc.perLessonLabel || {}; vdoc.perLessonLabel[lk] = L.label; }
            lessonsWritten[lk] = { sec: secNow, views: (L.views || 0) };
          });
          /* tuteur IA (compteurs, jamais le contenu) */
          var A = pend.ai; if (A) {
            if (A.msgs) vdoc.aiMessages = inc(A.msgs); if (A.imgs) vdoc.aiImages = inc(A.imgs); if (A.premium) vdoc.aiPremiumMsgs = inc(A.premium);
            vdoc.aiPerPage = {}; Object.keys(A.perPage).forEach(function (k) { vdoc.aiPerPage[k] = inc(A.perPage[k]); }); vdoc.aiPerPageLabel = A.perPageLabel;
            if (Object.keys(A.perSubject).length) { vdoc.aiPerSubject = {}; Object.keys(A.perSubject).forEach(function (k) { vdoc.aiPerSubject[k] = inc(A.perSubject[k]); }); }
            vdoc.aiUsed = true; vdoc.aiLastAt = A.lastAt; pend.ai = null; }
          /* résultats (toutes périodes) */
          if (Object.keys(pend.ex).length) { vdoc.ex = {}; Object.keys(pend.ex).forEach(function (k) { vdoc.ex[k] = { n: inc(pend.ex[k].n), s: inc(Math.round(pend.ex[k].s * 100) / 100) }; }); pend.ex = {}; }
          if (Object.keys(pend.qz).length) { vdoc.qz = {}; Object.keys(pend.qz).forEach(function (k) { var q = pend.qz[k]; vdoc.qz[k] = { n: inc(q.n), s: inc(q.s), t: inc(q.t) }; }); pend.qz = {}; }
          if (Object.keys(pend.wk).length) { vdoc.wk = {}; Object.keys(pend.wk).forEach(function (k) { vdoc.wk[k] = { n: inc(pend.wk[k].n), l: inc(Math.round(pend.wk[k].l * 100) / 100) }; }); pend.wk = {}; }
          if (pend.xp) { vdoc.xp = inc(pend.xp); pend.xp = 0; } if (pend.stk != null) { vdoc.stk = pend.stk; pend.stk = null; }
          /* qualité technique */
          if (Object.keys(pend.err).length) { vdoc.errs = {}; Object.keys(pend.err).forEach(function (k) { vdoc.errs[k] = inc(pend.err[k]); }); pend.err = {}; }
          if (pend.errLast) { vdoc.errLast = pend.errLast; pend.errLast = null; }
          if (pend.perf) { vdoc.perf = {}; vdoc.perf[page] = { n: inc(1), ms: inc(pend.perf.ms), dcl: inc(pend.perf.dcl) }; pend.perf = null; }
          pruneDays(vdoc);
        }
        db.collection('analytics_visitors').doc(visitorId).set(vdoc, { merge: true });
        wrote0 = true;
      } catch (e) { /* silencieux : ne jamais gêner l'élève */ }
    }
    function scheduleFlush() { try { if (flushT) clearTimeout(flushT); flushT = setTimeout(function () { flush('interval'); scheduleFlush(); }, 15000); } catch (e) {} }
    function scheduleSoon() { try { if (soonT) return; soonT = setTimeout(function () { soonT = null; flush('event'); }, 2500); } catch (e) {} }

    /* première écriture : la page vue (+ la visite si elle commence) */
    (function () { var dd = D(dayKey()); dd.v += 1; if (newVisit) dd.n += 1; })();
    function boot() { flush('start'); scheduleFlush(); }
    if (typeof firebase !== 'undefined') boot();
    else { var tries = 0, iv = setInterval(function () { tries++; if (typeof firebase !== 'undefined' || tries > 20) { clearInterval(iv); boot(); } }, 300); }
    window.addEventListener('pagehide', function () { flush('pagehide'); });
    window.addEventListener('beforeunload', function () { flush('unload'); });

    /* ---------- vitesse de chargement de la page ---------- */
    window.addEventListener('load', function () { setTimeout(function () { try { var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; if (!n) return;
      var ms = Math.round(n.loadEventEnd || n.duration || 0), dcl = Math.round(n.domContentLoadedEventEnd || 0); if (ms > 0 && ms < 120000) { pend.perf = { ms: ms, dcl: dcl }; scheduleSoon(); } } catch (e) {} }, 300); });

    /* ---------- erreurs JavaScript (pour corriger les bugs que les élèves rencontrent) ---------- */
    var errN = 0;
    function recErr(msg, src) {
      try { msg = String(msg || '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 140);
        if (!msg || /ResizeObserver loop|Script error\.?$|chrome-extension|moz-extension|safari-extension|Non-Error promise rejection|AbortError|NotAllowedError|The play\(\) request/i.test(msg)) return;
        if (++errN > 5) return; pend.err[page] = (pend.err[page] || 0) + 1; D(dayKey()).er += 1;
        pend.errLast = { m: msg, p: page, t: Date.now(), v: ctx.ver, b: ctx.browser + ' ' + ctx.os, f: String(src || '').replace(/^.*\//, '').slice(0, 40) }; scheduleSoon(); } catch (e) {}
    }
    window.addEventListener('error', function (e) { if (e && e.message) recErr(e.message, (e.filename || '') + (e.lineno ? ':' + e.lineno : '')); });
    window.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; recErr(r && (r.message || r.code || r) ? String(r.message || r.code || r) : 'promesse rejetée', ''); });

    /* ---------- fonctionnalités et résultats (signaux déjà émis par l'appli) ---------- */
    function cat(reason) { var r = String(reason || '').toLowerCase();
      return /carte/.test(r) ? 'cartes' : /qcm|défi|quiz/.test(r) ? 'qcm' : /examen|contrôle|copie/.test(r) ? 'examen' : /échec|chess|puzzle|tactique|partie/.test(r) ? 'echecs' : /vidéo|video/.test(r) ? 'video'
        : /leçon|cours|chapitre|fiche/.test(r) ? 'cours' : /code|programme/.test(r) ? 'code' : /pomodoro|concentration|focus/.test(r) ? 'pomodoro' : /coran|verset|sourate/.test(r) ? 'coran' : /atelier|rédaction|dissertation/.test(r) ? 'atelier' : 'autre'; }
    window.addEventListener('brio-xp', function (e) { try { var d = e.detail || {}; ev('xp_' + cat(d.reason)); pend.xp += Math.max(0, +d.xp || 0); if (d.streak != null) pend.stk = +d.streak || 0; } catch (x) {} });
    window.addEventListener('brio-qcm-done', function (e) { try { var d = e.detail || {}, k = safeKey(d.subj || 'qcm'), dd = D(dayKey()), q = dd.q[k] || (dd.q[k] = { n: 0, s: 0, t: 0 });
      q.n += 1; q.s += +d.score || 0; q.t += +d.total || 0; var Q = pend.qz[k] || (pend.qz[k] = { n: 0, s: 0, t: 0 }); Q.n += 1; Q.s += +d.score || 0; Q.t += +d.total || 0; ev('qcm_fini'); } catch (x) {} });
    window.addEventListener('pb-exam-graded', function (e) { try { var d = e.detail || {}, id = String(d.id || ''), x = null; try { x = window.PB_examAPI && window.PB_examAPI.find(id); } catch (z) {}
      var subj = safeKey((x && x.subject) || 'autre'), kind = /^var-/.test(id) ? 'inedit' : /^cls-/.test(id) ? 'classe' : /^ctrl-plan/.test(id) ? 'plan' : /^ctrl-/.test(id) ? 'banque' : (x && x.official) ? 'officiel' : 'blanc';
      var n20 = Math.max(0, Math.min(20, +d.n20 || 0)), dd = D(dayKey()), X = dd.x[subj] || (dd.x[subj] = { n: 0, s: 0 }); X.n += 1; X.s += n20;
      var P = pend.ex[subj] || (pend.ex[subj] = { n: 0, s: 0 }); P.n += 1; P.s += n20; ev('examen_' + kind);
      (d.weak || []).forEach(function (w) { (w.ch && w.ch.length ? w.ch : ['?']).slice(0, 2).forEach(function (c) { var k = subj + '_' + safeKey(c), W = pend.wk[k] || (pend.wk[k] = { n: 0, l: 0 }); W.n += 1; W.l += +w.lost || 0; }); });
      scheduleSoon(); } catch (z) {} });
    /* boutons des fonctionnalités récentes */
    document.addEventListener('click', function (e) { try { var t = e.target && e.target.closest ? e.target : null; if (!t) return;
      var map = [['[data-modele]', 'copie_modele'], ['[data-vn]', 'sujet_inedit'], ['#aVideo', 'video_copie'], ['[data-bank]', 'banque_controles'], ['[data-create]', 'plan_controle'], ['[data-step]', 'etape_controle'],
        ['[data-dn]', 'antibruit'], ['[data-cnew]', 'ctrl_classe_cree'], ['[data-fpub]', 'ctrl_classe_publie'], ['[data-start]', 'examen_commence'], ['[data-review]', 'corrige_consulte'], ['.bm-btn,[data-gen]', 'video_lancee']];
      for (var i = 0; i < map.length; i++) if (t.closest(map[i][0])) { ev(map[i][1]); break; } } catch (x) {} }, true);
    document.addEventListener('change', function (e) { try { if (e.target && e.target.closest && e.target.closest('.ans-cam input[type=file]')) ev('photo_copie'); } catch (x) {} }, true);
    /* modules chargés après nous : on observe leurs appels sans les modifier */
    function wrap(objName, fn, evName) { try { var o = window[objName]; if (!o || typeof o[fn] !== 'function' || o[fn].__pb) return false; var f = o[fn]; o[fn] = function () { ev(evName); return f.apply(this, arguments); }; o[fn].__pb = 1; return true; } catch (e) { return false; } }
    var wraps = [['BrioVideo', 'record', 'video_fabriquee'], ['BrioSalle', 'join', 'salle_rejointe'], ['BrioCopieVideo', 'open', 'video_copie_vue'], ['BrioRec', 'start', 'seance_enregistree']];
    var wt = 0, wiv = setInterval(function () { wraps = wraps.filter(function (w) { return !wrap(w[0], w[1], w[2]); }); if (!wraps.length || ++wt > 40) clearInterval(wiv); }, 500);

    /* ---------- API ---------- */
    window.PB_track = function (eventName) { try { if (eventName) ev(eventName); } catch (e) {} };
    window.PB_trackLesson = function (key, label) {
      try { if (!key) return; tickAccumulate(); key = String(key).replace(/[^\w-]/g, '_');
        if (!lessons[key]) lessons[key] = { label: label || key, ms: 0, views: 0 }; if (label) lessons[key].label = label;
        lessons[key].views += 1; curLessonKey = key; lastLessonLabel = lessons[key].label; scheduleFlush(); } catch (e) {}
    };
    window.PB_trackLessonEnd = function () { try { tickAccumulate(); curLessonKey = null; } catch (e) {} };
    window.PB_trackAI = function (info) {
      try { info = info || {};
        var A = pend.ai = pend.ai || { msgs: 0, imgs: 0, premium: 0, perPage: {}, perPageLabel: {}, perSubject: {}, lastAt: 0 };
        A.msgs += 1; if (info.images) A.imgs += (info.images | 0); if (info.premium) A.premium += 1;
        var pg = safeKey(info.page || page), pgl = info.pageLabel || pageLabel; A.perPage[pg] = (A.perPage[pg] || 0) + 1; A.perPageLabel[pg] = pgl;
        if (info.subject) { var sj = String(info.subject).slice(0, 40); A.perSubject[sj] = (A.perSubject[sj] || 0) + 1; }
        A.lastAt = Date.now(); D(dayKey()).a += 1; flush('ai');
      } catch (e) {}
    };
    window.__pbAnalyticsDebug = { acc: acc, pend: pend, flush: flush, tick: tickAccumulate, ctx: ctx, page: page };
  } catch (e) { /* analytics ne doit jamais casser le site */ }
})();

}
if (document.prerendering) document.addEventListener('prerenderingchange', __pbAnalytics, { once: true }); else __pbAnalytics();
