/* Brio — ŒUVRES DU RÉGIONAL : dossier enrichi, écoute en voix Premium, explication de passages,
   quiz, questions à Brio, et « mémoire » des œuvres pour le tuteur IA.
   - Écoute : voix gratuite de Pierre (Piper, installée une fois sur l'appareil, aucun crédit).
     Si des MP3 « voix Premium » existent un jour dans audio/oeuvres/ (scripts/voix-oeuvres.mjs), ils sont lus à la place.
   - Contenu des œuvres : oeuvres.js (résumés et analyses rédigés pour Brio, pas le texte intégral). */
(function () {
  'use strict';
  var VER = (function () { try { var s = document.currentScript && document.currentScript.src; var m = s && s.match(/[?&]v=(\d+)/); return m ? m[1] : ''; } catch (e) { return ''; } })();
  var CUR = null;   /* œuvre ouverte dans le dossier : { key, D, slug } */

  /* ---------- outils ---------- */
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function plain(h) { return String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); }
  function norm(s) { try { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' '); } catch (e) { return String(s || '').toLowerCase(); } }
  function slug(t) { return norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }
  function pad(i) { return (i < 10 ? '0' : '') + i; }
  function cut(s, n) { s = String(s || ''); if (s.length <= n) return s; var i = s.lastIndexOf('. ', n); return i > n * 0.55 ? s.slice(0, i + 1) : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function isPrem() { try { return !!(window.PB_isPremium && window.PB_isPremium()); } catch (e) { return false; } }
  function md(s) {   /* petit rendu Markdown sûr pour les réponses de l'IA */
    var lines = esc(String(s || '').replace(/\[\[PB\]\][\s\S]*?\[\[\/PB\]\]/g, '').trim()).split(/\n/), out = [], list = null;
    function inl(t) { return t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>'); }
    function close() { if (list) { out.push('</' + list + '>'); list = null; } }
    lines.forEach(function (l) { var m;
      if ((m = l.match(/^\s*#{1,4}\s+(.*)$/))) { close(); out.push('<h5>' + inl(m[1]) + '</h5>'); }
      else if ((m = l.match(/^\s*[-•*]\s+(.*)$/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inl(m[1]) + '</li>'); }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)$/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inl(m[1]) + '</li>'); }
      else if (!l.trim()) { close(); }
      else { close(); out.push('<p>' + inl(l) + '</p>'); } });
    close(); return out.join('');
  }

  /* ---------- données : oeuvres.js est chargé à la demande sur toutes les pages ---------- */
  var dataP = null;
  function script(src) { return new Promise(function (res) { var s = document.createElement('script'); s.src = src + (VER ? '?v=' + VER : ''); s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s); }); }
  function attach() { var A = window.PB_OEUVRES_ANALYSE || {}, O = window.PB_OEUVRES || {}; for (var k in A) if (O[k] && !O[k].analyse) O[k].analyse = A[k]; }
  function loadData() {
    var hasO = window.PB_OEUVRES && Object.keys(window.PB_OEUVRES).length, hasA = !!window.PB_OEUVRES_ANALYSE;
    if (hasO && hasA) { attach(); return Promise.resolve(true); }
    if (dataP) return dataP;
    dataP = (hasO ? Promise.resolve(true) : script('oeuvres.js')).then(function () { return hasA ? true : script('oeuvres-analyse.js'); }).then(function () { attach(); IDX = null; return true; });
    return dataP;
  }
  function works() { attach(); var O = window.PB_OEUVRES || {}; return Object.keys(O).map(function (k) { return { key: k, D: O[k], slug: slug(O[k].titre || k) }; }); }

  /* ---------- MÉMOIRE DE BRIO : la fiche complète de l'œuvre est donnée au tuteur IA ---------- */
  var IDX = null, COMMON = ['pere', 'mere', 'fils', 'fille', 'garde', 'gardes', 'chœur', 'choeur', 'narrateur', 'enfant', 'femme', 'homme', 'roi', 'prologue', 'messager', 'page', 'nourrice', 'pretre', 'avocat'];
  function index() {
    if (IDX) return IDX; IDX = [];
    works().forEach(function (w) { var D = w.D, keys = [];
      var t = norm(D.titre).replace(/^(la|le|les|l)\s+/, ''); keys.push(t);
      var au = norm(D.auteur).split(/\s+/).pop(); if (au && au.length > 3) keys.push(au);
      if (/dernier jour/.test(t)) keys.push('dernier jour', 'condamne a mort', 'le condamne');
      if (/boite/.test(t)) keys.push('boite a merveilles', 'dar chouafa', 'sidi mohamed');
      (D.personnages || []).forEach(function (p) {
        norm(p.nom).split(/[\/,;()]|\bet\b/).forEach(function (n) { n = n.replace(/\s+/g, ' ').trim(); if (n.length >= 4 && COMMON.indexOf(n) < 0) keys.push(n);
          var f = n.split(' ')[0]; if (f && f.length >= 5 && COMMON.indexOf(f) < 0 && ['lalla', 'sidi', 'moulay', 'abbe', 'monsieur', 'madame'].indexOf(f) < 0) keys.push(f); }); });
      IDX.push({ w: w, keys: keys.filter(function (k, i, a) { return k && a.indexOf(k) === i; }) }); });
    return IDX;
  }
  function detect(text) {
    var n = ' ' + norm(text).replace(/[^a-z0-9]+/g, ' ') + ' ', hits = [];
    index().forEach(function (e) { var sc = 0; e.keys.forEach(function (k) { if (n.indexOf(' ' + k.replace(/[^a-z0-9]+/g, ' ').trim() + ' ') >= 0) sc += k.length > 8 ? 3 : 2; }); if (sc) hits.push({ w: e.w, sc: sc }); });
    hits.sort(function (a, b) { return b.sc - a.sc; }); return hits.map(function (h) { return h.w; });
  }
  function fiche(D, max) {
    max = max || 11000;
    var head = 'Titre : ' + D.titre + ' — ' + D.auteur + ' (' + D.publication + '). Genre : ' + plain(D.genre) + '. Cadre : ' + plain(D.cadre) + '.\nNarration : ' + plain(D.narration) + (D.contexte ? '\nContexte : ' + plain(D.contexte) : '');
    var perso = '\nPERSONNAGES :\n' + (D.personnages || []).map(function (p) { return '- ' + plain(p.nom) + ' : ' + cut(plain(p.role), 220); }).join('\n');
    var them = '\nTHÈMES :\n' + (D.themes || []).map(function (t) { return '- ' + plain(t.t) + ' : ' + cut(plain(t.d), 200); }).join('\n');
    var cit = '\nCITATIONS CLÉS :\n' + (D.citations || []).map(function (c) { return '- ' + plain(c.c) + ' → ' + cut(plain(c.note), 160); }).join('\n');
    var A = D.analyse, ana = '';
    if (A) ana = '\nANALYSE :\nL\'essentiel : ' + plain(A.essentiel) + '\nStructure : ' + cut(plain(A.structure), 700) + '\nNarration : ' + cut(plain(A.narration), 450)
      + '\nRegistres : ' + (A.registres || []).map(function (x) { return plain(x.t) + ' (' + cut(plain(x.d), 110) + ')'; }).join(' ; ')
      + '\nProcédés d\'écriture : ' + (A.ecriture || []).map(function (x) { return plain(x.t) + ' : ' + cut(plain(x.d), 120); }).join(' ; ')
      + '\nSymboles : ' + (A.symboles || []).map(function (x) { return plain(x.t) + ' = ' + cut(plain(x.d), 110); }).join(' ; ')
      + '\nPortée : ' + cut(plain(A.portee), 420);
    var fixed = head.length + perso.length + them.length + cit.length + ana.length + 60, R = D.resume || [], room = Math.max(1600, max - fixed);
    var chA = (A && A.ch) || [], total = R.reduce(function (s, r, i) { return s + plain(r.texte).length + plain(chA[i] || '').length * 0.6; }, 0) || 1, k = Math.min(1, room / total);
    var res = '\nRÉSUMÉ ET ANALYSE PARTIE PAR PARTIE :\n' + R.map(function (r, i) { var t = plain(r.texte), a = plain(chA[i] || ''); return (r.ch || i + 1) + '. ' + plain(r.titre) + ' — ' + cut(t, Math.max(90, Math.floor(t.length * k))) + (a ? ' [Analyse : ' + cut(a.replace(/^Enjeu\.\s*/, ''), Math.max(80, Math.floor(a.length * 0.6 * k))) + ']' : ''); }).join('\n');
    return (head + ana + res + perso + them + cit).slice(0, max);
  }
  function ctxFor(ws) {
    if (!ws.length) return '';
    var per = ws.length > 1 ? 6000 : 11000;
    return 'ŒUVRE(S) DU PROGRAMME — FICHE DE RÉFÉRENCE BRIO (source fiable : réponds PRÉCISÉMENT en t\'appuyant dessus, situe les faits dans la bonne partie/le bon chapitre, cite les personnages exacts ; ne contredis jamais la fiche ; si une information n\'y figure pas, dis-le honnêtement au lieu d\'inventer). Ne recopie pas de longs extraits de l\'œuvre originale : explique avec tes mots.\n\n'
      + ws.slice(0, 2).map(function (w) { return '=== ' + w.D.titre + ' ===\n' + fiche(w.D, per); }).join('\n\n');
  }
  /* appelée par le tuteur (app.js) à chaque question */
  window.PB_oeuvreCtx = function (text) {
    try {
      if (!window.PB_OEUVRES) { loadData(); return ''; }
      var ws = detect(text || '');
      if (CUR && document.getElementById('pbDossOv')) ws.unshift(CUR);
      if (!ws.length) { var op = document.querySelector('.lz-head[aria-expanded="true"] .lz-title'), k = op && window.PB_findDossier && window.PB_findDossier(op.textContent.trim());
        if (k) ws = works().filter(function (w) { return w.key === k; }); }
      var seen = {}; ws = ws.filter(function (w) { if (seen[w.key]) return false; seen[w.key] = 1; return true; });
      return ctxFor(ws);
    } catch (e) { return ''; }
  };
  window.PB_oeuvres = { load: loadData, detect: function (t) { return detect(t).map(function (w) { return w.key; }); }, fiche: function (k) { var D = (window.PB_OEUVRES || {})[k]; return D ? fiche(D) : ''; } };
  if (window.requestIdleCallback) requestIdleCallback(function () { loadData(); }, { timeout: 5000 }); else setTimeout(loadData, 2500);

  /* ---------- IA ---------- */
  function ai(sys, user) {
    if (!window.PB_rawAI) return Promise.resolve('');
    return window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: user }]).catch(function () { return ''; });
  }
  var PROF = 'Tu es Brio, professeur de français qui prépare des élèves marocains de 1ʳᵉ année du Bac à l\'examen régional. Tu écris en français clair et simple, avec des titres courts (###) et des puces. ';

  /* ---------- AUDIO (voix Premium fabriquée une seule fois) ---------- */
  var A = { man: null, el: null, list: [], idx: -1, mode: '', rate: 1, synth: false, paused: false, tok: 0 };
  var manP = null;
  function manifest() {
    if (manP) return manP;
    manP = fetch('audio/oeuvres/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (j) { A.man = (j && j.items) || {}; return A.man; });
    return manP;
  }
  function tracks(w) {   /* 0 = présentation, puis une piste par partie du résumé (même découpage que scripts/voix-oeuvres.mjs) */
    var D = w.D, t = [{ i: 0, titre: 'Présentation de l\'œuvre', text: D.titre + ', de ' + D.auteur + '. ' + plain(D.genre) + ', ' + D.publication + '. ' + plain(D.narration) }];
    var chA = (D.analyse && D.analyse.ch) || [];
    (D.resume || []).forEach(function (r, i) { t.push({ i: i + 1, titre: plain(r.titre), text: plain(r.titre) + '. ' + plain(r.texte) + (chA[i] ? ' Analyse. ' + plain(chA[i]).replace(/À retenir\./g, 'À retenir :').replace(/Procédés\./g, 'Procédés :').replace(/Enjeu\./g, 'Enjeu :') : '') }); });
    return t;
  }
  function srcOf(w, i) { var it = A.man && A.man[w.slug + '/' + pad(i)]; return it ? 'audio/oeuvres/' + it.f : ''; }
  function canHear() { return true; }   /* voix gratuite de Pierre : tout le monde peut tout écouter */
  function stopAudio() {
    if (A.el) { try { A.el.pause(); } catch (e) {} }
    if (A.synth) { synthStop(); }
    A.idx = -1; A.mode = ''; paintAudio();
  }
  function playTrack(i, mode) {
    if (!CUR) return; var T = tracks(CUR), t = T[i]; if (!t) { stopAudio(); return; }
    if (!canHear(i)) { lockMsg(); if (mode === 'all') stopAudio(); return; }
    manifest().then(function () {
      if (A.el) { try { A.el.pause(); } catch (e) {} } if (A.synth) synthStop();
      A.idx = i; A.mode = mode || 'one';
      var src = srcOf(CUR, i);
      if (src) {
        if (!A.el) { A.el = new Audio(); A.el.preload = 'auto';
          A.el.addEventListener('ended', next); A.el.addEventListener('timeupdate', prog); A.el.addEventListener('play', paintAudio); A.el.addEventListener('pause', paintAudio);
          A.el.addEventListener('error', function () { if (A.idx >= 0) synthPlay(tracks(CUR)[A.idx]); }); }
        A.el.src = src; A.el.playbackRate = A.rate; A.el.play().catch(function () {});
      } else synthPlay(t);
      paintAudio(); focusCard(i);
    });
  }
  /* voix gratuite de Pierre (modèle Piper installé une seule fois sur l'appareil, puis hors ligne) — aucun crédit */
  function synthStop() { A.synth = false; A.paused = false; try { if (window.BrioVoice) BrioVoice.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
  function synthPlay(t) {
    var my = (A.tok = (A.tok || 0) + 1); A.synth = true; A.paused = false;
    var done = function () { if (my !== A.tok || !A.synth) return; A.synth = false; next(); };
    if (window.BrioVoice && BrioVoice.speak) {
      var started = false; note('🎙️ Voix de Pierre… (la toute première fois, elle s\'installe en quelques secondes)', 6000);
      var ok = BrioVoice.speak(t.text, 'fr', 'lecture', { voice: 'male', rate: A.rate, onChunk: function (x) { if (x && !started && my === A.tok) { started = true; var n = CUR && CUR.ov && CUR.ov.querySelector('.ow-note'); if (n) n.hidden = true; } }, onDone: done, onFail: function () { if (my === A.tok) webSpeech(t, done); } });
      if (ok === false && A.synth && my === A.tok) webSpeech(t, done);
    } else webSpeech(t, done);
    paintAudio();
  }
  function webSpeech(t, done) {
    if (!('speechSynthesis' in window)) { A.synth = false; note('La lecture à voix haute n\'est pas disponible sur ce navigateur.'); paintAudio(); return; }
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t.text); u.lang = 'fr-FR'; u.rate = A.rate;
      var vs = speechSynthesis.getVoices().filter(function (x) { return /^fr/i.test(x.lang); }), v = vs.filter(function (x) { return /pierre|thomas|paul|male|homme/i.test(x.name); })[0] || vs[0]; if (v) u.voice = v;
      u.onend = done; speechSynthesis.speak(u); } catch (e) {}
  }
  function synthToggle() { if (!A.synth) return; try { if (A.paused) { A.paused = false; if (window.BrioVoice) BrioVoice.resume(); speechSynthesis.resume(); } else { A.paused = true; if (window.BrioVoice) BrioVoice.pause(); speechSynthesis.pause(); } } catch (e) {} paintAudio(); }
  function next() { if (A.mode === 'all' && CUR && A.idx + 1 < tracks(CUR).length) playTrack(A.idx + 1, 'all'); else { A.idx = -1; A.mode = ''; paintAudio(); } }
  function prog() { var b = CUR && CUR.ov && CUR.ov.querySelector('.ow-bar i'); if (b && A.el && A.el.duration) b.style.width = (100 * A.el.currentTime / A.el.duration).toFixed(1) + '%'; }
  function playing() { return A.idx >= 0 && ((A.el && !A.el.paused && !A.synth) || (A.synth && !A.paused)); }
  function paintAudio() {
    if (!CUR || !CUR.ov) return; var ov = CUR.ov, T = tracks(CUR);
    ov.querySelectorAll('[data-play]').forEach(function (b) { var i = +b.getAttribute('data-play'), on = A.idx === i && playing();
      b.classList.toggle('on', on); b.innerHTML = on ? '⏸' : (canHear(i) ? '▶' : '🔒'); b.title = on ? 'Pause' : canHear(i) ? 'Écouter' : 'Voix Premium'; });
    ov.querySelectorAll('.doss-ch, .ow-pres').forEach(function (c) { c.classList.toggle('playing', +c.getAttribute('data-i') === A.idx); });
    var all = ov.querySelector('[data-all]'); if (all) all.innerHTML = A.mode === 'all' && playing() ? '⏸ Pause' : '🎧 Écouter tout le résumé';
    var bar = ov.querySelector('.ow-player'); if (!bar) return;
    bar.hidden = A.idx < 0; if (A.idx >= 0) { bar.querySelector('.ow-pt').textContent = (A.idx ? A.idx + '. ' : '') + T[A.idx].titre; bar.querySelector('[data-pp]').textContent = playing() ? '⏸' : '▶'; }
  }
  function focusCard(i) { if (!CUR || !CUR.ov) return; var c = CUR.ov.querySelector('[data-i="' + i + '"]'); if (c && !c.closest('[hidden]')) try { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
  function lockMsg() { note('🔒 Les passages suivants se lisent avec la <b>voix Premium</b>. <a href="premium.html">Découvrir Premium</a> — la présentation et la première partie sont offertes.', 7000); }
  function note(h, ms) { if (!CUR || !CUR.ov) return; var n = CUR.ov.querySelector('.ow-note'); if (!n) return; n.innerHTML = h; n.hidden = false; clearTimeout(note.t); note.t = setTimeout(function () { n.hidden = true; }, ms || 4500); }

  /* ---------- CSS ---------- */
  var CSS = ''
    + '.doss-ov{position:fixed;inset:0;z-index:100000;background:rgba(20,16,40,.55);display:flex;align-items:flex-start;justify-content:center;padding:22px;overflow:auto}'
    + '.doss-modal{position:relative;background:var(--surface,#fff);color:var(--text,#111);max-width:860px;width:100%;border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden;margin:auto;display:flex;flex-direction:column;max-height:calc(100vh - 44px)}'
    + '.doss-head{background:linear-gradient(135deg,var(--royal,#4A3EA0),#7a6fd0);color:#fff;padding:18px 22px 14px;display:grid;grid-template-columns:1fr auto;gap:10px 12px;align-items:start}'
    + '.doss-head .dt{font-family:Newsreader,serif;font-size:1.4rem;font-weight:600;line-height:1.15}.doss-head .da{font-size:.85rem;opacity:.9;margin-top:3px}'
    + '.doss-x{background:rgba(255,255,255,.18);border:0;color:#fff;width:34px;height:34px;border-radius:10px;font-size:1.1rem;cursor:pointer}'
    + '.ow-hbtns{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}.ow-hbtns button{font:inherit;font-weight:700;font-size:.84rem;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;border-radius:999px;padding:8px 14px;cursor:pointer}.ow-hbtns button.w{background:#fff;color:var(--royal,#4A3EA0);border-color:#fff}'
    + '.doss-tabs{display:flex;gap:2px;overflow-x:auto;padding:10px 14px 0;border-bottom:1px solid var(--border,#eee);scrollbar-width:none;flex:none}.doss-tabs::-webkit-scrollbar{display:none}'
    + '.doss-tab{border:0;background:transparent;color:var(--muted,#888);font-family:inherit;font-size:.86rem;font-weight:700;padding:9px 11px;border-radius:10px 10px 0 0;cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}'
    + '.doss-tab.on{color:var(--royal,#4A3EA0);border-bottom-color:var(--royal,#4A3EA0);background:var(--surface-2,#f6f6fb)}'
    + '.doss-body{padding:18px 22px;overflow:auto;line-height:1.65;flex:1;min-height:200px}'
    + '.doss-meta{font-size:.85rem;color:var(--muted,#888);margin-bottom:12px}.ow-tip{font-size:.82rem;color:var(--muted,#888);margin:0 0 12px;padding:8px 12px;border-radius:10px;background:var(--surface-2,#f6f6fb)}'
    + '.doss-ch,.ow-pres{position:relative;border:1px solid var(--border,#eee);border-radius:14px;padding:12px 54px 12px 14px;margin-bottom:10px;transition:border-color .2s,box-shadow .2s}'
    + '.doss-ch.playing,.ow-pres.playing{border-color:var(--royal,#4A3EA0);box-shadow:0 0 0 3px rgba(74,62,160,.14)}.doss-ch.flash{animation:owFlash 1.6s}@keyframes owFlash{0%,60%{background:rgba(224,188,99,.25)}100%{background:transparent}}'
    + '.doss-ch .cn{display:inline-block;min-width:26px;height:26px;line-height:26px;text-align:center;border-radius:8px;background:var(--royal,#4A3EA0);color:#fff;font-weight:700;font-size:.8rem;margin-right:8px}.doss-ch .ct{font-weight:700}.doss-ch p,.ow-pres p{margin:8px 0 0;font-size:.93rem}'
    + '.ow-pres{background:var(--surface-2,#f6f6fb);border-left:4px solid var(--royal,#4A3EA0)}'
    + '.ow-play{position:absolute;right:10px;top:10px;width:36px;height:36px;border-radius:50%;border:0;background:var(--royal,#4A3EA0);color:#fff;font-size:.9rem;cursor:pointer;box-shadow:0 4px 12px rgba(74,62,160,.3)}.ow-play.on{background:#e0bc63;color:#2a2050}'
    + '.doss-item{border-left:3px solid var(--royal,#4A3EA0);background:var(--surface-2,#f6f6fb);border-radius:8px;padding:10px 13px;margin-bottom:9px}'
    + '.doss-cit{background:rgba(74,62,160,.06);border-radius:10px;padding:10px 13px;margin-bottom:9px}.doss-cit .q{font-family:Newsreader,serif;font-style:italic;font-size:1rem}.doss-cit .n{font-size:.86rem;color:var(--muted,#666);margin-top:4px}'
    + '.ow-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.ow-pc{border:1px solid var(--border,#eee);border-radius:14px;padding:12px;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:start}.ow-av{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:800;grid-row:span 2}.ow-pc b{font-size:.95rem}.ow-pc span{font-size:.85rem;color:var(--muted,#666);line-height:1.5}'
    + '.ow-tl{position:relative;margin:4px 0 18px 8px;padding-left:22px;border-left:3px solid rgba(74,62,160,.25)}.ow-tl button{display:block;width:100%;text-align:left;font:inherit;background:none;border:0;padding:7px 8px;border-radius:10px;cursor:pointer;color:inherit;position:relative}.ow-tl button:hover{background:var(--surface-2,#f6f6fb)}.ow-tl button::before{content:"";position:absolute;left:-30px;top:13px;width:11px;height:11px;border-radius:50%;background:var(--royal,#4A3EA0);border:2px solid var(--surface,#fff)}.ow-tl small{color:var(--muted,#888);font-weight:700;margin-right:6px}'
    + '.ow-id{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:.9rem;margin-bottom:18px}.ow-id dt{font-weight:800;color:var(--royal,#4A3EA0)}.ow-id dd{margin:0}'
    + '.ow-h{font-family:Newsreader,serif;font-size:1.08rem;margin:6px 0 10px}.ow-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}.ow-chips button,.ow-chips span{font:inherit;font-size:.82rem;font-weight:600;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:inherit;border-radius:999px;padding:7px 12px;cursor:pointer;text-align:left}.ow-chips button:hover{border-color:var(--royal,#4A3EA0);color:var(--royal,#4A3EA0)}'
    + '.ow-q{border:1px solid var(--border,#eee);border-radius:16px;padding:16px}.ow-q .qn{font-size:.78rem;font-weight:800;color:var(--muted,#888);text-transform:uppercase;letter-spacing:.05em}.ow-q .qq{font-weight:700;margin:6px 0 4px}.ow-q blockquote{margin:6px 0 12px;padding:8px 12px;border-left:3px solid var(--royal,#4A3EA0);background:var(--surface-2,#f6f6fb);border-radius:8px;font-size:.9rem}'
    + '.ow-opts{display:grid;gap:8px}.ow-opts button{font:inherit;text-align:left;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:inherit;border-radius:12px;padding:10px 12px;cursor:pointer;font-size:.9rem}.ow-opts button.ok{border-color:#1d8a52;background:rgba(29,138,82,.1)}.ow-opts button.ko{border-color:#c0392b;background:rgba(192,57,43,.08)}.ow-opts button:disabled{cursor:default}'
    + '.ow-fb{margin-top:10px;font-size:.88rem;padding:10px 12px;border-radius:10px;background:var(--surface-2,#f6f6fb)}.ow-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}'
    + '.ow-btn{font:inherit;font-weight:700;font-size:.88rem;border:1px solid var(--border,#ccc);background:var(--surface-2,#f4f4f8);color:inherit;border-radius:12px;padding:10px 16px;cursor:pointer}.ow-btn.p{background:var(--royal,#4A3EA0);color:#fff;border-color:var(--royal,#4A3EA0)}.ow-btn:disabled{opacity:.6;cursor:wait}'
    + '.ow-ta{width:100%;box-sizing:border-box;font:inherit;font-size:.92rem;border:1px solid var(--border,#ddd);border-radius:12px;padding:10px 12px;background:var(--surface,#fff);color:inherit;resize:vertical;min-height:70px}'
    + '.ow-ans{margin-top:14px;border:1px solid var(--border,#eee);border-radius:14px;padding:14px 16px;font-size:.93rem}.ow-ans:empty{display:none}.ow-ans h5{font-size:.95rem;margin:12px 0 4px;color:var(--royal,#4A3EA0)}.ow-ans h5:first-child{margin-top:0}.ow-ans p{margin:6px 0}.ow-ans ul,.ow-ans ol{margin:6px 0;padding-left:20px}'
    + '.ow-load{display:flex;align-items:center;gap:10px;color:var(--muted,#888);font-size:.9rem}.ow-load::before{content:"";width:18px;height:18px;border-radius:50%;border:3px solid rgba(74,62,160,.2);border-top-color:var(--royal,#4A3EA0);animation:owSpin .8s linear infinite}@keyframes owSpin{to{transform:rotate(360deg)}}'
    + '.ow-sel{position:fixed;z-index:100002;background:var(--royal,#4A3EA0);color:#fff;border:0;border-radius:999px;padding:9px 15px;font:inherit;font-weight:800;font-size:.84rem;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer;white-space:nowrap}'
    + '.ow-drawer{position:absolute;left:0;right:0;bottom:0;max-height:72%;overflow:auto;background:var(--surface,#fff);border-top:1px solid var(--border,#eee);box-shadow:0 -18px 40px rgba(0,0,0,.18);border-radius:18px 18px 0 0;padding:16px 20px 18px;z-index:3;animation:owUp .22s ease}@keyframes owUp{from{transform:translateY(30px);opacity:0}}'
    + '.ow-drawer .dh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}.ow-drawer .dh b{font-family:Newsreader,serif;font-size:1.08rem}.ow-drawer blockquote{margin:0 0 10px;padding:8px 12px;border-left:3px solid #e0bc63;background:rgba(224,188,99,.12);border-radius:8px;font-size:.88rem;font-style:italic}'
    + '.ow-player{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid var(--border,#eee);background:var(--surface-2,#f6f6fb);flex:none}.ow-player[hidden]{display:none}.ow-player .ow-pt{flex:1;min-width:0;font-size:.85rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ow-player button{font:inherit;font-weight:800;border:0;background:var(--surface,#fff);color:var(--royal,#4A3EA0);border-radius:10px;min-width:38px;height:34px;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.08)}'
    + '.ow-bar{position:absolute;left:0;right:0;top:0;height:3px;background:rgba(74,62,160,.12)}.ow-bar i{display:block;height:100%;width:0;background:var(--royal,#4A3EA0);transition:width .25s linear}'
    + '.ow-note{margin:0 16px 8px;padding:9px 12px;border-radius:10px;background:rgba(224,188,99,.16);font-size:.85rem}.ow-note a{color:var(--royal,#4A3EA0);font-weight:700}'
    + 'body.noscroll .toast{z-index:100003}'
    + '.ow-anab{margin-top:10px;font:inherit;font-size:.8rem;font-weight:800;border:1px dashed rgba(74,62,160,.45);background:rgba(74,62,160,.05);color:var(--royal,#4A3EA0);border-radius:999px;padding:6px 12px;cursor:pointer}'
    + '.ow-ana{margin-top:10px;padding:10px 13px;border-radius:10px;background:rgba(224,188,99,.13);border-left:3px solid #e0bc63;font-size:.9rem;line-height:1.6}.ow-ana b{color:#8a6a12}'
    + '.ow-anaall{font:inherit;font-size:.8rem;font-weight:800;border:0;background:none;color:var(--royal,#4A3EA0);cursor:pointer;padding:0;margin-left:4px;text-decoration:underline}'
    + '.ow-ess{background:linear-gradient(135deg,rgba(74,62,160,.08),rgba(224,188,99,.12));border-radius:14px;padding:14px 16px;margin-bottom:16px}.ow-ess b{font-family:Newsreader,serif;font-size:1.08rem;color:var(--royal,#4A3EA0)}.ow-ess p{margin:6px 0 0}'
    + '.ow-sec{margin-bottom:18px}.ow-sec p{margin:0;font-size:.93rem}.ow-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.ow-card{border:1px solid var(--border,#eee);border-radius:12px;padding:11px 13px;display:grid;gap:4px}.ow-card b{color:var(--royal,#4A3EA0);font-size:.92rem}.ow-card span{font-size:.86rem;line-height:1.55}'
    + '.ow-qa{border:1px solid var(--border,#eee);border-radius:14px;padding:12px 14px;margin-bottom:10px}.ow-qa .qh{display:flex;gap:10px;align-items:flex-start}.ow-qa .qn2{flex:none;width:26px;height:26px;border-radius:8px;background:var(--royal,#4A3EA0);color:#fff;display:grid;place-items:center;font-weight:800;font-size:.8rem}.ow-qa .ow-row{margin-top:8px}.ow-qa .ow-btn{padding:7px 12px;font-size:.82rem}.ow-rep{margin-top:10px;padding:10px 13px;border-radius:10px;background:rgba(29,138,82,.08);border-left:3px solid #1d8a52;font-size:.9rem}.ow-rep ol{margin:0;padding-left:20px}.ow-train{margin-top:10px}'
    + '.doss-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--border,#eee);flex:none}.doss-btn{padding:9px 16px;border-radius:10px;font-weight:600;font-size:.87rem;cursor:pointer;border:1px solid var(--border,#ccc);background:var(--surface-2,#f4f4f8);color:var(--text,#111);font-family:inherit}.doss-btn.p{background:var(--royal,#4A3EA0);color:#fff;border:0}'
    + '@media(max-width:640px){.doss-ov{padding:0}.doss-modal{border-radius:0;max-height:100vh;min-height:100vh}.doss-body{padding:14px}.doss-head{padding:14px 16px 12px}}'
    + '@media print{body>*{display:none!important}#pbDossOv{display:block!important;position:static!important;background:#fff!important;padding:0!important}#pbDossOv .doss-modal{max-height:none!important;box-shadow:none}#pbDossOv .doss-x,#pbDossOv .doss-tabs,#pbDossOv .doss-foot,#pbDossOv .ow-hbtns,#pbDossOv .ow-play,#pbDossOv .ow-player,#pbDossOv [data-p=quiz],#pbDossOv [data-p=ask],#pbDossOv .ow-anab,#pbDossOv .ow-row,#pbDossOv .ow-train{display:none!important}#pbDossOv .ow-ana,#pbDossOv .ow-rep{display:block!important}#pbDossOv .doss-body{max-height:none!important;overflow:visible!important}#pbDossOv .doss-tabpane{display:block!important;margin-bottom:20px}}';
  function ensureCss() { if (document.getElementById('pbOwCss')) return; var s = document.createElement('style'); s.id = 'pbOwCss'; s.textContent = CSS; document.head.appendChild(s); }
  function hue(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }

  /* ---------- QUIZ (fabriqué à partir du dossier, instantané et hors ligne) ---------- */
  function quizQs(D) {
    var Q = [], P = D.personnages || [], R = D.resume || [], TH = D.themes || [], C = D.citations || [];
    function opts(right, pool) { var o = shuffle(pool.filter(function (x) { return x !== right; })).slice(0, 3); o.push(right); return shuffle(o); }
    shuffle(P).slice(0, 3).forEach(function (p) { if (P.length < 4) return; var nm = plain(p.nom), first = nm.split(/[ \/(,]/)[0];
      var role = cut(plain(p.role), 170).replace(new RegExp(first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…');
      Q.push({ q: 'Qui est ce personnage ?', b: role, o: opts(nm, P.map(function (x) { return plain(x.nom); })), r: nm, e: nm + ' — ' + cut(plain(p.role), 220) }); });
    shuffle(R).slice(0, 3).forEach(function (r) { if (R.length < 4) return; var t = plain(r.titre), s = (plain(r.texte).match(/[^.!?]+[.!?]+/g) || []).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 40; });
      var ev = s[1] || s[0]; if (!ev) return;
      Q.push({ q: 'Dans quelle partie de l\'œuvre se passe ce moment ?', b: cut(ev, 220), o: opts(t, R.map(function (x) { return plain(x.titre); })), r: t, e: 'Partie ' + (r.ch || '') + ' : « ' + t + ' ».' }); });
    shuffle(TH).slice(0, 2).forEach(function (t) { if (TH.length < 4) return; var tt = plain(t.t);
      Q.push({ q: 'Quel thème de l\'œuvre est décrit ici ?', b: cut(plain(t.d), 200), o: opts(tt, TH.map(function (x) { return plain(x.t); })), r: tt, e: tt + ' : ' + cut(plain(t.d), 220) }); });
    shuffle(C).slice(0, 2).forEach(function (c) { if (C.length < 4) return; var nt = cut(plain(c.note), 140);
      Q.push({ q: 'Que montre cette citation ?', b: plain(c.c), o: opts(nt, C.map(function (x) { return cut(plain(x.note), 140); })), r: nt, e: nt }); });
    var SY = (D.analyse && D.analyse.symboles) || [];
    shuffle(SY).slice(0, 2).forEach(function (y) { if (SY.length < 4) return; var d = cut(plain(y.d), 140);
      Q.push({ q: 'Que symbolise « ' + plain(y.t) + ' » dans l\'œuvre ?', o: opts(d, SY.map(function (x) { return cut(plain(x.d), 140); })), r: d, e: plain(y.t) + ' : ' + plain(y.d) }); });
    var RG = (D.analyse && D.analyse.registres) || [];
    shuffle(RG).slice(0, 1).forEach(function (y) { if (RG.length < 4) return; var t = plain(y.t);
      Q.push({ q: 'Quel registre (tonalité) correspond à cette description ?', b: cut(plain(y.d), 180), o: opts(t, RG.map(function (x) { return plain(x.t); })), r: t, e: t + ' : ' + plain(y.d) }); });
    Q.push({ q: 'Qui a écrit « ' + D.titre + ' » et quand ?', o: shuffle([D.auteur + ' (' + D.publication + ')'].concat(works().filter(function (w) { return w.D.titre !== D.titre; }).map(function (w) { return w.D.auteur + ' (' + w.D.publication + ')'; })).concat([D.auteur + ' (' + (+D.publication + 12) + ')'])).slice(0, 4), r: D.auteur + ' (' + D.publication + ')', e: D.auteur + ', ' + D.publication + '. ' + plain(D.genre) + '.' });
    if (Q[Q.length - 1].o.indexOf(Q[Q.length - 1].r) < 0) Q[Q.length - 1].o[0] = Q[Q.length - 1].r;
    return shuffle(Q).slice(0, 12);
  }
  function runQuiz(box, D) {
    var Q = quizQs(D), i = 0, score = 0;
    function show() {
      if (i >= Q.length) { var pc = Math.round(100 * score / Q.length);
        box.innerHTML = '<div class="ow-q" style="text-align:center"><div style="font-size:2.4rem">' + (pc >= 80 ? '🏆' : pc >= 50 ? '👍' : '📚') + '</div><div class="qq" style="font-size:1.2rem">' + score + ' / ' + Q.length + '</div><p class="doss-meta">' + (pc >= 80 ? 'Excellent, tu maîtrises l\'œuvre !' : pc >= 50 ? 'Bien ! Relis les parties où tu as hésité.' : 'Écoute le résumé puis réessaie : ça va venir.') + '</p><div class="ow-row" style="justify-content:center"><button class="ow-btn p" type="button" data-again>🔁 Nouveau quiz</button></div></div>';
        try { if (window.PB_award && score) window.PB_award(score * 2, 'Quiz œuvre : ' + D.titre); } catch (e) {}
        box.querySelector('[data-again]').addEventListener('click', function () { runQuiz(box, D); }); return; }
      var q = Q[i];
      box.innerHTML = '<div class="ow-q"><div class="qn">Question ' + (i + 1) + ' / ' + Q.length + ' · score ' + score + '</div><div class="qq">' + esc(q.q) + '</div>' + (q.b ? '<blockquote>' + esc(q.b) + '</blockquote>' : '') + '<div class="ow-opts">' + q.o.map(function (o, k) { return '<button type="button" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="ow-fb" hidden></div><div class="ow-row" hidden><button class="ow-btn p" type="button" data-next>Suivant →</button></div></div>';
      box.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () {
        var ok = q.o[+b.getAttribute('data-k')] === q.r; if (ok) score++;
        box.querySelectorAll('[data-k]').forEach(function (x) { x.disabled = true; if (q.o[+x.getAttribute('data-k')] === q.r) x.classList.add('ok'); }); if (!ok) b.classList.add('ko');
        var fb = box.querySelector('.ow-fb'); fb.hidden = false; fb.innerHTML = (ok ? '✅ <b>Bravo.</b> ' : '❌ <b>Pas tout à fait.</b> ') + esc(q.e);
        box.querySelector('.ow-row').hidden = false; }); });
      box.querySelector('[data-next]').addEventListener('click', function () { i++; show(); });
    }
    show();
  }

  /* ---------- explications (passage sélectionné, passage collé, question libre) ---------- */
  function explain(D, passage, where) {
    var sys = PROF + 'Voici la fiche de l\'œuvre :\n' + fiche(D, 10000) + '\n\nL\'élève veut comprendre un passage. Explique-le PRÉCISÉMENT selon CETTE œuvre, en 180 à 300 mots, avec ces parties : ### Où sommes-nous ? (moment de l\'œuvre, personnages présents) ### Ce que dit le passage (reformulation simple) ### Ce qu\'il faut comprendre (sens, enjeux, place dans l\'intrigue) ### Procédés et effets (2 ou 3, seulement si c\'est un extrait littéraire) ### Lien avec les thèmes ### Question possible à l\'examen (une question + éléments de réponse). N\'invente aucun fait absent de la fiche ; si le passage ne semble pas venir de cette œuvre, dis-le gentiment.';
    return ai(sys, (where ? 'Contexte : ' + where + '.\n' : '') + 'Passage : « ' + passage.slice(0, 1800) + ' »');
  }
  function askWork(D, q) {
    var sys = PROF + 'Voici la fiche de l\'œuvre « ' + D.titre + ' » :\n' + fiche(D, 11000) + '\n\nRéponds à la question de l\'élève PRÉCISÉMENT en t\'appuyant sur la fiche (indique la partie ou le chapitre concerné, les personnages exacts). Reste concis (120 à 280 mots sauf si on te demande un plan ou un sujet complet). Termine par une courte question pour vérifier qu\'il a compris. Si l\'information n\'est pas dans la fiche, dis-le au lieu d\'inventer.';
    return ai(sys, q);
  }
  function answerInto(box, p) {
    box.innerHTML = '<div class="ow-load">Brio réfléchit…</div>';
    return p.then(function (t) { box.innerHTML = t ? md(t) + '<div class="ow-row"><button class="ow-btn" type="button" data-chat>💬 Continuer dans le chat</button></div>' : '<p>Impossible de joindre l\'IA pour le moment. Vérifie ta connexion et réessaie.</p>';
      return t; });
  }

  /* ---------- LE DOSSIER ---------- */
  function open(key, tab) {
    var D = (window.PB_OEUVRES || {})[key]; if (!D) return; ensureCss(); manifest();
    var old = document.getElementById('pbDossOv'); if (old) old.remove(); stopAudio();
    var w = works().filter(function (x) { return x.key === key; })[0]; CUR = w;
    var T = tracks(w), R = D.resume || [];
    var ov = document.createElement('div'); ov.id = 'pbDossOv'; ov.className = 'doss-ov'; w.ov = ov;
    var AN = D.analyse || null, chA = (AN && AN.ch) || [];
    var tabs = [['resume', '📖 Résumé'], AN && ['ana', '🔬 Analyse'], ['rep', '🧭 Repères'], ['persos', '👥 Personnages'], ['themes', '💡 Thèmes'], ['cits', '❝ Citations'], ['meth', '🧠 Méthode'], AN && ['exam', '📝 Examen'], ['quiz', '🎯 Quiz'], ['ask', '🤖 Questions']].filter(Boolean);
    var resume = '<div class="doss-tabpane" data-p="resume"><div class="doss-meta">' + esc(plain(D.genre)) + ' · ' + esc(D.auteur) + ' (' + esc(D.publication) + ') · Cadre : ' + esc(plain(D.cadre)) + '</div>'
      + '<p class="ow-tip">✍️ <b>Sélectionne</b> une phrase pour obtenir son explication · 🎧 touche ▶ pour écouter le résumé et l\'analyse avec la voix de Pierre.' + (AN ? ' <button type="button" class="ow-anaall" data-anaall>🔍 Afficher toutes les analyses</button>' : '') + '</p>'
      + '<div class="ow-pres" data-i="0"><button class="ow-play" type="button" data-play="0">▶</button><b>Narration.</b> ' + D.narration + '</div>'
      + R.map(function (r, i) { return '<div class="doss-ch" data-i="' + (i + 1) + '"><button class="ow-play" type="button" data-play="' + (i + 1) + '">▶</button><span class="cn">' + esc(r.ch || i + 1) + '</span><span class="ct">' + esc(plain(r.titre)) + '</span><p>' + r.texte + '</p>' + (chA[i] ? '<button type="button" class="ow-anab" data-ana>🔍 Analyse de ce passage</button><div class="ow-ana" hidden>' + chA[i] + '</div>' : '') + '</div>'; }).join('') + '</div>';
    function sec(ic, t, body) { return '<div class="ow-sec"><h4 class="ow-h">' + ic + ' ' + t + '</h4>' + body + '</div>'; }
    function cards(list) { return '<div class="ow-cards">' + (list || []).map(function (x) { return '<div class="ow-card"><b>' + esc(plain(x.t)) + '</b><span>' + x.d + '</span></div>'; }).join('') + '</div>'; }
    var ana = AN ? '<div class="doss-tabpane" data-p="ana" hidden>'
      + '<div class="ow-ess"><b>L\'essentiel</b><p>' + AN.essentiel + '</p></div>'
      + sec('🏗️', 'Structure de l\'œuvre', '<p>' + AN.structure + '</p>')
      + sec('🎙️', 'Narration et point de vue', '<p>' + AN.narration + '</p>')
      + sec('🎭', 'Registres (tonalités)', cards(AN.registres))
      + sec('✒️', 'Écriture et procédés', cards(AN.ecriture))
      + sec('🔑', 'Symboles', cards(AN.symboles))
      + sec('👥', 'Analyse des personnages', cards(AN.persos))
      + sec('🌍', 'Portée et actualité', '<p>' + AN.portee + '</p>') + '</div>' : '';
    var exam = AN ? '<div class="doss-tabpane" data-p="exam" hidden><p class="ow-tip">📝 Questions qui tombent souvent au régional : réfléchis, écris ta réponse, puis compare ou demande à Brio de la corriger.</p>'
      + (AN.questions || []).map(function (q, k) { return '<div class="ow-qa" data-qa="' + k + '"><div class="qh"><span class="qn2">' + (k + 1) + '</span><b>' + esc(q.q) + '</b></div><div class="ow-row"><button type="button" class="ow-btn" data-rev>👁️ Voir la réponse</button><button type="button" class="ow-btn" data-train>✍️ M\'entraîner</button></div><div class="ow-rep" hidden>' + q.r + '</div><div class="ow-train" hidden><textarea class="ow-ta" placeholder="Écris ta réponse ici…"></textarea><div class="ow-row"><button type="button" class="ow-btn p" data-corr>Corriger ma réponse</button></div><div class="ow-ans"></div></div></div>'; }).join('')
      + '<h4 class="ow-h" style="margin-top:20px">✍️ Sujets de production écrite</h4>'
      + (AN.sujets || []).map(function (sj) { return '<div class="ow-qa"><div class="qh"><span class="qn2">✎</span><b>' + esc(sj.q) + '</b></div><div class="ow-row"><button type="button" class="ow-btn" data-rev>🧭 Voir un plan</button></div><div class="ow-rep" hidden><ol>' + sj.plan.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div></div>'; }).join('') + '</div>' : '';
    var rep = '<div class="doss-tabpane" data-p="rep" hidden><h4 class="ow-h">🪪 Carte d\'identité</h4><dl class="ow-id"><dt>Auteur</dt><dd>' + esc(D.auteur) + '</dd><dt>Publication</dt><dd>' + esc(D.publication) + '</dd><dt>Genre</dt><dd>' + esc(plain(D.genre)) + '</dd><dt>Cadre</dt><dd>' + esc(plain(D.cadre)) + '</dd><dt>Narration</dt><dd>' + esc(cut(plain(D.narration), 260)) + '</dd></dl>'
      + '<h4 class="ow-h">🧵 Le fil de l\'histoire <small class="doss-meta">(touche une étape pour la lire)</small></h4><div class="ow-tl">' + R.map(function (r, i) { return '<button type="button" data-go="' + (i + 1) + '"><small>' + esc(r.ch || i + 1) + '</small>' + esc(plain(r.titre)) + '</button>'; }).join('') + '</div>'
      + '<h4 class="ow-h">💡 L\'œuvre en idées clés</h4><div class="ow-chips">' + (D.themes || []).map(function (t) { return '<span>' + esc(plain(t.t)) + '</span>'; }).join('') + '</div>'
      + (D.contexte ? '<h4 class="ow-h">🌍 Contexte</h4><p style="font-size:.92rem">' + esc(plain(D.contexte)) + '</p>' : '') + '</div>';
    var persos = '<div class="doss-tabpane" data-p="persos" hidden><div class="ow-pgrid">' + (D.personnages || []).map(function (p) { var n = plain(p.nom); return '<div class="ow-pc"><span class="ow-av" style="background:hsl(' + hue(n) + ',55%,48%)">' + esc(n.replace(/^(Lalla|Sidi|Moulay|L'|Le|La)\s*/i, '').charAt(0).toUpperCase()) + '</span><b>' + esc(n) + '</b><span>' + esc(plain(p.role)) + '</span></div>'; }).join('') + '</div></div>';
    var themes = '<div class="doss-tabpane" data-p="themes" hidden>' + (D.themes || []).map(function (t) { return '<div class="doss-item"><b>' + esc(plain(t.t)) + '.</b> ' + esc(plain(t.d)) + '</div>'; }).join('') + '</div>';
    var cits = '<div class="doss-tabpane" data-p="cits" hidden>' + (D.citations || []).map(function (c) { return '<div class="doss-cit"><div class="q">' + esc(plain(c.c)) + '</div><div class="n">' + esc(plain(c.note)) + '</div></div>'; }).join('') + (D.contexte ? '<div class="doss-meta" style="margin-top:12px">Contexte : ' + esc(plain(D.contexte)) + '</div>' : '') + '</div>';
    var meth = '<div class="doss-tabpane" data-p="meth" hidden>' + (D.methodo || []).map(function (m) { return '<div class="doss-item">' + esc(plain(m)) + '</div>'; }).join('') + '</div>';
    var P = D.personnages || [], TH = D.themes || [], n1 = P[0] ? plain(P[0].nom).split(/[\/(,]/)[0].trim() : '', n2 = P[1] ? plain(P[1].nom).split(/[\/(,]/)[0].trim() : '';
    var sugg = ['Résume-moi toute l\'œuvre en 10 lignes', 'Explique le dénouement et sa signification', n1 && 'Quel est le rôle de ' + n1 + ' dans l\'œuvre ?', n1 && n2 && 'Compare ' + n1 + ' et ' + n2, TH[0] && 'Explique le thème « ' + plain(TH[0].t) + ' » avec des exemples précis', 'Donne-moi un sujet type du régional avec un plan détaillé', 'Quelles sont les 5 choses à retenir absolument ?'].filter(Boolean);
    var ask = '<div class="doss-tabpane" data-p="ask" hidden><h4 class="ow-h">🤖 Pose ta question sur « ' + esc(D.titre) + ' »</h4><p class="doss-meta">Brio connaît tout le dossier de l\'œuvre et te répond précisément.</p><div class="ow-chips">' + sugg.map(function (s) { return '<button type="button" data-sg>' + esc(s) + '</button>'; }).join('') + '</div>'
      + '<textarea class="ow-ta" data-q placeholder="Ex. : Pourquoi ' + esc(n1 || 'le héros') + ' agit-il ainsi ?"></textarea><div class="ow-row"><button class="ow-btn p" type="button" data-askgo>Demander à Brio</button></div><div class="ow-ans" data-ans></div>'
      + '<h4 class="ow-h" style="margin-top:22px">📖 Explique un passage de ton livre</h4><p class="doss-meta">Recopie ou colle un passage : Brio le situe dans l\'œuvre, l\'explique, montre les procédés et te propose une question d\'examen.</p><textarea class="ow-ta" data-ps placeholder="Colle ici le passage…" style="min-height:100px"></textarea><div class="ow-row"><button class="ow-btn p" type="button" data-psgo>Expliquer ce passage</button></div><div class="ow-ans" data-psans></div></div>';
    var quiz = '<div class="doss-tabpane" data-p="quiz" hidden><div class="ow-q" style="text-align:center"><div style="font-size:2.2rem">🎯</div><div class="qq">12 questions sur « ' + esc(D.titre) + ' »</div><p class="doss-meta">Personnages, moments clés, thèmes et citations — un quiz différent à chaque fois.</p><div class="ow-row" style="justify-content:center"><button class="ow-btn p" type="button" data-qstart>Commencer</button></div></div></div>';
    ov.innerHTML = '<div class="doss-modal" role="dialog" aria-label="' + esc(D.titre) + '"><div class="doss-head"><div><div class="dt">' + esc(D.titre) + '</div><div class="da">' + esc(D.auteur) + ' · Dossier de révision</div></div><button class="doss-x" type="button" aria-label="Fermer">&times;</button>'
      + '<div class="ow-hbtns"><button type="button" class="w" data-all>🎧 Écouter tout le résumé</button><button type="button" data-tabgo="quiz">🎯 Quiz</button><button type="button" data-tabgo="ask">🤖 Poser une question</button></div></div>'
      + '<div class="doss-tabs" role="tablist">' + tabs.map(function (t, i) { return '<button class="doss-tab' + (i ? '' : ' on') + '" type="button" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'
      + '<div class="doss-body">' + resume + ana + rep + persos + themes + cits + meth + exam + quiz + ask + '</div>'
      + '<div class="ow-note" hidden></div>'
      + '<div class="ow-player" hidden style="position:relative"><div class="ow-bar"><i></i></div><button type="button" data-pp>⏸</button><span class="ow-pt"></span><button type="button" data-nx title="Partie suivante">⏭</button><button type="button" data-rate title="Vitesse">1×</button><button type="button" data-st title="Arrêter">✖</button></div>'
      + '<div class="doss-foot"><button class="doss-btn" type="button" data-print>🖨️ Imprimer</button><button class="doss-btn p" type="button" data-close>Fermer</button></div></div>';
    document.body.appendChild(ov); try { document.body.classList.add('noscroll'); } catch (e) {}
    var body = ov.querySelector('.doss-body');
    function go(t) { ov.querySelectorAll('.doss-tab').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-t') === t); }); ov.querySelectorAll('.doss-tabpane').forEach(function (p) { p.hidden = p.getAttribute('data-p') !== t; }); body.scrollTop = 0; var tb = ov.querySelector('.doss-tab[data-t="' + t + '"]'); try { tb.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) {} }
    ov.querySelectorAll('.doss-tab').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-t')); }); });
    ov.querySelectorAll('[data-tabgo]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-tabgo')); }); });
    ov.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go('resume'); var c = ov.querySelector('.doss-ch[data-i="' + b.getAttribute('data-go') + '"]'); if (c) { c.scrollIntoView({ block: 'center' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); } }); });
    /* audio */
    ov.querySelectorAll('[data-play]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-play');
      if (A.idx === i && A.synth) synthToggle(); else if (A.idx === i && playing()) { A.el.pause(); paintAudio(); } else if (A.idx === i && A.el && A.el.paused && A.el.src) { A.el.play(); } else playTrack(i, 'one'); }); });
    ov.querySelector('[data-all]').addEventListener('click', function () { if (A.mode === 'all' && A.idx >= 0 && A.synth) synthToggle(); else if (A.mode === 'all' && playing()) { A.el.pause(); paintAudio(); } else if (A.mode === 'all' && A.idx >= 0 && A.el && A.el.paused) A.el.play(); else { go('resume'); playTrack(0, 'all'); } });
    ov.querySelector('[data-pp]').addEventListener('click', function () { if (A.synth) { synthToggle(); return; } if (!A.el) return; if (A.el.paused) A.el.play(); else A.el.pause(); });
    ov.querySelector('[data-nx]').addEventListener('click', function () { if (A.idx >= 0 && A.idx + 1 < T.length) playTrack(A.idx + 1, A.mode || 'one'); });
    ov.querySelector('[data-st]').addEventListener('click', stopAudio);
    ov.querySelector('[data-rate]').addEventListener('click', function () { var r = [1, 1.1, 0.9], k = (r.indexOf(A.rate) + 1) % r.length; A.rate = r[k]; if (A.el) A.el.playbackRate = A.rate; this.textContent = String(A.rate).replace('.', ',') + '×'; });
    paintAudio(); manifest().then(paintAudio);
    /* quiz */
    ov.querySelector('[data-qstart]').addEventListener('click', function () { runQuiz(ov.querySelector('[data-p="quiz"]'), D); });
    /* analyses par partie */
    ov.querySelectorAll('[data-ana]').forEach(function (b) { b.addEventListener('click', function () { var a = b.nextElementSibling; a.hidden = !a.hidden; b.textContent = a.hidden ? '🔍 Analyse de ce passage' : '▲ Masquer l\'analyse'; }); });
    var aa = ov.querySelector('[data-anaall]'); if (aa) aa.addEventListener('click', function () { var show = /Afficher/.test(aa.textContent);
      ov.querySelectorAll('.ow-ana').forEach(function (a) { a.hidden = !show; a.previousElementSibling.textContent = show ? '▲ Masquer l\'analyse' : '🔍 Analyse de ce passage'; }); aa.textContent = show ? '🔍 Masquer les analyses' : '🔍 Afficher toutes les analyses'; });
    /* examen */
    ov.querySelectorAll('.ow-qa').forEach(function (box) {
      var rv = box.querySelector('[data-rev]'); if (rv) rv.addEventListener('click', function () { var r = box.querySelector('.ow-rep'); r.hidden = !r.hidden; });
      var tr = box.querySelector('[data-train]'); if (tr) tr.addEventListener('click', function () { var t = box.querySelector('.ow-train'); t.hidden = !t.hidden; if (!t.hidden) t.querySelector('textarea').focus(); });
      var co = box.querySelector('[data-corr]'); if (co) co.addEventListener('click', function () {
        var q = AN.questions[+box.getAttribute('data-qa')], mine = box.querySelector('textarea').value.trim(), out = box.querySelector('.ow-train .ow-ans');
        if (mine.length < 10) { box.querySelector('textarea').focus(); return; } co.disabled = true;
        var sys = PROF + 'Fiche de l\'œuvre :\n' + fiche(D, 8000) + '\n\nTu corriges la réponse d\'un élève à une question d\'examen régional. Réponse attendue (référence) : ' + plain(q.r) + '\nDonne : ### Note indicative (sur 2 ou sur 3 selon la question) ### Ce qui est juste ### Ce qui manque ou est faux ### Réponse améliorée (rédigée, courte). Sois bienveillant et précis, 150 à 250 mots.';
        answerInto(out, ai(sys, 'Question : ' + q.q + '\nRéponse de l\'élève : ' + mine)).then(function () { co.disabled = false; var c = out.querySelector('[data-chat]'); if (c) c.remove(); }); }); });
    /* questions */
    var qta = ov.querySelector('[data-q]'), qans = ov.querySelector('[data-ans]');
    function doAsk(q) { q = (q || '').trim(); if (!q) { qta.focus(); return; } var btn = ov.querySelector('[data-askgo]'); btn.disabled = true;
      answerInto(qans, askWork(D, q)).then(function () { btn.disabled = false; chatBtn(qans, q); }); }
    ov.querySelectorAll('[data-sg]').forEach(function (b) { b.addEventListener('click', function () { qta.value = b.textContent; doAsk(b.textContent); }); });
    ov.querySelector('[data-askgo]').addEventListener('click', function () { doAsk(qta.value); });
    qta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doAsk(qta.value); } });
    var pta = ov.querySelector('[data-ps]'), pans = ov.querySelector('[data-psans]');
    ov.querySelector('[data-psgo]').addEventListener('click', function () { var t = pta.value.trim(); if (t.length < 15) { pta.focus(); return; } var btn = this; btn.disabled = true;
      answerInto(pans, explain(D, t, 'passage recopié par l\'élève depuis son livre')).then(function () { btn.disabled = false; chatBtn(pans, 'Explique-moi ce passage de « ' + D.titre + ' » : « ' + t.slice(0, 600) + ' »'); }); });
    function chatBtn(box, q) { var b = box.querySelector('[data-chat]'); if (b) b.addEventListener('click', function () { close(); if (window.PB_ASK) window.PB_ASK(q + ' (œuvre : ' + D.titre + ')'); }); }
    /* sélection → explication du passage */
    var selBtn = document.createElement('button'); selBtn.type = 'button'; selBtn.className = 'ow-sel'; selBtn.hidden = true; selBtn.textContent = '📖 Expliquer ce passage'; ov.appendChild(selBtn);
    var selTxt = '', selWhere = '';
    function onSel() { var s = window.getSelection(), t = s && s.toString().trim();
      if (!t || t.length < 8 || t.length > 1800 || !s.anchorNode || !body.contains(s.anchorNode) || ov.querySelector('.ow-drawer')) { selBtn.hidden = true; return; }
      var el = s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode; if (el.closest('textarea,.ow-q,.ow-ans')) { selBtn.hidden = true; return; }
      var card = el.closest('[data-i]'), pane = el.closest('[data-p]'), i = card ? +card.getAttribute('data-i') : -1;
      selWhere = i > 0 ? 'ce passage est tiré du résumé de la partie ' + (R[i - 1].ch || i) + ' « ' + plain(R[i - 1].titre) + ' » du dossier Brio' : pane ? 'passage sélectionné dans l\'onglet « ' + (ov.querySelector('.doss-tab[data-t="' + pane.getAttribute('data-p') + '"]') || {}).textContent + ' » du dossier' : '';
      selTxt = t; var r; try { r = s.getRangeAt(0).getBoundingClientRect(); } catch (e) { return; }
      selBtn.hidden = false; var bw = selBtn.offsetWidth || 190, top = r.top - 46; if (top < 8) top = r.bottom + 10; selBtn.style.top = Math.max(8, Math.min(top, innerHeight - 50)) + 'px'; selBtn.style.left = Math.max(8, Math.min(r.left + r.width / 2 - bw / 2, innerWidth - bw - 8)) + 'px'; }
    var st; function sched() { clearTimeout(st); st = setTimeout(onSel, 250); }
    document.addEventListener('selectionchange', sched); body.addEventListener('scroll', function () { selBtn.hidden = true; });
    selBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
    selBtn.addEventListener('click', function () { selBtn.hidden = true; var t = selTxt; try { getSelection().removeAllRanges(); } catch (e) {} drawer(t, selWhere); });
    function drawer(t, where) {
      var old = ov.querySelector('.ow-drawer'); if (old) old.remove();
      var d = document.createElement('div'); d.className = 'ow-drawer';
      d.innerHTML = '<div class="dh"><b>📖 Explication du passage</b><button class="doss-btn" type="button" data-dx>✕</button></div><blockquote>« ' + esc(cut(t, 400)) + ' »</blockquote><div class="ow-ans" data-dans></div>';
      ov.querySelector('.doss-modal').appendChild(d);
      d.querySelector('[data-dx]').addEventListener('click', function () { d.remove(); });
      var box = d.querySelector('[data-dans]'); answerInto(box, explain(D, t, where)).then(function () { chatBtn(box, 'Explique-moi ce passage de « ' + D.titre + ' » : « ' + t.slice(0, 600) + ' »'); });
    }
    /* fermeture */
    function close() { stopAudio(); document.removeEventListener('selectionchange', sched); document.removeEventListener('keydown', escK); try { ov.remove(); document.body.classList.remove('noscroll'); } catch (e) {} CUR = null; }
    function escK(e) { if (e.key === 'Escape') { var dr = ov.querySelector('.ow-drawer'); if (dr) dr.remove(); else close(); } }
    document.addEventListener('keydown', escK);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.doss-x').addEventListener('click', close); ov.querySelector('[data-close]').addEventListener('click', close);
    ov.querySelector('[data-print]').addEventListener('click', function () { ov.querySelectorAll('.doss-tabpane').forEach(function (p) { p.hidden = false; }); setTimeout(function () { window.print(); }, 60); });
    if (tab) go(tab);
    return ov;
  }
  window.PB_openDossier = function (key, tab) { if (window.PB_OEUVRES && window.PB_OEUVRES[key]) return open(key, tab); loadData().then(function () { open(key, tab); }); };
  /* lien direct : page?oeuvre=antigone */
  try { var qo = new URLSearchParams(location.search).get('oeuvre'); if (qo) loadData().then(function () { var w = works().filter(function (x) { return x.slug.indexOf(slug(qo)) >= 0; })[0]; if (w) setTimeout(function () { open(w.key); }, 400); }); } catch (e) {}
})();
