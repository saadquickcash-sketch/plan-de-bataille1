/* =========================================================================
   Brio — ENREGISTREMENT DES SÉANCES (salle vocale) + RELECTURE
   • mixe le son de tout le monde (micro + voix reçues) et compose l'image :
     écran / caméra partagés, sinon une « scène » avec les participants (qui parle).
   • enregistré dans Firestore par morceaux (< 1 Mo) pendant la séance : rien n'est
     perdu si la connexion coupe. Gratuit (offre Spark).
   Firestore : classes/{code}/recs/{rid} (infos) · recs/{rid}/c/{i} (morceaux)
========================================================================= */
(function () {
  'use strict';
  if (window.BrioRec) return;
  var R = null, MAX_MIN = 90, PART = 800 * 1024;
  function db() { return firebase.firestore(); }
  function recs(code) { return db().collection('classes').doc(code).collection('recs'); }
  function pbPend(u){ if(!u||u.emailVerified) return false; var p=u.providerData||[]; return !p.length ? false : p.every(function(x){ return x && x.providerId==='password'; }); }
  function user() { try { var u = firebase.auth().currentUser; return u && !pbPend(u) ? u : null; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* qualité de l'enregistrement : HD 1080p (ordinateur puissant) ou 720p ; VP9 = texte d'écran net à débit réduit */
  function strong() { try { return !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) && (navigator.hardwareConcurrency || 2) >= 4; } catch (e) { return false; } }
  /* 1080p VP9 ≈ 11 Mo/min (net pour un écran partagé : texte, plateau, code) ; 720p ≈ 7 Mo/min */
  var QR = { hd: { w: 1920, h: 1080, fps: 20, vbr: 1500000, abr: 96000 }, sd: { w: 1280, h: 720, fps: 15, vbr: 900000, abr: 96000 } };
  function pickMime(audioOnly, hd) {
    var L = audioOnly ? ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'] : hd ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm'] : ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm'];
    for (var i = 0; i < L.length; i++) { try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(L[i])) return L[i]; } catch (e) {} } return '';
  }
  function toField(u8) { try { if (firebase.firestore.Blob && firebase.firestore.Blob.fromUint8Array) return { d: firebase.firestore.Blob.fromUint8Array(u8) }; } catch (e) {}
    var s = '', CH = 0x8000; for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return { b64: btoa(s) }; }
  function fromField(d) { if (d.d && d.d.toUint8Array) return d.d.toUint8Array(); if (d.b64) { var s = atob(d.b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; } return new Uint8Array(0); }
  function hue(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }

  /* ---------- la scène dessinée (quand personne ne partage d'image) ---------- */
  function drawSlate(cx, W, H, st, title, el) {
    var g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#5b4bd8'); g.addColorStop(1, '#1f1a4d'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.fillStyle = 'rgba(255,255,255,.85)'; cx.font = 'bold 30px Arial'; cx.textAlign = 'left'; cx.fillText(title, 40, 66);
    cx.font = '18px Arial'; cx.fillStyle = 'rgba(255,255,255,.65)'; cx.fillText(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), 40, 96);
    var ppl = [{ name: (st.me && st.me.name) || 'Moi', uid: st.me && st.me.uid, talk: st.talk }].concat(st.people || []), n = ppl.length, cols = Math.min(4, n), rows = Math.ceil(n / cols), cw = (W - 80) / cols, ch = Math.min(170, (H - 190) / rows);
    ppl.forEach(function (p, i) { var c = i % cols, r = Math.floor(i / cols), x = 40 + c * cw + cw / 2, y = 150 + r * ch + ch / 2 - 10, rad = Math.min(52, ch / 2 - 22);
      if (p.talk) { cx.beginPath(); cx.arc(x, y, rad + 9, 0, 7); cx.fillStyle = 'rgba(134,227,173,.55)'; cx.fill(); }
      cx.beginPath(); cx.arc(x, y, rad, 0, 7); cx.fillStyle = 'hsl(' + hue(p.uid || p.name) + ',55%,55%)'; cx.fill();
      cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.font = 'bold ' + Math.round(rad * .9) + 'px Arial'; cx.fillText(String(p.name || '?').charAt(0).toUpperCase(), x, y + rad * .32);
      cx.font = '17px Arial'; cx.fillText(String(p.name || '').slice(0, 18) + (p.hand ? ' ✋' : ''), x, y + rad + 26); });
  }
  function frame(R) {
    var cx = R.cx, W = R.cv.width, H = R.cv.height, st = window.BrioSalle ? BrioSalle.state() : {}, vids = window.BrioSalle ? BrioSalle.videos() : [];
    vids.sort(function (a, b) { return (a.kind === 'screen' ? 0 : 1) - (b.kind === 'screen' ? 0 : 1); });
    /* un <video> caché par piste, pour pouvoir la dessiner */
    var keep = {}; vids.forEach(function (v) { keep[v.key] = 1; var e = R.els[v.key]; if (!e || e._t !== v.track) { e = R.els[v.key] = document.createElement('video'); e.muted = true; e.playsInline = true; e._t = v.track; e.srcObject = new MediaStream([v.track]); e.play().catch(function () {}); } });
    Object.keys(R.els).forEach(function (k) { if (!keep[k]) { try { R.els[k].srcObject = null; } catch (e) {} delete R.els[k]; } });
    var main = vids[0] && R.els[vids[0].key], U = W / 960;   /* textes à la même taille visuelle, quelle que soit la définition */
    cx.imageSmoothingEnabled = true; try { cx.imageSmoothingQuality = 'high'; } catch (e) {}
    if (main && main.videoWidth) { cx.fillStyle = '#0d0b16'; cx.fillRect(0, 0, W, H);
      /* l'écran partagé occupe toute l'image (pas d'agrandissement au-delà de sa taille réelle : pas de flou) */
      var k = Math.min(W / main.videoWidth, H / main.videoHeight); if (vids[0].kind === 'screen' && k > 1 && k < 1.15) k = 1; var w = Math.round(main.videoWidth * k), h = Math.round(main.videoHeight * k); cx.drawImage(main, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h);
      var pip = vids[1] && R.els[vids[1].key]; if (pip && pip.videoWidth) { var pw = Math.round(W * .22), ph = Math.round(pw * pip.videoHeight / pip.videoWidth), px = W - pw - 18 * U, py = H - ph - 18 * U;
        cx.save(); cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 14 * U; cx.fillStyle = '#000'; cx.fillRect(px, py, pw, ph); cx.restore(); cx.drawImage(pip, px, py, pw, ph); cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 2 * U; cx.strokeRect(px, py, pw, ph); }
      var lab = (vids[0].kind === 'screen' ? '🖥️ ' : '📷 ') + (vids[0].local ? (st.me && st.me.name) : vids[0].name) + ' · ' + R.title; cx.font = 'bold ' + Math.round(15 * U) + 'px Arial'; var lw = Math.min(W * .6, cx.measureText(lab).width + 24 * U);
      cx.fillStyle = 'rgba(0,0,0,.42)'; cx.fillRect(12 * U, 12 * U, lw, 28 * U); cx.fillStyle = '#fff'; cx.textAlign = 'left'; cx.fillText(lab, 24 * U, 31 * U, lw - 20 * U);
    } else { cx.save(); cx.scale(W / 960, H / 540); drawSlate(cx, 960, 540, st, R.title); cx.restore(); }
    var s = Math.floor((Date.now() - R.t0) / 1000); cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(W - 150 * U, 12 * U, 136 * U, 28 * U); cx.fillStyle = '#ff5b5b'; cx.beginPath(); cx.arc(W - 132 * U, 26 * U, 6 * U, 0, 7); cx.fill();
    cx.fillStyle = '#fff'; cx.font = 'bold ' + Math.round(15 * U) + 'px Arial'; cx.textAlign = 'left'; cx.fillText('REC ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), W - 118 * U, 31 * U);
    /* chapitres automatiques : début d'un partage */
    var key = vids.map(function (v) { return v.key; }).join('|'); if (key !== R.lastKey) { if (vids.length && (!R.lastKey || key.indexOf(R.lastKey) !== 0)) R.marks.push({ t: s, l: (vids[0].kind === 'screen' ? '🖥️ Écran de ' : '📷 Caméra de ') + (vids[0].local ? (st.me && st.me.name) : vids[0].name) }); R.lastKey = key; }
  }
  function ticker(ms, fn) {
    try { var src = 'var t=setInterval(function(){postMessage(0)},' + ms + ');onmessage=function(){clearInterval(t)}', url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(url);
      w.onmessage = function () { try { fn(); } catch (e) {} }; return { w: w, url: url }; } catch (e) { return { i: setInterval(fn, ms) }; } }
  function stopTick(t) { if (!t) return; try { if (t.w) { t.w.postMessage(0); t.w.terminate(); URL.revokeObjectURL(t.url); } if (t.i) clearInterval(t.i); if (typeof t === 'number') clearInterval(t); } catch (e) {} }
  /* ---------- envoi des morceaux pendant la séance ---------- */
  function pump(R) {
    if (R.busy) return; var size = R.queue.reduce(function (a, b) { return a + b.size; }, 0); if (!size || (size < PART && !R.stopping)) return;
    R.busy = true; var parts = R.queue.splice(0, R.queue.length), b = new Blob(parts, { type: R.mime });
    b.arrayBuffer().then(function (ab) { var u8 = new Uint8Array(ab), jobs = [];
      for (var o = 0; o < u8.length; o += PART) { var i = R.n++; jobs.push(recs(R.code).doc(R.rid).collection('c').doc(String(i).padStart(4, '0')).set(Object.assign({ i: i }, toField(u8.subarray(o, o + PART))))); }
      R.size += u8.length; return Promise.all(jobs); })
      .then(function () { return recs(R.code).doc(R.rid).set({ n: R.n, size: R.size, dur: Math.round((Date.now() - R.t0) / 1000), marks: R.marks.slice(0, 60) }, { merge: true }); })
      .catch(function (e) { R.err = e; try { console.warn('[Brio] envoi enregistrement', e); } catch (x) {} })
      .then(function () { R.busy = false; if (R.queue.length && (R.stopping || R.queue.reduce(function (a, b) { return a + b.size; }, 0) >= PART)) pump(R); else if (R.stopping && R.onDone && !R.queue.length) { var f = R.onDone; R.onDone = null; f(); } });
  }
  var API = {
    supported: function () { return !!window.MediaRecorder && !!(window.AudioContext || window.webkitAudioContext) && !!pickMime(true); },
    active: function () { return !!R; }, elapsed: function () { return R ? Math.floor((Date.now() - R.t0) / 1000) : 0; }, info: function () { return R ? { code: R.code, rid: R.rid, audioOnly: R.audioOnly, err: R.err } : null; },
    start: function (code, title, opt) {
      opt = opt || {}; if (R) return Promise.reject({ code: 'deja' }); var u = user(); if (!u || !window.BrioSalle || !BrioSalle.active()) return Promise.reject({ code: 'salle' });
      var audioOnly = !!opt.audioOnly, hd = opt.q ? opt.q === 'hd' : strong(), Q = QR[hd ? 'hd' : 'sd'], mime = pickMime(audioOnly, hd); if (!mime) return Promise.reject({ code: 'support' });
      var AC = window.AudioContext || window.webkitAudioContext, ac; try { ac = new AC({ sampleRate: 48000 }); } catch (e) { ac = new AC(); } var dest = ac.createMediaStreamDestination(); try { ac.resume(); } catch (e) {}
      /* mixage « régie » : toutes les voix passent par un compresseur + limiteur → même volume pour chacun, jamais de saturation */
      var bus = ac.createGain(), cmp = ac.createDynamicsCompressor(), mk = ac.createGain(), lmt = ac.createDynamicsCompressor();
      cmp.threshold.value = -24; cmp.knee.value = 10; cmp.ratio.value = 3; cmp.attack.value = 0.005; cmp.release.value = 0.25; mk.gain.value = 1.5;
      lmt.threshold.value = -1.5; lmt.knee.value = 0; lmt.ratio.value = 20; lmt.attack.value = 0.001; lmt.release.value = 0.1;
      bus.connect(cmp); cmp.connect(mk); mk.connect(lmt); lmt.connect(dest);
      var rid = 'r' + Date.now().toString(36), me = BrioSalle.state().me || {};
      R = { code: code, rid: rid, title: String(title || 'Séance').slice(0, 80), audioOnly: audioOnly, mime: mime, ac: ac, dest: dest, srcs: {}, els: {}, queue: [], n: 0, size: 0, t0: Date.now(), marks: [], lastKey: '' };
      var add = function (k, st) { if (!st || R.srcs[k] || !st.getAudioTracks().length) return; try { var s = ac.createMediaStreamSource(st); s.connect(bus); R.srcs[k] = s; } catch (e) {} };
      var sync = function () { if (!R) return; var m = BrioSalle.media(); if (!m) return; if (m.local) add('me', m.local); Object.keys(m.remotes).forEach(function (k) { add(k, m.remotes[k]); }); };
      sync(); R.off = BrioSalle.on(function (st) { if (!R) return; if (!st.active) { API.stop(); return; } sync(); });
      var tracks = dest.stream.getAudioTracks();
      if (!audioOnly) { R.cv = document.createElement('canvas'); R.cv.width = Q.w; R.cv.height = Q.h; R.cx = R.cv.getContext('2d', { alpha: false }) || R.cv.getContext('2d'); frame(R);
        /* horloge dans un « worker » : quand le prof passe sur un autre onglet (lichess, diaporama…), l'image continue à 100 % (les minuteries d'un onglet caché sont bridées à 1 image/s) */
        R.tm = ticker(Math.round(1000 / Q.fps), function () { if (R) frame(R); }); tracks = R.cv.captureStream(Q.fps).getVideoTracks().concat(tracks); }
      var mr = R.mr = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: Q.vbr, audioBitsPerSecond: Q.abr });
      mr.ondataavailable = function (e) { if (e.data && e.data.size && R) { R.queue.push(e.data); pump(R); } };
      R.cap = setTimeout(function () { API.stop(); }, MAX_MIN * 60000);
      return recs(code).doc(rid).set({ title: R.title, by: u.uid, byName: me.name || '', room: BrioSalle.room() || 'salle', t0: R.t0, status: 'rec', mime: mime.split(';')[0], audio: audioOnly, q: audioOnly ? 'audio' : (hd ? '1080p' : '720p'), n: 0, size: 0, dur: 0, marks: [] })
        .then(function () { mr.start(4000); BrioSalle.setRec(true); return rid; })
        .catch(function (e) { var r = R; R = null; try { stopTick(r.tm); r.off(); ac.close(); } catch (x) {} throw e; });
    },
    stop: function () {
      if (!R || R.stopping) return Promise.resolve(null); var r = R; r.stopping = true; stopTick(r.tm); clearTimeout(r.cap); try { r.off && r.off(); } catch (e) {}
      try { if (window.BrioSalle && BrioSalle.active()) BrioSalle.setRec(false); } catch (e) {}
      return new Promise(function (res) {
        r.onDone = function () { var dur = Math.round((Date.now() - r.t0) / 1000);
          recs(r.code).doc(r.rid).set({ status: 'ok', n: r.n, size: r.size, dur: dur, marks: r.marks.slice(0, 60) }, { merge: true }).catch(function () {}).then(function () {
            try { r.ac.close(); } catch (e) {} Object.keys(r.els).forEach(function (k) { try { r.els[k].srcObject = null; } catch (e) {} }); R = null; var out = { rid: r.rid, dur: dur, size: r.size, code: r.code, title: r.title }; try { if (API.onStop) API.onStop(out); } catch (e) {} res(out); }); };
        try { r.mr.onstop = function () { pump(r); if (!r.busy && !r.queue.length && r.onDone) { var f = r.onDone; r.onDone = null; f(); } }; r.mr.stop(); } catch (e) { pump(r); }
      });
    },
    list: function (code, fn, err) { return recs(code).orderBy('t0', 'desc').limit(40).onSnapshot(function (s) { var a = []; s.forEach(function (x) { var d = x.data(); d.id = x.id; a.push(d); }); fn(a); }, err); },
    load: function (code, rid, onProg) {
      return recs(code).doc(rid).get().then(function (x) { var m = x.exists ? x.data() : null; if (!m) throw { code: 'absent' };
        return recs(code).doc(rid).collection('c').orderBy('i').get().then(function (s) { var parts = []; s.forEach(function (d) { parts.push(fromField(d.data())); if (onProg) onProg(parts.length, m.n || s.size); });
          return { blob: new Blob(parts, { type: m.mime || 'video/webm' }), meta: m }; }); });
    },
    del: function (code, rid) { return recs(code).doc(rid).collection('c').get().then(function (s) { var ps = []; s.forEach(function (d) { ps.push(d.ref ? d.ref.delete() : recs(code).doc(rid).collection('c').doc(d.id).delete()); }); return Promise.all(ps); }).then(function () { return recs(code).doc(rid).delete(); }); },
    /* lecteur : la durée des fichiers enregistrés par le navigateur est inconnue → on la calcule pour que la barre de lecture marche */
    player: function (box, blob, meta) {
      var url = URL.createObjectURL(blob), audio = /^audio/.test(blob.type), el = document.createElement(audio ? 'audio' : 'video');
      el.controls = true; el.playsInline = true; el.preload = 'metadata'; el.src = url; el.className = 'bcl-recv';
      el.addEventListener('loadedmetadata', function fix() { if (!isFinite(el.duration)) { el.currentTime = 1e101; el.addEventListener('timeupdate', function once() { el.removeEventListener('timeupdate', once); el.currentTime = 0; }); } });
      box.appendChild(el); return el;
    }
  };
  window.BrioRec = API;
})();
