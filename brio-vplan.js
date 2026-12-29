/* =========================================================================
   BRIO — VIDEO INTENT ENGINE · SCIENTIFIC VIDEO PLANNER · SCIENTIFIC GATE (v250)
   Chaîne : demande → DOSSIER pédagogique immuable → résolution scientifique (BrioSymbolic) → scénario BVS
            → figures → narration → VALIDATION (gate) → rendu par le moteur vidéo existant.
   • intent(texte, historique, opts) : sujet exact, expressions, références au message précédent résolues.
     Jamais le titre de la conversation ni un mot générique (« chat », « conversation ») comme sujet ;
     référence impossible à résoudre → { ask } (on demande une précision au lieu d'inventer une vidéo hors sujet).
   • plan(dossier) : étude de fonction calculée localement (polynômes, fractions rationnelles) → scénario BVS
     complet (domaine, décomposition, limites, asymptotes, dérivée, signes, variations, courbe, tangente,
     question, bilan). Chaque scène cite les FAITS qu'elle utilise ; figures, équations, voix et question
     lisent la même source de vérité. 0 appel IA.
   • gate(diapos, dossier) : contrôle AVANT toute synthèse vocale ou rendu — QCM recalculés (minimum, maximum,
     valeur, dérivée, solutions…), coordonnées des points, courbes tracées à travers une valeur interdite,
     exercices étrangers au sujet, photos décoratives en maths/physique, calculs écrits (brio-verify).
     Correction bornée (bonne réponse unique retrouvée) ou retrait ; « non vérifié » quand Brio ne sait pas.
   Aucun eval / new Function : toutes les fonctions passent par BrioSymbolic.
========================================================================= */
(function (root) {
  'use strict';
  function SY() { return (root && root.BrioSymbolic) || (typeof require === 'function' ? (function () { try { return require('./brio-symbolic.js'); } catch (e) { return null; } })() : null); }
  function VER() { return (root && root.BrioVerify) || (typeof require === 'function' ? (function () { try { return require('./brio-verify.js'); } catch (e) { return null; } })() : null); }
  function deacc(s) { try { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'"); } catch (e) { return String(s || '').toLowerCase(); } }
  function freeze(o) { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.keys(o).forEach(function (k) { freeze(o[k]); }); } return o; }
  /* ---------- fractions ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Fr(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  function fa(x, y) { return Fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); } function fs(x, y) { return fa(x, [-y[0], y[1]]); }
  function fm(x, y) { return Fr(x[0] * y[0], x[1] * y[1]); } function fd(x, y) { return Fr(x[0] * y[1], x[1] * y[0]); }
  function fz(x) { return x[0] === 0; } function fv(x) { return x[0] / x[1]; }
  function ftx(x, tex) { var s = Math.abs(x[0]) + (x[1] === 1 ? '' : '/' + x[1]); if (tex && x[1] !== 1) s = '\\tfrac{' + Math.abs(x[0]) + '}{' + x[1] + '}'; return (x[0] < 0 ? (tex ? '-' : '−') : '') + s; }
  /* ---------- polynômes à coefficients rationnels (indice = degré) ---------- */
  function P0(c) { return [Fr(c, 1)]; }
  function pn(p) { p = p.slice(); while (p.length > 1 && fz(p[p.length - 1])) p.pop(); return p; }
  function pdeg(p) { p = pn(p); return p.length === 1 && fz(p[0]) ? -1 : p.length - 1; }
  function padd(a, b) { var r = []; for (var i = 0; i < Math.max(a.length, b.length); i++) r.push(fa(a[i] || [0, 1], b[i] || [0, 1])); return pn(r); }
  function pneg(a) { return a.map(function (c) { return [-c[0], c[1]]; }); }
  function psub(a, b) { return padd(a, pneg(b)); }
  function pmul(a, b) { var r = []; for (var i = 0; i < a.length + b.length - 1; i++) r.push([0, 1]); a.forEach(function (x, i) { b.forEach(function (y, j) { r[i + j] = fa(r[i + j], fm(x, y)); }); }); return pn(r); }
  function pder(a) { var r = []; for (var i = 1; i < a.length; i++) r.push(fm(a[i], [i, 1])); return r.length ? pn(r) : [[0, 1]]; }
  function pdiv(a, b) { a = pn(a); b = pn(b); var q = [], r = a.slice(), db = pdeg(b); if (db < 0) return null; for (var i = 0; i <= Math.max(0, pdeg(a) - db); i++) q.push([0, 1]);
    while (pdeg(r) >= db && pdeg(r) >= 0) { var k = pdeg(r) - db, c = fd(r[pdeg(r)], b[db]); q[k] = c; var t = []; for (var j = 0; j < k; j++) t.push([0, 1]); t.push(c); r = psub(r, pmul(t, b)); if (pdeg(r) < 0) break; }
    return { q: pn(q), r: pn(r) }; }
  function pev(a, x) { var s = 0; for (var i = a.length - 1; i >= 0; i--) s = s * x + fv(a[i]); return s; }
  function pevF(a, x) { var s = [0, 1]; for (var i = a.length - 1; i >= 0; i--) s = fa(fm(s, x), a[i]); return s; }
  /* écriture : texte (x² − 2x − 1), TeX, syntaxe calculatrice pour les figures */
  var SUP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
  function ptxt(p, mode) { p = pn(p); var out = '', first = true; for (var i = p.length - 1; i >= 0; i--) { var c = p[i]; if (fz(c) && !(p.length === 1)) continue;
      var neg = c[0] < 0, a = [Math.abs(c[0]), c[1]], one = a[0] === 1 && a[1] === 1, mon = i === 0 ? '' : mode === 'tex' ? (i === 1 ? 'x' : 'x^{' + i + '}') : mode === 'calc' ? (i === 1 ? 'x' : 'x^' + i) : (i === 1 ? 'x' : 'x' + SUP[i]);
      var cs = (one && i > 0) ? '' : (mode === 'tex' && a[1] !== 1 ? '\\tfrac{' + a[0] + '}{' + a[1] + '}' : mode === 'calc' && a[1] !== 1 ? '(' + a[0] + '/' + a[1] + ')' : a[0] + (a[1] === 1 ? '' : '/' + a[1])) + (mode === 'calc' && i > 0 && !(one) ? '*' : '');
      var sg = first ? (neg ? (mode === 'txt' ? '−' : '-') : '') : (neg ? (mode === 'txt' ? ' − ' : ' - ') : ' + '); out += sg + cs + mon; first = false; }
    return out || '0'; }
  /* AST BrioSymbolic → polynôme (null si l'expression n'est pas polynomiale) */
  function toPoly(e) { if (!e) return null; switch (e.k) {
      case 'n': return [Fr(e.v.n, e.v.d)];
      case 'v': return e.n === 'x' ? [[0, 1], [1, 1]] : null;
      case 'neg': var p = toPoly(e.a[0]); return p ? pneg(p) : null;
      case '+': var s = [[0, 1]]; for (var i = 0; i < e.a.length; i++) { var t = toPoly(e.a[i]); if (!t) return null; s = padd(s, t); } return s;
      case '*': var m = [[1, 1]]; for (var j = 0; j < e.a.length; j++) { var u = toPoly(e.a[j]); if (!u) return null; m = pmul(m, u); } return m;
      case '^': var b = toPoly(e.a[0]), ex = e.a[1]; if (!b || !ex || ex.k !== 'n' || ex.v.d !== 1 || ex.v.n < 0 || ex.v.n > 6) return null; var r = [[1, 1]]; for (var k = 0; k < ex.v.n; k++) r = pmul(r, b); return r;
      case '/': var nu = toPoly(e.a[0]), de = toPoly(e.a[1]); if (!nu || !de || pdeg(de) !== 0) return null; return nu.map(function (c) { return fd(c, de[0]); });
      default: return null; } }
  function ratOf(expr) { var S = SY(); if (!S) return null; var ast; try { ast = S.parse(expr); } catch (x) { return null; } if (!ast) return null;
    var num = ast, den = { k: 'n', v: { n: 1, d: 1 } }; if (ast.k === '/') { num = ast.a[0]; den = ast.a[1]; }
    var P = toPoly(num), Q = toPoly(den); if (!P || !Q || pdeg(Q) < 0) return null; return { P: pn(P), Q: pn(Q) }; }
  /* ---------- corps quadratique Q(√r) : a + b√r ---------- */
  function sqf(n) { var k = 1, r = n; for (var d = 2; d * d <= r; d++) while (r % (d * d) === 0) { r /= d * d; k *= d; } return [k, r]; }
  function qa(x, y) { return { a: fa(x.a, y.a), b: fa(x.b, y.b), r: x.r || y.r }; } function qm(x, y) { var r = x.r || y.r; return { a: fa(fm(x.a, y.a), fm(fm(x.b, y.b), [r, 1])), b: fa(fm(x.a, y.b), fm(x.b, y.a)), r: r }; }
  function qinv(x) { var r = x.r, den = fs(fm(x.a, x.a), fm(fm(x.b, x.b), [r, 1])); return { a: fd(x.a, den), b: fd([-x.b[0], x.b[1]], den), r: r }; }
  function qev(p, x) { var s = { a: [0, 1], b: [0, 1], r: x.r }; for (var i = p.length - 1; i >= 0; i--) s = qa(qm(s, x), { a: p[i], b: [0, 1], r: x.r }); return s; }
  function qnum(x) { return fv(x.a) + fv(x.b) * Math.sqrt(x.r || 0); }
  function qtxt(x, tex) { var A = fz(x.a) ? '' : ftx(x.a, tex), bAbs = [Math.abs(x.b[0]), x.b[1]], rt = tex ? '\\sqrt{' + x.r + '}' : '√' + x.r;
    if (fz(x.b) || !x.r) return A || '0'; var B = (bAbs[0] === 1 && bAbs[1] === 1 ? '' : (bAbs[1] === 1 ? bAbs[0] : (tex ? '\\tfrac{' + bAbs[0] + '}{' + bAbs[1] + '}' : bAbs[0] + '/' + bAbs[1]))) + rt;
    return A ? A + (x.b[0] < 0 ? (tex ? ' - ' : ' − ') : ' + ') + B : (x.b[0] < 0 ? (tex ? '-' : '−') : '') + B; }
  /* racines d'un polynôme de degré ≤ 2 (exactes) ; degré 3 : racines rationnelles seulement */
  function roots(p) { p = pn(p); var d = pdeg(p); if (d === 1) return [{ q: { a: fd([-p[0][0], p[0][1]], p[1]), b: [0, 1], r: 0 } }];
    if (d === 2) { var a = p[2], b = p[1], c = p[0], D = fs(fm(b, b), fm([4, 1], fm(a, c))); if (D[0] < 0) return []; var den2 = fm([2, 1], a);
      if (D[0] === 0) return [{ q: { a: fd([-b[0], b[1]], den2), b: [0, 1], r: 0 }, double: true }];
      var num = D[0] * D[1], s = sqf(num), kq = Fr(s[0], D[1]);   /* √(n/d) = √(n·d)/d */
      if (s[1] === 1) { var r1 = fd(fs([-b[0], b[1]], kq), den2), r2 = fd(fa([-b[0], b[1]], kq), den2); return [r1, r2].sort(function (u, v) { return fv(u) - fv(v); }).map(function (x) { return { q: { a: x, b: [0, 1], r: 0 } }; }); }
      var A0 = fd([-b[0], b[1]], den2), B0 = fd(kq, den2), out = [{ q: { a: A0, b: [-B0[0], B0[1]], r: s[1] } }, { q: { a: A0, b: B0, r: s[1] } }]; return out.sort(function (u, v) { return qnum(u.q) - qnum(v.q); }); }
    if (d === 3) { var res = []; for (var n = -12; n <= 12; n++) for (var m = 1; m <= 6; m++) { var x = Fr(n, m); if (fz(pevF(p, x)) && !res.some(function (y) { return fv(y.q.a) === fv(x); })) res.push({ q: { a: x, b: [0, 1], r: 0 } }); } return res.sort(function (u, v) { return qnum(u.q) - qnum(v.q); }); }
    return null; }
  /* ---------- nombres → texte et parole ---------- */
  function nfr(v, dec) { if (!isFinite(v)) return v > 0 ? '+∞' : '−∞'; var r = Math.round(v * Math.pow(10, dec == null ? 2 : dec)) / Math.pow(10, dec == null ? 2 : dec); return String(r).replace('-', '−').replace('.', ','); }

  /* =====================================================================
     1) VIDEO INTENT ENGINE — dossier pédagogique immuable
  ===================================================================== */
  var GENERIC = /^(le |la |les |l'|un |une |ce |cet |cette |ces |du |de |des )?(chat|conversation|discussion|echange|video|videos|cours|lecon|sujet|theme|truc|ca|cela|ceci|ici|tout|ce qu.*|ce que .*|precedente?|la precedente|celle[- ]ci|celui[- ]ci|meme chose|reponse|message|explication)$/;
  var REF = /(pr[ée]c[ée]dent|ci[- ]dessus|plus haut|cette fonction|la fonction d.avant|cette [ée]tude|cet exercice|ce calcul|ce (chat|sujet|cours|th[èe]me|probl[èe]me)|cette (conversation|discussion|notion|le[çc]on|question|r[ée]ponse)|notre (conversation|discussion|[ée]change)|la m[êe]me|fais[- ]en|en vid[ée]o\s*$|\bça\b|\bcela\b|\bceci\b|ce qu.on (a|vient)|ce que tu (as|viens))/i;
  var CMD = /\b(fais|faire|cr[ée]e|cr[ée]er|g[ée]n[èe]re|g[ée]n[ée]rer|r[ée]alise|pr[ée]pare|montre|donne|moi|nous|une?|des|la|le|les|l'|d'|de|du|sur|en|avec|pour|vid[ée]os?|capsule|film|clip|approfondie?s?|d[ée]taill[ée]e?|compl[èe]te?|courte|longue|express|rapide|vertical(e)?|horizontal(e)?|format|9\s*:\s*16|16\s*:\s*9|tiktok|reels?|shorts?|minutes?|min|secondes?|s|\d+|stp|svp|s'il te pla[iî]t|merci|anim[ée]e?|explicative|p[ée]dagogique|voix|nicolas|[ée]lodie|tariq|hoda|studio)\b/gi;
  var FDEF = /\b([a-hk-z])\s*\(\s*x\s*\)\s*=\s*([^\n;?]{1,90}?)(?=\s*(?:$|[;\n?]|,\s|\.\s|\.$|\s+(?:et|puis|sur|avec|pour|d[ée]finie|o[ùu]|en vid[ée]o)\b))/g;
  function normMath(s) { return String(s || '').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\\left|\\right/g, '').replace(/\\dfrac|\\tfrac|\\frac/g, '\\frac').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\\cdot|\\times/g, '*').replace(/[{}]/g, '').replace(/\$/g, '').replace(/\^\s*\(?\s*(\d)\s*\)?/g, '^$1').replace(/\s+/g, ' ').trim(); }
  function exprsIn(text) { var out = [], t = normMath(text), m; FDEF.lastIndex = 0; while ((m = FDEF.exec(t))) { var ex = m[2].replace(/[.,;:\s]+$/, '').trim(); if (/[a-wyz]{3,}/i.test(ex.replace(/sqrt|sin|cos|tan|exp|ln|abs/g, ''))) continue; out.push({ nom: m[1], expr: ex }); } return out; }
  function subjectOf(text) { var s = String(text || '').replace(FDEF, ' ').replace(/[«»"“”]/g, ' '); var core = deacc(s).replace(/[^a-z0-9'\u0600-\u06ff ]+/g, ' ').replace(CMD, ' ').replace(/\s+/g, ' ').trim(); return core; }
  function isVideoAsk(t) { return /\bvid[ée]os?\b|capsule|en\s+vid[ée]o|\bfilm\b|فيديو/i.test(String(t || '')); }
  function intent(text, history, opts) { opts = opts || {}; history = Array.isArray(history) ? history : []; text = String(text || '');
    var dos = { v: 1, demande: text.slice(0, 600), refs: [], expressions: [], langue: /[\u0600-\u06ff]/.test(text) ? 'ar' : 'fr', niveau: '1re Bac Sciences Maths', objectifs: [], donnees: [], ressources: [] };
    dos.format = { ratio: /9\s*[:/x×]\s*16|vertical|portrait|tiktok|reels?|shorts?|story|عمودي/i.test(text) ? '9:16' : (opts.fmt === 'v' ? '9:16' : '16:9') };
    dos.profondeur = /approfondi|d[ée]taill|compl[èe]te|en profondeur|[ée]tude compl/i.test(text) ? 'approfondie' : /express|rapide|capsule|flash|\b60\s*s|une minute/i.test(text) ? 'capsule' : 'standard';
    var ex = exprsIn(text), subj = subjectOf(text), refd = REF.test(text), explicit = ex.length || (subj.split(' ').filter(function (w) { return w.length > 2; }).length >= 2 && !GENERIC.test(subj) && !refd);
    if (ex.length) dos.expressions = ex;
    if (!explicit) {   /* la demande renvoie à la conversation : on remonte l'historique, du plus récent au plus ancien */
      for (var i = history.length - 1; i >= 0 && i >= history.length - 12; i--) { var m = history[i]; if (!m || !m.content) continue; var c = String(m.content); if (m.media) continue;
        if (m.role === 'user' && isVideoAsk(c) && !exprsIn(c).length && subjectOf(c).split(' ').length < 3) continue;
        var e2 = exprsIn(c); if (m.role === 'user') { var s2 = subjectOf(c); if (e2.length || (s2.split(' ').filter(function (w) { return w.length > 2; }).length >= 2 && !GENERIC.test(s2))) { dos.refs.push({ index: i, role: 'user', extrait: c.slice(0, 280) }); if (e2.length) dos.expressions = e2; subj = s2;   /* l'expression écrite par l'élève prime sur celle de la réponse */ if (!dos.expressions.length) { for (var j = i + 1; j < history.length; j++) if (history[j] && history[j].role === 'assistant') { var e3 = exprsIn(history[j].content); if (e3.length) { dos.expressions = e3.slice(0, 1); dos.refs.push({ index: j, role: 'assistant', extrait: String(history[j].content).slice(0, 280) }); } break; } } break; } }
        else if (e2.length && !dos.expressions.length) { dos.expressions = e2.slice(0, 1); dos.refs.push({ index: i, role: 'assistant', extrait: c.slice(0, 280) }); } }
      if (!dos.refs.length && !dos.expressions.length) return { ask: dos.langue === 'ar' ? 'على أي درس أو دالة تريد الفيديو؟ اكتب الموضوع (مثلاً : « دراسة الدالة f(x) = (x²+1)/(x−1) »).' : 'Sur quoi veux-tu la vidéo ? Je ne retrouve pas de sujet précis dans la conversation. Écris la notion ou la fonction (par exemple : « Étude de f(x) = (x² + 1)/(x − 1) »).', reason: 'reference_non_resolue', dossier: null }; }
    var main = dos.expressions[0] || null, R = main ? ratOf(main.expr) : null;
    if (main && R) { dos.type = 'etude_fonction'; dos.matiere = 'maths'; dos.chapitre = 'maths:9'; var rat = pdeg(R.Q) > 0;
      dos.sujet = 'Étude de ' + main.nom + '(x) = ' + (rat ? '(' + ptxt(R.P, 'txt') + ')/(' + ptxt(R.Q, 'txt') + ')' : ptxt(R.P, 'txt'));
      dos.titre = rat ? 'Étude d’une fonction rationnelle' : 'Étude d’une fonction polynôme';
      dos.objectifs = ['Déterminer le domaine de définition', rat ? 'Établir les asymptotes à partir des limites' : 'Étudier les limites aux bornes', 'Calculer la dérivée et étudier son signe', 'Dresser le tableau de variations', 'Construire la courbe et une tangente']; }
    else { dos.type = main ? 'fonction_hors_champ' : 'notion'; var st = String(text).replace(/^\s*(fais|cr[ée]e|g[ée]n[èe]re|pr[ée]pare)[- ](moi|nous)?\s*/i, '').replace(/\b(une?|la|le)\s+(vid[ée]o|capsule)\s*(approfondie|d[ée]taill[ée]e|courte|express)?\s*(sur|de|du|des|à propos de|concernant)?\s*/i, '').replace(/\s*(en vid[ée]o|en format vertical|au format.*)$/i, '').trim();
      if (dos.refs.length) st = dos.refs[0].extrait.split(/\n/)[0].replace(/^(explique|explique-moi|c'est quoi|qu'est-ce que)\s*/i, '').trim();
      st = st.replace(/\s+en\s+vid[ée]o\b/gi, '').replace(/\s+avec la voix de \S+/i, '').trim(); var demo = /^d[ée]montre[rz]?\s+(que\s+)?/i.test(st);
      st = st.replace(/^(d[ée]montre[rz]?|montre|prouve)\s+(que\s+)?/i, '').replace(/^(explique[rz]?(-moi|-nous)?|pr[ée]sente|raconte|r[ée]sume)\s+/i, '').replace(/^(moi|nous)\s+/i, '').trim(); if (demo) st = 'Démonstration : ' + st;
      if (main) { st = 'Étude de ' + main.nom + '(x) = ' + main.expr; dos.matiere = 'maths'; }
      if (!dos.matiere) { var dz = deacc(st + ' ' + text); dos.matiere = /(energie|force|travail|vitesse|acceleration|puissance|circuit|tension|courant|mole|concentration|reaction|chute|pendule|ressort)/.test(dz) ? 'pc' : /(fonction|derive|limite|suite|vecteur|geometr|parallelogramme|triangle|cercle|barycentre|equation|probabilit|denombrement|produit scalaire|trigonometr|theoreme de thales|pythagore)/.test(dz) ? 'maths' : /(guerre|histoire|colonis|empire|traite|revolution|siecle|geographi)/.test(dz) ? 'hg' : undefined; }
      if (GENERIC.test(deacc(st)) || st.length < 3) return { ask: 'Sur quoi veux-tu la vidéo ? Précise la notion ou la fonction.', reason: 'sujet_generique', dossier: null };
      dos.sujet = st.charAt(0).toUpperCase() + st.slice(1, 90); dos.titre = dos.sujet.length > 82 ? dos.sujet.slice(0, 79).replace(/\s+\S*$/, '') + '…' : dos.sujet; }
    return { dossier: freeze(dos) }; }

  /* =====================================================================
     2) SCIENTIFIC VIDEO PLANNER — étude de fonction calculée par Brio
  ===================================================================== */
  function study(expr, name) { name = name || 'f'; var R = ratOf(expr); if (!R) return null; var P = R.P, Q = R.Q, dP = pdeg(P), dQ = pdeg(Q); if (dQ > 2 || dP > 4) return null;
    var poles = dQ > 0 ? roots(Q) : []; if (poles === null || (dQ > 0 && poles.length < 1) || poles.some(function (r) { return r.q.r; })) return null;   /* valeurs interdites rationnelles uniquement */
    var forb = poles.map(function (r) { return r.q.a; }); if (forb.some(function (a) { return fz(pevF(P, a)); })) return null;   /* facteur commun : hors champ du planificateur */
    var dv = dQ > 0 ? pdiv(P, Q) : { q: P, r: [[0, 1]] }, S = dv.q, Rm = dv.r, N = psub(pmul(pder(P), Q), pmul(P, pder(Q)));   /* f' = N / Q² */
    if (pdeg(N) > 2 && !(pdeg(N) === 3 && roots(N) && roots(N).length)) return null; var crit = pdeg(N) <= 0 ? [] : roots(N); if (crit === null) return null; crit = crit.filter(function (c) { return !forb.some(function (a) { return !c.q.r && fv(c.q.a) === fv(a); }); });
    var fN = function (x) { return pev(P, x) / pev(Q, x); }, dN = function (x) { var q = pev(Q, x); return pev(N, x) / (q * q); };
    var X = []; forb.forEach(function (a) { X.push({ v: fv(a), forb: true, q: { a: a, b: [0, 1], r: 0 } }); }); crit.forEach(function (c) { X.push({ v: qnum(c.q), crit: true, q: c.q, dbl: c.double }); }); X.sort(function (u, v) { return u.v - v.v; });
    var cuts = [-Infinity].concat(X.map(function (x) { return x.v; }), [Infinity]), sgn = [], mono = [];
    for (var i = 0; i < cuts.length - 1; i++) { var a = cuts[i], b = cuts[i + 1], m = !isFinite(a) ? b - 1 - Math.abs(b) : !isFinite(b) ? a + 1 + Math.abs(a) : (a + b) / 2; var d = dN(m); sgn.push(d > 0 ? '+' : d < 0 ? '−' : '0'); }
    var ext = X.filter(function (x) { return x.crit && !x.dbl; }).map(function (x) { var y = qd(qev(P, x.q), qev(Q, x.q)); var k = X.indexOf(x), l = sgn[k], r = sgn[k + 1]; return { x: x, y: y, kind: l === '+' && r === '−' ? 'max' : l === '−' && r === '+' ? 'min' : '' }; });
    function qd(u, v) { return qm(u, qinv(v)); }
    var lead = fv(P[dP]) / fv(Q[dQ]), dd = dP - dQ, limInf = function (s) { if (dd < 0) return 0; if (dd === 0) return lead; return lead * (dd % 2 && s < 0 ? -1 : 1) > 0 ? Infinity : -Infinity; };
    var lims = forb.map(function (a) { var x = fv(a), e = 1e-7 * (1 + Math.abs(x)); return { a: a, l: fN(x - e) > 0 ? Infinity : -Infinity, r: fN(x + e) > 0 ? Infinity : -Infinity }; });
    var asym = { v: forb, h: dd === 0 ? S[0] : dd < 0 ? [0, 1] : null, o: dd === 1 ? S : null };
    /* position par rapport à l'asymptote oblique / horizontale : signe de R/Q */
    var pos = null; if ((asym.o || asym.h) && pdeg(Q) > 0) { pos = []; var zs = []; forb.forEach(function (a) { zs.push(fv(a)); }); (pdeg(Rm) > 0 ? roots(Rm) || [] : []).forEach(function (r) { zs.push(qnum(r.q)); }); zs.sort(function (a, b) { return a - b; }); var cz = [-Infinity].concat(zs, [Infinity]);
      for (var k2 = 0; k2 < cz.length - 1; k2++) { var a2 = cz[k2], b2 = cz[k2 + 1], m2 = !isFinite(a2) ? b2 - 1 - Math.abs(b2) : !isFinite(b2) ? a2 + 1 + Math.abs(a2) : (a2 + b2) / 2; pos.push({ de: a2, a: b2, au_dessus: pev(Rm, m2) / pev(Q, m2) > 0 }); } }
    /* tangente : abscisse simple, dans le domaine, valeurs entières si possible */
    var cand = [2, 3, -1, 0, 1, -2, 4, -3, 5], tx = null; for (var c = 0; c < cand.length && tx === null; c++) { var x0 = cand[c]; if (forb.some(function (a) { return fv(a) === x0; }) || X.some(function (z) { return Math.abs(z.v - x0) < .3; })) continue; var y0 = pevF(P, [x0, 1]), q0 = pevF(Q, [x0, 1]); if (fz(q0)) continue; var Y0 = fd(y0, q0), M0 = fd(pevF(N, [x0, 1]), fm(q0, q0)); if (Y0[1] === 1 && M0[1] === 1) tx = { x: x0, y: Y0, m: M0 }; }
    if (tx === null) { var x1 = forb.length ? fv(forb[0]) + 1 : 1; if (X.some(function (z) { return Math.abs(z.v - x1) < .3; })) x1 += 1; var Y1 = fd(pevF(P, [x1, 1]), pevF(Q, [x1, 1])), q1 = pevF(Q, [x1, 1]); tx = { x: x1, y: Y1, m: fd(pevF(N, [x1, 1]), fm(q1, q1)) }; }
    tx.p = fs(tx.y, fm(tx.m, [tx.x, 1]));
    /* fenêtre du repère : toutes les valeurs remarquables visibles */
    var keys = X.map(function (x) { return x.v; }).concat([tx.x]); var xa = Math.floor(Math.min.apply(0, keys.concat([0])) - 3), xb = Math.ceil(Math.max.apply(0, keys.concat([0])) + 3);
    var ys = []; for (var s = 0; s <= 400; s++) { var xx = xa + (xb - xa) * s / 400, yy = fN(xx); if (isFinite(yy)) ys.push(yy); } ys.sort(function (u, v) { return u - v; });
    var ylo = ys[Math.floor(ys.length * .1)], yhi = ys[Math.floor(ys.length * .9)]; ext.forEach(function (e) { var v = qnum(e.y); ylo = Math.min(ylo, v); yhi = Math.max(yhi, v); }); ylo = Math.min(ylo, fv(tx.y), 0); yhi = Math.max(yhi, fv(tx.y), 0); var pad = (yhi - ylo) * .25 + 1; ylo = Math.floor(ylo - pad); yhi = Math.ceil(yhi + pad);
    var canon = null; if (pdeg(N) === 2 && pdeg(Q) === 1) { var a3 = N[2], h = fd([-N[1][0], N[1][1]], fm([2, 1], a3)), k3 = pevF(N, h); canon = { a: a3, h: h, k: k3 }; }
    return { name: name, P: P, Q: Q, S: S, R: Rm, N: N, forb: forb, crit: crit, X: X, sgn: sgn, ext: ext, lims: lims, limInf: limInf, asym: asym, pos: pos, tan: tx, win: { x: [xa, xb], y: [ylo, yhi] }, canon: canon, f: fN, df: dN,
      calc: pdeg(Q) > 0 ? '(' + ptxt(P, 'calc') + ')/(' + ptxt(Q, 'calc') + ')' : ptxt(P, 'calc'), tex: pdeg(Q) > 0 ? '\\dfrac{' + ptxt(P, 'tex') + '}{' + ptxt(Q, 'tex') + '}' : ptxt(P, 'tex'), txt: pdeg(Q) > 0 ? '(' + ptxt(P, 'txt') + ')/(' + ptxt(Q, 'txt') + ')' : ptxt(P, 'txt') }; }
  function texF(x) { return x === Infinity ? '+\\infty' : x === -Infinity ? '-\\infty' : ftx(x, true); }
  function wInf(x) { return x === Infinity ? 'plus l’infini' : 'moins l’infini'; }
  function binTex(p, paren) { var t = ptxt(p, 'tex'); return paren && pdeg(p) > 0 && (p.filter(function (c) { return !fz(c); }).length > 1) ? '(' + t + ')' : t; }
  function plan(dossier, opts) { opts = opts || {}; if (!dossier || dossier.type !== 'etude_fonction' || !dossier.expressions || !dossier.expressions.length) return null;
    var E = dossier.expressions[0], st = study(E.expr, E.nom); if (!st) return null; var n = st.name, rat = pdeg(st.Q) > 0, F = [], S = SY(), V = 'x';
    var fx = n + '(x)', fTex = n + '(x) = ' + st.tex, a0 = st.forb[0], aT = a0 ? ftx(a0, true) : '', aW = a0 ? ftx(a0) : '';
    function fact(id, enonce, tex, how) { F.push({ id: id, enonce: enonce, tex: tex || '', verifie: how || 'symbolique' }); return id; }
    /* --- faits (source unique de vérité) --- */
    fact('f', 'Fonction étudiée', fTex);
    var domTex = rat ? 'D_' + n + ' = \\mathbb{R} \\setminus \\{' + st.forb.map(function (a) { return ftx(a, true); }).join(' ; ') + '\\}' : 'D_' + n + ' = \\mathbb{R}'; fact('dom', 'Domaine de définition', domTex);
    var decTex = rat && st.asym.o ? n + '(x) = ' + ptxt(st.S, 'tex') + ' + \\dfrac{' + ptxt(st.R, 'tex') + '}{' + ptxt(st.Q, 'tex') + '}' : ''; if (decTex) fact('dec', 'Décomposition (division euclidienne)', decTex);
    var oTex = st.asym.o ? 'y = ' + ptxt(st.asym.o, 'tex') : '', hTex = st.asym.h && rat ? 'y = ' + ftx(st.asym.h, true) : '';
    if (oTex) fact('ao', 'Asymptote oblique', oTex); if (hTex) fact('ah', 'Asymptote horizontale', hTex);
    st.lims.forEach(function (L, i) { fact('lim' + i, 'Limites en ' + ftx(L.a), '\\lim_{x \\to ' + ftx(L.a, true) + '^-} ' + fx + ' = ' + texF(L.l) + ' \\; ; \\; \\lim_{x \\to ' + ftx(L.a, true) + '^+} ' + fx + ' = ' + texF(L.r)); fact('av' + i, 'Asymptote verticale', 'x = ' + ftx(L.a, true)); });
    var der = S ? S.derive(st.calc) : null, dTex = n + "'(x) = " + (rat ? '\\dfrac{' + ptxt(st.N, 'tex') + '}{' + binTex(st.Q, true) + '^{2}}' : ptxt(st.N, 'tex')); fact('d', 'Dérivée', dTex, der && der.ok ? 'symbolique' : 'symbolique (Brio)');
    var cTex = st.canon && fv(st.canon.a) === 1 ? n + "'(x) = \\dfrac{(x " + (fv(st.canon.h) < 0 ? '+ ' + ftx([-st.canon.h[0], st.canon.h[1]], true) : '- ' + ftx(st.canon.h, true)) + ')^{2} ' + (st.canon.k[0] < 0 ? '- ' + ftx([-st.canon.k[0], st.canon.k[1]], true) : '+ ' + ftx(st.canon.k, true)) + '}{' + binTex(st.Q, true) + '^{2}}' : ''; if (cTex) fact('dc', 'Forme canonique du numérateur', cTex);
    st.ext.forEach(function (e, i) { fact('x' + i, (e.kind === 'max' ? 'Maximum local' : e.kind === 'min' ? 'Minimum local' : 'Valeur remarquable') + ' en ' + qtxt(e.x.q), n + '(' + qtxt(e.x.q, true) + ') = ' + qtxt(e.y, true)); });
    var T = st.tan, tEq = 'y = ' + (fv(T.m) === 1 ? '' : fv(T.m) === -1 ? '-' : ftx(T.m, true)) + 'x' + (fz(T.p) ? '' : (T.p[0] < 0 ? ' - ' + ftx([-T.p[0], T.p[1]], true) : ' + ' + ftx(T.p, true)));
    fact('t', 'Tangente au point d’abscisse ' + T.x, n + '(' + T.x + ') = ' + ftx(T.y, true) + ' \\; ; \\; ' + n + "'(" + T.x + ') = ' + ftx(T.m, true) + ' \\; ; \\; ' + tEq);
    /* --- figures (coordonnées calculées) --- */
    var W = st.win, rep = { x: W.x, y: W.y }, branches = [], cs = [W.x[0]].concat(st.forb.map(fv), [W.x[1]]); for (var b = 0; b < cs.length - 1; b++) branches.push([cs[b], cs[b + 1]]);
    function curveEls(opt) { opt = opt || {}; var els = []; branches.forEach(function (br, i) { els.push({ id: 'c' + i, t: 'courbe', f: st.calc, de: br[0], a: br[1], col: 'e', sens: !!opt.sens, visible: !!opt.visible, label: i === branches.length - 1 ? 'C' + n : '' }); }); return els; }
    function asymEls(vis) { var els = []; st.forb.forEach(function (a, i) { els.push({ id: 'av' + i, t: 'asymptote', x: fv(a), col: 'd', label: 'x = ' + ftx(a), visible: !!vis }); }); if (st.asym.o) els.push({ id: 'ao', t: 'asymptote', a: fv(st.asym.o[1] || [0, 1]), b: fv(st.asym.o[0]), col: 'a', label: 'y = ' + ptxt(st.asym.o, 'txt'), visible: !!vis }); else if (st.asym.h && rat) els.push({ id: 'ah', t: 'asymptote', a: 0, b: fv(st.asym.h), col: 'a', label: 'y = ' + ftx(st.asym.h), visible: !!vis }); return els; }
    var scenes = [], vid = n;
    function sc(o) { scenes.push(o); return o; }
    /* 1 — accroche visuelle : la courbe et ses deux droites, avant toute formule */
    var two = branches.length > 1;
    sc({ role: 'accroche', titre: dossier.titre, objectif: 'Faire naître la question', faits: ['f'], composition: 'graphe-plein',
      narration: two ? 'Voici la fonction $' + fTex + '$. Sa courbe est faite de deux branches séparées. Pourquoi ? Et pourquoi se rapproche-t-elle de ces deux droites ? Nous allons le découvrir ensemble.' : 'Voici la fonction $' + fTex + '$. Comment prévoir la forme de sa courbe, ses sommets et ses pentes ? Nous allons la construire pas à pas.',
      equations: ['$' + fTex + '$'],
      figure: { repere: rep, el: curveEls().concat(asymEls()), act: curveEls().map(function (e, i) { return { at: .3 + i * 1.2, cible: e.id, fait: 'trace', duree: 1.8 }; }).concat(asymEls().map(function (e) { return { at: { mot: two ? 'droites' : 'construire' }, cible: e.id, fait: 'trace', duree: 1.1 }; })) } });
    /* 2 — domaine */
    if (rat) sc({ role: 'construction', titre: 'Domaine de définition', objectif: 'Trouver les valeurs interdites', faits: ['dom'], composition: 'droite-reelle',
      narration: 'Une fraction n’existe que si son dénominateur n’est pas nul. Ici le dénominateur vaut $' + ptxt(st.Q, 'tex') + '$, il faut donc $' + ptxt(st.Q, 'tex') + ' \\neq 0$, soit $x \\neq ' + aT + '$. Sur la droite des réels, ' + aW.replace('−', 'moins ') + ' est exclu : aucun point de la courbe n’a cette abscisse. Est-ce une asymptote ? Pas encore : il faudra étudier les limites.',
      equations: ['$' + ptxt(st.Q, 'tex') + ' \\neq 0$', '$x \\neq ' + aT + '$', '$' + domTex + '$'],
      figure: { el: [{ id: 'ax', t: 'axe', min: W.x[0], max: W.x[1], trous: st.forb.map(fv), label: 'ℝ' }], act: [{ at: .4, cible: 'ax', fait: 'trace', duree: 1.4 }, { at: { mot: 'exclu' }, cible: 'ax', fait: 'surligne', duree: 1.6 }] } });
    /* 3 — décomposition + asymptote oblique (ou horizontale) */
    if (decTex) { var rq = ptxt(st.R, 'tex'), qq = ptxt(st.Q, 'tex'), sO = ptxt(st.S, 'tex');
      sc({ role: 'demonstration', titre: 'Une droite cachée dans la fraction', objectif: 'Faire apparaître l’asymptote oblique', faits: ['dec', 'ao'], composition: 'equation+graphe',
        narration: 'Divisons le numérateur par le dénominateur : $' + ptxt(st.P, 'tex') + ' = (' + qq + ')(' + sO + ') + ' + rq + '$. On obtient $' + decTex + '$. Quand x devient très grand, le terme $\\dfrac{' + rq + '}{' + qq + '}$ tend vers zéro : la courbe se rapproche de la droite $' + oTex + '$.',
        equations: ['$' + ptxt(st.P, 'tex') + ' = (' + qq + ')(' + sO + ') + ' + rq + '$', '$' + decTex + '$', '$\\lim_{x \\to \\pm\\infty} \\dfrac{' + rq + '}{' + qq + '} = 0 \\ \\Rightarrow\\ ' + oTex + '$'],
        figure: { repere: rep, el: curveEls({ visible: true }).concat([{ id: 'ao', t: 'asymptote', a: fv(st.asym.o[1] || [0, 1]), b: fv(st.asym.o[0]), col: 'a', label: 'y = ' + ptxt(st.asym.o, 'txt') }]), act: [{ at: { mot: 'très grand' }, cible: 'ao', fait: 'trace', duree: 1.6 }, { at: { mot: 'rapproche' }, cible: 'ao', fait: 'surligne', duree: 1.6 }] } }); }
    /* 4 — limites au voisinage de la valeur interdite : deux points qui s'approchent (valeurs réelles de f) */
    st.lims.forEach(function (L, i) { var a = fv(L.a), w = Math.max(1.2, (W.x[1] - W.x[0]) * .18);
      sc({ role: 'demonstration', titre: 'Au voisinage de x = ' + ftx(L.a), objectif: 'Établir l’asymptote verticale par les limites', faits: ['lim' + i, 'av' + i], composition: 'graphe-plein',
        narration: 'Approchons-nous de ' + aW.replace('−', 'moins ') + '. Par la gauche, le dénominateur est petit et négatif : $' + fx + '$ tend vers ' + wInf(L.l) + '. Par la droite, il est petit et positif : $' + fx + '$ tend vers ' + wInf(L.r) + '. La droite $x = ' + ftx(L.a, true) + '$ est donc une asymptote verticale : la courbe la longe sans jamais la toucher.',
        equations: ['$\\lim_{x \\to ' + ftx(L.a, true) + '^-} ' + fx + ' = ' + texF(L.l) + '$', '$\\lim_{x \\to ' + ftx(L.a, true) + '^+} ' + fx + ' = ' + texF(L.r) + '$', '$\\Rightarrow\\ x = ' + ftx(L.a, true) + '$ asymptote verticale'],
        figure: { repere: rep, el: curveEls({ visible: true }).concat([{ id: 'av', t: 'asymptote', x: a, col: 'd', label: 'x = ' + ftx(L.a) }, { id: 'pg', t: 'point', f: st.calc, x: a - w, col: 'b', label: 'M', coords: true }, { id: 'pd', t: 'point', f: st.calc, x: a + w, col: 'c', label: 'N', coords: true }]),
          act: [{ at: { mot: 'gauche' }, cible: 'pg', fait: 'apparait' }, { at: { mot: 'gauche' }, cible: 'pg', fait: 'anime', prop: 'x', de: a - w, a: a - .06 * w, duree: 3 }, { at: { mot: 'droite,' }, cible: 'pd', fait: 'apparait' }, { at: { mot: 'droite,' }, cible: 'pd', fait: 'anime', prop: 'x', de: a + w, a: a + .06 * w, duree: 3 }, { at: { mot: 'asymptote verticale' }, cible: 'av', fait: 'trace', duree: 1.2 }] } }); });
    /* 5 — dérivée (étapes BrioSymbolic) */
    if (rat) { var u = ptxt(st.P, 'tex'), v = ptxt(st.Q, 'tex'), up = ptxt(pder(st.P), 'tex'), vp = ptxt(pder(st.Q), 'tex'), raw = n + "'(x) = \\dfrac{" + binTex(pder(st.P), true) + binTex(st.Q, true) + ' - ' + binTex(st.P, true) + (vp === '1' ? '' : binTex(pder(st.Q), true)) + '}{' + binTex(st.Q, true) + '^{2}}';
      sc({ role: 'formalisation', titre: 'La dérivée', objectif: 'Calculer f′ avec la règle du quotient', faits: ['d'].concat(cTex ? ['dc'] : []), composition: 'equation',
        narration: '$' + fx + '$ est un quotient : $u(x) = ' + u + '$ et $v(x) = ' + v + '$, avec $u\'(x) = ' + up + '$ et $v\'(x) = ' + vp + '$. La règle du quotient donne $\\dfrac{u\'v - uv\'}{v^2}$. On développe le numérateur, puis on le met sous forme canonique : son signe deviendra lisible.',
        equations: ['$' + raw + '$', '$' + dTex + '$'].concat(cTex ? ['$' + cTex + '$'] : []),
        figure: (function () { var dcalc = '(' + ptxt(st.N, 'calc') + ')/((' + ptxt(st.Q, 'calc') + ')^2)', ys = []; for (var k = 0; k <= 200; k++) { var xx = W.x[0] + (W.x[1] - W.x[0]) * k / 200, yy = st.df(xx); if (isFinite(yy)) ys.push(yy); } ys.sort(function (p1, p2) { return p1 - p2; }); var lo = Math.floor(Math.min(-2, ys[Math.floor(ys.length * .08)])), hi = Math.ceil(Math.max(2, ys[Math.floor(ys.length * .92)]));
          var els = [], br = [W.x[0]].concat(st.forb.map(fv), [W.x[1]]); for (var k2 = 0; k2 < br.length - 1; k2++) els.push({ id: 'd' + k2, t: 'courbe', f: dcalc, de: br[k2], a: br[k2 + 1], col: 'b', label: k2 === br.length - 2 ? n + '′' : '' }); st.forb.forEach(function (a, i) { els.push({ id: 'dv' + i, t: 'asymptote', x: fv(a), col: 'd', visible: true }); });
          st.ext.forEach(function (e, i) { els.push({ id: 'z' + i, t: 'point', x: qnum(e.x.q), y: 0, col: 'a', label: qtxt(e.x.q) }); });
          return { repere: { x: W.x, y: [lo, hi] }, titre: 'Courbe de ' + n + '′ : son signe donnera les variations', el: els, act: els.filter(function (e) { return e.t === 'courbe'; }).map(function (e) { return { at: { mot: 'développe' }, cible: e.id, fait: 'trace', duree: 1.6 }; }).concat(st.ext.map(function (e, i) { return { at: { mot: 'signe' }, cible: 'z' + i, fait: 'apparait' }; })) }; })() }); }
    else sc({ role: 'formalisation', titre: 'La dérivée', objectif: 'Calculer la dérivée', faits: ['d'], composition: 'equation', narration: 'On dérive terme à terme : $' + dTex + '$. Son signe donne le sens de variation.', equations: ['$' + dTex + '$'] });
    /* 6 — signe de f' et variations */
    var cols = ['-\\infty'].concat(st.X.map(function (x) { return x.forb ? ftx(x.q.a) + '||' : qtxt(x.q); }), ['+\\infty']).map(function (c) { return c.replace('-\\infty', '−∞').replace('+\\infty', '+∞'); });
    var signRow = []; st.sgn.forEach(function (s, i) { signRow.push(s); if (i < st.X.length) signRow.push(st.X[i].forb ? '||' : '0'); });
    var lim0 = st.limInf(-1), limE = st.limInf(1), vals = [nfr(lim0)];
    st.X.forEach(function (x, i) { var ar = st.sgn[i] === '+' ? '↗' : '↘'; vals.push(ar); if (x.forb) { var L = st.lims[st.forb.indexOf(st.forb.filter(function (a) { return fv(a) === x.v; })[0])]; vals.push(nfr(L.l) + '||' + nfr(L.r)); } else { var e = st.ext.filter(function (z) { return z.x === x; })[0]; vals.push(e ? qtxt(e.y).replace(/\s+/g, '') : nfr(st.f(x.v))); } });
    vals.push(st.sgn[st.sgn.length - 1] === '+' ? '↗' : '↘'); vals.push(nfr(limE));
    var tv = 'x: ' + cols.join(' | ') + ' ; ' + n + "'(x): " + signRow.join(' | ') + ' ; ' + n + '(x): ' + vals.join(' ');
    var critW = st.ext.map(function (e) { return '$' + qtxt(e.x.q, true) + '$'; }), extTx = st.ext.map(function (e) { return '$' + n + '(' + qtxt(e.x.q, true) + ') = ' + qtxt(e.y, true) + '$'; });
    var pos2 = rat ? 'Le dénominateur, un carré, est strictement positif sur le domaine : le signe de $' + n + '\'$ est celui de son numérateur. ' : '';
    if (st.ext.length) sc({ role: 'demonstration', titre: 'Signe de ' + n + '′ et variations', objectif: 'Dresser le tableau de variations', faits: ['d'].concat(st.ext.map(function (e, i) { return 'x' + i; })), composition: 'tableau',
      narration: pos2 + 'Le numérateur s’annule en ' + critW.join(' et ') + '. ' + n + ' prime est positive à l’extérieur de ces valeurs, négative entre elles, en sautant la valeur interdite. On obtient les variations, avec ' + extTx.join(' et ') + '.',
      equations: [(cTex ? '$(x ' + (fv(st.canon.h) < 0 ? '+ ' + ftx([-st.canon.h[0], st.canon.h[1]], true) : '- ' + ftx(st.canon.h, true)) + ')^{2} = ' + ftx([-st.canon.k[0], st.canon.k[1]], true) + '$' : '$' + ptxt(st.N, 'tex') + ' = 0$'), '$x = ' + st.ext.map(function (e) { return qtxt(e.x.q, true); }).join('$ ou $x = ') + '$'].concat(extTx.slice(0, 2)), tv: tv });
    /* 7 — construction de la courbe (ordre : repère, asymptotes, extremums, branches) */
    var buildEls = asymEls().concat(st.ext.map(function (e, i) { return { id: 'e' + i, t: 'point', x: qnum(e.x.q), y: qnum(e.y), col: e.kind === 'max' ? 'c' : 'b', label: (e.kind === 'max' ? 'max' : 'min') }; })).concat(curveEls({ sens: true }));
    var acts = []; asymEls().forEach(function (e) { acts.push({ at: { mot: 'asymptotes' }, cible: e.id, fait: 'trace', duree: 1 }); }); st.ext.forEach(function (e, i) { acts.push({ at: { mot: e.kind === 'max' ? 'maximum' : 'minimum' }, cible: 'e' + i, fait: 'apparait' }); }); branches.forEach(function (br, i) { acts.push({ at: { mot: i === 0 ? 'gauche' : 'droite' }, cible: 'c' + i, fait: 'trace', duree: 2.4 }); });
    var below = st.pos && st.pos.length >= 2 ? (st.pos[0].au_dessus ? 'au-dessus' : 'en dessous') : '', above = st.pos && st.pos.length >= 2 ? (st.pos[st.pos.length - 1].au_dessus ? 'au-dessus' : 'en dessous') : '';
    sc({ role: 'construction', titre: 'Construire la courbe', objectif: 'Tracer la courbe à partir de l’étude', faits: ['dom', 'ao', 'av0'].concat(st.ext.map(function (e, i) { return 'x' + i; })).filter(function (id) { return F.some(function (f) { return f.id === id; }); }), composition: 'graphe-plein',
      narration: 'Construisons la courbe. D’abord les asymptotes. Puis le maximum local et le minimum local. On trace la branche de gauche, puis la branche de droite : en vert quand la fonction croît, en orange quand elle décroît.' + (below ? ' À gauche, la courbe est ' + below + ' de l’asymptote oblique ; à droite, elle est ' + above + '.' : ''),
      figure: { repere: rep, el: buildEls, act: acts } });
    /* 8 — tangente dynamique */
    var tAt = T.x, okBr = branches.filter(function (br) { return br[0] < tAt && tAt < br[1]; })[0] || branches[branches.length - 1], tTo = Math.min(okBr[1] - .2, tAt + 1.6), tBack = Math.max(okBr[0] + .35, (st.X.filter(function (x) { return x.v > okBr[0] && x.v < okBr[1]; })[0] || { v: tAt - 1 }).v);
    sc({ role: 'application', genre: 'cours', titre: 'La tangente en M', objectif: 'Relier la dérivée à l’inclinaison', faits: ['t'], composition: 'graphe+equation',
      narration: 'Plaçons le point M d’abscisse ' + tAt + '. On calcule $' + n + '(' + tAt + ') = ' + ftx(T.y, true) + '$ et $' + n + '\'(' + tAt + ') = ' + ftx(T.m, true) + '$. La tangente a pour équation $y = ' + n + '\'(' + tAt + ')(x - ' + tAt + ') + ' + n + '(' + tAt + ')$, soit $' + tEq + '$. Déplaçons M le long de la branche : la pente de la tangente suit le signe de la dérivée, positive ou négative, et s’annule au sommet.',
      equations: ['$' + n + '(' + tAt + ') = ' + ftx(T.y, true) + ' \\qquad ' + n + "'(" + tAt + ') = ' + ftx(T.m, true) + '$', '$y = ' + n + "'(" + tAt + ')(x - ' + tAt + ') + ' + n + '(' + tAt + ')$', '$' + tEq + '$'],
      figure: { repere: rep, el: curveEls({ visible: true }).concat(asymEls(true)).concat([{ id: 'M', t: 'point', f: st.calc, x: tAt, col: 'a', label: 'M', coords: true }, { id: 'T', t: 'tangente', f: st.calc, x0: tAt, col: 'c', affiche: 'pente = {pente} · {eq}', legende: true }]),
        act: [{ at: { mot: 'point M' }, cible: 'M', fait: 'apparait' }, { at: { mot: 'équation' }, cible: 'T', fait: 'trace', duree: 1.2 }, { at: { mot: 'Déplaçons' }, cible: 'M', fait: 'anime', prop: 'x', de: tAt, a: tTo, duree: 2.6 }, { at: { mot: 'Déplaçons' }, cible: 'T', fait: 'anime', prop: 'x0', de: tAt, a: tTo, duree: 2.6 }, { at: { mot: 'pente de la tangente' }, cible: 'M', fait: 'anime', prop: 'x', de: tTo, a: tBack, duree: 3 }, { at: { mot: 'pente de la tangente' }, cible: 'T', fait: 'anime', prop: 'x0', de: tTo, a: tBack, duree: 3 }] } });
    /* 9 — vérification de compréhension (liée à CETTE fonction) */
    if (st.asym.o && pdeg(st.R) === 0) { var gap = n + '(x) - (' + ptxt(st.asym.o, 'tex') + ') = \\dfrac{' + ptxt(st.R, 'tex') + '}{' + ptxt(st.Q, 'tex') + '}';
      sc({ role: 'question', titre: 'À toi de jouer', objectif: 'Vérifier la compréhension', faits: ['dec', 'ao'], narration: 'Une question avant de conclure.',
        question: { q: 'Pourquoi la courbe ne traverse-t-elle jamais la droite y = ' + ptxt(st.asym.o, 'txt') + ' ?', choix: ['Car ' + n + '(x) − (' + ptxt(st.asym.o, 'txt') + ') = ' + ptxt(st.R, 'txt') + '/(' + ptxt(st.Q, 'txt') + ') n’est jamais nul', 'Car ' + n + ' n’est pas définie en ' + aW, 'Car ' + n + ' est croissante sur son domaine', 'Car la droite est une asymptote verticale'], ans: 0,
          exp: 'La différence vaut $' + gap + '$ : un numérateur constant non nul, donc elle ne s’annule jamais. La courbe reste ' + below + ' à gauche et ' + above + ' à droite.' }, verif: { type: 'ecart', expr: st.calc, droite: ptxt(st.asym.o, 'calc') } });
      sc({ role: 'demonstration', titre: 'L’écart à l’asymptote', objectif: 'Illustrer la réponse', faits: ['dec'], composition: 'graphe-plein', narration: 'L’écart entre la courbe et la droite vaut $\\dfrac{' + ptxt(st.R, 'tex') + '}{' + ptxt(st.Q, 'tex') + '}$. Il change de signe en passant ' + aW.replace('−', 'moins ') + ', mais ne s’annule jamais : la courbe ne touche jamais son asymptote.',
        figure: { repere: rep, el: curveEls({ visible: true }).concat(asymEls(true)).concat([{ id: 'g', t: 'ecart', f: st.calc, g: ptxt(st.asym.o, 'calc'), x: tAt + 1, col: 'b' }]), act: [{ at: { mot: 'écart' }, cible: 'g', fait: 'apparait' }, { at: { mot: 'change de signe' }, cible: 'g', fait: 'anime', prop: 'x', de: tAt + 1, a: W.x[0] + 1, duree: 3.4 }] } }); }
    else { var e0 = st.ext[0]; if (e0) sc({ role: 'question', titre: 'À toi de jouer', objectif: 'Vérifier la compréhension', faits: ['x0'], narration: 'Une question avant de conclure.', question: { q: 'Que vaut ' + n + '(' + qtxt(e0.x.q) + ') ?', choix: shuffle4(qtxt(e0.y), [qtxt({ a: e0.y.a, b: [-e0.y.b[0], e0.y.b[1]], r: e0.y.r }), nfr(qnum(e0.y) + 1, 2), '0']), ans: 0, exp: 'Calcul exact : $' + n + '(' + qtxt(e0.x.q, true) + ') = ' + qtxt(e0.y, true) + '$.' } }); }
    /* 10 — bilan */
    sc({ role: 'bilan', titre: 'Ce qu’il faut retenir', objectif: 'Récapituler', faits: F.map(function (f) { return f.id; }).filter(function (id) { return /^(dom|ao|ah|av0|x0|x1)$/.test(id); }), composition: 'graphe+liste',
      narration: 'Récapitulons. ' + (rat ? 'Domaine : tous les réels sauf ' + aW.replace('−', 'moins ') + '. ' : '') + (st.asym.o ? 'Deux asymptotes : $x = ' + aT + '$ et $' + oTex + '$. ' : '') + (st.ext.length ? 'Un maximum local et un minimum local, lus dans le tableau de variations. ' : '') + 'Refais l’étude seul : c’est la meilleure façon de la retenir.',
      equations: ['$' + domTex + '$'].concat(oTex ? ['$x = ' + aT + '$ et $' + oTex + '$'] : []).concat(extTx.slice(0, 2)),
      figure: { repere: rep, el: curveEls({ visible: true }).concat(asymEls(true)).concat(st.ext.map(function (e, i) { return { id: 'e' + i, t: 'point', x: qnum(e.x.q), y: qnum(e.y), col: e.kind === 'max' ? 'c' : 'b', label: e.kind, visible: true }; })), act: [{ at: { mot: 'Récapitulons' }, cible: 'c0', fait: 'surligne', duree: 1.5 }] } });
    var bvs = { bvs: 1, titre: dossier.titre, matiere: 'maths', chapitre: 'maths:9', niveau: 'approfondie', public: dossier.niveau, objectifs: dossier.objectifs.slice(), prerequis: ['maths:7', 'maths:9'], scenes: scenes, faits: F, dossier: { sujet: dossier.sujet, expressions: dossier.expressions }, local: true, fin: 'Refais l’étude complète seul, puis vérifie avec Brio.' };
    return { bvs: bvs, study: st, facts: F }; }
  function shuffle4(good, bad) { var c = [good].concat(bad.filter(function (b) { return b !== good; })).slice(0, 4); return c; }

  /* =====================================================================
     3) SCIENTIFIC GATE — QCM, coordonnées, asymptotes, sujet, photos
  ===================================================================== */
  function numOf(s) { var S = SY(); s = String(s || '').replace(/^[A-D]\)\s*/, '').replace(/^\s*(x|y|[a-z]\([^)]*\))\s*=\s*/i, '').replace(/[−–]/g, '-').replace(/,(\d)/g, '.$1').replace(/√\s*(\d+)/g, 'sqrt($1)').replace(/\s+/g, '').replace(/\.$/, '');
    if (!/^[-+0-9.()*/sqrt^]+$/.test(s)) return NaN; if (/^[-+]?\d+(\.\d+)?$/.test(s)) return +s; if (!S) return NaN; try { var v = S.fn(s).f(0); return isFinite(v) ? v : NaN; } catch (e) { return NaN; } }
  function fnSafe(expr) { var S = SY(); if (!S) return null; try { var f = S.fn(normMath(expr)).f; return function (x) { try { var y = f(x); return isFinite(y) ? y : NaN; } catch (e) { return NaN; } }; } catch (e) { return null; } }
  function extremum(expr, want) { var R = ratOf(normMath(expr)); if (R && pdeg(R.Q) === 0) { var P = R.P.map(function (c) { return fd(c, R.Q[0]); }); if (pdeg(P) === 2) { var a = P[2], h = fd([-P[1][0], P[1][1]], fm([2, 1], a)), k = pevF(P, h); if ((want === 'min' && fv(a) > 0) || (want === 'max' && fv(a) < 0)) return { x: fv(h), y: fv(k), exact: true, form: { a: a, h: h, k: k } }; return { none: true }; } }
    var st = R ? study(normMath(expr)) : null; if (st && st.ext.length) { var e = st.ext.filter(function (z) { return z.kind === want; }); if (e.length === 1) return { x: qnum(e[0].x.q), y: qnum(e[0].y), exact: true, local: true }; } return null; }
  function checkQuestion(q, dossier) { if (!q || !q.q) return { checked: false }; var text = String(q.q), choices = (q.choices || q.choix || []).map(String), ans = +q.ans, t = deacc(text);
    if (q.verif && q.verif.type === 'ecart') { var fE = fnSafe(q.verif.expr), gE = fnSafe(q.verif.droite), zero = false, n = 0; if (fE && gE) { for (var k = 0; k <= 800; k++) { var xk = -20 + 40 * k / 800 + 1e-3, d = fE(xk) - gE(xk); if (isFinite(d)) { n++; if (Math.abs(d) < 1e-9) zero = true; } } }
      return n > 100 ? { checked: true, kind: 'ecart', expected: 'jamais nul', given: ans, correctIndex: zero ? -1 : 0, ok: !zero && ans === 0 } : { checked: false }; }
    var defs = exprsIn(text), fn = defs[0] || null; if (!fn && dossier && dossier.expressions && dossier.expressions.length) { var nm = dossier.expressions[0].nom; if (new RegExp('\\b' + nm + "\\b|\\b" + nm + "'").test(text)) fn = dossier.expressions[0]; }
    if (!fn) return { checked: false, why: 'aucune fonction explicite' };
    var expected = null, kind = '', m;
    if (/minimum|minimale|plus petite valeur/.test(t)) { kind = 'min'; var r = extremum(fn.expr, 'min'); if (r && !r.none) expected = /abscisse|atteint en quel|pour quelle valeur de x|en quel x/.test(t) ? r.x : r.y; else if (r && r.none) expected = 'aucun'; }
    else if (/maximum|maximale|plus grande valeur/.test(t)) { kind = 'max'; var r2 = extremum(fn.expr, 'max'); if (r2 && !r2.none) expected = /abscisse|atteint en quel|pour quelle valeur de x|en quel x/.test(t) ? r2.x : r2.y; else if (r2 && r2.none) expected = 'aucun'; }
    else if ((m = text.match(new RegExp(fn.nom + "\\s*['′]\\s*\\(\\s*(-?[0-9.,]+)\\s*\\)"))) || ((m = t.match(/(?:nombre derive|coefficient directeur|pente de la tangente)[^0-9-]*(-?[0-9.,]+)/)))) { kind = 'derivee'; var S = SY(), x0 = +String(m[1]).replace(',', '.'); var d = S && S.derive(normMath(fn.expr)); var g = d && d.ok ? fnSafe(String(d.result).replace(/²/g, '^2').replace(/³/g, '^3').replace(/−/g, '-')) : null; if (g) expected = g(x0); else { var f0 = fnSafe(fn.expr); if (f0) expected = (f0(x0 + 1e-6) - f0(x0 - 1e-6)) / 2e-6; } }
    else if ((m = text.match(new RegExp('\\b' + fn.nom + "\\s*\\(\\s*(-?[0-9.,]+)\\s*\\)")))) { kind = 'valeur'; var f1 = fnSafe(fn.expr); if (f1) expected = f1(+String(m[1]).replace(',', '.')); }
    if (expected === null || expected === undefined || (typeof expected === 'number' && !isFinite(expected))) return { checked: false, why: 'type de question non pris en charge', kind: kind };
    var vals = choices.map(numOf), idx = vals.map(function (v, i) { return typeof expected === 'number' && isFinite(v) && Math.abs(v - expected) < 1e-6 * (1 + Math.abs(expected)) ? i : -1; }).filter(function (i) { return i >= 0; });
    var res = { checked: true, kind: kind, fonction: fn.nom + '(x) = ' + fn.expr, expected: expected, given: ans, correctIndex: idx.length === 1 ? idx[0] : -1, ok: idx.length === 1 && idx[0] === ans };
    if (kind === 'min' || kind === 'max') { var R = ratOf(normMath(fn.expr)); if (R && pdeg(R.Q) === 0 && pdeg(R.P) === 2) { var P = R.P.map(function (c) { return fd(c, R.Q[0]); }), a = P[2], h = fd([-P[1][0], P[1][1]], fm([2, 1], a)), k = pevF(P, h); res.preuve = fn.nom + '(x) = ' + (fv(a) === 1 ? '' : fv(a) === -1 ? '−' : ftx(a)) + '(x ' + (fv(h) < 0 ? '+ ' + ftx([-h[0], h[1]]) : '− ' + ftx(h)) + ')² ' + (k[0] < 0 ? '− ' + ftx([-k[0], k[1]]) : '+ ' + ftx(k)) + ' : ' + (kind === 'min' ? 'minimum ' : 'maximum ') + ftx(k) + ', atteint en x = ' + ftx(h) + '.'; } }
    return res; }
  /* exercice étranger : une AUTRE fonction définie alors que le dossier porte sur une fonction précise */
  function foreignFns(text, dossier) { if (!dossier || !dossier.expressions || !dossier.expressions.length) return []; var main = dossier.expressions[0], mainN = normMath(main.expr).replace(/\s+/g, ''), out = [];
    exprsIn(text).forEach(function (d) { var e = normMath(d.expr).replace(/\s+/g, ''); if (d.nom === main.nom && sameFn(d.expr, main.expr)) return; if (/^[uv]$/.test(d.nom)) { var RM = ratOf(normMath(main.expr)); if (RM && (sameFn(d.expr, ptxt(RM.P, 'calc')) || sameFn(d.expr, ptxt(RM.Q, 'calc')) || sameFn(d.expr, ptxt(pder(RM.P), 'calc')) || sameFn(d.expr, ptxt(pder(RM.Q), 'calc')))) return; } if (d.nom === main.nom) { if (!sameFn(d.expr, main.expr) && !relatedFn(d.expr, main.expr)) out.push(d); return; } if (!relatedFn(d.expr, main.expr)) out.push(d); }); return out; }
  function sameFn(a, b) { var f = fnSafe(a), g = fnSafe(b); if (!f || !g) return false; var xs = [-3.3, -1.7, .4, 2.6, 4.1], n = 0; for (var i = 0; i < xs.length; i++) { var u = f(xs[i]), v = g(xs[i]); if (isFinite(u) && isFinite(v)) { if (Math.abs(u - v) > 1e-6 * (1 + Math.abs(v))) return false; n++; } } return n >= 3; }
  function relatedFn(a, b) { if (sameFn(a, b)) return true; var S = SY(); try { var d = S.derive(normMath(b)); if (d && d.ok && sameFn(a, String(d.result).replace(/²/g, '^2').replace(/−/g, '-'))) return true; } catch (e) {} return false; }
  function gate(slides, dossier, opts) { opts = opts || {}; var rep = { ok: true, bloquant: [], corrections: [], retraits: [], verifies: 0, nonVerifies: 0, avertissements: [] }, out = [], ver = VER(), sci = dossier && /^(maths|pc)$/.test(dossier.matiere || ''), main = dossier && dossier.expressions && dossier.expressions[0], st = main ? study(main.expr) : null;
    (slides || []).forEach(function (s0, i) { if (!s0) return; var s = JSON.parse(JSON.stringify(s0)), tag = 'diapo ' + (i + 1) + (s.t ? ' « ' + String(s.t).slice(0, 40) + ' »' : ''), all = [s.t, s.say].concat(s.p || [], s.steps || [], s.calc || [], s.q ? [s.q.q, s.q.exp].concat(s.q.choices || []) : []).join('\n');
      if (sci && s.photo) { delete s.photo; rep.corrections.push(tag + ' : photo décorative retirée (vidéo de ' + dossier.matiere + ')'); }
      if (s.visualType === 'photo_cinematic' && sci) s.visualType = 'none';
      var foreign = foreignFns(all, dossier); if (foreign.length && i > 0) { rep.retraits.push(tag + ' : exercice étranger au sujet (' + foreign.map(function (d) { return d.nom + '(x) = ' + d.expr; }).join(', ') + ')'); return; }
      if (main && i > 0 && !s.q && !/intro|outro/.test(String(s.kind || '')) && !s.fig && !s.tv && !s.ts) { var txtS = deacc(all), kw = deacc(dossier.sujet + ' ' + (dossier.objectifs || []).join(' ')).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 4; });
        var mathy = /[=<>≤≥∞√²³^]|\$|\b[a-z]\s*\(\s*x\s*\)|\bx\b|\d/.test(all) || /(fonction|courbe|deriv|limite|asymptot|tangent|variation|signe|domaine|equation|calcul|valeur|maximum|minimum|croissan|decroissan|graphe|repere)/.test(txtS);
        if (!mathy && !kw.some(function (w) { return txtS.indexOf(w) >= 0; })) { rep.retraits.push(tag + ' : hors sujet (aucun lien avec « ' + dossier.sujet + ' »)'); return; } }
      if (s.q) { var c = checkQuestion(s.q, dossier); if (c.checked) { rep.verifies++; if (!c.ok) { if (c.correctIndex >= 0) { rep.corrections.push(tag + ' : QCM faux — réponse ' + 'ABCD'[c.given] + ' remplacée par ' + 'ABCD'[c.correctIndex] + ' (valeur exacte ' + nfr(c.expected, 4) + ')'); s.q.ans = c.correctIndex; s.q.exp = c.preuve || ('Valeur exacte calculée par Brio : ' + nfr(c.expected, 4) + '.'); s.q.verifie = 'corrige'; }
              else { rep.bloquant.push(tag + ' : QCM faux et aucune proposition juste (attendu ' + nfr(c.expected, 4) + ')'); rep.retraits.push(tag + ' : QCM retiré'); return; } }
            else { s.q.verifie = 'ok'; if (c.preuve && s.q.exp && !new RegExp(String(nfr(c.expected, 4)).replace('−', '[−-]')).test(s.q.exp)) { s.q.exp = c.preuve; rep.corrections.push(tag + ' : explication du QCM remplacée (contredisait la bonne réponse)'); } } }
        else { rep.nonVerifies++; s.q.verifie = 'non_verifie'; } }
      if (ver) { var bad = []; [s.say].concat(s.steps || [], s.calc || [], s.p || []).forEach(function (t) { if (t) bad = bad.concat(ver.check(String(t).replace(/\$/g, ''))); }); if (bad.length) { if (opts.local) rep.bloquant.push(tag + ' : calcul faux ' + bad[0].expr); else { s.steps = (s.steps || []).filter(function (t) { return !ver.check(String(t).replace(/\$/g, '')).length; }); s.calc = (s.calc || []).filter(function (t) { return !ver.check(String(t).replace(/\$/g, '')).length; }); rep.corrections.push(tag + ' : ligne de calcul fausse retirée (' + bad[0].expr + ' = ' + bad[0].shown + ')'); } } }
      if (s.fig && st) { (s.fig.el || []).forEach(function (e) { if (e.t === 'point' && e.y != null && !e.f && e.cible !== 'libre') { var yv = st.f(+e.x); if (isFinite(yv) && Math.abs(yv - e.y) > .02 * (1 + Math.abs(yv)) && /max|min|M|A|B/.test(String(e.label || ''))) { rep.corrections.push(tag + ' : point « ' + e.label + ' » recalé sur la courbe (' + nfr(e.y) + ' → ' + nfr(yv) + ')'); e.y = yv; } }
          if (e.t === 'courbe' && Array.isArray(e.pts) && st.forb.length) { var xs = e.pts.map(function (p) { return +p[0]; }); st.forb.forEach(function (a) { var x = fv(a); if (Math.min.apply(0, xs) < x && Math.max.apply(0, xs) > x) { rep.bloquant.push(tag + ' : courbe tracée à travers la valeur interdite x = ' + ftx(a)); e.pts = null; e.f = st.calc; } }); }
          if (e.t === 'courbe' && e.relie) { rep.bloquant.push(tag + ' : courbe reliée à travers x = ' + st.forb.map(ftx).join(', ')); delete e.relie; } }); }
      out.push(s); });
    if (main && st && !out.some(function (s) { return /\b(f|g|h)\s*\(\s*x\s*\)|courbe|fonction/.test(String([s.t, s.say].join(' '))); })) rep.avertissements.push('le sujet « ' + dossier.sujet + ' » n’apparaît dans aucune diapositive');
    var qs = out.filter(function (s) { return s.q; }); qs.forEach(function (s) { var x = foreignFns([s.q.q].concat(s.q.choices || []).join(' '), dossier); if (x.length) rep.avertissements.push('QCM portant sur une autre fonction'); });
    /* bloquant non corrigé (scénario local) → on refuse ; sinon les retraits/corrections bornées suffisent */
    rep.ok = opts.local ? !rep.bloquant.length : true; rep.slides = out; return rep; }
  /* validation d'un scénario BVS local : structure (BrioVScript) + gate sur les diapositives compilées */
  function validatePlan(p, dossier) { var VS = root && root.BrioVScript || (typeof require === 'function' ? (function () { try { return require('./brio-vscript.js'); } catch (e) { return null; } })() : null); if (!VS) return { ok: false, errors: ['BrioVScript absent'] };
    var v = VS.validate(p.bvs), sl = VS.compile(p.bvs), g = gate(sl, dossier, { local: true }); return { ok: v.ok && g.ok, errors: v.errors.concat(g.bloquant), warnings: v.warnings.concat(g.avertissements), stats: v.stats, gate: g, slides: g.slides }; }
  function isGeneric(t) { var d = deacc(String(t || '')).replace(/[^a-z' ]+/g, ' ').trim(); return !d || GENERIC.test(d); }
  var api = { version: 1, isGeneric: isGeneric, intent: intent, plan: plan, study: study, gate: gate, checkQuestion: checkQuestion, validatePlan: validatePlan, exprsIn: exprsIn, normMath: normMath, _ratOf: ratOf, _ptxt: ptxt, _qtxt: qtxt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioVPlan = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
