/* =========================================================================
   Brio — IA : mode « Guide-moi » + vérification des QCM générés
   • Guide-moi : Brio ne donne pas la solution ; il pose UNE question à la fois,
     donne des indices gradués, vérifie les réponses de l'élève. Boutons rapides
     « Un indice », « Vérifie ma réponse », « Voir la solution ».
   • QCM vérifiés : une 2ᵉ passe de l'IA résout chaque question SANS voir le
     corrigé ; en cas de désaccord, une 3ᵉ passe tranche → la question est
     corrigée ou retirée. Badge « ✓ Réponses vérifiées ».
========================================================================= */
(function () {
  'use strict';
  if (window.BrioAI) return;
  var GK = 'brio_guide';
  function on() { try { return localStorage.getItem(GK) === '1'; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(GK, v ? '1' : '0'); } catch (e) {} paint(); }
  function ar() { return document.documentElement.lang === 'ar' || /[؀-ۿ]/.test((document.getElementById('chatInput') || {}).value || ''); }

  var PROMPT = 'MODE « GUIDE-MOI » ACTIVÉ (méthode socratique) : l\'élève veut COMPRENDRE et TROUVER LUI-MÊME. '
    + 'Ne donne JAMAIS la solution complète ni le résultat final d\'un exercice, même s\'il insiste indirectement — SAUF s\'il demande explicitement « la solution » / « montre la solution ». '
    + 'À chaque message : (1) dis brièvement ce qui est juste dans ce qu\'il a fait ; (2) pose UNE SEULE question qui le fait avancer d\'une étape, OU donne UN indice gradué '
    + '(indice 1 = piste générale, indice 2 = méthode ou propriété à utiliser, indice 3 = premier calcul amorcé) ; (3) attends sa réponse. '
    + 'Sois bref (3 à 6 lignes), chaleureux et encourageant. Quand il propose une réponse, vérifie-la précisément : si elle est juste, félicite-le et demande-lui de justifier ; '
    + 'si elle est fausse, montre OÙ est le problème (sans corriger à sa place) et relance par une question. Quand il a trouvé, termine par un récapitulatif de la méthode en 3 points. '
    + 'Pour une question de cours (définition, notion), tu peux expliquer normalement, mais vérifie sa compréhension par une petite question à la fin.';
  var CHIPS = [{ t: '💡 Un indice', s: 'Donne-moi un indice, sans la solution.' }, { t: '✅ Vérifie ma réponse', fill: 'Voici ma réponse : ' }, { t: '👁 Voir la solution', s: 'Je donne ma langue au chat : montre-moi la solution complète, étape par étape.' }];

  var CSS = '.bg-btn{position:relative}.bg-btn.on{background:var(--royal,#4b3fa7)!important;color:#fff!important;border-color:var(--royal,#4b3fa7)!important}'
    + ':root[data-theme="dark"] .bg-btn.on{color:#141019!important}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .bg-btn.on{color:#141019!important}}'
    + '.bg-pill{display:none;align-items:center;gap:6px;margin:0 10px 6px;padding:6px 10px;border-radius:10px;background:color-mix(in srgb,var(--royal,#4b3fa7) 12%,transparent);font-size:.8rem;font-weight:700;color:var(--text)}'
    + '.bg-pill.on{display:flex}.bg-pill button{margin-left:auto;border:0;background:none;color:var(--muted);font:inherit;font-size:.78rem;cursor:pointer;text-decoration:underline}'
    + '.bg-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.bg-chips button{font:inherit;font-size:.82rem;font-weight:700;border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:999px;padding:7px 12px;cursor:pointer}'
    + '.bg-chips button:hover{border-color:var(--royal)}.qz-verif{display:inline-flex;align-items:center;gap:5px;font-size:.75rem;font-weight:800;color:var(--good,#1e8266);background:color-mix(in srgb,var(--good,#1e8266) 12%,transparent);border-radius:999px;padding:3px 9px;margin:0 0 8px}';
  function css() { if (document.getElementById('bgCss')) return; var s = document.createElement('style'); s.id = 'bgCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* bouton 🧭 dans les deux barres de saisie + bandeau « Mode guide » */
  function mount() {
    css();
    [['chatMic', 'chatInput'], ['cfMic', 'cfInput']].forEach(function (p) {
      var mic = document.getElementById(p[0]); if (!mic || mic.parentNode.querySelector('.bg-btn')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'io-btn bg-btn'; b.title = 'Mode « Guide-moi » : Brio te guide pas à pas sans donner la solution'; b.textContent = '🧭';
      b.addEventListener('click', function () { setOn(!on()); var T = document.getElementById('toast'); if (T) { T.textContent = on() ? '🧭 Mode « Guide-moi » activé : Brio te guide sans donner la solution' : 'Mode guide désactivé'; T.classList.add('on'); setTimeout(function () { T.classList.remove('on'); }, 2600); } });
      mic.parentNode.insertBefore(b, mic.nextSibling);
      var bar = mic.closest('.cp-in,.cf-in'); if (bar && !bar.previousElementSibling?.classList?.contains('bg-pill')) { var pill = document.createElement('div'); pill.className = 'bg-pill'; pill.title = 'Brio te guide pas à pas sans donner la solution'; pill.innerHTML = '🧭 Mode « Guide-moi » actif <button type="button">désactiver</button>'; pill.querySelector('button').addEventListener('click', function () { setOn(false); }); bar.parentNode.insertBefore(pill, bar); }
    });
    paint();
  }
  function paint() { document.querySelectorAll('.bg-btn').forEach(function (b) { b.classList.toggle('on', on()); }); document.querySelectorAll('.bg-pill').forEach(function (p) { p.classList.toggle('on', on()); }); chips(); }
  /* boutons rapides sous la dernière réponse de Brio */
  function chips() {
    ['chatMsgs', 'cfMsgs'].forEach(function (id) {
      var box = document.getElementById(id); if (!box) return;
      var old = box.querySelector('.bg-chips'); if (old) old.remove();
      if (!on()) return; var last = box.lastElementChild; while (last && /cp-chips|bg-chips/.test(last.className)) last = last.previousElementSibling;
      if (!last || !/\bai\b/.test(last.className) || /typing|bmedia|brio-think/.test(last.className)) return;
      var w = document.createElement('div'); w.className = 'bg-chips';
      CHIPS.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c.t;
        b.addEventListener('click', function () { var inp = document.getElementById(id === 'cfMsgs' ? 'cfInput' : 'chatInput');
          if (c.fill) { if (inp) { inp.value = c.fill; inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} } return; }
          if (window.PB_ASK) window.PB_ASK(c.s); else if (inp) { inp.value = c.s; } });
        w.appendChild(b); });
      last.parentNode.insertBefore(w, last.nextSibling);
    });
  }
  var mo = null;
  function watch() { if (mo) return; try { mo = new MutationObserver(function (m) { if (m.some(function (r) { return [].some.call(r.addedNodes, function (n) { return n.nodeType === 1 && !n.classList.contains('bg-chips'); }); })) chips(); });
    ['chatMsgs', 'cfMsgs'].forEach(function (id) { var b = document.getElementById(id); if (b) mo.observe(b, { childList: true }); }); } catch (e) {} }

  /* ---------------- vérification indépendante des QCM ---------------- */
  function parseJ(raw) { var s = String(raw || ''), a = s.indexOf('['), b = s.lastIndexOf(']'); if (a < 0 || b <= a) return null; try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; } }
  var L = 'ABCDEFGH';
  function qText(q, i) { var ch = q.choix || q.choices || []; return (i + 1) + ') ' + q.q + '\n' + ch.map(function (c, k) { return L[k] + ') ' + c; }).join('\n'); }
  async function verifyQuiz(qs) {
    if (typeof window.PB_rawAI !== 'function' || !qs || !qs.length) return { questions: qs, checked: false };
    var sys = 'Tu es un vérificateur rigoureux de QCM (niveau 1ère Bac Sciences Maths, Maroc). Pour CHAQUE question, résous-la toi-même indépendamment, avec soin (fais le calcul), '
      + 'puis donne la lettre de la SEULE bonne réponse. Si aucune option n\'est juste, ou si plusieurs le sont, réponds "X". '
      + 'Réponds UNIQUEMENT en JSON pur : [{"n":1,"l":"B","c":"calcul ou raison très bref"}]';
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: qs.map(qText).join('\n\n') }]); } catch (e) { return { questions: qs, checked: false }; }
    var v = parseJ(raw); if (!v) return { questions: qs, checked: false };
    var verdict = {}; v.forEach(function (x) { if (x && x.n) verdict[+x.n - 1] = String(x.l || '').trim().toUpperCase().charAt(0); });
    var disputed = []; qs.forEach(function (q, i) { var key = L[q.correct]; if (verdict[i] && verdict[i] !== key) disputed.push(i); });
    var fixed = 0, removed = 0, drop = {};
    if (disputed.length) {
      var sys2 = 'Deux correcteurs ne sont pas d\'accord sur ces questions de QCM. Pour chacune, refais le raisonnement ENTIÈREMENT et très soigneusement, étape par étape, puis tranche. '
        + 'Réponds UNIQUEMENT en JSON pur : [{"n":1,"l":"lettre juste ou X si aucune/plusieurs","e":"explication correcte en 1 à 2 phrases"}]';
      var u2 = disputed.map(function (i) { return qText(qs[i], i) + '\nCorrecteur 1 : ' + L[qs[i].correct] + ' · Correcteur 2 : ' + verdict[i]; }).join('\n\n');
      var r2 = null; try { r2 = parseJ(await window.PB_rawAI([{ role: 'system', content: sys2 }, { role: 'user', content: u2 }])); } catch (e) {}
      var t = {}; (r2 || []).forEach(function (x) { if (x && x.n) t[+x.n - 1] = x; });
      disputed.forEach(function (i) { var x = t[i], l = x ? String(x.l || '').trim().toUpperCase().charAt(0) : 'X', idx = L.indexOf(l), q = qs[i];
        if (idx < 0 || idx >= (q.choix || q.choices || []).length) { drop[i] = 1; removed++; return; }
        if (idx !== q.correct) { q.correct = idx; fixed++; if (x.e) q.exp = String(x.e); }
      });
    }
    var out = qs.filter(function (_, i) { return !drop[i]; });
    if (out.length < 2) out = qs;   /* on ne vide jamais un QCM */
    return { questions: out, checked: true, fixed: fixed, removed: removed };
  }

  window.BrioAI = { guideOn: on, setGuide: setOn, guidePrompt: function () { return PROMPT; }, verifyQuiz: verifyQuiz, _chips: chips };
  /* Révision : bouton « Vidéo express » (60 s, format vertical) sur chaque chapitre */
  function express() {
    document.querySelectorAll('.lz-actions').forEach(function (bar) {
      if (bar.querySelector('.bx-btn')) return; var ask = bar.querySelector('[data-ask]'), m = ask && (ask.getAttribute('data-ask') || '').match(/«\s*([^»]+?)\s*»\s*\(([^,)]+)/); if (!m) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn bx-btn'; b.textContent = '🎬 Vidéo express'; b.title = 'Une vidéo de révision de 60 s (format vertical) sur ce chapitre';
      b.addEventListener('click', function () { if (window.PB_ASK) window.PB_ASK('Fais-moi une vidéo express de 60 secondes pour réviser le chapitre « ' + m[1] + ' » (' + m[2] + ') : l’essentiel du cours, la formule à retenir, le piège classique et un mini-défi.'); });
      bar.appendChild(b); });
  }
  function boot() { mount(); watch(); try { express(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
