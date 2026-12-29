# Rapport v250 — régression du moteur vidéo (« Chat-approfondie-vertical.mp4 »)

## 1. Reproduction

Je n'ai pas le texte exact de la demande, ni le modèle réel. J'ai donc rejoué la conversation dans la vraie page du tuteur avec le code v249 réellement livré. Le modèle est **simulé** : il ne répond qu'avec ce que Brio lui transmet, comme le ferait un vrai modèle. Script : `work/v250/render-before.mjs`.

Conversation : « Étudie la fonction f(x) = (x² + 1)/(x − 1) », puis « Fais une vidéo approfondie sur le chat », version « Approfondie », format vertical.

Résultat v249 : la vidéo s'appelle **« Chat »** (fichier `Chat-approfondie-vertical.mp4`, le même nom que la vidéo signalée). La photo demandée à Wikimedia est « cat portrait ». Une diapositive porte sur h(x) = 3x² − 12x + 7. Le QCM valide la réponse « 1 ». La vidéo enchaîne des diapositives fixes, sans courbe.

## 2. Causes démontrées (code + tests)

| # | Cause | Preuve | Correction v250 |
|---|---|---|---|
| 1 | **Titre tiré d'une expression régulière** : `sur (le\|la)? (…)` dans app.js. « …sur le chat » donne le titre « Chat ». Le titre remplace ensuite celui de la 1re diapositive. | `repro.mjs D` : titre « Chat » ; `E` : « Cette conversation » | Le titre vient du **dossier** (sujet résolu). Les mots génériques sont refusés. |
| 2 | **L'approfondissement ne recevait ni la fonction ni le contenu**. `deepen()` (brio-video.js) n'envoyait que le titre (« Chat ») et les titres de sections. Le modèle improvisait : « bien poser une question à un chat », un exercice sur une autre fonction, un QCM. | `repro.mjs` : `knowsFunction: false` pour l'appel « APPROFONDIS » | `deepen()` reçoit le SUJET EXACT, l'expression et le contenu existant. Le résultat passe par le contrôle scientifique. |
| 3 | **Aucun contrôle des QCM**. « Réponse: A » était recopiée telle quelle. `brio-verify` ne vérifie que les égalités écrites, pas une réponse choisie parmi 4. | QCM « minimum de h » validé à 1 | `BrioVPlan.checkQuestion` recalcule minimum, maximum, valeur, nombre dérivé, écart à l'asymptote. Correction bornée (la bonne proposition, si elle est unique) ou retrait. |
| 4 | **Domaine « culture générale »**. Pour une vidéo titrée « Chat », `domainOf` compte trop peu de mots de maths : courbes, tableaux et calculs sont interdits, et les photos et illustrations autorisées. D'où les diapositives fixes et la photo. | `repro.mjs B` : la relecture dit « N'EST PAS une leçon de maths (domaine : gen) » | La matière vient du dossier. Les photos sont retirées en maths et en physique. |
| 5 | **Aucune connexion au moteur symbolique pour la vidéo**. Le chemin BVS (v245) exigeait que `chapterOf(texte de la demande)` trouve un chapitre. « Fais-en une vidéo » n'en contient aucun. | `repro.mjs B` : pas d'appel « réalisateur pédagogique » | Planificateur local : l'étude de fonction est calculée par BrioSymbolic, avec 0 appel IA. |
| 6 | **Perte du contexte**. Les scénaristes (`agVideoBVS`, `agVideoStrict`) recevaient la phrase « Fais-en une vidéo », pas le sujet. | idem | `agVideoTopic` : sujet, expressions et messages de la conversation référencés. |
| 7 | **« …sur la fonction précédente » interceptée comme « annule »** : la regex `precedent` d'`agWantsStyle` donnait « Il n'y a aucune modification à annuler. » | `repro.mjs A` | Il faut désormais un mot de style ou de version (« style précédent », « version précédente »). |
| 8 | **Les figures BVS étaient perdues à l'enregistrement** : `stripMedia` ne gardait pas `fig`, et coupait les équations à 140 caractères. Après rechargement : plus de courbes, et des formules tronquées. | lecture de `stripMedia` | `fig`, le dossier, le rapport de contrôle et `q.verif` sont conservés ; équations jusqu'à 320 caractères. |
| 9 | **La frise et la carte des causes du scénariste étaient perdues** : `brioNormSlides` ne garde pas `timeline` / `mindmap`, remplacées par une illustration générique (sablier). | rendu histoire avant correction | Conversion en visuels du moteur dès la réception du scénario. |

