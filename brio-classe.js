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
  function user() { try { return window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser; } catch (e) { return null; } }
  function db() { try { return firebase.firestore(); } catch (e) { return null; } }
  function myName() { var n = ls('brio_prenom', '') || ''; if (typeof n === 'object') n = n.v || n.name || ''; var u = user(); return String(n || (u && u.displayName) || 'Élève').split(' ')[0].slice(0, 30); }
  function genCode() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function mine() { var m = ls('brio_classes', null) || {}; m.own = m.own || []; m.joined = m.joined || []; return m; }
  function saveMine(m) { ss('brio_classes', m); }
  function cls(code) { return db().collection('classes').doc(code); }
  function errMsg(e) { var c = (e && e.code) || ''; return /permission/.test(c) ? 'Le mode classe n’est pas encore activé dans la base (règles Firestore, GUIDE partie 8).' : /unavailable|network/.test(c) ? 'Pas de connexion.' : 'Erreur : ' + (c || (e && e.message) || 'inconnue'); }

  /* ---------------- API ---------------- */
  var API = {
    ready: function () { return !!(user() && db()); },
    owned: function () { return mine().own; }, joined: function () { return mine().joined; },
    create: function (name) { var u = user(), d = db(); if (!u || !d) return Promise.reject({ code: 'auth' }); var code = genCode(), nm = String(name || 'Ma classe').trim().slice(0, 40) || 'Ma classe';
      return cls(code).set({ name: nm, owner: u.uid, ownerName: myName(), t: Date.now() }).then(function () { var m = mine(); m.own.push({ code: code, name: nm }); saveMine(m); return code; }); },
    join: function (code) { code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); var u = user(); if (code.length !== 6) return Promise.reject({ code: 'code' }); if (!u) return Promise.reject({ code: 'auth' });
      return cls(code).get().then(function (x) { if (!x.exists) throw { code: 'absent' }; var nm = (x.data() || {}).name || 'Classe';
        return cls(code).collection('members').doc(u.uid).set({ name: myName(), t: Date.now() }, { merge: true }).then(function () { var m = mine(); if (!m.joined.some(function (c) { return c.code === code; })) m.joined.push({ code: code, name: nm }); saveMine(m); return { code: code, name: nm }; }); }); },
    leave: function (code) { var u = user(); if (u) cls(code).collection('members').doc(u.uid).delete().catch(function () {}); var m = mine(); m.joined = m.joined.filter(function (c) { return c.code !== code; }); saveMine(m); },
    assign: function (code, media) { var sl = JSON.stringify(media.slides || []); if (sl.length > 200000) return Promise.reject({ code: 'trop-gros' });
      var vid = 'v' + Date.now().toString(36), title = String(media.title || 'Vidéo').slice(0, 90);
      return cls(code).collection('videos').doc(vid).set({ title: title, lang: media.lang || 'fr', slides: sl, t: Date.now() }).then(function () {
        API.post(code, { kind: 'video', text: '🎬 Nouvelle vidéo : ' + title, vid: vid }, true).catch(function () {}); return vid; }); },
    /* ---- fil de classe ---- */
    post: function (code, m, prof) { var u = user(); if (!u) return Promise.reject({ code: 'auth' });
      var d = { uid: u.uid, name: myName(), prof: !!prof, kind: m.kind || 'msg', text: String(m.text || '').slice(0, 1000), t: Date.now() };
      if (m.re) d.re = { id: m.re.id, name: String(m.re.name || '').slice(0, 30), text: String(m.re.text || '').slice(0, 140) }; if (m.vid) d.vid = m.vid; if (m.kind === 'annonce') d.pin = true;
      if (m.kind === 'sondage') { d.opts = (m.opts || []).map(function (o) { return String(o).slice(0, 60); }).filter(Boolean).slice(0, 4); d.votes = {}; }
      return cls(code).collection('msgs').add(d); },
    msgUpd: function (code, id, patch) { return cls(code).collection('msgs').doc(id).update(patch); },
    vote: function (code, id, i) { var u = user(); if (!u) return Promise.reject({ code: 'auth' }); var pt = {}; pt['votes.' + u.uid] = i; return cls(code).collection('msgs').doc(id).update(pt); },
    msgDel: function (code, id) { return cls(code).collection('msgs').doc(id).delete(); },
    feed: function (code, fn, err) { return cls(code).collection('msgs').orderBy('t', 'desc').limit(80).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); a.reverse(); fn(a); }, err); },
    pins: function (code, fn) { return cls(code).collection('msgs').where('pin', '==', true).limit(6).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); a.sort(function (x, y) { return y.t - x.t; }); fn(a); }, function () { fn([]); }); },
    unreadCount: function (code, since) { var u = user(); return cls(code).collection('msgs').where('t', '>', since || 0).limit(30).get().then(function (s) { var n = 0; s.forEach(function (x) { if (!u || x.data().uid !== u.uid) n++; }); return n; }).catch(function () { return 0; }); },
    /* ---- messages privés élève ↔ professeur ---- */
    privSend: function (code, stuUid, text, stuName) { var u = user(); if (!u) return Promise.reject({ code: 'auth' }); var t = Date.now(), tx = String(text || '').slice(0, 1000);
      var th = cls(code).collection('prive').doc(stuUid), meta = { last: tx.slice(0, 90), t: t, by: u.uid }; if (stuName) meta.name = stuName;
      return th.collection('m').add({ from: u.uid, name: myName(), text: tx, t: t }).then(function () { return th.set(meta, { merge: true }); }); },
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
    document.head.appendChild(s); }

  function boot() {
    var host = document.getElementById('classeApp'); if (!host) return; css();
    var tab = ls('brio_classe_tab', 'eleve'), q = (location.search.match(/[?&]classe=([A-Z0-9]{6})/i) || [])[1];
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
      var J = API.joined();
      shell('<div class="bcl-card bcl-joincard"><div class="bcl-ch"><span class="bcl-ico">🔑</span><div><h2>Rejoindre une classe</h2><p class="s">Entre le code à 6 caractères donné par ton professeur.</p></div></div><div class="bcl-row"><input class="code" maxlength="6" placeholder="CODE" autocomplete="off" autocapitalize="characters" value="' + esc(q || '') + '"><button class="btn ask big" type="button" data-join>Rejoindre</button></div></div>'
        + '<div class="bcl-card"><div class="bcl-ch"><span class="bcl-ico">🏫</span><div><h2>Mes classes</h2><p class="s">' + (J.length ? 'Touche une classe pour ouvrir son espace en direct.' : 'Tu n’as encore rejoint aucune classe.') + '</p></div></div>' + (J.length ? '<div class="bcl-clist">' + J.map(function (c) { return '<button type="button" class="bcl-cls" data-c="' + c.code + '" style="--h:' + hue(c.code) + '"><span class="bcl-cls-av">' + ini(c.name) + '</span><span class="tx"><b>' + esc(c.name) + '</b><small>Code ' + c.code + '</small></span><span class="go">›</span></button>'; }).join('') + '</div>' : '') + '</div>');
      host.querySelector('[data-join]').addEventListener('click', function () { var v = host.querySelector('input.code').value; API.join(v).then(function (c) { toast('🎉 Bienvenue dans « ' + c.name + ' »'); q = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} space(c, 'eleve'); }).catch(function (e) { toast(e && e.code === 'absent' ? 'Aucune classe avec ce code.' : e && e.code === 'code' ? 'Le code a 6 caractères.' : errMsg(e)); }); });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var c = API.joined().filter(function (x) { return x.code === b.getAttribute('data-c'); })[0]; space(c, 'eleve'); }); });
      listBadges();
    }
    /* ---------- professeur : liste ---------- */
    function renderProf() {
      var O = API.owned();
      shell('<div class="bcl-card bcl-joincard"><div class="bcl-ch"><span class="bcl-ico">✨</span><div><h2>Créer une classe</h2><p class="s">Tu obtiens un code à donner aux élèves : fil de classe, messages privés, salle vocale avec partage d’écran, suivi des vidéos.</p></div></div><div class="bcl-row"><input placeholder="Nom de la classe (ex. 1ère SM 2 — Maths)" maxlength="40"><button class="btn ask big" type="button" data-new>Créer la classe</button></div></div>'
        + '<div class="bcl-card"><div class="bcl-ch"><span class="bcl-ico">🧑‍🏫</span><div><h2>Mes classes</h2><p class="s">' + (O.length ? 'Ouvre une classe pour l’animer en direct.' : 'Aucune classe pour l’instant.') + '</p></div></div>' + (O.length ? '<div class="bcl-clist">' + O.map(function (c) { return '<button type="button" class="bcl-cls" data-c="' + c.code + '" style="--h:' + hue(c.code) + '"><span class="bcl-cls-av">' + ini(c.name) + '</span><span class="tx"><b>' + esc(c.name) + '</b><small>Espace de classe</small></span><span class="bcl-code">' + c.code + '</span><span class="go">›</span></button>'; }).join('') + '</div>' : '') + '</div>');
      host.querySelector('[data-new]').addEventListener('click', function () { var nm = host.querySelector('.bcl-row input').value; API.create(nm).then(function (code) { toast('✅ Classe créée — code ' + code); renderProf(); }).catch(function (e) { toast(errMsg(e)); }); });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { space(API.owned().filter(function (x) { return x.code === b.getAttribute('data-c'); })[0], 'prof'); }); });
      listBadges();
      if (!renderProf.synced) { renderProf.synced = true; API.syncOwned().then(function (ch) { if (ch && tab === 'prof' && !SP) renderProf(); }); }
    }

    /* =================== ESPACE DE CLASSE (en direct) =================== */
    function space(c, role, sub) {
      var me = user(); if (!me) return needLogin();
      shell('<div class="bcl-sp"><div class="bcl-banner" style="--h:' + hue(c.code) + '"><button class="bcl-back" type="button" aria-label="Retour">‹ ' + (role === 'prof' ? 'Mes classes' : 'Mes classes') + '</button><div class="bcl-bt"><span class="bcl-cls-av">' + ini(c.name) + '</span><div class="tx"><h2>' + esc(c.name) + '</h2><div class="meta"><span class="bcl-on" data-on hidden><i></i><span></span></span>' + (role === 'prof' ? '<span class="bcl-code">' + c.code + '</span>' : '<span class="role">🎒 Élève</span>') + '</div></div>'
        + (role === 'prof' ? '<button class="bcl-inv" type="button" data-inv>📤 Inviter</button>' : '') + '</div></div>'
        + '<div data-live></div>'
        + '<div class="bcl-sub" role="tablist">' + [['fil', '📣 Fil'], ['videos', role === 'prof' ? '📊 Vidéos & suivi' : '🎬 Vidéos'], ['salle', '🎙️ Salle'], ['prive', role === 'prof' ? '✉️ Messages privés' : '✉️ Mon prof'], ['membres', '👥 Membres']].map(function (x) { return '<button type="button" data-s="' + x[0] + '">' + x[1] + '<span data-b="' + x[0] + '"></span></button>'; }).join('') + '</div>'
        + '<div class="bcl-card bcl-bodycard" data-body></div></div>');
      document.body.classList.add('bcl-in'); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      SP = { c: c, role: role, me: me, sub: null, unsub: [], msgs: null, pins: [], members: [], salle: [], cls: {}, priv: null, privList: [], view: null };
      var root = host.querySelector('.bcl-sp');
      root.querySelector('.bcl-back').addEventListener('click', function () { if (role === 'prof') renderProf(); else renderEleve(); });
      var inv = root.querySelector('[data-inv]'); if (inv) inv.addEventListener('click', function () { var link = location.origin + location.pathname.replace(/[^/]*$/, '') + 'classe.html?classe=' + c.code, txt = 'Rejoins notre classe « ' + c.name + ' » sur Brio : code ' + c.code + ' — ' + link; if (navigator.share) navigator.share({ title: 'Classe Brio', text: txt }).catch(function () {}); else { try { navigator.clipboard.writeText(txt); toast('Lien d’invitation copié.'); } catch (e) { prompt('Lien à partager :', txt); } } });
      root.querySelectorAll('[data-s]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-s')); }); });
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
      if (window.BrioSalle) SP.unsub.push(BrioSalle.watch(c.code, function (a) { if (SP !== sp) return; sp.salle = a; head(); if (sp.sub === 'salle') paintSalle(); if (sp.sub === 'membres') paint(); }));
      if (role === 'prof') SP.unsub.push(API.privList(c.code, function (a) { if (SP !== sp) return; sp.privList = a; badges(); if (sp.sub === 'prive' && !sp.view) paint(); }, function () {}));
      else SP.unsub.push(API.privMeta(c.code, me.uid, function (d) { if (SP !== sp) return; sp.privMeta = d; badges(); }));
      SP.tick = setInterval(function () { if (SP !== sp) return; head(); if (sp.sub === 'salle') paintTimer(); }, 1000);
      go(sub || (q && role === 'eleve' ? 'fil' : ls('brio_cls_sub', 'fil')));
    }
    function go(sub, opt) {
      if (!SP) return; (SP.subUn || []).forEach(function (u) { try { u(); } catch (e) {} }); SP.subUn = []; SP.sub = sub; SP.view = opt || null; ss('brio_cls_sub', sub);
      host.querySelectorAll('.bcl-sub [data-s]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === sub); });
      var B = host.querySelector('[data-body]'); B.innerHTML = ''; SP.body = B;
      if (sub === 'fil') buildFeed(B); else if (sub === 'videos') buildVideos(B, opt); else if (sub === 'salle') buildSalle(B); else paint();
      badges(); callBar();
    }
    function paint() { if (!SP) return; var B = SP.body; if (!B) return;
      if (SP.sub === 'fil') { paintFeed(); return; }
      if (SP.sub === 'membres') B.innerHTML = membersHtml(), bindMembers(B);
      else if (SP.sub === 'prive') buildPrive(B); }
    function online() { var now = Date.now(), n = SP.members.filter(function (m) { return now - (m.seen || 0) < ONLINE; }).length; if (now - (SP.cls.ownerSeen || 0) < ONLINE) n++; return n; }
    function head() { if (!SP) return; var on = host.querySelector('[data-on]'); if (on) { var n = online(); on.hidden = n < 1; on.querySelector('span').textContent = n + ' en ligne'; }
      var L = host.querySelector('[data-live]'); if (!L) return; var ppl = SP.salle || [], inMine = window.BrioSalle && BrioSalle.active() && BrioSalle.code() === SP.c.code;
      if (!ppl.length || inMine || SP.sub === 'salle') { if (L.innerHTML) L.innerHTML = ''; return; }
      var html = '<div class="bcl-live"><span class="ppl">' + ppl.slice(0, 4).map(function (p) { return av(p.name, p.uid, 'sm'); }).join('') + '</span><span class="tx">🎙️ Salle vocale en cours<small>' + esc(ppl.map(function (p) { return p.name; }).slice(0, 3).join(', ')) + (ppl.length > 3 ? ' +' + (ppl.length - 3) : '') + '</small></span><button type="button" data-golive>Rejoindre</button></div>';
      if (L.getAttribute('data-h') !== html) { L.innerHTML = html; L.setAttribute('data-h', html); L.querySelector('[data-golive]').addEventListener('click', function () { go('salle'); }); } }
    function badges() { if (!SP) return; var code = SP.c.code, me = SP.me.uid;
      var nf = (SP.msgs || []).filter(function (m) { return m.uid !== me && m.t > lastRead(code, 'fil'); }).length; if (SP.sub === 'fil') { nf = 0; if (SP.msgs && SP.msgs.length) markRead(code, 'fil', SP.msgs[SP.msgs.length - 1].t); }
      var np = 0; if (SP.role === 'prof') np = SP.privList.filter(function (t) { return t.by !== me && t.t > lastRead(code, 'p_' + t.uid); }).length; else if (SP.privMeta && SP.privMeta.by !== me && SP.privMeta.t > lastRead(code, 'p_' + me)) np = 1;
      if (SP.sub === 'prive' && SP.role !== 'prof') np = 0;
      set('fil', nf); set('prive', np);
      function set(k, n) { var e = host.querySelector('[data-b="' + k + '"]'); if (e) e.innerHTML = n ? '<span class="bcl-badge">' + (n > 29 ? '30+' : n) + '</span>' : ''; } }

    /* ---------------- FIL ---------------- */
    function buildFeed(B) {
      var prof = SP.role === 'prof', kinds = prof ? [['msg', '💬 Message'], ['annonce', '📌 Annonce'], ['sondage', '📊 Sondage']] : [['msg', '💬 Message'], ['question', '❓ Question au prof']];
      B.innerHTML = '<div class="bcl-pins" data-pins></div><div class="bcl-feed" data-feed><p class="s">Chargement…</p></div>'
        + '<div class="bcl-comp"><div class="bcl-replying" data-rep hidden></div><div class="kinds">' + kinds.map(function (k, i) { return '<button type="button" data-k="' + k[0] + '"' + (i ? '' : ' class="on"') + '>' + k[1] + '</button>'; }).join('') + '</div>'
        + '<div class="bcl-popts" data-popts hidden><input maxlength="60" placeholder="Réponse A"><input maxlength="60" placeholder="Réponse B"><input maxlength="60" placeholder="Réponse C (facultatif)"><input maxlength="60" placeholder="Réponse D (facultatif)"></div>'
        + '<div class="in"><textarea rows="1" maxlength="1000" placeholder="Écris à ta classe… (formules : $x^2$)"></textarea><button class="bcl-send" type="button" title="Envoyer" disabled>➤</button></div></div>';
      var ta = B.querySelector('textarea'), send = B.querySelector('.bcl-send'), kind = 'msg', last = 0;
      var PO = B.querySelector('[data-popts]');
      B.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { kind = b.getAttribute('data-k'); B.querySelectorAll('[data-k]').forEach(function (x) { x.classList.toggle('on', x === b); }); PO.hidden = kind !== 'sondage'; ta.placeholder = kind === 'sondage' ? 'La question du sondage (ex. Qui a compris la dérivée ?)' : kind === 'annonce' ? 'Ton annonce (épinglée en haut du fil)…' : kind === 'question' ? 'Ta question au prof (visible par la classe)…' : 'Écris à ta classe… (formules : $x^2$)'; ta.focus(); }); });
      var grow = function () { ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight) + 'px'; send.disabled = !ta.value.trim(); };
      ta.addEventListener('input', grow);
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doSend(); } });
      send.addEventListener('click', doSend);
      function doSend() { var t = ta.value.trim(); if (!t || !SP) return; if (Date.now() - last < 1500) { toast('Doucement 🙂'); return; } last = Date.now();
        var m = { kind: kind, text: t }; if (SP.reply) m.re = SP.reply;
        if (kind === 'sondage') { m.opts = [].map.call(PO.querySelectorAll('input'), function (i) { return i.value.trim(); }).filter(Boolean); if (m.opts.length < 2) { toast('Écris au moins 2 réponses.'); return; } }
        send.disabled = true;
        API.post(SP.c.code, m, prof).then(function () { ta.value = ''; grow(); setReply(null); if (kind === 'annonce' || kind === 'sondage') { PO.querySelectorAll('input').forEach(function (i) { i.value = ''; }); B.querySelector('[data-k="msg"]').click(); } }).catch(function (e) { toast(errMsg(e)); send.disabled = false; }); }
      paintPins(); paintFeed(true);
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
        var tag = m.prof ? '<span class="bcl-tag">Prof</span>' : '', kt = m.kind === 'sondage' ? '<span class="bcl-tag">📊 Sondage' + (m.closed ? ' · clos' : '') + '</span>' : m.kind === 'annonce' ? '<span class="bcl-tag">📌 Annonce</span>' : m.kind === 'question' ? (m.done ? '<span class="bcl-tag ok">✓ Résolue</span>' : '<span class="bcl-tag q">❓ Question</span>') : '';
        var extra = m.kind === 'sondage' ? pollHtml(m, me, prof) : m.kind === 'video' && m.vid ? '<button class="bcl-go" type="button" data-vid="' + esc(m.vid) + '">▶ Regarder</button>' : m.kind === 'appel' ? '<button class="bcl-go" type="button" data-sal>🎙️ Aller dans la salle</button>' : '';
        var acts = '<button type="button" data-rep="' + m.id + '">↩ Répondre</button>'
          + (prof && m.kind !== 'video' ? '<button type="button" data-pin="' + m.id + '">' + (m.pin ? 'Désépingler' : '📌 Épingler') + '</button>' : '')
          + (m.kind === 'question' && (prof || m.uid === me) ? '<button type="button" data-done="' + m.id + '">' + (m.done ? 'Rouvrir' : '✓ Résolue') + '</button>' : '')
          + (prof || m.uid === me ? '<button type="button" data-del="' + m.id + '">🗑 Supprimer</button>' : '');
        return sep + '<div class="bcl-m k-' + esc(m.kind || 'msg') + '" data-id="' + m.id + '">' + av(m.name, m.uid) + '<div class="bd"><div class="hd"><b>' + esc(m.name || 'Élève') + '</b>' + tag + kt + '<time>' + ago(m.t) + '</time></div>'
          + (m.re ? '<div class="bcl-re">↩ ' + esc(m.re.name) + ' : ' + rich(m.re.text) + '</div>' : '') + '<div class="tx">' + rich(m.text) + '</div>' + extra + '<div class="act">' + acts + '</div></div></div>'; }).join('');
      var byId = {}; SP.msgs.forEach(function (m) { byId[m.id] = m; });
      F.querySelectorAll('[data-rep]').forEach(function (b) { b.addEventListener('click', function () { setReply(byId[b.getAttribute('data-rep')]); }); });
      F.querySelectorAll('[data-pin]').forEach(function (b) { b.addEventListener('click', function () { var m = byId[b.getAttribute('data-pin')]; API.msgUpd(SP.c.code, m.id, { pin: !m.pin }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-done]').forEach(function (b) { b.addEventListener('click', function () { var m = byId[b.getAttribute('data-done')]; API.msgUpd(SP.c.code, m.id, { done: !m.done }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Supprimer ce message ?')) return; API.msgDel(SP.c.code, b.getAttribute('data-del')).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-vote]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-vote').split(':'); API.vote(SP.c.code, a[0], +a[1]).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-pclose]').forEach(function (b) { b.addEventListener('click', function () { var m = byId[b.getAttribute('data-pclose')]; API.msgUpd(SP.c.code, m.id, { closed: !m.closed }).catch(function (e) { toast(errMsg(e)); }); }); });
      F.querySelectorAll('[data-vid]').forEach(function (b) { b.addEventListener('click', function () { go('videos', { vid: b.getAttribute('data-vid') }); }); });
      F.querySelectorAll('[data-sal]').forEach(function (b) { b.addEventListener('click', function () { go('salle'); }); });
      mathify(F); if (near) F.scrollTop = F.scrollHeight;
      if (SP.msgs.length) markRead(SP.c.code, 'fil', SP.msgs[SP.msgs.length - 1].t);
    }

    /* ---------------- VIDÉOS ---------------- */
    function buildVideos(B, opt) {
      var c = SP.c;
      if (SP.role === 'prof') { B.innerHTML = '<div data-d><p class="s">Chargement du tableau de bord…</p></div>'; dashInto(B.querySelector('[data-d]'), c, opt && opt.vid); return; }
      B.innerHTML = '<div class="bcl-list" data-l><p class="s">Chargement des vidéos…</p></div><div data-player></div>';
      API.videos(c.code).then(function (vs) { var L = B.querySelector('[data-l]'); if (!L) return; if (!vs.length) { L.innerHTML = '<p class="s">Ton professeur n’a pas encore envoyé de vidéo.</p>'; return; }
        L.innerHTML = vs.map(function (v) { return '<button type="button" class="bcl-item" data-v="' + v.id + '"><span class="ic">🎬</span><span class="tx"><b>' + esc(v.title) + '</b><small>' + new Date(v.t).toLocaleDateString() + '</small></span><span class="bcl-mine" data-m="' + v.id + '"></span><span>›</span></button>'; }).join('');
        vs.forEach(function (v) { API.myResult(c.code, v.id).then(function (r) { var el = L.querySelector('[data-m="' + v.id + '"]'); if (el && r) el.innerHTML = '<small>' + (r.w >= 95 ? '✓ vue' : (r.w || 0) + ' %') + '</small>'; }); });
        var open = function (v) { var P = B.querySelector('[data-player]'); P.innerHTML = '<div class="bcl-card" style="margin-top:12px"><div class="cp-msg ai bmedia" data-host></div></div>';
          var sl = []; try { sl = JSON.parse(v.slides || '[]'); } catch (e) {} if (window.BrioVideo) window.BrioVideo.lessonCard(P.querySelector('[data-host]'), sl, v.lang || 'fr', v.title, { cls: { code: c.code, vid: v.id } }); try { P.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} };
        L.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { open(vs.filter(function (x) { return x.id === b.getAttribute('data-v'); })[0]); }); });
        if (opt && opt.vid) { var v0 = vs.filter(function (x) { return x.id === opt.vid; })[0]; if (v0) open(v0); } })
        .catch(function (e) { var L = B.querySelector('[data-l]'); if (L) L.innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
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
      return '<p class="s">' + M.length + ' élève' + (M.length > 1 ? 's' : '') + ' · ' + online() + ' en ligne maintenant</p>' + row(cl.ownerName || 'Professeur', cl.owner || 'prof', cl.ownerSeen, true) + M.map(function (m) { return row(m.name, m.uid, m.seen || m.t, false); }).join('');
    }
    function bindMembers(B) {
      B.querySelectorAll('[data-kick]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Retirer ' + b.getAttribute('data-nm') + ' de la classe ?')) return; API.kick(SP.c.code, b.getAttribute('data-kick')).then(function () { toast('Élève retiré.'); }).catch(function (e) { toast(errMsg(e)); }); }); });
      B.querySelectorAll('[data-msg]').forEach(function (b) { b.addEventListener('click', function () { go('prive', { uid: b.getAttribute('data-msg'), name: b.getAttribute('data-nm') }); }); });
    }

    /* ---------------- SALLE VOCALE + ATELIER ---------------- */
    function buildSalle(B) {
      B.innerHTML = '<div class="bcl-room"><div class="bcl-stage" data-stage hidden></div><div data-call></div><details class="bcl-card bcl-diag" data-diag hidden><summary>🔧 Diagnostic de l’appel <small>(si quelqu’un n’entend rien)</small></summary><div data-dg><p class="s">Analyse…</p></div></details>'
        + '<div class="bcl-card bcl-pad" style="padding:14px"><h3 style="margin:0 0 4px;font-size:1rem">📝 Tableau commun</h3><p class="s">Tout le monde écrit ici en direct : énoncé, étapes, idées. (formules en texte : x^2, √, ≤ …)</p><textarea maxlength="4000" placeholder="Écrivez ensemble ici…"></textarea><div class="meta" data-pm></div></div>'
        + '<div class="bcl-card" style="padding:14px"><h3 style="margin:0 0 8px;font-size:1rem">⏱️ Minuteur commun</h3><div class="bcl-timer"><span class="clk" data-clk>--:--</span><button class="bcl-mini" type="button" data-tm="10">10 min</button><button class="bcl-mini" type="button" data-tm="25">25 min</button><button class="bcl-mini" type="button" data-tm="45">45 min</button><button class="bcl-mini" type="button" data-tm="0">Arrêter</button><small class="s" data-tl style="margin:0"></small></div></div></div>';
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
      if (!r.turn) tips.push('📶 Pas de relais configuré : en 4G/5G la connexion peut échouer (GUIDE partie 10).');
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
      G.hidden = false; vids.sort(function (a, b) { return (a.kind === 'screen' ? 0 : 1) - (b.kind === 'screen' ? 0 : 1); });
      var keys = vids.map(function (v) { return v.key; }).join('|');
      if (G.getAttribute('data-k') !== keys) {
        G.setAttribute('data-k', keys);
        G.innerHTML = vids.map(function (v, i) { return '<figure class="bcl-vid ' + (i === 0 ? 'main' : 'pip') + ' k-' + v.kind + '" data-vk="' + v.key + '"><video autoplay playsinline muted></video><figcaption>' + (v.kind === 'screen' ? '🖥️ Écran' : '📷 Caméra') + ' · ' + esc(v.local ? 'toi' : v.name) + '</figcaption><button type="button" class="fs" title="Plein écran">⛶</button></figure>'; }).join('');
        G.querySelectorAll('.fs').forEach(function (b) { b.addEventListener('click', function () { var f = b.closest('figure'); try { (f.requestFullscreen || f.webkitRequestFullscreen).call(f); } catch (e) { var v = f.querySelector('video'); try { v.webkitEnterFullscreen(); } catch (x) {} } }); });
        G.querySelectorAll('.bcl-vid.pip').forEach(function (f) { f.addEventListener('click', function (e) { if (e.target.closest('.fs')) return; var m = G.querySelector('.bcl-vid.main'); if (m) { m.classList.replace('main', 'pip'); f.classList.replace('pip', 'main'); G.insertBefore(f, G.firstChild); } }); });
      }
      vids.forEach(function (v) { var f = G.querySelector('[data-vk="' + v.key + '"]'), el = f && f.querySelector('video'); if (!el) return;
        if (!el.srcObject || el.srcObject.getVideoTracks()[0] !== v.track) { el.srcObject = new MediaStream([v.track]); el.play().catch(function () {}); } f.classList.toggle('mirror', v.local && v.kind === 'cam'); });
    }
    function paintSalle() {
      if (!SP || SP.sub !== 'salle') return; paintStage(); var C = host.querySelector('[data-call]'); if (!C) return;
      var BS = window.BrioSalle, c = SP.c, prof = SP.role === 'prof', st = BS ? BS.state() : { active: false }, here = SP.salle || [], cl = SP.cls || {};
      if (!BS || !BS.supported()) { C.innerHTML = '<div class="bcl-card bcl-hero"><div class="big">🎙️</div><h3>Salle vocale</h3><p class="s">Ce navigateur ne permet pas les appels audio. Utilise Chrome, Edge, Safari récent ou Firefox.</p></div>'; return; }
      if (st.active && st.code !== c.code) { C.innerHTML = '<div class="bcl-card bcl-hero"><div class="big">📞</div><h3>Tu es déjà dans la salle d’une autre classe</h3><div class="btns"><button class="btn" type="button" data-lv>Quitter l’autre salle</button></div></div>'; C.querySelector('[data-lv]').addEventListener('click', function () { BS.leave(); }); return; }
      if (!st.active) {
        var profIn = here.some(function (p) { return p.prof; }), free = cl.voiceFree !== false, locked = !prof && !free && !profIn;
        C.innerHTML = '<div class="bcl-card bcl-hero"><div class="big">🎙️</div><h3>Salle vocale de la classe</h3><p class="s">Parlez ensemble pour réviser, poser des questions, résoudre un exercice à plusieurs. Jusqu’à 8 personnes · l’audio va directement d’un appareil à l’autre, chiffré.</p>'
          + (here.length ? '<p style="margin:6px 0"><b>' + here.length + ' dans la salle :</b> ' + esc(here.map(function (p) { return p.name + (p.prof ? ' (prof)' : ''); }).join(', ')) + '</p>' : '<p class="s">Personne pour l’instant.</p>')
          + (locked ? '<p class="s">🔒 La salle s’ouvre quand ton professeur la rejoint.</p>' : '<div class="btns"><button class="btn ask" type="button" data-join>🎤 Rejoindre avec mon micro</button><button class="btn" type="button" data-listen>🎧 Écouter seulement</button></div>')
          + (prof ? '<label class="bcl-switch" style="justify-content:center;margin-top:14px"><input type="checkbox" data-free' + (free ? ' checked' : '') + '>Les élèves peuvent utiliser la salle sans moi</label>' : '') + '</div>';
        var j = function (lo) { var btn = C.querySelector(lo ? '[data-listen]' : '[data-join]'); if (btn) { btn.disabled = true; btn.textContent = '⏳ Connexion…'; }
          BS.join(c.code, { uid: SP.me.uid, name: myName(), prof: prof }, { listenOnly: lo }).then(function (r) {
            if (r && r.first) API.post(c.code, { kind: 'appel', text: '🎙️ ' + myName() + ' a ouvert la salle vocale. Rejoignez-moi !' }, prof).catch(function () {});
            toast('🎙️ Tu es dans la salle.'); paintSalle(); })
            .catch(function (e) { paintSalle(); var k = e && e.code; toast(k === 'pleine' ? 'La salle est pleine (8 personnes).' : k === 'micro' ? (e.name === 'NotAllowedError' ? '🎤 Micro refusé : autorise-le (icône 🔒 à gauche de l’adresse) ou choisis « Écouter seulement ».' : '🎤 Aucun micro trouvé : choisis « Écouter seulement ».') : k === 'support' ? 'Appels non disponibles sur ce navigateur.' : errMsg(e)); }); };
        var jb = C.querySelector('[data-join]'); if (jb) jb.addEventListener('click', function () { j(false); });
        var lb = C.querySelector('[data-listen]'); if (lb) lb.addEventListener('click', function () { j(true); });
        var fr = C.querySelector('[data-free]'); if (fr) fr.addEventListener('change', function () { API.setClass(c.code, { voiceFree: fr.checked }).then(function () { toast(fr.checked ? 'Salle libre pour les élèves.' : 'Salle ouverte seulement en ta présence.'); }).catch(function (e) { toast(errMsg(e)); }); });
        return;
      }
      /* en appel */
      var ppl = st.people.slice().sort(function (a, b) { return (b.hand ? 1 : 0) - (a.hand ? 1 : 0) || (a.hand || 0) - (b.hand || 0) || (b.prof ? 1 : 0) - (a.prof ? 1 : 0); });
      var tile = function (p, isMe) { var stt = isMe ? (st.listenOnly ? '🎧 écoute seule' : st.mic ? 'micro ouvert' : 'micro coupé') : p.conn === 'ok' ? (p.relay ? 'connecté · relais' : 'connecté') : p.conn === 'echec' ? '⚠️ connexion impossible' : p.conn === 'instable' ? 'réseau instable…' : 'connexion…';
        var mic = isMe ? st.mic : p.mic, hand = isMe ? st.hand : p.hand;
        return '<div class="bcl-tile' + ((isMe ? st.talk : p.talk) ? ' talk' : '') + (hand ? ' hand' : '') + '"><span class="fl"><span>' + (hand ? '✋' : '') + '</span><span>' + (mic ? '' : '🔇') + '</span></span>' + av(isMe ? myName() : p.name, isMe ? SP.me.uid : p.uid, 'lg') + '<b>' + esc(isMe ? 'Moi' : p.name) + (p && p.prof && !isMe ? ' · prof' : '') + '</b><small>' + stt + ((isMe ? st.myScreen : p.screen) ? ' · 🖥️' : '') + ((isMe ? st.myCam : p.cam) ? ' · 📷' : '') + '</small>'
          + (prof && !isMe ? '<span class="pa">' + (p.mic ? '<button class="bcl-mini" type="button" data-mu="' + p.uid + '">🔇 Couper</button>' : '') + (p.hand ? '<button class="bcl-mini" type="button" data-lh="' + p.uid + '">Baisser ✋</button>' : '') + '</span>' : '') + '</div>'; };
      var html = '<div class="bcl-card" style="padding:14px"><div class="bcl-grid">' + tile(null, true) + ppl.map(function (p) { return tile(p, false); }).join('') + '</div>'
        + (ppl.length ? '' : '<p class="s" style="text-align:center;margin-top:10px">Tu es seul·e pour l’instant. Les autres voient « Salle vocale en cours » et peuvent te rejoindre.</p>')
        + (st.blocked ? '<p style="text-align:center"><button class="btn ask" type="button" data-unb>🔊 Activer le son</button></p>' : '')
        + (st.skew != null && Math.abs(st.skew) > 60 ? '<p class="s" style="text-align:center;color:#c98a00">🕒 L’heure de cet appareil est décalée de ' + Math.round(Math.abs(st.skew) / 60) + ' min. Active « heure automatique » dans les réglages.</p>' : '')
        + '<div class="bcl-ctrl">' + (st.listenOnly ? '' : '<button class="bcl-cb' + (st.mic ? '' : ' off') + '" type="button" data-mic><span>' + (st.mic ? '🎤' : '🔇') + '</span>' + (st.mic ? 'Micro' : 'Micro coupé') + '</button>')
        + '<button class="bcl-cb' + (st.hand ? ' on' : '') + '" type="button" data-hand><span>✋</span>' + (st.hand ? 'Main levée' : 'Lever la main') + '</button>'
        + (prof ? (st.canScreen ? '<button class="bcl-cb' + (st.myScreen ? ' share' : '') + '" type="button" data-scr><span>🖥️</span>' + (st.myScreen ? 'Arrêter l’écran' : 'Partager l’écran') + '</button>' : '')
          + '<button class="bcl-cb' + (st.myCam ? ' share' : '') + '" type="button" data-cam><span>📷</span>' + (st.myCam ? 'Couper la caméra' : 'Ma caméra') + '</button>'
          + '<button class="bcl-cb" type="button" data-muall><span>🤫</span>Tout couper</button><button class="bcl-cb" type="button" data-close><span>⛔</span>Fermer la salle</button>' : '')
        + '<button class="bcl-cb end" type="button" data-leave><span>📞</span>Quitter</button></div>'
        + (prof && !st.turn ? '<p class="s" style="text-align:center;font-size:.76rem">Astuce : si un élève en 4G reste sur « connexion… », active le relais TURN (GUIDE, partie 10).</p>' : '') + '</div>';
      if (C.getAttribute('data-h') === html) return; C.setAttribute('data-h', html); C.innerHTML = html;
      var on = function (sel, f) { var e = C.querySelector(sel); if (e) e.addEventListener('click', f); };
      on('[data-mic]', function () { BS.toggleMic(); });
      var shErr = function (e) { var n = e && (e.name || e.code); toast(n === 'NotAllowedError' ? 'Partage refusé (autorise-le dans le navigateur).' : n === 'ecran' ? 'Le partage d’écran n’existe pas sur ce téléphone : utilise un ordinateur.' : n === 'NotFoundError' ? 'Aucune caméra trouvée.' : 'Partage impossible : ' + (n || 'erreur')); };
      on('[data-scr]', function () { if (st.myScreen) BS.stopScreen(); else BS.shareScreen().then(function () { toast('🖥️ Ton écran est partagé avec la salle.'); }).catch(shErr); });
      on('[data-cam]', function () { if (st.myCam) BS.stopCam(); else BS.shareCam().then(function () { toast('📷 Ta caméra est visible par la salle.'); }).catch(shErr); }); on('[data-hand]', function () { BS.hand(); }); on('[data-unb]', function () { BS.unblock(); });
      on('[data-leave]', function () { BS.leave(); }); on('[data-muall]', function () { BS.muteAll(); toast('🤫 Micros des élèves coupés.'); });
      on('[data-close]', function () { if (confirm('Fermer la salle pour tout le monde ?')) BS.closeRoom(c.code).then(function () { toast('Salle fermée.'); }); });
      C.querySelectorAll('[data-mu]').forEach(function (b) { b.addEventListener('click', function () { BS.muteUser(b.getAttribute('data-mu')); }); });
      C.querySelectorAll('[data-lh]').forEach(function (b) { b.addEventListener('click', function () { BS.lowerHand(b.getAttribute('data-lh')); }); });
    }
    /* barre d'appel flottante (quand on est en appel mais ailleurs dans la page) */
    function callBar() {
      var BS = window.BrioSalle, bar = document.getElementById('bslBar'); if (!BS) return;
      if (!bar) { bar = document.createElement('div'); bar.id = 'bslBar'; bar.hidden = true; document.body.appendChild(bar); }
      var st = BS.state(), show = st.active && !(SP && SP.sub === 'salle' && SP.c.code === st.code);
      bar.hidden = !show; if (!show) return;
      var shared = BS.videos().some(function (v) { return !v.local; });
      var html = '<span class="lv"></span><span>🎙️ <span class="lbl">' + (shared ? 'Écran partagé · ' : 'En salle vocale · ') + '</span>' + (st.people.length + 1) + '</span>' + (st.listenOnly ? '' : '<button type="button" data-bm>' + (st.mic ? '🎤' : '🔇') + '</button>') + '<button type="button" data-bo>Ouvrir</button><button type="button" class="end" data-bq>Quitter</button>';
      if (bar.getAttribute('data-h') === html) return; bar.setAttribute('data-h', html); bar.innerHTML = html;
      var bm = bar.querySelector('[data-bm]'); if (bm) bm.addEventListener('click', function () { BS.toggleMic(); });
      bar.querySelector('[data-bq]').addEventListener('click', function () { BS.leave(); });
      bar.querySelector('[data-bo]').addEventListener('click', function () { var code = st.code; if (SP && SP.c.code === code) { go('salle'); return; }
        var c = API.owned().filter(function (x) { return x.code === code; })[0], role = 'prof'; if (!c) { c = API.joined().filter(function (x) { return x.code === code; })[0]; role = 'eleve'; } if (c) { tab = role; space(c, role, 'salle'); } });
    }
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
      if (q) { var j = API.joined().filter(function (x) { return x.code === q.toUpperCase(); })[0]; if (j) { q = null; tab = 'eleve'; space(j, 'eleve'); return; } }
      render();
    }
    start();
    var authed = user() ? user().uid : null; try { firebase.auth().onAuthStateChanged(function (u) { var id = u ? u.uid : ''; if (id === authed) return; authed = id; if (window.BrioSalle && BrioSalle.active() && !u) BrioSalle.leave(true); start(); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
