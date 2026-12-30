# BRIO_CORE_CONTEXT — état du moteur cognitif de Brio

Fichier de continuité pour Claude, ChatGPT ou un développeur. Mis à jour à chaque lot.
Dernière mise à jour : **v255.1 — Extended Deep Reasoning** (physique déterministe locale avec simulation, cohérence des points critiques et de leurs conséquences, budget global des appels IA, suites et logique locales prouvées, panneau d'objectifs en direct, figures natives depuis le graphe). Précédent : v255.0.1 — corrections de l'audit indépendant de BrioReason.
Feuille de route : v253 Deep Reasoning ; lot D Adaptive Teaching ; lot E coûts et autonomie ; long terme : modèles neuronaux spécialisés.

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
`freeSafe(msgs)` : ni prénom, ni mémoire, ni profil calculé ; il ne reste que la question écrite. **Depuis v248/v249, aucune photo, aucun document, ni rien de ce qui en est tiré ne part vers Puter / Pollinations** (voir « Confidentialité » ci-dessous).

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
Photos et documents joints : **serveur Brio uniquement** (tout compte connecté, quota du compte) ; sinon refus explicite (`photo-privee`, `doc-prive`).
Vérifié dans le code en v249 : `callVision`, `callAI` (documents) et `callRawAI` (renvoie vide s'il y a une image ou un document) n'appellent plus aucun service gratuit. **Une fuite restait en v248** : `agRefineVision` (relecture de la résolution tirée d'une photo) envoyait ce texte à Puter puis Pollinations. Corrigé en v249 : relecture par le serveur Brio, sinon le brouillon est gardé tel quel. Test réel : `v249.test.mjs` intercepte toutes les requêtes vers Puter / Pollinations pendant une demande avec photo → 0.
Ce qui va encore vers les services gratuits (compte non connecté ou serveur indisponible) : des questions écrites passées par `freeSafe`, et la génération de titres de conversation.

## 3 ter. Contrats v249

### Rendu des réponses (`window.BrioRender`, brio-render.js, 14 Ko / 5 Ko gzip)
`parse(md) → blocks[]` avec `{ id, type, version: 1, data, raw, open }` ; types : `heading · para · list (imbriquées, ordonnées/non ordonnées) · quote · table (alignements) · code · math ($$…$$) · hr · visual` (bloc ```` ```brio-visual ````).
`render(md) → fragment` ; `stream(conteneur, { before, onBlock }) → { update(texte), finish(texte) }` : les blocs terminés ne sont jamais reconstruits, seul le dernier (ouvert) change ; un bloc de code non fermé est lisible et marqué `.br-open`.
Inline construit en DOM (jamais `innerHTML` du modèle) : code, `$…$` (KaTeX ensuite), gras, italique, liens `https:` et pages internes listées, vecteurs. Tout HTML écrit par le modèle reste du texte. `dir="auto"` sur paragraphes, listes, cellules (arabe).
Crochets : `BrioRender.hooks.code` (blocs de code de Brio) et `hooks.visual` (Brio Visual).

### Figures (`window.BrioVisual`, brio-visual.js, 59 Ko / 19 Ko gzip, chargé à la demande)
VisualSpec v1 : `{ version: 1, kind, title, objects[], relations[] (edges), parameters[{id,min,max,step,value,unit}], constraints[], sources[], alt }`.
Kinds : `plot · geometry · rotation · forces · diagram (flow | radial | cycle) · timeline · tree · variations · energy · vector`.
Validation : toute la spécification est parcourue — clés `on*`, `script`, `href`, `style`, `html`, `svg`, `src` refusées ; texte contenant `<`, `>`, `javascript:`, `foreignObject` refusé ; limites (40 objets, 24 nœuds, 40 arêtes, 20 événements, 32 feuilles, profondeur 4, 4 paramètres, textes 120 car.). Figure refusée → explication textuelle, `data-status="refusee"`.
Le modèle ne fournit que des DONNÉES ; Brio calcule tout : courbes via `BrioSymbolic.fn` (coupées aux valeurs interdites, jamais reliées à travers une asymptote, points exclus marqués, découpées au cadre), tangente par dérivée symbolique (sinon numérique → `exact: false`), racines et intersections par dichotomie, tableau de variations (zéros de f′, valeurs interdites), arbre de probabilités (somme des branches vérifiée = 1), forces quantitatives seulement si toutes les normes sont données (sinon « schéma qualitatif »).
`compute(spec, vals) → scène` (indépendante du support) ; `renderSVG(scène)` ; **`drawCanvas(ctx, scène, cadre)`** = même scène sur un canvas (interface commune avec le moteur vidéo — pas encore branchée dans brio-video, lot D).
Simulations locales (curseurs, recalcul en `requestAnimationFrame`, 0 appel IA) : tangente mobile, énergie cinétique (m, v), vecteur (norme, angle), rotation.
Sélection : réponse LOCALE symbolique → `suggest(résultat)` (dérivée → courbe + tangente + variations ; équation → racines ; système → deux droites + intersection ; Ec → simulation). Brio 2.0 HYBRID/DEEP → catalogue compact (`BrioVisual.catalog`, ≈ 600 caractères) dans le prompt ; la figure proposée est validée puis dessinée par Brio (étape « Figure proposée par l'IA, validée par Brio » dans la réflexion).

### Dossier v2 (préparation lot C)
`route().dossier` (DEEP / HYBRID) : `{ v: 2, question, donnees[{valeur, unite, dimension, texte}], hypotheses[], sousProblemes[{id, enonce}], dependances[{de, utilise}], resultats[], verifications[{moteur, op, statut}], sources[{id, statut, chapitre}], incertitudes[] }`. Sous-problèmes = phrases contenant un verbe de consigne, découpées sur « puis / ensuite ». Construit mais **pas encore exploité** par un raisonnement multi-étapes (v250).

### Présentation du chat
Réponses sans bulle dans le panneau (largeur de lecture), actions discrètes : Copier, Écouter, Régénérer (dernier message : la question est renvoyée une seule fois), Signaler (enregistré sur l'appareil, `brio_reports`, 50 max — **pas encore envoyé au serveur**), le reste sous « ⋯ ». Pendant la diffusion : pas de retour forcé en bas si l'élève remonte, bouton « ↓ Revenir à la réponse ».

## 3 quater. Contrats v250 — vidéo

### Chaîne
Demande → `BrioVPlan.intent` (dossier) → `BrioVPlan.plan` (étude calculée, si prise en charge) ou scénario IA (`agVideoBVS` / `agVideoStrict`, qui reçoivent `agVideoTopic(dossier)`) → `BrioVPlan.gate` → carte vidéo → [approfondissement : `deepen(…, dossier)` + gate] → **gate final avant la voix** → rendu Canvas/WebCodecs.

### Dossier (`intent(texte, historique, {fmt})` → `{ dossier }` ou `{ ask }`)
`{ v: 1, type: etude_fonction|fonction_hors_champ|notion, sujet, titre, demande, refs[{index, role, extrait}], expressions[{nom, expr}], matiere, chapitre, niveau, langue, format{ratio}, profondeur, objectifs[] }`, gelé (`Object.freeze`).
Règles :
- le titre de conversation et les mots génériques (« chat », « conversation », « ça »…) ne sont jamais un sujet ;
- une référence (« précédente », « fais-en », « sur le chat ») est résolue en remontant l'historique ; l'expression écrite par l'élève prime sur celle de la réponse ;
- si rien n'est trouvé, Brio demande une précision, sans appel IA.

### Planificateur (`plan(dossier)` → `{ bvs, study, facts }` ou null)
- **Prise en charge** : polynômes de degré ≤ 4 et fractions P/Q (Q de degré ≤ 2, valeurs interdites rationnelles, sans facteur commun), numérateur de f′ de degré ≤ 2.
- **Calculé** (fractions exactes, ℚ(√r)) : domaine, division euclidienne, asymptotes (verticale, oblique, horizontale), limites, f′ (brute, développée, canonique), signe de f′, extremums exacts, position par rapport à l'asymptote, tangente à abscisse simple, fenêtre du repère.
- **Scénario** : 12 scènes BVS (accroche avec la courbe → domaine → décomposition → limites → dérivée → signes et variations → construction → tangente mobile → question → écart → bilan). Chaque scène porte `faits[]`, `objectif` et `composition`, ce qui fait une seule source de vérité.

### Contrat BVS étendu (rétrocompatible)
- **Éléments de figure** : `asymptote{x}|{a,b}`, `axe{min,max,trous[]}`, `ecart{f,g,x}` ;
- **Courbe** : `courbe{de,a,sens}` ;
- **Tangente** : `tangente.affiche` avec `{eq} {x0} {y0} {pente}` ;
- **Champs de scène** : `objectif, faits, composition, duree_min, genre, tv, ts, question.verif` ;
- **Accroche avec figure** : plus de carte titre générique.

### Contrôle (`gate(diapos, dossier, {local})` → `{ ok, slides, corrections[], retraits[], bloquant[], verifies, nonVerifies }`)
- **QCM recalculés** : minimum, maximum (forme canonique), valeur f(a), nombre dérivé, écart à une asymptote. Si une seule proposition est juste, la réponse et l'explication sont corrigées ; sinon le QCM est retiré. Ce que Brio ne sait pas calculer est marqué `verifie: non_verifie`.
- **Retraits** : exercice sur une autre fonction ; diapositive hors sujet (aucun lien mathématique ni lexical avec le dossier) ; ligne de calcul fausse (`brio-verify`) ; photo décorative en maths ou en physique.
- **Figures** : point remarquable recalé sur la courbe ; courbe tracée à travers une valeur interdite → bloquant (scénario local) ou remplacée par la courbe calculée.

## 3 quinquies. Contrats v251

### ScientificModel (`BrioVPlan.model(dossier)`, `fnModel(expr)`, `physSolve(p)`)
`{ v: 1, subject: maths|pc, topic, givens[], assumptions[], domain, laws[], facts[{ id, enonce, tex, valeur, unite, conditions[], provenance, statut: verifie|ressource|hypothese|neuronal }], derivations[], results[], conditions[], uncertainties[], sources[], props }`.
- `props` (fonctions) : `rationnelle, poles[], trous[], oblique, horizontale, extremums, nMax, nMin, monotone (+|−|null), racineDouble`.
- `props` (physique) : `Ec0, W[], sumW, Ecf, vf, stop, slope, a, tf`.
- Les scènes citent `faits[]` ; les questions portent `verif` (`ecart`, `nb_extremums`, `phys_vf`), recalculé par le contrôle.

### VariationSpec (`vspecOf(study)`, `vspecCheck(V)`)
`{ v: 1, fn, breakpoints[{ x, tex, num, kind: borne|critique|interdite|trou, double }], signs[{ intervalle:[i, i+1], signe }], zeros[], values[{ at, val } | { at, gauche, droite, trou? }], arrows[±1 par intervalle], extrema[{ at, kind, val }], discontinuities[{ at, type: pole|amovible }] }`.
Dessiné par `tabFromSpec` (vidéo) et `cVarSpec` (chat) ; plus jamais relu depuis un texte.

### Physique (`dossier.type = 'physique_tec'`)
- **Lecture** : `physParse(texte)` → `{ m, d, v0, g?, incline?, forces[{ type: motrice|frottement, F, theta }] }`. Sans m, d, v0 ou force, il n'y a pas de plan.
- **Plan incliné sans g** : `{ ask }`.
- **Scènes** : problématique → données et système → bilan des forces → travail (animation de l'angle) → théorème → simulation (paramètre = distance) → graphique Ec(x), v(x) → résultat (ou arrêt) → interprétation → variante vérifiée → bilan.

### Contrôle (ajouts v251)
- `claimsCheck(texte, props)` : extremum inexistant, pente négative ou nulle si f′ > 0, croissance si f′ < 0, asymptote inventée. La négation est comprise.
- Physique : chaque « … J » ou « … m/s » dit par la voix doit exister dans le modèle ; « ralentit » est refusé si ΣW > 0.
- Scénario local : erreur bloquante. Scénario IA : phrase retirée avant la voix.
- `coverage(demande, diapos)` → `{ objectifs[], manquants[] }`, montré sur la carte.

### Chat
- `brioStudyOf(question)` : les faits exacts sont envoyés au modèle, qui reçoit la consigne de ne pas écrire de tableau. La réponse reçoit les blocs `brio-visual` (tableau `vspec` et courbe) ; un tableau Markdown de variations est remplacé.
- `sepMath` (brio-render) : formules collées séparées.
- `brioMdFigures` : export `.md` avec des figures SVG statiques intégrées.

## 3 sexies. Contrats v252 — `brio-scene.js` (`BrioScene`, aucune dépendance)
Chaîne : ScientificModel → Visual Planner (`BrioVPlan.visualPlan(expr)`) → **VisualSpec v2** → graphe de scène compilé → moteur réactif → mise en page → rendu (SVG chat / Canvas vidéo, via `BrioVisual`) → timeline → critique.
### VisualSpec v2
`{version:2, kind:'scene', title, objective, parameters:[{id,min,max,step,value,label,unit}], derived:[{id,expr,when}], regimes:[{when,label}], panels:[{id,kind:'plot'|'geometry'|'metrics',view:{x,y},xTicks:'pi',weight,objects:[ids]}], objects:[{id,type,…,visibleIf,col}], timeline:[{target,property,start,duration,from,to,easing,physical}], controls:[ids], alt}`.
Types d'objets : point, segment, line, vector, circle, arc, angle, polygon, curve, marker, label, metric, equation (`{poly:a,b,c}` = polynôme lisible), bar, link (entre panneaux), body. Morphing : `{version:2, kind:'morph', steps:[{blocks:[{id,s,from,role} | {frac:{num,den}}], rule, cond, mot}]}`.
Limites : 300 caractères par expression, 400 nœuds, profondeur 40, 80 objets, 8 paramètres, 40 grandeurs, 60 pistes, 4 panneaux.
### Algorithmes
- **Expressions** : analyseur propre (pas d'`eval`, pas de `Function`), fonctions sur liste blanche ; division par zéro → NaN (état « indéfini » explicite).
- **Graphe** : références vérifiées, cycles refusés (Kahn), tri topologique ; `setParam` valide la saisie (finie, dans l'intervalle) puis recalcule **uniquement les descendants**. Régimes déclaratifs (`a == 0` → « Cas affine », sommet et Δ retirés, carte « sans objet »).
- **Tracé adaptatif** : grille + subdivision récursive (écart de corde, sauts), coupure aux changements de signe des dénominateurs (tan = sin/cos), trous détectés (limites égales), découpage Liang–Barsky.
- **Étiquettes** : 12 positions candidates, coût = chevauchement×4 + débordement×30 + distance×0,4 + courbes traversées×25 + éloignement ; graduations comptées comme obstacles ; ligne de rappel si l'étiquette est loin.
- **Mise en page** : paysage → panneaux en ligne (poids), portrait → colonne ; panneau `geometry` orthonormé. Chat sur téléphone : dessin à la largeur réelle (texte 1:1). Vidéo 9:16 : panneaux empilés, texte ×1,5.
- **Morphing** : correspondance par identifiants de provenance (`from`) ; rôles conservé / transformé / déplacé / ajouté / supprimé / simplifié / fusionné ; correspondance ambiguë → fondu. État `morphAt(u)` pur. En vidéo, chaque transition s'ancre sur un mot de la narration (« écrit », « Or », « simplifie ») ; l'état final est atteint avant la fin de la diapositive.
- **Timeline** : `at(G, t)` pur (piste `physical` linéaire, sinon adoucie) → déplacement temporel exact ; caméra `frameOn` par boîte englobante.
- **Critique** (`critic`) : erreurs de compilation + chevauchements et débordements d'étiquettes avant affichage.
### Chat
`brioStudyOf` ajoute les représentations du Visual Planner : second degré → parabole à curseurs ; fraction à asymptote oblique → morphing de la décomposition ; le modèle peut proposer une scène v2 (grammaire compacte dans le prompt) qui est vérifiée puis calculée par Brio. Interactions : 0 appel IA, mise à jour ciblée du SVG (groupes `data-o`). Persistance au rechargement.

## 3 septies. Contrats v253
### Routeur (`brio-router.js`, `BrioRouter`)
`decide(sig, ctx)` → `{requestId, conversationId, model, mode, intent, sub, engine, fallback, why, signals, t, len}` ; `log(r)`, `update(requestId, {outcome, fallbackUsed})`, `traces()`.
Signaux calculés une fois dans `ask()` : img, raw, promo, media, mode, planning, plot, style, quick, quiz, page, phys (énoncé TEC complet), study. Priorités : photo > brut > vitrine > média > planning > courbe (refusée si physique ou constante) > style > raccourci > QCM > page > physique > étude > chat. Trace sans texte de l'élève.
### Physique dans le chat
`brioPhysOf(q)` (physParse + physSolve) → faits injectés au modèle, puis `brioPhysCheck` (vitesse finale fausse barrée) et « Solution vérifiée par Brio » + `BrioVPlan.physScene(p)` (scène v2 : m, v0, F, f, avancement ; Ec0, net, xend, pos, Ec, v, WF, Wf, xa ; régimes). Un énoncé TEC n'est jamais répondu par une formule locale seule (stratégie HYBRID forcée).
`physParse` : force attribuée par symbole (`F =`, `f =`, `T =`, `P`/`R` ignorés) sinon mot-clé le plus proche dans la même proposition, puis verbe suivant (« s'oppose », « dans le sens du mouvement »). « lancé à … m/s » = vitesse initiale.
### QCM
`question.ids` (stables, `c1…`), `question.ansId` ; `rotateQ` permute ids et choix puis vérifie le texte de la bonne réponse ; `checkQuestion` lit `ansId` ; la diapositive porte `q.ids` / `q.ansId`.
### Références de conversation (vidéo)
`intent()` recense toutes les études de l'élève (16 derniers messages) et choisit : ordinal (première, deuxième, troisième), nom de fonction, sinon la plus récente.
### Morphings
`morphCanon(expr)`, `morphDeriv(expr)`, `morphDecomp(expr)` ; `from` peut être une liste (fusion de plusieurs termes). Invariant testé : chaque étape est égale à l'expression de départ.
### Chat
Courbe du traceur = bloc `brio-visual` persistant ; `brioPlace(md, bloc, re)` insère une figure après le paragraphe le plus pertinent ; `legendOf(scene)` = étiquettes réellement dessinées ; liens `revision.html#lz-<matière>-<n°>[&sec=…]` ; file d'attente de 3 demandes pendant une réponse.

## 3 octies. Contrats v254
### Pipeline (chat)
Demande → Context Resolver (`BrioCognition.resolve` sur le registre de la conversation) → routeur (`BrioRouter`) → TaskContext figé (`window._pbCog.task`) → faits (`BrioCognition.facts`) injectés au modèle avec leurs identifiants + titres de section imposés → réponse du modèle → Visual Truth Gate sur ses figures → figures calculées (étude, `BrioVisGen.plan`) → Scientific Truth Gate sur le texte (`claimsCheck`, hors blocs de code) → placement par section (`placeBySection`) → couverture (`objectives`) → raison de fin.
### Entity
`{ id: 'g1', conversationId, sourceMessageId: 'm<i>', symbol, type: 'fonction'|'probleme_tec', expression, domain, version, order, label }` — reconstruit à chaque demande depuis les messages élève de LA conversation (aucun mélange entre conversations).
### Fait
`{ id: 'g1.limg:0', entity: 'g1', kind, text, value?, a?, side?, prov: 'brio-vplan.study', status: 'verifie' }` — kinds : domaine, pole, numerateur, limg, limd, av, trou, decomposition, derivee, variation (par intervalle, + reunion), extremum, ao, ah, liminf.
### Truth Gate (texte)
8 familles contrôlées : limites unilatérales, numérateur au pôle, monotonie (réunion d'intervalles, intervalle explicite), extremums, expression de la dérivée (égalité numérique), valeurs f(a) = b, asymptotes, fonction étrangère (référence à la conversation). Correction : `~~proposition fausse~~ **✓ Correction Brio** : <fait>`, puis récapitulatif « Contrôle Brio » listant les factId.
### Visual Truth Gate
`canRender = schéma lisible ∧ entité correspondante (courbe numériquement égale à l'entité, pas de famille paramétrée hors demande) ∧ modèle (physique) ∧ capacités demandées (cercle, sinus, cosinus, tangente_trigo…)`.
### Visual Planner natif (`brio-visgen.js`)
`functionScene(entity)` : curseur u ∈ [0, K[ branche par branche (x₀ jamais à moins de ε d'une valeur interdite), dérivée = N/Q² de l'étude ; `trigScene({curves})` : angle en degrés, panneau tangente à échelle propre, valeurs exactes (`fmtExact`) ; physique : `BrioVPlan.physScene`.
### Fin de réponse
Serveur : `opts.fin = 1` → `\u0003BRIO_FIN:<stop|length|filtre|coupure|delai|inconnue>` en fin de flux, `fin` dans la réponse JSON. Navigateur : `window._pbLastFin` ; interruption → avertissement + lien `#brio-continuer` ; repli gratuit → raison affichée (quota 429, session 401, serveur 5xx, réseau).

## 3 nonies. Contrats v254.1 — fiabilité du service IA
- **Quatre états séparés**, jamais confondus : droits d'abonnement (`PB_isPremium()`, lu de `pb_plan`) · fournisseur utilisé (`window.PB_LAST_PROVIDER` : `serveur` | `secours` | `local` | null) · disponibilité (catégorie d'erreur) · quota (en-tête `X-AI-Quota`). Le badge affiche l'abonnement ; le fournisseur est un suffixe (« IA Premium · IA de secours », « · calcul local »). Une erreur d'API ne modifie jamais `pb_plan`.
- **Catégories** (`brioErrCat`) : `auth` 401, `droits` 403, `quota` 429 du compte, `debit` 429 de débit, `requete` 400/413, `controle` 503 contrôle d'usage, `config` 503 non configurée, `fournisseur_sature`, `fournisseur_cle`, `serveur`, `delai`, `reseau`, `vide`, `flux`. Les catégories définitives n'ont aucun repli extérieur. Les transitoires ont 1 seul nouvel essai (Retry-After ≤ 8 s, jamais après réception de texte), puis le secours annoncé.
- **Local Intelligence First** : en cas d'échec, `brioLocalAnswer(text)` produit l'étude de fonction (faits `BrioCognition.facts`) ou la physique TEC, avec l'avertissement « Serveur IA indisponible (cause) » et `#brio-reessayer`.
- **Message d'échec** (`brioFailMsg`) : catégorie, `HTTP`, quota, `X-Brio-Version` serveur, version de la page. Aucun secret.
- **Historique envoyé** (`apiHist`) : `{role, content}` seulement ; figures remplacées par `[Figure calculée par Brio : titre]` ; total ≤ 120 000 caractères (serveur : 200 000).
- **Diagnostic** : `PB_aiDiag()` (20 derniers appels, localStorage `brio_ai_diag`, sans contenu) ; en-tête serveur `X-Brio-Version: 254.1` sur toutes les réponses.
- `agMathNormalize` ne retouche jamais l'intérieur des blocs \`\`\`…\`\`\`. `BrioCognition.resolve` : « la fonction carré / exponentielle / sinus… » → `kind: 'usuelle'`, aucune référence.
- **Cause de la panne en production : non confirmée** (aucun accès au site déployé ni aux journaux). Hypothèses et procédure de diagnostic : `RAPPORT_V2541.md`.

## 3 decies. Contrats v255 — Deep Reasoning Engine (`brio-reason.js`, `BrioReason`)
### Cycle (borné)
Comprendre (`splitQuestions`, objet `f(x) = …` ou données physiques) → Décomposer (un nœud par sous-problème) → Planifier (prérequis implicites `i:…`, niveaux topologiques de Kahn, cycle refusé) → Outils → Résoudre (niveau par niveau, nœuds d'un même niveau en `Promise.all`) → Vérifier → Corriger (méthode suivante si la vérification échoue ; plan révisé) → Expliquer (`promptBlock`, `localAnswer`, `fixText`).
### Nœud
`{ id: 'q3' | 'q3a' | 'i:derivee', q, label, kind, p, entity | target, hyp, deps[], methods[], goal, implicit?, neural?, prose? }` — kinds maths : domaine, derivee, variations, extremums, limites, asymptotes, tangente(a), resoudre(k), equation, nbsol(k), valeur(a), signe ; physique : `physique` + `target` ∈ {P, h, WP, WF, Wf, f, Ep0, Ec0, Ec, v, Em0, Em} ; `redaction` (sans outil → `delegue` au modèle).
### Résultat
`{ value, text, conditions[], status: verifie|calcule|incertain|incoherent|echec|delegue, checks[{kind: substitution|numerique|deux_methodes|unite|domaine|contre_exemple|contrainte|plausible, ok, detail}], provenance{tool, method, deps, reused}, tried[] }`. `verifie` = au moins une vérification indépendante réussie et aucune en échec. La confiance du modèle n'entre jamais dans le statut.
### Méthodes et vérifications
- dérivée : `BrioSymbolic.derive` puis, en profondeur standard/approfondie, seconde méthode `BrioVPlan.study` comparée ; vérifiée contre le taux d'accroissement central (7 points).
- variations : signe de f′ entre points critiques et valeurs interdites ; contre-exemple cherché sur une grille (600 points par intervalle) ; extremums exacts (a + b√r).
- tangente : f(a), f′(a) exacts (rationnels) ; substitution du point + pente numérique.
- résolution : `BrioSymbolic.solve` (valeurs interdites écartées) ; substitution ; repli balayage + dichotomie.
- nombre de solutions : bijection par intervalle de stricte monotonie (TVI) ; second calcul par balayage indépendant.
- physique : réseau de 17 formules (homogénéité M·L·T contrôlée au chargement), chaînage avant borné (24 itérations) ; hypothèses par question (« frottements négligés » ne contamine pas les questions suivantes) ; réutilisation des résultats vérifiés des questions précédentes ; seconde loi indépendante (cinématique, bilan d'énergie mécanique, définition W = F·d·cos θ) ; contrainte W(f) ≤ 0 → `incoherent` (données incompatibles) ; donnée manquante → `echec` qui la nomme.
### Budget, mémoire, cache
Profondeur `rapide` / `standard` / `approfondi` selon un score (nœuds + 2 × (profondeur − 1) + 2 × nœuds délégués) ; budgets `BUDGETS` (nœuds, essais, grille, temps). Mémoire de travail : un objet par appel de `run` (jamais partagé). Cache : LRU de 300 résultats **vérifiés** seulement, sans fonctions sérialisées (dérivée, tangente exclues).
### Chat (Brio 2.0 seulement)
Le moteur tourne avant l'appel IA si la demande a ≥ 2 questions, des données physiques, ou ≥ 2 sous-problèmes calculables. Tout vérifié, rien à rédiger et aucune demande d'explication → réponse **locale** (0 appel IA, figures calculées ajoutées) ; sinon `promptBlock` est imposé au modèle, puis `fixText` remplace dans le texte du modèle, **question par question**, chaque valeur contredisant un résultat vérifié (valeurs physiques, tangente, ensemble de solutions, nombre de solutions) ; une donnée de l'énoncé n'est jamais modifiée ; tolérance = arrondi du dernier chiffre écrit. Les corrections sont annoncées (« Q2 : 6,9 → 6,32 »). La passe de correction par l'IA (`brio2AutoFix`) n'a lieu que s'il reste une erreur après cette correction.
- `BrioCognition.claimsCheck(…, {mode:'rewrite'})` : l'affirmation fausse est remplacée par l'énoncé exact (« ✓ »), plus de texte barré dans le chat (mode par défaut inchangé pour les autres usages).
- Coupe-circuit (`PB_breaker`) : 3 échecs passagers en 2 min → 60 s sans appel au serveur, puis un essai de contrôle ; pas de nouvel essai navigateur si le serveur a déjà essayé toutes ses clés (« Toutes les IA… ») ou si le fournisseur est saturé. Quotas, session, droits : jamais concernés.

## 3 undecies. Contrats v255.0.1 — audit indépendant de BrioReason
- **Statuts** : chaque vérification a une **force** : `exacte` (algèbre exacte, identité, théorème sur valeurs exactes), `numerique` (contrôle partiel) ou `coherence` (unités, vraisemblance, domaine : jamais suffisant). La règle (`grade`) est la suivante :
  - un échec → `incertain` ;
  - ≥ 1 vérification exacte → `verifie` + `certitude: 'preuve'` ;
  - ≥ 2 contrôles numériques de natures différentes → `verifie` + `certitude: 'controle_numerique'` ;
  - sinon → `calcule` (non vérifié).
  Une liste vide ne se « vérifie » pas. La certitude est transmise au modèle (« preuve exacte » / « contrôle numérique, pas une preuve ») et affichée dans les réponses locales.
- **Valeurs interdites** = pôles **et** trous (`forbidden` inclut `st.holes`) ; `fnum` renvoie NaN en une valeur interdite ; `valeur` évalue l'expression d'origine en rationnels exacts (`BrioSymbolic.simplify`) : f(1) de (x² − 1)/(x − 1) **n'existe pas**. `fixText` remplace « f(1) = 2 » du modèle par « f(1) n'existe pas (1 ∉ D) ».
- **Nombre de solutions** : 1) résolution exacte (`BrioSymbolic.solve`, valeurs interdites écartées) contrôlée par un second décompte ; 2) sinon théorème des valeurs intermédiaires `tviCount` : au plus une solution par intervalle de stricte monotonie, bornes ouvertes = limites exactes (degrés, trous, pôles), extremums et bornes fermées comptés une fois (racines multiples). Le balayage n'est qu'un contrôle partiel, jamais une preuve d'exhaustivité.
- **Physique** : si le théorème de l'énergie cinétique donne Ec < 0, le solide **s'arrête** à x = Ec₀·d / (Ec₀ − Ec). Alors v = 0 et Ec = 0, avec une confirmation exacte par `BrioVPlan.physSolve`. Une grandeur calculée sur la distance non atteinte devient `incoherent`. Nouvelle seconde loi : 2e loi de Newton pour le mouvement horizontal. `physParse` reconnaît « vitesse initiale est / vaut ».
- **Budget** : aucun objectif n'est supprimé.
  - Au-delà de `maxNodes` (rapide 8, standard 24, approfondi 60), les nœuds sont marqués `non_traite`.
  - Au-delà de 150 objectifs, ils sont comptés dans `plan.dropped`.
  - Dans les deux cas, `complete = false`, il n'y a pas de réponse locale et le modèle reçoit « NON TRAITÉS ».
- **Cache** : résultat canonique (valeur, vérifications, certitude) ; le nom de la fonction est un emplacement restitué avec le nom de la requête ; ±∞/NaN encodés ; résultats dépendant d'autres nœuds (dérivée, tangente, variations, extremums, nombre de solutions) jamais mis en cache.
- **Couverture** (`plan.coverage`) : chaque objectif reconnu doit être couvert par un nœud ; sinon (parité, intégrale, convexité, bijection, position relative, suite) un nœud `redaction` est confié au modèle.
- **Autres garde-fous** :
  - tangente sans abscisse : `echec` + `missing: ['abscisse']`, aucune valeur choisie ;
  - fonction constante : « constante » prouvé par f′ = 0 ;
  - équation « Résous l'équation … puis … » correctement découpée.
- **Chat** : la réponse locale exige ≥ 2 questions. Une question de physique unique garde la simulation interactive v253 ; le graphe est alors imposé au modèle puis confronté à son texte (« v = 2 m/s » devient « 0 m/s, corrigé par Brio : le solide s'arrête à 1,125 m »).
- **Tests portables** :
  - `tests/harness/lib.mjs` et `tests/harness/paths.mjs` : aucun chemin absolu ;
  - `tests/package.json` + `package-lock.json` (playwright 1.63.0) ;
  - `tests/run-all.mjs` : une suite sans bilan compte comme un échec ;
  - sorties dans `tests/.out/` ;
  - mode d'emploi dans `tests/README.md`.

## 3 duodecies. Contrats v255.1 — Extended Deep Reasoning
- **Réponse locale** (`app.js`, bloc moteur de `ask()`) : `(questions ≥ 2 || phys || seq || logic) && !prose` et tout vérifié → réponse de `BrioReason.localAnswer`, sans IA. Physique : si le moteur est incomplet mais que `BrioVPlan.physSolve` a résolu, réponse construite depuis ses lignes ; la scène `physScene` est ajoutée (« ## Simulation »).
- **Cohérence (P0-2)** : `BrioCognition.claimsCheck` détecte `point_critique` (nombres des phrases « f′(x) = 0 / s'annule / critique / extremum » comparés aux points critiques exacts et aux valeurs interdites ; `wrongX`). `repairSections(md, res, pack)` remplace toute section (par titre) contenant une erreur ou une valeur fausse par `factSections(pack)` ; le reste passe par la réécriture. Aucune marque ✓/barrée dans le texte ; une seule note « Contrôle Brio : parties … corrigées ». Énoncé décimal → nombres décimaux (`decTxt`, `dz`, `decimalize`).
- **Budget IA (P0-3)** : client `AI_BUDGET_MS = 60000` (toutes tentatives), `AI_IDLE_MS = 25000` (flux muet) ; relance si `aiLeft() > 20000`, secours si `> 12000`, sinon erreur `delai` (coupe-circuit) et `PB_LAST_PROVIDER = null` (badge exact) ; Puter/Pollinations bornés (`withTO`) ; texte partiel conservé + « Continuer la réponse ». Serveur : `SERVER_BUDGET_MS` 45 s (90 s avec image, `AI_SERVER_BUDGET_MS`), pas de tentative sous 6 s, délai par tentative ≤ temps restant. Test : `PB_aiBudget.set(ms)`.
- **Suites** (`detectSeq`, méthodes `suite_terme / nature / aux / explicite / monotonie / limite / somme / borne`) : rationnels exacts BigInt (`Q*`) ; récurrence affine lue par `BrioSymbolic.fn` (contrôlée en 2 et −3) ; forme explicite prouvée (identité + 15 termes) ; premier terme manquant → nœud `redaction` qui le signale.
- **Logique** (`detectLogic`, `lgParse`, `quantParse`, méthodes `logique_table / tautologie / equivalence / negation / quantif / cns`) : vérité par table complète (preuve) ; quantificateurs : témoin/contre-exemple exact, preuve par min/max exact (`BrioVPlan.study`) ou résolution ; CNS : preuve si ensemble fini de solutions ou demi-droite (`regionOf/provesOn`), sinon « pas une preuve ».
- **Découpage des questions** : numérotation consécutive, même style de séparateur, marque « 3. » seulement en début de phrase (« u_n − 3. Montre » n'est pas une question).
- **Événements** : `BrioReason.run(text, {yieldFn})` attend `yieldFn` entre les niveaux ; événements `outil` (méthode choisie) et `resoudre` (statut réel, jamais ✓ si non vérifié). `BrioEvents.graph(nodes)` / `node(id, st)` alimentent le panneau « Objectifs » (`paintGraph`, `<details class="bt-graph">`) ; aucun événement fabriqué, aucun appel IA.
- **Figures** : `BrioReason.figuresFor(R)` → specs VisualSpec (tangente, solutions f(x) = k, termes de suite + limite), seulement sur résultats vérifiés, insérées après la question concernée.
- **Scène** : le panneau `metrics` adapte son pas vertical au nombre de valeurs visibles (le bilan physique ne déborde plus).

## 4. Décisions techniques
- Index construit depuis les **vraies** ressources du site par un navigateur (même rendu que l'élève), découpé selon la structure pédagogique ; régénérer avec `node tools/kb-build.mjs` puis `node tools/graph-build.mjs` quand un contenu change.
- Fichiers d'index versionnés par empreinte (`?v=`) : cache PWA immuable, mis à jour seulement quand le contenu change.
- Pas d'embeddings : BM25F + synonymes relus suffit au niveau mesuré ; à réévaluer sur requêtes réelles.
- Notations : la flèche de vecteur (`GA⃗`), les points, le chapeau, exposants et indices sont conservés à l'extraction (défaut trouvé en relisant une réponse : `α·GA + β·GB = 0` perdait ses vecteurs).

## 5. Résultats (v247 ; v248 et v249 ci-dessous)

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

### Résultats v249
| Série | Résultat | Nature |
|---|---|---|
| `v249.test.mjs` | 26/26 | vraie page Playwright, IA simulée |
| jeu de validation des figures `tests/bench/visual-val.json` (16 cas écrits avant exécution, non utilisés pour régler) | **1re exécution : 13/16** — défauts réels : frise avec étiquettes superposées ; 2 spécifications malveillantes acceptées (attribut `onload` hors objets, `<img onerror>` dans un libellé : seule une partie de la spec était inspectée). Corrigés → 16/16 | |
| diffusion fragmentée (87 morceaux aléatoires) | bloc terminé jamais reconstruit ; rendu final identique au rendu direct ; tableau visible pendant la génération | |
| dérivée de (2x+1)/(x−1) | réponse locale + courbe (asymptote x = 1 non reliée) + tangente mobile + variations ; déplacer la tangente : 0 appel IA | |
| simulation Ec (v : 10 → 20 m/s) | 50 000 → 200 000 J, recalcul local, 0 appel IA | |
| photo (compte connecté) | 0 requête vers Puter / Pollinations (analyse + relecture par le serveur) | interception réseau réelle |
| défaut trouvé : statut « interrompu » jamais enregistré pour une réponse arrêtée en cours de diffusion (regex sensible à la casse) | corrigé, testé | |
| défaut trouvé : les figures étaient comptées comme des fichiers de code (carte « Télécharger 2 fichiers ») | corrigé | |
| défaut trouvé à l'œil sur les captures : flèches de vecteur (U+20D7) et libellés des forces invisibles avec la police du site, courbes et tangente sortant du repère, solide « dans » le plan incliné, frottement dans le mauvais sens par défaut | corrigés (flèche dessinée, découpe au cadre, contact réel, frottement opposé à la descente) | |
| poids | brio-render 5 Ko gzip (chargé partout) ; brio-visual 19 Ko gzip (à la demande) | mesuré |
| latence (navigateur du banc ; CPU ×4 entre parenthèses) | rendu complet d'une réponse de 2 800 caractères 0,8 ms (3,2) hors KaTeX ; mise à jour de diffusion médiane 0,1 ms, max 2 ms (5,4) ; courbe + tangente 1,2 ms (3,7) | mesuré, pas sur un vrai téléphone |
| régression complète | 357/357 (v248 : 331) | |

Limites : figures vérifiées sur des cas écrits par l'auteur du moteur ; aucune mesure de compréhension réelle des élèves ; la qualité des figures proposées par un VRAI modèle n'est pas mesurée (IA simulée).

### Résultats v250 (vidéo)
| Série | Résultat | Nature |
|---|---|---|
| `v250-vplan.test.mjs` | 33/33 (dont le test obligatoire h(x) = 3x² − 12x + 7 → minimum −5 en x = 2) | Node, sans IA |
| `v250-flow.test.mjs` | 15/15 : la demande « vidéo approfondie sur le chat » rejouée dans la page → vidéo sur f, 0 appel IA ; approfondissement : sujet transmis, 3 retraits (section « chat », exercice et QCM sur h) | vraie page, IA simulée |
| vidéo de référence (9:16 et 16:9) | 4 min 13 s, 12 scènes, 11 faits exacts, 0 appel IA, 0 photo ; rendu 3 min environ | rendu réel, **voix simulée** |
| 5 vidéos de non-régression + « avant » v249 | inspectées image par image (planches-contact) | IA simulée |
| défauts trouvés en regardant les rendus (corrigés) | carte titre générique au lieu de la courbe ; équations recouvertes par la figure en 9:16 ; √ illisible dans le tableau ; titre coupé ; frise et carte des causes perdues ; demande de vidéo finissant en simple texte | |

### Résultats v251
| Série | Résultat | Nature |
|---|---|---|
| `v251-science.test.mjs` | 31/31 : f (2 extremums), g (aucun, croissante), h (trou), x³ (dérivée nulle sans extremum), minimum −5, physique de référence (9 / 40 / −8 / 0 / 0 / 32 / 41 J, √41 m/s), variante impossible (arrêt à 1,125 m), plan incliné sans g, référence + format hérités, notion d'histoire, narrations piégées, couverture | Node, sans IA |
| `v251-flow.test.mjs` | 8/8 : réponse écrite (tableau et courbe calculés, tableau Markdown remplacé), formules séparées, figures après rechargement, export Markdown avec SVG, vidéo de physique (pas la vitrine), format hérité | vraie page, IA simulée |
| rendus réels 9:16 et 16:9 | voir RAPPORT_V251.md ; 0 appel IA | **voix simulée** |

### Résultats v252
| Série | Résultat | Nature |
|---|---|---|
| `v252-scene.test.mjs` | 33/33 (dont QCM « écart » après mélange, ancrage du morphing, polynôme lisible) : graphe (5 descendants recalculés pour c), a = 0 / a = b = 0 / Δ < 0, saisies invalides, cycles, sécurité, singularités, trou de h, tan, subdivision ≤ 1,23 px, étiquettes, morphing imposé + fondu si ambigu, composition cercle → sinus, timeline, 9:16, orthonormé, caméra ; 0,48 ms par interaction | Node, sans IA |
| `v252-flow.test.mjs` | 11/11 : parabole à curseurs dans le chat (Δ = 16 → Δ < 0 → cas affine), 7 groupes redessinés au lieu de toute la figure, valeur invalide refusée, 0 appel IA, latence médiane 1 ms, morphing dans le chat, Visual Planner (pas de parabole pour une fraction), scène inédite animée + déplacement temporel, rechargement, téléphone 360 px, 0 erreur JS | vraie page, IA simulée |
| séquence courte 9:16 et 16:9 (44 s) | morphing synchronisé, scène empilée en 9:16, 0 erreur | **voix simulée** |
| rendu de référence f (9:16, 4 min 06 s) | 186 s de rendu, 0 appel IA, morphing synchronisé ; défaut v251 du QCM « écart » trouvé et corrigé | **voix simulée** |
| régression complète | 488/488 | Node + vraie page |

### Résultats v253
| Série | Résultat | Nature |
|---|---|---|
| `v253-repro.test.mjs` | v252 **7/15** → v253 **15/15** : les 7 échecs signalés, courbe du traceur, demande pendant la réponse, composition inédite sur téléphone | vraie page, IA simulée (réponses fautives volontaires) |
| `v253-oracle.test.mjs` | 22/22 : corpus à la main (8 fonctions, 5 énoncés physiques), 60 trinômes + 56 fractions vs balayage numérique, 44 énoncés physiques vs intégration d'Euler, QCM après 40 mélanges, 23 morphings identités | Node, oracles indépendants |
| `v253-flow.test.mjs` | 12/12 : simulation physique v2, correction de la vitesse fausse, forme canonique, pas de courbe en double, légende, placement, réflexion, traces sans contenu | vraie page, IA simulée |
| `v253-integrity.test.mjs` | 9/9 : cache PWA, ressources, versions, ordre des scripts, fonctions en double | Node |
| régression complète | 546/546 (promotions et anciennes vidéos inchangées) | Node + vraie page |
| appels IA réels, voix définitive | **non effectués** | — |

### Résultats v254
| Série | Résultat | Nature |
|---|---|---|
| `v254-repro.test.mjs` | v253 **1/15** → v254 **15/15** (parabole générique, texte de g, g′, comparaison étrangère, première fonction, référence absente, trigonométrie 3 courbes, tan(90°), physique native, réponse tronquée) | vraie page, IA simulée fautive |
| `v254-flow.test.mjs` | 12/12 | vraie page, IA simulée |
| `v254-cognition.test.mjs` | 18/18 (dont 40 fractions aléatoires contre oracles numériques) | Node |
| `v254-server.test.mjs` | 6/6 | Node, fournisseur simulé |
| régression complète | ~~565/565~~ **faux** : `v249.test.mjs` échouait (2 FAIL + arrêt) ; corrigé en v254.1 | Node + vraie page |
| production, voix définitive | **non validés** | — |

### Résultats v254.1 (correctif de production)
| Série | Résultat | Nature |
|---|---|---|
| `v2541-integration.test.mjs` | 11/11 : Premium simple, étude scientifique, quota épuisé (aucun appel extérieur), session invalide, fournisseur en panne, toutes clés en panne, résolution locale, plan jamais modifié | vrai navigateur + vrai `onRequestPost`, fournisseur / Google / Firestore simulés |
| `v2541-regress.test.mjs` | 11/11 : fonction usuelle nommée ≠ fonction de la conversation, blocs de code intacts dans `agMathNormalize`, « Régénérer » sur les réponses longues | Node |
| `v249.test.mjs` | 26/26 (échouait depuis v254) | vraie page, IA simulée |
| régression complète | **619 PASS / 0 FAIL sur 42 suites**, chacune comptée par sa ligne de bilan ; corpus du site : 0 alerte sur 954 textes | Node + vraie page |
| chat déployé, compte Premium réel | **non effectué** (pas d'accès) — procédure dans `RAPPORT_V2541.md` §5 | — |

### Résultats v255
| Série | Résultat | Nature |
|---|---|---|
| `v255-reason.test.mjs` | 39/39 : 6 problèmes inédits (attendus à la main), graphe et niveaux, révision de plan (outil volontairement faux rejeté), impasse (donnée manquante), données incohérentes, cache, mémoire isolée, auto-correction sans faux positif, 30 fractions + 20 cubiques contre oracles du test | Node, sans IA |
| `v255-flow.test.mjs` | 20/20 : réponse locale sans appel, résultats imposés au modèle, correction avant affichage dans la bonne question, incohérence signalée, coupe-circuit, Classic inchangé, badge | vraie page, IA simulée fautive |
| `v255-bench.test.mjs` | 5/5 (comparaison ci-dessous) | vraie page + mesures de production |
| banc réel (production v254.1, compte Premium, modèle réel) | exactitude B1-B4, B6 : Classic 20/21, v254.1 Brio 2.0 21/21 ; v255 (local) 21/21 avec 0 appel IA au lieu de 5 ; B5 (données incohérentes) : Classic ne le signale pas, v254.1 le signale après hésitations visibles | voir `RAPPORT_V255.md` |
| régression complète | **683 PASS / 0 FAIL sur 45 suites** (chacune comptée par sa ligne de bilan) ; corpus du site : 0 alerte | Node + vraie page |
| v255 sur le site déployé | **non effectué** (pas encore déployée) | — |

### Résultats v255.0.1
| Série | Résultat | Nature |
|---|---|---|
| reproduction avant correction | 8 défauts de l'audit reproduits sur la v255 (`tests/bench/v2550-repro-avant.txt` → `-apres.txt`) ; la suite d'audit échoue sur la v255 (19 FAIL puis arrêt) | Node |
| `v2550-audit.test.mjs` | 32/32 : arrêt physique (+ 20 cas aléatoires contre oracle), racines multiples et TVI (+ 24 cubiques à racine double, deux chemins), budget 40 / 70 / 160 objectifs, cache canonique et ±∞, tangente sans abscisse, fonction constante, couverture, trou, statuts, portabilité | Node, sans IA |
| `v2550-flow.test.mjs` | 10/10 : les mêmes cas depuis le chat réel | vraie page, IA simulée fautive |
| régression complète (`node tests/run-all.mjs`) | **614 PASS / 0 FAIL sur 37 suites** + 112/112 contrôles promotions et anciennes vidéos (hors projet) | Node + vraie page |

### Résultats v255.1
| Série | Résultat | Nature |
|---|---|---|
| `v2551-reason.test.mjs` | 20/20 : suites (à la main + 20 récurrences aléatoires contre un oracle à fractions), logique (à la main + 24 formules et 16 inégalités aléatoires contre oracles), P0-2 sur 12 fonctions aléatoires, figures valides | Node, sans IA |
| `v2551-flow.test.mjs` | 12/12 : physique locale en 1,4 s (serveur muet), budget 5 s → fin en 6 s et badge « IA Premium », P0-2, panneau en direct, suites, logique, figures | vraie page, IA simulée |
| `v2551-bench.test.mjs` | 9 problèmes nouveaux : v255.1 9/9 locaux exacts, 27/27 motifs, 0 appel IA, 64 ms ; v255.0.1 0/9, 1/27, 8 appels, 53 134 tokens, 516 ms | vraie page, IA simulée neutre |
| régression complète (`node tests/run-all.mjs`) | **649 PASS / 0 FAIL sur 40 suites** + 112/112 contrôles promotions et anciennes vidéos (hors projet) | Node + vraie page |
| production | non mesurée (navigateur relié bloqué) ; P0-1/P0-2 reproduits localement | — |

## 6. Limitations
- Arabe (langue) et HG restent faibles (R@1 28 % et 45 % sur la banque de QCM) : synonymes AR encore pauvres.
- Chapitres des questions d'examen sans étiquette : déduits par mots-clés (`ci`), pénalisés au classement.
- Moteur symbolique partiel (voir « hors champ ») ; pas encore de vérification des unités DANS les réponses rédigées par le modèle.
- Figures : pas de géométrie dans l'espace, pas de champs vectoriels, pas d'histogrammes ; les schémas d'histoire restent qualitatifs (relations fournies par le modèle, non vérifiées au-delà de la structure). Étiquettes : anti-chevauchement simple (tests sans chevauchement sur le jeu de validation), possible encombrement sur mobile pour des courbes chargées.
- Signalements d'erreur : stockés sur l'appareil seulement.
- Plusieurs fichiers anciens (app.js, brio-voice.js, brio-verify.js, brio-video.js, copie-video.js) utilisent des regex « lookbehind » : non pris en charge par Safari < 16.4 (iOS 16.3 et antérieurs) — à remplacer si ces appareils comptent.
- `ai_usage` : journée en cours seulement.

- v252 : primitives Group / Node / Edge / Table pas encore dans le moteur de scène (les schémas et tableaux restent dans BrioVisual v1) ; morphing automatique seulement pour la décomposition P(x)/(x − a) de degré 2 ; caméra disponible (pistes `camera`) mais pas encore utilisée par le planificateur vidéo ; reformulation neuronale de la narration non branchée.

- v253 : pas de transitions animées entre équation / graphique / simulation ; reformulation neuronale non branchée ; morphings canonique et dérivée absents de la vidéo ; streaming réel non vérifié.

- v254 : Truth Gate limité aux fonctions rationnelles/polynomiales et à la vitesse finale en physique ; positions des curseurs non conservées ; pas de révision neuronale bornée (choix) ; vidéos encore très « diapositives ».

- v255.1 : suites limitées aux récurrences affines d'ordre 1 et formes explicites ; logique ≤ 4 variables, prédicats à une variable réelle ; réparation par sections reconnues par leur titre ; trigonométrie, géométrie, probabilités et analyse documentaire reportées (v255.2) ; aucune mesure de production.

- v255 : outils locaux limités aux fonctions rationnelles/polynomiales et à la mécanique énergétique (chute, plan incliné, horizontal) ; pas encore de logique ni d'analyse documentaire (v255.1) ; graphe pas encore dessiné dans l'interface (les étapes réelles sont listées) ; réponse locale sans figure de physique ; en Classic, le moteur n'est pas utilisé.

## 7. Prochaines étapes
- **v255.2** : trigonométrie, géométrie, probabilités, analyse documentaire dans le planificateur ; banc réel v255.1 sur le site déployé (P0-1, P0-2, durée réelle des fournisseurs).
- **Avant le Deep Reasoning Engine** : 5 parcours réels sur le site déployé (g, f + tangente, physique avec arrêt, trigonométrie, vidéo de la première fonction).
- **Avant le Deep Reasoning Engine** : 5 requêtes réelles sur le site déployé (étude de f, TEC avec arrêt, vidéo d'histoire, « Fais-en une vidéo » après deux études, lien de cours) et un export avec la voix définitive, écouté par une personne.
- **Vidéo** : utiliser la caméra dans le planificateur, morphing pour d'autres transformations (forme canonique, dérivée), passage de la droite des réels au repère ; planificateur pour d'autres familles (exp, ln, trigonométrie, suites) ; narration du plan local reformulée par UN appel IA sous contrôle (nombres conservés).
- **Lot C — Deep Reasoning** (reporté après la validation vidéo) : exploiter `dossier` v2 (résolution sous-problème par sous-problème, vérification symbolique et d'unités de chaque résultat intermédiaire, incertitudes affichées).
- **Lot D — vidéos** : brancher `BrioVisual.compute` + `drawCanvas` et les `steps` symboliques dans brio-vscript / brio-video (une seule logique scientifique pour chat et vidéo).
- **Lot E — cache et coûts** : mesurer sur trafic réel (les économies annoncées jusqu'ici sont simulées).
- Corpus réel : 100 requêtes d'élèves anonymisées, étiquetées par une autre personne.

## 8. Décisions en attente (propriétaire)
- ~~Photos et documents vers Puter / Pollinations~~ : **tranché** — serveur Brio uniquement (v248, fuite de la relecture corrigée en v249).
- Envoyer ou non les signalements d'erreur (`brio_reports`) au serveur (anonymisés) pour les relire.
- Relecture enseignant : ajouter un statut « relu » aux contenus quand une relecture existe.
- Tarifs `AI_PRICE_IN` / `AI_PRICE_OUT` pour le coût estimé.
