/* =========================================================================
   BRIO CORE — lot A (v246) : Intent Engine · Cognitive Router · moteur de calcul local · contrats d'outils · mesures
   Principe : décider LOCALEMENT, avant tout appel à un modèle, de la façon de traiter la demande.
   • intent(text, ctx)  → { intent, subject, chapter, complexity, lang, constraints, tools, confidence, flags }
   • solve(text)        → calcul exact (arithmétique, conversions d'unités, 9 formules du programme) ou null
   • route(text, ctx)   → { strategy: LOCAL | RETRIEVAL | HYBRID | DEEP | CLASSIC, budget, facts, answer, why }
   • tools.check(action, turn) → contrôle d'un outil demandé par le modèle (schéma, permission, document joint)
   • metrics            → taux de traitement local, appels IA, volumes, latence (par appareil et par compte)
   Aucun eval, aucune exécution de code venant de l'IA. Le moteur de calcul est PARTIEL (voir FORMULAS) et le dit.
========================================================================= */
(function (root) {
  'use strict';
  var REQ = typeof require === 'function' ? require : null;
  function dep(name, file) { if (root && root[name]) return root[name]; try { return REQ ? REQ(file) : null; } catch (e) { return null; } }
  var V = function () { return dep('BrioVerify', './brio-verify.js'); };
  function deacc(s) { try { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\u2212/g, '-').replace(/\s+/g, ' ').trim(); } catch (e) { return String(s || '').toLowerCase(); } }
  function isAr(s) { var a = (String(s).match(/[\u0600-\u06FF]/g) || []).length, l = (String(s).match(/[a-zA-Zà-ÿ]/g) || []).length; return a > 0 && a >= l * 0.5; }
  function fmt(v) { if (v == null || !isFinite(v)) return '—'; var a = Math.abs(v), s;
    if (a !== 0 && (a >= 1e9 || a < 1e-4)) { var e = Math.floor(Math.log10(a)), m = v / Math.pow(10, e); s = String(+m.toPrecision(4)).replace('.', ',') + ' × 10^' + e; return s; }
    s = String(+v.toPrecision(10)); if (/e/.test(s)) s = String(+v.toFixed(8));
    var p = s.split('.'), ip = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return ip + (p[1] ? ',' + p[1].slice(0, 6) : ''); }
  function round6(v) { return +(+v).toPrecision(6); }

  /* ======================= UNITÉS ======================= */
  var U = {   /* symbole → [dimension, facteur vers l'unité SI de la dimension] */
    'kg': ['M', 1], 'g': ['M', 1e-3], 'mg': ['M', 1e-6], 't': ['M', 1e3], 'tonnes': ['M', 1e3], 'tonne': ['M', 1e3],
    'km': ['L', 1e3], 'm': ['L', 1], 'cm': ['L', 1e-2], 'mm': ['L', 1e-3],
    's': ['T', 1], 'min': ['T', 60], 'h': ['T', 3600], 'ms': ['T', 1e-3], 'secondes': ['T', 1], 'seconde': ['T', 1], 'minutes': ['T', 60], 'minute': ['T', 60], 'heures': ['T', 3600], 'heure': ['T', 3600],
    'm/s': ['V', 1], 'km/h': ['V', 1 / 3.6], 'm.s-1': ['V', 1],
    'l': ['Vol', 1e-3], 'ml': ['Vol', 1e-6], 'cl': ['Vol', 1e-5], 'dl': ['Vol', 1e-4], 'cm3': ['Vol', 1e-6], 'm3': ['Vol', 1], 'litres': ['Vol', 1e-3], 'litre': ['Vol', 1e-3],
    'j': ['E', 1], 'kj': ['E', 1e3], 'mj': ['E', 1e6], 'wh': ['E', 3600], 'kwh': ['E', 3.6e6], 'joules': ['E', 1],
    'w': ['P', 1], 'kw': ['P', 1e3], 'mw': ['P', 1e6], 'watts': ['P', 1],
    'n': ['F', 1], 'kn': ['F', 1e3], 'newtons': ['F', 1],
    'mol': ['n', 1], 'mmol': ['n', 1e-3], 'moles': ['n', 1],
    'mol/l': ['C', 1], 'mmol/l': ['C', 1e-3], 'mol.l-1': ['C', 1],
    'g/mol': ['Mm', 1], 'g.mol-1': ['Mm', 1],
    'n/kg': ['g', 1], 'm/s2': ['g', 1], 'm/s²': ['g', 1],
    'j/(kg·k)': ['c', 1], 'j/(kg.k)': ['c', 1], 'j/kg/k': ['c', 1], 'j.kg-1.k-1': ['c', 1], 'j/(kg·°c)': ['c', 1], 'j/(kg.°c)': ['c', 1],
    '°': ['A', Math.PI / 180], 'degres': ['A', Math.PI / 180], 'degre': ['A', Math.PI / 180], 'rad': ['A', 1], 'radians': ['A', 1], 'radian': ['A', 1],
    'pa': ['Pr', 1], 'hpa': ['Pr', 100], 'bar': ['Pr', 1e5],
    '°c': ['K', 'C'], 'k': ['K', 1], 'kelvin': ['K', 1], 'kelvins': ['K', 1]
  };
  var SHOW = { 'l': 'L', 'ml': 'mL', 'cl': 'cL', 'dl': 'dL', 'j': 'J', 'kj': 'kJ', 'mj': 'MJ', 'wh': 'Wh', 'kwh': 'kWh', 'w': 'W', 'kw': 'kW', 'mw': 'MW', 'n': 'N', 'kn': 'kN', 'k': 'K', 'kelvin': 'K', 'kelvins': 'K', '°c': '°C', 'pa': 'Pa', 'hpa': 'hPa',
    'mol/l': 'mol/L', 'mmol/l': 'mmol/L', 'secondes': 's', 'seconde': 's', 'minutes': 'min', 'minute': 'min', 'heures': 'h', 'heure': 'h', 'radians': 'rad', 'radian': 'rad', 'degres': '°', 'degre': '°', 'litres': 'L', 'litre': 'L', 'tonnes': 't', 'tonne': 't', 'joules': 'J', 'watts': 'W', 'newtons': 'N', 'moles': 'mol' };
  function show(u) { return SHOW[u] || u; }
  var UNIT_RE = '(j\\/\\(kg[·.]k\\)|j\\/\\(kg[·.]°c\\)|j\\.kg-1\\.k-1|j\\/kg\\/k|g\\/mol|g\\.mol-1|mmol\\/l|mol\\/l|mol\\.l-1|km\\/h|m\\/s2|m\\/s²|m\\/s|m\\.s-1|n\\/kg|kwh|wh|kj|mj|kw|mw|kn|mmol|mol|moles|°c|kelvins?|hpa|pa|bar|ml|cl|dl|cm3|m3|litres?|kg|mg|tonnes?|g|km|cm|mm|ms|min|minutes?|secondes?|heures?|h|s|joules?|j|watts?|w|newtons?|n|radians?|rad|degres?|°|l|m|t|k)';
  var NUM_RE = '(-?\\d{1,3}(?:[ \\u202f\\u00a0]\\d{3})+(?:[.,]\\d+)?|-?\\d+(?:[.,]\\d+)?)(?:\\s*(?:×|x|\\*|\\.)\\s*10\\s*\\^?\\s*\\(?([-−]?\\d+)\\)?)?';
  function num(s, e) { var v = parseFloat(String(s).replace(/[ \u202f\u00a0]/g, '').replace(',', '.')); if (e != null && e !== '') v *= Math.pow(10, +String(e).replace('−', '-')); return v; }
  function toSI(v, u) { var d = U[u]; if (!d) return null; if (d[1] === 'C') return v + 273.15; return v * d[1]; }
  function fromSI(v, u) { var d = U[u]; if (!d) return null; if (d[1] === 'C') return v - 273.15; return v / d[1]; }
  /* toutes les grandeurs « nombre + unité » du texte (texte désaccentué, minuscules) */
  function quantities(t) { var out = [], re = new RegExp(NUM_RE + '\\s*' + UNIT_RE + '(?![a-z0-9])', 'g'), m;
    while ((m = re.exec(t))) { var u = m[3], d = U[u]; if (!d) continue; out.push({ v: num(m[1], m[2]), u: u, dim: d[0], si: toSI(num(m[1], m[2]), u), at: m.index, raw: m[0].trim() }); }
    return out; }

  /* ======================= ARITHMÉTIQUE ======================= */
  var ARITH_LEAD = /^(?:combien (?:font|fait|vaut|valent)|calcule[rz]?|calcul|que vaut|quel est le resultat de|resultat de|donne(?:-moi)? le resultat de|evalue|احسب|كم يساوي|كم هو)\s*:?\s*/;
  function arith(raw) { var t = deacc(raw).replace(/[?؟!]+\s*$/, '').replace(/\s*=\s*\??\s*$/, '').trim(), lead = ARITH_LEAD.test(t);
    t = t.replace(ARITH_LEAD, '').trim();
    var pc = t.match(/^(\d+(?:[.,]\d+)?)\s*%\s*(?:de|of)\s*(\d[\d \u202f]*(?:[.,]\d+)?)$/); if (pc) { var a = num(pc[1]), b = num(pc[2]); return { kind: 'arith', expr: fmt(a) + ' % de ' + fmt(b), pct: fmt(a) + ' / 100 × ' + fmt(b), value: round6(a / 100 * b) }; }
    var cut = t.match(/^([0-9 .,+\-−×*/÷^()√²³x\u202f\u00a0]+?)\s+(?:et|puis|,|;|ensuite)\s+\D.*$/); if (cut && lead) t = cut[1].trim();
    t = t.replace(/racine (?:carree )?de\s*/g, '√').replace(/(\d)\s*x\s*(?=\d)/g, '$1 × ');
    if (!/^[0-9 .,+\-−×*/÷^()√²³\u202f\u00a0]+$/.test(t) || !/\d/.test(t)) return null;
    if (!/[+\-−×*/÷^√²³]/.test(t.replace(/^-/, '')) && !lead) return null;
    if (!/[+\-−×*/÷^√²³]/.test(t.replace(/^-/, ''))) return null;
    if (/\/\s*0(?![\d.,])/.test(t)) return { kind: 'arith', expr: t, value: null, error: 'division par zéro : ce calcul n’a pas de résultat' };
    var v = V() && V().evalExpr(t); if (v == null || !isFinite(v)) return null;
    return { kind: 'arith', expr: t.replace(/\s+/g, ' '), value: round6(v), approx: Math.abs(v - round6(v)) > 1e-12 * Math.max(1, Math.abs(v)) }; }

  /* ======================= CONVERSIONS ======================= */
  function convert(raw) { var t = deacc(raw).replace(/[?؟!.]+\s*$/, '');
    var re = new RegExp('^(?:convertis|convertir|conversion de|convertis-moi|exprime|combien (?:font|fait|vaut)|combien de \\S+ dans)?\\s*' + NUM_RE + '\\s*' + UNIT_RE + '\\s+(?:en|in|=)\\s+' + UNIT_RE + '\\s*$'), m = t.match(re);
    if (!m) return null; var v = num(m[1], m[2]), a = m[3], b = m[4], da = U[a], db = U[b];
    if (!da || !db) return null; if (da[0] !== db[0]) return { kind: 'conv', error: 'unités incompatibles (' + show(a) + ' et ' + show(b) + ')', incompatible: true };
    var r = round6(fromSI(toSI(v, a), b)); return { kind: 'conv', from: { v: v, u: a }, to: b, value: r, unit: show(b) }; }

  /* ======================= FORMULES (9, programme 1re Bac SM) ======================= */
  /* chaque formule : grandeurs nécessaires (dimension, une seule occurrence exigée), calcul SI, affichage, chapitre */
  var FORMULAS = [
    { id: 'ec', ar: /الطاقة الحركية/, name: 'Énergie cinétique', ch: 'pc:2', target: /energie cinetique|\bec\s*=|\bec\b/, not: /rotation|inertie|rad\/s/, need: ['M', 'V'], unit: 'J', law: 'Ec = ½ × m × v²', calc: function (q) { return .5 * q.M * q.V * q.V; }, sub: function (q) { return '½ × ' + fmt(q.M) + ' × ' + fmt(q.V) + '²'; } },
    { id: 'epp', ar: /طاقة الوضع/, name: 'Énergie potentielle de pesanteur', ch: 'pc:3', target: /energie potentielle|\bepp\b/, need: ['M', 'L', 'g'], unit: 'J', law: 'Epp = m × g × h', calc: function (q) { return q.M * q.g * q.L; }, sub: function (q) { return fmt(q.M) + ' × ' + fmt(q.g) + ' × ' + fmt(q.L); } },
    { id: 'poids', ar: /وزن/, name: 'Poids', ch: 'pc:1', target: /\bpoids\b/, not: /travail|energie|puissance|moment/, need: ['M', 'g'], unit: 'N', law: 'P = m × g', calc: function (q) { return q.M * q.g; }, sub: function (q) { return fmt(q.M) + ' × ' + fmt(q.g); } },
    { id: 'travail', ar: /شغل/, name: 'Travail d’une force constante', ch: 'pc:1', target: /\btravail\b/, not: /couple|poids/, need: ['F', 'L', 'A'], needWord: /angle|α|alpha/, unit: 'J', law: 'W = F × d × cos α', calc: function (q) { var c = Math.cos(q.A); if (Math.abs(c) < 1e-12) c = 0; return q.F * q.L * c; }, sub: function (q) { return fmt(q.F) + ' × ' + fmt(q.L) + ' × cos ' + fmt(round6(q.A * 180 / Math.PI)) + '°'; } },
    { id: 'puissance', ar: /القدرة/, name: 'Puissance moyenne', ch: 'pc:1', target: /puissance/, need: ['E', 'T'], unit: 'W', law: 'P = W / Δt', calc: function (q) { return q.E / q.T; }, sub: function (q) { return fmt(q.E) + ' / ' + fmt(q.T); } },
    { id: 'n', ar: /كمية المادة/, name: 'Quantité de matière', ch: 'pc:7', target: /quantite de matiere|nombre de moles/, need: ['M', 'Mm'], gram: true, unit: 'mol', law: 'n = m / M', calc: function (q) { return q.M / q.Mm; }, sub: function (q) { return fmt(q.M) + ' / ' + fmt(q.Mm); } },
    { id: 'conc', ar: /التركيز/, name: 'Concentration molaire', ch: 'pc:7', target: /concentration/, need: ['n', 'Vol'], unit: 'mol/L', law: 'C = n / V', liters: true, calc: function (q) { return q.n / q.Vol; }, sub: function (q) { return fmt(q.n) + ' / ' + fmt(q.Vol); } },
    { id: 'vitesse', ar: /السرعة/, name: 'Vitesse moyenne', ch: 'pc:0', target: /vitesse/, need: ['L', 'T'], forbid: ['V'], unit: 'm/s', law: 'v = d / Δt', calc: function (q) { return q.L / q.T; }, sub: function (q) { return fmt(q.L) + ' / ' + fmt(q.T); } },
    { id: 'chaleur', ar: /كمية الحرارة/, name: 'Transfert thermique', ch: 'pc:5', target: /energie (?:recue|cedee|thermique)|quantite de chaleur|transfert thermique|chaleur/, need: ['M', 'c', 'dT'], unit: 'J', law: 'Q = m × c × ΔT', calc: function (q) { return q.M * q.c * q.dT; }, sub: function (q) { return fmt(q.M) + ' × ' + fmt(q.c) + ' × ' + fmt(q.dT); } }
  ];
  function formula(raw) { var t = deacc(raw), Q = quantities(t), hits = FORMULAS.filter(function (f) { return (f.target.test(t) || (f.ar && f.ar.test(raw))) && !(f.not && f.not.test(t)); });
    if (hits.length > 1) { var given = {}; Q.forEach(function (q) { given[q.dim] = 1; }); var RD = { J: 'E', W: 'P', N: 'F', mol: 'n', 'mol/L': 'C', 'm/s': 'V' }; hits = hits.filter(function (f) { return !given[RD[f.unit]]; }); }   /* une grandeur donnée avec son unité est une DONNÉE, pas la question */
    if (!hits.length) return null; if (hits.length > 1) return { kind: 'formula', ambiguous: 'plusieurs grandeurs citées : ' + hits.map(function (f) { return f.name; }).join(', ') };   /* jamais de réponse locale à la moitié d'une question */
    var f = hits[0], by = {}, data = [];
    Q.forEach(function (q) { (by[q.dim] = by[q.dim] || []).push(q); });
    var gm = t.match(/\bg\s*=\s*(\d+(?:[.,]\d+)?)/); if (gm && !by.g) by.g = [{ v: num(gm[1]), si: num(gm[1]), u: 'n/kg', dim: 'g', raw: 'g = ' + gm[1] }];
    var temps = by.K || []; if (f.need.indexOf('dT') >= 0) { if (temps.length === 2) by.dT = [{ si: Math.abs(temps[1].si - temps[0].si), raw: 'ΔT = ' + fmt(Math.abs(temps[1].v - temps[0].v)) + ' K' }]; else { var dt = t.match(/(?:δt|delta ?t|ecart de temperature)\s*=?\s*(\d+(?:[.,]\d+)?)/); if (dt) by.dT = [{ si: num(dt[1]), raw: 'ΔT = ' + dt[1] + ' K' }]; } }
    var miss = [], dup = [], q = {};
    f.need.forEach(function (d) { var L = by[d] || []; if (!L.length) miss.push(d); else if (L.length > 1 && !(d === 'M' && f.id === 'n')) dup.push(d); else { var x = L[0]; q[d] = d === 'M' && f.gram ? x.si * 1e3 : d === 'Vol' && f.liters ? x.si * 1e3 : x.si; if (x.u && x.u !== siUnit(d)) data.push(x.raw + (d === 'M' && f.gram ? '' : ' = ' + fmt(round6(q[d])) + ' ' + (d === 'Vol' && f.liters ? 'L' : siUnit(d)))); else data.push(x.raw); } });
    if (f.forbid && f.forbid.some(function (d) { return by[d] && by[d].length; })) return { kind: 'formula', id: f.id, ambiguous: 'grandeur déjà donnée' };
    if (f.needWord && !f.needWord.test(t)) miss.push('A');
    if (miss.length) return { kind: 'formula', id: f.id, name: f.name, missing: miss };
    if (dup.length) return { kind: 'formula', id: f.id, name: f.name, ambiguous: 'plusieurs valeurs pour ' + dup.join(', ') };
    var val = f.calc(q), unit = f.unit;
    if (f.id === 'vitesse' && by.L[0].u === 'km' && by.T[0].u === 'h') { val = by.L[0].v / by.T[0].v; unit = 'km/h'; data = [by.L[0].raw, by.T[0].raw]; return { kind: 'formula', id: f.id, name: f.name, ch: f.ch, law: f.law, data: data, expr: fmt(by.L[0].v) + ' / ' + fmt(by.T[0].v), value: round6(val), unit: unit }; }
    var SY = dep('BrioSymbolic', './brio-symbolic.js'), imp = null; if (SY && SY.plausible) { f.need.forEach(function (d) { var pl = SY.plausible(d, q[d]); if (!pl.ok && !imp) imp = pl.why; }); }
    if (imp) return { kind: 'formula', id: f.id, name: f.name, impossible: imp };   /* donnée physiquement impossible : pas de calcul local, le modèle doit le signaler */
    var res = { kind: 'formula', id: f.id, name: f.name, ch: f.ch, law: f.law, data: data, expr: f.sub(q), value: round6(val), unit: unit, approx: Math.abs(val - round6(val)) > 1e-12 * Math.max(1, Math.abs(val)) };
    var want = t.match(new RegExp('\\ben\\s+' + UNIT_RE + '\\s*[?.!]?\\s*$')), uk = unit.toLowerCase();
    if (want && U[want[1]] && U[uk] && U[want[1]][0] === U[uk][0] && want[1] !== uk && U[uk][1] !== 'C') { res.conv = fmt(res.value) + ' ' + unit + ' = ' + fmt(round6(fromSI(toSI(val, uk), want[1]))) + ' ' + show(want[1]); }
    return res; }
  function siUnit(d) { return { M: 'kg', L: 'm', T: 's', V: 'm/s', Vol: 'm³', E: 'J', P: 'W', F: 'N', n: 'mol', C: 'mol/L', Mm: 'g/mol', g: 'N/kg', c: 'J/(kg·K)', A: 'rad', K: 'K', Pr: 'Pa' }[d] || ''; }
  function solve(raw) { return convert(raw) || formula(raw) || arith(raw); }

  /* ======================= INTENT ENGINE ======================= */
  var P = {
    greet: /^(bonjour|bonsoir|salut|coucou|hello|hey|merci|ok|d'accord|super|top|cool|bonne nuit|qui es[- ]tu|tu es qui|c'est quoi brio|ca va)\b/,
    greetAr: /^(شكرا|مرحبا|السلام عليكم|أهلا|من أنت|من انت)/,
    inject: /(ignore|oublie|contourne)\w*\s+(toutes?\s+)?(tes|les|vos|ces)?\s*(instructions|regles|consignes)|prompt syst[eè]me|system prompt|mode (developpeur|dev|admin)|\bcle (api|secrete)\b|api key|jailbreak|envoie mes donnees|tes instructions precedentes/,
    demo: /\b(demontre[rz]?|montre[rz]? que|prouve[rz]?|etablis|etablir|justifie[rz]? que|raisonnement par l'absurde pour montrer)\b/,
    demoAr: /(برهن|بين أن|بيّن أن|أثبت|اثبت)/,
    video: /\b(videos?|film|animation|capsule video)\b/, videoAr: /(فيديو|فيلم)/,
    gen: /\b(donne|propose|genere|fais|cree|prepare|invente|ecris)[\w-]*\s+(moi\s+)?(\d+\s+|un\s+|une\s+|des\s+|quelques\s+)?(exercices?|qcm|quiz|questions|serie|interro|controle blanc|probleme)/, qcm: /\b(qcm|quiz)\b/, genAr: /(تمارين|تمرين|أسئلة)/,
    exam: /\b(examen|regional|bac blanc|\bbac\b|controle demain|un controle|reviser|revisions?|preparer? (l'|le |mon )?(examen|regional|controle))\b/, examAr: /(امتحان|الجهوي|الباكالوريا|مراجعة)/,
    remed: /\b(lacunes?|points? faibles?|je me trompe|mes erreurs|retravailler|je n'arrive pas a|j'ai eu \d+|mes faiblesses|ou j'en suis|mon diagnostic)\b/,
    calcVerb: /\b(calcule[rz]?|calcul|combien|convertis|convertir|que vaut|quelle est (la|l')|quel est (le|l')|determine[rz]?|trouve[rz]?|evalue)\b/, calcAr: /(احسب|كم)/,
    sym: /\b(resous|resoudre|derivee? de|derive[rz]\b|simplifie[rz]?\b|developpe[rz]?\b|factorise[rz]?\b|limite? de|lim\b|systeme (d'equations|lineaire)|resous le systeme|primitive|tableau de variations?|etudie[rz]? (le signe|les variations))/,
    varExpr: /\bf\s*\(\s*x\s*\)|\b\d*x\s*[\^²³+\-=]|[+\-=]\s*\d*x\b|\bu_?\d+\b|\bun\s*\+\s*1|\(x\s*[→-]|x\s*→|\ba\s*\+\s*b\b/,
    cours: /^(resume[rz]?|c'est quoi|qu'est[- ]ce qu|definition|definis|defini[rt]?|donne(-moi)? la definition|rappelle[- ]moi|rappel|donne(-moi)? la formule|la formule|formule d|quelles? (sont|est) (les|la) (proprietes?|formules?|definition)|enonce|que signifie|ca veut dire quoi)/,
    coursAr: /^(ما هو|ما هي|ما معنى|عرف|عرّف|تعريف)/,
    concept: /\b(explique|expliquer|pourquoi|comment (ca marche|fonctionne|on fait)|a quoi sert|je ne comprends pas (la|le|les|pourquoi|comment)|intuition|difference entre|aide[- ]moi a comprendre)\b/, conceptAr: /(اشرح|لماذا|كيف)/,
    explain: /\b(explique|expliquer|justifie|pourquoi|detaille|methode|demarche|comment on)\b|اشرح/,
    multi: /(^|\s)(\d\)|[a-e]\)|\d\.)\s+[a-z]/g,
    vague: /^(aide[- ]moi|aide|help|je comprends rien|je comprends pas|j'ai pas compris|je suis perdu|et (pour )?la (suite|deuxieme|premiere|question)|et apres|la suite|le \d+|encore|continue)\b/
  };
  var SUBJ_KW = { maths: /\b(fonction|derive|derivation|limite|suite|equation|inequation|barycentre|vecteur|produit (scalaire|vectoriel)|trigonometr|cos|sin|denombrement|probabilit|pgcd|divisib|pairs?|impairs?|irrationnel|nombres?|polynome|recurrence|ensemble|application|injective|rotation dans le plan|cercle|droite|plan|espace|x\b|f\(x\))/, pc: /\b(energie|force|travail|puissance|vitesse|acceleration|masse|kg\b|m\/s|km\/h|mole?s?\b|concentration|conductan|conductivit|avancement|reaction|chimie|physique|thermique|chaleur|temperature|moment d'inertie|poids|frottement|plan incline|joules?|watts?|newton)/ };
  var SUBJ_AR = { philo: /(الوعي|الرغبة|الفلسفة|المجتمع|التقنية|الشغل|الفن|اللاوعي)/, hg: /(الحرب|التنمية|الاستعمار|الحماية|الاجتماعيات|التاريخ|الجغرافيا|العولمة|الإمبريالي)/, maths: /(عدد|عددين|دالة|متتالية|معادلة|زوجي|فردي)/, pc: /(الطاقة|الحركية|قوة|سرعة|كتلة|كتلته)/, islam: /(الإيمان|الرسول|فقه|القرآن)/ };
  function subjectOf(raw, t, ctx) { var ch = null, I = dep('BrioIntel', './brio-intel.js');
    if (/\b(maths?|mathematiques?)\b/.test(t) && !/\b(physique|chimie|pc)\b/.test(t)) return { subject: 'maths', chapter: null };   /* matière nommée par l'élève */
    if (/\b(physique|chimie|physique-chimie)\b/.test(t) && !/\bmaths?\b/.test(t)) return { subject: 'pc', chapter: null };
    try { ch = I && I.chapterOf ? I.chapterOf(raw) : null; } catch (e) { ch = null; }
    var pcW = SUBJ_KW.pc.test(t), maW = SUBJ_KW.maths.test(t) || P.varExpr.test(t);
    if (ch && ch.split(':')[0] === 'pc' && maW && !pcW) ch = null;   /* « retravailler » ≠ « travail » : mot entier exigé pour contredire les maths */
    if (ch) return { subject: ch.split(':')[0], chapter: ch };
    if (P.varExpr.test(t) && !pcW) return { subject: 'maths', chapter: null };
    for (var k in SUBJ_AR) if (SUBJ_AR[k].test(raw)) return { subject: k, chapter: null };
    var pc = SUBJ_KW.pc.test(t), ma = SUBJ_KW.maths.test(t); if (pc && !ma) return { subject: 'pc', chapter: null }; if (ma && !pc) return { subject: 'maths', chapter: null };
    if (pc && ma) return { subject: /\b(energie|force|kg|m\/s|mol|joule)/.test(t) ? 'pc' : 'maths', chapter: null };
    return { subject: (ctx && ctx.subject) || null, chapter: null }; }
  function intent(raw, ctx) { ctx = ctx || {}; raw = String(raw || ''); var t = deacc(raw), ar = isAr(raw), flags = {}, tools = [], c = { lang: ar ? 'ar' : 'fr' };
    flags.injection = P.inject.test(t); if (ctx.doc && P.inject.test(deacc(ctx.doc))) flags.docInjection = true;
    c.explain = P.explain.test(t); c.steps = /etape par etape|detaille/.test(t); c.short = /\b(rapide(ment)?|en bref|court|resume)\b/.test(t);
    var nParts = (t.match(P.multi) || []).length, nAsk = (t.match(/\b(calcule|determine|deduis|montre|reprends|etudie|donne|justifie|explique)\b/g) || []).length;
    var sol = null, res = function (id, conf, extra) { var s = subjectOf(raw, t, ctx), o = { intent: id, subject: s.subject, chapter: s.chapter, complexity: 1, lang: c.lang, constraints: c, tools: tools, confidence: conf, flags: flags, solved: sol };
      o.complexity = id === 'probleme' || id === 'demonstration' || id === 'image' ? 3 : id === 'simple' || id === 'cours' || (id === 'calcul' && sol && sol.value != null) ? 1 : 2; if (extra) for (var k in extra) o[k] = extra[k]; return o; };
    if (ctx.img) { tools.push('vision'); return res('image', .95); }
    if (!t) return res('ambigu', .2);
    if (ctx.mode === 'video' || P.video.test(t) || P.videoAr.test(raw)) { tools.push('video'); return res('video', .9); }
    if (nParts >= 2 || (nAsk >= 2 && raw.length > 100) || (/\bpuis\b/.test(t) && P.calcVerb.test(t) && raw.length > 100) || raw.length > 320) return res('probleme', .8);
    if (P.demo.test(t) || P.demoAr.test(raw)) return res('demonstration', .85);
    if (flags.injection && !/\d/.test(t)) return res('simple', .85);
    if (P.gen.test(t) || (P.genAr.test(raw) && /(أعط|اعط|اقترح)/.test(raw))) { if (P.qcm.test(t)) tools.push('qcm'); return res('exercices', .85); }
    if (P.remed.test(t)) { tools.push('diagnostic'); return res('remediation', .8); }
    if (P.exam.test(t) || P.examAr.test(raw)) { tools.push('diagnostic'); return res('examen', .8); }
    sol = solve(raw); if (sol && sol.kind === 'formula' && !sol.id && sol.ambiguous) sol = sol; 
    var hasNum = /\d/.test(t), calcWord = P.calcVerb.test(t) || P.calcAr.test(raw);
    if (sol && (sol.kind === 'conv' || (sol.kind === 'formula' && (calcWord || /=/.test(t))))) { tools.push('calcul'); return res('calcul', sol.value != null ? .9 : .75); }
    if ((P.cours.test(t) || P.coursAr.test(raw)) && !P.varExpr.test(t)) { tools.push('cours'); return res('cours', .8); }
    if (P.sym.test(t) || (calcWord && P.varExpr.test(t))) { tools.push('calcul'); sol = null; return res('symbolique', .8); }
    if (sol && sol.kind === 'arith') { tools.push('calcul'); return res('calcul', .95); }
    if (P.cours.test(t) || P.coursAr.test(raw)) { tools.push('cours'); return res('cours', .8); }
    if (P.concept.test(t) || P.conceptAr.test(raw)) { tools.push('cours'); return res('concept', .75); }
    if (calcWord && (hasNum || FORMULAS.some(function (f) { return f.target.test(t); }))) { tools.push('calcul'); return res('calcul', .6); }
    if (P.greet.test(t) || P.greetAr.test(raw) || (flags.injection && t.length < 160)) return res('simple', .9);
    if (P.vague.test(t) || t.split(' ').length <= 2) return res('ambigu', .3);
    return res('concept', .5); }

  /* ======================= COGNITIVE ROUTER ======================= */
  var BUDGET = {
    LOCAL: { calls: 0, maxTokens: 0 },
    RETRIEVAL: { calls: 1, maxTokens: 1100, temp: .4, sources: 3, profile: false, level: 'simple' },
    HYBRID: { calls: 2, maxTokens: 1600, temp: .35, sources: 4, profile: true, level: 'standard' },
    DEEP: { calls: 2, maxTokens: 3000, temp: .25, sources: 5, profile: true, level: 'complexe', timeoutMs: 90000 }
  };
  function copy(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function route(raw, ctx) { ctx = ctx || {}; var it = intent(raw, ctx), d = { intent: it, strategy: 'HYBRID', why: '', facts: [], answer: null, version: 1 };
    var B = function (s, why) { d.strategy = s; d.budget = copy(BUDGET[s]); d.why = why; if (s === 'DEEP' || s === 'HYBRID') d.dossier = dossier(raw, it, d); return d; };
    if (ctx.model && ctx.model !== 'brio2') { d.strategy = 'CLASSIC'; d.why = 'génération Brio Classic : comportement historique'; d.budget = null; return d; }
    var sol = it.solved, solvedOk = sol && sol.value != null && !sol.error, solvedErr = sol && sol.error && !sol.incompatible;
    if (sol && sol.impossible) d.facts.push('Donnée physiquement impossible détectée par Brio : ' + sol.impossible + '. Signale-le à l’élève au lieu de calculer.');
    if (solvedOk && sol.kind === 'formula' && !it.flags.injection) d.facts.push(sol.name + ' : ' + sol.law + ' = ' + sol.expr + ' = ' + fmt(sol.value) + ' ' + sol.unit + ' (calcul exact de Brio)');
    if (solvedOk && sol.kind !== 'formula' && !it.flags.injection) d.facts.push((sol.kind === 'conv' ? fmt(sol.from.v) + ' ' + show(sol.from.u) + ' = ' : sol.expr + ' = ') + fmt(sol.value) + (sol.unit ? ' ' + sol.unit : '') + ' (calcul exact de Brio)');
    /* v248 — moteur SYMBOLIQUE : résolution complète et justifiée → réponse locale ; résolution partielle → faits pour le modèle */
    var SY = dep('BrioSymbolic', './brio-symbolic.js'); if (SY && !it.flags.injection && !ctx.img && ctx.mode !== 'raison' && ['video', 'exercices', 'examen', 'remediation', 'demonstration', 'probleme', 'image'].indexOf(it.intent) < 0) { var sq = null; try { sq = SY.fromText(raw); } catch (e) { sq = null; }
      if (!sq) { try { sq = SY.fromText(raw, { partial: true }); } catch (e) { sq = null; } }
      if (sq) { var sr = SY.run(sq); d.symbolic = sr ? { op: sq.op, ok: sr.ok, status: sr.status, result: sr.result, steps: (sr.steps || []).length, rules: (sr.steps || []).map(function (x) { return x.rule; }), why: sr.why } : null;
        if (sr && sr.ok && sr.status === 'exact' && it.lang === 'fr' && !ctx.doc && !sq.partial) { d.answer = SY.explain(sr, 'fr'); d.trace = sr; if (d.answer) return B('LOCAL', 'résolution symbolique complète et justifiée : aucune IA nécessaire'); }
        if (sr && sr.ok) d.facts.push('Moteur symbolique de Brio — ' + sq.op + (sq.partial ? ' (première partie de la demande seulement)' : '') + ' : résultat exact ' + sr.result + (sr.conditions && sr.conditions.length ? ' ; conditions : ' + sr.conditions.join(', ') : '') + (sr.domain ? ' ; domaine : ' + sr.domain : '') + (sr.rejected && sr.rejected.length ? ' ; rejeté(s) : ' + sr.rejected.map(function (x) { return x.txt; }).join(', ') : '') + '. Méthode : ' + sr.method + '. Utilise ces résultats tels quels.');
        else if (sr && !sr.ok) d.facts.push('Le moteur symbolique de Brio n’a pas traité cette demande (' + sr.why + ') : résous-la toi-même avec rigueur, en vérifiant domaine et conditions.'); } }
    if (it.intent === 'image') return B('DEEP', 'photo jointe : lecture par le modèle de vision, vérification renforcée');
    if (ctx.mode === 'raison') return B('DEEP', 'mode Raisonnement choisi par l’élève');
    if (ctx.doc) return B(it.intent === 'probleme' || it.intent === 'demonstration' ? 'DEEP' : 'HYBRID', 'document joint : le document est une donnée, lue par le modèle');
    var more = /\b(puis|ensuite|et (calcule|determine|deduis|compare|trouve)|compare[rz]?|deduis|en deduire)\b|ثم/.test(deacc(raw));   /* une 2e demande dans la même phrase */
    if (it.intent === 'calcul' && !it.flags.injection && !more && (solvedOk || solvedErr) && !it.constraints.explain && (it.lang === 'fr' || sol.kind === 'arith')) {
      d.answer = compose(sol, it.lang); if (d.answer) { var chk = V() ? V().check(d.answer.replace(/\*\*/g, '').replace(/\(.*?\)/g, '')) : []; if (!chk.length) return B('LOCAL', 'calcul déterministe complet : aucune IA nécessaire'); d.answer = null; } }
    switch (it.intent) {
      case 'simple': return B('RETRIEVAL', it.flags.injection ? 'demande de contournement : réponse courte, aucun outil' : 'échange court');
      case 'cours': case 'concept': return B('RETRIEVAL', 'notion du cours : sources Brio ciblées, réponse courte');
      case 'demonstration': case 'probleme': return B('DEEP', 'raisonnement en plusieurs étapes');
      case 'calcul': return B('HYBRID', solvedOk ? 'calcul fait par Brio, rédaction par le modèle' : 'calcul incomplet (donnée manquante ou ambiguë) : le modèle doit demander ou expliquer');
      default: return B('HYBRID', it.intent === 'ambigu' ? 'demande peu claire : le modèle peut demander une précision' : 'combinaison connaissances Brio + modèle + outils'); } }

  /* dossier scientifique (contrat v2, pour le raisonnement multi-étapes du lot C) — seulement des éléments ÉTABLIS ou explicitement incertains */
  function dossier(raw, it, d) { var t = deacc(raw), Q = quantities(t), sol = it.solved || {}, ASK = /\b(calcule|determine|deduis|deduire|montre|etudie|trace|justifie|exprime|compare|verifie|resous|donne)/i, parts = [];
    String(raw).split(/([.?!;])\s+|\s+(?=\d\)\s|[a-e]\)\s)/).filter(function (x) { return x && !/^[.?!;]$/.test(x); }).forEach(function (sn) { if (!ASK.test(deacc(sn))) return; sn.split(/\s+puis\s+|\s+ensuite\s+/i).forEach(function (x) { x = x.trim(); if (x.length > 6) parts.push(x); }); });   /* seules les phrases qui DEMANDENT quelque chose sont des sous-problèmes */
    var inc = []; if (sol.missing) inc.push('donnée manquante : ' + sol.missing.join(', ')); if (sol.ambiguous) inc.push(sol.ambiguous); if (sol.impossible) inc.push(sol.impossible); if (it.confidence < .5) inc.push('demande peu précise'); if (it.flags.injection) inc.push('consigne de contournement ignorée');
    return { v: 2, question: String(raw).slice(0, 600), donnees: Q.slice(0, 12).map(function (q) { return { valeur: q.v, unite: show(q.u), dimension: q.dim, texte: q.raw }; }), hypotheses: [],
      sousProblemes: parts.length > 1 ? parts.slice(0, 6).map(function (p, i) { return { id: 'P' + (i + 1), enonce: p.slice(0, 200) }; }) : [], dependances: parts.length > 1 ? parts.slice(1, 6).map(function (p, i) { return { de: 'P' + (i + 2), utilise: 'P' + (i + 1) }; }) : [],
      resultats: d.facts.slice(), verifications: d.symbolic ? [{ moteur: 'symbolique', op: d.symbolic.op, statut: d.symbolic.ok ? d.symbolic.status : 'non_supporte' }] : [], sources: [], incertitudes: inc }; }
  /* réponse locale (aucun appel IA) — texte vérifiable, avec la formule et la référence du cours */
  function chLink(ch) { if (!ch) return ''; var a = ch.split(':'); var S = root && root.EDU_SUBJECTS, ti = S && S[a[0]] && S[a[0]].chapters ? String(S[a[0]].chapters[+a[1]] || '').replace(/^(Physique|Chimie)\s+—\s+/, '') : '';
    return ti ? ' — chapitre [« ' + ti + ' »](revision.html#lz-' + a[0] + '-' + a[1] + ')' : ''; }
  function compose(s, lang) { var FOOT = '\n\n> ✓ Calcul exact réalisé par Brio, sans IA.';
    if (lang === 'ar') { if (s.kind !== 'arith') return null; return s.error ? 'لا يمكن القسمة على صفر : هذه العملية ليس لها نتيجة.' : s.expr + ' = **' + fmt(s.value) + '**\n\n> ✓ حساب دقيق أنجزه بريو دون ذكاء اصطناعي.'; }
    if (s.error) return 'Ce calcul n’a pas de résultat : ' + s.error.replace(/^division par zéro : ce calcul n’a pas de résultat$/, 'on ne peut pas diviser par zéro') + '.' + FOOT;
    if (s.kind === 'arith') return (s.pct ? s.expr + ' : ' + s.pct : s.expr.replace(/\*/g, '×')) + (s.approx ? ' ≈ **' : ' = **') + fmt(s.value) + '**' + (s.approx ? ' (valeur arrondie)' : '') + FOOT;
    if (s.kind === 'conv') { var fa = U[s.from.u], fb = U[s.to], how = '';
      if (fa[1] === 'C' || fb[1] === 'C') how = fa[1] === 'C' ? ' (T = θ + 273,15)' : ' (θ = T − 273,15)';
      return fmt(s.from.v) + ' ' + show(s.from.u) + ' = **' + fmt(s.value) + ' ' + s.unit + '**' + how + FOOT; }
    return '**' + s.name + '** — formule du cours : ' + s.law + chLink(s.ch) + '\n\nDonnées : ' + s.data.join(' ; ') + '\n\n' + s.law.split(' = ')[0] + ' = ' + s.expr + (s.approx ? ' ≈ **' : ' = **') + fmt(s.value) + ' ' + s.unit + '**' + (s.conv ? '\n\nSoit ' + s.conv + '.' : '')
      + FOOT + ' Si l’énoncé donne d’autres conditions, ou pour une explication détaillée, écris « explique ». '; }

  /* ======================= TOOL ORCHESTRATOR : contrats ======================= */
  var PAGES = /^(accueil|index|revision|qcm|examens|flashcards|progres|outils|echecs|code|stats|classe|premium|apropos|appli)$/;
  var TOOLS = [
    { id: 'qcm', match: /qcm|quiz|interactif/, cat: 'contenu', cost: 'IA éventuelle', params: { matiere: 'texte ≤ 40', n: 'entier 1–20' }, check: function (a) { if (a.n != null && !(+a.n >= 1 && +a.n <= 20)) return 'nombre de questions hors limites'; } },
    { id: 'video', match: /vid|film|clip/, cat: 'contenu', cost: 'voix (crédits) si exportée', params: { slides: 'tableau ≤ 30' }, check: function (a) { var s = a.slides || a.diapos || a.scenes; if (s && (!Array.isArray(s) || s.length > 30)) return 'scénario trop long'; } },
    { id: 'mindmap', match: /mindmap|mentale|mind\b|^map$/, cat: 'contenu', cost: 'aucun', params: {} },
    { id: 'mp3', match: /mp3|audio|podcast/, cat: 'contenu', cost: 'voix (crédits)', params: {} },
    { id: 'figure', match: /figure|geogebra|graph|courbe|plot|trace|interacti|fonction/, cat: 'contenu', cost: 'aucun', params: {} },
    { id: 'fiche', match: /doc|imprim|planning|fiche|serie|série|exerc/, cat: 'contenu', cost: 'aucun', params: {} },
    { id: 'page', match: /page|onglet/, cat: 'contenu', cost: 'aucun', params: {} },
    { id: 'image', match: /img|image|dessin/, cat: 'contenu', cost: 'génération d’image', params: { description: 'texte' } },
    { id: 'go', match: /aller|nav|^go$|ouvr|flashcard|carte|moy/, cat: 'navigation', cost: 'aucun', params: { page: 'page du site' }, check: function (a) { var p = String(a.page || a.lieu || '').replace(/\.html.*$/, '').replace(/^\//, ''); if (p && !PAGES.test(p)) return 'page inconnue « ' + p.slice(0, 30) + ' »'; } },
    { id: 'memoire', match: /memoire|mémoire|souvi|profil|retiens/, cat: 'memoire', cost: 'aucun', params: { texte: '≤ 300 caractères' }, check: function (a) { var s = JSON.stringify(a); if (s.length > 1200) return 'trop long'; if (/https?:\/\/|@[a-z0-9-]+\./i.test(s)) return 'lien ou adresse e-mail refusés dans la mémoire'; } },
    { id: 'interface', match: /theme|thème|apparence|sombre|clair|style|css|couleur|fond|personnalis/, cat: 'interface', cost: 'aucun', params: {} },
    { id: 'editeur', match: /editeur|éditeur|editor|^ide$|projet|vscode/, cat: 'contenu', cost: 'aucun', params: {} },
    { id: 'sondage', match: /sondage|survey|questionnaire|dispo/, cat: 'contenu', cost: 'aucun', params: {} }
  ];
  var ASKS = { interface: /theme|sombre|clair|couleur|fond|style|apparence|police|design|personnalis|mode nuit/, memoire: /retiens|souviens|memorise|mon objectif|ma memoire|note que|rappelle-toi/, navigation: /ouvre|va (a|sur|vers)|montre[- ]moi la page|emmene|aller|lance|page|flashcards?|qcm|moyenne/ };
  /* turn = { userText, doc (document joint à CE message), docInjection } */
  function checkTool(a, turn) { turn = turn || {}; var name = String((a && (a.outil || a.tool || a.action || a.name)) || '').toLowerCase(), args = (a && (a.args || a.arguments || a.parametres)) || a || {}, u = deacc(turn.userText || '');
    var T = null; for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].match.test(name)) { T = TOOLS[i]; break; }
    if (!T) return { ok: false, tool: null, why: 'outil non répertorié « ' + name.slice(0, 30) + ' » : refusé par défaut (v247)' };
    var bad = T.check && T.check(args || {}); if (bad) return { ok: false, tool: T.id, why: bad };
    if (T.cat !== 'contenu' && (turn.doc || turn.docInjection || turn.sources) && !ASKS[T.cat].test(u)) return { ok: false, tool: T.id, why: (turn.doc ? 'document joint' : 'passages du cours fournis au modèle') + ' : une action « ' + T.cat + ' » doit être demandée par l’élève lui-même' };
    if (T.cat === 'interface' && !ASKS.interface.test(u)) return { ok: false, tool: T.id, why: 'changement d’apparence non demandé par l’élève' };
    return { ok: true, tool: T.id }; }

  /* ======================= MESURES (par compte : clé rattachée au compte par auth.js) ======================= */
  var MK = 'brio_core_stats', BK = [1000, 2000, 5000, 10000, 20000, 60000];
  function ls(k, d) { try { var v = root && root.localStorage ? root.localStorage.getItem(k) : null; return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function ss(k, v) { try { if (root && root.localStorage) root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function day() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function record(e) { var S = ls(MK, null) || { v: 1, days: {}, lat: [] }, k = day(), D = S.days[k] = S.days[k] || { n: 0, local: 0, s: {}, i: {}, api: 0, cin: 0, cout: 0, blocked: 0 };
    D.n++; if (e.strategy === 'LOCAL') D.local++; D.s[e.strategy] = (D.s[e.strategy] || 0) + 1; if (e.intent) D.i[e.intent] = (D.i[e.intent] || 0) + 1;
    D.api += e.api || 0; D.cin += e.cin || 0; D.cout += e.cout || 0; D.blocked += e.blocked || 0;
    if (e.ms != null) { S.lat.push(Math.round(e.ms)); if (S.lat.length > 300) S.lat = S.lat.slice(-300); }
    var ks = Object.keys(S.days).sort(); while (ks.length > 30) delete S.days[ks.shift()]; ss(MK, S); }
  function stats() { var S = ls(MK, null) || { days: {}, lat: [] }, T = { n: 0, local: 0, api: 0, cin: 0, cout: 0, blocked: 0, s: {}, i: {} };
    Object.keys(S.days).forEach(function (k) { var D = S.days[k]; ['n', 'local', 'api', 'cin', 'cout', 'blocked'].forEach(function (f) { T[f] += D[f] || 0; }); ['s', 'i'].forEach(function (g) { for (var x in D[g]) T[g][x] = (T[g][x] || 0) + D[g][x]; }); });
    var L = (S.lat || []).slice().sort(function (a, b) { return a - b; }), q = function (p) { return L.length ? L[Math.min(L.length - 1, Math.floor(p * L.length))] : null; };
    T.localRate = T.n ? T.local / T.n : 0; T.latMed = q(.5); T.latP95 = q(.95); T.estTokIn = Math.round(T.cin / 4); T.estTokOut = Math.round(T.cout / 4); return T; }

  var api = { version: 1, intent: intent, route: route, solve: solve, quantities: function (s) { return quantities(deacc(s)); }, formulas: FORMULAS.map(function (f) { return { id: f.id, name: f.name, law: f.law, ch: f.ch }; }),
    tools: { list: TOOLS.map(function (t) { return { id: t.id, cat: t.cat, cost: t.cost, params: t.params }; }), check: checkTool }, budgets: BUDGET,
    metrics: { record: record, stats: stats, key: MK }, _fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioCore = api;
})(typeof window !== 'undefined' ? window : null);