Hypothèse **non démontrée** : sur la vidéo réelle, la photo a probablement été ajoutée pendant l'approfondissement ou la relecture (titre « Chat », domaine « gen », photos autorisées). Sans le modèle réel, je ne peux pas savoir quel appel l'a choisie.

## 3. Ce qui a été construit

- **brio-vplan.js** (nouveau) :
  - **Video Intent Engine** : dossier immuable (`Object.freeze`). Il contient le sujet, la demande, les références aux messages, les expressions, le niveau, la langue, le format, la profondeur et la matière. Si la référence est introuvable, Brio demande une précision.
  - **Planificateur scientifique** : polynômes et fractions rationnelles (dénominateur de degré ≤ 2, valeurs interdites rationnelles). Valeurs exactes dans ℚ(√r) ; 12 scènes BVS ; chaque scène cite ses faits.
  - **Contrôle scientifique** (gate).
- **Contrat BVS étendu**, compatible avec l'ancien format :
  - champs : `objectif`, `faits`, `composition`, `duree_min`, `genre`, `tv`/`ts`, `verif` ;
  - éléments : `asymptote`, `axe` (droite des réels, cercle ouvert), `ecart` ;
  - options de courbe : `de`/`a` (une branche) et `sens` (vert quand f croît, orange quand f décroît) ;
  - tangente : `{eq}`, `{x0}`, `{y0}`.
- **Moteur de rendu** :
  - les courbes ne sont jamais reliées à travers un saut, et rien ne déborde du repère ;
  - graduations de l'axe des ordonnées ;
  - tableau de variations : −∞ || +∞ chacun à sa hauteur, √ lisible ;
  - en 9:16, la figure laisse la place réelle aux équations.
- **Contrôle avant la voix** : après l'approfondissement, puis une dernière fois juste avant la synthèse vocale et le rendu, pour TOUTES les vidéos.

## 4. Mesures (rendus réels, voix SIMULÉE)

| Vidéo | Chemin | Durée | Appels IA | Remarques |
|---|---|---|---|---|
| Référence f(x) = (x² + 1)/(x − 1), 9:16 et 16:9 | planificateur local | 4 min 13 s | **0** | 12 scènes, 11 faits exacts, 1 QCM vérifié |
| Avant (v249), même demande | ancien moteur | 1 min 05 s | 4 + 1 approfondissement **sans la fonction** | titre « Chat », QCM faux |
| Démonstration (parallélogramme) | scénario BVS (IA simulée) | 1 min 29 s | 3–4 | QCM « non vérifié » (géométrie hors capacité du contrôle) |
| Théorème de l'énergie cinétique | scénario BVS (IA simulée = pilote v245) | 1 min 41 s | 3–4 | |
| Remédiation (erreur relevée dans une copie) | `BrioVScript.remediation` | 1 min 29 s | 0 | |
| Causes de la Première Guerre mondiale | scénario JSON (IA simulée) | 52 s | 8 (scénario + relecture) | frise et carte des causes rétablies |

Les durées et la synchronisation viennent d'une **voix simulée** (signal de la durée d'une vraie narration). Ce ne sont **pas** des exports définitifs : il faut une génération avec la voix Studio pour juger la voix réelle.

## 5. Limites honnêtes

- **Planificateur** : fonctions trigonométriques, exponentielles, logarithmes et racines non prises en charge. Elles passent par le scénario IA et le contrôle ; le contrôle n'y vérifie que les QCM de valeur, de minimum et de maximum quand il sait calculer.
- **Contrôle** : la géométrie et la physique (hors calculs écrits) sont « non vérifiées » ; c'est affiché comme tel.
- **Absent de cette version** :
  - caméra virtuelle (zoom) ;
  - morphing d'équations : les étapes apparaissent l'une après l'autre, surlignées au moment où la voix les dit ;
  - passage animé de la droite des réels vers le repère.
- **Lecteur interactif** : le déplacement manuel de M n'est pas branché sur la vidéo. Il existe dans le chat (tangente mobile de Brio Visual).
- **Narration du planificateur** : rédigée par des modèles de phrases, sans appel au modèle. Elle est correcte mais plus scolaire qu'un professeur.
