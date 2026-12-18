/* =========================================================================
   Brio — VIDÉO DE CORRECTION DE LA COPIE DE L'ÉLÈVE (v212 : exercice par exercice,
   question par question, copie recadrée sur chaque question, erreurs expliquées comme un prof)
   Après la correction d'un contrôle, Brio fabrique une vidéo faite pour CETTE
   copie : la photo de la rédaction de l'élève apparaît, les erreurs sont
   entourées à l'encre rouge une par une pendant que la voix les explique,
   les étapes justes sont cochées en vert, la note de la question est écrite
   dans la marge ; puis la rédaction attendue (copie modèle) et un bilan.
   Aucune donnée n'est envoyée : tout part du résultat de la correction.
   API : BrioCopieVideo.has(RES) / .open(exam, RES, info) / .slides(exam, RES, info)
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioCopieVideo) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, ' \n ').replace(/<sub>([^<]{1,8})<\/sub>/gi, '_$1'); return (d.textContent || '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').trim(); }
  /* étapes de la rédaction attendue : une ligne de la copie modèle = une étape (les longues coupées en phrases) */
  /* « v_B² » → formule KaTeX $v_{B}^2$ : vrais indices à l'écran, lus « v B au carré » par la voix */
  function texify(l) {
    var re = /([A-Za-zα-ωΔ])_([A-Za-z0-9]{1,6})(²|³)?/g; if (!re.test(l)) return l; re.lastIndex = 0;
    var out = '', last = 0, m, T = function (t) { return t ? '\\text{' + t.replace(/[{}\\%#&$^_~]/g, ' ') + '}' : ''; };
    while ((m = re.exec(l))) { out += T(l.slice(last, m.index)) + m[1] + '_{' + m[2] + '}' + (m[3] ? '^' + (m[3] === '²' ? 2 : 3) : ''); last = re.lastIndex; }
    return '$' + out + T(l.slice(last)) + '$';   /* UNE seule formule pour toute la ligne (texte + indices) */
  }
  /* une ligne avec formule s'affiche sur UNE ligne (KaTeX) : on la coupe aux mots de liaison pour qu'elle reste lisible */
  function pieces(l) { if (l.indexOf('_') < 0 || l.length <= 95) return [l]; var out = [], cur = '';
    l.split(/,\s+(?=(?:donc|d['’]où|alors|or|soit|puis|et)\b)|\s+;\s+|\.\s+/i).forEach(function (p) { p = p.trim(); if (!p) return; if (cur && (cur + ', ' + p).length > 95) { out.push(cur); cur = p; } else cur = cur ? cur + ', ' + p : p; });
    if (cur) out.push(cur); return out; }
  function stepsOf(h) { var out = []; txt(h).split(/\n+/).forEach(function (l) { l = l.trim(); if (!l) return; (l.length <= 150 ? [l] : sentences(l)).forEach(function (x) { pieces(x).forEach(function (y) { out.push(y.length > 150 ? cut(y, 150) : y); }); }); }); return out.slice(0, 6).map(texify); }
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function fr(n) { return String(r2(n)).replace('.', ','); }
  function cut(s, n) { s = String(s || '').trim(); if (s.length <= n) return s; var c = s.slice(0, n); var k = Math.max(c.lastIndexOf('. '), c.lastIndexOf(' ; ')); return (k > n * 0.5 ? c.slice(0, k + 1) : c.replace(/\s+\S*$/, '') + '…'); }
  function sentences(s) { return String(s || '').split(/(?<=[.!?])\s+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  /* texte prononçable : symboles lus en mots */
  function speak(s) {
    return String(s || '').replace(/→/g, ' ').replace(/√/g, ' racine de ').replace(/²/g, ' au carré').replace(/³/g, ' au cube').replace(/≤/g, ' inférieur ou égal à ').replace(/≥/g, ' supérieur ou égal à ')
      .replace(/≠/g, ' différent de ').replace(/⟺/g, ' équivaut à ').replace(/⟹/g, ' donc ').replace(/×/g, ' fois ').replace(/π/g, ' pi ').replace(/∞/g, ' l’infini ').replace(/[≈]/g, ' environ ')
      .replace(/−/g, ' moins ').replace(/\s+/g, ' ').trim();
  }
  function small(src) { return crop(src, null); }
  /* photo de la copie RECADRÉE sur la zone de la question (millièmes y0–y1), redimensionnée pour la vidéo */
  function crop(src, z) { return new Promise(function (res) { if (!src) { res(null); return; } var im = new Image(); im.onload = function () { try {
      var sy = z ? Math.round(im.height * z.y0 / 1000) : 0, sh = z ? Math.max(40, Math.round(im.height * (z.y1 - z.y0) / 1000)) : im.height, sw = im.width;
      var k = Math.min(1, 1400 / Math.max(sw, sh)), cv = document.createElement('canvas'); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
      var c2 = cv.getContext('2d'); c2.imageSmoothingQuality = 'high'; c2.drawImage(im, 0, sy, sw, sh, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', .85)); } catch (e) { res(src); } };
    im.onerror = function () { res(null); }; im.src = src; }); }

  function entries(RES) { return Object.keys(RES || {}).map(function (k) { var e = RES[k]; e.key = k; return e; }).filter(function (e) { return e && e.g; }).sort(function (a, b) { return a.si - b.si || a.qi - b.qi; }); }
  function has(RES) { return !!(window.BrioVideo && window.BrioVideo.lessonCard) && entries(RES).length > 0; }

  /* marques de l'IA → zone à recadrer + annotations (en % de la zone recadrée) */
  function annOf(e) {
    var nImg = (e.shots || []).length, m = [];
    try { m = window.BrioAnnot && window.BrioAnnot.norm ? window.BrioAnnot.norm(e.g.marques || [], nImg) : (e.g.marques || []); } catch (x) { m = []; }
    if (!m.length) return { photo: 0, ann: [], zone: null };
    var cnt = {}; m.forEach(function (a) { cnt[a.photo] = (cnt[a.photo] || 0) + 1; });
    var best = +Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0] || 1;
    var mine = m.filter(function (a) { return a.photo === best; }).sort(function (a, b) { return a.y0 - b.y0; }).slice(0, 6);
    /* zone de la question : des marques ± une marge, au moins 30 % de la hauteur (garder le contexte) */
    var y0 = Math.min.apply(null, mine.map(function (a) { return a.y0; })) - 70, y1 = Math.max.apply(null, mine.map(function (a) { return a.y1; })) + 70;
    if (y1 - y0 < 300) { var c = (y0 + y1) / 2; y0 = c - 150; y1 = c + 150; }
    if (y0 < 0) { y1 -= y0; y0 = 0; } if (y1 > 1000) { y0 -= y1 - 1000; y1 = 1000; } y0 = Math.max(0, y0);
    var zone = (y1 - y0 > 880) ? null : { y0: y0, y1: y1 }, Z0 = zone ? y0 : 0, ZH = zone ? (y1 - y0) : 1000;
    var ann = mine.map(function (a) {
      return { x: Math.max(4, Math.min(96, (a.x0 + a.x1) / 20)), y: Math.max(3, Math.min(97, ((a.y0 + a.y1) / 2 - Z0) / ZH * 100)), w: Math.min(94, (a.x1 - a.x0) / 10), h: Math.min(60, (a.y1 - a.y0) / ZH * 100),
        ok: a.type === 'juste', kind: a.type, note: cut(a.note, 70), why: String(a.pourquoi || '').trim(), exp: cut(String(a.attendu || '').trim(), 80) }; });
    return { photo: best - 1, ann: ann, zone: zone };
  }
  function lc(s) { s = String(s || '').trim(); return /^[A-ZÀ-Ý][a-zà-ÿ’']/.test(s) && !/^[A-ZÀ-Ý][a-zà-ÿ]*[A-Z0-9(_]/.test(s.split(' ')[0]) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function dot(s) { s = String(s || '').trim().replace(/[.…;:,]+$/, ''); return s ? s + '.' : ''; }
  function qLabel(e) { return 'Question ' + (e.si + 1) + '.' + (e.qi + 1); }
  function enonce(e) { var S = sentences(txt(e.q.q || '').replace(/\n/g, ' ')), k = -1;   /* la DEMANDE de la question (souvent la dernière phrase) */
    S.forEach(function (x, i) { if (k < 0 && /^(calcul|montr|d[ée]termin|exprim|d[ée]dui|en d[ée]dui|v[ée]rifi|donn|[ée]tabli|trouv|justifi|r[ée]sou|[ée]tudi|trac|repr[ée]sent|[ée]cri|compar|quel|que |comment|pourquoi|pr[ée]cis|indiqu|nomm|appliqu)/i.test(x)) k = i; });
    return cut((k >= 0 ? S.slice(k) : S.slice(-1)).join(' ').replace(/([A-Za-zα-ω])_\{?([A-Za-z0-9]{1,3})\}?/g, '$1$2'), 140); }
  function etapesP(g) { return (g.etapes || []).slice(0, 4).map(function (t) { var ok = t.p >= t.m, mid = t.p > 0 && !ok; return (ok ? '✓ ' : mid ? '◐ ' : '✗ ') + t.l + ' : ' + fr(t.p) + ' / ' + fr(t.m) + (!ok && t.c ? ' — ' + cut(t.c, 60) : ''); }); }
  function etapesSay(g) { var bad = (g.etapes || []).filter(function (t) { return t.p < t.m; }); if (!bad.length) return '';
    return 'Dans le barème, ' + bad.slice(0, 3).map(function (t) { return 'pour « ' + t.l + ' », tu as ' + fr(t.p) + ' sur ' + fr(t.m) + (t.c ? ' : ' + lc(t.c).replace(/[.…]+$/, '') : ''); }).join(' ; ') + '.'; }

  /* une question corrigée comme un professeur : la copie (recadrée sur la question), chaque annotation au moment où la voix l'explique */
  async function qSlides(x, e, out, full) {
    var mx = +e.q.points || 0, pts = r2(e.g.points), fb = String(e.g.feedback || '').trim(), ok = e.g.verdict === 'juste', head = qLabel(e), noteP = (ok ? '✓ ' : '') + 'Note : ' + fr(pts) + ' / ' + fr(mx);
    var A = annOf(e), corr = txt(e.q.correction || '').replace(/\n/g, ' '), modele = txt(e.q.modele || '').replace(/\n/g, ' '), en = enonce(e);
    if (e.shots && e.shots.length && A.ann.length && window.BrioVideo.putImg) {
      var img = await crop(e.shots[A.photo] || e.shots[0], A.zone), id = 'cv' + Date.now().toString(36) + out.length;
      if (img) { try { await window.BrioVideo.putImg(id, img); img = 'idb:' + id; } catch (z) {} }
      var parts = ['Question ' + (e.qi + 1) + '. ' + (en ? 'On te demandait : ' + dot(lc(en)) + ' ' : '') + 'Regarde ce que tu as écrit.'];
      var bad = 0;
      A.ann.forEach(function (a) {
        a.at = parts.length; var n = String(a.note || '').replace(/[.…]+$/, '');
        if (a.ok) parts.push('Ici, c’est juste : ' + lc(n) + '. ' + (bad ? '' : 'Bien joué.'));
        else { var lead = a.kind === 'note' ? 'Attention, ici : ' : (bad++ ? 'Et là, une autre erreur : ' : 'Regarde ici : ');
          parts.push(lead + lc(n) + '. ' + (a.why ? dot(a.why) + ' ' : '') + (a.exp ? 'Il fallait écrire : ' + dot(a.exp) : '')); }
      });
      var close = ok ? 'Ta réponse est complète : ' + fr(pts) + ' sur ' + fr(mx) + '.' : (etapesSay(e.g) || (fb ? sentences(fb).slice(0, 2).join(' ') : '')) + ' Résultat : ' + fr(pts) + ' sur ' + fr(mx) + '.';
      parts.push(close.trim());
      var P = etapesP(e.g); if (!P.length) P = ok ? ['Rédaction complète et juste'] : (fb ? [cut(fb, 120)] : []);
      out.push({ kind: 'correction', t: head, p: [noteP].concat(en ? ['On demandait : ' + cut(en, 100)] : [], P), img: img, note: fr(pts) + '/' + fr(mx),
        ann: A.ann.map(function (a) { return { x: a.x, y: a.y, w: a.w, h: a.h, ok: a.ok, kind: a.kind, note: a.note, exp: a.exp, at: a.at }; }),
        parts: parts, say: parts.join(' ') });
    } else if (!ok) {
      var ans = String(e.ver || '').trim() || '';
      out.push({ kind: 'correction', t: head, p: [noteP, (ans ? 'Ta réponse : ' + cut(ans, 90) : 'Ta réponse était incomplète'), 'Erreur : ' + cut(fb || 'réponse à revoir', 110)].concat(etapesP(e.g).slice(0, 2), ['Attendu : ' + cut(corr, 110)]).filter(Boolean),
        say: speak('Question ' + (e.qi + 1) + '. ' + (en ? 'On te demandait : ' + dot(lc(en)) + ' ' : '') + (ans ? 'Tu as répondu : ' + dot(cut(ans, 120)) + ' ' : '') + sentences(fb).slice(0, 2).join(' ') + ' ' + etapesSay(e.g) + ' La réponse attendue : ' + dot(cut(corr, 200)) + ' Tu obtiens ' + fr(pts) + ' sur ' + fr(mx) + '.') });
    } else return false;
    /* juste après l'erreur : ce qu'il fallait écrire, étape par étape */
    if (!ok && full && (modele || corr)) {
      var st = e.q.modele ? stepsOf(e.q.modele) : sentences(corr).slice(0, 4).map(function (s) { return cut(s, 150); });
      out.push({ kind: 'methode', t: 'Ce qu’il fallait écrire — ' + qLabel(e).toLowerCase(), steps: st, p: [], say: speak('Voici la rédaction attendue pour cette question. ' + st.join(' ')) });
    }
    return true;
  }

  async function slides(x, RES, info) {
    info = info || {}; var L = entries(RES), out = [], n20 = r2(info.n20 != null ? info.n20 : 0);
    var lost = L.filter(function (e) { return e.g.verdict !== 'juste'; }), good = L.length - lost.length;
    out.push({ kind: 'intro', t: 'Correction de ta copie', p: [x.matiere + ' — ' + cut(x.label.replace(/^🎲\s*|^🏫\s*/, ''), 60), 'Note : ' + fr(info.note) + ' / ' + info.total + (info.total !== 20 ? '  (' + fr(n20) + ' / 20)' : '') + (info.mention ? ' · ' + info.mention : ''), good + ' question' + (good > 1 ? 's' : '') + ' réussie' + (good > 1 ? 's' : '') + ', ' + lost.length + ' à reprendre'],
      say: 'Bonjour ! Je suis Brio, et je vais corriger ta copie avec toi, comme un professeur : exercice par exercice, question par question. Tu as obtenu ' + fr(info.note) + ' sur ' + info.total + '. ' + (lost.length ? 'Pour chaque erreur, je te montre l’endroit exact sur ta copie, je t’explique pourquoi c’est faux, puis ce qu’il fallait écrire.' : 'Ta copie est excellente : on va voir ce qui la rend juste.') });
    /* longueur raisonnable : la rédaction attendue détaillée pour les questions qui ont coûté le plus de points */
    var rank = lost.slice().sort(function (a, b) { return ((+b.q.points || 0) - (+b.g.points || 0)) - ((+a.q.points || 0) - (+a.g.points || 0)); }), FULL = {};
    rank.slice(0, 6).forEach(function (e) { FULL[e.key] = 1; });
    var secs = {}; L.forEach(function (e) { (secs[e.si] = secs[e.si] || []).push(e); });
    var sis = Object.keys(secs).map(Number).sort(function (a, b) { return a - b; });
    for (var k = 0; k < sis.length; k++) {
      var si = sis[k], Q = secs[si], sec = (x.sections || [])[si] || {}, sp = 0, sm = 0; Q.forEach(function (e) { sp += +e.g.points || 0; sm += +e.q.points || 0; });
      var tit = String(sec.titre || ('Exercice ' + (si + 1))).replace(/^(Exercice \d+)\s*—\s*/, '$1 — '), okQ = Q.filter(function (e) { return e.g.verdict === 'juste'; }), badQ = Q.length - okQ.length;
      var okNoPhoto = okQ.filter(function (e) { return !(e.shots && e.shots.length && annOf(e).ann.length); });
      out.push({ kind: 'cours', t: 'Exercice ' + (si + 1) + ' · ' + fr(sp) + ' / ' + fr(sm), p: [cut(tit.replace(/^(Exercice \d+|Physique|Chimie) — /, ''), 80), okQ.length + ' question' + (okQ.length > 1 ? 's' : '') + ' juste' + (okQ.length > 1 ? 's' : '') + (badQ ? ', ' + badQ + ' à reprendre' : '')].concat(okNoPhoto.length ? ['✓ Juste : ' + okNoPhoto.map(function (e) { return qLabel(e).replace('Question ', ''); }).join(', ')] : []),
        say: speak((k ? 'Passons à l’exercice ' : 'Commençons par l’exercice ') + (si + 1) + ' : ' + dot(lc(cut(tit.replace(/^(Exercice \d+|Physique|Chimie) — /, ''), 80))) + ' Tu y as obtenu ' + fr(sp) + ' sur ' + fr(sm) + '. '
          + (okNoPhoto.length ? (okNoPhoto.length === 1 ? 'La ' + lc(qLabel(okNoPhoto[0])) + ' est juste, bravo. ' : 'Les questions ' + okNoPhoto.map(function (e) { return (e.si + 1) + '.' + (e.qi + 1); }).join(', ') + ' sont justes, bravo. ') : '')
          + (badQ ? 'On reprend ta copie question par question.' : '')) });
      for (var j = 0; j < Q.length; j++) { if (out.length > 44) break; try { await qSlides(x, Q[j], out, !!FULL[Q[j].key]); } catch (z) {} }
    }
    var chs = {}; lost.forEach(function (e) { var s = (x.sections || [])[e.si]; if (s && s.titre) chs[s.titre.replace(/^(Exercice \d+|Physique|Chimie) — /, '')] = 1; });
    var revoir = Object.keys(chs).slice(0, 3), etl = {}; lost.forEach(function (e) { (e.g.etapes || []).forEach(function (t) { if (t.p < t.m) { var key = String(t.l).toLowerCase().replace(/\s*\/.*$/, ''); etl[key] = (etl[key] || 0) + (t.m - t.p); } }); });
    var weakStep = Object.keys(etl).sort(function (a, b) { return etl[b] - etl[a]; })[0];
    out.push({ kind: 'conclusion', t: 'À retenir pour le prochain contrôle', p: (revoir.length ? revoir.map(function (c) { return 'Revoir : ' + c; }) : ['Continue ainsi !']).concat(weakStep ? ['Point faible : ' + weakStep + ' (' + fr(etl[weakStep]) + ' pt perdus)'] : [], ['Rédige chaque étape : Puisque…, Donc…, D’où…', 'Refais un sujet inédit pour vérifier']),
      say: (revoir.length ? 'Pour le prochain contrôle, reprends en priorité : ' + revoir.join(', ') + '. ' : 'Bravo pour cette copie. ') + (weakStep ? 'Ce qui t’a coûté le plus de points, c’est l’étape « ' + weakStep + ' ». ' : '') + 'Pense à justifier chaque étape avec les mots de liaison : puisque, donc, d’où. Et refais un sujet inédit pour vérifier que c’est acquis. À très vite !' });
    return out;
  }

  var CSS = '.bcv-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,12,30,.62);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:4vh 12px}'
    + '.bcv{background:var(--surface,#fff);color:var(--text,#1d1a2b);border-radius:18px;max-width:900px;width:100%;padding:16px 16px 18px;box-shadow:0 20px 60px rgba(0,0,0,.35);position:relative}'
    + '.bcv h3{margin:0 34px 4px 0;font-size:1.1rem}.bcv p{margin:0 0 12px;color:var(--muted,#6b6880);font-size:.88rem;line-height:1.5}.bcv-x{position:absolute;right:10px;top:10px;width:32px;height:32px;border-radius:50%;border:0;background:var(--raised,#f1eff7);font-size:1.2rem;cursor:pointer;color:inherit}'
    + '.bcv-w{padding:18px;text-align:center;color:var(--muted,#6b6880)}';
  function css() { if (document.getElementById('bcvCss')) return; var s = document.createElement('style'); s.id = 'bcvCss'; s.textContent = CSS; document.head.appendChild(s); }
  async function open(x, RES, info) {
    css(); var ov = document.createElement('div'); ov.className = 'bcv-ov';
    ov.innerHTML = '<div class="bcv" role="dialog" aria-modal="true"><button class="bcv-x" type="button" aria-label="Fermer">×</button><h3>🎬 La vidéo de correction de ta copie</h3><p>Ta rédaction, corrigée à l’encre rouge par Brio : chaque erreur entourée et expliquée à voix haute, puis ce qu’il fallait écrire.</p><div class="bcv-host"><div class="bcv-w">Préparation de ta vidéo…</div></div></div>';
    document.body.appendChild(ov);
    function close() { try { window.BrioVoice && window.BrioVoice.stop && window.BrioVoice.stop(); } catch (e) {} ov.remove(); }
    ov.querySelector('.bcv-x').addEventListener('click', close); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    var sl = await slides(x, RES, info), host = ov.querySelector('.bcv-host'); host.innerHTML = '';
    var card = document.createElement('div'); card.className = 'cp-msg ai bmedia'; host.appendChild(card);
    window.BrioVideo.lessonCard(card, sl, x.lang === 'ar' ? 'ar' : 'fr', 'Correction de ma copie — ' + x.matiere, { exact: true });
    return sl;
  }
  window.BrioCopieVideo = { has: has, open: open, slides: slides, _annOf: annOf };
})();
