/* =========================================================================
   Brio — SALLE VOCALE DE CLASSE (appel audio de groupe, WebRTC)
   • audio pair-à-pair (maillage), jusqu'à 8 personnes : la voix ne passe par
     aucun serveur Brio ; chiffrée de bout en bout par WebRTC (DTLS-SRTP).
   • signalisation par Firestore, SANS « trickle ICE » : une seule écriture
     pour l'offre et une pour la réponse par paire (peu de lectures/écritures).
   • serveurs STUN/TURN fournis par /api/turn (TURN Cloudflare si configuré :
     indispensable sur 4G/5G et réseaux d'école).
   • micro, main levée, indicateur « parle », écoute seule si pas de micro,
     le professeur peut couper un micro, tout couper, fermer la salle.
   Firestore : classes/{code}/salle/{uid} · classes/{code}/sig/{de__vers}
========================================================================= */
(function () {
  'use strict';
  if (window.BrioSalle) return;
  var MAX = 8, BEAT = 25000, STALE = 150000, GATHER = 6000, SKEW = 900000;
  var S = null, subs = [];
  function db() { return firebase.firestore(); }
  function room(code) { return db().collection('classes').doc(code); }
  /* deux salles par classe : « salle » (classe, avec le prof) et « etude » (élèves seulement) */
  function pcol(code, rm) { return room(code).collection(rm === 'etude' ? 'etude' : 'salle'); }
  function gcol(code, rm) { return room(code).collection(rm === 'etude' ? 'etudesig' : 'sig'); }
  /* « encore là ? » sans se fier à l'horloge des appareils (téléphone et PC peuvent être
     décalés de plusieurs minutes, voire d'une heure) : on regarde si le battement change. */
  function Fresh() { var seen = {}, first = true;
    return function (snap) { var now = Date.now(), out = [];
      snap.forEach(function (x) { var d = x.data(), k = x.id, m = seen[k];
        if (!m) m = seen[k] = { t: d.t, at: first ? (Math.abs(now - (d.t || 0)) < SKEW ? now - Math.max(0, now - (d.t || 0)) : 0) : now };
        else if (m.t !== d.t) { m.t = d.t; m.at = now; }
        if (m.at && now - m.at < STALE) { d.uid = k; out.push(d); } });
      first = false; return out; }; }
  function rid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function emit() { var st = API.state(); subs.forEach(function (f) { try { f(st); } catch (e) {} }); }
  function log() { try { if (window.__brioSalleDebug) console.log.apply(console, ['[Salle]'].concat([].slice.call(arguments))); } catch (e) {} }

  async function iceServers() {
    var fall = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }], turn: false };
    try {
      var u = firebase.auth().currentUser; if (!u) return fall; var tok = await u.getIdToken();
      var ctl = typeof AbortController === 'function' ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
      var r = await fetch('/api/turn', { method: 'POST', headers: { Authorization: 'Bearer ' + tok }, signal: ctl ? ctl.signal : undefined }); clearTimeout(tm);
      if (!r.ok) return fall; var j = await r.json(); return j && j.iceServers && j.iceServers.length ? j : fall;
    } catch (e) { return fall; }
  }
  /* pas de « trickle » : on attend les candidats, et surtout le candidat RELAIS (4G/5G) */
  function gathered(pc) {
    return new Promise(function (res) {
      if (pc.iceGatheringState === 'complete') return res();
      var done = false, relay = false, srflx = false, fin = function () { if (!done) { done = true; clearTimeout(t); clearTimeout(t2); res(); } };
      var t = setTimeout(fin, GATHER), t2 = null;
      pc.addEventListener('icecandidate', function (e) { var c = e.candidate && e.candidate.candidate || '';
        if (/ typ relay /.test(c) && !relay) { relay = true; clearTimeout(t2); t2 = setTimeout(fin, 400); }
        else if (/ typ srflx /.test(c) && !srflx && !(S && S.ice && S.ice.turn)) { srflx = true; t2 = setTimeout(fin, 900); } });
      pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') fin(); });
    });
  }

  /* ---------- niveau sonore (indicateur « parle ») ---------- */
  function meter(stream, key) {
    try {
      if (!S.ac) { var AC = window.AudioContext || window.webkitAudioContext; S.ac = new AC(); }
      if (S.ac.state === 'suspended') S.ac.resume().catch(function () {});
      var src = S.ac.createMediaStreamSource(stream), an = S.ac.createAnalyser(); an.fftSize = 512; src.connect(an);
      S.meters[key] = { an: an, src: src, buf: new Uint8Array(an.fftSize), lvl: 0 };
    } catch (e) {}
  }
  function readMeters() {
    if (!S) return; var ch = false;
    Object.keys(S.meters).forEach(function (k) { var m = S.meters[k]; try { m.an.getByteTimeDomainData(m.buf); var s = 0; for (var i = 0; i < m.buf.length; i++) { var v = (m.buf[i] - 128) / 128; s += v * v; } var rms = Math.sqrt(s / m.buf.length), on = rms > 0.035;
      if (k === S.me.uid && !S.mic) on = false; if (on !== m.on) { m.on = on; ch = true; } } catch (e) {} });
    if (ch) emit();
    duck();
  }
  function duck() {
    if (!S || S.rm === 'etude' || S.me.prof) return; var now = Date.now(), pu = null;
    Object.keys(S.people || {}).forEach(function (u) { if (S.people[u].prof) pu = u; });
    var m = pu && S.meters[pu]; if (m && m.on && S.people[pu].mic !== false) S.profUntil = now + 900;
    var talking = (S.profUntil || 0) > now;
    Object.keys(S.peers).forEach(function (u) { var a = S.peers[u].audio; if (!a) return; var want = talking && u !== pu ? 0.45 : 1;
      try { if (Math.abs(a.volume - want) > 0.02) a.volume = Math.max(0, Math.min(1, a.volume + (want - a.volume) * (want < a.volume ? 0.6 : 0.25))); } catch (e) {} });
  }
  /* micro traité : si son moteur audio s'endort (page en veille sur certains téléphones), on repasse au micro brut */
  function procWatch() {
    if (!S || !S.proc) return; var c = S.proc.ctx;
    if (c.state === 'running') { S.procBad = 0; return; }
    try { c.resume().catch(function () {}); } catch (e) {}
    if (++S.procBad >= 3) useRaw('veille');
  }
  function useRaw(why) {
    if (!S || !S.proc) return; var raw = S.raw, tr = raw.getAudioTracks()[0]; log('micro brut', why);
    raw.getAudioTracks().forEach(function (t) { t.enabled = S.mic; });
    Object.keys(S.peers).forEach(function (u) { try { S.peers[u].pc.getSenders().forEach(function (sd) { if (sd.track && sd.track.kind === 'audio') sd.replaceTrack(tr).catch(function () {}); }); } catch (e) {} });
    try { S.proc.close(); } catch (e) {} S.proc = null; S.stream = raw;
    try { if (S.meters[S.me.uid]) { S.meters[S.me.uid].src.disconnect(); delete S.meters[S.me.uid]; } meter(raw, S.me.uid); } catch (e) {}
    emit();
  }

  /* ---------- pairs ---------- */
  function playAll() { if (!S) return; var any = false;
    Object.keys(S.peers).forEach(function (u) { var a = S.peers[u].audio; if (a && a.srcObject) { any = true; var pr = a.play(); if (pr && pr.catch) pr.then(function () { if (S && S.blocked) { S.blocked = false; emit(); } }).catch(function () { if (S && !S.blocked) { S.blocked = true; emit(); } }); } });
    try { if (S.ac && S.ac.state === 'suspended') S.ac.resume(); } catch (e) {} return any; }
  function unlock() { playAll(); try { if (S && S.proc && S.proc.ctx.state === 'suspended') S.proc.ctx.resume(); } catch (e) {} }
  function closePeer(uid) {
    var p = S && S.peers[uid]; if (!p) return;
    try { p.pc.close(); } catch (e) {} try { if (p.audio) { p.audio.srcObject = null; p.audio.remove(); } } catch (e) {}
    try { if (S.meters[uid]) { S.meters[uid].src.disconnect(); delete S.meters[uid]; } } catch (e) {}
    delete S.peers[uid];
  }

  /* ===================== QUALITÉ IMAGE & SON =====================
     • Son : micro 48 kHz avec annulation d'écho / réduction de bruit / gain auto, Opus « voix HD »
       (jusqu'à 64 kb/s, correction d'erreurs FEC contre les coupures, pas de silence tronqué), priorité réseau haute.
     • Image : caméra HD 720p 30 i/s, feuille/tableau en 1080p net (priorité à la netteté du texte),
       débit réparti entre les participants et ADAPTÉ au réseau toutes les 4 s (si ça coupe : on baisse ; si ça va : on remonte).
     • Mode « Économie » pour les connexions faibles (données mobiles).
     v210 : micro traité (passe-haut, RÉDUCTION DE BRUIT IA RNNoise, compresseur, limiteur — brio-audio.js),
       audio redondant RED contre les pertes de paquets, tampon anti-saccades adaptatif,
       VOIX DU PROF PRIORITAIRE (les autres voix baissent quand il parle, sa liaison passe en premier),
       écran / tableau / image en VP9 net, image partagée en 1080p. */
  var QK = 'brio_salle_q';
  var QP = { hd: { cam: { w: 1280, h: 720, fps: 30 }, camBr: 1500000, shareBr: 4000000, shareFps: 24, budget: 6000000, audio: 64000 },
             eco: { cam: { w: 640, h: 360, fps: 20 }, camBr: 350000, shareBr: 800000, shareFps: 10, budget: 1000000, audio: 32000 } };
  function qMode() { try { return localStorage.getItem(QK) === 'eco' ? 'eco' : 'hd'; } catch (e) { return 'hd'; } }
  function qProf() { return QP[qMode()]; }
  function tuneSdp(sdp, kbps) {
    try {
      var m = /a=rtpmap:(\d+) opus\/48000/i.exec(sdp); if (!m) return sdp; var pt = m[1];
      var want = { minptime: '10', useinbandfec: '1', usedtx: '0', stereo: '0', 'sprop-stereo': '0', maxaveragebitrate: String((kbps || 64) * 1000), maxplaybackrate: '48000' };
      var re = new RegExp('a=fmtp:' + pt + ' ([^\\r\\n]*)');
      if (re.test(sdp)) return sdp.replace(re, function (_, params) { var o = {}; params.split(';').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); });
        Object.keys(want).forEach(function (k) { o[k] = want[k]; }); return 'a=fmtp:' + pt + ' ' + Object.keys(o).map(function (k) { return k + '=' + o[k]; }).join(';'); });
      return sdp.replace(new RegExp('(a=rtpmap:' + pt + ' opus\\/48000[^\\r\\n]*)'), '$1\r\na=fmtp:' + pt + ' ' + Object.keys(want).map(function (k) { return k + '=' + want[k]; }).join(';'));
    } catch (e) { return sdp; }
  }
  /* préférences de codecs, AVANT chaque offre / réponse :
     • son : RED (chaque paquet porte aussi le précédent → une perte ne s'entend plus) en qualité HD, si le navigateur le sait ;
     • écran / tableau (canal vidéo 0) : VP9, bien plus net sur du texte à débit égal. Le reste de la liste est gardé : jamais d'échec de négociation. */
  function caps(kind) { try { var c = RTCRtpReceiver.getCapabilities && RTCRtpReceiver.getCapabilities(kind); return c && c.codecs ? c.codecs : null; } catch (e) { return null; } }
  function order(list, re) { var a = list.filter(function (c) { return re.test(c.mimeType); }); return a.length ? a.concat(list.filter(function (c) { return !re.test(c.mimeType); })) : null; }
  function prefCodecs(pc) {
    try { var ts = pc.getTransceivers(), ac = caps('audio'), vc = caps('video'), many = S && Object.keys(S.people || {}).length > 5;
      ts.forEach(function (t) { if (!t.setCodecPreferences || !t.receiver || !t.receiver.track) return; var k = t.receiver.track.kind;
        if (k === 'audio' && ac) { var o = (qMode() === 'hd' && !many) ? order(ac, /\/red$/i) : null; if (o) t.setCodecPreferences(o); } });
      var v0 = vtx(pc)[0]; if (v0 && v0.setCodecPreferences && vc && qMode() === 'hd') { var o2 = order(vc.filter(function (c) { return !/\/vp9$/i.test(c.mimeType) || !c.sdpFmtpLine || /profile-id=0/.test(c.sdpFmtpLine); }), /\/vp9$/i); if (o2) v0.setCodecPreferences(o2); }
    } catch (e) { log('codecs', e); }
  }
  async function setLocal(pc, desc) {
    try { await pc.setLocalDescription({ type: desc.type, sdp: tuneSdp(desc.sdp, qProf().audio / 1000) }); }
    catch (e) { await pc.setLocalDescription(desc); }   // navigateur strict : description d'origine
  }
  function audioPrio(p) {
    try { p.pc.getSenders().forEach(function (sd) { if (!sd.track || sd.track.kind !== 'audio') return; var pr = sd.getParameters(); if (!pr.encodings || !pr.encodings.length) pr.encodings = [{}];
      pr.encodings[0].maxBitrate = Math.round(qProf().audio * (qMode() === 'hd' ? 2.2 : 1)); pr.encodings[0].priority = 'high'; pr.encodings[0].networkPriority = 'high'; sd.setParameters(pr).catch(function () {}); }); } catch (e) {}
  }
  /* débit vidéo d'une liaison selon le mode, le nombre de participants et la santé du réseau (p.lvl 0..2) */
  function videoParams(p, i) {
    var q = qProf(), n = Math.max(1, Object.keys(S.peers).length), per = q.budget / n, lvl = p.lvl || 0;
    /* priorité au professeur : un élève envoie davantage vers le prof que vers ses camarades */
    var toProf = !!(S.people[p.uid] && S.people[p.uid].prof), w = S.me.prof ? 1 : toProf ? 1.4 : 0.8;
    var br = Math.min(i === 0 ? q.shareBr : q.camBr, Math.max(i === 0 ? 600000 : 150000, per * (i === 0 ? 1.6 : 1) * w)) * (lvl === 2 ? 0.35 : lvl === 1 ? 0.6 : 1);
    /* réseau très faible entre deux élèves : on suspend la caméra pour sauver le son */
    var active = !(i === 1 && lvl === 2 && !S.me.prof && !toProf);
    return { maxBitrate: Math.round(br), scale: i === 1 ? (lvl === 2 ? 2 : lvl === 1 ? 1.5 : 1) : 1, fps: i === 0 ? (lvl === 2 ? 8 : lvl === 1 ? 15 : q.shareFps) : (lvl === 2 ? 15 : q.cam.fps), active: active };
  }
  function tuneVideo(p) {
    vtx(p.pc).slice(0, 2).forEach(function (t, i) { var tr = S.share ? S.share[i] : null; if (!tr || !t.sender) return;
      try { var v = videoParams(p, i), pr = t.sender.getParameters(); if (!pr.encodings || !pr.encodings.length) pr.encodings = [{}];
        pr.encodings[0].maxBitrate = v.maxBitrate; pr.encodings[0].maxFramerate = v.fps; pr.encodings[0].active = v.active; pr.encodings[0].scaleResolutionDownBy = v.scale; pr.encodings[0].priority = i === 0 ? 'high' : 'medium';
        pr.degradationPreference = i === 0 ? 'maintain-resolution' : 'balanced'; t.sender.setParameters(pr).catch(function () {}); } catch (e) {} });
  }
  /* surveillance du réseau : pertes / débit disponible → niveau de la liaison */
  async function watchNet() {
    if (!S) return;
    for (var uid in S.peers) { var p = S.peers[uid]; if (p.conn !== 'ok') continue;
      try { var st = await p.pc.getStats(), loss = 0, n = 0, avail = 0, sent = 0, lim = '';
        st.forEach(function (x) {
          if (x.type === 'remote-inbound-rtp' && x.kind === 'video' && x.fractionLost != null) { loss += x.fractionLost; n++; }
          if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded' && x.availableOutgoingBitrate) avail = x.availableOutgoingBitrate;
          if (x.type === 'outbound-rtp' && x.kind === 'video') { sent += x.targetBitrate || 0; if (x.qualityLimitationReason && x.qualityLimitationReason !== 'none') lim = x.qualityLimitationReason; }
          if (x.type === 'inbound-rtp' && x.kind === 'audio') { var pl = (x.packetsLost || 0) - (p.aL || 0), pr0 = (x.packetsReceived || 0) - (p.aR || 0); p.aL = x.packetsLost || 0; p.aR = x.packetsReceived || 0; p.aLoss = pr0 + pl > 0 ? Math.max(0, pl) / (pr0 + pl) : 0; p.aJit = x.jitter || 0; } });
        /* son haché (pertes ou gigue) → on agrandit un peu le tampon de lecture ; réseau sain → latence minimale */
        var jt = (p.aLoss > 0.03 || p.aJit > 0.03) ? 160 : (p.aLoss > 0.01 || p.aJit > 0.015) ? 80 : null;
        if (jt !== p.jt) { p.jt = jt; try { p.pc.getReceivers().forEach(function (r) { if (r.track && r.track.kind === 'audio' && 'jitterBufferTarget' in r) r.jitterBufferTarget = jt; }); } catch (e) {} }
        var fl = n ? loss / n : 0, bad = fl > 0.08 || (avail && sent && avail < sent * 0.6) || lim === 'bandwidth', good = fl < 0.02 && lim !== 'bandwidth';
        var old = p.lvl || 0;
        if (bad) { p.good = 0; p.lvl = Math.min(2, old + 1); } else if (good) { p.good = (p.good || 0) + 1; if (p.good >= 3 && old > 0) { p.lvl = old - 1; p.good = 0; } }
        p.net = { loss: Math.round(fl * 100), kbps: avail ? Math.round(avail / 1000) : null, lvl: p.lvl || 0 };
        if ((p.lvl || 0) !== old) { tuneVideo(p); emit(); }
      } catch (e) {} }
  }
  function newPeer(uid, rsess, offerer) {
    closePeer(uid);
    var pc = new RTCPeerConnection({ iceServers: S.ice.iceServers, bundlePolicy: 'max-bundle' });
    var p = S.peers[uid] = { uid: uid, pc: pc, rsess: rsess, offerer: offerer, conn: 'connexion', since: Date.now() };
    if (S.stream) S.stream.getAudioTracks().forEach(function (t) { pc.addTrack(t, S.stream); });
    else pc.addTransceiver('audio', { direction: 'recvonly' });
    /* 2 canaux vidéo négociés dès le départ (0 = écran, 1 = caméra) : partager / arrêter
       ensuite sans renégocier (replaceTrack). Vides tant que personne ne partage. */
    if (offerer) { pc.addTransceiver('video', { direction: 'sendrecv' }); pc.addTransceiver('video', { direction: 'sendrecv' }); applyShare(p); prefCodecs(pc); }
    pc.ontrack = function (ev) {
      if (ev.track.kind === 'video') { var i = vtx(pc).indexOf(ev.transceiver); if (i < 0) i = (p.v || []).length; p.v = p.v || []; p.v[i] = ev.track;
        ev.track.onunmute = ev.track.onmute = ev.track.onended = function () { emit(); }; emit(); return; }
      var st = ev.streams && ev.streams[0] ? ev.streams[0] : new MediaStream([ev.track]);
      if (!p.audio) { p.audio = document.createElement('audio'); p.audio.autoplay = true; p.audio.setAttribute('playsinline', ''); p.audio.style.display = 'none'; document.body.appendChild(p.audio); }
      p.audio.srcObject = st; p.audio.muted = false; p.audio.volume = 1; playAll();
      meter(st, uid);
    };
    pc.onconnectionstatechange = function () {
      if (!S || S.peers[uid] !== p) return; var c = pc.connectionState;
      p.conn = c === 'connected' ? 'ok' : c === 'failed' ? 'echec' : c === 'disconnected' ? 'instable' : 'connexion';
      if (c === 'connected') { S.tries[uid] = 0; playAll(); audioPrio(p); retuneAll(); pc.getStats().then(function (r) { r.forEach(function (x) { if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded') { var lc = r.get(x.localCandidateId); if (lc && lc.candidateType === 'relay') { p.relay = true; emit(); } } }); }).catch(function () {}); }
      if (c === 'failed' && p.offerer && (S.tries[uid] || 0) < 3) { S.tries[uid] = (S.tries[uid] || 0) + 1; setTimeout(function () { if (S && S.peers[uid] === p) offer(uid, p.rsess); }, 1500 * S.tries[uid]); }
      emit();
    };
    return p;
  }
  function vtx(pc) { try { return pc.getTransceivers().filter(function (t) { return t.receiver && t.receiver.track && t.receiver.track.kind === 'video'; }); } catch (e) { return []; } }
  /* met (ou retire) mes partages écran / caméra sur une liaison */
  function applyShare(p, answering) {
    vtx(p.pc).slice(0, 2).forEach(function (t, i) {
      try { if (answering && t.direction !== 'sendrecv') t.direction = 'sendrecv'; } catch (e) {}
      var tr = S.share ? S.share[i] : null;
      try { t.sender.replaceTrack(tr || null).then(function () { if (tr && S) tuneVideo(p); }).catch(function () {}); } catch (e) {}
    });
  }
  function shareAll() { Object.keys(S.peers).forEach(function (u) { applyShare(S.peers[u]); }); }
  function retuneAll() { if (!S) return; Object.keys(S.peers).forEach(function (u) { var p = S.peers[u]; tuneVideo(p); audioPrio(p); }); }
  function imageTrack(file) {
    return new Promise(function (res, rej) { var im = new Image(); im.onload = function () {
      var cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; var cx = cv.getContext('2d');
      var draw = function () { cx.fillStyle = '#0d0b16'; cx.fillRect(0, 0, 1920, 1080); cx.imageSmoothingQuality = 'high'; var k = Math.min(1920 / im.width, 1080 / im.height), w = im.width * k, h = im.height * k; cx.drawImage(im, (1920 - w) / 2, (1080 - h) / 2, w, h); };
      draw(); var st = cv.captureStream(5), tr = st.getVideoTracks()[0]; try { tr.contentHint = 'detail'; } catch (e) {} var tm = setInterval(draw, 400); S.imgTimers = (S.imgTimers || []).concat(tm); tr.addEventListener('ended', function () { clearInterval(tm); }); res(tr); };
      im.onerror = rej; im.src = URL.createObjectURL(file); });
  }
  async function startShare(i, mode, file) {
    if (!S) return; var tr;
    var Q = qProf();
    if (i === 0 && mode === 'rear') { var rs = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: qMode() === 'eco' ? 1280 : 1920 }, height: { ideal: qMode() === 'eco' ? 720 : 1080 }, frameRate: { ideal: 15, max: 24 } }, audio: false }); tr = rs.getVideoTracks()[0]; try { tr.contentHint = 'text'; if (tr.contentHint !== 'text') tr.contentHint = 'detail'; } catch (e) {}
      try { var cap = tr.getCapabilities ? tr.getCapabilities() : {}; if (cap.focusMode && cap.focusMode.indexOf('continuous') >= 0) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {} }
    else if (i === 0 && mode === 'image') { tr = await imageTrack(file); }
    else if (i === 0) { if (!navigator.mediaDevices.getDisplayMedia) throw { code: 'ecran' }; var ds = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: Q.shareFps, max: 30 }, width: { ideal: 1920, max: 2560 }, height: { ideal: 1080, max: 1440 }, cursor: 'always' }, audio: false, selfBrowserSurface: 'exclude', surfaceSwitching: 'include' }); tr = ds.getVideoTracks()[0]; try { tr.contentHint = 'detail'; } catch (e) {} }   /* « detail » : netteté du texte ET mouvements fluides (échiquier, défilement) */
    else { var cs = await navigator.mediaDevices.getUserMedia({ video: { facingMode: S.facing || 'user', width: { ideal: Q.cam.w }, height: { ideal: Q.cam.h }, frameRate: { ideal: Q.cam.fps, max: 30 }, aspectRatio: { ideal: 16 / 9 } }, audio: false }); tr = cs.getVideoTracks()[0]; try { tr.contentHint = 'motion'; } catch (e) {} }
    if (!S) { tr.stop(); return; }
    if (S.share[i]) try { S.share[i].stop(); } catch (e) {}
    S.share[i] = tr; if (i === 0) S.shareKind = mode || 'screen'; tr.onended = function () { if (S && S.share[i] === tr) stopShare(i); };
    shareAll(); var d = {}; d[i === 0 ? 'screen' : 'cam'] = true; if (i === 0) d.sk = mode || 'screen'; pcol(S.code, S.rm).doc(S.me.uid).set(d, { merge: true }).catch(function () {}); emit();
  }
  function stopShare(i) {
    if (!S || !S.share[i]) return; try { S.share[i].stop(); } catch (e) {} S.share[i] = null; shareAll();
    var d = {}; d[i === 0 ? 'screen' : 'cam'] = false; pcol(S.code, S.rm).doc(S.me.uid).set(d, { merge: true }).catch(function () {}); emit();
  }
  async function offer(uid, rsess) {
    var p = newPeer(uid, rsess, true), pc = p.pc;
    try {
      await setLocal(pc, await pc.createOffer()); await gathered(pc);
      if (!S || S.peers[uid] !== p) return;
      await gcol(S.code, S.rm).doc(S.me.uid + '__' + uid).set({ from: S.me.uid, to: uid, fs: S.sess, ts: rsess, type: 'offer', sdp: pc.localDescription.sdp, t: Date.now() });
      log('offre →', uid);
    } catch (e) { log('offre échouée', e); p.conn = 'echec'; emit(); }
  }
  async function onSignal(d) {
    if (!S || d.to !== S.me.uid || d.ts !== S.sess) return;
    var uid = d.from, p = S.peers[uid];
    if (d.type === 'offer') {
      if (p && p.rsess === d.fs && p.gotOffer === d.t) return;
      p = newPeer(uid, d.fs, false); p.gotOffer = d.t; var pc = p.pc;
      try {
        await pc.setRemoteDescription({ type: 'offer', sdp: d.sdp });
        applyShare(p, true); prefCodecs(pc);
        await setLocal(pc, await pc.createAnswer()); await gathered(pc);
        if (!S || S.peers[uid] !== p) return;
        await gcol(S.code, S.rm).doc(S.me.uid + '__' + uid).set({ from: S.me.uid, to: uid, fs: S.sess, ts: d.fs, type: 'answer', sdp: pc.localDescription.sdp, t: Date.now() });
        log('réponse →', uid);
      } catch (e) { log('réponse échouée', e); p.conn = 'echec'; emit(); }
    } else if (d.type === 'answer') {
      if (!p || !p.offerer || p.rsess !== d.fs || p.pc.signalingState !== 'have-local-offer') return;
      try { await p.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); log('connecté à', uid); } catch (e) { log('answer KO', e); }
    }
  }
  function onRoom(snap) {
    if (!S) return; var now = Date.now(), seen = {}, mine = null, fresh = S.fresh(snap);
    snap.forEach(function (x) { if (x.id === S.me.uid) { mine = x.data(); } });
    fresh.forEach(function (d) { if (d.uid !== S.me.uid) seen[d.uid] = d; });
    /* présent mais battement pas encore vu (horloge décalée) : on garde une liaison établie ou toute récente */
    snap.forEach(function (x) { var p = S.peers[x.id]; if (x.id !== S.me.uid && !seen[x.id] && p && (p.conn === 'ok' || now - p.since < 60000)) { var d = x.data(); d.uid = x.id; seen[x.id] = d; } });
    if (!mine && now - S.joinedAt > 4000) { API.leave(true); toast('La salle a été fermée par le professeur.'); return; }
    if (mine) { if (mine.st && mine.st.toMillis && mine.t) S.skew = mine.t - mine.st.toMillis();
      if (S.muteSeen == null) S.muteSeen = mine.mute || 0;
      else if (mine.mute && mine.mute !== S.muteSeen) { S.muteSeen = mine.mute; if (S.mic) { setMic(false); toast('🔇 Ton professeur a coupé ton micro.'); } } }
    /* un nouveau venu : on « bat » tout de suite pour qu'il nous voie sans attendre (horloges décalées) */
    if (Object.keys(seen).some(function (u) { return !S.people[u]; }) && !S.kick) { S.kick = setTimeout(function () { if (S) { S.kick = null; beat(); } }, 600); }
    S.people = seen;
    Object.keys(seen).forEach(function (uid) { var d = seen[uid], p = S.peers[uid];
      if (p && p.rsess === d.sess) return;
      if (S.me.uid < uid) offer(uid, d.sess);           /* le plus petit identifiant appelle ; l'autre attend l'offre */
      else if (p && p.rsess !== d.sess) closePeer(uid); });
    Object.keys(S.peers).forEach(function (uid) { if (!seen[uid]) closePeer(uid); });
    emit();
  }
  function toast(t) { if (!t) return; var T = document.getElementById('toast'); if (!T) return; T.textContent = t; T.classList.add('on'); clearTimeout(window.__bslT); window.__bslT = setTimeout(function () { T.classList.remove('on'); }, 3500); }
  function setMic(on) {
    if (!S) return; if (!S.stream) on = false; S.mic = !!on;
    if (S.stream) S.stream.getAudioTracks().forEach(function (t) { t.enabled = S.mic; });
    if (S.raw && S.raw !== S.stream) S.raw.getAudioTracks().forEach(function (t) { t.enabled = S.mic; });
    pcol(S.code, S.rm).doc(S.me.uid).set({ mic: S.mic }, { merge: true }).catch(function () {}); emit();
  }
  function sts() { try { return firebase.firestore.FieldValue.serverTimestamp(); } catch (e) { return null; } }
  function beat() { if (!S) return; var d = { t: Date.now() }, st = sts(); if (st) d.st = st; pcol(S.code, S.rm).doc(S.me.uid).set(d, { merge: true }).catch(function () {}); }

  var API = {
    on: function (f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; },
    active: function () { return !!S; }, code: function () { return S && S.code; }, room: function () { return S && S.rm; },
    supported: function () { return typeof RTCPeerConnection === 'function' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
    state: function () {
      if (!S) return { active: false };
      var people = Object.keys(S.people || {}).map(function (uid) { var d = S.people[uid], p = S.peers[uid], m = S.meters[uid];
        return { uid: uid, rec: !!d.rec, react: d.react || null, screen: !!d.screen, cam: !!d.cam, name: d.name || 'Élève', prof: !!d.prof, mic: d.mic !== false, hand: d.hand || 0, conn: p ? p.conn : 'connexion', relay: !!(p && p.relay), talk: !!(m && m.on && d.mic !== false) }; });
      return { active: true, room: S.rm, rec: !!S.rec, myShareKind: S.shareKind || '', myScreen: !!S.share[0], myCam: !!S.share[1], canScreen: !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia), skew: S.skew != null ? Math.round(S.skew / 1000) : null, code: S.code, me: S.me, mic: S.mic, hand: S.hand, listenOnly: !S.stream, turn: !!S.ice.turn, q: qMode(), dn: S.proc ? (S.proc.denoise ? 'on' : 'off') : (S.stream && window.BrioAudio && BrioAudio.canDenoise() ? 'na' : ''), weak: Object.keys(S.peers).some(function (u) { return (S.peers[u].lvl || 0) >= 2; }), blocked: !!S.blocked, talk: !!(S.meters[S.me.uid] && S.meters[S.me.uid].on), people: people };
    },
    /* rejoindre : appelé depuis un clic (autorisation micro + lecture audio) */
    join: async function (code, me, opt) {
      opt = opt || {}; var rm0 = opt.room === 'etude' ? 'etude' : 'salle'; if (S && S.code === code && S.rm === rm0) return API.state(); if (S) await API.leave(true);
      if (!API.supported()) throw { code: 'support' };
      var rm = opt.room === 'etude' ? 'etude' : 'salle', list = await pcol(code, rm).get(), now = Date.now(), n = 0, anyone = false;
      list.forEach(function (x) { var d = x.data(); if (x.id !== me.uid && Math.abs(now - (d.t || 0)) < SKEW) { n++; anyone = true; } });
      if (n >= MAX) throw { code: 'pleine' };
      var stream = null, micErr = null;
      if (!opt.listenOnly) { try { var ac0 = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 }, sampleRate: { ideal: 48000 }, sampleSize: { ideal: 16 }, latency: { ideal: 0.02 } }; try { var sc = navigator.mediaDevices.getSupportedConstraints ? navigator.mediaDevices.getSupportedConstraints() : {}; if (sc.voiceIsolation) ac0.voiceIsolation = { ideal: true }; } catch (e) {} stream = await navigator.mediaDevices.getUserMedia({ audio: ac0 }); try { stream.getAudioTracks().forEach(function (t) { t.contentHint = 'speech'; }); } catch (e) {} } catch (e) { micErr = e; } }
      if (!stream && !opt.listenOnly) throw { code: 'micro', name: micErr && micErr.name };
      /* micro traité (réduction de bruit IA, niveau régulier) : appelé dans le clic « Rejoindre », donc le moteur audio démarre */
      var raw = stream, proc = null;
      if (stream && window.BrioAudio && qMode() !== 'raw') { try { proc = await window.BrioAudio.process(stream, { denoise: true }); } catch (e) { proc = null; } if (proc) stream = proc.stream; }
      var ice = await iceServers();
      /* micro COUPÉ à l'entrée (consentement) : on l'ouvre volontairement avec 🎤 — sauf demande explicite opt.mic */
      if (stream && opt.mic !== true) { stream.getAudioTracks().forEach(function (t) { t.enabled = false; }); if (raw !== stream) raw.getAudioTracks().forEach(function (t) { t.enabled = false; }); }
      S = { code: code, me: me, sess: rid(), stream: stream, raw: raw, proc: proc, procBad: 0, mic: !!stream && opt.mic === true, hand: 0, peers: {}, tries: {}, meters: {}, people: {}, ice: ice, unsub: [], fresh: Fresh(), muteSeen: null, share: [null, null], rm: rm, facing: 'user', reacts: {} };
      if (stream) meter(stream, me.uid);
      var d0 = { name: me.name, prof: !!me.prof, sess: S.sess, mic: S.mic, hand: 0, t: Date.now(), mute: 0 }, st0 = sts(); if (st0) d0.st = st0;
      await pcol(code, rm).doc(me.uid).set(d0);
      S.joinedAt = Date.now();
      S.unsub.push(gcol(code, rm).where('to', '==', me.uid).onSnapshot(function (s) { s.forEach(function (x) { onSignal(x.data()); }); }, function (e) { log('sig', e); }));
      S.unsub.push(pcol(code, rm).onSnapshot(onRoom, function (e) { log('salle', e); }));
      S.timer = setInterval(beat, BEAT); S.mt = setInterval(readMeters, 180); S.nw = setInterval(watchNet, 4000); S.pw = setInterval(procWatch, 2000);
      S.wd = setInterval(function () { if (!S) return; Object.keys(S.peers).forEach(function (uid) { var p = S.peers[uid];
        if (p.conn !== 'ok' && p.offerer && Date.now() - p.since > 20000 && (S.tries[uid] || 0) < 6 && S.people[uid]) { S.tries[uid] = (S.tries[uid] || 0) + 1; log('relance', uid); offer(uid, p.rsess); } }); }, 5000);
      ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, unlock, true); });
      window.addEventListener('pagehide', API._bye);
      emit(); return { first: !anyone, state: API.state() };
    },
    _bye: function () { if (S) API.leave(true); },
    leave: async function (quiet) {
      if (!S) return; var s = S;
      s.unsub.forEach(function (u) { try { u(); } catch (e) {} }); clearInterval(s.timer); clearInterval(s.mt); clearInterval(s.wd); clearInterval(s.nw); clearInterval(s.pw);
      ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.removeEventListener(ev, unlock, true); });
      Object.keys(s.peers).forEach(closePeer);
      if (s.stream) s.stream.getTracks().forEach(function (t) { t.stop(); });
      if (s.raw && s.raw !== s.stream) s.raw.getTracks().forEach(function (t) { t.stop(); });
      try { if (s.proc) s.proc.close(); } catch (e) {}
      (s.share || []).forEach(function (t) { try { if (t) t.stop(); } catch (e) {} });
      try { if (s.ac) s.ac.close(); } catch (e) {}
      window.removeEventListener('pagehide', API._bye);
      S = null; emit();
      try { await pcol(s.code, s.rm).doc(s.me.uid).delete(); } catch (e) {}
      Object.keys(s.people || {}).forEach(function (uid) { gcol(s.code, s.rm).doc(s.me.uid + '__' + uid).delete().catch(function () {}); });
      (s.imgTimers || []).forEach(clearInterval);
      if (!quiet) toast('Tu as quitté la salle.');
    },
    toggleMic: function () { if (!S) return; if (!S.stream) { toast('Tu es en écoute seule (pas de micro).'); return; } setMic(!S.mic); },
    hand: function () { if (!S) return; S.hand = S.hand ? 0 : Date.now(); pcol(S.code, S.rm).doc(S.me.uid).set({ hand: S.hand }, { merge: true }).catch(function () {}); emit(); },
    unblock: function () { if (!S) return; S.blocked = false; playAll(); emit(); },
    /* diagnostic : état réel de chaque liaison (pour comprendre « je n'entends rien ») */
    diag: async function () {
      if (!S) return null; var r = { turn: !!S.ice.turn, skewSec: S.skew != null ? Math.round(S.skew / 1000) : null, mic: S.mic, micLive: !!(S.stream && S.stream.getAudioTracks().some(function (t) { return t.readyState === 'live' && t.enabled && !t.muted; })), blocked: !!S.blocked, ac: S.ac ? S.ac.state : '', peers: [] };
      for (var uid in S.peers) { var p = S.peers[uid], d = { uid: uid, name: (S.people[uid] || {}).name || '?', conn: p.pc.connectionState, ice: p.pc.iceConnectionState, sig: p.pc.signalingState, path: '', rtt: null, inKb: 0, outKb: 0, playing: !!(p.audio && !p.audio.paused), lvl: S.meters[uid] && S.meters[uid].on ? 1 : 0 };
        try { var st = await p.pc.getStats(); st.forEach(function (x) {
          if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded') { var l = st.get(x.localCandidateId), rm = st.get(x.remoteCandidateId); d.path = (l ? l.candidateType : '?') + '→' + (rm ? rm.candidateType : '?'); d.rtt = x.currentRoundTripTime != null ? Math.round(x.currentRoundTripTime * 1000) : null; }
          if (x.type === 'inbound-rtp' && x.kind === 'audio') d.inKb = Math.round((x.bytesReceived || 0) / 1024);
          if (x.type === 'outbound-rtp' && x.kind === 'audio') d.outKb = Math.round((x.bytesSent || 0) / 1024); }); } catch (e) {}
        r.peers.push(d); }
      return r;
    },
    /* partage d'écran / caméra (boutons réservés au professeur dans l'interface) */
    shareScreen: function () { return startShare(0); }, shareCam: function () { return startShare(1); },
    shareRear: function () { return startShare(0, 'rear'); }, shareImage: function (file) { return startShare(0, 'image', file); },
    /* qualité : 'hd' (défaut) ou 'eco' (connexion faible) ; appliquée tout de suite */
    quality: function (m) { if (m !== 'hd' && m !== 'eco') return qMode(); try { localStorage.setItem(QK, m); } catch (e) {}
      if (S) { retuneAll(); if (S.share[1]) startShare(1).catch(function () {}); } emit(); return m; },
    /* réduction de bruit IA : on / off (mémorisé) */
    denoise: async function (on) { if (!S || !S.proc) return null; window.BrioAudio.setPref(!!on); var r = await S.proc.setDenoise(!!on); emit(); return r; },
    _proc: function () { return S && S.proc; },
    _vol: function () { var o = {}; if (S) Object.keys(S.peers).forEach(function (u) { if (S.peers[u].audio) o[u] = S.peers[u].audio.volume; }); return o; },
    flipCam: function () { if (!S) return Promise.resolve(); S.facing = S.facing === 'user' ? 'environment' : 'user'; return S.share[1] ? startShare(1) : Promise.resolve(); },
    react: function (e) { if (!S) return; var r = { e: String(e).slice(0, 4), t: Date.now() }; S.myReact = r; pcol(S.code, S.rm).doc(S.me.uid).set({ react: r }, { merge: true }).catch(function () {}); emit(); return r; },
    setRec: function (on) { if (!S) return; S.rec = !!on; pcol(S.code, S.rm).doc(S.me.uid).set({ rec: !!on }, { merge: true }).catch(function () {}); emit(); },
    /* pour l'enregistrement de la séance : micro local + flux audio reçus */
    media: function () { if (!S) return null; var rem = {}; Object.keys(S.peers).forEach(function (u) { var p = S.peers[u]; if (p.audio && p.audio.srcObject) rem[u] = p.audio.srcObject; }); return { local: S.stream, mic: S.mic, remotes: rem }; },
    stopScreen: function () { stopShare(0); }, stopCam: function () { stopShare(1); },
    /* vidéos à afficher : mes partages (aperçu) + ceux des autres, quand ils sont actifs */
    videos: function () {
      if (!S) return []; var out = [];
      if (S.share[0]) out.push({ key: 'me-0', uid: S.me.uid, name: S.me.name, kind: 'screen', sk: S.shareKind || 'screen', track: S.share[0], local: true });
      if (S.share[1]) out.push({ key: 'me-1', uid: S.me.uid, name: S.me.name, kind: 'cam', track: S.share[1], local: true });
      Object.keys(S.peers).forEach(function (uid) { var p = S.peers[uid], d = S.people[uid] || {};
        [['screen', 0], ['cam', 1]].forEach(function (k) { var tr = p.v && p.v[k[1]]; if (d[k[0]] && tr && tr.readyState === 'live') out.push({ key: uid + '-' + k[1], uid: uid, name: d.name || '', kind: k[0], sk: k[1] === 0 ? (d.sk || 'screen') : 'cam', track: tr, local: false }); }); });
      return out;
    },
    /* professeur */
    muteUser: function (uid) { if (!S) return; return pcol(S.code, S.rm).doc(uid).set({ mute: Date.now() }, { merge: true }); },
    lowerHand: function (uid) { if (!S) return; return pcol(S.code, S.rm).doc(uid).set({ hand: 0 }, { merge: true }); },
    muteAll: function () { if (!S) return; Object.keys(S.people || {}).forEach(function (uid) { if (!S.people[uid].prof) API.muteUser(uid); }); },
    closeRoom: async function (code, rm) { var c = code || (S && S.code); rm = rm || (S && S.rm) || 'salle'; if (!c) return; var s = await pcol(c, rm).get(), ps = [];
      s.forEach(function (x) { if (!S || x.id !== S.me.uid) ps.push(x.ref ? x.ref.delete() : pcol(c, rm).doc(x.id).delete()); }); await Promise.all(ps.map(function (p) { return p.catch(function () {}); })); if (S) await API.leave(true); },
    /* qui est dans la salle (sans y entrer) : pour la bannière « appel en cours » */
    watch: function (code, fn, rm) {
      var fr = Fresh(); return pcol(code, rm).onSnapshot(function (s) { fn(fr(s)); }, function () { fn([]); });
    }
  };
  window.BrioSalle = API;
})();
