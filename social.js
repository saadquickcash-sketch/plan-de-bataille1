/* =========================================================================
   Brio — Social : défis entre amis + ligue de la semaine
   • Partage (WhatsApp, menu de partage du téléphone, lien copié) avec prénom.
   • Défis QCM par lien : l'ami refait EXACTEMENT les mêmes questions, on compare
     score et temps. Sans serveur : tout est dans le lien.
   • Ligue de la semaine entre amis (Firestore, compte requis) : classement XP du
     lundi au dimanche, flamme de chacun, invitation par lien/code.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioSocial) return;
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtT(s) { s = Math.round(s || 0); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + (s % 60 < 10 ? '0' : '') + (s % 60) + ' s'; }
  function b64e(o) { var b = btoa(unescape(encodeURIComponent(JSON.stringify(o)))); return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  function toast(t) { var T = document.getElementById('toast'); if (!T) return; T.textContent = t; T.classList.add('on'); clearTimeout(window.__bsoT); window.__bsoT = setTimeout(function () { T.classList.remove('on'); }, 2800); }

  function pbPend(u){ if(!u||u.emailVerified) return false; var p=u.providerData||[]; return !p.length ? false : p.every(function(x){ return x && x.providerId==='password'; }); }
  function fbUser() { try { var u = window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser; return u && !pbPend(u) ? u : null; } catch (e) { return null; } }
  function myName() {
    var n = ls('brio_prenom', '');
    if (!n) { var u = fbUser(); if (u && u.displayName) n = u.displayName.split(' ')[0]; }
    return String(n || '').slice(0, 20);
  }

  /* ---------------- styles ---------------- */
  var CSS = '.so-ov{position:fixed;inset:0;z-index:2147482500;background:rgba(18,10,40,.55);display:grid;place-items:end center;padding:12px;opacity:0;transition:opacity .2s}.so-ov.on{opacity:1}'
    + '.so-box{width:min(440px,100%);background:var(--raised,#fff);color:var(--text);border-radius:22px;padding:18px 18px 16px;box-shadow:0 24px 60px rgba(20,10,50,.4);transform:translateY(30px);transition:transform .3s cubic-bezier(.2,.9,.3,1.15);position:relative}'
    + '@media(min-width:640px){.so-ov{place-items:center}}.so-ov.on .so-box{transform:none}'
    + '.so-x{position:absolute;top:8px;right:12px;border:0;background:none;color:inherit;opacity:.5;font-size:1.4rem;cursor:pointer}'
    + '.so-t{font-weight:800;font-size:1.08rem;margin:0 0 4px}.so-p{color:var(--muted);font-size:.88rem;margin:0 0 12px;line-height:1.45}'
    + '.so-in{width:100%;box-sizing:border-box;font:inherit;padding:11px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text);margin:4px 0 10px}'
    + '.so-prev{background:var(--surface-2);border-radius:12px;padding:10px 12px;font-size:.86rem;line-height:1.45;margin-bottom:12px;word-break:break-word}'
    + '.so-btns{display:grid;gap:8px}.so-b{display:flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:800;font-size:.95rem;border-radius:13px;padding:12px;cursor:pointer;border:1px solid var(--border);background:var(--surface);color:var(--text);text-decoration:none}'
    + '.so-b.wa{background:#25D366;border-color:#25D366;color:#06351c}.so-b.pr{background:var(--royal);border-color:var(--royal);color:#fff}'
    + ':root[data-theme="dark"] .so-b.pr{color:#141019}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .so-b.pr{color:#141019}}'
    + '.so-card{border-radius:16px;padding:14px 16px;margin:12px 0;border:1px solid rgba(255,138,0,.35);background:linear-gradient(90deg,rgba(255,138,0,.12),rgba(255,210,63,.08))}'
    + '.so-card h3{margin:0 0 4px;font-size:1.05rem}.so-card p{margin:0 0 10px;font-size:.9rem;color:var(--muted);line-height:1.45}'
    + '.so-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;text-align:center;margin:8px 0 12px}.so-vs b{display:block;font-size:1.6rem;font-variant-numeric:tabular-nums}.so-vs span{font-size:.8rem;color:var(--muted)}.so-vs i{font-style:normal;font-weight:900;color:var(--muted)}'
    + '.so-win{font-weight:800;text-align:center;margin-bottom:10px}'
    + '.lg-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px}.lg-row:nth-child(odd){background:var(--surface-2)}.lg-row.me{outline:2px solid var(--royal)}'
    + '.lg-rk{width:26px;text-align:center;font-weight:900;color:var(--muted)}.lg-rk.g1{color:#D9A400}.lg-rk.g2{color:#8C96A6}.lg-rk.g3{color:#B5651D}'
    + '.lg-av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;flex:none}'
    + '.lg-nm{flex:1;min-width:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lg-st{font-size:.8rem;color:#E8590C;font-weight:800;margin-right:4px}.lg-xp{font-weight:900;font-variant-numeric:tabular-nums}'
    + '.lg-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px}.lg-head small{color:var(--muted)}'
    + '.lg-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.lg-code{font-family:JetBrains Mono,monospace;font-weight:700;letter-spacing:.12em;background:var(--surface-2);padding:2px 8px;border-radius:6px}';
  function css() { if (document.getElementById('soCss')) return; var s = document.createElement('style'); s.id = 'soCss'; s.textContent = CSS; document.head.appendChild(s); }

  function sheet(html) {
    css();
    var ov = document.createElement('div'); ov.className = 'so-ov';
    ov.innerHTML = '<div class="so-box" role="dialog" aria-modal="true"><button class="so-x" aria-label="Fermer">×</button>' + html + '</div>';
    document.body.appendChild(ov); requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add('on'); }); });
    function close() { ov.classList.remove('on'); setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 220); }
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.so-x')) close(); });
    return { el: ov, close: close };
  }

  /* ---------------- partage ----------------
     opts : { title, text, url, byParam ('by' → ajoute &by=prénom), build(name) → {text,url} } */
  function share(opts) {
    var name = myName();
    var sh = sheet('<p class="so-t">⚔️ ' + esc(opts.title || 'Défier un ami') + '</p><p class="so-p">Ton ami ouvre le lien, relève le défi… et voit s\'il fait mieux que toi.</p>'
      + '<label class="so-p" style="margin:0">Ton prénom (affiché à ton ami)</label><input class="so-in" id="soName" maxlength="20" placeholder="Ex. Yassine" value="' + esc(name) + '">'
      + '<div class="so-prev" id="soPrev"></div><div class="so-btns">'
      + '<a class="so-b wa" id="soWa" target="_blank" rel="noopener">WhatsApp</a>'
      + (navigator.share ? '<button class="so-b pr" id="soNat">Partager…</button>' : '')
      + '<button class="so-b" id="soCopy">🔗 Copier le lien</button></div>');
    var inp = sh.el.querySelector('#soName');
    function cur() {
      var n = inp.value.trim().slice(0, 20), o;
      if (opts.build) o = opts.build(n);
      else { o = { text: opts.text, url: opts.url }; if (opts.byParam && n) o.url += (o.url.indexOf('?') >= 0 ? '&' : '?') + opts.byParam + '=' + encodeURIComponent(n); }
      return o;
    }
    function upd() { var o = cur(); sh.el.querySelector('#soPrev').textContent = o.text + ' ' + o.url; sh.el.querySelector('#soWa').href = 'https://wa.me/?text=' + encodeURIComponent(o.text + ' ' + o.url); }
    inp.addEventListener('input', function () { ss('brio_prenom', inp.value.trim().slice(0, 20)); upd(); }); upd();
    sh.el.querySelector('#soWa').addEventListener('click', function () { ss('brio_prenom', inp.value.trim().slice(0, 20)); setTimeout(sh.close, 300); });
    var nat = sh.el.querySelector('#soNat'); if (nat) nat.addEventListener('click', function () { var o = cur(); navigator.share({ title: opts.title || 'Brio', text: o.text, url: o.url }).then(sh.close).catch(function () {}); });
    sh.el.querySelector('#soCopy').addEventListener('click', function () {
      var o = cur(), t = o.text + ' ' + o.url;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('🔗 Lien copié — colle-le dans ta conversation'); sh.close(); })
        .catch(function () { window.prompt('Copie ce lien :', t); });
    });
    return sh;
  }

  /* =====================================================================
     DÉFIS QCM (qcm.html)
  ===================================================================== */
  function qcmChallengeLink(d, name) {
    var payload = { k: d.keys, s: d.score, n: d.total, t: d.secs, l: d.label, b: name || '' };
    return location.origin + location.pathname.replace(/[^/]*$/, '') + 'qcm.html?defi=' + b64e(payload);
  }
  function onQcmDone(e) {
    var d = e.detail; if (!d || !d.keys || !d.keys.length) return;
    var api = window.BrioQCM; if (!api || !api.area) return; css();
    var box = document.createElement('div'); box.className = 'so-card';
    var html = '';
    if (d.chal) {
      var c = d.chal, me = d.score / d.total, him = c.s / c.n;
      var win = me > him || (me === him && d.secs < c.t), tie = me === him && d.secs === c.t;
      html += '<h3>⚔️ Résultat du défi</h3><div class="so-vs"><div><b>' + d.score + '/' + d.total + '</b><span>Toi · ' + fmtT(d.secs) + '</span></div><i>VS</i><div><b>' + c.s + '/' + c.n + '</b><span>' + esc(c.b || 'Ton ami') + ' · ' + fmtT(c.t) + '</span></div></div>'
        + '<div class="so-win">' + (tie ? '🤝 Égalité parfaite !' : win ? '🏆 Tu remportes le défi !' : '💪 ' + esc(c.b || 'Ton ami') + ' gagne cette fois — prends ta revanche !') + '</div>'
        + '<button class="btn ask" data-so="back">↩️ Renvoyer le défi à ' + esc(c.b || 'ton ami') + '</button>';
    } else {
      html += '<h3>⚔️ Défie un ami sur ces questions</h3><p>Il refera exactement les mêmes ' + d.total + ' questions. Ton score : <b>' + d.score + '/' + d.total + '</b> en ' + fmtT(d.secs) + '.</p>'
        + '<button class="btn ask" data-so="go">⚔️ Défier un ami</button>';
    }
    box.innerHTML = html;
    api.area.appendChild(box);
    box.querySelector('[data-so]').addEventListener('click', function () {
      share({ title: 'Défi QCM Brio', build: function (n) {
        return { text: (n ? n + ' te défie' : 'Je te défie') + ' sur Brio 🧠 : ' + d.total + ' questions (' + d.label + '). Mon score : ' + d.score + '/' + d.total + ' en ' + fmtT(d.secs) + '. Tu fais mieux ?', url: qcmChallengeLink(d, n) };
      } });
    });
    try { if (window.PB_track) window.PB_track('qcm_defi_card'); } catch (err) {}
  }
  function qcmIncoming() {
    var q = new URLSearchParams(location.search), raw = q.get('defi'); if (!raw) return;
    var c = b64d(raw); if (!c || !c.k || !c.k.length) return;
    var host = document.getElementById('qzDaily'); if (!host) return; css();
    var card = document.createElement('div'); card.className = 'so-card';
    card.innerHTML = '<h3>⚔️ ' + esc(c.b || 'Un ami') + ' te défie !</h3><p>' + c.k.length + ' questions · ' + esc(c.l || 'QCM') + '. Son score : <b>' + c.s + '/' + c.n + '</b> en <b>' + fmtT(c.t) + '</b>. Mode examen : les corrections s\'affichent à la fin.</p>'
      + '<button class="btn ask" id="soGo">Relever le défi</button>';
    host.parentNode.insertBefore(card, host);
    card.querySelector('#soGo').addEventListener('click', function () {
      if (window.BrioQCM && window.BrioQCM.runKeys(c.k, { chal: c })) { card.remove(); try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    });
  }

  /* =====================================================================
     LIGUE DE LA SEMAINE (Firestore : leagues/{code}/members/{uid})
  ===================================================================== */
  function weekId() { var d = new Date(); var wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); d.setHours(0, 0, 0, 0); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function daysLeft() { var wd = (new Date().getDay() + 6) % 7; return 7 - wd; }
  function db() { try { return firebase.firestore(); } catch (e) { return null; } }
  var COLORS = ['#7B2FF7', '#E8590C', '#1E8266', '#C2255C', '#1971C2', '#B08900', '#5F3DC4', '#2B8A3E'];
  var leagueHost = null, members = [], lgState = 'idle', lgErr = '';
  function myLeague() { return ls('brio_league', null); }
  function pushMe() {
    var u = fbUser(), L = myLeague(), d = db(); if (!u || !L || !d) return Promise.resolve();
    var st = window.BrioStreak ? window.BrioStreak.state() : { n: 0 };
    var doc = { name: myName() || (u.displayName || 'Élève').split(' ')[0], week: weekId(), xp: window.BrioStreak ? window.BrioStreak.weekXP() : 0, streak: st.n || 0, lit: !!(window.BrioStreak && window.BrioStreak.litToday()), t: Date.now() };
    return d.collection('leagues').doc(L.code).collection('members').doc(u.uid).set(doc, { merge: true });
  }
  var pushTimer = null;
  window.addEventListener('brio-xp', function () { clearTimeout(pushTimer); pushTimer = setTimeout(function () { pushMe().then(loadLeague).catch(function () {}); }, 3000); });
  function loadLeague() {
    var L = myLeague(), d = db(); if (!L || !d || !fbUser()) return Promise.resolve();
    lgState = 'loading';
    return d.collection('leagues').doc(L.code).collection('members').limit(60).get().then(function (snap) {
      var wk = weekId(); members = [];
      snap.forEach(function (x) { var m = x.data(); m.uid = x.id; if (m.week !== wk) m.xp = 0; members.push(m); });
      members.sort(function (a, b) { return (b.xp || 0) - (a.xp || 0) || (b.streak || 0) - (a.streak || 0); });
      lgState = 'ok'; renderLeague();
    }).catch(function (e) { lgState = 'err'; lgErr = (e && e.code) || ''; renderLeague(); });
  }
  function genCode() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function createLeague(name) {
    var u = fbUser(), d = db(); if (!u || !d) return;
    var code = genCode();
    d.collection('leagues').doc(code).set({ name: String(name || 'Ma ligue').slice(0, 30), owner: u.uid, t: Date.now() })
      .then(function () { ss('brio_league', { code: code, name: String(name || 'Ma ligue').slice(0, 30) }); return pushMe(); })
      .then(loadLeague).then(function () { toast('🏆 Ligue créée ! Invite tes amis.'); invite(); })
      .catch(function (e) { lgState = 'err'; lgErr = (e && e.code) || ''; renderLeague(); });
  }
  function joinLeague(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (code.length !== 6) { toast('Code invalide (6 caractères)'); return; }
    var d = db(); if (!d || !fbUser()) return;
    d.collection('leagues').doc(code).get().then(function (x) {
      if (!x.exists) { toast('Aucune ligue avec ce code'); return; }
      ss('brio_league', { code: code, name: (x.data() || {}).name || 'Ligue' });
      return pushMe().then(loadLeague).then(function () { toast('🎉 Tu as rejoint « ' + ((x.data() || {}).name || 'la ligue') + ' »'); });
    }).catch(function (e) { lgState = 'err'; lgErr = (e && e.code) || ''; renderLeague(); });
  }
  function leaveLeague() {
    var u = fbUser(), L = myLeague(), d = db();
    if (u && L && d) d.collection('leagues').doc(L.code).collection('members').doc(u.uid).delete().catch(function () {});
    try { localStorage.removeItem('brio_league'); } catch (e) {} members = []; renderLeague();
  }
  function invite() {
    var L = myLeague(); if (!L) return;
    var url = location.origin + location.pathname.replace(/[^/]*$/, '') + 'progres.html?ligue=' + L.code;
    share({ title: 'Inviter dans ma ligue', build: function (n) { return { text: (n ? n + ' t\'invite' : 'Je t\'invite') + ' dans la ligue « ' + L.name + ' » sur Brio 🏆 : on compare nos XP chaque semaine. Code : ' + L.code + '.', url: url }; } });
  }
  function renderLeague() {
    var el = leagueHost; if (!el) return; css();
    var u = fbUser(), L = myLeague(), h = '<h2 style="margin-top:4px">🏆 Ligue de la semaine</h2>';
    if (!(window.firebase && firebase.apps && firebase.apps.length)) { el.innerHTML = h + '<p class="src-note">Les ligues entre amis arrivent bientôt.</p>'; return; }
    if (!u) {
      el.innerHTML = h + '<p class="src-note">Affronte tes amis chaque semaine : celui qui gagne le plus d\'XP (QCM, cartes, devoirs, échecs…) du lundi au dimanche remporte la ligue.</p><button class="btn ask" id="lgLogin">Se connecter pour jouer</button>';
      el.querySelector('#lgLogin').addEventListener('click', function () { var b = document.getElementById('acctBtn'); if (b) b.click(); });
      return;
    }
    if (lgState === 'err') {
      el.innerHTML = h + '<p class="src-note">' + (lgErr === 'permission-denied' ? 'Les ligues ne sont pas encore ouvertes sur ce site — elles arrivent très bientôt.' : 'Connexion impossible pour l\'instant. Réessaie dans un moment.') + '</p>'
        + (L ? '<button class="btn" id="lgRetry">Réessayer</button>' : '');
      var r = el.querySelector('#lgRetry'); if (r) r.addEventListener('click', function () { lgState = 'idle'; loadLeague(); });
      return;
    }
    if (!L) {
      el.innerHTML = h + '<p class="src-note">Crée une ligue et invite tes amis par WhatsApp : chaque semaine, le classement repart à zéro. La régularité paie !</p>'
        + '<input class="so-in" id="lgName" maxlength="30" placeholder="Nom de la ligue (ex. Les matheux de 1ère SM)"><div class="lg-acts"><button class="btn ask" id="lgNew">Créer ma ligue</button></div>'
        + '<p class="src-note" style="margin-top:12px">Un ami t\'a donné un code ?</p><input class="so-in" id="lgCode" maxlength="6" placeholder="Code à 6 caractères" style="text-transform:uppercase"><div class="lg-acts"><button class="btn" id="lgJoin">Rejoindre</button></div>';
      el.querySelector('#lgNew').addEventListener('click', function () { createLeague(el.querySelector('#lgName').value.trim() || 'Ma ligue'); });
      el.querySelector('#lgJoin').addEventListener('click', function () { joinLeague(el.querySelector('#lgCode').value); });
      return;
    }
    var rows = members.map(function (m, i) {
      var me = m.uid === u.uid, init = (m.name || '?').charAt(0).toUpperCase(), col = COLORS[(m.name || '').length % COLORS.length];
      return '<div class="lg-row' + (me ? ' me' : '') + '"><div class="lg-rk' + (i < 3 ? ' g' + (i + 1) : '') + '">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</div>'
        + '<div class="lg-av" style="background:' + col + '">' + esc(init) + '</div><div class="lg-nm">' + esc(m.name || 'Élève') + (me ? ' (toi)' : '') + '</div>'
        + (m.streak ? '<span class="lg-st">🔥 ' + m.streak + '</span>' : '') + '<span class="lg-xp">' + (m.xp || 0) + ' XP</span></div>';
    }).join('');
    el.innerHTML = h + '<div class="lg-head"><b>' + esc(L.name) + '</b><small>Fin dans ' + daysLeft() + ' jour' + (daysLeft() > 1 ? 's' : '') + ' · code <span class="lg-code">' + esc(L.code) + '</span></small></div>'
      + (lgState === 'loading' && !members.length ? '<p class="src-note">Chargement…</p>' : rows || '<p class="src-note">Personne encore — invite tes amis !</p>')
      + '<div class="lg-acts"><button class="btn ask" id="lgInv">➕ Inviter des amis</button><button class="btn" id="lgRef">↻</button><button class="btn" id="lgLeave" style="margin-left:auto">Quitter</button></div>';
    el.querySelector('#lgInv').addEventListener('click', invite);
    el.querySelector('#lgRef').addEventListener('click', function () { pushMe().then(loadLeague).catch(loadLeague); });
    el.querySelector('#lgLeave').addEventListener('click', function () { if (window.confirm('Quitter la ligue « ' + L.name + ' » ?')) leaveLeague(); });
  }
  function bootLeague() {
    leagueHost = document.querySelector('[data-brio-league]'); if (!leagueHost) return;
    var q = new URLSearchParams(location.search), code = q.get('ligue');
    renderLeague();
    var tries = 0;
    (function waitAuth() {
      if (window.firebase && firebase.apps && firebase.apps.length) {
        firebase.auth().onAuthStateChanged(function (u) {
          if (u && pbPend(u)) u = null;
          if (u && code && !(myLeague() && myLeague().code === code)) { joinLeague(code); code = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} }
          else if (u && myLeague()) pushMe().then(loadLeague).catch(loadLeague);
          renderLeague();
        });
      } else if (tries++ < 20) setTimeout(waitAuth, 400);
    })();
  }

  function boot() {
    window.addEventListener('brio-qcm-done', onQcmDone);
    qcmIncoming();
    bootLeague();
  }
  window.BrioSocial = { share: share, name: myName, weekId: weekId, _b64e: b64e, _b64d: b64d };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
