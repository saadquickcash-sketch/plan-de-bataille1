/* =========================================================================
   Brio — Rappels de révision (notifications)
   - Activation « automatique » : la bannière s'affiche toute seule ; le premier
     toucher de l'élève sur la page (hors liens) déclenche la demande native.
     (Aucun navigateur n'autorise d'activer les notifications sans un toucher.)
   - Une fois autorisées : tout est automatique (abonnement push, heures par défaut,
     fuseau horaire, rafraîchi à chaque visite). Rien à régler.
   - Serveur de rappels (Cloudflare Worker) : window.BRIO_PUSH_URL (push-config.js).
     Sans serveur : rappels locaux (Periodic Background Sync) quand le navigateur le permet.
   - Instantané (série, chapitres à revoir, classement échecs) écrit dans le cache
     'brio-meta' → le service worker personnalise chaque message.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioNotify) return;
  var PUSH = String(window.BRIO_PUSH_URL || '').replace(/\/+$/, '');
  var K = 'brio_notify_v1';
  var DEFAULT_HOURS = [18, 21];
  var HOUR_CHOICES = [7, 13, 16, 17, 18, 19, 20, 21, 22];
  var DISMISS_DAYS = 2, IOS_TIP_DAYS = 4;

  function cfg() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function setCfg(p) { var c = cfg(); for (var k in p) c[k] = p[k]; try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} return c; }
  function ls(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function localDay(t) { t = t || Date.now(); return new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function hours() { var h = cfg().hours; return (Array.isArray(h) && h.length) ? h : DEFAULT_HOURS.slice(); }

  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var supported = ('Notification' in window) && ('serviceWorker' in navigator);
  var pushOK = supported && ('PushManager' in window);
  function perm() { return supported ? Notification.permission : 'unsupported'; }
  /* Chrome / Edge / Opera / Samsung Internet acceptent la demande dès l'arrivée ; Safari et Firefox exigent un toucher */
  var chromium = !isIOS && (!!(navigator.userAgentData && navigator.userAgentData.brands && navigator.userAgentData.brands.some(function (b) { return /Chromium|Google Chrome|Microsoft Edge/.test(b.brand); }))
                 || (/Chrome\/\d+/.test(ua) && !/Firefox|FxiOS/.test(ua)));
  var periodicOK = ('serviceWorker' in navigator) && ('PeriodicSyncManager' in window);

  /* ---------------- instantané pour le service worker ---------------- */
  function snapshot() {
    try {
      var prog = ls('progress', {}), weak = [];
      for (var ch in prog) if (prog[ch] === 'revoir') weak.push(ch);
      var stk = ls('streak', { n: 0, last: '' });
      var rated = ls('brio_echecs_rated_v1', null);
      var co = ls('brio_coach_v1', null), coach = null; if (co && co.tasks && co.day === localDay()) { var left = co.tasks.filter(function (x) { return !x.done; }); coach = { left: left.length, min: left.reduce(function (a, x) { return a + (x.min || 3); }, 0) }; }
      var errs = ls('errors', []).filter(function (e) { return e && !e.done; }).length;
      var bs = ls('brio_streak_v1', null);
      var snap = { day: localDay(), act: bs ? (bs.last || '') : undefined, t: Date.now(), streak: stk.n || 0, weak: weak.slice(0, 6),
                   chess: rated ? rated.r : 0, tz: new Date().getTimezoneOffset(), hours: hours(), todo: weak.length + errs, coach: coach,
                   rev: (ls('brio_rappels', []) || []).filter(function (r) { return r && r.due <= Date.now() + 12 * 36e5; }).length, revT: ((ls('brio_rappels', []) || []).filter(function (r) { return r && r.due <= Date.now() + 12 * 36e5; })[0] || {}).title || '' };
      /* pastille sur l'icône de l'appli : ce qu'il reste à revoir (marche aussi sur iPhone, appli installée) */
      try { if (perm() === 'granted' && navigator.setAppBadge) { if (snap.todo > 0) navigator.setAppBadge(Math.min(99, snap.todo)); else navigator.clearAppBadge(); } } catch (e) {}
      if ('caches' in window) caches.open('brio-meta').then(function (c) {
        c.put('snap', new Response(JSON.stringify(snap), { headers: { 'content-type': 'application/json' } }));
        c.put('lastVisit', new Response(localDay()));
      }).catch(function () {});
    } catch (e) {}
  }

  /* ---------------- service worker prêt (avec délai max) ---------------- */
  function swReady() {
    return new Promise(function (res) {
      if (!('serviceWorker' in navigator)) return res(null);
      var done = false; setTimeout(function () { if (!done) { done = true; res(null); } }, 9000);
      navigator.serviceWorker.ready.then(function (r) { if (!done) { done = true; res(r); } }).catch(function () { if (!done) { done = true; res(null); } });
    });
  }
  function b64ToU8(s) {
    var pad = '='.repeat((4 - s.length % 4) % 4), b = (s + pad).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(b), out = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i); return out;
  }
  function post(path, body) {
    return fetch(PUSH + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); });
  }

  /* ---------------- abonnement (silencieux, à chaque visite) ---------------- */
  var ensuring = null;
  function ensureAll(force) {
    if (perm() !== 'granted') return Promise.resolve(false);
    if (ensuring && !force) return ensuring;
    ensuring = swReady().then(function (reg) {
      if (!reg) return false;
      /* repli local : Periodic Background Sync (Chrome/Edge, appli installée) */
      try {
        if ('periodicSync' in reg && navigator.permissions) navigator.permissions.query({ name: 'periodic-background-sync' }).then(function (ps) {
          if (ps.state === 'granted') reg.periodicSync.register('brio-daily', { minInterval: 60 * 60 * 1000 }).then(function () { setCfg({ local: true }); }).catch(function () {});
        }).catch(function () {});
      } catch (e) {}
      if (!PUSH || !pushOK) return true;
      var bs = ls('brio_streak_v1', null), act = bs && bs.last ? bs.last : '';
      var c = cfg(), today = localDay(), hkey = hours().join(',') + '|' + act;
      return reg.pushManager.getSubscription().then(function (sub) {
        if (sub && !force && c.subDay === today && c.subH === hkey) return true;   /* déjà fait aujourd'hui */
        return fetch(PUSH + '/vapid').then(function (r) { return r.json(); }).then(function (v) {
          if (!v || !v.publicKey) throw new Error('vapid');
          var mk = function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(v.publicKey) }); };
          var get = (sub && c.vapid === v.publicKey) ? Promise.resolve(sub)
            : (sub ? sub.unsubscribe().catch(function () {}).then(mk) : mk());
          return get.then(function (s2) {
            return post('/subscribe', { subscription: s2.toJSON(), hours: hours(), tz: new Date().getTimezoneOffset(), seen: act || undefined })
              .then(function (r) { if (r && r.ok) setCfg({ subDay: today, subH: hkey, vapid: v.publicKey, server: true }); return true; });
          });
        });
      }).catch(function () { setCfg({ server: false }); return true; });
    });
    return ensuring;
  }

  function enable() {
    if (!supported) return Promise.resolve('unsupported');
    hideBanner();
    return Promise.resolve(Notification.requestPermission()).then(function (p) {
      setCfg({ asked: Date.now() });
      if (p === 'granted') {
        if (!cfg().hours) setCfg({ hours: DEFAULT_HOURS.slice() });
        setCfg({ enabledAt: Date.now() });
        ensureAll(true);
        swReady().then(function (reg) {
          if (reg) try { reg.showNotification('Brio — rappels activés ✨', { body: 'Je te rappellerai de réviser vers ' + hours().map(function (h) { return h + 'h'; }).join(' et ') + ' — seulement les jours où tu n\'as pas encore travaillé.', icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png', tag: 'brio-welcome' }); } catch (e) {}
        });
        toast('🔔 Rappels activés !');
      }
      rerender();
      return p;
    });
  }

  function setHours(h) {
    h = (h || []).map(Number).filter(function (x) { return x >= 0 && x <= 23; }).sort(function (a, b) { return a - b; }).slice(0, 3);
    if (!h.length) h = DEFAULT_HOURS.slice();
    setCfg({ hours: h });
    return ensureAll(true);
  }

  function test() {
    if (perm() !== 'granted') return enable();
    return swReady().then(function (reg) {
      if (!reg) return 'nosw';
      if (PUSH && pushOK) {
        return reg.pushManager.getSubscription().then(function (sub) {
          if (!sub) return ensureAll(true).then(function () { return reg.pushManager.getSubscription(); });
          return sub;
        }).then(function (sub) {
          if (!sub) throw new Error('nosub');
          return post('/test', { subscription: sub.toJSON() }).then(function (r) { if (!r || !r.ok) throw new Error('push'); return 'server'; });
        }).catch(function () { return localTest(reg); });
      }
      return localTest(reg);
    });
  }
  function localTest(reg) {
    try { reg.showNotification('Brio 📚', { body: 'Voilà à quoi ressembleront tes rappels. Garde le rythme !', icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png', tag: 'brio-test', data: { url: 'revision.html' } }); } catch (e) {}
    return Promise.resolve('local');
  }

  /* ---------------- interface : bannière automatique ---------------- */
  var CSS = '.bn-ov{position:fixed;left:50%;bottom:16px;transform:translate(-50%,140%);z-index:2147483000;width:min(440px,calc(100vw - 24px));background:var(--raised,#fff);color:var(--text,#1d1b26);border:1px solid var(--border,rgba(0,0,0,.12));border-radius:18px;box-shadow:0 18px 50px rgba(20,16,50,.28);padding:16px 16px 14px;transition:transform .45s cubic-bezier(.2,.9,.3,1.15);font-family:inherit}'
    + '.bn-ov.on{transform:translate(-50%,0)}.bn-top{display:flex;gap:12px;align-items:flex-start}.bn-ic{font-size:1.7rem;line-height:1;flex:0 0 auto;animation:bnring 1.6s ease-in-out 2}'
    + '@keyframes bnring{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}}'
    + '.bn-t{font-weight:800;font-size:1rem;margin:0 0 3px}.bn-p{margin:0;font-size:.86rem;line-height:1.45;opacity:.82}.bn-p b{opacity:1}'
    + '.bn-steps{margin:8px 0 0;padding-left:20px;font-size:.86rem;line-height:1.55}.bn-steps li{margin:2px 0}'
    + '.bn-a{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}.bn-b{font:inherit;font-weight:700;font-size:.88rem;border-radius:11px;padding:10px 16px;cursor:pointer;border:1px solid var(--border,rgba(0,0,0,.12));background:transparent;color:inherit}'
    + '.bn-b.pr{background:var(--royal,#4b3fa7);color:#fff;border:0;box-shadow:0 8px 20px rgba(75,63,167,.3)}.bn-x{position:absolute;top:8px;right:10px;border:0;background:none;color:inherit;opacity:.5;font-size:1.2rem;cursor:pointer;padding:4px}'
    + '.bn-set .bn-st{padding:10px 12px;border-radius:12px;font-size:.88rem;line-height:1.45;margin:8px 0 10px;background:var(--surface-2,rgba(120,110,200,.1))}.bn-set .bn-st.ok{background:rgba(63,178,127,.14)}.bn-set .bn-st.bad{background:rgba(220,80,80,.12)}'
    + '.bn-hours{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.bn-h{font:inherit;font-size:.82rem;font-weight:700;padding:6px 11px;border-radius:999px;border:1px solid var(--border,rgba(0,0,0,.15));background:transparent;color:inherit;cursor:pointer}.bn-h.on{background:var(--royal,#4b3fa7);color:#fff;border-color:transparent}'
    + '.bn-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bn-mini{font-size:.78rem;opacity:.7;margin-top:8px;line-height:1.45}';
  function css() { if (document.getElementById('bnCss')) return; var s = document.createElement('style'); s.id = 'bnCss'; s.textContent = CSS; document.head.appendChild(s); }
  function toast(t) { try { var el = document.getElementById('toast'); if (el) { el.textContent = t; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 2600); } } catch (e) {} }

  var bannerEl = null, gestureArmed = false;
  function hideBanner() { if (!bannerEl) return; var b = bannerEl; bannerEl = null; b.classList.remove('on'); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 450); }
  function showBanner(kind) {
    if (bannerEl) return; css();
    var d = document.createElement('div'); d.className = 'bn-ov'; d.id = 'brioNotifBanner'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Rappels de révision');
    if (kind === 'ios') {
      d.innerHTML = '<button class="bn-x" aria-label="Fermer">×</button><div class="bn-top"><div class="bn-ic">📲</div><div><p class="bn-t">Reçois tes rappels sur iPhone</p>'
        + '<p class="bn-p">Sur iPhone, les notifications ne marchent que si Brio est <b>sur l\'écran d\'accueil</b> :</p>'
        + '<ol class="bn-steps"><li>Touche <b>Partager</b> <span aria-hidden="true">⬆︎</span> en bas de Safari</li><li>Choisis <b>« Sur l\'écran d\'accueil »</b></li><li>Ouvre Brio depuis la nouvelle icône : les rappels s\'activeront</li></ol></div></div>'
        + '<div class="bn-a"><button class="bn-b pr" data-a="later">J\'ai compris</button></div>';
    } else {
      var hs = hours().map(function (h) { return h + 'h'; }).join(' et ');
      d.innerHTML = '<button class="bn-x" aria-label="Fermer">×</button><div class="bn-top"><div class="bn-ic">🔔</div><div><p class="bn-t">Active tes rappels de révision</p>'
        + '<p class="bn-p">Brio te motive chaque jour à <b>' + hs + '</b> — seulement si tu n\'as pas encore révisé. Garde ta série 🔥 et avance vers le Bac.</p></div></div>'
        + '<div class="bn-a"><button class="bn-b" data-a="later">Plus tard</button><button class="bn-b pr" data-a="on">🔔 Activer les rappels</button></div>';
    }
    document.body.appendChild(d); bannerEl = d;
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('on'); }); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'), x = e.target.closest('.bn-x');
      if (a && a.getAttribute('data-a') === 'on') { enable(); return; }
      if (a || x) { setCfg(kind === 'ios' ? { iosTip: Date.now() } : { dismissed: Date.now() }); gestureArmed = false; hideBanner(); }
    });
    if (kind !== 'ios') armGesture();
  }
  /* « automatique » : le premier toucher sur la page (hors liens/champs) ouvre la demande native */
  function armGesture() {
    if (gestureArmed) return; gestureArmed = true;
    var h = function (e) {
      if (!gestureArmed) return;
      var t = e.target;
      if (t.closest && (t.closest('#brioNotifBanner') || t.closest('a[href],input,textarea,select,[contenteditable],label'))) return;
      gestureArmed = false; document.removeEventListener('click', h, true);
      if (perm() === 'default') enable();
    };
    document.addEventListener('click', h, true);
  }

  /* ---------------- interface : réglages (page Progrès) ---------------- */
  var mounts = [];
  function rerender() { mounts.forEach(function (m) { renderSettings(m); }); }
  function renderSettings(el) {
    if (!el) return; css(); if (mounts.indexOf(el) < 0) mounts.push(el);
    var p = perm(), c = cfg(), h = hours(), st, cls = '', btn = '';
    if (p === 'unsupported') {
      if (isIOS && !standalone) { st = '📲 Sur iPhone/iPad, ajoute d\'abord Brio à l\'écran d\'accueil (Partager ⬆︎ → « Sur l\'écran d\'accueil »), puis ouvre-le depuis l\'icône pour activer les rappels.'; }
      else { st = 'Ce navigateur ne gère pas les notifications. Utilise Chrome, Edge, Firefox ou Safari récent.'; cls = 'bad'; }
    } else if (p === 'granted') {
      cls = 'ok';
      st = '✓ <b>Rappels activés</b> sur cet appareil — chaque jour à <b>' + h.map(function (x) { return x + 'h'; }).join(', ') + '</b>, seulement si tu n\'as pas encore révisé.';
    } else if (p === 'denied') {
      cls = 'bad';
      st = '🔕 Les notifications sont <b>bloquées</b> pour Brio. Pour les réactiver : touche le <b>cadenas 🔒</b> à gauche de l\'adresse → <b>Notifications</b> → <b>Autoriser</b>, puis recharge la page.';
    } else {
      st = 'Les rappels ne sont pas encore activés sur cet appareil.';
      btn = '<button class="btn ask" data-n="on">🔔 Activer les rappels</button>';
    }
    var hrs = '';
    if (p === 'granted' || p === 'default') {
      hrs = '<div class="bn-mini" style="opacity:.85;margin-top:0">Heures des rappels (3 max) :</div><div class="bn-hours">'
        + HOUR_CHOICES.map(function (x) { return '<button class="bn-h' + (h.indexOf(x) >= 0 ? ' on' : '') + '" data-h="' + x + '">' + x + 'h</button>'; }).join('') + '</div>';
    }
    var mode = '';
    if (p === 'granted') {
      var m;
      if (PUSH && pushOK && c.server !== false) m = '📡 Rappels envoyés par le serveur Brio : ils arrivent à l\'heure, même appli fermée.';
      else if (periodicOK && standalone) m = '📱 Rappels automatiques actifs : Brio installé te les envoie lui-même, même fermé — aucun réglage nécessaire.';
      else if (periodicOK) m = '📲 Installe Brio (menu du navigateur → « Installer l\'application ») : les rappels arriveront alors même quand le site est fermé.';
      else if (isIOS) m = '📱 Sur iPhone : la pastille sur l\'icône de Brio t\'indique ce qu\'il te reste à revoir.';
      else m = 'Les rappels arrivent pendant que ton navigateur est ouvert.';
      mode = '<div class="bn-mini">' + m + '</div>';
    }
    el.innerHTML = '<div class="bn-set"><div class="bn-st ' + cls + '">' + st + '</div>' + hrs
      + '<div class="bn-row">' + btn + (p === 'granted' ? '<button class="btn" data-n="test">Envoyer un rappel test</button>' : '') + '</div>' + mode + '</div>';
    el.querySelectorAll('[data-h]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = +b.getAttribute('data-h'), cur = hours().slice(), i = cur.indexOf(x);
        if (i >= 0) { if (cur.length > 1) cur.splice(i, 1); } else { cur.push(x); if (cur.length > 3) cur.shift(); }
        setHours(cur); rerender();
      });
    });
    var on = el.querySelector('[data-n="on"]'); if (on) on.addEventListener('click', function () { enable(); });
    var tb = el.querySelector('[data-n="test"]');
    if (tb) tb.addEventListener('click', function () {
      tb.disabled = true; tb.textContent = 'Envoi…';
      test().then(function (how) { tb.disabled = false; tb.textContent = 'Envoyer un rappel test'; toast(how === 'server' ? '📡 Rappel envoyé par le serveur — il arrive dans quelques secondes' : '🔔 Rappel test affiché'); });
    });
  }

  /* ---------------- démarrage ---------------- */
  function boot() {
    snapshot();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') snapshot(); });
    document.querySelectorAll('[data-brio-notify]').forEach(renderSettings);
    var p = perm(), c = cfg(), now = Date.now();
    if (p === 'granted') { ensureAll(false); return; }
    if (/(^|[?&])nonotif=1/.test(location.search)) return;
    var pid = (window.PB_PAGE && window.PB_PAGE.id) || '';
    if (pid === 'checkout' || pid === 'admin') return;
    if (p === 'unsupported') {
      if (isIOS && !standalone && (!c.iosTip || now - c.iosTip > IOS_TIP_DAYS * 864e5)) setTimeout(function () { showBanner('ios'); }, 2500);
      return;
    }
    if (p === 'default' && (!c.dismissed || now - c.dismissed > DISMISS_DAYS * 864e5)) {
      if (chromium && (!c.autoAsk || now - c.autoAsk > DISMISS_DAYS * 864e5)) {
        /* Chrome/Edge : la fenêtre d'autorisation s'ouvre toute seule dès l'entrée */
        setTimeout(function () {
          setCfg({ autoAsk: Date.now() });
          enable().then(function (r) { if (r === 'default') showBanner('ask'); });
        }, 1200);
      } else setTimeout(function () { showBanner('ask'); }, 1800);
    }
  }
  window.BrioNotify = { _chromium: chromium, enable: enable, test: test, setHours: setHours, hours: hours, permission: perm, renderSettings: renderSettings, ensure: ensureAll, snapshot: snapshot, _localDay: localDay };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
