/* =========================================================================
   Brio — Tableau « Audience » : calculs EXACTS par période + analyses
   Données : analytics_visitors (une fiche par appareil) avec, depuis la v211,
   l'activité JOUR PAR JOUR (dy) : temps, pages, visites, heures, IA, QCM,
   examens, fonctionnalités, erreurs. Les fiches plus anciennes (sans dy) sont
   comptées comme « actives » sur leur dernière visite, sans inventer de temps.
   Les visites du propriétaire (compte admin) sont exclues par défaut.
   API : BrioInsights.prepare(vis, opt) → D ; BrioInsights.kpis(D) ; BrioInsights.render(el, D)
   ========================================================================= */
(function (root) {
  'use strict';
  var OWNER = 'saad.quickcash@gmail.com';
  var CH = {
    maths: ['Logique', 'Ensembles et applications', 'Généralités sur les fonctions', 'Barycentre', 'Produit scalaire', 'Trigonométrie', 'Suites numériques', 'Limites', 'Rotation', 'Dérivation', 'Étude de fonctions', 'Cercle (analytique)', 'Dénombrement', 'Arithmétique', 'Vecteurs de l’espace', 'Droites et plans de l’espace', 'Produit scalaire (espace)', 'Produit vectoriel'],
    pc: ['Rotation d’un solide', 'Travail et puissance', 'Énergie cinétique', 'Énergie potentielle et mécanique', 'Énergie interne', 'Transferts thermiques', 'Mesure en chimie', 'Quantité de matière', 'Conductance', 'Suivi d’une transformation', 'Énergie électrique', 'Circuit électrique', 'Champ magnétique', 'Force de Laplace', 'Lentilles et optique', 'Acides et bases', 'Oxydoréduction', 'Dosages', 'Chimie organique']
  };
  var SUBJ = { maths: 'Mathématiques', pc: 'Physique-Chimie', svt: 'SVT', fr: 'Français', ar: 'Arabe', en: 'Anglais', philo: 'Philosophie', hg: 'Histoire-Géo', islam: 'Éducation islamique', daily: 'Défi du jour', autre: 'Autre' };
  var EV = { xp_cartes: '🃏 Cartes mémoire révisées', xp_qcm: '🎯 Points gagnés en QCM', qcm_fini: '🎯 QCM terminés', xp_examen: '📝 Examens / contrôles notés', xp_cours: '📘 Leçons étudiées', xp_echecs: '♞ Échecs (leçons, problèmes)', xp_video: '🎬 Vidéos regardées',
    xp_code: '⌨️ Programmation', xp_pomodoro: '⏱️ Sessions de concentration', xp_coran: '📖 Coran', xp_atelier: '✍️ Atelier de rédaction', xp_autre: '⭐ Autres actions récompensées',
    examen_inedit: '🎲 Sujets inédits corrigés', examen_banque: '📚 Contrôles de la banque corrigés', examen_plan: '📅 « Contrôle demain » corrigés', examen_classe: '🏫 Contrôles de classe corrigés', examen_officiel: '🏛️ Examens régionaux corrigés', examen_blanc: '📝 Examens blancs corrigés',
    copie_modele: '📝 Copies modèles ouvertes', sujet_inedit: '🎲 Sujets inédits lancés', video_copie: '🎬 Vidéos de correction de copie', video_copie_vue: '🎬 Vidéos de copie ouvertes', banque_controles: '📚 Banque de contrôles ouverte', plan_controle: '📅 Plans « Contrôle demain » créés',
    etape_controle: '📅 Étapes de révision suivies', antibruit: '🎧 Anti-bruit basculé', ctrl_classe_cree: '🏫 Contrôles de classe préparés', ctrl_classe_publie: '🏫 Contrôles de classe publiés', examen_commence: '▶️ Examens commencés', corrige_consulte: '📖 Corrigés consultés',
    video_lancee: '🎬 Vidéos demandées', video_fabriquee: '🎬 Vidéos fabriquées', salle_rejointe: '🎙️ Salle de classe rejointe', seance_enregistree: '⏺ Séances enregistrées', photo_copie: '📷 Photos de copie envoyées',
    chess_academy_lesson: '♞ Leçons d’échecs', chess_academy_open: '♞ Académie d’échecs ouverte', qcm_defi_card: '🏆 Défis QCM partagés' };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dk(t) { var d = new Date(t); return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function dOf(k) { return new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), 12); }
  function addDays(k, n) { var d = dOf(k); d.setDate(d.getDate() + n); return dk(d.getTime()); }
  function diffDays(a, b) { return Math.round((dOf(b) - dOf(a)) / 864e5); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmtDur(sec) { sec = Math.round(sec || 0); if (sec < 60) return sec + ' s'; var m = Math.floor(sec / 60); if (m < 60) return m + ' min' + (sec % 60 && m < 10 ? ' ' + (sec % 60) + ' s' : ''); var h = Math.floor(m / 60); return h + ' h ' + pad(m % 60); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function fr(n, d) { return String(Math.round(n * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).replace('.', ','); }
  function median(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); var m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function addMap(t, s, f) { Object.keys(s || {}).forEach(function (k) { t[k] = (t[k] || 0) + (f ? f(s[k]) : (+s[k] || 0)); }); }
  function top(m, n) { return Object.keys(m).map(function (k) { return { k: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, n || 999); }
  function isAdmin(v, adminUids) { return !!(v.admin || (v.email && String(v.email).toLowerCase() === OWNER) || (v.uid && adminUids[v.uid])); }
  function chName(key) { var m = /^([a-z]+)_(\d+)$/.exec(key); if (!m) return key.replace(/_/g, ' '); var L = CH[m[1]]; return (SUBJ[m[1]] ? (m[1] === 'maths' ? 'Maths' : m[1] === 'pc' ? 'PC' : SUBJ[m[1]]) + ' · ' : '') + (L && L[+m[2]] ? L[+m[2]] : 'chapitre ' + m[2]); }

  /* ------------------------------------------------------------------ */
  function prepare(raw, opt) {
    opt = opt || {}; var now = Date.now(), today = dk(now), rangeDays = opt.days || 0, adminUids = {};
    (opt.accounts || []).forEach(function (a) { if (a.isAdmin || String(a.email || '').toLowerCase() === OWNER) adminUids[a.uid] = 1; });
    var all = (raw || []).filter(function (v) { return opt.includeAdmin || !isAdmin(v, adminUids); }), excluded = (raw || []).length - all.length;
    /* jours de la période (dates locales) ; « Tout » = tout l'historique jour par jour */
    var minDay = today; all.forEach(function (v) { Object.keys(v.dy || {}).forEach(function (k) { if (k < minDay) minDay = k; }); });
    var start = rangeDays > 0 ? addDays(today, -(rangeDays - 1)) : minDay, n = diffDays(start, today) + 1, days = [];
    for (var i = 0; i < n; i++) days.push(addDays(start, i));
    var prevStart = rangeDays > 0 ? addDays(start, -rangeDays) : null, prevEnd = rangeDays > 0 ? addDays(start, -1) : null;
    var D = { today: today, start: start, days: days, range: rangeDays, excluded: excluded, legacy: 0, vis: [], all: all,
      series: {}, heat: {}, totals: { sec: 0, views: 0, visits: 0, ai: 0, err: 0 }, prev: { active: 0, sec: 0, visits: 0, neu: 0 },
      pages: {}, pageLbl: {}, events: {}, eventUsers: {}, exams: {}, qcm: {}, aiUsers: 0, neu: 0, returning: 0, perVisitorSec: [], firstDay: {} };
    days.forEach(function (d) { D.series[d] = { act: 0, sec: 0, neu: 0, visits: 0 }; });
    all.forEach(function (v) {
      var dy = v.dy || null, mine = [], sec = 0, pages = {}, views = 0, visits = 0, ai = 0, evs = {};
      if (prevStart) { var psMs = dOf(prevStart).setHours(0, 0, 0, 0), stMs = dOf(start).setHours(0, 0, 0, 0);
        var prevAct = dy ? Object.keys(dy).some(function (k) { var o = dy[k] || {}; return k >= prevStart && k <= prevEnd && ((o.s || 0) > 0 || (o.v || 0) > 0); }) : ((v.lastSeen || 0) >= psMs && (v.lastSeen || 0) < stMs);
        if (prevAct) D.prev.active++; }
      var first = v.firstSeen ? dk(v.firstSeen) : null; if (dy) { var ks = Object.keys(dy).sort(); if (ks.length && (!first || ks[0] < first)) first = first || ks[0]; }
      D.firstDay[v._id] = first;
      if (dy) {
        Object.keys(dy).forEach(function (k) { var o = dy[k] || {};
          if (prevStart && k >= prevStart && k <= prevEnd) { D.prev.sec += o.s || 0; D.prev.visits += o.n || 0; }
          if (k < start || k > today) return;
          var act = (o.s || 0) > 0 || (o.v || 0) > 0; if (!act) return; mine.push(k);
          sec += o.s || 0; views += o.v || 0; visits += o.n || 0; ai += o.a || 0; addMap(pages, o.p);
          var S = D.series[k]; if (S) { S.act++; S.sec += o.s || 0; S.visits += o.n || 0; }
          var wd = dOf(k).getDay(); Object.keys(o.h || {}).forEach(function (h) { var key = wd + '_' + (+h.slice(1)); D.heat[key] = (D.heat[key] || 0) + (o.h[h] || 0); });
          Object.keys(o.e || {}).forEach(function (e) { evs[e] = (evs[e] || 0) + (o.e[e] || 0); });
          Object.keys(o.x || {}).forEach(function (s) { var X = D.exams[s] || (D.exams[s] = { n: 0, s: 0, u: {} }); X.n += o.x[s].n || 0; X.s += o.x[s].s || 0; X.u[v._id] = 1; });
          Object.keys(o.q || {}).forEach(function (s) { var Q = D.qcm[s] || (D.qcm[s] = { n: 0, s: 0, t: 0, u: {} }); Q.n += o.q[s].n || 0; Q.s += o.q[s].s || 0; Q.t += o.q[s].t || 0; Q.u[v._id] = 1; });
          D.totals.err += o.er || 0; });
      }
      var legacy = !dy && (rangeDays === 0 || (v.lastSeen || 0) >= dOf(start).setHours(0, 0, 0, 0));
      if (!mine.length && !legacy) return;
      if (legacy) { D.legacy++; if (rangeDays === 0) { sec = v.totalSec || 0; pages = v.perPageSec || {}; views = v.sessions || 0; visits = v.visits || v.sessions || 0; ai = v.aiMessages || 0; } }
      /* fiche « période » utilisée par les tableaux existants (temps EXACT de la période) */
      var pv = Object.assign({}, v, { totalSec: sec, perPageSec: pages, sessions: views, _visits: visits, _days: mine.length, _ai: ai, _legacy: legacy, _first: first });
      if (rangeDays > 0) pv.aiMessages = ai;
      D.vis.push(pv); D.perVisitorSec.push(sec);
      D.totals.sec += sec; D.totals.views += views; D.totals.visits += visits; D.totals.ai += ai; if (ai > 0) D.aiUsers++;
      addMap(D.pages, pages); Object.keys(v.perPageLabel || {}).forEach(function (k) { D.pageLbl[k] = v.perPageLabel[k]; });
      Object.keys(evs).forEach(function (e) { D.events[e] = (D.events[e] || 0) + evs[e]; D.eventUsers[e] = (D.eventUsers[e] || 0) + 1; });
      if (first && first >= start) { D.neu++; if (D.series[first]) D.series[first].neu++; }
      if (prevStart && first && first >= prevStart && first <= prevEnd) D.prev.neu++;
      if (mine.length >= 2) D.returning++;
    });
    D.active = D.vis.length;
    D.todayActive = D.series[today] ? D.series[today].act : 0;
    var nd = days.filter(function (d) { return d <= today; }).length || 1; D.dau = days.reduce(function (a, d) { return a + D.series[d].act; }, 0) / nd;
    D.medianSec = median(D.perVisitorSec.filter(function (s) { return s > 0; }));
    D.signed = D.vis.filter(function (v) { return v.signedIn || v.uid; }).length;
    D.accountsNew = (opt.accounts || []).filter(function (a) { var t = a.createdAt || (a.auth && a.auth.createdAt) || 0; return t && dk(t) >= start; }).length;
    D.accountsPrem = (opt.accounts || []).filter(function (a) { return a.premium; }).length;
    D.accounts = opt.accounts || [];
    return D;
  }

  /* ------------------------------------------------------------------ */
  function delta(cur, prev, label) {
    if (prev == null || !isFinite(prev)) return '';
    if (!prev && !cur) return '';
    if (!prev) return '<span class="dl up">nouveau</span>';
    var p = Math.round((cur - prev) / prev * 100); if (!p) return '<span class="dl">= ' + (label || 'période préc.') + '</span>';
    return '<span class="dl ' + (p > 0 ? 'up' : 'down') + '">' + (p > 0 ? '▲ +' : '▼ ') + p + ' %</span>';
  }
  function kpi(k, v, cls, sub) { return '<div class="kpi' + (cls ? ' ' + cls : '') + '"><div class="k">' + k + '</div><div class="v">' + v + '</div>' + (sub ? '<div class="ks">' + sub + '</div>' : '') + '</div>'; }
  function kpis(D) {
    var hasPrev = D.range > 0, P = D.prev;
    return kpi('Élèves actifs', D.active, 'accent', (hasPrev ? delta(D.active, P.active) + ' ' : '') + 'dont ' + D.todayActive + ' aujourd’hui')
      + kpi('Nouveaux visiteurs', D.neu, '', hasPrev ? delta(D.neu, P.neu) : '')
      + kpi('Visites', D.totals.visits, '', (hasPrev ? delta(D.totals.visits, P.visits) + ' ' : '') + fr(D.active ? D.totals.visits / D.active : 0, 1) + ' / élève')
      + kpi('Temps actif total', fmtDur(D.totals.sec), '', hasPrev ? delta(D.totals.sec, P.sec) : '')
      + kpi('Temps médian / élève', fmtDur(D.medianSec), '', 'moitié des élèves au-dessus')
      + kpi('Actifs / jour (moy.)', fr(D.dau, 1), '', D.active ? 'fidélité ' + pct(D.dau, D.active) + ' %' : '')
      + kpi('Revenus ≥ 2 jours', D.returning, '', pct(D.returning, D.active) + ' % des actifs')
      + kpi('Comptes', D.accounts.length, '', '+' + D.accountsNew + ' sur la période · ' + D.accountsPrem + ' Premium');
  }

  /* ---------- graphiques SVG ---------- */
  function lineChart(D) {
    var days = D.days, n = days.length; if (!n) return '';
    var W = 980, H = 220, L = 34, R = 40, T = 14, B = 30, w = W - L - R, h = H - T - B, maxA = 1, maxS = 1;
    days.forEach(function (d) { var s = D.series[d]; maxA = Math.max(maxA, s.act); maxS = Math.max(maxS, s.sec / 60); });
    var bw = Math.max(2, w / n * 0.62), x = function (i) { return L + (i + 0.5) * w / n; }, ya = function (v) { return T + h - v / maxA * h; }, ys = function (v) { return T + h - v / maxS * h; };
    var g = '', step = n > 40 ? 7 : n > 14 ? 3 : 1;
    for (var k = 0; k <= 4; k++) { var yy = T + h * k / 4; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" stroke="#2a3160" stroke-width="1"/>'; g += '<text x="' + (L - 6) + '" y="' + (yy + 4) + '" fill="#9aa0c8" font-size="11" text-anchor="end">' + Math.round(maxA * (4 - k) / 4) + '</text><text x="' + (W - R + 6) + '" y="' + (yy + 4) + '" fill="#8fd0ff" font-size="11">' + Math.round(maxS * (4 - k) / 4) + '</text>'; }
    days.forEach(function (d, i) { var s = D.series[d], tt = dOf(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' : ' + s.act + ' élève(s), ' + fmtDur(s.sec) + ', ' + s.neu + ' nouveau(x), ' + s.visits + ' visite(s)';
      g += '<rect x="' + (x(i) - bw / 2) + '" y="' + ya(s.act) + '" width="' + bw + '" height="' + (T + h - ya(s.act)) + '" rx="2" fill="url(#gA)"><title>' + esc(tt) + '</title></rect>';
      if (s.neu) g += '<rect x="' + (x(i) - bw / 2) + '" y="' + ya(s.neu) + '" width="' + bw + '" height="' + (T + h - ya(s.neu)) + '" rx="2" fill="#2fd08a" opacity=".85"><title>' + esc(tt) + '</title></rect>';
      if (i % step === 0 || i === n - 1) g += '<text x="' + x(i) + '" y="' + (H - 10) + '" fill="#9aa0c8" font-size="10.5" text-anchor="middle">' + esc(dOf(d).toLocaleDateString('fr-FR', { day: 'numeric', month: n > 31 ? 'short' : undefined }).replace('.', '')) + (n <= 31 && (i % step === 0) ? '' : '') + '</text>'; });
    var pts = days.map(function (d, i) { return x(i).toFixed(1) + ',' + ys(D.series[d].sec / 60).toFixed(1); }).join(' ');
    g += '<polyline points="' + pts + '" fill="none" stroke="#8fd0ff" stroke-width="2.2" stroke-linejoin="round"/>';
    days.forEach(function (d, i) { g += '<circle cx="' + x(i) + '" cy="' + ys(D.series[d].sec / 60) + '" r="' + (n > 40 ? 1.5 : 2.6) + '" fill="#8fd0ff"/>'; });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="Activité par jour"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#6c8cff"/></linearGradient></defs>' + g + '</svg>'
      + '<div class="legend"><span><i style="background:#7a74fb"></i>Élèves actifs (axe gauche)</span><span><i style="background:#2fd08a"></i>dont nouveaux</span><span><i style="background:#8fd0ff;height:3px"></i>Minutes de travail (axe droit)</span></div>';
  }
  var WD = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  function heatmap(D) {
    var max = 0; Object.keys(D.heat).forEach(function (k) { max = Math.max(max, D.heat[k]); }); if (!max) return '<p class="hint">Pas encore assez de données (les heures sont enregistrées depuis la v211).</p>';
    var order = [1, 2, 3, 4, 5, 6, 0], h = '<div class="heat"><div></div>';
    for (var hr = 0; hr < 24; hr++) h += '<div class="hh">' + (hr % 3 === 0 ? hr + 'h' : '') + '</div>';
    order.forEach(function (wd) { h += '<div class="hd">' + WD[wd] + '</div>'; for (var hr2 = 0; hr2 < 24; hr2++) { var v = D.heat[wd + '_' + hr2] || 0, a = v / max; h += '<div class="hc" style="background:rgba(108,140,255,' + (v ? (0.12 + 0.88 * a).toFixed(2) : '0.04') + ')" title="' + WD[wd] + ' ' + hr2 + 'h–' + (hr2 + 1) + 'h : ' + fmtDur(v) + '"></div>'; } });
    h += '</div>';
    /* créneaux forts */
    var byH = {}, byD = {}; Object.keys(D.heat).forEach(function (k) { var p = k.split('_'); byH[p[1]] = (byH[p[1]] || 0) + D.heat[k]; byD[p[0]] = (byD[p[0]] || 0) + D.heat[k]; });
    var hs = top(byH, 3).map(function (o) { return o.k + 'h'; }), ds = top(byD, 2).map(function (o) { return WD[o.k]; });
    return h + '<p class="hint" style="margin-top:8px">⏰ Heures les plus actives : <b>' + hs.join(', ') + '</b> · jours les plus actifs : <b>' + ds.join(', ') + '</b>.</p>';
  }
  function retention(D) {
    /* cohortes par semaine de 1re visite : % revenus le lendemain, dans les 7 jours, et les semaines suivantes */
    var today = D.today, act = {};
    D.all.forEach(function (v) { if (v.dy) act[v._id] = Object.keys(v.dy).filter(function (k) { var o = v.dy[k] || {}; return (o.s || 0) > 0 || (o.v || 0) > 0; }); });
    var coh = {}, tot = { n: 0, d1: 0, d1n: 0, d7: 0, d7n: 0, d30: 0, d30n: 0 };
    D.all.forEach(function (v) { var f = D.firstDay[v._id], a = act[v._id]; if (!f || !a || !a.length) return; if (diffDays(f, a[0]) > 1) return;   /* 1re visite avant le suivi jour par jour : on ne sait pas, on n'invente pas */
      var age = diffDays(f, today), set = {}; a.forEach(function (k) { set[diffDays(f, k)] = 1; });
      var wk = dk(dOf(f).getTime() - ((dOf(f).getDay() + 6) % 7) * 864e5), C = coh[wk] || (coh[wk] = { n: 0, w: [0, 0, 0, 0, 0], d1: 0, d1n: 0, d7: 0, d7n: 0 }); C.n++; tot.n++;
      var ret7 = false; for (var i = 1; i <= 7; i++) if (set[i]) ret7 = true;
      if (age >= 1) { C.d1n++; tot.d1n++; if (set[1]) { C.d1++; tot.d1++; } }
      if (age >= 7) { C.d7n++; tot.d7n++; if (ret7) { C.d7++; tot.d7++; } }
      if (age >= 30) { tot.d30n++; var r30 = false; Object.keys(set).forEach(function (d) { if (+d >= 28) r30 = true; }); if (r30) tot.d30++; }
      for (var w = 1; w <= 4; w++) if (age >= w * 7) { for (var j = w * 7; j < w * 7 + 7; j++) if (set[j]) { C.w[w]++; break; } }
    });
    if (!tot.n) return { html: '<p class="hint">Pas encore assez de données de fidélité.</p>', tot: tot };
    var ks = Object.keys(coh).sort().slice(-8), cell = function (a, b) { if (!b) return '<td class="dim">—</td>'; var p = pct(a, b); return '<td><span class="rt" style="background:rgba(47,208,138,' + (0.08 + p / 120).toFixed(2) + ')">' + p + ' %</span></td>'; };
    var t = '<div class="tablewrap"><table class="ret"><thead><tr><th>1re visite (semaine du)</th><th>Élèves</th><th>Revenus J+1</th><th>Revenus ≤ J+7</th><th>Semaine 2</th><th>Semaine 3</th><th>Semaine 4</th></tr></thead><tbody>';
    ks.forEach(function (k) { var C = coh[k], age = diffDays(k, today); t += '<tr style="cursor:default"><td>' + esc(dOf(k).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })) + '</td><td><b>' + C.n + '</b></td>' + cell(C.d1, C.d1n) + cell(C.d7, C.d7n);
      for (var w = 1; w <= 3; w++) t += age >= (w + 1) * 7 ? cell(C.w[w], C.n) : '<td class="dim">—</td>'; t += '</tr>'; });
    t += '</tbody></table></div>';
    var head = '<div class="kpis sm">' + kpi('Reviennent le lendemain', tot.d1n ? pct(tot.d1, tot.d1n) + ' %' : '—', '', tot.d1 + ' / ' + tot.d1n) + kpi('Reviennent dans la semaine', tot.d7n ? pct(tot.d7, tot.d7n) + ' %' : '—', '', tot.d7 + ' / ' + tot.d7n) + kpi('Encore là après 1 mois', tot.d30n ? pct(tot.d30, tot.d30n) + ' %' : '—', '', tot.d30n ? tot.d30 + ' / ' + tot.d30n : 'données insuffisantes') + '</div>';
    return { html: head + t, tot: tot };
  }
  function bars(rows, fmt) {
    if (!rows.length) return '<p class="hint">Aucune donnée sur cette période.</p>';
    var max = rows.reduce(function (m, r) { return Math.max(m, r.v); }, 0) || 1;
    return '<div class="bars ib">' + rows.map(function (r) { return '<div class="bar" title="' + esc(r.t || r.label) + '"><div class="lab">' + esc(r.label) + '</div><div class="track"><div class="fill" style="width:' + Math.max(1.5, r.v / max * 100).toFixed(1) + '%;' + (r.c ? 'background:' + r.c : '') + '"></div></div><div class="val">' + (fmt ? fmt(r.v, r) : r.v) + '</div></div>'; }).join('') + '</div>';
  }
  function funnel(D) {
    var V = D.vis, n = V.length; if (!n) return { html: '<p class="hint">Aucun élève actif sur la période.</p>', steps: [] };
    var acctByUid = {}; D.accounts.forEach(function (a) { acctByUid[a.uid] = a; });
    var hasLesson = function (v) { return Object.keys(v.perLessonViews || {}).length > 0 || (v.perPageSec || {}).revision > 0; };
    var hasQcm = function (v) { return Object.keys(v.qz || {}).length > 0 || (v.perPageSec || {}).qcm > 0; };
    var hasExam = function (v) { return Object.keys(v.ex || {}).length > 0; };
    var steps = [['👀 Ont visité Brio', V.length], ['📘 Ont ouvert une leçon', V.filter(hasLesson).length], ['🎯 Ont fait un QCM', V.filter(hasQcm).length], ['📝 Ont fait corriger une copie', V.filter(hasExam).length],
      ['🤖 Ont parlé au tuteur IA', V.filter(function (v) { return (v.aiMessages || v._ai) > 0; }).length], ['👤 Ont un compte', V.filter(function (v) { return v.uid; }).length], ['★ Sont Premium', V.filter(function (v) { return v.uid && acctByUid[v.uid] && acctByUid[v.uid].premium; }).length]];
    var h = '<div class="funnel">' + steps.map(function (s, i) { var p = pct(s[1], n); return '<div class="fs"><div class="fl">' + s[0] + '</div><div class="ft"><span style="width:' + Math.max(2, p) + '%"></span></div><div class="fv"><b>' + s[1] + '</b> · ' + p + ' %' + (i ? ' <small>(' + pct(s[1], steps[i - 1][1]) + ' % de l’étape préc.)</small>' : '') + '</div></div>'; }).join('') + '</div>';
    return { html: h, steps: steps };
  }

  /* ---------- analyses (texte) ---------- */
  function analyses(D, R, F) {
    var out = [], V = D.vis, n = V.length; if (!n) return out;
    var byH = {}; Object.keys(D.heat).forEach(function (k) { var h = k.split('_')[1]; byH[h] = (byH[h] || 0) + D.heat[k]; }); var th = top(byH, 1)[0];
    if (th) { var hh = +th.k, before = (hh + 23) % 24; out.push(['⏰', 'Moment idéal pour tes annonces', 'Tes élèves travaillent surtout vers <b>' + hh + 'h</b>. Programme les notifications, les défis et les nouveaux contrôles de classe vers <b>' + before + 'h30</b> : ils seront vus au bon moment.']); }
    if (R && R.tot.d1n >= 5) { var p1 = pct(R.tot.d1, R.tot.d1n); out.push(p1 < 30 ? ['🔁', 'Peu d’élèves reviennent le lendemain (' + p1 + ' %)', 'C’est le levier n°1 de croissance : un rappel push le soir (défi du jour, série 🔥 à ne pas perdre) et un « prochain pas » clair en fin de séance (« demain : 5 QCM sur ce chapitre »).'] : ['🔁', 'Bonne fidélité : ' + p1 + ' % reviennent le lendemain', 'Garde le rythme : la série de jours et le défi du jour fonctionnent. Mesure l’effet de chaque nouveauté sur ce chiffre.']); }
    var wk = {}; D.all.forEach(function (v) { Object.keys(v.wk || {}).forEach(function (k) { var w = wk[k] || (wk[k] = { n: 0, l: 0 }); w.n += v.wk[k].n || 0; w.l += v.wk[k].l || 0; }); });
    var tw = Object.keys(wk).filter(function (k) { return !/_\?$|^autre_/.test(k); }).sort(function (a, b) { return wk[b].l - wk[a].l; }).slice(0, 2);
    if (tw.length) out.push(['📉', 'Chapitres où les élèves perdent le plus de points', tw.map(function (k) { return '<b>' + esc(chName(k)) + '</b> (' + fr(wk[k].l, 1) + ' pts perdus, ' + wk[k].n + ' erreurs)'; }).join(' et ') + '. Renforce ces cours : un exemple corrigé de plus, une vidéo courte et 3 exercices progressifs.']);
    var exl = Object.keys(D.exams).map(function (s) { var X = D.exams[s]; return { s: s, a: X.n ? X.s / X.n : 0, n: X.n }; }).filter(function (o) { return o.n >= 3; }).sort(function (a, b) { return a.a - b.a; }), ex = exl[0];
    if (ex && (ex.a < 11 || (exl.length > 1 && exl[exl.length - 1].a - ex.a >= 2))) out.push(['📝', 'Matière la plus difficile : ' + esc(SUBJ[ex.s] || ex.s), 'Moyenne des copies corrigées : <b>' + fr(ex.a, 1) + '/20</b> sur ' + ex.n + ' copies. Propose un « Contrôle demain » ciblé et mets en avant la copie modèle.']);
    var mob = V.filter(function (v) { return v.device === 'Mobile'; }).length; if (pct(mob, n) >= 60) out.push(['📱', pct(mob, n) + ' % de tes élèves sont sur téléphone', 'Teste chaque nouveauté d’abord sur un petit écran Android : boutons larges, peu de texte, pages légères. L’application Play Store sera très attendue.']);
    var slow = V.filter(function (v) { return /2g|3g|éco/.test(v.net || ''); }).length; if (n >= 5 && pct(slow, n) >= 15) out.push(['📶', pct(slow, n) + ' % sont sur un réseau lent (2G/3G ou économie de données)', 'Le mode économie (salle, vidéos 720p) et des pages légères comptent beaucoup pour eux.']);
    var lw = {}, lv = {}, ll = {}; D.all.forEach(function (v) { addMap(lw, v.perLessonSec); addMap(lv, v.perLessonViews); Object.keys(v.perLessonLabel || {}).forEach(function (k) { ll[k] = v.perLessonLabel[k]; }); });
    var quick = Object.keys(lv).filter(function (k) { return lv[k] >= 5 && (lw[k] || 0) / lv[k] < 40; }).sort(function (a, b) { return lv[b] - lv[a]; }).slice(0, 2);
    if (quick.length) out.push(['⚡', 'Cours souvent quittés en moins de 40 s', quick.map(function (k) { return '<b>' + esc(ll[k] || k) + '</b> (' + lv[k] + ' ouvertures, ' + fmtDur((lw[k] || 0) / lv[k]) + ' en moyenne)'; }).join(', ') + '. Le début du cours doit accrocher : un exemple concret ou une question dès la 1re ligne.']);
    var errs = {}; D.all.forEach(function (v) { addMap(errs, v.errs); }); var te = top(errs, 1)[0];
    if (te && te.v >= 3) out.push(['🐞', 'Erreurs techniques sur la page « ' + esc(D.pageLbl[te.k] || te.k) + ' » (' + te.v + ')', 'Regarde la carte « Santé technique » ci-dessous : le message exact et le navigateur concerné y sont.']);
    var pf = {}; D.all.forEach(function (v) { Object.keys(v.perf || {}).forEach(function (k) { var o = pf[k] || (pf[k] = { n: 0, ms: 0 }); o.n += v.perf[k].n || 0; o.ms += v.perf[k].ms || 0; }); });
    var sl = Object.keys(pf).filter(function (k) { return pf[k].n >= 3 && pf[k].ms / pf[k].n > 3500; }).sort(function (a, b) { return pf[b].ms / pf[b].n - pf[a].ms / pf[a].n; })[0];
    if (sl) out.push(['🐢', 'Page lente : « ' + esc(D.pageLbl[sl] || sl) + ' » (' + fr(pf[sl].ms / pf[sl].n / 1000, 1) + ' s pour s’ouvrir)', 'Au-delà de 3 s, beaucoup d’élèves abandonnent sur téléphone : allège-la ou charge ses modules à la demande.']);
    var vers = {}; V.forEach(function (v) { if (v.ver) vers[v.ver] = (vers[v.ver] || 0) + 1; }); var latest = Object.keys(vers).sort(function (a, b) { return (+b.slice(1)) - (+a.slice(1)); })[0], old = 0; Object.keys(vers).forEach(function (k) { if (k !== latest) old += vers[k]; });
    if (old && n >= 3) out.push(['🔄', old + ' élève(s) utilisent encore une ancienne version', 'Ils l’auront à leur prochaine ouverture. Si c’est long, vérifie la mise en ligne et le fichier sw.js.']);
    if (F && F.steps.length && n >= 10) { var ai = F.steps[4][1]; if (pct(ai, n) < 25) out.push(['🤖', 'Seulement ' + pct(ai, n) + ' % utilisent le tuteur IA', 'Mets-le en avant au bon moment : « Une question sur cet exercice ? » à côté de chaque correction.']); }
    var refs = {}; V.forEach(function (v) { var r = v.src || (v.referrer && v.referrer !== 'direct' ? v.referrer : ''); if (r) refs[r] = (refs[r] || 0) + 1; }); var tr = top(refs, 1)[0];
    if (tr) out.push(['📣', 'Ta meilleure source : ' + esc(tr.k) + ' (' + tr.v + ' élève(s))', 'Partage tes liens avec ?src=… (ex. ?src=whatsapp-classe1) pour savoir exactement quel message t’amène des élèves.']);
    if (D.accounts.length && n >= 5) { var cv = pct(D.signed, n); if (cv < 40) out.push(['👤', 'Seulement ' + cv + ' % des actifs sont connectés', 'Un compte garde la progression sur tous les appareils : propose-le après un 1er succès (fin de QCM, note d’examen).']); }
    return out;
  }

  /* ---------- rendu ---------- */
  function card(title, hint, body, id) { return '<div class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + (hint ? ' <span class="hint" style="font-weight:600">— ' + hint + '</span>' : '') + '</h2>' + body + '</div>'; }
  function render(host, D) {
    var R = retention(D), F = funnel(D), A = analyses(D, R, F), h = '';
    var note = (D.legacy ? '<p class="hint">ℹ️ ' + D.legacy + ' fiche(s) d’avant la v211 n’ont pas le détail jour par jour : elles comptent comme actives' + (D.range ? ', mais leur temps n’est pas inventé' : ' (avec leur total)') + '.</p>' : '') + (D.excluded ? '<p class="hint">🙈 ' + D.excluded + ' appareil(s) du propriétaire exclus des chiffres.</p>' : '');
    h += card('💡 Ce que disent tes données', 'les actions qui feront le plus aimer Brio', A.length ? '<div class="ins">' + A.map(function (a) { return '<div class="in"><div class="ii">' + a[0] + '</div><div><b>' + a[1] + '</b><p>' + a[2] + '</p></div></div>'; }).join('') + '</div>' : '<p class="hint">Les analyses apparaîtront dès qu’il y aura quelques élèves actifs.</p>', 'insCard') ;
    h += card('📈 Activité jour par jour', 'élèves actifs, nouveaux et minutes de travail', lineChart(D) + note);
    h += card('🕐 Quand tes élèves travaillent', 'temps actif par jour de la semaine et par heure (heure du téléphone de l’élève)', heatmap(D));
    h += card('🔁 Fidélité', 'part des élèves qui reviennent après leur 1re visite', R.html);
    h += card('🎯 Parcours des élèves', 'jusqu’où vont les élèves actifs sur la période', F.html);
    /* fonctionnalités */
    var evRows = Object.keys(D.events).filter(function (k) { return D.events[k] > 0; }).map(function (k) { return { label: EV[k] || k.replace(/_/g, ' '), v: D.events[k], u: D.eventUsers[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 24);
    h += card('🧩 Fonctionnalités utilisées', 'combien de fois, et par combien d’élèves', bars(evRows, function (v, r) { return v + ' · ' + r.u + ' élève' + (r.u > 1 ? 's' : ''); }));
    /* résultats */
    var exR = Object.keys(D.exams).map(function (s) { var X = D.exams[s]; return { label: SUBJ[s] || s, v: X.n ? X.s / X.n : 0, n: X.n, u: Object.keys(X.u).length, c: X.n && X.s / X.n < 10 ? 'linear-gradient(135deg,#ff6b8b,#d6336c)' : '' }; }).sort(function (a, b) { return b.n - a.n; });
    var qR = Object.keys(D.qcm).map(function (s) { var Q = D.qcm[s]; return { label: SUBJ[s] || s, v: Q.t ? Q.s / Q.t * 100 : 0, n: Q.n, u: Object.keys(Q.u).length, c: Q.t && Q.s / Q.t < 0.5 ? 'linear-gradient(135deg,#ff6b8b,#d6336c)' : '' }; }).sort(function (a, b) { return b.n - a.n; });
    var wk = {}; D.all.forEach(function (v) { Object.keys(v.wk || {}).forEach(function (k) { var w = wk[k] || (wk[k] = { n: 0, l: 0 }); w.n += v.wk[k].n || 0; w.l += v.wk[k].l || 0; }); });
    var wR = Object.keys(wk).filter(function (k) { return !/_\?$|^autre_/.test(k); }).map(function (k) { return { label: chName(k), v: wk[k].l, n: wk[k].n }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 10);
    h += card('📝 Résultats des élèves', 'notes calculées par Brio — jamais le contenu des copies',
      '<div class="split"><div><b>Moyenne des copies corrigées (/20)</b>' + bars(exR, function (v, r) { return fr(v, 1) + '/20 · ' + r.n + ' copie' + (r.n > 1 ? 's' : ''); }) + '</div><div><b>Réussite aux QCM</b>' + bars(qR, function (v, r) { return Math.round(v) + ' % · ' + r.n + ' QCM'; }) + '</div></div>'
      + '<b style="display:block;margin-top:16px">📉 Chapitres où l’on perd le plus de points <span class="hint">(toutes périodes)</span></b>' + bars(wR, function (v, r) { return fr(v, 1) + ' pts · ' + r.n + ' erreur' + (r.n > 1 ? 's' : ''); }));
    /* appareils, réseau, versions, provenance */
    var agg = function (f) { var m = {}; D.vis.forEach(function (v) { var k = f(v); if (k) m[k] = (m[k] || 0) + 1; }); return top(m, 8).map(function (o) { return { label: o.k, v: o.v }; }); };
    var u = function (v) { return v + ' élève' + (v > 1 ? 's' : '') + ' · ' + pct(v, D.vis.length) + ' %'; };
    var small = function (v) { var w = parseInt(String(v.screen || '').split('×')[0], 10); return w ? (w < 380 ? 'Téléphone compact (< 380 px)' : w < 768 ? 'Téléphone' : w < 1100 ? 'Tablette / petit PC' : 'Grand écran') : ''; };
    h += card('📱 Appareils et connexion', 'pour savoir pour quels écrans et réseaux optimiser',
      '<div class="split"><div><b>Appareil</b>' + bars(agg(function (v) { return v.device; }), u) + '<b style="display:block;margin-top:12px">Système</b>' + bars(agg(function (v) { return v.os; }), u) + '<b style="display:block;margin-top:12px">Navigateur</b>' + bars(agg(function (v) { return v.browser; }), u) + '</div>'
      + '<div><b>Utilisé comme</b>' + bars(agg(function (v) { return v.app === 'android' ? '📲 Appli Android' : v.app === 'pwa' || v.pwa ? '📲 Appli installée (PWA)' : '🌐 Navigateur'; }), u) + '<b style="display:block;margin-top:12px">Réseau</b>' + bars(agg(function (v) { return v.net ? v.net.toUpperCase() : ''; }), u)
      + '<b style="display:block;margin-top:12px">Taille d’écran</b>' + bars(agg(small), u) + '<b style="display:block;margin-top:12px">Mémoire du téléphone</b>' + bars(agg(function (v) { var m = v.hw && v.hw.mem; return m ? (m <= 2 ? '≤ 2 Go (modeste)' : m <= 4 ? '3–4 Go' : '≥ 6 Go') : ''; }), u) + '</div></div>'
      + '<div class="split" style="margin-top:14px"><div><b>Version de l’application</b>' + bars(agg(function (v) { return v.ver; }), u) + '</div><div><b>Provenance</b>' + bars(agg(function (v) { return v.src ? '🔗 ' + v.src : v.referrer && v.referrer !== 'direct' ? v.referrer : 'Accès direct / appli'; }), u) + '<b style="display:block;margin-top:12px">Langue · région</b>' + bars(agg(function (v) { return (v.lang || '?') + (v.tz ? ' · ' + v.tz.split('/').pop().replace(/_/g, ' ') : ''); }), u) + '</div></div>');
    /* santé technique */
    var errs = {}, errList = [], pf = {}; D.all.forEach(function (v) { addMap(errs, v.errs); if (v.errLast && v.errLast.m) errList.push(v.errLast); Object.keys(v.perf || {}).forEach(function (k) { var o = pf[k] || (pf[k] = { n: 0, ms: 0 }); o.n += v.perf[k].n || 0; o.ms += v.perf[k].ms || 0; }); });
    errList.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    var seen = {}, errRows = errList.filter(function (e) { var k = e.m + e.p; if (seen[k]) { seen[k].n++; return false; } seen[k] = e; e.n = 1; return true; }).slice(0, 8);
    var pfRows = Object.keys(pf).filter(function (k) { return pf[k].n; }).map(function (k) { var a = pf[k].ms / pf[k].n; return { label: D.pageLbl[k] || k, v: a, n: pf[k].n, c: a > 3500 ? 'linear-gradient(135deg,#ff6b8b,#d6336c)' : a > 2000 ? 'linear-gradient(135deg,#ffcf6b,#e0a100)' : '' }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 12);
    h += card('🛠️ Santé technique', 'erreurs rencontrées par les élèves et vitesse d’ouverture des pages',
      '<div class="split"><div><b>Erreurs par page</b> <span class="hint">(' + D.totals.err + ' sur la période)</span>' + bars(top(errs, 10).map(function (o) { return { label: D.pageLbl[o.k] || o.k, v: o.v, c: 'linear-gradient(135deg,#ff6b8b,#d6336c)' }; }), function (v) { return v + ' erreur' + (v > 1 ? 's' : ''); })
      + (errRows.length ? '<b style="display:block;margin-top:12px">Dernières erreurs</b><ul class="errs">' + errRows.map(function (e) { return '<li><code>' + esc(e.m) + '</code><small>' + esc(D.pageLbl[e.p] || e.p) + ' · ' + esc(e.b || '') + ' · ' + esc(e.v || '') + (e.f ? ' · ' + esc(e.f) : '') + ' · ' + new Date(e.t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</small></li>'; }).join('') + '</ul>' : '') + '</div>'
      + '<div><b>Temps d’ouverture moyen</b> <span class="hint">(vert < 2 s, orange < 3,5 s, rouge au-delà)</span>' + bars(pfRows, function (v, r) { return fr(v / 1000, 1) + ' s · ' + r.n + ' mesure' + (r.n > 1 ? 's' : ''); }) + '</div></div>');
    host.innerHTML = h;
  }
  var API = { prepare: prepare, kpis: kpis, render: render, _: { dk: dk, retention: retention, funnel: funnel, analyses: analyses, chName: chName } };
  root.BrioInsights = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
