/* =========================================================================
   Brio — La Flamme (série de jours consécutifs, façon Duolingo)
   • La flamme s'allume quand l'élève TRAVAILLE vraiment : objectif du jour
     = 10 XP (QCM, cartes, devoir, Pomodoro, leçon d'échecs…), pas une simple visite.
   • Gel de série ❄️ : 1 gagné tous les 7 jours (2 max) ; il protège un jour manqué.
   • Paliers fêtés (3, 7, 14, 30, 50, 100…), célébration à l'allumage, record.
   • Pastille 🔥 dans la barre de navigation, fenêtre détaillée, carte « widget »
     sur l'accueil. Données : localStorage 'brio_streak_v1' (+ miroir 'streak').
========================================================================= */
(function () {
  'use strict';
  if (window.BrioStreak) return;
  var K = 'brio_streak_v1', GOAL = 10, MAX_FREEZE = 2;
  var MILES = [3, 7, 14, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500, 730, 1000];
  var JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function day(t) { t = t == null ? Date.now() : t; return new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function dn(d) { return Math.round(Date.parse(d + 'T00:00:00Z') / 864e5); }
  function fromDn(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------- état ----------------
     v217 — état SANS CONFLIT entre appareils :
       dh[jour][appareil] = XP gagnés ce jour-là sur CET appareil (on additionne les appareils,
         on ne prend plus le maximum : 6 XP sur le téléphone + 6 XP sur le PC = flamme allumée) ;
       frozen = jours protégés par un gel ; fe = nombre total de gels GAGNÉS (ne fait que monter).
     La série (n), le dernier jour (last) et les gels restants (freezes) sont RECALCULÉS à partir
     de ces données : deux appareils qui fusionnent obtiennent toujours exactement le même résultat. */
  var DEV = (function () { try { var d = localStorage.getItem('brio_dev'); if (!d) { d = Math.random().toString(36).slice(2, 8); localStorage.setItem('brio_dev', d); } return d; } catch (e) { return 'x'; } })();
  function migrate() {
    var old = ls('streak', null), st = { n: 0, last: '', best: 0, freezes: 1, hist: {}, frozen: [], v: 1 };
    if (old && old.n > 0 && old.last) {
      /* ancienne série (comptée par visite) : on la garde, mais aujourd'hui il faudra travailler pour la prolonger */
      var t = day(), y = fromDn(dn(t) - 1), last = old.last;
      if (last === t) last = y;
      if (dn(t) - dn(last) <= 1) { st.n = old.n; st.last = last; st.best = old.n; st.hist[last] = GOAL; }
    }
    return st;
  }
  /* forme v2 (dh, fe) à partir de n'importe quelle version */
  function norm(x) {
    x = x && typeof x === 'object' ? JSON.parse(JSON.stringify(x)) : { n: 0, last: '', best: 0, freezes: 1, hist: {}, frozen: [] };
    if (!x.hist) x.hist = {}; if (!Array.isArray(x.frozen)) x.frozen = [];
    if (!x.dh || typeof x.dh !== 'object') { x.dh = {}; for (var d in x.hist) if (+x.hist[d] > 0) x.dh[d] = { _: +x.hist[d] }; }
    if (x.fe == null) x.fe = Math.max(0, (x.freezes == null ? 1 : +x.freezes || 0)) + x.frozen.length;
    x.v = 2; return x;
  }
  function total(x, d) { var o = x.dh[d]; if (!o) return 0; var leg = +o._ || 0, sum = 0; for (var k in o) if (k !== '_') sum += +o[k] || 0; return Math.max(leg, sum); }
  /* recalcule n, last, best, freezes, hist (aucune décision : pure fonction des données) */
  function derive(x, today) {
    today = today || day(); var T = dn(today), lit = function (d) { return total(x, d) >= GOAL; };
    var fz = {}; x.frozen.forEach(function (d) { fz[d] = 1; });
    var used = 0; x.frozen.forEach(function (d) { if (!lit(d)) used++; });          /* un jour gelé finalement travaillé = gel rendu */
    x.freezes = Math.max(0, Math.min(MAX_FREEZE, (+x.fe || 0) - used));
    var start = lit(today) ? T : T - 1, n = 0, d = start, g = 0;
    while (g++ < 1500) { var ds = fromDn(d); if (lit(ds)) n++; else if (!fz[ds]) break; d--; }
    if (n > 0) x.last = fromDn(start);
    else { x.last = ''; for (var k = 0; k < 400; k++) { var q = fromDn(T - k); if (lit(q)) { x.last = q; break; } } if (x.last && T - dn(x.last) > 1) x.last = x.last; }
    x.n = n; x.best = Math.max(+x.best || 0, n);
    var h = {}; for (var dd in x.dh) { var tt = total(x, dd); if (tt > 0) h[dd] = tt; } x.hist = h;
    return x;
  }
  /* fusion de deux états (autre appareil) : union des XP par appareil, des gels, max des gels gagnés */
  function mergeState(a, b) {
    a = norm(a); b = norm(b); var o = { dh: {}, frozen: [], fe: Math.max(+a.fe || 0, +b.fe || 0), best: Math.max(+a.best || 0, +b.best || 0), v: 2, t: Math.max(a.t || 0, b.t || 0) };
    [a.dh, b.dh].forEach(function (D) { for (var d in D) { var r = o.dh[d] || (o.dh[d] = {}); for (var k in D[d]) r[k] = Math.max(r[k] || 0, +D[d][k] || 0); } });
    var sd = {}; Object.keys(o.dh).sort().forEach(function (d) { var r = {}; Object.keys(o.dh[d]).sort().forEach(function (k) { r[k] = o.dh[d][k]; }); sd[d] = r; }); o.dh = sd;   /* ordre canonique */
    var f = {}; a.frozen.concat(b.frozen).forEach(function (d) { f[d] = 1; }); o.frozen = Object.keys(f).sort();
    var lf = (a.lostFor || '') > (b.lostFor || '') ? a.lostFor : b.lostFor; if (lf) o.lostFor = lf;
    var lo = a.lost && b.lost ? ((a.lost.day || '') >= (b.lost.day || '') ? a.lost : b.lost) : (a.lost || b.lost); if (lo) o.lost = lo;
    return derive(o);
  }
  var st = norm(ls(K, null) || migrate()); derive(st);
  function save() {
    /* on ne garde que 400 jours d'historique */
    var keys = Object.keys(st.dh).sort(); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(function (k) { delete st.dh[k]; });
    if (st.frozen.length > 60) st.frozen = st.frozen.slice(-60);
    derive(st); st.t = Date.now(); ss(K, st);
    ss('streak', { n: st.n, last: st.last, best: st.best });          /* miroir pour badges, Progrès, rappels */
  }

  /* jours manqués : gel de série ou extinction — UNIQUEMENT quand les données du compte sont arrivées */
  var events = [], synced = false;
  function reconcile() {
    if (!synced) { derive(st); return; }
    var t = day(), T = dn(t), lit = function (d) { return total(st, d) >= GOAL; }, fz = {}; st.frozen.forEach(function (d) { fz[d] = 1; });
    var L = -1; for (var k = 1; k < 400; k++) { var q = fromDn(T - k); if (lit(q) || fz[q]) { L = T - k; break; } }
    if (L < 0 || T - L <= 1) { derive(st); return; }
    var missed = []; for (var d = L + 1; d < T; d++) missed.push(fromDn(d));
    var before = derive(JSON.parse(JSON.stringify(st)), fromDn(L)).n;              /* série en cours au jour L */
    if (before > 0 && missed.length <= st.freezes) {
      missed.forEach(function (d) { st.frozen.push(d); }); st.frozen.sort();
      events.push({ type: 'freeze', n: missed.length }); save();
    } else if (before > 0 && st.lostFor !== fromDn(L)) {
      st.lostFor = fromDn(L); st.lost = { n: before, day: t }; events.push({ type: 'lost', n: before }); save();
    } else derive(st);
  }
  /* les jours manqués sont évalués au démarrage (après la synchro du compte, voir boot) */

  function todayXP() { return total(st, day()); }
  function litToday() { return st.n > 0 && st.last === day(); }
  function weekXP() { var t = dn(day()), wd = (new Date().getDay() + 6) % 7, s = 0; for (var i = 0; i <= wd; i++) s += total(st, fromDn(t - i)); return s; }
  function nextMile(n) { for (var i = 0; i < MILES.length; i++) if (MILES[i] > n) return MILES[i]; return n + 100; }

  /* ---------------- activité ---------------- */
  function activity(xp, reason) {
    xp = Math.max(0, Math.round(xp || 0)); if (!xp) return;
    reconcile();
    var t = day(), wasLit = litToday(), prevN = st.n;
    var r = st.dh[t] || (st.dh[t] = {}); r[DEV] = (r[DEV] || 0) + xp;
    derive(st);
    var lit = false, gotFreeze = false, mile = 0;
    if (!wasLit && litToday()) {
      lit = true;
      if (st.n % 7 === 0 && st.freezes < MAX_FREEZE) { st.fe = (+st.fe || 0) + 1; gotFreeze = true; }
      if (MILES.indexOf(st.n) >= 0) { mile = st.n; }
      delete st.lost;
    }
    save(); renderAll();
    try { window.dispatchEvent(new CustomEvent('brio-xp', { detail: { xp: xp, reason: reason, weekXP: weekXP(), streak: st.n } })); } catch (e) {}
    if (lit) {
      try { if (window.BrioNotify) { window.BrioNotify.snapshot(); window.BrioNotify.ensure(false); } } catch (e) {}
      setTimeout(function () { celebrate(prevN, st.n, gotFreeze, mile); }, 900);
    }
  }

  /* brancher toutes les sources d'XP du site */
  function hookAward() {
    var orig = window.PB_award;
    if (typeof orig !== 'function' || orig.__brio) return false;
    var w = function (amt) { var r = orig.apply(this, arguments); try { if (amt > 0) activity(amt, arguments[1]); } catch (e) {} return r; };
    w.__brio = true; window.PB_award = w; return true;
  }
  if (!hookAward()) document.addEventListener('DOMContentLoaded', hookAward);

  /* ---------------- dessin de la flamme ---------------- */
  var uid = 0;
  function flame(state, size) {
    var id = 'bsg' + (++uid), lit = state === 'lit';
    var g1 = lit ? ['#FFD23F', '#FF8A00', '#FF4E1A'] : state === 'frozen' ? ['#C9F0FF', '#6EC6F5', '#3A8FD8'] : ['#D9D6E3', '#B4AEC7', '#9690AB'];
    return '<svg class="bs-flame' + (lit ? ' lit' : '') + '" width="' + size + '" height="' + Math.round(size * 1.25) + '" viewBox="0 0 24 30" aria-hidden="true">'
      + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g1[0] + '"/><stop offset=".55" stop-color="' + g1[1] + '"/><stop offset="1" stop-color="' + g1[2] + '"/></linearGradient></defs>'
      + '<path fill="url(#' + id + ')" d="M12.6 1.2c.5 3.6 2.6 5.6 4.6 7.9 2 2.3 3.6 4.9 3.6 8.6A8.8 8.8 0 0 1 12 26.5a8.8 8.8 0 0 1-8.8-8.8c0-3.2 1.3-5.8 3.2-7.9.2 2.2 1.1 3.8 2.6 4.7-.4-4.9 1.2-9.3 3.6-13.3z"/>'
      + '<path fill="' + (lit ? '#FFF3B0' : 'rgba(255,255,255,.55)') + '" d="M12.3 13.6c.4 2 2.3 3.1 3.3 4.6.7 1 1 2 1 3.2a4.6 4.6 0 0 1-9.2 0c0-1.7.8-3 1.9-4 .1 1.1.6 1.9 1.4 2.3-.2-2.4.4-4.4 1.6-6.1z"/></svg>';
  }

  /* ---------------- styles ---------------- */
  var CSS = ''
    + '.bs-pill{display:inline-flex;align-items:center;gap:4px;flex:none;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:999px;padding:4px 11px 4px 7px;font:inherit;font-weight:800;font-size:.92rem;cursor:pointer;margin-right:6px;font-variant-numeric:tabular-nums;transition:transform .15s}'
    + '.bs-pill:hover{transform:translateY(-1px)}.bs-pill.lit{color:#E8590C;border-color:rgba(255,138,0,.45);background:linear-gradient(180deg,rgba(255,210,63,.16),rgba(255,138,0,.10))}'
    + '.bs-pill .bs-flame{display:block}.bs-flame.lit{filter:drop-shadow(0 1px 3px rgba(255,90,0,.35))}'
    + '@keyframes bsflick{0%,100%{transform:scale(1) rotate(0)}25%{transform:scale(1.04,.97) rotate(-2deg)}50%{transform:scale(.97,1.05) rotate(1.5deg)}75%{transform:scale(1.03,.98) rotate(-1deg)}}'
    + '.bs-flame.lit{transform-origin:50% 90%;animation:bsflick 2.4s ease-in-out infinite}'
    + '@media (prefers-reduced-motion:reduce){.bs-flame.lit{animation:none}}'
    /* carte façon widget (accueil) */
    + '.bs-card{position:relative;overflow:hidden;max-width:1080px;margin:18px auto 0;border-radius:24px;padding:20px 22px;color:#fff;display:flex;align-items:center;gap:18px;flex-wrap:wrap;'
    + 'background:radial-gradient(120% 140% at 100% 0%,#B14CFF 0%,#7B2FF7 38%,#4A148C 100%);box-shadow:0 18px 40px rgba(90,30,170,.28)}'
    + '.bs-card.off{background:radial-gradient(120% 140% at 100% 0%,#8E7CC3 0%,#5B4B8A 45%,#2E2550 100%)}'
    + '.bs-card:before{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.08)}'
    + '.bs-card-f{flex:none;display:flex;align-items:center;gap:6px}.bs-card-n{font-size:3rem;font-weight:900;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;text-shadow:0 2px 12px rgba(0,0,0,.2)}'
    + '.bs-card-t{flex:1 1 220px;min-width:0;position:relative}.bs-card-t b{display:block;font-size:1.08rem;margin-bottom:2px}.bs-card-t span{opacity:.88;font-size:.9rem;line-height:1.4}'
    + '.bs-card .bs-week{margin-top:10px}.bs-card-go{position:relative;flex:none;background:#fff;color:#4A148C;border:0;border-radius:14px;padding:11px 18px;font:inherit;font-weight:800;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.18);text-decoration:none}'
    + '.bs-card-go:active{transform:translateY(3px);box-shadow:0 3px 0 rgba(0,0,0,.18)}'
    /* semaine */
    + '.bs-week{display:flex;gap:6px}.bs-d{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:.68rem;font-weight:800;opacity:.9}'
    + '.bs-dot{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.22)}'
    + '.bs-dot.on{background:linear-gradient(180deg,#FFD23F,#FF7A00);border-color:#FFB020}.bs-dot.fz{background:linear-gradient(180deg,#C9F0FF,#5AB4F0);border-color:#9AD8FF}.bs-dot.today{box-shadow:0 0 0 3px rgba(255,255,255,.35)}'
    + '.bs-dot svg{display:block}'
    /* fenêtre */
    + '.bs-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(18,10,40,.55);display:grid;place-items:center;padding:16px;opacity:0;transition:opacity .25s;backdrop-filter:blur(3px)}.bs-ov.on{opacity:1}'
    + '.bs-box{width:min(420px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--raised,#fff);color:var(--text);border-radius:24px;padding:22px 20px 18px;text-align:center;box-shadow:0 30px 80px rgba(20,10,50,.45);transform:translateY(16px) scale(.97);transition:transform .35s cubic-bezier(.2,.9,.3,1.2);position:relative}'
    + '.bs-ov.on .bs-box{transform:none}.bs-x{position:absolute;top:10px;right:12px;border:0;background:none;color:inherit;opacity:.5;font-size:1.4rem;cursor:pointer}'
    + '.bs-big{display:flex;align-items:center;justify-content:center;gap:4px;margin:4px 0 2px}.bs-big .bs-n{font-size:3.6rem;font-weight:900;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:#FF6A00;line-height:1}.bs-big .bs-n.off{color:var(--muted)}'
    + '.bs-sub{font-weight:800;font-size:1.05rem;margin-bottom:4px}.bs-msg{color:var(--muted);font-size:.92rem;line-height:1.45;margin:0 0 14px}'
    + '.bs-panel{background:var(--surface-2,rgba(120,110,200,.1));border-radius:16px;padding:12px;margin:10px 0}'
    + '.bs-panel .bs-week{justify-content:center}.bs-panel .bs-d{color:var(--muted)}.bs-panel .bs-dot{background:var(--surface,#fff);border-color:var(--border)}'
    + '.bs-panel .bs-dot.on{background:linear-gradient(180deg,#FFD23F,#FF7A00);border-color:#FFB020}.bs-panel .bs-dot.fz{background:linear-gradient(180deg,#C9F0FF,#5AB4F0);border-color:#9AD8FF}.bs-panel .bs-dot.today{box-shadow:0 0 0 3px rgba(255,138,0,.25)}'
    + '.bs-row{display:flex;gap:8px}.bs-row>div{flex:1;background:var(--surface-2,rgba(120,110,200,.1));border-radius:14px;padding:10px 6px}.bs-row b{display:block;font-size:1.25rem}.bs-row span{font-size:.74rem;color:var(--muted)}'
    + '.bs-bar{height:10px;border-radius:6px;background:var(--border);overflow:hidden;margin:6px 0 4px}.bs-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#FFB020,#FF6A00)}'
    + '.bs-lbl{display:flex;justify-content:space-between;font-size:.78rem;color:var(--muted)}'
    + '.bs-go{display:block;width:100%;margin-top:14px;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:1rem;cursor:pointer;color:#fff;background:linear-gradient(180deg,#FF8A00,#F05A00);box-shadow:0 5px 0 #B8420A;text-decoration:none}'
    + '.bs-go:active{transform:translateY(3px);box-shadow:0 2px 0 #B8420A}'
    + '.bs-ribbon{display:inline-block;margin:6px 0 2px;padding:5px 12px;border-radius:999px;font-weight:800;font-size:.8rem;background:linear-gradient(90deg,#FFE08A,#FFC233);color:#6B3B00}'
    + '@keyframes bspop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}.bs-pop{animation:bspop .7s cubic-bezier(.2,.9,.3,1.3) both}'
    + '@keyframes bsroll{0%{transform:translateY(60%);opacity:0}100%{transform:none;opacity:1}}.bs-roll{display:inline-block;animation:bsroll .5s .55s cubic-bezier(.2,.9,.3,1.2) both}'
    + '@keyframes bsfill{0%{transform:scale(.2)}70%{transform:scale(1.25)}100%{transform:scale(1)}}.bs-dot.fill{animation:bsfill .6s .9s both}';
  function css() { if (document.getElementById('bsCss')) return; var s = document.createElement('style'); s.id = 'bsCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- semaine (lundi → dimanche) ---------------- */
  function weekHTML(animateToday) {
    var t = dn(day()), wd = (new Date().getDay() + 6) % 7, h = '<div class="bs-week">';
    for (var i = 0; i < 7; i++) {
      var d = fromDn(t - wd + i), fz = st.frozen.indexOf(d) >= 0;
      var inRun = st.last && st.n > 0 && dn(d) <= dn(st.last) && dn(d) > dn(st.last) - st.n;   /* jour compris dans la série en cours */
      var on = !fz && (inRun || ((st.hist[d] || 0) >= GOAL && (d !== day() || litToday())));
      var cls = 'bs-dot' + (on ? ' on' : fz ? ' fz' : '') + (i === wd ? ' today' : '') + (animateToday && i === wd && on ? ' fill' : '');
      var inner = on ? '<svg width="12" height="15" viewBox="0 0 24 30"><path fill="#fff" d="M12.6 1.2c.5 3.6 2.6 5.6 4.6 7.9 2 2.3 3.6 4.9 3.6 8.6A8.8 8.8 0 0 1 12 26.5a8.8 8.8 0 0 1-8.8-8.8c0-3.2 1.3-5.8 3.2-7.9.2 2.2 1.1 3.8 2.6 4.7-.4-4.9 1.2-9.3 3.6-13.3z"/></svg>'
        : fz ? '<span style="font-size:.8rem">❄</span>' : '';
      h += '<div class="bs-d"><div class="' + cls + '">' + inner + '</div>' + JOURS[i] + '</div>';
    }
    return h + '</div>';
  }

  function statusText() {
    var hr = new Date().getHours(), left = 24 - hr, xp = todayXP();
    if (litToday()) return { t: st.n >= 2 ? 'Série prolongée — bravo !' : 'Ta flamme est allumée !', s: 'Reviens demain pour passer à ' + (st.n + 1) + ' jour' + (st.n + 1 > 1 ? 's' : '') + '.' };
    if (st.n > 0) return { t: hr >= 18 ? 'Plus que ' + left + ' h pour sauver ta série !' : 'Garde ta série en vie', s: 'Gagne ' + Math.max(1, GOAL - xp) + ' XP aujourd\'hui (un QCM, quelques cartes…) pour allumer ta flamme.' };
    return { t: 'Allume ta flamme aujourd\'hui', s: 'Gagne ' + Math.max(1, GOAL - xp) + ' XP en révisant pour commencer une série.' };
  }

  /* ---------------- pastille de navigation ---------------- */
  function renderPill() {
    var nav = document.querySelector('.sitenav .in'); if (!nav) return;
    var p = document.getElementById('bsPill');
    if (!p) {
      p = document.createElement('button'); p.id = 'bsPill'; p.type = 'button';
      p.addEventListener('click', openPanel);
      var ref = nav.querySelector('.theme-btn') || nav.querySelector('.acct-btn');
      if (ref) nav.insertBefore(p, ref); else nav.appendChild(p);
    }
    var lit = litToday();
    p.className = 'bs-pill' + (lit ? ' lit' : '');
    p.title = lit ? 'Série de ' + st.n + ' jour(s) — flamme allumée aujourd\'hui' : 'Série de ' + st.n + ' jour(s) — révise aujourd\'hui pour la garder';
    p.setAttribute('aria-label', p.title);
    p.innerHTML = flame(lit ? 'lit' : 'off', 18) + '<span>' + st.n + '</span>';
  }

  /* ---------------- carte « widget » sur l'accueil ---------------- */
  function renderCard() {
    var host = document.getElementById('bsCard');
    if (!host) {
      var hero = document.querySelector('.lp-hero'); if (!hero) return;
      host = document.createElement('div'); host.id = 'bsCard'; host.style.padding = '0 16px';
      hero.parentNode.insertBefore(host, hero.nextSibling);
    }
    var lit = litToday(), s = statusText();
    host.innerHTML = '<div class="bs-card' + (lit || st.n ? '' : ' off') + '" role="button" tabindex="0" aria-label="Ma série de travail">'
      + '<div class="bs-card-f">' + flame(lit ? 'lit' : 'off', 46) + '<div class="bs-card-n">' + st.n + '</div></div>'
      + '<div class="bs-card-t"><b>' + esc(s.t) + '</b><span>' + esc(s.s) + '</span>' + weekHTML(false) + '</div>'
      + (lit ? '<a class="bs-card-go" href="qcm.html">Encore un défi</a>' : '<a class="bs-card-go" href="qcm.html">Réviser 5 min</a>') + '</div>';
    var c = host.querySelector('.bs-card');
    c.addEventListener('click', function (e) { if (e.target.closest('a')) return; openPanel(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter') openPanel(); });
  }

  /* ---------------- fenêtres ---------------- */
  function modal(html, onClose) {
    css();
    var ov = document.createElement('div'); ov.className = 'bs-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="bs-box"><button class="bs-x" aria-label="Fermer">×</button>' + html + '</div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add('on'); }); });
    function close() { ov.classList.remove('on'); setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 260); document.removeEventListener('keydown', k); if (onClose) onClose(); }
    function k(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', k);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.bs-x') || e.target.closest('[data-bs-close]')) close(); });
    return ov;
  }
  function openPanel() {
    reconcile();
    var lit = litToday(), s = statusText(), nm = nextMile(st.n), prevM = 0;
    for (var i = 0; i < MILES.length; i++) if (MILES[i] <= st.n) prevM = MILES[i];
    var pct = Math.round((st.n - prevM) / Math.max(1, nm - prevM) * 100), xp = todayXP();
    modal('<div class="bs-big">' + flame(lit ? 'lit' : 'off', 54) + '<span class="bs-n' + (st.n ? '' : ' off') + '">' + st.n + '</span></div>'
      + '<div class="bs-sub">jour' + (st.n > 1 ? 's' : '') + ' de suite</div>'
      + '<p class="bs-msg"><b>' + esc(s.t) + '</b><br>' + esc(s.s) + '</p>'
      + '<div class="bs-panel">' + weekHTML(false)
      + '<div style="margin-top:12px;text-align:left"><div class="bs-lbl"><span>Objectif du jour</span><span>' + Math.min(xp, GOAL) + ' / ' + GOAL + ' XP</span></div><div class="bs-bar"><i style="width:' + Math.min(100, xp / GOAL * 100) + '%"></i></div></div></div>'
      + '<div class="bs-row"><div><b>' + (st.best || 0) + '</b><span>record</span></div><div><b>' + '❄️ ' + (st.freezes || 0) + '</b><span>gel' + ((st.freezes || 0) > 1 ? 's' : '') + ' de série</span></div><div><b>' + weekXP() + '</b><span>XP cette semaine</span></div></div>'
      + '<div style="margin-top:12px;text-align:left"><div class="bs-lbl"><span>Prochain palier</span><span>' + st.n + ' / ' + nm + ' jours</span></div><div class="bs-bar"><i style="width:' + pct + '%"></i></div></div>'
      + '<p class="bs-msg" style="margin:10px 0 0;font-size:.8rem">❄️ Le gel de série protège ta flamme si tu manques un jour. Tu en gagnes un tous les 7 jours de suite (2 max).</p>'
      + (lit ? '<button class="bs-go" data-bs-close>Continuer</button>' : '<a class="bs-go" href="qcm.html">🔥 Allumer ma flamme</a>'));
  }
  function celebrate(prevN, n, gotFreeze, mile) {
    var msg = n === 1 ? 'Ta série commence aujourd\'hui. Reviens demain pour la faire grandir !'
      : mile ? 'Palier de ' + mile + ' jours atteint — tu fais partie des élèves les plus réguliers !'
      : 'Tu as travaillé ' + n + ' jours d\'affilée. La régularité, c\'est ce qui fait la différence au Bac.';
    modal('<div class="bs-big bs-pop">' + flame('lit', 84) + '</div>'
      + '<div class="bs-big" style="margin-top:-6px"><span class="bs-n"><span class="bs-roll">' + n + '</span></span></div>'
      + '<div class="bs-sub">jour' + (n > 1 ? 's' : '') + ' de suite !</div>'
      + (mile ? '<div class="bs-ribbon">🏆 Palier ' + mile + ' jours</div>' : '')
      + (gotFreeze ? '<div class="bs-ribbon" style="background:linear-gradient(90deg,#CDEFFF,#8ED2FF);color:#0B4A7A">❄️ +1 gel de série gagné</div>' : '')
      + '<div class="bs-panel">' + weekHTML(true) + '</div>'
      + '<p class="bs-msg">' + esc(msg) + '</p><button class="bs-go" data-bs-close>Continuer</button>');
    try { if (navigator.vibrate) navigator.vibrate([30, 40, 60]); } catch (e) {}
  }
  function showEvents() {
    events.forEach(function (ev) {
      if (ev.type === 'freeze') setTimeout(function () {
        modal('<div class="bs-big bs-pop">' + flame('frozen', 70) + '</div><div class="bs-sub">Ta série est sauvée !</div>'
          + '<p class="bs-msg">Tu as manqué ' + (ev.n > 1 ? ev.n + ' jours' : 'un jour') + ', mais ' + (ev.n > 1 ? 'tes gels de série ont' : 'ton gel de série a') + ' protégé ta flamme de <b>' + st.n + ' jours</b>. Révise aujourd\'hui pour la prolonger.</p>'
          + '<div class="bs-panel">' + weekHTML(false) + '</div><a class="bs-go" href="qcm.html">Réviser maintenant</a>');
      }, 1200);
      if (ev.type === 'lost') setTimeout(function () {
        modal('<div class="bs-big">' + flame('off', 70) + '</div><div class="bs-sub">Ta série de ' + ev.n + ' jours s\'est éteinte</div>'
          + '<p class="bs-msg">Ce n\'est pas grave : ton record reste <b>' + (st.best || ev.n) + ' jours</b>. Une nouvelle série commence avec 10 XP aujourd\'hui — et cette fois, les gels de série te protégeront.</p>'
          + '<a class="bs-go" href="qcm.html">🔥 Rallumer ma flamme</a>');
      }, 1200);
    });
    events = [];
  }

  function renderAll() { css(); renderPill(); renderCard(); }
  function boot() {
    renderAll();
    var go = function () { var n = ls(K, null); if (n) st = norm(n); synced = true; reconcile(); renderAll(); showEvents(); };
    var r = window.BrioSync && window.BrioSync.ready;  /* (sync.js est chargé après : on regarde au moment du boot) */
    if (r && r.then) r.then(go, go); else go();
   setInterval(function () { var before = st.last; reconcile(); if (before !== st.last) renderAll(); }, 60000);
  }

  /* données arrivées d'un autre appareil du même compte */
  window.addEventListener('brio-sync', function (e) {
    if (!e.detail || e.detail.keys.indexOf(K) < 0) return;
    var n = ls(K, null); if (!n) return; st = norm(n);
    reconcile(); renderAll();
  });

  window.BrioStreak = {
    activity: activity, state: function () { reconcile(); return JSON.parse(JSON.stringify(st)); },
    litToday: litToday, todayXP: todayXP, weekXP: weekXP, open: openPanel, flame: flame, goal: GOAL, _day: day,
    merge: mergeState, derive: function (x, t) { return derive(norm(x), t); }, total: function (x, d) { return total(norm(x), d); }, dev: DEV
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
