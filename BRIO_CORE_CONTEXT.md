# BRIO_CORE_CONTEXT — état du moteur cognitif de Brio

Fichier de continuité pour Claude, ChatGPT ou un développeur. Mis à jour à chaque lot. Dernière mise à jour : **v246, lot A**.

## 1. Architecture retenue

Les dix « moteurs » du cahier des charges sont des **responsabilités**, pas des fichiers. Correspondance réelle :

| Responsabilité | Où | État |
|---|---|---|
| Intent Engine | `brio-core.js` → `intent()` | opérationnel (règles FR/AR, 14 intentions) |
| Cognitive Router | `brio-core.js` → `route()`, branché dans `app.js` (`ask`) | opérationnel, **Brio 2.0 seulement** |
| Math & Symbolic Engine | `brio-core.js` → `solve()` (arithmétique, unités, 9 formules) + `brio-verify.js` | partiel : **aucun calcul symbolique** |
| Verification Engine | `brio-verify.js` (égalités), `brio2AutoFix` (`app.js`), validateur BVS (`brio-vscript.js`) | arithmétique + scénarios vidéo ; unités : non |
| Knowledge Engine | `agRetrieve` (`app.js`, mots-clés), `brio2Sources` | ancien index ; BM25 = lot B |
| Adaptive Learning | `brio-intel.js` | opérationnel depuis v245 |
| Reasoning Engine | stratégies `B2_STRAT` + budgets du routeur | orchestration simple ; plan multi-étapes = lot C |
| Tool Orchestrator | `brio-core.js` → `tools.check()`, appelé avant `agRun` | contrats + permissions ; exécution inchangée |
| Video Intelligence | `brio-vscript.js`, `brio-video.js` (`fig2`) | depuis v245 |
| Cost Optimizer | budgets du routeur, `functions/api/ai-guard.js` (quota atomique), `functions/api/ai-stats.js` | mesures ; cache/déduplication = lot E |

Contraintes : JavaScript vanilla, Cloudflare Pages Functions, Firebase. Aucun `eval`, aucune exécution de code venant de l'IA.

## 2. Parcours d'une demande (v246)

```
ask(text) ─ agQuick / promo / planning (inchangés)
          ─ Brio 2.0 ? → BrioCore.route(text, {mode, img, doc})
               LOCAL     → réponse composée par Brio, vérifiée par brio-verify, AUCUN appel IA, quota non consommé
               RETRIEVAL → 1 appel, 1100 jetons max, 3 sources, sans profil
               HYBRID    → 1 appel (+1 correction si calcul faux), 1600 jetons, 4 sources, profil, calculs Brio fournis
               DEEP      → idem, 3000 jetons, 5 sources (photo, démonstration, problème, mode Raisonnement)
          ─ Brio Classic → CLASSIC : comportement v245, routeur non utilisé
réponse du modèle → actions proposées → BrioCore.tools.check() → agRun() si autorisé
```

## 3. Contrats

**`BrioCore.intent(text, ctx)`** → `{ intent, subject, chapter, complexity 1–3, lang, constraints{explain, steps, short}, tools[], confidence 0–1, flags{injection, docInjection}, solved }`.
Intentions : `simple, cours, concept, calcul, symbolique, demonstration, probleme, image, examen, exercices, video, remediation, ambigu`.
Confiance < 0,5 → jamais de réponse locale ; le modèle reçoit la demande (il peut demander une précision).

**`BrioCore.route(text, ctx)`** → `{ strategy, budget{calls, maxTokens, temp, sources, profile, level}, facts[], answer, why, intent }`.
`ctx = { model: 'brio2'|'classic', mode: ''|'raison'|'video', img, doc }`.

**`BrioCore.solve(text)`** → `{ kind: 'arith'|'conv'|'formula', value, unit, expr, law, data[], approx }`, ou `{ missing[] }`, `{ ambiguous }`, `{ error }`, ou `null`.
Formules : Ec, Epp, poids, travail (angle explicite), puissance moyenne, n = m/M, C = n/V, vitesse moyenne, Q = m c ΔT.
Règles de sûreté : g jamais supposé ; angle jamais supposé ; deux valeurs d'une même grandeur → ambigu ;
deux grandeurs demandées, « puis », « compare » → pas de réponse locale ; photo jointe → jamais local ; arrondi signalé par « ≈ ».

**`BrioCore.tools.check(action, {userText, doc, docInjection})`** → `{ ok, tool, why }`.
Catégories : `contenu` (QCM, vidéo, carte, fiche, figure…) autorisé ; `navigation`, `memoire`, `interface` :
refusés si un document est joint et que l'élève ne l'a pas demandé lui-même ; `interface` refusé s'il n'est pas demandé ;
page de navigation hors liste refusée ; mémoire : lien ou e-mail refusés ; paramètres hors bornes refusés.
Outil non répertorié → comportement historique (compté).

