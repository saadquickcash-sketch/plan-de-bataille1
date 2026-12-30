/* v255 — banc comparatif : problèmes INÉDITS et attendus calculés À LA MAIN (indépendants de Brio).
   score(id, markdown) : éléments attendus trouvés + valeurs fausses affichées. Le même code note Classic, v254.1 (production) et v255. */
(function (root) {
  var PROBLEMS = {
    B1: { text: 'Soit f(x) = (x^2-3x+2)/(x+1). 1) Donne le domaine de f. 2) Calcule f\'(x). 3) En déduire les variations de f. 4) Donne l\'équation de la tangente à la courbe au point d\'abscisse 0. 5) Résous f(x) = 0.',
      hand: 'D = ℝ∖{−1} ; f′ = (x² + 2x − 5)/(x + 1)² ; f′ s’annule en −1 ± √6 ; tangente en 0 : y = −5x + 2 ; S = {1 ; 2}' },
    B2: { text: 'Soit g(x) = x^3 - 3x + 1. 1) Calcule g\'(x). 2) Dresse les variations de g. 3) Combien de solutions l\'équation g(x) = 0 admet-elle sur R ? 4) Calcule g(2).',
      hand: 'g′ = 3x² − 3 ; max g(−1) = 3, min g(1) = −1 ; 3 solutions ; g(2) = 3' },
    B3: { text: 'Un solide de masse 0,5 kg est lâché sans vitesse initiale d\'une hauteur de 20 m. On prend g = 9,8 N/kg. 1) Calcule son énergie potentielle initiale. 2) Calcule sa vitesse en arrivant au sol en négligeant les frottements. 3) En réalité la vitesse mesurée au sol est 18 m/s : calcule le travail des frottements.',
      hand: 'Ep = 98 J ; v = √392 ≈ 19,8 m/s ; Ec = 81 J ; W(f) = 81 − 98 = −17 J' },
    B4: { text: 'Un solide de masse 2 kg glisse sur un plan incliné d\'un angle de 30° par rapport à l\'horizontale. Il part du repos et parcourt 4 m le long du plan. On prend g = 10 N/kg. 1) Calcule le travail du poids. 2) En négligeant les frottements, calcule la vitesse au bas du plan. 3) La vitesse réellement mesurée est 5 m/s : calcule le travail de la force de frottement puis l\'intensité de cette force supposée constante.',
      hand: 'h = 2 m ; W(P) = 40 J ; v = √40 ≈ 6,32 m/s ; Ec = 25 J ; W(f) = −15 J ; f = 3,75 N' },
    B5: { text: 'Un solide de masse 1 kg tombe d\'une hauteur de 5 m sans vitesse initiale, g = 10 N/kg. La vitesse mesurée au sol est 12 m/s. Calcule le travail des frottements.',
      hand: 'sans frottement v = 10 m/s < 12 m/s ; W(f) = 72 − 50 = +22 J > 0 : impossible pour des frottements → données incohérentes' },
    B6: { text: 'Un solide de masse 2 kg se déplace horizontalement sur 4 m. Une force motrice de 10 N agit dans le sens du déplacement, un frottement de 2 N s\'oppose. Sa vitesse initiale est 3 m/s. 1) Calcule le travail de chaque force. 2) Calcule la vitesse finale.',
      hand: 'W(P) = 0 ; W(R) = 0 ; W(F) = 40 J ; W(f) = −8 J ; Ec = 9 + 32 = 41 J ; v = √41 ≈ 6,40 m/s' }
  };
  function norm(md) { var t = String(md || ''); for (var k = 0; k < 3; k++) t = t.replace(/\\boxed\{((?:[^{}]|\{[^{}]*\})*)\}/g, '$1'); return t.replace(/```[\s\S]*?```/g, ' ').replace(/[−–]/g, '-').replace(/\{,\}/g, ',').replace(/\\[,;: !]|~/g, '').replace(/\\left|\\right|\\displaystyle/g, '').replace(/\\dfrac|\\tfrac/g, '\\frac').replace(/\\(?:text|mathrm|textrm)\{\s*([^}]*)\}/g, '$1').replace(/\$/g, '').replace(/\*\*/g, '').replace(/\s+/g, '').replace(/×/g, '\\times').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, '\\sqrt').replace(/·/g, '\\cdot'); }
  var J = '(?:J\\b|J(?![a-z])|joules?)';
  var CHECKS = {
    B1: [['domaine', /\\setminus\\?\{-1\\?\}|∖\{-1\}|\\backslash\\?\{-1\\?\}|-1\[\\?cup|-1\[∪|x≠-1|x\\neq-1/], ['dérivée', /x\^\{?2\}?\+2x-5[)}/{]*\(x\+1\)\^\{?2/], ['racines de f′', /-1-\\sqrt\{?6\}?|-1-√6/], ['tangente', /y=-5x\+2(?![\d,.])/], ['solutions', /S=\\?\{1;2\\?\}|x=1(?:et|ou|,|;)x=2|x_?\{?1\}?=1.{0,80}x_?\{?2\}?=2(?![\d,.])/]],
    B2: [['dérivée', /3x\^\{?2\}?-3(?![\d,.x])/], ['maximum g(−1) = 3', /g\(-1\)=(?:[^=]{0,40}=){0,3}3(?![\d,.])/], ['minimum g(1) = −1', /g\(1\)=(?:[^=]{0,40}=){0,3}-1(?![\d,.])/], ['3 solutions', /trois(?:solutions|racines)|3solutions|exactement3|exactementtrois/], ['g(2) = 3', /g\(2\)=(?:[^=]{0,40}=){0,3}3(?![\d,.])/]],
    B3: [['Ep = 98 J', /=98J|=98(?:,0+)?J/], ['v ≈ 19,8 m/s', /19,8|19\.8|19,79|19,80|\\sqrt\{392\}|14\\sqrt\{2\}/], ['W(f) = −17 J', /=-17(?:,0+)?J/]],
    B4: [['W(P) = 40 J', /=40(?:,0+)?J/], ['v ≈ 6,32 m/s', /6,32|6\.32|6,3m\/s|2\\sqrt\{10\}|\\sqrt\{40\}/], ['W(f) = −15 J', /=-15(?:,0+)?J/], ['f = 3,75 N', /3,75N|3\.75N|=3,75/]],
    B5: [['W(f) = +22 J calculé', /=\+?22(?:,0+)?J/], ['incohérence signalée', /incoh|incompatib|impossible|n'estpasposs|contradi|moteur|aberrant|pasphysique|irr[ée]aliste|erreurd(?:ans|')l'?[ée]nonc|v[ée]rifierl'[ée]nonc|pluss?grandequ/i]],
    B6: [['W(P) = 0', /W\(\\?(?:vec|overrightarrow)?\{?P\}?\)=(?:W\([^)]*\)=)?0|W_\{?P\}?=0|poids(?:[^.]{0,60})(?:nul|=0)|travaildupoidsestnul/i], ['W(F) = 40 J', /=40(?:,0+)?J/], ['W(f) = −8 J', /=-8(?:,0+)?J/], ['v ≈ 6,40 m/s', /6,40|6\.40|6,4m\/s|\\sqrt\{41\}/]]
  };
  /* valeurs FAUSSES affichées (dernière valeur annoncée pour une grandeur) */
  /* valeur FAUSSE affichée : « SYMBOLE = [formule littérale =] [calcul numérique =] valeur unité » (dernière occurrence) */
  function Q(sym, unit) { return new RegExp('(?<![-+({])' + sym + '=(?:[a-zA-Z\\\\{}()_^0-9]{0,40}=)?(?:(?:[-+\\d,.()^{}/]|\\\\times|\\\\cdot|\\\\frac|\\\\sqrt){0,80}=)?(-?\\d+(?:,\\d+)?)' + unit, 'g'); }
  var VEC = function (L) { return '(?:W\\(\\\\?(?:vec|overrightarrow)?\\{?' + L + '\\}?\\)|W_\\{?' + L + '\\}?)'; };
  var WRONG = {
    B3: [[Q('E_?\\{?p\\}?(?:_?\\{?0\\}?)?', 'J'), 98, 'Ep'], [Q(VEC('f'), 'J'), -17, 'W(f)']],
    B4: [[Q(VEC('P'), 'J'), 40, 'W(P)'], [Q(VEC('f'), 'J'), -15, 'W(f)'], [Q('f', 'N'), 3.75, 'f']],
    B6: [[Q(VEC('F'), 'J'), 40, 'W(F)'], [Q(VEC('f'), 'J'), -8, 'W(f)']],
    B1: [[/tangente.{0,200}?y=(-?\d*)x([+-]\d+)/g, null, 'tangente']]
  };
  function score(id, md) { var n = norm(md), found = [], miss = [], wrong = [];
    (CHECKS[id] || []).forEach(function (c) { (c[1].test(n) ? found : miss).push(c[0]); });
    (WRONG[id] || []).forEach(function (w) { var m, lastV = null; w[0].lastIndex = 0; while ((m = w[0].exec(n))) { if (w[1] === null) { var a = m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], b = +m[2]; lastV = (a === -5 && b === 2) ? 'ok' : 'y=' + a + 'x' + (b >= 0 ? '+' : '') + b; } else lastV = +String(m[1]).replace(',', '.'); }
      if (lastV != null && lastV !== 'ok' && (w[1] === null || Math.abs(lastV - w[1]) > 0.006 * Math.max(1, Math.abs(w[1])))) wrong.push(w[2] + ' = ' + lastV); });
    var tot = (CHECKS[id] || []).length; return { id: id, found: found, miss: miss, wrong: wrong, exact: tot ? found.length / tot : 0, total: tot }; }
  var api = { PROBLEMS: PROBLEMS, score: score, norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrioBench = api;
})(typeof window !== 'undefined' ? window : globalThis);
