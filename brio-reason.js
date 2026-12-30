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
  /* v255.0.1 : le cache ne garde que le résultat CANONIQUE (valeur, vérifications, certitude), sans présentation liée au contexte :
     le nom de la fonction est remplacé par un emplacement, restitué avec le nom de la requête courante ; ±∞ et NaN sont conservés (JSON les perdait). */
  var SYMH = '\u0007';
  function enc(k, v) { return v === Infinity ? { $n: '+inf' } : v === -Infinity ? { $n: '-inf' } : (typeof v === 'number' && isNaN(v)) ? { $n: 'nan' } : v; }
  function dec(k, v) { return v && typeof v === 'object' && v.$n ? (v.$n === '+inf' ? Infinity : v.$n === '-inf' ? -Infinity : NaN) : v; }
  function templ(t, sym) { return String(t).replace(new RegExp('(^|[^A-Za-zÀ-ÿ])(D?)' + sym + '(?![A-Za-zÀ-ÿ])', 'g'), '$1$2' + SYMH); }
  function cget(k, sym) { if (!CACHE.has(k)) { cstat.miss++; return null; } var v = CACHE.get(k); CACHE.delete(k); CACHE.set(k, v); cstat.hits++; return JSON.parse(v.split(SYMH).join(sym), dec); }
  function cput(k, r, sym) { if (!r || r.status !== 'verifie') return; var keep = { status: r.status, certitude: r.certitude, value: r.value, exactTxt: r.exactTxt, roots: r.roots, extremums: r.extremums, detail: r.detail, conditions: r.conditions, checks: r.checks, provenance: r.provenance, text: r.text, constant: r.constant, exact: r.exact };
    CACHE.set(k, templ(JSON.stringify(keep, enc), sym)); cstat.puts++; while (CACHE.size > CMAX) CACHE.delete(CACHE.keys().next().value); }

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
    else if (/resou|resoudre|solution|antecedent|annule/.test(d)) { m = d.match(new RegExp(s + '\\s*\\(\\s*x\\s*\\)\\s*=\\s*' + NUM)); var eq = !m && d.match(/equation\s+(.*?=.*?)(?=\s+(?:puis|et|pour|sur|dans|avec)\b|[;,]|\.(?!\d)|$)/); out.push(eq ? { kind: 'equation', eq: eq[1] } : { kind: 'resoudre', k: m ? pnum(m[1]) : 0 }); }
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
  var OBJMAX = 150;
  var BUDGETS = { rapide: { maxNodes: 8, maxTries: 2, crossCheck: false, grid: 400, maxMs: 150 }, standard: { maxNodes: 24, maxTries: 3, crossCheck: true, grid: 1200, maxMs: 600 }, approfondi: { maxNodes: 60, maxTries: 3, crossCheck: true, grid: 3000, maxMs: 2500 } };

  /* v255.0.1 — CONTRÔLE DE COUVERTURE : chaque objectif reconnu dans une question doit être couvert par un sous-problème calculé
     ou confié explicitement au modèle ; aucun objectif n'est ignoré en silence. */
  var OBJ = [
    ['domaine', /domaine|ensemble de definition/, ['domaine']], ['derivee', /deriv/, ['derivee']], ['variations', /variation|croissan|decroissan|monoton/, ['variations']],
    ['extremums', /extrem|minimum|maximum/, ['extremums', 'variations']], ['limites', /limite/, ['limites']], ['asymptotes', /asymptote/, ['asymptotes']],
    ['tangente', /tangente/, ['tangente']], ['resolution', /resou|resoudre|antecedent|s'annule|solutions?\b/, ['resoudre', 'equation', 'nbsol']], ['signe', /signe de (?!la derivee)/, ['signe']],
    ['valeur', /\b(calcule|image|valeur)\b[^.;]*\b[a-z]\s*\(\s*-?\d/, ['valeur']],
    ['parite', /parite|paire|impaire/, []], ['integrale', /integrale|primitive/, []], ['convexite', /convex|concav|inflexion/, []], ['bijection', /bijection|reciproque/, []],
    ['position', /position relative|au-dessus|en dessous|au dessous/, []], ['suite', /\bsuite\b|u_?\{?n/, []], ['courbe', /\btrace|construis la courbe|represente/, []]
  ];
  var OBJLAB = { parite: 'parité', integrale: 'intégrale / primitive', convexite: 'convexité', bijection: 'bijection / réciproque', position: 'position relative', suite: 'suite', courbe: 'tracé de la courbe' };
  function coverage(qs, nodes, math) { var out = { objectives: [], missing: [] }; if (!math) return out;
    qs.forEach(function (q) { var d = deacc(q.text).replace(/[’′]/g, "'"), kinds = nodes.filter(function (n) { return n.q === q.n; }).map(function (n) { return n.kind; });
      if (kinds.indexOf('redaction') >= 0) return;   /* question entière déjà confiée au modèle */
      OBJ.forEach(function (o) { if (!o[1].test(d)) return; var by = o[2].filter(function (k) { return kinds.indexOf(k) >= 0; })[0]; out.objectives.push({ q: q.n, key: o[0], by: by || null }); if (!by && !(o[0] === 'courbe')) out.missing.push({ q: q.n, key: o[0], label: 'Q' + q.n + ' : ' + (OBJLAB[o[0]] || o[0]) }); }); });
    return out; }
  function plan(text, opts) { opts = opts || {}; var sp = splitQuestions(text), ent = entityOf(sp.pre || text) || entityOf(text), nodes = [], byKind = {};
    var dropped = 0; function add(n) { if (nodes.length >= OBJMAX) { dropped++; return null; } nodes.push(n); return n; }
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
    /* v255.0.1 : AUCUN objectif supprimé — au-delà du budget, les sous-problèmes sont conservés et marqués « non traités » (la validation complète est alors interdite) */
    var dif = difficulty(nodes), B = BUDGETS[opts.profile || dif.profile], kept = 0; nodes.forEach(function (n) { if (n.implicit) return; if (++kept > B.maxNodes) n.skip = true; });
    var cov = coverage(sp.qs, nodes, !!ent); cov.missing.forEach(function (m) { add({ id: 'q' + m.q + '·' + m.key, q: m.q, label: m.label, kind: 'redaction', neural: true, deps: [], methods: ['modele'], goal: m.label + ' (aucun outil Brio : rédaction par le modèle)', coverage: true }); });
    return { text: String(text), pre: sp.pre, questions: sp.qs, entity: ent ? { symbol: ent.symbol, expr: ent.expr } : null, _st: ent ? ent.st : null, phys: phys, nodes: nodes, dropped: dropped, coverage: cov, levels: levels(nodes), difficulty: dif, budget: B }; }
  /* niveaux topologiques (Kahn) ; un cycle est impossible par construction mais il est détecté (les nœuds restants sont refusés) */
  function levels(nodes) { var ids = {}, indeg = {}, out = [], done = {}; nodes.forEach(function (n) { ids[n.id] = n; indeg[n.id] = 0; }); nodes.forEach(function (n) { n.deps = n.deps.filter(function (d) { return ids[d] && d !== n.id; }); indeg[n.id] = n.deps.length; });
    var guard = 0; while (Object.keys(done).length < nodes.length && guard++ < 64) { var lv = nodes.filter(function (n) { return !done[n.id] && n.deps.every(function (d) { return done[d]; }); }).map(function (n) { return n.id; }); if (!lv.length) { nodes.filter(function (n) { return !done[n.id]; }).forEach(function (n) { n.cycle = true; }); break; } lv.forEach(function (id) { done[id] = 1; }); out.push(lv); }
    return out; }

  /* ============ 4-6. OUTILS, RÉSOLUTION, VÉRIFICATION ============
     v255.0.1 — FORCE d'une vérification : 'exacte' (algèbre exacte, identité, théorème appliqué à des valeurs exactes) · 'numerique' (contrôle partiel :
     points, grille, dichotomie) · 'coherence' (unités, vraisemblance, domaine : nécessaire, jamais suffisant).
     Statut : un échec → incertain ; ≥ 1 vérification exacte → verifie (certitude « preuve ») ; ≥ 2 contrôles numériques de natures différentes →
     verifie (certitude « controle_numerique ») ; sinon calcule (non vérifié). Un vérificateur vide, ou la seule absence de contre-exemple, ne certifie rien. */
  function check(kind, ok, detail, force) { return { kind: kind, ok: !!ok, detail: detail, force: force || 'numerique' }; }
  function grade(cks) { if (!cks || !cks.length) return { status: 'calcule', certitude: 'non_verifie' }; if (cks.some(function (c) { return !c.ok; })) return { status: 'incertain', certitude: 'non_verifie' };
    if (cks.some(function (c) { return c.force === 'exacte'; })) return { status: 'verifie', certitude: 'preuve' };
    var k = {}; cks.forEach(function (c) { if (c.force === 'numerique') k[c.kind] = 1; }); return Object.keys(k).length >= 2 ? { status: 'verifie', certitude: 'controle_numerique' } : { status: 'calcule', certitude: 'non_verifie' }; }
  /* valeurs interdites = pôles ET trous (discontinuités amovibles : f(a) n'existe pas, même si l'expression simplifiée y est définie) */
  function forbidden(st) { return (st.forb || []).map(function (q) { return q[0] / q[1]; }).concat((st.holes || []).map(function (h) { return h.a[0] / h.a[1]; })).sort(function (a, b) { return a - b; }); }
  function isHole(st, a) { return (st.holes || []).some(function (h) { return Math.abs(h.a[0] / h.a[1] - a) < 1e-12; }); }
  function fnum(st) { var fb = forbidden(st); return function (x) { if (fb.some(function (a) { return Math.abs(a - x) < 1e-12; })) return NaN; try { return st.f(x); } catch (_) { return NaN; } }; }
  function sampleIn(st, n, seed) { var fb = forbidden(st), out = [], s = seed || 7, k = 0; while (out.length < n && k++ < n * 20) { s = (s * 1103515245 + 12345) % 2147483648; var x = (s / 2147483648) * 12 - 6; if (fb.every(function (a) { return Math.abs(x - a) > 0.05; })) out.push(x); } return out; }
  function close(a, b, tol) { return isFinite(a) && isFinite(b) && Math.abs(a - b) <= (tol || 1e-6) * Math.max(1, Math.abs(a), Math.abs(b)); }
  function factOf(pk, kind) { return pk ? pk.facts.filter(function (f) { return f.kind === kind; }) : []; }
  function packOf(ctx) { if (ctx.mem.pack !== undefined) return ctx.mem.pack; var Cg = T('BrioCognition'); var e = ctx.plan.entity; var pk = null; try { pk = Cg ? Cg.facts({ id: e.symbol + '1', symbol: e.symbol, expression: e.expr, type: 'fonction', label: e.symbol + '(x) = ' + e.expr }) : null; } catch (_) { pk = null; } ctx.mem.pack = pk; return pk; }
  /* évaluation EXACTE f(a) (rationnels) par BrioSymbolic, sur l'expression d'origine : null si indéfinie */
  function exactAt(expr, a) { var S = T('BrioSymbolic'), r = rat(a); if (!S || !r) return null; var xs = '(' + (r.d === 1 ? r.n : r.n + '/' + r.d) + ')'; try { var o = S.simplify(String(expr).replace(/x/g, xs)); if (!o || !o.ok) return { undef: true }; var v = S.fn(o.result).f(0); return isFinite(v) ? { v: v, txt: String(o.result).replace('-', '−') } : { undef: true }; } catch (e) { return { undef: true }; } }
  /* polynômes à coefficients exacts (P0, Q0 : coefficients croissants [n, d]) */
  function pEval(P, x) { var s = 0; for (var i = P.length - 1; i >= 0; i--) s = s * x + P[i][0] / P[i][1]; return s; }
  function deg(P) { for (var i = P.length - 1; i >= 0; i--) if (P[i][0] !== 0) return i; return -1; }
  /* limite exacte en ±∞ d'une fraction rationnelle (comparaison des degrés) */
  function limInfExact(st, sgn) { var P = st.P0, Q = st.Q0; if (!P || !Q) return null; var dp = deg(P), dq = deg(Q); if (dp < 0) return 0; var lc = (P[dp][0] / P[dp][1]) / (Q[dq][0] / Q[dq][1]); if (dp < dq) return 0; if (dp === dq) return lc; var s = lc * ((dp - dq) % 2 && sgn < 0 ? -1 : 1); return s > 0 ? Infinity : -Infinity; }
  /* comptage EXACT des solutions de f(x) = k par le théorème des valeurs intermédiaires : sur chaque intervalle de stricte monotonie, au plus une solution ;
     extremums et bornes fermées traités à part (racines multiples), bornes ouvertes = limites. */
  function tviCount(st, k, V, sym) { var f = fnum(st), roots = [], parts = [], exact = true, fb = forbidden(st);
    function endInfo(x, side) { if (x === -Infinity || x === Infinity) { var l = limInfExact(st, x > 0 ? 1 : -1); if (l == null) { exact = false; l = f(x > 0 ? 1e9 : -1e9); } return { y: l, closed: false }; }
      if (fb.some(function (a) { return Math.abs(a - x) < 1e-12; })) { var h = (st.holes || []).filter(function (H) { return Math.abs(H.a[0] / H.a[1] - x) < 1e-12; })[0]; if (h) return { y: h.lim[0] / h.lim[1], closed: false }; var y = f(side < 0 ? x - 1e-9 : x + 1e-9); return { y: y > 0 ? Infinity : -Infinity, closed: false }; }
      var e = (st.ext || []).filter(function (E) { return Math.abs(E.x.v - x) < 1e-9; })[0]; if (e) return { y: qv(e.y), q: e.y, closed: true, x: x }; var ex = exactAt(st._expr, x); if (!ex || ex.undef) exact = false; return { y: ex && !ex.undef ? ex.v : f(x), closed: true, x: x }; }
    function eqK(info) { if (info.q) return info.q.b[0] === 0 || !info.q.r ? Math.abs(info.q.a[0] / info.q.a[1] - k) < 1e-15 : false; return Math.abs(info.y - k) < 1e-12; }
    V.forEach(function (iv) { if (iv.sens === 0) return; var L = endInfo(iv.a[0], 1), R = endInfo(iv.a[1], -1), lo = Math.min(L.y, R.y), hi = Math.max(L.y, R.y);
      if (k > lo && k < hi) { roots.push({ inside: iv }); parts.push((iv.text || '').replace(/^\S+ est strictement \S+ sur /, '') + ' : ' + ratTxt(k) + ' strictement entre ' + fr(L.y) + ' et ' + fr(R.y) + ' → exactement 1 solution'); }
      [L, R].forEach(function (E) { if (E.closed && eqK(E) && !roots.some(function (r) { return r.at != null && Math.abs(r.at - E.x) < 1e-12; })) { roots.push({ at: E.x }); parts.push(sym + '(' + ratTxt(E.x) + ') = ' + ratTxt(k) + ' : solution à un extremum (racine multiple)'); } }); });
    /* fonction constante */
    if (V.length === 1 && V[0].sens === 0) { var c0 = f(0); return { count: Math.abs(c0 - k) < 1e-12 ? Infinity : 0, parts: [sym + ' est constante'], exact: true }; }
    return { count: roots.length, parts: parts, exact: exact, atExt: roots.filter(function (r) { return r.at != null; }).length }; }
  function domainSet(expr) { var S = T('BrioSymbolic'); if (!S) return null; try { var d = S.fn(expr).domain, t = d && d.domain || ''; if (/^\\mathbb\{R\}$/.test(t)) return []; var m = t.match(/\\left\\\{([^}]*)\\right\\\}/); if (!m) return null; return m[1].split(';').map(function (s) { s = s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/, '($1)/($2)').replace(/\s/g, ''); try { return S.fn(s).f(0); } catch (_) { return NaN; } }); } catch (_) { return null; } }
  var METHODS = {
    domaine: [{ id: 'etude_exacte', tool: 'BrioVPlan.study', run: function (n, ctx) { var st = ctx.plan._st, fb = forbidden(st); var pk = packOf(ctx), df = factOf(pk, 'domaine')[0]; return { value: fb, text: df ? df.text : (fb.length ? 'D = ℝ ∖ {' + fb.map(ratTxt).join(' ; ') + '}' : 'D = ℝ'), conditions: [] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), c = [], ds = domainSet(ctx.plan.entity.expr);
        if (ds) c.push(check('deux_methodes', ds.length === r.value.length && ds.slice().sort(function (a, b) { return a - b; }).every(function (v, i) { return close(v, r.value[i], 1e-9); }), 'second calcul exact des valeurs interdites (BrioSymbolic) : ' + (ds.length ? '{' + ds.map(ratTxt).join(' ; ') + '}' : 'aucune'), 'exacte'));
        r.value.forEach(function (a) { var e = exactAt(ctx.plan.entity.expr, a); c.push(check('domaine', !e || e.undef, ctx.plan.entity.symbol + '(' + ratTxt(a) + ') n’existe pas' + (isHole(ctx.plan._st, a) ? ' (discontinuité amovible : l’expression simplifiée y est définie, pas ' + ctx.plan.entity.symbol + ')' : ''), 'coherence')); });
        var xs = sampleIn(ctx.plan._st, 12, 3); c.push(check('numerique', xs.every(function (x) { return isFinite(f(x)); }), xs.length + ' points du domaine : f définie')); return c; } }],
    derivee: [{ id: 'symbolique', tool: 'BrioSymbolic.derive', run: function (n, ctx) { var S = T('BrioSymbolic'); if (!S) return null; var d = S.derive(ctx.plan.entity.expr); if (!d || !d.ok) return null; var g = S.fn(d.result); return { value: d.result, text: ctx.plan.entity.symbol + '′(x) = ' + d.result, tex: d.resultTex, fp: g.f, conditions: ['pour x ∈ D (domaine de dérivabilité)'] }; },
        verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), xs = sampleIn(ctx.plan._st, 7, 11), ok = xs.every(function (x) { var h = 1e-5, fd = (f(x + h) - f(x - h)) / (2 * h); return close(r.fp(x), fd, 1e-4); }); return [check('numerique', ok, 'égalité avec le taux d’accroissement central en ' + xs.length + ' points (calcul indépendant)')]; } },
      { id: 'etude_quotient', tool: 'BrioVPlan.study', run: function (n, ctx) { var st = ctx.plan._st; if (!st || typeof st.df !== 'function') return null; var pk = packOf(ctx), df = factOf(pk, 'derivee')[0]; return { value: df ? df.text : null, text: df ? df.text : ctx.plan.entity.symbol + '′ calculée par l’étude', fp: function (x) { try { return st.df(x); } catch (_) { return NaN; } }, conditions: ['pour x ∈ D'] }; },
        verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), xs = sampleIn(ctx.plan._st, 7, 13); return [check('numerique', xs.every(function (x) { var h = 1e-5; return close(r.fp(x), (f(x + h) - f(x - h)) / (2 * h), 1e-4); }), 'taux d’accroissement central')]; } }],
    variations: [{ id: 'signe_derivee', tool: 'BrioVPlan.study + BrioCognition.facts', run: function (n, ctx, dep) { var st = ctx.plan._st, pk = packOf(ctx), vs = factOf(pk, 'variation').filter(function (f) { return !f.union; }), D = dep('derivee'), fp = D && D.fp ? D.fp : (typeof st.df === 'function' ? st.df : null); if (!fp) return null;
        var sym = ctx.plan.entity.symbol, fb = forbidden(st);
        /* fonction constante : f′ ≡ 0 → pas d'intervalle de stricte monotonie (jamais une liste vide « vérifiée ») */
        if (deg(st.P0 || [[1, 1]]) <= 0 && deg(st.Q0 || [[1, 1]]) <= 0 || sampleIn(st, 9, 5).every(function (x) { return Math.abs(fp(x)) < 1e-13; })) return { value: [{ a: [-Infinity, Infinity], sens: 0, text: sym + ' est constante sur son domaine' }], constant: true, text: sym + ' est constante sur son domaine (' + sym + '′ = 0) : ni croissante ni décroissante strictement', conditions: [] };
        var bp = (st.crit || []).map(function (c) { return c.q ? qv(c.q) : c.v; }).concat(fb).filter(isFinite).sort(function (a, b) { return a - b; }).filter(function (x, i, a) { return !i || Math.abs(x - a[i - 1]) > 1e-12; }), pts = [-Infinity].concat(bp, [Infinity]), iv = [];
        for (var i = 0; i + 1 < pts.length; i++) { var lo = pts[i], hi = pts[i + 1], mid = isFinite(lo) && isFinite(hi) ? (lo + hi) / 2 : isFinite(hi) ? hi - 1 : isFinite(lo) ? lo + 1 : 0, sg = fp(mid); if (!isFinite(sg) || Math.abs(sg) < 1e-14) continue; iv.push({ a: [lo, hi], sens: sg > 0 ? 1 : -1 }); }
        var M = []; iv.forEach(function (x) { var L = M[M.length - 1]; if (L && L.sens === x.sens && isFinite(L.a[1]) && fb.every(function (a) { return Math.abs(a - L.a[1]) > 1e-12; })) L.a[1] = x.a[1]; else M.push({ a: x.a.slice(), sens: x.sens }); });
        if (!M.length) return null;
        var opn = function (x) { return fb.some(function (a) { return Math.abs(a - x) < 1e-12; }); }, txt = function (x) { return sym + ' est strictement ' + (x.sens > 0 ? 'croissante' : 'décroissante') + ' sur ' + (isFinite(x.a[0]) ? (opn(x.a[0]) ? ']' : '[') + ratTxt(x.a[0]) : ']−∞') + ' ; ' + (isFinite(x.a[1]) ? ratTxt(x.a[1]) + (opn(x.a[1]) ? '[' : ']') : '+∞['); };
        var useFacts = vs.length === M.length && vs.every(function (f, k) { return (/decroissante/.test(deacc(f.text)) ? -1 : 1) === M[k].sens; });
        M.forEach(function (x, k) { x.text = useFacts ? vs[k].text : txt(x); });
        var ex = (st.ext || []).map(function (e) { return (e.kind === 'max' ? 'maximum local ' : 'minimum local ') + sym + '(' + qTxt(e.x.q) + ') = ' + qTxt(e.y); });
        return { value: M, text: M.map(function (x) { return x.text; }).join(' ; ') + (ex.length ? ' — ' + ex.join(' ; ') : ''), extremums: ex, exactCrit: (st.crit || []).every(function (c) { return !!c.q; }), conditions: ['déduit du signe de ' + sym + '′ (dépendance : dérivée vérifiée)'] }; },
      verify: function (r, n, ctx, dep) { var f = fnum(ctx.plan._st), c = [], D = dep('derivee'), N = ctx.budget.grid, bad = null;
        if (r.constant) { c.push(check('symbolique', D && /^0$/.test(String(D.value).trim()), 'dérivée exacte identiquement nulle', 'exacte')); return c; }
        if (D && D.certitude === 'preuve' && r.exactCrit) c.push(check('preuve', true, 'signe de ' + ctx.plan.entity.symbol + '′ constant entre ses zéros exacts consécutifs (continuité) ; dérivée prouvée', 'exacte'));
        r.value.forEach(function (iv) { if (bad || !iv.a) return; var lo = isFinite(iv.a[0]) ? iv.a[0] : -30, hi = isFinite(iv.a[1]) ? iv.a[1] : 30; if (!isFinite(iv.a[0])) lo = Math.min(lo, hi - 30); if (!isFinite(iv.a[1])) hi = Math.max(hi, lo + 30); var eps = (hi - lo) * 1e-4, prev = f(lo + eps), G = Math.min(N, 600); for (var i = 1; i <= G; i++) { var x = lo + eps + (hi - lo - 2 * eps) * i / G, y = f(x); if (isFinite(prev) && isFinite(y) && (y - prev) * iv.sens < -1e-9 * Math.max(1, Math.abs(y))) { bad = 'contre-exemple : ' + ratTxt(x) + ' sur ' + iv.text; break; } prev = y; } });
        c.push(check('contre_exemple', !bad, bad || 'aucun contre-exemple sur une grille de ' + Math.min(N, 600) + ' points par intervalle (contrôle partiel)')); return c; } }],
    extremums: [{ id: 'changement_signe', tool: 'BrioCognition.facts', run: function (n, ctx) { var pk = packOf(ctx), ex = factOf(pk, 'extremum'), st = ctx.plan._st; return { value: (st.ext || []).map(function (e) { return { x: e.x.v, kind: e.kind }; }), text: ex.map(function (f) { return f.text; }).join(' ; ') || 'aucun extremum local', conditions: ['extremum local : la dérivée s’annule en changeant de signe'] }; },
      verify: function (r, n, ctx, dep) { var f = fnum(ctx.plan._st), V = dep('variations'), ok = r.value.every(function (e) { var y = f(e.x), l = f(e.x - 1e-3), rr = f(e.x + 1e-3); return e.kind === 'max' ? (y >= l && y >= rr) : (y <= l && y <= rr); }), c = [check('numerique', ok, r.value.length ? 'comparaison avec les valeurs voisines (±10⁻³)' : 'aucun point critique')];
        if (V && V.certitude === 'preuve') c.push(check('preuve', true, 'changements de signe de la dérivée lus sur les variations prouvées', 'exacte')); return c; } }],
    limites: [{ id: 'etude_exacte', tool: 'BrioCognition.facts', run: function (n, ctx) { var pk = packOf(ctx), L = factOf(pk, 'limg').concat(factOf(pk, 'limd'), factOf(pk, 'liminf')); if (!L.length) return null; return { value: L.map(function (f) { return { side: f.kind, a: f.a, v: f.value, inf: f.kind === 'liminf' ? (/\+\s*∞\s*:|en \+∞|\+\\infty/.test(f.text) ? 1 : -1) : null }; }), text: L.map(function (f) { return f.text; }).join(' ; '), conditions: [] }; },
      verify: function (r, n, ctx) { var st = ctx.plan._st, f = fnum(st), ok = true, ok2 = true, k = 0, ex = true;
        r.value.forEach(function (L) { if (L.side === 'liminf') { var e = limInfExact(st, L.inf); if (e == null || L.v == null) return; if (!(e === L.v || close(e, L.v, 1e-12))) ex = false; return; } if (L.a == null || L.v == null || !isFinite(L.a)) return; k++; [1e-7, 1e-9].forEach(function (h, j) { var x = L.side === 'limg' ? L.a - h : L.a + h, y = f(x), good = L.v === Infinity ? y > 1e5 : L.v === -Infinity ? y < -1e5 : close(y, L.v, 1e-4); if (!good) { if (j) ok2 = false; else ok = false; } }); });
        var c = [check('degres', ex, 'limites en ±∞ par comparaison exacte des degrés', 'exacte')]; if (k) { c.push(check('numerique', ok, k + ' limite(s) unilatérale(s) : évaluation à 10⁻⁷')); c.push(check('tendance', ok2, 'confirmée à 10⁻⁹')); } return c; } }],
    asymptotes: [{ id: 'etude_exacte', tool: 'BrioCognition.facts', run: function (n, ctx) { var pk = packOf(ctx), A = factOf(pk, 'av').concat(factOf(pk, 'ah'), factOf(pk, 'ao')); return { value: { o: ctx.plan._st.asym && ctx.plan._st.asym.o, h: ctx.plan._st.asym && ctx.plan._st.asym.h, v: (ctx.plan._st.forb || []).map(function (q) { return q[0] / q[1]; }) }, text: A.map(function (f) { return f.text; }).join(' ; ') || 'aucune asymptote', conditions: [] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), o = r.value.o, c = []; if (o) { var a = o[1][0] / o[1][1], b = o[0][0] / o[0][1]; [1e4, 1e6].forEach(function (X, j) { c.push(check(j ? 'tendance' : 'numerique', Math.abs(f(X) - (a * X + b)) < 10 / X && Math.abs(f(-X) - (-a * X + b)) < 10 / X, 'f(x) − (' + lin(a, b).slice(4) + ') → 0 (contrôle en ±' + fr(X) + ')')); }); }
        r.value.v.forEach(function (a) { var P = ctx.plan._st.P0, Q = ctx.plan._st.Q0; c.push(check('pole', P && Math.abs(pEval(P, a)) > 1e-12 && Q && Math.abs(pEval(Q, a)) < 1e-12, 'numérateur non nul et dénominateur nul en ' + ratTxt(a) + ' (calcul exact) : asymptote verticale', 'exacte')); }); return c; } }],
    tangente: [{ id: 'f_et_fprime', tool: 'BrioSymbolic.derive + évaluation exacte', run: function (n, ctx, dep) { if (!n.p.aGiven) return { status: 'echec', missing: ['abscisse'], text: 'abscisse du point de tangence non précisée dans l’énoncé : à demander (aucune valeur choisie au hasard)' };
        var a = n.p.a, f = fnum(ctx.plan._st), D = dep('derivee'); if (!D || !D.fp) return null; var y0 = f(a), m = D.fp(a); if (!isFinite(y0) || !isFinite(m)) return { status: 'echec', text: 'la tangente en ' + ratTxt(a) + ' n’existe pas (' + ratTxt(a) + ' hors du domaine)' }; var p = y0 - m * a; return { value: { a: a, m: m, p: p, y0: y0 }, text: 'Tangente en x = ' + ratTxt(a) + ' : ' + lin(m, p) + ' (' + ctx.plan.entity.symbol + '(' + ratTxt(a) + ') = ' + ratTxt(y0) + ', ' + ctx.plan.entity.symbol + '′(' + ratTxt(a) + ') = ' + ratTxt(m) + ')', conditions: [ratTxt(a) + ' ∈ D, ' + ctx.plan.entity.symbol + ' dérivable en ' + ratTxt(a)] }; },
      verify: function (r, n, ctx, dep) { if (!r.value) return []; var f = fnum(ctx.plan._st), v = r.value, h = 1e-6, fd = (f(v.a + h) - f(v.a - h)) / (2 * h), D = dep('derivee'), c = [check('numerique', close(v.m, fd, 1e-4), 'pente = taux d’accroissement en ' + ratTxt(v.a))];
        var e0 = exactAt(ctx.plan.entity.expr, v.a), em = D && D.value ? exactAt(String(D.value).replace(/²/g, '^2').replace(/³/g, '^3').replace(/−/g, '-'), v.a) : null;
        if (e0 && !e0.undef && em && !em.undef && D.certitude === 'preuve') c.push(check('substitution_exacte', close(e0.v, v.y0, 1e-12) && close(em.v, v.m, 1e-12), 'f(a) = ' + e0.txt + ' et f′(a) = ' + em.txt + ' en valeurs exactes', 'exacte'));
        else c.push(check('substitution', close(v.m * v.a + v.p, v.y0, 1e-9), 'le point (' + ratTxt(v.a) + ' ; ' + ratTxt(v.y0) + ') est sur la droite')); return c; } }],
    resoudre: [{ id: 'symbolique', tool: 'BrioSymbolic.solve', run: function (n, ctx) { var S = T('BrioSymbolic'); if (!S) return null; var r = S.solve(ctx.plan.entity.expr + '=' + (n.p.k || 0)); if (!r || !r.ok) return null; var fb = forbidden(ctx.plan._st), sols = r.solutions.filter(function (s) { return fb.every(function (a) { return Math.abs(a - s.num) > 1e-12; }); }), rej = (r.rejected || []).concat(r.solutions.filter(function (s) { return sols.indexOf(s) < 0; }));
        return { value: sols.map(function (s) { return s.num; }), exactTxt: sols.map(function (s) { return s.txt; }), text: 'S = ' + (sols.length ? '{' + sols.map(function (s) { return s.txt; }).join(' ; ') + '}' : '∅') + (rej.length ? ' (' + rej.map(function (s) { return s.txt; }).join(', ') + ' exclu' + (rej.length > 1 ? 's' : '') + ' : hors du domaine)' : ''), conditions: ['x ∈ D'] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), k = n.p.k || 0, c = [check('substitution', r.value.every(function (x) { return Math.abs(f(x) - k) < 1e-8; }), 'chaque solution vérifie ' + ctx.plan.entity.symbol + '(x) = ' + ratTxt(k)), check('domaine', r.value.every(function (x) { return forbidden(ctx.plan._st).every(function (a) { return Math.abs(a - x) > 1e-12; }); }), 'solutions dans le domaine', 'coherence')];
        var ex = r.value.every(function (x) { var e = exactAt(ctx.plan.entity.expr, x); return e && !e.undef && close(e.v, k, 1e-12); }); if (r.value.length && r.value.every(function (x) { return !!rat(x); })) c.push(check('substitution_exacte', ex, 'substitution exacte de chaque solution', 'exacte'));
        var s = scanRoots(ctx.plan._st, k, ctx.budget.grid); var mult = r.value.filter(function (x) { var h = 1e-4; return (f(x - h) - k) * (f(x + h) - k) > 0; }).length; c.push(check('balayage', s.value.length + mult >= r.value.length && s.value.length <= r.value.length, 'balayage indépendant : ' + s.value.length + ' changement(s) de signe' + (mult ? ' + ' + mult + ' racine(s) multiple(s)' : ''))); return c; } },
      { id: 'balayage', tool: 'recherche numérique (changements de signe + dichotomie)', run: function (n, ctx) { return scanRoots(ctx.plan._st, n.p.k || 0, ctx.budget.grid); }, verify: function (r, n, ctx) { var f = fnum(ctx.plan._st); return [check('substitution', r.value.every(function (x) { return Math.abs(f(x) - (n.p.k || 0)) < 1e-6; }), 'substitution numérique (l’exhaustivité n’est pas prouvée)')]; } }],
    nbsol: [{ id: 'resolution_exacte', tool: 'BrioSymbolic.solve', run: function (n, ctx) { var S = T('BrioSymbolic'); if (!S) return null; var k = n.p.k || 0, r = S.solve(ctx.plan.entity.expr + '=' + k); if (!r || !r.ok) return null; var fb = forbidden(ctx.plan._st), sols = r.solutions.filter(function (s) { return fb.every(function (a) { return Math.abs(a - s.num) > 1e-12; }); }), sym = ctx.plan.entity.symbol;
        return { value: sols.length, roots: sols.map(function (s) { return s.num; }), text: 'L’équation ' + sym + '(x) = ' + ratTxt(k) + ' admet exactement ' + sols.length + ' solution' + (sols.length > 1 ? 's' : '') + (sols.length ? ' : ' + sols.map(function (s) { return s.txt; }).join(' ; ') : ''), conditions: ['x ∈ D'] }; },
      verify: function (r, n, ctx, dep) { var f = fnum(ctx.plan._st), k = n.p.k || 0, V = dep('variations'), c = [check('substitution', r.roots.every(function (x) { return Math.abs(f(x) - k) < 1e-8; }), 'chaque solution vérifie l’équation')];
        if (V && V.value) { var t = tviCount(Object.assign({ _expr: ctx.plan.entity.expr }, ctx.plan._st), k, V.value, ctx.plan.entity.symbol); c.push(check('deux_methodes', t.count === r.value, 'second décompte par le théorème des valeurs intermédiaires : ' + t.count, t.exact && V.certitude === 'preuve' ? 'exacte' : 'numerique')); } return c; } },
      { id: 'variations_TVI', tool: 'théorème des valeurs intermédiaires (bijection par intervalle, extremums et bornes traités)', run: function (n, ctx, dep) { var st = ctx.plan._st, k = n.p.k || 0, V = dep('variations'), sym = ctx.plan.entity.symbol; if (!V || !V.value) return null; var t = tviCount(Object.assign({ _expr: ctx.plan.entity.expr }, st), k, V.value, sym);
        return { value: t.count, detail: t.parts, tvi: t, varCert: V.certitude, text: 'L’équation ' + sym + '(x) = ' + ratTxt(k) + ' admet exactement ' + (t.count === Infinity ? 'une infinité de' : t.count) + ' solution' + (t.count > 1 ? 's' : '') + ' (' + sym + ' continue et strictement monotone sur chaque intervalle ; théorème des valeurs intermédiaires)', conditions: [sym + ' continue et strictement monotone sur chaque intervalle'] }; },
      verify: function (r, n, ctx) { var c = r.tvi.exact && r.varCert === 'preuve' ? [check('preuve', true, 'bornes exactes (limites, extremums) et variations prouvées', 'exacte')] : []; var s = scanRoots(ctx.plan._st, n.p.k || 0, ctx.budget.grid * 2); c.push(check('balayage', s.value.length + (r.tvi.atExt || 0) === r.value || r.value === Infinity, 'balayage numérique indépendant : ' + s.value.length + ' changement(s) de signe' + (r.tvi.atExt ? ' + ' + r.tvi.atExt + ' racine(s) à un extremum' : '') + ' (contrôle partiel)')); return c; } }],
    valeur: [{ id: 'evaluation_exacte', tool: 'BrioSymbolic.simplify (calcul rationnel exact)', run: function (n, ctx) { var a = n.p.a, sym = ctx.plan.entity.symbol, st = ctx.plan._st, fb = forbidden(st);
        if (fb.some(function (x) { return Math.abs(x - a) < 1e-12; })) return { status: 'echec', undefinedAt: a, text: sym + '(' + ratTxt(a) + ') n’existe pas : ' + ratTxt(a) + ' ∉ D' + (isHole(st, a) ? ' (l’expression simplifiée donnerait ' + ratTxt((st.holes.filter(function (h) { return Math.abs(h.a[0] / h.a[1] - a) < 1e-12; })[0] || { lim: [NaN, 1] }).lim[0] / (st.holes.filter(function (h) { return Math.abs(h.a[0] / h.a[1] - a) < 1e-12; })[0] || { lim: [1, 1] }).lim[1]) + ', mais ' + sym + ' n’est pas définie en ' + ratTxt(a) + ')' : '') };
        var e = exactAt(ctx.plan.entity.expr, a), f = fnum(st), y = e && !e.undef ? e.v : f(a); if (!isFinite(y)) return { status: 'echec', text: sym + '(' + ratTxt(a) + ') n’existe pas' }; return { value: y, exact: !!(e && !e.undef), text: sym + '(' + ratTxt(a) + ') = ' + (e && !e.undef ? e.txt : ratTxt(y)), conditions: [] }; },
      verify: function (r, n, ctx) { var S = T('BrioSymbolic'), ok = null; try { ok = close(S.fn(ctx.plan.entity.expr).f(n.p.a), r.value, 1e-12); } catch (_) { ok = null; } var c = ok == null ? [] : [check('deux_methodes', ok, 'second évaluateur (arbre symbolique, flottants)', r.exact ? 'exacte' : 'numerique')]; return c; } }],
    equation: [{ id: 'symbolique', tool: 'BrioSymbolic.solve', run: function (n) { var S = T('BrioSymbolic'); if (!S) return null; var r = S.solve(n.p.eq); if (!r || !r.ok) return null; return { value: r.solutions.map(function (s) { return s.num; }), exactTxt: r.solutions.map(function (s) { return s.txt; }), text: 'S = ' + (r.solutions.length ? '{' + r.solutions.map(function (s) { return s.txt; }).join(' ; ') + '}' : '∅'), conditions: [] }; },
      verify: function (r, n) { var S = T('BrioSymbolic'), p = String(n.p.eq).split('='), c = []; try { var L = S.fn(p[0]).f, Rr = S.fn(p[1]).f; c.push(check('substitution', r.value.every(function (x) { return Math.abs(L(x) - Rr(x)) < 1e-8; }), 'substitution de chaque solution')); var ex = r.value.length && r.value.every(function (x) { var a = exactAt(p[0] + '-(' + p[1] + ')', x); return a && !a.undef && Math.abs(a.v) < 1e-15; }); if (r.value.length && r.value.every(function (x) { return !!rat(x); })) c.push(check('substitution_exacte', ex, 'substitution exacte', 'exacte')); } catch (_) {} return c; } }],
    signe: [{ id: 'tableau_signe', tool: 'zéros exacts (BrioSymbolic.solve) + valeurs interdites', run: function (n, ctx) { var st = ctx.plan._st, S = T('BrioSymbolic'), sr = S ? S.solve(ctx.plan.entity.expr + '=0') : null, exactZ = !!(sr && sr.ok), z = exactZ ? sr.solutions.map(function (s) { return s.num; }) : scanRoots(st, 0, ctx.budget.grid).value, pts = z.concat(forbidden(st)).sort(function (a, b) { return a - b; }), f = fnum(st), iv = [], prev = -Infinity;
        pts.concat([Infinity]).forEach(function (p) { if (p === prev) return; var mid = isFinite(prev) && isFinite(p) ? (prev + p) / 2 : isFinite(p) ? p - 1 : isFinite(prev) ? prev + 1 : 0; var y = f(mid); if (Math.abs(y) > 1e-14) iv.push({ a: [prev, p], s: y > 0 ? '+' : '−' }); prev = p; });
        return { value: iv, exactZ: exactZ, text: iv.map(function (x) { return (x.s === '+' ? 'positive' : 'négative') + ' sur ]' + (isFinite(x.a[0]) ? fr(x.a[0]) : '−∞') + ' ; ' + (isFinite(x.a[1]) ? fr(x.a[1]) : '+∞') + '['; }).join(', ') || ctx.plan.entity.symbol + ' est nulle', conditions: [] }; },
      verify: function (r, n, ctx) { var f = fnum(ctx.plan._st), xs = sampleIn(ctx.plan._st, 20, 21), ok = xs.every(function (x) { var iv = r.value.filter(function (v) { return x > v.a[0] && x < v.a[1]; })[0]; return !iv || (f(x) > 0) === (iv.s === '+'); }); return (r.exactZ ? [check('preuve', true, 'zéros exacts : signe constant entre deux zéros consécutifs (continuité)', 'exacte')] : []).concat([check('numerique', ok, 'signe contrôlé en 20 points')]); } }],
    physique: [], redaction: []
  };
  function qTxt(q) { if (!q || !q.a) return '?'; var a = q.a[0] / q.a[1], b = q.r ? q.b[0] / q.b[1] : 0, ra = ratTxt(a), rb = ratTxt(Math.abs(b)); if (!b) return ra; var sq = (rb === '1' ? '' : rb) + '√' + q.r; return (Math.abs(a) < 1e-15 ? (b < 0 ? '−' : '') + sq : ra + (b < 0 ? ' − ' : ' + ') + sq); }
  function qv(q) { return q.a[0] / q.a[1] + (q.r ? q.b[0] / q.b[1] * Math.sqrt(q.r) : 0); }
  /* balayage : CONTRÔLE numérique partiel (ne voit pas les racines sans changement de signe) — jamais une preuve d'exhaustivité */
  function scanRoots(st, k, N) { var f = fnum(st), lo = -50, hi = 50, M = Math.max(400, N || 1200), xs = [], prev = null, px = null; for (var i = 0; i <= M; i++) { var x = lo + (hi - lo) * i / M, y = f(x) - k; if (!isFinite(y)) { prev = null; continue; } if (Math.abs(y) < 1e-12) { xs.push(x); prev = null; continue; } if (prev != null && prev * y < 0) { var a = px, b = x; for (var j = 0; j < 80; j++) { var m = (a + b) / 2, ym = f(m) - k; if (!isFinite(ym)) break; if ((f(a) - k) * ym <= 0) b = m; else a = m; } var r = (a + b) / 2; if (Math.abs(f(r) - k) < 1e-6) xs.push(r); } prev = y; px = x; } xs = xs.filter(function (x, i) { return !xs.slice(0, i).some(function (y) { return Math.abs(x - y) < 1e-6; }); }); return { value: xs, text: 'S ≈ {' + xs.map(function (x) { return fr(x, 4); }).join(' ; ') + '}', conditions: ['solutions approchées (recherche numérique ; exhaustivité non prouvée)'], approx: true }; }

  /* ---------- résolution d'un nœud physique (réseau de formules) ---------- */
  var DEFS = { poids: 1, h_incline: 1, d_chute: 1, h_chute: 1, Ec0: 1, Ec: 1, WF: 1, Wf_f: 1, WP_horizontal: 1 };   /* définitions et géométrie (pas un choix de modèle) */
  function solvePhys(n, ctx) { var P = ctx.plan.phys, known = {}, used = [];
    Object.keys(P.known).forEach(function (k) { known[k] = P.known[k]; });
    P.local.forEach(function (x) { if (x.q >= 0 && x.q <= n.qi) known[x.name] = x; });
    var hypo = n.hyp.indexOf('sans_frottement') >= 0;
    if (hypo) { known.Wf = { name: 'Wf', value: 0, unit: 'J', raw: 'frottements négligés' }; delete known.v; delete known.Ec; }
    n.deps.forEach(function (id) { var r = ctx.mem.res[id]; if (r && r.status === 'verifie' && r.phys && !r.stop && !(r.phys.name in known)) { known[r.phys.name] = { name: r.phys.name, value: r.phys.value, unit: UNIT[r.phys.name], raw: 'résultat ' + id }; used.push(id); } });
    var ctxF = { fall: P.fall, incline: P.incline, up: P.up, horizontal: P.horizontal }, ch = chain(known, ctxF, n.target, 24);
    /* v255.0.1 — ARRÊT avant la fin : le théorème donnerait Ec < 0 (impossible) → le solide s'arrête ; Ec = 0, v = 0 ; le déplacement annoncé n'est pas atteint */
    var Ktec = ch.K.Ec ? ch.K : chain(known, ctxF, 'Ec', 24).K;
    if (Ktec.Ec && Ktec.Ec.value < -1e-9 && !(known.Ec || known.v) && Ktec.Ec0 && Ktec.d) { var Ec0 = Ktec.Ec0.value, dEc = Ktec.Ec.value - Ec0, xs = Ec0 * Ktec.d.value / -dEc;
      var stop = { x: xs, d: Ktec.d.value, Fnet: dEc / Ktec.d.value, Ec0: Ec0, EcTh: Ktec.Ec.value };
      if (n.target === 'v' || n.target === 'Ec') return { value: 0, unit: UNIT[n.target], stop: stop, phys: { name: n.target, value: 0 }, steps: [], text: 'le solide s’arrête après ' + fr(xs, 4) + ' m (il n’atteint pas ' + fr(stop.d) + ' m) : ' + LABEL[n.target] + ' = 0 ' + UNIT[n.target], conditions: ['forces constantes', 'le théorème appliqué sur ' + fr(stop.d) + ' m donnerait Ec = ' + fr(stop.EcTh) + ' J < 0 : impossible'], reused: used, known: Object.keys(known) };
      if (ch.ok) { var usesD = false; (function walk(v) { if (!ch.D[v]) { if (v === 'd') usesD = true; return; } ch.D[v].ins.forEach(walk); })(n.target); if (usesD) return { status: 'incoherent', value: ch.K[n.target].value, stop: stop, incoherent: 'le solide s’arrête après ' + fr(xs) + ' m : le déplacement de ' + fr(stop.d) + ' m n’est pas atteint, ' + LABEL[n.target] + ' sur ' + fr(stop.d) + ' m n’a pas de sens', text: LABEL[n.target] + ' : non défini sur ' + fr(stop.d) + ' m (arrêt à ' + fr(xs) + ' m)', conditions: ['arrêt avant la fin du déplacement'] }; } }
    if (!ch.ok) { var miss = FORMULAS.filter(function (F) { return F.out === n.target; }).map(function (F) { return F.ins.filter(function (k) { return !(k in ch.K); }); }); return { status: 'echec', text: 'donnée manquante pour ' + LABEL[n.target] + ' : ' + (miss[0] || []).map(function (k) { return LABEL[k] || k; }).join(', '), missing: miss[0] || [] }; }
    var steps = [], seen = {}; (function walk(v) { if (seen[v] || !ch.D[v]) return; seen[v] = 1; ch.D[v].ins.forEach(walk); steps.push({ v: v, formula: ch.D[v].formula, ins: ch.D[v].ins.map(function (k) { return { k: k, value: ch.K[k].value }; }), value: ch.K[v].value }); })(n.target);
    var val = ch.K[n.target].value;
    return { value: val, unit: UNIT[n.target], text: LABEL[n.target] + ' = ' + fr(val) + ' ' + UNIT[n.target], steps: steps, phys: { name: n.target, value: val }, reused: used, conditions: (hypo ? ['frottements négligés'] : []).concat(P.fall ? ['chute verticale'] : P.incline ? ['plan incliné d’un angle α'] : []).concat(['référentiel terrestre supposé galiléen']), known: Object.keys(known) }; }
  function verifyPhys(r, n, ctx) { var c = [], P = ctx.plan.phys, K = ctx.plan.phys.known;
    if (r.stop) { var V = T('BrioVPlan'), ind = null; try { var ps = V && V.physParse ? V.physSolve(V.physParse(P.text)) : null, sf = ps && (ps.facts || []).filter(function (f) { return f.id === 'stop'; })[0]; ind = sf ? sf.valeur : null; } catch (_) {}
      c.push(check('deux_methodes', ind != null && close(ind, r.stop.x, 1e-9), ind != null ? 'arrêt confirmé par BrioVPlan.physSolve : x = ' + fr(ind, 4) + ' m' : 'aucun second calcul de l’arrêt', ind != null ? 'exacte' : 'numerique'));
      c.push(check('contrainte', r.stop.Fnet < 0 && r.stop.x > 0 && r.stop.x < r.stop.d, 'résultante des forces opposée au mouvement : ' + fr(-r.stop.Fnet) + ' N ; 0 < x < d', 'coherence')); return c; }
    if (!r.steps) return c;
    c.push(check('unite', r.steps.every(function (s) { return s.formula.homog; }), 'homogénéité de ' + r.steps.length + ' formule(s) (dimensions M·L·T)', 'coherence'));
    if (/^v/.test(n.target)) c.push(check('plausible', r.value >= 0 && r.value < 3e8, 'vitesse positive et < c', 'coherence'));
    if (/^E/.test(n.target)) c.push(check('plausible', r.value >= -1e-9 || n.target === 'Em0' || n.target === 'Em', 'une énergie cinétique est positive ou nulle', 'coherence'));
    /* une application directe de définitions sur des données de l'énoncé est exacte ; un théorème (choix de modèle) exige une seconde loi */
    if (r.steps.length && r.steps.every(function (s) { return DEFS[s.formula.id]; })) c.push(check('definition', true, 'application directe de définition(s) sur les données de l’énoncé', 'exacte'));
    var hInd = K.h ? K.h.value : (P.incline && K.d && K.alpha) ? K.d.value * Math.sin(K.alpha.value * Math.PI / 180) : (P.fall && K.d) ? K.d.value : null;
    if ((n.target === 'WP' || n.target === 'Ep0') && K.m && K.g && (K.d || K.h)) { var dd = K.d ? K.d.value : K.h.value, th = P.incline ? 90 - K.alpha.value : 0, wInd = (P.up ? -1 : 1) * K.m.value * K.g.value * dd * Math.cos(th * Math.PI / 180); c.push(check('deux_methodes', close(n.target === 'Ep0' ? Math.abs(wInd) : wInd, r.value, 1e-9), 'définition du travail : W = P·d·cos θ (θ = ' + fr(th) + '°) = ' + fr(wInd) + ' J' + (n.target === 'Ep0' ? ' = Ep(départ) − Ep(arrivée)' : ''), 'exacte')); }
    if (n.target === 'v' && n.hyp.indexOf('sans_frottement') >= 0) { var h = stepVal(r, 'h'); if (h == null) h = hInd; var v0 = K.v0 ? K.v0.value : null, g = K.g ? K.g.value : null; if (h != null && v0 != null && g != null) c.push(check('deux_methodes', close(Math.sqrt(v0 * v0 + 2 * g * h), r.value, 1e-9), 'cinématique indépendante : v = √(v₀² + 2gh) = ' + fr(Math.sqrt(v0 * v0 + 2 * g * h)) + ' m/s', 'exacte')); }
    if (n.target === 'v' && P.horizontal && K.m && K.d && K.v0) { var Fm = K.F ? K.F.value : 0, ff = K.f ? K.f.value : 0, a = (Fm - ff) / K.m.value, v2 = K.v0.value * K.v0.value + 2 * a * K.d.value; if (v2 >= 0) c.push(check('deux_methodes', close(Math.sqrt(v2), r.value, 1e-9), 'cinématique indépendante (2e loi de Newton) : a = (F − f)/m = ' + fr(a) + ' m/s², v = √(v₀² + 2ad) = ' + fr(Math.sqrt(v2)) + ' m/s', 'exacte')); }
    if (n.target === 'Wf' || n.target === 'f') { var Ec = stepVal(r, 'Ec'), Ec0 = stepVal(r, 'Ec0'), Ep = stepVal(r, 'WP'), Wf = n.target === 'Wf' ? r.value : stepVal(r, 'Wf'), WF = stepVal(r, 'WF') || 0; if (Ec != null && Ec0 != null && Ep != null && !P.up) c.push(check('deux_methodes', close((Ec + 0) - (Ec0 + Ep) - WF, Wf, 1e-9), 'bilan d’énergie mécanique indépendant : ΔEm − W(F) = ' + fr(Ec - Ec0 - Ep - WF) + ' J', 'exacte'));
      if (Wf != null && Wf > 1e-9) { r.status = 'incoherent'; r.incoherent = 'le travail des frottements serait MOTEUR (W(f) = +' + fr(Wf) + ' J > 0) : la vitesse donnée est supérieure à la vitesse sans frottement — les données de l’énoncé sont incompatibles'; c.push(check('contrainte', false, 'W(f) ≤ 0 attendu pour des frottements résistants', 'coherence')); } }
    if (n.target === 'f' && r.value < 0) c.push(check('contrainte', false, 'une intensité est positive', 'coherence'));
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
    /* validation complète interdite si un objectif a été supprimé, n'est pas traité, ou n'est pas vérifié */
    R.complete = !P.dropped && P.nodes.every(function (n) { var st = mem.res[n.id].status; return st === 'verifie' || (n.implicit && st !== 'echec' && st !== 'non_traite'); });
    R.untreated = P.nodes.filter(function (n) { return mem.res[n.id].status === 'non_traite'; }).map(function (n) { return n.id; }).concat(P.dropped ? ['+' + P.dropped + ' objectif(s) au-delà de la limite'] : []);
    R.needsModel = P.nodes.some(function (n) { return mem.res[n.id].status === 'delegue' || n.prose; }) || !R.complete;
    return R; }
  async function solveNode(n, ctx, stats, ev) { var mem = ctx.mem, deps = n.deps.map(function (d) { return mem.res[d]; });
    if (n.skip) { mem.res[n.id] = { status: 'non_traite', certitude: 'non_verifie', text: 'non traité : budget de raisonnement atteint (' + ctx.budget.maxNodes + ' sous-problèmes)' }; stats.skipped = (stats.skipped || 0) + 1; ev({ phase: 'planifier', node: n.id, text: n.goal + ' : non traité (budget atteint)', status: 'echec' }); return; }
    if (n.neural) { mem.res[n.id] = { status: 'delegue', text: 'à rédiger par le modèle, à partir des résultats vérifiés', provenance: { tool: 'modèle neuronal (rédaction)' } }; ev({ phase: 'planifier', node: n.id, text: (n.q ? 'Question ' + n.q + ' : ' : '') + 'aucun outil déterministe → rédaction confiée au modèle', status: 'fait' }); return; }
    var blocked = deps.filter(function (r) { return !r || r.status === 'echec'; }); if (blocked.length && n.kind !== 'physique') { mem.res[n.id] = { status: 'echec', text: 'bloqué : un prérequis a échoué', provenance: { deps: n.deps } }; ev({ phase: 'resoudre', node: n.id, text: n.goal + ' : prérequis en échec', status: 'echec' }); return; }
    var depOf = function (kind) { var id = n.deps.filter(function (d) { var x = ctx.plan.nodes.filter(function (y) { return y.id === d; })[0]; return x && x.kind === kind; })[0]; return id ? mem.res[id] : null; };
    var key = n.kind === 'physique' || n.kind === 'redaction' ? null : n.kind + '|' + ctx.plan.entity.expr.replace(/\s+/g, '') + '|' + JSON.stringify(n.p || {});
    var hit = key && !/derivee|tangente|variations|nbsol|extremums/.test(n.kind) ? cget(key, ctx.plan.entity.symbol) : null;   /* résultats liés à des fonctions ou à d'autres nœuds : recalculés */   /* résultats contenant des fonctions : pas de cache sérialisé */
    if (hit) { hit.cached = true; mem.res[n.id] = hit; stats.cacheHits++; ev({ phase: 'resoudre', node: n.id, text: n.goal + ' : résultat déjà vérifié réutilisé (cache)', status: 'fait' }); return; }
    var methods = n.kind === 'physique' ? [{ id: 'reseau_formules', tool: 'réseau de formules (chaînage avant borné)', run: function () { return solvePhys(n, ctx); }, verify: function (r) { return verifyPhys(r, n, ctx); } }] : METHODS[n.kind];
    var tried = [], best = null;
    for (var i = 0; i < methods.length && i < ctx.budget.maxTries; i++) { var M = methods[i]; stats.tries++; var r = null;
      try { r = M.run(n, ctx, depOf); } catch (e) { r = null; tried.push({ method: M.id, error: String(e && e.message || e).slice(0, 80) }); }
      if (!r) { tried.push({ method: M.id, result: 'aucun résultat' }); if (i + 1 < methods.length) { stats.revisions++; ev({ phase: 'corriger', node: n.id, text: n.goal + ' : méthode « ' + M.id + ' » sans résultat → plan révisé, méthode « ' + methods[i + 1].id + ' »', status: 'fait' }); } continue; }
      if (r.status === 'echec') { best = r; tried.push({ method: M.id, result: 'échec justifié' }); break; }
      var cks = []; try { cks = M.verify(r, n, ctx, depOf) || []; } catch (e) { cks = [check('verification', false, 'erreur du vérificateur', 'coherence')]; }
      r.checks = cks; r.provenance = { tool: M.tool, method: M.id, deps: n.deps.slice(), reused: r.reused || [] };
      var fail = cks.filter(function (c) { return !c.ok; });
      var gr = grade(cks); if (!r.status) r.status = gr.status; r.certitude = r.status === 'verifie' ? gr.certitude : 'non_verifie';
      if (r.status === 'verifie' && Array.isArray(r.value) && !r.value.length && !/resoudre|equation|domaine|extremums/.test(n.kind)) { r.status = 'calcule'; r.certitude = 'non_verifie'; }   /* une liste vide ne se « vérifie » pas */
      tried.push({ method: M.id, status: r.status });
      ev({ phase: 'verifier', node: n.id, text: n.goal + ' : ' + (cks.length ? cks.map(function (c) { return (c.ok ? '✓ ' : '✗ ') + c.detail; }).join(' ; ') : 'aucune vérification indépendante possible'), status: fail.length ? 'echec' : 'fait' });
      if (r.status === 'verifie' || r.status === 'incoherent') { best = r; break; }
      if (!best || (best.status !== 'calcule' && r.status === 'calcule')) best = r;
      if (i + 1 < methods.length) { stats.revisions++; ev({ phase: 'corriger', node: n.id, text: n.goal + ' : vérification non concluante → méthode alternative « ' + methods[i + 1].id + ' »', status: 'fait' }); }
    }
    /* stratégie : comparer deux méthodes quand le budget le permet (dérivée) */
    if (best && /verifie|calcule/.test(best.status) && methods.length > 1 && n.kind === 'derivee') { try { var r2 = methods[1].run(n, ctx, depOf); if (r2 && r2.fp) { var st0 = ctx.plan._st, dsum = deg(st0.P0 || []) + deg(st0.Q0 || []), xs = sampleIn(st0, 12, 17), agree = xs.length >= 12 && xs.every(function (x) { return close(r2.fp(x), best.fp(x), 1e-9); });
        /* deux dérivées exactes calculées indépendamment : fractions rationnelles de degré ≤ 2(deg P + deg Q) égales en 12 points → identiques */
        best.checks.push(check('deux_methodes', agree, 'deux dérivées exactes indépendantes (' + methods[0].id + ', ' + methods[1].id + ') identiques en 12 points' + (dsum <= 5 ? ' (degré ≤ ' + 2 * dsum + ' : identité prouvée)' : ''), dsum <= 5 ? 'exacte' : 'numerique')); var g2 = grade(best.checks); best.status = g2.status; best.certitude = g2.status === 'verifie' ? g2.certitude : 'non_verifie'; stats.tries++; } } catch (_) {} }
    if (!best) best = { status: 'echec', text: 'aucune méthode n’a abouti', tried: tried };
    best.tried = tried; mem.res[n.id] = best; if (key && best.status === 'verifie' && !best.fp && !/derivee|tangente|variations|nbsol|extremums/.test(n.kind)) cput(key, best, ctx.plan.entity.symbol);
    /* v255.0.1 : un résultat non vérifié n'est jamais affiché avec « ✓ » dans la réflexion (constaté en production : « ✓ f(1) = 2 ») */
    ev({ phase: 'resoudre', node: n.id, text: (n.q ? 'Q' + n.q + ' · ' : '') + (best.text || n.goal) + (best.status === 'verifie' ? '' : ' — ' + (STAT[best.status] || best.status)), status: best.status === 'verifie' ? 'fait' : 'echec', result: best.status }); }

  /* ============ 7. EXPLIQUER : contexte pour le modèle, réponse locale ============ */
  var STAT = { verifie: 'vérifié', calcule: 'calculé, NON vérifié', incertain: 'INCERTAIN', incoherent: 'DONNÉES INCOHÉRENTES', echec: 'non obtenu', delegue: 'à rédiger', non_traite: 'NON TRAITÉ (budget)' };
  var CERT = { preuve: 'preuve exacte', controle_numerique: 'contrôle numérique, pas une preuve' };
  function promptBlock(R) { if (!R) return ''; var P = R.plan, L = ['RÉSOLUTION VÉRIFIÉE PAR BRIO (graphe de ' + P.nodes.length + ' sous-problèmes, ' + R.stats.ms + ' ms). Ces résultats sont EXACTS : explique-les dans l’ordre des questions, montre la méthode, ne les recalcule pas autrement, ne les contredis JAMAIS. Un résultat marqué INCERTAIN ou non obtenu doit être présenté comme tel.'];
    P.nodes.forEach(function (n) { var r = R.results[n.id]; if (n.implicit) return; L.push('- Q' + (n.q || '?') + ' [' + n.goal + '] → ' + (r.text || '') + ' (' + STAT[r.status] + (r.status === 'verifie' && CERT[r.certitude] ? ', ' + CERT[r.certitude] : '') + (r.conditions && r.conditions.length ? ' ; conditions : ' + r.conditions.join(', ') : '') + ')' + (r.incoherent ? ' — ' + r.incoherent : '')); });
    if (R.untreated && R.untreated.length) L.push('NON TRAITÉS par Brio (budget) : ' + R.untreated.join(', ') + ' — signale-le, ne les présente pas comme vérifiés.');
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
      var ok = (r.checks || []).filter(function (c) { return c.ok; }); if (ok.length) out.push('\n> ✓ Vérifié (' + (CERT[r.certitude] || 'contrôle') + ') : ' + ok.map(function (c) { return c.detail; }).join(' ; ') + '.'); });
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
    P.nodes.forEach(function (n) { var r = R.results[n.id]; if (!r) return;
      /* v255.0.1 : une valeur annoncée là où la fonction N'EXISTE PAS (valeur interdite, discontinuité amovible) est remplacée */
      if (r.status === 'echec' && r.undefinedAt != null && P.entity) { var si0 = segs ? segs.map(function (g) { return g.q; }).indexOf(String(n.q)) : 0; if (si0 < 0) return; var a0 = ratTxt(r.undefinedAt).replace('−', '-'), sym0 = P.entity.symbol;
        parts[si0] = parts[si0].replace(new RegExp('(' + sym0 + '\\s*\\(\\s*' + a0.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '\\s*\\))\\s*=\\s*(-?\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+)?)', 'g'), function (m0, lhs, val) { fixes.push({ node: n.id, kind: 'valeur_inexistante', was: lhs + ' = ' + val, now: lhs + ' n’existe pas' }); return lhs + ' n’existe pas (' + ratTxt(r.undefinedAt) + ' ∉ D)'; }); return; }
      if (r.status !== 'verifie') return;
      var si = segs ? segs.map(function (g) { return g.q; }).indexOf(String(n.q)) : 0; if (si < 0) return;
      if (!segs && n.kind === 'physique' && conflict[n.target] && conflict[n.target].length > 1) return;
      var out = parts[si];
      if (n.kind === 'physique') { var al = ALIAS[n.target], ur = UREG[UNIT[n.target]]; if (!al || !ur) return; var re = new RegExp('(' + al.source + ')((?:(?!donc|soit|alors|puis)(?:[^\\n,;.]|\\{,\\}|\\d[.,]\\d)){0,90}?)(=|≈|\\\\approx|vaut|est de|est égale? à)\\s*\\$?\\s*(-?\\s?\\d[\\d\\s]*(?:[.,]\\d+|\\{,\\}\\d+)?)(\\s*\\$?\\s*(?:\\\\,|\\\\ |~)?\\s*)(' + ur + ')', al.flags.indexOf('i') >= 0 ? 'gi' : 'g');
        var mm, acc = '', last = 0, guard = 0; re.lastIndex = 0;
        while ((mm = re.exec(out)) && guard++ < 50) { var m0 = mm[0], a = mm[1], mid = mm[2], eq = mm[3], num = mm[4], sp = mm[5], u = mm[6];
          var others = Object.keys(ALIAS).filter(function (k) { return k !== n.target && k !== 'P' && k !== 'f' && k !== 'v'; }); var midHead = mid.split(/=|≈|\\approx|vaut/)[0]; if (others.some(function (k) { return ALIAS[k].test(midHead); })) { re.lastIndex = mm.index + Math.max(1, a.length); continue; }
          var x = +plainNum(num); if (!isFinite(x)) continue; if ((given[n.target] || []).some(function (g) { return close(g, x, 1e-6); })) continue; var dec = (plainNum(num).split('.')[1] || '').length, tol = 0.5 * Math.pow(10, -dec) * 1.0001 + 1e-9; if (Math.abs(x - r.value) <= tol) continue;   /* tolérance = arrondi au dernier chiffre écrit par le modèle */
          fixes.push({ node: n.id, kind: 'valeur_physique', was: num.trim(), now: fr(r.value), target: n.target }); var rep = a + mid + eq + ' ' + fr(r.value).replace(',', '{,}') + sp + u + (r.stop ? ' _(corrigé par Brio : le solide s’arrête à ' + fr(r.stop.x, 4) + ' m)_' : ''); acc += out.slice(last, mm.index) + rep; last = mm.index + m0.length; }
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

  var api = { version: 1, _grade: grade, plan: plan, run: run, promptBlock: promptBlock, localAnswer: localAnswer, fixText: fixText, levels: levels, splitQuestions: splitQuestions, physTargets: physTargets, FORMULAS: FORMULAS, cacheStats: function () { return { hits: cstat.hits, miss: cstat.miss, puts: cstat.puts, size: CACHE.size }; }, clearCache: function () { CACHE.clear(); cstat.hits = cstat.miss = cstat.puts = 0; }, _fr: fr, _rat: ratTxt, BUDGETS: BUDGETS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrioReason = api;
})(typeof window !== 'undefined' ? window : globalThis);