**Mesures** : `BrioCore.metrics.stats()` (par compte, clé `brio_core_stats`) ; serveur : champs `fc_/fi_/fo_/ff_<activité>`, `lb_<tranche>`, `loc` dans `ai_usage/{uid}` ;
`GET /api/ai-stats` (administrateur) : requêtes, échecs, réponses locales, jetons estimés, latence médiane/p95 par tranches, coût estimé (`AI_PRICE_IN`, `AI_PRICE_OUT`, `AI_PRICE_CUR`).

## 4. Décisions techniques

- Un seul fichier client `brio-core.js` (≈ 260 lignes) plutôt que dix modules : testable sous Node et dans la page.
- Le routeur ne fait **aucun** appel IA pour décider.
- Une réponse locale n'est donnée que si le calcul est complet et revérifié ; sinon le calcul exact est fourni au modèle (« CALCULS EXACTS DÉJÀ FAITS PAR BRIO »).
- RETRIEVAL n'envoie pas le profil de l'élève (inutile pour une définition) : moins de données personnelles envoyées, moins de jetons.
- Le quota serveur reste réservé une fois par requête, avant les tentatives et les bascules entre fournisseurs (inchangé depuis v245).
- Nouveau jour : le document `ai_usage` est remplacé (correction : les compteurs par activité de la veille ne s'additionnent plus).
- Liens internes `[texte](revision.html#…)` rendus cliquables pour les seules pages du site.

## 5. Résultats des tests (v246)

| Série | Résultat | Nature |
|---|---|---|
| `tests/core.test.mjs` | 37/37 | unitaire, Node |
| `tests/core-flow.test.mjs` | 11/11 | vraie page, serveur IA simulé |
| `tests/core-bench.mjs`, corpus 122 cas | intention 119/119, stratégie 122/122, matière 76/76, valeurs locales 36/36 | simulé, **corpus rédigé avant le moteur puis utilisé pour le régler** |
| idem, jeu de contrôle 40 cas | intention 39/39, stratégie 40/40, matière 23/24, valeurs 11/11 | simulé, rédigé après réglage, jamais utilisé pour régler |
| Comparaison à génération identique (Brio 2.0), corpus | appels IA 120 → 84 ; contexte ajouté 192 948 → 113 120 caractères ; plafond de réponse 230 300 → 147 800 jetons | simulé |
| Non-régression : 19 séries (quota, vérificateur, isolation, mémoire, moteur adaptatif, Brio 2.0, scénarios vidéo, 11 séries vidéo et tuteur) | 211/211 + corpus du site sans alerte | réel ou simulé selon la série |

**Ce que ces chiffres ne disent pas** : le corpus contient beaucoup de calculs par construction ; le taux local réel dépend du trafic réel
(compteur `loc` / `taux_local` de `/api/ai-stats`). Les deux jeux sont écrits par l'auteur du moteur : biais probable.
Aucune mesure d'exactitude d'un vrai modèle, de latence ou de coût réels n'a été faite.

## 6. Limitations connues

- Pas de calcul symbolique (équations, dérivées, limites) : routées vers le modèle (HYBRID).
- Pas de vérification des unités dans les réponses du modèle ; pas de vérification des conditions d'un théorème.
- Recherche dans le cours : ancien index par mots-clés (pas de BM25, pas de statut de validation des ressources).
- Taux local administrateur légèrement sous-estimé (signalé avec la requête IA suivante).
- `ai_usage` ne garde que la journée en cours de chaque compte : pas d'historique.
- Le mode gratuit (sans Premium) envoie toujours les messages à Puter / Pollinations depuis le navigateur : à décider (voir § 8).

## 7. Prochain lot (B — intelligence locale)

1. Knowledge Engine : index versionné des ressources (id stable, matière, chapitre, compétences, langue, source, statut officiel / vérifié / à relire), BM25 + synonymes FR/AR + notations, budget de contexte.
2. Math Engine : arbre syntaxique + dérivées usuelles, équations du 1er et 2e degré, suites arithmétiques/géométriques, avec domaine de définition ; évaluer une bibliothèque légère maintenue plutôt qu'un calcul formel maison.
3. Vérification des unités et de la cohérence données/résultats dans les réponses du modèle.
4. Corpus réel : 100 messages d'élèves anonymisés, étiquetés par une autre personne que l'auteur du moteur.

## 8. Décisions en attente (propriétaire)

- Fournisseurs gratuits Puter / Pollinations pour des élèves mineurs : garder, restreindre ou remplacer.
- Tarifs à renseigner pour le coût estimé (`AI_PRICE_IN`, `AI_PRICE_OUT`).
- Historique des indicateurs : document `ai_daily/{jour}` à incréments atomiques (lot E).
