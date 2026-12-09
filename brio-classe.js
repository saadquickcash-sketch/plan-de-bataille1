/* =========================================================================
   Brio — MODE CLASSE
   Le professeur crée une classe (code à 6 caractères), y envoie des vidéos de
   cours ; les élèves rejoignent avec le code, regardent les vidéos (avec leur
   voix Brio), répondent aux questions « À toi de jouer ». Le professeur voit :
   qui a regardé, jusqu'où, la réussite à chaque question, et les passages les
   plus revus (ce qu'il faut réexpliquer en classe).
   Firestore : classes/{code} · members/{uid} · videos/{vid} · results/{uid__vid}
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
      var vid = 'v' + Date.now().toString(36); return cls(code).collection('videos').doc(vid).set({ title: String(media.title || 'Vidéo').slice(0, 90), lang: media.lang || 'fr', slides: sl, t: Date.now() }).then(function () { return vid; }); },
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
  function css() { if (document.getElementById('bclCss')) return; var s = document.createElement('style'); s.id = 'bclCss';
    s.textContent = '.bcl{display:grid;gap:16px}.bcl-card{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:18px}.bcl-card h2{margin:0 0 6px;font-size:1.15rem}.bcl-card p.s{margin:0 0 12px;color:var(--muted);font-size:.88rem}'
      + '.bcl-tabs{display:flex;gap:8px}.bcl-tabs button{font:inherit;font-weight:800;font-size:.9rem;padding:10px 16px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:inherit;cursor:pointer}.bcl-tabs button.on{background:var(--royal,#4b3fa7);border-color:var(--royal,#4b3fa7);color:#fff}'
      + '.bcl-row{display:flex;gap:8px;flex-wrap:wrap}.bcl-row input{flex:1;min-width:160px;font:inherit;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-2,transparent);color:inherit}.bcl-row input.code{text-transform:uppercase;letter-spacing:.2em;font-weight:800;max-width:180px}'
      + '.bcl-list{display:grid;gap:8px}.bcl-item{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--border);border-radius:14px;cursor:pointer;background:transparent;color:inherit;font:inherit;text-align:left;width:100%}.bcl-item:hover{border-color:var(--royal,#4b3fa7)}'
      + '.bcl-item .ic{font-size:1.4rem}.bcl-item .tx{flex:1;min-width:0}.bcl-item b{display:block}.bcl-item small{color:var(--muted);font-size:.78rem}.bcl-code{font-family:JetBrains Mono,monospace;font-weight:800;letter-spacing:.15em;background:var(--surface-2,rgba(0,0,0,.05));padding:4px 10px;border-radius:8px}'
      + '.bcl-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}.bcl-kpi div{border:1px solid var(--border);border-radius:14px;padding:12px}.bcl-kpi b{display:block;font-size:1.5rem}.bcl-kpi span{font-size:.78rem;color:var(--muted)}'
      + '.bcl-bar{height:8px;border-radius:9px;background:var(--surface-2,rgba(0,0,0,.07));overflow:hidden}.bcl-bar i{display:block;height:100%;background:linear-gradient(90deg,#4b3fa7,#86e3ad)}'
      + '.bcl-tbl{width:100%;border-collapse:collapse;font-size:.85rem}.bcl-tbl th,.bcl-tbl td{padding:8px 6px;border-bottom:1px solid var(--border);text-align:left}.bcl-tbl th{font-size:.74rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}'
      + '.bcl-q{display:grid;grid-template-columns:1fr 140px 48px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--border);font-size:.86rem}.bcl-q:last-child{border-bottom:0}.bcl-hot{display:flex;align-items:center;gap:8px;font-size:.86rem;padding:6px 0}.bcl-hot b{min-width:28px;color:#c2368a}'
      + '.bcl-v{display:grid;gap:12px}.bcl-v .head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bcl-back{font:inherit;border:0;background:none;color:var(--royal,#4b3fa7);font-weight:800;cursor:pointer;padding:0}';
    document.head.appendChild(s); }
  function boot() {
    var host = document.getElementById('classeApp'); if (!host) return; css();
    var tab = ls('brio_classe_tab', 'eleve'), q = (location.search.match(/[?&]classe=([A-Z0-9]{6})/i) || [])[1];
    if (q) tab = 'eleve';
    function shell(inner) { host.innerHTML = '<div class="bcl"><div class="bcl-tabs"><button type="button" data-t="eleve"' + (tab === 'eleve' ? ' class="on"' : '') + '>🎒 Je suis élève</button><button type="button" data-t="prof"' + (tab === 'prof' ? ' class="on"' : '') + '>🧑‍🏫 Je suis professeur</button></div>' + inner + '</div>';
      host.querySelectorAll('[data-t]').forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-t'); ss('brio_classe_tab', tab); render(); }); }); }
    function needLogin() { shell('<div class="bcl-card"><h2>Connecte-toi d’abord</h2><p class="s">Le mode classe relie les comptes des élèves et du professeur. Clique sur « Compte » en haut à droite.</p><button class="btn ask" type="button" onclick="document.getElementById(\'acctBtn\')&&document.getElementById(\'acctBtn\').click()">Se connecter</button></div>'); }
    function render() { if (!API.ready()) { needLogin(); return; } if (tab === 'prof') renderProf(); else renderEleve(); }
    /* ---------- élève ---------- */
    function renderEleve() {
      var J = API.joined();
      shell('<div class="bcl-card"><h2>Rejoindre une classe</h2><p class="s">Entre le code donné par ton professeur.</p><div class="bcl-row"><input class="code" maxlength="6" placeholder="CODE" value="' + esc(q || '') + '"><button class="btn ask" type="button" data-join>Rejoindre</button></div></div>'
        + '<div class="bcl-card"><h2>Mes classes</h2>' + (J.length ? '<div class="bcl-list">' + J.map(function (c) { return '<button type="button" class="bcl-item" data-c="' + c.code + '"><span class="ic">🏫</span><span class="tx"><b>' + esc(c.name) + '</b><small>Code ' + c.code + '</small></span><span>›</span></button>'; }).join('') + '</div>' : '<p class="s">Tu n’as encore rejoint aucune classe.</p>') + '</div>');
      host.querySelector('[data-join]').addEventListener('click', function () { var v = host.querySelector('input.code').value; API.join(v).then(function (c) { toast('🎉 Bienvenue dans « ' + c.name + ' »'); q = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} openClassEleve(c); }).catch(function (e) { toast(e && e.code === 'absent' ? 'Aucune classe avec ce code.' : e && e.code === 'code' ? 'Le code a 6 caractères.' : errMsg(e)); }); });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var c = API.joined().filter(function (x) { return x.code === b.getAttribute('data-c'); })[0]; openClassEleve(c); }); });
    }
    function openClassEleve(c) {
      shell('<div class="bcl-card bcl-v"><div class="head"><button class="bcl-back" type="button">‹ Mes classes</button><h2 style="margin:0">🏫 ' + esc(c.name) + '</h2></div><div class="bcl-list" data-l><p class="s">Chargement des vidéos…</p></div></div><div data-player></div>');
      host.querySelector('.bcl-back').addEventListener('click', renderEleve);
      API.videos(c.code).then(function (vs) { var L = host.querySelector('[data-l]'); if (!vs.length) { L.innerHTML = '<p class="s">Ton professeur n’a pas encore envoyé de vidéo.</p>'; return; }
        L.innerHTML = vs.map(function (v) { return '<button type="button" class="bcl-item" data-v="' + v.id + '"><span class="ic">🎬</span><span class="tx"><b>' + esc(v.title) + '</b><small>' + new Date(v.t).toLocaleDateString() + '</small></span><span class="bcl-mine" data-m="' + v.id + '"></span><span>›</span></button>'; }).join('');
        vs.forEach(function (v) { API.myResult(c.code, v.id).then(function (r) { var el = L.querySelector('[data-m="' + v.id + '"]'); if (el && r) el.innerHTML = '<small>' + (r.w >= 95 ? '✓ vue' : (r.w || 0) + ' %') + '</small>'; }); });
        L.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { var v = vs.filter(function (x) { return x.id === b.getAttribute('data-v'); })[0]; var P = host.querySelector('[data-player]'); P.innerHTML = '<div class="bcl-card"><div class="cp-msg ai bmedia" data-host></div></div>';
          var sl = []; try { sl = JSON.parse(v.slides || '[]'); } catch (e) {} if (window.BrioVideo) window.BrioVideo.lessonCard(P.querySelector('[data-host]'), sl, v.lang || 'fr', v.title, { cls: { code: c.code, vid: v.id } }); try { P.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }); }); })
        .catch(function (e) { host.querySelector('[data-l]').innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
    }
    /* ---------- professeur ---------- */
    function renderProf() {
      var O = API.owned();
      shell('<div class="bcl-card"><h2>Créer une classe</h2><p class="s">Tu obtiens un code à donner aux élèves. Ensuite, depuis n’importe quelle vidéo de Brio, bouton « 🏫 Envoyer à ma classe ».</p><div class="bcl-row"><input placeholder="Nom de la classe (ex. 1ère SM 2 — Maths)" maxlength="40"><button class="btn ask" type="button" data-new>Créer</button></div></div>'
        + '<div class="bcl-card"><h2>Mes classes</h2>' + (O.length ? '<div class="bcl-list">' + O.map(function (c) { return '<button type="button" class="bcl-item" data-c="' + c.code + '"><span class="ic">🧑‍🏫</span><span class="tx"><b>' + esc(c.name) + '</b><small>Tableau de bord</small></span><span class="bcl-code">' + c.code + '</span><span>›</span></button>'; }).join('') + '</div>' : '<p class="s">Aucune classe pour l’instant.</p>') + '</div>');
      host.querySelector('[data-new]').addEventListener('click', function () { var nm = host.querySelector('.bcl-row input').value; API.create(nm).then(function (code) { toast('✅ Classe créée — code ' + code); renderProf(); }).catch(function (e) { toast(errMsg(e)); }); });
      host.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { dash(API.owned().filter(function (x) { return x.code === b.getAttribute('data-c'); })[0]); }); });
    }
    function dash(c) {
      var link = location.origin + location.pathname.replace(/[^/]*$/, '') + 'classe.html?classe=' + c.code;
      shell('<div class="bcl-card bcl-v"><div class="head"><button class="bcl-back" type="button">‹ Mes classes</button><h2 style="margin:0">🧑‍🏫 ' + esc(c.name) + '</h2><span class="bcl-code">' + c.code + '</span><button class="btn" type="button" data-inv>📤 Inviter les élèves</button></div><div data-d><p class="s">Chargement du tableau de bord…</p></div></div>');
      host.querySelector('.bcl-back').addEventListener('click', renderProf);
      host.querySelector('[data-inv]').addEventListener('click', function () { var txt = 'Rejoins notre classe « ' + c.name + ' » sur Brio : code ' + c.code + ' — ' + link; if (navigator.share) navigator.share({ title: 'Classe Brio', text: txt }).catch(function () {}); else { try { navigator.clipboard.writeText(txt); toast('Lien d’invitation copié.'); } catch (e) { prompt('Lien à partager :', txt); } } });
      Promise.all([API.members(c.code), API.videos(c.code), API.results(c.code)]).then(function (R) {
        var mem = R[0], vs = R[1], res = R[2], D = host.querySelector('[data-d]');
        if (!vs.length) { D.innerHTML = '<div class="bcl-kpi"><div><b>' + mem.length + '</b><span>élève(s) inscrit(s)</span></div></div><p class="s">Aucune vidéo envoyée. Ouvre une vidéo dans le chat de Brio → « 🏫 Envoyer à ma classe ».</p>'; return; }
        D.innerHTML = '<div class="bcl-kpi"><div><b>' + mem.length + '</b><span>élèves inscrits</span></div><div><b>' + vs.length + '</b><span>vidéos envoyées</span></div><div><b>' + res.length + '</b><span>visionnages</span></div></div><div class="bcl-list">' + vs.map(function (v) { var rr = res.filter(function (x) { return x.vid === v.id; }), avg = rr.length ? Math.round(rr.reduce(function (a, x) { return a + (x.w || 0); }, 0) / rr.length) : 0;
          return '<button type="button" class="bcl-item" data-v="' + v.id + '"><span class="ic">🎬</span><span class="tx"><b>' + esc(v.title) + '</b><small>' + rr.length + '/' + mem.length + ' élèves · ' + avg + ' % vu en moyenne</small><div class="bcl-bar" style="margin-top:6px"><i style="width:' + avg + '%"></i></div></span><span>›</span></button>'; }).join('') + '</div><div data-vd></div>';
        D.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { var v = vs.filter(function (x) { return x.id === b.getAttribute('data-v'); })[0]; videoDash(D.querySelector('[data-vd]'), v, res.filter(function (x) { return x.vid === v.id; }), mem); }); });
      }).catch(function (e) { host.querySelector('[data-d]').innerHTML = '<p class="s">' + esc(errMsg(e)) + '</p>'; });
    }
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
    render();
    try { firebase.auth().onAuthStateChanged(function () { render(); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
