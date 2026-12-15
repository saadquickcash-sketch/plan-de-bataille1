/* ===== Brio — sur téléphone, la page reste TOUJOURS verticale =====
   Cas typique : l'élève révise allongé, le téléphone « croit » qu'il est à l'horizontale et retourne la page.
   - Appli installée (Android / écran d'accueil) : orientation bloquée en portrait par le système (manifest + appli).
   - Navigateur : aucun site ne peut interdire la rotation, donc Brio la COMPENSE : la page est automatiquement
     re-tournée de 90° pour rester exactement comme en vertical (même mise en page, défilement au doigt dans le bon
     sens, fenêtres, menus et boutons au bon endroit). Aucun message, rien à faire.
   Non concernés : tablettes, ordinateurs, et vidéo en plein écran (qu'on peut regarder à l'horizontale). */
(function () {
  if (typeof window === 'undefined' || window.__pbOrient) return; window.__pbOrient = 2;
  var W = window, D = document, root = D.documentElement;
  var MM = W.matchMedia ? W.matchMedia.bind(W) : null;
  function mq(q) { try { return !!(MM && MM(q).matches); } catch (e) { return false; } }

  /* ---------- détection ---------- */
  function isPhone() {
    var s = Math.min(screen.width || 0, screen.height || 0);
    var touch = mq('(pointer:coarse)') || ('ontouchstart' in W) || (navigator.maxTouchPoints > 0);
    return touch && s > 0 && s < 600;                                    // largeur courte d'un téléphone ; jamais une tablette
  }
  function landAngle() {                                                 // 0 = vertical ; 90 / 270 = horizontal (sens de rotation)
    var o = screen.orientation;
    if (o && o.type) { if (o.type.indexOf('landscape') !== 0) return 0; var a = ((Number(o.angle) || 0) % 360 + 360) % 360; return a === 270 ? 270 : 90; }
    if (typeof W.orientation === 'number') { var b = ((W.orientation % 360) + 360) % 360; return b === 90 || b === 270 ? b : 0; }
    return 0;
  }
  function fullscreen() { return !!(D.fullscreenElement || D.webkitFullscreenElement); }
  function lockPortrait() { try { if (screen.orientation && screen.orientation.lock && !fullscreen()) screen.orientation.lock('portrait').catch(function () {}); } catch (e) {} }

  /* ---------- état ---------- */
  var ROT = 0, VW = 0, VH = 0;                                            // angle compensé ; taille RÉELLE de l'écran (paysage)
  function realW() { return root.clientWidth || VW; }
  function realH() { return root.clientHeight || VH; }
  /* repère : écran réel (X,Y) <-> page verticale (x,y) */
  function toPage(X, Y) { return ROT === 90 ? [VH - Y, X] : [Y, VW - X]; }
  function toScreen(x, y) { return ROT === 90 ? [y, VH - x] : [VW - y, x]; }
  function rectToPage(r) {
    if (!ROT || !r) return r;
    var a = toPage(r.left, r.top), b = toPage(r.right, r.bottom);
    var x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
    return new DOMRect(x, y, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  }
  function scroller() { return D.body || root; }

  /* ---------- feuille de style ---------- */
  var css = D.createElement('style'); css.id = 'pbOrientCss';
  css.textContent = 'html.pb-rot{position:fixed!important;top:0!important;left:0!important;right:auto!important;bottom:auto!important;margin:0!important;overflow:hidden!important;transform-origin:0 0!important;overscroll-behavior:none!important}'
    + 'html.pb-rot body{height:100%!important;max-height:none!important;overflow-y:auto;overflow-x:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;position:relative;scroll-behavior:auto}';
  /* NB : overflow-x doit rester « auto » : sinon Chrome refuse le geste du doigt (il vérifie l'axe AVANT la rotation) */
  (D.head || root).appendChild(css);

  /* ---------- requêtes média évaluées comme en vertical (iframe invisible à la taille « verticale ») ---------- */
  var probe = null;
  function probeWin() {
    if (!probe) { probe = D.createElement('iframe'); probe.setAttribute('aria-hidden', 'true'); probe.tabIndex = -1; probe.title = '';
      probe.style.cssText = 'position:fixed!important;left:-99999px!important;top:0!important;border:0!important;visibility:hidden!important;pointer-events:none!important'; }
    if (!probe.isConnected) (D.body || root).appendChild(probe);
    probe.style.setProperty('width', VH + 'px', 'important'); probe.style.setProperty('height', VW + 'px', 'important');
    return probe.contentWindow;
  }
  function portraitMatches(q) { try { var w = probeWin(); return !!(w && w.matchMedia(q).matches); } catch (e) { return false; } }

  /* ---------- réécriture des feuilles : @media évaluées en vertical ; vh <-> vw ---------- */
  var MEDIA = new Map(), DECL = new Map();
  var UNIT = /(-?\d*\.?\d+)(d|s|l)?v([hw])\b/g;
  function swapUnits(v) { return v.replace(UNIT, function (m, n, p, a) { return n + (p || '') + 'v' + (a === 'h' ? 'w' : 'h'); }); }
  function hasUnits(v) { UNIT.lastIndex = 0; var r = UNIT.test(v); UNIT.lastIndex = 0; return r; }
  function walk(rules, on) {
    if (!rules) return;
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      try {
        if (r.type === 4 /* @media */) {
          if (!MEDIA.has(r)) MEDIA.set(r, r.media.mediaText);
          var orig = MEDIA.get(r);
          var want = on ? (portraitMatches(orig) ? 'all' : 'not all') : orig;
          if (r.media.mediaText !== want) r.media.mediaText = want;
          walk(r.cssRules, on);
        } else if (r.type === 1 /* règle */) {
          var st = r.style, saved = DECL.get(r);
          if (on) {
            for (var j = 0; j < st.length; j++) { var pn = st[j], val = st.getPropertyValue(pn);
              if (saved && saved[pn] && saved[pn].set === val) continue;
              if (!hasUnits(val)) continue;
              saved = saved || {}; var nv = swapUnits(val); saved[pn] = { orig: val, set: nv, prio: st.getPropertyPriority(pn) }; DECL.set(r, saved); st.setProperty(pn, nv, saved[pn].prio);
            }
          } else if (saved) { Object.keys(saved).forEach(function (pn) { if (st.getPropertyValue(pn) === saved[pn].set) st.setProperty(pn, saved[pn].orig, saved[pn].prio); }); DECL.delete(r); }
          if (r.cssRules && r.cssRules.length) walk(r.cssRules, on);
        } else if (r.type === 3 /* @import */) { if (r.styleSheet) walk(r.styleSheet.cssRules, on); }
        else if (r.cssRules) walk(r.cssRules, on);                       // @supports, @layer, @container…
      } catch (e) {}
    }
  }
  function sheets(on) {
    for (var i = 0; i < D.styleSheets.length; i++) { var s = D.styleSheets[i]; if (s.ownerNode === css) continue; var rl = null; try { rl = s.cssRules; } catch (e) { continue; } walk(rl, on); }
  }
  /* styles « en ligne » (style="height:80vh") */
  var INL = new Map();
  function inlineEl(el, on) {
    var st = el.style; if (!st) return; var saved = INL.get(el);
    if (on) { for (var j = 0; j < st.length; j++) { var pn = st[j], val = st.getPropertyValue(pn);
        if (saved && saved[pn] && saved[pn].set === val) continue; if (!hasUnits(val)) continue;
        saved = saved || {}; var nv = swapUnits(val); saved[pn] = { orig: val, set: nv, prio: st.getPropertyPriority(pn) }; INL.set(el, saved); st.setProperty(pn, nv, saved[pn].prio); } }
    else if (saved) { Object.keys(saved).forEach(function (pn) { if (st.getPropertyValue(pn) === saved[pn].set) st.setProperty(pn, saved[pn].orig, saved[pn].prio); }); INL.delete(el); }
  }
  function inlineAll(on) {
    if (on) { var els = D.querySelectorAll('[style*="vh"],[style*="vw"]'); for (var i = 0; i < els.length; i++) if (els[i] !== root) inlineEl(els[i], true); }
    else { INL.forEach(function (v, el) { inlineEl(el, false); }); INL.clear(); }
  }
  var pend = false;
  function refreshSoon() { if (pend || !ROT) return; pend = true; setTimeout(function () { pend = false; if (!ROT) return; sheets(true); inlineAll(true); }, 30); }
  var mo = null;
  function observe() {
    if (mo || !W.MutationObserver) return;
    mo = new MutationObserver(function (list) { if (!ROT) return; var again = false;
      for (var i = 0; i < list.length; i++) { var m = list[i];
        if (m.type === 'attributes') { if (m.target !== root) inlineEl(m.target, true); continue; }
        for (var k = 0; k < m.addedNodes.length; k++) { var n = m.addedNodes[k]; if (n.nodeType !== 1) continue;
          if (n.tagName === 'STYLE' || n.tagName === 'LINK') { again = true; if (n.tagName === 'LINK') n.addEventListener('load', refreshSoon); }
          else if ((n.getAttribute && /v[hw]/.test(n.getAttribute('style') || '')) || (n.querySelector && n.querySelector('[style*="vh"],[style*="vw"],style,link'))) again = true; }
        if (m.target && m.target.tagName === 'STYLE') again = true; }
      if (again) refreshSoon(); });
    mo.observe(D, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style'] });
  }

  /* ---------- coordonnées et mesures : le JavaScript du site « voit » une page verticale ---------- */
  var shimmed = false;
  function getter(obj, name, make) { try { var d = Object.getOwnPropertyDescriptor(obj, name); if (!d || !d.get || !d.configurable) return; Object.defineProperty(obj, name, { configurable: true, enumerable: d.enumerable, get: make(d.get) }); } catch (e) {} }
  function shims() {
    if (shimmed) return; shimmed = true;
    ['Element', 'Range'].forEach(function (k) { var P = W[k] && W[k].prototype; if (!P) return;
      var g = P.getBoundingClientRect, gl = P.getClientRects;
      if (g) P.getBoundingClientRect = function () { var r = g.apply(this, arguments); return ROT ? rectToPage(r) : r; };
      if (gl) P.getClientRects = function () { var l = gl.apply(this, arguments); if (!ROT) return l; var a = []; for (var i = 0; i < l.length; i++) a.push(rectToPage(l[i])); a.item = function (i) { return a[i] || null; }; return a; };
    });
    [W.MouseEvent && MouseEvent.prototype, W.Touch && Touch.prototype].forEach(function (P) { if (!P) return;
      var dX = Object.getOwnPropertyDescriptor(P, 'clientX'), dY = Object.getOwnPropertyDescriptor(P, 'clientY'); if (!dX || !dY || !dX.get || !dY.get) return;
      var ox = dX.get, oy = dY.get;
      function pt(o) { return toPage(ox.call(o), oy.call(o)); }
      function def(name, f) { try { var d = Object.getOwnPropertyDescriptor(P, name); if (d && d.configurable) Object.defineProperty(P, name, { configurable: true, enumerable: d.enumerable, get: f }); } catch (e) {} }
      def('clientX', function () { return ROT ? pt(this)[0] : ox.call(this); });
      def('clientY', function () { return ROT ? pt(this)[1] : oy.call(this); });
      if (Object.getOwnPropertyDescriptor(P, 'x')) { def('x', function () { return ROT ? pt(this)[0] : ox.call(this); }); def('y', function () { return ROT ? pt(this)[1] : oy.call(this); }); }
      var dpx = Object.getOwnPropertyDescriptor(P, 'pageX'), dpy = Object.getOwnPropertyDescriptor(P, 'pageY');
      if (dpx && dpx.get) def('pageX', function () { return ROT ? pt(this)[0] + scroller().scrollLeft : dpx.get.call(this); });
      if (dpy && dpy.get) def('pageY', function () { return ROT ? pt(this)[1] + scroller().scrollTop : dpy.get.call(this); });
    });
    var DP = Document.prototype;
    ['elementFromPoint', 'elementsFromPoint', 'caretRangeFromPoint', 'caretPositionFromPoint'].forEach(function (n) { var f = DP[n]; if (!f) return;
      DP[n] = function (x, y) { if (!ROT) return f.apply(this, arguments); var s = toScreen(x, y); var a = Array.prototype.slice.call(arguments); a[0] = s[0]; a[1] = s[1]; return f.apply(this, a); }; });
    getter(W, 'innerWidth', function (g) { return function () { return ROT ? VH : g.call(W); }; });
    getter(W, 'innerHeight', function (g) { return function () { return ROT ? VW : g.call(W); }; });
    getter(W, 'outerWidth', function (g) { return function () { return ROT ? VH : g.call(W); }; });
    getter(W, 'outerHeight', function (g) { return function () { return ROT ? VW : g.call(W); }; });
    getter(W, 'scrollY', function (g) { return function () { return ROT ? scroller().scrollTop : g.call(W); }; });
    getter(W, 'pageYOffset', function (g) { return function () { return ROT ? scroller().scrollTop : g.call(W); }; });
    getter(W, 'scrollX', function (g) { return function () { return ROT ? scroller().scrollLeft : g.call(W); }; });
    getter(W, 'pageXOffset', function (g) { return function () { return ROT ? scroller().scrollLeft : g.call(W); }; });
    getter(Document.prototype, 'scrollingElement', function (g) { return function () { return ROT ? scroller() : g.call(this); }; });
    ['scrollTo', 'scroll', 'scrollBy'].forEach(function (n) { var f = W[n]; if (!f) return;
      W[n] = function () { if (!ROT) return f.apply(W, arguments); var s = scroller(); return s[n].apply(s, arguments); }; });
    if (MM) W.matchMedia = function (q) { if (!ROT) return MM(q); try { return probeWin().matchMedia(q); } catch (e) { return MM(q); } };
    /* le défilement de la page (maintenant dans <body>) est annoncé comme celui de la fenêtre */
    D.addEventListener('scroll', function (e) { if (ROT && e.target === D.body) { try { W.dispatchEvent(new Event('scroll')); } catch (er) {} } }, true);
  }

  /* ---------- bascule ---------- */
  function setBox() {
    root.style.setProperty('width', VH + 'px', 'important');
    root.style.setProperty('height', VW + 'px', 'important');
    root.style.setProperty('transform', ROT === 90 ? 'translateY(' + VH + 'px) rotate(-90deg)' : 'translateX(' + VW + 'px) rotate(90deg)', 'important');
  }
  function enter(a) {
    clearTimeout(yT); var y = stableY;
    VW = realW(); VH = realH();
    shims(); ROT = a; observe();
    root.classList.add('pb-rot'); root.classList.toggle('pb-rot90', a === 90); root.classList.toggle('pb-rot270', a === 270);
    setBox(); probeWin(); sheets(true); inlineAll(true);
    try { scroller().scrollTop = y; } catch (e) {}
    try { W.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  function leave() {
    var y = 0; try { y = scroller().scrollTop; } catch (e) {}
    ROT = 0; sheets(false); inlineAll(false);
    root.classList.remove('pb-rot', 'pb-rot90', 'pb-rot270');
    ['width', 'height', 'transform'].forEach(function (p) { root.style.removeProperty(p); });
    if (!root.getAttribute('style')) root.removeAttribute('style');
    try { if (D.body) D.body.scrollTop = 0; W.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { try { W.scrollTo(0, y); } catch (er) {} }
    stableY = y;
    try { W.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  /* dernière position de lecture « stable » en vertical (la rotation elle-même déplace la page) */
  var stableY = 0, yT = null;
  W.addEventListener('scroll', function () { if (ROT) return; clearTimeout(yT); yT = setTimeout(function () { stableY = W.scrollY || W.pageYOffset || 0; }, 250); }, { passive: true });
  var busy = false;
  function upd() {
    if (busy) return; busy = true;
    try {
      var a = (isPhone() && !fullscreen()) ? landAngle() : 0;
      if (a && ROT && a !== ROT) { leave(); }
      if (a && !ROT) enter(a);
      else if (a && ROT) { var nw = realW(), nh = realH(); var typing = D.activeElement && /INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName || '') || (D.activeElement && D.activeElement.isContentEditable);
        /* clavier ouvert : on garde la largeur (la page ne se « tasse » pas pendant la saisie) */
        if (!(typing && nh < VH) && (nw !== VW || nh !== VH)) { VW = nw; VH = nh; setBox(); sheets(true); } }
      else if (!a && ROT) leave();
    } finally { busy = false; }
  }
  W.PB_orientUpdate = upd;
  W.PB_orientState = function () { return { rot: ROT, w: VW, h: VH }; };
  function later() { setTimeout(upd, 0); setTimeout(upd, 250); }
  try { if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', later); } catch (e) {}
  W.addEventListener('orientationchange', later);
  W.addEventListener('resize', function () { if (!busy) upd(); });
  D.addEventListener('fullscreenchange', function () { upd(); if (!fullscreen()) lockPortrait(); });
  D.addEventListener('webkitfullscreenchange', upd);
  W.addEventListener('pageshow', upd);
  W.addEventListener('load', function () { upd(); refreshSoon(); });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { upd(); refreshSoon(); lockPortrait(); }); else { lockPortrait(); }
  upd();
})();
