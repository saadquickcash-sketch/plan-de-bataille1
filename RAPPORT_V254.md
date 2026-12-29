# Rapport v254 — Cognitive Consistency & Intelligence Reliability

Base : v253. **Aucun appel IA réel** n'a été fait (aucune clé autorisée dans cette session). Tous les parcours « dans le chat » utilisent une **IA simulée** qui renvoie volontairement les réponses fautives observées en production. Les vidéos utilisent une **voix simulée**.
Conséquence : chaque correction est au mieux « **corrigée, vérifiée en simulation** ». **Aucune n'est validée en production.**

## 1. Causes architecturales trouvées

| Symptôme | Cause réelle dans le code |
|---|---|
| Parabole ax² + bx + c pour f rationnelle, pour la physique, ou pour « trace la tangente de cette fonction » dans une conversation vide | Ancien outil « figure ». Trois causes : (1) le prompt donnait `"f":"a*x^2+b*x+c"` comme **exemple**, et les modèles le recopient ; (2) sans « f(x) = » dans la demande, il prenait la parabole **par défaut** ; (3) si l'expression ne compilait pas (« x² », « − »), il retombait **aussi** sur la parabole. |
| Texte contredisant le tableau (limites inversées, « numérateur nul en 1 », « croissante sur ℝ∖{1} ») | Seuls les **blocs calculés** étaient contrôlés, jamais le **texte** du modèle. Le tableau juste s'affichait sous un texte faux. |
| g′ affichée comme f′ | `visualPlan(expr)` perdait le nom de la fonction et l'animation écrivait « f′(x) = » en dur. |
| Décomposition dans la section dérivée | Placement par mots-clés du paragraphe (« asymptote oblique », « s'écrit »), sans identifiant de section. |
| Comparaison avec x³ − 3x | Le modèle ne recevait pas la liste des objets de la conversation, et rien ne contrôlait une fonction « étrangère ». |
| Réponse coupée au milieu d'une phrase | Le serveur ignorait `finish_reason` / `finishReason` (plafond de 1 800 jetons) et traitait une coupure du flux comme une fin normale. Le navigateur affichait donc une réponse tronquée comme complète. |
| Markdown/LaTeX cassé | (1) `~~barré~~` (corrections physiques v253) n'était pas pris en charge : les tildes s'affichaient tels quels ; (2) une formule `$$` non fermée absorbait les titres et paragraphes suivants ; (3) les nombres négatifs s'affichaient avec un trait d'union. |
| Cercle sans les courbes sin/cos/tan | L'outil ne savait dessiner que le cercle, et aucune vérification de couverture n'existait. |
| Vidéo historique : sabliers, globes, « FORMULES » | Une illustration **décorative** était ajoutée à toute diapositive sans visuel ; le type « formules » s'appliquait aussi aux relations historiques. |
| Passage apparent IA Premium → IA gratuite | **Pas forcément un bug.** Trois causes possibles dans le code : (a) toute erreur du serveur (quota 429, session 401, 5xx, délai, réponse vide) basculait **silencieusement** vers l'IA gratuite de secours et changeait le badge ; (b) l'abonnement est lu dans le stockage local : `until` expiré = gratuit ; (c) sur un nouvel appareil, le plan n'est pas encore synchronisé. **v254** ne change aucune règle commerciale ni aucun fournisseur : le repli est maintenant **annoncé** avec sa raison, sous la réponse et dans le journal. |
| Mauvaise fonction en vidéo, « Première Guerre mondiale » | La résolution des références se faisait par recherche approximative dans le texte. **Défaut supplémentaire trouvé** pendant le travail sur v254 : « première » (Première Guerre) était pris pour « la première fonction ». |

## 2. Statut de chaque défaut

| Défaut | Statut |
|---|---|
| f → simulateur de parabole | **corrigé et vérifié (simulation)** — courbe exacte, asymptotes, extremums, point et tangente mobiles qui ne traversent jamais x = 1 |
| g : limites inversées / numérateur nul / « croissante sur ℝ∖{1} » | **corrigé et vérifié (simulation)** — affirmations barrées, fait cité (factId), contre-exemple g(0) = 4 > g(2) = 0 |
| Tableau juste mais texte contradictoire | **corrigé et vérifié (simulation)** pour les 8 types d'affirmations contrôlables : limites, numérateur, monotonie, extremums, dérivée, valeurs, asymptotes, fonction étrangère. Le reste n'est pas déclaré vérifié. |
| Animation f′ pour g | **corrigé et vérifié** |
| Décomposition dans la section dérivée | **corrigé et vérifié (simulation)** — titres de section imposés au modèle, placement par identifiant |
| Comparaison avec x³ − 3x | **corrigé et vérifié (simulation)** — fonction étrangère **signalée** (pas supprimée), tableau comparatif construit à partir des faits de f et g |
| Vidéo sur la mauvaise fonction | **corrigé et vérifié (simulation)** — l'entité résolue est transmise et figée dans le dossier vidéo |
| Physique : rendu cassé | **corrigé, non vérifié en production** (le texte réel n'est pas disponible) |
| Physique : réponse tronquée | **corrigé** ; vérifié avec un fournisseur simulé (flux SSE et JSON) ; **non vérifié** avec un vrai fournisseur |
| Physique : parabole au lieu du simulateur | **corrigé et vérifié (simulation)** |
| Trigonométrie sans courbes | **corrigé et vérifié (simulation)** : cercle, sin, cos, tan, un seul angle de 0 à 360°, tan non définie en 90° et 270°, valeurs exactes reconnues |
| Vidéo : résolution du sujet | **corrigé et vérifié (simulation)** |
| Vidéo : décor sablier/globe, « FORMULES » en histoire | **corrigé et vérifié** sur une séquence courte (38 s, voix simulée) : frise et schéma causal conservés, décor supprimé, « À RETENIR » |
| Vidéo : couverture des objectifs | **partiel** : les objectifs non couverts sont affichés **avant** la fabrication, mais pas générés automatiquement |
| Vidéo : trop de diapositives, peu d'animations | **reproduit mais non corrigé** (hors de portée de v254 : moteur de scénario) |
| Vidéo : titres dérivés du prompt | **partiel** (v253) ; non retravaillé |
| Réflexion générique | **corrigé et vérifié (simulation)** — opérations réelles (contexte, fonction, domaine, numérateur, décomposition, dérivée, points critiques, représentation choisie ou rejetée, contrôle), statut ✓ ✗ ↷ ⏸, durée réelle, résumé conservé |
| Composants surdimensionnés / contraste | **partiel** : 3 ou 4 panneaux sur deux rangées, légendes plus contrastées ; pas d'audit visuel complet |
| Premium → gratuit | **cause identifiée, comportement rendu transparent** ; **non vérifié en production** |

Rejeu depuis l'interface (`tests/v254-repro.test.mjs`, mêmes réponses simulées) : **v253 1/15 → v254 15/15**. Captures : `avant-apres-v254.png`.

## 3. Architecture ajoutée (sans dupliquer les moteurs)

- **`brio-cognition.js`** :
  - registre d'entités **par conversation**, avec l'identifiant du message d'origine et des versions (f₂ si f change) ;
  - **Context Resolver** : ordinaux (« première fonction »), noms, démonstratifs, pluriel (« compare-les ») ; demande courte sans sujet → rattachée ; sujet propre → non rattachée ; référence introuvable → question ;
  - **TaskContext** figé pour toute l'opération ;
  - **ScientificModel** : faits avec identifiant, objet, conditions, provenance, statut ;
  - **Scientific Truth Gate** sur le texte : seule la proposition fausse est barrée, puis le fait correct est cité ;
  - **Visual Truth Gate** : correspondance avec l'entité et le modèle, capacités exigées, sujet de physique ;
  - **placement par section** ; **objectifs** de couverture.
- **`brio-visgen.js`** : scène native d'une fonction (tangente mobile branche par branche) et composition trigonométrique. Le Visual Planner choisit selon les objectifs ; s'il ne trouve rien de pertinent, il renvoie une liste vide plutôt qu'une figure hors sujet.
- **Simulation physique** refaite :
  - 4 vecteurs (P et R symboliques, car g n'est pas donné) ;
  - **zone non atteinte**, sans `max(0, …)` qui masquerait une énergie négative ;
  - accélération, temps (t = 2x/(v₀ + v)), temps d'arrêt, travaux jusqu'à l'arrêt, ΔEc, vitesse de fin de trajet.
- **Serveur** : raison de fin normalisée (stop / length / filtre / coupure / délai). Le marqueur n'est envoyé qu'aux navigateurs qui le demandent (`opts.fin`), ce qui garde la compatibilité avec les pages en cache.
- **Chat** :
  - bouton « Continuer la réponse » ;
  - avertissement « Réponse interrompue » ;
  - repli gratuit annoncé ;
  - curseurs synchronisés avec l'animation ;
  - liens profonds `#lz-…&sec=…` autorisés par le rendu.

## 4. Résultats indépendants (aucun appel IA réel)

| Série | Résultat |
|---|---|
| `v254-repro` (vraie page) | 15/15 (v253 : 1/15) |
| `v254-flow` (vraie page) | 12/12 : sections, barrés, réflexion, tangente jamais en x = 1, trigonométrie bureau et téléphone, physique (1,125 m, 0,75 s, +2,25 / −11,25 / −9 J ; puis 41 J et √41 m/s), flux Markdown/LaTeX par morceaux de 7 caractères, changement de conversation pendant une génération, 4 figures conservées après rechargement, lien profond vers une section sur téléphone |
| `v254-cognition` (Node) | 18/18 : faits de g et de f calculés à la main, aucun faux positif sur un texte juste, 8 erreurs typiques détectées, 40 fractions aléatoires (limites contre évaluation directe, monotonie contre balayage indépendant), références, Visual Gate, placement |
| `v254-server` (Node, fournisseur simulé) | 6/6 : raison de fin en SSE et en JSON, coupure du flux, compatibilité avec les anciens navigateurs |
| Régression complète | **565/565** (+ v254-server 6/6) ; vidéos promotionnelles et anciennes vidéos inchangées |
| Coût (même scénario, IA simulée) | 1 appel IA par demande, comme en v253 ; +6 % de caractères envoyés pour une étude (faits transmis) ; 0 appel pendant les interactions |

## 5. Points du cahier des charges contestés ou adaptés

- **« Révision neuronale bornée en cas de contradiction »** : non implémentée **volontairement**. Les contradictions contrôlables sont corrigées de façon déterministe à partir des faits, sans appel en plus. Une révision par le modèle coûte un appel et peut réintroduire l'erreur. À ne réserver qu'aux cas non contrôlables, après mesure.
- **« Identifiants réels des messages »** : les messages n'en avaient pas. v254 utilise la position dans la conversation (`m<i>`), stable tant que les messages ne sont qu'ajoutés. La suppression de messages n'existe pas dans l'interface ; si elle arrive, il faudra des UUID.
- **« Résumé de raisonnement du fournisseur »** : aucun n'est demandé ni affiché. La réflexion montre seulement les opérations de Brio ; pendant l'appel, elle affiche « Rédaction par l'IA (serveur Brio) », sans inventer ses étapes internes.
- **Contrôle « de toute la réponse »** : impossible sur du texte libre. Brio contrôle 8 familles d'affirmations sur les fonctions et la vitesse finale en physique. Une affirmation qui n'est pas contrôlée n'est pas déclarée vérifiée.

## 6. Limitations restantes

- Parcours non validés en production : tous (aucune clé autorisée). Aucun export avec voix définitive.
- Pas encore faits :
  - conservation des curseurs après rechargement (les figures sont conservées, pas la position des curseurs) ;
  - cartes géographiques ;
  - analyse documentaire ;
  - mesure des crédits audio ;
  - transitions animées entre équation, graphique et simulation dans la vidéo ;
  - scénarios vidéo moins « diapositives ».
- Le Truth Gate couvre les fonctions rationnelles et polynomiales étudiées par `study()`, et la vitesse finale en physique. Il ne couvre pas encore exp/ln, suites, trigonométrie, ni les autres grandeurs physiques.
- Le Deep Reasoning Engine ne doit pas démarrer avant 5 parcours réels sur le site déployé :
  1. g ;
  2. f avec tangente ;
  3. physique avec arrêt ;
  4. trigonométrie ;
  5. vidéo de la première fonction.
