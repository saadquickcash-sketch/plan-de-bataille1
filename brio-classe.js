/* =========================================================================
   Brio — MODE CLASSE
   Le professeur crée une classe (code à 6 caractères), y envoie des vidéos de
   cours ; les élèves rejoignent avec le code, regardent les vidéos (avec leur
   voix Brio), répondent aux questions « À toi de jouer ». Le professeur voit :
   qui a regardé, jusqu'où, la réussite à chaque question, et les passages les
   plus revus (ce qu'il faut réexpliquer en classe).
   ESPACE DE CLASSE EN DIRECT (v189) : fil de classe (annonces épinglées,
   questions, réponses), messages privés élève ↔ prof, présence « en ligne »,
   salle vocale de groupe (brio-salle.js) avec tableau commun et minuteur.
   Firestore : classes/{code} · members/{uid} · videos/{vid} · results/{uid__vid}
   · msgs/{id} · prive/{uid}/m/{id} · salle/{uid} · sig/{de__vers} · atelier/etat
   (règles à coller : GUIDE-configuration.txt, partie 8).
========================================================================= */
(function () {
  'use strict';
  if (window.BrioClasse) return;
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t) { var T = document.getElementById('toast'); if (!T) return; T.textContent = t; T.classList.add('on'); clearTimeout(window.__bclT); window.__bclT = setTimeout(function () { T.classList.remove('on'); }, 3000); }
  function pbPend(u){ if(!u||u.emailVerified) return false; var p=u.providerData||[]; return !p.length ? false : p.every(function(x){ return x && x.providerId==='password'; }); }
  function user() { try { var u = window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser; return u && !pbPend(u) ? u : null; } catch (e) { return null; } }   /* compte non confirmé = non connecté */
  function db() { try { return firebase.firestore(); } catch (e) { return null; } }
  function myName() { var n = ls('brio_prenom', '') || ''; if (typeof n === 'object') n = n.v || n.name || ''; var u = user(); return String(n || (u && u.displayName) || 'Élève').split(' ')[0].slice(0, 30); }
  function genCode() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function mine() { var m = ls('brio_classes', null) || {}; m.own = m.own || []; m.joined = m.joined || []; return m; }
  function saveMine(m) { ss('brio_classes', m); }
  function cls(code) { return db().collection('classes').doc(code); }
  function errMsg(e) { var c = (e && e.code) || ''; return /permission/.test(c) ? 'Accès refusé : tu ne fais peut-être plus partie de cette classe (ou recharge la page).' : /unavailable|network/.test(c) ? 'Pas de connexion.' : 'Erreur : ' + (c || (e && e.message) || 'inconnue'); }

  /* ---------------- API ---------------- */
  var API = {
    ready: function () { return !!(user() && db()); },
    owned: function () { return mine().own; }, joined: function () { return mine().joined; },
    create: function (name) { var u = user(), d = db(); if (!u || !d) return Promise.reject({ code: 'auth' }); var code = genCode(), nm = String(name || 'Ma classe').trim().slice(0, 40) || 'Ma classe';
      return cls(code).set({ name: nm, owner: u.uid, ownerName: myName(), t: Date.now() }).then(function () { var m = mine(); m.own.push({ code: code, name: nm }); saveMine(m); try { API.notif.sync([{ code: code }]); } catch (e) {} return code; }); },
    join: function (code) { code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); var u = user(); if (code.length !== 6) return Promise.reject({ code: 'code' }); if (!u) return Promise.reject({ code: 'auth' });
      return cls(code).get().then(function (x) { if (!x.exists) throw { code: 'absent' }; var nm = (x.data() || {}).name || 'Classe';
        return cls(code).collection('members').doc(u.uid).set({ name: myName(), t: Date.now() }, { merge: true }).then(function () { var m = mine(); if (!m.joined.some(function (c) { return c.code === code; })) m.joined.push({ code: code, name: nm }); saveMine(m); try { var cm = {}; cm[code] = nm; db().collection('users').doc(u.uid).set({ cls: cm }, { merge: true }).catch(function () {}); } catch (e) {} try { API.notif.sync([{ code: code }]); } catch (e) {} return { code: code, name: nm }; }); }); },
    leave: function (code) { var u = user(); if (u) { cls(code).collection('members').doc(u.uid).delete().catch(function () {}); try { var up = {}; up['cls.' + code] = firebase.firestore.FieldValue.delete(); db().collection('users').doc(u.uid).update(up).catch(function () {}); } catch (e) {} } var m = mine(); m.joined = m.joined.filter(function (c) { return c.code !== code; }); saveMine(m); },
    assign: function (code, media) { var sl = JSON.stringify(media.slides || []); if (sl.length > 200000) return Promise.reject({ code: 'trop-gros' });
      var vid = 'v' + Date.now().toString(36), title = String(media.title || 'Vidéo').slice(0, 90);
      return cls(code).collection('videos').doc(vid).set({ title: title, lang: media.lang || 'fr', slides: sl, t: Date.now() }).then(function () {
        API.post(code, { kind: 'video', text: '🎬 Nouvelle vidéo : ' + title, vid: vid }, true).catch(function () {}); return vid; }); },
    /* ---- fil de classe ---- */
    post: function (code, m, prof) { var u = user(); if (!u) return Promise.reject({ code: 'auth' });
      var d = { uid: u.uid, name: myName(), prof: !!prof, kind: m.kind || 'msg', text: String(m.text || '').slice(0, 1000), t: Date.now() };
      if (m.re) d.re = { id: m.re.id, name: String(m.re.name || '').slice(0, 30), text: String(m.re.text || '').slice(0, 140) }; if (m.vid) d.vid = m.vid; if (m.kind === 'annonce') d.pin = true;
      if (m.anon) d.anon = true; if (m.kind === 'quiz') { d.opts = (m.opts || []).map(function (o) { return String(o).slice(0, 60); }).filter(Boolean).slice(0, 4); d.votes = {}; d.dur = Math.max(10, Math.min(120, +m.dur || 30)); }
      if (m.kind === 'sondage') { d.opts = (m.opts || []).map(function (o) { return String(o).slice(0, 60); }).filter(Boolean).slice(0, 4); d.votes = {}; }
      return cls(code).collection('msgs').add(d).then(function (ref) { try { pushFor(code, d, m); } catch (e) {} return ref; }); },
    msgUpd: function (code, id, patch) { return cls(code).collection('msgs').doc(id).update(patch); },
    /* ---- devoirs à rendre ---- */
    devoirs: function (code, fn, err) { return cls(code).collection('devoirs').orderBy('due', 'asc').limit(60).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); fn(a); }, err); },
    devoirAdd: function (code, d) { var u = user(); return cls(code).collection('devoirs').add({ title: String(d.title || '').slice(0, 90), text: String(d.text || '').slice(0, 2000), due: +d.due || 0, vid: d.vid || '', by: u ? u.uid : '', t: Date.now() }); },
    devoirDel: function (code, id) { return cls(code).collection('devoirs').doc(id).delete(); },
    renduGet: function (code, hid) { var u = user(); if (!u) return Promise.resolve(null); return cls(code).collection('rendus').doc(hid + '__' + u.uid).get().then(function (x) { return x.exists ? x.data() : null; }).catch(function () { return null; }); },
    renduWatch: function (code, hid, uid, fn) { return cls(code).collection('rendus').doc(hid + '__' + uid).onSnapshot(function (x) { fn(x.exists ? x.data() : null); }, function () { fn(null); }); },
    renduSave: function (code, hid, d) { var u = user(); if (!u) return Promise.reject({ code: 'auth' }); var o = { uid: u.uid, name: myName(), hid: hid, t: Date.now(), note: String(d.note || '').slice(0, 1000) }; if (d.img !== undefined) o.img = d.img || ''; return cls(code).collection('rendus').doc(hid + '__' + u.uid).set(o, { merge: true }).then(function (r) {
        ownerOf(code).then(function (to) { if (to) NOTIF.send(code, { kind: 'devoir', to: [to], title: '📝 ' + className(code), body: myName() + ' a rendu un devoir' + (d.title ? ' : « ' + d.title + ' »' : '') + '.', url: 'classe.html?classe=' + code + '&s=devoirs', tag: 'cls-' + code + '-rendu' }); }); return r; }); },
    rendusOf: function (code, hid, fn, err) { return cls(code).collection('rendus').where('hid', '==', hid).limit(200).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); fn(a); }, err); },
    renduFb: function (code, rid, fb, grade, title) { return cls(code).collection('rendus').doc(rid).update({ fb: String(fb || '').slice(0, 1000), grade: String(grade || '').slice(0, 12), fbT: Date.now() }).then(function (r) {
      var to = String(rid).split('__')[1]; if (to) NOTIF.send(code, { kind: 'devoir', to: [to], title: '★ ' + className(code) + ' · devoir corrigé', body: (title ? '« ' + title + ' » ' : 'Ton devoir ') + 'a été corrigé' + (grade ? ' : ' + grade : '') + '. Ouvre-le pour lire le retour du prof.', url: 'classe.html?classe=' + code + '&s=devoirs', tag: 'cls-' + code + '-fb' }); return r; }); },
    vote: function (code, id, i, ms) { var u = user(); if (!u) return Promise.reject({ code: 'auth' }); var pt = {}; pt['votes.' + u.uid] = ms != null ? { i: i, ms: Math.max(0, Math.round(ms)) } : i; return cls(code).collection('msgs').doc(id).update(pt); },
    msgDel: function (code, id) { return cls(code).collection('msgs').doc(id).delete(); },
    feed: function (code, fn, err) { return cls(code).collection('msgs').orderBy('t', 'desc').limit(80).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); a.reverse(); fn(a); }, err); },
    pins: function (code, fn) { return cls(code).collection('msgs').where('pin', '==', true).limit(6).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); a.sort(function (x, y) { return y.t - x.t; }); fn(a); }, function () { fn([]); }); },
    unreadCount: function (code, since) { var u = user(); return cls(code).collection('msgs').where('t', '>', since || 0).limit(30).get().then(function (s) { var n = 0; s.forEach(function (x) { if (!u || x.data().uid !== u.uid) n++; }); return n; }).catch(function () { return 0; }); },
    /* ---- messages privés élève ↔ professeur ---- */
    privSend: function (code, stuUid, text, stuName) { var u = user(); if (!u) return Promise.reject({ code: 'auth' }); var t = Date.now(), tx = String(text || '').slice(0, 1000);
      var th = cls(code).collection('prive').doc(stuUid), meta = { last: tx.slice(0, 90), t: t, by: u.uid }; if (stuName) meta.name = stuName;
      return th.collection('m').add({ from: u.uid, name: myName(), text: tx, t: t }).then(function () {
        (stuUid === u.uid ? ownerOf(code) : Promise.resolve(stuUid)).then(function (to) { if (to && to !== u.uid) NOTIF.send(code, { kind: 'prive', to: [to], title: '✉️ ' + className(code) + ' · message privé', body: myName() + ' : ' + tx.slice(0, 160), url: 'classe.html?classe=' + code + '&s=prive' + (stuUid === u.uid ? '&p=' + u.uid : ''), tag: 'cls-' + code + '-prive' }); });
        return th.set(meta, { merge: true }); }); },
    privWatch: function (code, stuUid, fn, err) { return cls(code).collection('prive').doc(stuUid).collection('m').orderBy('t', 'desc').limit(100).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); a.reverse(); fn(a); }, err); },
    privMeta: function (code, stuUid, fn) { return cls(code).collection('prive').doc(stuUid).onSnapshot(function (x) { fn(x.exists ? x.data() : null); }, function () { fn(null); }); },
    privList: function (code, fn, err) { return cls(code).collection('prive').orderBy('t', 'desc').limit(100).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.uid = x.id; a.push(d); }); fn(a); }, err); },
    /* ---- présence, membres, classe ---- */
    here: function (code, owner) { var u = user(); if (!u) return; if (owner) cls(code).set({ ownerSeen: Date.now(), ownerName: myName() }, { merge: true }).catch(function () {}); else cls(code).collection('members').doc(u.uid).set({ seen: Date.now(), name: myName() }, { merge: true }).catch(function () {}); },
    membersWatch: function (code, fn, err) { return cls(code).collection('members').limit(200).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.uid = x.id; a.push(d); }); fn(a); }, err); },
    classWatch: function (code, fn) { return cls(code).onSnapshot(function (x) { fn(x.exists ? x.data() : null); }, function () {}); },
    setClass: function (code, patch) { return cls(code).set(patch, { merge: true }); },
    kick: function (code, uid) { return cls(code).collection('members').doc(uid).delete(); },
    atelier: function (code) { return cls(code).collection('atelier').doc('etat'); },
    /* mes classes de professeur, retrouvées sur n'importe quel appareil */
    syncJoined: function () { var u = user(); if (!u || !db()) return Promise.resolve(false); return db().collection('users').doc(u.uid).get().then(function (d) { var cm = (d.exists && d.data() && d.data().cls) || {}, m = mine(), ch = false;
      Object.keys(cm).forEach(function (k) { if (/^[A-Z0-9]{6}$/.test(k) && !m.joined.some(function (c) { return c.code === k; })) { m.joined.push({ code: k, name: cm[k] || 'Classe' }); ch = true; } }); if (ch) saveMine(m); return ch; }).catch(function () { return false; }); },
    syncOwned: function () { var u = user(); if (!u || !db()) return Promise.resolve(false); return db().collection('classes').where('owner', '==', u.uid).limit(50).get().then(function (s) { var m = mine(), ch = false;
      s.forEach(function (x) { if (!m.own.some(function (c) { return c.code === x.id; })) { m.own.push({ code: x.id, name: (x.data() || {}).name || 'Classe' }); ch = true; } }); if (ch) saveMine(m); return ch; }).catch(function () { return false; }); },
    videos: function (code) { return cls(code).collection('videos').orderBy('t', 'desc').limit(40).get().then(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); return a; }); },
    members: function (code) { return cls(code).collection('members').limit(200).get().then(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.uid = x.id; a.push(d); }); return a; }); },
    results: function (code) { return cls(code).collection('results').limit(2000).get().then(function (s) { var a = []; s.forEach(function (x) { a.push(x.data()); }); return a; }); },
    myResult: function (code, vid) { var u = user(); if (!u) return Promise.resolve(null); return cls(code).collection('results').doc(u.uid + '__' + vid).get().then(function (x) { return x.exists ? x.data() : null; }).catch(function () { return null; }); },
    /* suivi pendant la lecture (regroupé, envoyé toutes les 8 s et à la pause) */
    tracker: function (code, vid, title) {
      var u = user(); if (!u || !db()) return null; var st = { uid: u.uid, name: myName(), vid: vid, title: String(title || '').slice(0, 90), w: 0, ans: {}, rew: {}, remed: 0, remedOk: 0, t: Date.now() }, dirty = false, timer = null;
      API.myResult(code, vid).then(function (r) { if (r) { st.w = Math.max(st.w, r.w || 0); for (var k in (r.ans || {})) if (st.ans[k] == null) st.ans[k] = r.ans[k]; for (var k2 in (r.rew || {})) st.rew[k2] = (st.rew[k2] || 0) + (r.rew[k2] || 0); st.remed += r.remed || 0; st.remedOk += r.remedOk || 0; } });
      function flush() { if (!dirty) return; dirty = false; st.t = Date.now(); cls(code).collection('results').doc(u.uid + '__' + vid).set(st, { merge: true }).catch(function () {}); }
      function soon() { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 8000); }
      document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });
      return function (type, d) { d = d || {};
        if (type === 'answer') { if (st.ans[d.i] == null) { st.ans[d.i] = d.ok ? 1 : 0; soon(); flush(); } }
        else if (type === 'progress') { if ((d.w || 0) > st.w + 4 || (d.w >= 95 && st.w < 95)) { st.w = Math.max(st.w, d.w || 0); soon(); } }
        else if (type === 'rewind') { st.rew[d.c] = (st.rew[d.c] || 0) + 1; soon(); }
        else if (type === 'remed') { st.remed++; if (d.ok) st.remedOk++; soon(); }
        else if (type === 'flush') flush(); };
    },
    errMsg: errMsg
  };
  /* =====================================================================
     NOTIFICATIONS DE CLASSE (Web Push, gratuit) : messages, devoirs, quiz,
     appels de la salle vocale (sonnerie + vibration), messages privés.
     Abonnement enregistré dans classes/{code}/push/{uid} ; envoi par /api/push.
  ===================================================================== */
  var NOTIF = (function () {
    var KEY = null, LS = 'brio_cls_notif';
    function st() { return ls(LS, {}) || {}; }
    function save(o) { ss(LS, Object.assign(st(), o)); }
    function supported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
    function perm() { try { return Notification.permission; } catch (e) { return 'denied'; } }
    function u8(b) { b = b.replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
    function pubKey() { if (KEY) return Promise.resolve(KEY); return fetch('/api/push').then(function (r) { if (!r.ok) throw { code: r.status === 503 ? 'non_configure' : 'push' }; return r.json(); }).then(function (j) { KEY = j.publicKey; return KEY; }); }
    function sub() {
      return navigator.serviceWorker.ready.then(function (reg) { return pubKey().then(function (k) {
        return reg.pushManager.getSubscription().then(function (s) {
          var same = s && s.options && s.options.applicationServerKey && btoa(String.fromCharCode.apply(null, new Uint8Array(s.options.applicationServerKey))) === btoa(String.fromCharCode.apply(null, u8(k)));
          if (s && (same || st().key === k)) return s;
          return (s ? s.unsubscribe().catch(function () {}) : Promise.resolve()).then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(k) }); });
        }).then(function (s) { save({ key: k }); return s; }); }); });
    }
    function classes() { var m = mine(), a = []; m.own.concat(m.joined).forEach(function (c) { if (!a.some(function (x) { return x.code === c.code; })) a.push(c); }); return a; }
    /* un document PAR APPAREIL (uid__empreinte) : le téléphone et l'ordinateur reçoivent chacun leurs notifications */
    function dev(ep) { var h1 = 0x811c9dc5, h2 = 5381; for (var i = 0; i < ep.length; i++) { var c = ep.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = (Math.imul(h2, 33) + c) >>> 0; } return h1.toString(36) + h2.toString(36); }
    function isApp() { var v = ls('brio_isapp', null); return v === 1 || v === '1'; }
    function docId(uid, ep) { return uid + '__' + dev(ep); }
    function fcmTok() { var t = ls('brio_fcm', null); return typeof t === 'string' && t.length > 20 ? t : ''; }
    function register(s, list) {
      var u = user(); if (!u || !db()) return Promise.resolve(0); var j = s ? s.toJSON() : { endpoint: '' }, fc = fcmTok(), key = j.endpoint + '|' + fc, done = st().done2 || {}, n = 0;
      if (j.endpoint) save({ ep: j.endpoint });
      return Promise.all((list || classes()).map(function (c) { if (done[c.code] === key) return null; var col = cls(c.code).collection('push'), jobs = [];
        if (j.endpoint) jobs.push(col.doc(docId(u.uid, j.endpoint)).set({ uid: u.uid, endpoint: j.endpoint, keys: j.keys, t: Date.now(), app: isApp(), ua: navigator.userAgent.slice(0, 160) }, { merge: true })
          /* ancien format (un seul document par personne) : supprimé s'il désignait CET appareil */
          .then(function () { return col.doc(u.uid).get().then(function (x) { if (x.exists && (x.data() || {}).endpoint === j.endpoint) return col.doc(u.uid).delete(); }).catch(function () {}); }));
        /* appli Android : adresse DIRECTE du téléphone (Firebase Cloud Messaging) */
        if (fc) jobs.push(col.doc(u.uid + '__f' + dev(fc)).set({ uid: u.uid, fcm: fc, wep: j.endpoint || '', t: Date.now(), app: true, ua: navigator.userAgent.slice(0, 160) }, { merge: true }));
        return Promise.all(jobs).then(function () { done[c.code] = key; n++; }).catch(function () {}); })).then(function () { save({ done2: done }); return n; });
    }
    function myDoc(code) { var u = user(), ep = st().ep; if (!u || !ep) return null; return cls(code).collection('push').doc(docId(u.uid, ep)); }
    var N = {
      supported: supported, perm: perm, on: function () { return supported() && perm() === 'granted' && st().on !== false; },
      /* activer (depuis un clic) */
      enable: function () {
        if (!supported()) return Promise.reject({ code: 'support' });
        return Promise.resolve(Notification.requestPermission()).then(function (p) { if (p !== 'granted') throw { code: 'refus' };
          return sub().catch(function (e) { if (fcmTok()) return null; throw e; }).then(function (s) { save({ on: true, done2: {} }); return register(s); }); });
      },
      disable: function () { var u = user(), ep = st().ep, fc = fcmTok(); save({ on: false, done2: {} }); if (!u) return Promise.resolve();
        return Promise.all(classes().map(function (c) { var col = cls(c.code).collection('push'); return Promise.all([ep ? col.doc(docId(u.uid, ep)).delete().catch(function () {}) : null, fc ? col.doc(u.uid + '__f' + dev(fc)).delete().catch(function () {}) : null]); })); },
      /* au chargement : garde l'abonnement à jour pour toutes mes classes */
      sync: function (list) { if (!N.on()) return Promise.resolve(0); return sub().catch(function () { return null; }).then(function (s) { return register(s, list); }).catch(function () { return 0; }); },
      mute: function (code, kind, v) { var u = user(), fc = fcmTok(), m = {}; m[kind] = !!v; var ds = [myDoc(code), u && fc ? cls(code).collection('push').doc(u.uid + '__f' + dev(fc)) : null].filter(Boolean);
        return Promise.all(ds.map(function (d) { return d.get().then(function (x) { if (x.exists) return d.set({ mute: m }, { merge: true }); }); })); },
      prefs: function (code) { var d = myDoc(code); if (!d) return N.appDoc(code); return d.get().then(function (x) { return x.exists ? x.data() : null; }).catch(function () { return null; }); },
      isApp: isApp, ep: function () { return st().ep || ''; }, dev: dev, fcm: fcmTok,
      appDoc: function (code) { var u = user(), fc = fcmTok(); if (!u || !fc) return Promise.resolve(null); return cls(code).collection('push').doc(u.uid + '__f' + dev(fc)).get().then(function (x) { return x.exists ? x.data() : null; }).catch(function () { return null; }); },
      /* TEST DE SONNERIE : le serveur envoie un vrai « appel » à CET appareil après quelques secondes */
      test: function (code, title, delay) { var u = user(); if (!u) return Promise.reject({ code: 'auth' });
        return sub().catch(function () { return null; }).then(function (s) { save({ done2: {} }); return register(s, [{ code: code }]).then(function () { return s ? s.toJSON().endpoint : ''; }); }).then(function (ep) {
          return u.getIdToken().then(function (tok) { return fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
            body: JSON.stringify({ code: code, kind: 'test', ep: ep, fcm: fcmTok(), delay: delay || 0, title: '📞 Test de sonnerie — ' + (title || 'Brio'), body: 'Si ton téléphone sonne et vibre, les appels de la classe fonctionnent ✅', url: 'classe.html?classe=' + code + '&s=salle', tag: 'cls-' + code + '-test-appel' }) }); }); })
          .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'http' + r.status }; }); }); },
      /* envoyer aux autres membres (sans attendre ; ignoré si non configuré) */
      send: function (code, o) {
        var u = user(); if (!u || st().off503 > Date.now()) return;
        u.getIdToken().then(function (tok) { return fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(Object.assign({ code: code, fromEp: st().ep || '', fcm: fcmTok() }, o)) }); })
          .then(function (r) { if (r && r.status === 503) save({ off503: Date.now() + 3600e3 }); }).catch(function () {});
      }
    };
    return N;
  })();
  var OWNER = {};
  function ownerOf(code) { if (OWNER[code]) return Promise.resolve(OWNER[code]); return cls(code).get().then(function (x) { var o = x.exists ? (x.data() || {}).owner : null; if (o) OWNER[code] = o; return o; }).catch(function () { return null; }); }
  function pushFor(code, d, m) {
    var nm = d.anon ? 'Élève anonyme' : d.name, tx = String(d.text || '').replace(/\$/g, '').slice(0, 160), base = 'classe.html?classe=' + code, cn = className(code);
    var map = { msg: [nm + ' : ' + tx, 'fil'], question: ['❓ ' + nm + ' : ' + tx, 'fil'], annonce: ['📌 ' + tx, /^📝/.test(tx) ? 'devoirs' : 'fil'], sondage: ['📊 Sondage : ' + tx, 'fil'], quiz: ['🎯 Quiz chrono ! ' + tx, 'fil'], video: [tx, 'videos'], appel: ['📞 ' + nm + ' a ouvert la salle vocale : rejoins l’appel !', 'salle'] };
    var x = map[d.kind] || map.msg;
    NOTIF.send(code, { kind: d.kind === 'appel' ? 'appel' : d.kind, title: (d.kind === 'appel' ? '📞 Appel — ' : '') + cn, body: x[0], url: base + '&s=' + x[1], tag: 'cls-' + code + (d.kind === 'appel' ? '-appel' : '-fil'), except: (m && m.except) || [] });
  }
  function className(code) { var c = mine().own.concat(mine().joined).filter(function (x) { return x.code === code; })[0]; return c ? c.name : 'Classe'; }
  /* sonnerie d'appel (Web Audio, ~5 s) + vibration */
  var RING = null;
  function ring(on) {
    try { if (RING) { RING.stop(); RING = null; } if (!on) { if (navigator.vibrate) navigator.vibrate(0); return; }
      if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400, 600, 400, 200, 400]);
      var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), g = ac.createGain(); g.gain.value = 0.0001; g.connect(ac.destination); var t0 = ac.currentTime + 0.05;
      for (var k = 0; k < 4; k++) [0, 0.18].forEach(function (d, j) { var o = ac.createOscillator(), gg = ac.createGain(), t = t0 + k * 1.3 + d; o.type = 'sine'; o.frequency.value = j ? 784 : 659; gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.22, t + 0.03); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(gg); gg.connect(ac.destination); o.start(t); o.stop(t + 0.36); });
      var tm = setTimeout(function () { try { ac.close(); } catch (e) {} RING = null; }, 5600); RING = { stop: function () { clearTimeout(tm); try { ac.close(); } catch (e) {} } };
    } catch (e) {} }
  /* notification reçue alors qu'une page de Brio est ouverte (le service worker nous la transmet) */
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (ev) { var d = ev.data || {}; if (d.type !== 'brio-cls' || !d.p) return; var p = d.p;
    if (window.__bclOnPush && window.__bclOnPush(p)) return;
    if (p.k === 'appel' && !NOTIF.isApp()) { ring(true); }
    var T = document.getElementById('bclPushT'); if (!T) { T = document.createElement('div'); T.id = 'bclPushT'; document.body.appendChild(T); }
    T.className = 'k-' + p.k; T.innerHTML = '<b>' + esc(p.t) + '</b><span>' + esc(p.b) + '</span><a href="' + esc(p.u) + '">' + (p.k === 'appel' ? '🎙️ Rejoindre' : 'Ouvrir') + '</a><button type="button" aria-label="Fermer">✕</button>';
    T.querySelector('button').onclick = function () { T.remove(); ring(false); }; clearTimeout(window.__bclPT); window.__bclPT = setTimeout(function () { if (T.parentNode) T.remove(); }, p.k === 'appel' ? 30000 : 8000);
    if (!document.getElementById('bclPushCss')) { var cs = document.createElement('style'); cs.id = 'bclPushCss'; cs.textContent = '#bclPushT{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;display:grid;grid-template-columns:1fr auto auto;gap:2px 10px;align-items:center;width:min(440px,calc(100% - 24px));padding:12px 14px;border-radius:18px;background:#1f1a3d;color:#fff;box-shadow:0 18px 44px rgba(0,0,0,.35);animation:bclIn .25s ease}#bclPushT b{grid-column:1;font-size:.9rem}#bclPushT span{grid-column:1;font-size:.82rem;opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bclPushT a{grid-column:2;grid-row:1/3;font-weight:800;font-size:.82rem;color:#1f1a3d;background:#fff;padding:8px 12px;border-radius:999px;text-decoration:none}#bclPushT button{grid-column:3;grid-row:1/3;border:0;background:none;color:#fff;font-size:1rem;cursor:pointer}#bclPushT.k-appel{background:linear-gradient(135deg,#1d8a52,#0f5f38);animation:bclIn .25s ease,bclRing 1.2s ease-in-out infinite}@keyframes bclIn{from{opacity:0;transform:translate(-50%,-10px)}}@keyframes bclRing{50%{box-shadow:0 0 0 8px rgba(29,138,82,.25),0 18px 44px rgba(0,0,0,.35)}}'; document.head.appendChild(cs); }
  }); } catch (e) {}
  /* abonnement tenu à jour à chaque chargement de page */
  setTimeout(function () { try { firebase.auth().onAuthStateChanged(function (u) { if (u && !pbPend(u)) NOTIF.sync(); }); } catch (e) {} }, 1500);
  API.notif = NOTIF;
  window.BrioClasse = API;


  /* ---------------- page « Classe » ---------------- */
  var ONLINE = 150000;
  function ago(t) { var d = (Date.now() - (t || 0)) / 1000; if (d < 45) return 'à l’instant'; if (d < 3600) return 'il y a ' + Math.round(d / 60) + ' min'; if (d < 86400) return 'il y a ' + Math.round(d / 3600) + ' h';
    var D = new Date(t); return D.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + D.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  function ini(n) { return esc(String(n || '?').trim().charAt(0).toUpperCase() || '?'); }
  function hue(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return [250, 262, 278, 292, 214, 198, 172, 322, 236][h % 9]; }
  function av(name, uid, cls2) { return '<span class="bcl-av' + (cls2 ? ' ' + cls2 : '') + '" style="--h:' + hue(uid || name) + '">' + ini(name) + '</span>'; }
  function rich(t) { var h = esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
    return h.replace(/\$([^$<]{1,200})\$/g, function (m, x) { return '<span class="bcl-math" data-tex="' + x.replace(/"/g, '&quot;') + '">' + x + '</span>'; }); }
  function mathify(root) { var els = root.querySelectorAll('.bcl-math:not([data-ok])'); if (!els.length) return;
    var go = function () { if (!window.katex) return; els.forEach(function (e) { try { e.innerHTML = katex.renderToString(e.getAttribute('data-tex').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), { throwOnError: false }); e.setAttribute('data-ok', '1'); } catch (x) {} }); };
    if (window.katex) go(); else if (window.BrioVideo && BrioVideo.ensureKatex) BrioVideo.ensureKatex().then(go).catch(function () {}); }
  function rd() { return ls('brio_cls_read', {}); }
  function markRead(code, k, t) { var r = rd(); r[code] = r[code] || {}; r[code][k] = Math.max(r[code][k] || 0, t || Date.now()); ss('brio_cls_read', r); }
  function lastRead(code, k) { var r = rd(); return (r[code] && r[code][k]) || 0; }
  function beep() { try { var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.6); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.65); setTimeout(function () { ac.close(); }, 900); } catch (e) {} }

  function css() { if (document.getElementById('bclCss')) return; var s = document.createElement('style'); s.id = 'bclCss';
    s.textContent = '.bcl{display:grid;gap:16px}.bcl-card{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:18px}.bcl-card h2{margin:0 0 6px;font-size:1.15rem}.bcl-card p.s,.bcl p.s{margin:0 0 12px;color:var(--muted);font-size:.88rem}'
      + '.bcl-tabs{display:flex;gap:8px;flex-wrap:wrap}.bcl-tabs button{font:inherit;font-weight:800;font-size:.9rem;padding:10px 16px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:inherit;cursor:pointer}.bcl-tabs button.on{background:var(--royal,#4b3fa7);border-color:var(--royal,#4b3fa7);color:#fff}'
      + '.bcl-row{display:flex;gap:8px;flex-wrap:wrap}.bcl-row input{flex:1;min-width:160px;font:inherit;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-2,transparent);color:inherit}.bcl-row input.code{text-transform:uppercase;letter-spacing:.2em;font-weight:800;max-width:180px}'
      + '.bcl-list{display:grid;gap:8px}.bcl-item{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--border);border-radius:14px;cursor:pointer;background:transparent;color:inherit;font:inherit;text-align:left;width:100%}.bcl-item:hover{border-color:var(--royal,#4b3fa7)}'
      + '.bcl-item .ic{font-size:1.4rem}.bcl-item .tx{flex:1;min-width:0}.bcl-item b{display:block}.bcl-item small{color:var(--muted);font-size:.78rem}.bcl-code{font-family:JetBrains Mono,monospace;font-weight:800;letter-spacing:.15em;background:var(--surface-2,rgba(0,0,0,.05));padding:4px 10px;border-radius:8px}'
      + '.bcl-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}.bcl-kpi div{border:1px solid var(--border);border-radius:14px;padding:12px}.bcl-kpi b{display:block;font-size:1.5rem}.bcl-kpi span{font-size:.78rem;color:var(--muted)}'
      + '.bcl-bar{height:8px;border-radius:9px;background:var(--surface-2,rgba(0,0,0,.07));overflow:hidden}.bcl-bar i{display:block;height:100%;background:linear-gradient(90deg,#4b3fa7,#86e3ad)}'
      + '.bcl-tbl{width:100%;border-collapse:collapse;font-size:.85rem}.bcl-tbl th,.bcl-tbl td{padding:8px 6px;border-bottom:1px solid var(--border);text-align:left}.bcl-tbl th{font-size:.74rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}'
      + '.bcl-q{display:grid;grid-template-columns:1fr 140px 48px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--border);font-size:.86rem}.bcl-q:last-child{border-bottom:0}.bcl-hot{display:flex;align-items:center;gap:8px;font-size:.86rem;padding:6px 0}.bcl-hot b{min-width:28px;color:#c2368a}'
      + '.bcl-v{display:grid;gap:12px}.bcl-v .head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bcl-back{font:inherit;border:0;background:none;color:var(--royal,#4b3fa7);font-weight:800;cursor:pointer;padding:0}'
      /* espace de classe */
      + '.bcl-sp{display:grid;gap:14px}.bcl-hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bcl-hd h2{margin:0;font-size:1.2rem;flex:1;min-width:160px}.bcl-on{display:inline-flex;align-items:center;gap:6px;font-size:.8rem;font-weight:800;color:#1d8a52;background:rgba(29,138,82,.1);padding:4px 10px;border-radius:999px}.bcl-on i{width:8px;height:8px;border-radius:50%;background:#1d8a52;box-shadow:0 0 0 3px rgba(29,138,82,.2);animation:bclp 2s infinite}'
      + '@keyframes bclp{50%{box-shadow:0 0 0 6px rgba(29,138,82,0)}}'
      + '.bcl-live{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:linear-gradient(120deg,#4b3fa7,#7a4fd0);color:#fff;flex-wrap:wrap}.bcl-live .tx{flex:1;min-width:160px;font-weight:700;font-size:.9rem}.bcl-live .tx small{display:block;font-weight:500;opacity:.85}.bcl-live button{font:inherit;font-weight:800;border:0;border-radius:999px;padding:9px 16px;background:#fff;color:#4b3fa7;cursor:pointer}'
      + '.bcl-live .ppl{display:flex}.bcl-live .ppl .bcl-av{margin-left:-8px;border:2px solid #6a49c4}'
      + '.bcl-sub{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--border);padding-bottom:2px}.bcl-sub button{font:inherit;font-weight:800;font-size:.88rem;padding:10px 12px;border:0;background:none;color:var(--muted);cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap;position:relative}.bcl-sub button.on{color:var(--royal,#4b3fa7);border-bottom-color:var(--royal,#4b3fa7)}'
      + '.bcl-badge{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#d9534f;color:#fff;font-size:.7rem;font-weight:800;margin-left:4px}'
      + '.bcl-av{--h:250;display:inline-grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;background:hsl(var(--h) 55% 52%);color:#fff;font-weight:800;font-size:.95rem}.bcl-av.sm{width:28px;height:28px;font-size:.78rem}.bcl-av.lg{width:64px;height:64px;font-size:1.5rem}'
      /* fil */
      + '.bcl-feed{display:grid;gap:4px;max-height:62vh;overflow-y:auto;padding:4px 2px;scroll-behavior:smooth}.bcl-m{display:flex;gap:10px;padding:10px;border-radius:14px}.bcl-m:hover{background:var(--surface-2,rgba(0,0,0,.03))}.bcl-m .bd{flex:1;min-width:0}.bcl-m .hd{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:.86rem}.bcl-m .hd time{color:var(--muted);font-size:.74rem}'
      + '.bcl-m .tx{font-size:.93rem;line-height:1.5;word-wrap:break-word;margin-top:2px}.bcl-m .tx a{color:var(--royal,#4b3fa7)}.bcl-tag{font-size:.66rem;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(75,63,167,.12);color:var(--royal,#4b3fa7);text-transform:uppercase;letter-spacing:.04em}.bcl-tag.q{background:rgba(201,138,0,.14);color:#a06e00}.bcl-tag.ok{background:rgba(29,138,82,.14);color:#1d8a52}'
      + '.bcl-m.k-annonce{background:rgba(75,63,167,.06);border:1px solid rgba(75,63,167,.18)}.bcl-m.k-question .tx{font-weight:600}.bcl-m.k-video,.bcl-m.k-appel{background:var(--surface-2,rgba(0,0,0,.03))}'
      + '.bcl-m .act{display:flex;gap:2px;margin-top:4px;opacity:.0;transition:opacity .15s}.bcl-m:hover .act,.bcl-m:focus-within .act{opacity:1}@media(hover:none){.bcl-m .act{opacity:.75}}.bcl-m .act button{font:inherit;font-size:.74rem;font-weight:700;border:0;background:none;color:var(--muted);cursor:pointer;padding:3px 6px;border-radius:8px}.bcl-m .act button:hover{background:var(--surface-2,rgba(0,0,0,.06));color:inherit}'
      + '.bcl-re{font-size:.8rem;color:var(--muted);border-left:3px solid var(--border);padding:2px 8px;margin:4px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bcl-go{font:inherit;font-size:.82rem;font-weight:800;margin-top:6px;border:1px solid var(--border);background:var(--surface);color:var(--royal,#4b3fa7);border-radius:999px;padding:6px 12px;cursor:pointer}'
      + '.bcl-day{text-align:center;font-size:.72rem;color:var(--muted);font-weight:700;margin:8px 0 2px}'
      + '.bcl-pins{display:grid;gap:6px}.bcl-pin{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:rgba(75,63,167,.07);border:1px solid rgba(75,63,167,.2);font-size:.88rem}.bcl-pin .tx{flex:1;min-width:0}.bcl-pin .tx>div{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.bcl-pin small{color:var(--muted)}'
      + '.bcl-comp{display:grid;gap:8px;border-top:1px solid var(--border);padding-top:10px}.bcl-comp .kinds{display:flex;gap:6px;flex-wrap:wrap}.bcl-comp .kinds button{font:inherit;font-size:.78rem;font-weight:800;padding:5px 10px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--muted);cursor:pointer}.bcl-comp .kinds button.on{background:var(--royal,#4b3fa7);border-color:var(--royal,#4b3fa7);color:#fff}'
      + '.bcl-comp .in{display:flex;gap:8px;align-items:flex-end}.bcl-comp textarea{flex:1;font:inherit;font-size:.93rem;resize:none;min-height:44px;max-height:160px;padding:11px 14px;border-radius:16px;border:1px solid var(--border);background:var(--surface-2,transparent);color:inherit}.bcl-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--royal,#4b3fa7);color:#fff;font-size:1.1rem;cursor:pointer}.bcl-send:disabled{opacity:.4}'
      + '.bcl-replying{display:flex;align-items:center;gap:8px;font-size:.8rem;color:var(--muted)}.bcl-replying button{border:0;background:none;cursor:pointer;color:inherit}'
      /* privé */
      + '.bcl-thread{display:grid;gap:6px;max-height:55vh;overflow-y:auto;padding:4px}.bcl-bub{max-width:80%;padding:9px 13px;border-radius:18px;font-size:.92rem;line-height:1.45;background:var(--surface-2,rgba(0,0,0,.05));justify-self:start;word-wrap:break-word}.bcl-bub.me{justify-self:end;background:var(--royal,#4b3fa7);color:#fff}.bcl-bub.me a{color:#fff}.bcl-bub small{display:block;font-size:.68rem;opacity:.65;margin-top:3px}'
      + '.bcl-dot{width:10px;height:10px;border-radius:50%;background:#d9534f;flex:none}'
      /* membres */
      + '.bcl-mem{display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid var(--border)}.bcl-mem:last-child{border-bottom:0}.bcl-mem .tx{flex:1;min-width:0}.bcl-mem small{color:var(--muted);font-size:.76rem}.bcl-mem .st{position:relative}.bcl-mem .st i{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;border:2px solid var(--surface);background:#aaa}.bcl-mem .st i.on{background:#1d8a52}'
      + '.bcl-mini{font:inherit;font-size:.76rem;font-weight:700;border:1px solid var(--border);background:var(--surface);color:inherit;border-radius:999px;padding:4px 10px;cursor:pointer}'
      /* salle */
      + '.bcl-room{display:grid;gap:14px}.bcl-hero{text-align:center;padding:22px 14px}.bcl-hero .big{font-size:2.6rem}.bcl-hero h3{margin:6px 0}.bcl-hero .btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}'
      + '.bcl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.bcl-tile{position:relative;display:grid;justify-items:center;gap:6px;padding:16px 8px 12px;border-radius:18px;border:1px solid var(--border);background:var(--surface);text-align:center}'
      + '.bcl-tile .bcl-av{transition:box-shadow .15s}.bcl-tile.talk .bcl-av{box-shadow:0 0 0 4px #86e3ad,0 0 18px 4px rgba(134,227,173,.6)}.bcl-tile b{font-size:.88rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bcl-tile small{font-size:.72rem;color:var(--muted)}'
      + '.bcl-tile .fl{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;font-size:1rem}.bcl-tile.hand{border-color:#c98a00;box-shadow:0 0 0 2px rgba(201,138,0,.25)}.bcl-tile .pa{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}'
      + '.bcl-ctrl{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:6px 0}.bcl-cb{display:grid;justify-items:center;gap:4px;font:inherit;font-size:.72rem;font-weight:700;border:0;background:none;color:inherit;cursor:pointer}.bcl-cb span{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--surface-2,rgba(0,0,0,.06));font-size:1.35rem;border:1px solid var(--border)}.bcl-cb.off span{background:#d9534f;color:#fff;border-color:#d9534f}.bcl-cb.on span{background:#c98a00;color:#fff;border-color:#c98a00}.bcl-cb.end span{background:#d9534f;color:#fff;border-color:#d9534f}'
      + '.bcl-pad textarea{width:100%;box-sizing:border-box;min-height:150px;font:inherit;font-size:.92rem;line-height:1.5;padding:12px;border-radius:14px;border:1px solid var(--border);background:var(--surface-2,transparent);color:inherit;resize:vertical}.bcl-pad .meta{font-size:.74rem;color:var(--muted);margin-top:4px}'
      + '.bcl-timer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bcl-timer .clk{font-family:JetBrains Mono,monospace;font-size:1.8rem;font-weight:800;min-width:96px}.bcl-timer .clk.run{color:var(--royal,#4b3fa7)}'
      + '.bcl-diag summary{cursor:pointer;font-weight:800;font-size:.92rem}.bcl-diag summary small{font-weight:500;color:var(--muted)}.bcl-diag .bcl-tbl{margin-top:10px}.bcl-switch{display:flex;align-items:center;gap:10px;font-size:.86rem;cursor:pointer}.bcl-switch input{width:18px;height:18px}'
      + '#bslBar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);white-space:nowrap;z-index:60;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-radius:999px;background:#2b2470;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:.85rem;font-weight:700}#bslBar[hidden]{display:none}#bslBar button{font:inherit;border:0;border-radius:999px;padding:8px 12px;cursor:pointer;background:rgba(255,255,255,.15);color:#fff}#bslBar button.end{background:#d9534f}#bslBar .lv{width:9px;height:9px;border-radius:50%;background:#86e3ad;flex:none}@media(max-width:600px){#bslBar{left:12px;transform:none;bottom:14px;font-size:.8rem;padding:6px 6px 6px 12px;gap:6px}#bslBar .lbl{display:none}#bslBar button{padding:7px 10px}}';
    s.textContent += '/* ===== v192 : design professionnel (PC + téléphone) ===== */.bcl{--on-royal:#fff;gap:18px}:root[data-theme="dark"] .bcl{--on-royal:#141019}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .bcl{--on-royal:#141019}}.bcl-role{display:inline-flex;justify-self:start;gap:4px;padding:5px;border-radius:999px;background:var(--surface);border:1px solid var(--border);box-shadow:var(--shadow-sm)}.bcl-role button{display:inline-flex;align-items:center;gap:8px;font:inherit;font-weight:800;font-size:.92rem;padding:10px 20px;border:0;border-radius:999px;background:transparent;color:var(--muted);cursor:pointer;transition:background .2s,color .2s,box-shadow .2s}.bcl-role button:hover{color:var(--text)}.bcl-role button.on{background:var(--royal);color:var(--on-royal);box-shadow:0 6px 16px color-mix(in srgb,var(--royal) 35%,transparent)}.bcl-card{border-radius:22px;padding:22px;box-shadow:var(--shadow)}.bcl-card h2{font-family:Newsreader,Georgia,serif;font-size:1.3rem;letter-spacing:-.01em}.bcl-ch{display:flex;gap:14px;align-items:flex-start;margin-bottom:14px}.bcl-ch p.s{margin:2px 0 0}.bcl-ico{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;font-size:1.35rem;background:var(--royal-soft);flex:none}.bcl-row{align-items:stretch}.bcl-row input{height:50px;box-sizing:border-box;border-radius:14px;font-size:1rem;padding:0 16px;transition:border-color .15s,box-shadow .15s}.bcl-row input:focus{outline:0;border-color:var(--royal);box-shadow:0 0 0 4px color-mix(in srgb,var(--royal) 18%,transparent)}.bcl-row input.code{max-width:220px;text-align:center;font-family:JetBrains Mono,monospace}.bcl-row .btn.big{height:50px;border-radius:14px;padding:0 24px;font-size:.95rem;font-weight:800;justify-content:center}.bcl-clist{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.bcl-cls{--h:250;display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;border:1px solid var(--border);background:var(--surface-2,var(--surface));cursor:pointer;text-align:left;font:inherit;color:inherit;transition:transform .15s,box-shadow .15s,border-color .15s}.bcl-cls:hover{transform:translateY(-2px);box-shadow:var(--shadow);border-color:hsl(var(--h) 55% 60%)}.bcl-cls-av{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-weight:800;color:#fff;font-size:1.15rem;flex:none;background:linear-gradient(135deg,hsl(var(--h) 62% 58%),hsl(calc(var(--h) + 40) 58% 42%))}.bcl-cls .tx{flex:1;min-width:0}.bcl-cls b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bcl-cls small{color:var(--muted);font-size:.78rem}.bcl-cls .go{color:var(--muted);font-size:1.4rem;line-height:1}.bcl-sp{display:grid;gap:14px}.bcl-banner{--h:250;position:relative;overflow:hidden;border-radius:24px;padding:16px 22px 22px;color:#fff;background:linear-gradient(135deg,hsl(var(--h) 52% 46%),hsl(calc(var(--h) + 35) 55% 30%));box-shadow:0 18px 40px hsla(var(--h),50%,25%,.28)}.bcl-banner::after{content:"";position:absolute;right:-60px;top:-80px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 70%);pointer-events:none}.bcl-banner .bcl-back{color:rgba(255,255,255,.88);font-size:.86rem;font-weight:700}.bcl-bt{position:relative;z-index:1;display:flex;align-items:center;gap:14px;margin-top:12px;flex-wrap:wrap}.bcl-banner .bcl-cls-av{width:56px;height:56px;font-size:1.45rem;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(4px)}.bcl-bt .tx{flex:1;min-width:170px}.bcl-bt h2{margin:0;font-family:Newsreader,Georgia,serif;font-size:1.55rem;color:#fff;line-height:1.15}.bcl-bt .meta{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center}.bcl-banner .bcl-code{background:rgba(255,255,255,.16);color:#fff;font-size:.82rem}.bcl-banner .bcl-on{background:rgba(255,255,255,.16);color:#fff}.bcl-banner .bcl-on i{background:#86e3ad;box-shadow:0 0 0 3px rgba(134,227,173,.3)}.bcl-banner .role{font-size:.78rem;font-weight:800;background:rgba(255,255,255,.16);padding:4px 10px;border-radius:999px}.bcl-inv{font:inherit;font-weight:800;font-size:.9rem;border:0;border-radius:999px;padding:11px 18px;background:#fff;color:hsl(var(--h) 50% 28%);cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.18)}.bcl-sub{position:sticky;top:64px;z-index:6;gap:4px;padding:5px;border:1px solid var(--border);border-radius:16px;background:color-mix(in srgb,var(--surface) 92%,transparent);backdrop-filter:blur(8px);box-shadow:var(--shadow-sm)}.bcl-sub button{border:0;border-radius:12px;padding:10px 14px;transition:background .15s,color .15s}.bcl-sub button:hover{color:var(--text)}.bcl-sub button.on{background:var(--royal-soft);color:var(--royal);border-bottom:0}.bcl-bodycard{padding:18px;min-height:220px}.bcl-bodycard .bcl-card{box-shadow:none;background:var(--surface-2,var(--surface))}.bcl-live{border-radius:18px;box-shadow:0 10px 28px rgba(75,63,167,.25)}.bcl-comp .kinds button.on,.bcl-tabs button.on{color:var(--on-royal)}.bcl-send{color:var(--on-royal);box-shadow:0 6px 16px color-mix(in srgb,var(--royal) 35%,transparent)}.bcl-bub.me{color:var(--on-royal)}.bcl-cb.share span{background:var(--royal);color:var(--on-royal);border-color:var(--royal)}.bcl-m{transition:background .15s}.bcl-m.k-sondage{background:var(--surface-2,rgba(0,0,0,.03))}.bcl-poll{display:grid;gap:6px;margin-top:8px;max-width:540px}.bcl-poll .opt{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);font:inherit;font-size:.9rem;color:inherit;cursor:pointer;text-align:left;transition:border-color .15s}.bcl-poll .opt:hover:not(:disabled){border-color:var(--royal)}.bcl-poll .opt i{position:absolute;left:0;top:0;bottom:0;background:var(--royal-soft);transition:width .5s ease}.bcl-poll .opt>span,.bcl-poll .opt>b{position:relative}.bcl-poll .opt .l{width:24px;height:24px;flex:none;border-radius:8px;display:grid;place-items:center;background:var(--surface-2,rgba(0,0,0,.06));font-weight:800;font-size:.76rem}.bcl-poll .opt.mine{border-color:var(--royal)}.bcl-poll .opt.mine .l{background:var(--royal);color:var(--on-royal)}.bcl-poll .opt .t{flex:1}.bcl-poll .opt b{font-size:.8rem}.bcl-poll.closed .opt{cursor:default}.bcl-poll .pf{font-size:.76rem;color:var(--muted);display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px}.bcl-popts{display:grid;grid-template-columns:1fr 1fr;gap:6px}.bcl-popts[hidden]{display:none}.bcl-popts input{font:inherit;font-size:.9rem;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-2,transparent);color:inherit}.bcl-stage{position:relative;overflow:hidden;border-radius:20px;background:#0d0b16;aspect-ratio:16/9;max-height:72vh;width:100%;box-shadow:var(--shadow)}.bcl-stage[hidden]{display:none}.bcl-vid{margin:0;position:absolute;inset:0;background:#0d0b16}.bcl-vid video{width:100%;height:100%;object-fit:contain;display:block}.bcl-vid.pip{inset:auto 12px 12px auto;width:24%;min-width:110px;aspect-ratio:4/3;border-radius:14px;overflow:hidden;border:2px solid rgba(255,255,255,.75);box-shadow:0 8px 24px rgba(0,0,0,.5);cursor:pointer;z-index:2}.bcl-vid.pip video{object-fit:cover}.bcl-vid.mirror video{transform:scaleX(-1)}.bcl-vid figcaption{position:absolute;left:10px;top:10px;font-size:.74rem;font-weight:700;color:#fff;background:rgba(0,0,0,.5);padding:4px 10px;border-radius:999px;backdrop-filter:blur(4px)}.bcl-vid.pip figcaption{font-size:.66rem;left:6px;top:6px;padding:2px 7px}.bcl-vid .fs{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:10px;border:0;background:rgba(0,0,0,.5);color:#fff;font-size:1rem;cursor:pointer}.bcl-vid.pip .fs{display:none}.bcl-vid:fullscreen{background:#000}.bcl-vid:fullscreen video{object-fit:contain}.bcl-grid .bcl-tile{transition:box-shadow .2s,border-color .2s}.bcl-ctrl{gap:12px}@media(max-width:600px){.bcl{gap:14px}.bcl-role{justify-self:stretch}.bcl-role button{flex:1;justify-content:center;padding:10px 12px}.bcl-card{padding:16px;border-radius:18px}.bcl-ico{width:40px;height:40px;border-radius:13px;font-size:1.15rem}.bcl-card h2{font-size:1.15rem}.bcl-row input.code{max-width:none;flex:1 1 100%}.bcl-row .btn.big{flex:1 1 100%}.bcl-clist{grid-template-columns:1fr}.bcl-banner{border-radius:20px;padding:12px 16px 16px}.bcl-banner .bcl-cls-av{width:46px;height:46px;font-size:1.2rem}.bcl-bt h2{font-size:1.25rem}.bcl-inv{width:100%}.bcl-sub{top:58px;border-radius:14px}.bcl-sub button{padding:9px 11px;font-size:.84rem}.bcl-bodycard{padding:12px}.bcl-feed{max-height:60vh}.bcl-popts{grid-template-columns:1fr}.bcl-grid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.bcl-tile{padding:12px 6px 10px}.bcl-tile .bcl-av.lg{width:52px;height:52px;font-size:1.25rem}.bcl-cb span{width:48px;height:48px;font-size:1.2rem}.bcl-ctrl{gap:8px}.bcl-stage{border-radius:14px;aspect-ratio:4/3}.bcl-vid.pip{width:34%}}';
    s.textContent += '.bcl-empty{text-align:center;padding:26px 10px;color:var(--muted)}.bcl-empty .e{font-size:2.4rem;margin-bottom:6px}.bcl-empty p{margin:0 auto;max-width:420px;font-size:.92rem}.bcl-newhw{border:1px dashed color-mix(in srgb,var(--royal) 45%,var(--border));border-radius:16px;padding:4px 14px;margin-bottom:14px;background:color-mix(in srgb,var(--royal-soft) 40%,transparent)}.bcl-newhw summary{cursor:pointer;font-weight:800;color:var(--royal);padding:10px 0;list-style:none}.bcl-newhw summary::-webkit-details-marker{display:none}.bcl-newhw .f{display:grid;gap:10px;padding:4px 0 14px}.bcl-newhw input,.bcl-newhw textarea,.bcl-newhw select,.bcl-rendu textarea,.bcl-fbf input,.bcl-fbf textarea,.nxf input{font:inherit;font-size:.92rem;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:inherit;box-sizing:border-box;width:100%}.lab{display:grid;gap:4px;font-size:.78rem;font-weight:700;color:var(--muted);flex:1;min-width:180px}.bcl-hwlist{display:grid;gap:8px}.bcl-hw{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border-radius:16px;border:1px solid var(--border);background:var(--surface);font:inherit;color:inherit;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s}.bcl-hw:hover{border-color:var(--royal);transform:translateY(-1px)}.bcl-hw.past{opacity:.72}.bcl-hw .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--royal-soft);font-size:1.15rem;flex:none}.bcl-hw .tx{flex:1;min-width:0}.bcl-hw b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bcl-hw small{color:var(--muted);font-size:.78rem}.bcl-hw .go{color:var(--muted);font-size:1.3rem}.bcl-pill{display:inline-flex;align-items:center;font-size:.74rem;font-weight:800;padding:5px 10px;border-radius:999px;background:var(--surface-2,rgba(0,0,0,.05));color:var(--muted);white-space:nowrap}.bcl-pill.todo{background:rgba(201,138,0,.14);color:#a06e00}.bcl-pill.late{background:rgba(217,83,79,.14);color:#c0392b}.bcl-pill.ok{background:rgba(29,138,82,.14);color:#1d8a52}.bcl-hwd h3{margin:10px 0 4px;font-family:Newsreader,Georgia,serif;font-size:1.3rem}.bcl-hwd .due{font-size:.85rem;font-weight:700;color:var(--muted)}.bcl-hwd .due.late{color:#c0392b}.bcl-hwd .cons{margin:12px 0;padding:12px 14px;border-radius:14px;background:var(--surface-2,rgba(0,0,0,.04));line-height:1.55;font-size:.94rem}.bcl-rendu{display:grid;gap:10px;margin-top:6px}.bcl-rendu .ph{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bcl-rendu .ph img{max-width:180px;max-height:140px;border-radius:12px;border:1px solid var(--border);cursor:zoom-in;object-fit:cover}.bcl-rendu .noimg{font-size:.82rem;color:var(--muted)}.bcl-mini.up{cursor:pointer;display:inline-flex;align-items:center;gap:4px}.bcl-fb{margin:8px 0 12px;padding:12px 14px;border-radius:14px;background:rgba(29,138,82,.08);border:1px solid rgba(29,138,82,.25)}.bcl-fb p{margin:6px 0 0}.bcl-fb .g{color:#1d8a52}.bcl-rlist{display:grid;gap:8px;margin-top:10px}.bcl-r{display:flex;gap:10px;padding:12px;border-radius:14px;border:1px solid var(--border);background:var(--surface)}.bcl-r.none{opacity:.6}.bcl-r .bd{flex:1;min-width:0}.bcl-r small{color:var(--muted)}.bcl-r .late{color:#c0392b;font-weight:700}.bcl-r .nt{margin:6px 0;font-size:.9rem}.bcl-r .th{display:block;max-width:220px;max-height:160px;border-radius:10px;border:1px solid var(--border);margin:6px 0;cursor:zoom-in;object-fit:cover}.bcl-fbf{display:grid;grid-template-columns:110px 1fr auto;gap:6px;margin-top:8px;align-items:start}.bcl-mini.danger{color:#c0392b;border-color:rgba(192,57,43,.35)}.bcl-lb{position:fixed;inset:0;z-index:200;background:rgba(10,8,20,.88);display:grid;place-items:center;padding:20px;cursor:zoom-out}.bcl-lb img{max-width:100%;max-height:100%;border-radius:10px}.bcl-lb button{position:absolute;top:14px;right:14px;width:40px;height:40px;border-radius:50%;border:0;background:#fff;font-size:1.1rem;cursor:pointer}.bcl-popts.quiz{grid-template-columns:1fr 1fr}.bcl-popts .po{display:flex;align-items:center;gap:6px}.bcl-popts .po input[type=radio]{display:none;width:18px;height:18px;flex:none;accent-color:#1d8a52}.bcl-popts.quiz .po input[type=radio]{display:block}.bcl-popts .qd{display:none;grid-column:1/-1;align-items:center;gap:8px;font-size:.84rem;font-weight:700;flex-wrap:wrap}.bcl-popts.quiz .qd{display:flex}.bcl-popts .qd select{font:inherit;padding:6px 10px;border-radius:10px;border:1px solid var(--border);background:var(--surface);color:inherit}.bcl-popts .qd small{color:var(--muted);font-weight:500}.bcl-anon{display:flex;align-items:center;gap:8px;font-size:.84rem;font-weight:700}.bcl-anon[hidden]{display:none}.bcl-anon small{color:var(--muted);font-weight:500}.bcl-quiz .qtop{display:flex;align-items:center;gap:10px;margin-bottom:4px}.bcl-quiz .qbar{flex:1;height:8px;border-radius:9px;background:var(--surface-2,rgba(0,0,0,.07));overflow:hidden}.bcl-quiz .qbar i{display:block;height:100%;background:linear-gradient(90deg,#4b3fa7,#86e3ad);transition:width 1s linear}.bcl-quiz .qbar i.hot{background:linear-gradient(90deg,#d9534f,#f0ad4e)}.bcl-quiz .qt{font-family:JetBrains Mono,monospace;font-weight:800;font-size:.9rem;min-width:62px;text-align:right}.bcl-quiz .opt.ok{border-color:#1d8a52;background:rgba(29,138,82,.08)}.bcl-quiz .opt.ok .l{background:#1d8a52;color:#fff}.bcl-quiz .opt.ko{border-color:#d9534f}.bcl-quiz .opt.ko .l{background:#d9534f;color:#fff}.bcl-quiz .qres{font-size:.9rem;font-weight:700;padding:8px 12px;border-radius:12px;margin-top:4px}.bcl-quiz .qres.win{background:rgba(29,138,82,.1);color:#1d8a52}.bcl-quiz .qres.lose{background:rgba(217,83,79,.08);color:#c0392b}.bcl-quiz .qtop3{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.bcl-quiz .qtop3 span{font-size:.8rem;font-weight:700;padding:4px 10px;border-radius:999px;background:var(--surface-2,rgba(0,0,0,.05))}.bcl-quiz .qtop3 small{color:var(--muted);font-weight:600}.bcl-m.k-quiz{background:linear-gradient(135deg,color-mix(in srgb,var(--royal-soft) 70%,transparent),transparent);border:1px solid color-mix(in srgb,var(--royal) 25%,transparent)}.bcl-board{margin-bottom:16px;padding:14px;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--royal-soft) 80%,transparent),transparent);border:1px solid var(--border)}.bcl-board h3{margin:0 0 10px;font-size:1rem}.bcl-board h3 small{color:var(--muted);font-weight:600;font-size:.76rem;margin-left:6px}.bcl-board .podium{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-items:end}.bcl-board .pd{display:grid;justify-items:center;gap:4px;text-align:center;padding:10px 6px 0;border-radius:14px 14px 0 0;background:var(--surface);border:1px solid var(--border);border-bottom:0;min-height:120px}.bcl-board .pd.p1{min-height:150px;border-color:#e0b84a}.bcl-board .pd.p2{min-height:128px}.bcl-board .pd.p3{min-height:112px}.bcl-board .pd.e{background:transparent;border:0}.bcl-board .pd.me{box-shadow:0 0 0 2px var(--royal)}.bcl-board .pd .md{font-size:1.4rem}.bcl-board .pd b{font-size:.86rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bcl-board .pd small{font-size:.72rem;color:var(--muted)}.bcl-board .rest{margin:10px 0 0;padding-left:22px;display:grid;gap:4px;font-size:.88rem}.bcl-board .rest li span{display:inline-block;min-width:60%}.bcl-board .rest li.me{font-weight:800;color:var(--royal)}.bcl-next{position:relative;z-index:1;margin-top:12px}.bcl-next:empty{display:none}.bcl-next .nx{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);flex-wrap:wrap}.bcl-next .nx.live{background:rgba(255,255,255,.24);animation:bclp 2s infinite}.bcl-next .nx .ic{font-size:1.2rem}.bcl-next .nx .tx{flex:1;min-width:160px}.bcl-next .nx b{display:block;font-size:.9rem}.bcl-next .nx small{font-size:.78rem;opacity:.88;text-transform:none}.bcl-next button{font:inherit;font-weight:800;font-size:.82rem;border:0;border-radius:999px;padding:8px 14px;background:#fff;color:hsl(var(--h) 50% 28%);cursor:pointer}.bcl-next button.ed{background:rgba(255,255,255,.2);color:#fff;padding:8px 11px}.bcl-next .nxadd{background:rgba(255,255,255,.16);color:#fff;border:1px dashed rgba(255,255,255,.5)}.bcl-next .nxf{display:flex;gap:8px;flex-wrap:wrap}.bcl-next .nxf input{flex:1;min-width:160px;background:rgba(255,255,255,.92);color:#222;border:0}@media(max-width:600px){.bcl-fbf{grid-template-columns:1fr}.bcl-popts.quiz{grid-template-columns:1fr}.bcl-board .pd b{font-size:.78rem}}';
    s.textContent += '.bcl-bell{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.16);color:#fff;font-size:1.15rem;cursor:pointer}.bcl-bell.off{opacity:.85}.bcl-npanel{position:relative;z-index:2;margin-top:12px;padding:14px;border-radius:16px;background:rgba(255,255,255,.96);color:#1f1d2b;display:grid;gap:8px;font-size:.88rem;box-shadow:0 12px 30px rgba(0,0,0,.18)}.bcl-npanel[hidden]{display:none}.bcl-npanel p{margin:0}.bcl-npanel label{display:flex;align-items:center;gap:8px;font-weight:600}.bcl-npanel .row{display:flex;gap:8px;flex-wrap:wrap}.bcl-npanel button,.bcl-ntip button{font:inherit;font-weight:800;font-size:.84rem;border:1px solid #ddd8ea;border-radius:999px;padding:8px 14px;background:#fff;color:#4b3fa7;cursor:pointer}.bcl-npanel button.go,.bcl-ntip button.go{background:#4b3fa7;border-color:#4b3fa7;color:#fff}.bcl-ntip{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:var(--royal-soft);border:1px solid color-mix(in srgb,var(--royal) 30%,transparent);font-size:.88rem;flex-wrap:wrap}.bcl-ntip span{flex:1;min-width:200px}';
    s.textContent += '.bcl-nmod.bcl-consent .card{text-align:left}.bcl-nmod.bcl-consent .card h3,.bcl-nmod.bcl-consent .bell{text-align:center}.bcl-nmod.bcl-consent .card>p.s{text-align:center}.bcl-cons{margin:4px 0;padding-left:0;list-style:none;display:grid;gap:8px;font-size:.9rem;line-height:1.45}.bcl-recwarn{background:rgba(217,83,79,.1);border:1px solid rgba(217,83,79,.35);color:#b4342f;border-radius:12px;padding:10px 12px;font-size:.88rem}.bcl-consok{display:flex;gap:8px;align-items:flex-start;font-weight:700;font-size:.88rem;cursor:pointer}.bcl-consent .go:disabled{opacity:.5;cursor:not-allowed}.bcl-consent a{color:var(--royal,#4b3fa7);font-weight:700}';
    s.textContent += '.bcl-fcmgo{display:inline-block;margin:4px 0;padding:8px 14px;border-radius:999px;background:var(--royal,#4b3fa7);color:#fff!important;text-decoration:none}';
    s.textContent += '.bcl-ntest{margin-top:10px;padding:12px 14px;border-radius:14px;background:rgba(224,188,99,.16);font-size:.9rem}.bcl-ntest p{margin:4px 0}.bcl-ntest .big{font-size:1rem}.bcl-ntest .row{display:flex;gap:8px;margin-top:8px}.bcl-diag2{margin-top:10px;font-size:.86rem}.bcl-diag2 summary{cursor:pointer;font-weight:800}.bcl-dg{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}.bcl-dg li{display:grid;gap:2px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.04)}.bcl-dg li.ko{background:rgba(217,83,79,.1)}.bcl-dg li.ok{background:rgba(29,138,82,.08)}.bcl-dg span{font-size:.8rem;opacity:.85}.bcl-dg a{font-weight:800}';
    s.textContent += '.bcl-rooms{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:16px;background:var(--surface-2,rgba(0,0,0,.04));border:1px solid var(--border)}.bcl-rooms button{font:inherit;font-weight:800;font-size:.88rem;border:0;border-radius:12px;padding:10px 8px;background:transparent;color:var(--muted);cursor:pointer;display:grid;gap:2px}.bcl-rooms button small{font-size:.7rem;font-weight:700;color:#1d8a52;min-height:.9em}.bcl-rooms button.on{background:var(--surface);color:var(--royal);box-shadow:var(--shadow-sm)}.bcl-sw2{display:grid;gap:8px;justify-items:center;margin-top:14px}.bcl-floats{position:fixed;left:0;right:0;bottom:110px;height:0;pointer-events:none;z-index:85}.bcl-fly{position:absolute;bottom:0;display:grid;justify-items:center;animation:bclFly 3.1s ease-out forwards}.bcl-fly span{font-size:2.4rem;filter:drop-shadow(0 4px 8px rgba(0,0,0,.25))}.bcl-fly small{font-size:.72rem;font-weight:800;background:rgba(0,0,0,.55);color:#fff;padding:2px 8px;border-radius:999px}@keyframes bclFly{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1;transform:translateY(-30px) scale(1.1)}100%{transform:translateY(-320px) scale(1);opacity:0}}.bcl-reacts{display:flex;justify-content:center;gap:6px;margin:10px 0 2px;flex-wrap:wrap}.bcl-reacts button{font-size:1.25rem;width:44px;height:40px;border-radius:999px;border:1px solid var(--border);background:var(--surface);cursor:pointer;transition:transform .12s}.bcl-reacts button:active{transform:scale(1.25)}label.bcl-cb{cursor:pointer}.bcl-cb.rec span{background:#d9534f;color:#fff;border-color:#d9534f;animation:bclp 1.6s infinite}.bcl-recpick{display:grid;gap:8px;justify-items:center;margin-top:8px;padding:12px;border-radius:14px;background:var(--surface-2,rgba(0,0,0,.04));text-align:center}.bcl-recpick[hidden]{display:none}.bcl-recpick button{font:inherit;font-weight:800;border:1px solid var(--border);border-radius:999px;padding:9px 16px;background:var(--surface);color:var(--royal);cursor:pointer}.bcl-recpick button.go{background:var(--royal);color:var(--on-royal);border-color:var(--royal)}.bcl-recpick small{color:var(--muted);font-size:.76rem;max-width:380px}.bcl-recon{margin-bottom:10px;padding:10px 14px;border-radius:14px;background:rgba(217,83,79,.1);border:1px solid rgba(217,83,79,.3);color:#b4342f;font-size:.86rem;font-weight:700;text-align:center}.bcl-stage.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;aspect-ratio:auto;padding:6px;max-height:none}.bcl-stage.grid .bcl-vid.cell{position:relative;inset:auto;aspect-ratio:16/10;border-radius:12px;overflow:hidden}.bcl-h3{font-size:1rem;margin:18px 0 8px}.bcl-recs .bcl-h3{margin-top:0}.bcl-reclist{display:grid;gap:8px}.bcl-rec{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;border:1px solid var(--border);border-radius:16px;padding:6px;background:var(--surface)}.bcl-rec.live{border-color:rgba(217,83,79,.45)}.bcl-rec .hd{display:flex;align-items:center;gap:12px;font:inherit;color:inherit;text-align:left;background:none;border:0;padding:8px;cursor:pointer;min-width:0}.bcl-rec .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--royal-soft);font-size:1.2rem;flex:none}.bcl-rec .tx{flex:1;min-width:0}.bcl-rec b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bcl-rec small{color:var(--muted);font-size:.76rem}.bcl-rec .go{color:var(--royal);font-size:1rem}.bcl-rec .pl{grid-column:1/-1}.bcl-rec .pl:empty{display:none}.bcl-recv{width:100%;max-height:70vh;border-radius:12px;background:#000;display:block;margin:4px 0 8px}audio.bcl-recv{background:none}.bcl-chap2{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 8px;font-size:.82rem}.bcl-chap2 button{font:inherit;font-size:.78rem;border:1px solid var(--border);border-radius:999px;padding:5px 10px;background:var(--surface);cursor:pointer;color:inherit}.bcl-nmod{position:fixed;inset:0;z-index:300;background:rgba(15,12,35,.55);display:grid;place-items:center;padding:20px;animation:bclIn .2s ease}.bcl-nmod .card{max-width:380px;width:100%;background:var(--surface,#fff);color:var(--text,#1f1d2b);border-radius:24px;padding:26px 22px 20px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.35);display:grid;gap:10px}.bcl-nmod .bell{font-size:2.6rem;animation:bclRingB 1.4s ease-in-out infinite}.bcl-nmod h3{margin:0;font-family:Newsreader,Georgia,serif;font-size:1.35rem}.bcl-nmod p{margin:0;color:var(--muted);font-size:.92rem;line-height:1.5}.bcl-nmod button{font:inherit;font-weight:800;border:0;border-radius:999px;padding:13px 18px;cursor:pointer;background:none;color:var(--muted)}.bcl-nmod button.go{background:var(--royal,#4b3fa7);color:#fff;font-size:1rem}@keyframes bclRingB{0%,100%{transform:rotate(0)}10%,30%{transform:rotate(-14deg)}20%,40%{transform:rotate(14deg)}50%{transform:rotate(0)}}';
    document.head.appendChild(s); }

  function boot() {
    var host = document.getElementById('classeApp'); if (!host) return; css();
    var tab = ls('brio_classe_tab', 'eleve'), q = (location.search.match(/[?&]classe=([A-Z0-9]{6})/i) || [])[1], qs = (location.search.match(/[?&]s=([a-z]+)/) || [])[1], qp = (location.search.match(/[?&]p=([A-Za-z0-9]+)/) || [])[1];
    if (q) tab = 'eleve';
    var SP = null; /* espace de classe ouvert */
    function stopSpace() { document.body.classList.remove('bcl-in'); if (!SP) return; (SP.subUn || []).concat(SP.unsub).forEach(function (u) { try { u(); } catch (e) {} }); clearInterval(SP.hb); clearInterval(SP.tick); SP = null; callBar(); }
    function shell(inner) { stopSpace(); host.innerHTML = '<div class="bcl"><div class="bcl-role" role="tablist"><button type="button" role="tab" data-t="eleve"' + (tab === 'eleve' ? ' class="on" aria-selected="true"' : '') + '><span>🎒</span>Élève</button><button type="button" role="tab" data-t="prof"' + (tab === 'prof' ? ' class="on" aria-selected="true"' : '') + '><span>🧑‍🏫</span>Professeur</button></div>' + inner + '</div>';
      host.querySelectorAll('[data-t]').forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-t'); ss('brio_classe_tab', tab); render(); }); }); }
    function needLogin() { shell('<div class="bcl-card"><h2>Connecte-toi d’abord</h2><p class="s">Le mode classe relie les comptes des élèves et du professeur. Clique sur « Compte » en haut à droite.</p><button class="btn ask" type="button" onclick="document.getElementById(\'acctBtn\')&&document.getElementById(\'acctBtn\').click()">Se connecter</button></div>'); }
    function render() { if (!API.ready()) { needLogin(); return; } if (tab === 'prof') renderProf(); else renderEleve(); }
    function listBadges() { host.querySelectorAll('[data-c]').forEach(function (b) { var code = b.getAttribute('data-c'); API.unreadCount(code, lastRead(code, 'fil')).then(function (n) { var e = b.querySelector('.tx b'); if (n && e && !e.querySelector('.bcl-badge')) e.insertAdjacentHTML('beforeend', '<span class="bcl-badge">' + (n >= 30 ? '30+' : n) + '</span>'); }); }); }
    /* ---------- élève : liste ---------- */
    function renderEleve() {
      if (!renderEleve.synced && user()) { renderEleve.synced = true; API.syncJoined().then(function (ch) { if (ch && tab === 'eleve' && !SP) renderEleve(); }); }
      var J = API.joined();
      shell('<div class="bcl-card bcl-joincard"><div class="bcl-ch"><span class="bcl-ico">🔑</span><div><h2>Rejoindre une classe</h2><p class="s">Entre le code à 6 caractères donné par ton professeur.</p></div></div><div class="bcl-row"><input class="code" maxlength="6" placeholder="CODE" autocomplete="off" autocapitalize="characters" value="' + esc(q || '') + '"><button class="btn ask big" type="button" data-join>Rejoindre</button></div></div>'
        + '<div class="bcl-card"><div class="bcl-ch"><span class="bcl-ico">🏫</span><div><h2>Mes classes</h2><p class="s">' + (J.length ? 'Touche une classe pour ouvrir son espace en direct.' : 'Tu n’as encore rejoint aucune classe.') + '</p></div></div>' + (J.length ? '<div class="bcl-clist">' + J.map(function (c) { return '<button type="button" class="bcl-cls" data-c="' + c.code + '" style="--h:' + hue(c.code) + '"><span class="bcl-cls-av">' + ini(c.name) + '</span><span class="tx"><b>' + esc(c.name) + '</b><small>Code ' + c.code + '</small></span><span class="go">›</span></button>'; }).join('') + '</div>' : '') + '</div>');
      host.querySelector('[data-join]').addEventListener('click', function () { var v = host.querySelector('input.code').value; if (NOTIF.supported() && NOTIF.perm() === 'default') NOTIF.enable().catch(function () {}); API.join(v).then(function (c) { toast('🎉 Bienvenue dans « ' + c.name + ' »'); q = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} space(c, 'eleve'); }).catch(function (e) { toast(e && e.code === 'absent' ? 'Aucune classe avec ce code.' : e && e.code === 'code' ? 'Le code a 6 caractères.' : errMsg(e)); }); });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var c = API.joined().filter(function (x) { return x.code === b.getAttribute('data-c'); })[0]; space(c, 'eleve'); }); });
      listBadges();
    }
    /* ---------- professeur : liste ---------- */
    function renderProf() {
      var O = API.owned();
      shell('<div class="bcl-card bcl-joincard"><div class="bcl-ch"><span class="bcl-ico">✨</span><div><h2>Créer une classe</h2><p class="s">Tu obtiens un code à donner aux élèves : fil de classe, messages privés, salle vocale avec partage d’écran, suivi des vidéos.</p></div></div><div class="bcl-row"><input placeholder="Nom de la classe (ex. 1ère SM 2 — Maths)" maxlength="40"><button class="btn ask big" type="button" data-new>Créer la classe</button></div></div>'
        + '<div class="bcl-card"><div class="bcl-ch"><span class="bcl-ico">🧑‍🏫</span><div><h2>Mes classes</h2><p class="s">' + (O.length ? 'Ouvre une classe pour l’animer en direct.' : 'Aucune classe pour l’instant.') + '</p></div></div>' + (O.length ? '<div class="bcl-clist">' + O.map(function (c) { return '<button type="button" class="bcl-cls" data-c="' + c.code + '" style="--h:' + hue(c.code) + '"><span class="bcl-cls-av">' + ini(c.name) + '</span><span class="tx"><b>' + esc(c.name) + '</b><small>Espace de classe</small></span><span class="bcl-code">' + c.code + '</span><span class="go">›</span></button>'; }).join('') + '</div>' : '') + '</div>');
      host.querySelector('[data-new]').addEventListener('click', function () { var nm = host.querySelector('.bcl-row input').value; if (NOTIF.supported() && NOTIF.perm() === 'default') NOTIF.enable().catch(function () {}); API.create(nm).then(function (code) { toast('✅ Classe créée — code ' + code); renderProf(); }).catch(function (e) { toast(errMsg(e)); }); });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { space(API.owned().filter(function (x) { return x.code === b.getAttribute('data-c'); })[0], 'prof'); }); });
      listBadges();
      if (!renderProf.synced) { renderProf.synced = true; API.syncOwned().then(function (ch) { if (ch && tab === 'prof' && !SP) renderProf(); }); }
    }

    /* =================== ESPACE DE CLASSE (en direct) =================== */
    function space(c, role, sub) {
      var me = user(); if (!me) return needLogin();
      shell('<div class="bcl-sp"><div class="bcl-banner" style="--h:' + hue(c.code) + '"><button class="bcl-back" type="button" aria-label="Retour">‹ ' + (role === 'prof' ? 'Mes classes' : 'Mes classes') + '</button><div class="bcl-bt"><span class="bcl-cls-av">' + ini(c.name) + '</span><div class="tx"><h2>' + esc(c.name) + '</h2><div class="meta"><span class="bcl-on" data-on hidden><i></i><span></span></span>' + (role === 'prof' ? '<span class="bcl-code">' + c.code + '</span>' : '<span class="role">🎒 Élève</span>') + '</div></div>'
        + '<button class="bcl-bell" type="button" data-bell title="Notifications">🔔</button>' + (role === 'prof' ? '<button class="bcl-inv" type="button" data-inv>📤 Inviter</button>' : '') + '</div><div class="bcl-npanel" data-npanel hidden></div><div class="bcl-next" data-next></div></div><div data-ntip></div>'
        + '<div data-live></div>'
        + '<div class="bcl-sub" role="tablist">' + [['fil', '📣 Fil'], ['devoirs', '📝 Devoirs'], ['videos', role === 'prof' ? '📊 Vidéos & suivi' : '🎬 Vidéos'], ['salle', '🎙️ Salle'], ['prive', role === 'prof' ? '✉️ Messages privés' : '✉️ Mon prof'], ['membres', '👥 Membres']].map(function (x) { return '<button type="button" data-s="' + x[0] + '">' + x[1] + '<span data-b="' + x[0] + '"></span></button>'; }).join('') + '</div>'
        + '<div class="bcl-card bcl-bodycard" data-body></div></div>');
      document.body.classList.add('bcl-in'); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      SP = { c: c, role: role, me: me, sub: null, unsub: [], msgs: null, pins: [], members: [], salle: [], cls: {}, priv: null, privList: [], view: null };
      var root = host.querySelector('.bcl-sp');
      root.querySelector('.bcl-back').addEventListener('click', function () { if (role === 'prof') renderProf(); else renderEleve(); });
      var inv = root.querySelector('[data-inv]'); if (inv) inv.addEventListener('click', function () { var link = location.origin + location.pathname.replace(/[^/]*$/, '') + 'classe.html?classe=' + c.code, txt = 'Rejoins notre classe « ' + c.name + ' » sur Brio : code ' + c.code + ' — ' + link; if (navigator.share) navigator.share({ title: 'Classe Brio', text: txt }).catch(function () {}); else { try { navigator.clipboard.writeText(txt); toast('Lien d’invitation copié.'); } catch (e) { prompt('Lien à partager :', txt); } } });
      root.querySelectorAll('[data-s]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-s')); }); });
      root.querySelector('[data-bell]').addEventListener('click', function () { var P = root.querySelector('[data-npanel]'); P.hidden = !P.hidden; if (!P.hidden) notifPanel(P, c); });
      bellState(); notifTip(c);
      /* présence */
      API.here(c.code, role === 'prof'); SP.hb = setInterval(function () { if (!document.hidden) API.here(c.code, role === 'prof'); }, 60000);
      /* flux en direct */
      var sp = SP, fail = function (e) { if (SP === sp) { sp.err = e; if (sp.sub === 'fil') paint(); } };
      SP.unsub.push(API.classWatch(c.code, function (d) { if (SP !== sp) return; sp.cls = d || {}; head(); if (sp.sub === 'salle') paintSalle(); if (sp.sub === 'membres') paint(); }));
      SP.unsub.push(API.feed(c.code, function (a) { if (SP !== sp) return; var prev = sp.msgs; sp.msgs = a; sp.err = null;
        if (prev && sp.sub !== 'fil') { var nw = a.filter(function (m) { return m.uid !== me.uid && !prev.some(function (p) { return p.id === m.id; }); }); if (nw.length) toast('💬 ' + (nw[nw.length - 1].name || '') + ' : ' + String(nw[nw.length - 1].text || '').slice(0, 60)); }
        badges(); if (sp.sub === 'fil') paintFeed(); }, fail));
      SP.unsub.push(API.pins(c.code, function (a) { if (SP !== sp) return; sp.pins = a; if (sp.sub === 'fil') paintPins(); }));
      SP.unsub.push(API.membersWatch(c.code, function (a) { if (SP !== sp) return; sp.members = a; head(); if (sp.sub === 'membres') paint(); }, function () {}));
      if (window.BrioSalle) SP.unsub.push(BrioSalle.watch(c.code, function (a) { if (SP !== sp) return;
        var was = sp.salle && sp.salle.length, inC = BrioSalle.active() && BrioSalle.code() === c.code;
        if (sp.salleSeen && !was && a.length && !inC && a.some(function (p) { return p.uid !== me.uid; })) { ring(true); toast('📞 ' + (a[0].name || 'Quelqu’un') + ' a ouvert la salle vocale'); }
        sp.salleSeen = true; sp.salle = a; head(); if (sp.sub === 'salle') paintSalle(); if (sp.sub === 'membres') paint(); }));
      if (window.BrioSalle && role !== 'prof') SP.unsub.push(BrioSalle.watch(c.code, function (a) { if (SP !== sp) return; sp.etude = a; if (sp.sub === 'salle') paintSalle(); }, 'etude'));
      if (role === 'prof') SP.unsub.push(API.privList(c.code, function (a) { if (SP !== sp) return; sp.privList = a; badges(); if (sp.sub === 'prive' && !sp.view) paint(); }, function () {}));
      else SP.unsub.push(API.privMeta(c.code, me.uid, function (d) { if (SP !== sp) return; sp.privMeta = d; badges(); }));
      SP.unsub.push(API.devoirs(c.code, function (a) { if (SP !== sp) return; sp.devoirs = a; myRendus(); badges(); if (sp.sub === 'devoirs' && !sp.view) paint(); }, function (e) { if (SP === sp) { sp.devErr = e; if (sp.sub === 'devoirs' && !sp.view) paint(); } }));
      SP.tick = setInterval(function () { if (SP !== sp) return; head(); if (sp.sub === 'salle') { paintTimer(); var rt = host.querySelector('[data-rect]'); if (rt && window.BrioRec && BrioRec.active()) rt.textContent = fmtT(BrioRec.elapsed()); } if (sp.sub === 'fil') quizTick(); }, 1000);
      go(sub || (q && role === 'eleve' ? 'fil' : ls('brio_cls_sub', 'fil')));
    }
    /* ---------- notifications : cloche, panneau, invitation ---------- */
    function bellState() { var b = host.querySelector('[data-bell]'); if (!b) return; var on = NOTIF.on(); b.textContent = on ? '🔔' : '🔕'; b.classList.toggle('off', !on); b.title = on ? 'Notifications activées' : 'Activer les notifications'; }
    function nErr(e) { var k = e && e.code; toast(k === 'refus' ? 'Notifications refusées : autorise-les dans les réglages du navigateur (🔒 à gauche de l’adresse).' : k === 'support' ? 'Ce navigateur ne gère pas les notifications (sur iPhone : ajoute Brio à l’écran d’accueil).' : k === 'non_configure' ? 'Les notifications sont momentanément indisponibles.' : 'Notifications indisponibles pour le moment.'); }
    function notifPanel(P, c) {
      var ios = /iPhone|iPad/.test(navigator.userAgent) && !(window.navigator.standalone || matchMedia('(display-mode: standalone)').matches);
      var appTip = /Android/i.test(navigator.userAgent) && ls('brio_isapp', null) !== 1 && ls('brio_isapp', null) !== '1' ? '<p style="margin-top:10px">📲 <a href="appli.html"><b>Installe l’appli Android Brio</b></a> pour une vraie sonnerie Brio, même écran éteint.</p>' : '';
      if (!NOTIF.supported()) { P.innerHTML = '<p>' + (ios ? '📱 Sur iPhone, les notifications marchent quand Brio est <b>installé</b> : touche <b>Partager</b> → <b>Sur l’écran d’accueil</b>, puis ouvre Brio depuis l’icône.' : 'Ce navigateur ne gère pas les notifications. Essaie Chrome, Edge ou Firefox.') + '</p>'; return; }
      if (NOTIF.perm() === 'denied') { P.innerHTML = '<p>🔕 Les notifications sont <b>bloquées</b> pour Brio. Clique sur 🔒 à gauche de l’adresse → Notifications → Autoriser, puis recharge la page.</p>'; return; }
      if (!NOTIF.on()) { P.innerHTML = '<p>Reçois une notification pour chaque message de la classe, les devoirs, les quiz, et une <b>sonnerie + vibration</b> quand un appel commence — même Brio fermé.</p><button type="button" class="go" data-non>🔔 Activer les notifications</button>' + appTip;
        P.querySelector('[data-non]').addEventListener('click', function () { this.disabled = true; NOTIF.enable().then(function () { toast('🔔 Notifications activées pour tes classes.'); bellState(); notifPanel(P, c); var t = host.querySelector('[data-ntip]'); if (t) t.innerHTML = ''; }).catch(function (e) { nErr(e); notifPanel(P, c); }); }); return; }
      P.innerHTML = '<p><b>🔔 Notifications activées</b> sur cet appareil.</p><label><input type="checkbox" data-nm="msg"> 💬 Messages, devoirs, quiz, annonces</label><label><input type="checkbox" data-nm="appel"> 📞 Appels de la salle (sonnerie + vibration)</label><div class="row"><button type="button" class="go" data-ntest>📞 Tester la sonnerie</button><button type="button" data-noff>Désactiver ici</button></div><div class="bcl-ntest" data-ntout hidden></div><details class="bcl-diag2" data-ndiag><summary>🔧 Diagnostic des notifications</summary><div data-ndg><p class="s">Analyse…</p></div></details>' + appTip;
      NOTIF.prefs(c.code).then(function (d) { var m = (d && d.mute) || {}; P.querySelectorAll('[data-nm]').forEach(function (i) { i.checked = !m[i.getAttribute('data-nm')]; }); });
      P.querySelectorAll('[data-nm]').forEach(function (i) { i.addEventListener('change', function () { NOTIF.mute(c.code, i.getAttribute('data-nm'), !i.checked).then(function () { toast(i.checked ? 'Activé.' : 'Coupé pour cette classe.'); }).catch(function (e) { toast(errMsg(e)); }); }); });
      P.querySelector('[data-ntest]').addEventListener('click', function () { runTest(P, c); });
      var dg = P.querySelector('[data-ndiag]'); dg.addEventListener('toggle', function () { if (dg.open) diag(P.querySelector('[data-ndg]'), c); });
      P.querySelector('[data-noff]').addEventListener('click', function () { NOTIF.disable().then(function () { toast('🔕 Notifications désactivées sur cet appareil.'); bellState(); notifPanel(P, c); }); });
    }
    /* test réel : le serveur envoie un « appel » à CET appareil dans 8 s → on verrouille le téléphone et on écoute */
    function runTest(P, c, D) {
      var O = P.querySelector('[data-ntout]'), b = P.querySelector('[data-ntest]'); D = D || 0; b.disabled = true; O.hidden = false; O.innerHTML = '<p>⏳ Envoi du test…</p>';
      var t0 = Date.now();
      NOTIF.test(c.code, c.name, D).then(function (r) {
        if (!r || !r.ok) { O.innerHTML = '<p>❌ ' + (r && r.error === 'pas_abonne' ? 'Cet appareil n’est pas encore enregistré pour cette classe. Touche « Désactiver ici » puis réactive les notifications.' : 'Le serveur n’a pas pu envoyer le test (' + esc((r && r.error) || '?') + ').') + '</p>'; b.disabled = false; return; }
        var lines = (r.detail || []).map(function (x) { var ok = x.st >= 200 && x.st < 300, who = x.via === 'app' ? 'l’appli Brio (envoi direct)' : 'le navigateur';
          return '<li class="' + (ok ? 'ok' : 'ko') + '">' + (ok ? '✅ Envoyé à ' + who + ' — Google a accepté' : '❌ Échec vers ' + who + ' : ' + (x.st === 404 || x.st === 410 ? 'abonnement expiré (désactive puis réactive)' : x.st === 403 ? 'clé refusée (désactive puis réactive)' : x.st === 401 ? 'compte Firebase du serveur mal configuré' : 'code ' + x.st + (x.err ? ' · ' + esc(x.err) : ''))) + '</li>'; }).join('');
        var viaApp = (r.detail || []).some(function (x) { return x.via === 'app' && x.st >= 200 && x.st < 300; });
        var head = D ? '<p class="big">📴 <b>Verrouille ton téléphone maintenant.</b> Le test part dans ' + D + ' s.</p>' : '<p>📞 Test envoyé.</p>';
        O.innerHTML = head + (lines ? '<ul class="bcl-dg">' + lines + '</ul>' : '') + '<p data-rcv>' + (viaApp ? 'Ton téléphone doit sonner maintenant (sonnerie Brio).' : '⏳ En attente de réception par cet appareil…') + '</p><div class="row"><button type="button" class="go" data-ty>Ça a sonné 🎉</button><button type="button" data-tn>Rien entendu</button></div>'
          + (D ? '' : '<p style="margin-top:8px"><a href="#" data-tlock>📴 Refaire le test écran verrouillé (dans 8 s)</a></p>');
        b.disabled = false;
        var n = 0, iv = setInterval(function () { if (++n > 30 || !O.isConnected) { clearInterval(iv); var e = O.querySelector('[data-rcv]'); if (e && !viaApp && /attente/.test(e.textContent)) e.innerHTML = '❌ Le serveur a envoyé, mais <b>ce téléphone n’a rien reçu</b> en 15 s (problème de réception du navigateur).' + (NOTIF.isApp() && !NOTIF.fcm() ? ' Mets à jour l’appli Brio : la nouvelle version reçoit les appels directement.' : ''); return; }
          lastPush().then(function (lp) { if (lp && lp.t >= t0 - 1000) { clearInterval(iv); var e = O.querySelector('[data-rcv]'); if (e) e.innerHTML = '✅ Bien reçu par cet appareil.'; } }); }, 500);
        O.querySelector('[data-ty]').onclick = function () { clearInterval(iv); O.innerHTML = '<p>✅ Parfait : les appels de la classe sonneront sur cet appareil.</p>'; };
        O.querySelector('[data-tn]').onclick = function () { clearInterval(iv); var d = P.querySelector('[data-ndiag]'); d.open = true; diag(P.querySelector('[data-ndg]'), c); };
        var tl = O.querySelector('[data-tlock]'); if (tl) tl.onclick = function (e) { e.preventDefault(); clearInterval(iv); runTest(P, c, 8); };
      }).catch(function (e) { O.innerHTML = '<p>❌ ' + esc(errMsg(e)) + '</p>'; b.disabled = false; });
    }
    function lastPush() { return (window.caches ? caches.open('brio-meta').then(function (cc) { return cc.match('lastPush'); }).then(function (r) { return r ? r.text() : null; }) : Promise.resolve(null)).then(function (t) { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } }).catch(function () { return null; }); }
    function diag(box, c) {
      var ua = navigator.userAgent, android = /Android/i.test(ua), app = NOTIF.isApp(), sam = /SamsungBrowser/i.test(ua), chrome = /Chrome\/(\d+)/.exec(ua), rows = [];
      function row(ok, t, fix) { rows.push('<li class="' + (ok === true ? 'ok' : ok === false ? 'ko' : 'mid') + '"><b>' + (ok === true ? '✅' : ok === false ? '❌' : 'ℹ️') + ' ' + t + '</b>' + (fix && ok !== true ? '<span>' + fix + '</span>' : '') + '</li>'); }
      box.innerHTML = '<p class="s">Analyse…</p>';
      var swP = ('serviceWorker' in navigator) ? navigator.serviceWorker.getRegistration().catch(function () { return null; }) : Promise.resolve(null);
      var chk = fetch('/api/push?check=1', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; });
      Promise.all([swP, lastPush(), NOTIF.prefs(c.code), NOTIF.appDoc(c.code), chk]).then(function (a) {
        var reg = a[0], lp = a[1], doc = a[2], ep = NOTIF.ep(), ad = a[3], ck = a[4];
        if (ck) {
          row(ck.vapid !== false, ck.vapid !== false ? 'Clés de notification du serveur valides' : 'Clés de notification du serveur INVALIDES', 'La clé privée (VAPID_PRIVATE) ne correspond pas à la clé publique (VAPID_PUBLIC). Régénère les DEUX clés avec <a href="cles-notifications.html">cles-notifications.html</a>, remplace les deux secrets dans Cloudflare puis redéploie.' + (ck.err ? ' <small>(' + esc(ck.err) + ')</small>' : ''));
          if (app || ck.fcmSet) row(ck.fcm === true, ck.fcm ? 'Envoi direct vers l’appli configuré sur le serveur' : ck.fcmSet ? 'Envoi direct vers l’appli : compte de service refusé' : 'Envoi direct vers l’appli : non configuré sur le serveur', ck.fcmSet ? 'Vérifie le secret FCM_SERVICE_ACCOUNT (contenu complet du fichier « firebase-adminsdk… .json »).' + (ck.fcmErr ? ' <small>(' + esc(ck.fcmErr) + ')</small>' : '') : 'Ajoute le secret FCM_SERVICE_ACCOUNT dans Cloudflare puis redéploie.');
        }
        var lien = 'intent://fcm?back=' + encodeURIComponent(location.href.split('#')[0]) + '#Intent;scheme=brio;package=com.brio.bac;end';
        if (app) row(!!(NOTIF.fcm() && ad), NOTIF.fcm() ? (ad ? 'Réception directe de l’appli (sonnerie fiable)' : 'Réception directe : pas encore enregistrée') : 'Réception directe de l’appli : pas encore activée', NOTIF.fcm() ? 'Touche « Désactiver ici » puis réactive les notifications.' : '<a href="' + lien + '" class="bcl-fcmgo">🔗 Activer la réception directe</a> (l’appli transmet son adresse puis revient ici).' + (ls('brio_fcm_err', null) ? ' L’appli n’a pas pu obtenir son adresse : vérifie Internet et les « Services Google Play ».' : '') + ' Si rien ne se passe, mets à jour l’appli sur <a href="appli.html">appli.html</a>.');
        if (android) row(app ? true : null, app ? 'Appli Android Brio' : 'Navigateur Android (pas l’appli Brio)', 'Pour la sonnerie Brio même écran éteint, installe l’appli : <a href="appli.html">appli.html</a>.');
        if (android) row(sam ? false : !!chrome, sam ? 'Moteur : Samsung Internet' : chrome ? 'Moteur : Chrome ' + chrome[1] : 'Moteur inconnu', 'Installe ou mets à jour <b>Google Chrome</b> (Play Store) : l’appli Brio l’utilise pour recevoir les notifications.');
        row(NOTIF.perm() === 'granted', 'Autorisation des notifications : ' + NOTIF.perm(), app ? 'Paramètres → Applis → Brio → Notifications → Autoriser.' : 'Autorise les notifications pour ce site (🔒 à gauche de l’adresse).');
        row(!!(reg && reg.active), 'Service de notifications de Brio actif', 'Recharge la page une fois, avec Internet.');
        row(!!ep, 'Abonnement de cet appareil' + (ep ? ' (' + esc(ep.split('/')[2] || '') + ')' : ''), 'Touche « Désactiver ici » puis réactive les notifications.');
        row(!!(doc && doc.endpoint === ep), 'Appareil enregistré dans la classe « ' + esc(c.name) + ' »', 'Touche « Désactiver ici » puis réactive les notifications.');
        if (doc && doc.mute && doc.mute.appel) row(false, 'Les appels sont coupés pour cette classe', 'Coche « 📞 Appels de la salle » ci-dessus.');
        row(lp ? true : null, lp ? 'Dernière notification reçue : ' + esc(ago(lp.t)) + ' (' + esc(lp.k || '') + ')' : 'Aucune notification reçue pour l’instant sur cet appareil', 'Fais le « Test de sonnerie » ci-dessus.');
        if (app) rows.push('<li class="mid"><b>🔊 Tester le son de l’appli sans Internet</b><span><a href="intent://test-sonnerie#Intent;scheme=brio;package=com.brio.bac;end">Faire sonner maintenant</a> · <a href="intent://reglages#Intent;scheme=brio;package=com.brio.bac;end">Réglages des notifications de Brio</a> (vérifie que « Appels de la classe » est autorisé avec le son).</span></li>');
        rows.push('<li class="mid"><b>📵 À vérifier aussi</b><span>Mode « Ne pas déranger » désactivé, volume de la sonnerie monté, et pour Brio : Paramètres → Applis → Brio → Batterie → « Non restreinte ».</span></li>');
        box.innerHTML = '<ul class="bcl-dg">' + rows.join('') + '</ul>';
      });
    }
    function notifTip(c) { var T = host.querySelector('[data-ntip]'); if (!T || NOTIF.on() || !NOTIF.supported() || NOTIF.perm() === 'denied') return;
      if (NOTIF.perm() === 'granted' && ls('brio_cls_notif', {}).on === false) return;
      if (ls('brio_nmod_x', 0) < Date.now()) { ss('brio_nmod_x', Date.now() + 3 * 86400e3); var M = document.createElement('div'); M.className = 'bcl-nmod';
        M.innerHTML = '<div class="card"><div class="bell">🔔</div><h3>Active la sonnerie de ta classe</h3><p>Ton téléphone sonnera et vibrera quand un <b>appel</b> commence, et tu recevras les <b>messages</b>, <b>devoirs</b> et <b>quiz</b> — même Brio fermé.</p><button type="button" class="go" data-m1>Activer la sonnerie</button><button type="button" data-m0>Plus tard</button></div>';
        document.body.appendChild(M); M.querySelector('[data-m1]').addEventListener('click', function () { NOTIF.enable().then(function () { bellState(); toast('🔔 Sonnerie activée pour tes classes.'); T.innerHTML = ''; }).catch(function (e) { nErr(e); }).then(function () { M.remove(); }); });
        M.querySelector('[data-m0]').addEventListener('click', function () { M.remove(); }); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); }); }
      if (ls('brio_ntip_x', 0) > Date.now()) return;
      T.innerHTML = '<div class="bcl-ntip"><span>🔔 Active les notifications pour ne rater <b>ni les messages ni les appels</b> de la classe.</span><button type="button" class="go" data-nt1>Activer</button><button type="button" data-nt0 aria-label="Plus tard">✕</button></div>';
      T.querySelector('[data-nt1]').addEventListener('click', function () { NOTIF.enable().then(function () { T.innerHTML = ''; bellState(); toast('🔔 Notifications activées.'); }).catch(function (e) { nErr(e); }); });
      T.querySelector('[data-nt0]').addEventListener('click', function () { ss('brio_ntip_x', Date.now() + 7 * 86400e3); T.innerHTML = ''; }); }
    window.__bclOnPush = function (p) { if (!SP || SP.c.code !== p.c) return false;
      if (p.k === 'test') { toast('📞 Test reçu !'); return true; }
      if (p.k === 'appel' && !(window.BrioSalle && BrioSalle.active())) { if (!NOTIF.isApp()) ring(true); toast(p.b); }
      return true; };
    function go(sub, opt) {
      if (!SP) return; (SP.subUn || []).forEach(function (u) { try { u(); } catch (e) {} }); SP.subUn = []; SP.sub = sub; SP.view = opt || null; ss('brio_cls_sub', sub);
      host.querySelectorAll('.bcl-sub [data-s]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === sub); });
      var B = host.querySelector('[data-body]'); B.innerHTML = ''; SP.body = B;
      if (sub === 'fil') buildFeed(B); else if (sub === 'devoirs') buildDevoirs(B); else if (sub === 'videos') buildVideos(B, opt); else if (sub === 'salle') buildSalle(B); else paint();
      badges(); callBar();
    }
    function paint() { if (!SP) return; var B = SP.body; if (!B) return;
      if (SP.sub === 'fil') { paintFeed(); return; }
      if (SP.sub === 'membres') B.innerHTML = membersHtml(), bindMembers(B);
      else if (SP.sub === 'devoirs') { if (!SP.view) buildDevoirs(B); }
      else if (SP.sub === 'prive') buildPrive(B); }
    function online() { var now = Date.now(), n = SP.members.filter(function (m) { return now - (m.seen || 0) < ONLINE; }).length; if (now - (SP.cls.ownerSeen || 0) < ONLINE) n++; return n; }
    function head() { if (!SP) return; nextPaint(); var on = host.querySelector('[data-on]'); if (on) { var n = online(); on.hidden = n < 1; on.querySelector('span').textContent = n + ' en ligne'; }
      var L = host.querySelector('[data-live]'); if (!L) return; var ppl = SP.salle || [], inMine = window.BrioSalle && BrioSalle.active() && BrioSalle.code() === SP.c.code;
      if (!ppl.length || inMine || SP.sub === 'salle') { if (L.innerHTML) L.innerHTML = ''; return; }
      var html = '<div class="bcl-live"><span class="ppl">' + ppl.slice(0, 4).map(function (p) { return av(p.name, p.uid, 'sm'); }).join('') + '</span><span class="tx">🎙️ Salle vocale en cours<small>' + esc(ppl.map(function (p) { return p.name; }).slice(0, 3).join(', ')) + (ppl.length > 3 ? ' +' + (ppl.length - 3) : '') + '</small></span><button type="button" data-golive>Rejoindre</button></div>';
      if (L.getAttribute('data-h') !== html) { L.innerHTML = html; L.setAttribute('data-h', html); L.querySelector('[data-golive]').addEventListener('click', function () { go('salle'); }); } }
    function badges() { if (!SP) return; var code = SP.c.code, me = SP.me.uid;
      var nf = (SP.msgs || []).filter(function (m) { return m.uid !== me && m.t > lastRead(code, 'fil'); }).length; if (SP.sub === 'fil') { nf = 0; if (SP.msgs && SP.msgs.length) markRead(code, 'fil', SP.msgs[SP.msgs.length - 1].t); }
      var np = 0; if (SP.role === 'prof') np = SP.privList.filter(function (t) { return t.by !== me && t.t > lastRead(code, 'p_' + t.uid); }).length; else if (SP.privMeta && SP.privMeta.by !== me && SP.privMeta.t > lastRead(code, 'p_' + me)) np = 1;
      if (SP.sub === 'prive' && SP.role !== 'prof') np = 0;
      var nd = 0; if (SP.role !== 'prof' && SP.devoirs && SP.myR) nd = SP.devoirs.filter(function (d) { return SP.myR[d.id] === false && !(d.due && d.due < Date.now() - 7 * 86400e3); }).length;
      set('fil', nf); set('prive', np); set('devoirs', nd);
      function set(k, n) { var e = host.querySelector('[data-b="' + k + '"]'); if (e) e.innerHTML = n ? '<span class="bcl-badge">' + (n > 29 ? '30+' : n) + '</span>' : ''; } }

    /* ---------------- FIL ---------------- */
    function buildFeed(B) {
      var prof = SP.role === 'prof', kinds = prof ? [['msg', '💬 Message'], ['annonce', '📌 Annonce'], ['sondage', '📊 Sondage'], ['quiz', '🎯 Quiz chrono']] : [['msg', '💬 Message'], ['question', '❓ Question au prof']];
      B.innerHTML = '<div class="bcl-pins" data-pins></div><div class="bcl-feed" data-feed><p class="s">Chargement…</p></div>'
        + '<div class="bcl-comp"><div class="bcl-replying" data-rep hidden></div><div class="kinds">' + kinds.map(function (k, i) { return '<button type="button" data-k="' + k[0] + '"' + (i ? '' : ' class="on"') + '>' + k[1] + '</button>'; }).join('') + '</div>'
        + '<div class="bcl-popts" data-popts hidden>' + ['A', 'B', 'C (facultatif)', 'D (facultatif)'].map(function (l, i) { return '<label class="po"><input type="radio" name="qok" value="' + i + '"' + (i ? '' : ' checked') + ' title="Bonne réponse"><input type="text" maxlength="60" placeholder="Réponse ' + l + '"></label>'; }).join('')
          + '<div class="qd">⏱ Durée <select data-qdur><option value="20">20 s</option><option value="30" selected>30 s</option><option value="45">45 s</option><option value="60">60 s</option><option value="90">90 s</option></select><small>Coche la bonne réponse. Elle reste secrète jusqu’à la fin du chrono.</small></div></div>'
        + (prof ? '' : '<label class="bcl-anon" data-anon hidden><input type="checkbox"> 🙈 Anonyme pour la classe <small>(seul ton prof voit ton nom)</small></label>')
        + '<div class="in"><textarea rows="1" maxlength="1000" placeholder="Écris à ta classe… (formules : $x^2$)"></textarea><button class="bcl-send" type="button" title="Envoyer" disabled>➤</button></div></div>';
      var ta = B.querySelector('textarea'), send = B.querySelector('.bcl-send'), kind = 'msg', last = 0;
      var PO = B.querySelector('[data-popts]');
      B.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { kind = b.getAttribute('data-k'); B.querySelectorAll('[data-k]').forEach(function (x) { x.classList.toggle('on', x === b); }); PO.hidden = kind !== 'sondage' && kind !== 'quiz'; PO.classList.toggle('quiz', kind === 'quiz'); var AN = B.querySelector('[data-anon]'); if (AN) AN.hidden = kind !== 'question';
        ta.placeholder = kind === 'quiz' ? 'La question du quiz (ex. Dérivée de x² ?)' : kind === 'sondage' ? 'La question du sondage (ex. Qui a compris la dérivée ?)' : kind === 'annonce' ? 'Ton annonce (épinglée en haut du fil)…' : kind === 'question' ? 'Ta question au prof (visible par la classe)…' : 'Écris à ta classe… (formules : $x^2$)'; ta.focus(); }); });
      var grow = function () { ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight) + 'px'; send.disabled = !ta.value.trim(); };
      ta.addEventListener('input', grow);
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doSend(); } });
      send.addEventListener('click', doSend);
      function doSend() { var t = ta.value.trim(); if (!t || !SP) return; if (Date.now() - last < 1500) { toast('Doucement 🙂'); return; } last = Date.now();
        var m = { kind: kind, text: t }; if (SP.reply) m.re = SP.reply;
        var okIdx = 0;
        if (kind === 'sondage' || kind === 'quiz') { var rows = [].map.call(PO.querySelectorAll('.po'), function (r) { return { t: r.querySelector('input[type=text]').value.trim(), ok: r.querySelector('input[type=radio]').checked }; }).filter(function (r) { return r.t; });
          m.opts = rows.map(function (r) { return r.t; }); if (m.opts.length < 2) { toast('Écris au moins 2 réponses.'); return; }
          if (kind === 'quiz') { okIdx = rows.map(function (r) { return r.ok; }).indexOf(true); if (okIdx < 0) { toast('Coche la bonne réponse.'); return; } m.dur = +B.querySelector('[data-qdur]').value; } }
        var AN = B.querySelector('[data-anon] input'); if (kind === 'question' && AN && AN.checked) m.anon = true;
        send.disabled = true;
        API.post(SP.c.code, m, prof).then(function (ref) { if (kind === 'quiz' && ref && ref.id) { var qa = ls('brio_quiz_ans', {}); qa[ref.id] = okIdx; ss('brio_quiz_ans', qa); }
          ta.value = ''; grow(); setReply(null); if (AN) AN.checked = false; if (kind === 'annonce' || kind === 'sondage' || kind === 'quiz') { PO.querySelectorAll('input[type=text]').forEach(function (i) { i.value = ''; }); B.querySelector('[data-k="msg"]').click(); } }).catch(function (e) { toast(errMsg(e)); send.disabled = false; }); }
      paintPins(); paintFeed(true);
    }
    /* ---------------- QUIZ CHRONO (style « quiz en direct ») ---------------- */
    function vOf(v) { return v == null ? null : typeof v === 'object' ? v : { i: +v, ms: 0 }; }
    function qPts(v, m) { v = vOf(v); if (!v || m.ans == null || +v.i !== +m.ans) return 0; return 100 + Math.max(0, Math.min(50, Math.round(50 * (1 - (v.ms || 0) / ((m.dur || 30) * 1000))))); }
    function nameOf(uid) { if (!SP) return 'Élève'; if (SP.cls && SP.cls.owner === uid) return SP.cls.ownerName || 'Prof'; var m = SP.members.filter(function (x) { return x.uid === uid; })[0]; return m ? m.name || 'Élève' : (uid === SP.me.uid ? myName() : 'Élève'); }
    function qState(m) { SP.qseen = SP.qseen || {}; var now = Date.now(), st = SP.qseen[m.id];
      if (!st) { st = SP.role === 'prof' && m.uid === SP.me.uid ? m.t : (Math.abs(now - m.t) < 90000 ? Math.min(now, m.t) : now); SP.qseen[m.id] = st; }
      return { start: st, left: (m.dur || 30) * 1000 - (now - st) }; }
    function quizHtml(m, me, prof) {
      var v = m.votes || {}, keys = Object.keys(v), mine = vOf(v[me]), st = qState(m), L = String.fromCharCode, dur = (m.dur || 30) * 1000;
      var cnt = (m.opts || []).map(function () { return 0; }); keys.forEach(function (k) { var x = vOf(v[k]); if (cnt[x.i] != null) cnt[x.i]++; });
      if (!m.closed) {
        var left = Math.max(0, st.left), pc = Math.round(left / dur * 100), known = ls('brio_quiz_ans', {})[m.id];
        var head = '<div class="qtop"><div class="qbar"><i data-qbar="' + m.id + '" style="width:' + pc + '%"></i></div><span class="qt" data-qt="' + m.id + '">' + (left > 0 ? Math.ceil(left / 1000) + ' s' : '⏱ terminé') + '</span></div>';
        var opts = (m.opts || []).map(function (o, i) { return '<button type="button" class="opt' + (mine && mine.i === i ? ' mine' : '') + '"' + (prof || mine || left <= 0 ? ' disabled' : ' data-qv="' + m.id + ':' + i + '"') + '><span class="l">' + L(65 + i) + '</span><span class="t">' + esc(o) + '</span>' + (prof ? '<b>' + cnt[i] + '</b>' : '') + '</button>'; }).join('');
        var foot = prof ? '<div class="pf">' + keys.length + ' réponse' + (keys.length > 1 ? 's' : '') + ' · ' + (known != null ? 'révélation automatique à la fin du chrono <button type="button" class="bcl-mini" data-qrev="' + m.id + ':' + known + '">Révéler maintenant</button>' : 'Révéler la bonne réponse : ' + (m.opts || []).map(function (o, i) { return '<button type="button" class="bcl-mini" data-qrev="' + m.id + ':' + i + '">' + L(65 + i) + '</button>'; }).join(' ')) + '</div>'
          : '<div class="pf">' + (mine ? '✓ Réponse ' + L(65 + mine.i) + ' envoyée en ' + (mine.ms / 1000).toFixed(1) + ' s — résultat à la fin du chrono' : left > 0 ? 'Réponds vite : plus tu es rapide, plus tu gagnes de points !' : 'Temps écoulé : en attente de la correction…') + '</div>';
        return '<div class="bcl-quiz bcl-poll" data-quiz="' + m.id + '">' + head + opts + foot + '</div>';
      }
      var tot = keys.length || 1, mp = qPts(v[me], m);
      var top = keys.map(function (k) { return { uid: k, p: qPts(v[k], m), ms: vOf(v[k]).ms }; }).filter(function (x) { return x.p > 0; }).sort(function (a, b) { return b.p - a.p || a.ms - b.ms; }).slice(0, 3);
      return '<div class="bcl-quiz bcl-poll closed">' + (m.opts || []).map(function (o, i) { var p = Math.round(cnt[i] / tot * 100); return '<button type="button" class="opt' + (i === +m.ans ? ' ok' : mine && mine.i === i ? ' ko' : '') + '" disabled><i style="width:' + p + '%"></i><span class="l">' + (i === +m.ans ? '✓' : L(65 + i)) + '</span><span class="t">' + esc(o) + '</span><b>' + cnt[i] + '</b></button>'; }).join('')
        + (!prof ? '<div class="qres ' + (mp ? 'win' : 'lose') + '">' + (mine ? (mp ? '✅ Bonne réponse ! <b>+' + mp + ' pts</b> (en ' + (mine.ms / 1000).toFixed(1) + ' s)' : '❌ Raté : la bonne réponse était ' + L(65 + +m.ans) + '.') : 'Tu n’as pas répondu à temps.') + '</div>' : '')
        + (top.length ? '<div class="qtop3">' + top.map(function (x, k) { return '<span>' + ['🥇', '🥈', '🥉'][k] + ' ' + esc(nameOf(x.uid)) + ' <small>' + x.p + ' pts</small></span>'; }).join('') + '</div>' : '')
        + '<div class="pf">' + keys.length + ' réponse' + (keys.length > 1 ? 's' : '') + ' · ' + cnt[+m.ans] + ' juste' + (cnt[+m.ans] > 1 ? 's' : '') + '</div></div>';
    }
    function quizTick() {
      if (!SP || !SP.msgs) return; var need = false, prof = SP.role === 'prof', known = prof ? ls('brio_quiz_ans', {}) : null; SP.qdone = SP.qdone || {}; SP.qrev = SP.qrev || {};
      SP.msgs.forEach(function (m) { if (m.kind !== 'quiz' || m.closed) return; var st = qState(m), left = Math.max(0, st.left), dur = (m.dur || 30) * 1000;
        var t = host.querySelector('[data-qt="' + m.id + '"]'), b = host.querySelector('[data-qbar="' + m.id + '"]');
        if (t) t.textContent = left > 0 ? Math.ceil(left / 1000) + ' s' : '⏱ terminé'; if (b) { b.style.width = Math.round(left / dur * 100) + '%'; b.classList.toggle('hot', left < 6000); }
        if (left <= 0 && !SP.qdone[m.id]) { SP.qdone[m.id] = 1; need = true; }
        if (prof && m.uid === SP.me.uid && st.left <= -1500 && known && known[m.id] != null && !SP.qrev[m.id]) { SP.qrev[m.id] = 1; API.msgUpd(SP.c.code, m.id, { closed: true, ans: known[m.id] }).catch(function () { SP.qrev[m.id] = 0; }); } });
      if (need) paintFeed(); }
    function quizBoard() {
      var tot = {}, ok = {}, n = 0; (SP.msgs || []).forEach(function (m) { if (m.kind !== 'quiz' || !m.closed || m.ans == null) return; n++; Object.keys(m.votes || {}).forEach(function (u) { var p = qPts(m.votes[u], m); tot[u] = (tot[u] || 0) + p; ok[u] = (ok[u] || 0) + (p ? 1 : 0); }); });
      var rows = Object.keys(tot).map(function (u) { return { uid: u, p: tot[u], ok: ok[u] }; }).sort(function (a, b) { return b.p - a.p; });
      if (!n) return '<div class="bcl-board"><h3>🏆 Classement des quiz</h3><p class="s">Pas encore de quiz terminé. ' + (SP.role === 'prof' ? 'Lance un « 🎯 Quiz chrono » depuis le fil !' : 'Ton prof peut lancer des quiz chrono dans le fil.') + '</p></div>';
      var pod = rows.slice(0, 3), rest = rows.slice(3, 12);
      return '<div class="bcl-board"><h3>🏆 Classement des quiz <small>' + n + ' quiz</small></h3><div class="podium">' + [1, 0, 2].map(function (k) { var r = pod[k]; if (!r) return '<div class="pd e"></div>'; return '<div class="pd p' + (k + 1) + (r.uid === SP.me.uid ? ' me' : '') + '"><span class="md">' + ['🥇', '🥈', '🥉'][k] + '</span>' + av(nameOf(r.uid), r.uid) + '<b>' + esc(nameOf(r.uid)) + '</b><small>' + r.p + ' pts · ' + r.ok + '/' + n + '</small><i></i></div>'; }).join('') + '</div>'
        + (rest.length ? '<ol class="rest" start="4">' + rest.map(function (r) { return '<li' + (r.uid === SP.me.uid ? ' class="me"' : '') + '><span>' + esc(nameOf(r.uid)) + '</span><b>' + r.p + ' pts</b></li>'; }).join('') + '</ol>' : '') + '</div>';
    }
    /* ---------------- PROCHAINE SÉANCE ---------------- */
    function icsOf(n, cname) { var f = function (t) { return new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); };
      return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Brio//Classe//FR', 'BEGIN:VEVENT', 'UID:' + n.t + '@brio', 'DTSTAMP:' + f(Date.now()), 'DTSTART:' + f(n.t), 'DTEND:' + f(n.t + (n.dur || 60) * 60000), 'SUMMARY:' + ('Séance Brio — ' + cname + (n.title ? ' : ' + n.title : '')).replace(/[,;]/g, ' '), 'DESCRIPTION:Salle vocale de la classe sur Brio', 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Séance Brio', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); }
    function nextPaint() {
      var N = host.querySelector('[data-next]'); if (!N || !SP) return; var n = SP.cls && SP.cls.next, prof = SP.role === 'prof', now = Date.now();
      if (N.querySelector('form')) return;
      var html;
      if (n && n.t && now < n.t + 2 * 3600e3) { var d = n.t - now, live = d < 10 * 60e3, D = new Date(n.t);
        var cd = d <= 0 ? 'maintenant' : d < 3600e3 ? 'dans ' + Math.ceil(d / 60e3) + ' min' : d < 86400e3 ? 'dans ' + Math.floor(d / 3600e3) + ' h ' + Math.floor(d % 3600e3 / 60e3) + ' min' : 'dans ' + Math.floor(d / 86400e3) + ' j ' + Math.floor(d % 86400e3 / 3600e3) + ' h';
        html = '<div class="nx' + (live ? ' live' : '') + '"><span class="ic">' + (live ? '🔴' : '📅') + '</span><span class="tx"><b>' + (live ? 'Séance en direct' : 'Prochaine séance') + ' · ' + esc(cd) + '</b><small>' + esc(D.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + D.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + (n.title ? ' — ' + n.title : '')) + '</small></span>'
          + (live ? '<button type="button" data-nxgo>🎙️ Rejoindre</button>' : '<button type="button" data-nxcal>＋ Agenda</button>') + (prof ? '<button type="button" class="ed" data-nxed title="Modifier">✎</button>' : '') + '</div>';
      } else html = prof ? '<button type="button" class="nxadd" data-nxed>📅 Planifier une séance en direct</button>' : '';
      if (N.getAttribute('data-h') === html) return; N.setAttribute('data-h', html); N.innerHTML = html;
      var g = N.querySelector('[data-nxgo]'); if (g) g.addEventListener('click', function () { go('salle'); });
      var cl = N.querySelector('[data-nxcal]'); if (cl) cl.addEventListener('click', function () { try { (window.agDownload || function (b, f) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f; document.body.appendChild(a); a.click(); a.remove(); })(new Blob([icsOf(n, SP.c.name)], { type: 'text/calendar' }), 'seance-brio.ics'); toast('📅 Ouvre le fichier pour l’ajouter à ton agenda.'); } catch (e) {} });
      var ed = N.querySelector('[data-nxed]'); if (ed) ed.addEventListener('click', function () {
        var t0 = n && n.t ? new Date(n.t) : (function () { var t = new Date(Date.now() + 86400e3); t.setHours(18, 0, 0, 0); return t; })();
        N.innerHTML = '<form class="nxf"><input type="datetime-local" required value="' + new Date(t0 - t0.getTimezoneOffset() * 60e3).toISOString().slice(0, 16) + '"><input maxlength="60" placeholder="Sujet (ex. Révision dérivées)" value="' + esc(n && n.title || '') + '"><button type="submit">Enregistrer</button>' + (n && n.t ? '<button type="button" data-nxdel>Supprimer</button>' : '') + '<button type="button" data-nxx>Annuler</button></form>';
        var F = N.querySelector('form'); F.addEventListener('submit', function (e) { e.preventDefault(); var t = new Date(F.querySelector('[type=datetime-local]').value).getTime(); if (!t) return; var ti = F.querySelectorAll('input')[1].value.trim();
          API.setClass(SP.c.code, { next: { t: t, title: ti, dur: 60 } }).then(function () { N.innerHTML = ''; N.removeAttribute('data-h'); toast('📅 Séance planifiée : les élèves la voient en haut de la classe.');
            API.post(SP.c.code, { kind: 'annonce', text: '📅 Séance en direct ' + new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + (ti ? ' : ' + ti : '') + ' — dans la salle vocale de la classe.' }, true).catch(function () {}); }).catch(function (e2) { toast(errMsg(e2)); }); });
        var dl = N.querySelector('[data-nxdel]'); if (dl) dl.addEventListener('click', function () { API.setClass(SP.c.code, { next: null }).then(function () { N.innerHTML = ''; N.removeAttribute('data-h'); }); });
        N.querySelector('[data-nxx]').addEventListener('click', function () { N.innerHTML = ''; N.removeAttribute('data-h'); nextPaint(); }); });
    }

    function pollHtml(m, me, prof) {
      var v = m.votes || {}, tot = 0, cnt = (m.opts || []).map(function () { return 0; }), mine = v[me];
      Object.keys(v).forEach(function (k) { var i = +v[k]; if (cnt[i] != null) { cnt[i]++; tot++; } });
      var show = prof || mine != null || m.closed;
      return '<div class="bcl-poll' + (m.closed ? ' closed' : '') + '">' + (m.opts || []).map(function (o, i) { var pc = tot ? Math.round(cnt[i] / tot * 100) : 0;
        return '<button type="button" class="opt' + (+mine === i && mine != null ? ' mine' : '') + '"' + (m.closed ? ' disabled' : ' data-vote="' + m.id + ':' + i + '"') + '>' + (show ? '<i style="width:' + pc + '%"></i>' : '') + '<span class="l">' + String.fromCharCode(65 + i) + '</span><span class="t">' + esc(o) + '</span>' + (show ? '<b>' + pc + ' %</b>' : '') + '</button>'; }).join('')
        + '<div class="pf">' + tot + ' vote' + (tot > 1 ? 's' : '') + (mine != null && !m.closed ? ' · tu peux changer ton vote' : '') + (prof ? ' · <button type="button" class="bcl-mini" data-pclose="' + m.id + '">' + (m.closed ? 'Rouvrir' : 'Clore le sondage') + '</button>' : '') + '</div></div>'; }
    function setReply(m) { if (!SP) return; SP.reply = m ? { id: m.id, name: m.name, text: m.text } : null; var R = host.querySelector('[data-rep]'); if (!R) return;
      if (!m) { R.hidden = true; R.innerHTML = ''; return; } R.hidden = false; R.innerHTML = '↩ Réponse à <b>' + esc(m.name) + '</b> : ' + esc(String(m.text).slice(0, 60)) + ' <button type="button">✕</button>'; R.querySelector('button').addEventListener('click', function () { setReply(null); }); var ta = host.querySelector('.bcl-comp textarea'); if (ta) ta.focus(); }
    function paintPins() { var P = host.querySelector('[data-pins]'); if (!P || !SP) return; var prof = SP.role === 'prof';
      P.innerHTML = SP.pins.map(function (m) { return '<div class="bcl-pin"><span>📌</span><div class="tx"><div>' + rich(m.text) + '</div><small>' + esc(m.name) + ' · ' + ago(m.t) + '</small></div>' + (prof ? '<button class="bcl-mini" type="button" data-unpin="' + m.id + '">Désépingler</button>' : '') + '</div>'; }).join('');
      P.querySelectorAll('[data-unpin]').forEach(function (b) { b.addEventListener('click', function () { API.msgUpd(SP.c.code, b.getAttribute('data-unpin'), { pin: false }).catch(function (e) { toast(errMsg(e)); }); }); }); mathify(P); }
    function paintFeed(first) {
      var F = host.querySelector('[data-feed]'); if (!F || !SP) return;
      if (SP.err) { F.innerHTML = '<p class="s">' + esc(errMsg(SP.err)) + '</p>'; return; }
      if (!SP.msgs) return;
      var me = SP.me.uid, prof = SP.role === 'prof', near = first || F.scrollHeight - F.scrollTop - F.clientHeight < 120, day = '';
      if (!SP.msgs.length) { F.innerHTML = '<p class="s" style="text-align:center;padding:20px 0">' + (prof ? 'Le fil est vide. Écris une annonce, une consigne ou une question à ta classe 👇' : 'Aucun message. Pose une question ou dis bonjour à ta classe 👋') + '</p>'; return; }
      F.innerHTML = SP.msgs.map(function (m) {
        var d = new Date(m.t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), sep = d !== day ? '<div class="bcl-day">' + esc(d) + '</div>' : ''; day = d;
        var tag = m.prof ? '<span class="bcl-tag">Prof</span>' : '', kt = m.kind === 'quiz' ? '<span class="bcl-tag q">🎯 Quiz' + (m.closed ? ' · terminé' : '') + '</span>' : m.kind === 'sondage' ? '<span class="bcl-tag">📊 Sondage' + (m.closed ? ' · clos' : '') + '</span>' : m.kind === 'annonce' ? '<span class="bcl-tag">📌 Annonce</span>' : m.kind === 'question' ? (m.done ? '<span class="bcl-tag ok">✓ Résolue</span>' : '<span class="bcl-tag q">❓ Question</span>') : '';
        var extra = m.kind === 'quiz' ? quizHtml(m, me, prof) : m.kind === 'sondage' ? pollHtml(m, me, prof) : m.kind === 'video' && m.vid ? '<button class="bcl-go" type="button" data-vid="' + esc(m.vid) + '">▶ Regarder</button>' : m.kind === 'appel' ? '<button class="bcl-go" type="button" data-sal>🎙️ Aller dans la salle</button>' : '';
        var acts = '<button type="button" data-rep="' + m.id + '">↩ Répondre</button>'
          + (prof && m.kind !== 'video' ? '<button type="button" data-pin="' + m.id + '">' + (m.pin ? 'Désépingler' : '📌 Épingler') + '</button>' : '')
          + (m.kind === 'question' && (prof || m.uid === me) ? '<button type="button" data-done="' + m.id + '">' + (m.done ? 'Rouvrir' : '✓ Résolue') + '</button>' : '')
          + (prof || m.uid === me ? '<button type="button" data-del="' + m.id + '">🗑 Supprimer</button>' : '');
        var nm = m.anon ? (prof ? (m.name || 'Élève') + ' · anonyme pour la classe' : m.uid === me ? 'Toi · anonyme' : 'Élève anonyme') : (m.name || 'Élève');
        return sep + '<div class="bcl-m k-' + esc(m.kind || 'msg') + '" data-id="' + m.id + '">' + (m.anon && !prof && m.uid !== me ? '<span class="bcl-av">?</span>' : av(m.name, m.uid)) + '<div class="bd"><div class="hd"><b>' + esc(nm) + '</b>' + tag + kt + '<time>' + ago(m.t) + '</time></div>'
          + (m.re ? '<div class="bcl-re">↩ ' + esc(m.re.name) + ' : ' + rich(m.re.text) + '</div>' : '') + '<div class="tx">' + rich(m.text) + '</div>' + extra + '<div class="act">' + acts + '</div></div></div>'; }).join('');
      var byId = {}; SP.msgs.forEach(function (m) { byId[m.id] = m; });
      F.querySelectorAll('[data-rep]').forEach(function (b) { b.addEventListener('click', function () { setReply(byId[b.getAttribute('data-rep')]); }); });
      F.querySelectorAll('[data-pin]').forEach(function (b) { b.addEventListener('click', function () { var m = byId[b.getAttribute('data-pin')]; API.msgUpd(SP.c.code, m.id, { pin: !m.pin }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-done]').forEach(function (b) { b.addEventListener('click', function () { var m = byId[b.getAttribute('data-done')]; API.msgUpd(SP.c.code, m.id, { done: !m.done }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Supprimer ce message ?')) return; API.msgDel(SP.c.code, b.getAttribute('data-del')).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-vote]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-vote').split(':'); API.vote(SP.c.code, a[0], +a[1]).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-qv]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-qv').split(':'), q = byId[a[0]], st = qState(q); if (st.left <= 0 || q.closed) return; b.closest('.bcl-quiz').querySelectorAll('[data-qv]').forEach(function (x) { x.disabled = true; }); b.classList.add('mine');
        API.vote(SP.c.code, a[0], +a[1], Date.now() - st.start).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-qrev]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-qrev').split(':'); API.msgUpd(SP.c.code, a[0], { closed: true, ans: +a[1] }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-pclose]').forEach(function (b) { b.addEventListener('click', function () { var m = byId[b.getAttribute('data-pclose')]; API.msgUpd(SP.c.code, m.id, { closed: !m.closed }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-vid]').forEach(function (b) { b.addEventListener('click', function () { go('videos', { vid: b.getAttribute('data-vid') }); }); });
      F.querySelectorAll('[data-sal]').forEach(function (b) { b.addEventListener('click', function () { go('salle'); }); });
      mathify(F); if (near) F.scrollTop = F.scrollHeight;
      if (SP.msgs.length) markRead(SP.c.code, 'fil', SP.msgs[SP.msgs.length - 1].t);
    }

    /* ---------------- DEVOIRS ---------------- */
    function fmtDue(due) { if (!due) return 'sans date limite'; var d = due - Date.now(), D = new Date(due), hm = D.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      if (d < 0) { var l = -d; return 'en retard de ' + (l < 3600e3 ? Math.ceil(l / 60e3) + ' min' : l < 86400e3 ? Math.round(l / 3600e3) + ' h' : Math.round(l / 86400e3) + ' j'); }
      if (d < 86400e3 && D.getDate() === new Date().getDate()) return 'aujourd’hui ' + hm;
      if (d < 2 * 86400e3) return 'demain ' + hm;
      return D.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + hm + ' · dans ' + Math.ceil(d / 86400e3) + ' j'; }
    function myRendus() { if (!SP || SP.role === 'prof') return; var sp = SP; sp.myR = sp.myR || {};
      (sp.devoirs || []).forEach(function (d) { if (sp.myR[d.id] !== undefined) return; sp.myR[d.id] = null; API.renduGet(sp.c.code, d.id).then(function (r) { if (SP !== sp) return; sp.myR[d.id] = r || false; badges(); if (sp.sub === 'devoirs' && !sp.view) paint(); }); }); }
    function hwState(d, r) { var late = d.due && Date.now() > d.due;
      if (r && (r.fb || r.grade)) return ['ok', '★ Corrigé' + (r.grade ? ' · ' + r.grade : '')];
      if (r) return ['ok', '✓ Rendu' + (d.due && r.t > d.due ? ' (en retard)' : '')];
      return late ? ['late', '⏰ En retard'] : ['todo', '● À faire']; }
    function compressImg(file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onerror = rej; fr.onload = function () { var im = new Image(); im.onerror = rej; im.onload = function () {
      var tryQ = function (max, q) { var k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', q); };
      var out = tryQ(1400, .72); if (out.length > 380000) out = tryQ(1100, .6); if (out.length > 380000) out = tryQ(900, .5); if (out.length > 380000) out = tryQ(700, .45); res(out); }; im.src = fr.result; }; fr.readAsDataURL(file); }); }
    function lightbox(src) { var d = document.createElement('div'); d.className = 'bcl-lb'; d.innerHTML = '<img alt="Copie"><button type="button">✕</button>'; d.querySelector('img').src = src; d.addEventListener('click', function () { d.remove(); }); document.body.appendChild(d); }
    function buildDevoirs(B) {
      if (!SP) return; if (SP.view && SP.view.hid) { devoirDetail(B, SP.view.hid); return; }
      var prof = SP.role === 'prof', c = SP.c, L = SP.devoirs;
      if (SP.devErr) { B.innerHTML = '<p class="s">' + esc(errMsg(SP.devErr)) + '</p>'; return; }
      var keepForm = B.querySelector('.bcl-newhw'), wasOpen = keepForm && keepForm.open, vals = keepForm ? [].map.call(keepForm.querySelectorAll('input,textarea,select'), function (i) { return i.value; }) : null;
      var form = prof ? '<details class="bcl-newhw"' + (wasOpen ? ' open' : '') + '><summary>＋ Nouveau devoir</summary><div class="f"><input data-ht maxlength="90" placeholder="Titre (ex. Exercice 3 p. 45 — dérivées)"><textarea data-hx rows="3" maxlength="2000" placeholder="Consigne : ce qu’il faut faire, comment rendre (photo de la copie, réponse écrite…)"></textarea><div class="bcl-row"><label class="lab">Date limite<input type="datetime-local" data-hd></label><label class="lab">Vidéo liée<select data-hv><option value="">— aucune —</option></select></label></div><button class="btn ask big" type="button" data-hadd>Publier le devoir</button></div></details>' : '';
      var now = Date.now(), list = (L || []).slice().sort(function (a, b) { var ap = a.due && a.due < now, bp = b.due && b.due < now; return ap !== bp ? (ap ? 1 : -1) : (ap ? b.due - a.due : (a.due || 9e15) - (b.due || 9e15)); });
      var items = !L ? '<p class="s">Chargement…</p>' : !list.length ? '<div class="bcl-empty"><div class="e">📝</div><p>' + (prof ? 'Aucun devoir. Publie le premier : les élèves le verront tout de suite et pourront rendre une photo de leur copie.' : 'Aucun devoir pour l’instant. Profites-en pour réviser 😉') + '</p></div>'
        : '<div class="bcl-hwlist">' + list.map(function (d) { var r = SP.myR ? SP.myR[d.id] : null, st = prof ? null : hwState(d, r), cnt = SP.hwCnt && SP.hwCnt[d.id];
          return '<button type="button" class="bcl-hw' + (d.due && d.due < now ? ' past' : '') + '" data-hw="' + d.id + '"><span class="ic">📝</span><span class="tx"><b>' + esc(d.title) + '</b><small>🗓 ' + esc(fmtDue(d.due)) + (d.vid ? ' · 🎬 vidéo liée' : '') + '</small></span>'
            + (prof ? '<span class="bcl-pill">' + (cnt != null ? cnt + '/' + SP.members.length + ' rendus' : '…') + '</span>' : '<span class="bcl-pill ' + st[0] + '">' + st[1] + '</span>') + '<span class="go">›</span></button>'; }).join('') + '</div>';
      B.innerHTML = '<div data-cctl></div>' + form + items;
      try { var CC = B.querySelector('[data-cctl]'); if (window.BrioClasseCtrl && CC) window.BrioClasseCtrl.mount(CC, { code: c.code, prof: prof, me: SP.me || user(), members: SP.members || [], toast: toast, errMsg: errMsg, announce: function (t) { return API.post(c.code, { kind: 'annonce', text: t }, true); } }); } catch (e) {}
      if (prof) { var F = B.querySelector('.bcl-newhw'); if (vals) [].forEach.call(F.querySelectorAll('input,textarea,select'), function (i, k) { if (vals[k] != null) i.value = vals[k]; });
        F.addEventListener('toggle', function () { if (!F.open || F._v) return; F._v = 1; API.videos(c.code).then(function (vs) { var sel = F.querySelector('[data-hv]'); vs.forEach(function (v) { var o = document.createElement('option'); o.value = v.id; o.textContent = v.title; sel.appendChild(o); }); }).catch(function () {}); });
        var dd = F.querySelector('[data-hd]'); if (!dd.value) { var t = new Date(Date.now() + 2 * 86400e3); t.setHours(20, 0, 0, 0); dd.value = new Date(t - t.getTimezoneOffset() * 60e3).toISOString().slice(0, 16); }
        F.querySelector('[data-hadd]').addEventListener('click', function () { var ti = F.querySelector('[data-ht]').value.trim(); if (!ti) { toast('Donne un titre au devoir.'); return; } var due = dd.value ? new Date(dd.value).getTime() : 0;
          this.disabled = true; var btn = this; API.devoirAdd(c.code, { title: ti, text: F.querySelector('[data-hx]').value.trim(), due: due, vid: F.querySelector('[data-hv]').value }).then(function () {
            API.post(c.code, { kind: 'annonce', text: '📝 Nouveau devoir : ' + ti + (due ? ' — à rendre ' + fmtDue(due).replace(/ · dans.*/, '') : '') + '. Ouvre l’onglet « Devoirs ».' }, true).catch(function () {});
            toast('📝 Devoir publié.'); F.open = false; F.querySelectorAll('input,textarea').forEach(function (i) { if (i.type !== 'datetime-local') i.value = ''; }); btn.disabled = false; }).catch(function (e) { btn.disabled = false; toast(errMsg(e)); }); });
        /* compteurs de rendus */
        var sp = SP; SP.hwCnt = SP.hwCnt || {}; (L || []).forEach(function (d) { if (sp.hwCnt[d.id] != null && !sp.hwRefresh) return; db().collection('classes').doc(c.code).collection('rendus').where('hid', '==', d.id).limit(200).get().then(function (s) { if (SP !== sp) return; var n = 0; s.forEach(function () { n++; }); if (sp.hwCnt[d.id] !== n) { sp.hwCnt[d.id] = n; var el = B.querySelector('[data-hw="' + d.id + '"] .bcl-pill'); if (el) el.textContent = n + '/' + sp.members.length + ' rendus'; } }).catch(function () {}); }); }
      B.querySelectorAll('[data-hw]').forEach(function (b) { b.addEventListener('click', function () { go('devoirs', { hid: b.getAttribute('data-hw') }); }); });
    }
    function devoirDetail(B, hid) {
      var prof = SP.role === 'prof', c = SP.c, sp = SP, d = (SP.devoirs || []).filter(function (x) { return x.id === hid; })[0];
      if (!d) { B.innerHTML = '<button class="bcl-back" type="button" data-bk>‹ Tous les devoirs</button><p class="s">Ce devoir n’existe plus.</p>'; B.querySelector('[data-bk]').addEventListener('click', function () { go('devoirs'); }); return; }
      B.innerHTML = '<div class="bcl-hwd"><button class="bcl-back" type="button" data-bk>‹ Tous les devoirs</button><h3>📝 ' + esc(d.title) + '</h3><div class="due' + (d.due && d.due < Date.now() ? ' late' : '') + '">🗓 ' + esc(fmtDue(d.due)) + '</div>'
        + (d.text ? '<div class="cons">' + rich(d.text) + '</div>' : '') + (d.vid ? '<button class="bcl-go" type="button" data-hv>▶ Regarder la vidéo liée</button>' : '')
        + '<div data-hb><p class="s">Chargement…</p></div></div>';
      B.querySelector('[data-bk]').addEventListener('click', function () { go('devoirs'); }); mathify(B);
      var hv = B.querySelector('[data-hv]'); if (hv) hv.addEventListener('click', function () { go('videos', { vid: d.vid }); });
      var H = B.querySelector('[data-hb]');
      if (!prof) {
        var img = null, un = API.renduWatch(c.code, hid, SP.me.uid, function (r) { if (SP !== sp || !H.isConnected) { un(); return; } sp.myR = sp.myR || {}; sp.myR[hid] = r || false; badges();
          var st = hwState(d, r), typing = H.querySelector('textarea') && document.activeElement === H.querySelector('textarea');
          if (typing) return;
          img = r && r.img ? r.img : null;
          H.innerHTML = '<div class="bcl-pill ' + st[0] + '" style="margin:10px 0">' + st[1] + (r ? ' · ' + ago(r.t) : '') + '</div>'
            + (r && (r.fb || r.grade) ? '<div class="bcl-fb"><b>💬 Retour du professeur' + (r.grade ? ' · <span class="g">' + esc(r.grade) + '</span>' : '') + '</b>' + (r.fb ? '<p>' + rich(r.fb) + '</p>' : '') + '</div>' : '')
            + '<div class="bcl-rendu"><label class="lab">Ta réponse / un mot pour le prof<textarea rows="3" maxlength="1000" placeholder="Ex. J’ai trouvé f′(x) = 1/(2√x)…">' + esc(r && r.note || '') + '</textarea></label>'
            + '<div class="ph">' + (img ? '<img alt="Ta copie" data-zoom>' : '<div class="noimg">📷 Aucune photo</div>') + '<label class="bcl-mini up">📷 ' + (img ? 'Changer la photo' : 'Photo de ma copie') + '<input type="file" accept="image/*" capture="environment" hidden></label>' + (img ? '<button class="bcl-mini" type="button" data-rmimg>Retirer</button>' : '') + '</div>'
            + '<button class="btn ask big" type="button" data-send>' + (r ? 'Mettre à jour mon rendu' : 'Rendre mon devoir') + '</button></div>';
          if (img) { var iz = H.querySelector('[data-zoom]'); iz.src = img; iz.addEventListener('click', function () { lightbox(img); }); }
          var fi = H.querySelector('input[type=file]'), newImg;
          fi.addEventListener('change', function () { var f = fi.files && fi.files[0]; if (!f) return; toast('📷 Préparation de la photo…'); compressImg(f).then(function (u) { newImg = u; var ph = H.querySelector('.ph'); var im = ph.querySelector('img') || document.createElement('img'); im.src = u; im.setAttribute('data-zoom', ''); var no = ph.querySelector('.noimg'); if (no) no.replaceWith(im); toast('Photo prête : clique « ' + (r ? 'Mettre à jour' : 'Rendre') + ' ».'); }).catch(function () { toast('Photo illisible.'); }); });
          var rm = H.querySelector('[data-rmimg]'); if (rm) rm.addEventListener('click', function () { newImg = ''; var im = H.querySelector('.ph img'); if (im) im.remove(); rm.remove(); });
          H.querySelector('[data-send]').addEventListener('click', function () { var b = this, note = H.querySelector('textarea').value.trim(); if (!note && !newImg && !img) { toast('Écris une réponse ou ajoute une photo de ta copie.'); return; } b.disabled = true;
            var o = { note: note, title: d.title }; if (newImg !== undefined) o.img = newImg; API.renduSave(c.code, hid, o).then(function () { toast('✅ Devoir rendu.'); }).catch(function (e) { b.disabled = false; toast(errMsg(e)); }); });
        });
        SP.subUn.push(un); return;
      }
      /* professeur : suivi des rendus */
      var un2 = API.rendusOf(c.code, hid, function (rs) { if (SP !== sp || !H.isConnected) { un2(); return; } var by = {}; rs.forEach(function (r) { by[r.uid] = r; }); sp.hwCnt = sp.hwCnt || {}; sp.hwCnt[hid] = rs.length;
        if (H.querySelector('.bcl-fbf textarea:focus,.bcl-fbf input:focus')) return;
        var mem = sp.members.slice().sort(function (a, b) { return (by[b.uid] ? 1 : 0) - (by[a.uid] ? 1 : 0) || String(a.name).localeCompare(String(b.name)); }), miss = mem.filter(function (m) { return !by[m.uid]; });
        H.innerHTML = '<div class="bcl-kpi"><div><b>' + rs.length + '/' + mem.length + '</b><span>rendus</span></div><div><b>' + rs.filter(function (r) { return d.due && r.t > d.due; }).length + '</b><span>en retard</span></div><div><b>' + rs.filter(function (r) { return r.fb || r.grade; }).length + '</b><span>corrigés</span></div></div>'
          + (miss.length ? '<button class="bcl-mini" type="button" data-remind>⏰ Rappeler aux ' + miss.length + ' élève' + (miss.length > 1 ? 's' : '') + ' qui n’ont pas rendu</button>' : '')
          + '<div class="bcl-rlist">' + mem.map(function (m) { var r = by[m.uid];
            return '<div class="bcl-r' + (r ? '' : ' none') + '">' + av(m.name, m.uid) + '<div class="bd"><b>' + esc(m.name || 'Élève') + '</b> <small>' + (r ? '✓ rendu ' + ago(r.t) + (d.due && r.t > d.due ? ' · <span class="late">en retard</span>' : '') : 'pas encore rendu') + '</small>'
              + (r && r.note ? '<div class="nt">' + rich(r.note) + '</div>' : '') + (r && r.img ? '<img class="th" alt="Copie" data-img="' + m.uid + '">' : '')
              + (r ? '<div class="bcl-fbf" data-r="' + esc(r.id) + '"><input maxlength="12" placeholder="Note (ex. 16/20)" value="' + esc(r.grade || '') + '"><textarea rows="2" maxlength="1000" placeholder="Ton retour à l’élève…">' + esc(r.fb || '') + '</textarea><button class="bcl-mini" type="button" data-fb>' + (r.fb || r.grade ? 'Mettre à jour' : 'Envoyer le retour') + '</button></div>' : '') + '</div></div>'; }).join('') + '</div>'
          + '<button class="bcl-mini danger" type="button" data-hdel style="margin-top:14px">🗑 Supprimer ce devoir</button>';
        mathify(H);
        H.querySelectorAll('[data-img]').forEach(function (im) { var r = by[im.getAttribute('data-img')]; im.src = r.img; im.addEventListener('click', function () { lightbox(r.img); }); });
        H.querySelectorAll('[data-fb]').forEach(function (b) { b.addEventListener('click', function () { var f = b.closest('.bcl-fbf'); b.disabled = true; API.renduFb(c.code, f.getAttribute('data-r'), f.querySelector('textarea').value.trim(), f.querySelector('input').value.trim(), d.title).then(function () { toast('✅ Retour envoyé à l’élève.'); }).catch(function (e) { b.disabled = false; toast(errMsg(e)); }); }); });
        var rem = H.querySelector('[data-remind]'); if (rem) rem.addEventListener('click', function () { rem.disabled = true; API.post(c.code, { kind: 'msg', text: '⏰ Rappel : le devoir « ' + d.title + ' » est à rendre ' + fmtDue(d.due).replace(/ · dans.*/, '') + '. Pas encore rendu : ' + miss.map(function (m) { return m.name; }).join(', ') + '.' }, true).then(function () { toast('Rappel publié dans le fil.'); }).catch(function (e) { rem.disabled = false; toast(errMsg(e)); }); });
        H.querySelector('[data-hdel]').addEventListener('click', function () { if (!confirm('Supprimer ce devoir ? (les rendus restent enregistrés)')) return; API.devoirDel(c.code, hid).then(function () { go('devoirs'); }).catch(function (e) { toast(errMsg(e)); }); });
      }, function (e) { H.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
      SP.subUn.push(un2);
    }

    /* ---------------- VIDÉOS ---------------- */
    function buildVideos(B, opt) {
      var c = SP.c;
      if (SP.role === 'prof') { B.innerHTML = '<div class="bcl-recs" data-recs></div><h3 class="bcl-h3">📊 Vidéos de cours & suivi</h3><div data-d><p class="s">Chargement du tableau de bord…</p></div>'; recsInto(B.querySelector('[data-recs]'), opt); dashInto(B.querySelector('[data-d]'), c, opt && opt.vid); return; }
      B.innerHTML = '<div class="bcl-recs" data-recs></div><h3 class="bcl-h3">🎬 Vidéos de cours</h3><div class="bcl-list" data-l><p class="s">Chargement des vidéos…</p></div><div data-player></div>'; recsInto(B.querySelector('[data-recs]'), opt);
      API.videos(c.code).then(function (vs) { var L = B.querySelector('[data-l]'); if (!L) return; if (!vs.length) { L.innerHTML = '<p class="s">Ton professeur n’a pas encore envoyé de vidéo.</p>'; return; }
        L.innerHTML = vs.map(function (v) { return '<button type="button" class="bcl-item" data-v="' + v.id + '"><span class="ic">🎬</span><span class="tx"><b>' + esc(v.title) + '</b><small>' + new Date(v.t).toLocaleDateString() + '</small></span><span class="bcl-mine" data-m="' + v.id + '"></span><span>›</span></button>'; }).join('');
        vs.forEach(function (v) { API.myResult(c.code, v.id).then(function (r) { var el = L.querySelector('[data-m="' + v.id + '"]'); if (el && r) el.innerHTML = '<small>' + (r.w >= 95 ? '✓ vue' : (r.w || 0) + ' %') + '</small>'; }); });
        var open = function (v) { var P = B.querySelector('[data-player]'); P.innerHTML = '<div class="bcl-card" style="margin-top:12px"><div class="cp-msg ai bmedia" data-host></div></div>';
          var sl = []; try { sl = JSON.parse(v.slides || '[]'); } catch (e) {} if (window.BrioVideo) window.BrioVideo.lessonCard(P.querySelector('[data-host]'), sl, v.lang || 'fr', v.title, { cls: { code: c.code, vid: v.id } }); try { P.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} };
        L.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { open(vs.filter(function (x) { return x.id === b.getAttribute('data-v'); })[0]); }); });
        if (opt && opt.vid) { var v0 = vs.filter(function (x) { return x.id === opt.vid; })[0]; if (v0) open(v0); } })
        .catch(function (e) { var L = B.querySelector('[data-l]'); if (L) L.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
    }
    /* séances enregistrées (salle vocale) : liste + lecteur avec chapitres */
    function recsInto(R, opt) {
      if (!window.BrioRec || !R) return; var sp = SP, c = SP.c, prof = SP.role === 'prof';
      var un = BrioRec.list(c.code, function (a) { if (SP !== sp || !R.isConnected) { un(); return; }
        if (!a.length) { R.innerHTML = '<h3 class="bcl-h3">🎞️ Séances enregistrées</h3><p class="s">Aucune séance enregistrée. Dans la salle vocale, touche « ⏺ Enregistrer » : la séance apparaîtra ici pour être revue.</p>'; return; }
        var open = R.getAttribute('data-open');
        R.innerHTML = '<h3 class="bcl-h3">🎞️ Séances enregistrées</h3><div class="bcl-reclist">' + a.map(function (r) { var mine = r.by === sp.me.uid;
          return '<div class="bcl-rec' + (r.status === 'rec' ? ' live' : '') + '" data-rid="' + r.id + '"><button type="button" class="hd" data-ro="' + r.id + '"><span class="ic">' + (r.status === 'rec' ? '🔴' : r.audio ? '🎙️' : '🎞️') + '</span><span class="tx"><b>' + esc(r.title) + '</b><small>' + (r.status === 'rec' ? 'enregistrement en cours… ' : '') + fmtT(r.dur || 0) + ' · ' + (r.room === 'etude' ? 'salle d’étude · ' : '') + 'par ' + esc(r.byName || '—') + ' · ' + new Date(r.t0).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + (Math.round((r.size || 0) / 1e5) / 10) + ' Mo</small></span><span class="go">▶</span></button>'
            + (prof || mine ? '<button type="button" class="bcl-mini danger" data-rdel="' + r.id + '">🗑</button>' : '') + '<div class="pl" data-pl="' + r.id + '"></div></div>'; }).join('') + '</div>';
        R.querySelectorAll('[data-ro]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-ro'), r = a.filter(function (x) { return x.id === id; })[0], P = R.querySelector('[data-pl="' + id + '"]');
          if (P.innerHTML) { P.innerHTML = ''; R.removeAttribute('data-open'); return; } if (r.status === 'rec') { toast('La séance est encore en cours d’enregistrement.'); return; }
          R.setAttribute('data-open', id); P.innerHTML = '<p class="s">⏳ Chargement…</p>';
          BrioRec.load(c.code, id, function (k, n) { var t = P.querySelector('.s'); if (t) t.textContent = '⏳ Chargement ' + k + '/' + n + '…'; }).then(function (x) { if (!P.isConnected) return; P.innerHTML = ''; var el = BrioRec.player(P, x.blob, x.meta);
            var mk = (x.meta.marks || []); if (mk.length) { var ch = document.createElement('div'); ch.className = 'bcl-chap2'; ch.innerHTML = '<b>Chapitres</b>' + mk.map(function (m) { return '<button type="button" data-t="' + m.t + '">' + fmtT(m.t) + ' · ' + esc(m.l) + '</button>'; }).join(''); P.appendChild(ch);
              ch.querySelectorAll('[data-t]').forEach(function (b2) { b2.addEventListener('click', function () { el.currentTime = +b2.getAttribute('data-t'); el.play().catch(function () {}); }); }); }
            var dl = document.createElement('button'); dl.type = 'button'; dl.className = 'bcl-mini'; dl.textContent = '⬇ Télécharger'; dl.addEventListener('click', function () { var A = document.createElement('a'); A.href = URL.createObjectURL(x.blob); A.download = (r.title || 'seance').replace(/[^\w\- ]+/g, '').slice(0, 50) + (/mp4/.test(x.blob.type) ? '.mp4' : '.webm'); document.body.appendChild(A); A.click(); A.remove(); }); P.appendChild(dl);
          }).catch(function (e) { P.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; }); }); });
        R.querySelectorAll('[data-rdel]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Supprimer cet enregistrement pour toute la classe ?')) return; BrioRec.del(c.code, b.getAttribute('data-rdel')).then(function () { toast('Enregistrement supprimé.'); }).catch(function (e) { toast(errMsg(e)); }); }); });
        if (open) { var ob = R.querySelector('[data-ro="' + open + '"]'); if (ob) ob.click(); }
      }, function (e) { R.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
      SP.subUn.push(un);
    }
    function dashInto(D, c, vid0) {
      Promise.all([API.members(c.code), API.videos(c.code), API.results(c.code)]).then(function (R) {
        var mem = R[0], vs = R[1], res = R[2]; if (!D.isConnected) return;
        if (!vs.length) { D.innerHTML = '<div class="bcl-kpi"><div><b>' + mem.length + '</b><span>élève(s) inscrit(s)</span></div></div><p class="s">Aucune vidéo envoyée. Ouvre une vidéo dans le chat de Brio → « 🏫 Envoyer à ma classe ». Elle apparaîtra aussi dans le fil.</p>'; return; }
        D.innerHTML = '<div class="bcl-kpi"><div><b>' + mem.length + '</b><span>élèves inscrits</span></div><div><b>' + vs.length + '</b><span>vidéos envoyées</span></div><div><b>' + res.length + '</b><span>visionnages</span></div></div><div class="bcl-list">' + vs.map(function (v) { var rr = res.filter(function (x) { return x.vid === v.id; }), avg = rr.length ? Math.round(rr.reduce(function (a, x) { return a + (x.w || 0); }, 0) / rr.length) : 0;
          return '<button type="button" class="bcl-item" data-v="' + v.id + '"><span class="ic">🎬</span><span class="tx"><b>' + esc(v.title) + '</b><small>' + rr.length + '/' + mem.length + ' élèves · ' + avg + ' % vu en moyenne</small><div class="bcl-bar" style="margin-top:6px"><i style="width:' + avg + '%"></i></div></span><span>›</span></button>'; }).join('') + '</div><div data-vd></div>';
        var open = function (id) { var v = vs.filter(function (x) { return x.id === id; })[0]; if (v) videoDash(D.querySelector('[data-vd]'), v, res.filter(function (x) { return x.vid === v.id; }), mem); };
        D.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-v')); }); });
        if (vid0) open(vid0);
      }).catch(function (e) { D.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
    }

    /* ---------------- PRIVÉ ---------------- */
    function buildPrive(B) {
      var prof = SP.role === 'prof', c = SP.c;
      if (prof && !SP.view) {
        var L = SP.privList;
        B.innerHTML = '<p class="s">Les élèves peuvent t’écrire en privé (questions qu’ils n’osent pas poser devant la classe). Toi seul les vois.</p>'
          + (L.length ? '<div class="bcl-list">' + L.map(function (t) { var un = t.by !== SP.me.uid && t.t > lastRead(c.code, 'p_' + t.uid); return '<button type="button" class="bcl-item" data-th="' + t.uid + '">' + av(t.name, t.uid) + '<span class="tx"><b>' + esc(t.name || 'Élève') + '</b><small>' + (t.by === SP.me.uid ? 'Toi : ' : '') + esc(t.last || '') + ' · ' + ago(t.t) + '</small></span>' + (un ? '<span class="bcl-dot"></span>' : '') + '<span>›</span></button>'; }).join('') + '</div>'
            : '<p class="s">Aucun message privé pour l’instant.</p>')
          + (SP.members.length ? '<details style="margin-top:12px"><summary class="s" style="cursor:pointer">✍️ Écrire à un élève</summary><div class="bcl-list" style="margin-top:8px">' + SP.members.map(function (m) { return '<button type="button" class="bcl-item" data-th="' + m.uid + '" data-nm="' + esc(m.name || 'Élève') + '">' + av(m.name, m.uid, 'sm') + '<span class="tx"><b>' + esc(m.name || 'Élève') + '</b></span><span>›</span></button>'; }).join('') + '</div></details>' : '');
        B.querySelectorAll('[data-th]').forEach(function (b) { b.addEventListener('click', function () { var uid = b.getAttribute('data-th'), t = L.filter(function (x) { return x.uid === uid; })[0]; go('prive', { uid: uid, name: (t && t.name) || b.getAttribute('data-nm') || 'Élève' }); }); });
        return;
      }
      var stu = prof ? SP.view.uid : SP.me.uid, other = prof ? SP.view.name : (c.ownerName || (SP.cls && SP.cls.ownerName) || 'ton professeur');
      B.innerHTML = (prof ? '<button class="bcl-back" type="button" data-bk style="margin-bottom:8px">‹ Tous les messages</button>' : '')
        + '<div class="bcl-hd" style="margin-bottom:8px">' + av(other, prof ? stu : c.code) + '<div><b>' + esc(other) + '</b><div class="s" style="font-size:.78rem;color:var(--muted)">' + (prof ? 'Conversation privée' : 'Seul ton professeur voit ces messages') + '</div></div></div>'
        + '<div class="bcl-thread" data-th><p class="s">Chargement…</p></div>'
        + '<div class="bcl-comp"><div class="in"><textarea rows="1" maxlength="1000" placeholder="Message privé…"></textarea><button class="bcl-send" type="button" disabled>➤</button></div></div>';
      var bk = B.querySelector('[data-bk]'); if (bk) bk.addEventListener('click', function () { go('prive'); });
      var T = B.querySelector('[data-th]'), ta = B.querySelector('textarea'), send = B.querySelector('.bcl-send'), sp = SP;
      var un = API.privWatch(c.code, stu, function (a) { if (SP !== sp || !T.isConnected) { un(); return; }
        T.innerHTML = a.length ? a.map(function (m) { return '<div class="bcl-bub' + (m.from === SP.me.uid ? ' me' : '') + '">' + rich(m.text) + '<small>' + ago(m.t) + '</small></div>'; }).join('') : '<p class="s" style="text-align:center">' + (prof ? 'Écris le premier message.' : 'Pose ta question à ton professeur, en privé.') + '</p>';
        mathify(T); T.scrollTop = T.scrollHeight; if (a.length) markRead(c.code, 'p_' + stu, a[a.length - 1].t); badges(); }, function (e) { T.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
      SP.subUn.push(un);
      ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight) + 'px'; send.disabled = !ta.value.trim(); });
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doSend(); } });
      send.addEventListener('click', doSend);
      function doSend() { var t = ta.value.trim(); if (!t) return; send.disabled = true; API.privSend(c.code, stu, t, prof ? null : myName()).then(function () { ta.value = ''; ta.style.height = 'auto'; }).catch(function (e) { toast(errMsg(e)); send.disabled = false; }); }
    }

    /* ---------------- MEMBRES ---------------- */
    function membersHtml() {
      var now = Date.now(), inRoom = {}; (SP.salle || []).forEach(function (p) { inRoom[p.uid] = 1; });
      var M = SP.members.slice().sort(function (a, b) { return (b.seen || 0) - (a.seen || 0); }), cl = SP.cls || {}, profOn = now - (cl.ownerSeen || 0) < ONLINE;
      var row = function (name, uid, seen, isProf) { var on = now - (seen || 0) < ONLINE; return '<div class="bcl-mem"><span class="st">' + av(name, uid) + '<i class="' + (on ? 'on' : '') + '"></i></span><span class="tx"><b>' + esc(name || 'Élève') + '</b> ' + (isProf ? '<span class="bcl-tag">Prof</span>' : '') + (inRoom[uid] ? ' <span class="bcl-tag ok">🎙️ en salle</span>' : '') + '<br><small>' + (on ? 'En ligne' : seen ? 'Vu ' + ago(seen) : 'Pas encore venu') + '</small></span>'
        + (SP.role === 'prof' && !isProf ? '<button class="bcl-mini" type="button" data-msg="' + uid + '" data-nm="' + esc(name || 'Élève') + '">✉️</button><button class="bcl-mini" type="button" data-kick="' + uid + '" data-nm="' + esc(name || 'Élève') + '">Retirer</button>' : '') + '</div>'; };
      return quizBoard() + '<p class="s">' + M.length + ' élève' + (M.length > 1 ? 's' : '') + ' · ' + online() + ' en ligne maintenant</p>' + row(cl.ownerName || 'Professeur', cl.owner || 'prof', cl.ownerSeen, true) + M.map(function (m) { return row(m.name, m.uid, m.seen || m.t, false); }).join('');
    }
    function bindMembers(B) {
      B.querySelectorAll('[data-kick]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Retirer ' + b.getAttribute('data-nm') + ' de la classe ?')) return; API.kick(SP.c.code, b.getAttribute('data-kick')).then(function () { toast('Élève retiré.'); }).catch(function (e) { toast(errMsg(e)); }); }); });
      B.querySelectorAll('[data-msg]').forEach(function (b) { b.addEventListener('click', function () { go('prive', { uid: b.getAttribute('data-msg'), name: b.getAttribute('data-nm') }); }); });
    }

    /* ---------------- SALLE VOCALE + ATELIER ---------------- */
    function buildSalle(B) {
      SP.room = SP.role === 'prof' ? 'salle' : (ls('brio_cls_room', 'salle') === 'etude' ? 'etude' : 'salle');
      B.innerHTML = '<div class="bcl-room">' + (SP.role === 'prof' ? '' : '<div class="bcl-rooms" data-rooms><button type="button" data-rm="salle">🎓 Salle de classe <small></small></button><button type="button" data-rm="etude">👥 Salle d’étude (élèves) <small></small></button></div>') + '<div class="bcl-stagewrap"><div class="bcl-stage" data-stage hidden></div><div class="bcl-floats" data-floats></div></div><div data-call></div><details class="bcl-card bcl-diag" data-diag hidden><summary>🔧 Diagnostic de l’appel <small>(si quelqu’un n’entend rien)</small></summary><div data-dg><p class="s">Analyse…</p></div></details>'
        + '<div class="bcl-card bcl-pad" style="padding:14px"><h3 style="margin:0 0 4px;font-size:1rem">📝 Tableau commun</h3><p class="s">Tout le monde écrit ici en direct : énoncé, étapes, idées. (formules en texte : x^2, √, ≤ …)</p><textarea maxlength="4000" placeholder="Écrivez ensemble ici…"></textarea><div class="meta" data-pm></div></div>'
        + '<div class="bcl-card" style="padding:14px"><h3 style="margin:0 0 8px;font-size:1rem">⏱️ Minuteur commun</h3><div class="bcl-timer"><span class="clk" data-clk>--:--</span><button class="bcl-mini" type="button" data-tm="10">10 min</button><button class="bcl-mini" type="button" data-tm="25">25 min</button><button class="bcl-mini" type="button" data-tm="45">45 min</button><button class="bcl-mini" type="button" data-tm="0">Arrêter</button><small class="s" data-tl style="margin:0"></small></div></div></div>';
      B.querySelectorAll('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { SP.room = b.getAttribute('data-rm'); ss('brio_cls_room', SP.room); var C = host.querySelector('[data-call]'); if (C) C.removeAttribute('data-h'); paintSalle(); }); });
      var sp = SP, ta = B.querySelector('.bcl-pad textarea'), pm = B.querySelector('[data-pm]'), typed = 0, timer = null, ref = API.atelier(SP.c.code);
      SP.subUn.push(ref.onSnapshot(function (x) { if (SP !== sp) return; var d = x.exists ? x.data() : {}; sp.atelier = d;
        if (document.activeElement !== ta || Date.now() - typed > 2500) { if (ta.value !== (d.pad || '')) ta.value = d.pad || ''; }
        pm.textContent = d.padT ? '✏️ ' + (d.padBy || '') + ' · ' + ago(d.padT) : ''; paintTimer(); }, function (e) { pm.textContent = errMsg(e); }));
      ta.addEventListener('input', function () { typed = Date.now(); clearTimeout(timer); timer = setTimeout(function () { ref.set({ pad: ta.value.slice(0, 4000), padBy: myName(), padT: Date.now() }, { merge: true }).catch(function (e) { toast(errMsg(e)); }); }, 700); });
      B.querySelectorAll('[data-tm]').forEach(function (b) { b.addEventListener('click', function () { var m = +b.getAttribute('data-tm'); ref.set({ tEnd: m ? Date.now() + m * 60000 : 0, tLen: m, tBy: myName() }, { merge: true }).catch(function (e) { toast(errMsg(e)); }); }); });
      var DG = B.querySelector('[data-diag]'), dgT = setInterval(function () { if (SP !== sp || !DG.isConnected) { clearInterval(dgT); return; } var BS = window.BrioSalle, on = BS && BS.active() && BS.code() === sp.c.code; DG.hidden = !on; if (on && DG.open) diagPaint(DG.querySelector('[data-dg]')); }, 2000);
      SP.subUn.push(function () { clearInterval(dgT); });
      paintSalle();
    }
    function diagPaint(box) { BrioSalle.diag().then(function (r) { if (!r || !box.isConnected) return;
      var ok = function (b) { return b ? '✅' : '⚠️'; }, conn = { connected: 'connecté', connecting: 'connexion…', new: 'en attente', failed: 'ÉCHEC', disconnected: 'coupé', closed: 'fermé' };
      var rows = r.peers.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + ok(p.conn === 'connected') + ' ' + (conn[p.conn] || p.conn) + '</td><td>' + (p.path ? (/relay/.test(p.path) ? 'relais' : 'direct') + (p.rtt != null ? ' · ' + p.rtt + ' ms' : '') : '—') + '</td><td>' + ok(p.outKb > 0) + ' ' + p.outKb + ' Ko</td><td>' + ok(p.inKb > 0) + ' ' + p.inKb + ' Ko</td><td>' + ok(p.playing) + '</td></tr>'; }).join('');
      var tips = []; if (!r.micLive && r.mic) tips.push('🎤 Ton micro ne donne aucun son : vérifie qu’il n’est pas coupé dans Windows / le téléphone, ou utilisé par une autre appli.');
      if (r.blocked) tips.push('🔊 Le navigateur bloque le son : touche l’écran ou clique « Activer le son ».');
      if (r.skewSec != null && Math.abs(r.skewSec) > 60) tips.push('🕒 L’heure de cet appareil est décalée de ' + Math.round(Math.abs(r.skewSec) / 60) + ' min : active « Régler l’heure automatiquement ».');
      if (!r.turn) tips.push('📶 Relais 4G/5G indisponible pour le moment : en données mobiles, la connexion peut échouer.');
      if (r.peers.some(function (p) { return p.conn === 'connected' && p.inKb === 0; })) tips.push('Connecté mais aucun son reçu : l’autre personne a peut-être son micro coupé ou bloqué.');
      if (r.peers.some(function (p) { return p.conn !== 'connected'; })) tips.push('Connexion en cours ou en échec : Brio réessaie tout seul toutes les 20 s.');
      box.innerHTML = (r.peers.length ? '<table class="bcl-tbl"><thead><tr><th>Avec</th><th>Liaison</th><th>Chemin</th><th>Envoyé</th><th>Reçu</th><th>Lecture</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="s">Personne d’autre dans la salle.</p>')
        + '<p class="s" style="margin-top:8px">Mon micro : ' + ok(r.micLive) + (r.mic ? ' ouvert' : ' coupé') + ' · relais : ' + ok(r.turn) + (r.turn ? ' actif' : ' absent') + (r.skewSec != null ? ' · horloge : ' + ok(Math.abs(r.skewSec) <= 60) + ' ' + (r.skewSec > 0 ? '+' : '') + r.skewSec + ' s' : '') + '</p>'
        + (tips.length ? '<ul style="margin:6px 0 0;padding-left:18px;font-size:.84rem">' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '<p class="s">Tout est normal.</p>'); }); }
    function paintTimer() { if (!SP) return; var C = host.querySelector('[data-clk]'), Lb = host.querySelector('[data-tl]'); if (!C) return; var d = SP.atelier || {}, left = (d.tEnd || 0) - Date.now();
      if (d.tEnd && left > 0) { var s = Math.ceil(left / 1000); C.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); C.classList.add('run'); Lb.textContent = 'lancé par ' + (d.tBy || ''); SP.rang = d.tEnd; }
      else { C.textContent = d.tEnd ? '00:00' : '--:--'; C.classList.remove('run'); Lb.textContent = d.tEnd ? '⏰ Temps écoulé' : ''; if (d.tEnd && SP.rang === d.tEnd && Date.now() - d.tEnd < 5000) { SP.rang = 0; beep(); toast('⏰ Temps écoulé !'); } } }
    /* écran / caméra partagés : grand écran + vignette caméra, plein écran possible */
    function paintStage() {
      var G = host.querySelector('[data-stage]'), BS = window.BrioSalle; if (!G || !BS) return;
      var vids = BS.active() && SP && BS.code() === SP.c.code ? BS.videos() : [];
      if (!vids.length) { if (!G.hidden) { G.hidden = true; G.innerHTML = ''; } return; }
      G.hidden = false; vids.sort(function (a, b) { return (a.kind === 'screen' ? 0 : 2) + (a.local ? 1 : 0) - (b.kind === 'screen' ? 0 : 2) - (b.local ? 1 : 0); });
      var keys = vids.map(function (v) { return v.key + ':' + (v.sk || ''); }).join('|');
      if (G.getAttribute('data-k') !== keys) {
        G.setAttribute('data-k', keys);
        var grid = vids.length > 2; G.classList.toggle('grid', grid);
        G.innerHTML = vids.map(function (v, i) { var lab = v.kind === 'cam' ? '📷 Caméra' : v.sk === 'rear' ? '📄 Feuille' : v.sk === 'image' ? '🖼️ Image' : '🖥️ Écran'; return '<figure class="bcl-vid ' + (grid ? 'cell' : i === 0 ? 'main' : 'pip') + ' k-' + v.kind + '" data-vk="' + v.key + '"><video autoplay playsinline muted></video><figcaption>' + lab + ' · ' + esc(v.local ? 'toi' : v.name) + '</figcaption><button type="button" class="fs" title="Plein écran">⛶</button></figure>'; }).join('');
        G.querySelectorAll('.fs').forEach(function (b) { b.addEventListener('click', function () { var f = b.closest('figure'); try { (f.requestFullscreen || f.webkitRequestFullscreen).call(f); } catch (e) { var v = f.querySelector('video'); try { v.webkitEnterFullscreen(); } catch (x) {} } }); });
        G.querySelectorAll('.bcl-vid.pip').forEach(function (f) { f.addEventListener('click', function (e) { if (e.target.closest('.fs')) return; var m = G.querySelector('.bcl-vid.main'); if (m) { m.classList.replace('main', 'pip'); f.classList.replace('pip', 'main'); G.insertBefore(f, G.firstChild); } }); });
      }
      vids.forEach(function (v) { var f = G.querySelector('[data-vk="' + v.key + '"]'), el = f && f.querySelector('video'); if (!el) return;
        if (!el.srcObject || el.srcObject.getVideoTracks()[0] !== v.track) { el.srcObject = new MediaStream([v.track]); el.play().catch(function () {}); } f.classList.toggle('mirror', v.local && v.kind === 'cam'); });
    }
    /* consentement avant d'entrer en salle (une fois par classe) — à CHAQUE fois si la séance est enregistrée */
    function consent(c, rm, recNow, go) {
      var key = 'brio_cls_ok_' + c.code; if (ls(key, 0) && !recNow) { go(); return; }
      var M = document.createElement('div'); M.className = 'bcl-nmod bcl-consent';
      M.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-label="Avant d’entrer dans la salle"><div class="bell">' + (recNow ? '🔴' : '🎙️') + '</div><h3>Avant d’entrer dans la salle</h3>'
        + (recNow ? '<div class="bcl-recwarn"><b>Cette séance est en cours d’enregistrement</b> (par ' + esc(recNow.name || 'un participant') + '). Ta voix, et ton image si tu actives la caméra, y figureront. L’enregistrement sera visible par les membres de la classe.</div>' : '')
        + '<ul class="bcl-cons"><li>🔇 Tu entres <b>micro et caméra coupés</b>. Tu les actives quand tu veux.</li><li>🔒 Le son et l’image vont directement d’un appareil à l’autre, <b>chiffrés</b>. Brio ne les enregistre pas, sauf séance enregistrée signalée par 🔴.</li><li>🙅 Interdit de filmer, capturer ou diffuser les autres participants.</li><li>👨‍👩‍👧 Moins de 18 ans : avec l’accord de tes parents.</li></ul>'
        + (recNow ? '<label class="bcl-consok"><input type="checkbox" data-cok> J’accepte d’apparaître dans cet enregistrement.</label>' : '')
        + '<p class="s"><a href="confidentialite.html" target="_blank">Politique de confidentialité</a></p><button type="button" class="go" data-cgo' + (recNow ? ' disabled' : '') + '>Entrer dans la salle</button><button type="button" data-cno>Annuler</button></div>';
      document.body.appendChild(M);
      var gob = M.querySelector('[data-cgo]'), ck = M.querySelector('[data-cok]'); if (ck) ck.addEventListener('change', function () { gob.disabled = !ck.checked; });
      gob.addEventListener('click', function () { ss(key, Date.now()); if (recNow && SP) SP.recAck = true; M.remove(); go(); });
      M.querySelector('[data-cno]').addEventListener('click', function () { M.remove(); }); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
    }
    /* un enregistrement démarre alors qu'on est déjà dans la salle : rester (accepter) ou quitter */
    function recAlert(by) {
      if (document.querySelector('.bcl-recalert')) return; var M = document.createElement('div'); M.className = 'bcl-nmod bcl-recalert';
      M.innerHTML = '<div class="card" role="alertdialog" aria-modal="true"><div class="bell">🔴</div><h3>La séance est enregistrée</h3><p>' + esc(by) + ' vient de lancer l’enregistrement. Ta voix (et ton image si ta caméra est active) y figureront ; il sera visible par la classe.</p><button type="button" class="go" data-ok>Rester dans la salle</button><button type="button" data-out>Quitter la salle</button></div>';
      document.body.appendChild(M);
      M.querySelector('[data-ok]').addEventListener('click', function () { M.remove(); });
      M.querySelector('[data-out]').addEventListener('click', function () { M.remove(); try { if (window.BrioSalle) BrioSalle.leave(); } catch (e) {} toast('Tu as quitté la salle.'); });
    }
    function paintSalle() {
      if (!SP || SP.sub !== 'salle') return; paintStage(); var C = host.querySelector('[data-call]'); if (!C) return;
      var BS = window.BrioSalle, c = SP.c, prof = SP.role === 'prof', st = BS ? BS.state() : { active: false }, cl = SP.cls || {}, rm = SP.room || 'salle', etude = rm === 'etude', here = (etude ? SP.etude : SP.salle) || [];
      var RT = host.querySelector('[data-rooms]'); if (RT) { RT.querySelectorAll('[data-rm]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-rm') === rm); }); var ne = (SP.etude || []).length, ns = (SP.salle || []).length; RT.querySelector('[data-rm="salle"] small').textContent = ns ? ns + ' en ligne' : ''; var es = RT.querySelector('[data-rm="etude"] small'); if (es) es.textContent = ne ? ne + ' en ligne' : ''; }
      if (!BS || !BS.supported()) { C.innerHTML = '<div class="bcl-card bcl-hero"><div class="big">🎙️</div><h3>Salle vocale</h3><p class="s">Ce navigateur ne permet pas les appels audio. Utilise Chrome, Edge, Safari récent ou Firefox.</p></div>'; return; }
      if (st.active && (st.code !== c.code || st.room !== rm)) { C.innerHTML = '<div class="bcl-card bcl-hero"><div class="big">📞</div><h3>Tu es déjà dans ' + (st.code === c.code ? (st.room === 'etude' ? 'la salle d’étude' : 'la salle de classe') : 'la salle d’une autre classe') + '</h3><div class="btns"><button class="btn" type="button" data-lv>Quitter l’autre salle</button>' + (st.code === c.code ? '<button class="btn ask" type="button" data-back>Y retourner</button>' : '') + '</div></div>';
        C.querySelector('[data-lv]').addEventListener('click', function () { if (window.BrioRec && BrioRec.active()) BrioRec.stop(); BS.leave(); }); var bk = C.querySelector('[data-back]'); if (bk) bk.addEventListener('click', function () { SP.room = st.room; ss('brio_cls_room', st.room); paintSalle(); }); C.removeAttribute('data-h'); return; }
      var canShare = prof || etude || cl.shareFree === true, canRec = (prof && !etude) || etude;
      if (!st.active) {
        var profIn = (SP.salle || []).some(function (p) { return p.prof; }), free = cl.voiceFree !== false, locked = !prof && !etude && !free && !profIn;
        C.removeAttribute('data-h');
        C.innerHTML = '<div class="bcl-card bcl-hero"><div class="big">' + (etude ? '👥' : '🎙️') + '</div><h3>' + (etude ? 'Salle d’étude des élèves' : 'Salle vocale de la classe') + '</h3><p class="s">' + (etude ? 'Une réunion entre élèves, sans le professeur : tout le monde peut parler, partager sa caméra, son écran, une photo de sa feuille, et enregistrer la séance.' : 'Parlez ensemble pour réviser, poser des questions, résoudre un exercice à plusieurs. Jusqu’à 8 personnes · l’audio et la vidéo vont directement d’un appareil à l’autre, chiffrés.') + '</p>'
          + (here.length ? '<p style="margin:6px 0"><b>' + here.length + ' dans la salle :</b> ' + esc(here.map(function (p) { return p.name + (p.prof ? ' (prof)' : ''); }).join(', ')) + '</p>' : '<p class="s">Personne pour l’instant.</p>')
          + (locked ? '<p class="s">🔒 La salle de classe s’ouvre quand ton professeur la rejoint. En attendant, la <b>salle d’étude</b> est libre.</p>' : '<div class="btns"><button class="btn ask" type="button" data-join>🎙️ Entrer dans la salle</button><button class="btn" type="button" data-listen>🎧 Écouter seulement</button></div><p class="s" style="margin-top:8px">🔇 Tu entres <b>micro et caméra coupés</b> : tu les actives quand tu veux.</p>')
          + (prof && !etude ? '<div class="bcl-sw2"><label class="bcl-switch"><input type="checkbox" data-free' + (free ? ' checked' : '') + '>Les élèves peuvent utiliser la salle sans moi</label><label class="bcl-switch"><input type="checkbox" data-sfree' + (cl.shareFree ? ' checked' : '') + '>Les élèves peuvent partager caméra et écran</label></div>' : '') + '</div>';
        var recNow = here.filter(function (p) { return p.rec; })[0];
        var j0 = function (lo) { consent(c, rm, recNow, function () { j(lo); }); };
        var j = function (lo) { var btn = C.querySelector(lo ? '[data-listen]' : '[data-join]'); if (btn) { btn.disabled = true; btn.textContent = '⏳ Connexion…'; }
          if (!NOTIF.on() && NOTIF.supported() && NOTIF.perm() === 'default') NOTIF.enable().then(bellState).catch(function () {});
          BS.join(c.code, { uid: SP.me.uid, name: myName(), prof: prof }, { listenOnly: lo, room: rm }).then(function (r) {
            if (r && r.first) API.post(c.code, { kind: 'appel', text: etude ? '👥 ' + myName() + ' a ouvert la salle d’étude des élèves. Venez réviser ensemble !' : '🎙️ ' + myName() + ' a ouvert la salle vocale. Rejoignez-moi !', except: etude && cl.owner ? [cl.owner] : [] }, prof).catch(function () {});
            toast((etude ? '👥 Tu es dans la salle d’étude' : '🎙️ Tu es dans la salle') + (lo ? '.' : ' — micro coupé : touche 🎤 pour parler.')); paintSalle(); })
            .catch(function (e) { paintSalle(); var k = e && e.code; toast(k === 'pleine' ? 'La salle est pleine (8 personnes).' : k === 'micro' ? (e.name === 'NotAllowedError' ? '🎤 Micro refusé : autorise-le (icône 🔒 à gauche de l’adresse) ou choisis « Écouter seulement ».' : '🎤 Aucun micro trouvé : choisis « Écouter seulement ».') : k === 'support' ? 'Appels non disponibles sur ce navigateur.' : errMsg(e)); }); };
        var jb = C.querySelector('[data-join]'); if (jb) jb.addEventListener('click', function () { j0(false); });
        var lb = C.querySelector('[data-listen]'); if (lb) lb.addEventListener('click', function () { j0(true); });
        var fr = C.querySelector('[data-free]'); if (fr) fr.addEventListener('change', function () { API.setClass(c.code, { voiceFree: fr.checked }).then(function () { toast(fr.checked ? 'Salle libre pour les élèves.' : 'Salle ouverte seulement en ta présence.'); }).catch(function (e) { toast(errMsg(e)); }); });
        var sf = C.querySelector('[data-sfree]'); if (sf) sf.addEventListener('change', function () { API.setClass(c.code, { shareFree: sf.checked }).then(function () { toast(sf.checked ? 'Les élèves peuvent partager caméra et écran.' : 'Seul toi peux partager caméra et écran.'); }).catch(function (e) { toast(errMsg(e)); }); });
        return;
      }
      /* en appel */
      var ppl = st.people.slice().sort(function (a, b) { return (b.hand ? 1 : 0) - (a.hand ? 1 : 0) || (a.hand || 0) - (b.hand || 0) || (b.prof ? 1 : 0) - (a.prof ? 1 : 0); });
      var tile = function (p, isMe) { var stt = isMe ? (st.listenOnly ? '🎧 écoute seule' : st.mic ? 'micro ouvert' : 'micro coupé') : p.conn === 'ok' ? (p.relay ? 'connecté · relais' : 'connecté') : p.conn === 'echec' ? '⚠️ connexion impossible' : p.conn === 'instable' ? 'réseau instable…' : 'connexion…';
        var mic = isMe ? st.mic : p.mic, hand = isMe ? st.hand : p.hand;
        return '<div class="bcl-tile' + ((isMe ? st.talk : p.talk) ? ' talk' : '') + (hand ? ' hand' : '') + '" data-tu="' + (isMe ? SP.me.uid : p.uid) + '"><span class="fl"><span>' + (hand ? '✋' : '') + '</span><span>' + (mic ? '' : '🔇') + '</span></span>' + av(isMe ? myName() : p.name, isMe ? SP.me.uid : p.uid, 'lg') + '<b>' + esc(isMe ? 'Moi' : p.name) + (p && p.prof && !isMe ? ' · prof' : '') + '</b><small>' + stt + ((isMe ? st.myScreen : p.screen) ? ' · 🖥️' : '') + ((isMe ? st.myCam : p.cam) ? ' · 📷' : '') + '</small>'
          + (prof && !etude && !isMe ? '<span class="pa">' + (p.mic ? '<button class="bcl-mini" type="button" data-mu="' + p.uid + '">🔇 Couper</button>' : '') + (p.hand ? '<button class="bcl-mini" type="button" data-lh="' + p.uid + '">Baisser ✋</button>' : '') + '</span>' : '') + '</div>'; };
      var recBy = (window.BrioRec && BrioRec.active() && BrioRec.info().code === c.code) ? 'toi' : (ppl.filter(function (p) { return p.rec; })[0] || {}).name;
      if (recBy && recBy !== 'toi' && !SP.recAck) { SP.recAck = true; recAlert(recBy); } else if (!recBy && !here.some(function (p) { return p.rec; })) SP.recAck = false;
      var myRec = window.BrioRec && BrioRec.active();
      var shareBtns = canShare ? ((st.canScreen ? '<button class="bcl-cb' + (st.myScreen && st.myShareKind === 'screen' ? ' share' : '') + '" type="button" data-scr><span>🖥️</span>' + (st.myScreen && st.myShareKind === 'screen' ? 'Arrêter l’écran' : 'Partager l’écran') + '</button>' : '<button class="bcl-cb' + (st.myScreen && st.myShareKind === 'rear' ? ' share' : '') + '" type="button" data-rear><span>📄</span>' + (st.myScreen && st.myShareKind === 'rear' ? 'Arrêter' : 'Montrer ma feuille') + '</button>')
          + '<label class="bcl-cb' + (st.myScreen && st.myShareKind === 'image' ? ' share' : '') + '"><span>🖼️</span>' + (st.myScreen && st.myShareKind === 'image' ? 'Autre image' : 'Partager une image') + '<input type="file" accept="image/*" data-img hidden></label>'
          + '<button class="bcl-cb' + (st.myCam ? ' share' : '') + '" type="button" data-cam><span>📷</span>' + (st.myCam ? 'Couper la caméra' : 'Ma caméra') + '</button>'
          + (st.myCam ? '<button class="bcl-cb" type="button" data-flip><span>🔄</span>Retourner</button>' : '') + (st.myScreen && st.myShareKind === 'image' ? '<button class="bcl-cb" type="button" data-unimg><span>✖️</span>Retirer l’image</button>' : '')) : '';
      var html = (recBy ? '<div class="bcl-recon">🔴 Cette séance est enregistrée' + (recBy === 'toi' ? ' par toi · <b data-rect>' + fmtT(BrioRec.elapsed()) + '</b>' : ' par ' + esc(recBy)) + ' — elle sera disponible dans l’onglet Vidéos.</div>' : '')
        + '<div class="bcl-card" style="padding:14px"><div class="bcl-grid">' + tile(null, true) + ppl.map(function (p) { return tile(p, false); }).join('') + '</div>'
        + (ppl.length ? '' : '<p class="s" style="text-align:center;margin-top:10px">Tu es seul·e pour l’instant. Les autres voient la salle « en cours » et reçoivent une notification.</p>')
        + (st.blocked ? '<p style="text-align:center"><button class="btn ask" type="button" data-unb>🔊 Activer le son</button></p>' : '')
        + (st.weak && st.q !== 'eco' ? '<p class="s" style="text-align:center;color:#c98a00">📶 Réseau faible : Brio a réduit l’image pour garder un son clair. Si ça coupe encore, touche « Qualité HD » pour passer en mode économie.</p>' : '')
        + (st.skew != null && Math.abs(st.skew) > 60 ? '<p class="s" style="text-align:center;color:#c98a00">🕒 L’heure de cet appareil est décalée de ' + Math.round(Math.abs(st.skew) / 60) + ' min. Active « heure automatique » dans les réglages.</p>' : '')
        + '<div class="bcl-reacts">' + ['👍', '👏', '❤️', '😂', '🎉', '🤔'].map(function (e) { return '<button type="button" data-re="' + e + '">' + e + '</button>'; }).join('') + '</div>'
        + '<div class="bcl-ctrl">' + (st.listenOnly ? '' : '<button class="bcl-cb' + (st.mic ? '' : ' off') + '" type="button" data-mic><span>' + (st.mic ? '🎤' : '🔇') + '</span>' + (st.mic ? 'Micro' : 'Micro coupé') + '</button>')
        + '<button class="bcl-cb' + (st.hand ? ' on' : '') + '" type="button" data-hand><span>✋</span>' + (st.hand ? 'Main levée' : 'Lever la main') + '</button>' + shareBtns
        + '<button class="bcl-cb" type="button" data-q title="Qualité de l’image et du son"><span>' + (st.q === 'eco' ? '🌿' : '✨') + '</span>' + (st.q === 'eco' ? 'Mode économie' : 'Qualité HD') + '</button>'
        + (st.dn === 'on' || st.dn === 'off' ? '<button class="bcl-cb' + (st.dn === 'on' ? ' on' : '') + '" type="button" data-dn title="Réduction de bruit par IA (rue, clavier, télé…)"><span>' + (st.dn === 'on' ? '🎧' : '🔈') + '</span>' + (st.dn === 'on' ? 'Anti-bruit IA' : 'Anti-bruit coupé') + '</button>' : '')
        + (canRec && window.BrioRec && BrioRec.supported() && (!recBy || myRec) ? '<button class="bcl-cb' + (myRec ? ' rec' : '') + '" type="button" data-rec><span>' + (myRec ? '⏹' : '⏺') + '</span>' + (myRec ? 'Arrêter l’enreg.' : 'Enregistrer') + '</button>' : '')
        + (prof && !etude ? '<button class="bcl-cb" type="button" data-muall><span>🤫</span>Tout couper</button><button class="bcl-cb" type="button" data-close><span>⛔</span>Fermer la salle</button>' : '')
        + '<button class="bcl-cb end" type="button" data-leave><span>📞</span>Quitter</button></div><div class="bcl-recpick" data-rp' + (SP.recPick && !myRec ? '' : ' hidden') + '><b>Que veux-tu enregistrer ?</b><button type="button" class="go" data-rv>🎬 Image + son (HD · ≈ 11 Mo/min)</button><button type="button" data-ra>🎙️ Son seulement (plus léger)</button><small>Tout le monde est prévenu et doit confirmer pour rester. La séance sera visible par la classe dans « Vidéos ». Avec des élèves mineurs, assure-toi d’avoir leur accord (et celui des parents ou de l’établissement si nécessaire).</small></div></div>';
      reactFloats(st);
      if (C.getAttribute('data-h') === html) return; C.setAttribute('data-h', html); C.innerHTML = html;
      var on = function (sel, f) { var e = C.querySelector(sel); if (e) e.addEventListener('click', f); };
      on('[data-mic]', function () { BS.toggleMic(); });
      var shErr = function (e) { var n = e && (e.name || e.code); toast(n === 'NotAllowedError' ? 'Partage refusé (autorise la caméra / l’écran dans le navigateur).' : n === 'ecran' ? 'Le partage d’écran n’existe pas sur ce téléphone : utilise « Montrer ma feuille » ou « Partager une image ».' : n === 'NotFoundError' ? 'Aucune caméra trouvée.' : 'Partage impossible : ' + (n || 'erreur')); };
      on('[data-scr]', function () { if (st.myScreen && st.myShareKind === 'screen') BS.stopScreen(); else BS.shareScreen().then(function () { toast('🖥️ Ton écran est partagé avec la salle.'); }).catch(shErr); });
      on('[data-rear]', function () { if (st.myScreen && st.myShareKind === 'rear') BS.stopScreen(); else BS.shareRear().then(function () { toast('📄 Ta feuille est visible par la salle (caméra arrière).'); }).catch(shErr); });
      var fi = C.querySelector('[data-img]'); if (fi) fi.addEventListener('change', function () { var f = fi.files && fi.files[0]; if (f) BS.shareImage(f).then(function () { toast('🖼️ Image partagée avec la salle.'); }).catch(shErr); fi.value = ''; });
      on('[data-unimg]', function () { BS.stopScreen(); });
      on('[data-cam]', function () { if (st.myCam) BS.stopCam(); else BS.shareCam().then(function () { toast('📷 Ta caméra est visible par la salle.'); }).catch(shErr); });
      on('[data-flip]', function () { BS.flipCam().catch(shErr); });
      on('[data-hand]', function () { BS.hand(); }); on('[data-unb]', function () { BS.unblock(); });
      on('[data-dn]', function () { BS.denoise(st.dn !== 'on').then(function (r) { toast(r ? '🎧 Anti-bruit IA activé : la rue, le clavier ou la télé ne s’entendent plus.' : r === false && st.dn !== 'on' ? 'Anti-bruit indisponible sur cet appareil.' : '🔈 Anti-bruit IA coupé : son naturel (utile pour la musique).'); }); });
      on('[data-q]', function () { var m = BS.quality(st.q === 'eco' ? 'hd' : 'eco'); toast(m === 'eco' ? '🌿 Mode économie : image plus légère, son prioritaire (idéal en 3G/4G faible).' : '✨ Qualité HD : caméra 720p, feuille et écran en 1080p nets, son haute définition protégé contre les coupures.'); });
      C.querySelectorAll('[data-re]').forEach(function (b) { b.addEventListener('click', function () { BS.react(b.getAttribute('data-re')); }); });
      on('[data-leave]', function () { var go2 = function () { BS.leave(); }; if (myRec) BrioRec.stop().then(go2); else go2(); });
      on('[data-muall]', function () { BS.muteAll(); toast('🤫 Micros des élèves coupés.'); });
      on('[data-close]', function () { if (confirm('Fermer la salle pour tout le monde ?')) { var p0 = myRec ? BrioRec.stop() : Promise.resolve(); p0.then(function () { return BS.closeRoom(c.code, rm); }).then(function () { toast('Salle fermée.'); }); } });
      on('[data-rec]', function () { if (myRec) { toast('⏳ Fin de l’enregistrement…'); BrioRec.stop(); return; } SP.recPick = !SP.recPick; var P = C.querySelector('[data-rp]'); P.hidden = !SP.recPick; });
      var startRec = function (ao) { SP.recPick = false; var P = C.querySelector('[data-rp]'); if (P) P.hidden = true; var ti = (etude ? 'Salle d’étude' : c.name) + ' — ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        BrioRec.start(c.code, ti, { audioOnly: ao }).then(function () { toast('🔴 Enregistrement lancé.'); paintSalle(); }).catch(function (e) { toast(e && e.code === 'support' ? 'Ce navigateur ne sait pas enregistrer.' : errMsg(e)); }); };
      on('[data-rv]', function () { startRec(false); }); on('[data-ra]', function () { startRec(true); });
      C.querySelectorAll('[data-mu]').forEach(function (b) { b.addEventListener('click', function () { BS.muteUser(b.getAttribute('data-mu')); }); });
      C.querySelectorAll('[data-lh]').forEach(function (b) { b.addEventListener('click', function () { BS.lowerHand(b.getAttribute('data-lh')); }); });
    }
    function fmtT(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); }
    function recDone(r) { if (!r) return; toast('🎞️ Séance enregistrée (' + fmtT(r.dur) + ') : disponible dans l’onglet Vidéos.');
      API.post(r.code, { kind: 'msg', text: '🎞️ Séance enregistrée : « ' + r.title + ' » (' + fmtT(r.dur) + '). Revois-la dans l’onglet Vidéos.' }, SP && SP.role === 'prof').catch(function () {}); }
    /* réactions qui s'envolent */
    function reactFloats(st) {
      var L = host.querySelector('[data-floats]'); if (!L || !SP) return; SP.rseen = SP.rseen || {};
      var all = st.people.map(function (p) { return { uid: p.uid, name: p.name, r: p.react }; }); var mine = window.BrioSalle && BrioSalle.state && null;
      all.forEach(function (x) { if (!x.r || !x.r.e) return; if (SP.rseen[x.uid] === x.r.t) return; var first = SP.rseen[x.uid] === undefined; SP.rseen[x.uid] = x.r.t; if (first && Date.now() - x.r.t > 8000) return; spawn(x.r.e, x.name); });
    }
    function spawn(e, name) { var L = host.querySelector('[data-floats]'); if (!L) return; var d = document.createElement('div'); d.className = 'bcl-fly'; d.style.left = (10 + Math.random() * 75) + '%'; d.innerHTML = '<span>' + esc(e) + '</span><small>' + esc(name || '') + '</small>'; L.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
    /* barre d'appel flottante (quand on est en appel mais ailleurs dans la page) */
    function callBar() {
      var BS = window.BrioSalle, bar = document.getElementById('bslBar'); if (!BS) return;
      if (!bar) { bar = document.createElement('div'); bar.id = 'bslBar'; bar.hidden = true; document.body.appendChild(bar); }
      var st = BS.state(), show = st.active && !(SP && SP.sub === 'salle' && SP.c.code === st.code);
      bar.hidden = !show; if (!show) return;
      var shared = BS.videos().some(function (v) { return !v.local; });
      var html = '<span class="lv"></span><span>' + (window.BrioRec && BrioRec.active() ? '🔴' : st.room === 'etude' ? '👥' : '🎙️') + ' <span class="lbl">' + (shared ? 'Écran partagé · ' : st.room === 'etude' ? 'Salle d’étude · ' : 'En salle vocale · ') + '</span>' + (st.people.length + 1) + '</span>' + (st.listenOnly ? '' : '<button type="button" data-bm>' + (st.mic ? '🎤' : '🔇') + '</button>') + '<button type="button" data-bo>Ouvrir</button><button type="button" class="end" data-bq>Quitter</button>';
      if (bar.getAttribute('data-h') === html) return; bar.setAttribute('data-h', html); bar.innerHTML = html;
      var bm = bar.querySelector('[data-bm]'); if (bm) bm.addEventListener('click', function () { BS.toggleMic(); });
      bar.querySelector('[data-bq]').addEventListener('click', function () { BS.leave(); });
      bar.querySelector('[data-bo]').addEventListener('click', function () { var code = st.code; if (SP && SP.c.code === code) { SP.room = st.room; ss('brio_cls_room', st.room); go('salle'); return; }
        var c = API.owned().filter(function (x) { return x.code === code; })[0], role = 'prof'; if (!c) { c = API.joined().filter(function (x) { return x.code === code; })[0]; role = 'eleve'; } if (c) { tab = role; space(c, role, 'salle'); } });
    }
    if (window.BrioRec) BrioRec.onStop = recDone;
    if (window.BrioSalle) BrioSalle.on(function () { callBar(); if (SP && SP.sub === 'salle') paintSalle(); head(); });
    window.addEventListener('beforeunload', function (e) { if (window.BrioSalle && BrioSalle.active()) { e.preventDefault(); e.returnValue = ''; } });

    function videoDash(box, v, rr, mem) {
      var sl = []; try { sl = JSON.parse(v.slides || '[]'); } catch (e) {} var qs = []; sl.forEach(function (s) { if (s.q && s.q.q) qs.push(s.q.q); });
      var titles = sl.map(function (s) { return String(s.t || '').replace(/\$/g, ''); });
      var qRows = qs.map(function (q, i) { var a = rr.filter(function (x) { return x.ans && x.ans[i] != null; }), ok = a.filter(function (x) { return +x.ans[i] === 1; }).length, p = a.length ? Math.round(ok / a.length * 100) : 0;
        return '<div class="bcl-q"><span>❓ ' + esc(q) + '</span><div class="bcl-bar"><i style="width:' + p + '%;background:' + (p >= 70 ? '#1d8a52' : p >= 40 ? '#c98a00' : '#d9534f') + '"></i></div><b>' + (a.length ? p + ' %' : '—') + '</b></div>'; }).join('');
      var rew = {}; rr.forEach(function (x) { for (var k in (x.rew || {})) rew[k] = (rew[k] || 0) + x.rew[k]; }); var hot = Object.keys(rew).sort(function (a, b) { return rew[b] - rew[a]; }).slice(0, 5);
      var byUid = {}; rr.forEach(function (x) { byUid[x.uid] = x; });
      box.innerHTML = '<div class="bcl-card" style="margin-top:12px"><h2>🎬 ' + esc(v.title) + '</h2>'
        + '<h3 style="font-size:.95rem;margin:14px 0 6px">Réussite aux questions (1er essai)</h3>' + (qRows || '<p class="s">Cette vidéo n’a pas de question « À toi de jouer ».</p>')
        + '<h3 style="font-size:.95rem;margin:16px 0 6px">🔁 Passages les plus revus — à réexpliquer en classe</h3>' + (hot.length ? hot.map(function (k) { return '<div class="bcl-hot"><b>×' + rew[k] + '</b><span>' + esc(titles[+k] || ('Partie ' + (+k + 1))) + '</span></div>'; }).join('') : '<p class="s">Aucun retour en arrière pour l’instant.</p>')
        + '<h3 style="font-size:.95rem;margin:16px 0 6px">👥 Élèves</h3><table class="bcl-tbl"><thead><tr><th>Élève</th><th>Vu</th><th>Questions</th><th>Réexplications</th></tr></thead><tbody>'
        + mem.map(function (m) { var x = byUid[m.uid], n = x ? Object.keys(x.ans || {}).length : 0, ok = x ? Object.keys(x.ans || {}).filter(function (k) { return +x.ans[k] === 1; }).length : 0;
          return '<tr><td>' + esc(m.name || 'Élève') + '</td><td>' + (x ? (x.w >= 95 ? '✓ 100 %' : (x.w || 0) + ' %') : '<span style="color:var(--muted)">pas commencée</span>') + '</td><td>' + (n ? ok + '/' + n : '—') + '</td><td>' + (x && x.remed ? x.remedOk + '/' + x.remed + ' comprises' : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
      try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    }
    /* lien d'invitation : ouvre directement la classe si déjà rejointe */
    function start() {
      if (!API.ready()) { needLogin(); return; }
      if (q) { var Q = q.toUpperCase(), sub0 = /^(fil|devoirs|videos|salle|prive|membres)$/.test(qs || '') ? qs : null, o = API.owned().filter(function (x) { return x.code === Q; })[0], j = API.joined().filter(function (x) { return x.code === Q; })[0];
        if (o || j) { q = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} tab = o ? 'prof' : 'eleve'; space(o || j, tab, sub0); if (o && sub0 === 'prive' && qp) setTimeout(function () { if (SP) go('prive', { uid: qp, name: 'Élève' }); }, 600); return; } }
      render();
    }
    start();
    var authed = user() ? user().uid : null; try { firebase.auth().onAuthStateChanged(function (u) { if (u && pbPend(u)) u = null; var id = u ? u.uid : ''; if (id === authed) return; authed = id; if (window.BrioSalle && BrioSalle.active() && !u) BrioSalle.leave(true); start(); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
