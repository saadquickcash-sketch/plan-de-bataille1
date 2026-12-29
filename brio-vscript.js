/* =========================================================================
   BRIO — VIDEO INTELLIGENCE 2.0 : scénarios pédagogiques audiovisuels (format BVS v1, v245)
   Un scénario n'est pas du texte réparti sur des diapositives : c'est une PROGRESSION (objectifs, prérequis,
   intuition → construction → formalisation → exemple / contre-exemple → question → bilan) dont chaque scène porte
   une narration courte, des équations, une FIGURE CALCULÉE et des ACTIONS synchronisées sur un mot de la narration.
   • validate(sc) : structure, synchronisation (chaque mot d'ancrage existe dans la narration), éléments et actions
     connus, calculs revérifiés (brio-verify.js), questions bien formées, durée cohérente avec le format demandé.
   • compile(sc)  : scénario → diapositives du moteur vidéo existant (voix, sous-titres, export MP4, lecteur interactif).
   • PILOTS       : 3 scénarios de référence (démonstration mathématique, phénomène physique, remédiation).
   • remediation(diag) : construit une remédiation PERSONNALISÉE à partir du diagnostic Brio Intelligence.
   • prompt(...)  : consigne qui demande à l'IA un scénario BVS (chemin Brio 2.0, avec repli automatique).
========================================================================= */
(function (root) {
  'use strict';
  var ROLES = ['accroche', 'intuition', 'construction', 'formalisation', 'demonstration', 'exemple', 'contre-exemple', 'application', 'question', 'bilan'];
  var ELS = { courbe: ['f'], point: ['x'], tangente: ['f', 'x0'], secante: ['f', 'x0', 'h'], aire: ['f', 'a', 'b'], droite: ['a', 'b'], plan: [], bloc: ['sur'], force: ['sur', 'type'], angleW: [], barres: ['items'], arbre: ['branches'], etiquette: ['texte'], asymptote: [], axe: ['min', 'max'], ecart: ['f', 'g', 'x'], valeur: ['f'] };   /* v251 : valeur calculée en direct (simulation) */   /* v250 : asymptotes, droite des réels, écart courbe/asymptote */
  var FAITS = ['apparait', 'trace', 'anime', 'surligne', 'efface'];
  var LEN = { capsule: [40, 150], approfondie: [120, 330], cours: [300, 720] };
  function deacc(s) { try { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'"); } catch (e) { return String(s || '').toLowerCase(); } }
  function words(s) { return String(s || '').split(/\s+/).filter(Boolean).length; }
  function V() { return (root && root.BrioVerify) || (typeof require === 'function' ? (function () { try { return require('./brio-verify.js'); } catch (e) { return null; } })() : null); }
  function texPlain(s) { return String(s || '').replace(/\\text\{([^}]*)\}/g, ' $1').replace(/\\(vec|overrightarrow)\{([^}]*)\}/g, '$2').replace(/\\(sin|cos|tan|lim|ln)\b/g, '$1 ').replace(/_\{?[a-zA-Z0-9]+\}?/g, ''); }
  /* ---------- validation ---------- */
  function validate(sc, opt) { opt = opt || {}; var err = [], warn = [], stat = { scenes: 0, mots: 0, actions: 0, figures: 0, equations: 0, questions: 0, calculs: 0 }, ver = V();
    if (!sc || typeof sc !== 'object') return { ok: false, errors: ['scénario absent'], warnings: [], stats: stat };
    if (sc.bvs !== 1) err.push('version de format absente (bvs: 1)');
    if (!sc.titre || String(sc.titre).length > 90) err.push('titre manquant ou trop long');
    if (!Array.isArray(sc.objectifs) || !sc.objectifs.length) err.push('aucun objectif pédagogique');
    var S = Array.isArray(sc.scenes) ? sc.scenes : []; if (S.length < 3 || S.length > 16) err.push('3 à 16 scènes attendues (' + S.length + ')');
    var roles = S.map(function (s) { return s && s.role; }); if (roles.indexOf('intuition') < 0 && roles.indexOf('accroche') < 0) warn.push('aucune scène d’intuition avant la formalisation');
    var iF = roles.indexOf('formalisation'), iI = roles.indexOf('intuition'); if (iF >= 0 && iI >= 0 && iF < iI) err.push('la formalisation arrive avant l’intuition');
    if (roles.indexOf('question') < 0) warn.push('aucune question de compréhension');
    S.forEach(function (s, i) { var tag = 'scène ' + (i + 1) + (s && s.titre ? ' « ' + String(s.titre).slice(0, 30) + ' »' : ''); if (!s || typeof s !== 'object') { err.push(tag + ' invalide'); return; } stat.scenes++;
      if (ROLES.indexOf(s.role) < 0) err.push(tag + ' : rôle inconnu « ' + s.role + ' »');
      if (s.role !== 'question' && !String(s.narration || '').trim()) err.push(tag + ' : narration vide');
      var w = words(s.narration); stat.mots += w; if (w > 75) err.push(tag + ' : narration trop longue (' + w + ' mots, 75 au plus)'); else if (w > 55) warn.push(tag + ' : narration longue (' + w + ' mots)');
      var eqs = Array.isArray(s.equations) ? s.equations : []; stat.equations += eqs.length; if (eqs.length > 4) err.push(tag + ' : plus de 4 équations sur une scène (trop dense)');
      if (ver) { [s.narration].concat(eqs.map(texPlain), s.question ? [s.question.exp] : []).forEach(function (t) { if (!t) return; var bad = ver.check(String(t)); stat.calculs += (String(t).match(/=/g) || []).length; bad.forEach(function (x) { err.push(tag + ' : calcul faux — ' + x.expr + ' = ' + x.shown + ' (et non ' + x.given + ')'); }); }); }
      if (s.role === 'question') { var q = s.question; stat.questions++; if (!q || !q.q || !Array.isArray(q.choix) || q.choix.length < 2 || q.choix.length > 4 || !(q.ans >= 0 && q.ans < q.choix.length)) err.push(tag + ' : question mal formée (2 à 4 choix, réponse valide)'); else if (!q.exp) warn.push(tag + ' : question sans explication'); }
      var f = s.figure; if (f) { stat.figures++; var ids = {}, nar = deacc(s.narration);
        if (f.repere && !(Array.isArray(f.repere.x) && Array.isArray(f.repere.y) && +f.repere.x[0] < +f.repere.x[1] && +f.repere.y[0] < +f.repere.y[1])) err.push(tag + ' : repère invalide');
        (f.el || []).forEach(function (e) { if (!e || !e.id || ids[e.id]) { err.push(tag + ' : élément sans identifiant unique'); return; } ids[e.id] = e; var need = ELS[e.t]; if (!need) { err.push(tag + ' : élément inconnu « ' + e.t + ' »'); return; }
          need.forEach(function (k) { if (e[k] == null) err.push(tag + ' : « ' + e.id + ' » sans ' + k); });
          if (e.t === 'asymptote' && e.x == null && (e.a == null || e.b == null)) err.push(tag + ' : asymptote sans équation (x = … ou y = a x + b)');
          if ((e.t === 'courbe' || e.t === 'point' || e.t === 'tangente' || e.t === 'secante' || e.t === 'aire' || e.t === 'asymptote' || e.t === 'ecart') && !f.repere) err.push(tag + ' : « ' + e.id + ' » demande un repère');
          if (e.f && opt.compile) { try { var fn = opt.compile(String(e.f)), y = fn(f.repere ? (+f.repere.x[0] + +f.repere.x[1]) / 2 + .123 : .5); if (!isFinite(y)) warn.push(tag + ' : « ' + e.id + ' » non défini au milieu du repère'); } catch (x) { err.push(tag + ' : fonction illisible « ' + e.f + ' »'); } } });
        (f.act || []).forEach(function (a) { stat.actions++; if (!a || !ids[a.cible]) { err.push(tag + ' : action sur un élément inexistant « ' + (a && a.cible) + ' »'); return; } if (FAITS.indexOf(a.fait) < 0) err.push(tag + ' : action inconnue « ' + a.fait + ' »');
          if (a.fait === 'anime' && (!a.prop || !isFinite(+a.a))) err.push(tag + ' : animation de « ' + a.cible + ' » sans propriété ni valeur finale');
          if (a.at && typeof a.at === 'object') { var k = a.at.mot ? nar.indexOf(deacc(a.at.mot)) : -1; if (k < 0) err.push(tag + ' : mot d’ancrage « ' + (a.at && a.at.mot) + ' » absent de la narration (synchronisation impossible)'); else if (a.fait !== 'surligne' && k / Math.max(1, nar.length) > .85) warn.push(tag + ' : « ' + a.at.mot + ' » arrive en toute fin de narration — l’animation risque de ne pas être vue'); }
          else if (!(typeof a.at === 'number' && a.at >= 0 && a.at < 40)) err.push(tag + ' : instant d’action invalide'); });
        if (!(f.act || []).length) warn.push(tag + ' : figure sans animation'); } });
    var est = Math.round(stat.mots / 2.6 + S.length * 1.6), L = LEN[sc.niveau] || LEN.capsule; stat.duree = est;
    if (est < L[0] * .7 || est > L[1] * 1.25) warn.push('durée estimée ' + est + ' s, hors de la plage du format « ' + (sc.niveau || 'capsule') + ' » (' + L[0] + '–' + L[1] + ' s)');
    return { ok: !err.length, errors: err, warnings: warn, stats: stat }; }
  /* ---------- compilation vers le moteur vidéo existant ---------- */
  var KIND = { accroche: 'intro', intuition: 'cours', construction: 'cours', formalisation: 'cours', demonstration: 'cours', exemple: 'exemple', 'contre-exemple': 'exemple', application: 'exercice', bilan: 'cours' };
  function compile(sc) { var out = [];
    (sc.scenes || []).forEach(function (s, i) {
      if (s.role === 'question') { out.push({ t: s.titre || 'À toi de jouer', kind: 'question', q: { q: s.question.q, choices: s.question.choix.slice(0, 4), ans: +s.question.ans, exp: s.question.exp || '', ids: s.question.ids ? s.question.ids.slice(0, 4) : undefined, ansId: s.question.ansId || undefined }, say: s.narration || '', faits: s.faits || undefined, objectif: s.objectif || undefined }); if (s.verif) out[out.length - 1].q.verif = JSON.parse(JSON.stringify(s.verif)); return; }
      var sl = { t: s.titre || '', kind: KIND[s.role] || 'cours', say: s.narration || '', steps: (s.equations || []).slice(0, 4) };
      ['tv', 'ts', 'vspec', 'morph', 'scene', 'objectif', 'faits', 'composition', 'duree_min'].forEach(function (k) { if (s[k] != null) sl[k] = JSON.parse(JSON.stringify(s[k])); });   /* v250 : contrat étendu, rétrocompatible */
      if (s.figure) { sl.fig = JSON.parse(JSON.stringify(s.figure)); if (!sl.fig.titre) sl.fig.titre = s.titre || ''; }
      if (i === 0 && s.role === 'accroche') sl.kind = s.figure ? 'cours' : 'intro';   /* v250 : une accroche AVEC figure montre la fonction et sa courbe dès la 1re image (pas de carte titre générique) */
      if (s.genre) sl.kind = s.genre;
      out.push(sl); });
    if (!out.length || out[out.length - 1].kind !== 'outro') out.push({ t: 'À toi de jouer', kind: 'outro', say: sc.fin || 'Refais le raisonnement seul, puis teste-toi avec un QCM sur ce chapitre.' });
    return out; }
  /* ---------- 3 scénarios pilotes (données vérifiées) ---------- */
  var R1 = { x: [-1, 3.2], y: [-1.2, 7] };
  var PILOTS = {
    derivee: { bvs: 1, titre: 'Le nombre dérivé : de la sécante à la tangente', matiere: 'maths', chapitre: 'maths:9', niveau: 'capsule', public: '1re Bac Sciences Maths',
      objectifs: ['Comprendre le nombre dérivé comme limite de la pente des sécantes', 'Calculer f′(a) pour f(x) = x²', 'Reconnaître une fonction non dérivable (|x| en 0)'], prerequis: ['maths:7', 'maths:2'],
      scenes: [
        { role: 'intuition', titre: 'La pente d’une courbe en un point ?', narration: 'Sur une droite, la pente est la même partout. Sur la parabole y égale x au carré, elle change d’un point à l’autre. Comment mesurer la pente au point A, d’abscisse un ?',
          figure: { repere: R1, el: [{ id: 'c', t: 'courbe', f: 'x^2', label: 'y = x²' }, { id: 'A', t: 'point', x: 1, f: 'x^2', label: 'A' }],
            act: [{ at: { mot: 'parabole' }, cible: 'c', fait: 'trace', duree: 1.6 }, { at: { mot: 'point A' }, cible: 'A', fait: 'apparait' }, { at: { mot: 'mesurer' }, cible: 'A', fait: 'surligne', duree: 1.2 }] } },
        { role: 'construction', titre: 'On approche avec des sécantes', narration: 'Prenons un second point M, d’abscisse un plus h. La droite AM est une sécante : sa pente vaut deux plus h. Quand h diminue, M glisse vers A et la sécante pivote.',
          equations: ['$\\dfrac{f(1+h)-f(1)}{h} = \\dfrac{2h+h^2}{h}$', '$= 2+h$ — pente de (AM)'],
          figure: { repere: R1, el: [{ id: 'c', t: 'courbe', f: 'x^2', label: 'y = x²', visible: true }, { id: 'A', t: 'point', x: 1, f: 'x^2', label: 'A', visible: true }, { id: 's', t: 'secante', f: 'x^2', x0: 1, h: 2, labelM: 'M', affiche: 'h = {h} · pente (AM) = {pente}' }],
            act: [{ at: { mot: 'sécante' }, cible: 's', fait: 'trace', duree: 1 }, { at: { mot: 'diminue' }, cible: 's', fait: 'anime', prop: 'h', de: 2, a: .05, duree: 3.6 }] } },
        { role: 'formalisation', titre: 'La limite : le nombre dérivé', narration: 'Quand h tend vers zéro, la sécante devient la tangente en A, et sa pente deux plus h tend vers deux. Ce nombre est le nombre dérivé de f en un, noté f prime de un.',
          equations: ['$f\'(1) = \\lim_{h \\to 0} (2+h) = 2$', '$T : y = f\'(1)(x-1) + f(1) = 2x - 1$'],
          figure: { repere: R1, el: [{ id: 'c', t: 'courbe', f: 'x^2', visible: true }, { id: 'A', t: 'point', x: 1, f: 'x^2', label: 'A', visible: true }, { id: 't', t: 'tangente', f: 'x^2', x0: 1, col: 'c' }, { id: 'lb', t: 'etiquette', x: -.8, y: 5.6, texte: 'f′(1) = 2 : pente de la tangente', col: 'c' }],
            act: [{ at: { mot: 'tangente' }, cible: 't', fait: 'trace', duree: 1.2 }, { at: { mot: 'nombre dérivé' }, cible: 'lb', fait: 'apparait' }] } },
        { role: 'contre-exemple', titre: 'Contre-exemple : |x| en 0', narration: 'Ce n’est pas toujours possible. Pour la valeur absolue en zéro, les sécantes de droite ont une pente égale à un, celles de gauche une pente égale à moins un. Les deux limites diffèrent : la fonction n’est pas dérivable en zéro.',
          figure: { repere: { x: [-2.2, 2.2], y: [-.6, 2.4] }, el: [{ id: 'c', t: 'courbe', f: 'abs(x)', label: 'y = |x|' }, { id: 'd', t: 'secante', f: 'abs(x)', x0: 0, h: 1.5, col: 'c', affiche: 'à droite : pente = {pente}' }, { id: 'g', t: 'secante', f: 'abs(x)', x0: 0, h: -1.5, col: 'd', affiche: 'à gauche : pente = {pente}', pos: 'bas' }],
            act: [{ at: 0.2, cible: 'c', fait: 'trace', duree: 1 }, { at: { mot: 'de droite' }, cible: 'd', fait: 'anime', prop: 'h', de: 1.5, a: .1, duree: 2 }, { at: { mot: 'de gauche' }, cible: 'g', fait: 'anime', prop: 'h', de: -1.5, a: -.1, duree: 2 }] } },
        { role: 'question', titre: 'À toi de jouer', question: { q: 'Pour f(x) = x², que vaut f′(3) ?', choix: ['3', '6', '9', '2'], ans: 1, exp: 'La pente des sécantes en 3 vaut 6 + h, qui tend vers 6 : f′(3) = 6.' } },
        { role: 'bilan', titre: 'À retenir', narration: 'Le nombre dérivé est la limite de la pente des sécantes : c’est la pente de la tangente. Pour x au carré, en a, il vaut deux a.', equations: ['$f\'(a) = \\lim_{h \\to 0} \\dfrac{f(a+h) - f(a)}{h}$', '$f(x) = x^2 \\Rightarrow f\'(a) = 2a$'] }] },
    tec: { bvs: 1, titre: 'Théorème de l’énergie cinétique : un bloc sur un plan incliné', matiere: 'pc', chapitre: 'pc:2', niveau: 'capsule', public: '1re Bac Sciences Maths',
      objectifs: ['Identifier les forces qui travaillent', 'Appliquer le théorème de l’énergie cinétique', 'En déduire une vitesse'], prerequis: ['pc:1'],
      scenes: [
        { role: 'intuition', titre: 'D’où vient l’énergie du bloc ?', narration: 'Un bloc de deux kilogrammes part du repos en haut d’un plan incliné à trente degrés, sans frottement. En glissant, il accélère : son énergie cinétique augmente. D’où vient cette énergie ?',
          figure: { el: [{ id: 'p', t: 'plan', angle: 30, angleLabel: 'α = 30°' }, { id: 'b', t: 'bloc', sur: 'p', s: 0, label: '2 kg' }], act: [{ at: .2, cible: 'p', fait: 'trace', duree: .9 }, { at: { mot: 'bloc' }, cible: 'b', fait: 'apparait' }, { at: { mot: 'glissant' }, cible: 'b', fait: 'anime', prop: 's', de: 0, a: 1, duree: 2.6 }] } },
        { role: 'construction', titre: 'Les forces et le déplacement', narration: 'Deux forces agissent : le poids P, vertical, et la réaction R du plan, perpendiculaire au plan. Le déplacement, lui, suit la pente.',
          figure: { el: [{ id: 'p', t: 'plan', angle: 30, visible: true }, { id: 'b', t: 'bloc', sur: 'p', s: .35, visible: true }, { id: 'P', t: 'force', sur: 'b', type: 'poids', label: 'P', norme: .26, col: 'd' }, { id: 'R', t: 'force', sur: 'b', type: 'reaction', label: 'R', norme: .22, col: 'b' }, { id: 'd', t: 'force', sur: 'b', type: 'deplacement', label: 'd', norme: .2, col: 'c' }],
            act: [{ at: { mot: 'poids' }, cible: 'P', fait: 'trace', duree: .7 }, { at: { mot: 'réaction' }, cible: 'R', fait: 'trace', duree: .7 }, { at: { mot: 'déplacement' }, cible: 'd', fait: 'trace', duree: .7 }] } },
        { role: 'demonstration', titre: 'Quelles forces travaillent ?', narration: 'La réaction est perpendiculaire au déplacement : son travail est nul. Le poids, lui, travaille : W de P égale m g d sinus alpha, soit quarante joules.',
          equations: ['$W(\\vec R) = 0$ — réaction perpendiculaire au déplacement', '$W(\\vec P) = m g\\, d \\sin\\alpha$', '$= 2 \\times 10 \\times 4 \\times 0{,}5 = 40\\ \\text{J}$'],
          figure: { el: [{ id: 'p', t: 'plan', angle: 30, visible: true }, { id: 'b', t: 'bloc', sur: 'p', s: .35, visible: true }, { id: 'P', t: 'force', sur: 'b', type: 'poids', label: 'P', norme: .26, col: 'd', visible: true }, { id: 'R', t: 'force', sur: 'b', type: 'reaction', label: 'R', norme: .22, col: 'b', visible: true }, { id: 'd', t: 'force', sur: 'b', type: 'deplacement', label: 'd', norme: .2, col: 'c', visible: true }],
            act: [{ at: { mot: 'nul' }, cible: 'R', fait: 'surligne', duree: 1.3 }, { at: { mot: 'travaille' }, cible: 'P', fait: 'surligne', duree: 1.3 }] } },
        { role: 'formalisation', titre: 'Le théorème de l’énergie cinétique', narration: 'La variation d’énergie cinétique égale la somme des travaux : Ec en B moins zéro égale quarante joules. Pendant la descente, l’énergie potentielle se transforme en énergie cinétique.',
          equations: ['$E_c(B) - E_c(A) = W(\\vec P) + W(\\vec R) = 40 + 0 = 40\\ \\text{J}$'],
          figure: { el: [{ id: 'p', t: 'plan', angle: 30, visible: true, L: .6 }, { id: 'b', t: 'bloc', sur: 'p', s: 0, visible: true }, { id: 'e', t: 'barres', lie: 'b', max: 45, unite: 'J', x: .7, items: [['Ec', 0, 40, 'a'], ['Epp', 40, 0, 'b'], ['Em', 40, 40, 'c']] }],
            act: [{ at: { mot: 'variation' }, cible: 'e', fait: 'apparait' }, { at: { mot: 'descente' }, cible: 'b', fait: 'anime', prop: 's', de: 0, a: 1, duree: 3 }] } },
        { role: 'application', titre: 'La vitesse en bas du plan', narration: 'On en déduit la vitesse en bas : un demi de m v carré égale quarante, donc v égale racine de quarante, environ six virgule trois mètres par seconde.',
          equations: ['$\\tfrac12 m v_B^2 = 40$', '$v_B = \\sqrt{\\tfrac{2 \\times 40}{2}} = \\sqrt{40} \\approx 6{,}3\\ \\text{m/s}$'] },
        { role: 'question', titre: 'À toi de jouer', question: { q: 'Même plan, mais une force de frottement f = 2 N s’oppose au mouvement. Ec en B vaut :', choix: ['40 J', '32 J', '48 J', '8 J'], ans: 1, exp: 'W(f) = −f × d = −2 × 4 = −8 J, donc Ec(B) = 40 − 8 = 32 J.' } },
        { role: 'bilan', titre: 'À retenir', narration: 'Une force perpendiculaire au déplacement ne travaille pas. La variation d’énergie cinétique égale la somme des travaux des forces extérieures.', equations: ['$\\Delta E_c = \\sum W(\\vec F_{ext})$'] }] }
  };
  /* ---------- remédiation PERSONNALISÉE (diagnostic Brio Intelligence) ---------- */
  function remediation(diag) { diag = diag || {}; var weak = (diag.weak || []).filter(function (c) { return c.key === 'pc:1' || c.key === 'pc:2'; })[0]; if (!weak) return null;
    var err = (weak.errNotes || []).filter(function (n) { return /signe|n[ée]gati|r[ée]sistant|W\(/i.test(n); })[0] || '', low = weak.m < .35, pct = Math.round(weak.m * 100);
    var hook = err ? 'Dans ton travail, Brio a relevé : « ' + err.replace(/\s+/g, ' ').slice(0, 90) + ' ». On reprend le signe du travail, pas à pas.' : 'Ta maîtrise de « ' + weak.title + ' » est estimée à ' + pct + ' %. On reprend le signe du travail, pas à pas.';
    var scenes = [{ role: 'accroche', titre: 'Le signe du travail', narration: hook }];
    if (low) scenes.push({ role: 'intuition', titre: 'Tout dépend de l’angle', narration: 'Le travail d’une force constante vaut F fois d fois cosinus alpha, avec alpha l’angle entre la force et le déplacement. Si la force accompagne le mouvement, le travail est moteur. À quatre-vingt-dix degrés, il est nul. Au-delà, il devient résistant : c’est le signe du cosinus qui décide.',
      equations: ['$W(\\vec F) = F \\cdot d \\cdot \\cos\\alpha$'],
      figure: { el: [{ id: 'w', t: 'angleW', angle: 0, labelF: 'F', labelD: 'déplacement' }], act: [{ at: .2, cible: 'w', fait: 'apparait' }, { at: { mot: 'accompagne' }, cible: 'w', fait: 'anime', prop: 'angle', de: 0, a: 35, duree: 1.4 }, { at: { mot: 'quatre-vingt-dix' }, cible: 'w', fait: 'anime', prop: 'angle', de: 35, a: 90, duree: 1.4 }, { at: { mot: 'au-delà' }, cible: 'w', fait: 'anime', prop: 'angle', de: 90, a: 160, duree: 1.6 }] } });
    scenes.push({ role: 'construction', titre: 'Une force de freinage', narration: 'Pour une voiture qui freine, la force de freinage est opposée au déplacement : alpha vaut cent quatre-vingts degrés, et cosinus alpha vaut moins un. Le travail est donc négatif.',
      equations: ['$W(\\vec f) = f \\cdot d \\cdot \\cos 180° = -f \\cdot d$'],
      figure: { el: [{ id: 'w', t: 'angleW', angle: 120, labelF: 'f', labelD: 'déplacement' }], act: [{ at: .1, cible: 'w', fait: 'apparait' }, { at: { mot: 'opposée' }, cible: 'w', fait: 'anime', prop: 'angle', de: 120, a: 180, duree: 1.5 }] } });
    scenes.push({ role: 'demonstration', titre: 'Le théorème de l’énergie cinétique le confirme', narration: 'La voiture s’arrête : son énergie cinétique finale est nulle. Le théorème donne W de f égale zéro moins deux cent mille, soit moins deux cent mille joules.',
      equations: ['$W(\\vec f) = E_c(f) - E_c(i) = 0 - 200\\,000 = -200\\,000\\ \\text{J}$'] });
    scenes.push({ role: 'question', titre: 'Vérifie ta compréhension', question: { q: 'Une force fait un angle de 120° avec le déplacement. Son travail est :', choix: ['moteur', 'nul', 'résistant'], ans: 2, exp: 'cos 120° = −0,5 < 0 : le travail est résistant (négatif).' } });
    scenes.push({ role: 'bilan', titre: 'À retenir', narration: 'Le signe du travail vient du cosinus de l’angle. Une force qui freine fait toujours un travail négatif.', equations: ['$\\alpha > 90° \\Rightarrow W < 0$ : travail résistant'] });
    return { bvs: 1, titre: 'Remédiation : le signe du travail', matiere: 'pc', chapitre: weak.key, niveau: 'capsule', personnalise: { chapitre: weak.key, maitrise: pct, erreur: err || null, approfondi: low },
      objectifs: ['Relier le signe du travail à l’angle force / déplacement', 'Corriger l’erreur relevée'], prerequis: ['pc:1'], scenes: scenes }; }
  /* ---------- consigne pour l'IA (chemin Brio 2.0, repli automatique si le scénario ne passe pas la validation) ---------- */
  function prompt(topic, ctx) { return 'Tu es le réalisateur pédagogique de Brio (1re Bac Sciences Maths, programme marocain). Conçois un SCÉNARIO VIDÉO au format JSON « BVS v1 », et rien d’autre (pas de texte autour).\n'
    + 'Progression : intuition AVANT formalisation, exemples progressifs, au moins un contre-exemple si la notion s’y prête, une question de compréhension, un bilan. Chaque narration fait au plus 55 mots, en français parlé (nombres en lettres si la voix les lit), sans LaTeX.\n'
    + 'Schéma : {"bvs":1,"titre":"…","matiere":"maths|pc","niveau":"capsule|approfondie|cours","objectifs":["…"],"prerequis":["…"],"scenes":[{"role":"accroche|intuition|construction|formalisation|demonstration|exemple|contre-exemple|application|question|bilan","titre":"…","narration":"…","equations":["$…$ — justification"],"figure":{"repere":{"x":[a,b],"y":[c,d]},"el":[…],"act":[…]},"question":{"q":"…","choix":["…"],"ans":0,"exp":"…"}}]}\n'
    + 'Éléments de figure (« t ») : courbe{f}, point{x,f}, tangente{f,x0}, secante{f,x0,h,affiche:"pente = {pente}"}, aire{f,a,b}, droite{a:[x,y],b:[x,y]}, etiquette{x,y,texte} ; physique (coordonnées 0..1) : plan{angle}, bloc{sur,s}, force{sur,type:poids|reaction|frottement|deplacement,label,norme}, angleW{angle}, barres{lie,items:[[label,debut,fin]],max,unite}, arbre{branches:[{label,p,sous:[{label,p}]}]}. f en syntaxe calculatrice (x^2, sqrt(x), abs(x), sin(x)).\n'
    + 'Actions (« act ») : {"at":{"mot":"un mot EXACT de la narration de la scène"},"cible":"id","fait":"apparait|trace|anime|surligne|efface","prop":"h|x|s|angle","de":…,"a":…,"duree":…}. Chaque animation explique quelque chose : rien de décoratif.\n'
    + 'Exactitude : chaque calcul écrit doit être juste (il sera recalculé), aucune référence inventée.' + (ctx ? '\nPROFIL DE L’ÉLÈVE : ' + ctx : '') + '\nSUJET : ' + String(topic || '').slice(0, 300); }
  function parse(text) { try { var s = String(text || '').replace(/^```(?:json)?|```$/gm, '').trim(), i = s.indexOf('{'), j = s.lastIndexOf('}'); if (i < 0 || j <= i) return null; return JSON.parse(s.slice(i, j + 1)); } catch (e) { return null; } }
  var api = { validate: validate, compile: compile, pilots: PILOTS, remediation: remediation, prompt: prompt, parse: parse, roles: ROLES, elements: Object.keys(ELS), version: 1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioVScript = api;
})(typeof window !== 'undefined' ? window : null);
