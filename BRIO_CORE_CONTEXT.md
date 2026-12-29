# BRIO_CORE_CONTEXT — état du moteur cognitif de Brio

Fichier de continuité pour Claude, ChatGPT ou un développeur. Mis à jour à chaque lot.
Dernière mise à jour : **v248 — lot B terminé (moteur symbolique, analyse dimensionnelle) + 1re étape de l'expérience de chat (réflexion réelle, sélecteur compact, confidentialité des photos)**.
Prévu v249 : moteur de rendu (parseur Markdown/LaTeX stable en flux, blocks[]), Brio Visual (courbes calculées, forces, simulations), refonte de la mise en page du chat. Puis lot C (raisonnement multi-étapes).

## 1. Architecture retenue

Les dix « moteurs » du cahier des charges sont des **responsabilités**, pas des fichiers.

| Responsabilité | Où | État v247 |
|---|---|---|
| Intent Engine | `brio-core.js` → `intent()` | opérationnel (FR/AR, 14 intentions) |
| Cognitive Router | `brio-core.js` → `route()` + `app.js` (`ask`) | opérationnel, Brio 2.0 seulement |
| Knowledge Engine | `brio-knowledge.js` + `knowledge/kb-*.json` (construit par `tools/kb-build.mjs`) | **opérationnel** : BM25F, FR/AR, synonymes, fautes de frappe, reclassement |
| Graphe pédagogique | `tools/graph-spec.json` → `tools/graph-build.mjs` → `knowledge/graph-v1.json` | initial : 37 notions maths/PC, 30 relations justifiées sur 31 |
| Math & Symbolic Engine | `brio-symbolic.js` (AST propriétaire) + `brio-core.js` → `solve()` + `brio-verify.js` | **opérationnel** : fractions exactes, simplification avec conditions, développement, factorisation, équations (1er/2e degré, rationnelles, racines avec vérification, valeur absolue), systèmes 2×2/3×3, dérivées usuelles avec domaines, suites, trigonométrie (valeurs exactes), vecteurs, analyse dimensionnelle |
| Verification Engine | `brio-verify.js`, `brio2AutoFix`, validateur BVS, `BrioSymbolic.homogeneous/plausible` | égalités numériques, homogénéité des 9 formules, données physiquement impossibles |
| Adaptive Learning | `brio-intel.js` (+ `weakPrereqs` du graphe) | opérationnel |
| Tool Orchestrator | `brio-core.js` → `tools.check()` avant `agRun` | **refus par défaut** des outils non répertoriés |
| Video Intelligence | `brio-vscript.js`, `brio-video.js` | depuis v245 ; étapes symboliques `steps[]` et `BrioSymbolic.fn()` prêtes à être consommées (branchement : v249) |
| Thinking UX | `window.BrioEvents` (app.js) | **opérationnel** : événements réels `{ requestId, stage, status, detail, elapsedMs }`, aucun jeton |
| Cost Optimizer | routeur, `ai-guard.js`, `ai-stats.js`, plafond d'appels | opérationnel ; cache : lot E |

## 2. Parcours d'une demande (v247, Brio 2.0)

```
ask(text) → BrioCore.route()                       (aucun appel IA pour décider)
  LOCAL  calcul complet            → réponse Brio « 🧮 Calcul Brio », 0 requête, quota intact
  sinon  BrioKnowledge.search()    (index local, matière du routeur en indice, 2,5 s max)
         définition / énoncé demandé tel quel, trouvé sans ambiguïté → « 📖 Cours Brio », 0 requête, quota intact
         sinon → modèle, avec : passages numérotés [S1…] (statut officiel / cours / corrigé proposé),
                 calculs exacts Brio, prérequis fragiles MESURÉS (remédiation, examen, notion), budget du routeur
         réponse « ✨ IA » + note « Sources Brio » cliquable ; outils proposés → tools.check() → agRun()
Brio Classic : inchangé (ancienne recherche agRetrieve).
```

## 3. Contrats

### Knowledge Engine
`BrioKnowledge.search(query, { k, intent, subject, chapter, lang, only[], kinds[], maxChars })` → `Promise<{ status, results[], interpretations[], ms, query }>`
- `status` : `ok` | `ambigu` (plusieurs matières presque à égalité → `interpretations[]`) | `faible` (peu pertinent : ne pas citer) | `vide`.
- résultat : `{ id, score, rel 0–1, coverage, kind, subject, chapter, chapterInferred, chapterTitle, title, text, cor, points, link, statut, statutCorrige, source, version, lang }`.
- `subject` = indice (bonus) ; `only` = filtre strict. Index de la matière indiquée chargé d'abord, les autres en arrière-plan.
- `BrioKnowledge.context(res, maxChars)` : lignes numérotées bornées pour un modèle.
- Unité documentaire : `{ id 'matière:chapitre:type:empreinte', s, c, ci (chapitre déduit), k, t, n (notions), x, cor, pts, h (lien), st, cst, l, o, v, src }`.
  Types : `intro, intuition, definition, propriete, exemple, piege, fiche, cours, exercice (+cor), serie, flashcard, qcm, examen (+pts, cor)`.
  Statuts : `officiel` (énoncé d'un sujet régional), `publie` (contenu Brio publié), `propose` (corrigé proposé). Aucun contenu n'est marqué « relu par un enseignant » : cette information n'existe pas encore.

### Graphe
`BrioKnowledge.prereqs(notionOuChapitre, depth)`, `BrioKnowledge.weakPrereqs(chapitre, intel?)`.
Relations : `necessite, generalise, applique, illustre, permet_de_demontrer`. Une relation n'est utilisée que si `graph-build` trouve un passage du cours qui cite les deux notions (`justif` = id d'unité). La co-occurrence ne prouve pas une dépendance : chaque relation est **rédigée et relue à la main** (3 relations fausses retirées à la relecture en v247).

