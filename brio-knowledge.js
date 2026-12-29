/* =========================================================================
   BRIO KNOWLEDGE — moteur documentaire local (Brio Core, lot B, v247)
   Index : knowledge/kb-<matière>.json (construit par tools/kb-build.mjs à partir des VRAIES ressources du site),
   chargé à la demande, matière par matière, et mis en cache par la PWA (fichiers versionnés).
   Recherche : BM25F (titre, notions, chapitre, texte) + normalisation FR/AR + synonymes bilingues + notations
   mathématiques équivalentes + correspondance approchée (fautes de frappe) + reclassement selon l'intention
   + déduplication + détection des résultats peu pertinents et des recherches ambiguës.
   La PERTINENCE d'un passage n'est pas une CERTITUDE scientifique : chaque résultat porte son statut
   (officiel / publié / corrigé proposé) et sa provenance ; rien n'est réécrit.
   API : BrioKnowledge.search(query, options) → Promise<{ status, results[], interpretations[], ms }>
========================================================================= */
(function (root) {
  'use strict';
  var BASE = 'knowledge/', SELFV = (function () { try { var m = /[?&]v=(\d+)/.exec(document.currentScript.src); return m ? m[1] : ''; } catch (e) { return ''; } })();   /* version du site (?v=) : l'index suit chaque publication */
  /* ---------- normalisation ---------- */
  var SUP = { '²': '^2', '³': '^3', '⁴': '^4', 'ⁿ': '^n', '⁻¹': '^-1', '₀': '0', '₁': '1', '₂': '2', 'ₙ': 'n' };
  var STOP = ' a au aux avec c ce ces cet cette d dans de des du elle en est et etre il ils j je l la le les leur lui m ma me mes moi mon n ne nous on ou par pas pour qu que quel quelle quelles quels qui quoi s sa se ses son sur t ta te tes toi ton tu un une vos votre vous y est-ce cest quest comment pourquoi donne donner explique expliquer moi peux veux stp svp merci bien tres plus moins faire fait faut aide aider dire dis calcule calculer definition definir defini rappelle rappel formule cours chapitre question exercice exercices sont ont avoir comme alors donc ainsi entre lorsque quand si non oui tout tous toute toutes '
    .split(' ').reduce(function (o, w) { if (w) o[w] = 1; return o; }, {});
  var STOP_AR = ' في من على الى إلى عن مع هو هي هذا هذه ذلك التي الذي ما ماذا كيف لماذا هل او أو و ثم لي لنا اشرح عرف عرّف تعريف '.split(' ').reduce(function (o, w) { if (w) o[w] = 1; return o; }, {});
  function arNorm(w) { w = w.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    if (w.length > 4) w = w.replace(/^(وال|بال|كال|فال|لل|ال)/, ''); if (w.length > 5) w = w.replace(/(ات|ون|ين|ان)$/, ''); return w; }
  function stemFr(w) { if (w.length > 4) w = w.replace(/(aux)$/, 'al').replace(/([^s])s$/, '$1').replace(/x$/, ''); if (w.length > 4) w = w.replace(/ee$/, 'e'); return w; }
  function prep(s) { s = String(s || ''); for (var k in SUP) s = s.split(k).join(SUP[k]);
    return s.replace(/\\(d?frac|sqrt|lim|int|sum|vec|overrightarrow|Delta|alpha|beta|theta|omega|pi|cos|sin|tan|ln|exp)\b/g, ' $1 ').replace(/[′’']/g, ' ').replace(/√/g, ' racine ').replace(/∫/g, ' integrale ').replace(/∑/g, ' somme ')
      .replace(/\u20d7/g, ' vecteur ').replace(/→/g, ' ').replace(/∧/g, ' vectoriel ').replace(/·/g, ' scalaire '); }
  function tokens(s, keepStop) { var t = prep(s).toLowerCase(); try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    var out = [], m, re = /[a-z0-9]+(?:\^-?[0-9n]+)?|[\u0600-\u06ff]+/g;
    while ((m = re.exec(t))) { var w = m[0]; if (/[\u0600-\u06ff]/.test(w)) { w = arNorm(w); if (w.length < 2 || (!keepStop && STOP_AR[w])) continue; out.push(w); continue; }
      if (!keepStop && STOP[w]) continue; if (w.length < 2 && !/^[a-z]$/.test(w)) continue; if (/^\d{4,}$/.test(w)) continue; out.push(/^\d/.test(w) ? w : stemFr(w)); }
    return out; }
  /* ---------- synonymes pédagogiques (FR ↔ FR, AR → FR) : groupes RELUS, pas de génération automatique ---------- */
  var SYN = [
    ['derive', 'derivation', 'derivable'], ['derive', 'مشتقه', 'اشتقاق'], ['accroissement', 'taux'],
    ['limite', 'lim', 'نهايه'], ['suite', 'متتاليه', 'sequence'], ['barycentre', 'مرجح'], ['produit', 'scalaire', 'جداء', 'سلمي'], ['vectoriel', 'produit', 'متجهي'],
    ['vecteur', 'متجهه'], ['fonction', 'دال'], ['fonction', 'داله'], ['equation', 'معادله'], ['inequation', 'متراجحه'], ['trigonometrie', 'trigonometrique', 'cos', 'sin', 'مثلثي'],
    ['rotation', 'دوران'], ['cercle', 'دائره'], ['denombrement', 'combinaison', 'arrangement', 'تعداد'], ['probabilite', 'احتمال'], ['pgcd', 'diviseur', 'commun'], ['divisibilite', 'divise', 'diviseur', 'قسمه'],
    ['logique', 'proposition', 'منطق'], ['ensemble', 'application', 'مجموع'], ['parite', 'paire', 'impaire'], ['al', 'kashi', 'cosinu', 'loi'], ['tangente', 'مماس'], ['variation', 'tableau', 'monotonie', 'تغير'],
    ['extremum', 'maximum', 'minimum'], ['asymptote', 'branche', 'infinie'], ['espace', 'droite', 'plan', 'parametrique'],
    ['energie', 'طاقه'], ['cinetique', 'حركي', 'حركيه', 'ec'], ['theoreme', 'energie', 'cinetique', 'tec'], ['potentielle', 'pesanteur', 'epp', 'وضع'], ['mecanique', 'em', 'ميكانيكي'],
    ['travail', 'شغل'], ['puissance', 'قدره'], ['force', 'قوه'], ['vitesse', 'سرعه'], ['masse', 'كتله'], ['acceleration', 'تسارع'], ['moment', 'inertie', 'عزم'], ['angulaire', 'rotation', 'زاوي'],
    ['thermique', 'chaleur', 'حراري', 'حراره'], ['interne', 'energie', 'داخلي'], ['mole', 'quantite', 'matiere', 'مول'], ['concentration', 'molaire', 'تركيز'], ['conductance', 'conductivite', 'موصليه', 'مواصله'],
    ['avancement', 'tableau', 'reaction', 'تقدم'], ['transformation', 'chimique', 'تحول'], ['mesure', 'grandeur', 'قياس'],
    ['adn', 'genetique', 'ورثي'], ['sediment', 'sedimentation', 'رسوب'], ['conscience', 'الوعي', 'وعي'], ['desir', 'رغبه'], ['societe', 'مجتمع'], ['travail', 'الشغل']
  ];
  var SYNIX = null; function synIndex() { if (SYNIX) return SYNIX; SYNIX = {}; SYN.forEach(function (g) { var T = []; g.forEach(function (w) { tokens(w, true).forEach(function (x) { if (T.indexOf(x) < 0) T.push(x); }); });
    T.forEach(function (a) { (SYNIX[a] = SYNIX[a] || []); T.forEach(function (b) { if (b !== a && SYNIX[a].indexOf(b) < 0) SYNIX[a].push(b); }); }); }); return SYNIX; }
  /* ---------- chargement ---------- */
  var MAN = null, SH = {}, LOADING = {};
  function getJSON(u) { if (root && root.fetch) return root.fetch(u).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); return Promise.reject(new Error('fetch indisponible')); }
  function manifest() { if (MAN) return Promise.resolve(MAN); var v = SELFV || String(Date.now()).slice(0, 7); return getJSON(BASE + 'manifest.json?v=' + v).then(function (m) { MAN = m; return m; }); }
  function build(data) { var K = { units: data.units, df: {}, len: [], tf: [], N: data.units.length, avg: 0, vocab: {} }, S = (root && root.EDU_SUBJECTS) || {};
    data.units.forEach(function (u, i) { var chT = S[u.s] && S[u.s].chapters ? String(S[u.s].chapters[u.c] || '') : '', f = {}, L = 0;
      [[u.t, 2.5], [(u.n || []).join(' '), 2], [chT, 1.5], [u.x, 1], [u.cor ? String(u.cor).slice(0, 600) : '', .4]].forEach(function (p) { tokens(p[0]).forEach(function (w) { f[w] = (f[w] || 0) + p[1]; L += p[1]; }); });
      K.tf.push(f); K.len.push(L); for (var w in f) { K.df[w] = (K.df[w] || 0) + 1; K.vocab[w] = 1; } u._ch = chT; });
    K.avg = K.len.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, K.N); return K; }
  function loadShard(s) { if (SH[s]) return Promise.resolve(SH[s]); if (LOADING[s]) return LOADING[s];
    LOADING[s] = manifest().then(function (m) { var e = m.shards[s]; if (!e) return null; return getJSON(BASE + 'kb-' + s + '.json?v=' + e.v).then(function (d) { SH[s] = build(d); return SH[s]; }); }).catch(function () { delete LOADING[s]; return null; });
    return LOADING[s]; }
  function ready(subjects) { return manifest().then(function (m) { var L = subjects && subjects.length ? subjects : Object.keys(m.shards); return Promise.all(L.map(loadShard)); }); }
  /* ---------- correspondance approchée (fautes de frappe), bornée ---------- */
  function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i], best = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < best) best = c[j]; } if (best > max) return max + 1; p = c; } return p[b.length]; }
  function fuzzy(w, vocab) { if (w.length < 5 || /[\u0600-\u06ff]/.test(w) || /\d/.test(w)) return []; var max = w.length >= 8 ? 2 : 1, out = [];
    for (var v in vocab) { if (v[0] !== w[0] || Math.abs(v.length - w.length) > max) continue; if (lev(w, v, max) <= max) out.push(v); if (out.length > 4) break; } return out; }
  /* ---------- reclassement selon l'intention (Brio Core) ---------- */
  var BOOST = {
    cours: { definition: 1.6, propriete: 1.35, intro: 1.15, fiche: 1.2, flashcard: 1.05, exemple: 1, intuition: 1.05, qcm: .7, examen: .55, exercice: .7, serie: .6 },
    concept: { intuition: 1.55, propriete: 1.25, piege: 1.25, exemple: 1.2, definition: 1.2, intro: 1.15, qcm: .75, examen: .55, exercice: .75, serie: .6 },
    exercices: { exercice: 1.5, serie: 1.3, examen: 1.3, qcm: 1.1, definition: .8 }, examen: { examen: 1.6, fiche: 1.3, serie: 1.2, exercice: 1.2 },
    calcul: { propriete: 1.3, exemple: 1.3, exercice: 1.15, definition: 1.1, qcm: .85 }, symbolique: { propriete: 1.3, exemple: 1.35, exercice: 1.2, piege: 1.1 },
    demonstration: { propriete: 1.4, exemple: 1.2, intuition: 1.2, exercice: 1.1 }, probleme: { exemple: 1.3, exercice: 1.3, propriete: 1.25, examen: 1.1 }, remediation: { piege: 1.5, exemple: 1.25, exercice: 1.25, propriete: 1.1 }
  };
  function jacc(a, b) { var A = {}, n = 0, i = 0; a.forEach(function (x) { A[x] = 1; }); var B = {}; b.forEach(function (x) { if (!B[x]) { B[x] = 1; if (A[x]) i++; } }); n = Object.keys(A).length + Object.keys(B).length - i; return n ? i / n : 0; }
  function searchLoaded(q, o) { o = o || {}; var t0 = Date.now(), qt = tokens(q), k = o.k || 5, out = [];
    var subs = Object.keys(SH).filter(function (s) { return SH[s] && (!o.only || o.only.indexOf(s) >= 0); });   /* o.subject = indice (bonus) ; o.only = filtre strict */
    if (!qt.length) return { status: 'vide', results: [], interpretations: [], ms: Date.now() - t0, query: qt };
    var SI = synIndex(), terms = {}, orig = {}; qt.forEach(function (w, qi) { terms[w] = Math.max(terms[w] || 0, 1); (orig[w] = orig[w] || {})[qi] = 1; (SI[w] || []).forEach(function (x) { terms[x] = Math.max(terms[x] || 0, .55); (orig[x] = orig[x] || {})[qi] = 1; }); });
    var idfSum = 0, cand = [];
    subs.forEach(function (s) { var K = SH[s]; var T = {}; for (var w in terms) { if (K.df[w]) T[w] = terms[w]; else if (terms[w] === 1) fuzzy(w, K.vocab).forEach(function (v) { T[v] = Math.max(T[v] || 0, .6); orig[v] = orig[v] || {}; for (var q0 in orig[w]) orig[v][q0] = 1; }); }
      var idf = {}; for (var w2 in T) idf[w2] = Math.log(1 + (K.N - K.df[w2] + .5) / (K.df[w2] + .5));
      K.units.forEach(function (u, i) { if (o.kinds && o.kinds.indexOf(u.k) < 0) return; if (o.exclude && o.exclude(u)) return; var f = K.tf[i], sc = 0, hit = 0;
        var got = {}; for (var w3 in T) { var tf = f[w3]; if (!tf) continue; for (var q1 in orig[w3]) got[q1] = Math.max(got[q1] || 0, T[w3] === 1 ? 1 : .7); sc += T[w3] * idf[w3] * (tf * 2.2) / (tf + 1.2 * (.25 + .75 * K.len[i] / K.avg)); }
        for (var q2 in got) hit += got[q2]; if (sc <= 0) return; var bst = (BOOST[o.intent] || {})[u.k] || 1; if (o.subject && u.s === o.subject) bst *= 1.6; if (u.c < 0) bst *= .7; else if (u.ci) bst *= .9; if (o.chapter && (u.s + ':' + u.c) === o.chapter) bst *= 1.3; if (o.lang && u.l && u.l !== o.lang && o.lang === 'ar' && u.s !== 'maths' && u.s !== 'pc') bst *= .85;
        var cv = Math.min(1, hit / qt.length); cand.push({ u: u, raw: sc, sc: sc * bst * (.3 + .7 * cv), hit: hit }); });   /* facteur de coordination : un passage qui couvre TOUTE la question passe devant */
      });
    qt.forEach(function (w) { var best = 0; subs.forEach(function (s) { var K = SH[s]; if (K.df[w]) best = Math.max(best, Math.log(1 + (K.N - K.df[w] + .5) / (K.df[w] + .5))); }); idfSum += best || 1; });
    cand.sort(function (a, b) { return b.sc - a.sc; });
    var kept = [], toks = []; for (var j = 0; j < cand.length && kept.length < Math.max(k, 8); j++) { var tk = tokens(cand[j].u.x).slice(0, 80), dup = false; for (var z = 0; z < toks.length; z++) if (jacc(tk, toks[z]) >= .8) { dup = true; break; } if (dup) continue; kept.push(cand[j]); toks.push(tk); }
    var cov = function (c) { return Math.min(1, c.hit / qt.length); }, top = kept[0];
    var rel = function (c) { return Math.max(0, Math.min(1, (c.raw / (idfSum * 1.15)) * .6 + cov(c) * .4)); };
    /* recherches ambiguës : plusieurs chapitres presque à égalité, matière non précisée */
    var interp = [], byCh = {}; kept.slice(0, 8).forEach(function (c) { var key = c.u.s + ':' + c.u.c; if (c.u.c >= 0 && !byCh[key]) { byCh[key] = c; interp.push({ subject: c.u.s, chapter: key, title: c.u._ch.replace(/^(Physique|Chimie)\s+—\s+/, ''), score: +c.sc.toFixed(3) }); } });
    var status = !top ? 'vide' : rel(top) < .3 || cov(top) < .5 ? 'faible' : 'ok';
    if (status === 'ok' && !o.subject && !o.chapter && interp.length > 1 && qt.length <= 3 && interp[1].score >= interp[0].score * (qt.length === 1 ? .75 : .85) && interp[1].subject !== interp[0].subject) status = 'ambigu';
    kept.slice(0, k).forEach(function (c) { var u = c.u, mx = o.maxChars || 700; out.push({ id: u.id, score: +c.sc.toFixed(3), rel: +rel(c).toFixed(3), coverage: +cov(c).toFixed(2), kind: u.k, subject: u.s, chapter: u.c >= 0 ? u.s + ':' + u.c : null, chapterInferred: !!u.ci, chapterTitle: u._ch.replace(/^(Physique|Chimie)\s+—\s+/, ''), title: u.t,
      text: u.x.length > mx ? u.x.slice(0, mx).replace(/\s+\S*$/, '') + '…' : u.x, cor: u.cor ? (u.cor.length > mx ? u.cor.slice(0, mx) + '…' : u.cor) : undefined, points: u.pts, link: u.h, statut: u.st, statutCorrige: u.cst, source: u.src, version: u.v, lang: u.l }); });
    return { status: status, results: out, interpretations: status === 'ambigu' ? interp.slice(0, 3) : [], ms: Date.now() - t0, query: qt }; }
  function search(q, o) { o = o || {}; var subs = o.only || (o.subject ? [o.subject] : null);   /* matière connue : son index d'abord (téléphone), les autres ensuite en arrière-plan */
    return ready(subs).then(function () { if (!o.only && o.subject) { var later = function () { ready(); }; if (root && root.requestIdleCallback) root.requestIdleCallback(later, { timeout: 4000 }); else setTimeout(later, 1500); } return searchLoaded(q, o); }); }
  /* contexte borné pour le modèle : seulement les passages nécessaires, numérotés, avec statut */
  function context(res, maxChars) { maxChars = maxChars || 2400; var out = [], n = 0, ST = { officiel: 'sujet officiel', publie: 'cours Brio', propose: 'corrigé proposé' };
    (res && res.results || []).forEach(function (r, i) { var line = '[S' + (i + 1) + '] ' + r.chapterTitle + ' — ' + r.title + ' (' + (ST[r.statut] || r.statut) + ') : ' + r.text.replace(/\s+/g, ' '); if (n + line.length > maxChars) return; n += line.length; out.push(line); });
    return out; }
  /* ---------- graphe pédagogique (knowledge/graph-v1.json) : relations rédigées à la main, utilisées seulement si JUSTIFIÉES par un passage du cours ---------- */
  var G = null, GP = null;
  function graph() { if (G) return Promise.resolve(G); if (GP) return GP; GP = getJSON(BASE + 'graph-v1.json?v=' + (SELFV || String(Date.now()).slice(0, 7))).then(function (g) { G = prepGraph(g); return G; }).catch(function () { GP = null; return null; }); return GP; }
  function prepGraph(g) { g.byId = {}; g.nodes.forEach(function (n) { g.byId[n.id] = n; }); g.ok = g.edges.filter(function (e) { return e.status === 'justifie'; }); return g; }
  /* prérequis d'une notion ou d'un chapitre (relations « nécessite », en remontant au plus `depth` niveaux) */
  function prereqs(g, what, depth) { if (!g) return []; depth = depth || 2; var start = g.byId[what] ? [what] : g.nodes.filter(function (n) { return n.ch === what; }).map(function (n) { return n.id; }), seen = {}, out = [];
    start.forEach(function (s0) { seen[s0] = 1; }); var front = start.slice();
    for (var d = 1; d <= depth && front.length; d++) { var nx = []; front.forEach(function (id) { g.ok.forEach(function (e) { if (e.from === id && e.rel === 'necessite' && !seen[e.to]) { seen[e.to] = 1; nx.push(e.to); out.push({ node: g.byId[e.to], depth: d, via: id, justif: e.justif, extrait: e.extrait }); } }); }); front = nx; }
    return out; }
  /* prérequis probablement fragiles : maîtrise calculée par Brio Intelligence (preuves réelles) ; « inconnu » n'est PAS présenté comme une lacune */
  function weakPrereqs(g, what, intel) { var I = intel || (root && root.BrioIntel), map = {}; try { map = I ? I.compute() : {}; } catch (e) { map = {}; }
    return prereqs(g, what, 2).map(function (p) { var m = map[p.node.ch]; return { id: p.node.id, label: p.node.label, chapter: p.node.ch, depth: p.depth, justif: p.justif, mastery: m ? Math.round(m.m * 100) : null, status: m ? m.status : 'inconnu' }; })
      .filter(function (p) { return p.status === 'lacune' || p.status === 'fragile'; }); }
  var api = { version: 1, search: search, graph: graph, prereqs: function (what, depth) { return graph().then(function (g) { return prereqs(g, what, depth); }); }, weakPrereqs: function (what, intel) { return graph().then(function (g) { return weakPrereqs(g, what, intel); }); }, _graph: function (g) { G = prepGraph(g); }, searchLoaded: searchLoaded, ready: ready, context: context, tokens: tokens, loaded: function () { return Object.keys(SH); }, _set: function (s, data) { SH[s] = build(data); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioKnowledge = api;
})(typeof window !== 'undefined' ? window : null);
