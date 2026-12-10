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
  var MAX = 8, BEAT = 30000, STALE = 150000, GATHER = 3000;
  var S = null, subs = [];
  function db() { return firebase.firestore(); }
  function room(code) { return db().collection('classes').doc(code); }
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
  function gathered(pc) {
    return new Promise(function (res) {
      if (pc.iceGatheringState === 'complete') return res();
      var t = setTimeout(res, GATHER); pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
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
  }

  /* ---------- pairs ---------- */
  function closePeer(uid) {
    var p = S && S.peers[uid]; if (!p) return;
    try { p.pc.close(); } catch (e) {} try { if (p.audio) { p.audio.srcObject = null; p.audio.remove(); } } catch (e) {}
    try { if (S.meters[uid]) { S.meters[uid].src.disconnect(); delete S.meters[uid]; } } catch (e) {}
    delete S.peers[uid];
  }
  function newPeer(uid, rsess, offerer) {
    closePeer(uid);
    var pc = new RTCPeerConnection({ iceServers: S.ice.iceServers, bundlePolicy: 'max-bundle' });
    var p = S.peers[uid] = { pc: pc, rsess: rsess, offerer: offerer, conn: 'connexion', tries: (S.tries[uid] || 0) };
    if (S.stream) S.stream.getAudioTracks().forEach(function (t) { pc.addTrack(t, S.stream); });
    else pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.ontrack = function (ev) {
      var st = ev.streams && ev.streams[0] ? ev.streams[0] : new MediaStream([ev.track]);
      if (!p.audio) { p.audio = document.createElement('audio'); p.audio.autoplay = true; p.audio.setAttribute('playsinline', ''); p.audio.style.display = 'none'; document.body.appendChild(p.audio); }
      p.audio.srcObject = st; p.audio.play().catch(function () { S.blocked = true; emit(); });
      meter(st, uid);
    };
    pc.onconnectionstatechange = function () {
      if (!S || S.peers[uid] !== p) return; var c = pc.connectionState;
      p.conn = c === 'connected' ? 'ok' : c === 'failed' ? 'echec' : c === 'disconnected' ? 'instable' : 'connexion';
      if (c === 'connected') { S.tries[uid] = 0; pc.getStats().then(function (r) { r.forEach(function (x) { if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded') { var lc = r.get(x.localCandidateId); if (lc && lc.candidateType === 'relay') { p.relay = true; emit(); } } }); }).catch(function () {}); }
      if (c === 'failed' && p.offerer && (S.tries[uid] || 0) < 3) { S.tries[uid] = (S.tries[uid] || 0) + 1; setTimeout(function () { if (S && S.peers[uid] === p) offer(uid, p.rsess); }, 1500 * S.tries[uid]); }
      emit();
    };
    return p;
  }
  async function offer(uid, rsess) {
    var p = newPeer(uid, rsess, true), pc = p.pc;
    try {
      await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
      if (!S || S.peers[uid] !== p) return;
      await room(S.code).collection('sig').doc(S.me.uid + '__' + uid).set({ from: S.me.uid, to: uid, fs: S.sess, ts: rsess, type: 'offer', sdp: pc.localDescription.sdp, t: Date.now() });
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
        await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc);
        if (!S || S.peers[uid] !== p) return;
        await room(S.code).collection('sig').doc(S.me.uid + '__' + uid).set({ from: S.me.uid, to: uid, fs: S.sess, ts: d.fs, type: 'answer', sdp: pc.localDescription.sdp, t: Date.now() });
        log('réponse →', uid);
      } catch (e) { log('réponse échouée', e); p.conn = 'echec'; emit(); }
    } else if (d.type === 'answer') {
      if (!p || !p.offerer || p.rsess !== d.fs || p.pc.signalingState !== 'have-local-offer') return;
      try { await p.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); log('connecté à', uid); } catch (e) { log('answer KO', e); }
    }
  }
  function onRoom(snap) {
    if (!S) return; var now = Date.now(), seen = {}, mine = null;
    snap.forEach(function (x) { var d = x.data(); d.uid = x.id; if (d.uid === S.me.uid) { mine = d; return; } if (now - (d.t || 0) > STALE && !(S.peers[d.uid] && S.peers[d.uid].conn === 'ok')) return; seen[d.uid] = d; });
    if (!mine && now - S.joinedAt > 4000) { API.leave(true); toast('La salle a été fermée par le professeur.'); return; }
    if (mine) { if (mine.mute && mine.mute > (S.muteSeen || 0)) { S.muteSeen = mine.mute; if (S.mic) { setMic(false); toast('🔇 Ton professeur a coupé ton micro.'); } } }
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
    room(S.code).collection('salle').doc(S.me.uid).set({ mic: S.mic }, { merge: true }).catch(function () {}); emit();
  }
  function beat() { if (!S) return; room(S.code).collection('salle').doc(S.me.uid).set({ t: Date.now() }, { merge: true }).catch(function () {}); }

  var API = {
    on: function (f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; },
    active: function () { return !!S; }, code: function () { return S && S.code; },
    supported: function () { return typeof RTCPeerConnection === 'function' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
    state: function () {
      if (!S) return { active: false };
      var people = Object.keys(S.people || {}).map(function (uid) { var d = S.people[uid], p = S.peers[uid], m = S.meters[uid];
        return { uid: uid, name: d.name || 'Élève', prof: !!d.prof, mic: d.mic !== false, hand: d.hand || 0, conn: p ? p.conn : 'connexion', relay: !!(p && p.relay), talk: !!(m && m.on && d.mic !== false) }; });
      return { active: true, code: S.code, me: S.me, mic: S.mic, hand: S.hand, listenOnly: !S.stream, turn: !!S.ice.turn, blocked: !!S.blocked, talk: !!(S.meters[S.me.uid] && S.meters[S.me.uid].on), people: people };
    },
    /* rejoindre : appelé depuis un clic (autorisation micro + lecture audio) */
    join: async function (code, me, opt) {
      opt = opt || {}; if (S && S.code === code) return API.state(); if (S) await API.leave(true);
      if (!API.supported()) throw { code: 'support' };
      var list = await room(code).collection('salle').get(), now = Date.now(), n = 0, anyone = false;
      list.forEach(function (x) { var d = x.data(); if (x.id !== me.uid && now - (d.t || 0) < STALE) { n++; anyone = true; } });
      if (n >= MAX) throw { code: 'pleine' };
      var stream = null, micErr = null;
      if (!opt.listenOnly) { try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { micErr = e; } }
      if (!stream && !opt.listenOnly) throw { code: 'micro', name: micErr && micErr.name };
      var ice = await iceServers();
      S = { code: code, me: me, sess: rid(), stream: stream, mic: !!stream, hand: 0, peers: {}, tries: {}, meters: {}, people: {}, ice: ice, unsub: [] };
      if (stream) meter(stream, me.uid);
      await room(code).collection('salle').doc(me.uid).set({ name: me.name, prof: !!me.prof, sess: S.sess, mic: S.mic, hand: 0, t: Date.now(), mute: 0 });
      S.joinedAt = Date.now();
      S.unsub.push(room(code).collection('sig').where('to', '==', me.uid).onSnapshot(function (s) { s.forEach(function (x) { onSignal(x.data()); }); }, function (e) { log('sig', e); }));
      S.unsub.push(room(code).collection('salle').onSnapshot(onRoom, function (e) { log('salle', e); }));
      S.timer = setInterval(beat, BEAT); S.mt = setInterval(readMeters, 180);
      window.addEventListener('pagehide', API._bye);
      emit(); return { first: !anyone, state: API.state() };
    },
    _bye: function () { if (S) API.leave(true); },
    leave: async function (quiet) {
      if (!S) return; var s = S;
      s.unsub.forEach(function (u) { try { u(); } catch (e) {} }); clearInterval(s.timer); clearInterval(s.mt);
      Object.keys(s.peers).forEach(closePeer);
      if (s.stream) s.stream.getTracks().forEach(function (t) { t.stop(); });
      try { if (s.ac) s.ac.close(); } catch (e) {}
      window.removeEventListener('pagehide', API._bye);
      S = null; emit();
      var r = room(s.code);
      try { await r.collection('salle').doc(s.me.uid).delete(); } catch (e) {}
      Object.keys(s.people || {}).forEach(function (uid) { r.collection('sig').doc(s.me.uid + '__' + uid).delete().catch(function () {}); });
      if (!quiet) toast('Tu as quitté la salle.');
    },
    toggleMic: function () { if (!S) return; if (!S.stream) { toast('Tu es en écoute seule (pas de micro).'); return; } setMic(!S.mic); },
    hand: function () { if (!S) return; S.hand = S.hand ? 0 : Date.now(); room(S.code).collection('salle').doc(S.me.uid).set({ hand: S.hand }, { merge: true }).catch(function () {}); emit(); },
    unblock: function () { if (!S) return; S.blocked = false; Object.keys(S.peers).forEach(function (u) { var p = S.peers[u]; if (p.audio) p.audio.play().catch(function () {}); }); try { if (S.ac) S.ac.resume(); } catch (e) {} emit(); },
    /* professeur */
    muteUser: function (uid) { if (!S) return; return room(S.code).collection('salle').doc(uid).set({ mute: Date.now() }, { merge: true }); },
    lowerHand: function (uid) { if (!S) return; return room(S.code).collection('salle').doc(uid).set({ hand: 0 }, { merge: true }); },
    muteAll: function () { if (!S) return; Object.keys(S.people || {}).forEach(function (uid) { if (!S.people[uid].prof) API.muteUser(uid); }); },
    closeRoom: async function (code) { var c = code || (S && S.code); if (!c) return; var s = await room(c).collection('salle').get(), ps = [];
      s.forEach(function (x) { if (!S || x.id !== S.me.uid) ps.push(x.ref ? x.ref.delete() : room(c).collection('salle').doc(x.id).delete()); }); await Promise.all(ps.map(function (p) { return p.catch(function () {}); })); if (S) await API.leave(true); },
    /* qui est dans la salle (sans y entrer) : pour la bannière « appel en cours » */
    watch: function (code, fn) {
      return room(code).collection('salle').onSnapshot(function (s) { var now = Date.now(), a = []; s.forEach(function (x) { var d = x.data(); if (now - (d.t || 0) < STALE) { d.uid = x.id; a.push(d); } }); fn(a); }, function () { fn([]); });
    }
  };
  window.BrioSalle = API;
})();
