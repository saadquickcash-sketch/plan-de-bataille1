/* brio-reason.js — v255 · DEEP REASONING ENGINE (BrioReason)
   Moteur de raisonnement hybride, algorithmique (pas une couche de consignes) :
     comprendre → décomposer → planifier (graphe orienté acyclique) → sélectionner les outils → résoudre → vérifier → corriger → expliquer.
   - chaque sous-problème est un NŒUD : objectif, données, hypothèses, dépendances, méthodes candidates, critères de validation ;
   - les nœuds indépendants d'un même niveau du graphe sont exécutés ensemble (Promise.all) ;
   - chaque résultat porte une PROVENANCE, des CONDITIONS de validité et un STATUT de vérification
     (verifie · calcule · incertain · incoherent · echec · delegue) — la confiance d'un modèle n'est jamais une preuve ;
   - vérifications indépendantes : substitution, calcul numérique indépendant, deux méthodes, unités, domaine, contre-exemple ;
   - budget adaptatif (profondeur selon la difficulté réelle), mémoire de travail isolée par requête, cache des seuls résultats vérifiés ;
   - le modèle neuronal n'intervient que pour les nœuds sans outil (abstraction, rédaction) : `delegue`.
   Outils utilisés s'ils sont chargés : BrioSymbolic, BrioVPlan, BrioCognition, BrioCore. Aucune exécution de code produit par une IA. */
