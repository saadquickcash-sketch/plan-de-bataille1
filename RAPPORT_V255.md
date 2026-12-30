# Rapport v255 — Deep Reasoning Engine (livraison 1/2)

Le découpage en deux livraisons a été choisi le 29/12. Cette v255 contient le moteur lui-même : planificateur en graphe, cycle de résolution borné, vérifications indépendantes, révision de plan, auto-correction avant affichage, cache, mémoire par requête et coupe-circuit, pour les mathématiques et la physique. La v255.1 ajoutera le graphe dessiné en direct, la logique, l'analyse documentaire et le multimodal étendu.

## 0. Vérification préalable de la v254.1 en production (29-30/12, ton compte Premium, ton navigateur)

| Contrôle | Résultat |
|---|---|
| Front déployé | `version.json` = 2541 ; empreintes de `app.js`, `premium.js`, `brio-cognition.js`, `sw.js` **identiques** à la livraison |
| Serveur déployé | `POST /api/chat {}` → **401** avec `x-brio-version: 254.1` |
| Question simple (Premium) | HTTP 200, 1,8 s, badge « IA Premium », fournisseur = serveur |
| Étude de f(x) = (x²+1)/(x−1), Brio 2.0 | HTTP 200, 4 figures, 18 étapes, domaine, asymptote y = x + 1, f′, 1 ± √2, extremums 2 ∓ 2√2 **justes** |
| Calcul local (Ec = 9 J) | « Calcul Brio », **aucun** appel au serveur |
| Non testés en production | quota épuisé, session invalide, fournisseur en panne : ils exigent de casser ta configuration. Ils sont couverts par le banc local (v254.1 : 11/11 ; v255-flow) |

Trois constats faits en production :
- Une conversation **ancienne** est en mode Classic. L'étude y est juste, mais **sans figure**, alors que la réflexion annonçait « Représentation choisie : courbe exacte… ». C'était trompeur : **corrigé** (étape annoncée en Brio 2.0 seulement).
- Les réponses viennent de la clé n° 2 (`x-ai-backend: 2`). Soit la clé n° 1 est réservée à la vision, soit elle échoue à chaque fois. À vérifier dans les journaux Cloudflare.
- La cause exacte de l'incident d'avant la v254.1 reste **non confirmée**. Le service fonctionne depuis le déploiement de la v254.1.

## 1. Ce qui a été construit

`brio-reason.js` (`BrioReason`) est un moteur algorithmique, pas une couche de consignes. Son cycle est borné :

**Comprendre → Décomposer → Planifier → Outils → Résoudre → Vérifier → Corriger → Expliquer**

