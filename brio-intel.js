/* =========================================================================
   BRIO INTELLIGENCE — moteur d'apprentissage adaptatif (v245, lot 2)
   Une compétence = un chapitre du programme (EDU_SUBJECTS). Le moteur RELIT les données déjà produites par Brio,
   sans les dupliquer : réponses aux QCM (événement brio-qcm-answer), corrections d'examens (pb-exam-graded),
   carnet d'erreurs (errors), cartes mémoire (fc_sched), mémoire de l'élève (pb_profile), erreurs de QCM du coach.
   Maîtrise = moyenne PONDÉRÉE des preuves (fiabilité × difficulté × récence, demi-vie 30 jours) avec un a priori neutre ;
   confiance = quantité de preuves. Chaque estimation est EXPLICABLE (liste des preuves et de leur poids).
   Diagnostic : lacunes, notions fragiles, prérequis à consolider ; recommandations concrètes, réévaluées à la preuve suivante.
   Confidentialité : tout reste sur l'appareil (clé brio_intel_v1, isolée par compte via PB_owner) ; rien n'est transmis
   à l'IA si l'élève a désactivé sa mémoire.
========================================================================= */
(function (root) {
  'use strict';
  var K = 'brio_intel_v1', HALF = 30 * 864e5, MAXEV = 800;
  /* fiabilité de chaque type de preuve (une note d'examen pèse plus qu'une estimation de l'IA) */
  var REL = { exam: 1, qcm: .6, err: .55, errfix: .35, card: .3, ai: .25, mark: .4, coach: .45 };
  var COEF = { maths: 9, pc: 7, svt: 5, francais: 4, philo: 2, arabe: 2, islam: 2, hg: 2, anglais: 2 };
  /* mots-clés qui relient une question ou une erreur à un chapitre (en plus des mots du titre) */
  var KW = {
    'maths:17': ['produit vectoriel', 'vectoriel', ' prodvect '],
    'maths:16': ['distance du point', 'distance d un point', 'equation cartesienne', 'vecteur normal', 'plan d equation'],
    'maths:15': ['representation parametrique', 'droites de l espace', 'definissent un plan', 'non coplanaires', 'dans l espace'],
    'maths:14': ['colineaires', 'coplanaires', 'alignes', 'base de l espace', ' espace3d '],
    'maths:1': ['ensemble', 'injective', 'surjective', 'bijective', 'application', 'parties de', 'image reciproque', 'complementaire', 'prive de', ' inclus'],
    'maths:0': ['negation', 'contraposee', 'proposition', 'absurde', 'equivalen', 'implication', 'quantificateur', ' pourtout ', ' ilexiste ', ' implique ', 'raisonnement', 'disjonction'],
    'maths:2': ['parite', 'paire', 'impaire', 'majoree', 'minoree', 'monotonie', 'composee', 'ensemble de definition', 'domaine de definition', 'courbe de f', 'sens de variation', 'bornee'], 'maths:3': ['barycentre', 'ponderes'], 'maths:4': ['produit scalaire', 'orthogonal', 'al-kashi', 'kashi', 'norme', 'repere orthonorme'],
    'maths:5': ['trigonometr', 'cos', 'sin', 'tan', 'radian', 'angle', 'degres'], 'maths:6': ['suite', 'arithmetique', 'geometrique', 'recurrence', 'raison', ' suiteidx ', 'terme general', 'u0', 'premier terme'], 'maths:7': ['limite', 'asymptote', 'indetermin', '+inf', 'infini', ' lim '],
    'maths:8': ['rotation'], 'maths:9': ['derive', 'derivee', 'derivable', 'tangente', 'nombre derive'], 'maths:10': ['variation', 'extremum', 'etude de la fonction', 'representation graphique', 'asymptote oblique', 'branche infinie', 'centre de symetrie', 'axe de symetrie', 'concavite', 'inflexion', 'tableau de variation'],
    'maths:11': ['cercle', 'equation du cercle'], 'maths:12': ['denombrement', 'arrangement', 'combinaison', 'permutation', 'factorielle', 'combien de', 'tirage', 'cardinal', 'anagramme', 'codes'], 'maths:13': ['pgcd', 'ppcm', 'divisib', 'congru', 'nombre premier', 'nombres premiers', 'premiers entre eux', 'division euclidienne', 'reste', 'gauss', 'bezout', 'diviseur', 'multiple', 'modulo'],
    'pc:0': ['rotation', 'vitesse angulaire', 'abscisse angulaire', 'tour', 'periode', 'acceleration angulaire', 'omega', 'rad/s', 'rad.s'], 'pc:1': ['travail', 'puissance', 'w(f)', 'w(p)', 'moteur', 'resistant'],
    'pc:2': ['energie cinetique', 'theoreme de l energie cinetique', 't.e.c', 'tec', 'ec(', 'freinage', 'moment d inertie'], 'pc:3': ['energie potentielle', 'energie mecanique', 'epp', 'em ', 'conservation', 'altitude', 'lancer', 'le plus haut', 'hauteur'],
    'pc:4': ['energie interne', 'chaleur'], 'pc:5': ['thermique', 'transfert thermique', 'capacite thermique'], 'pc:6': ['mesure', 'incertitude', 'grandeur', 'masse volumique', 'densite'],
    'pc:7': ['quantite de matiere', 'mole', 'concentration', 'masse molaire', 'n ='], 'pc:8': ['conductance', 'conductivite', 'conduit', 'courant electrique', 'ions', 'electrolyte'], 'pc:9': ['avancement', 'transformation chimique', 'tableau d avancement', 'reactif limitant', 'vitesse d une reaction', 'vitesse de reaction', 'suivi', 'demi-reaction', 'facteur cinetique', 'catalyseur']
  };
  /* prérequis (chapitre → chapitres à maîtriser avant), programme 1re Bac SM */
  var PRE = { 'maths:7': ['maths:2'], 'maths:9': ['maths:7', 'maths:2'], 'maths:10': ['maths:9', 'maths:7'], 'maths:4': ['maths:3'], 'maths:11': ['maths:4'], 'maths:8': ['maths:5'], 'maths:6': ['maths:0'],
    'pc:2': ['pc:1'], 'pc:3': ['pc:2', 'pc:1'], 'pc:4': ['pc:3'], 'pc:5': ['pc:4'], 'pc:8': ['pc:7'], 'pc:9': ['pc:7'], 'pc:0': [] };
  function W() { return root || {}; }
  function ls(k, d) { try { var v = JSON.parse(W().localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { W().localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function norm(s) { try { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' '); } catch (e) { return String(s || '').toLowerCase(); } }
  function S() { return W().EDU_SUBJECTS || {}; }
  function title(key) { var a = key.split(':'), s = S()[a[0]]; return s && s.chapters ? String(s.chapters[+a[1]] || '').replace(/^(Physique|Chimie)\s+—\s+/, '') : key; }
  function subjLabel(k) { var s = S()[k]; return s ? s.label || k : k; }
  /* ---------- rattachement d'un texte à un chapitre ---------- */
  var IDX = null;
  function index() { if (IDX) return IDX; IDX = []; var SS = S();
    Object.keys(SS).forEach(function (k) { (SS[k].chapters || []).forEach(function (t, i) { var key = k + ':' + i, toks = norm(t).replace(/^(physique|chimie)\s+—\s+/, '').split(/[^a-z0-9()+.]+/).filter(function (w) { return w.length >= 5; });
      IDX.push({ key: key, k: k, toks: toks, kw: (KW[key] || []).map(norm) }); }); });
    return IDX; }
  /* symboles mathématiques → mots (∀ ∃ ⟹ lim, vecteurs, indices de suite, coordonnées de l'espace, produit vectoriel) */
  function sym(x) { x = String(x || ''); var vec = /\u20d7|\u2192\s*\)|\bvecteur/.test(x);
    if (/\(\s*-?[\w.,]+\s*[,;]\s*-?[\w.,]+\s*[,;]\s*-?[\w.,]+\s*\)/.test(x.replace(/\u2212/g, '-'))) x += ' espace3d ';
    if (vec && /\u2227/.test(x)) x += ' prodvect ';
    return x.replace(/\u2200/g, ' pourtout ').replace(/\u2203/g, ' ilexiste ').replace(/[\u27f9\u21d2\u27fa\u21d4]/g, ' implique ').replace(/[\u2205\u2282\u2286\u222a\u2229]/g, ' ensemble ')
      .replace(/\blim\b/gi, ' lim ').replace(/[\u2099\u2080-\u2089]/g, ' suiteidx ').replace(/\b[uv]_?(n|n\+1)\b(?=\s*[=+\-−)])/g, ' suiteidx '); }
  function chapterOf(text, subj) { var t = ' ' + norm(sym(text)) + ' ', best = null;
    index().forEach(function (c) { if (subj && c.k !== subj) return; var sc = 0; c.kw.forEach(function (w) { if (t.indexOf(w) >= 0) sc += 2 + w.length / 12; }); c.toks.forEach(function (w) { if (t.indexOf(w) >= 0) sc += 1; });
      if (sc > 0 && (!best || sc > best.sc)) best = { key: c.key, sc: sc }; });
    return best && best.sc >= 2 ? best.key : null; }
  /* ---------- journal des preuves ---------- */
  function store() { var d = ls(K, null); if (!d || typeof d !== 'object') d = { ev: [], recs: [] }; d.ev = d.ev || []; d.recs = d.recs || []; return d; }
  function add(ev) { if (!ev || !ev.key || !(ev.s >= 0 && ev.s <= 1)) return; var d = store(); ev.t = ev.t || Date.now(); d.ev.push(ev); if (d.ev.length > MAXEV) d.ev = d.ev.slice(-MAXEV); ss(K, d);
    /* réévaluation : la première preuve postérieure à une recommandation la clôt, avec l'écart de maîtrise mesuré */
    var open = d.recs.filter(function (r) { return !r.done && r.key === ev.key && ev.t >= r.t; });
    if (open.length) { var map = compute(); open.forEach(function (r) { var m = map[r.key] ? map[r.key].m : null; r.done = true; r.t1 = ev.t; r.m1 = m; r.delta = m == null ? null : Math.round((m - r.m0) * 100); }); ss(K, d); }
    try { W().dispatchEvent(new W().CustomEvent('brio-intel-change', { detail: { key: ev.key } })); } catch (e) {} }
  function onQcm(e) { var d = (e && e.detail) || {}; if (!d.key) return; var a = String(d.key).split('#'), Q = W().EDU_QUIZ || {}, q = Q[a[0]] && Q[a[0]][+a[1]]; if (!q || q.ch == null) return;
    add({ key: a[0] + ':' + q.ch, s: d.ok ? 1 : 0, src: 'qcm', d: 1, ref: d.key, note: String(q.q || '').slice(0, 70) }); }
  function onExam(e) { var d = (e && e.detail) || {}; if (!d.id || !Array.isArray(d.items) || !d.items.length) return; var X = null; try { X = W().PB_examAPI && W().PB_examAPI.find(d.id); } catch (er) {} if (!X) return;
    d.items.forEach(function (it) { if (!(it.m > 0)) return; var p = String(it.q).split('-'), sec = X.sections && X.sections[+p[0]], q = sec && sec.questions && sec.questions[+p[1]]; if (!q) return;
      var key = chapterOf((sec.titre || '') + ' ' + (q.q || ''), X.subject) || chapterOf(X.label || '', X.subject); if (!key) return;
      add({ key: key, s: Math.max(0, Math.min(1, it.p / it.m)), src: 'exam', d: Math.min(2, .6 + it.m / 2), ref: d.id + '|' + it.q, note: (X.label || '').slice(0, 40) + ' · Q' + (+p[0] + 1) + '.' + (+p[1] + 1) }); }); }
  /* ---------- preuves déjà présentes dans Brio (lues à chaque calcul, jamais recopiées) ---------- */
  function staticEvidence() { var out = [], now = Date.now(), Q = W().EDU_QUIZ || {}, C = W().EDU_CARDS || {};
    ls('errors', []).forEach(function (e) { if (!e || !e.k) return; var key = chapterOf((e.ch || '') + ' ' + (e.er || '') + ' ' + (e.co || ''), e.k); if (!key) return; out.push({ key: key, s: e.done ? .75 : 0, src: e.done ? 'errfix' : 'err', d: 1, t: e.t || now - 7 * 864e5, note: String(e.co || e.er || e.ch || '').slice(0, 90), err: !e.done }); });
    var fc = ls('fc_sched', {}); Object.keys(fc).forEach(function (id) { var a = id.split('#'), c = C[a[0]] && C[a[0]][+a[1]], s = fc[id]; if (!c || c.ch == null || !s) return; out.push({ key: a[0] + ':' + c.ch, s: s.i >= 4 ? 1 : s.i >= 1 ? .7 : .2, src: 'card', d: .6, t: (s.due || now) - (s.i || 0) * 864e5, note: 'carte mémoire' }); });
    var p = ls('pb_profile', {}); if (!p.pause) (p.chapitres || []).forEach(function (c) { if (!c || !c.m) return; var key = chapterOf(c.t, c.s || null); if (key) out.push({ key: key, s: (c.m - 1) / 4, src: 'ai', d: 1, t: c.d || now, note: 'estimation du tuteur (' + c.m + '/5)' }); });
    var prog = ls('progress', {}); Object.keys(prog).forEach(function (k) { if (!/^[a-z]+:\d+$/.test(k)) return; var v = prog[k]; if (v === 'revoir') out.push({ key: k, s: .2, src: 'mark', d: 1, t: now - 3 * 864e5, note: 'marqué « à revoir »' }); else if (v === 'ok' || v === 'maitrise' || v === 'done') out.push({ key: k, s: .9, src: 'mark', d: 1, t: now - 3 * 864e5, note: 'marqué comme compris' }); });
    var live = {}; store().ev.forEach(function (e) { if (e.src === 'qcm') live[e.ref] = 1; });
    var srs = ls('brio_coach_v1', {}); Object.keys(srs).forEach(function (qk) { if (live[qk]) return; var a = qk.split('#'), q = Q[a[0]] && Q[a[0]][+a[1]]; if (!q || q.ch == null) return; out.push({ key: a[0] + ':' + q.ch, s: 0, src: 'coach', d: Math.min(2, srs[qk].n || 1), t: now - 5 * 864e5, note: String(q.q || '').slice(0, 70), err: true }); });
    return out; }
  /* ---------- calcul de la maîtrise ---------- */
  function weight(e, now) { var age = Math.max(0, now - (e.t || now)); return (REL[e.src] || .3) * (e.d || 1) * Math.pow(.5, age / HALF); }
  function compute(now) { now = now || Date.now(); var all = store().ev.concat(staticEvidence()), by = {};
    all.forEach(function (e) { if (!e.key) return; (by[e.key] = by[e.key] || []).push(e); });
    var map = {}; Object.keys(by).forEach(function (key) { var sw = 0, sx = 0, errs = 0, list = by[key].map(function (e) { var w = weight(e, now); sw += w; sx += w * e.s; if (e.err) errs++; return { e: e, w: w }; });
      var A = 1, m = (A * .5 + sx) / (A + sw), conf = sw / (sw + 2), st = conf < .25 ? 'inconnu' : m >= .75 ? 'acquis' : m >= .5 ? 'fragile' : 'lacune';
      list.sort(function (a, b) { return b.w - a.w; }); var bySrc = {}, why = []; list.forEach(function (x) { if (!bySrc[x.e.src]) { bySrc[x.e.src] = 1; why.push(x); } }); list.forEach(function (x) { if (why.length < 5 && why.indexOf(x) < 0) why.push(x); });   /* au moins une preuve de chaque source */
      map[key] = { key: key, subj: key.split(':')[0], title: title(key), m: m, conf: conf, n: list.length, errs: errs, status: st,
        errNotes: list.filter(function (x) { return x.e.err; }).map(function (x) { return x.e.note; }).filter(Boolean).slice(0, 3),
        why: why.slice(0, 5).map(function (x) { return { src: x.e.src, s: x.e.s, w: Math.round(x.w * 100) / 100, note: x.e.note || '', t: x.e.t }; }) }; });
    return map; }
  /* ---------- diagnostic + recommandations ---------- */
  function diagnose(opt) { opt = opt || {}; var map = compute(opt.now), arr = Object.keys(map).map(function (k) { return map[k]; });
    if (opt.subj) arr = arr.filter(function (c) { return c.subj === opt.subj; });
    var weak = arr.filter(function (c) { return c.status === 'lacune' || c.status === 'fragile'; }).sort(function (a, b) { return (1 - b.m) * b.conf * (COEF[b.subj] || 2) - (1 - a.m) * a.conf * (COEF[a.subj] || 2); });
    weak.forEach(function (c) { c.pre = (PRE[c.key] || []).map(function (pk) { var p = map[pk] || { key: pk, title: title(pk), m: .5, conf: 0, status: 'inconnu' }; return { key: pk, title: p.title, m: p.m, conf: p.conf, status: p.status }; }).filter(function (p) { return p.status === 'lacune' || p.status === 'fragile'; }); });
    return { weak: weak, strong: arr.filter(function (c) { return c.status === 'acquis'; }).sort(function (a, b) { return b.m - a.m; }), unknown: arr.filter(function (c) { return c.status === 'inconnu'; }), map: map }; }
  function recommend(opt) { var D = diagnose(opt), out = [], d = store();
    var seen = {}; D.weak.forEach(function (c) { if (out.length >= 3) return; var lac = (c.pre || []).filter(function (p) { return p.status === 'lacune'; })[0], target = lac || c;   /* prérequis en lacune → on le consolide d'abord */
      if (seen[target.key]) return; seen[target.key] = 1; var a = target.key.split(':'), errNotes = c.errNotes || [],
        why = target !== c ? 'prérequis de « ' + c.title + ' » (maîtrise ' + Math.round(target.m * 100) + ' %)' : (c.errs ? c.errs + ' erreur' + (c.errs > 1 ? 's' : '') + ' relevée' + (c.errs > 1 ? 's' : '') + ', maîtrise ' + Math.round(c.m * 100) + ' %' : 'maîtrise ' + Math.round(c.m * 100) + ' %') + (target === c && c.pre && c.pre.length ? ' · prérequis à consolider : ' + c.pre[0].title : '');
      var rec = { id: target.key + '@' + new Date().toISOString().slice(0, 10), key: target.key, title: target.title, subj: a[0], why: why, m0: target.m, t: Date.now(),
        actions: [{ k: 'lecon', label: 'Revoir la leçon', href: 'revision.html#lz-' + a[0] + '-' + a[1] },
          { k: 'qcm', label: 'QCM ciblé (5 questions)', ask: 'Fais-moi un QCM interactif de 5 questions sur « ' + target.title + ' », du plus simple au plus exigeant.' },
          { k: 'exo', label: 'Exercice adapté', ask: 'Donne-moi un exercice progressif sur « ' + target.title + ' » adapté à mon niveau actuel, puis corrige-moi étape par étape.' }] };
      if (target === c && errNotes.length) rec.actions.push({ k: 'video', label: 'Vidéo de remédiation', ask: 'Fais une courte vidéo qui m’explique autrement mon erreur sur « ' + target.title + ' » : ' + errNotes[0] });
      out.push(rec); });
    out.forEach(function (r) { if (!d.recs.some(function (x) { return x.id === r.id; })) d.recs.push({ id: r.id, key: r.key, title: r.title, m0: r.m0, t: r.t, done: false }); });
    if (d.recs.length > 60) d.recs = d.recs.slice(-60); ss(K, d); return out; }
  function history() { return store().recs.slice().reverse(); }
  /* ---------- contexte compact pour Brio 2.0 ---------- */
  function paused() { try { return !!ls('pb_profile', {}).pause; } catch (e) { return false; } }
  function context(question) { if (paused()) return ''; var subj = null, key = question ? chapterOf(question) : null; if (key) subj = key.split(':')[0];
    var D = diagnose({}), pct = function (c) { return Math.round(c.m * 100) + ' %'; }, conf = function (c) { return c.conf >= .6 ? 'fiable' : c.conf >= .35 ? 'moyenne' : 'faible'; }, parts = [];
    if (key && D.map[key]) { var c = D.map[key]; parts.push('Chapitre de la question : ' + subjLabel(c.subj) + ' › ' + c.title + ' — maîtrise ' + pct(c) + ' (confiance ' + conf(c) + ', ' + c.status + ')' + (c.errNotes.length ? ', erreurs relevées : ' + c.errNotes.slice(0, 2).map(function (n) { return '« ' + n.slice(0, 80) + ' »'; }).join(', ') : '') + '.'); }
    var weak = D.weak.filter(function (c) { return !subj || c.subj === subj; }).slice(0, 3); if (weak.length) parts.push('Lacunes prioritaires : ' + weak.map(function (c) { return c.title + ' (' + pct(c) + (c.pre && c.pre.length ? ', prérequis fragile : ' + c.pre[0].title : '') + ')'; }).join(' ; ') + '.');
    var strong = D.strong.filter(function (c) { return !subj || c.subj === subj; }).slice(0, 2); if (strong.length) parts.push('Acquis : ' + strong.map(function (c) { return c.title + ' (' + pct(c) + ')'; }).join(' ; ') + '.');
    if (!parts.length) return '';
    var s = 'PROFIL PÉDAGOGIQUE CALCULÉ PAR BRIO (preuves : QCM, examens, erreurs, cartes) — ' + parts.join(' ') + ' ADAPTE-TOI : si la maîtrise est faible, pars de l’intuition et d’un exemple simple, reviens sur le prérequis fragile, vérifie la compréhension par une question ; si elle est bonne, va plus vite et propose un défi. N’affirme jamais à l’élève un niveau que ces données ne montrent pas.';
    return s.length > 900 ? s.slice(0, 897) + '…' : s; }
  if (root && root.addEventListener) { root.addEventListener('brio-qcm-answer', onQcm); root.addEventListener('pb-exam-graded', onExam); }
  var api = { compute: compute, diagnose: diagnose, recommend: recommend, history: history, context: context, chapterOf: chapterOf, add: add, title: title, prereq: PRE, _store: store, key: K, version: 1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioIntel = api;
})(typeof window !== 'undefined' ? window : null);
