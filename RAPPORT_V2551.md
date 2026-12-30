# RAPPORT v255.1 — Extended Deep Reasoning

Version de départ : v255.0.1 (déployée et vérifiée en production, `version.json` = 25501).
Choix du propriétaire : les 3 P0 + 4 lots P1 (panneau de réflexion en direct, figures natives issues du graphe, suites, logique).
Reportés à la v255.2 : trigonométrie, géométrie, probabilités, analyse documentaire.

> **Ce qui est mesuré et ce qui ne l'est pas.** Tous les résultats ci-dessous viennent de tests locaux : Node, plus la vraie page dans Chromium avec une **IA simulée**. Je n'ai pas pu reproduire P0-1 et P0-2 sur le site en production : le navigateur relié refusait l'exécution de scripts (« Cannot access a chrome-extension:// URL »), et j'ai arrêté après 3 essais. Ces deux défauts ont donc été reproduits localement à partir de ta description (même énoncé de physique, même fonction (x − 0,37)²(x + 2) avec un texte d'IA fautif). Aucun chiffre de production n'est inventé ici.

## 1. P0 — corrections

### P0-1 — physique déterministe : 176,6 s et passage à l'IA de secours
- **Cause.** En v255.0.1, une question de physique **unique** était confiée au modèle, avec le graphe imposé (règle « ≥ 2 questions » pour une réponse locale). Si le fournisseur Premium était lent, le client attendait, réessayait, puis passait à l'IA de secours.
- **Correction (app.js).** La réponse est locale dès que le problème est de la physique, une suite ou de la logique, et que tout est vérifié. Si le moteur est incomplet mais que `BrioVPlan.physSolve` a résolu, la réponse est construite à partir de ses lignes. La simulation interactive v253 est ajoutée sous « Simulation » (curseurs, animation, arrêt), sans appel à l'IA.
- **Mesure (IA simulée qui ne répond jamais).**

  | | Temps | Appels IA |
  |---|---|---|
  | v255.0.1 | attente du délai, puis IA de secours | jusqu'au délai |
  | v255.1 | 1,4 s | 0 |

  La scène compte 6 curseurs (`v2551-flow`).
- **Corrigé au passage.** Le cadre « Bilan » de la simulation débordait quand il contenait 12 valeurs plus le régime : le texte « Le solide s'arrête AVANT… » chevauchait la dernière ligne. L'espacement s'adapte maintenant au nombre de valeurs (brio-scene.js).

### P0-2 — tableau juste, texte faux (−1,5433)
- **Cause.** Le détecteur d'affirmations vérifiait les valeurs de f, de f′ et les limites, mais pas **les points critiques annoncés**. Et quand une erreur était trouvée, seule la phrase fautive était réécrite : ses conséquences (intervalles de variation, extremum) gardaient la valeur fausse.
- **Correction (brio-cognition.js, app.js).**
  - Nouveau détecteur `point_critique` : dans les phrases qui contiennent « f′(x) = 0 », « s'annule », « critique » ou « extremum », chaque nombre est comparé aux points critiques exacts et aux valeurs interdites, avec une tolérance qui dépend du nombre de décimales écrites.
  - `repairSections` remplace **toute section** qui contient une erreur ou la valeur fausse par les résultats exacts : dérivée, variations, extremums, limites. Le titre de la section et les blocs de code sont conservés.
  - Le reste du texte est ensuite relu par la réécriture habituelle.
  - Affichage : une seule note sobre, « Contrôle Brio : parties « Dérivée », « Variations » corrigées (recalculées à partir des calculs exacts) », et **aucune marque ✓ ou barrée dans le texte**.
  - Les nombres sont écrits en décimal quand l'énoncé l'est : −1,21 et non −121/100. Ce rendu est réglé par `decTxt` (brio-vplan.js) et `dz` (brio-cognition.js).
- **Mesure.**
  - Sur f(x) = (x − 0,37)²(x + 2) : plus de 1,5433 ; −1,21 et 0,37 sont présents ; la note des sections corrigées est affichée.
  - Contrôle de propriété : 12 fonctions (x − p)²(x + q) tirées au hasard, avec une valeur critique fausse insérée. Pour les 12, l'erreur est détectée, la section et sa conséquence sont recalculées, et la conclusion reste intacte (12/12).
  - Valeurs justes : aucun faux positif.

### P0-3 — délais cumulés, relances, badge
- **Côté client (app.js).**
  - **Budget global** : 60 s par question, toutes tentatives confondues (`AI_BUDGET_MS`).
  - **Inactivité du flux** : 25 s sans aucun octet reçu arrêtent l'attente (`AI_IDLE_MS`).
  - **Relance** : uniquement s'il reste plus de 20 s.
  - **IA de secours** : uniquement s'il reste plus de 12 s. Sinon, aucune tentative de secours, et l'erreur est classée « délai » pour le coupe-circuit.
  - Puter et Pollinations sont bornés de la même façon.
  - **Texte partiel** : il est conservé, avec le lien « Réponse interrompue … Continuer la réponse ».
  - **Badge** : il ne dit plus « IA Premium · IA de secours » quand le secours n'a pas été utilisé.
  - **Réglage pour les tests** : `PB_aiBudget.set(ms)`.
- **Côté serveur (functions/api/chat.js).**
  - Budget de 45 s (90 s avec image), réglable par `AI_SERVER_BUDGET_MS`.
  - Pas de nouvelle tentative s'il reste moins de 6 s.
  - Le délai de chaque tentative est borné par le temps restant.
  - `BRIO_SERVER_VERSION = '255.1'`.
  - **⚠ Le serveur a changé : le déploiement Pages redéploie la fonction automatiquement.** Vérifie `/api/chat` après la mise en ligne (version 255.1 dans la réponse de diagnostic).
- **Mesure.** Avec un budget de 5 s et un fournisseur qui ne répond pas, la réponse se termine en 6 s. Le badge affiche exactement « IA Premium ».

## 2. P1 — extensions

### Suites numériques (brio-reason.js, méthodes `suite_*`)
- **Reconnu.**
  - Récurrence affine u(n+1) = a·u(n) + b, avec coefficients décimaux ou fractionnaires.
  - Forme explicite u(n) = f(n).
  - « arithmétique / géométrique de raison … ».
  - Premier terme u₀ ou u₁.
- **Objectifs.**
  - Termes.
  - Nature (arithmétique, géométrique, aucune).
  - Suite auxiliaire v = u − ℓ.
  - Forme explicite.
  - Sens de variation, y compris les suites alternées.
  - Limite.
  - Somme.
  - Minoration ou majoration.
- **Calcul.** En **rationnels exacts** (BigInt). 1 + 2 + 2² + … ne passe jamais par les flottants.
- **Vérifications.**
  - La forme explicite est vérifiée contre la récurrence : identité plus 15 termes exacts. Elle reçoit le statut « preuve », par récurrence.
  - La limite est contrôlée numériquement par u₆₀.
  - Si le premier terme manque, Brio le signale et n'invente rien.
- **Exemple vérifié à la main.** u₀ = 5, u(n+1) = 0,5·u(n) + 1 :
  - u₁ = 7/2, u₂ = 11/4, u₃ = 19/8 ;
  - vₙ = uₙ − 2 est géométrique de raison 1/2 ;
  - uₙ = 2 + 3·(1/2)ⁿ ;
  - la suite est décroissante, de limite 2 ;
  - Σ u₀…u₁₀ = 28669/1024 ;
  - uₙ ≥ 2.

### Logique (brio-reason.js, méthodes `logique_*`)
- **Propositions.**
  - Connecteurs : ¬, ∧, ∨, ⇒, ⇔, ainsi que les mots « non », « et », « ou ».
  - Table de vérité, tautologie (avec un contre-exemple si elle est fausse), équivalence, négation (De Morgan, ¬(P ⇒ Q) ≡ P ∧ ¬Q).
- **Quantificateurs.**
  - ∀ et ∃ sur ℝ, ℕ, ℤ, ℝ⁺, ainsi que « pour tout réel… » et « il existe… ».
  - Vrai ou faux : un contre-exemple ou un témoin **exact**, une **preuve** par l'étude exacte du minimum ou du maximum, ou la résolution exacte d'une équation.
  - Négation de l'énoncé.
- **Conditions nécessaires ou suffisantes.**
  - Si A a un nombre fini de solutions, preuve par résolution exacte. Exemple : « x² = 4 » n'est pas suffisante pour « x = 2 » (contre-exemple −2).
  - Si A est une demi-droite, preuve par l'étude exacte. Exemple : « x > 2 » est suffisante pour « x² > 4 ».
  - Sinon, recherche d'un contre-exemple, et le résultat est déclaré « pas une preuve ».
- **Contrôles de propriété.**
  - 24 formules aléatoires : verdict identique à un évaluateur écrit dans le test (24/24).
  - 16 inégalités du second degré : verdict prouvé identique à l'oracle « a > 0 et Δ ≤ 0 » (16/16).

### Réflexion en direct (app.js)
- **Ce qui est affiché.**
  - Le message de l'élève apparaît tout de suite.
  - Le panneau « Objectifs » est repliable. Il liste les **vrais nœuds** du graphe et met à jour leur état à mesure que le moteur avance (○ en attente, ◔ en cours, ✓ vérifié, ≈ calculé, ✗ échec, ✎ confié à l'IA).
  - En-tête : « X / N objectifs traités par Brio · K en rédaction par l'IA ».
- **Garanties.**
  - Les événements viennent de `BrioEvents.graph` et `BrioEvents.node`, appelés par le moteur entre les niveaux du graphe (`yieldFn`) : il n'y a ni événement fabriqué, ni chaîne de pensée privée, ni appel IA supplémentaire.
  - Sur mobile, la hauteur du panneau est limitée.

### Figures natives depuis le graphe (`BrioReason.figuresFor`)
- **Figures produites**, en spécification VisualSpec validée par `BrioVisual.validate` :
  - tangente : courbe, tangente, point de contact, asymptotes ;
  - solutions d'une équation f(x) = k : courbe, droite y = k, points ;
  - termes d'une suite : points et droite de la limite.
- Chaque figure est placée sous la question qu'elle illustre, et uniquement quand le résultat est vérifié : aucun simulateur générique hors sujet.
- En physique, c'est la scène de `BrioVPlan.physScene` qui est utilisée.

## 3. Banc comparatif v255.0.1 → v255.1 (`tests/v2551-bench.test.mjs`)

**Méthode.**
- 9 problèmes **nouveaux**, absents des tests précédents, avec les réponses calculées à la main dans `tests/bench/v2551-problems.json` :
  - 3 suites ;
  - 4 de logique ;
  - 1 de physique ;
  - 1 étude de fonction à coefficients décimaux.
- Les deux versions sont lancées dans la vraie page avec la même IA simulée, qui renvoie une réponse neutre.
- Un problème confié au modèle n'est donc **pas** compté juste : le banc mesure ce que Brio résout et vérifie lui-même.

| | v255.0.1 | v255.1 |
|---|---|---|
| problèmes résolus localement, tous résultats attendus | 0/9 | **9/9** |
| résultats attendus présents dans le texte affiché | 1/27 | **27/27** |
| appels IA | 8 | **0** |
| taille des requêtes envoyées à l'IA (tokens estimés) | 53 134 | **0** |
| latence moyenne jusqu'à la réponse | 516 ms (IA simulée instantanée) | **64 ms** |
| figures | 3 | 6 |

**Lecture honnête.** En production, la v255.0.1 aurait sans doute répondu correctement à une partie de ces problèmes grâce au vrai modèle. Ce banc ne mesure ni la qualité de rédaction de l'IA, ni la latence réelle d'un fournisseur. Il montre que la v255.1 n'en a **pas besoin** pour ces types de problèmes.

## 4. Tests

| Suite | Résultat | Nature |
|---|---|---|
| `v2551-reason.test.mjs` (nouveau) | 20/20 : suites, logique, P0-2 sur 12 fonctions aléatoires, figures valides | Node, sans IA |
| `v2551-flow.test.mjs` (nouveau) | 12/12 : P0-1 physique locale, P0-3 budget et badge, P0-2, panneau en direct, suites, logique, figures | vraie page, IA simulée |
| `v2551-bench.test.mjs` (nouveau) | 3/3 (tableau ci-dessus) | vraie page, IA simulée |
| tests mis à jour | v253-flow (physique désormais locale), v254-flow (sections corrigées), v255-reason (plus de ✓ dans la réécriture) | — |
| régression complète `node tests/run-all.mjs` | **649 PASS / 0 FAIL sur 40 suites** (614 en v255.0.1) + 112/112 contrôles promotions et anciennes vidéos | Node + vraie page |

Captures : `tests/.out/v2551/` (reflexion-direct.png, physique-locale.png, suite.png, points-critiques.png).

## 5. Limites connues
- **Suites** : seulement les récurrences affines d'ordre 1 et les formes explicites. Pas de u(n+1) = f(u(n)) non affine, ni de suites définies par une somme.
- **Logique** : au plus 4 variables propositionnelles. Prédicats à une seule variable réelle. Les CNS ne sont prouvées que pour un ensemble fini de solutions ou une demi-droite ; dans les autres cas, le résultat est indiqué « pas une preuve ».
- **P0-2** : les sections sont reconnues par leur titre (« Dérivée », « Variations », « Limites »…). Un texte sans titres n'est corrigé que phrase par phrase.
- **Budget** : 60 s côté client et 45 s côté serveur sont des choix. Si le fournisseur Premium dépasse souvent 45 s sur des réponses longues, augmente `AI_SERVER_BUDGET_MS` dans Cloudflare.
- **Production** : aucune mesure réelle dans cette version (voir l'encadré en tête).

## 6. Après le déploiement (5 minutes)
1. `https://plan-de-bataille1.pages.dev/version.json` → 2551.
2. Pose le même problème de physique qu'avant (176,6 s). Réponse attendue en quelques secondes, badge « IA Premium · calcul local », simulation affichée.
3. « Étudie f(x) = (x − 0,37)²(x + 2) » : les points critiques −1,21 et 0,37 doivent être cohérents entre le tableau et le texte.
4. Une question de suite : u₀ = 5, u(n+1) = 0,5u(n) + 1, avec les termes, v = u − 2 et la limite.
5. « ∀x ∈ ℝ, x² ≥ x est-il vrai ? » → faux, avec un contre-exemple x = 1/4.

Envoie-moi une capture si l'un de ces points diffère.
