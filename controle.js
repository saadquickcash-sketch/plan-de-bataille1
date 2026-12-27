/* =========================================================================
   Brio — MODE « CONTRÔLE DEMAIN »
   L'élève indique la matière, la date et les chapitres de son prochain
   contrôle (ou un chapitre libre). Brio construit un plan jusqu'au jour J :
     1. 📘 Fiche express (formules, méthodes, pièges) — générée par Brio ;
     2. 🎯 Questions ciblées sur ses points faibles (QCM des chapitres,
        erreurs passées en priorité — répétition espacée du coach) ;
     3. ✍️ 2 exercices type contrôle (corrigés sur barème) ;
     4. ⏱️ Contrôle blanc chronométré la veille, sur EXACTEMENT ces chapitres
        (banque de vrais formats de contrôle, ou sujet sur mesure par l'IA) :
        note estimée /20 + « les 3 erreurs qui t'ont coûté le plus » ;
     5. 🏁 Après le vrai contrôle : sa note → comparaison et suivi de moyenne.
   Données : localStorage « brio_ctrl_v1 » (synchronisé avec le compte).
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioCtrl) return;
  var KEY = 'brio_ctrl_v1', GEN = 'brio_ctrl_gen_v1';
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day(off, base) { var d = base ? new Date(base) : new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (off || 0)); return d.toISOString().slice(0, 10); }
  function daysTo(iso) { var a = new Date(day(0) + 'T12:00:00'), b = new Date(iso + 'T12:00:00'); return Math.round((b - a) / 864e5); }
  function fmtDay(iso) { try { return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return iso; } }
  function r25(x) { return Math.round(x * 4) / 4; }
  function dec(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function h32(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h).toString(36); }
  function toast(t) { try { if (window.PB_toast) return window.PB_toast(t); } catch (e) {} var el = document.getElementById('toast'); if (el) { el.textContent = t; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 2800); } }

  /* ---------------- matières et chapitres ---------------- */
  var SUBJ = { maths: { label: 'Mathématiques', short: 'Maths', ic: '📐', coef: 9, base: 60 }, pc: { label: 'Physique-Chimie', short: 'PC', ic: '⚛️', coef: 7, base: 120 } };
  /* semestre de chaque chapitre (programme officiel) */
  var SEM = { maths: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 11: 1, 9: 2, 10: 2, 12: 2, 13: 2, 14: 2, 15: 2, 16: 2, 17: 2 }, pc: {} };
  function chapters(sub) {
    var base = (window.EDU_SUBJECTS && window.EDU_SUBJECTS[sub] && window.EDU_SUBJECTS[sub].chapters) || [], out = [];
    base.forEach(function (t, i) { out.push({ id: i, t: t, sem: (SEM[sub] && SEM[sub][i]) || 1 }); });
    var ex = (window.PB_CTRL_EXTRA_CH && window.PB_CTRL_EXTRA_CH[sub]) || {};
    Object.keys(ex).forEach(function (k) { out.push({ id: +k, t: ex[k], sem: 2 }); });
    return out;
  }
  function chTitle(sub, id) { var c = chapters(sub).filter(function (x) { return x.id === id; })[0]; return c ? c.t : ''; }
  function shortT(t) { return String(t || '').replace(/^(Physique|Chimie) — /, ''); }
  function api() { return window.PB_examAPI || null; }
  function bank(sub) { var A = api(); return A ? A.list().filter(function (x) { return x.ctrl && x.subject === sub && !x.plan; }) : []; }
  function poolFor(sub, chs) {
    var out = []; bank(sub).forEach(function (x) { if (x.ai) return; x.sections.forEach(function (s, si) { var inter = (s.ch || []).filter(function (c) { return chs.indexOf(c) >= 0; });
      if (inter.length) out.push({ x: x, s: s, si: si, key: x.id + '#' + si, ch: inter }); }); });
    return out;
  }
  function bankCount(sub, ch) { return poolFor(sub, [ch]).length; }

  /* ---------------- état ---------------- */
  function load() { var d = ls(KEY, null); if (!d || typeof d !== 'object') d = { plans: [], hist: [] }; d.plans = d.plans || []; d.hist = d.hist || []; return d; }
  var D = load();
  function save() { ss(KEY, D); }
  function plan(id) { return D.plans.filter(function (p) { return p.id === id; })[0]; }

  /* ---------------- composition d'un contrôle à partir de la banque ---------------- */
  function deep(o) { return JSON.parse(JSON.stringify(o)); }
  function rescale(sections, target) {
    var sum = 0; sections.forEach(function (s) { s.questions.forEach(function (q) { sum += +q.points || 0; }); });
    if (!sum) return sections; var k = target / sum, acc = 0, last = null;
    sections.forEach(function (s) { var st = 0; s.questions.forEach(function (q) { q.points = Math.max(0.25, r25(q.points * k)); acc += q.points; st += q.points; last = q; }); s.points = st; });
    if (last && Math.abs(acc - target) > 1e-9) { var diff = target - acc; last.points = Math.max(0.25, r25(last.points + diff)); sections.forEach(function (s) { s.points = s.questions.reduce(function (a, q) { return a + q.points; }, 0); }); }
    return sections;
  }
  /* choisit des exercices couvrant chaque chapitre (tour à tour), en évitant ceux déjà faits */
  function pick(sub, chs, minPts, maxSecs, avoid) {
    var pool = poolFor(sub, chs), used = {}, out = [], pts = 0; avoid = avoid || {};
    var seen = function (e) { var A = api(); return !!(A && A.done && A.done(e.x.id)); };
    pool.sort(function (a, b) { return (avoid[a.key] ? 2 : 0) + (seen(a) ? 1 : 0) - ((avoid[b.key] ? 2 : 0) + (seen(b) ? 1 : 0)) || (Math.random() - 0.5); });
    var guard = 0;
    while (pts < minPts && out.length < maxSecs && guard++ < 50) {
      var added = false;
      for (var i = 0; i < chs.length && pts < minPts && out.length < maxSecs; i++) {
        var c = chs[i], e = pool.filter(function (p) { return !used[p.key] && p.ch.indexOf(c) >= 0; })[0];
        if (e) { used[e.key] = 1; out.push(e); pts += e.s.points; added = true; }
      }
      if (!added) break;
    }
    return out;
  }
  function examFrom(p, kind, picked) {
    var S = SUBJ[p.subject], secs = picked.map(function (e) { var s = deep(e.s); s.titre = s.titre.replace(/^Exercice \d+ — /, '').replace(/^(Physique|Chimie)( \d)? — /, '$1 — '); s.src = e.key; return s; });
    secs.forEach(function (s, i) { if (!/^(Physique|Chimie|Partie)/.test(s.titre)) s.titre = 'Exercice ' + (i + 1) + ' — ' + s.titre; });
    var raw = secs.reduce(function (a, s) { return a + s.points; }, 0);
    var target = kind === 'blanc' ? 20 : raw;
    rescale(secs, target);
    var names = p.chs.map(function (c) { return shortT(chTitle(p.subject, c)); }).concat(p.custom ? [p.custom] : []);
    return { id: 'ctrl-plan-' + p.id + '-' + kind, plan: p.id, subject: p.subject, matiere: S.label, coef: S.coef, official: false, ctrl: true,
      kind: kind === 'blanc' ? 'contrôle blanc' : 'entraînement', session: kind === 'blanc' ? 'Contrôle blanc' : 'Entraînement',
      label: (kind === 'blanc' ? 'Contrôle blanc — ' : 'Exercices type contrôle — ') + names.join(', '),
      durationMin: Math.max(15, Math.round(S.base * raw / 20 / 5) * 5), total: target,
      consignes: (kind === 'blanc' ? 'Contrôle blanc en conditions réelles : chronomètre, sans cours, sans calculatrice' + (p.subject === 'pc' ? ' programmable' : '') + '. Compose sur ta feuille comme le jour J, puis photographie ta copie : Brio la corrige sur le barème et estime ta note.'
        : 'Deux exercices du format de ton contrôle. Rédige sur ta feuille comme en devoir, puis photographie ta copie pour la correction.'),
      sections: secs };
  }

  /* ---------------- contrôle sur mesure par l'IA (chapitre absent de la banque) ---------------- */
  function rdJSON(raw) { try { var t = String(raw || ''), i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i < 0 || j <= i) return null; return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; } }
  async function aiExam(p, kind) {
    if (typeof window.PB_rawAI !== 'function') return null;
    var S = SUBJ[p.subject], names = p.chs.map(function (c) { return chTitle(p.subject, c); }).concat(p.custom ? [p.custom] : []);
    var pts = kind === 'blanc' ? 20 : 10;
    var sys = 'Tu es un professeur marocain expérimenté de ' + S.label + ' en 1ère année du baccalauréat Sciences Mathématiques (programme officiel marocain, BIOF). '
      + 'Tu rédiges un ' + (kind === 'blanc' ? 'CONTRÔLE (devoir surveillé) complet' : 'court entraînement de 2 exercices') + ' sur : ' + names.join(' ; ') + '. '
      + 'Style des vrais contrôles marocains : exercices indépendants, questions progressives (« Montrer que… », « En déduire… », « Calculer… »), données numériques réalistes'
      + (p.subject === 'pc' ? ', expressions littérales puis applications numériques avec unités ; une partie physique et une partie chimie si les chapitres le permettent' : ', démonstrations et calculs exacts') + '. '
      + 'Barème total EXACT : ' + pts + ' points, points par question en multiples de 0,25. Durée conseillée : ' + Math.round(S.base * pts / 20) + ' minutes. '
      + 'Pour chaque question, rédige un CORRIGÉ détaillé et juste (méthode + résultat). VÉRIFIE chaque calcul deux fois : aucune erreur n\'est tolérée. '
      + 'Écris les mathématiques en Unicode lisible (x², √, π, ∈, ℝ, →, ≤, uₙ…), sans LaTeX. '
      + 'Réponds UNIQUEMENT par un objet JSON valide : {"titre":"…","sections":[{"titre":"Exercice 1 — …","questions":[{"q":"énoncé","points":1.5,"correction":"corrigé"}]}]}';
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: 'Rédige le sujet maintenant.' }], { temperature: 0.35, maxTokens: 4000 }); } catch (e) {}
    var o = rdJSON(raw);
    if (!o || !Array.isArray(o.sections) || !o.sections.length) return null;
    var secs = o.sections.map(function (s) { return { titre: String(s.titre || 'Exercice').slice(0, 120), ch: p.chs.slice(), questions: (s.questions || []).filter(function (q) { return q && q.q && q.correction; }).map(function (q) { return { q: String(q.q), points: Math.max(0.25, +q.points || 1), lines: 5, correction: esc(String(q.correction)).replace(/\n/g, '<br>') }; }) }; }).filter(function (s) { return s.questions.length; });
    if (!secs.length) return null;
    rescale(secs, pts);
    return { id: 'ctrl-plan-' + p.id + '-' + kind, plan: p.id, ai: true, subject: p.subject, matiere: S.label, coef: S.coef, official: false, ctrl: true,
      kind: kind === 'blanc' ? 'contrôle blanc' : 'entraînement', session: 'Sur mesure', label: '✨ ' + (kind === 'blanc' ? 'Contrôle blanc sur mesure — ' : 'Exercices sur mesure — ') + names.join(', '),
      durationMin: Math.max(15, Math.round(S.base * pts / 20)), total: pts,
      consignes: 'Sujet rédigé par l\'IA de Brio sur tes chapitres (vérifie le corrigé si un doute subsiste). Compose sur ta feuille, puis photographie ta copie.', sections: secs };
  }
  /* ---------------- sujets à variantes (données neuves, corrigé calculé) ---------------- */
  function VAR() { return window.BrioVariants || null; }
  function varCovers(sub, chs) { var V = VAR(); if (!V || !chs.length) return false; var ok = V.chaptersWithGens(sub); return chs.every(function (c) { return ok.indexOf(c) >= 0; }); }
  /* reconstruit un sujet à partir de sa référence compacte {subject, gens, seed, points} : identique à chaque fois */
  function fromRef(ref) { var V = VAR(); if (!V || !ref) return null; try { return V.build(ref.subject, null, ref.seed, { gens: ref.gens, points: ref.points || 20 }); } catch (e) { return null; } }
  function variantExam(p, kind) {
    var V = VAR(); if (!V) return null; var pts = kind === 'blanc' ? 20 : 10, seed = (Math.floor(Math.random() * 2147483000) + 1);
    var gens = V.plan(p.subject, p.chs, seed, { points: pts, max: kind === 'blanc' ? 4 : 2 }); if (!gens.length) return null;
    var ref = { subject: p.subject, gens: gens, seed: seed, points: pts }, x = fromRef(ref); if (!x) return null;
    return dress(p, kind, x, ref);
  }
  function dress(p, kind, x, ref) {   /* habille un sujet à variantes pour le plan de révision */
    var names = p.chs.map(function (c) { return shortT(chTitle(p.subject, c)); });
    x.plan = p.id; x.vref = ref; x.kind = kind === 'blanc' ? 'contrôle blanc' : 'entraînement'; x.session = '🎲 Sujet inédit';
    x.label = '🎲 ' + (kind === 'blanc' ? 'Contrôle blanc inédit — ' : 'Exercices inédits — ') + names.join(', ');
    x.consignes = (kind === 'blanc' ? 'Contrôle blanc en conditions réelles : chronomètre, sans cours. ' : 'Exercices du format de ton contrôle. ') + x.consignes + ' Compose sur ta feuille comme le jour J, puis photographie ta copie : Brio la corrige sur le barème.';
    return x;
  }
  /* sujets inédits lancés hors plan (banque) : gardés pour survivre à un rechargement */
  var RKEY = 'brio_var_recent';
  function remember(ref) { var L = ls(RKEY, []).filter(function (r) { return !(r.seed === ref.seed && r.subject === ref.subject); }); L.push(ref); ss(RKEY, L.slice(-12)); }
  function freshVariant(sub, chs, pts) {
    var V = VAR(); if (!V) return null; var seed = (Math.floor(Math.random() * 2147483000) + 1), gens = V.plan(sub, chs, seed, { points: pts || 20, max: 4 }); if (!gens.length) return null;
    var ref = { subject: sub, gens: gens, seed: seed, points: pts || 20 }, x = fromRef(ref); if (!x) return null; remember(ref); return x;
  }
  async function getExam(p, kind) {
    var A = api(); if (!A) return null;
    if (p.exams && p.exams[kind]) { var e0 = p.exams[kind]; if (e0.vref && !e0.sections) { var r0 = fromRef(e0.vref); if (r0) { e0 = dress(p, kind, r0, e0.vref); e0.id = p.exams[kind].id; } } A.add(e0); return e0.sections ? e0 : null; }
    var x = null, avoid = {};
    /* 1) chapitres couverts par les générateurs → sujet INÉDIT (vraies données neuves, corrigé exact) */
    if (!p.custom && varCovers(p.subject, p.chs)) { x = variantExam(p, kind);
      if (x) { p.gen = (p.gen || 0) + 1; x.id = 'ctrl-plan-' + p.id + '-' + kind + '-' + p.gen; p.exams = p.exams || {}; p.exams[kind] = { id: x.id, vref: x.vref }; save(); A.add(x); return x; } }
    if (kind === 'blanc' && p.exams && p.exams.ex) (p.exams.ex.sections || []).forEach(function (s) { if (s.src) avoid[s.src] = 1; });
    var picked = p.chs.length ? (kind === 'blanc' ? pick(p.subject, p.chs, 18, 4, avoid) : pick(p.subject, p.chs, 8, 2, avoid)) : [];
    var covered = {}; picked.forEach(function (e) { e.ch.forEach(function (c) { covered[c] = 1; }); });
    var missing = p.custom || p.chs.some(function (c) { return !covered[c]; });
    var enough = picked.reduce(function (a, e) { return a + e.s.points; }, 0) >= (kind === 'blanc' ? 12 : 6);
    if (picked.length && enough && !missing) x = examFrom(p, kind, picked);
    else { x = await aiExam(p, kind); if (!x && picked.length) x = examFrom(p, kind, picked); }
    if (!x) return null;
    p.gen = (p.gen || 0) + 1; x.id = 'ctrl-plan-' + p.id + '-' + kind + '-' + p.gen;   /* identifiant neuf : copie et photos vierges */
    p.exams = p.exams || {}; p.exams[kind] = x; save(); A.add(x); return x;
  }

  /* ---------------- plan de révision ---------------- */
  var STEPS = [
    { k: 'fiche', ic: '📘', t: 'Fiche express', d: 'Formules, méthodes et pièges de tes chapitres', min: 10 },
    { k: 'qcm', ic: '🎯', t: 'Questions ciblées', d: '10 questions, tes erreurs passées en priorité', min: 10 },
    { k: 'ex', ic: '✍️', t: '2 exercices type contrôle', d: 'Rédigés sur ta feuille, corrigés sur barème', min: 30 },
    { k: 'blanc', ic: '⏱️', t: 'Contrôle blanc', d: 'En conditions réelles : note estimée sur 20', min: 60 }
  ];
  function schedule(p) {   /* jour conseillé pour chaque étape */
    var n = Math.max(0, daysTo(p.date)), m = {};
    if (n >= 3) { m.fiche = -Math.min(n, 4); m.qcm = -Math.min(n, 3); m.ex = -2; m.blanc = -1; }
    else if (n === 2) { m.fiche = -2; m.qcm = -2; m.ex = -2; m.blanc = -1; }
    else { m.fiche = -n; m.qcm = -n; m.ex = -n; m.blanc = -n; }
    var o = {}; Object.keys(m).forEach(function (k) { o[k] = day(m[k], p.date + 'T12:00:00'); }); return o;
  }
  function whenLabel(iso) { var n = daysTo(iso); return n <= 0 ? "Aujourd'hui" : n === 1 ? 'Demain' : fmtDay(iso); }

  /* ---------------- QCM ciblé ---------------- */
  function quizPool(p) {
    var Qz = (window.EDU_QUIZ && window.EDU_QUIZ[p.subject]) || [], srs = ls('brio_srs_v1', {}), today = day(0), out = [];
    Qz.forEach(function (q, i) { if (p.chs.indexOf(q.ch) < 0) return; var k = p.subject + '#' + i, it = srs[k]; out.push({ q: q, k: k, w: it ? (it.due <= today ? 3 : 2) + (it.n || 0) * 0.2 : 1 }); });
    out.sort(function (a, b) { return (b.w + Math.random() * 0.9) - (a.w + Math.random() * 0.9); });
    return out.slice(0, 10);
  }
  async function aiQuiz(p) {
    if (typeof window.PB_rawAI !== 'function') return [];
    var names = p.chs.map(function (c) { return chTitle(p.subject, c); }).concat(p.custom ? [p.custom] : []);
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: 'Tu es professeur de ' + SUBJ[p.subject].label + ' (1ère Bac Sciences Maths, Maroc). Écris 8 QCM de niveau contrôle sur : ' + names.join(' ; ') + '. 4 choix, une seule bonne réponse, explication courte. Unicode, pas de LaTeX. JSON UNIQUEMENT : {"questions":[{"q":"…","choices":["…","…","…","…"],"ok":0,"ex":"…"}]}' }, { role: 'user', content: 'Écris les QCM.' }], { temperature: 0.4, maxTokens: 2500 }); } catch (e) {}
    var o = rdJSON(raw); return (o && Array.isArray(o.questions) ? o.questions : []).filter(function (q) { return q && q.q && Array.isArray(q.choices) && q.choices.length >= 2 && q.ok >= 0 && q.ok < q.choices.length; }).slice(0, 8).map(function (q) { return { q: q, k: null }; });
  }

  /* ---------------- fiche express ---------------- */
  async function fiche(p) {
    var names = p.chs.map(function (c) { return chTitle(p.subject, c); }).concat(p.custom ? [p.custom] : []), ck = 'brio_ctrl_fiche_' + h32(p.subject + '|' + names.join('|'));
    var c = ls(ck, null); if (c && c.txt) return c.txt;
    if (typeof window.PB_rawAI !== 'function') return '';
    var sys = 'Tu es un professeur marocain de ' + SUBJ[p.subject].label + ' (1ère Bac Sciences Maths, programme officiel). Rédige une FICHE DE RÉVISION EXPRESS pour un contrôle sur : ' + names.join(' ; ') + '. '
      + 'Pour chaque chapitre : « ## Titre », puis « **À savoir par cœur** » (définitions et formules clés, en liste), « **Méthodes types** » (comment traiter chaque question classique du contrôle, en 1-2 lignes), « **Pièges fréquents** » (erreurs qui font perdre des points) et un mini-exemple corrigé. '
      + 'Sois exact, concis (une page par chapitre au maximum), formules en LaTeX entre $ … $. Termine par « ## Le jour J » : 3 conseils de gestion du temps et de rédaction.';
    var raw = ''; try { raw = await window.PB_rawAI([{ role: 'system', content: sys }, { role: 'user', content: 'Rédige la fiche.' }], { temperature: 0.3, maxTokens: 3500 }); } catch (e) {}
    raw = String(raw || '').trim(); if (raw) ss(ck, { txt: raw, t: Date.now() });
    return raw;
  }

  /* ---------------- interface ---------------- */
  var CSS = ''
    + '.cd-sheet .cd-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}a.cd-go{text-decoration:none;display:inline-block}'
    + '.cd-new{border:1.5px dashed #8f7dff;border-radius:14px;padding:12px 14px;margin:4px 0 14px;background:linear-gradient(135deg,rgba(108,92,231,.07),rgba(143,125,255,.03))}.cd-new-h{font-weight:800;font-size:.98rem}.cd-new p{margin:4px 0 10px;font-size:.84rem;color:var(--muted);line-height:1.45}.cd-new-r{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}.cd-new-r b{min-width:74px}'
    + '.cd-hero{position:relative;overflow:hidden;border-radius:20px;padding:20px 20px 18px;margin:0 0 16px;color:#fff;background:linear-gradient(135deg,#4b3fa7 0%,#6c5ce7 55%,#8f7dff 100%);box-shadow:0 14px 34px rgba(75,63,167,.28)}'
    + '.cd-hero:after{content:"";position:absolute;right:-40px;top:-40px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.08)}'
    + '.cd-hero h2{margin:0 0 6px;font-family:Newsreader,serif;font-size:1.45rem;line-height:1.2}.cd-hero p{margin:0 0 14px;opacity:.92;font-size:.92rem;line-height:1.5;max-width:560px}'
    + '.cd-hero .cd-row{display:flex;gap:10px;flex-wrap:wrap;position:relative;z-index:1}'
    + '.cd-b{border:0;border-radius:12px;padding:11px 16px;font:inherit;font-weight:800;font-size:.92rem;cursor:pointer;background:#fff;color:#3b2f94;box-shadow:0 6px 16px rgba(0,0,0,.15)}.cd-b.gh{background:rgba(255,255,255,.16);color:#fff;box-shadow:none}'
    + '.cd-card{background:var(--surface,#fff);border:1px solid var(--border,#e6e3f0);border-radius:18px;padding:16px;margin:0 0 16px;box-shadow:0 6px 20px rgba(20,14,50,.06)}'
    + '.cd-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px}.cd-h h3{margin:0;font-size:1.08rem;flex:1;min-width:200px}'
    + '.cd-sub{color:var(--muted);font-size:.85rem;margin:0 0 12px}'
    + '.cd-pill{display:inline-flex;align-items:center;gap:5px;font-size:.74rem;font-weight:800;padding:4px 10px;border-radius:20px;background:var(--surface-2,#f1eff8);color:var(--text)}.cd-pill.hot{background:#fde8e8;color:#b42318}.cd-pill.ok{background:#e6f4ea;color:#137333}'
    + '.cd-steps{display:grid;gap:10px}.cd-st{display:flex;gap:12px;align-items:center;padding:12px;border:1.5px solid var(--border);border-radius:14px;background:var(--raised,#fff)}'
    + '.cd-st.done{border-color:rgba(30,142,62,.45);background:linear-gradient(0deg,rgba(30,142,62,.05),rgba(30,142,62,.05))}.cd-st.now{border-color:var(--royal,#4b3fa7);box-shadow:0 0 0 3px rgba(108,92,231,.12)}'
    + '.cd-ic{flex:none;width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:1.3rem;background:var(--surface-2,#f1eff8)}.cd-st.done .cd-ic{background:#e6f4ea}'
    + '.cd-tx{flex:1;min-width:0}.cd-tx b{display:block;font-size:.95rem}.cd-tx span{display:block;color:var(--muted);font-size:.8rem;line-height:1.4}'
    + '.cd-go{flex:none;border:0;border-radius:11px;padding:10px 14px;font:inherit;font-weight:800;font-size:.84rem;cursor:pointer;background:linear-gradient(135deg,#6c5ce7,#4b3fa7);color:#fff;white-space:nowrap}.cd-go.sec{background:var(--surface-2);color:var(--text)}'
    + '.cd-res{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:14px;border-radius:14px;background:linear-gradient(135deg,rgba(108,92,231,.1),rgba(108,92,231,.03));margin-top:12px}'
    + '.cd-note{font-family:Newsreader,serif;font-size:2.2rem;font-weight:800;line-height:1;color:var(--royal,#4b3fa7)}.cd-note small{font-size:1rem;color:var(--muted)}'
    + '.cd-err{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:8px}.cd-err li{padding:10px 12px;border-radius:12px;background:var(--raised,#fff);border:1px solid var(--border);font-size:.86rem;line-height:1.45}.cd-err li b{color:#b42318}'
    + '.cd-wz{display:grid;gap:14px}.cd-lab{font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:0 0 7px}'
    + '.cd-chips{display:flex;flex-wrap:wrap;gap:7px}.cd-chip{border:1.5px solid var(--border);background:var(--raised,#fff);color:var(--text);border-radius:999px;padding:8px 12px;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}'
    + '.cd-chip.on{border-color:var(--royal,#4b3fa7);background:rgba(108,92,231,.1);color:var(--royal,#4b3fa7);font-weight:800}.cd-chip .n{font-size:.7rem;font-weight:800;padding:1px 7px;border-radius:10px;background:var(--surface-2)}.cd-chip.on .n{background:rgba(108,92,231,.18)}'
    + '.cd-in{width:100%;box-sizing:border-box;border:1.5px solid var(--border);border-radius:12px;padding:11px 12px;font:inherit;font-size:.95rem;background:var(--raised,#fff);color:var(--text)}'
    + '.cd-sem{font-size:.74rem;font-weight:800;color:var(--muted);margin:10px 0 6px}'
    + '.cd-sheet{position:fixed;inset:0;z-index:160;background:rgba(14,11,26,.55);display:flex;align-items:flex-end;justify-content:center}.cd-sheet .in{background:var(--surface,#fff);width:min(760px,100%);max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))}'
    + '@media(min-width:760px){.cd-sheet{align-items:center}.cd-sheet .in{border-radius:22px}}'
    + '.cd-sheet .top{display:flex;align-items:center;gap:10px;margin-bottom:10px}.cd-sheet .top b{flex:1;font-size:1.05rem}.cd-x{border:0;background:var(--surface-2);border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:1.1rem;color:var(--text)}'
    + '.cd-fiche{font-size:.92rem;line-height:1.6}.cd-fiche h2,.cd-fiche h3{font-family:Newsreader,serif;margin:16px 0 6px}'
    + '.cd-q{font-weight:700;margin:6px 0 12px;line-height:1.5}.cd-opts{display:grid;gap:8px}.cd-opt{text-align:left;border:1.5px solid var(--border);background:var(--raised,#fff);border-radius:12px;padding:12px;font:inherit;font-size:.9rem;cursor:pointer;color:var(--text)}'
    + '.cd-opt.ok{border-color:#1e8e3e;background:#e6f4ea;color:#0d652d}.cd-opt.ko{border-color:#d93025;background:#fce8e6;color:#a50e0e}.cd-ex{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--surface-2);font-size:.86rem;line-height:1.5}'
    + '.cd-bar{height:6px;border-radius:6px;background:var(--surface-2);overflow:hidden;margin:6px 0 12px}.cd-bar i{display:block;height:100%;background:linear-gradient(90deg,#6c5ce7,#8f7dff)}'
    + '.cd-bank{display:grid;gap:8px}.cd-bk{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--border);border-radius:12px;background:var(--raised,#fff)}.cd-bk .tx{flex:1;min-width:0}.cd-bk b{display:block;font-size:.88rem}.cd-bk span{font-size:.76rem;color:var(--muted)}'
    + '.cd-hist{display:grid;gap:6px;margin-top:8px}.cd-hr{display:flex;gap:8px;align-items:center;font-size:.86rem;padding:8px 10px;border-radius:10px;background:var(--surface-2)}.cd-hr b{flex:1}'
    + '.cd-mini{border:0;background:none;color:var(--royal,#4b3fa7);font:inherit;font-weight:800;font-size:.82rem;cursor:pointer;padding:4px}';
  function css() { if (document.getElementById('cdCss')) return; var s = document.createElement('style'); s.id = 'cdCss'; s.textContent = CSS; document.head.appendChild(s); }
  var M = null, WZ = null;
  function sheet(title, html) {
    var o = document.createElement('div'); o.className = 'cd-sheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="in"><div class="top"><b>' + title + '</b><button class="cd-x" type="button" aria-label="Fermer">×</button></div><div class="bd">' + html + '</div></div>';
    document.body.appendChild(o); document.body.classList.add('noscroll');
    var close = function () { o.remove(); if (!document.querySelector('.cd-sheet')) document.body.classList.remove('noscroll'); };
    o.querySelector('.cd-x').addEventListener('click', close); o.addEventListener('click', function (e) { if (e.target === o) close(); });
    return { el: o, body: o.querySelector('.bd'), close: close };
  }

  function render() {
    if (!M) return; css(); var A = api(), today = day(0);
    var active = D.plans.filter(function (p) { return !p.real && daysTo(p.date) >= -7; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var h = '';
    if (WZ) h += wizardHTML();
    else if (!active.length) {
      var nb = (A ? A.list().filter(function (x) { return x.ctrl && !x.plan; }).length : 0);
      h += '<div class="cd-hero"><h2>🎯 Un contrôle bientôt&nbsp;? Brio te prépare.</h2><p>Dis-moi la matière, la date et les chapitres : je te construis un plan jusqu\'au jour J — fiche express, questions sur tes points faibles, exercices type contrôle et <b>contrôle blanc corrigé</b> avec ta note estimée.</p>'
        + '<div class="cd-row"><button class="cd-b" type="button" data-new>📅 Préparer mon contrôle</button><button class="cd-b gh" type="button" data-bank>📚 ' + nb + ' contrôles de Maths et PC</button></div></div>';
    } else {
      active.forEach(function (p) { h += planHTML(p); });
      h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:-4px 0 16px"><button class="cd-go sec" type="button" data-new>➕ Un autre contrôle</button><button class="cd-go sec" type="button" data-bank>📚 Banque de contrôles</button></div>';
    }
    h += histHTML();
    M.innerHTML = h; wire();
  }
  function planHTML(p) {
    var S = SUBJ[p.subject], n = daysTo(p.date), sch = schedule(p), st = p.steps || {}, doneN = STEPS.filter(function (s) { return st[s.k]; }).length;
    var names = p.chs.map(function (c) { return shortT(chTitle(p.subject, c)); }).concat(p.custom ? [p.custom] : []);
    var when = n > 1 ? 'dans ' + n + ' jours · ' + fmtDay(p.date) : n === 1 ? '<b>demain</b>' : n === 0 ? "<b>aujourd'hui</b>" : 'passé (' + fmtDay(p.date) + ')';
    var firstOpen = null; STEPS.forEach(function (s) { if (!st[s.k] && !firstOpen) firstOpen = s.k; });
    var h = '<div class="cd-card" data-plan="' + p.id + '"><div class="cd-h"><h3>' + S.ic + ' Contrôle de ' + S.label + '</h3><span class="cd-pill' + (n <= 1 && n >= 0 ? ' hot' : '') + '">📅 ' + when + '</span><span class="cd-pill' + (doneN === 4 ? ' ok' : '') + '">' + doneN + '/4 étapes</span></div>'
      + '<p class="cd-sub">' + names.map(esc).join(' · ') + '</p>';
    if (n >= 0) {
      h += '<div class="cd-steps">' + STEPS.map(function (s) {
        var d = st[s.k], late = !d && daysTo(sch[s.k]) < 0, info = d ? (s.k === 'qcm' && p.qcm ? '✓ ' + p.qcm.ok + '/' + p.qcm.n + ' bonnes réponses' : s.k === 'ex' && p.exRes ? '✓ ' + dec(p.exRes.n20) + '/20' : s.k === 'blanc' && p.blanc ? '✓ Note estimée ' + dec(p.blanc.n20) + '/20' : '✓ Fait')
          : (whenLabel(sch[s.k]) + ' · ' + s.min + ' min' + (late ? ' · en retard' : ''));
        if (s.k === 'ex' && n === 0 && !d) info = 'Facultatif si le contrôle est aujourd\'hui';
        return '<div class="cd-st' + (d ? ' done' : (s.k === firstOpen ? ' now' : '')) + '"><span class="cd-ic">' + (d ? '✅' : s.ic) + '</span><span class="cd-tx"><b>' + s.t + '</b><span>' + s.d + '</span><span>' + info + '</span></span>'
          + '<button class="cd-go' + (d ? ' sec' : '') + '" type="button" data-step="' + s.k + '" data-p="' + p.id + '">' + (d ? 'Revoir' : (s.k === 'blanc' ? 'Commencer' : 'Ouvrir')) + '</button></div>';
      }).join('') + '</div>';
    }
    if (p.blanc) {
      var top = (p.blanc.weak || []).slice(0, 3);
      h += '<div class="cd-res"><div><div class="cd-note">' + dec(p.blanc.n20) + '<small>/20</small></div><div style="font-size:.78rem;color:var(--muted);font-weight:700">note estimée</div></div><div style="flex:1;min-width:220px;font-size:.9rem;line-height:1.5">'
        + (p.blanc.n20 >= 16 ? '🌟 Tu es prêt·e : garde ce niveau de rédaction le jour J.' : p.blanc.n20 >= 12 ? '👍 Bonne base. Reprends les erreurs ci-dessous et tu gagnes des points.' : '💪 Il reste du travail : concentre-toi sur les erreurs ci-dessous, puis refais un contrôle blanc.') + '</div></div>';
      if (top.length) h += '<div class="cd-lab" style="margin-top:12px">Les ' + top.length + ' erreurs qui t\'ont coûté le plus de points</div><ul class="cd-err">' + top.map(function (w, i) { return '<li><b>−' + dec(w.lost) + ' pt' + (w.lost > 1 ? 's' : '') + '</b> · ' + esc(w.q.slice(0, 150)) + (w.fb ? '<br><span style="color:var(--muted)">' + esc(w.fb.slice(0, 220)) + '</span>' : '') + '<br><button class="cd-mini" type="button" data-why="' + i + '" data-p="' + p.id + '">🤖 Comprendre avec Brio</button></li>'; }).join('') + '</ul><p class="cd-sub" style="margin:8px 0 0">✓ Ces erreurs sont aussi dans ton carnet d\'erreurs.</p>';
      h += '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="cd-go sec" type="button" data-reblanc="' + p.id + '">↻ Un autre contrôle blanc</button></div>';
    }
    if (n <= 0) {
      h += '<div class="cd-res" style="background:var(--surface-2)"><div style="flex:1;min-width:200px"><b>🏁 ' + (n < 0 ? 'Comment s\'est passé ton contrôle ?' : 'Après ton contrôle :') + '</b><br><span style="font-size:.84rem;color:var(--muted)">Entre ta note : Brio la compare à son estimation et suit ta moyenne.</span></div>'
        + '<input class="cd-in" style="width:110px" type="number" min="0" max="20" step="0.25" placeholder="… / 20" data-real="' + p.id + '"><button class="cd-go" type="button" data-realok="' + p.id + '">Enregistrer</button></div>';
    }
    h += '<div style="text-align:right;margin-top:8px"><button class="cd-mini" type="button" data-del="' + p.id + '" style="color:var(--muted)">Supprimer ce plan</button></div></div>';
    return h;
  }
  function histHTML() {
    if (!D.hist.length) return '';
    var by = {}; D.hist.forEach(function (x) { (by[x.subject] = by[x.subject] || []).push(x); });
    var h = '<div class="cd-card"><div class="cd-h"><h3>📈 Mes contrôles</h3></div>';
    Object.keys(by).forEach(function (s) { var L = by[s], avg = L.reduce(function (a, x) { return a + x.real; }, 0) / L.length, est = L.filter(function (x) { return x.est != null; });
      var gap = est.length ? est.reduce(function (a, x) { return a + Math.abs(x.real - x.est); }, 0) / est.length : null;
      h += '<div class="cd-sem">' + SUBJ[s].ic + ' ' + SUBJ[s].label + ' — moyenne <b>' + dec(avg) + '/20</b>' + (gap != null ? ' · estimation de Brio à ±' + dec(gap) + ' pt' : '') + '</div><div class="cd-hist">'
        + L.slice(-6).reverse().map(function (x) { var dlt = x.est != null ? x.real - x.est : null; return '<div class="cd-hr"><b>' + esc(x.names.join(', ')).slice(0, 80) + '</b><span>' + dec(x.real) + '/20</span>' + (dlt != null ? '<span class="cd-pill' + (dlt >= 0 ? ' ok' : '') + '">' + (dlt >= 0 ? '+' : '') + dec(dlt) + ' vs estimé</span>' : '') + '</div>'; }).join('') + '</div>';
    });
    return h + '</div>';
  }
  function wizardHTML() {
    var w = WZ, chs = chapters(w.subject), sems = [1, 2];
    var h = '<div class="cd-card"><div class="cd-h"><h3>📅 Préparer mon contrôle</h3><button class="cd-x" type="button" data-wzx aria-label="Fermer">×</button></div><div class="cd-wz">'
      + '<div><div class="cd-lab">1. Matière</div><div class="cd-chips">' + Object.keys(SUBJ).map(function (k) { return '<button class="cd-chip' + (w.subject === k ? ' on' : '') + '" type="button" data-sub="' + k + '">' + SUBJ[k].ic + ' ' + SUBJ[k].label + '</button>'; }).join('') + '</div></div>'
      + '<div><div class="cd-lab">2. Date du contrôle</div><div class="cd-chips">' + [[1, 'Demain'], [2, 'Après-demain'], [3, 'Dans 3 jours'], [7, 'Dans une semaine']].map(function (d) { var iso = day(d[0]); return '<button class="cd-chip' + (w.date === iso ? ' on' : '') + '" type="button" data-d="' + iso + '">' + d[1] + '</button>'; }).join('')
      + '<input class="cd-in" style="width:auto;padding:7px 10px" type="date" data-date value="' + esc(w.date) + '" min="' + day(0) + '"></div></div>'
      + '<div><div class="cd-lab">3. Chapitres du contrôle</div>';
    sems.forEach(function (sm) { var L = chs.filter(function (c) { return c.sem === sm; }); if (!L.length) return;
      h += '<div class="cd-sem">Semestre ' + sm + '</div><div class="cd-chips">' + L.map(function (c) { var nb = bankCount(w.subject, c.id); return '<button class="cd-chip' + (w.chs.indexOf(c.id) >= 0 ? ' on' : '') + '" type="button" data-ch="' + c.id + '">' + esc(shortT(c.t)) + (varCovers(w.subject, [c.id]) ? '<span class="n" title="Sujets inédits illimités">🎲</span>' : nb ? '<span class="n">' + nb + '</span>' : '<span class="n">IA</span>') + '</button>'; }).join('') + '</div>'; });
    h += '<div class="cd-sem">Mon chapitre n\'est pas dans la liste</div><input class="cd-in" type="text" maxlength="80" data-custom placeholder="Ex. : Les nombres complexes, la loi de Snell-Descartes…" value="' + esc(w.custom || '') + '">'
      + '<p class="cd-sub" style="margin:6px 0 0">Les chiffres indiquent les exercices de contrôle disponibles ; « IA » = sujet rédigé sur mesure par Brio.</p></div>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="cd-go" type="button" data-create>✨ Créer mon plan</button><button class="cd-go sec" type="button" data-wzx>Annuler</button></div>'
      + '<div class="cd-sub" data-wzmsg style="margin:0"></div></div></div>';
    return h;
  }
  function wire() {
    var q = function (s) { return M.querySelectorAll(s); };
    q('[data-new]').forEach(function (b) { b.addEventListener('click', function () { WZ = { subject: 'maths', date: day(1), chs: [], custom: '' }; render(); M.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
    q('[data-bank]').forEach(function (b) { b.addEventListener('click', openBank); });
    q('[data-wzx]').forEach(function (b) { b.addEventListener('click', function () { WZ = null; render(); }); });
    q('[data-sub]').forEach(function (b) { b.addEventListener('click', function () { WZ.subject = b.getAttribute('data-sub'); WZ.chs = []; render(); }); });
    q('[data-d]').forEach(function (b) { b.addEventListener('click', function () { WZ.date = b.getAttribute('data-d'); render(); }); });
    var di = M.querySelector('[data-date]'); if (di) di.addEventListener('change', function () { if (di.value) { WZ.date = di.value; render(); } });
    q('[data-ch]').forEach(function (b) { b.addEventListener('click', function () { var c = +b.getAttribute('data-ch'), i = WZ.chs.indexOf(c); if (i >= 0) WZ.chs.splice(i, 1); else WZ.chs.push(c); WZ.chs.sort(function (a, b2) { return a - b2; }); render(); }); });
    var cu = M.querySelector('[data-custom]'); if (cu) cu.addEventListener('input', function () { WZ.custom = cu.value; });
    var cr = M.querySelector('[data-create]'); if (cr) cr.addEventListener('click', function () {
      var msg = M.querySelector('[data-wzmsg]'); WZ.custom = (WZ.custom || '').trim();
      if (!WZ.chs.length && !WZ.custom) { msg.textContent = '⚠️ Choisis au moins un chapitre (ou écris le tien).'; return; }
      if (!WZ.date || daysTo(WZ.date) < 0) { msg.textContent = '⚠️ Choisis une date à venir.'; return; }
      var p = { id: Date.now().toString(36), subject: WZ.subject, date: WZ.date, chs: WZ.chs.slice(), custom: WZ.custom, steps: {}, created: Date.now() };
      D.plans.push(p); save(); WZ = null; render(); toast('✅ Plan créé : ' + STEPS.length + ' étapes jusqu\'au ' + fmtDay(p.date) + '.');
    });
    q('[data-step]').forEach(function (b) { b.addEventListener('click', function () { runStep(plan(b.getAttribute('data-p')), b.getAttribute('data-step'), b); }); });
    q('[data-why]').forEach(function (b) { b.addEventListener('click', function () { var p = plan(b.getAttribute('data-p')), w = p && p.blanc && p.blanc.weak[+b.getAttribute('data-why')]; if (!w) return;
      var pr = 'Dans mon contrôle blanc de ' + SUBJ[p.subject].label + ', j\'ai perdu ' + dec(w.lost) + ' point(s) sur la question : « ' + w.q.slice(0, 260) + ' ». ' + (w.fb ? 'Le correcteur a dit : « ' + w.fb.slice(0, 260) + ' ». ' : '') + 'Explique-moi la méthode correcte étape par étape, puis donne-moi un exercice semblable à faire.';
      /* bulle courte à l'écran (2–3 lignes) ; l'IA reçoit toujours le contexte complet (question + remarque du correcteur) */
      var qs = String(w.q).replace(/\s+/g, ' ').trim(), key = qs.length > 100 ? '…' + qs.slice(-92).replace(/^\S*\s/, '') : qs;   /* la fin de l'énoncé : là où se trouve la consigne */
      var show = 'Explique-moi mon erreur (−' + dec(w.lost) + ' pt' + (w.lost > 1 ? 's' : '') + ') : « ' + key + ' »';
      try { if (window.PB_ASK) window.PB_ASK(pr, show); } catch (e) {} }); });
    q('[data-reblanc]').forEach(function (b) { b.addEventListener('click', function () { var p = plan(b.getAttribute('data-reblanc')); if (!p) return; if (p.exams) delete p.exams.blanc; p.steps.blanc = false; save(); runStep(p, 'blanc', b); }); });
    q('[data-realok]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-realok'), p = plan(id), inp = M.querySelector('[data-real="' + id + '"]'), v = parseFloat(String(inp && inp.value || '').replace(',', '.'));
      if (!p || !(v >= 0 && v <= 20)) { toast('Entre une note entre 0 et 20.'); return; }
      p.real = v; D.hist.push({ id: p.id, subject: p.subject, date: p.date, real: v, est: p.blanc ? p.blanc.n20 : null, names: p.chs.map(function (c) { return shortT(chTitle(p.subject, c)); }).concat(p.custom ? [p.custom] : []) }); save(); render();
      toast(p.blanc ? (Math.abs(v - p.blanc.n20) <= 1.5 ? '🎯 Brio avait vu juste : ' + dec(p.blanc.n20) + ' estimé, ' + dec(v) + ' obtenu.' : '📝 Note enregistrée. Brio affinera ses estimations.') : '📝 Note enregistrée.'); }); });
    q('[data-del]').forEach(function (b) { b.addEventListener('click', function () { if (!confirm('Supprimer ce plan de révision ?')) return; D.plans = D.plans.filter(function (p) { return p.id !== b.getAttribute('data-del'); }); save(); render(); }); });
  }
  function busy(b, on, t) { if (!b) return; if (on) { b.dataset.t = b.textContent; b.textContent = t || '⏳…'; b.disabled = true; } else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; } }
  function mark(p, k) { p.steps = p.steps || {}; p.steps[k] = Date.now(); save(); render(); }

  async function runStep(p, k, btn) {
    if (!p) return; var A = api();
    if (k === 'fiche') {
      var names = p.chs.map(function (c) { return chTitle(p.subject, c); }).concat(p.custom ? [p.custom] : []);
      var links = p.chs.filter(function (c) { return c < 10 || p.subject === 'maths'; }).map(function (c) { return '<a class="cd-mini" href="revision.html#s=' + p.subject + '&l=' + encodeURIComponent(shortT(chTitle(p.subject, c))) + '">📚 Cours : ' + esc(shortT(chTitle(p.subject, c))) + '</a>'; }).join(' ');
      var sh = sheet('📘 Fiche express', '<div class="cd-fiche"><p><span class="gspin"></span> Brio rédige ta fiche sur : ' + names.map(esc).join(', ') + '…</p></div>' + (links ? '<div style="margin-top:12px">' + links + '</div>' : ''));
      var txt = await fiche(p), box = sh.body.querySelector('.cd-fiche');
      if (!txt) { box.innerHTML = '<p>La fiche n\'a pas pu être générée (connexion). Révise directement le cours :</p>'; }
      else { box.innerHTML = (typeof window.fmtChat === 'function') ? window.fmtChat(txt) : esc(txt).replace(/\n/g, '<br>'); try { if (window.renderMath) window.renderMath(box); } catch (e) {} mark(p, 'fiche'); }
      return;
    }
    if (k === 'qcm') {
      busy(btn, true, '⏳ Préparation…'); var list = quizPool(p); if (list.length < 5) { var more = await aiQuiz(p); list = list.concat(more).slice(0, 10); } busy(btn, false);
      if (!list.length) { toast('Pas de questions disponibles pour ces chapitres (connexion requise pour les générer).'); return; }
      quiz(p, list); return;
    }
    if (k === 'ex' || k === 'blanc') {
      if (!A) return; busy(btn, true, k === 'blanc' ? '⏳ Brio prépare ton contrôle…' : '⏳ Préparation…');
      var x = await getExam(p, k); busy(btn, false);
      if (!x) { toast('Impossible de préparer le sujet pour le moment (connexion requise pour un chapitre hors banque).'); return; }
      if (p.steps && p.steps[k] && A.done && A.done(x.id)) { A.review(x.id); return; }
      A.start(x.id); return;
    }
  }
  function quiz(p, list) {
    var i = 0, ok = 0, sh = sheet('🎯 Questions ciblées', '<div data-qz></div>'), box = sh.body.querySelector('[data-qz]');
    function show() {
      if (i >= list.length) { box.innerHTML = '<div style="text-align:center;padding:10px"><div class="cd-note">' + ok + '<small>/' + list.length + '</small></div><p>' + (ok >= list.length * 0.8 ? '🌟 Excellent ! Ces notions sont acquises.' : ok >= list.length / 2 ? '👍 Pas mal. Les questions ratées reviendront dans ton coach du jour.' : '💪 Revois la fiche express : ces notions vont tomber au contrôle.') + '</p><button class="cd-go" type="button" data-fin>Terminer</button></div>';
        p.qcm = { ok: ok, n: list.length, t: Date.now() }; mark(p, 'qcm'); box.querySelector('[data-fin]').addEventListener('click', sh.close); return; }
      var it = list[i], q = it.q;
      box.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:.8rem;color:var(--muted);font-weight:700"><span>Question ' + (i + 1) + '/' + list.length + '</span><span>✓ ' + ok + '</span></div><div class="cd-bar"><i style="width:' + Math.round(i / list.length * 100) + '%"></i></div>'
        + '<div class="cd-q">' + esc(q.q) + '</div><div class="cd-opts">' + q.choices.map(function (c, j) { return '<button class="cd-opt" type="button" data-o="' + j + '">' + esc(c) + '</button>'; }).join('') + '</div><div data-after></div>';
      try { if (window.renderMath) window.renderMath(box); } catch (e) {}
      box.querySelectorAll('[data-o]').forEach(function (b) { b.addEventListener('click', function () {
        if (box.querySelector('.cd-opt.ok')) return; var j = +b.getAttribute('data-o'), good = j === q.ok; if (good) ok++;
        box.querySelectorAll('[data-o]').forEach(function (x) { var jj = +x.getAttribute('data-o'); if (jj === q.ok) x.classList.add('ok'); else if (jj === j) x.classList.add('ko'); });
        if (it.k) { try { window.dispatchEvent(new CustomEvent('brio-qcm-answer', { detail: { key: it.k, ok: good } })); } catch (e) {} }
        var af = box.querySelector('[data-after]'); af.innerHTML = (q.ex ? '<div class="cd-ex">' + (good ? '✅ ' : '❌ ') + esc(q.ex) + '</div>' : '') + '<div style="margin-top:12px;text-align:right"><button class="cd-go" type="button" data-next>' + (i + 1 < list.length ? 'Suivante →' : 'Voir mon score') + '</button></div>';
        try { if (window.renderMath) window.renderMath(af); } catch (e) {}
        af.querySelector('[data-next]').addEventListener('click', function () { i++; show(); }); }); });
    }
    show();
  }
  function openBank() {
    var A = api(); if (!A) return; css();
    var html = Object.keys(SUBJ).map(function (s) {
      var L = A.list().filter(function (x) { return x.ctrl && !x.plan && x.subject === s; });
      return '<div class="cd-sem" style="font-size:.9rem">' + SUBJ[s].ic + ' ' + SUBJ[s].label + ' — ' + L.length + ' sujets</div>' + [1, 2].map(function (sm) { var LL = L.filter(function (x) { return (x.semestre || 1) === sm; }); if (!LL.length) return '';
        return '<div class="cd-lab" style="margin:8px 0 6px">Semestre ' + sm + '</div><div class="cd-bank">' + LL.map(function (x) { var di = A.done(x.id);
          return '<div class="cd-bk"><div class="tx"><b>' + esc(x.label.replace(/^Contrôle( de synthèse)? — /, '')) + '</b><span>⏱ ' + x.durationMin + ' min · /' + x.total + (di ? ' · ✓ fait : ' + dec(di.score / di.total * 20) + '/20' : '') + '</span></div><button class="cd-go sec" type="button" data-rv="' + x.id + '">Corrigé</button><button class="cd-go" type="button" data-st="' + x.id + '">Composer</button></div>'; }).join('') + '</div>'; }).join('');
    }).join('');
    var V = VAR(), inedit = V ? '<div class="cd-new"><div class="cd-new-h">🎲 Sujet inédit — généré pour toi</div><p>Nouvelles données à chaque fois, au format d’un vrai contrôle (barème /20, durée, consignes) ; corrigé, <b>copie modèle</b> et figures <b>calculés exactement</b> par Brio.</p>'
      + Object.keys(SUBJ).map(function (s) { var cw = V.chaptersWithGens(s); return '<div class="cd-new-r"><b>' + SUBJ[s].ic + ' ' + SUBJ[s].short + '</b>' + [1, 2].map(function (sm) { var L = chapters(s).filter(function (c) { return c.sem === sm && cw.indexOf(c.id) >= 0; }); return L.length ? '<button class="cd-go" type="button" data-vn="' + s + ':' + sm + '">Semestre ' + sm + '</button>' : ''; }).join('') + '</div>'; }).join('') + '</div>' : '';
    var sh = sheet('📚 Banque de contrôles par chapitre', '<p class="cd-sub">Au format des vrais devoirs surveillés de 1ère Bac Sciences Maths, avec corrigé détaillé. Compose en temps réel, photographie ta copie : Brio la corrige sur le barème.</p>' + inedit + html);
    sh.body.querySelectorAll('[data-vn]').forEach(function (b) { b.addEventListener('click', function () { var a = b.getAttribute('data-vn').split(':'), sub = a[0], sm = +a[1], cw = V.chaptersWithGens(sub);
      var chs = chapters(sub).filter(function (c) { return c.sem === sm && cw.indexOf(c.id) >= 0; }).map(function (c) { return c.id; }); var x = freshVariant(sub, chs, 20); if (!x) { toast('Génération impossible.'); return; } A.add(x); sh.close(); A.start(x.id); }); });
    sh.body.querySelectorAll('[data-st]').forEach(function (b) { b.addEventListener('click', function () { sh.close(); A.start(b.getAttribute('data-st')); }); });
    sh.body.querySelectorAll('[data-rv]').forEach(function (b) { b.addEventListener('click', function () { sh.close(); A.review(b.getAttribute('data-rv')); }); });
  }

  /* résultat d'une épreuve corrigée → plan concerné */
  window.addEventListener('pb-exam-graded', function (e) {
    var d = e.detail || {}, m = /^ctrl-plan-([a-z0-9]+)-(ex|blanc)(?:-\d+)?$/.exec(d.id || ''); if (!m) return;
    D = load(); var p = plan(m[1]); if (!p) return;
    var weak = (d.weak || []).slice().sort(function (a, b) { return b.lost - a.lost; }).filter(function (w) { return w.lost > 0; });
    if (m[2] === 'blanc') p.blanc = { n20: d.n20, note: d.note, total: d.total, weak: weak.slice(0, 5), t: Date.now() };
    else p.exRes = { n20: d.n20, t: Date.now() };
    p.steps = p.steps || {}; p.steps[m[2]] = Date.now(); save(); render();
  });

  /* ---------------- contrôle donné par le professeur (examens.html?ctrl=CODE:AID) ---------------- */
  function fbUser() { try { var u = window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser; return u && u.emailVerified !== false ? u : (u && u.providerData && u.providerData.some(function (p) { return p.providerId === 'google.com'; }) ? u : null); } catch (e) { return null; } }
  function whenAuth() { return new Promise(function (res) { var n = 0; (function wait() { try { if (window.firebase && firebase.apps && firebase.apps.length) { var off = firebase.auth().onAuthStateChanged(function (u) { try { off(); } catch (e) {} res(u || null); }); return; } } catch (e) {} if (n++ < 60) setTimeout(wait, 150); else res(null); })(); }); }
  var CLS = null;   /* contrôle de classe en cours : {code, aid, id, ctrl} */
  function clsExam(code, aid, c) {
    var A = api(), x = null;
    if (c.src === 'var' && c.vref) x = fromRef(c.vref);
    else if (c.src === 'bank' && c.examId && A) { var b = A.find(c.examId); if (b) x = deep(b); }
    if (!x) return null;
    x.id = 'cls-' + code + '-' + aid; x.cls = { code: code, aid: aid }; x.label = '🏫 ' + String(c.title || x.label).slice(0, 80); x.session = 'Contrôle de la classe'; x.kind = 'contrôle'; x.plan = 'cls';
    if (c.dur) x.durationMin = +c.dur || x.durationMin;
    x.consignes = 'Contrôle donné par ton professeur : une seule tentative, en temps limité, sans cours. ' + String(x.consignes || '') + ' À la fin, photographie ta copie : Brio la corrige et transmet ta note au professeur.';
    return x;
  }
  async function openClassCtrl(spec, review) {
    var A = api(); if (!A) return; var m = /^([A-Za-z0-9_-]{3,40}):([A-Za-z0-9]{6,40})$/.exec(spec || ''); if (!m) return;
    css(); var code = m[1], aid = m[2];
    var sh = sheet('🏫 Contrôle de ta classe', '<p class="cd-sub">Connexion à ta classe…</p>');
    var u = await whenAuth(); if (!u) { sh.body.innerHTML = '<p class="cd-sub">Connecte-toi avec le compte inscrit dans la classe pour composer ce contrôle.</p>'; return; }
    var dbx = firebase.firestore(), ref = dbx.collection('classes').doc(code).collection('ctrls').doc(aid), c, mine = null, prof = false;
    try { var d0 = await ref.get(); if (!d0.exists) { sh.body.innerHTML = '<p class="cd-sub">Ce contrôle n’existe plus.</p>'; return; } c = d0.data(); } catch (e) { sh.body.innerHTML = '<p class="cd-sub">Accès refusé : ce contrôle est réservé aux élèves de la classe.</p>'; return; }
    try { var cl = await dbx.collection('classes').doc(code).get(); prof = cl.exists && cl.data().owner === u.uid; } catch (e) {}
    try { var r0 = await ref.collection('res').doc(u.uid).get(); if (r0.exists) mine = r0.data(); } catch (e) {}
    var x = clsExam(code, aid, c); if (!x) { sh.body.innerHTML = '<p class="cd-sub">Sujet introuvable (mets l’application à jour).</p>'; return; }
    A.add(x); CLS = { code: code, aid: aid, id: x.id, ctrl: c, uid: u.uid };
    var late = c.due && c.due < Date.now();
    if (review || prof) { if (prof || mine) { sh.close(); A.review(x.id); return; } }
    if (mine) { sh.body.innerHTML = '<p class="cd-sub">Tu as déjà composé ce contrôle : <b>' + dec(mine.n20) + ' / 20</b>' + (mine.mention ? ' · ' + esc(mine.mention) : '') + '. Une seule tentative est autorisée.</p><div class="cd-row"><button class="cd-go" type="button" data-rv>📖 Revoir le corrigé</button><a class="cd-go sec" href="classe.html">🏫 Retour à la classe</a></div>';
      sh.body.querySelector('[data-rv]').addEventListener('click', function () { sh.close(); A.review(x.id); }); return; }
    if (c.closed || late) { sh.body.innerHTML = '<p class="cd-sub">Ce contrôle est clos' + (late ? ' (date limite dépassée)' : '') + '.</p>'; return; }
    sh.body.innerHTML = '<div class="cd-bk" style="display:block"><b style="font-size:1.05rem">' + esc(c.title || x.label) + '</b><p class="cd-sub" style="margin:8px 0">⏱ <b>' + x.durationMin + ' minutes</b> · barème sur ' + x.total + ' · ' + x.sections.length + ' exercice' + (x.sections.length > 1 ? 's' : '') + '<br>Conditions d’un vrai devoir : une seule tentative, sans cours, chronomètre lancé dès que tu commences. Rédige sur ta feuille, puis photographie ta copie à la fin : Brio la corrige et ta note est envoyée au professeur.</p></div><div class="cd-row" style="margin-top:12px"><button class="cd-go" type="button" data-go>▶ Commencer le contrôle</button></div>';
    sh.body.querySelector('[data-go]').addEventListener('click', function () { sh.close(); A.start(x.id); });
  }
  async function sendClassResult(d) {
    if (!CLS || d.id !== CLS.id) return; var u = fbUser() || await whenAuth(); if (!u) return;
    /* la note est écrite par le SERVEUR : il additionne les points qu'il a lui-même signés question par question */
    var weak = (d.weak || []).slice().sort(function (a, b) { return b.lost - a.lost; }).slice(0, 8).map(function (w) { return { q: String(w.q || '').slice(0, 80), lost: +w.lost || 0, max: +w.max || 0, sec: String(w.sec || '').replace(/^(Exercice \d+|Physique|Chimie) — /, '').slice(0, 60) }; });
    var items = (d.items || []).map(function (it) { return { q: String(it.q), p: +it.p || 0, m: +it.m || 0, tok: it.tok ? String(it.tok) : '' }; });
    for (var a = 0; a < 3; a++) {
      try {
        var tok = await u.getIdToken();
        var r = await fetch('/api/cls-result', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: tok, code: CLS.code, aid: CLS.aid, items: items, weak: weak }) });
        var j = {}; try { j = await r.json(); } catch (e) {}
        if (r.ok && j.ok) { toast('📤 Note envoyée à ton professeur : ' + dec(j.n20) + '/20' + (j.nv ? ' (' + j.nv + ' question' + (j.nv > 1 ? 's' : '') + ' à vérifier par le prof)' : '')); return; }
        if (r.status >= 400 && r.status < 500) { toast('Note non envoyée : ' + (j.error || 'refusée') + ''); return; }
      } catch (e) {}
      await new Promise(function (ok) { setTimeout(ok, 1500 * (a + 1)); });
    }
    toast('Note non envoyée (connexion). Elle reste dans ton historique.');
  }
  window.addEventListener('pb-exam-graded', function (e) { try { sendClassResult(e.detail || {}); } catch (x) {} });
  /* autre onglet / synchronisation du compte */
  window.addEventListener('storage', function (e) { if (e.key === KEY) { D = load(); register(); render(); } });

  function register() { var A = api(); if (!A) return;
    D.plans.forEach(function (p) { if (p.exams) Object.keys(p.exams).forEach(function (k) { var e = p.exams[k]; if (e && e.vref && !e.sections) { var r = fromRef(e.vref); if (r) { r = dress(p, k, r, e.vref); r.id = e.id; A.add(r); } } else if (e) A.add(e); }); });
    ls(RKEY, []).forEach(function (ref) { var r = fromRef(ref); if (r) A.add(r); }); }
  function mount() {
    M = document.getElementById('ctrlMount'); if (!M) return; register(); render();
    try { var qs = new URLSearchParams(location.search), cs = qs.get('ctrl'); if (cs) setTimeout(function () { openClassCtrl(cs, qs.get('review') === '1'); }, 50); } catch (e) {}
    if (/#controle\b/.test(location.hash)) { if (!D.plans.some(function (p) { return !p.real && daysTo(p.date) >= 0; })) WZ = { subject: 'maths', date: day(1), chs: [], custom: '' }; render(); setTimeout(function () { M.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200); }
  }
  if (window.PB_examAPI) mount(); else window.addEventListener('pb-exam-ready', mount);
  window.BrioCtrl = { render: render, plans: function () { return D.plans; }, fromRef: fromRef, freshVariant: freshVariant, varCovers: varCovers, _pick: pick, _rescale: rescale, _examFrom: examFrom, _schedule: schedule };
})();