| Exigence | Réalisation |
|---|---|
| Graphe de sous-problèmes | Un nœud par question et par grandeur demandée. Chaque nœud porte son objectif, ses données, ses hypothèses (ex. « frottements négligés », limitée à SA question), ses dépendances, ses méthodes candidates et ses critères de validation. |
| Prérequis implicites | Exemple : « combien de solutions ? » ajoute « variations » et « limites » s'ils ne sont pas demandés. |
| DAG, parallélisme | Niveaux topologiques (Kahn), cycle refusé. Les nœuds d'un même niveau sont exécutés ensemble. |
| Profondeur adaptative | Le score dépend des nœuds, de la profondeur du graphe et des parties à rédiger. Trois profils : `rapide` (question simple), `standard`, `approfondi`. Chacun a son budget de nœuds, d'essais, de grille et de temps. |
| Local d'abord | Si tout est vérifié et que rien n'est à rédiger, Brio répond **sans IA**, avec les figures calculées. |
| Modèle pour l'abstraction | Les questions sans outil (« explique pourquoi… ») sont **déléguées**. Le modèle reçoit seulement les résultats vérifiés et la liste des questions à rédiger. |
| Plusieurs méthodes, impasse | Exemple de la dérivée : méthode symbolique, puis seconde méthode par l'étude, puis comparaison. Si une vérification échoue, le plan est révisé et la méthode suivante est essayée. Une donnée manquante est nommée (rien n'est inventé). |
| Provenance, conditions, statut | Chaque résultat porte un statut : `verifie`, `calcule`, `incertain`, `incoherent`, `echec` ou `delegue`. Il porte aussi l'outil et la méthode utilisés, les dépendances et les résultats réutilisés. La confiance du modèle n'entre **jamais** dans le statut. |
| Auto-correction | Vérifications : substitution, taux d'accroissement, deux méthodes, homogénéité M·L·T des 17 formules, domaine, contre-exemple sur une grille, contrainte physique (W(f) ≤ 0). |
| Corriger avant l'affichage | Le texte du modèle est corrigé **question par question**, sans rien barrer. La correction est annoncée (« Q2 : 6,9 → 6,32 »). Une donnée de l'énoncé n'est jamais modifiée. L'ancien contrôle v254 passe aussi en mode réécriture. |
| Incertitude honnête | Données incompatibles (vitesse mesurée supérieure à la vitesse sans frottement) : `incoherent`. Ce statut est imposé au modèle et affiché si le modèle ne le dit pas. |
| Réflexion réelle | Les événements viennent du graphe : objets, nombre de sous-problèmes, vérifications réussies (✓) ou échouées (✗), méthodes changées, résultats. Ils sont affichés même quand la réponse locale est instantanée. Aucun événement fictif. |
| Mémoire et cache | Une mémoire de travail par requête (deux requêtes simultanées ne se mélangent pas). Le cache LRU (300) ne garde que les résultats **vérifiés**. |
| Coupe-circuit | Trois échecs passagers en 2 min coupent les appels pendant 60 s, puis un essai de contrôle est fait. Le navigateur ne réessaie plus quand le serveur a déjà essayé toutes ses clés, ni quand le fournisseur est saturé. Plus de tentatives cumulées navigateur × serveur. |
| Appels redondants | La seconde passe « VÉRIFICATION AUTOMATIQUE » du modèle n'a lieu que s'il reste une erreur après la correction par le graphe. |

**Périmètre des outils locaux** :
- fonctions rationnelles et polynomiales : domaine, dérivée, variations et extremums exacts (a + b√r), limites, asymptotes, tangente, résolution, nombre de solutions, valeurs, signe ;
- mécanique énergétique : chute, plan incliné, mouvement horizontal avec force motrice et frottement.

Hors de ce périmètre, le moteur ne se déclenche pas, ou délègue au modèle.

## 2. Tests

| Série | Résultat | Nature |
|---|---|---|
| `v255-reason.test.mjs` | **39/39** | Node, sans IA. 6 problèmes inédits avec attendus à la main. Révision de plan, avec un outil symbolique volontairement faux rejeté. Impasse, incohérence, cache, mémoire isolée, auto-correction sans faux positif. 30 fractions aléatoires et 20 cubiques contre des oracles écrits dans le test. |
| `v255-flow.test.mjs` | **20/20** | Vraie page, IA simulée qui donne des réponses fausses exprès. |
| `v255-bench.test.mjs` | **5/5** | Vraie page, avec les mesures de production ci-dessous. |
| `v254-flow`, `brio2` | Mis à jour | La consigne a changé : plus de texte barré, plus de seconde passe IA quand le graphe corrige. Les deux attentes ont été réécrites, pas supprimées. |
| Régression complète | **683 PASS / 0 FAIL sur 45 suites** + corpus du site (0 alerte sur 954 textes) | Chaque suite est comptée par sa ligne de bilan ; aucune ne s’est arrêtée sans bilan. Promotions et anciennes vidéos inchangées. |

## 3. Banc comparatif — Classic, v254.1, v255

Six problèmes **inédits**, avec attendus calculés à la main (`tests/bench/v255-score.js`) et un correcteur identique pour les trois versions :

| Code | Problème |
|---|---|
| B1 | fonction rationnelle, 5 questions dépendantes |
| B2 | nombre de solutions par le théorème des valeurs intermédiaires |
| B3 | chute avec frottements |
| B4 | plan incliné |
| B5 | données incohérentes |
| B6 | mouvement horizontal avec force motrice |

- **Classic et v254.1** : mesures **réelles** en production (ton compte, modèle réel, 30/12).
- **v255** : mesures locales dans la vraie page (pas encore déployée). Pour B5, le modèle est **simulé** : B5 est donc exclu de l'exactitude de la v255.

