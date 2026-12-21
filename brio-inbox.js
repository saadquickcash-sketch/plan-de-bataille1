/* =========================================================================
   Brio — MESSAGE DE L'ADMINISTRATEUR, affiché dès l'entrée sur le site
   L'administrateur écrit depuis « Audience » (stats.html) dans la collection
   Firestore « admin_msgs » ; ici, l'élève connecté voit ses messages non lus
   au premier plan, un par un. « Compris » / « Fermer » → marqué lu (read:true)
   en base : il ne réapparaît plus, sur aucun appareil.
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioInbox) return;
  var shown = {}, queue = [], open = false, me = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(t) { try { return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' à ' + new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  var CSS = '.bix-ov{position:fixed;inset:0;z-index:2147483200;background:rgba(14,10,30,.62);display:flex;align-items:center;justify-content:center;padding:16px;animation:bixIn .2s ease}'
    + '@keyframes bixIn{from{opacity:0}to{opacity:1}}@keyframes bixUp{from{transform:translateY(18px) scale(.97);opacity:0}to{transform:none;opacity:1}}'
    + '.bix{position:relative;width:100%;max-width:440px;max-height:calc(100dvh - 32px);overflow:auto;background:var(--surface,#fff);color:var(--text,#1d1a2b);border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.4);animation:bixUp .28s cubic-bezier(.2,.9,.3,1.2)}'
    + '.bix-h{display:flex;align-items:center;gap:12px;padding:18px 18px 12px;background:linear-gradient(135deg,var(--royal,#4b3fa7),#7c5cff);color:#fff;border-radius:22px 22px 0 0}'
    + '.bix-av{flex:none;width:46px;height:46px;border-radius:50%;background:#ffd36b;color:#3a2100;display:grid;place-items:center;font-weight:900;font-size:1.25rem;box-shadow:0 0 0 3px rgba(255,255,255,.35)}'
    + '.bix-from{font-weight:800;font-size:1.02rem;line-height:1.2}.bix-sub{font-size:.78rem;opacity:.85;margin-top:2px}'
    + '.bix-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:1.35rem;line-height:1;cursor:pointer}'
    + '.bix-b{padding:18px 20px 6px;font-size:1rem;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}'
    + '.bix-f{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 18px 18px;flex-wrap:wrap}'
    + '.bix-n{font-size:.78rem;color:var(--muted,#6b6880)}'
    + '.bix-ok{border:0;border-radius:14px;background:var(--royal,#4b3fa7);color:#fff;font-family:inherit;font-weight:800;font-size:1rem;padding:12px 22px;min-height:46px;cursor:pointer;margin-left:auto}'
    + '.bix-ok:hover{filter:brightness(1.08)}.bix-ok:disabled{opacity:.6}'
    + ':root[data-theme="dark"] .bix-ok{color:#141019}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .bix-ok{color:#141019}}'
    + '@media(max-width:480px){.bix-ov{align-items:flex-end;padding:0}.bix{max-width:none;border-radius:22px 22px 0 0;padding-bottom:env(safe-area-inset-bottom)}.bix-ok{width:100%}}';
  function css() { if (document.getElementById('bixCss')) return; var s = document.createElement('style'); s.id = 'bixCss'; s.textContent = CSS; document.head.appendChild(s); }
  function db() { return firebase.firestore(); }
  function markRead(m) { return db().collection('admin_msgs').doc(m.id).update({ read: true, readAt: Date.now() }).catch(function () { /* hors ligne : réessayé à la prochaine visite */ }); }
  function next() {
    if (open || !queue.length) return; var m = queue.shift(); open = true; css();
    var who = String(m.from || 'Saad Bennis'), ov = document.createElement('div'); ov.className = 'bix-ov';
    ov.innerHTML = '<div class="bix" role="dialog" aria-modal="true" aria-labelledby="bixFrom"><div class="bix-h"><div class="bix-av" aria-hidden="true">' + esc(who.trim().charAt(0).toUpperCase() || 'S') + '</div>'
      + '<div><div class="bix-from" id="bixFrom">✉️ Message de ' + esc(who) + '</div><div class="bix-sub">Brio · ' + esc(fmt(m.t)) + '</div></div>'
      + '<button class="bix-x" type="button" aria-label="Fermer">×</button></div>'
      + '<div class="bix-b">' + esc(m.text) + '</div>'
      + '<div class="bix-f"><span class="bix-n">' + (queue.length ? (queue.length + ' autre' + (queue.length > 1 ? 's' : '') + ' message' + (queue.length > 1 ? 's' : '') + ' ensuite') : '') + '</span><button class="bix-ok" type="button">Compris ✓</button></div></div>';
    document.body.appendChild(ov);
    var ok = ov.querySelector('.bix-ok'); setTimeout(function () { try { ok.focus(); } catch (e) {} }, 60);
    function done() { if (ok.disabled) return; ok.disabled = true; markRead(m).then(function () { ov.remove(); open = false; setTimeout(next, 250); }); }
    ok.addEventListener('click', done); ov.querySelector('.bix-x').addEventListener('click', done);
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' && document.body.contains(ov)) { document.removeEventListener('keydown', k); done(); } });
    try { window.dispatchEvent(new CustomEvent('brio-admin-msg', { detail: { id: m.id } })); } catch (e) {}
  }
  function check() {
    if (!me) return;
    db().collection('admin_msgs').where('to', '==', me.uid).where('read', '==', false).get().then(function (q) {
      var L = []; q.forEach(function (d) { var o = d.data() || {}; o.id = d.id; if (!shown[o.id]) L.push(o); });
      L.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
      L.forEach(function (o) { shown[o.id] = 1; queue.push(o); }); next();
    }).catch(function () {});
  }
  (function wait(n) {
    if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.firestore) {
      firebase.auth().onAuthStateChanged(function (u) { me = u || null; if (me) setTimeout(check, 900); });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
    } else if (n < 40) setTimeout(function () { wait(n + 1); }, 250);
  })(0);
  window.BrioInbox = { check: check };
})();
