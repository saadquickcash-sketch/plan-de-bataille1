/* =========================================================================
   Brio — Studio vidéo v2
   • Leçons expliquées par l'IA Brio : chaque point apparaît AU MOMENT où la voix
     en parle (synchronisation phrase par phrase), le point expliqué est mis en
     valeur, les courbes se tracent en direct, les formules s'écrivent, les étapes
     de calcul s'enchaînent, sous-titres karaoké, transitions, 16:9 ou 9:16.
   • Vidéo publicitaire : scènes animées (flamme, rappel sur le téléphone, mat aux
     échecs, synchro multi-appareils, leçon en vidéo), vraies pages du site,
     musique rythmée qui s'efface sous la voix, sous-titres, 30 s ou complète,
     horizontale (YouTube) ou verticale (Reels, TikTok, statut WhatsApp).
   100 % navigateur : canvas + voix neurale (/api/tts) + MediaRecorder.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioVideo) return;
  function HP() { return window.__brioV || {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeIO(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function back(x) { x = clamp(x, 0, 1); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function math(s) { try { return HP().math ? HP().math(s) : String(s || ''); } catch (e) { return String(s || ''); } }
  function cleanSay(s) { try { return (HP().clean ? HP().clean(s) : s) || ''; } catch (e) { return String(s || ''); } }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function wrap(ctx, text, maxW) { var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) { var t = cur ? cur + ' ' + words[i] : words[i]; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t; }
    if (cur) lines.push(cur); return lines.length ? lines : ['']; }
  var SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif', SERIF = 'Newsreader,Georgia,"Times New Roman",serif', MATHF = '"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif';
  function splitSentences(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim(); if (!s) return [];
    var out = s.match(/[^.!?…؟]+(?:[.!?…؟]+|$)\s*/g) || [s];
    var res = []; out.forEach(function (x) { x = x.trim(); if (!x) return; if (res.length && x.length < 18) res[res.length - 1] += ' ' + x; else res.push(x); });
    return res;
  }
  var FLAME = 'M12.6 1.2c.5 3.6 2.6 5.6 4.6 7.9 2 2.3 3.6 4.9 3.6 8.6A8.8 8.8 0 0 1 12 26.5a8.8 8.8 0 0 1-8.8-8.8c0-3.2 1.3-5.8 3.2-7.9.2 2.2 1.1 3.8 2.6 4.7-.4-4.9 1.2-9.3 3.6-13.3z';
  var FLAME_IN = 'M12.3 13.6c.4 2 2.3 3.1 3.3 4.6.7 1 1 2 1 3.2a4.6 4.6 0 0 1-9.2 0c0-1.7.8-3 1.9-4 .1 1.1.6 1.9 1.4 2.3-.2-2.4.4-4.4 1.6-6.1z';
  function drawFlame(ctx, cx, cy, size, t, lit) {
    var s = size / 30, fl = lit ? 1 + 0.035 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23) : 1;
    ctx.save(); ctx.translate(cx, cy + size * 0.42); ctx.scale(s * (2 - fl), s * fl); ctx.translate(-12, -27);
    var g = ctx.createLinearGradient(0, 0, 0, 27);
    if (lit) { g.addColorStop(0, '#FFD23F'); g.addColorStop(.55, '#FF8A00'); g.addColorStop(1, '#FF4E1A'); } else { g.addColorStop(0, '#D9D6E3'); g.addColorStop(1, '#9690AB'); }
    try { ctx.fillStyle = g; ctx.fill(new Path2D(FLAME)); ctx.fillStyle = lit ? '#FFF3B0' : 'rgba(255,255,255,.55)'; ctx.fill(new Path2D(FLAME_IN)); } catch (e) {}
    ctx.restore();
  }

  /* ===================================================================
     Expression mathématique sûre (pour tracer les courbes) — sans eval
  =================================================================== */
  function compile(src) {
    var s = String(src || '').toLowerCase().replace(/²/g, '^2').replace(/³/g, '^3').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s+/g, '');
    var toks = [], i = 0, m;
    while (i < s.length) { var r = s.slice(i);
      if ((m = r.match(/^\d+(?:[.,]\d+)?/))) { toks.push({ t: 'n', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      if ((m = r.match(/^(sqrt|sin|cos|tan|exp|ln|log|abs|arctan|pi|e|x)/))) { toks.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
      if ('+-*/^()'.indexOf(s[i]) >= 0) { toks.push({ t: s[i] }); i++; continue; }
      throw new Error('tok');
    }
    var p = 0; function pk() { return toks[p]; } function eat(t) { if (toks[p] && toks[p].t === t) { p++; return true; } return false; }
    var F = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: function (v) { return Math.log(v) / Math.LN10; }, abs: Math.abs, arctan: Math.atan };
    function expr() { var a = term(); while (pk() && (pk().t === '+' || pk().t === '-')) { var op = toks[p++].t, b = term(); a = (function (a, b, op) { return op === '+' ? function (x) { return a(x) + b(x); } : function (x) { return a(x) - b(x); }; })(a, b, op); } return a; }
    function startsPrimary(k) { return k && (k.t === 'n' || k.t === 'id' || k.t === '('); }
    function term() { var a = unary();
      while (pk() && (pk().t === '*' || pk().t === '/' || startsPrimary(pk()))) { var op = '*'; if (pk().t === '*' || pk().t === '/') op = toks[p++].t; var b = unary();
        a = (function (a, b, op) { return op === '*' ? function (x) { return a(x) * b(x); } : function (x) { return a(x) / b(x); }; })(a, b, op); }
      return a; }
    function unary() { if (eat('-')) { var u = unary(); return function (x) { return -u(x); }; } if (eat('+')) return unary(); return power(); }
    function power() { var b = primary(); if (eat('^')) { var e = unary(); return function (x) { return Math.pow(b(x), e(x)); }; } return b; }
    function primary() { var k = toks[p++]; if (!k) throw new Error('eof');
      if (k.t === 'n') return function () { return k.v; };
      if (k.t === '(') { var e = expr(); if (!eat(')')) throw new Error(')'); return e; }
      if (k.t === 'id') { if (k.v === 'x') return function (x) { return x; }; if (k.v === 'pi') return function () { return Math.PI; }; if (k.v === 'e') return function () { return Math.E; };
        var f = F[k.v]; var arg = power(); return function (x) { return f(arg(x)); }; }
      throw new Error('prim'); }
    var fn = expr(); if (p !== toks.length) throw new Error('rest'); return fn;
  }
  function parseGraph(spec) {
    spec = String(spec || '').trim(); if (!spec) return null;
    var dom = spec.match(/\[\s*(-?\d+(?:[.,]\d+)?)\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*\]/), a = -5, b = 5;
    if (dom) { a = parseFloat(dom[1].replace(',', '.')); b = parseFloat(dom[2].replace(',', '.')); spec = spec.replace(dom[0], ''); }
    spec = spec.replace(/[;,]\s*$/, '').replace(/\bsur\b.*$/i, '').trim();
    var label = 'f(x)', ex = spec;
    var mm = spec.match(/^\s*([a-zA-Z]\w*\s*\(\s*x\s*\))\s*=\s*(.+)$/) || spec.match(/^\s*(y)\s*=\s*(.+)$/i);
    if (mm) { label = mm[1].replace(/\s+/g, ''); ex = mm[2]; }
    if (!(b > a)) { a = -5; b = 5; }
    try { var f = compile(ex); var n = 0; for (var i = 0; i <= 40; i++) { var v = f(a + (b - a) * i / 40); if (isFinite(v)) n++; } if (n < 8) return null;
      return { f: f, a: a, b: b, label: label, ex: ex }; } catch (e) { return null; }
  }
  function niceStep(range) { var r = range / 6, p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function drawGraph(ctx, box, g, prog, accent, t) {
    ctx.save(); rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.fillStyle = 'rgba(8,6,20,.38)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.5; ctx.stroke();
    var pad = 34, X = box.x + pad, Y = box.y + pad + 18, Wd = box.w - pad * 2, Ht = box.h - pad * 2 - 18;
    var N = 260, pts = [], ys = [];
    for (var i = 0; i <= N; i++) { var x = g.a + (g.b - g.a) * i / N, y; try { y = g.f(x); } catch (e) { y = NaN; } pts.push([x, y]); if (isFinite(y)) ys.push(y); }
    ys.sort(function (u, v) { return u - v; });
    var lo = ys[Math.floor(ys.length * .03)], hi = ys[Math.ceil(ys.length * .97) - 1]; if (!(hi > lo)) { lo -= 1; hi += 1; }
    var padY = (hi - lo) * .12; lo -= padY; hi += padY; if (lo > 0) lo = Math.min(lo, -(hi - lo) * .08); if (hi < 0) hi = Math.max(hi, (hi - lo) * .08);
    function sx(x) { return X + (x - g.a) / (g.b - g.a) * Wd; } function sy(y) { return Y + Ht - (y - lo) / (hi - lo) * Ht; }
    ctx.save(); rr(ctx, box.x + 2, box.y + 2, box.w - 4, box.h - 4, 16); ctx.clip();
    var stX = niceStep(g.b - g.a), stY = niceStep(hi - lo);
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; ctx.font = '600 15px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.textAlign = 'center';
    for (var gx = Math.ceil(g.a / stX) * stX; gx <= g.b + 1e-9; gx += stX) { ctx.beginPath(); ctx.moveTo(sx(gx), Y); ctx.lineTo(sx(gx), Y + Ht); ctx.stroke(); if (Math.abs(gx) > 1e-9) ctx.fillText(+gx.toFixed(2), sx(gx), clamp(sy(0) + 20, Y + 14, Y + Ht + 18)); }
    ctx.textAlign = 'right';
    for (var gy = Math.ceil(lo / stY) * stY; gy <= hi + 1e-9; gy += stY) { ctx.beginPath(); ctx.moveTo(X, sy(gy)); ctx.lineTo(X + Wd, sy(gy)); ctx.stroke(); if (Math.abs(gy) > 1e-9) ctx.fillText(+gy.toFixed(2), clamp(sx(0) - 7, X + 26, X + Wd), sy(gy) + 5); }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    if (lo <= 0 && hi >= 0) { ctx.beginPath(); ctx.moveTo(X, sy(0)); ctx.lineTo(X + Wd, sy(0)); ctx.stroke(); }
    if (g.a <= 0 && g.b >= 0) { ctx.beginPath(); ctx.moveTo(sx(0), Y); ctx.lineTo(sx(0), Y + Ht); ctx.stroke(); }
    var upto = Math.floor(N * clamp(prog, 0, 1));
    ctx.strokeStyle = accent; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = accent; ctx.shadowBlur = 12;
    ctx.beginPath(); var pen = false, prevY = null;
    for (var k = 0; k <= upto; k++) { var q = pts[k]; if (!isFinite(q[1]) || q[1] < lo - (hi - lo) * 2 || q[1] > hi + (hi - lo) * 2) { pen = false; prevY = null; continue; }
      var py = sy(q[1]); if (prevY != null && Math.abs(py - prevY) > Ht * .9) pen = false;
      if (!pen) { ctx.moveTo(sx(q[0]), py); pen = true; } else ctx.lineTo(sx(q[0]), py); prevY = py; }
    ctx.stroke(); ctx.shadowBlur = 0;
    if (upto > 0 && upto < N && isFinite(pts[upto][1])) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx(pts[upto][0]), sy(pts[upto][1]), 7, 0, 7); ctx.fill(); }
    if (prog >= 1) {   /* racines marquées une fois la courbe tracée */
      var ra = ease((prog - 1) * 2); ctx.globalAlpha = ra;
      for (var j = 1; j <= N; j++) { var p0 = pts[j - 1], p1 = pts[j]; if (!isFinite(p0[1]) || !isFinite(p1[1])) continue;
        if ((p0[1] <= 0 && p1[1] > 0) || (p0[1] >= 0 && p1[1] < 0)) { var xr = p0[0] - p0[1] * (p1[0] - p0[0]) / (p1[1] - p0[1]);
          ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(sx(xr), sy(0), 7 + Math.sin(t * 5) * 1.5, 0, 7); ctx.fill(); } }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = accent; ctx.font = '700 22px ' + MATHF; ctx.fillText(math(g.label + ' = ' + g.ex.replace(/\*/g, '·')), box.x + 20, box.y + 34);
    ctx.restore();
  }

  /* ===================================================================
     Musique (synthétisée, libre de droits) avec effacement sous la voix
  =================================================================== */
  function music(ac, dests, t0, dur, style, voice) {
    var promo = style === 'promo', L = promo ? 0.2 : 0.075, Ld = promo ? 0.065 : 0.032, end = t0 + dur;
    var master = ac.createGain(); var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = promo ? 3800 : 2200;
    master.connect(lp); dests.forEach(function (d) { try { lp.connect(d); } catch (e) {} });
    master.gain.setValueAtTime(0.0001, t0); master.gain.setTargetAtTime(L, t0, 0.5);
    (voice || []).forEach(function (iv) { var a = t0 + iv[0], b = t0 + iv[1]; if (a > t0 + 0.05) master.gain.setTargetAtTime(Ld, a - 0.12, 0.08); master.gain.setTargetAtTime(L, b + 0.1, 0.35); });
    master.gain.setTargetAtTime(0.0001, end - 1.6, 0.45);
    var bpm = promo ? 100 : 72, beat = 60 / bpm, bar = beat * 4;
    var chords = promo ? [[220, 277.18, 329.63], [185, 233.08, 277.18], [246.94, 293.66, 369.99], [207.65, 261.63, 311.13]] : [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 329.63], [196, 246.94, 293.66]];
    var nb = Math.ceil(dur / bar) + 1;
    for (var b = 0; b < nb; b++) { var cs = t0 + b * bar; if (cs >= end) break; var ch = chords[Math.floor(b / (promo ? 1 : 2)) % chords.length];
      var cg = ac.createGain(); cg.connect(master); cg.gain.setValueAtTime(0, cs); cg.gain.linearRampToValueAtTime(promo ? .32 : .5, cs + .5); cg.gain.setValueAtTime(promo ? .32 : .5, cs + bar - .4); cg.gain.linearRampToValueAtTime(0, cs + bar + .3);
      ch.forEach(function (f, n) { var o = ac.createOscillator(); o.type = n ? 'sine' : 'triangle'; o.frequency.value = f; var og = ac.createGain(); og.gain.value = n ? .25 : .35; o.connect(og); og.connect(cg); try { o.start(cs); o.stop(cs + bar + .4); } catch (e) {} });
      for (var k = 0; k < (promo ? 8 : 4); k++) { var bt = cs + k * (promo ? beat / 2 : beat); if (bt >= end) break;   /* arpège cloche */
        var bo = ac.createOscillator(); bo.type = 'sine'; bo.frequency.value = ch[k % 3] * (promo ? 2 : 2) * (k % 4 === 3 ? 1.5 : 1);
        var bg = ac.createGain(); bg.gain.setValueAtTime(0.0001, bt); bg.gain.exponentialRampToValueAtTime(promo ? .13 : .16, bt + .02); bg.gain.exponentialRampToValueAtTime(0.0001, bt + (promo ? .35 : .9));
        bo.connect(bg); bg.connect(master); try { bo.start(bt); bo.stop(bt + 1); } catch (e) {} }
      if (promo) for (var q = 0; q < 4; q++) { var kt = cs + q * beat; if (kt >= end - .5) break;
        /* grosse caisse douce + charleston discret : rythme sans agresser */
        var ko = ac.createOscillator(), kg = ac.createGain(); ko.type = 'sine'; ko.frequency.setValueAtTime(120, kt); ko.frequency.exponentialRampToValueAtTime(45, kt + .18);
        kg.gain.setValueAtTime(q % 2 ? .25 : .55, kt); kg.gain.exponentialRampToValueAtTime(0.0001, kt + .28); ko.connect(kg); kg.connect(master); try { ko.start(kt); ko.stop(kt + .3); } catch (e) {}
        var ht = kt + beat / 2, nl = Math.floor(ac.sampleRate * .05), nb2 = ac.createBuffer(1, nl, ac.sampleRate), dd = nb2.getChannelData(0); for (var z = 0; z < nl; z++) dd[z] = (Math.random() * 2 - 1) * Math.pow(1 - z / nl, 3);
        var hs = ac.createBufferSource(); hs.buffer = nb2; var hf = ac.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 7000; var hg = ac.createGain(); hg.gain.value = .12;
        hs.connect(hf); hf.connect(hg); hg.connect(master); try { hs.start(ht); } catch (e) {} }
    }
  }

  /* ===================================================================
     Moteur d'enregistrement
  =================================================================== */
  function supported() { try { return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && (window.AudioContext || window.webkitAudioContext)); } catch (e) { return false; } }
  function pickMime() { var C = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=h264,aac', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (var i = 0; i < C.length; i++) { try { if (MediaRecorder.isTypeSupported(C[i])) return C[i]; } catch (e) {} } return ''; }
  function decode(ac, ab) { return new Promise(function (res, rej) { try { var p = ac.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  function silence(ac, text) { var secs = clamp(Math.round(String(text || '').split(/\s+/).filter(Boolean).length / 2.6) + 1, 2, 14); return ac.createBuffer(1, Math.ceil(ac.sampleRate * secs), ac.sampleRate); }
  async function tts(ac, text, lang, gender) {
    var c = cleanSay(text) || text; c = String(c).slice(0, 1450);
    var r = await fetch('/api/tts?lang=' + encodeURIComponent(lang) + (gender ? '&g=' + gender : '') + '&text=' + encodeURIComponent(c));
    if (!r || !r.ok) throw new Error('tts_' + (r ? r.status : 'net'));
    return decode(ac, await r.arrayBuffer());
  }
  async function pool(items, n, fn) { var i = 0; async function worker() { while (i < items.length) { var k = i++; await fn(items[k], k); } } var w = []; for (var j = 0; j < Math.min(n, items.length); j++) w.push(worker()); await Promise.all(w); }

  async function record(o) {
    var W = o.W, H = o.H, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d');
    var snap = document.createElement('canvas'); snap.width = W; snap.height = H; var sctx = snap.getContext('2d');
    var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); try { await ac.resume(); } catch (e) {}
    var adest = ac.createMediaStreamDestination(), scenes = o.scenes, lang = o.lang || 'fr';
    var jobs = []; scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { jobs.push(sg); }); });
    var done = 0;
    await pool(jobs, 4, async function (sg) {
      try { sg.buf = await tts(ac, sg.say, lang, o.gender); }
      catch (e) { if (!o.silentOnFail) throw e; sg.buf = silence(ac, sg.say); }
      done++; if (o.onProg) o.onProg(0.02 + 0.33 * done / jobs.length, 'voice');
    });
    /* chronologie : légère avance visuelle, puis voix phrase par phrase */
    var LEAD = o.lead == null ? 0.35 : o.lead, SG = o.segGap == null ? 0.22 : o.segGap, SC = o.sceneGap == null ? 0.55 : o.sceneGap, CAP = 9.7 * 60;
    var t = 0, kept = [], voice = [];
    for (var i = 0; i < scenes.length; i++) { var sc = scenes[i], last = i === scenes.length - 1;
      if (t > CAP && !last) continue;
      var u = LEAD; (sc.segs || []).forEach(function (sg, j) { sg.start = u; sg.dur = sg.buf.duration; voice.push([t + u, t + u + sg.dur]); u += sg.dur + SG; });
      sc.voiceEnd = u - SG; sc.start = t; sc.dur = Math.max(sc.minDur || o.minScene || 0, u - SG + SC); t += sc.dur; kept.push(sc); }
    scenes = kept; var total = t + 0.4;
    var vstream = cv.captureStream(30), mime = pickMime();
    var stream = new MediaStream(vstream.getVideoTracks().concat(adest.stream.getAudioTracks()));
    var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: o.bitrate || 2500000, audioBitsPerSecond: 128000 } : undefined);
    var parts = []; rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
    return await new Promise(function (resolve, reject) {
      rec.onstop = function () { try { ac.close(); } catch (e) {} var ct = (mime && mime.indexOf('mp4') >= 0) ? 'video/mp4' : 'video/webm'; resolve({ blob: new Blob(parts, { type: ct }), mime: ct, dur: total }); };
      rec.onerror = function () { try { ac.close(); } catch (e) {} reject(new Error('rec')); };
      try { rec.start(1000); } catch (e) { reject(e); return; }
      var t0 = ac.currentTime + 0.25;
      scenes.forEach(function (sc) { (sc.segs || []).forEach(function (sg) { var src = ac.createBufferSource(); src.buffer = sg.buf; src.connect(ac.destination); src.connect(adest); src.start(t0 + sc.start + sg.start); }); });
      if (o.music) { try { music(ac, [ac.destination, adest], t0, total, o.music, voice); } catch (e) {} }
      var lastIdx = -1, transAt = 0;
      function frame() {
        var tt = ac.currentTime - t0; if (tt < 0) tt = 0;
        var idx = scenes.length - 1; for (var q = 0; q < scenes.length; q++) { if (tt < scenes[q].start + scenes[q].dur) { idx = q; break; } }
        var sc = scenes[idx], lt = tt - sc.start, seg = -1;
        for (var z = 0; z < (sc.segs || []).length; z++) if (lt >= sc.segs[z].start - 0.05) seg = z;
        var sg = seg >= 0 ? sc.segs[seg] : null;
        var st = { t: lt, dur: sc.dur, prog: clamp(lt / sc.dur, 0, 1), seg: seg, segT: sg ? lt - sg.start : 0, segProg: sg ? clamp((lt - sg.start) / sg.dur, 0, 1) : 0,
          idx: idx, total: scenes.length, time: tt, vert: H > W, voiceEnd: sc.voiceEnd, scenes: scenes };
        if (idx !== lastIdx) { if (lastIdx >= 0) { sctx.clearRect(0, 0, W, H); sctx.drawImage(cv, 0, 0); } transAt = tt; lastIdx = idx; }
        ctx.save(); try { o.draw(ctx, W, H, sc, st, o.assets); } catch (e) {} ctx.restore();
        var tx = tt - transAt; if (idx > 0 && tx < 0.55) { var x = easeIO(tx / 0.55); ctx.save(); ctx.globalAlpha = 1 - x; ctx.translate(W / 2, H / 2); ctx.scale(1 + 0.04 * x, 1 + 0.04 * x); ctx.drawImage(snap, -W / 2, -H / 2); ctx.restore(); }
        if (o.subtitles && sg) drawSubs(ctx, W, H, sg, st, o);
        if (o.onProg) o.onProg(0.36 + 0.64 * Math.min(1, tt / total), 'rec');
        if (tt < total) requestAnimationFrame(frame); else { try { rec.stop(); } catch (e) {} }
      }
      requestAnimationFrame(frame);
    });
  }

  /* sous-titres karaoké : mot par mot, deux lignes maximum, pages successives */
  function drawSubs(ctx, W, H, sg, st, o) {
    var vert = H > W, fs = vert ? 31 : 29, maxW = W - (vert ? 90 : 260), text = String(sg.show || sg.say || '').replace(/\s+/g, ' ').trim(); if (!text) return;
    var pos = o.subPos ? o.subPos(W, H, st) : null, CX = pos ? pos.cx : W / 2; if (pos) { maxW = pos.maxW; fs = pos.fs || fs; }
    var rtl = o.lang === 'ar';
    ctx.save(); ctx.font = '700 ' + fs + 'px ' + SANS; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
    var words = text.split(' '), lines = [], cur = [], pages = [];
    words.forEach(function (w) { var tr = cur.concat([w]).join(' '); if (ctx.measureText(tr).width > maxW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); });
    if (cur.length) lines.push(cur);
    for (var i = 0; i < lines.length; i += 2) pages.push(lines.slice(i, i + 2));
    var totalC = text.length, spoken = st.segProg * totalC * 1.04, acc = 0, pg = 0, cnt = 0;
    for (var p = 0; p < pages.length; p++) { var pc = 0; pages[p].forEach(function (l) { pc += l.join(' ').length + 1; }); if (spoken <= cnt + pc || p === pages.length - 1) { pg = p; break; } cnt += pc; }
    for (var p2 = 0; p2 < pg; p2++) pages[p2].forEach(function (l) { acc += l.join(' ').length + 1; });
    var page = pages[pg], lh = fs * 1.32, bh = page.length * lh + 22, by = (pos ? pos.bottom : H - (vert ? 150 : 74)) - bh;
    var bw = 0; page.forEach(function (l) { bw = Math.max(bw, ctx.measureText(l.join(' ')).width); }); bw += 44;
    ctx.fillStyle = 'rgba(10,7,24,.72)'; rr(ctx, CX - bw / 2, by, bw, bh, 16); ctx.fill();
    var y = by + 11 + fs;
    page.forEach(function (l) { var lw = ctx.measureText(l.join(' ')).width, x = rtl ? CX + lw / 2 : CX - lw / 2;
      l.forEach(function (w, k) { var wt = w + (k < l.length - 1 ? ' ' : ''), ww = ctx.measureText(wt).width; acc += wt.length;
        ctx.fillStyle = acc <= spoken ? (o.subColor || '#ffd36b') : 'rgba(255,255,255,.93)'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillText(wt, x, y); x += rtl ? -ww : ww; });
      acc += 1; y += lh; });
    ctx.restore();
  }

  /* ===================================================================
     LEÇONS — scènes et rendu
  =================================================================== */
  var KIND = {
    intro: { l: '', c: '#ffd36b', g: ['#191338', '#3d2f8f'] }, cours: { l: 'COURS', c: '#8fd0ff', g: ['#121b38', '#2b3b85'] }, definition: { l: 'DÉFINITION', c: '#8fd0ff', g: ['#121b38', '#2b3b85'] },
    exemple: { l: 'EXEMPLE', c: '#86e3ad', g: ['#0d2619', '#1d6a40'] }, methode: { l: 'MÉTHODE', c: '#86e3ad', g: ['#0d2619', '#1d6a40'] }, formule: { l: 'FORMULE', c: '#ffd36b', g: ['#1d1540', '#46349a'] },
    exercice: { l: 'EXERCICE', c: '#ffb27c', g: ['#2c1a0c', '#7c3f16'] }, correction: { l: 'CORRECTION', c: '#86e3ad', g: ['#0d2619', '#1d6a40'] },
    conclusion: { l: 'À RETENIR', c: '#d7b3ff', g: ['#1b1236', '#4f3599'] }, outro: { l: '', c: '#ffd36b', g: ['#191338', '#3d2f8f'] }
  };
  var KIND_AR = { 'COURS': 'درس', 'DÉFINITION': 'تعريف', 'EXEMPLE': 'مثال', 'MÉTHODE': 'طريقة', 'FORMULE': 'صيغة', 'EXERCICE': 'تمرين', 'CORRECTION': 'تصحيح', 'À RETENIR': 'للحفظ' };
  function kindOf(k) { k = String(k || '').toLowerCase(); if (/intro/.test(k)) return 'intro'; if (/outro/.test(k)) return 'outro'; if (/exemple|example/.test(k)) return 'exemple';
    if (/m[ée]thode/.test(k)) return 'methode'; if (/exerc|applic/.test(k)) return 'exercice'; if (/correc|solution/.test(k)) return 'correction'; if (/formul|th[ée]or/.test(k)) return 'formule';
    if (/conclu|retenir|r[ée]sum|bilan/.test(k)) return 'conclusion'; if (/d[ée]fin/.test(k)) return 'definition'; return 'cours'; }

  function lessonScenes(slides, lang, title) {
    return slides.map(function (s, si) {
      var kind = kindOf(s.kind || (si === 0 ? 'intro' : si === slides.length - 1 ? 'outro' : 'cours'));
      var items = [];
      (s.p || []).slice(0, 5).forEach(function (x) { if (String(x).trim()) items.push({ type: 'p', text: String(x) }); });
      (s.steps || []).slice(0, 6).forEach(function (x) { if (String(x).trim()) items.push({ type: 'step', text: String(x) }); });
      if (s.f && String(s.f).trim()) items.push({ type: 'f', text: HP().fml ? HP().fml(s.f) : String(s.f) });
      var g = s.g ? parseGraph(s.g) : null; if (g) items.push({ type: 'g', g: g });
      if (kind === 'intro' || kind === 'outro') items = [];
      var say = String(s.say || '').trim() || [s.t].concat(s.p || []).join('. ');
      var S = splitSentences(say), R = items.length, segs = [];
      if (!R) { var buf = ''; S.forEach(function (x) { if (buf && (buf + ' ' + x).length > 260) { segs.push({ say: buf, reveal: [] }); buf = x; } else buf = buf ? buf + ' ' + x : x; }); if (buf) segs.push({ say: buf, reveal: [] }); }
      else if (S.length > R) {
        segs.push({ say: S[0], reveal: [] }); var rest = S.slice(1);
        for (var k = 0; k < R; k++) { var a = Math.floor(k * rest.length / R), b = Math.floor((k + 1) * rest.length / R); segs.push({ say: rest.slice(a, b).join(' '), reveal: [k] }); }
      } else {
        S.forEach(function (x) { segs.push({ say: x, reveal: [] }); });
        for (var k2 = 0; k2 < R; k2++) segs[Math.floor(k2 * S.length / R)].reveal.push(k2);
      }
      segs = segs.filter(function (x) { return x.say && x.say.trim(); });
      if (!segs.length) segs = [{ say: s.t || '…', reveal: items.map(function (_, i) { return i; }) }];
      items.forEach(function (it, i) { for (var z = 0; z < segs.length; z++) if (segs[z].reveal.indexOf(i) >= 0) { it.seg = z; break; } if (it.seg == null) it.seg = 0; });
      return { kind: kind, title: String(s.t || ''), items: items, segs: segs, cap: title, lang: lang };
    });
  }

  function bgLesson(ctx, W, H, k, time) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, k.g[0]); g.addColorStop(1, k.g[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var o1x = W * (0.82 + 0.05 * Math.sin(time * 0.25)), o1y = H * (0.18 + 0.05 * Math.cos(time * 0.2)), o2x = W * (0.1 + 0.04 * Math.cos(time * 0.18)), o2y = H * (0.9 + 0.03 * Math.sin(time * 0.22));
    [[o1x, o1y, Math.max(W, H) * 0.34, 'rgba(255,255,255,.07)'], [o2x, o2y, Math.max(W, H) * 0.42, 'rgba(0,0,0,.18)']].forEach(function (o) {
      var r = ctx.createRadialGradient(o[0], o[1], 0, o[0], o[1], o[2]); r.addColorStop(0, o[3]); r.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); });
    ctx.fillStyle = 'rgba(255,255,255,.045)'; for (var x = 30; x < W; x += 44) for (var y = 30; y < H; y += 44) ctx.fillRect(x, y, 2, 2);
  }

  function drawLesson(ctx, W, H, sc, st, assets, opt) {
    opt = opt || {}; var vert = H > W, rtl = sc.lang === 'ar', k = KIND[sc.kind] || KIND.cours, acc = k.c, M = vert ? 46 : 70;
    bgLesson(ctx, W, H, k, st.time);
    ctx.textBaseline = 'alphabetic'; try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (e) {}
    var L = rtl ? W - M : M, sideR = rtl ? M : W - M;
    /* en-tête */
    ctx.font = '800 ' + (vert ? 26 : 26) + 'px ' + SANS; ctx.fillStyle = '#ffd36b'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillText('✦ Brio', L, vert ? 68 : 58);
    if (!opt.mini) { ctx.font = '600 ' + (vert ? 19 : 20) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.textAlign = rtl ? 'left' : 'right';
      var cap = String(sc.cap || ''); while (cap.length > 6 && ctx.measureText(cap).width > (vert ? W * .58 : W * .55)) cap = cap.slice(0, -2); if (cap !== String(sc.cap || '')) cap += '…'; ctx.fillText(cap, sideR, vert ? 68 : 58); }
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(M, vert ? 90 : 78); ctx.lineTo(W - M, vert ? 90 : 78); ctx.stroke();
    /* progression (fine barre en bas) */
    var pb = (st.idx + st.prog) / Math.max(1, st.total); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, H - 6, W, 6); ctx.fillStyle = acc; ctx.fillRect(rtl ? W - W * pb : 0, H - 6, W * pb, 6);
    if (sc.kind === 'intro' || sc.kind === 'outro') { drawLessonTitle(ctx, W, H, sc, st, k, vert, rtl); return; }
    var y = vert ? 150 : 128;
    if (k.l) { var lab = rtl ? (KIND_AR[k.l] || k.l) : k.l, ba = ease(st.t * 2.5); ctx.save(); ctx.globalAlpha = ba; ctx.font = '800 18px ' + SANS;
      var bw = ctx.measureText(lab).width + 28, bx = rtl ? W - M - bw : M; ctx.fillStyle = acc; ctx.globalAlpha = ba * 0.18; rr(ctx, bx, y - 22, bw, 31, 9); ctx.fill(); ctx.globalAlpha = ba;
      ctx.strokeStyle = acc; ctx.lineWidth = 1.5; rr(ctx, bx, y - 22, bw, 31, 9); ctx.stroke(); ctx.fillStyle = acc; ctx.textAlign = 'center'; ctx.fillText(lab, bx + bw / 2, y); ctx.restore(); y += 30; }
    /* titre */
    var ta = ease(st.t * 2), tfs = vert ? 48 : 52; ctx.font = '800 ' + tfs + 'px ' + SANS; var tl = wrap(ctx, math(sc.title), W - 2 * M);
    if (tl.length > 2) { tfs = vert ? 38 : 40; ctx.font = '800 ' + tfs + 'px ' + SANS; tl = wrap(ctx, math(sc.title), W - 2 * M).slice(0, 3); }
    ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = '#fff'; ctx.textAlign = rtl ? 'right' : 'left';
    tl.forEach(function (l) { y += tfs * 1.12; ctx.fillText(l, L + (1 - ta) * (rtl ? -20 : 20), y); }); ctx.restore();
    var ul = ease((st.t - .3) * 2) * Math.min(W - 2 * M, 160); ctx.fillStyle = acc; ctx.fillRect(rtl ? W - M - ul : M, y + 14, ul, 4); y += 40;
    /* zone de contenu */
    var bottom = H - (opt.subs === false ? 40 : (vert ? 230 : 150));
    var items = sc.items, gIt = null, list = []; items.forEach(function (it, i) { it.i = i; if (it.type === 'g') gIt = it; else list.push(it); });
    var colX = M, colW = W - 2 * M, gBox = null;
    if (gIt) { if (vert) { var gh = Math.min(430, (bottom - y) * 0.55); gBox = { x: M, y: bottom - gh, w: W - 2 * M, h: gh }; bottom = gBox.y - 18; }
      else { var gw = (W - 2 * M) * 0.47; gBox = { x: rtl ? M : W - M - gw, y: y - 6, w: gw, h: bottom - y + 6 }; colW = W - 2 * M - gw - 34; colX = rtl ? W - M - colW : M; } }
    /* mise en page stable : on mesure tout, on réduit la police si besoin */
    var fs = vert ? 36 : 34, layout;
    for (var tries = 0; tries < 8; tries++) { layout = measureList(ctx, list, colW, fs); if (layout.h <= bottom - y || fs <= 20) break; fs -= 2; }
    var cy = y;
    list.forEach(function (it, n) {
      var lay = layout.items[n], rev = st.seg >= it.seg, cur = st.seg === it.seg, since = st.t - (sc.segs[it.seg] ? sc.segs[it.seg].start : 0);
      if (!rev) { cy += lay.h + layout.gap; return; }
      var a = ease(since * 2.2), dx = (1 - a) * (rtl ? -26 : 26);
      ctx.save(); ctx.globalAlpha = a * (cur ? 1 : 0.8);
      if (it.type === 'f') {
        var fw = Math.min(colW, lay.w + 60), fx = colX + (colW - fw) / 2, wr = ease(since * 1.3);
        ctx.fillStyle = acc; ctx.globalAlpha = a * .16; rr(ctx, fx, cy, fw, lay.h, 16); ctx.fill(); ctx.globalAlpha = a; ctx.strokeStyle = acc; ctx.lineWidth = cur ? 3 : 2; rr(ctx, fx, cy, fw, lay.h, 16); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.rect(fx, cy, fw * wr, lay.h); ctx.clip(); ctx.fillStyle = '#fff'; ctx.font = '700 ' + (fs + 8) + 'px ' + MATHF; ctx.textAlign = 'center'; try { ctx.direction = 'ltr'; } catch (e) {}
        lay.lines.forEach(function (l, j) { ctx.fillText(l, fx + fw / 2, cy + 18 + (fs + 8) * (j + 1) * 1.08); }); ctx.restore();
        if (wr < 1) { ctx.fillStyle = '#fff'; ctx.fillRect(fx + fw * wr - 2, cy + 12, 3, lay.h - 24); }
      } else {
        if (cur) { ctx.fillStyle = 'rgba(255,255,255,.09)'; rr(ctx, colX - 12, cy - 8, colW + 24, lay.h + 8, 14); ctx.fill(); ctx.fillStyle = acc; rr(ctx, rtl ? colX + colW + 6 : colX - 12, cy - 8, 6, lay.h + 8, 3); ctx.fill(); }
        var mx = rtl ? colX + colW - 4 : colX + 4, txx = rtl ? colX + colW - 52 : colX + 52;
        if (it.type === 'step') { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(mx + (rtl ? -17 : 17) + dx, cy + fs * 0.62, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#141019'; ctx.font = '800 18px ' + SANS; ctx.textAlign = 'center'; ctx.fillText(String(lay.num), mx + (rtl ? -17 : 17) + dx, cy + fs * 0.62 + 6); }
        else { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(mx + (rtl ? -10 : 10) + dx, cy + fs * 0.58, 7, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.font = (it.type === 'step' ? '600 ' : '500 ') + fs + 'px ' + (it.type === 'step' ? MATHF : SANS); ctx.textAlign = rtl ? 'right' : 'left';
        lay.lines.forEach(function (l, j) { ctx.fillText(l, txx + dx, cy + fs * 0.95 + j * fs * 1.28); });
      }
      ctx.restore(); cy += lay.h + layout.gap;
    });
    if (gIt && gBox) { var rv = st.seg >= gIt.seg, sinceG = st.t - (sc.segs[gIt.seg] ? sc.segs[gIt.seg].start : 0);
      ctx.save(); ctx.globalAlpha = rv ? ease(sinceG * 3) : 0.35; drawGraph(ctx, gBox, gIt.g, rv ? sinceG / 1.8 : 0, acc, st.time); ctx.restore(); }
  }
  function measureList(ctx, list, colW, fs) {
    var out = [], h = 0, gap = Math.round(fs * 0.55), num = 0;
    list.forEach(function (it) {
      if (it.type === 'f') { ctx.font = '700 ' + (fs + 8) + 'px ' + MATHF; var lines = wrap(ctx, math(it.text), colW - 60); var w = 0; lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
        var hh = 36 + lines.length * (fs + 8) * 1.08; out.push({ lines: lines, h: hh, w: w }); h += hh + gap; }
      else { if (it.type === 'step') num++; ctx.font = (it.type === 'step' ? '600 ' : '500 ') + fs + 'px ' + (it.type === 'step' ? MATHF : SANS);
        var ls = wrap(ctx, math(it.text), colW - 56), hh2 = fs * 0.35 + ls.length * fs * 1.28; out.push({ lines: ls, h: hh2, num: num }); h += hh2 + gap; }
    });
    return { items: out, h: h - gap, gap: gap };
  }
  function drawLessonTitle(ctx, W, H, sc, st, k, vert, rtl) {
    var cy = H * (vert ? 0.42 : 0.47), a = ease(st.t * 1.6);
    ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = a;
    if (sc.kind === 'intro') {
      var sp = back(clamp(st.t / .9, 0, 1)); ctx.save(); ctx.translate(W / 2, cy - (vert ? 210 : 150)); ctx.rotate((1 - sp) * -1.2); ctx.scale(sp, sp);
      ctx.fillStyle = '#ffd36b'; ctx.font = '900 ' + (vert ? 110 : 96) + 'px ' + SANS; ctx.fillText('✦', 0, 34); ctx.restore();
      for (var r = 0; r < 3; r++) { var rp = ((st.time * .45 + r / 3) % 1); ctx.strokeStyle = 'rgba(255,211,107,' + (0.28 * (1 - rp)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(W / 2, cy - (vert ? 245 : 185), 40 + rp * 160, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#fff'; var fs = vert ? 58 : 66; ctx.font = '800 ' + fs + 'px ' + SERIF; var tl = wrap(ctx, math(sc.title), W - (vert ? 90 : 220)); if (tl.length > 3) { fs = vert ? 46 : 52; ctx.font = '800 ' + fs + 'px ' + SERIF; tl = wrap(ctx, math(sc.title), W - 160).slice(0, 4); }
      var y = cy - (tl.length - 1) * fs * .55 + (1 - a) * 30; tl.forEach(function (l) { ctx.fillText(l, W / 2, y); y += fs * 1.12; });
      ctx.font = '600 ' + (vert ? 26 : 26) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.fillText(rtl ? 'درس يشرحه لك الذكاء الاصطناعي Brio' : 'Leçon expliquée par l’IA Brio', W / 2, y + 26);
    } else {
      drawFlame(ctx, W / 2, cy - (vert ? 200 : 150), vert ? 150 : 120, st.time, true);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 64 : 66) + 'px ' + SERIF; ctx.fillText(math(sc.title || (rtl ? 'أحسنت!' : 'Bravo !')), W / 2, cy + 20);
      ctx.font = '600 28px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fillText(rtl ? 'واصل سلسلتك مع Brio 🔥' : 'Garde ta flamme allumée avec Brio 🔥', W / 2, cy + 78);
    }
    ctx.restore();
  }

  /* ===================================================================
     VIDÉO PUBLICITAIRE — scènes
  =================================================================== */
  var CHESS = { fens: ['B1Qn4/1rn3kp/5pp1/8/7R/2P5/4R3/7K', 'B1Qn4/1rn1R1kp/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn1Rnkp/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn2Rkp/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn2k1p/5pp1/8/7R/2P5/8/7K', 'B1Q5/1rn2k1R/5pp1/8/8/2P5/8/7K'],
    moves: [{ f: 'e2', t: 'e7' }, { f: 'd8', t: 'f7' }, { f: 'e7', t: 'f7' }, { f: 'g7', t: 'f7' }, { f: 'h4', t: 'h7' }], mate: 'f7' };
  var PROMO = [
    { id: 'intro', type: 'intro', short: 1, title: 'Brio', tag: 'Ton coach pour viser l’excellence au Bac',
      say: 'Le Bac Sciences Maths se prépare maintenant. Voici Brio : ton coach complet pour viser l’excellence.', sayShort: 'Voici Brio, ton coach pour réussir le Bac Sciences Maths.' },
    { id: 'tuteur', type: 'phone', short: 1, img: 'promo/tuteur.jpg', eyebrow: 'TUTEUR IA', title: 'Un prof particulier, 24h/24', tag: 'Pose ta question, envoie une photo.',
      bullets: ['Explications pas à pas', 'Lit la photo de ton exercice', 'Répond à l’écrit et à l’oral'],
      say: 'Bloqué sur un exercice ? Le tuteur IA t’explique tout, pas à pas, à toute heure. Envoie même la photo de ton exercice.', sayShort: 'Un tuteur IA qui t’explique tout, pas à pas, jour et nuit.' },
    { id: 'lecon', type: 'fx-lesson', eyebrow: 'LEÇONS EN VIDÉO', title: 'Chaque leçon s’anime', tag: 'Courbes tracées, formules écrites, voix qui explique.',
      bullets: ['Générées par l’IA Brio', 'Sous-titres et format vertical', 'À télécharger et revoir'],
      say: 'Chaque leçon peut devenir une vidéo animée : les courbes se tracent, les formules s’écrivent, et la voix de l’IA Brio t’explique tout.' },
    { id: 'defis', type: 'phone', img: 'promo/defi.jpg', eyebrow: 'QCM & DÉFIS', title: 'Défie tes amis', tag: 'Plus de 800 questions corrigées.',
      bullets: ['Mêmes questions pour ton ami', 'Envoi direct sur WhatsApp', 'Score et temps comparés'],
      say: 'Teste-toi avec plus de huit cents questions, puis défie tes amis sur WhatsApp : mêmes questions, et que le meilleur gagne !' },
    { id: 'exam', type: 'phone', short: 1, img: 'promo/atelier.jpg', eyebrow: 'RÉGIONAL & DEVOIRS', title: 'Ta copie corrigée en photo', tag: 'Comme le jour de l’examen.',
      bullets: ['Vrais sujets du régional', 'Correction critère par critère', 'Atelier de rédaction'],
      say: 'Entraîne-toi sur les vrais sujets du régional. Prends ta copie en photo : Brio la corrige, critère par critère.', sayShort: 'Tes copies corrigées en photo, comme au vrai régional.' },
    { id: 'flamme', type: 'fx-flame', short: 1, eyebrow: 'TA SÉRIE', title: 'Allume ta flamme', tag: 'Chaque jour de travail compte.',
      bullets: ['Un jour révisé = une flamme', 'Gels de série et paliers', 'La régularité, ça se voit'],
      say: 'Chaque jour de travail allume ta flamme. Ne casse pas la série !', sayShort: 'Chaque jour de travail allume ta flamme.' },
    { id: 'rappels', type: 'fx-notif', eyebrow: 'RAPPELS', title: 'Jamais un jour d’oubli', tag: 'Un rappel motivant, au bon moment.',
      bullets: ['Automatiques sur ton téléphone', 'Seulement si tu n’as pas révisé', 'Personnalisés pour toi'],
      say: 'Et si tu oublies, Brio te le rappelle, au bon moment, directement sur ton téléphone.' },
    { id: 'echecs', type: 'fx-chess', short: 1, eyebrow: 'ACADÉMIE D’ÉCHECS', title: 'Muscle ton cerveau', tag: '40 niveaux, de zéro au grand maître.',
      bullets: ['Près de 1 500 problèmes prouvés', 'Classement comme sur lichess', 'Problème du jour à partager'],
      say: 'Pour muscler ton cerveau : une académie d’échecs complète, jusqu’à des mats en sept coups, niveau grand maître.', sayShort: 'Et une académie d’échecs jusqu’au niveau grand maître.' },
    { id: 'ligue', type: 'phone', img: 'promo/ligue.jpg', eyebrow: 'LIGUE ENTRE AMIS', title: 'Le plus régulier gagne', tag: 'Un classement qui repart chaque lundi.',
      bullets: ['Crée ta ligue en un clic', 'Invite tes amis par lien', 'XP et flammes comparées'],
      say: 'Rejoins une ligue avec tes amis : chaque semaine, le plus régulier l’emporte.' },
    { id: 'sync', type: 'fx-sync', eyebrow: 'TOUS TES APPAREILS', title: 'Ta progression te suit', tag: 'Téléphone, tablette, ordinateur.',
      bullets: ['Flamme et niveaux synchronisés', 'Reprends là où tu t’es arrêté', 'Sans rien configurer'],
      say: 'Téléphone, tablette ou ordinateur : ta flamme et tes progrès te suivent partout.' },
    { id: 'premium', type: 'phone', img: 'promo/premium.jpg', eyebrow: 'PREMIUM', title: 'Passe à la vitesse supérieure', tag: 'Une IA encore plus puissante.',
      bullets: ['Messages illimités', 'Réponses plus détaillées', 'Échecs et éditeur de code'],
      say: 'Et avec Premium, une intelligence encore plus puissante, sans aucune limite.' },
    { id: 'outro', type: 'outro', short: 1, title: 'Révise mieux, chaque jour.', tag: 'plan-de-bataille1.pages.dev',
      say: 'Brio. Révise mieux, chaque jour. Rejoins-nous dès maintenant !', sayShort: 'Brio. Révise mieux, chaque jour.' }
  ];
  function promoScenes(cut) {
    return PROMO.filter(function (s) { return cut !== 'short' || s.short; }).map(function (s) {
      var say = cut === 'short' && s.sayShort ? s.sayShort : s.say, o = {}; for (var k in s) o[k] = s[k];
      o.segs = splitSentences(say).map(function (x) { return { say: x }; });
      o.minDur = s.type.indexOf('fx-') === 0 ? (cut === 'short' ? 4.2 : 5.6) : (cut === 'short' ? 3.4 : 4.2);
      if (s.type === 'intro') o.minDur = 3.6; if (s.type === 'outro') o.minDur = 4.6;
      if (cut === 'short') o.bullets = (s.bullets || []).slice(0, 2);
      return o;
    });
  }

  function bgPromo(ctx, W, H, time) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#120d26'); g.addColorStop(.55, '#1c1442'); g.addColorStop(1, '#2a1858'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var o = [[W * (.15 + .05 * Math.sin(time * .3)), H * (.18 + .04 * Math.cos(time * .25)), Math.max(W, H) * .42, 'rgba(124,92,255,.22)'], [W * (.88 + .04 * Math.cos(time * .2)), H * (.85 + .04 * Math.sin(time * .28)), Math.max(W, H) * .5, 'rgba(255,120,40,.12)']];
    o.forEach(function (c) { var r = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], c[2]); r.addColorStop(0, c[3]); r.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); });
    for (var i = 0; i < 26; i++) { var px = (i * 137.5 % 100) / 100 * W, py = H - ((time * (10 + i % 7 * 4) + i * 83) % (H + 40)), a = .08 + (i % 5) * .03;
      ctx.fillStyle = 'rgba(255,220,150,' + a + ')'; ctx.beginPath(); ctx.arc(px, py, 1.5 + i % 3, 0, 7); ctx.fill(); }
  }
  function drawPromo(ctx, W, H, sc, st, assets) {
    var vert = st.vert; bgPromo(ctx, W, H, st.time);
    ctx.textAlign = 'left'; try { ctx.direction = 'ltr'; } catch (e) {}
    if (sc.type === 'intro' || sc.type === 'outro') { drawPromoTitle(ctx, W, H, sc, st); return; }
    ctx.font = '800 26px ' + SANS; ctx.fillStyle = '#ffd36b'; ctx.textAlign = vert ? 'center' : 'left'; ctx.fillText('✦ Brio', vert ? W / 2 : 64, vert ? 70 : 62);
    if (!vert) { var n = st.total, dg = 16, dx0 = W - 64 - (n - 1) * dg; for (var d = 0; d < n; d++) { ctx.fillStyle = d === st.idx ? '#ffd36b' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(dx0 + d * dg, 54, d === st.idx ? 6 : 4, 0, 7); ctx.fill(); } }
    var vis = vert ? { x: 40, y: 110, w: W - 80, h: 660 } : { x: W * .52, y: 86, w: W * .48 - 50, h: H - 130 };
    var txt = vert ? { x: 56, y: 820, w: W - 112, center: true } : { x: 78, y: 150, w: W * .44 - 60, center: false };
    var vin = ease(st.t / .7);
    ctx.save(); ctx.globalAlpha = vin; ctx.translate(0, (1 - vin) * 40);
    if (sc.type === 'phone') fxPhone(ctx, vis, st, assets && assets[sc.img]);
    else if (sc.type === 'fx-flame') fxFlame(ctx, vis, st);
    else if (sc.type === 'fx-notif') fxNotif(ctx, vis, st);
    else if (sc.type === 'fx-chess') fxChess(ctx, vis, st);
    else if (sc.type === 'fx-sync') fxSync(ctx, vis, st);
    else if (sc.type === 'fx-lesson') fxLesson(ctx, vis, st);
    ctx.restore();
    promoText(ctx, sc, st, txt, vert);
  }
  function promoText(ctx, sc, st, b, vert) {
    var x = b.center ? b.x + b.w / 2 : b.x, y = b.y; ctx.textAlign = b.center ? 'center' : 'left';
    var ea = ease((st.t - .1) / .5); ctx.save(); ctx.globalAlpha = ea; ctx.font = '800 18px ' + SANS; ctx.fillStyle = '#ffd36b';
    ctx.fillText('✦ ' + (sc.eyebrow || ''), x, y); ctx.restore(); y += 18;
    var ta = ease((st.t - .2) / .55), fs = vert ? 50 : 54; ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = '#fff'; ctx.font = '800 ' + fs + 'px ' + SERIF;
    var tl = wrap(ctx, sc.title, b.w); tl.forEach(function (l) { y += fs * 1.1; ctx.fillText(l, x + (b.center ? 0 : (1 - ta) * -24), y); }); ctx.restore(); y += 12;
    if (sc.tag) { var ga = ease((st.t - .4) / .5); ctx.save(); ctx.globalAlpha = ga; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '500 ' + (vert ? 27 : 26) + 'px ' + SANS;
      wrap(ctx, sc.tag, b.w).forEach(function (l) { y += 36; ctx.fillText(l, x, y); }); ctx.restore(); y += 16; }
    if (vert) return;          /* en vertical : la place va au visuel et aux sous-titres */
    var bs = sc.bullets || [], vEnd = Math.max(1.5, (st.voiceEnd || st.dur) - .3);
    bs.forEach(function (t, k) { var at = .7 + (vEnd - .7) * (k / Math.max(1, bs.length)), a = ease((st.t - at) / .4); if (a <= 0.01) return;
      ctx.save(); ctx.globalAlpha = a; y += 46; ctx.fillStyle = 'rgba(134,227,173,.16)'; rr(ctx, x, y - 26, 34, 34, 10); ctx.fill();
      ctx.fillStyle = '#86e3ad'; ctx.font = '800 22px ' + SANS; ctx.fillText('✓', x + 8, y - 2); ctx.fillStyle = '#fff'; ctx.font = '600 25px ' + SANS; ctx.fillText(t, x + 50 + (1 - a) * -16, y - 1); ctx.restore(); });
  }
  /* sous-titres de la pub : sous la colonne de texte en 16:9 (le visuel reste dégagé), en bas en 9:16 */
  function promoSubPos(W, H, st) { var sc = st.scenes && st.scenes[st.idx]; if (H > W || !sc || sc.type === 'intro' || sc.type === 'outro') return null; return { cx: 78 + (W * .44 - 60) / 2, maxW: W * .44 - 40, bottom: H - 56, fs: 26 }; }
  function drawPromoTitle(ctx, W, H, sc, st) {
    var vert = st.vert, cy = H * (vert ? .44 : .48), a = ease(st.t / .8); ctx.save(); ctx.textAlign = 'center';
    if (sc.type === 'intro') {
      var sp = back(clamp(st.t / 1, 0, 1)); ctx.save(); ctx.translate(W / 2, cy - (vert ? 190 : 140)); ctx.rotate((1 - sp) * -1.4); ctx.scale(sp, sp);
      var gl = ctx.createRadialGradient(0, 0, 0, 0, 0, 160); gl.addColorStop(0, 'rgba(255,211,107,.35)'); gl.addColorStop(1, 'rgba(255,211,107,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 160, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd36b'; ctx.font = '900 130px ' + SANS; ctx.fillText('✦', 0, 46); ctx.restore();
      ctx.globalAlpha = ease((st.t - .5) / .6); ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 120 : 120) + 'px ' + SERIF; ctx.fillText('Brio', W / 2, cy + 40);
      ctx.globalAlpha = ease((st.t - 1) / .6); ctx.font = '500 ' + (vert ? 32 : 32) + 'px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.85)';
      wrap(ctx, sc.tag, W - 120).forEach(function (l, i) { ctx.fillText(l, W / 2, cy + 110 + i * 42); });
    } else {
      drawFlame(ctx, W / 2, cy - (vert ? 230 : 175), vert ? 120 : 96, st.time, true);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffd36b'; ctx.font = '800 34px ' + SANS; ctx.fillText('✦ Brio', W / 2, cy - (vert ? 70 : 52));
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (vert ? 62 : 64) + 'px ' + SERIF; var tl = wrap(ctx, sc.title, W - 120), y = cy + 22; tl.forEach(function (l) { ctx.fillText(l, W / 2, y); y += 70; });
      var pa = ease((st.t - .8) / .5), pulse = 1 + .03 * Math.sin(st.time * 5); ctx.globalAlpha = pa; ctx.font = '700 30px ' + SANS; var tw = ctx.measureText(sc.tag).width + 70;
      ctx.save(); ctx.translate(W / 2, y + 26); ctx.scale(pulse, pulse); ctx.fillStyle = '#ffd36b'; rr(ctx, -tw / 2, -32, tw, 64, 32); ctx.fill(); ctx.fillStyle = '#2a1858'; ctx.fillText(sc.tag, 0, 11); ctx.restore();
      ctx.globalAlpha = ease((st.t - 1.3) / .5); ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = '600 25px ' + SANS;
      ctx.fillText('🤖 Tuteur IA · 🎬 Leçons vidéo · 🔥 Flamme · ♞ Échecs', W / 2, y + (vert ? 120 : 104));
    }
    ctx.restore();
  }
  /* téléphone avec vraie page qui défile */
  function phoneFrame(ctx, cx, cy, h) { var w = h * .49, x = cx - w / 2, y = cy - h / 2;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#07070d'; rr(ctx, x - 9, y - 9, w + 18, h + 18, 46); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 2; rr(ctx, x - 9, y - 9, w + 18, h + 18, 46); ctx.stroke();
    return { x: x, y: y, w: w, h: h }; }
  function notch(ctx, s) { ctx.fillStyle = '#07070d'; rr(ctx, s.x + s.w / 2 - 44, s.y + 8, 88, 22, 11); ctx.fill(); }
  function fxPhone(ctx, b, st, img) {
    var h = Math.min(b.h, b.w * 1.7), s = phoneFrame(ctx, b.x + b.w / 2, b.y + b.h / 2, h);
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 36); ctx.clip(); ctx.fillStyle = '#f2f0ea'; ctx.fillRect(s.x, s.y, s.w, s.h);
    if (img && img.width) { var sc = s.w / img.width, dh = img.height * sc, max = Math.max(0, dh - s.h), p = easeIO(clamp((st.t - .8) / Math.max(1.5, st.dur - 1.6), 0, 1));
      try { ctx.drawImage(img, s.x, s.y - max * p, s.w, dh); } catch (e) {} }
    ctx.restore(); notch(ctx, s);
  }
  function fxFlame(ctx, b, st) {
    var vert = st.vert, cx = b.x + b.w / 2, cy = b.y + b.h * (vert ? .4 : .42), fs = Math.min(b.w, b.h) * (vert ? .42 : .4);
    var gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, fs * 1.3); gl.addColorStop(0, 'rgba(255,140,0,.38)'); gl.addColorStop(1, 'rgba(255,140,0,0)'); ctx.fillStyle = gl; ctx.fillRect(b.x, b.y, b.w, b.h);
    var grow = back(clamp(st.t / .9, 0, 1)); ctx.save(); ctx.translate(cx, cy); ctx.scale(grow, grow); drawFlame(ctx, 0, -fs * .1, fs, st.time, true); ctx.restore();
    var cp = ease((st.t - .9) / Math.max(1.5, (st.voiceEnd || st.dur) - 1.3)), n = Math.max(1, Math.round(1 + 29 * cp));
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(fs * .62) + 'px ' + SANS; ctx.fillText(String(n), cx, cy + fs * .95);
    ctx.font = '700 26px ' + SANS; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText('jours de suite', cx, cy + fs * .95 + 40);
    var J = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], dw = 54, x0 = cx - dw * 3, yy = cy + fs * .95 + 98, lit = Math.min(7, Math.floor(cp * 9));
    for (var i = 0; i < 7; i++) { var on = i < lit, px = x0 + i * dw; ctx.fillStyle = on ? '#FF8A00' : 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(px, yy, 19, 0, 7); ctx.fill();
      if (on) { ctx.save(); drawFlame(ctx, px, yy - 4, 18, st.time + i, true); ctx.restore(); } ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '800 15px ' + SANS; ctx.fillText(J[i], px, yy + 40); }
    var ra = back(clamp((st.t - (st.voiceEnd || st.dur) + .4) / .5, 0, 1));
    if (ra > 0) { ctx.save(); ctx.translate(cx, b.y + 36); ctx.scale(ra, ra); ctx.font = '800 22px ' + SANS; var lab = '🏆 Palier 30 jours  ·  ❄️ +1 gel de série', tw = ctx.measureText(lab).width + 40;
      ctx.fillStyle = '#FFE08A'; rr(ctx, -tw / 2, -24, tw, 46, 23); ctx.fill(); ctx.fillStyle = '#6B3B00'; ctx.fillText(lab, 0, 7); ctx.restore(); }
  }
  function fxNotif(ctx, b, st) {
    var h = Math.min(b.h, b.w * 1.7), s = phoneFrame(ctx, b.x + b.w / 2, b.y + b.h / 2, h);
    ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 36); ctx.clip();
    var g = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h); g.addColorStop(0, '#3b1d8f'); g.addColorStop(.6, '#b14cff'); g.addColorStop(1, '#ff8a3d'); ctx.fillStyle = g; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '300 ' + Math.round(s.w * .26) + 'px ' + SANS; ctx.fillText('18:00', s.x + s.w / 2, s.y + s.h * .24);
    ctx.font = '600 ' + Math.round(s.w * .055) + 'px ' + SANS; ctx.fillText('mardi 3 décembre', s.x + s.w / 2, s.y + s.h * .24 + s.w * .1);
    var N = [{ at: .9, t: '🔥 Ta série de 12 jours est en danger', b: '10 minutes suffisent pour la garder. On révise ?' }, { at: 2.6, t: '♞ Problème d’échecs du jour', b: 'Un mat en 3 pour réveiller ton cerveau.' }];
    N.forEach(function (n, i) { var a = back(clamp((st.t - n.at) / .55, 0, 1)); if (a <= 0) return;
      var cw = s.w - 24, ch = s.w * .27, cx2 = s.x + 12, cyy = s.y + s.h * .36 + i * (ch + 12) - (1 - a) * 80;
      ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = 'rgba(255,255,255,.93)'; rr(ctx, cx2, cyy, cw, ch, 18); ctx.fill();
      var ic = s.w * .1; ctx.fillStyle = '#4b3fa7'; rr(ctx, cx2 + 12, cyy + 12, ic, ic, 9); ctx.fill(); ctx.fillStyle = '#ffd36b'; ctx.font = '900 ' + Math.round(ic * .6) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✦', cx2 + 12 + ic / 2, cyy + 12 + ic * .72);
      ctx.textAlign = 'left'; ctx.fillStyle = '#6b6577'; ctx.font = '700 ' + Math.round(s.w * .04) + 'px ' + SANS; ctx.fillText('BRIO · maintenant', cx2 + 20 + ic, cyy + 12 + ic * .4);
      ctx.fillStyle = '#211f2b'; ctx.font = '800 ' + Math.round(s.w * .046) + 'px ' + SANS; wrap(ctx, n.t, cw - 30).slice(0, 1).forEach(function (l) { ctx.fillText(l, cx2 + 14, cyy + ic + 34); });
      ctx.fillStyle = '#4a4656'; ctx.font = '500 ' + Math.round(s.w * .042) + 'px ' + SANS; wrap(ctx, n.b, cw - 30).slice(0, 2).forEach(function (l, j) { ctx.fillText(l, cx2 + 14, cyy + ic + 60 + j * s.w * .052); });
      ctx.restore(); });
    ctx.restore(); notch(ctx, s);
  }
  var GLY = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function fenBoard(f) { var B = {}, r = 7; f.split('/').forEach(function (row) { var c = 0; for (var i = 0; i < row.length; i++) { var ch = row[i]; if (/\d/.test(ch)) c += +ch; else { B['abcdefgh'[c] + (r + 1)] = ch; c++; } } r--; }); return B; }
  function fxChess(ctx, b, st) {
    var vert = st.vert, size = Math.min(b.w, b.h) * (vert ? .92 : .86), x0 = b.x + (b.w - size) / 2, y0 = b.y + (b.h - size) / 2 + (vert ? 10 : 18), q = size / 8;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 36; ctx.fillStyle = '#5d3a1a'; rr(ctx, x0 - 12, y0 - 12, size + 24, size + 24, 16); ctx.fill(); ctx.restore();
    var vEnd = Math.max(3, (st.voiceEnd || st.dur) - .2), n = CHESS.moves.length, t0 = .8, step = (vEnd - t0) / n, mi = Math.floor((st.t - t0) / step), mp = clamp(((st.t - t0) - mi * step) / Math.min(.55, step * .8), 0, 1);
    if (st.t < t0) { mi = -1; } if (mi >= n) { mi = n - 1; mp = 1; }
    var base = fenBoard(CHESS.fens[Math.max(0, mi)]), mv = mi >= 0 ? CHESS.moves[mi] : null;
    function sq(s) { return { x: x0 + 'abcdefgh'.indexOf(s[0]) * q, y: y0 + (8 - +s[1]) * q }; }
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? '#b58863' : '#f0d9b5'; ctx.fillRect(x0 + c * q, y0 + r * q, q, q); }
    if (mv && mp >= 1) { [mv.f, mv.t].forEach(function (s) { var p = sq(s); ctx.fillStyle = 'rgba(255,214,0,.42)'; ctx.fillRect(p.x, p.y, q, q); }); }
    var done = mi === n - 1 && mp >= 1;
    if (done) { var mk = sq(CHESS.mate), pulse = .5 + .5 * Math.sin(st.time * 6), rg = ctx.createRadialGradient(mk.x + q / 2, mk.y + q / 2, 0, mk.x + q / 2, mk.y + q / 2, q * .8);
      rg.addColorStop(0, 'rgba(255,40,40,' + (.75 + .2 * pulse) + ')'); rg.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = rg; ctx.fillRect(mk.x - q / 2, mk.y - q / 2, q * 2, q * 2); }
    function piece(ch, px, py) { var w = ch === ch.toUpperCase(); ctx.font = Math.round(q * .86) + 'px "DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols 2",' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = q * .06; ctx.strokeStyle = w ? '#1a1410' : '#000'; ctx.fillStyle = w ? '#fffdf6' : '#1d1a17'; var gch = GLY[ch.toLowerCase()];
      if (w) ctx.strokeText(gch, px, py + q * .04); ctx.fillText(gch, px, py + q * .04); ctx.textBaseline = 'alphabetic'; }
    var B2 = mv && mp < 1 ? fenBoard(CHESS.fens[mi]) : fenBoard(CHESS.fens[Math.max(0, mi + 1)]);
    if (mi < 0) B2 = fenBoard(CHESS.fens[0]);
    for (var s in B2) { if (mv && mp < 1 && s === mv.f) continue; var p0 = sq(s); piece(B2[s], p0.x + q / 2, p0.y + q / 2); }
    if (mv && mp < 1) { var a = sq(mv.f), bb = sq(mv.t), e = easeIO(mp); var pc = fenBoard(CHESS.fens[mi])[mv.f]; if (pc) piece(pc, a.x + (bb.x - a.x) * e + q / 2, a.y + (bb.y - a.y) * e + q / 2 - Math.sin(e * Math.PI) * q * .25); }
    if (done) { var ba = back(clamp((st.t - (t0 + n * step)) / .5, 0, 1)); ctx.save(); ctx.translate(x0 + size / 2, y0 + size / 2); ctx.scale(ba, ba);
      ctx.fillStyle = 'rgba(20,12,40,.88)'; rr(ctx, -170, -44, 340, 88, 20); ctx.fill(); ctx.textAlign = 'center'; ctx.fillStyle = '#ffd36b'; ctx.font = '900 36px ' + SANS; ctx.fillText('Échec et mat !', 0, 3); ctx.fillStyle = '#86e3ad'; ctx.font = '800 20px ' + SANS; ctx.fillText('Classement 1500 → 1527 ▲', 0, 32); ctx.restore(); }
  }
  function miniUI(ctx, x, y, w, h, st, flameN) {
    ctx.fillStyle = '#f2f0ea'; ctx.fillRect(x, y, w, h); var u = w / 20;
    ctx.fillStyle = '#4A3EA0'; rr(ctx, x + u, y + u, u * 1.8, u * 1.8, u * .4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(u * 1.2) + 'px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✦', x + u * 1.9, y + u * 2.3);
    ctx.fillStyle = 'rgba(255,138,0,.16)'; rr(ctx, x + w - u * 5.6, y + u * 1.05, u * 4.6, u * 1.7, u * .85); ctx.fill(); drawFlame(ctx, x + w - u * 4.5, y + u * 1.6, u * 1.1, st.time, true);
    ctx.fillStyle = '#E8590C'; ctx.font = '800 ' + Math.round(u * 1.1) + 'px ' + SANS; ctx.textAlign = 'left'; ctx.fillText(String(flameN), x + w - u * 3.5, y + u * 2.3);
    var cy = y + u * 4; ctx.fillStyle = '#7B2FF7'; rr(ctx, x + u, cy, w - 2 * u, h * .3, u * .8); ctx.fill(); drawFlame(ctx, x + u * 3, cy + h * .1, h * .1, st.time + 1, true);
    ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(h * .09) + 'px ' + SANS; ctx.fillText(String(flameN), x + u * 5, cy + h * .2);
    var c2 = cy + h * .3 + u; ctx.fillStyle = '#fff'; rr(ctx, x + u, c2, w - 2 * u, h * .22, u * .8); ctx.fill(); ctx.fillStyle = '#211f2b'; ctx.font = '800 ' + Math.round(u * 1.05) + 'px ' + SANS; ctx.fillText('♞ Échecs · niveau 34', x + u * 2, c2 + h * .09);
    ctx.fillStyle = '#e0dacd'; rr(ctx, x + u * 2, c2 + h * .13, w - 4 * u, u * .7, u * .35); ctx.fill(); ctx.fillStyle = '#4A3EA0'; rr(ctx, x + u * 2, c2 + h * .13, (w - 4 * u) * .72, u * .7, u * .35); ctx.fill();
  }
  function fxSync(ctx, b, st) {
    var vert = st.vert, flip = st.t > 2.4 ? 12 : 11;
    var lw = b.w * (vert ? .8 : .7), lh = lw * .62, lx = b.x + (vert ? b.w * .02 : 0), ly = b.y + (vert ? 30 : b.h * .16);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.fillStyle = '#0b0a12'; rr(ctx, lx, ly, lw, lh, 18); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, lx + 12, ly + 12, lw - 24, lh - 24, 8); ctx.clip(); miniUI(ctx, lx + 12, ly + 12, lw - 24, lh - 24, st, flip); ctx.restore();
    ctx.fillStyle = '#2b2838'; ctx.beginPath(); ctx.moveTo(lx - 30, ly + lh + 4); ctx.lineTo(lx + lw + 30, ly + lh + 4); ctx.lineTo(lx + lw + 6, ly + lh + 26); ctx.lineTo(lx - 6, ly + lh + 26); ctx.closePath(); ctx.fill();
    var ph = vert ? b.h * .5 : b.h * .56, px = vert ? b.x + b.w - ph * .49 / 2 - 10 : b.x + b.w - ph * .49 / 2 - 14, py = vert ? Math.min(ly + lh - 50 + ph / 2, b.y + b.h - ph / 2 - 12) : b.y + b.h * .6;
    var s = phoneFrame(ctx, px, py, ph); ctx.save(); rr(ctx, s.x, s.y, s.w, s.h, 30); ctx.clip(); miniUI(ctx, s.x, s.y + 24, s.w, s.h - 24, st, flip); ctx.restore(); notch(ctx, s);
    var ax = lx + lw * .5, ay = ly + lh * .55, bx = s.x + s.w * .5, by = s.y + s.h * .4, mx = (ax + bx) / 2, my = Math.min(ay, by) - 120;
    for (var i = 0; i < 6; i++) { var tt = ((st.time * .7 + i / 6) % 1), u = 1 - tt, x = u * u * ax + 2 * u * tt * mx + tt * tt * bx, y = u * u * ay + 2 * u * tt * my + tt * tt * by;
      ctx.fillStyle = 'rgba(255,211,107,' + (0.9 - Math.abs(tt - .5)) + ')'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
    var ca = back(clamp((st.t - 2.6) / .5, 0, 1)); if (ca > 0) { ctx.save(); ctx.translate(mx, my - 6); ctx.scale(ca, ca); ctx.fillStyle = '#1E8266'; rr(ctx, -120, -26, 240, 52, 26); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '800 24px ' + SANS; ctx.textAlign = 'center'; ctx.fillText('✓ Synchronisé', 0, 8); ctx.restore(); }
  }
  var MINI = null;
  function fxLesson(ctx, b, st) {
    if (!MINI) MINI = lessonScenes([{ t: 'Étude de la fonction f', kind: 'cours', p: ['f est dérivable sur ℝ', 'f′(x) = 3x² − 3', 'f′ s’annule en −1 et 1'], g: 'f(x)=x^3-3x ; [-2.4;2.4]', say: 'Étudions maintenant la fonction f. Elle est dérivable sur l’ensemble des réels. Sa dérivée vaut trois x carré moins trois. Cette dérivée s’annule en moins un et en un. Voici enfin sa courbe représentative.' }], 'fr', 'Leçon vidéo — Brio')[0];
    var W0 = 1280, H0 = 720, w = b.w, h = w * H0 / W0; if (h > b.h * .8) { h = b.h * .8; w = h * W0 / H0; }
    var x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2 - 10;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 36; ctx.fillStyle = '#000'; rr(ctx, x - 8, y - 8, w + 16, h + 52, 18); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 10); ctx.clip(); ctx.translate(x, y); ctx.scale(w / W0, h / H0);
    var segT = [0, .9, 1.8, 2.7, 3.4], seg = 0; for (var i = 0; i < segT.length; i++) if (st.t >= segT[i] + .4) seg = i;
    MINI.segs.forEach(function (sg, i) { sg.start = segT[i] + .4; });
    drawLesson(ctx, W0, H0, MINI, { t: st.t, dur: st.dur, prog: st.prog, seg: seg, idx: 1, total: 3, time: st.time }, null, { mini: true, subs: false });
    ctx.restore();
    var pr = clamp(st.t / st.dur, 0, 1); ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, x + 50, y + h + 20, w - 70, 6, 3); ctx.fill(); ctx.fillStyle = '#ffd36b'; rr(ctx, x + 50, y + h + 20, (w - 70) * pr, 6, 3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + 18, y + h + 13); ctx.lineTo(x + 34, y + h + 23); ctx.lineTo(x + 18, y + h + 33); ctx.closePath(); ctx.fill();
  }

  /* ===================================================================
     Cartes dans le chat (options, génération, résultat)
  =================================================================== */
  var CSS = '.bv-opts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}.bv-o{font:inherit;font-size:.8rem;font-weight:700;padding:6px 11px;border-radius:999px;border:1px solid var(--border,#ddd);background:transparent;color:inherit;cursor:pointer}'
    + '.bv-o.on{background:var(--royal,#4b3fa7);border-color:var(--royal,#4b3fa7);color:#fff}.bv-sep{width:100%;height:0}.bv-lab{font-size:.74rem;color:var(--muted,#888);width:100%;margin-top:2px}'
    + '.bmedia video.bm-video.bv-vert{max-height:70vh;width:auto;max-width:100%;margin-left:auto;margin-right:auto}'
    + '.bv-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bv-ghost{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border,#ddd);background:transparent;color:inherit;border-radius:12px;padding:8px 13px;font-weight:700;font-size:.88rem;cursor:pointer}';
  function css() { if (document.getElementById('bvCss')) return; var s = document.createElement('style'); s.id = 'bvCss'; s.textContent = CSS; document.head.appendChild(s); }
  function optsHTML(groups, state) {
    return '<div class="bv-opts">' + groups.map(function (g) {
      return '<span class="bv-lab">' + esc(g.label) + '</span>' + g.items.map(function (it) { var on = g.multi ? !!state[it.k] : state[g.k] === it.v;
        return '<button type="button" class="bv-o' + (on ? ' on' : '') + '" data-g="' + g.k + '" data-k="' + (it.k || '') + '" data-v="' + (it.v || '') + '">' + esc(it.t) + '</button>'; }).join('');
    }).join('') + '</div>';
  }
  function wireOpts(el, state, onChange) {
    el.querySelectorAll('.bv-o').forEach(function (b) { b.addEventListener('click', function () {
      var g = b.getAttribute('data-g'), k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
      if (k) state[k] = !state[k]; else state[g] = v; onChange(); }); });
  }
  function estimate(scenes, extra) { var w = 0; scenes.forEach(function (s) { (s.segs || []).forEach(function (g) { w += String(g.say).split(/\s+/).filter(Boolean).length; }); }); var sec = Math.round(w / 2.45 + scenes.length * (extra || 0.9)); return sec < 90 ? '~' + sec + ' s' : '~' + Math.round(sec / 60) + ' min'; }
  function progressUI(el, head) { el.innerHTML = head + '<div class="bm-stat"><span class="bm-spin"></span> <span class="bm-msg">Préparation de la voix…</span></div><div class="bm-bar"><i></i></div><div class="bm-note">Garde cet onglet <b>ouvert et au premier plan</b> : la vidéo s’enregistre en temps réel.</div>';
    var bar = el.querySelector('.bm-bar>i'), msg = el.querySelector('.bm-msg');
    return function (p, ph) { if (bar) bar.style.width = Math.round(p * 100) + '%'; if (msg) msg.textContent = ph === 'voice' ? 'L’IA Brio prépare la voix…' : ph === 'img' ? 'Chargement des vraies pages…' : 'Enregistrement de la vidéo… ' + Math.round(p * 100) + ' %'; }; }
  function resultUI(el, head, out, name, vert, again) {
    var url = URL.createObjectURL(out.blob), ext = out.mime.indexOf('mp4') >= 0 ? 'mp4' : 'webm', fn = name + '.' + ext;
    el.innerHTML = head + '<video class="bm-video' + (vert ? ' bv-vert' : '') + '" controls playsinline preload="metadata" src="' + url + '"></video><div class="bv-row"><button class="bm-dl" type="button">⬇ Télécharger (' + ext.toUpperCase() + ')</button>'
      + (navigator.canShare ? '<button class="bv-ghost" type="button" data-sh>📤 Partager</button>' : '') + '<button class="bv-ghost" type="button" data-again>↻ Autre format</button></div>';
    el.querySelector('.bm-dl').addEventListener('click', function () { try { (HP().dl || function () {})(out.blob, fn); if (HP().toast) HP().toast('Vidéo enregistrée.'); } catch (e) {} });
    var sh = el.querySelector('[data-sh]'); if (sh) sh.addEventListener('click', function () { try { var f = new File([out.blob], fn, { type: out.blob.type }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: name }).catch(function () {}); else (HP().dl || function () {})(out.blob, fn); } catch (e) {} });
    el.querySelector('[data-again]').addEventListener('click', again);
  }
  function unsupported(el, head, fallbackSay, lang, title) {
    el.innerHTML = head + '<div class="bm-note">La création vidéo n’est pas disponible sur ce navigateur (souvent un ancien iPhone). ' + (fallbackSay ? 'Voici la version <b>audio</b> :' : 'Ouvre Brio sur Android ou un ordinateur.') + '</div>';
    if (fallbackSay && HP().mp3) { var sub = document.createElement('div'); el.appendChild(sub); HP().mp3(sub, title, fallbackSay, lang); }
  }
  function lessonCard(el, slides, lang, title) {
    css(); slides = HP().norm ? HP().norm(slides) : slides; title = title || 'Vidéo de cours';
    var head = '<div class="bm-head">🎬 ' + esc(title) + '</div>';
    if (!slides || !slides.length) { el.innerHTML = head + '<div class="bm-note">Diapositives manquantes.</div>'; return; }
    var say = slides.map(function (s) { return s.say || ((s.t || '') + '. ' + (s.p || []).join('. ')); }).join(' ');
    if (!supported()) { unsupported(el, head, say, lang, title); return; }
    var state = { fmt: 'h', subs: true, mus: true };
    function idle() {
      var sc = lessonScenes(slides, lang, title), nG = slides.filter(function (s) { return s.g; }).length;
      el.innerHTML = head + '<div class="bm-note">' + slides.length + ' diapositives expliquées par l’IA Brio · durée ' + estimate(sc, 0.9) + (nG ? ' · ' + nG + ' courbe' + (nG > 1 ? 's' : '') + ' tracée' + (nG > 1 ? 's' : '') + ' en direct' : '') + '. Chaque point apparaît au moment où la voix l’explique.</div>'
        + optsHTML([{ label: 'Format', k: 'fmt', items: [{ t: '🖥️ Horizontal 16:9', v: 'h' }, { t: '📱 Vertical 9:16', v: 'v' }] }, { label: 'Options', multi: true, items: [{ t: 'Sous-titres', k: 'subs' }, { t: 'Musique douce', k: 'mus' }] }], state)
        + '<button class="bm-btn" type="button">▶ Générer la vidéo</button>';
      wireOpts(el, state, idle);
      el.querySelector('.bm-btn').addEventListener('click', go);
    }
    function go() {
      var vert = state.fmt === 'v', prog = progressUI(el, head);
      record({ W: vert ? 720 : 1280, H: vert ? 1280 : 720, scenes: lessonScenes(slides, lang, title), lang: lang, draw: function (c, W, H, s, st, a) { drawLesson(c, W, H, s, st, a, { subs: state.subs }); },
        music: state.mus ? 'calm' : null, subtitles: state.subs, onProg: prog, lead: .45, segGap: .25, sceneGap: .7 })
        .then(function (out) { resultUI(el, head, out, (HP().safe ? HP().safe(title) : 'brio-video') + (vert ? '-vertical' : ''), vert, idle); })
        .catch(function () { unsupported(el, head, say, lang, title); el.querySelector('.bm-note').innerHTML = 'La voix n’a pas pu être préparée (connexion ?). Voici l’<b>audio</b>, ou réessaie dans un instant :'; });
    }
    idle();
  }
  function promoCard(el, media) {
    css(); media = media || {}; var title = String(media.title || 'Brio — Vidéo publicitaire'), head = '<div class="bm-head">🎬 ' + esc(title) + '</div>';
    if (!supported()) { unsupported(el, head, '', 'fr', title); return; }
    var state = { fmt: media.fmt === 'v' ? 'v' : 'h', cut: media.cut === 'short' ? 'short' : 'full', subs: true };
    function idle() {
      var sc = promoScenes(state.cut);
      el.innerHTML = head + '<div class="bm-note">Vidéo publicitaire de Brio · ' + sc.length + ' scènes animées (tuteur IA, leçons vidéo, défis, régional, flamme, rappels, échecs, ligue, synchro…), vraies pages du site, musique rythmée et voix off · durée ' + estimate(sc, 1.6) + '.</div>'
        + optsHTML([{ label: 'Format', k: 'fmt', items: [{ t: '🖥️ YouTube 16:9', v: 'h' }, { t: '📱 Reels · TikTok · Statut 9:16', v: 'v' }] }, { label: 'Durée', k: 'cut', items: [{ t: '⚡ Courte ~30 s', v: 'short' }, { t: '🎞️ Complète', v: 'full' }] }, { label: 'Options', multi: true, items: [{ t: 'Sous-titres', k: 'subs' }] }], state)
        + '<button class="bm-btn" type="button">▶ Générer la vidéo</button>';
      wireOpts(el, state, idle);
      el.querySelector('.bm-btn').addEventListener('click', go);
    }
    function go() {
      var vert = state.fmt === 'v', prog = progressUI(el, head), sc = promoScenes(state.cut); prog(0.01, 'img');
      var urls = sc.map(function (s) { return s.img; }).filter(Boolean);
      Promise.all(urls.map(function (u) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res([u, im]); }; im.onerror = function () { res([u, null]); }; im.src = u; }); }))
        .then(function (pairs) { var assets = {}; pairs.forEach(function (p) { if (p[1]) assets[p[0]] = p[1]; });
          return record({ W: vert ? 720 : 1280, H: vert ? 1280 : 720, scenes: sc, lang: 'fr', draw: drawPromo, assets: assets, music: 'promo', subtitles: state.subs, subPos: promoSubPos, silentOnFail: true, onProg: prog, bitrate: 4000000, lead: .5, segGap: .18, sceneGap: .45 }); })
        .then(function (out) { resultUI(el, head, out, 'brio-pub-' + (state.cut === 'short' ? '30s' : 'complete') + (vert ? '-vertical' : ''), vert, idle); })
        .catch(function () { el.innerHTML = head + '<div class="bm-note">La création de la vidéo a échoué (réseau ou navigateur). Réessaie en gardant l’onglet ouvert et au premier plan.</div><button class="bm-btn" type="button">↻ Réessayer</button>'; el.querySelector('.bm-btn').addEventListener('click', idle); });
    }
    idle();
  }

  window.BrioVideo = { supported: supported, record: record, lessonCard: lessonCard, promoCard: promoCard, lessonScenes: lessonScenes, promoScenes: promoScenes,
    drawLesson: drawLesson, drawPromo: drawPromo, promoSubPos: promoSubPos, parseGraph: parseGraph, compile: compile, splitSentences: splitSentences };
})();
