# BRIO_CORE_CONTEXT — état du moteur cognitif de Brio

Fichier de continuité pour Claude, ChatGPT ou un développeur. Mis à jour à chaque lot.
Dernière mise à jour : **v247 — lot B, 1re partie (Knowledge Engine, graphe, sécurité des outils et des fournisseurs)**.
Lot B, 2e partie (prévue v248) : moteur symbolique, résolutions justifiées, unités et analyse dimensionnelle.

## 1. Architecture retenue

Les dix « moteurs » du cahier des charges sont des **responsabilités**, pas des fichiers.

| Responsabilité | Où | État v247 |
|---|---|---|
| Intent Engine | `brio-core.js` → `intent()` | opérationnel (FR/AR, 14 intentions) |
| Cognitive Router | `brio-core.js` → `route()` + `app.js` (`ask`) | opérationnel, Brio 2.0 seulement |
| Knowledge Engine | `brio-knowledge.js` + `knowledge/kb-*.json` (construit par `tools/kb-build.mjs`) | **opérationnel** : BM25F, FR/AR, synonymes, fautes de frappe, reclassement |
| Graphe pédagogique | `tools/graph-spec.json` → `tools/graph-build.mjs` → `knowledge/graph-v1.json` | initial : 37 notions maths/PC, 30 relations justifiées sur 31 |
| Math & Symbolic Engine | `brio-core.js` → `solve()` + `brio-verify.js` | arithmétique, unités, 9 formules ; **symbolique : v248** |
| Verification Engine | `brio-verify.js`, `brio2AutoFix`, validateur BVS | égalités numériques ; unités : v248 |
| Adaptive Learning | `brio-intel.js` (+ `weakPrereqs` du graphe) | opérationnel |
| Tool Orchestrator | `brio-core.js` → `tools.check()` avant `agRun` | **refus par défaut** des outils non répertoriés |
| Video Intelligence | `brio-vscript.js`, `brio-video.js` | depuis v245 ; contrats symboliques : v248 |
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

## 4. Décisions techniques
- Index construit depuis les **vraies** ressources du site par un navigateur (même rendu que l'élève), découpé selon la structure pédagogique ; régénérer avec `node tools/kb-build.mjs` puis `node tools/graph-build.mjs` quand un contenu change.
- Fichiers d'index versionnés par empreinte (`?v=`) : cache PWA immuable, mis à jour seulement quand le contenu change.
- Pas d'embeddings : BM25F + synonymes relus suffit au niveau mesuré ; à réévaluer sur requêtes réelles.
- Notations : la flèche de vecteur (`GA⃗`), les points, le chapeau, exposants et indices sont conservés à l'extraction (défaut trouvé en relisant une réponse : `α·GA + β·GB = 0` perdait ses vecteurs).

## 5. Résultats (v247)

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

## 6. Limitations
- Arabe (langue) et HG restent faibles (R@1 28 % et 45 % sur la banque de QCM) : synonymes AR encore pauvres.
- Chapitres des questions d'examen sans étiquette : déduits par mots-clés (`ci`), pénalisés au classement.
- Pas de calcul symbolique, pas de vérification des unités dans les réponses du modèle (v248).
- `ai_usage` : journée en cours seulement.

## 7. Prochaines étapes
- **v248 (lot B, 2e partie)** : couche symbolique propriétaire (AST, aucune dépendance directe à une bibliothèque), fractions exactes, développement/factorisation, équations du 1er/2e degré avec domaine et solutions parasites, dérivées usuelles, suites ; résolutions pas à pas FR (structure AR) ; moteur d'unités et analyse dimensionnelle branché sur `solve()` ; LOCAL symbolique dans le routeur.
- **Lot C** : raisonnement multi-étapes à partir de `dossier`.
- Corpus réel : 100 requêtes d'élèves anonymisées, étiquetées par une autre personne.

## 8. Décisions en attente (propriétaire)
- Photos et documents joints envoyés à Puter / Pollinations en mode gratuit (l'élève les a joints lui-même) : garder ou réserver au serveur Brio.
- Relecture enseignant : ajouter un statut « relu » aux contenus quand une relecture existe.
- Tarifs `AI_PRICE_IN` / `AI_PRICE_OUT` pour le coût estimé.
