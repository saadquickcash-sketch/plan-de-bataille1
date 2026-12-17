/* =========================================================================
   Brio — VIDÉO DE CORRECTION DE LA COPIE DE L'ÉLÈVE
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
  function small(src) { return new Promise(function (res) { if (!src) { res(null); return; } var im = new Image(); im.onload = function () { try { var k = Math.min(1, 1200 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', .8)); } catch (e) { res(src); } }; im.onerror = function () { res(null); }; im.src = src; }); }

  function entries(RES) { return Object.keys(RES || {}).map(function (k) { var e = RES[k]; e.key = k; return e; }).filter(function (e) { return e && e.g; }).sort(function (a, b) { return a.si - b.si || a.qi - b.qi; }); }
  function has(RES) { return !!(window.BrioVideo && window.BrioVideo.lessonCard) && entries(RES).length > 0; }

  /* marques de l'IA → annotations de la vidéo (centre de la zone, en %) */
  function annOf(e) {
    var nImg = (e.shots || []).length, m = [];
    try { m = window.BrioAnnot && window.BrioAnnot.norm ? window.BrioAnnot.norm(e.g.marques || [], nImg) : (e.g.marques || []); } catch (x) { m = []; }
    if (!m.length) return { photo: 0, ann: [] };
    var cnt = {}; m.forEach(function (a) { cnt[a.photo] = (cnt[a.photo] || 0) + 1; });
    var best = +Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0] || 1;
    var ann = m.filter(function (a) { return a.photo === best; }).slice(0, 6).map(function (a) {
      return { x: Math.max(4, Math.min(96, (a.x0 + a.x1) / 20)), y: Math.max(3, Math.min(97, (a.y0 + a.y1) / 20)), ok: a.type === 'juste', note: cut(a.note, 70), kind: a.type }; });
    return { photo: best - 1, ann: ann };
  }

  async function slides(x, RES, info) {
    info = info || {}; var L = entries(RES), out = [], n20 = r2(info.n20 != null ? info.n20 : 0);
    var lost = L.filter(function (e) { return e.g.verdict !== 'juste'; }), good = L.length - lost.length;
    out.push({ kind: 'intro', t: 'Correction de ta copie', p: [x.matiere + ' — ' + cut(x.label.replace(/^🎲\s*/, ''), 60), 'Note : ' + fr(info.note) + ' / ' + info.total + (info.total !== 20 ? '  (' + fr(n20) + ' / 20)' : '') + (info.mention ? ' · ' + info.mention : ''), good + ' question' + (good > 1 ? 's' : '') + ' réussie' + (good > 1 ? 's' : '') + ', ' + lost.length + ' à reprendre'],
      say: 'Bonjour ! Je suis Brio, et je vais corriger ta copie avec toi. Tu as obtenu ' + fr(info.note) + ' sur ' + info.total + '. ' + (lost.length ? 'On va regarder ensemble, sur ta propre rédaction, chaque endroit où tu as perdu des points, et ce qu’il fallait écrire.' : 'Ta copie est excellente : on va voir ce qui la rend juste.') });
    /* questions à reprendre d'abord (plus de points perdus), puis 1 ou 2 réussites photographiées */
    var order = lost.slice().sort(function (a, b) { return ((+b.q.points || 0) - (+b.g.points || 0)) - ((+a.q.points || 0) - (+a.g.points || 0)); }).slice(0, 7);
    var okShots = L.filter(function (e) { return e.g.verdict === 'juste' && e.shots && e.shots.length; }).slice(0, order.length ? 1 : 3);
    var pick = order.concat(okShots).sort(function (a, b) { return a.si - b.si || a.qi - b.qi; });
    for (var i = 0; i < pick.length; i++) {
      var e = pick[i], sec = (x.sections || [])[e.si] || {}, qn = 'Exercice ' + (e.si + 1) + ' · question ' + (e.qi + 1), mx = +e.q.points || 0, pts = r2(e.g.points), fb = String(e.g.feedback || '').trim();
      var head = qn + ' : ' + fr(pts) + ' / ' + fr(mx), A = annOf(e), modele = txt(e.q.modele || '').replace(/\n/g, ' '), corr = txt(e.q.correction || '').replace(/\n/g, ' ');
      if (e.shots && e.shots.length && A.ann.length && window.BrioVideo.putImg) {
        var img = await small(e.shots[A.photo] || e.shots[0]), id = 'cv' + Date.now().toString(36) + i;
        if (img) { try { await window.BrioVideo.putImg(id, img); img = 'idb:' + id; } catch (z) {} }
        var say = qn + '. ' + (e.g.verdict === 'juste' ? 'Bravo, cette question est juste.' : 'Tu as obtenu ' + fr(pts) + ' sur ' + fr(mx) + '.') + ' ';
        say += A.ann.map(function (a, k) { var lead = a.ok ? 'Ici, c’est juste : ' : a.kind === 'faux' ? (k ? 'Et là, une erreur : ' : 'Regarde ici, sur ta copie : ') : 'Attention, ici : '; return lead + a.note.replace(/[.…]+$/, '') + '.'; }).join(' ');
        if (fb && e.g.verdict !== 'juste') say += ' ' + sentences(fb).slice(0, 2).join(' ');
        out.push({ kind: 'correction', t: head, p: (e.g.verdict !== 'juste' && fb ? [cut(fb, 120)] : e.g.verdict === 'juste' ? ['Rédaction complète et juste'] : []), img: img, ann: A.ann.map(function (a) { return { x: a.x, y: a.y, ok: a.ok, note: a.note }; }), note: fr(pts) + '/' + fr(mx), say: speak(say) });
      } else if (e.g.verdict !== 'juste') {
        var ans = String(e.ver || '').trim() || '';
        out.push({ kind: 'correction', t: head, p: [(ans ? 'Ta réponse : ' + cut(ans, 90) : 'Ta réponse était incomplète'), 'Erreur : ' + cut(fb || 'réponse à revoir', 110), 'Attendu : ' + cut(corr, 110)].filter(Boolean),
          say: speak(qn + '. Tu as obtenu ' + fr(pts) + ' sur ' + fr(mx) + '. ' + sentences(fb).slice(0, 2).join(' ') + ' La réponse attendue : ' + cut(corr, 200)) });
      }
      /* la rédaction attendue, juste après l'erreur */
      if (e.g.verdict !== 'juste' && (modele || corr)) {
        var st = e.q.modele ? stepsOf(e.q.modele) : sentences(corr).slice(0, 4).map(function (s) { return cut(s, 150); });
        out.push({ kind: 'methode', t: 'Ce qu’il fallait écrire', steps: st, p: [], say: speak('Voici la rédaction attendue. ' + st.join(' ')) });
      }
      if (out.length > 16) break;
    }
    var chs = {}; lost.forEach(function (e) { var s = (x.sections || [])[e.si]; if (s && s.titre) chs[s.titre.replace(/^(Exercice \d+|Physique|Chimie) — /, '')] = 1; });
    var revoir = Object.keys(chs).slice(0, 3);
    out.push({ kind: 'conclusion', t: 'À retenir pour le prochain contrôle', p: (revoir.length ? revoir.map(function (c) { return 'Revoir : ' + c; }) : ['Continue ainsi !']).concat(['Rédige chaque étape : Puisque…, Donc…, D’où…', 'Refais un sujet inédit pour vérifier']),
      say: (revoir.length ? 'Pour le prochain contrôle, reprends en priorité : ' + revoir.join(', ') + '. ' : 'Bravo pour cette copie. ') + 'Pense à justifier chaque étape avec les mots de liaison : puisque, donc, d’où. Et refais un sujet inédit pour vérifier que c’est acquis. À très vite !' });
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