### Router, solveur, outils
Inchangés depuis v246 (voir code), avec en plus :
- `route()` → `facts[]` (calculs exacts), `notes[]` (diagnostic mesuré), `dossier` (DEEP : sources, faits — destiné au lot C).
- `tools.check(action, { userText, doc, docInjection, sources })` : outil non répertorié → **refusé** ; navigation, mémoire, apparence refusées si un document est joint OU si des passages du cours ont été fournis, sauf demande explicite de l'élève.

### Serveur
- `ai_usage/{uid}` : `att` = appels réels aux fournisseurs (tentatives + bascules). Plafond `AI_MAX_ATTEMPTS` (défaut 3) par requête, flux et réponse classique confondus.
- `/api/ai-stats` : ajoute `appels_fournisseurs`.

### Fournisseurs gratuits (Puter, Pollinations)
`freeSafe(msgs)` : ni prénom, ni mémoire, ni profil calculé. Restent la question et ce que l'élève a joint lui-même (document, photo).

### Contrats prévus pour la vidéo (v248, non livrés)
Le moteur symbolique produira `steps[] = { from, rule, property, to, conditions[] }` et des fonctions calculées (`{ expr, domain, points[] }`) que `brio-vscript.js` consommera directement (figure `courbe`, transformations d'équations). Les sources viendront de `BrioKnowledge` (ids d'unités) et les erreurs ciblées du graphe (`type: erreur`).

## 3 bis. Contrats v248

### Moteur symbolique (`window.BrioSymbolic`)
Abstraction propriétaire : le reste de Brio n'appelle que ces fonctions (une bibliothèque pourrait être branchée derrière).
`simplify(expr) · expand · factor · derive(expr) · solve(équation) · system([équations]) · sequence({kind, u0, i0, r|q, n|sum}) · trig(fn, degrés) · vectors(op, u, v) · homogeneous(loi, unités) · plausible(dimension, valeurSI) · fromText(question, {partial}) · run(op) · explain(résultat) · fn(expr) (fonction numérique sûre pour les figures)`.
Résultat : `{ ok, op, input, result, resultTex, steps[{ from, rule, property, to, conditions[] }], domain, derivDomain, conditions[], solutions[], rejected[], approx[], method, status: exact|approche|partiel|non_supporte, limits[], why }`.
`property` = texte + mathématiques entre `$…$` ; `rule` = identifiant stable (libellés FR/AR dans `BrioSymbolic.rules`) — réutilisable par une vidéo ou une figure.
Pourquoi pas une bibliothèque : math.js 15.3 (Apache-2.0, 177 Ko gzip) testé — `simplify('x/x')` rend 1 sans x ≠ 0, ne simplifie pas (x²−1)/(x−1), ne résout pas d'équations, ne donne pas d'étapes. Brio Symbolic : 23 Ko gzip, aucun eval.
Hors champ (statut explicite, routage HYBRID) : équations trigonométriques, logarithmiques, degré ≥ 3 sans racine rationnelle, limites, inéquations, études complètes de fonctions.

### Routeur
`route()` → `symbolic { op, ok, status, result, rules[] }` ; résolution complète, en français, sans document → **LOCAL** (explication autonome en KaTeX) ; demande en plusieurs parties (« puis… ») → la 1re partie est calculée et fournie au modèle (`facts`), jamais de réponse locale partielle ; donnée physiquement impossible → fait transmis au modèle.

### Événements de réflexion
`BrioEvents.start() / emit(stage, detail, status) / end(status)` ; étapes : intent, symbolique, calcul, unites, recherche, diagnostic, ia, verification, correction, sources, outils, securite. Libellés produits localement à partir des résultats réels. L'historique est stocké dans le message (`trace`) et affiché replié si la demande a pris ≥ 1,2 s ou a été interrompue.

### Confidentialité
Photos et documents joints : **serveur Brio uniquement** (tout compte connecté, quota du compte) ; sinon refus explicite. Plus aucun envoi de photo ou de document vers Puter / Pollinations.