(function (root) {
  'use strict';
  function T(n) { return (root && root[n]) || null; }
  function deacc(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function now() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }
  function fr(x, sig) { if (x == null || !isFinite(x)) return String(x); if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x)).replace('-', '−'); var s = Number(x.toPrecision(sig || 3)); return String(s).replace('.', ',').replace('-', '−'); }
  /* rationnel exact (dénominateur ≤ 1000) ou null */
  function rat(x) { if (!isFinite(x)) return null; for (var d = 1; d <= 1000; d++) { var n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-10 * Math.max(1, Math.abs(x))) return { n: n, d: d }; } return null; }
  function ratTxt(x) { var r = rat(x); if (!r) return fr(x, 4); return (r.d === 1 ? String(r.n) : r.n + '/' + r.d).replace('-', '−'); }
  function lin(m, p) { var a = Math.abs(m - 1) < 1e-12 ? 'x' : Math.abs(m + 1) < 1e-12 ? '−x' : Math.abs(m) < 1e-12 ? '' : ratTxt(m) + 'x'; var b = Math.abs(p) < 1e-12 ? '' : (a ? (p > 0 ? ' + ' : ' − ') + ratTxt(Math.abs(p)) : ratTxt(p)); return 'y = ' + ((a + b) || '0'); }
  var EPS = 1e-9;

  /* ============ CACHE des résultats VÉRIFIÉS (partagé entre requêtes, borné) ============ */
  var CACHE = new Map(), CMAX = 300, cstat = { hits: 0, miss: 0, puts: 0 };
  function cget(k) { if (!CACHE.has(k)) { cstat.miss++; return null; } var v = CACHE.get(k); CACHE.delete(k); CACHE.set(k, v); cstat.hits++; return JSON.parse(v); }
  function cput(k, r) { if (!r || r.status !== 'verifie') return; CACHE.set(k, JSON.stringify(r)); cstat.puts++; while (CACHE.size > CMAX) CACHE.delete(CACHE.keys().next().value); }

  /* ============ 1. COMPRENDRE : questions, objets, données ============ */
  function splitQuestions(text) {
    var t = String(text || ''), re = /(^|[\s.;:!?])(\d{1,2}|[a-e])\s*[).]\s+(?=[A-ZÀ-Ýa-zà-ÿ])/g, marks = [], m;
    while ((m = re.exec(t))) { var at = m.index + m[1].length; if (/^\d/.test(m[2]) && +m[2] > 20) continue; marks.push({ at: at, num: m[2], body: at + m[0].length - m[1].length }); }
    /* une numérotation doit commencer à 1 (ou a) et être croissante */
    if (marks.length && !/^(1|a)$/.test(marks[0].num)) marks = [];
    if (marks.length < 1) { /* pas de numérotation : demandes successives « Calcule … puis … » dans la dernière phrase */
      var q = t.replace(/([.!?])\s+/g, '$1\u0002').split('\u0002'), pre = [], asks = [];
      q.forEach(function (s) { if (/^(calcule|determine|donne|resous|resoudre|etudie|trace|montre|explique|justifie|en deduire|deduis|dresse|combien|quelle|quel|ecris|cherche|trouve)/.test(deacc(s.trim()))) asks.push(s.trim()); else if (asks.length) asks.push(s.trim()); else pre.push(s); });
      if (!asks.length) return { pre: t, qs: [{ n: '1', text: t, at: 0 }] };
      return { pre: pre.join(' '), qs: asks.map(function (s, i) { return { n: String(i + 1), text: s, at: t.indexOf(s) }; }) };
    }
    var qs = marks.map(function (mk, i) { var end = i + 1 < marks.length ? marks[i + 1].at : t.length; return { n: mk.num, text: t.slice(mk.body, end).trim(), at: mk.body }; });
    return { pre: t.slice(0, marks[0].at).trim(), qs: qs };
  }
  function entityOf(text) { var V = T('BrioVPlan'); if (!V || !V.exprsIn) return null; var e = V.exprsIn(String(text || '')); if (!e || !e.length) return null; var st = null; try { st = V.study(e[0].expr); } catch (_) { st = null; } if (!st) return null; return { symbol: e[0].nom || 'f', expr: String(e[0].expr).replace(/\s+/g, ''), st: st }; }

  /* ---------- classification d'une question (mathématiques) ---------- */
  var NUM = '(-?\\s*\\d+(?:[.,]\\d+)?(?:\\s*/\\s*\\d+)?)';
  function pnum(s) { s = String(s).replace(/\s+/g, '').replace(',', '.').replace('−', '-'); if (/\//.test(s)) { var p = s.split('/'); return +p[0] / +p[1]; } return +s; }
  function mathKinds(q, sym) {
    var d = deacc(q).replace(/[’′]/g, "'"), out = [], m, s = sym || 'f';
    var reVal = new RegExp('\\b' + s + '\\s*\\(\\s*' + NUM + '\\s*\\)(?!\\s*=)', 'g');
    if (/domaine|ensemble de definition|est definie|definie sur/.test(d)) out.push({ kind: 'domaine' });
    if (/deriv|'\s*\(\s*x\s*\)/.test(d) && !/en deduire les variations|a l'aide de la derivee/.test(d.replace(/calcule[rz]? .*deriv/, ''))) out.push({ kind: 'derivee' });
    if (/variation|croissan|decroissan|monoton/.test(d)) out.push({ kind: 'variations' });
    if (/extrem|minimum|maximum/.test(d)) out.push({ kind: 'extremums' });
    if (/limite/.test(d)) out.push({ kind: 'limites' });
    if (/asymptote/.test(d)) out.push({ kind: 'asymptotes' });
    if (/tangente/.test(d)) { m = d.match(new RegExp('(?:abscisse|en x\\s*=|au point d.abscisse|au point)\\s*(?:x\\s*=\\s*)?' + NUM)); out.push({ kind: 'tangente', a: m ? pnum(m[1]) : 0, aGiven: !!m }); }
    if (/combien|nombre de solutions|exactement (une|deux|trois|quatre|\d) solutions?|admet .* solutions?/.test(d)) { m = d.match(new RegExp(s + '\\s*\\(\\s*x\\s*\\)\\s*=\\s*' + NUM)); out.push({ kind: 'nbsol', k: m ? pnum(m[1]) : 0 }); }
    else if (/resou|resoudre|solution|antecedent|annule/.test(d)) { m = d.match(new RegExp(s + '\\s*\\(\\s*x\\s*\\)\\s*=\\s*' + NUM)); var eq = !m && d.match(/equation\s+([^.;]*=[^.;]*)/); out.push(eq ? { kind: 'equation', eq: eq[1] } : { kind: 'resoudre', k: m ? pnum(m[1]) : 0 }); }
    while ((m = reVal.exec(d))) { if (/calcul|image|valeur|donne|determine/.test(d)) out.push({ kind: 'valeur', a: pnum(m[1]) }); }
    if (/signe de/.test(d) && !/signe de (la derivee|[a-z]')/.test(d)) out.push({ kind: 'signe' });
    return out; }
  function wantsProse(q) { return /explique|justifie|pourquoi|interpret|commente|redige|en quoi|que peut-on dire|conclu/.test(deacc(q)); }

  /* ---------- données physiques ---------- */
  function physData(text, qs) {
    var C = T('BrioCore'); if (!C || !C.quantities) return null; var raw = String(text || ''), d = deacc(raw), Q = C.quantities(raw) || [], known = {}, local = [];
    if (!/energie|vitesse|travail|force|frottement|chute|tombe|glisse|plan incline|lache|masse/.test(d)) return null;
    function qOf(at) { var k = -1; (qs || []).forEach(function (q, i) { if (q.at <= at) k = i; }); return k; }
    Q.forEach(function (x) { var ctx = d.slice(Math.max(0, x.at - 48), x.at), name = null;
      if (x.dim === 'M') name = 'm';
      else if (x.dim === 'g') name = 'g';
      else if (x.dim === 'A') name = 'alpha';
      else if (x.dim === 'T') name = 't';
      else if (x.dim === 'L') name = /hauteur|altitude|denivel|d'une hauteur|du haut de/.test(ctx) ? 'h' : 'd';
      else if (x.dim === 'V') name = /initial|lance|depart|part avec|communique/.test(ctx) ? 'v0' : 'v';
      else if (x.dim === 'F') name = /frottement/.test(ctx) ? 'f' : 'F';
      else if (x.dim === 'E') name = /potentielle/.test(ctx) ? 'Ep0' : /cinetique/.test(ctx) ? 'Ec' : null;
      if (!name) return; var it = { name: name, value: x.dim === 'A' ? x.v : x.si, unit: x.dim === 'A' ? '°' : UNIT[name], raw: x.raw, q: qOf(x.at) };
      if (it.q <= 0 && (!qs || !qs.length || x.at < qs[0].at)) known[name] = it; else local.push(it); });
    if (/sans vitesse initiale|lache|au repos|part du repos|depart arrete|immobile au depart/.test(d) && !known.v0) known.v0 = { name: 'v0', value: 0, unit: 'm/s', raw: 'sans vitesse initiale' };
    var fall = /tombe|chute|lache|du haut de|d'une hauteur/.test(d) && !known.alpha, up = /monte|lance vers le haut|remonte|gravit/.test(d), horizontal = /horizontal/.test(d) && !known.alpha && !/plan incline/.test(d);
    if (!known.F && !local.some(function (x) { return x.name === 'F'; })) known.WF = { name: 'WF', value: 0, unit: 'J', raw: 'aucune force motrice' };
    return { known: known, local: local, fall: fall, up: up, incline: !!known.alpha, horizontal: horizontal, text: raw }; }
  var UNIT = { m: 'kg', g: 'N/kg', h: 'm', d: 'm', v: 'm/s', v0: 'm/s', vIdeal: 'm/s', t: 's', f: 'N', F: 'N', P: 'N', Ep0: 'J', Ec: 'J', Ec0: 'J', WP: 'J', Wf: 'J', WF: 'J', Em0: 'J', Em: 'J', alpha: '°' };
  var SYM = { m: 'm', g: 'g', h: 'h', d: 'd', v: 'v', v0: 'v₀', alpha: 'α', t: 't', f: 'f', F: 'F', P: 'P', Ep0: 'Ep', Ec: 'Ec', Ec0: 'Ec₀', WP: 'W(P)', Wf: 'W(f)', WF: 'W(F)', Em0: 'Em₀', Em: 'Em' };
  var LABEL = { m: 'masse m', g: 'intensité de la pesanteur g', h: 'dénivelé h', d: 'distance parcourue d', v: 'vitesse finale v', v0: 'vitesse initiale v₀', vIdeal: 'vitesse finale sans frottement', P: 'poids P', Ep0: 'énergie potentielle initiale Ep', Ec: 'énergie cinétique finale Ec', Ec0: 'énergie cinétique initiale Ec₀', WP: 'travail du poids W(P)', Wf: 'travail des frottements W(f)', WF: 'travail de la force motrice W(F)', f: 'intensité de la force de frottement f', Em0: 'énergie mécanique initiale Em₀', Em: 'énergie mécanique finale Em', t: 'durée t' };
  /* dimensions (M, L, T) pour le contrôle d'homogénéité de CHAQUE formule */
  var DIM = { m: [1, 0, 0], g: [0, 1, -2], h: [0, 1, 0], d: [0, 1, 0], v: [0, 1, -1], v0: [0, 1, -1], vIdeal: [0, 1, -1], t: [0, 0, 1], f: [1, 1, -2], F: [1, 1, -2], P: [1, 1, -2], Ep0: [1, 2, -2], Ec: [1, 2, -2], Ec0: [1, 2, -2], WP: [1, 2, -2], Wf: [1, 2, -2], Em0: [1, 2, -2], Em: [1, 2, -2], WF: [1, 2, -2], alpha: [0, 0, 0] };
  function dmul(a, b, k) { k = k == null ? 1 : k; return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; }
  function deq(a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]; }
  /* réseau de formules : out = f(ins) ; dim = dimension calculée du membre de droite (vérifiée au chargement) */
  var FORMULAS = [
    { id: 'poids', out: 'P', ins: ['m', 'g'], f: function (x) { return x.m * x.g; }, law: 'P = m·g', tex: 'P = m\\,g', dim: function () { return dmul(DIM.m, DIM.g); } },
    { id: 'h_incline', out: 'h', ins: ['d', 'alpha'], when: 'incline', f: function (x) { return x.d * Math.sin(x.alpha * Math.PI / 180); }, law: 'h = d·sin α', tex: 'h = d\\,\\sin\\alpha', dim: function () { return DIM.d; } },
    { id: 'd_chute', out: 'd', ins: ['h'], when: 'fall', f: function (x) { return x.h; }, law: 'chute verticale : d = h', tex: 'd = h', dim: function () { return DIM.h; } },
    { id: 'h_chute', out: 'h', ins: ['d'], when: 'fall', f: function (x) { return x.d; }, law: 'chute verticale : h = d', tex: 'h = d', dim: function () { return DIM.d; } },
    { id: 'WP', out: 'WP', ins: ['m', 'g', 'h'], f: function (x, c) { return (c.up ? -1 : 1) * x.m * x.g * x.h; }, law: 'W(P) = ±m·g·h (+ en descente)', tex: 'W(\\vec P) = m\\,g\\,h', dim: function () { return dmul(dmul(DIM.m, DIM.g), DIM.h); } },
    { id: 'Ep0', out: 'Ep0', ins: ['m', 'g', 'h'], f: function (x) { return x.m * x.g * x.h; }, law: 'Ep = m·g·h (référence : point d’arrivée)', tex: 'E_p = m\\,g\\,h', dim: function () { return dmul(dmul(DIM.m, DIM.g), DIM.h); } },
    { id: 'Ec0', out: 'Ec0', ins: ['m', 'v0'], f: function (x) { return 0.5 * x.m * x.v0 * x.v0; }, law: 'Ec₀ = ½·m·v₀²', tex: 'E_{c,0} = \\tfrac12 m v_0^2', dim: function () { return dmul(DIM.m, DIM.v0, 2); } },
    { id: 'Ec', out: 'Ec', ins: ['m', 'v'], f: function (x) { return 0.5 * x.m * x.v * x.v; }, law: 'Ec = ½·m·v²', tex: 'E_c = \\tfrac12 m v^2', dim: function () { return dmul(DIM.m, DIM.v, 2); } },
    { id: 'WP_horizontal', out: 'WP', ins: [], when: 'horizontal', f: function () { return 0; }, law: 'déplacement horizontal : le poids, perpendiculaire au déplacement, ne travaille pas', tex: 'W(\\vec P) = 0', dim: function () { return DIM.WP; } },
    { id: 'WF', out: 'WF', ins: ['F', 'd'], f: function (x) { return x.F * x.d; }, law: 'force motrice constante dans le sens du déplacement : W(F) = F·d', tex: 'W(\\vec F) = F\\,d', dim: function () { return dmul(DIM.F, DIM.d); } },
    { id: 'Wf_f', out: 'Wf', ins: ['f', 'd'], f: function (x) { return -x.f * x.d; }, law: 'frottement constant opposé au déplacement : W(f) = −f·d', tex: 'W(\\vec f) = -f\\,d', dim: function () { return dmul(DIM.f, DIM.d); } },
    { id: 'TEC_Ec', out: 'Ec', ins: ['Ec0', 'WP', 'Wf', 'WF'], f: function (x) { return x.Ec0 + x.WP + x.Wf + x.WF; }, law: 'théorème de l’énergie cinétique : Ec − Ec₀ = ΣW (la réaction normale ne travaille pas)', tex: 'E_c = E_{c,0} + W(\\vec P) + W(\\vec f) + W(\\vec F)', dim: function () { return DIM.WP; } },
    { id: 'TEC_Wf', out: 'Wf', ins: ['Ec', 'Ec0', 'WP', 'WF'], f: function (x) { return x.Ec - x.Ec0 - x.WP - x.WF; }, law: 'théorème de l’énergie cinétique : W(f) = Ec − Ec₀ − W(P) − W(F)', tex: 'W(\\vec f) = E_c - E_{c,0} - W(\\vec P) - W(\\vec F)', dim: function () { return DIM.Ec; } },
    { id: 'v_Ec', out: 'v', ins: ['Ec', 'm'], f: function (x) { return x.Ec >= 0 ? Math.sqrt(2 * x.Ec / x.m) : NaN; }, law: 'v = √(2·Ec / m)', tex: 'v = \\sqrt{\\dfrac{2E_c}{m}}', dim: function () { var a = dmul(DIM.Ec, DIM.m, -1); return [a[0] / 2, a[1] / 2, a[2] / 2]; } },
    { id: 'f_Wf', out: 'f', ins: ['Wf', 'd'], f: function (x) { return -x.Wf / x.d; }, law: 'force constante opposée au déplacement : W(f) = −f·d', tex: 'f = -\\dfrac{W(\\vec f)}{d}', dim: function () { return dmul(DIM.Wf, DIM.d, -1); } },
    { id: 'Em0', out: 'Em0', ins: ['Ec0', 'Ep0'], f: function (x) { return x.Ec0 + x.Ep0; }, law: 'Em₀ = Ec₀ + Ep₀', tex: 'E_{m,0} = E_{c,0} + E_{p,0}', dim: function () { return DIM.Ec0; } },
    { id: 'Em', out: 'Em', ins: ['Ec'], f: function (x) { return x.Ec; }, law: 'Em = Ec + Ep, avec Ep = 0 au point d’arrivée', tex: 'E_m = E_c + 0', dim: function () { return DIM.Ec; } }
  ];
  FORMULAS.forEach(function (F) { F.homog = deq(F.dim(), DIM[F.out]); });   /* homogénéité contrôlée une fois pour toutes */
  function physTargets(q, ph) { var d = deacc(q), t = [];
    if (/travail de chaque force|travaux (de chaque force|des forces)|travail des forces/.test(d)) { t.push('WP'); if (ph && (ph.known.F || ph.local.some(function (x) { return x.name === 'F'; }))) t.push('WF'); if (ph && (ph.known.f || ph.local.some(function (x) { return x.name === 'f'; }) || /frottement/.test(deacc(ph.text || '')))) t.push('Wf'); }
    if (/travail du poids/.test(d)) t.push('WP');
    if (/travail de la force motrice|travail de (la force )?f\b/.test(d)) t.push('WF');
    if (/travail (de la |des )?(force[s]? de )?frottement/.test(d)) t.push('Wf');
    if (/intensite|valeur de (la|cette) force|force de frottement/.test(d) && !/travail (de la |des )?(force[s]? de )?frottement/.test(d.replace(/puis.*$/, ''))) t.push('f');
    else if (/puis (l'|son )?intensite|intensite de cette force/.test(d)) t.push('f');
    if (/energie potentielle/.test(d)) t.push('Ep0');
    if (/energie cinetique/.test(d)) t.push(/initial/.test(d) ? 'Ec0' : 'Ec');
    if (/energie mecanique/.test(d)) t.push(/initial|depart/.test(d) ? 'Em0' : 'Em');
    if (/vitesse/.test(d) && !/\d\s*(m\/s|km\/h)/.test(d)) t.push('v');   /* une vitesse DONNÉE dans la question n'est pas une inconnue */
    if (/\bpoids\b/.test(d) && !/travail du poids/.test(d)) t.push('P');
    if (/hauteur|denivel/.test(d) && /calcul|determine/.test(d)) t.push('h');
    return t.filter(function (x, i, a) { return a.indexOf(x) === i; }); }
  /* chaînage avant borné sur le réseau de formules : renvoie les dérivations (sous-graphe) */
  function chain(known, ctx, target, maxIt) { var K = {}, D = {}; Object.keys(known).forEach(function (k) { K[k] = known[k]; }); var it = 0, prog = true;
    while (prog && !(target in K) && it++ < (maxIt || 24)) { prog = false;
      FORMULAS.forEach(function (F) { if (F.out in K) return; if (F.when && !ctx[F.when]) return; if (F.ins.some(function (k) { return !(k in K); })) return; var x = {}; F.ins.forEach(function (k) { x[k] = K[k].value; }); var v = F.f(x, ctx); if (!isFinite(v)) return; K[F.out] = { name: F.out, value: v, unit: UNIT[F.out] }; D[F.out] = { formula: F, ins: F.ins.slice() }; prog = true; }); }
    return { K: K, D: D, ok: target in K, it: it }; }

  /* ============ 2. DÉCOMPOSER + 3. PLANIFIER : graphe de sous-problèmes ============ */
  var MDEPS = { variations: ['derivee'], extremums: ['variations'], nbsol: ['variations', 'limites'], tangente: ['derivee'], resoudre: ['domaine'], equation: [], signe: ['domaine'] };
  var KLABEL = { domaine: 'domaine de définition', derivee: 'dérivée', variations: 'sens de variation', extremums: 'extremums', limites: 'limites aux bornes', asymptotes: 'asymptotes', tangente: 'tangente', nbsol: 'nombre de solutions', resoudre: 'résolution', equation: 'résolution', valeur: 'valeur', signe: 'signe' };
  function difficulty(nodes) { var depth = 0, memo = {}; function dep(id) { if (memo[id] != null) return memo[id]; var n = nodes.filter(function (x) { return x.id === id; })[0]; memo[id] = 0; var r = 1 + Math.max.apply(null, [0].concat((n && n.deps || []).map(dep))); memo[id] = r; return r; } nodes.forEach(function (n) { depth = Math.max(depth, dep(n.id)); });
    var score = nodes.length + 2 * (depth - 1) + nodes.filter(function (n) { return n.neural; }).length * 2; return { score: score, depth: depth, profile: score <= 2 ? 'rapide' : score <= 8 ? 'standard' : 'approfondi' }; }
  var BUDGETS = { rapide: { maxNodes: 6, maxTries: 2, crossCheck: false, grid: 400, maxMs: 150 }, standard: { maxNodes: 16, maxTries: 3, crossCheck: true, grid: 1200, maxMs: 400 }, approfondi: { maxNodes: 28, maxTries: 3, crossCheck: true, grid: 3000, maxMs: 900 } };

  function plan(text, opts) { opts = opts || {}; var sp = splitQuestions(text), ent = entityOf(sp.pre || text) || entityOf(text), nodes = [], byKind = {};
    function add(n) { if (nodes.length >= 40) return null; nodes.push(n); return n; }
    var phys = !ent ? physData(text, sp.qs) : null;
    if (ent) {
      sp.qs.forEach(function (q, qi) { var ks = mathKinds(q.text, ent.symbol), prose = wantsProse(q.text);
        if (!ks.length) { add({ id: 'q' + q.n, q: q.n, label: q.text, kind: 'redaction', neural: true, deps: qi > 0 && /en deduire|deduis|precedente|a l'aide/.test(deacc(q.text)) ? ['q' + sp.qs[qi - 1].n] : [], methods: ['modele'], goal: 'rédiger : ' + q.text }); return; }
        ks.forEach(function (k, j) { var id = 'q' + q.n + (ks.length > 1 ? String.fromCharCode(97 + j) : ''); var n = add({ id: id, q: q.n, label: q.text, kind: k.kind, p: k, entity: ent.symbol, deps: [], methods: METHODS[k.kind].map(function (m) { return m.id; }), goal: KLABEL[k.kind] + (k.a != null && /tangente|valeur/.test(k.kind) ? ' en ' + ratTxt(k.a) : '') + ' de ' + ent.symbol, prose: prose }); if (n && !byKind[k.kind]) byKind[k.kind] = id; }); });
      /* prérequis implicites (un nœud d'aide « i: » est créé seulement s'il n'est pas demandé) */
      nodes.slice().forEach(function (n) { (MDEPS[n.kind] || []).forEach(function (pk) { var dep = byKind[pk]; if (!dep) { dep = 'i:' + pk; byKind[pk] = dep; add({ id: dep, q: null, label: 'prérequis', kind: pk, p: { kind: pk }, entity: ent.symbol, deps: [], methods: METHODS[pk].map(function (m) { return m.id; }), goal: KLABEL[pk] + ' de ' + ent.symbol + ' (prérequis)', implicit: true }); (MDEPS[pk] || []).forEach(function (pk2) { var d2 = byKind[pk2]; if (!d2) { d2 = 'i:' + pk2; byKind[pk2] = d2; add({ id: d2, q: null, label: 'prérequis', kind: pk2, p: { kind: pk2 }, entity: ent.symbol, deps: [], methods: METHODS[pk2].map(function (m) { return m.id; }), goal: KLABEL[pk2] + ' (prérequis)', implicit: true }); } var nd = nodes.filter(function (x) { return x.id === dep; })[0]; if (nd.deps.indexOf(d2) < 0) nd.deps.push(d2); }); } if (dep !== n.id && n.deps.indexOf(dep) < 0) n.deps.push(dep); }); });
      if (byKind.domaine) nodes.forEach(function (n) { if (/tangente|valeur/.test(n.kind) && n.deps.indexOf(byKind.domaine) < 0 && n.id !== byKind.domaine) n.deps.push(byKind.domaine); });
    } else if (phys) {
      sp.qs.forEach(function (q, qi) { var tg = physTargets(q.text, phys), d = deacc(q.text), hyp = /neglig|sans frottement|frottements? (sont )?negligeable/.test(d) ? ['sans_frottement'] : [];
        if (!tg.length) { add({ id: 'q' + q.n, q: q.n, label: q.text, kind: 'redaction', neural: true, deps: qi > 0 ? ['q' + sp.qs[qi - 1].n] : [], methods: ['modele'], goal: 'rédiger : ' + q.text }); return; }
        tg.forEach(function (v, j) { add({ id: 'q' + q.n + (tg.length > 1 ? String.fromCharCode(97 + j) : ''), q: q.n, qi: qi, label: q.text, kind: 'physique', target: v, hyp: hyp, deps: [], methods: ['reseau_formules'], goal: LABEL[v] + (hyp.length ? ' (frottements négligés)' : ''), prose: wantsProse(q.text) }); }); });
      /* dépendances physiques : un nœud réutilise les grandeurs calculées par les questions précédentes (même scénario) */
      nodes.forEach(function (n, i) { if (n.kind !== 'physique') return; nodes.slice(0, i).forEach(function (p) { if (p.kind === 'physique' && p.q !== n.q && !p.hyp.length && n.deps.indexOf(p.id) < 0) n.deps.push(p.id); }); });
    } else return null;
    if (!nodes.length) return null;
    var dif = difficulty(nodes), B = BUDGETS[opts.profile || dif.profile]; if (nodes.length > B.maxNodes) nodes = nodes.slice(0, B.maxNodes);
    return { text: String(text), pre: sp.pre, questions: sp.qs, entity: ent ? { symbol: ent.symbol, expr: ent.expr } : null, _st: ent ? ent.st : null, phys: phys, nodes: nodes, levels: levels(nodes), difficulty: dif, budget: B }; }
  /* niveaux topologiques (Kahn) ; un cycle est impossible par construction mais il est détecté (les nœuds restants sont refusés) */
  function levels(nodes) { var ids = {}, indeg = {}, out = [], done = {}; nodes.forEach(function (n) { ids[n.id] = n; indeg[n.id] = 0; }); nodes.forEach(function (n) { n.deps = n.deps.filter(function (d) { return ids[d] && d !== n.id; }); indeg[n.id] = n.deps.length; });
    var guard = 0; while (Object.keys(done).length < nodes.length && guard++ < 64) { var lv = nodes.filter(function (n) { return !done[n.id] && n.deps.every(function (d) { return done[d]; }); }).map(function (n) { return n.id; }); if (!lv.length) { nodes.filter(function (n) { return !done[n.id]; }).forEach(function (n) { n.cycle = true; }); break; } lv.forEach(function (id) { done[id] = 1; }); out.push(lv); }
    return out; }

  /* ============ 4-6. OUTILS, RÉSOLUTION, VÉRIFICATION ============ */
  function fnum(st) { return function (x) { try { return st.f(x); } catch (_) { return NaN; } }; }
  function forbidden(st) { return (st.forb || []).map(function (q) { return q[0] / q[1]; }); }
  function sampleIn(st, n, seed) { var fb = forbidden(st), out = [], s = seed || 7, k = 0; while (out.length < n && k++ < n * 20) { s = (s * 1103515245 + 12345) % 2147483648; var x = (s / 2147483648) * 12 - 6; if (fb.every(function (a) { return Math.abs(x - a) > 0.05; })) out.push(x); } return out; }
  function close(a, b, tol) { return isFinite(a) && isFinite(b) && Math.abs(a - b) <= (tol || 1e-6) * Math.max(1, Math.abs(a), Math.abs(b)); }
  function check(kind, ok, detail) { return { kind: kind, ok: !!ok, detail: detail }; }
  function factOf(pk, kind) { return pk ? pk.facts.filter(function (f) { return f.kind === kind; }) : []; }
  function packOf(ctx) { if (ctx.mem.pack !== undefined) return ctx.mem.pack; var Cg = T('BrioCognition'); var e = ctx.plan.entity; var pk = null; try { pk = Cg ? Cg.facts({ id: e.symbol + '1', symbol: e.symbol, expression: e.expr, type: 'fonction', label: e.symbol + '(x) = ' + e.expr }) : null; } catch (_) { pk = null; } ctx.mem.pack = pk; return pk; }
  var METHODS = {
    domaine: [{ id: 'etude_exacte', tool: 'BrioVPlan.study', run: function (n, ctx) { var st = ctx.plan._st, fb = forbidden(st); var pk = packOf(ctx), df = factOf(pk, 'domaine')[0]; return { value: fb, text: df ? df.text : (fb.length ? 'D = ℝ ∖ {' + fb.map(ratTxt).join(' ; ') + '}' : 'D = ℝ'), conditions: [] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), c = []; r.value.forEach(function (a) { var y = f(a); c.push(check('domaine', !isFinite(y), 'f(' + ratTxt(a) + ') n’est pas défini')); }); var xs = sampleIn(ctx.plan._st, 12, 3); c.push(check('numerique', xs.every(function (x) { return isFinite(f(x)); }), xs.length + ' points du domaine : f définie')); return c; } }],
    derivee: [{ id: 'symbolique', tool: 'BrioSymbolic.derive', run: function (n, ctx) { var S = T('BrioSymbolic'); if (!S) return null; var d = S.derive(ctx.plan.entity.expr); if (!d || !d.ok) return null; var g = S.fn(d.result); return { value: d.result, text: ctx.plan.entity.symbol + '′(x) = ' + d.result, tex: d.resultTex, fp: g.f, conditions: ['pour x ∈ D (domaine de dérivabilité)'] }; },
        verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), xs = sampleIn(ctx.plan._st, 7, 11), ok = xs.every(function (x) { var h = 1e-5, fd = (f(x + h) - f(x - h)) / (2 * h); return close(r.fp(x), fd, 1e-4); }); return [check('numerique', ok, 'égalité avec le taux d’accroissement central en ' + xs.length + ' points (calcul indépendant)')]; } },
      { id: 'etude_quotient', tool: 'BrioVPlan.study', run: function (n, ctx) { var st = ctx.plan._st; if (!st || typeof st.df !== 'function') return null; var pk = packOf(ctx), df = factOf(pk, 'derivee')[0]; return { value: df ? df.text : null, text: df ? df.text : ctx.plan.entity.symbol + '′ calculée par l’étude', fp: function (x) { try { return st.df(x); } catch (_) { return NaN; } }, conditions: ['pour x ∈ D'] }; },
        verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), xs = sampleIn(ctx.plan._st, 7, 13); return [check('numerique', xs.every(function (x) { var h = 1e-5; return close(r.fp(x), (f(x + h) - f(x - h)) / (2 * h), 1e-4); }), 'taux d’accroissement central')]; } }],
    variations: [{ id: 'signe_derivee', tool: 'BrioVPlan.study + BrioCognition.facts', run: function (n, ctx, dep) { var st = ctx.plan._st, pk = packOf(ctx), vs = factOf(pk, 'variation').filter(function (f) { return !f.union; }), D = dep('derivee'), fp = D && D.fp ? D.fp : (typeof st.df === 'function' ? st.df : null); if (!fp) return null;
        var bp = (st.crit || []).map(function (c) { return c.q ? qv(c.q) : c.v; }).concat(forbidden(st)).filter(isFinite).sort(function (a, b) { return a - b; }).filter(function (x, i, a) { return !i || Math.abs(x - a[i - 1]) > 1e-12; }), pts = [-Infinity].concat(bp, [Infinity]), iv = [];
        for (var i = 0; i + 1 < pts.length; i++) { var lo = pts[i], hi = pts[i + 1], mid = isFinite(lo) && isFinite(hi) ? (lo + hi) / 2 : isFinite(hi) ? hi - 1 : isFinite(lo) ? lo + 1 : 0, sg = fp(mid); if (!isFinite(sg) || Math.abs(sg) < 1e-14) continue; iv.push({ a: [lo, hi], sens: sg > 0 ? 1 : -1 }); }
        /* deux intervalles consécutifs de même sens séparés par un point critique (pas une valeur interdite) sont réunis */
        var fb = forbidden(st), M = []; iv.forEach(function (x) { var L = M[M.length - 1]; if (L && L.sens === x.sens && isFinite(L.a[1]) && fb.every(function (a) { return Math.abs(a - L.a[1]) > 1e-12; })) L.a[1] = x.a[1]; else M.push({ a: x.a.slice(), sens: x.sens }); });
        var sym = ctx.plan.entity.symbol, txt = function (x) { return sym + ' est strictement ' + (x.sens > 0 ? 'croissante' : 'décroissante') + ' sur ' + (isFinite(x.a[0]) ? '[' + ratTxt(x.a[0]) : ']−∞') + ' ; ' + (isFinite(x.a[1]) ? ratTxt(x.a[1]) + ']' : '+∞['); };
        var useFacts = vs.length === M.length && vs.every(function (f, k) { return (/decroissante/.test(deacc(f.text)) ? -1 : 1) === M[k].sens; });
        M.forEach(function (x, k) { x.text = useFacts ? vs[k].text : txt(x); });
        var ex = (st.ext || []).map(function (e) { return (e.kind === 'max' ? 'maximum local ' : 'minimum local ') + sym + '(' + qTxt(e.x.q) + ') = ' + qTxt(e.y); });
        return { value: M, text: M.map(function (x) { return x.text; }).join(' ; ') + (ex.length ? ' — ' + ex.join(' ; ') : ''), extremums: ex, conditions: ['déduit du signe de ' + sym + '′ (dépendance : dérivée vérifiée)'] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), c = [], N = ctx.budget.grid, bad = null; r.value.forEach(function (iv) { if (bad || !iv.a) return; var lo = isFinite(iv.a[0]) ? iv.a[0] : -30, hi = isFinite(iv.a[1]) ? iv.a[1] : 30; if (!isFinite(iv.a[0])) lo = Math.min(lo, hi - 30); if (!isFinite(iv.a[1])) hi = Math.max(hi, lo + 30); var eps = (hi - lo) * 1e-4, prev = f(lo + eps); for (var i = 1; i <= Math.min(N, 600); i++) { var x = lo + eps + (hi - lo - 2 * eps) * i / Math.min(N, 600), y = f(x); if (isFinite(prev) && isFinite(y) && (y - prev) * iv.sens < -1e-9 * Math.max(1, Math.abs(y))) { bad = 'contre-exemple : ' + ratTxt(x) + ' sur ' + iv.text; break; } prev = y; } }); c.push(check('contre_exemple', !bad, bad || 'aucun contre-exemple sur une grille de ' + Math.min(N, 600) + ' points par intervalle')); return c; } }],
    extremums: [{ id: 'changement_signe', tool: 'BrioCognition.facts', run: function (n, ctx) { var pk = packOf(ctx), ex = factOf(pk, 'extremum'), st = ctx.plan._st; return { value: (st.ext || []).map(function (e) { return { x: e.x.v, kind: e.kind }; }), text: ex.map(function (f) { return f.text; }).join(' ; ') || 'aucun extremum local', conditions: ['extremum local : la dérivée s’annule en changeant de signe'] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), ok = r.value.every(function (e) { var y = f(e.x), l = f(e.x - 1e-3), rr = f(e.x + 1e-3); return e.kind === 'max' ? (y >= l && y >= rr) : (y <= l && y <= rr); }); return [check('numerique', ok, r.value.length ? 'comparaison avec les valeurs voisines (±10⁻³)' : 'aucun point critique')]; } }],
    limites: [{ id: 'etude_exacte', tool: 'BrioCognition.facts', run: function (n, ctx) { var pk = packOf(ctx), L = factOf(pk, 'limg').concat(factOf(pk, 'limd'), factOf(pk, 'liminf')); if (!L.length) return null; return { value: L.map(function (f) { return { side: f.kind, a: f.a, v: f.value }; }), text: L.map(function (f) { return f.text; }).join(' ; '), conditions: [] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), ok = true, k = 0; r.value.forEach(function (L) { if (L.a == null || L.v == null || !isFinite(L.a) || (L.side !== 'limg' && L.side !== 'limd')) return; var x = L.side === 'limg' ? L.a - 1e-7 : L.a + 1e-7, y = f(x); k++; if (L.v === Infinity && !(y > 1e5)) ok = false; if (L.v === -Infinity && !(y < -1e5)) ok = false; if (isFinite(L.v) && !close(y, L.v, 1e-4)) ok = false; }); var y1 = f(1e7), y2 = f(-1e7); return [check('numerique', ok, k + ' limite(s) unilatérale(s) contrôlée(s) par évaluation à 10⁻⁷ près')]; } }],
    asymptotes: [{ id: 'etude_exacte', tool: 'BrioCognition.facts', run: function (n, ctx) { var pk = packOf(ctx), A = factOf(pk, 'av').concat(factOf(pk, 'ah'), factOf(pk, 'ao')); return { value: { o: ctx.plan._st.asym && ctx.plan._st.asym.o, h: ctx.plan._st.asym && ctx.plan._st.asym.h, v: forbidden(ctx.plan._st) }, text: A.map(function (f) { return f.text; }).join(' ; ') || 'aucune asymptote', conditions: [] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), o = r.value.o, c = []; if (o) { var a = o[1][0] / o[1][1], b = o[0][0] / o[0][1], X = 1e6; c.push(check('numerique', Math.abs(f(X) - (a * X + b)) < 1e-3 && Math.abs(f(-X) - (-a * X + b)) < 1e-3, 'f(x) − (' + lin(a, b).slice(4) + ') → 0 en ±10⁶')); } r.value.v.forEach(function (a) { c.push(check('numerique', Math.abs(f(a + 1e-7)) > 1e4 || Math.abs(f(a - 1e-7)) > 1e4, '|f| → ∞ en ' + ratTxt(a))); }); return c; } }],
    tangente: [{ id: 'f_et_fprime', tool: 'BrioSymbolic.derive + évaluation exacte', run: function (n, ctx, dep) { var a = n.p.a, f = fnum(ctx.plan._st), D = dep('derivee'); if (!D || !D.fp) return null; var y0 = f(a), m = D.fp(a); if (!isFinite(y0) || !isFinite(m)) return { status: 'echec', text: 'la tangente en ' + ratTxt(a) + ' n’existe pas (' + ratTxt(a) + ' hors du domaine)' }; var p = y0 - m * a; var exact = !!(rat(m) && rat(p)); return { value: { a: a, m: m, p: p, y0: y0 }, text: 'Tangente en x = ' + ratTxt(a) + ' : ' + lin(m, p) + ' (f(' + ratTxt(a) + ') = ' + ratTxt(y0) + ', ' + ctx.plan.entity.symbol + '′(' + ratTxt(a) + ') = ' + ratTxt(m) + ')', exact: exact, conditions: [ratTxt(a) + ' ∈ D, ' + ctx.plan.entity.symbol + ' dérivable en ' + ratTxt(a)] }; },
      verify: function (r, n, ctx) { if (!r.value) return []; var f = fnum(ctx.plan._st), v = r.value, h = 1e-6, fd = (f(v.a + h) - f(v.a - h)) / (2 * h); return [check('substitution', close(v.m * v.a + v.p, v.y0, 1e-9), 'le point (' + ratTxt(v.a) + ' ; ' + ratTxt(v.y0) + ') est sur la droite'), check('numerique', close(v.m, fd, 1e-4), 'pente = taux d’accroissement en ' + ratTxt(v.a))]; } }],
    resoudre: [{ id: 'symbolique', tool: 'BrioSymbolic.solve', run: function (n, ctx) { var S = T('BrioSymbolic'); if (!S) return null; var r = S.solve(ctx.plan.entity.expr + '=' + (n.p.k || 0)); if (!r || !r.ok) return null; return { value: r.solutions.map(function (s) { return s.num; }), text: 'S = {' + r.solutions.map(function (s) { return s.txt; }).join(' ; ') + '}' + (r.rejected && r.rejected.length ? ' (' + r.rejected.map(function (s) { return s.txt; }).join(', ') + ' exclu' + (r.rejected.length > 1 ? 's' : '') + ' : hors du domaine)' : ''), exactTxt: r.solutions.map(function (s) { return s.txt; }), conditions: ['x ∈ D'] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), k = n.p.k || 0; return [check('substitution', r.value.every(function (x) { return Math.abs(f(x) - k) < 1e-8; }), 'chaque solution vérifie ' + ctx.plan.entity.symbol + '(x) = ' + ratTxt(k)), check('domaine', r.value.every(function (x) { return forbidden(ctx.plan._st).every(function (a) { return Math.abs(a - x) > 1e-12; }); }), 'solutions dans le domaine')]; } },
      { id: 'balayage', tool: 'recherche numérique (changements de signe + dichotomie)', run: function (n, ctx) { return scanRoots(ctx.plan._st, n.p.k || 0, ctx.budget.grid); }, verify: function (r, n, ctx) { var f = fnum(ctx.plan._st); return [check('substitution', r.value.every(function (x) { return Math.abs(f(x) - (n.p.k || 0)) < 1e-6; }), 'substitution numérique')]; } }],
    nbsol: [{ id: 'variations_TVI', tool: 'théorème des valeurs intermédiaires (bijection par intervalle)', run: function (n, ctx, dep) { var st = ctx.plan._st, k = n.p.k || 0, V = dep('variations'); if (!V || !V.value) return null; var f = fnum(st), cnt = 0, parts = []; V.value.forEach(function (iv) { var lo = iv.a[0], hi = iv.a[1], yl = endVal(f, lo, true), yh = endVal(f, hi, false); var mn = Math.min(yl, yh), mx = Math.max(yl, yh); var inside = (k > mn && k < mx); if (inside) { cnt++; parts.push(iv.text.replace(/^\S+ est strictement \S+ sur /, '') + ' : ' + ratTxt(k) + ' est strictement entre ' + fr(yl) + ' et ' + fr(yh) + ' → 1 solution'); } }); return { value: cnt, text: 'L’équation ' + ctx.plan.entity.symbol + '(x) = ' + ratTxt(k) + ' admet exactement ' + cnt + ' solution' + (cnt > 1 ? 's' : '') + ' (sur chaque intervalle de stricte monotonie, ' + ctx.plan.entity.symbol + ' est une bijection continue)', detail: parts, conditions: [ctx.plan.entity.symbol + ' continue et strictement monotone sur chaque intervalle'] }; },
      verify: function (r, n, ctx) { var s = scanRoots(ctx.plan._st, n.p.k || 0, ctx.budget.grid * 2); return [check('deux_methodes', s && s.value.length === r.value, 'balayage numérique indépendant : ' + (s ? s.value.length : '?') + ' racine(s)')]; } },
      { id: 'balayage', tool: 'recherche numérique', run: function (n, ctx) { var s = scanRoots(ctx.plan._st, n.p.k || 0, ctx.budget.grid * 4); return s ? { value: s.value.length, text: 'L’équation admet ' + s.value.length + ' solution(s) (recherche numérique)', conditions: ['recherche numérique sur [−50 ; 50]'] } : null; }, verify: function () { return []; } }],
    valeur: [{ id: 'evaluation_exacte', tool: 'évaluation exacte', run: function (n, ctx) { var f = fnum(ctx.plan._st), a = n.p.a, y = f(a); if (!isFinite(y)) return { status: 'echec', text: ctx.plan.entity.symbol + '(' + ratTxt(a) + ') n’existe pas : ' + ratTxt(a) + ' n’est pas dans le domaine' }; return { value: y, text: ctx.plan.entity.symbol + '(' + ratTxt(a) + ') = ' + ratTxt(y), conditions: [] }; },
      verify: function (r, n, ctx) { var S = T('BrioSymbolic'), ok = true; try { var g = S.fn(ctx.plan.entity.expr).f; ok = close(g(n.p.a), r.value, 1e-12); } catch (_) { ok = null; } return ok == null ? [] : [check('deux_methodes', ok, 'second évaluateur (arbre symbolique)')]; } }],
    equation: [{ id: 'symbolique', tool: 'BrioSymbolic.solve', run: function (n) { var S = T('BrioSymbolic'); if (!S) return null; var r = S.solve(n.p.eq); if (!r || !r.ok) return null; return { value: r.solutions.map(function (s) { return s.num; }), text: 'S = {' + r.solutions.map(function (s) { return s.txt; }).join(' ; ') + '}', conditions: [] }; }, verify: function () { return []; } }],
    signe: [{ id: 'tableau_signe', tool: 'zéros + valeurs interdites', run: function (n, ctx) { var st = ctx.plan._st, z = scanRoots(st, 0, ctx.budget.grid), pts = (z ? z.value : []).concat(forbidden(st)).sort(function (a, b) { return a - b; }), f = fnum(st), iv = [], prev = -Infinity; pts.concat([Infinity]).forEach(function (p) { var mid = isFinite(prev) && isFinite(p) ? (prev + p) / 2 : isFinite(p) ? p - 1 : prev + 1; if (!isFinite(prev) && !isFinite(p)) mid = 0; iv.push({ a: [prev, p], s: f(mid) > 0 ? '+' : '−' }); prev = p; }); return { value: iv, text: iv.map(function (x) { return (x.s === '+' ? 'positive' : 'négative') + ' sur ]' + (isFinite(x.a[0]) ? fr(x.a[0]) : '−∞') + ' ; ' + (isFinite(x.a[1]) ? fr(x.a[1]) : '+∞') + '['; }).join(', '), conditions: [] }; }, verify: function () { return []; } }],
    physique: [], redaction: []
  };
  function qTxt(q) { if (!q || !q.a) return '?'; var a = q.a[0] / q.a[1], b = q.r ? q.b[0] / q.b[1] : 0, ra = ratTxt(a), rb = ratTxt(Math.abs(b)); if (!b) return ra; var sq = (rb === '1' ? '' : rb) + '√' + q.r; return (Math.abs(a) < 1e-15 ? (b < 0 ? '−' : '') + sq : ra + (b < 0 ? ' − ' : ' + ') + sq); }
  function qv(q) { return q.a[0] / q.a[1] + (q.r ? q.b[0] / q.b[1] * Math.sqrt(q.r) : 0); }
  function endVal(f, a, left) { if (a === -Infinity) return f(-1e8); if (a === Infinity) return f(1e8); return f(left ? a + 1e-9 : a - 1e-9); }
  function scanRoots(st, k, N) { var f = fnum(st), lo = -50, hi = 50, M = Math.max(400, N || 1200), xs = [], prev = null, px = null; for (var i = 0; i <= M; i++) { var x = lo + (hi - lo) * i / M, y = f(x) - k; if (!isFinite(y)) { prev = null; continue; } if (Math.abs(y) < 1e-12) { xs.push(x); prev = null; continue; } if (prev != null && prev * y < 0) { var a = px, b = x; for (var j = 0; j < 80; j++) { var m = (a + b) / 2, ym = f(m) - k; if (!isFinite(ym)) break; if ((f(a) - k) * ym <= 0) b = m; else a = m; } var r = (a + b) / 2; if (Math.abs(f(r) - k) < 1e-6) xs.push(r); } prev = y; px = x; } xs = xs.filter(function (x, i) { return !xs.slice(0, i).some(function (y) { return Math.abs(x - y) < 1e-6; }); }); return { value: xs, text: 'S ≈ {' + xs.map(function (x) { return fr(x, 4); }).join(' ; ') + '}', conditions: ['solutions approchées (recherche numérique)'], approx: true }; }

  /* ---------- résolution d'un nœud physique (réseau de formules) ---------- */
  function solvePhys(n, ctx) { var P = ctx.plan.phys, known = {}, used = [];
    Object.keys(P.known).forEach(function (k) { known[k] = P.known[k]; });
    P.local.forEach(function (x) { if (x.q >= 0 && x.q <= n.qi) known[x.name] = x; });
    var hypo = n.hyp.indexOf('sans_frottement') >= 0;
    if (hypo) { known.Wf = { name: 'Wf', value: 0, unit: 'J', raw: 'frottements négligés' }; delete known.v; delete known.Ec; }
    /* réutilisation des résultats vérifiés des nœuds précédents (mémoire de travail de la requête) */
    n.deps.forEach(function (id) { var r = ctx.mem.res[id]; if (r && r.status === 'verifie' && r.phys && !(r.phys.name in known)) { known[r.phys.name] = { name: r.phys.name, value: r.phys.value, unit: UNIT[r.phys.name], raw: 'résultat ' + id }; used.push(id); } });
    var ctxF = { fall: P.fall, incline: P.incline, up: P.up, horizontal: P.horizontal }, ch = chain(known, ctxF, n.target, 24);
    if (!ch.ok) { var miss = FORMULAS.filter(function (F) { return F.out === n.target; }).map(function (F) { return F.ins.filter(function (k) { return !(k in ch.K); }); }); return { status: 'echec', text: 'donnée manquante pour ' + LABEL[n.target] + ' : ' + (miss[0] || []).map(function (k) { return LABEL[k] || k; }).join(', '), missing: miss[0] || [] }; }
    /* sous-graphe de dérivation (ordre de calcul) */
    var steps = [], seen = {}; (function walk(v) { if (seen[v] || !ch.D[v]) return; seen[v] = 1; ch.D[v].ins.forEach(walk); steps.push({ v: v, formula: ch.D[v].formula, ins: ch.D[v].ins.map(function (k) { return { k: k, value: ch.K[k].value }; }), value: ch.K[v].value }); })(n.target);
    var val = ch.K[n.target].value;
    return { value: val, unit: UNIT[n.target], text: LABEL[n.target] + ' = ' + fr(val) + ' ' + UNIT[n.target], steps: steps, phys: { name: n.target, value: val }, reused: used, conditions: (hypo ? ['frottements négligés'] : []).concat(P.fall ? ['chute verticale'] : P.incline ? ['plan incliné d’un angle α'] : []).concat(['référentiel terrestre supposé galiléen']), known: Object.keys(known) }; }
  function verifyPhys(r, n, ctx) { var c = [], P = ctx.plan.phys; if (!r.steps) return c;
    c.push(check('unite', r.steps.every(function (s) { return s.formula.homog; }), 'homogénéité de ' + r.steps.length + ' formule(s) (dimensions M·L·T)'));
    if (/^v/.test(n.target)) c.push(check('plausible', r.value >= 0 && r.value < 3e8, 'vitesse positive et < c'));
    /* calcul indépendant par une autre loi */
    var K = ctx.plan.phys.known, hInd = K.h ? K.h.value : (P.incline && K.d && K.alpha) ? K.d.value * Math.sin(K.alpha.value * Math.PI / 180) : (P.fall && K.d) ? K.d.value : null;
    if (n.target === 'WP' && K.m && K.g && (K.d || K.h)) { var dd = K.d ? K.d.value : K.h.value, th = P.incline ? 90 - K.alpha.value : 0, wInd = (P.up ? -1 : 1) * K.m.value * K.g.value * dd * Math.cos(th * Math.PI / 180); c.push(check('deux_methodes', close(wInd, r.value, 1e-9), 'définition du travail : W = P·d·cos θ (θ = ' + fr(th) + '°) = ' + fr(wInd) + ' J')); }
    if (n.target === 'Ep0') c.push(check('plausible', r.value >= 0, 'Ep ≥ 0 au-dessus de la référence'));
    if (n.target === 'v' && n.hyp.indexOf('sans_frottement') >= 0) { var h = stepVal(r, 'h'); if (h == null) h = hInd; var v0 = K.v0 ? K.v0.value : null, g = K.g ? K.g.value : null; if (h != null && v0 != null && g != null) c.push(check('deux_methodes', close(Math.sqrt(v0 * v0 + 2 * g * h), r.value, 1e-9), 'cinématique indépendante : v = √(v₀² + 2gh) = ' + fr(Math.sqrt(v0 * v0 + 2 * g * h)) + ' m/s')); }
    if (n.target === 'Wf' || n.target === 'f') { var Ec = stepVal(r, 'Ec'), Ec0 = stepVal(r, 'Ec0'), Ep = stepVal(r, 'WP'), Wf = n.target === 'Wf' ? r.value : stepVal(r, 'Wf'); if (Ec != null && Ec0 != null && Ep != null && !ctx.plan.phys.up) c.push(check('deux_methodes', close((Ec + 0) - (Ec0 + Ep), Wf, 1e-9), 'bilan d’énergie mécanique indépendant : ΔEm = (Ec + 0) − (Ec₀ + Ep) = ' + fr(Ec - Ec0 - Ep) + ' J'));
      if (Wf != null && Wf > 1e-9) { r.status = 'incoherent'; r.incoherent = 'le travail des frottements serait MOTEUR (W(f) = +' + fr(Wf) + ' J > 0) : la vitesse donnée est supérieure à la vitesse sans frottement — les données de l’énoncé sont incompatibles'; c.push(check('contrainte', false, 'W(f) ≤ 0 attendu pour des frottements résistants')); } }
    if (n.target === 'f' && r.value < 0) c.push(check('contrainte', false, 'une intensité est positive'));
    return c; }
  function stepVal(r, v) { var s = (r.steps || []).filter(function (x) { return x.v === v; })[0]; if (s) return s.value; var ins = []; (r.steps || []).forEach(function (x) { x.ins.forEach(function (i) { if (i.k === v) ins.push(i.value); }); }); return ins.length ? ins[0] : null; }

  /* ============ CYCLE BORNÉ ============ */
  async function run(text, opts) { opts = opts || {}; var t0 = now(), ev = opts.onEvent || function () {}, P = opts.plan || plan(text, opts); if (!P) return null;
    var mem = { res: {}, pack: undefined }, ctx = { plan: P, mem: mem, budget: P.budget }, stats = { nodes: P.nodes.length, levels: P.levels.length, tries: 0, cacheHits: 0, revisions: 0, neural: 0, parallelMax: 0 };
    ev({ phase: 'comprendre', text: (P.entity ? 'Objet : ' + P.entity.symbol + '(x) = ' + P.entity.expr : P.phys ? 'Données : ' + Object.keys(P.phys.known).map(function (k) { return k + ' = ' + P.phys.known[k].raw; }).join(', ') : '') + ' · ' + P.questions.length + ' question(s)', status: 'fait' });
    ev({ phase: 'decomposer', text: P.nodes.length + ' sous-problème(s), ' + P.levels.length + ' niveau(x) de dépendances · profondeur « ' + P.difficulty.profile + ' »', status: 'fait' });
    var byId = {}; P.nodes.forEach(function (n) { byId[n.id] = n; });
    for (var li = 0; li < P.levels.length; li++) { if (now() - t0 > P.budget.maxMs * 4) { ev({ phase: 'planifier', text: 'budget de temps atteint : nœuds restants délégués', status: 'echec' }); break; }
      var lv = P.levels[li]; stats.parallelMax = Math.max(stats.parallelMax, lv.length);
      await Promise.all(lv.map(function (id) { return Promise.resolve().then(function () { return solveNode(byId[id], ctx, stats, ev); }); })); }
    P.nodes.forEach(function (n) { if (!mem.res[n.id]) mem.res[n.id] = { status: n.neural ? 'delegue' : 'echec', text: n.neural ? 'à rédiger (aucun outil Brio ne la résout)' : 'non traité (budget)' }; if (mem.res[n.id].status === 'delegue') stats.neural++; });
    stats.ms = Math.round(now() - t0); var R = { plan: P, results: mem.res, stats: stats, cache: { hits: cstat.hits, size: CACHE.size } };
    R.complete = P.nodes.every(function (n) { return mem.res[n.id].status === 'verifie' || (n.implicit && mem.res[n.id].status !== 'echec'); });
    R.needsModel = P.nodes.some(function (n) { return mem.res[n.id].status === 'delegue' || n.prose; }) || !R.complete;
    return R; }
  async function solveNode(n, ctx, stats, ev) { var mem = ctx.mem, deps = n.deps.map(function (d) { return mem.res[d]; });
    if (n.neural) { mem.res[n.id] = { status: 'delegue', text: 'à rédiger par le modèle, à partir des résultats vérifiés', provenance: { tool: 'modèle neuronal (rédaction)' } }; ev({ phase: 'planifier', node: n.id, text: (n.q ? 'Question ' + n.q + ' : ' : '') + 'aucun outil déterministe → rédaction confiée au modèle', status: 'fait' }); return; }
    var blocked = deps.filter(function (r) { return !r || r.status === 'echec'; }); if (blocked.length && n.kind !== 'physique') { mem.res[n.id] = { status: 'echec', text: 'bloqué : un prérequis a échoué', provenance: { deps: n.deps } }; ev({ phase: 'resoudre', node: n.id, text: n.goal + ' : prérequis en échec', status: 'echec' }); return; }
    var depOf = function (kind) { var id = n.deps.filter(function (d) { var x = ctx.plan.nodes.filter(function (y) { return y.id === d; })[0]; return x && x.kind === kind; })[0]; return id ? mem.res[id] : null; };
    var key = n.kind === 'physique' ? null : n.kind + '|' + ctx.plan.entity.expr + '|' + JSON.stringify(n.p || {});
    var hit = key && !/derivee|tangente/.test(n.kind) ? cget(key) : null;   /* résultats contenant des fonctions : pas de cache sérialisé */
    if (hit) { hit.cached = true; mem.res[n.id] = hit; stats.cacheHits++; ev({ phase: 'resoudre', node: n.id, text: n.goal + ' : résultat déjà vérifié réutilisé (cache)', status: 'fait' }); return; }
    var methods = n.kind === 'physique' ? [{ id: 'reseau_formules', tool: 'réseau de formules (chaînage avant borné)', run: function () { return solvePhys(n, ctx); }, verify: function (r) { return verifyPhys(r, n, ctx); } }] : METHODS[n.kind];
    var tried = [], best = null;
    for (var i = 0; i < methods.length && i < ctx.budget.maxTries; i++) { var M = methods[i]; stats.tries++; var r = null;
      try { r = M.run(n, ctx, depOf); } catch (e) { r = null; tried.push({ method: M.id, error: String(e && e.message || e).slice(0, 80) }); }
      if (!r) { tried.push({ method: M.id, result: 'aucun résultat' }); if (i + 1 < methods.length) { stats.revisions++; ev({ phase: 'corriger', node: n.id, text: n.goal + ' : méthode « ' + M.id + ' » sans résultat → plan révisé, méthode « ' + methods[i + 1].id + ' »', status: 'fait' }); } continue; }
      if (r.status === 'echec') { best = r; tried.push({ method: M.id, result: 'échec justifié' }); break; }
      var cks = []; try { cks = M.verify(r, n, ctx) || []; } catch (e) { cks = [check('verification', false, 'erreur du vérificateur')]; }
      r.checks = cks; r.provenance = { tool: M.tool, method: M.id, deps: n.deps.slice(), reused: r.reused || [] };
      var fail = cks.filter(function (c) { return !c.ok; });
      if (!r.status) r.status = !cks.length ? 'calcule' : fail.length ? 'incertain' : 'verifie';
      tried.push({ method: M.id, status: r.status });
      ev({ phase: 'verifier', node: n.id, text: n.goal + ' : ' + (cks.length ? cks.map(function (c) { return (c.ok ? '✓ ' : '✗ ') + c.detail; }).join(' ; ') : 'aucune vérification indépendante possible'), status: fail.length ? 'echec' : 'fait' });
      if (r.status === 'verifie' || r.status === 'incoherent') { best = r; break; }
      if (!best || (best.status !== 'calcule' && r.status === 'calcule')) best = r;
      if (i + 1 < methods.length) { stats.revisions++; ev({ phase: 'corriger', node: n.id, text: n.goal + ' : vérification non concluante → méthode alternative « ' + methods[i + 1].id + ' »', status: 'fait' }); }
    }
    /* stratégie : comparer deux méthodes quand le budget le permet (dérivée) */
    if (best && best.status === 'verifie' && ctx.budget.crossCheck && methods.length > 1 && n.kind === 'derivee') { try { var r2 = methods[1].run(n, ctx, depOf); if (r2 && r2.fp) { var xs = sampleIn(ctx.plan._st, 5, 17), agree = xs.every(function (x) { return close(r2.fp(x), best.fp(x), 1e-7); }); best.checks.push(check('deux_methodes', agree, 'deux méthodes concordantes : ' + methods[0].id + ' et ' + methods[1].id)); if (!agree) best.status = 'incertain'; stats.tries++; } } catch (_) {} }
    if (!best) best = { status: 'echec', text: 'aucune méthode n’a abouti', tried: tried };
    best.tried = tried; mem.res[n.id] = best; if (key && best.status === 'verifie' && !best.fp) cput(key, best);
    ev({ phase: 'resoudre', node: n.id, text: (n.q ? 'Q' + n.q + ' · ' : '') + (best.text || n.goal), status: best.status === 'verifie' ? 'fait' : best.status === 'echec' || best.status === 'incoherent' ? 'echec' : 'fait', result: best.status }); }

  /* ============ 7. EXPLIQUER : contexte pour le modèle, réponse locale ============ */
  var STAT = { verifie: 'vérifié', calcule: 'calculé, non vérifié', incertain: 'INCERTAIN', incoherent: 'DONNÉES INCOHÉRENTES', echec: 'non obtenu', delegue: 'à rédiger' };
  function promptBlock(R) { if (!R) return ''; var P = R.plan, L = ['RÉSOLUTION VÉRIFIÉE PAR BRIO (graphe de ' + P.nodes.length + ' sous-problèmes, ' + R.stats.ms + ' ms). Ces résultats sont EXACTS : explique-les dans l’ordre des questions, montre la méthode, ne les recalcule pas autrement, ne les contredis JAMAIS. Un résultat marqué INCERTAIN ou non obtenu doit être présenté comme tel.'];
    P.nodes.forEach(function (n) { var r = R.results[n.id]; if (n.implicit) return; L.push('- Q' + (n.q || '?') + ' [' + n.goal + '] → ' + (r.text || '') + ' (' + STAT[r.status] + (r.conditions && r.conditions.length ? ' ; conditions : ' + r.conditions.join(', ') : '') + ')' + (r.incoherent ? ' — ' + r.incoherent : '')); });
    var del = P.nodes.filter(function (n) { return R.results[n.id].status === 'delegue'; }); if (del.length) L.push('Questions à rédiger par toi (aucun calcul nouveau, appuie-toi sur les résultats ci-dessus) : ' + del.map(function (n) { return 'Q' + n.q; }).join(', ') + '.');
    return L.join('\n'); }
  /* méthode énoncée pour chaque type de sous-problème (réponse locale) — f est remplacé par le nom de la fonction */
  var MTXT = { domaine: 'Méthode : f est définie lorsque chaque dénominateur est non nul.', derivee: 'Méthode : règle de dérivation (quotient : (u/v)′ = (u′v − uv′)/v²), sur le domaine de dérivabilité.', variations: 'Méthode : le sens de variation de f se lit sur le signe de f′ (calculée à la question précédente).', extremums: 'Méthode : f′ s’annule en changeant de signe.', limites: 'Méthode : limites des termes de plus haut degré ; à une valeur interdite, signe du dénominateur.', asymptotes: 'Méthode : limites infinies en une valeur interdite (asymptote verticale) ; f(x) − (ax + b) → 0 (asymptote oblique).', tangente: 'Méthode : y = f′(a)(x − a) + f(a).', resoudre: 'Méthode : on résout l’équation sur le domaine de f, puis on écarte les valeurs interdites.', equation: 'Méthode : résolution exacte, puis vérification par substitution.', nbsol: 'Méthode : sur chaque intervalle où f est continue et strictement monotone, f est une bijection ; le théorème des valeurs intermédiaires donne au plus une solution par intervalle.', valeur: 'Méthode : on remplace x par la valeur donnée.', signe: 'Méthode : tableau de signe à partir des zéros et des valeurs interdites.' };
  function localAnswer(R) { if (!R || !R.complete || R.needsModel) return null; var P = R.plan, out = [], seen = {}, shown = {};
    out.push(P.entity ? '**Résolution par Brio** — ' + P.entity.symbol + '(x) = ' + P.entity.expr.replace(/\*/g, '') : '**Résolution par Brio** — données : ' + Object.keys(P.phys.known).filter(function (k) { return k !== 'WF'; }).map(function (k) { var x = P.phys.known[k]; return (SYM[k] || k) + ' = ' + fr(x.value) + ' ' + (UNIT[k] || x.unit || ''); }).join(' ; '));
    P.nodes.forEach(function (n) { if (n.implicit) return; var r = R.results[n.id]; var head = !seen[n.q]; seen[n.q] = 1; if (head) out.push('\n## Question ' + n.q + '\n');
      if (head) shown = {};
      if (n.kind === 'physique' && r.steps) { r.steps.forEach(function (s) { if (shown[s.v]) return; shown[s.v] = 1; var nm = /th[ée]or[èe]me|horizontal|oppos|motrice|r[ée]f[ée]rence|chute/.test(s.formula.law) ? s.formula.law.replace(/\s*:.*$/, '') + ' : ' : ''; out.push('- ' + nm + '$' + s.formula.tex + '$' + (s.ins.length ? ' avec ' + s.ins.map(function (i) { return (SYM[i.k] || i.k) + ' = ' + fr(i.value) + ' ' + (UNIT[i.k] || ''); }).join(', ') : '') + ' → **' + (LABEL[s.v] || s.v) + ' = ' + fr(s.value) + ' ' + UNIT[s.v] + '**'); }); }
      else { var mt = MTXT[n.kind]; if (mt) out.push(mt.replace(/f/g, P.entity ? P.entity.symbol : 'f')); if (r.detail && r.detail.length) out.push(r.detail.map(function (x) { return '- ' + x; }).join('\n')); }
      out.push('\n**' + (r.text || '') + '**' + (r.conditions && r.conditions.length ? ' _(' + r.conditions.join(' ; ') + ')_' : ''));
      var ok = (r.checks || []).filter(function (c) { return c.ok; }); if (ok.length) out.push('\n> ✓ Vérifié : ' + ok.map(function (c) { return c.detail; }).join(' ; ') + '.'); });
    out.push('\n> 🧮 Calculs et vérifications faits par Brio (' + R.stats.nodes + ' sous-problèmes, ' + R.stats.ms + ' ms), sans IA.');
    return out.join('\n'); }

  /* ============ 6. AUTO-CORRECTION du texte du modèle AVANT affichage ============ */
  var ALIAS = { Ep0: /(?:\bE_?\{?p\}?(?:_?\{?0\}?)?|E_?\{?pp\}?|[ée]nergie potentielle(?: de pesanteur)?(?: initiale)?)/i, Ec: /(?:\bE_?\{?c\}?(?![,_]?\{?0|\s*_?\{?i\b|_\{?A)|[ée]nergie cin[ée]tique(?! initiale))/i, Ec0: /(?:\bE_\{?c,?\s*0\}?|E_\{?c_?0\}?|[ée]nergie cin[ée]tique initiale)/i, WP: /(?:W_?\{?P\}?|W\s*\(\s*\\?(?:vec|overrightarrow)?\s*\{?P\}?\s*\)|travail du poids)/, Wf: /(?:W_?\{?f\}?|W\s*\(\s*\\?(?:vec|overrightarrow)?\s*\{?f\}?\s*\)|travail (?:des |de la )?(?:forces? de )?frottements?)/, v: /(?:\bv(?:_?\{?(?:B|f|sol|finale?)\}?)?(?!_?\{?0)|vitesse(?: finale| au sol| en bas| au bas du plan| d.arriv[ée]e)?)/, f: /(?:\bf(?!\s*\()|intensit[ée] de (?:la|cette) force(?: de frottement)?)/, P: /(?:\bP\b(?!\s*\()|poids)/ };
  var UREG = { J: '(?:\\\\?(?:text|mathrm)\\{\\s*)?J\\b', 'm/s': '(?:\\\\?(?:text|mathrm)\\{\\s*)?m\\s*(?:/|\\\\cdot\\s*)\\s*s|m\\.s\\^\\{?-1|m\\s*s\\^\\{?-1', N: '(?:\\\\?(?:text|mathrm)\\{\\s*)?N\\b(?!/)' };
  function plainNum(s) { return String(s).replace(/\{,\}/g, ',').replace(/\\,|\\;|\\ |~/g, '').replace(/\s+/g, '').replace(',', '.').replace(/[−–]/g, '-'); }
  function fixText(md, R) { if (!R) return { text: md, fixes: [] }; var out = String(md || ''), fixes = [], P = R.plan, keep = [];
    out = out.replace(/```[\s\S]*?```/g, function (m) { keep.push(m); return '\u0001' + (keep.length - 1) + '\u0001'; });
    /* le texte est découpé par question : un résultat n'est corrigé QUE dans la partie de sa question (sinon, ambiguïté → aucune correction) */
    var segs = segment(out, P.questions.length), whole = out;
    var conflict = {}; P.nodes.forEach(function (n) { var r = R.results[n.id]; if (n.kind === 'physique' && r && r.phys) { var k = n.target; conflict[k] = conflict[k] || []; if (conflict[k].every(function (v) { return !close(v, r.value, 1e-9); })) conflict[k].push(r.value); } });
    var given = {}; if (P.phys) { Object.keys(P.phys.known).forEach(function (k) { given[k] = [P.phys.known[k].value]; }); P.phys.local.forEach(function (x) { (given[x.name] = given[x.name] || []).push(x.value); }); }
    var parts = segs ? segs.map(function (g) { return whole.slice(g.a, g.b); }) : [whole];
    P.nodes.forEach(function (n) { var r = R.results[n.id]; if (!r || r.status !== 'verifie') return;
      var si = segs ? segs.map(function (g) { return g.q; }).indexOf(String(n.q)) : 0; if (si < 0) return;
      if (!segs && n.kind === 'physique' && conflict[n.target] && conflict[n.target].length > 1) return;
      var out = parts[si];
      if (n.kind === 'physique') { var al = ALIAS[n.target], ur = UREG[UNIT[n.target]]; if (!al || !ur) return; var re = new RegExp('(' + al.source + ')((?:(?!donc|soit|alors|puis)(?:[^\\n,;.]|\\{,\\}|\\d[.,]\\d)){0,90}?)(=|≈|\\\\approx|vaut|est de|est égale? à)\\s*\\$?\\s*(-?\\s?\\d[\\d\\s]*(?:[.,]\\d+|\\{,\\}\\d+)?)(\\s*\\$?\\s*(?:\\\\,|\\\\ |~)?\\s*)(' + ur + ')', al.flags.indexOf('i') >= 0 ? 'gi' : 'g');
        var mm, acc = '', last = 0, guard = 0; re.lastIndex = 0;
        while ((mm = re.exec(out)) && guard++ < 50) { var m0 = mm[0], a = mm[1], mid = mm[2], eq = mm[3], num = mm[4], sp = mm[5], u = mm[6];
          var others = Object.keys(ALIAS).filter(function (k) { return k !== n.target && k !== 'P' && k !== 'f' && k !== 'v'; }); var midHead = mid.split(/=|≈|\\approx|vaut/)[0]; if (others.some(function (k) { return ALIAS[k].test(midHead); })) { re.lastIndex = mm.index + Math.max(1, a.length); continue; }
          var x = +plainNum(num); if (!isFinite(x)) continue; if ((given[n.target] || []).some(function (g) { return close(g, x, 1e-6); })) continue; var dec = (plainNum(num).split('.')[1] || '').length, tol = 0.5 * Math.pow(10, -dec) * 1.0001 + 1e-9; if (Math.abs(x - r.value) <= tol) continue;   /* tolérance = arrondi au dernier chiffre écrit par le modèle */
          fixes.push({ node: n.id, kind: 'valeur_physique', was: num.trim(), now: fr(r.value), target: n.target }); var rep = a + mid + eq + ' ' + fr(r.value).replace(',', '{,}') + sp + u; acc += out.slice(last, mm.index) + rep; last = mm.index + m0.length; }
        out = acc + out.slice(last); }
      if (n.kind === 'tangente' && r.value) { var re2 = /(tangente[^\n]{0,120}?)(y\s*=\s*)((?:[^\n$,;.]|\.(?=\d)){1,60})/gi; out = out.replace(re2, function (m0, a, y, rhs) { var S = T('BrioSymbolic'); if (!S) return m0; var g; try { g = S.fn(plainNum(rhs).replace(/\\left|\\right|\\dfrac|\\frac\{([^}]*)\}\{([^}]*)\}/g, function (q, p1, p2) { return p1 != null ? '(' + p1 + ')/(' + p2 + ')' : ''; }).replace(/\.$/, '')).f; } catch (_) { return m0; } var ok = close(g(0), r.value.p, 1e-6) && close(g(1), r.value.m + r.value.p, 1e-6); if (ok || !isFinite(g(0))) return m0; fixes.push({ node: n.id, kind: 'tangente', was: rhs.trim(), now: lin(r.value.m, r.value.p) }); return a + y + lin(r.value.m, r.value.p).slice(4); }); }
      if (n.kind === 'nbsol') { var W = { zero: 0, aucune: 0, une: 1, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5 }; out = out.replace(/(admet|poss[èe]de|a)(\s+(?:exactement|donc|alors)?\s*)(z[ée]ro|aucune|une|un|deux|trois|quatre|cinq|\d)(\s+solutions?)/gi, function (m0, v1, sp, w, s) { var k = /\d/.test(w) ? +w : W[deacc(w)]; if (k === r.value) return m0; var nw = ['aucune', 'une', 'deux', 'trois', 'quatre', 'cinq'][r.value] || String(r.value); fixes.push({ node: n.id, kind: 'nombre_solutions', was: w, now: nw }); return v1 + sp + nw + (r.value > 1 ? ' solutions' : ' solution') + ' ✓'; }); }
      if ((n.kind === 'resoudre' || n.kind === 'equation') && r.value) { out = out.replace(/(S\s*=\s*\\?\{)([^}\\]{1,80})(\\?\})/g, function (m0, a, body, b) { var S = T('BrioSymbolic'), items = body.split(/[;]/).map(function (x) { return x.trim(); }).filter(Boolean), vals = []; try { items.forEach(function (it) { vals.push(S.fn(plainNum(it).replace(/\\sqrt\{([^}]*)\}/g, 'sqrt($1)').replace(/√\s*(\d+)/g, 'sqrt($1)')).f(0)); }); } catch (_) { return m0; } if (vals.some(function (v) { return !isFinite(v); })) return m0; var exp = r.value.slice().sort(function (p, q) { return p - q; }), got = vals.slice().sort(function (p, q) { return p - q; }); if (exp.length === got.length && exp.every(function (v, i) { return close(v, got[i], 1e-6); })) return m0; fixes.push({ node: n.id, kind: 'solutions', was: body.trim(), now: (r.exactTxt || exp.map(function (v) { return ratTxt(v); })).join(' ; ') }); return a + (r.exactTxt || exp.map(ratTxt)).join(' ; ') + b; }); }
      parts[si] = out; });
    var res = segs ? whole.slice(0, segs[0].a) + parts.join('') : parts[0];
    res = res.replace(/\u0001(\d+)\u0001/g, function (m0, k) { return keep[+k]; });
    return { text: res, fixes: fixes }; }
  function segment(md, nq) { if (nq < 2) return null; var re = /(^|\n)[ \t>*#]*(?:\*\*)?\s*(?:question\s*|q\s*)?(\d{1,2})\s*(?:[).:°]|\s*[-–—])/gi, m, marks = [], want = 1;
    while ((m = re.exec(md))) { if (+m[2] === want) { marks.push({ q: m[2], at: m.index + m[1].length }); want++; } }
    if (marks.length < 2) return null; return marks.map(function (k, i) { return { q: k.q, a: k.at, b: i + 1 < marks.length ? marks[i + 1].at : md.length }; }); }

  var api = { version: 1, plan: plan, run: run, promptBlock: promptBlock, localAnswer: localAnswer, fixText: fixText, levels: levels, splitQuestions: splitQuestions, physTargets: physTargets, FORMULAS: FORMULAS, cacheStats: function () { return { hits: cstat.hits, miss: cstat.miss, puts: cstat.puts, size: CACHE.size }; }, clearCache: function () { CACHE.clear(); cstat.hits = cstat.miss = cstat.puts = 0; }, _fr: fr, _rat: ratTxt, BUDGETS: BUDGETS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrioReason = api;
})(typeof window !== 'undefined' ? window : globalThis);
