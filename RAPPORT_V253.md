# Rapport v253 — Production Integration & Intelligence Reliability

Base : v252. Dans les tests de page, l'**IA est simulée**. Les réponses simulées sont volontairement imparfaites : plan textuel, vitesse fausse, tableau faux. Dans les vidéos, la **voix est simulée**.
**Aucun appel IA réel n'a été fait** : ni clé ni budget n'ont été mis à disposition dans cette session, et je n'en demande pas. **Aucun export n'a été fait avec la voix définitive.** Je ne peux pas écouter une voix, donc je ne prétends pas en avoir validé une.

## 1. Les 7 échecs signalés en v251, rejoués depuis l'interface

Test `tests/v253-repro.test.mjs`. Le même test a été lancé sur le code v252 (« avant ») puis sur le code v253 (« après »).

| Échec signalé | Avant (v252) | Après (v253) | Statut | Cause trouvée |
|---|---|---|---|---|
| Étude de fonction, tableau incorrect | juste | juste | **déjà corrigé en v251** (vérifié avec des valeurs calculées à la main) | — |
| Graphique disparu après un nouveau message | **reproduit** : la courbe du traceur rapide disparaît | conservée après un message, un rechargement et un changement de conversation | **corrigé** | La courbe était un canvas éphémère, pas enregistré dans le message. Elle est maintenant un bloc `brio-visual` stocké dans le message. « x² − 2x », tapé au téléphone, n'était même pas reconnu. |
| Lien pédagogique qui ne cible pas la leçon | **reproduit** : `revision.html#lz-maths-3` ouvre la page en haut, chapitre fermé | onglet de la matière, chapitre ouvert, défilement jusqu'au chapitre | **corrigé** | Les liens du moteur (`#lz-…`) n'étaient pas interprétés ; seul `#s=…&l=…` l'était. |
| Vidéo faite sur la mauvaise fonction | **reproduit** (deux causes) | la bonne fonction | **corrigé** | (1) « la première fonction étudiée » n'était pas reconnu comme une référence. (2) Une demande envoyée pendant la fin d'une réponse était **perdue sans message**, donc l'historique ne contenait pas la 2ᵉ étude. Ces demandes attendent maintenant leur tour. Les cas « la dernière » (« Fais-en une vidéo »), « la première », « la deuxième » et « la fonction g » sont pris en compte. |
| Demande de physique réduite à « 9 » | **reproduit** : énoncé complet du théorème de l'énergie cinétique (TEC) → réponse locale « Ec = ½ × 2 × 3² = 9 J », rien d'autre | solution complète | **corrigé** | Le moteur local répondait avec UNE formule. Un énoncé de physique complet passe maintenant par physSolve. Le traceur de courbe ne capte plus un énoncé de physique ni une expression constante. |
| Le solide doit s'arrêter à 1,125 m | **reproduit** : le modèle dit « v = 1 m/s » et rien ne le corrige | arrêt à 1,125 m calculé ; la valeur fausse est barrée et corrigée | **corrigé** | **Défaut scientifique découvert** : avec « un frottement de 10 N et une force motrice de 2 N », l'analyseur inversait les deux forces (fenêtre de contexte trop large). Corrigé avec une attribution par symbole (F, f, T) ou par le mot-clé le plus proche dans la même proposition. |
| Vidéo d'histoire remplacée par un plan textuel | **reproduit** | carte vidéo, une diapositive par partie du plan | **corrigé** | Il manquait un dernier repli : si le modèle ne renvoie qu'un plan, Brio le convertit en diapositives. |

Ont aussi été testés : une composition visuelle inédite (cercle → sinus, proposée par le modèle) **manipulée sur téléphone**, et une demande envoyée pendant la réponse précédente.
Résultat : **v252 7/15 → v253 15/15**. Régression complète : **546/546** (promotions et anciennes vidéos inchangées ; 2 tests anciens adaptés : la réponse écrite ajoute désormais le morphing de la dérivée, et les tests attendent la fin réelle de la réponse avant la demande suivante). Captures avant/après : `avant-apres-v253.png`.

## 2. Intégration cognitive (P0)

- **Routeur unifié** `brio-router.js` : tous les détecteurs du chat sont évalués **une fois**, puis une seule décision est prise selon des priorités explicites.
  - Ordre : photo > vidéo vitrine > **média (vidéo…)** > planning > courbe > style > raccourci > QCM/page > physique > étude > chat.
  - Une demande de vidéo n'est plus jamais captée par le traceur de courbe ni par un raccourci de navigation.
- **Traces** (`localStorage.brio_routes`, 100 dernières) :
  - contenu : requestId, conversationId, modèle, mode, intention, sous-objectifs, moteur, repli prévu, repli utilisé, issue, signaux ;
  - **aucun texte de l'élève** n'y est enregistré (seulement sa longueur).
- **Réflexion** (BrioEvents) : la décision réelle du routeur et les calculs réellement faits (« Problème de physique résolu par Brio : … ») sont affichés. Aucune phrase inventée, aucun appel IA de plus.
- **Intégrité** (`tests/v253-integrity.test.mjs`) :
  - le cache PWA correspond à version.json ;
  - les 110 ressources en cache existent toutes ;
  - toutes les ressources Brio sont en `?v=253` ;
  - les moteurs sont chargés avant app.js ;
  - **11 anciennes définitions de fonctions retirées d'app.js**. C'était du code mort : la dernière déclaration l'emportait déjà, mais un correctif appliqué à la mauvaise copie n'aurait eu aucun effet.