## 4. Décisions techniques
- Index construit depuis les **vraies** ressources du site par un navigateur (même rendu que l'élève), découpé selon la structure pédagogique ; régénérer avec `node tools/kb-build.mjs` puis `node tools/graph-build.mjs` quand un contenu change.
- Fichiers d'index versionnés par empreinte (`?v=`) : cache PWA immuable, mis à jour seulement quand le contenu change.
- Pas d'embeddings : BM25F + synonymes relus suffit au niveau mesuré ; à réévaluer sur requêtes réelles.
- Notations : la flèche de vecteur (`GA⃗`), les points, le chapeau, exposants et indices sont conservés à l'extraction (défaut trouvé en relisant une réponse : `α·GA + β·GB = 0` perdait ses vecteurs).

## 5. Résultats (v247 ; v248 ci-dessous)

| Série | Résultat | Nature |
|---|---|---|
| `knowledge.test.mjs` | 25/25 | unitaire, vrai index |
| `knowledge-flow.test.mjs` | 9/9 | vraie page, IA simulée |
| `kb-bench.mjs` — 70 requêtes manuelles, **validation** (33) | ancienne R@1 63,6 %, MRR 0,679 → nouvelle R@1 97 %, MRR 0,970 ; type de passage correct @3 93,9 % | simulé ; nouvelle = recherche + matière du routeur |
| idem, dev (33) | R@1 81,8 → 84,8 % ; R@3 81,8 → 100 % | utilisé pour régler |
| banque de QCM (403 questions, validation) | R@1 29,8 → 60,8 % ; R@5 34,7 → 76,4 % ; MRR 0,318 → 0,666 | QCM retirés des deux index ; l'ancienne recherche n'a donc que les fiches mémo |
| statuts ambigu / faible | 3/4 ; 2/66 requêtes normales marquées « faible » à tort | simulé |
| latence | recherche 6 ms (méd.) ; téléphone simulé (CPU ×4) : index maths 225 ms, recherche 16 ms | mesuré |
| quota | 5 clés en panne : 10 appels réels en v246 → 3 en v247 | Firestore et fournisseurs simulés |

Limites des chiffres : requêtes manuelles écrites par l'auteur du moteur ; banque de QCM = vérité au niveau du chapitre seulement ; aucune mesure sur des requêtes réelles d'élèves ni sur la qualité des réponses d'un vrai modèle.

### Résultats v248
| Série | Résultat | Nature |
|---|---|---|
| `symbolic.test.mjs` | 16/16 (pièges obligatoires, homogénéité des 9 formules, corpus) | unitaire |
| corpus symbolique — dev 16 / validation 38 | 1re exécution : dev 15/16, validation 28/38 ; défauts corrigés (exposants ⁵, signe −, « xcos », présentation) ; **2 erreurs étaient dans MON corpus** (le moteur avait raison) | |
| corpus val2 (20 cas écrits après correction, exécuté une fois) | 17/20 à la 1re exécution (1 vrai défaut d'affichage « 2/4x », 2 différences de présentation), 20/20 après | |
| `v248-flow.test.mjs` | 17/17 : résolution locale, réflexion réelle, interruption, sélecteur, photos, 8 largeurs sans débordement | vraie page, IA simulée |
| défaut trouvé : les blocs de code des réponses du tuteur perdaient leurs ``` (tous les fences étaient effacés) | corrigé | |

## 6. Limitations
- Arabe (langue) et HG restent faibles (R@1 28 % et 45 % sur la banque de QCM) : synonymes AR encore pauvres.
- Chapitres des questions d'examen sans étiquette : déduits par mots-clés (`ci`), pénalisés au classement.
- Moteur symbolique partiel (voir « hors champ ») ; pas encore de vérification des unités DANS les réponses rédigées par le modèle.
- Rendu : le texte en cours de diffusion n'affiche pas encore tableaux et formules (rendu complet à la fin) ; l'italique Markdown n'est pas rendu — parseur prévu en v249.
- `ai_usage` : journée en cours seulement.

## 7. Prochaines étapes
- **v249** : renderer (parseur par blocs, stable pendant le flux, italique, tableaux et KaTeX incrémentaux, assainissement), `brio-visual.js` (contrat versionné, courbes via `BrioSymbolic.fn` avec discontinuités, tangente, schéma de forces, simulation d'énergie cinétique), mise en page du chat (largeur de lecture, réponses sans bulle, barre supérieure, bouton « revenir à la réponse »).
- **v250** : lot C (raisonnement multi-étapes à partir de `dossier`), branchement vidéo des étapes symboliques.
- **Lot C** : raisonnement multi-étapes à partir de `dossier`.
- Corpus réel : 100 requêtes d'élèves anonymisées, étiquetées par une autre personne.

## 8. Décisions en attente (propriétaire)
- Photos et documents joints envoyés à Puter / Pollinations en mode gratuit (l'élève les a joints lui-même) : garder ou réserver au serveur Brio.
- Relecture enseignant : ajouter un statut « relu » aux contenus quand une relecture existe.
- Tarifs `AI_PRICE_IN` / `AI_PRICE_OUT` pour le coût estimé.
