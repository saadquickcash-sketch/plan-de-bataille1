/* =========================================================================
   Brio — Figures interactives (créées par l'IA dans le chat)
   • fonction  : f(x) avec paramètres à curseurs (a, b, c…), tangente déplaçable,
                 dérivée en pointillés, valeurs en direct.
   • suite     : u(n+1) = f(u(n)) — diagramme en toile d'araignée, u0 et n réglables.
   • trigo     : cercle trigonométrique, angle à faire glisser, cos / sin / tan.
   • projectile: trajectoire (v0, angle), hauteur max et portée.
   Expressions évaluées par un petit analyseur sûr (jamais eval).
========================================================================= */
(function () {
  'use strict';
  if (window.BrioFig) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function fmt(v, d) { if (!isFinite(v)) return '—'; var r = +v.toFixed(d == null ? 2 : d); return String(r).replace('.', ','); }

  /* ---------- analyseur d'expressions avec paramètres ---------- */
  function compile(src, vars) {
    vars = vars || ['x'];
    var s = String(src || '').toLowerCase().replace(/²/g, '^2').replace(/³/g, '^3').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s+/g, '');
    var F = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: function (v) { return Math.log(v) / Math.LN10; }, abs: Math.abs, arctan: Math.atan };
    var names = Object.keys(F).concat(['pi', 'e']).concat(vars).sort(function (a, b) { return b.length - a.length; });
    var toks = [], i = 0, m;
    while (i < s.length) { var r = s.slice(i);
      if ((m = r.match(/^\d+(?:[.,]\d+)?/))) { toks.push({ t: 'n', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      var nm = null; for (var k = 0; k < names.length; k++) if (r.indexOf(names[k]) === 0) { nm = names[k]; break; }
      if (nm) { toks.push({ t: 'id', v: nm }); i += nm.length; continue; }
      if ('+-*/^()'.indexOf(s[i]) >= 0) { toks.push({ t: s[i] }); i++; continue; }
      throw new Error('symbole inconnu : ' + s[i]);
    }
    var p = 0; function pk() { return toks[p]; } function eat(t) { if (toks[p] && toks[p].t === t) { p++; return true; } return false; }
    function expr() { var a = term(); while (pk() && (pk().t === '+' || pk().t === '-')) { var op = toks[p++].t, b = term(); a = (function (a, b, op) { return op === '+' ? function (E) { return a(E) + b(E); } : function (E) { return a(E) - b(E); }; })(a, b, op); } return a; }
    function sp(k) { return k && (k.t === 'n' || k.t === 'id' || k.t === '('); }
    function term() { var a = unary(); while (pk() && (pk().t === '*' || pk().t === '/' || sp(pk()))) { var op = '*'; if (pk().t === '*' || pk().t === '/') op = toks[p++].t; var b = unary(); a = (function (a, b, op) { return op === '*' ? function (E) { return a(E) * b(E); } : function (E) { return a(E) / b(E); }; })(a, b, op); } return a; }
    function unary() { if (eat('-')) { var u = unary(); return function (E) { return -u(E); }; } if (eat('+')) return unary(); return power(); }
    function power() { var b = prim(); if (eat('^')) { var e = unary(); return function (E) { return Math.pow(b(E), e(E)); }; } return b; }
    function prim() { var k = toks[p++]; if (!k) throw new Error('expression incomplète');
      if (k.t === 'n') return function () { return k.v; };
      if (k.t === '(') { var e = expr(); if (!eat(')')) throw new Error('parenthèse'); return e; }
      if (k.t === 'id') { if (k.v === 'pi') return function () { return Math.PI; }; if (k.v === 'e' && vars.indexOf('e') < 0) return function () { return Math.E; };
        if (F[k.v]) { var f = F[k.v], arg = power(); return function (E) { return f(arg(E)); }; }
        return function (E) { return E[k.v]; }; }
      throw new Error('syntaxe'); }
    var fn = expr(); if (p !== toks.length) throw new Error('syntaxe'); return fn;
  }
  function pretty(e) { return String(e).replace(/\*/g, '·').replace(/\^2(?![0-9])/g, '²').replace(/\^3(?![0-9])/g, '³').replace(/sqrt/g, '√').replace(/\bpi\b/g, 'π'); }
  function cleanExpr(f) { var s = String(f || '').trim(); var m = s.match(/^\s*(?:[a-z]\w*\s*\(\s*x\s*\)|y)\s*=\s*(.+)$/i); return (m ? m[1] : s).replace(/\$/g, ''); }

  /* ---------- styles ---------- */
  var CSS = '.bf{background:var(--surface,#fff);border:1px solid var(--border);border-radius:16px;padding:12px 13px;box-shadow:0 6px 22px rgba(31,58,95,.07)}'
    + '.bf-h{font-weight:800;margin-bottom:4px;display:flex;align-items:center;gap:7px}.bf-sub{font-size:.8rem;color:var(--muted);margin-bottom:8px}'
    + '.bf canvas{width:100%;height:auto;display:block;border-radius:12px;background:#14112a;touch-action:none;cursor:crosshair}'
    + '.bf-ctl{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;margin-top:10px;font-size:.86rem}.bf-ctl label{font-weight:800;font-family:Georgia,serif;font-style:italic}'
    + '.bf-ctl input[type=range]{width:100%;accent-color:var(--royal,#4b3fa7)}.bf-ctl output{font-variant-numeric:tabular-nums;font-weight:700;min-width:3.2em;text-align:right}'
    + '.bf-read{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}.bf-read span{font-size:.8rem;font-weight:700;background:var(--surface-2);border-radius:999px;padding:5px 10px;font-variant-numeric:tabular-nums}'
    + '.bf-tip{font-size:.76rem;color:var(--muted);margin-top:7px}';
  function css() { if (document.getElementById('bfCss')) return; var s = document.createElement('style'); s.id = 'bfCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- repère commun ---------- */
  function niceStep(r) { var x = r / 8, p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function Frame(cv, xmin, xmax, ymin, ymax) {
    var W = cv.width, H = cv.height, P = 34;
    var f = { W: W, H: H, sx: function (x) { return P + (x - xmin) / (xmax - xmin) * (W - 2 * P); }, sy: function (y) { return H - P - (y - ymin) / (ymax - ymin) * (H - 2 * P); },
      ix: function (px) { return xmin + (px - P) / (W - 2 * P) * (xmax - xmin); }, xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax };
    return f;
  }
  function axes(ctx, F) {
    var g = ctx.createLinearGradient(0, 0, F.W, F.H); g.addColorStop(0, '#16122e'); g.addColorStop(1, '#221a48'); ctx.fillStyle = g; ctx.fillRect(0, 0, F.W, F.H);
    var sx = niceStep(F.xmax - F.xmin), sy = niceStep(F.ymax - F.ymin);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = '600 20px system-ui,sans-serif'; ctx.textAlign = 'center';
    for (var x = Math.ceil(F.xmin / sx) * sx; x <= F.xmax + 1e-9; x += sx) { ctx.beginPath(); ctx.moveTo(F.sx(x), F.sy(F.ymin)); ctx.lineTo(F.sx(x), F.sy(F.ymax)); ctx.stroke(); if (Math.abs(x) > 1e-9) ctx.fillText(fmt(x, 2), F.sx(x), clamp(F.sy(0) + 24, 28, F.H - 8)); }
    ctx.textAlign = 'right';
    for (var y = Math.ceil(F.ymin / sy) * sy; y <= F.ymax + 1e-9; y += sy) { ctx.beginPath(); ctx.moveTo(F.sx(F.xmin), F.sy(y)); ctx.lineTo(F.sx(F.xmax), F.sy(y)); ctx.stroke(); if (Math.abs(y) > 1e-9) ctx.fillText(fmt(y, 2), clamp(F.sx(0) - 8, 40, F.W - 6), F.sy(y) + 7); }
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    if (F.ymin <= 0 && F.ymax >= 0) { ctx.beginPath(); ctx.moveTo(F.sx(F.xmin), F.sy(0)); ctx.lineTo(F.sx(F.xmax), F.sy(0)); ctx.stroke(); }
    if (F.xmin <= 0 && F.xmax >= 0) { ctx.beginPath(); ctx.moveTo(F.sx(0), F.sy(F.ymin)); ctx.lineTo(F.sx(0), F.sy(F.ymax)); ctx.stroke(); }
  }
  function tag(ctx, txt, x, y, color, font) { ctx.save(); ctx.font = font; ctx.textAlign = 'left'; var w = ctx.measureText(txt).width, h = parseInt(font.match(/(\d+)px/)[1], 10);
    ctx.fillStyle = 'rgba(18,14,40,.82)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - 10, y - h * .95, w + 20, h * 1.45, 9); else ctx.rect(x - 10, y - h * .95, w + 20, h * 1.45); ctx.fill();
    ctx.fillStyle = color; ctx.fillText(txt, x, y); ctx.restore(); }
  function curve(ctx, F, f, color, w, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w || 4; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath();
    var pen = false, py = null, N = 500; for (var i = 0; i <= N; i++) { var x = F.xmin + (F.xmax - F.xmin) * i / N, y; try { y = f(x); } catch (e) { y = NaN; }
      if (!isFinite(y) || y < F.ymin - (F.ymax - F.ymin) * 3 || y > F.ymax + (F.ymax - F.ymin) * 3) { pen = false; py = null; continue; }
      var Y = F.sy(y); if (py != null && Math.abs(Y - py) > F.H) pen = false; if (!pen) { ctx.moveTo(F.sx(x), Y); pen = true; } else ctx.lineTo(F.sx(x), Y); py = Y; }
    ctx.stroke(); ctx.restore();
  }
  function autoY(f, a, b) { var ys = []; for (var i = 0; i <= 200; i++) { var v; try { v = f(a + (b - a) * i / 200); } catch (e) { v = NaN; } if (isFinite(v)) ys.push(v); }
    ys.sort(function (u, v) { return u - v; }); if (!ys.length) return [-5, 5]; var lo = ys[Math.floor(ys.length * .04)], hi = ys[Math.ceil(ys.length * .96) - 1]; if (!(hi > lo)) { lo -= 1; hi += 1; }
    var pad = (hi - lo) * .15; lo -= pad; hi += pad; if (lo > 0) lo = -(hi - lo) * .08; if (hi < 0) hi = (hi - lo) * .08; return [lo, hi]; }

  /* ---------- construction de la carte ---------- */
  function slider(ctl, name, min, max, val, step, onIn, unit) {
    var lab = document.createElement('label'); lab.textContent = name; var r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step || ((max - min) / 100); r.value = val;
    var o = document.createElement('output'); o.textContent = fmt(+val, 2) + (unit || '');
    r.addEventListener('input', function () { o.textContent = fmt(+r.value, 2) + (unit || ''); onIn(+r.value); });
    ctl.appendChild(lab); ctl.appendChild(r); ctl.appendChild(o); return r;
  }
  function build(el, args, _n) {
    if (!el.isConnected && (_n || 0) < 40) { setTimeout(function () { build(el, args, (_n || 0) + 1); }, 50); return; }
    css(); args = args || {}; var type = String(args.type || 'fonction').toLowerCase();
    if (/suite|toile|recurr/.test(type)) type = 'suite'; else if (/trig|cercle/.test(type)) type = 'trigo'; else if (/proj|trajec|balist/.test(type)) type = 'projectile'; else type = 'fonction';
    var title = String(args.titre || args.title || ({ fonction: 'Figure interactive', suite: 'Suite récurrente', trigo: 'Cercle trigonométrique', projectile: 'Mouvement d’un projectile' })[type]);
    el.classList.add('bf');
    el.innerHTML = '<div class="bf-h">📐 ' + esc(title) + '</div><div class="bf-sub">' + esc(args.consigne || args.texte || ({ fonction: 'Fais varier les curseurs et observe la courbe.', suite: 'Change u₀ et observe la convergence de la suite.', trigo: 'Fais glisser le point M sur le cercle.', projectile: 'Règle la vitesse et l’angle de tir.' })[type]) + '</div>'
      + '<canvas></canvas><div class="bf-ctl"></div><div class="bf-read"></div><div class="bf-tip"></div>';
    var cw = Math.max(0, (el.clientWidth || 0) - 28) || 640, LW = Math.round(Math.max(560, Math.min(900, cw))), narrow = cw < 600;
    var cvs = el.querySelector('canvas'); cvs.width = LW; cvs.height = Math.round(LW * (type === 'trigo' ? (narrow ? 1.12 : .69) : (narrow ? .82 : .69)));
    var cv = cvs, ctx = cv.getContext('2d'), ctl = el.querySelector('.bf-ctl'), rd = el.querySelector('.bf-read'), tip = el.querySelector('.bf-tip');
    try { ({ fonction: figFonction, suite: figSuite, trigo: figTrigo, projectile: figProj })[type](cv, ctx, ctl, rd, tip, args); }
    catch (e) { el.innerHTML = '<div class="bf-h">📐 ' + esc(title) + '</div><div class="bf-sub">Cette figure n’a pas pu être tracée (' + esc(e.message || 'expression') + ').</div>'; }
  }
  function canvasX(cv, ev) { var r = cv.getBoundingClientRect(); return (ev.clientX - r.left) * cv.width / r.width; }
  function canvasY(cv, ev) { var r = cv.getBoundingClientRect(); return (ev.clientY - r.top) * cv.height / r.height; }
  function drag(cv, fn) { var on = false; cv.addEventListener('pointerdown', function (e) { on = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} fn(e); });
    cv.addEventListener('pointermove', function (e) { if (on) fn(e); }); cv.addEventListener('pointerup', function () { on = false; }); cv.addEventListener('pointercancel', function () { on = false; }); }

  /* fonction avec paramètres + tangente */
  function figFonction(cv, ctx, ctl, rd, tip, a) {
    var params = a.params || a.parametres || {}, names = Object.keys(params).filter(function (k) { return /^[a-df-wyz]$/i.test(k); }).map(function (k) { return k.toLowerCase(); });
    var ex = cleanExpr(a.f || a.fonction || a.expression || 'x^2'), fn = compile(ex, ['x'].concat(names)), E = {};
    names.forEach(function (k) { var p = params[k], arr = Array.isArray(p) ? p : [p.min, p.max, p.val]; E[k] = arr[2] != null ? +arr[2] : (+arr[0] + +arr[1]) / 2; });
    var xmin = a.xmin != null ? +a.xmin : -5, xmax = a.xmax != null ? +a.xmax : 5, yr = a.ymin != null && a.ymax != null ? [+a.ymin, +a.ymax] : null;
    var tg = a.tangente !== false, der = !!(a.derivee || a.dérivée), x0 = a.x0 != null ? +a.x0 : (xmin + xmax) / 2 + (xmax - xmin) * .12;
    function f(x) { E.x = x; return fn(E); }
    function d(x) { var h = 1e-4 * Math.max(1, Math.abs(x)); return (f(x + h) - f(x - h)) / (2 * h); }
    var fixedY = yr; if (!fixedY) { /* repère cadré sur les valeurs initiales, avec de la marge pour les curseurs */
      var r0 = autoY(f, xmin, xmax), span = r0[1] - r0[0], lo = r0[0] - span * (names.length ? .35 : 0), hi = r0[1] + span * (names.length ? .35 : 0);
      if (lo > 0) lo = -(hi - lo) * .08; if (hi < 0) hi = (hi - lo) * .08; fixedY = [lo, hi]; }
    var F = Frame(cv, xmin, xmax, fixedY[0], fixedY[1]);
    function draw() {
      axes(ctx, F); if (der) curve(ctx, F, d, 'rgba(134,227,173,.85)', 3, [10, 8]); curve(ctx, F, f, '#ffd36b', 5);
      var y0 = f(x0), m = d(x0);
      if (tg && isFinite(y0)) { ctx.save(); ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(F.sx(F.xmin), F.sy(y0 + m * (F.xmin - x0))); ctx.lineTo(F.sx(F.xmax), F.sy(y0 + m * (F.xmax - x0))); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(F.sx(x0), F.sy(y0), 11, 0, 7); ctx.fill(); ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(F.sx(x0), F.sy(y0), 6, 0, 7); ctx.fill(); ctx.restore(); }
      tag(ctx, 'f(x) = ' + pretty(ex), 50, 46, '#ffd36b', 'italic 700 26px Georgia,serif');
      if (der) tag(ctx, 'f′ en pointillés', 50, 84, '#86e3ad', 'italic 600 21px Georgia,serif');
      rd.innerHTML = names.map(function (k) { return '<span>' + k + ' = ' + fmt(E[k]) + '</span>'; }).join('') + (tg ? '<span>x₀ = ' + fmt(x0) + '</span><span>f(x₀) = ' + fmt(y0) + '</span><span>f′(x₀) = ' + fmt(m) + ' (pente)</span>' : '');
    }
    names.forEach(function (k) { var p = params[k], arr = Array.isArray(p) ? p : [p.min, p.max, p.val, p.pas]; slider(ctl, k, +arr[0], +arr[1], E[k], arr[3] || niceStep((+arr[1] - +arr[0]) * 8 / 100), function (v) { E[k] = v; draw(); }); });
    var sx0 = tg ? slider(ctl, 'x₀', xmin, xmax, x0, (xmax - xmin) / 200, function (v) { x0 = v; draw(); }) : null;
    if (tg) { drag(cv, function (e) { x0 = clamp(F.ix(canvasX(cv, e)), xmin, xmax); if (sx0) { sx0.value = x0; sx0.dispatchEvent(new Event('input')); } else draw(); }); tip.textContent = '👆 Fais glisser le point sur la courbe : la tangente (orange) et sa pente f′(x₀) suivent.'; }
    draw();
  }
  /* suite récurrente : toile d'araignée */
  function figSuite(cv, ctx, ctl, rd, tip, a) {
    var ex = cleanExpr(a.f || a.fonction || 'sqrt(2+x)'), fn = compile(ex, ['x']), u0 = a.u0 != null ? +a.u0 : 0, n = a.n != null ? +a.n : 8;
    var xmin = a.xmin != null ? +a.xmin : -1, xmax = a.xmax != null ? +a.xmax : 4;
    function f(x) { return fn({ x: x }); }
    var F = Frame(cv, xmin, xmax, a.ymin != null ? +a.ymin : xmin, a.ymax != null ? +a.ymax : xmax);
    function draw() {
      axes(ctx, F); curve(ctx, F, function (x) { return x; }, 'rgba(255,255,255,.45)', 2, [8, 8]); curve(ctx, F, f, '#ffd36b', 5);
      var u = u0, terms = [u]; ctx.save(); ctx.strokeStyle = '#86e3ad'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(F.sx(u), F.sy(0));
      for (var i = 0; i < n; i++) { var v = f(u); if (!isFinite(v)) break; ctx.lineTo(F.sx(u), F.sy(v)); ctx.lineTo(F.sx(v), F.sy(v)); u = v; terms.push(u); }
      ctx.stroke(); terms.forEach(function (t, i) { ctx.fillStyle = i ? '#86e3ad' : '#ff7a59'; ctx.beginPath(); ctx.arc(F.sx(t), F.sy(0), i ? 5 : 8, 0, 7); ctx.fill(); }); ctx.restore();
      tag(ctx, 'uₙ₊₁ = f(uₙ),  f(x) = ' + pretty(ex), 50, 46, '#ffd36b', 'italic 700 24px Georgia,serif');
      rd.innerHTML = terms.slice(0, 7).map(function (t, i) { return '<span>u' + String(i).replace(/\d/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'[c]; }) + ' = ' + fmt(t, 3) + '</span>'; }).join('');
    }
    slider(ctl, 'u₀', xmin, xmax, u0, (xmax - xmin) / 200, function (v) { u0 = v; draw(); }); slider(ctl, 'n', 1, 20, n, 1, function (v) { n = v; draw(); });
    drag(cv, function (e) { u0 = clamp(F.ix(canvasX(cv, e)), xmin, xmax); var s = ctl.querySelector('input'); s.value = u0; s.dispatchEvent(new Event('input')); });
    tip.textContent = '👆 Déplace u₀ (ou touche l’axe) : la toile montre si la suite converge vers un point fixe (intersection avec y = x).';
    draw();
  }
  /* cercle trigonométrique */
  var SPECIAL = [[0, '0'], [30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [180, 'π'], [210, '7π/6'], [225, '5π/4'], [240, '4π/3'], [270, '3π/2'], [300, '5π/3'], [315, '7π/4'], [330, '11π/6'], [360, '2π']];
  var EXACT = { 0: ['1', '0', '0'], 30: ['√3/2', '1/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['1/2', '√3/2', '√3'], 90: ['0', '1', 'non définie'], 120: ['−1/2', '√3/2', '−√3'], 135: ['−√2/2', '√2/2', '−1'], 150: ['−√3/2', '1/2', '−√3/3'], 180: ['−1', '0', '0'], 210: ['−√3/2', '−1/2', '√3/3'], 225: ['−√2/2', '−√2/2', '1'], 240: ['−1/2', '−√3/2', '√3'], 270: ['0', '−1', 'non définie'], 300: ['1/2', '−√3/2', '−√3'], 315: ['√2/2', '−√2/2', '−1'], 330: ['√3/2', '−1/2', '−√3/3'], 360: ['1', '0', '0'] };
  function figTrigo(cv, ctx, ctl, rd, tip, a) {
    var deg = a.angle != null ? +a.angle : 60, W = cv.width, H = cv.height, tall = H > W, cx = tall ? W / 2 : W * .42, cy = tall ? H * .38 : H / 2, R = tall ? Math.min(W * .36, H * .3) : H * .38;
    function draw() {
      var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#16122e'); g.addColorStop(1, '#221a48'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), mx = cx + R * c, my = cy - R * s;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - R - 40, cy); ctx.lineTo(cx + R + 60, cy); ctx.moveTo(cx, cy + R + 30); ctx.lineTo(cx, cy - R - 30); ctx.stroke();
      ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,211,107,.18)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * .28, 0, -t, t > 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke();
      ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, cy); ctx.moveTo(mx, my); ctx.lineTo(cx, my); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, cy); ctx.stroke();
      ctx.strokeStyle = '#86e3ad'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, my); ctx.stroke();
      if (Math.abs(c) > 0.05) { var ty = cy - R * s / c; var lim = tall ? R + 34 : H; if (Math.abs(ty - cy) < (tall ? lim : H * .48)) { ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + R, cy - lim); ctx.lineTo(cx + R, cy + lim); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + R, cy); ctx.lineTo(cx + R, ty); ctx.stroke(); ctx.setLineDash([4, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R, ty); ctx.stroke(); ctx.setLineDash([]); } }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx, my, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'italic 700 26px Georgia,serif'; ctx.textAlign = 'left'; ctx.fillText('M', mx + 14, my - 12);
      var sp = SPECIAL.filter(function (x) { return x[0] === Math.round(deg); })[0], ex = EXACT[Math.round(deg)];
      var X = W * .74, Y = [90, 124, 190, 236, 282, 340], X2 = X; if (tall) { var y0 = cy + R + 72; X = 34; X2 = W * .52; Y = [y0, y0 + 36, y0, y0 + 40, y0 + 80, y0 + 84]; }
      ctx.font = '700 25px system-ui,sans-serif'; ctx.fillStyle = '#ffd36b'; ctx.fillText('θ = ' + (sp ? sp[1] : fmt(t, 3)) + ' rad', X, Y[0]); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('(' + Math.round(deg) + '°)', X, Y[1]);
      ctx.fillStyle = '#8fd0ff'; ctx.fillText('cos θ = ' + (ex ? ex[0] : fmt(c, 3)), X2, Y[2]); ctx.fillStyle = '#86e3ad'; ctx.fillText('sin θ = ' + (ex ? ex[1] : fmt(s, 3)), X2, Y[3]); ctx.fillStyle = '#ff7a59'; ctx.fillText('tan θ = ' + (ex ? ex[2] : (Math.abs(c) < 1e-9 ? '—' : fmt(s / c, 3))), X2, Y[4]);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '600 19px system-ui,sans-serif'; ctx.fillText('cos² θ + sin² θ = 1', X, tall ? Y[1] + 48 : Y[5]);
      rd.innerHTML = '<span>cos θ ≈ ' + fmt(c, 3) + '</span><span>sin θ ≈ ' + fmt(s, 3) + '</span><span>tan θ ≈ ' + (Math.abs(c) < 1e-9 ? 'non définie' : fmt(s / c, 3)) + '</span>';
    }
    var sl = slider(ctl, 'θ', 0, 360, deg, 1, function (v) { var near = SPECIAL.filter(function (x) { return Math.abs(x[0] - v) <= 2; })[0]; deg = near ? near[0] : v; draw(); }, '°');
    drag(cv, function (e) { var x = canvasX(cv, e) - cx, y = cy - canvasY(cv, e); var d = Math.atan2(y, x) * 180 / Math.PI; if (d < 0) d += 360; sl.value = Math.round(d); sl.dispatchEvent(new Event('input')); });
    tip.textContent = '👆 Fais tourner M : les angles remarquables (π/6, π/4, π/3…) s’aimantent et affichent les valeurs exactes.';
    draw();
  }
  /* projectile */
  function figProj(cv, ctx, ctl, rd, tip, a) {
    var v0 = a.v0 != null ? +a.v0 : 15, ang = a.angle != null ? +a.angle : 45, g = a.g != null ? +a.g : 9.8, W = cv.width, H = cv.height, t0 = performance.now(), raf = null;
    var Xmax = 45, Ymax = 22, F = Frame(cv, -1, Xmax, -1, Ymax);
    function draw(now) {
      axes(ctx, F); var t = ang * Math.PI / 180, vx = v0 * Math.cos(t), vy = v0 * Math.sin(t), T = 2 * vy / g, R = vx * T, hm = vy * vy / (2 * g);
      curve(ctx, F, function (x) { if (x < 0 || x > R) return NaN; var tt = x / vx; return vy * tt - g * tt * tt / 2; }, '#ffd36b', 4);
      ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(F.sx(0), F.sy(0)); ctx.lineTo(F.sx(vx * .35), F.sy(vy * .35)); ctx.stroke();
      ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(134,227,173,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(F.sx(R / 2), F.sy(0)); ctx.lineTo(F.sx(R / 2), F.sy(hm)); ctx.stroke(); ctx.setLineDash([]);
      var el = ((now - t0) / 1000) % (T + .8); if (el <= T) { var bx = vx * el, by = vy * el - g * el * el / 2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(F.sx(bx), F.sy(by), 11, 0, 7); ctx.fill(); }
      tag(ctx, 'y = −g x² / (2 v₀² cos² α) + x tan α', 60, 46, '#ffd36b', 'italic 700 ' + (F.W < 700 ? 20 : 24) + 'px Georgia,serif');
      rd.innerHTML = '<span>portée ≈ ' + fmt(R, 1) + ' m</span><span>hauteur max ≈ ' + fmt(hm, 1) + ' m</span><span>durée du vol ≈ ' + fmt(T, 2) + ' s</span>';
      raf = requestAnimationFrame(draw);
    }
    slider(ctl, 'v₀', 2, 21, v0, .5, function (v) { v0 = v; t0 = performance.now(); }, ' m/s'); slider(ctl, 'α', 5, 85, ang, 1, function (v) { ang = v; t0 = performance.now(); }, '°');
    tip.textContent = 'Compare 30° et 60° à même vitesse : même portée ! La portée est maximale à 45° (sans frottements).';
    raf = requestAnimationFrame(draw);
  }

  window.BrioFig = { build: build, compile: compile };
})();
