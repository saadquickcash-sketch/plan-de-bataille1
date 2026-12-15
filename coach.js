/* =========================================================================
   Brio — Le coach du jour
   Chaque jour, 3 ou 4 tâches courtes choisies pour l'élève :
   • révision espacée de ses ERREURS de QCM (J+1, J+3, J+7, J+21 — méthode
     de répétition espacée), • cartes mémoire dues, • 5 questions sur son
     chapitre le plus faible, • refaire une erreur de son carnet / de ses parties.
   Les tâches se cochent toutes seules quand elles sont faites ; programme
   complet = bonus d'XP + flamme allumée. Données : localStorage (synchro compte).
========================================================================= */
(function () {
  'use strict';
  if (window.BrioCoach) return;
  var SK = 'brio_srs_v1', CK = 'brio_coach_v1', IV = [1, 3, 7, 21];
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function day(off) { var t = Date.now() + (off || 0) * 864e5; return new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function h32(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  /* ---------------- répétition espacée des erreurs de QCM ---------------- */
  window.addEventListener('brio-qcm-answer', function (e) {
    var d = e.detail || {}; if (!d.key) return; var srs = ls(SK, {}), it = srs[d.key];
    if (!d.ok) srs[d.key] = { b: 0, due: day(1), n: (it ? it.n || 0 : 0) + 1 };
    else if (it) { if (it.due <= day(0)) { it.b = (it.b || 0) + 1; if (it.b >= IV.length) delete srs[d.key]; else { it.due = day(IV[it.b]); } } }
    var keys = Object.keys(srs); if (keys.length > 400) keys.sort(function (a, b) { return srs[a].due < srs[b].due ? 1 : -1; }).slice(400).forEach(function (k) { delete srs[k]; });
    ss(SK, srs);
  });
  function dueSrs() { var srs = ls(SK, {}), t = day(0); return Object.keys(srs).filter(function (k) { return srs[k].due <= t; }); }

  /* ---------------- construction du programme ---------------- */
  function dueCards() { var C = window.EDU_CARDS, sched = ls('fc_sched', {}), now = Date.now(), n = 0, by = {};
    Object.keys(sched).forEach(function (id) { if (sched[id].due <= now) { n++; var k = id.split('#')[0]; by[k] = (by[k] || 0) + 1; } }); return { n: n, by: by }; }
  function weakChapter() {
    var S = window.EDU_SUBJECTS || {}, Q = window.EDU_QUIZ || {}, prog = ls('progress', {}), cands = [];
    Object.keys(prog).forEach(function (k) { if (prog[k] !== 'revoir') return; var a = k.split(':'); if (a.length === 2 && S[a[0]] && Q[a[0]] && Q[a[0]].some(function (q) { return q.ch === +a[1]; })) cands.push({ k: a[0], ch: +a[1], why: 'marqué « à revoir »' }); });
    if (!cands.length) { /* chapitre où l'élève rate le plus de questions */
      var srs = ls(SK, {}), cnt = {}; Object.keys(srs).forEach(function (key) { var a = key.split('#'), q = Q[a[0]] && Q[a[0]][+a[1]]; if (q) { var id = a[0] + ':' + q.ch; cnt[id] = (cnt[id] || 0) + (srs[key].n || 1); } });
      var best = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0]; if (best) { var b2 = best.split(':'); cands.push({ k: b2[0], ch: +b2[1], why: 'tes erreurs reviennent ici' }); } }
    if (!cands.length) { /* rotation sur les matières à fort coefficient */
      var pool = []; ['maths', 'pc', 'svt'].forEach(function (k) { (S[k] && S[k].chapters || []).forEach(function (t, i) { if ((Q[k] || []).some(function (q) { return q.ch === i; })) pool.push({ k: k, ch: i, why: 'au programme aujourd’hui' }); }); });
      if (pool.length) cands.push(pool[h32(day(0)) % pool.length]); }
    var c = cands[h32(day(0)) % Math.max(1, cands.length)]; if (!c) return null;
    c.title = (S[c.k].chapters || [])[c.ch] || 'Chapitre'; c.subj = S[c.k].label || c.k; return c;
  }
  function pickMistake() {
    var errs = ls('errors', []).filter(function (e) { return e && !e.done && e.er; });
    if (errs.length) { var e = errs[h32(day(0)) % errs.length]; return { text: e.er, corr: e.co || '', ch: e.ch || '', from: 'carnet' }; }
    var cm = ls('brio_chess_mistakes_v1', []); if (cm.length) return { chess: true };
    return null;
  }
  function build() {
    var t = [], d = dueSrs(), cards = dueCards(), w = weakChapter(), m = pickMistake();
    if (d.length) t.push({ id: 'srs', ic: '🔁', title: 'Revoir tes erreurs de QCM', sub: Math.min(d.length, 12) + ' question' + (d.length > 1 ? 's' : '') + ' que tu avais ratée' + (d.length > 1 ? 's' : '') + ' — elles reviennent au bon moment', min: Math.max(2, Math.ceil(Math.min(d.length, 12) / 2)), go: 'qcm.html?coach=srs' });
    if (w) t.push({ id: 'weak', ic: '🎯', title: '5 questions : ' + w.title, sub: w.subj + ' · ' + w.why, min: 4, go: 'qcm.html?coach=weak&k=' + encodeURIComponent(w.k) + '&ch=' + w.ch });
    if (cards.n) t.push({ id: 'cards', ic: '🃏', title: 'Réviser ' + Math.min(cards.n, 10) + ' cartes mémoire', sub: 'Elles sont dues aujourd’hui : c’est le meilleur moment pour les ancrer', min: 3, target: Math.min(cards.n, 10), go: 'flashcards.html?coach=1' });
    if (m && !m.chess) t.push({ id: 'err', ic: '✍️', title: 'Refaire une erreur de ton carnet', sub: (m.ch ? m.ch + ' · ' : '') + m.text.slice(0, 70), min: 3, ask: 'Je veux vérifier que je ne referai plus cette erreur. Mon erreur : « ' + m.text + ' »' + (m.corr ? ' (correction : « ' + m.corr + ' »)' : '') + (m.ch ? ' — chapitre : ' + m.ch : '') + '. Donne-moi UN exercice court et similaire, laisse-moi le résoudre, puis corrige-moi.' });
    else if (m && m.chess) t.push({ id: 'err', ic: '♞', title: 'Corriger une erreur de tes parties d’échecs', sub: 'Retrouve le bon coup dans une position de ta partie', min: 2, go: 'echecs.html' });
    if (t.length < 3) { var dr = ls('daily_res', null); t.push({ id: 'daily', ic: '🏆', title: 'Le défi QCM du jour', sub: '10 questions, les mêmes pour tous aujourd’hui', min: 5, go: 'qcm.html#daily', pre: dr && dr.date === new Date().toISOString().slice(0, 10) }); }
    if (t.length < 3) { var pz = ls('brio_daily_pz', null); t.push({ id: 'pz', ic: '♞', title: 'Le problème d’échecs du jour', sub: 'Un mat à trouver pour réveiller ton cerveau', min: 2, go: 'echecs.html', pre: pz && pz.d === day(0) }); }
    t = t.slice(0, 4); t.forEach(function (x) { x.done = !!x.pre; delete x.pre; });
    return { day: day(0), tasks: t, bonus: false, cards: 0 };
  }
  function state() { var c = ls(CK, null); if (!c || c.day !== day(0) || !c.tasks) { c = build(); ss(CK, c); } return c; }
  function mark(id) { var c = state(); var t = c.tasks.filter(function (x) { return x.id === id; })[0]; if (!t || t.done) return; t.done = true; ss(CK, c); finishCheck(c); render(); try { if (window.BrioNotify) window.BrioNotify.snapshot(); } catch (e) {} }
  function finishCheck(c) {
    if (c.bonus || !c.tasks.length || c.tasks.some(function (x) { return !x.done; })) return;
    c.bonus = true; ss(CK, c);
    try { if (window.PB_award) window.PB_award(25, 'programme du jour terminé 🎯'); } catch (e) {}
    setTimeout(function () { var T = document.getElementById('toast'); if (T) { T.textContent = '🎯 Programme du jour terminé ! +25 XP — à demain'; T.classList.add('on'); setTimeout(function () { T.classList.remove('on'); }, 3200); } }, 1200);
  }

  /* ---------------- détection automatique des tâches faites ---------------- */
  window.addEventListener('brio-qcm-done', function (e) { var d = e.detail || {}; if (d.coach) mark(d.coach); if (d.subj === 'daily') mark('daily'); });
  window.addEventListener('brio-xp', function (e) { var r = (e.detail && e.detail.reason) || '', c = state();
    if (/carte/.test(r)) { c.cards = (c.cards || 0) + 1; ss(CK, c); var t = c.tasks.filter(function (x) { return x.id === 'cards'; })[0]; if (t && !t.done && c.cards >= (t.target || 8)) mark('cards'); else render(); }
    if (/défi du jour/.test(r)) mark('daily');
    if (/problème résolu|leçon d'échecs/.test(r) && /echecs/.test(location.pathname)) { mark('pz'); }
  });

  /* ---------------- liens profonds (qcm.html?coach=…, flashcards.html?coach=1) ---------------- */
  function deepLinks() {
    var q = new URLSearchParams(location.search), co = q.get('coach'); if (!co) return;
    if (/\/qcm(\.html)?$/.test(location.pathname) && window.BrioQCM) {
      var Q = window.BrioQCM.Q || window.EDU_QUIZ || {}, keys = [];
      if (co === 'srs') keys = dueSrs().slice(0, 12);
      else if (co === 'weak') { var k = q.get('k'), ch = +q.get('ch'); (Q[k] || []).forEach(function (x, i) { if (x.ch === ch) keys.push(k + '#' + i); }); keys.sort(function () { return Math.random() - .5; }); keys = keys.slice(0, 5); }
      if (keys.length) setTimeout(function () { var k0 = keys[0].split('#')[0], S = window.EDU_SUBJECTS || {};
        window.BrioQCM.runKeys(keys, { exam: false, coach: co, rtl: !!(S[k0] && S[k0].lang === 'ar') });
        var box = document.getElementById('qzDaily'); if (box) box.insertAdjacentHTML('beforebegin', '<div class="co-banner">🎯 <b>Programme du jour</b> — ' + (co === 'srs' ? 'tes erreurs reviennent : montre que tu les as comprises !' : '5 questions sur ton chapitre à renforcer.') + '</div>');
        try { history.replaceState(null, '', location.pathname); } catch (e) {} }, 250);
    }
    if (/\/flashcards(\.html)?$/.test(location.pathname)) setTimeout(function () {
      var cards = dueCards(), best = Object.keys(cards.by).sort(function (a, b) { return cards.by[b] - cards.by[a]; })[0], sel = document.getElementById('fcSubj');
      if (sel && best) { sel.value = best; sel.dispatchEvent(new Event('change')); }
      var b = document.getElementById('fcStart'); if (b) b.click(); try { history.replaceState(null, '', location.pathname); } catch (e) {} }, 300);
  }

  /* ---------------- interface : carte « Ton programme du jour » ---------------- */
  var CSS = '.co-card{max-width:1080px;margin:16px auto 0;background:var(--raised,#fff);border:1px solid var(--border);border-radius:22px;padding:18px 18px 14px;box-shadow:0 10px 30px rgba(40,30,90,.08)}'
    + '.co-top{display:flex;align-items:center;gap:14px;margin-bottom:10px}.co-ring{width:58px;height:58px;flex:none;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.95rem}'
    + '.co-ring>span{width:46px;height:46px;border-radius:50%;background:var(--raised,#fff);display:grid;place-items:center}.co-top h3{margin:0;font-size:1.12rem}.co-top p{margin:2px 0 0;color:var(--muted);font-size:.84rem}'
    + '.co-t{display:flex;align-items:center;gap:12px;padding:11px 10px;border-radius:14px;cursor:pointer;transition:.15s}.co-t:hover{background:var(--surface-2)}'
    + '.co-ck{width:26px;height:26px;flex:none;border-radius:50%;border:2px solid var(--border-strong,#ccc);display:grid;place-items:center;font-size:.85rem;color:#fff}.co-t.done .co-ck{background:var(--good,#1e8266);border-color:var(--good,#1e8266)}'
    + '.co-ic{font-size:1.35rem;flex:none}.co-x{flex:1;min-width:0}.co-x b{display:block;font-size:.95rem}.co-x span{display:block;font-size:.8rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.co-t.done .co-x b{text-decoration:line-through;opacity:.55}.co-go{flex:none;font:inherit;font-weight:800;font-size:.8rem;border:0;border-radius:10px;padding:8px 12px;background:var(--royal,#4b3fa7);color:#fff;cursor:pointer}'
    + ':root[data-theme="dark"] .co-go{color:#141019}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .co-go{color:#141019}}'
    + '.co-t.done .co-go{display:none}.co-min{font-size:.72rem;color:var(--muted);flex:none}.co-bonus{margin-top:8px;font-size:.8rem;color:var(--muted);text-align:center}'
    + '.co-banner{background:linear-gradient(90deg,rgba(75,63,167,.12),rgba(255,138,0,.08));border:1px solid var(--border);border-radius:14px;padding:10px 14px;margin:0 0 12px;font-size:.9rem}'
    + '.co-vid{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;margin-top:10px;padding:11px 14px;border-radius:14px;border:1px dashed var(--royal,#4b3fa7);background:color-mix(in srgb,var(--royal,#4b3fa7) 7%,transparent);color:var(--text);font:inherit;text-align:left;cursor:pointer}.co-vid b{font-size:.92rem}.co-vid span{font-size:.78rem;color:var(--muted)}.co-vid:hover{background:color-mix(in srgb,var(--royal,#4b3fa7) 12%,transparent)}'
    + '@media(max-width:520px){.co-min{display:none}.co-card{padding:14px 12px 10px}.co-t{padding:10px 6px;gap:10px}}';
  function css() { if (document.getElementById('coCss')) return; var s = document.createElement('style'); s.id = 'coCss'; s.textContent = CSS; document.head.appendChild(s); }
  function render() {
    var host = document.getElementById('coCard'); if (!host) {
      var anchor = document.getElementById('bsCard') || document.querySelector('.lp-hero'), prog = document.querySelector('[data-brio-coach]');
      if (prog) host = prog; else if (anchor) { host = document.createElement('div'); host.id = 'coCard'; host.style.padding = '0 16px'; anchor.parentNode.insertBefore(host, anchor.nextSibling); } else return;
      host.id = 'coCard'; }
    css(); var c = state(), n = c.tasks.length, d = c.tasks.filter(function (x) { return x.done; }).length, pct = n ? d / n : 0;
    var mins = c.tasks.filter(function (x) { return !x.done; }).reduce(function (a, x) { return a + (x.min || 3); }, 0);
    host.innerHTML = '<div class="co-card"><div class="co-top"><div class="co-ring" style="background:conic-gradient(var(--good,#1e8266) ' + (pct * 360) + 'deg,var(--border) 0)"><span>' + d + '/' + n + '</span></div>'
      + '<div><h3>🎯 Ton programme du jour</h3><p>' + (d === n ? 'Tout est fait — bravo ! Reviens demain pour la suite.' : 'Choisi pour toi par Brio · ≈ ' + mins + ' min · +25 XP en bonus') + '</p></div></div>'
      + c.tasks.map(function (t, i) { return '<div class="co-t' + (t.done ? ' done' : '') + '" data-i="' + i + '"><div class="co-ck">' + (t.done ? '✓' : '') + '</div><div class="co-ic">' + t.ic + '</div><div class="co-x"><b>' + esc(t.title) + '</b><span>' + esc(t.sub) + '</span></div><span class="co-min">' + (t.min || 3) + ' min</span><button class="co-go" type="button">Go</button></div>'; }).join('')
      + (c.bonus ? '<div class="co-bonus">🔥 Programme complet : +25 XP gagnés aujourd’hui</div>' : '')
      + (function () { var w = null; try { w = weakChapter(); } catch (e) {} return w ? '<button type="button" class="co-vid" data-vid="1">🎬 <b>Ta vidéo express de la semaine</b><span>60 s sur « ' + esc(w.title) + ' » — ' + esc(w.why || 'ton point faible') + '</span></button>' : ''; })()
      + (function () { /* mode « Contrôle demain » */ var d = ls('brio_ctrl_v1', null), t0 = new Date(); t0.setHours(12, 0, 0, 0);
          var up = ((d && d.plans) || []).filter(function (p) { return p && p.date && p.real == null && (new Date(p.date + 'T12:00:00') - t0) >= 0; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
          if (!up) return '<a class="co-vid" href="examens.html#controle" style="text-decoration:none">📅 <b>Un contrôle bientôt ?</b><span>Brio te prépare un plan jusqu’au jour J, avec contrôle blanc corrigé</span></a>';
          var n = Math.round((new Date(up.date + 'T12:00:00') - t0) / 864e5), st = up.steps || {}, left = ['fiche', 'qcm', 'ex', 'blanc'].filter(function (k) { return !st[k]; }).length;
          return '<a class="co-vid" href="examens.html#controle" style="text-decoration:none">📅 <b>Contrôle de ' + (up.subject === 'pc' ? 'physique-chimie' : 'maths') + ' ' + (n === 0 ? "aujourd'hui" : n === 1 ? 'demain' : 'dans ' + n + ' jours') + '</b><span>' + (left ? left + ' étape(s) de préparation restante(s) — continue ton plan' : 'Plan terminé ✓ — ' + (up.blanc ? 'note estimée ' + String(Math.round(up.blanc.n20 * 10) / 10).replace('.', ',') + '/20' : 'bonne chance !')) + '</span></a>'; })() + '</div>';
    var vb = host.querySelector('[data-vid]'); if (vb) vb.addEventListener('click', function () { var w = weakChapter(); if (!w || !window.PB_ASK) return; window.PB_ASK('Fais-moi une vidéo express de 60 secondes pour réviser mon point faible : « ' + w.title + ' » (' + w.subj + '). Rappel du cours, la méthode, le piège classique et un mini-défi.'); });
    host.querySelectorAll('.co-t').forEach(function (row) { row.addEventListener('click', function () { var t = c.tasks[+row.getAttribute('data-i')]; if (!t || t.done) return; launch(t); }); });
  }
  function launch(t) {
    if (t.ask) { mark(t.id); if (window.PB_ASK) window.PB_ASK(t.ask); else location.href = 'index.html'; return; }
    if (t.id === 'err' || t.id === 'pz') mark(t.id === 'err' ? 'err' : 'pz-open');
    if (t.go) location.href = t.go;
  }

  window.BrioCoach = { state: state, mark: mark, rebuild: function () { ss(CK, build()); render(); }, dueSrs: dueSrs, _build: build };
  function boot() { deepLinks(); render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
