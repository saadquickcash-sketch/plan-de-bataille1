/* ===================================================================
   Brio — BANQUE DE CONTRÔLES de MATHÉMATIQUES (1ère Bac Sciences Maths)
   Un contrôle par chapitre du programme officiel marocain, au format des
   vrais devoirs surveillés (exercices indépendants, barème sur 20,
   questions « Montrer que… / En déduire… »), corrigé détaillé.
   Chaque exercice est rattaché à son chapitre (champ ch = index dans
   EDU_SUBJECTS.maths.chapters) : le mode « Contrôle demain » compose un
   contrôle blanc sur les chapitres choisis par l'élève.
   Notation Unicode (x², √, π, ∈…) — valeurs vérifiées par calcul.
   =================================================================== */
(function () {
  var E = (window.PB_EXAMS = window.PB_EXAMS || []);
  var DEF = `Contrôle de mathématiques, 1ère année du baccalauréat Sciences Maths. Les exercices sont indépendants. Toute réponse doit être justifiée ; la rigueur et la clarté de la rédaction sont prises en compte. Calculatrice non autorisée.`;
  function C(o) { o.subject = 'maths'; o.matiere = 'Mathématiques'; o.coef = 9; o.official = false; o.kind = 'contrôle'; o.ctrl = true; o.session = 'Contrôle'; o.total = 20; o.durationMin = o.durationMin || 60; o.consignes = o.consignes || DEF; E.push(o); }
  function S(titre, points, ch, qs) { return { titre: titre, points: points, ch: ch, questions: qs }; }
  function Q(q, points, correction, lines) { return { q: q, points: points, lines: lines || 5, correction: correction }; }

  /* ============================ SEMESTRE 1 ============================ */

  C({ id: 'ctrl-m-logique', semestre: 1, chapters: [0], label: `Contrôle — Notions de logique`, sections: [
    S(`Exercice 1 — Quantificateurs et négations`, 5, [0], [
      Q(`On considère la proposition P : (∀x ∈ ℝ)(∃y ∈ ℝ) : x < y². Écrire la négation de P, puis dire si P est vraie en justifiant.`, 1.5,
        `<b>Négation :</b> (∃x ∈ ℝ)(∀y ∈ ℝ) : x ≥ y².<br><b>P est vraie :</b> soit x ∈ ℝ ; en prenant y = |x| + 1, on a y² = (|x| + 1)² ≥ |x| + 1 > |x| ≥ x. Donc x < y².`, 4),
      Q(`La proposition Q : (∃x ∈ ℝ) : x² − 3x + 4 = 0 est-elle vraie ? Justifier, puis écrire sa négation.`, 1.5,
        `Le discriminant vaut Δ = (−3)² − 4×1×4 = 9 − 16 = −7 < 0 : l'équation n'a aucune solution réelle. <b>Q est fausse.</b><br><b>Négation (vraie) :</b> (∀x ∈ ℝ) : x² − 3x + 4 ≠ 0.`, 4),
      Q(`Déterminer la valeur de vérité de la proposition : (∀n ∈ ℕ) : n² + n est pair.`, 2,
        `<b>Vraie.</b> n² + n = n(n + 1) est le produit de deux entiers consécutifs : l'un des deux est pair, donc le produit est pair.<br><i>Variante :</i> si n = 2k, n(n+1) = 2k(2k+1) ; si n = 2k+1, n(n+1) = (2k+1)(2k+2) = 2(2k+1)(k+1).`, 4)
    ]),
    S(`Exercice 2 — Modes de raisonnement`, 8, [0], [
      Q(`Montrer par récurrence que pour tout n ∈ ℕ : 3ⁿ ≥ 1 + 2n.`, 2.5,
        `<b>Initialisation (n = 0) :</b> 3⁰ = 1 et 1 + 2×0 = 1 : 1 ≥ 1 ✓.<br><b>Hérédité :</b> supposons 3ⁿ ≥ 1 + 2n pour un n ∈ ℕ. Alors 3ⁿ⁺¹ = 3×3ⁿ ≥ 3(1 + 2n) = 3 + 6n.<br>Or 3 + 6n ≥ 3 + 2n = 1 + 2(n + 1) car 6n ≥ 2n. Donc 3ⁿ⁺¹ ≥ 1 + 2(n + 1).<br><b>Conclusion :</b> pour tout n ∈ ℕ, 3ⁿ ≥ 1 + 2n.`, 8),
      Q(`Soit x ∈ ]−1 ; +∞[ avec x ≠ 0. Montrer par l'absurde que √(1 + x) ≠ 1 + x/2.`, 2,
        `Supposons √(1 + x) = 1 + x/2. En élevant au carré : 1 + x = 1 + x + x²/4, donc x²/4 = 0, c'est-à-dire x = 0.<br>Cela contredit l'hypothèse x ≠ 0. <b>Donc √(1 + x) ≠ 1 + x/2.</b>`, 6),
      Q(`Soient x et y deux réels. Montrer par contraposée que : x ≠ y ⇒ x³ ≠ y³.`, 2,
        `La contraposée est : <b>x³ = y³ ⇒ x = y</b>.<br>Supposons x³ = y³ : alors x³ − y³ = (x − y)(x² + xy + y²) = 0.<br>Or x² + xy + y² = (x + y/2)² + 3y²/4 ≥ 0, et il n'est nul que si y = 0 et x + y/2 = 0, soit x = y = 0.<br>Donc soit x − y = 0, soit x = y = 0 : dans les deux cas <b>x = y</b>. La contraposée est vraie, donc l'implication aussi.`, 7),
      Q(`Montrer, en distinguant des cas, que pour tout x ∈ ℝ : |x − 1| + |x + 1| ≥ 2.`, 1.5,
        `• Si x ≤ −1 : |x − 1| + |x + 1| = (1 − x) + (−x − 1) = −2x ≥ 2.<br>• Si −1 ≤ x ≤ 1 : = (1 − x) + (x + 1) = 2 ≥ 2.<br>• Si x ≥ 1 : = (x − 1) + (x + 1) = 2x ≥ 2.<br>Dans tous les cas, <b>|x − 1| + |x + 1| ≥ 2</b>.`, 6)
    ]),
    S(`Exercice 3 — Équivalences et inégalités`, 7, [0], [
      Q(`Montrer que pour tous réels a et b : a² + b² ≥ 2ab. En déduire que pour tous réels a > 0 et b > 0 : a/b + b/a ≥ 2.`, 2,
        `a² + b² − 2ab = (a − b)² ≥ 0, donc <b>a² + b² ≥ 2ab</b>.<br>Pour a, b > 0, on divise par ab > 0 : (a² + b²)/(ab) ≥ 2, soit <b>a/b + b/a ≥ 2</b>.`, 5),
      Q(`Soit x ∈ ℝ. Montrer l'équivalence : x² − 5x + 6 ≤ 0 ⟺ x ∈ [2 ; 3].`, 2.5,
        `x² − 5x + 6 = (x − 2)(x − 3). Un produit de deux facteurs est négatif ou nul si et seulement si ils sont de signes contraires ou l'un est nul :<br>(x − 2)(x − 3) ≤ 0 ⟺ x − 2 ≥ 0 et x − 3 ≤ 0 (l'autre cas, x ≤ 2 et x ≥ 3, est impossible) ⟺ 2 ≤ x ≤ 3.<br>Donc <b>x² − 5x + 6 ≤ 0 ⟺ x ∈ [2 ; 3]</b>.`, 5),
      Q(`Résoudre dans ℝ l'équation √(x + 3) = x + 1.`, 2.5,
        `<b>Conditions :</b> x + 3 ≥ 0 et, une racine étant positive, x + 1 ≥ 0, soit x ≥ −1.<br>Pour x ≥ −1 : √(x + 3) = x + 1 ⟺ x + 3 = (x + 1)² ⟺ x² + x − 2 = 0 ⟺ (x − 1)(x + 2) = 0 ⟺ x = 1 ou x = −2.<br>x = −2 ne vérifie pas x ≥ −1 : il est rejeté. <i>Vérification :</i> √4 = 2 = 1 + 1 ✓.<br><b>S = {1}</b>.`, 6)
    ])
  ]});

  C({ id: 'ctrl-m-ensembles', semestre: 1, chapters: [1], label: `Contrôle — Ensembles et applications`, sections: [
    S(`Exercice 1 — Ensembles`, 6, [1], [
      Q(`On pose A = {x ∈ ℝ : |2x − 1| < 3} et B = {x ∈ ℝ : x² ≤ 4}. Écrire A et B sous forme d'intervalles.`, 1.5,
        `|2x − 1| < 3 ⟺ −3 < 2x − 1 < 3 ⟺ −2 < 2x < 4 ⟺ −1 < x < 2, donc <b>A = ]−1 ; 2[</b>.<br>x² ≤ 4 ⟺ −2 ≤ x ≤ 2, donc <b>B = [−2 ; 2]</b>.`, 4),
      Q(`Déterminer A ∩ B, A ∪ B et B privé de A (noté B \\ A).`, 1.5,
        `A = ]−1 ; 2[ est inclus dans B = [−2 ; 2]. Donc <b>A ∩ B = A = ]−1 ; 2[</b> et <b>A ∪ B = B = [−2 ; 2]</b>.<br><b>B \\ A = [−2 ; −1] ∪ {2}</b>.`, 4),
      Q(`Soit E = {1 ; 2 ; 3}. Déterminer l'ensemble P(E) des parties de E et son cardinal.`, 1.5,
        `<b>P(E) = { ∅ ; {1} ; {2} ; {3} ; {1;2} ; {1;3} ; {2;3} ; E }</b>.<br>card P(E) = 2³ = <b>8</b>.`, 4),
      Q(`Soient A et B deux parties d'un ensemble E. Montrer que : A ⊂ B ⟺ A ∪ B = B.`, 1.5,
        `<b>(⇒)</b> Supposons A ⊂ B. On a toujours B ⊂ A ∪ B. Réciproquement, si x ∈ A ∪ B, alors x ∈ A (donc x ∈ B car A ⊂ B) ou x ∈ B : dans les deux cas x ∈ B. Donc A ∪ B = B.<br><b>(⇐)</b> Si A ∪ B = B, alors A ⊂ A ∪ B = B.`, 6)
    ]),
    S(`Exercice 2 — Une application de ℝ dans ℝ`, 8, [1], [
      Q(`Soit f : ℝ → ℝ définie par f(x) = x² − 2x. Calculer f(0) et f(2). f est-elle injective ?`, 1,
        `f(0) = 0 et f(2) = 4 − 4 = 0. Deux éléments distincts (0 et 2) ont la même image : <b>f n'est pas injective</b>.`, 3),
      Q(`Montrer que pour tout x ∈ ℝ : f(x) = (x − 1)² − 1. f est-elle surjective ?`, 1.5,
        `(x − 1)² − 1 = x² − 2x + 1 − 1 = x² − 2x = f(x).<br>Donc f(x) ≥ −1 pour tout x : le réel −2 n'a aucun antécédent. <b>f n'est pas surjective.</b>`, 4),
      Q(`Soit g la restriction de f à [1 ; +∞[, à valeurs dans [−1 ; +∞[. Montrer que g est bijective et déterminer sa bijection réciproque.`, 2,
        `Soit y ∈ [−1 ; +∞[. On cherche x ∈ [1 ; +∞[ tel que (x − 1)² − 1 = y ⟺ (x − 1)² = y + 1.<br>Comme x − 1 ≥ 0 et y + 1 ≥ 0 : x − 1 = √(y + 1), soit x = 1 + √(y + 1), qui appartient bien à [1 ; +∞[.<br>Cet antécédent existe et est unique : <b>g est bijective</b> et <b>g⁻¹(y) = 1 + √(1 + y)</b> pour y ≥ −1.`, 6),
      Q(`Déterminer l'image directe f([0 ; 3]) et l'image réciproque f⁻¹({3}).`, 1.5,
        `Sur [0 ; 1], f décroît de f(0) = 0 à f(1) = −1 ; sur [1 ; 3], f croît de −1 à f(3) = 3. Donc <b>f([0 ; 3]) = [−1 ; 3]</b>.<br>f(x) = 3 ⟺ x² − 2x − 3 = 0 ⟺ (x − 3)(x + 1) = 0, donc <b>f⁻¹({3}) = {−1 ; 3}</b>.`, 5),
      Q(`Soit h : ℝ → ℝ, h(x) = 2x + 1. Déterminer h ∘ f et f ∘ h. A-t-on h ∘ f = f ∘ h ?`, 2,
        `(h ∘ f)(x) = 2f(x) + 1 = <b>2x² − 4x + 1</b>.<br>(f ∘ h)(x) = (2x + 1)² − 2(2x + 1) = 4x² + 4x + 1 − 4x − 2 = <b>4x² − 1</b>.<br>Par exemple en x = 0 : h∘f(0) = 1 et f∘h(0) = −1. <b>h ∘ f ≠ f ∘ h.</b>`, 5)
    ]),
    S(`Exercice 3 — Une bijection homographique`, 6, [1], [
      Q(`Soit φ : ℝ \\ {1} → ℝ \\ {2} définie par φ(x) = (2x + 1)/(x − 1). Montrer que φ est bien définie, c'est-à-dire que φ(x) ≠ 2 pour tout x ≠ 1.`, 1.5,
        `φ(x) = (2(x − 1) + 3)/(x − 1) = 2 + 3/(x − 1). Comme 3/(x − 1) ≠ 0, <b>φ(x) ≠ 2</b>.`, 4),
      Q(`Montrer que φ est bijective et déterminer φ⁻¹.`, 2.5,
        `Soit y ≠ 2. φ(x) = y ⟺ 2x + 1 = y(x − 1) ⟺ x(y − 2) = y + 1 ⟺ x = (y + 1)/(y − 2).<br>Ce x est différent de 1 : (y + 1)/(y − 2) = 1 donnerait y + 1 = y − 2, impossible.<br>Chaque y ∈ ℝ \\ {2} a un unique antécédent : <b>φ est bijective</b> et <b>φ⁻¹(y) = (y + 1)/(y − 2)</b>.`, 6),
      Q(`Déterminer φ(]1 ; +∞[).`, 2,
        `Pour x > 1 : x − 1 décrit ]0 ; +∞[, donc 3/(x − 1) décrit ]0 ; +∞[ et φ(x) = 2 + 3/(x − 1) décrit ]2 ; +∞[.<br><b>φ(]1 ; +∞[) = ]2 ; +∞[</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-fonctions', semestre: 1, chapters: [2], label: `Contrôle — Généralités sur les fonctions numériques`, sections: [
    S(`Exercice 1 — Parité, majoration, variations`, 7, [2], [
      Q(`Soit f définie sur ℝ par f(x) = x/(x² + 1). Montrer que f est impaire.`, 1,
        `ℝ est symétrique par rapport à 0 et f(−x) = −x/((−x)² + 1) = −x/(x² + 1) = −f(x). <b>f est impaire.</b>`, 3),
      Q(`Montrer que pour tout x ∈ ℝ : |f(x)| ≤ 1/2.`, 2,
        `(|x| − 1)² ≥ 0 donne x² + 1 ≥ 2|x|. Comme x² + 1 > 0 : |f(x)| = |x|/(x² + 1) ≤ |x|/(2|x|) = 1/2 pour x ≠ 0, et |f(0)| = 0 ≤ 1/2.<br>Donc <b>|f(x)| ≤ 1/2</b>.`, 5),
      Q(`En déduire que f admet un maximum et un minimum sur ℝ, que l'on précisera.`, 1.5,
        `−1/2 ≤ f(x) ≤ 1/2 et ces bornes sont atteintes : f(1) = 1/2 et f(−1) = −1/2.<br><b>Maximum : 1/2 (en x = 1). Minimum : −1/2 (en x = −1).</b>`, 4),
      Q(`Montrer que pour a ≠ b : (f(a) − f(b))/(a − b) = (1 − ab)/((a² + 1)(b² + 1)). En déduire les variations de f sur [0 ; 1] puis sur [1 ; +∞[.`, 2.5,
        `f(a) − f(b) = (a(b² + 1) − b(a² + 1))/((a² + 1)(b² + 1)) = (ab² − a²b + a − b)/(…) = (a − b)(1 − ab)/((a² + 1)(b² + 1)), d'où le taux T.<br>• Sur [0 ; 1] : a, b ∈ [0 ; 1] donc ab < 1 (a ≠ b), T > 0 : <b>f croissante</b>.<br>• Sur [1 ; +∞[ : ab > 1, T < 0 : <b>f décroissante</b>.`, 7)
    ]),
    S(`Exercice 2 — Fonction racine composée`, 7, [2], [
      Q(`Soit g(x) = 2 − √(x + 2). Déterminer l'ensemble de définition Dg.`, 1,
        `g est définie si x + 2 ≥ 0, soit <b>Dg = [−2 ; +∞[</b>.`, 3),
      Q(`Montrer que g est décroissante sur Dg.`, 2,
        `Soient −2 ≤ a < b. Alors 0 ≤ a + 2 < b + 2, et la fonction racine est croissante : √(a + 2) < √(b + 2), donc 2 − √(a + 2) > 2 − √(b + 2), soit g(a) > g(b).<br><b>g est strictement décroissante sur Dg.</b>`, 5),
      Q(`Montrer que g est majorée et préciser son maximum.`, 1.5,
        `√(x + 2) ≥ 0 donc g(x) ≤ 2 ; et g(−2) = 2. <b>g est majorée par 2, et 2 est son maximum (atteint en x = −2).</b>`, 4),
      Q(`Résoudre dans Dg l'inéquation g(x) ≥ 0.`, 2.5,
        `g(x) ≥ 0 ⟺ √(x + 2) ≤ 2 ⟺ x + 2 ≤ 4 (les deux membres sont positifs) ⟺ x ≤ 2. Avec x ≥ −2 : <b>S = [−2 ; 2]</b>.`, 4)
    ]),
    S(`Exercice 3 — Trinôme et fonction périodique`, 6, [2], [
      Q(`Soit h(x) = 2x² − 4x − 1. Écrire h(x) sous forme canonique.`, 1.5,
        `h(x) = 2(x² − 2x) − 1 = 2[(x − 1)² − 1] − 1 = <b>2(x − 1)² − 3</b>.`, 3),
      Q(`Dresser le tableau de variations de h et préciser son extremum.`, 1.5,
        `Le coefficient 2 est positif : h est <b>décroissante sur ]−∞ ; 1]</b> et <b>croissante sur [1 ; +∞[</b>. Elle admet un <b>minimum −3 en x = 1</b>.`, 4),
      Q(`Étudier la position relative de la courbe de h et de la droite (D) : y = 2x − 5.`, 1.5,
        `h(x) − (2x − 5) = 2x² − 6x + 4 = 2(x − 1)(x − 2).<br>• Positif sur ]−∞ ; 1[ ∪ ]2 ; +∞[ : la courbe est <b>au-dessus</b> de (D).<br>• Négatif sur ]1 ; 2[ : la courbe est <b>au-dessous</b>.<br>• Points d'intersection : (1 ; −3) et (2 ; −1).`, 5),
      Q(`Soit k(x) = cos(2x). Montrer que k est paire et périodique de période π.`, 1.5,
        `k(−x) = cos(−2x) = cos(2x) = k(x) : <b>k est paire</b>.<br>k(x + π) = cos(2x + 2π) = cos(2x) = k(x) : <b>k est périodique de période π</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-barycentre', semestre: 1, chapters: [3], label: `Contrôle — Le barycentre dans le plan`, sections: [
    S(`Exercice 1 — Barycentre de trois points et ligne de niveau`, 8, [3], [
      Q(`Soit ABC un triangle. Justifier l'existence du point G = bar{(A ; 1), (B ; 2), (C ; −1)} et montrer que AG→ = AB→ − ½ AC→.`, 1.5,
        `La somme des coefficients vaut 1 + 2 − 1 = 2 ≠ 0 : G existe.<br>AG→ = (1×AA→ + 2AB→ − AC→)/2 = <b>AB→ − ½AC→</b>.`, 4),
      Q(`Soit I = bar{(A ; 1), (B ; 2)}. Montrer que G = bar{(I ; 3), (C ; −1)} et exprimer IG→ en fonction de IC→.`, 1.5,
        `Par associativité du barycentre (1 + 2 = 3 ≠ 0), on peut remplacer (A ; 1), (B ; 2) par (I ; 3) : <b>G = bar{(I ; 3), (C ; −1)}</b>.<br>Donc IG→ = (−1)/(3 − 1) IC→ = <b>−½ IC→</b>.`, 4),
      Q(`Construire les points I et G (expliquer la construction).`, 2,
        `AI→ = (2/3)AB→ : I est sur [AB], aux deux tiers à partir de A.<br>IG→ = −½IC→ : G est sur la droite (IC), du côté opposé à C par rapport à I, avec IG = IC/2.`, 4),
      Q(`Déterminer puis construire l'ensemble (Γ) des points M du plan tels que ‖MA→ + 2MB→ − MC→‖ = ‖MA→ − MC→‖.`, 3,
        `MA→ + 2MB→ − MC→ = 2MG→ (réduction, la somme des coefficients étant 2) et MA→ − MC→ = CA→.<br>La condition devient 2MG = CA, soit <b>MG = AC/2</b>.<br>(Γ) est <b>le cercle de centre G et de rayon AC/2</b>.`, 6)
    ]),
    S(`Exercice 2 — Coordonnées de barycentres`, 7, [3], [
      Q(`Dans un repère, A(1 ; 2), B(3 ; −1), C(−2 ; 0). Calculer les coordonnées de G = bar{(A ; 2), (B ; 1), (C ; 1)}.`, 2,
        `Somme des coefficients : 4. x_G = (2×1 + 3 − 2)/4 = 3/4 ; y_G = (2×2 − 1 + 0)/4 = 3/4.<br><b>G(3/4 ; 3/4)</b>.`, 4),
      Q(`Calculer les coordonnées de H = bar{(A ; 1), (B ; −1), (C ; 2)}.`, 2,
        `Somme : 2. x_H = (1 − 3 − 4)/2 = −3 ; y_H = (2 + 1 + 0)/2 = 3/2.<br><b>H(−3 ; 3/2)</b>.`, 4),
      Q(`Soit J le milieu de [AB] et L = bar{(A ; 1), (B ; 1), (C ; 2)}. Montrer que L est le milieu de [JC] et calculer ses coordonnées.`, 3,
        `J = bar{(A ; 1), (B ; 1)} : par associativité, L = bar{(J ; 2), (C ; 2)}, c'est le <b>milieu de [JC]</b>.<br>J(2 ; 1/2) et C(−2 ; 0) donnent <b>L(0 ; 1/4)</b>.<br><i>Vérification :</i> ((1 + 3 − 4)/4 ; (2 − 1 + 0)/4) = (0 ; 1/4) ✓.`, 5)
    ]),
    S(`Exercice 3 — Un lieu de points`, 5, [3], [
      Q(`Avec les points de l'exercice 2, déterminer l'ensemble (Δ) des points M tels que le vecteur MA→ + MB→ + 2MC→ soit colinéaire à AB→, puis en donner une équation cartésienne.`, 5,
        `MA→ + MB→ + 2MC→ = 4ML→ (L de l'exercice 2). La condition : ML→ colinéaire à AB→, c'est-à-dire M ∈ la droite passant par L et dirigée par AB→.<br><b>(Δ) est la parallèle à (AB) passant par L.</b><br>AB→(2 ; −3), donc un vecteur normal est (3 ; 2) : 3x + 2y + c = 0, et L(0 ; 1/4) donne c = −1/2.<br><b>(Δ) : 6x + 4y − 1 = 0</b>.`, 8)
    ])
  ]});

  C({ id: 'ctrl-m-pscalaire', semestre: 1, chapters: [4], label: `Contrôle — Produit scalaire et applications`, sections: [
    S(`Exercice 1 — Calculs dans un triangle`, 7, [4], [
      Q(`Soit ABC un triangle tel que AB = 4, AC = 3 et (AB→ ; AC→) = π/3. Calculer AB→·AC→.`, 1.5,
        `AB→·AC→ = AB × AC × cos(π/3) = 4 × 3 × 1/2 = <b>6</b>.`, 3),
      Q(`Calculer BC.`, 2,
        `BC² = ‖AC→ − AB→‖² = AC² + AB² − 2AB→·AC→ = 9 + 16 − 12 = 13, donc <b>BC = √13</b>.`, 4),
      Q(`Soit I le milieu de [BC]. Calculer AI (théorème de la médiane).`, 2,
        `AB² + AC² = 2AI² + BC²/2, donc 25 = 2AI² + 13/2, d'où AI² = 37/4 et <b>AI = √37/2</b>.`, 4),
      Q(`Calculer AB→·BC→.`, 1.5,
        `AB→·BC→ = AB→·(AC→ − AB→) = AB→·AC→ − AB² = 6 − 16 = <b>−10</b>.`, 3)
    ]),
    S(`Exercice 2 — Produit scalaire en repère orthonormé`, 8, [4], [
      Q(`Dans un repère orthonormé, A(1 ; 1), B(4 ; 2), C(2 ; 5). Calculer AB→·AC→ puis cos(BÂC).`, 2,
        `AB→(3 ; 1), AC→(1 ; 4) : AB→·AC→ = 3 + 4 = <b>7</b>. AB = √10 et AC = √17.<br>cos(BÂC) = 7/(√10 × √17) = <b>7/√170</b>.`, 4),
      Q(`Déterminer une équation de la hauteur issue de C dans le triangle ABC.`, 2,
        `C'est la droite passant par C et de vecteur normal AB→(3 ; 1) : 3(x − 2) + (y − 5) = 0, soit <b>3x + y − 11 = 0</b>.`, 4),
      Q(`Déterminer une équation de (AB) puis la distance du point C à la droite (AB).`, 2,
        `(AB) a pour vecteur directeur (3 ; 1), donc pour vecteur normal (1 ; −3) : x − 3y + c = 0 ; A donne c = 2. <b>(AB) : x − 3y + 2 = 0</b>.<br>d(C ; (AB)) = |2 − 15 + 2|/√(1 + 9) = <b>11/√10</b>.`, 5),
      Q(`En déduire l'aire du triangle ABC.`, 2,
        `Aire = ½ × AB × d(C ; (AB)) = ½ × √10 × 11/√10 = <b>11/2</b>.`, 3)
    ]),
    S(`Exercice 3 — Lignes de niveau`, 5, [4], [
      Q(`Avec A(1 ; 1) et B(4 ; 2), déterminer une équation de l'ensemble des points M(x ; y) tels que MA→·MB→ = 0. Quelle est sa nature ?`, 2.5,
        `(x − 1)(x − 4) + (y − 1)(y − 2) = 0 ⟺ x² + y² − 5x − 3y + 6 = 0 ⟺ (x − 5/2)² + (y − 3/2)² = 10/4.<br>C'est <b>le cercle de diamètre [AB]</b> : centre (5/2 ; 3/2), rayon √10/2.`, 5),
      Q(`Déterminer l'ensemble des points M tels que MA² − MB² = 4.`, 2.5,
        `MA² − MB² = [(x − 1)² + (y − 1)²] − [(x − 4)² + (y − 2)²] = 6x + 2y − 18.<br>La condition 6x + 2y − 18 = 4 donne <b>3x + y − 11 = 0</b> : une droite perpendiculaire à (AB) (c'est d'ailleurs la hauteur issue de C).`, 5)
    ])
  ]});

  C({ id: 'ctrl-m-trigo', semestre: 1, chapters: [5], label: `Contrôle — Calcul trigonométrique`, sections: [
    S(`Exercice 1 — Valeurs exactes`, 6, [5], [
      Q(`En remarquant que π/12 = π/3 − π/4, calculer cos(π/12).`, 1.5,
        `cos(π/12) = cos(π/3)cos(π/4) + sin(π/3)sin(π/4) = (1/2)(√2/2) + (√3/2)(√2/2) = <b>(√6 + √2)/4</b>.`, 4),
      Q(`Calculer sin(π/12).`, 1.5,
        `sin(π/12) = sin(π/3)cos(π/4) − cos(π/3)sin(π/4) = <b>(√6 − √2)/4</b>.`, 3),
      Q(`En déduire que tan(π/12) = 2 − √3.`, 1.5,
        `tan(π/12) = (√6 − √2)/(√6 + √2) = (√6 − √2)²/(6 − 2) = (8 − 2√12)/4 = (8 − 4√3)/4 = <b>2 − √3</b>.`, 4),
      Q(`Montrer que pour tout x ∈ ℝ : cos⁴x − sin⁴x = cos(2x).`, 1.5,
        `cos⁴x − sin⁴x = (cos²x − sin²x)(cos²x + sin²x) = (cos²x − sin²x) × 1 = <b>cos(2x)</b>.`, 3)
    ]),
    S(`Exercice 2 — Transformations et équations`, 8, [5], [
      Q(`Montrer que pour tout x ∈ ℝ : sin x + sin 3x = 2 sin 2x cos x.`, 2,
        `Avec sin p + sin q = 2 sin((p + q)/2) cos((p − q)/2) : sin 3x + sin x = 2 sin(2x) cos(x). ✓`, 3),
      Q(`Résoudre dans ]−π ; π] l'équation sin x + sin 3x = 0.`, 2,
        `2 sin 2x cos x = 0 ⟺ sin 2x = 0 ou cos x = 0.<br>sin 2x = 0 ⟺ x = kπ/2 ; cos x = 0 ⟺ x = π/2 + kπ (déjà inclus).<br>Dans ]−π ; π] : <b>S = {−π/2 ; 0 ; π/2 ; π}</b>.`, 5),
      Q(`Écrire √3 cos x − sin x sous la forme r cos(x + φ) avec r > 0.`, 2,
        `r = √(3 + 1) = 2 : √3 cos x − sin x = 2[(√3/2) cos x − (1/2) sin x] = 2[cos(π/6)cos x − sin(π/6) sin x] = <b>2 cos(x + π/6)</b>.`, 4),
      Q(`Résoudre dans [0 ; 2π[ l'équation √3 cos x − sin x = √2.`, 2,
        `2 cos(x + π/6) = √2 ⟺ cos(x + π/6) = √2/2 = cos(π/4) ⟺ x + π/6 = π/4 + 2kπ ou x + π/6 = −π/4 + 2kπ ⟺ x = π/12 + 2kπ ou x = −5π/12 + 2kπ.<br>Dans [0 ; 2π[ : <b>S = {π/12 ; 19π/12}</b>.`, 5)
    ]),
    S(`Exercice 3 — Formule de triplication et inéquation`, 6, [5], [
      Q(`Montrer que pour tout x ∈ ℝ : sin 3x = 3 sin x − 4 sin³x.`, 2,
        `sin 3x = sin(2x + x) = sin 2x cos x + cos 2x sin x = 2 sin x cos²x + (1 − 2 sin²x) sin x = 2 sin x (1 − sin²x) + sin x − 2 sin³x = <b>3 sin x − 4 sin³x</b>.`, 5),
      Q(`En déduire les solutions dans [0 ; π] de l'équation 4 sin³x − 3 sin x = 0.`, 2,
        `4 sin³x − 3 sin x = −sin 3x, donc l'équation équivaut à sin 3x = 0 ⟺ x = kπ/3.<br>Dans [0 ; π] : <b>S = {0 ; π/3 ; 2π/3 ; π}</b>.<br><i>Vérification :</i> sin x (4 sin²x − 3) = 0 ⟺ sin x = 0 ou sin x = ±√3/2.`, 4),
      Q(`Résoudre dans ]−π ; π] l'inéquation 2 cos x − 1 ≥ 0.`, 2,
        `cos x ≥ 1/2 = cos(π/3). Sur le cercle trigonométrique, dans ]−π ; π] : <b>S = [−π/3 ; π/3]</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-suites', semestre: 1, chapters: [6], label: `Contrôle — Suites numériques`, sections: [
    S(`Exercice 1 — Suite arithmétique`, 6, [6], [
      Q(`(uₙ) est une suite arithmétique telle que u₃ = 7 et u₁₀ = 28. Déterminer sa raison r et son premier terme u₀.`, 2,
        `u₁₀ = u₃ + 7r, donc 28 = 7 + 7r et <b>r = 3</b>. u₀ = u₃ − 3r = 7 − 9 = <b>−2</b>.`, 4),
      Q(`Exprimer uₙ en fonction de n.`, 1.5,
        `<b>uₙ = −2 + 3n</b>.`, 2),
      Q(`Calculer S = u₀ + u₁ + … + u₂₀.`, 2.5,
        `S compte 21 termes : S = 21 × (u₀ + u₂₀)/2 = 21 × (−2 + 58)/2 = 21 × 28 = <b>588</b>.`, 4)
    ]),
    S(`Exercice 2 — Suite récurrente homographique`, 8, [6], [
      Q(`Soit (uₙ) définie par u₀ = 2 et uₙ₊₁ = 2uₙ/(uₙ + 1). Calculer u₁ et u₂.`, 1,
        `u₁ = 4/3 et u₂ = (8/3)/(7/3) = <b>8/7</b>.`, 3),
      Q(`Montrer par récurrence que pour tout n ∈ ℕ : uₙ > 1.`, 2,
        `u₀ = 2 > 1. Si uₙ > 1 : uₙ₊₁ − 1 = (2uₙ − uₙ − 1)/(uₙ + 1) = (uₙ − 1)/(uₙ + 1) > 0. Donc <b>uₙ > 1 pour tout n</b>.`, 5),
      Q(`Étudier la monotonie de (uₙ).`, 2,
        `uₙ₊₁ − uₙ = (2uₙ − uₙ² − uₙ)/(uₙ + 1) = uₙ(1 − uₙ)/(uₙ + 1) < 0 car uₙ > 1. <b>(uₙ) est strictement décroissante.</b>`, 4),
      Q(`On pose vₙ = 1/uₙ − 1. Montrer que (vₙ) est géométrique ; préciser sa raison et v₀.`, 2,
        `1/uₙ₊₁ = (uₙ + 1)/(2uₙ) = 1/2 + 1/(2uₙ), donc vₙ₊₁ = 1/(2uₙ) − 1/2 = ½(1/uₙ − 1) = ½vₙ.<br><b>(vₙ) est géométrique de raison 1/2</b>, avec v₀ = 1/2 − 1 = <b>−1/2</b>.`, 5),
      Q(`En déduire uₙ en fonction de n.`, 1,
        `vₙ = −(1/2)ⁿ⁺¹ et uₙ = 1/(1 + vₙ), donc <b>uₙ = 1/(1 − (1/2)ⁿ⁺¹)</b>. <i>Vérification :</i> u₁ = 1/(1 − 1/4) = 4/3 ✓.`, 3)
    ]),
    S(`Exercice 3 — Suites géométrique, minorée, majorée`, 6, [6], [
      Q(`(wₙ) est géométrique de premier terme w₀ = 3 et de raison 2. Exprimer wₙ et calculer w₀ + w₁ + … + w₉.`, 2,
        `wₙ = 3 × 2ⁿ. La somme des 10 premiers termes : 3 × (2¹⁰ − 1)/(2 − 1) = 3 × 1023 = <b>3069</b>.`, 4),
      Q(`Soit tₙ = n² − 4n. La suite (tₙ) est-elle monotone ? Est-elle minorée ?`, 2,
        `tₙ₊₁ − tₙ = 2n − 3 : négatif pour n = 0 et 1, positif dès n = 2. <b>(tₙ) n'est pas monotone</b> (croissante à partir du rang 2).<br>tₙ = (n − 2)² − 4 ≥ −4 : <b>(tₙ) est minorée par −4</b>.`, 4),
      Q(`Soit aₙ = (2n + 1)/(n + 1). Montrer que (aₙ) est croissante et majorée par 2.`, 2,
        `aₙ = 2 − 1/(n + 1) < 2 : <b>majorée par 2</b>.<br>aₙ₊₁ − aₙ = 1/(n + 1) − 1/(n + 2) = 1/((n + 1)(n + 2)) > 0 : <b>croissante</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-limites', semestre: 1, chapters: [7], label: `Contrôle — Limite d'une fonction numérique`, sections: [
    S(`Exercice 1 — Calculs de limites`, 8, [7], [
      Q(`Calculer la limite en +∞ de (2x³ − x + 5)/(x² + 1).`, 2,
        `En +∞, la fraction rationnelle a la limite du quotient des termes de plus haut degré : 2x³/x² = 2x → <b>+∞</b>.`, 3),
      Q(`Calculer la limite en 1 de (x² + 2x − 3)/(x − 1).`, 2,
        `Forme 0/0. x² + 2x − 3 = (x − 1)(x + 3), donc pour x ≠ 1 l'expression vaut x + 3 → <b>4</b>.`, 3),
      Q(`Calculer la limite en +∞ de √(x² + 3x) − x.`, 2,
        `Forme ∞ − ∞. Conjugué : √(x² + 3x) − x = 3x/(√(x² + 3x) + x) = 3/(√(1 + 3/x) + 1) pour x > 0 → 3/2. <b>Limite : 3/2</b>.`, 5),
      Q(`Calculer la limite en 0 de sin(3x)/x.`, 2,
        `sin(3x)/x = 3 × sin(3x)/(3x), et sin(u)/u → 1 quand u → 0. <b>Limite : 3</b>.`, 3)
    ]),
    S(`Exercice 2 — Limites usuelles et conjugué`, 6, [7], [
      Q(`En utilisant 1 − cos x = 2 sin²(x/2), calculer la limite en 0 de (1 − cos x)/x².`, 2,
        `(1 − cos x)/x² = 2 sin²(x/2)/x² = ½ × [sin(x/2)/(x/2)]² → ½ × 1 = <b>1/2</b>.`, 4),
      Q(`Calculer la limite en 0 de (√(1 + x) − 1)/x.`, 2,
        `(√(1 + x) − 1)/x = ((1 + x) − 1)/(x(√(1 + x) + 1)) = 1/(√(1 + x) + 1) → <b>1/2</b>.`, 4),
      Q(`Calculer la limite en −∞ de x + √(x² + 1).`, 2,
        `x + √(x² + 1) = ((x² + 1) − x²)/(√(x² + 1) − x) = 1/(√(x² + 1) − x). En −∞, √(x² + 1) → +∞ et −x → +∞ : le dénominateur → +∞. <b>Limite : 0</b>.`, 5)
    ]),
    S(`Exercice 3 — Limites à gauche, à droite et encadrement`, 6, [7], [
      Q(`Soit g(x) = (x + 1)/(x − 2). Calculer les limites de g à droite et à gauche en 2.`, 2,
        `Le numérateur tend vers 3 > 0. Si x → 2⁺, x − 2 → 0⁺ : g → <b>+∞</b>. Si x → 2⁻, x − 2 → 0⁻ : g → <b>−∞</b>.`, 4),
      Q(`Calculer les limites de g en +∞ et en −∞.`, 2,
        `g(x) = (1 + 1/x)/(1 − 2/x) → <b>1</b> en +∞ comme en −∞.`, 3),
      Q(`En encadrant sin x, calculer la limite en +∞ de (2x + sin x)/x.`, 2,
        `(2x + sin x)/x = 2 + (sin x)/x et, pour x > 0, −1/x ≤ (sin x)/x ≤ 1/x. Par encadrement, (sin x)/x → 0. <b>Limite : 2</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-rotation', semestre: 1, chapters: [8], label: `Contrôle — La rotation dans le plan`, sections: [
    S(`Exercice 1 — Rotations et triangle équilatéral`, 8, [8], [
      Q(`ABC est un triangle équilatéral de sens direct, de centre O. Soit r la rotation de centre A et d'angle π/3. Déterminer r(B).`, 1.5,
        `AB = AC et (AB→ ; AC→) ≡ π/3 [2π] (sens direct) : <b>r(B) = C</b>.`, 3),
      Q(`Soient M et N deux points tels que r(M) = B et r(C) = N. Montrer que MC = BN et donner une mesure de l'angle (MC→ ; BN→).`, 2.5,
        `r transforme M en B et C en N, donc le segment [MC] en [BN]. Une rotation conserve les distances : <b>MC = BN</b>.<br>L'angle entre un vecteur et son image par une rotation d'angle π/3 : <b>(MC→ ; BN→) ≡ π/3 [2π]</b>.`, 5),
      Q(`Soit r' la rotation de centre O et d'angle 2π/3. Déterminer r'(A), r'(B) et r'(C).`, 2,
        `OA = OB = OC et, le triangle étant direct, (OA→ ; OB→) ≡ (OB→ ; OC→) ≡ (OC→ ; OA→) ≡ 2π/3 : <b>r'(A) = B, r'(B) = C, r'(C) = A</b>.`, 4),
      Q(`En déduire l'image de la droite (AB) par r'.`, 2,
        `L'image d'une droite par une rotation est une droite ; r'(A) = B et r'(B) = C, donc <b>r'((AB)) = (BC)</b>.`, 3)
    ]),
    S(`Exercice 2 — Rotation d'un quart de tour dans un carré`, 7, [8], [
      Q(`ABCD est un carré de sens direct, de centre O. Soit R la rotation de centre O et d'angle π/2. Déterminer les images de A, B, C et D.`, 2,
        `Les diagonales d'un carré sont de même longueur, se coupent en leur milieu et sont perpendiculaires : OA = OB = OC = OD et (OA→ ; OB→) ≡ π/2. <b>R(A) = B, R(B) = C, R(C) = D, R(D) = A</b>.`, 4),
      Q(`Soient I le milieu de [AB] et J le milieu de [BC]. Montrer que R(I) = J ; en déduire que OIJ est un triangle rectangle isocèle en O.`, 2.5,
        `R transforme [AB] en [BC] et conserve les milieux : <b>R(I) = J</b>. Donc OI = OJ et (OI→ ; OJ→) ≡ π/2 : <b>OIJ est rectangle isocèle en O</b>.`, 5),
      Q(`Soient E ∈ [AB] et F ∈ [BC] tels que AE = BF. Montrer que R(E) = F et en déduire la nature du triangle OEF.`, 2.5,
        `R(A) = B et R(B) = C : l'image de E ∈ [AB] est le point E' de [BC] tel que BE' = AE (conservation des distances). Comme BF = AE, <b>E' = F</b>.<br>Donc OE = OF et (OE→ ; OF→) ≡ π/2 : <b>OEF est rectangle isocèle en O</b>.`, 6)
    ]),
    S(`Exercice 3 — Propriétés`, 5, [8], [
      Q(`Soit r la rotation de centre A et d'angle π/3. Déterminer la nature et les éléments caractéristiques de r ∘ r.`, 2,
        `La composée de deux rotations de même centre A et d'angles θ et θ' est la rotation de centre A et d'angle θ + θ'. <b>r ∘ r est la rotation de centre A et d'angle 2π/3.</b>`, 3),
      Q(`Montrer que l'image d'un cercle (C) de centre I et de rayon R par une rotation r est le cercle de centre r(I) et de même rayon R.`, 3,
        `Soit M ∈ (C) et M' = r(M), I' = r(I). Une rotation conserve les distances : I'M' = IM = R, donc M' est sur le cercle (C') de centre I' et de rayon R.<br>Réciproquement, tout point N' de (C') est l'image de N = r⁻¹(N'), qui vérifie IN = I'N' = R, donc N ∈ (C). <b>r((C)) = (C')</b>.`, 6)
    ])
  ]});

  C({ id: 'ctrl-m-cercle', semestre: 1, chapters: [11], label: `Contrôle — Étude analytique du cercle`, sections: [
    S(`Exercice 1 — Cercle, tangente, droite sécante`, 7, [11], [
      Q(`Dans un repère orthonormé, soit (C) : x² + y² − 4x + 2y − 4 = 0. Déterminer son centre Ω et son rayon.`, 1.5,
        `(x − 2)² − 4 + (y + 1)² − 1 − 4 = 0 ⟺ (x − 2)² + (y + 1)² = 9 : <b>Ω(2 ; −1), r = 3</b>.`, 4),
      Q(`Vérifier que A(5 ; −1) ∈ (C) et donner une équation de la tangente à (C) en A.`, 1.5,
        `(5 − 2)² + 0² = 9 ✓. ΩA→(3 ; 0) est normal à la tangente : 3(x − 5) + 0 = 0, soit <b>x = 5</b>.`, 4),
      Q(`Étudier la position de la droite (D) : x + y − 4 = 0 par rapport à (C).`, 2,
        `d(Ω ; (D)) = |2 − 1 − 4|/√2 = 3/√2 ≈ 2,12 < 3 : <b>(D) coupe (C) en deux points</b>.`, 4),
      Q(`Déterminer les coordonnées des points d'intersection de (D) et (C).`, 2,
        `y = 4 − x : x² + (4 − x)² − 4x + 2(4 − x) − 4 = 0 ⟺ 2x² − 14x + 20 = 0 ⟺ x² − 7x + 10 = 0 ⟺ x = 2 ou x = 5.<br><b>Points : (2 ; 2) et (5 ; −1)</b>.`, 5)
    ]),
    S(`Exercice 2 — Nature d'ensembles et cercle tangent`, 7, [11], [
      Q(`Déterminer l'ensemble des points M(x ; y) tels que x² + y² + 2x − 6y + 10 = 0.`, 2,
        `(x + 1)² + (y − 3)² = 1 + 9 − 10 = 0 : l'ensemble est réduit au <b>point (−1 ; 3)</b>.`, 3),
      Q(`Déterminer l'ensemble des points M(x ; y) tels que x² + y² − 2x + 4y + 6 = 0.`, 2,
        `(x − 1)² + (y + 2)² = 1 + 4 − 6 = −1 < 0 : <b>l'ensemble est vide</b>.`, 3),
      Q(`Donner une équation du cercle (C') de centre I(1 ; 2) tangent à la droite (Δ) : 3x − 4y + 10 = 0.`, 3,
        `Le rayon est la distance de I à (Δ) : |3 − 8 + 10|/√(9 + 16) = 5/5 = 1.<br><b>(C') : (x − 1)² + (y − 2)² = 1</b>.`, 4)
    ]),
    S(`Exercice 3 — Cercle de diamètre donné`, 6, [11], [
      Q(`Soient A(−1 ; 2) et B(3 ; 4). Déterminer une équation du cercle (Γ) de diamètre [AB].`, 2,
        `Centre : milieu (1 ; 3) ; rayon : AB/2 = √(16 + 4)/2 = √5. <b>(Γ) : (x − 1)² + (y − 3)² = 5</b>.`, 4),
      Q(`Donner une représentation paramétrique de (Γ).`, 2,
        `<b>x = 1 + √5 cos θ ; y = 3 + √5 sin θ</b>, θ ∈ ℝ.`, 3),
      Q(`Interpréter géométriquement l'ensemble des points M(x ; y) tels que x² + y² − 2x − 6y + 5 ≤ 0.`, 2,
        `x² + y² − 2x − 6y + 5 ≤ 0 ⟺ (x − 1)² + (y − 3)² ≤ 5 : c'est <b>le disque fermé de centre (1 ; 3) et de rayon √5</b> (intérieur et bord de (Γ)).`, 4)
    ])
  ]});

  /* ============================ SEMESTRE 2 ============================ */

  C({ id: 'ctrl-m-derivation', semestre: 2, chapters: [9], label: `Contrôle — Dérivation`, sections: [
    S(`Exercice 1 — Nombre dérivé, tangente, approximation`, 7, [9], [
      Q(`Soit f(x) = x² − 3x + 1. En utilisant la définition, montrer que f est dérivable en 2 et que f '(2) = 1.`, 2,
        `f(2) = −1 et f(2 + h) = (2 + h)² − 3(2 + h) + 1 = −1 + h + h².<br>(f(2 + h) − f(2))/h = (h + h²)/h = 1 + h → 1 quand h → 0. <b>f est dérivable en 2 et f '(2) = 1.</b>`, 5),
      Q(`Donner une équation de la tangente à la courbe de f au point d'abscisse 2.`, 1.5,
        `y = f '(2)(x − 2) + f(2) = (x − 2) − 1, soit <b>y = x − 3</b>.`, 3),
      Q(`Donner une valeur approchée de f(2,01) en utilisant l'approximation affine.`, 1.5,
        `f(2 + h) ≈ f(2) + f '(2)h = −1 + 0,01 = <b>−0,99</b>. (Valeur exacte : −0,9899.)`, 3),
      Q(`Étudier la dérivabilité de g(x) = |x − 1| en 1 et interpréter graphiquement.`, 2,
        `(g(1 + h) − g(1))/h = |h|/h : vaut 1 si h > 0 et −1 si h < 0. g est dérivable à droite (nombre dérivé 1) et à gauche (−1), mais ces nombres diffèrent : <b>g n'est pas dérivable en 1</b>. La courbe a un <b>point anguleux</b> en (1 ; 0), avec deux demi-tangentes.`, 5)
    ]),
    S(`Exercice 2 — Calculs de dérivées`, 8, [9], [
      Q(`Calculer la dérivée de f₁(x) = (3x − 1)⁴.`, 1.5, `f₁'(x) = 4 × 3 × (3x − 1)³ = <b>12(3x − 1)³</b>.`, 2),
      Q(`Calculer la dérivée de f₂(x) = (2x + 1)/(x − 3) sur ℝ \\ {3}.`, 1.5, `f₂'(x) = (2(x − 3) − (2x + 1))/(x − 3)² = <b>−7/(x − 3)²</b>.`, 3),
      Q(`Calculer la dérivée de f₃(x) = √(x² + 1).`, 1.5, `f₃'(x) = 2x/(2√(x² + 1)) = <b>x/√(x² + 1)</b>.`, 2),
      Q(`Calculer la dérivée de f₄(x) = x sin x.`, 1.5, `f₄'(x) = <b>sin x + x cos x</b>.`, 2),
      Q(`Calculer la dérivée de f₅(x) = sin²x et l'écrire à l'aide de sin 2x.`, 2, `f₅'(x) = 2 sin x cos x = <b>sin 2x</b>.`, 3)
    ]),
    S(`Exercice 3 — Variations d'une fonction polynôme`, 5, [9], [
      Q(`Soit h(x) = x³ − 3x² + 2. Calculer h'(x) et étudier son signe.`, 2,
        `h'(x) = 3x² − 6x = 3x(x − 2) : <b>positive</b> sur ]−∞ ; 0] et [2 ; +∞[, <b>négative</b> sur [0 ; 2].`, 4),
      Q(`Dresser le tableau de variations de h et préciser ses extremums locaux.`, 2,
        `h croissante sur ]−∞ ; 0], décroissante sur [0 ; 2], croissante sur [2 ; +∞[.<br><b>Maximum local h(0) = 2 ; minimum local h(2) = −2.</b>`, 4),
      Q(`Vérifier que h(1) = 0 et factoriser h(x).`, 1,
        `h(1) = 1 − 3 + 2 = 0. Division par (x − 1) : <b>h(x) = (x − 1)(x² − 2x − 2)</b>.`, 3)
    ])
  ]});

  C({ id: 'ctrl-m-etude', semestre: 2, chapters: [10, 9], durationMin: 90, label: `Contrôle — Étude d'une fonction et représentation graphique`, sections: [
    S(`Partie A — Étude de f(x) = x²/(x − 1)`, 13, [10], [
      Q(`Déterminer l'ensemble de définition Df.`, 1, `<b>Df = ℝ \\ {1}</b> = ]−∞ ; 1[ ∪ ]1 ; +∞[.`, 2),
      Q(`Calculer les limites de f en −∞, en +∞, à gauche et à droite en 1.`, 2,
        `En ±∞, f(x) a la limite de x²/x = x : <b>−∞ en −∞, +∞ en +∞</b>.<br>En 1 : x² → 1 > 0 ; x − 1 → 0⁺ à droite et 0⁻ à gauche. <b>+∞ à droite, −∞ à gauche.</b>`, 5),
      Q(`Montrer que pour tout x ≠ 1 : f(x) = x + 1 + 1/(x − 1).`, 1.5,
        `(x + 1)(x − 1) + 1 = x² − 1 + 1 = x², donc x + 1 + 1/(x − 1) = x²/(x − 1) = f(x). ✓`, 3),
      Q(`En déduire les asymptotes de la courbe (Cf) et la position de (Cf) par rapport à l'asymptote oblique.`, 2,
        `Asymptote verticale : <b>x = 1</b>. f(x) − (x + 1) = 1/(x − 1) → 0 en ±∞ : asymptote oblique <b>(Δ) : y = x + 1</b>.<br>1/(x − 1) > 0 pour x > 1 : (Cf) <b>au-dessus</b> de (Δ) ; au-dessous pour x < 1.`, 5),
      Q(`Calculer f '(x) et dresser le tableau de variations de f.`, 2.5,
        `f '(x) = 1 − 1/(x − 1)² = ((x − 1)² − 1)/(x − 1)² = <b>x(x − 2)/(x − 1)²</b>.<br>f croissante sur ]−∞ ; 0], décroissante sur [0 ; 1[ et sur ]1 ; 2], croissante sur [2 ; +∞[. <b>f(0) = 0 (max local), f(2) = 4 (min local).</b>`, 6),
      Q(`Montrer que le point I(1 ; 2) est centre de symétrie de (Cf).`, 2,
        `Pour x ≠ 1 : f(2 − x) = 3 − x − 1/(x − 1). Donc f(x) + f(2 − x) = (x + 1 + 1/(x − 1)) + (3 − x − 1/(x − 1)) = 4 = 2 × 2. <b>I(1 ; 2) est centre de symétrie.</b>`, 5),
      Q(`Calculer f ''(x) et étudier la concavité de (Cf).`, 2,
        `f '(x) = 1 − (x − 1)⁻², donc <b>f ''(x) = 2/(x − 1)³</b> : positif pour x > 1 (convexe), négatif pour x < 1 (concave). Pas de point d'inflexion (1 ∉ Df).`, 4)
    ]),
    S(`Partie B — Tangente et représentation graphique`, 7, [10], [
      Q(`Déterminer une équation de la tangente (T) à (Cf) au point d'abscisse 3.`, 2,
        `f(3) = 9/2 et f '(3) = 3 × 1/4 = 3/4. (T) : y = (3/4)(x − 3) + 9/2, soit <b>y = (3/4)x + 9/4</b>.`, 4),
      Q(`Tracer (Δ), l'asymptote verticale, (T) et (Cf) dans un repère orthonormé (décrire les éléments essentiels du tracé).`, 2,
        `Tracer x = 1 et y = x + 1, placer les extremums (0 ; 0) et (2 ; 4), le centre I(1 ; 2), la tangente (T) en (3 ; 4,5). Les deux branches sont symétriques par rapport à I ; la branche de droite est au-dessus de (Δ), celle de gauche au-dessous.`, 6),
      Q(`Discuter graphiquement, selon les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.`, 3,
        `D'après le tableau de variations : • <b>m < 0</b> : 2 solutions (une dans ]−∞ ; 0[, une dans ]0 ; 1[) ; • <b>m = 0</b> : 1 solution (x = 0) ; • <b>0 < m < 4</b> : aucune ; • <b>m = 4</b> : 1 solution (x = 2) ; • <b>m > 4</b> : 2 solutions (une dans ]1 ; 2[, une dans ]2 ; +∞[).<br><i>Contrôle :</i> f(x) = m ⟺ x² − mx + m = 0, Δ = m(m − 4).`, 6)
    ])
  ]});

  C({ id: 'ctrl-m-espace', semestre: 2, chapters: [14, 15], label: `Contrôle — Vecteurs et géométrie analytique de l'espace`, sections: [
    S(`Exercice 1 — Dans un cube`, 7, [14], [
      Q(`ABCDEFGH est un cube (ABCD et EFGH sont des faces, (AE) arête). Exprimer AG→ en fonction de AB→, AD→ et AE→.`, 2,
        `AG→ = AB→ + BC→ + CG→ = <b>AB→ + AD→ + AE→</b> (BC→ = AD→ et CG→ = AE→).`, 3),
      Q(`Soient I le milieu de [BF] et J le milieu de [DH]. Montrer que AI→ + AJ→ = AG→ et en déduire que A, I, G et J sont coplanaires.`, 2.5,
        `AI→ = AB→ + ½AE→ et AJ→ = AD→ + ½AE→, donc AI→ + AJ→ = AB→ + AD→ + AE→ = AG→.<br>AG→ s'écrit comme combinaison de AI→ et AJ→ : <b>A, I, G, J sont coplanaires</b>.`, 5),
      Q(`Montrer que les droites (IJ) et (BD) sont parallèles.`, 2.5,
        `IJ→ = AJ→ − AI→ = AD→ − AB→ = BD→. <b>(IJ) ∥ (BD)</b> (et même IJ = BD).`, 4)
    ]),
    S(`Exercice 2 — Plan défini par trois points`, 8, [15], [
      Q(`Dans un repère de l'espace, A(1 ; 0 ; 2), B(2 ; 1 ; 0), C(0 ; 2 ; 1). Montrer que A, B et C définissent un plan.`, 2,
        `AB→(1 ; 1 ; −2) et AC→(−1 ; 2 ; −1) ne sont pas colinéaires (1/−1 ≠ 1/2) : A, B, C ne sont pas alignés et <b>définissent un plan</b>.`, 4),
      Q(`Donner une représentation paramétrique de la droite (AB).`, 2,
        `<b>x = 1 + t ; y = t ; z = 2 − 2t</b>, t ∈ ℝ.`, 3),
      Q(`Déterminer une équation cartésienne du plan (ABC).`, 2,
        `On cherche n(a ; b ; c) orthogonal à AB→ et AC→ : a + b − 2c = 0 et −a + 2b − c = 0, d'où b = c et a = c. n(1 ; 1 ; 1).<br>x + y + z + d = 0 et A donne d = −3 : <b>(ABC) : x + y + z − 3 = 0</b>.`, 5),
      Q(`Vérifier que D(1 ; 1 ; 1) appartient au plan (ABC) et écrire AD→ comme combinaison de AB→ et AC→.`, 2,
        `1 + 1 + 1 − 3 = 0 ✓. AD→(0 ; 1 ; −1) = αAB→ + βAC→ : α − β = 0 et α + 2β = 1 donnent α = β = 1/3 (la 3e coordonnée : −2/3 − 1/3 = −1 ✓).<br><b>AD→ = ⅓AB→ + ⅓AC→</b> : D est le centre de gravité de ABC.`, 5)
    ]),
    S(`Exercice 3 — Droite et plan`, 5, [15], [
      Q(`Soient (Δ) : x = 2 + t ; y = −1 + 2t ; z = 3 − t (t ∈ ℝ) et (P) : x − y + z − 1 = 0. Montrer que (Δ) coupe (P) et déterminer leur point d'intersection.`, 2.5,
        `u(1 ; 2 ; −1) et n(1 ; −1 ; 1) : u·n = 1 − 2 − 1 = −2 ≠ 0, donc (Δ) n'est pas parallèle à (P) : <b>ils se coupent</b>.<br>(2 + t) − (−1 + 2t) + (3 − t) − 1 = 5 − 2t = 0 ⟺ t = 5/2. <b>Point : (9/2 ; 4 ; 1/2)</b>.`, 5),
      Q(`Déterminer une équation du plan (Q) passant par M(2 ; 0 ; 1) et parallèle à (P).`, 2.5,
        `(Q) a le même vecteur normal : x − y + z + d = 0, et M donne 2 − 0 + 1 + d = 0, d = −3. <b>(Q) : x − y + z − 3 = 0</b>.`, 3)
    ])
  ]});

  C({ id: 'ctrl-m-sphere', semestre: 2, chapters: [16], label: `Contrôle — Produit scalaire dans l'espace (la sphère)`, sections: [
    S(`Exercice 1 — Sphère et plan tangent`, 7, [16], [
      Q(`Dans un repère orthonormé de l'espace, A(1 ; 2 ; −1) et B(3 ; 0 ; 1). Déterminer une équation de la sphère (S) de diamètre [AB].`, 2,
        `Centre Ω(2 ; 1 ; 0) ; AB = √(4 + 4 + 4) = 2√3, rayon √3. <b>(S) : (x − 2)² + (y − 1)² + z² = 3</b>.`, 4),
      Q(`Étudier la position du plan (P) : x + y + z − 6 = 0 par rapport à (S).`, 2,
        `d(Ω ; (P)) = |2 + 1 + 0 − 6|/√3 = 3/√3 = √3 = rayon : <b>(P) est tangent à (S)</b>.`, 4),
      Q(`Déterminer les coordonnées du point de contact H.`, 3,
        `H est le projeté orthogonal de Ω sur (P) : H = Ω + t(1 ; 1 ; 1) avec (2 + t) + (1 + t) + t − 6 = 0, soit t = 1. <b>H(3 ; 2 ; 1)</b>. <i>Vérification :</i> 1 + 1 + 1 = 3 ✓.`, 5)
    ]),
    S(`Exercice 2 — Sphère, section plane, plan tangent`, 8, [16], [
      Q(`Soit (S) : x² + y² + z² − 2x + 4z − 4 = 0. Déterminer son centre et son rayon.`, 2,
        `(x − 1)² + y² + (z + 2)² = 1 + 4 + 4 = 9 : <b>centre (1 ; 0 ; −2), rayon 3</b>.`, 3),
      Q(`Déterminer l'intersection de (S) avec le plan (Q) : z = 0.`, 2,
        `z = 0 : (x − 1)² + y² + 4 = 9 ⟺ (x − 1)² + y² = 5. <b>C'est le cercle du plan z = 0 de centre (1 ; 0 ; 0) et de rayon √5</b>.`, 4),
      Q(`Vérifier que A(3 ; 2 ; −1) ∈ (S) et donner une équation du plan tangent à (S) en A.`, 2,
        `(3 − 1)² + 2² + (−1 + 2)² = 4 + 4 + 1 = 9 ✓. ΩA→(2 ; 2 ; 1) est normal : 2(x − 3) + 2(y − 2) + (z + 1) = 0, soit <b>2x + 2y + z − 9 = 0</b>.`, 4),
      Q(`Calculer la distance de l'origine O à ce plan tangent.`, 2,
        `d = |−9|/√(4 + 4 + 1) = 9/3 = <b>3</b>.`, 3)
    ]),
    S(`Exercice 3 — Orthogonalité et angle`, 5, [16], [
      Q(`Soient u(1 ; −1 ; 2) et v(2 ; 1 ; m). Déterminer m pour que u et v soient orthogonaux.`, 2,
        `u·v = 2 − 1 + 2m = 1 + 2m = 0 ⟺ <b>m = −1/2</b>.`, 3),
      Q(`Pour m = 1, calculer une mesure de l'angle géométrique (u ; v).`, 3,
        `u·v = 3, ‖u‖ = ‖v‖ = √6. cos θ = 3/6 = 1/2, donc <b>θ = π/3</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-vectoriel', semestre: 2, chapters: [17], label: `Contrôle — Produit vectoriel dans l'espace`, sections: [
    S(`Exercice 1 — Aire, plan et distance`, 8, [17], [
      Q(`Dans un repère orthonormé direct, A(1 ; 0 ; 0), B(0 ; 2 ; 0), C(0 ; 0 ; 3). Calculer AB→ ∧ AC→.`, 2,
        `AB→(−1 ; 2 ; 0), AC→(−1 ; 0 ; 3) : AB→ ∧ AC→ = (2×3 − 0×0 ; 0×(−1) − (−1)×3 ; (−1)×0 − 2×(−1)) = <b>(6 ; 3 ; 2)</b>.`, 4),
      Q(`En déduire l'aire du triangle ABC.`, 2,
        `Aire = ½‖AB→ ∧ AC→‖ = ½√(36 + 9 + 4) = <b>7/2</b>.`, 3),
      Q(`Déterminer une équation cartésienne du plan (ABC).`, 2,
        `n(6 ; 3 ; 2) est normal : 6x + 3y + 2z + d = 0 et A donne d = −6. <b>(ABC) : 6x + 3y + 2z − 6 = 0</b>.`, 4),
      Q(`Calculer la distance de O au plan (ABC), puis le volume du tétraèdre OABC.`, 2,
        `d = 6/√49 = <b>6/7</b>. V = ⅓ × aire(ABC) × d = ⅓ × 7/2 × 6/7 = <b>1</b> (on retrouve OA × OB × OC/6 = 1).`, 4)
    ]),
    S(`Exercice 2 — Distance d'un point à une droite, coplanarité`, 7, [17], [
      Q(`(D) passe par A(1 ; 1 ; 0) et est dirigée par u(1 ; 0 ; 1). Calculer la distance du point M(2 ; 3 ; 1) à (D).`, 3,
        `AM→(1 ; 2 ; 1). AM→ ∧ u = (2×1 − 1×0 ; 1×1 − 1×1 ; 1×0 − 2×1) = (2 ; 0 ; −2), de norme 2√2.<br>d = ‖AM→ ∧ u‖/‖u‖ = 2√2/√2 = <b>2</b>.`, 5),
      Q(`Soient v(0 ; 1 ; 1) et w(1 ; 1 ; 2). Montrer que u, v et w sont coplanaires.`, 2,
        `u ∧ v = (0×1 − 1×1 ; 1×0 − 1×1 ; 1×1 − 0×0) = (−1 ; −1 ; 1) et (u ∧ v)·w = −1 − 1 + 2 = 0 : <b>coplanaires</b> (d'ailleurs w = u + v).`, 4),
      Q(`Vérifier sur u et v l'identité ‖u ∧ v‖² + (u·v)² = ‖u‖² × ‖v‖².`, 2,
        `‖u ∧ v‖² = 3, u·v = 1, ‖u‖² = ‖v‖² = 2 : 3 + 1 = 4 = 2 × 2 ✓.`, 3)
    ]),
    S(`Exercice 3 — Alignement et plan`, 5, [17], [
      Q(`Soient A(1 ; 2 ; 3), B(2 ; 3 ; 5) et C(4 ; 5 ; 9). Montrer que A, B, C sont alignés.`, 2.5,
        `AB→(1 ; 1 ; 2) et AC→(3 ; 3 ; 6) = 3AB→, donc AB→ ∧ AC→ = 0→ : <b>A, B, C sont alignés</b>.`, 3),
      Q(`Déterminer une équation du plan (P) passant par A et dirigé par AB→ et k(0 ; 0 ; 1).`, 2.5,
        `n = AB→ ∧ k = (1×1 − 2×0 ; 2×0 − 1×1 ; 0) = (1 ; −1 ; 0) : x − y + d = 0 et A donne d = 1. <b>(P) : x − y + 1 = 0</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-denombrement', semestre: 2, chapters: [12], label: `Contrôle — Dénombrement`, sections: [
    S(`Exercice 1 — Tirages simultanés`, 6, [12], [
      Q(`Une urne contient 5 boules rouges, 3 vertes et 2 blanches. On tire simultanément 3 boules. Combien y a-t-il de tirages possibles ?`, 1.5, `C(10 ; 3) = 10×9×8/6 = <b>120</b>.`, 3),
      Q(`Combien de tirages contiennent 3 boules rouges ?`, 1.5, `C(5 ; 3) = <b>10</b>.`, 2),
      Q(`Combien de tirages contiennent exactement 2 boules vertes ?`, 1.5, `C(3 ; 2) × C(7 ; 1) = 3 × 7 = <b>21</b>.`, 3),
      Q(`Combien de tirages contiennent au moins une boule blanche ?`, 1.5, `Contraire : aucune blanche, C(8 ; 3) = 56. Donc 120 − 56 = <b>64</b>.`, 3)
    ]),
    S(`Exercice 2 — Tirages successifs`, 7, [12], [
      Q(`On tire successivement et sans remise 3 boules de la même urne. Combien de tirages possibles ?`, 1.5, `A(10 ; 3) = 10 × 9 × 8 = <b>720</b>.`, 2),
      Q(`Combien de ces tirages comportent trois couleurs différentes ?`, 2,
        `On choisit une boule de chaque couleur (5 × 3 × 2 = 30 façons) puis on les ordonne (3! = 6) : <b>180</b>.`, 3),
      Q(`On tire maintenant avec remise. Combien de tirages possibles ? Combien commencent par une boule rouge ?`, 2,
        `10³ = <b>1000</b> tirages ; avec la première rouge : 5 × 10 × 10 = <b>500</b>.`, 3),
      Q(`Sans remise : combien de tirages ont une 1ère boule verte et une 2e boule rouge ?`, 1.5, `3 × 5 × 8 = <b>120</b>.`, 2)
    ]),
    S(`Exercice 3 — Anagrammes, binôme, codes`, 7, [12], [
      Q(`Combien d'anagrammes (avec ou sans sens) du mot LYCEE peut-on former ?`, 2, `5 lettres dont E répété 2 fois : 5!/2! = <b>60</b>.`, 3),
      Q(`Développer (x + 2)⁵ à l'aide de la formule du binôme.`, 2.5,
        `(x + 2)⁵ = Σ C(5 ; k) xᵏ 2⁵⁻ᵏ = <b>x⁵ + 10x⁴ + 40x³ + 80x² + 80x + 32</b>.`, 4),
      Q(`Un code est formé de 4 chiffres (de 0 à 9). Combien de codes ? Combien à chiffres distincts ? Combien contiennent au moins un 7 ?`, 2.5,
        `10⁴ = <b>10 000</b> codes ; à chiffres distincts : A(10 ; 4) = <b>5040</b> ; au moins un 7 : 10⁴ − 9⁴ = 10 000 − 6561 = <b>3439</b>.`, 4)
    ])
  ]});

  C({ id: 'ctrl-m-arithmetique', semestre: 2, chapters: [13], label: `Contrôle — Arithmétique dans ℤ`, sections: [
    S(`Exercice 1 — Division euclidienne et divisibilité`, 6, [13], [
      Q(`Effectuer la division euclidienne de −47 par 6.`, 2, `−47 = 6 × (−8) + 1 avec 0 ≤ 1 < 6 : <b>quotient −8, reste 1</b>.`, 3),
      Q(`Montrer que pour tout n ∈ ℤ, n(n + 1)(n + 2) est divisible par 6.`, 2,
        `Parmi trois entiers consécutifs, l'un est pair et l'un est multiple de 3 : le produit est divisible par 2 et par 3, qui sont premiers entre eux, donc <b>par 6</b>.`, 4),
      Q(`Montrer que pour tout n ∈ ℕ, 3²ⁿ − 1 est divisible par 8.`, 2,
        `3²ⁿ = 9ⁿ et 9 ≡ 1 [8], donc 9ⁿ ≡ 1 [8] et <b>3²ⁿ − 1 ≡ 0 [8]</b>.`, 3)
    ]),
    S(`Exercice 2 — Congruences`, 7, [13], [
      Q(`Déterminer le reste de la division euclidienne de 2²⁰²⁶ par 7.`, 2,
        `2³ = 8 ≡ 1 [7] et 2026 = 3 × 675 + 1, donc 2²⁰²⁶ = (2³)⁶⁷⁵ × 2 ≡ 2 [7]. <b>Le reste est 2.</b>`, 4),
      Q(`Résoudre dans ℤ la congruence 3x ≡ 2 [5].`, 2.5,
        `3 × 2 = 6 ≡ 1 [5] : en multipliant par 2, x ≡ 4 [5]. <b>S = {4 + 5k ; k ∈ ℤ}</b>. (Vérification : 3 × 4 = 12 ≡ 2 [5].)`, 4),
      Q(`Montrer que pour tout n ∈ ℕ, 3²ⁿ⁺¹ + 2ⁿ⁺² est divisible par 7.`, 2.5,
        `3²ⁿ⁺¹ = 3 × 9ⁿ et 9 ≡ 2 [7], donc 3²ⁿ⁺¹ ≡ 3 × 2ⁿ [7]. Ainsi 3²ⁿ⁺¹ + 2ⁿ⁺² ≡ 3 × 2ⁿ + 4 × 2ⁿ = 7 × 2ⁿ ≡ 0 [7].`, 5)
    ]),
    S(`Exercice 3 — Nombres premiers, PGCD et PPCM`, 7, [13], [
      Q(`Décomposer 360 et 756 en produits de facteurs premiers.`, 2, `<b>360 = 2³ × 3² × 5</b> et <b>756 = 2² × 3³ × 7</b>.`, 3),
      Q(`En déduire pgcd(360 ; 756) et ppcm(360 ; 756).`, 2,
        `pgcd = 2² × 3² = <b>36</b> ; ppcm = 2³ × 3³ × 5 × 7 = <b>7560</b>. (Contrôle : 36 × 7560 = 360 × 756 = 272 160.)`, 4),
      Q(`Le nombre 437 est-il premier ?`, 1.5,
        `On teste les nombres premiers jusqu'à √437 ≈ 20,9 : 437 = 19 × 23. <b>437 n'est pas premier.</b>`, 3),
      Q(`Déterminer l'ensemble des diviseurs positifs de 36.`, 1.5, `<b>{1 ; 2 ; 3 ; 4 ; 6 ; 9 ; 12 ; 18 ; 36}</b> (9 diviseurs, car 36 = 2² × 3² donne 3 × 3 diviseurs).`, 3)
    ])
  ]});
  /* figures exactes (figures.js) : fig = énoncé, figCorr = corrigé seulement (la courbe ou le cercle donneraient la réponse) */
  var FIG = {
    'ctrl-m-pscalaire': { 1: { fig: { type: 'repere', x: [-0.5, 5.5], y: [-0.5, 6], pts: [{ x: 1, y: 1, l: 'A' }, { x: 4, y: 2, l: 'B' }, { x: 2, y: 5, l: 'C' }], poly: [[1, 1], [4, 2], [2, 5]], id: 'ps' } } },
    'ctrl-m-barycentre': { 1: { fig: { type: 'repere', x: [-3, 4.5], y: [-2, 3.5], pts: [{ x: 1, y: 2, l: 'A' }, { x: 3, y: -1, l: 'B' }, { x: -2, y: 0, l: 'C' }], poly: [[1, 2], [3, -1], [-2, 0]], id: 'ba' } } },
    'ctrl-m-cercle': { 0: { figCorr: { type: 'repere', x: [-2, 6.5], y: [-4.5, 4.5], circ: [{ cx: 2, cy: -1, r: 3 }], lines: [{ a: 1, b: 1, c: -4, l: '(D)' }, { a: 1, b: 0, c: -5, l: '(T)' }], pts: [{ x: 2, y: -1, l: 'Ω' }, { x: 5, y: -1, l: 'A' }, { x: 2, y: 2, l: '' }], id: 'ce' } },
      2: { figCorr: { type: 'repere', x: [-2, 4.5], y: [0, 6], circ: [{ cx: 1, cy: 3, r: Math.sqrt(5) }], seg: [[-1, 2, 3, 4]], pts: [{ x: -1, y: 2, l: 'A' }, { x: 3, y: 4, l: 'B' }, { x: 1, y: 3, l: 'Ω' }], id: 'cg' } } },
    'ctrl-m-etude': { 1: { figCorr: { type: 'courbe', fk: { k: 'rat', num: [0, 0, 1], den: [-1, 1] }, x: [-4, 6], y: [-6, 10], va: [1], ob: [{ a: 1, b: 1 }], tan: { x0: 3, m: 0.75, y0: 4.5 }, pts: [{ x: 0, y: 0, l: '' }, { x: 2, y: 4, l: '' }, { x: 1, y: 2, l: 'I' }], name: '(C_f)' } } }
  };
  E.forEach(function (x) { var F = FIG[x.id]; if (!F) return; Object.keys(F).forEach(function (i) { var s = x.sections[+i]; if (!s) return; if (F[i].fig) s.fig = F[i].fig; if (F[i].figCorr) s.figCorr = F[i].figCorr; }); });
})();