## 3. Fiabilité scientifique (P0)

- **QCM à identifiants stables** : la bonne réponse est désignée par son identifiant (`ansId`), jamais par sa position. Après mélange, la position est recalculée puis revérifiée (même texte). Le contrôle utilise l'identifiant.
- **Corpus indépendant** `tests/corpus/v253-oracle.json` : 8 fonctions et 5 énoncés de physique. Le calcul fait à la main est écrit dans le fichier, qui ne doit jamais être régénéré à partir de Brio.
- **Tests de propriétés** (`tests/v253-oracle.test.mjs`) avec des oracles numériques **indépendants du moteur** :
  - 60 trinômes et 56 fractions tirés au hasard : extremums comparés à un balayage de f′ par différences finies ;
  - 44 énoncés de physique générés selon 4 tournures (ordre des forces varié) : forces relues et résultat comparé à une **intégration d'Euler** de m·dv/dt = ΣF ;
  - 23 morphings : **chaque étape** est égale à l'expression de départ en 25 points.
- **Défauts trouvés par ces tests, puis corrigés** :
  - inversion des forces (cf. § 1) ;
  - « lancé à 4 m/s » n'était pas lu comme une vitesse initiale ;
  - x/(x² + 1) (dénominateur sans racine réelle) était refusé par l'étude de fonction.
- Le contrôle de la physique s'applique **à tous les modèles et aux replis** : la solution vérifiée est ajoutée et les valeurs fausses sont barrées.

## 4. Chat professionnel (P0)

| Exigence | État |
|---|---|
| Figures conservées : messages suivants, rechargement, changement de conversation | corrigé et testé (traceur inclus) |
| Figure insérée au passage qu'elle explique | le paragraphe qui parle le plus du sujet de la figure ; à défaut, en fin de réponse ; testé |
| Tableaux de variations depuis les données | oui (depuis v251) |
| Légendes construites depuis les objets dessinés | oui pour les scènes v2 (« Cf · S(1 ; −4) · x₁ = −1 · x₂ = 3 »). Les figures v1 gardent leurs notes calculées. |
| Liens profonds : matière, chapitre, section | `#lz-<matière>-<n°>[&sec=mots-clés]` |
| Réflexion fondée sur les opérations réelles | oui |
| Pendant le streaming | **non vérifié en conditions réelles** (simulation sans flux progressif réseau) |

## 5. Visual Intelligence et Motion (P1, partiels)

- **Fait** :
  - **Simulation physique v2** construite depuis le même modèle que physSolve :
    - curseurs m, v₀, F, f et avancement ;
    - vecteurs, courbe Ec(x), bilan W(F)/W(f), distance d'arrêt, régimes (s'arrête / ralentit / vitesse constante / accélère) ;
    - 100 % locale. Testé : frottement à 0 → v = √17 ≈ 4,12 m/s.
  - **Morphing de la forme canonique**, avec la provenance de chaque terme : 3x² − 12x + 7 → 3(x² − 4x) + 7 → 3[(x − 2)² − 4] + 7 → 3(x − 2)² − 12 + 7 → 3(x − 2)² − 5.
  - **Morphing de la dérivée d'un quotient** : (u′v − uv′)/v² → produits remplacés → développés → numérateur réduit.
  - **Caméra utilisée par le planificateur** dans la vidéo, quand elle a un sens : zoom sur le point exclu d'une fonction à trou.
  - Chaque étape d'un morphing reste lisible au moins 0,8 s.
  - Les titres ne sont plus coupés au milieu d'une phrase (avant : 7 mots puis coupure, par exemple « Du cercle à la courbe du sinus, »).
  - Séquence courte rendue : 46 s en 9:16, 11 s de rendu, 0 erreur.
- **Pas fait** :
  - transitions animées *entre* équation, graphique et simulation (seules les transitions entre diapositives existent) ;
  - reformulation neuronale de la narration (un appel borné) ;
  - morphings de la forme canonique et de la dérivée dans la **vidéo** (chat seulement ; la vidéo garde la courbe de f′, plus utile pour voir le signe) ;
  - synchronisation sur des segments audio **réels** : non vérifiable sans la voix définitive.

## 6. Limites et points contestés

- Choix d'une étude par ordinal (« la première », « la deuxième ») : les études sont comptées dans les 16 derniers messages.
- Le repli « plan converti » produit une vidéo plus pauvre qu'un vrai scénario. C'est voulu (mieux qu'un texte), mais ce n'est pas l'équivalent d'un scénario du modèle.
- La latence est mesurée dans un navigateur de test sans GPU. Elle reste à mesurer sur un téléphone réel.
- La v251 n'est pas validée tant qu'elle n'a pas été écoutée avec la voix définitive. Même chose pour la v253.

## 7. Prochaine étape

Deep Reasoning Engine, **après** une validation sur le site déployé avec de vrais appels IA, en quelques requêtes :

1. l'étude de f ;
2. le TEC avec arrêt ;
3. la vidéo d'histoire ;
4. « Fais-en une vidéo » après deux études ;
5. un lien de cours.
