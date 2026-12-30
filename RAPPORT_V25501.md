# Rapport v255.0.1 — Corrections de l'audit indépendant de BrioReason

Il s'agit d'un correctif minimal : la v255 est conservée et aucun nouveau module n'est créé (`brio-reason.js` réutilise `BrioVPlan.physSolve`, `BrioSymbolic.solve` et `BrioSymbolic.simplify`). Le serveur n'a pas changé.

**Ce que je n'ai pas pu vérifier.** Je ne peux pas confirmer les « 148 tests » exécutés par ChatGPT. En revanche, j'ai **reproduit moi-même chaque défaut signalé**, sur le code et en production.

## 1. Reproduction AVANT correction

### a. En production (v255 déployée)

Mesures faites sur ton compte Premium, en conversations Brio 2.0 (`tests/bench/v2550-prod-v255-avant.json`) :

| Cas | Observé en production | Attendu |
|---|---|---|
| (x − 0,123)² = 0 : combien de solutions ? | réponse **sans IA** « exactement **0** solution », avec « balayage : 0 racine ✓ » | 1 |
| Solide qui s'arrête (F = 2 N, f = 10 N, 4 m) | réflexion « ✓ Ec = **−23 J** » transmise au modèle comme vérifiée ; 3 mentions de Ec = −23 J dans la réponse | arrêt à 1,125 m, v = 0, Ec = 0 |
| Tangente sans abscisse | réponse sans IA : tangente « en 0 », inventée | abscisse à demander |
| g(x) = x² après f(x) = x² | la réponse pour g affiche « **f**(2) = 4 » | g(2) = 4 |
| f(1) pour (x² − 1)/(x − 1) | réflexion « ✓ f(1) = 2 ». Le modèle, lui, écrit que f(1) est incalculable | f(1) n'existe pas |

### b. Sur le code

- `tests/bench/v2550-repro.mjs` produit `v2550-repro-avant.txt` (v255) et `v2550-repro-apres.txt` (v255.0.1).
- La nouvelle suite d'audit, lancée sur la v255, donne **19 FAIL puis s'arrête**.

## 2. Corrections

| # | Défaut | Correction |
|---|---|---|
| 1 | Ec = −23 J « vérifié » | Si le théorème donne Ec < 0, le solide **s'arrête** à x = Ec₀·d/(Ec₀ − Ec) = 1,125 m. On a alors v = 0 et Ec = 0, confirmés par `BrioVPlan.physSolve` (même moteur, mutualisé). Une grandeur calculée sur les 4 m non parcourus devient « incohérente ». Nouvelle seconde loi : la 2e loi de Newton. `physParse` reconnaît maintenant « sa vitesse initiale est 3 m/s » (elle ne le lisait pas). |
| 2 | 0 solution pour (x − 0,123)² | 1) Résolution **exacte**, contrôlée par un second décompte. 2) Sinon, théorème des valeurs intermédiaires : bornes ouvertes = limites exactes (degrés, trous, pôles), extremums et bornes fermées comptés une fois (racines multiples). Le balayage n'est plus qu'un contrôle partiel, jamais une preuve d'exhaustivité. |
| 3 | 28 nœuds sur 40, puis « complet » | Aucun objectif n'est supprimé. Au-delà du budget (8 / 24 / 60 selon la profondeur), les nœuds sont marqués « non traités ». Au-delà de 150 objectifs, ils sont comptés. Dans ces cas, il n'y a ni validation complète ni réponse locale, et le modèle reçoit la liste « NON TRAITÉS ». |
| 4 | Cache : « f(2) » repris pour g ; ±∞ → null | Le cache ne garde que le résultat canonique. Le nom de la fonction est restitué depuis la requête courante, et ±∞ sont conservés. Les résultats qui dépendent d'autres sous-problèmes ne sont plus mis en cache. |
| 5 | Tangente en 0 inventée ; « variations » vides vérifiées ; objectifs ignorés | Tangente sans abscisse : « à demander ». Fonction constante : « constante », prouvé par f′ = 0. **Contrôle de couverture** : la parité, l'intégrale, la convexité, etc. sont confiées au modèle, plus jamais ignorées. « Résous l'équation … puis … » est correctement découpé. |
| 6 | f(1) = 2 pour (x² − 1)/(x − 1) | Les trous font partie des valeurs interdites, et la valeur est calculée en rationnels exacts sur l'expression d'origine. « f(1) n'existe pas » est affiché même après simplification. « f(1) = 2 » écrit par le modèle est remplacé avant l'affichage. |
| 7 | Vérificateur vide = « vérifié » | Chaque vérification a une force : exacte, numérique ou cohérence. Le statut « vérifié » exige une vérification exacte (certitude « preuve ») ou deux contrôles numériques différents (« contrôle numérique »). Sinon le résultat est « calculé, non vérifié ». Les unités ou l'absence de contre-exemple ne suffisent jamais. La certitude est montrée à l'élève et au modèle. La réflexion n'affiche plus de « ✓ » sur un résultat non vérifié. |
| 8 | Tests dépendants de `/home/claude/…` | `tests/harness/lib.mjs` et `paths.mjs` sont inclus dans le projet, sans aucun chemin absolu. La version de Playwright est figée (`tests/package.json` + `package-lock.json`, 1.63.0). Il y a un lanceur unique, `tests/run-all.mjs`, et un mode d'emploi, `tests/README.md`. Les sorties vont dans `tests/.out/`. |

**Changement de comportement assumé** : une question de **physique unique** n'a plus de réponse locale. Elle garde la simulation interactive de la v253, et le graphe vérifié est imposé au modèle. Le « v = 2 m/s » du modèle devient « 0 m/s _(corrigé par Brio : le solide s'arrête à 1,125 m)_ ».

## 3. Tests

| Série | Résultat |
|---|---|
| `v2550-audit.test.mjs` (Node, attendus à la main + oracles du test) | **32/32**, dont : 20 mouvements aléatoires contre l'oracle ; 24 cubiques à racine double par deux chemins (exact et TVI) ; budgets de 40, 70 et 160 objectifs |
| `v2550-flow.test.mjs` (vraie page, IA simulée fautive) | **10/10** : les mêmes cas depuis le chat |
| Régression complète, `cd tests && node run-all.mjs` | **614 PASS / 0 FAIL sur 37 suites**, chacune comptée par sa ligne de bilan ; et 112/112 contrôles promotions + anciennes vidéos (scripts de l’atelier, hors projet) |

**Non vérifié** : la v255.0.1 sur le site déployé (elle n'est pas encore poussée). Les tests de production ci-dessus portent sur la v255.

## 4. Après déploiement (5 minutes)

1. `/version.json` doit afficher `"v": "25501"`.
2. Dans une nouvelle conversation Brio 2.0, refais ces trois cas :
   - **(x − 0,123)²** : « exactement 1 solution », avec « preuve exacte ».
   - **Le solide qui s'arrête**, en 2 questions : arrêt à 1,125 m, v = 0, Ec = 0, sans IA.
   - **g(x) = x² juste après f(x) = x²** : g(2) = 4.

Les deux bancs ont créé des conversations de test dans ton historique (12 pour la v255, 6 pour cet audit). Tu peux les supprimer.

## 5. Suite

La v255.1 ne commence pas avant ta validation de ces corrections.
