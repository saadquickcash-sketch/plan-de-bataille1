/* =========================================================================
   Brio — Synchronisation du compte sur tous les appareils
   Flamme (série), Académie d'échecs (niveaux), classement des problèmes,
   « Mes erreurs », XP/badges, problème du jour, ligue, prénom, atelier.
   Stockage : document Firestore users/{uid}, champ « brioSync » (déjà autorisé
   par les règles existantes : chaque élève lit/écrit SON document).
   Fusion intelligente : on ne perd jamais de progrès (union, maximum, série recalculée).
========================================================================= */
(function () {
  'use strict';
  if (window.BrioSync) return;
  var GOAL = 10;
  var KEYS = ['brio_srs_v1', 'brio_coach_v1', 'brio_streak_v1', 'brio_echecs_academy_v1', 'brio_echecs_rated_v1', 'brio_chess_mistakes_v1', 'gam', 'brio_daily_pz', 'brio_league', 'brio_prenom', 'brio_atelier_v1', 'brio_ctrl_v1'];
  var WATCH = {}; KEYS.forEach(function (k) { WATCH[k] = 1; });
  var rawSet = Storage.prototype.setItem;
  function get(k) { try { var v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function put(k, v) { try { rawSet.call(localStorage, k, JSON.stringify(v)); } catch (e) {} }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function prevDay(d) { var t = Date.parse(d + 'T00:00:00Z') - 864e5; return new Date(t).toISOString().slice(0, 10); }
  function maxStr(a, b) { a = a || ''; b = b || ''; return a > b ? a : b; }

  /* ---------------- fusions ---------------- */
  var MERGE = {
    brio_streak_v1: function (a, b) {
      var hist = {}; [a.hist || {}, b.hist || {}].forEach(function (h) { for (var d in h) hist[d] = Math.max(hist[d] || 0, +h[d] || 0); });
      var fz = {}; (a.frozen || []).concat(b.frozen || []).forEach(function (d) { fz[d] = 1; });
      var frozen = Object.keys(fz).sort();
      var last = maxStr(a.last, b.last), n = 0;
      [a, b].forEach(function (x) { if (x.last && x.last === last) n = Math.max(n, x.n || 0); });
      if (last) { var run = 0, d = last, guard = 0; while (d && guard++ < 2000) { if ((hist[d] || 0) >= GOAL) run++; else if (!fz[d]) break; d = prevDay(d); } n = Math.max(n, run); }
      var newer = (a.t || 0) >= (b.t || 0) ? a : b;
      return { n: n, last: last, best: Math.max(a.best || 0, b.best || 0, n), freezes: newer.freezes == null ? 1 : newer.freezes, hist: hist, frozen: frozen, v: 1, t: Math.max(a.t || 0, b.t || 0) };
    },
    brio_echecs_academy_v1: function (a, b) {
      var done = {}; [a.done || {}, b.done || {}].forEach(function (o) { for (var k in o) if (o[k]) done[k] = true; });
      return { done: done, xp: Math.max(a.xp || 0, b.xp || 0) };
    },
    brio_echecs_rated_v1: function (a, b) { return (b.n || 0) > (a.n || 0) ? b : a; },
    brio_chess_mistakes_v1: function (a, b) {
      var m = {}; (a || []).concat(b || []).forEach(function (x) { if (!x || !x.fen) return; var k = x.fen.split(' ').slice(0, 4).join(' '); if (!m[k] || (x.ok || 0) > (m[k].ok || 0)) m[k] = x; });
      return Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return (x.d || '') < (y.d || '') ? -1 : 1; }).slice(-80);
    },
    gam: function (a, b) {
      var bd = {}; (a.badges || []).concat(b.badges || []).forEach(function (x) { bd[x] = 1; });
      var o = {}; for (var k in a) o[k] = a[k]; for (var k2 in b) if (o[k2] == null) o[k2] = b[k2];
      o.xp = Math.max(a.xp || 0, b.xp || 0); o.qcmAnswered = Math.max(a.qcmAnswered || 0, b.qcmAnswered || 0); o.badges = Object.keys(bd); o.daily = maxStr(a.daily, b.daily) || undefined;
      if (o.daily === undefined) delete o.daily; return o;
    },
    brio_srs_v1: function (a, b) { var o = {}; [a || {}, b || {}].forEach(function (m) { for (var k in m) { var x = m[k], y = o[k]; if (!y || (x.b || 0) > (y.b || 0) || ((x.b || 0) === (y.b || 0) && x.due > y.due)) o[k] = x; } }); return o; },
    brio_coach_v1: function (a, b) { if (a.day !== b.day) return a.day > b.day ? a : b; var o = JSON.parse(JSON.stringify(a)); var bd = {}; (b.tasks || []).forEach(function (t) { if (t.done) bd[t.id] = 1; });
      (o.tasks || []).forEach(function (t) { if (bd[t.id]) t.done = true; }); o.bonus = !!(a.bonus || b.bonus); o.cards = Math.max(a.cards || 0, b.cards || 0); return o; },
    brio_daily_pz: function (a, b) { return (b.d || '') > (a.d || '') ? b : a; },
    brio_league: function (a, b) { return a || b; },
    brio_prenom: function (a, b) { return a || b; },
    /* plans « Contrôle demain » : union par plan (le plus avancé gagne) + historique des notes */
    brio_ctrl_v1: function (a, b) {
      var sc = function (p) { var st = p.steps || {}; return Object.keys(st).filter(function (k) { return st[k]; }).length * 10 + (p.blanc ? 5 : 0) + (p.real != null ? 50 : 0) + (p.gen || 0); };
      var m = {}; ((a && a.plans) || []).concat((b && b.plans) || []).forEach(function (p) { if (!p || !p.id) return; if (!m[p.id] || sc(p) > sc(m[p.id])) m[p.id] = p; });
      var h = {}; ((a && a.hist) || []).concat((b && b.hist) || []).forEach(function (x) { if (x && x.id) h[x.id] = x; });
      return { plans: Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return (x.created || 0) - (y.created || 0); }).slice(-12),
               hist: Object.keys(h).map(function (k) { return h[k]; }).sort(function (x, y) { return x.date < y.date ? -1 : 1; }).slice(-60) };
    },
    brio_atelier_v1: function (a, b) {
      var m = {}; (a || []).concat(b || []).forEach(function (x) { if (x && x.t) m[x.t + '|' + x.m] = x; });
      return Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return x.t - y.t; }).slice(-60);
    }
  };
  function pbPend(u){ if(!u||u.emailVerified) return false; var p=u.providerData||[]; return !p.length ? false : p.every(function(x){ return x && x.providerId==='password'; }); }
  function merge(k, local, remote) {
    if (local == null || local === '') return remote; if (remote == null || remote === '') return local;
    try { return MERGE[k](local, remote); } catch (e) { return local; }
  }

  /* ---------------- Firestore ---------------- */
  var user = null, busy = false, again = false, timer = null, lastPull = 0;
  /* « prêt » : premier échange avec le compte terminé (ou pas de compte) — la flamme attend ce moment avant de juger les jours manqués */
  var readyRes, ready = new Promise(function (r) { readyRes = r; }); setTimeout(function () { readyRes(); }, 5000);
  function ref() { return firebase.firestore().collection('users').doc(user.uid); }
  function decode(field) { var out = {}; if (!field) return out; KEYS.forEach(function (k) { if (typeof field[k] === 'string') { try { out[k] = JSON.parse(field[k]); } catch (e) {} } }); return out; }
  function sync(reason) {
    if (!user) return Promise.resolve();
    if (busy) { again = true; return Promise.resolve(); }
    busy = true;
    return ref().get().then(function (snap) {
      var remote = decode(snap.exists ? (snap.data() || {}).brioSync : null), changed = [], payload = {}, needPush = false;
      KEYS.forEach(function (k) {
        var l = get(k), r = remote[k], m = merge(k, l, r);
        if (m == null) return;
        if (!same(m, l)) { put(k, m); changed.push(k); }
        if (!same(m, r)) needPush = true;
        payload[k] = JSON.stringify(m);
      });
      lastPull = Date.now();
      if (changed.length) { try { window.dispatchEvent(new CustomEvent('brio-sync', { detail: { keys: changed } })); } catch (e) {} }
      if (needPush) { payload.t = Date.now(); return ref().set({ brioSync: payload }, { merge: true }); }
    }).catch(function () { /* hors ligne : on réessaiera */ }).then(function () {
      busy = false; readyRes(); if (again) { again = false; schedule(1500); }
    });
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(function () { sync('change'); }, ms == null ? 2500 : ms); }

  /* toute modification locale d'une donnée suivie → envoi groupé quelques secondes plus tard */
  Storage.prototype.setItem = function (k, v) {
    var r = rawSet.apply(this, arguments);
    try { if (this === window.localStorage && WATCH[k] && user) schedule(); } catch (e) {}
    return r;
  };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && user && Date.now() - lastPull > 20000) sync('focus'); });
  window.addEventListener('pagehide', function () { if (user && timer) { clearTimeout(timer); sync('leave'); } });

  if (!window.firebase) readyRes();                 /* pas de comptes sur ce site : rien à attendre */
  (function waitFirebase(n) {
    if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.firestore) {
      firebase.auth().onAuthStateChanged(function (u) { user = (u && !pbPend(u)) ? u : null;  /* adresse e-mail non confirmée : pas de synchro */ if (user) sync('login'); else readyRes(); });
    } else if (n < 12) setTimeout(function () { waitFirebase(n + 1); }, 250);
    else readyRes();
  })(0);

  window.BrioSync = { ready: ready, now: function () { return sync('manual'); }, keys: KEYS, _merge: merge };
})();