| | Classic (prod.) | v254.1 Brio 2.0 (prod.) | v255 (local) |
|---|---|---|---|
| Exactitude B1-B4, B6 | 20/21 (B1 tronqué par la limite de longueur) | 21/21 | **21/21** |
| B5 : incohérence signalée | **non** (+22 J présenté comme valide) | oui, après des hésitations visibles (« Attends, vérifions… », « Oups ! ») et une vitesse inventée (8 m/s) | détectée **avant** l'appel et imposée au modèle (réponse réelle à mesurer après déploiement) |
| Valeurs fausses affichées | 0 | 0 | 0 |
| Appels IA (6 problèmes) | 6 | 6 | **1** (B5 seulement) |
| Requête envoyée, en tokens (≈ caractères / 4) | ≈ 39 100 | ≈ 43 500 | ≈ 6 800 |
| Latence moyenne | 5,8 s | 6,6 s | **0,25 s** (local, ordinateur de test ; un téléphone sera plus lent) |
| Résultats vérifiés indépendamment (affichés « ✓ Vérifié ») | 0 | 0 | 20 sur B1-B4, B6, avec la méthode |

**Lecture honnête.** Sur ces problèmes, la v254.1 avec le vrai modèle était **déjà juste**. Le gain de la v255 n'est donc pas l'exactitude. Il est ailleurs :
- 5 réponses sur 6 sans appel IA (coût et quota préservés) ;
- un délai divisé par plus de 20 ;
- chaque résultat porte sa preuve ;
- les données incohérentes sont détectées de façon déterministe.

L'auto-correction n'a pas eu à intervenir sur ces réponses réelles. Son effet n'est donc mesuré que sur des réponses fausses **simulées** (v255-flow).

La logique et l'analyse documentaire ne sont **pas** dans ce banc : elles viendront en v255.1.

## 4. Fichiers modifiés

| Fichier | Statut |
|---|---|
| `brio-reason.js` | nouveau |
| `app.js` | modifié : intégration, réponse locale, correction avant affichage, coupe-circuit, réflexion, Classic |
| `brio-cognition.js` | modifié : mode réécriture, plusieurs corrections par phrase |
| `sw.js` | modifié : cache `pb-v255` + `brio-reason.js` |
| 13 pages HTML | modifiées : balise du script, `?v=255` |
| `version.json` | modifié |
| Tests | `v255-reason`, `v255-flow`, `v255-bench`, `bench/v255-score.js` nouveaux ; `v254-flow` et `brio2` mis à jour |
| Documentation | `README.txt`, `BRIO_CORE_CONTEXT.md`, ce rapport |

**Serveur : aucun changement.** `functions/api/chat.js` est identique à la v254.1 : rien à redéployer côté backend.

## 5. À faire après le déploiement (5 minutes)

1. Pousse le ZIP déployable sur GitHub et attends que le build Cloudflare soit « Réussi ».
2. Ouvre `/version.json` : tu dois lire `"v": "255"`.
3. Dans une **nouvelle** conversation Brio 2.0, colle le problème B4 (plan incliné). Attendu :
   - réponse en moins d'une seconde, source « Calcul Brio » ;
   - 40 J, 6,32 m/s, −15 J, 3,75 N ;
   - « Étapes de Brio » avec les vérifications.
4. Colle le problème B5 (chute de 5 m, 12 m/s). Brio doit appeler l'IA **une fois** et dire clairement que les données sont incohérentes.
5. Si quelque chose diffère, envoie-moi la ligne « Détails » du message ou le résultat de `PB_aiDiag()`.

## 6. Limites et suite (v255.1)

- Le graphe n'est pas encore **dessiné** : les étapes réelles sont listées dans la réflexion. Prévu en v255.1 : affichage en direct, repliable.
- Logique, analyse documentaire, problèmes de suites et de trigonométrie : pas encore dans le planificateur.
- Réponses locales de physique sans figure ni simulation.
- En Classic, le moteur n'est pas utilisé (choix : Classic reste le comportement historique).
- Le banc a créé 12 conversations dans ton historique (« Soit f(x)… », « Un solide… »). Tu peux les supprimer : je ne l'ai pas fait.
