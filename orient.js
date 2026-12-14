/* ===== Brio — téléphone : affichage VERTICAL uniquement =====
   - appli installée (Android / écran d'accueil) : orientation bloquée en portrait (manifest + verrou de l'écran) ;
   - navigateur : un navigateur ne permet pas d'interdire la rotation ; si le téléphone passe à l'horizontale,
     un écran « remets ton téléphone droit » recouvre la page (rien ne bouge, rien n'est perdu) jusqu'au retour à la verticale.
   Exceptions : tablettes / ordinateurs, et vidéo en plein écran (on peut la regarder à l'horizontale). */
(function () {
  if (typeof window === 'undefined' || window.__pbOrient) return; window.__pbOrient = 1;
  var root = document.documentElement, ov = null;
  function mq(q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } }
  function isPhone() {
    var s = Math.min(screen.width || 0, screen.height || 0);
    var touch = mq('(pointer:coarse)') || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    return touch && s > 0 && s < 600;                                   // la largeur « courte » d'un téléphone (< 600 px), jamais une tablette
  }
  function landscape() {
    var t = screen.orientation && screen.orientation.type;
    if (t) return t.indexOf('landscape') === 0;                           // orientation RÉELLE de l'appareil (le clavier ouvert ne la change pas)
    if (typeof window.orientation === 'number') return Math.abs(window.orientation) === 90;
    return mq('(orientation:landscape)') && Math.min(screen.width, screen.height) === screen.height;
  }
  function fullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function lock() { try { if (screen.orientation && screen.orientation.lock && !fullscreen()) screen.orientation.lock('portrait').catch(function () {}); } catch (e) {} }
  function build() {
    if (ov || !document.body) return;
    ov = document.createElement('div'); ov.id = 'pbOrient'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-live', 'assertive'); ov.hidden = true;
    ov.innerHTML = '<div class="pbo-in"><svg class="pbo-ph" viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="6" width="24" height="44" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="44" r="2" fill="currentColor"/>'
      + '<path d="M50 30a18 18 0 0 1-8 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M38 44l4 1.6 1-4.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      + '<b>Remets ton téléphone à la verticale</b><span>Brio s’utilise en mode portrait sur téléphone.</span></div>';
    var st = document.createElement('style'); st.id = 'pbOrientCss';
    st.textContent = '#pbOrient{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;background:var(--bg,#f4f3f8);color:var(--text,#211f2b);font-family:inherit}'
      + '#pbOrient[hidden]{display:none}#pbOrient .pbo-in{display:flex;flex-direction:column;align-items:center;gap:8px;max-width:320px}'
      + '#pbOrient b{font-size:1.05rem}#pbOrient span{font-size:.86rem;color:var(--muted,#6b6880)}'
      + '#pbOrient .pbo-ph{width:64px;height:64px;color:var(--royal,#4b3fa7);transform:rotate(-90deg);animation:pboTurn 1.8s ease-in-out infinite}'
      + '@keyframes pboTurn{0%,25%{transform:rotate(-90deg)}60%,100%{transform:rotate(0)}}'
      + 'html.pb-land,html.pb-land body{overflow:hidden!important}'
      + '@media (prefers-reduced-motion:reduce){#pbOrient .pbo-ph{animation:none;transform:none}}';
    document.head.appendChild(st); document.body.appendChild(ov);
  }
  var was = false;
  function upd() {
    var on = isPhone() && landscape() && !fullscreen();
    root.classList.toggle('pb-land', on);
    if (on) build(); if (ov) ov.hidden = !on;
    if (on && !was) { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} }
    was = on;
  }
  window.PB_orientUpdate = upd;
  try { if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', upd); } catch (e) {}
  window.addEventListener('orientationchange', function () { setTimeout(upd, 60); });
  window.addEventListener('resize', upd);
  document.addEventListener('fullscreenchange', function () { upd(); if (!fullscreen()) lock(); });
  document.addEventListener('webkitfullscreenchange', upd);
  window.addEventListener('pageshow', upd);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { upd(); lock(); }); else { upd(); lock(); }
  upd();
})();
