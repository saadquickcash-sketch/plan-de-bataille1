Brio — Plateforme de revision 1ere Bac Sciences Maths (Saad)
=======================================================================

MISE EN LIGNE (Netlify) : https://app.netlify.com/drop  -> glisser ce dossier (ou le ZIP).
Page principale : index.html

INSTALLER L'APPLICATION (PWA) :
  Une fois le site en ligne (https), ouvre-le sur ton telephone :
   - Android/Chrome : menu ... -> "Ajouter a l'ecran d'accueil".
   - iPhone/Safari : Partager -> "Sur l'ecran d'accueil".
  Une icone apparait comme une vraie app, et les cours marchent HORS-LIGNE.

PAGES :
  index.html     -> Accueil : plan de l'annee, echecs, calendrier, rituels
  revision.html  -> Cours complets (48 chapitres) : lecon + exercices + corrections,
                    ecoute vocale, et boutons "Compris / A revoir" (progression)
  qcm.html       -> QCM interactifs auto-corriges (144 questions, toutes matieres)
  flashcards.html-> Cartes memoire a repetition espacee (144 cartes)
  progres.html   -> Progression par matiere + minuteur Pomodoro + carnet d'erreurs
  examens.html   -> 4 examens blancs du regional + corriges (PDF)
  youssef.html   -> Coran : Sourate Yusuf, texte + explication en arabe, ecoute verset par verset
  data.js        -> banque de QCM et flashcards
  sw.js, manifest.json, icons/ -> application installable hors-ligne

NOUVEAU (onglet Maths) :
  - Grapheur interactif GeoGebra (Graphique / Geometrie / Calculatrice) dans Revision > Maths.
  - Une video de cours (prof) dans chaque lecon de maths (bouton Cours en video).
  - Necessite une connexion internet (GeoGebra + YouTube).

NOUVEAU :
  - Gamification : XP, niveaux et badges (gagnes en faisant QCM/cartes/Pomodoro).
  - Tableau de bord (page Progres) : carte de maitrise, courbe de scores, temps d'etude.
  - QCM : mode examen chronometre + defi du jour (10 questions, communes chaque jour).
  - Page Outils : calculateur de moyenne (coefficients reels) + simulateur de note du Bac,
    formulaire de formules cherchable, et recherche globale sur tout le site.

NOTES :
  - Tout ton travail (progression, cartes, Pomodoro, carnet, cases) est sauvegarde
    dans TON navigateur (prive a ton appareil).
  - Le texte de la Sourate Yusuf et l'audio (Coran) se chargent depuis des sources
    en ligne fiables : connexion internet requise pour ces deux-la.

v160 — Académie d'échecs « grand maître » + rappels automatiques
- 979 problèmes de mat (en 3 à 7 coups) prouvés par Stockfish 17.1 : chess-puzzles.js.
- 6 nouveaux niveaux (31 à 36) : combinaisons, mat en 4, 5, 6-7, sacrifices, coup calme.
- « Problèmes classés » : série illimitée adaptée au niveau, classement Elo.
- Rappels de révision : notify.js (bannière automatique, demande au premier toucher),
  réglages dans Progrès. Serveur de rappels : voir GUIDE-configuration.txt (partie 4).

v161 — Rappels 100 % automatiques, sans serveur
- Chrome/Edge : demande d'autorisation ouverte dès l'entrée.
- Appli installée : rappels envoyés par l'appareil lui-même (Periodic Background Sync), même fermée.
- Pastille sur l'icône. Serveur de rappels devenu facultatif (iPhone uniquement).

v162 — Flamme 🔥, régional, défis entre amis, échecs tactiques
- streak.js : série façon Duolingo (flamme dans la barre, carte sur l'accueil, semaine,
  gel de série ❄️, paliers, célébration). Elle se prolonge en TRAVAILLANT (10 XP/jour).
- atelier.js (page Examens) : atelier de rédaction du régional — français, arabe,
  histoire-géo, éducation islamique ; copie tapée ou en photo ; correction critère par critère.
- oeuvres-cards.js : 158 cartes mémoire sur les 3 œuvres (page Cartes).
- social.js : défis QCM et échecs par lien WhatsApp, ligue de la semaine (Progrès).
  Ligue : voir GUIDE-configuration.txt (partie 5) (2 minutes, une seule fois).
- chess-tactics.js : 459 problèmes tactiques (fourchette, découverte, clouage/enfilade,
  combinaisons) ; problème du jour ; « Mes erreurs à corriger » ; « Jouer la position ».
- Correctif : plus de rechargement de page à la toute première visite.

v163 — Design mobile + synchronisation du compte
- En-tête refait : une seule ligne sur tous les écrans (320 px → grand écran), contrôles
  homogènes (★ · 🔥 · thème · avatar · ☰), passage automatique au menu ☰ quand les liens
  ne tiennent plus. Plus aucune page ne déborde sur le côté (audit 11 pages × 6 largeurs).
- Progrès : titres de chapitres lisibles sur téléphone ; menu du Pomodoro stylé.
- Accueil : marges du titre de section ; Atelier : matières sur 2 colonnes sur téléphone.
- sync.js : la flamme, les niveaux d'échecs, le classement, « Mes erreurs », l'XP/badges,
  le problème du jour, la ligue et l'atelier suivent le compte sur tous les appareils
  (document Firestore users/{uid}, déjà autorisé — rien à configurer).

v255.1 — EXTENDED DEEP REASONING (v255.0.1 conservée)
  • Physique déterministe résolue EN LOCAL avec la simulation (fini l'attente de 176 s et le passage à l'IA de secours).
  • Points critiques faux dans le texte de l'IA : détectés ; la section ET ses conséquences (variations, extremums) sont recalculées ; nombres décimaux si l'énoncé est décimal.
  • Budget global des appels IA : 60 s client (inactivité 25 s), 45 s serveur ; relance et secours seulement s'il reste du temps ; badge exact.
  • Suites (récurrences affines, formes explicites) et logique (tables, tautologies, négations, quantificateurs, CNS) résolues et prouvées localement.
  • Panneau « Objectifs » en direct : vrais nœuds du graphe, repliable ; figures natives (tangente, solutions, termes d'une suite).
  • Serveur modifié (functions/api/chat.js) : redéployé automatiquement avec Pages.
  • Détails : RAPPORT_V2551.md.

v255.0.1 — CORRECTIONS DE L'AUDIT INDÉPENDANT DU MOTEUR DE RAISONNEMENT (correctif minimal, v255 conservée)
  • Physique : un solide qui s'arrête avant la fin n'a plus une « énergie cinétique négative » ; arrêt calculé et confirmé.
  • Nombre de solutions exact : racines doubles, extremums, bornes ouvertes ou fermées (avant : (x − 0,123)² = 0 donnait 0 solution).
  • Aucun objectif supprimé par le budget ; plus de validation « complète » si une question n'est pas traitée.
  • Cache : plus de « f(2) » réutilisé pour g ; ±∞ conservés.
  • Tangente sans abscisse : demandée, jamais inventée ; fonction constante ; objectifs sans outil (parité, intégrale…) confiés au modèle.
  • f(1) de (x² − 1)/(x − 1) n'existe pas, même après simplification.
  • Statuts : preuve exacte / contrôle numérique / non vérifié.
  • Tests portables : cd tests && npm ci && npx playwright install chromium && node run-all.mjs
  • Serveur inchangé (rien à redéployer côté backend).

v255 — DEEP REASONING ENGINE, livraison 1/2 (aucune fonction retirée ; v254.1 conservée)
  • brio-reason.js : un exercice en plusieurs questions devient un graphe de sous-problèmes (dépendances, méthodes, vérifications).
  • Chaque résultat a une provenance, des conditions et un statut (vérifié, calculé, incertain, incohérent, échec, à rédiger).
  • Vérifications indépendantes : substitution, taux d'accroissement, deux méthodes, unités, domaine, contre-exemple.
  • Tout est vérifié → réponse de Brio sans IA. Sinon, les résultats vérifiés sont imposés au modèle puis corrigés AVANT l'affichage (plus de texte barré).
  • Coupe-circuit : après 3 échecs du serveur IA, plus d'appel pendant 1 minute ; plus de tentatives cumulées navigateur × serveur.
  • Tests : v255-reason 39, v255-flow 20, v255-bench 5. Banc réel en production (v254.1) : voir RAPPORT_V255.md.
  • Pas de changement du serveur : functions/api/chat.js inchangé (rien à redéployer côté backend).

v254.1 — CORRECTIF CRITIQUE DE PRODUCTION (aucune refonte ; tout v254 conservé)
  • Badge : affiche l'abonnement réel ; une erreur d'IA ne le fait plus passer en « IA gratuite » (suffixe « IA de secours » / « calcul local »).
  • Erreurs classées (auth, droits, quota, débit, requête, serveur, délai, réseau, réponse vide…) ; 1 seul nouvel essai pour les erreurs passagères ; aucun contournement de quota.
  • En panne : étude de fonction / physique calculées localement, avec l'avertissement et « Réessayer avec l'IA ».
  • Message d'échec avec HTTP, quota, version serveur/page ; PB_aiDiag() dans la console ; en-tête X-Brio-Version côté serveur.
  • Historique envoyé allégé (figures résumées, ≤ 120 000 caractères).
  • Corrigés aussi : « fonction carré » rattachée à tort à la fonction de la conversation ; figures du modèle cassées par la normalisation des maths ; bouton « Régénérer » absent des réponses longues.
  • REDÉPLOYER functions/api/chat.js (backend). Tests : 619 PASS / 0 FAIL (42 suites). Le résultat « 565/565 » de v254 était faux (v249 échouait).
  • Cause exacte en production : NON CONFIRMÉE sans accès — voir RAPPORT_V2541.md.

v254 — COGNITIVE CONSISTENCY & INTELLIGENCE RELIABILITY (aucune fonction retirée ; publicités, anciennes vidéos et caches audio inchangés)
  • brio-cognition.js : registre des objets de CHAQUE conversation, références résolues (« la première fonction », « compare-les », « cette fonction »)
    et figées ; référence introuvable → question. Faits scientifiques à identifiant transmis au modèle ; le TEXTE est contrôlé (limites, numérateur,
    monotonie, extremums, dérivée, valeurs, asymptotes, fonction étrangère) : affirmation fausse barrée + correction.
  • Plus jamais la parabole d'exemple : courbe exacte + tangente mobile (brio-visgen.js), trigonométrie cercle + sin + cos + tan, physique native
    (4 forces, zone non atteinte, temps d'arrêt). Toute figure passe un Visual Truth Gate.
  • Figures placées dans LEUR section ; g′ jamais renommée f′ ; tableau comparatif construit depuis les faits.
  • Réponses tronquées signalées (raison de fin du fournisseur) avec « Continuer la réponse » ; repli vers l'IA gratuite annoncé avec sa raison.
  • Rendu : ~~barré~~, formule non fermée qui n'absorbe plus la suite, liens profonds #lz-…&sec=… ; réflexion avec statut et durée réels.
  • Vidéo : entité résolue transmise au dossier, objectifs non couverts affichés, plus de décor (sablier, globe), « À RETENIR » au lieu de « FORMULES » en histoire.
  • Tests : v254-repro (15), v254-flow (12), v254-cognition (18), v254-server (6) ; régression 565/565 + v254-server 6/6. IA SIMULÉE : non validé en production.

v253 — PRODUCTION INTEGRATION & INTELLIGENCE RELIABILITY (aucune fonction retirée ; publicités, anciennes vidéos et caches audio inchangés)
  • Routeur unifié (brio-router.js) : une seule décision par demande, priorités explicites, traces sans contenu (localStorage brio_routes).
    Une demande de vidéo n'est plus captée par le traceur de courbe ; une demande envoyée pendant la fin d'une réponse n'est plus perdue.
  • 7 échecs signalés en v251 rejoués depuis l'interface : v252 7/15 → v253 15/15 (tests/v253-repro.test.mjs, IA simulée).
  • Physique : forces lues correctement (« frottement de 10 N et force motrice de 2 N » était inversé), énoncé complet résolu (plus « Ec = 9 J » seul),
    valeur fausse du modèle barrée et corrigée, simulation v2 interactive (curseurs, vecteurs, Ec(x), arrêt).
  • QCM à identifiants stables ; corpus indépendant calculé à la main + tests de propriétés (oracles numériques, intégration d'Euler).
  • Chat : courbe conservée après un message / rechargement ; figures placées au passage qu'elles expliquent ; légendes depuis les objets dessinés ;
    liens revision.html#lz-… ouvrent le bon chapitre ; vidéo d'histoire : le plan du modèle devient une vidéo.
  • Morphings forme canonique et dérivée d'un quotient (chat), zoom caméra sur un point exclu (vidéo), titres jamais coupés en pleine phrase.
  • 11 anciennes définitions mortes retirées d'app.js. Tests : v253-repro (15), v253-oracle (22), v253-flow (12), v253-integrity (9). Régression complète 546/546. Rapport : RAPPORT_V253.md.

v252 — GENERATIVE VISUAL & MOTION INTELLIGENCE (sous-lots A, B, C livrés ; D partiel ; aucune fonction retirée ; publicités et caches audio inchangés)
  • Nouveau moteur brio-scene.js : VisualSpec v2 (paramètres, grandeurs dérivées, régimes, panneaux, objets, timeline), graphe réactif
    (seuls les descendants d'un paramètre modifié sont recalculés), cas dégénérés explicites (a = 0 : ni sommet ni discriminant).
  • Chat : parabole à curseurs a, b, c (recalcul local, 0 appel IA), morphing de la décomposition (x²+1)/(x−1) → x + 1 + 2/(x−1),
    scène composée par le modèle (ex. cercle → sinus) vérifiée avant affichage ; thème clair/sombre ; téléphone : panneaux empilés.
  • Tracé adaptatif (valeurs interdites, trous, découpage), placement des étiquettes par coût (graduations comprises).
  • Vidéo : mêmes scènes et même morphing, transitions ancrées sur les mots de la narration ; titre de fin renvoyé à la ligne.
  • h(x) = (x²−1)/(x−1) : « pas d'asymptote verticale en 1 ; la courbe est la droite y = x + 1 privée de (1 ; 2) ».
  • Tests : tests/v252-scene.test.mjs (33), tests/v252-flow.test.mjs (11) ; régression complète 488/488. Rapport : RAPPORT_V252.md.

v251 — SCIENTIFIC VIDEO ENGINE (aucune fonction retirée ; publicités, anciennes vidéos et caches audio inchangés)
  • Une seule source de vérité (modèle scientifique) pour calculs, scènes, figures, narration et QCM.
  • Tableau de variations universel (données structurées) : valeurs sous la bonne abscisse, −∞ ‖ +∞, toutes les flèches ; même composant
    dans le chat et dans les vidéos.
  • Planificateur conditionnel : aucune scène ni phrase sur un extremum ou une asymptote qui n'existe pas ; trou (cercle ouvert) ;
    x³ : dérivée nulle sans extremum ; point de tangence toujours dans le repère.
  • Moteur de physique : théorème de l'énergie cinétique calculé (travaux, ΔEc, vitesse finale, arrêt si impossible), simulation locale,
    exercice vérifié ; g jamais supposé.
  • Contrôle avant la voix : affirmations de la narration, valeurs physiques, couverture des objectifs demandés.
  • Chat : tableau et courbe calculés ajoutés aux études de fonction, formules séparées, export Markdown avec figures.
  • Corrigés : format vertical d'un message précédent perdu ; « application numérique » ouvrait la vidéo vitrine.
  • Tests : tests/v251-science.test.mjs (31), tests/v251-flow.test.mjs (8). Rapport : RAPPORT_V251.md.

v250 — CORRECTION CRITIQUE DU MOTEUR VIDÉO (aucune fonction retirée ; publicités et caches audio inchangés)
  • Cause de « Chat-approfondie-vertical.mp4 » démontrée : titre tiré de « …sur le chat » ; l'approfondissement ne recevait
    ni la fonction ni le contenu ; QCM jamais vérifiés ; domaine « culture générale » ; contexte perdu. Détails : RAPPORT_V250_VIDEO.md.
  • brio-vplan.js : dossier pédagogique (sujet exact, références à la conversation, sinon question de précision), étude de fonction
    CALCULÉE par Brio (0 appel IA), contrôle scientifique avant toute voix (QCM recalculés, exercices hors sujet retirés, photos
    décoratives retirées en maths/physique).
  • Moteur vidéo : asymptotes, droite des réels, écart courbe/asymptote, branches colorées selon les variations, tangente mobile
    avec son équation, courbes jamais reliées à travers une asymptote, figures qui ne recouvrent plus les équations en 9:16.
  • Corrigé : figures perdues à l'enregistrement, frise/carte perdues, « vidéo sur la fonction précédente » pris pour « annule ».
  • Tests : tests/v250-vplan.test.mjs (33), tests/v250-flow.test.mjs (15). Vidéos rendues avec voix SIMULÉE (pas des exports définitifs).

v249 — Visual Intelligence & Conversational Renderer (aucune fonction retirée)
  • brio-render.js : réponses rendues PAR BLOCS (titres, listes imbriquées, tableaux alignés, citations, code, formules, figures) ;
    pendant la diffusion, les blocs terminés ne bougent plus ; tout HTML écrit par le modèle reste du texte.
  • brio-visual.js (chargé à la demande) : figures CALCULÉES par Brio à partir d'une description déclarative :
    courbes (asymptotes, points exclus), tangente mobile, racines, intersections, tableau de variations, arbres de probabilités,
    forces, frises, cartes de causes, vecteurs, rotation, énergie cinétique ; curseurs recalculés sur l'appareil (0 appel IA).
  • Dérivée / équation / système résolus localement : la réponse arrive avec sa figure.
  • Chat : réponses sans bulle, actions Copier · Écouter · Régénérer · Signaler (+ « ⋯ »), bouton « Revenir à la réponse »
    pendant la diffusion, arabe en RTL.
  • Confidentialité : la relecture d'une résolution tirée d'une PHOTO partait encore vers Puter / Pollinations → serveur Brio uniquement.
  • Corrigé : statut « interrompu » jamais enregistré ; figures prises pour des fichiers de code.
  • Tests : tests/v249.test.mjs (26), tests/bench/visual-val.json (1re exécution 13/16 conservée). Régression 357/357.
  • Détails : BRIO_CORE_CONTEXT.md.

v248 — Brio Core, LOT B terminé (moteur symbolique) + expérience de chat, 1re étape (aucune fonction retirée)
  1. brio-symbolic.js : moteur de calcul symbolique propre à Brio (AST, fractions exactes, aucun eval) — simplification
     avec conditions (x/x = 1 pour x ≠ 0, √(x²) = |x|), développement, factorisation, équations du 1er et 2e degré,
     rationnelles (valeurs interdites), avec racine (élévation au carré + vérification des solutions parasites), valeur
     absolue, systèmes 2×2 et 3×3, dérivées usuelles avec domaines de définition et de dérivabilité, suites
     arithmétiques et géométriques, valeurs trigonométriques exactes, vecteurs, analyse dimensionnelle.
     Résolution complète → réponse pas à pas sans IA (« 🧮 Calcul Brio ») ; résolution partielle → faits fournis à l'IA.
  2. Réflexion de Brio : affiche UNIQUEMENT les opérations réellement effectuées (intention, calcul, recherche,
     vérification, sources, outils), avec un vrai chronomètre ; étapes repliables sous la réponse ; plus de phrases qui
     défilent toutes seules.
  3. Sélecteur de génération compact dans la barre du tuteur (« Rapide et polyvalent » / « Adaptatif et scientifique »),
     « À propos des modèles » séparé, feuille du bas sur téléphone, clavier ; « Mon diagnostic » reste dans « Ma mémoire Brio ».
  4. Confidentialité : photos et documents joints analysés UNIQUEMENT par le serveur Brio (compte connecté) ; plus jamais
     par Puter ou Pollinations.
  5. Corrections : les blocs de code des réponses perdaient leurs délimiteurs ``` ; bouton « retour à la ligne » ;
     ligatures désactivées dans le code (=> ne devient plus ⇒) ; formules et tableaux défilent sans élargir la page.

v247 — Brio Core, LOT B (1re partie) : moteur documentaire, graphe pédagogique, outils et fournisseurs sécurisés (aucune fonction retirée)
  1. brio-knowledge.js : recherche locale BM25 dans les vraies ressources du site (cours découpés en définitions,
     propriétés, exemples, pièges, méthodes, exercices + corrigés ; fiches ; QCM ; examens avec barème) — 8 matières,
     français et arabe, synonymes bilingues, fautes de frappe, notations. Index : knowledge/ (tools/kb-build.mjs).
     Validation : bon chapitre en 1re position 64 % → 97 % (requêtes manuelles), 30 % → 61 % (banque de QCM).
  2. Brio 2.0 : une définition ou un énoncé demandé tel quel est servi depuis le cours (« 📖 Cours Brio », sans IA,
     sans quota) ; sinon le modèle reçoit les passages pertinents numérotés et la note « Sources Brio » est cliquable.
     Indication discrète de l'origine : 🧮 Calcul Brio · 📖 Cours Brio · ✨ IA.
  3. Graphe pédagogique (maths, PC) : 30 relations relues à la main et justifiées par un passage du cours ;
     prérequis fragiles (maîtrise mesurée) fournis au modèle pour une remédiation.
  4. Sécurité : outils non répertoriés refusés ; actions sensibles refusées quand un document ou des passages du cours
     sont fournis (sauf demande de l'élève) ; services gratuits (Puter, Pollinations) : ni prénom, ni mémoire, ni profil.
  5. Serveur : au plus AI_MAX_ATTEMPTS (3) appels réels aux fournisseurs par requête (avant : jusqu'à 2 × le nombre de clés),
     comptés dans les indicateurs administrateur.

v246 — Brio Core, LOT A : compréhension des demandes, routeur, calcul local, contrats d'outils, mesures (aucune fonction retirée)
  1. brio-core.js : classe chaque demande (14 intentions, français et arabe, matière, complexité, confiance) et choisit la
     stratégie AVANT tout appel IA : LOCAL (calcul complet fait par Brio, aucun appel, quota non consommé), RETRIEVAL
     (notion du cours : 3 sources, sans profil, 1100 jetons), HYBRID (IA + calculs exacts de Brio), DEEP (photo,
     démonstration, problème, mode Raisonnement). Brio 2.0 seulement ; Brio Classic garde le comportement v245.
  2. Calcul local exact : arithmétique, conversions d'unités, 9 formules (Ec, Epp, poids, travail, puissance, n = m/M,
     C = n/V, vitesse moyenne, Q = m c ΔT). Aucune valeur supposée (g, angle) ; question à plusieurs parties → modèle.
  3. Outils contrôlés : un document joint ne peut plus déclencher une navigation, une écriture en mémoire ou un
     changement d'apparence que l'élève n'a pas demandés ; pages et paramètres validés.
  4. Mesures : par compte (BrioCore.metrics) et sur le serveur (activité, tranche de latence, réponses locales) ;
     page administrateur « Usage de l'IA » (/api/ai-stats) ; coût estimé si AI_PRICE_IN / AI_PRICE_OUT sont renseignés.
  5. Corrections : compteurs ai_usage remis à zéro chaque jour ; liens internes vers le cours cliquables dans le tuteur.
  6. BRIO_CORE_CONTEXT.md : état du moteur pour poursuivre le développement. Banc d'essai : tests/bench/.

v245 — Brio 2.0 : sélecteur de générations, moteur adaptatif, Video Intelligence 2.0 (aucune fonction retirée)
  1. Sélecteur de génération dans le tuteur (brio-models.js, registre extensible) : Brio Classic (comportement historique)
     et Brio 2.0 (par défaut pour une nouvelle conversation). Choix mémorisé PAR conversation, distinct des modes
     Assistant / Raisonnement / Vidéo IA. Seules les capacités réellement codées et testées sont affichées.
  2. brio-intel.js : maîtrise de chaque chapitre calculée à partir des preuves (QCM, examens corrigés, carnet d'erreurs,
     cartes, profil), pondérées par fiabilité, difficulté et récence ; diagnostic expliqué (« Mon diagnostic ») ;
     recommandations avec prérequis ; réévaluation après chaque nouvelle preuve ; contexte compact (≤ 900 caractères)
     envoyé à Brio 2.0. Respecte la pause mémoire et l'isolation des comptes (brio_intel_v1 rattaché au compte).
     Rattachement d'un texte au bon chapitre : 56 % → 78 % sur la moitié « contrôle » de la banque de QCM.
  3. Brio 2.0 : profondeur de raisonnement selon la question, sources du cours numérotées (citations inventées retirées),
     calculs revérifiés et UNE passe de correction automatique si une erreur est détectée.
  4. Quota serveur (ai-guard.js) : réservation ATOMIQUE avant l'appel au modèle (Firestore commit conditionnel) ;
     80 requêtes simultanées → 60 acceptées, compteur = 60 (v244 : 80 acceptées, compteur = 1). Sans compte de
     service ou Firestore indisponible : refus 503 (fail-closed) sauf administrateur ; AI_QUOTA_FAILOPEN=1 rétablit
     l'ancien comportement. Règle Firestore ai_usage : lecture/écriture client interdites (inchangée depuis v244).
  5. Video Intelligence 2.0 : brio-vscript.js (format de scénario BVS v1 : objectifs, progression intuition →
     formalisation → exemple / contre-exemple → question → bilan, figures calculées, actions synchronisées sur un mot
     de la narration) + validateur (structure, synchronisation, calculs revérifiés, questions, durée) AVANT le rendu.
     Nouvelle figure « fig2 » dans brio-video.js : courbes, points, tangentes, sécantes animées, aires, plans inclinés,
     blocs, forces, signe du travail, barres d'énergie, arbres, étiquettes calculées. 3 pilotes : nombre dérivé
     (maths), théorème de l'énergie cinétique (physique), remédiation personnalisée (signe du travail, construite à
     partir du diagnostic). Lecteur : bouton « 🎯 Un exercice ciblé ». En Brio 2.0 + mode Vidéo (maths/PC, français),
     l'IA produit un scénario BVS ; refusé → 1 réparation → sinon ancien format (1 à 2 requêtes de plus).
     Interrupteur : localStorage brio_bvs_off = 1. Caches audio des vidéos 1–4 non modifiés.

v244 — Brio Intelligence 2.0, LOT 1 : sécurité, fiabilité et mémoire (aucune fonction retirée)
  1. /api/chat (serveur) : plan Premium RELU dans Firestore et quota quotidien PAR COMPTE compté sur le serveur
     (AI_FREE_DAILY = 60 requêtes/jour par défaut pour un compte gratuit, AI_PREM_DAILY = 800 anti-abus) ; requêtes
     bornées (60 messages, 200 000 caractères, 8 photos, 4,5 Mo par photo, schémas d'image contrôlés) ; consignes du
     SERVEUR toujours placées en premier (public mineur, documents = données jamais instructions, aucune invention) ;
     mesures anonymes dans ai_usage/{uid} (compteurs, durée, volume — aucun contenu). Nouveau : functions/api/ai-guard.js.
     Sans compte de service : quota désactivé (en-tête X-AI-Quota: off), l'IA continue de fonctionner.
  2. Personnalisation codée en dur supprimée : le tuteur ne suppose plus l'établissement « Fès City » ni l'objectif 17,5/20
     pour tous les élèves ; seul le profil de l'élève (ou ce qu'il dit) personnalise.
  3. brio-verify.js : vérification déterministe des calculs (notation française, 200 000, ×, ², √, 10^-3, LaTeX simple,
     chiffres arabes). Corpus : 18/18 erreurs détectées, 0 fausse alerte sur 44 égalités justes et sur les 2 744 égalités
     des corrigés du site (l'ancien vérificateur : 4/18 et 49 textes du site signalés à tort).
  4. Isolation des comptes sur un appareil partagé (auth.js, sync.js) : un autre compte ne voit ni n'importe les
     conversations, la mémoire, les erreurs ou les copies du précédent ; déconnexion = appareil vierge ; les données
     locales sont rendues au bon compte quand il revient.
  5. « Ma mémoire Brio » (bouton dans le compte) : voir, modifier, supprimer, tout effacer, désactiver la mémoire.
  6. Tests reproductibles : tests/ai-server.test.mjs, tests/verify.test.mjs, tests/verify-corpus-site.test.mjs,
     tests/owner-isolation.test.mjs, tests/memory-ui.test.mjs. Règles Firestore : bloc ai_usage explicite (déjà
     interdit par défaut : redéploiement facultatif).

v243 — Vidéo 4 « Master Edition » (≈ 28 s ; Vidéos 1, 2 et 3 inchangées ; ancien cache « promo4_v4 » conservé)
  1. Nouvelle narration (≈ 50 mots, Nicolas puis Élodie, SANS le narrateur Studio) et 6 scènes propres à la Vidéo 4
     (sc.v4, dessinées par drawV4) : « Ta copie vaut combien sur 20 ? » (?/20 tracé à l'encre rouge) → la même feuille
     devient le viseur → un flash → lecture → la vraie page « Vérifie ce que Brio a lu » → correction sur la copie,
     caméra synchronisée sur « valide / signale / repère » → 14,5 / 20 (note indicative) puis barème de la question 3
     (0,50/0,50 · 0/0,50 · 0,25/0,75 · 0/0,25 = 0,75/2) → copie modèle (Puisque · D'après · Or · Donc, −200 000 J)
     → vrai logo (icons/brio.svg), « Brio. Chaque point compte. », « Découvre Brio gratuitement », Lien en bio.
  2. Exactitude : plus de « Barème officiel » ni de « corrigé officiel » pour le DS (sujet Brio non officiel) ;
     examens.html : copie modèle « rédigée à partir du corrigé du sujet » et « Voir le corrigé du sujet » quand le
     sujet n'est pas officiel (inchangé pour les sujets officiels). Mention « Démonstration » à l'écran.
  3. Rythme : coupes sur les temps de la musique (112 BPM, durées arrondies à 2 temps) ; respiration musicale sur la
     copie modèle ; effets sonores propres (plume, déclencheur, trois notes douces, carillon) ; pas de whoosh répétitif.
  4. Son : mastering de la Vidéo 4 à −15 LUFS intégrés (BS.1770) + limiteur à anticipation (crête ≤ −2 dBFS).
  5. Sous-titres (Vidéo 4) : jamais de bulle vide au changement de page, pages de 2 lignes max, pas de mot isolé.
  6. Robustesse : polices et images vérifiées avant le rendu (sinon arrêt propre, aucun MP4 incomplet) ;
     débit 8 Mb/s en 1080 × 1920. Cache audio « promo4_v5 » : environ 310 caractères à générer une seule fois.

v242 — Vidéo 4 : corrections avant publication (Vidéos 1, 2 et 3 inchangées ; voix et cache « promo4_v4 » inchangés)
  1. Plus d'écran « squelette » : la phase « Barème étape par étape » et la scène « Copie modèle » sont des cartes
     dessinées en grand (lisibles, sans dépendre d'une image) : barème réel de la question 3 (0,5/0,5 ✓ · 0/0,5 ✗ ·
     0,25/0,75 ◐ · 0/0,25 ✗ = 0,75/2), puis la copie modèle réelle (Puisque, D'après, Or, Donc, résultat −200 000 J
     en gras). Chargement des captures de toutes les vidéos plus robuste : 2 nouvelles tentatives, 30 s au lieu de 12 s.
  2. Viseur photo : bord gauche de la feuille à 10 px du bord de l'écran (le « E » d'« Exercice 2 » n'est plus rogné).
  3. Musique de la Vidéo 4 : gain ×1,15 sur le bus musique (ducking et effets inchangés).

v241 — Vidéo promo n°4 « Correction photo de copie /20 » (Reel 9:16, ≈ 33 s, français) + corrections du site
  1. Sélecteur : Vidéos 1, 2, 3 inchangées + « Vidéo 4 — Correction photo de copie /20 ». Chat : « fais la vidéo 4 »,
     « pub sur la correction photo de copie »… ; « fais un reel sur Brio » est maintenant reconnu.
  2. Scènes : la copie sur le bureau (« 10/20 ? 16/20 ? ») → appareil photo, déclencheur, faisceau de scan → vraie page
     « Vérifie ce que Brio a lu » → la copie en grand avec les annotations Brio (vert ✓ théorème bien posé, jaune !
     W(P) = W(R) = 0 à justifier, rouge ✗ erreur de signe) → vraie note 14,5 / 20 « Bien » et barème par étapes
     (0,5 + 0 + 0,25 + 0 = 0,75 / 2) → vraie copie modèle (Puisque, D'après, Or, Donc… W(f) = −200 000 J) → fin.
  3. Exemple vérifié : DS n°1 de PC, ex. 2 Q3 (m = 1000 kg, v₀ = 20 m/s, Ec(i) = 200 000 J, W(f) = −200 000 J).
     Copie manuscrite (police Kalam, feuille Seyès) et retour du correcteur = démonstration produite par
     tools/promo-shots.mjs (faux PB_rawAI) ; notes des 13 questions : 5,5 + 4,75 + 4,25 = 14,5 / 20.
  4. Voix : « quatorze virgule cinq sur vingt » envoyé en toutes lettres ; cache IndexedDB « promo4_v4 ».
  5. Corrections du vrai site (examens.html) : les annotations sur la photo de la copie étaient décalées (la photo était
     réduite à 132 px par la règle .corr-shots img alors que les zones annotées gardaient toute la largeur) ; la mention
     (« Bien ») était collée au message ; notes affichées à la française (14,5 / 20, 0,75/2).

v240 — Vidéo 3 « La veille du contrôle » : corrections avant publication (Vidéos 1 et 2 inchangées)
  1. Voix : l'accroche est une seule phrase, envoyée telle quelle (« Vingt-deux heures quarante-sept, contrôle de physique
     demain, et tu bloques encore ? ») ; « jour J » remplacé par « jusqu'à demain matin » ; fin : « Tu peux commencer
     gratuitement sur Brio. » (plus de « Brio est… »). Texte voix exact par phrase (vsay). Cache IndexedDB « promo3_v2 ».
  2. Réponse de l'IA : données explicites (v_B² = 2 g AB sin α = 20 m²/s², frottements négligés sur AB, comme dans le
     corrigé du contrôle), calcul (0,50 × 20) / (2 × 4,0) = 10 / 8 = 1,25 N ; plus de réponse donnée dans l'exercice.
  3. Compte à rebours en temps réel (1 seconde par seconde, 9 h 12 min 47 s → 46 s → 45 s…).
  4. Date du contrôle au format JJ/MM/AAAA (capture faite avec un navigateur en français).
  5. Scène IA : bulle courte (« Explique-moi mon erreur (−2 pts) : « …Calculer f. » ») — vraie amélioration du site :
     le bouton « Comprendre avec Brio » affiche désormais une bulle courte, l'IA reçoit toujours le contexte complet ;
     puis clic sur « Vidéo IA » et la vraie vidéo du moteur Brio, en arabe (formule écrite, voix de Hoda).
  6. Écran final : « Gratuit pour commencer / Premium : 49 DH / mois / Cash Plus, sans carte bancaire » sur 3 lignes
     lisibles (25 px), dans la zone sûre.

v239 — Vidéo promo n°3 « La veille du contrôle » : mode Contrôle demain + IA Brio (Reel 9:16, ≈ 35 s, français)
  1. Sélecteur : Vidéo 1 (lancement), Vidéo 2 (cours, examens blancs, régionaux), Vidéo 3 (veille du contrôle).
     Depuis le chat : « fais la vidéo 3 », « reel sur l'IA Brio », « contrôle demain », « veille de contrôle »…
  2. Scènes : écran verrouillé 22:47 + rappel « Contrôle de physique · demain 8 h 00 » + compte à rebours + « je bloque »
     → mode Contrôle demain (vraie page : matière, date, chapitre, plan en 4 étapes) → résultat du contrôle blanc
     (note estimée 13,5/20, « les 3 erreurs qui t'ont coûté le plus de points ») → « Comprendre avec Brio » ouvre
     l'IA Brio, dont la réponse s'écrit à l'écran (méthode pas à pas, formule, piège, exercice) → fin : logo,
     @brio.bac, plan-de-bataille1.pages.dev, « Envoie-la à ton binôme • Lien en bio », mention Premium discrète.
  3. Démonstration : la note et les 3 erreurs sont celles d'un élève fictif (plan enregistré dans le navigateur, sur
     de vraies questions du contrôle « Travail et énergie cinétique ») ; la réponse de l'IA est un exemple rédigé et
     vérifié (1,25 N ; 4 000 N), servi par un faux /api/chat dans tools/promo-shots.mjs. Pour une réponse réelle,
     refaire la capture « v3-ia » sur le site en ligne.
  4. Moteur : marge intérieure gauche/droite dans le téléphone (bords prolongés, sans couture) et bornes de contenu
     (bx) : le zoom ne rogne plus jamais une feuille — corrige aussi le micro-rognage de l'examen blanc de la Vidéo 2
     (et le zoom sur la formule, qui garde l'encadré entier). Effet « réponse qui s'écrit » (rev) avec curseur.
     Sous-titres : jamais de « : », « ? », « ! » en début de ligne. Cache IndexedDB propre à la Vidéo 3 (« promo3 »).
     Voix : « 22 h 47 », « sur 20 », « 3 erreurs », « 8 h » en toutes lettres ; chiffres dans les sous-titres.

v238 — Vidéo promo n°2 « Cours, examens blancs et régionaux » (Reel 9:16, ≈ 40 s, français)
  1. Sélecteur dans la carte vidéo : « Vidéo 1 — Lancement Brio » (inchangée : Reel / Vitrine, FR / AR) ou
     « Vidéo 2 — Cours, examens blancs et régionaux » (Reel 9:16 en français). Depuis le chat : « fais la vidéo 2 »,
     « pub spécial cours et examens », « examens blancs », « régionaux »…
  2. Scènes (uniquement de vraies pages de Brio, promo/v2/v2-*.jpg) :
     • accroche : PDF scannés flous / incomplets / sans corrigé (tampons) → coupure nette sur le vrai logo ;
     • cours « Travail et énergie cinétique » (Physique-Chimie) : choix de la matière, puis la leçon (question de
       départ, construction pas à pas) et zoom sur la formule encadrée ;
     • examen blanc : devoir surveillé n°1 de PC, en-tête « Sujet d'entraînement rédigé par Brio — Non officiel »,
       barème par question, puis le corrigé qui apparaît sous la question et la méthode du théorème ;
     • régionaux officiels : liste des 32 sujets (7 régions, 2021 à 2025), « Voir le corrigé », Régional Fès-Meknès
       2024 (français) et sa vraie feuille d'impression A4 (rendu d'impression de exam-sheet.js) ;
     • fin : logo, @brio.bac, plan-de-bataille1.pages.dev, « Enregistre pour tes révisions • Lien en bio », mention
       discrète « Gratuit pour commencer · Premium 49 DH / mois (Cash Plus) ».
  3. Caméra par images-clés (défilements lents, pauses, zooms), projecteur doré sur la zone commentée, toucher animé,
     badges synchronisés avec la voix (la ligne de scène s'efface avant eux). Voix Nicolas / Élodie / voix de fin,
     cache IndexedDB propre à la Vidéo 2 (espace « promo2 »). Phonétique : A4 → « A quatre », SM, SVT, BIOF.
  4. Même musique et même mixage que la Vidéo 1 (accord final dès l'écran de fin) ; micro-effets : tampons,
     souffles de défilement, clics, carillon à l'apparition du corrigé, papier à l'impression.
  5. tools/promo-shots.mjs régénère aussi les 7 captures de la Vidéo 2.

v237 — Vidéo promo : version finale (prononciation, musique audible, vrai logo, retouches)
  1. Prononciation : plus de tiret « Bri-o » (texte envoyé : « Brio », language_code fr ; variable BRIO_SAY
     dans brio-voice.js → 'Briyo' si une voix coupe le mot). « QCM » → « Q C M » avec une seule espace
     avant « corrigés ». Cache IndexedDB des voix versionné (TTSS 's3') : les anciennes prises sont ignorées.
  2. Musique Uplifting Pop-Tech 112 BPM, Ré majeur / Si mineur, Dmaj9 → Aadd9 → Bm9 → Gmaj7 : Rhodes +
     réverbération stéréo, mélodie pluck filtrée à 2,2 kHz, basse sine+triangle filtrée à 200 Hz, kick rond,
     snap sur 2 et 4, shaker. Accroche : accords + pulsation + riser ; démo : groove ; Premium + CTA : accord
     majeur lumineux, fondu sur la dernière seconde. Mixée dans le même buffer que la voix (celui envoyé à
     l'AudioEncoder). Normalisée à -11 dB RMS ; ducking -10 dB sous la voix (jamais à moins de 7 dB sous la
     voix mesurée, garde d'intelligibilité), -4 dB dans les pauses, transitions et 2 dernières secondes.
     EQ -2,5 dB à 2 kHz (Q 1,2) ; compresseur master seuil -6 dB, ratio 3:1.
  3. Vrai logo Brio : disque #372981 + étoile à 4 branches concaves blanche (tracé exact de icons/brio.svg),
     halo indigo discret, à l'intro et à l'écran final. Sous le logo : @brio.bac · plan-de-bataille1.pages.dev
     · Commence gratuitement • Lien en bio.
  4. Retouches : badges « Français · العربية » / « 5 voix » posés sur le haut du cadre (la ligne de scène
     identique s'efface avant leur arrivée) ; flamme + L M M J V S D remontés de 45 px ; nombres en lettres
     seulement pour la voix (« quarante-neuf dirhams par mois », « cinquante niveaux »), chiffres dans les
     sous-titres (« 50 niveaux », « 49 DH / mois », jamais coupés) ; titres équilibrés sans mot orphelin.

v236 — Vidéo promo : musique élégante mixée, CTA @brio.bac, carte Premium
  1. Nouvelle musique (110 BPM, Si mineur / Ré majeur, Bm9 → Gmaj7 → Dmaj9 → A6), synthétisée en JavaScript
     (table de sinus, enveloppes ADSR, 24 kHz) puis mixée dans l'OfflineAudioContext : Rhodes en FM douce, pad
     chaud (harmoniques + chorus), sub-basse, kick feutré, snap sur 2 et 4, shaker, arpège cristallin,
     réverbération Freeverb. Calée sur les scènes : accroche épurée (pad + riser) → micro-impact à l'entrée du
     beat → groove complet → percussions retirées sur Premium → accord Ré majeur ample + fondu sur la dernière
     seconde. Rendu < 1 s pour 50 s de musique (un graphe Web Audio équivalent prenait 20 s).
     Mixage : creux 2,2 kHz sur la musique, auto-ducking −17 dB sous les voix / −10 dB dans les respirations
     (rampes 120 ms), compresseur master doux ; SFX ≈ −14 dB : whoosh aux transitions, clic aux touchers
     simulés, carillon sur 14,5/20, la flamme 30 jours et la carte Premium.
  2. Encoche : barre d'état de ~28 px (inchangée, v235). Flamme : singulier « 1 jour », compteur 1 → 30 et
     lueur ambre qui grandit avec la série.
  3. Carte Premium : 49 DH / mois (inchangé) + badge « Paiement local Cash Plus • Sans carte bancaire » ; carte
     de 480 px de large (bord droit ≤ 600 dans le tiers bas). CTA : logo rond lumineux, @brio.bac,
     plan-de-bataille1.pages.dev, « Commence gratuitement • Lien en bio » (taille ajustée à la zone sûre).

v235 — Vidéo promo : 2 micro-ajustements
  1. Téléphone : barre d'état de ~28 px sous l'encoche (couleur de la page) ; la capture commence en dessous,
     l'encoche ne recouvre plus « Prépare ton Bac », « Royaume du Maroc » ni l'écran Échecs.
  2. Flamme (montage) : « 1 jour de suite » au singulier, compteur rapide 1 → 30 « jours de suite » en ~1 s.

v234 — Moteur « Vidéo Promo / Vitrine Brio » (Reel Instagram 9:16 ≈ 50 s · Vitrine 16:9 ≈ 80 s)
  Déclenchement : « Fais une vidéo pub de Brio », « Montre le contenu du site en vidéo », « reel Instagram pour
  Brio », « vidéo vitrine », « فيديو ترويجي لبريو »… → carte promo directe (aucun scénario généré par l'IA).
  Format Reel 9:16 par défaut ; 16:9 si « YouTube / vitrine / 16:9 / ordinateur » ; arabe si demandé en arabe.
  1. VRAIES pages : promo/v2/*.jpg = captures haute fidélité des pages actuelles (accueil, IA Brio sombre,
     mode Vidéo IA, lecteur vidéo avec formule et courbe, examen régional officiel A4, échecs, QCM, Premium),
     rendues avec les vraies polices. Défilement fluide, zoom, doigt qui touche, chrono 02:00:00, « Imprimer A4 ».
     Si une image ne charge pas : écran Brio vectoriel de repli → jamais un téléphone blanc.
     Pour les rafraîchir : node tools/promo-shots.mjs (voir l'en-tête du fichier).
  2. Scénario Reel en 8 scènes (accroche, appli, IA Brio, copie corrigée, régionaux, montage classe/défis/
     flamme/échecs, Gratuit + Premium, CTA « Lien en bio ») ; Vitrine en 11 scènes. Chiffres VÉRIFIÉS sur le
     site : 800+ QCM, académie d'échecs de 50 niveaux, Premium 49 DH / mois (Cash Plus ou PayPal).
  3. Casting Studio (Premium) : Nicolas (accroche, rythme), Élodie (IA, copie, régionaux), narrateur Studio
     (Premium, fin) ; en arabe : Tariq + Hoda (eleven_multilingual_v2). Une voix par phrase, jamais au milieu.
     Sans voix Studio, ou si ElevenLabs refuse (quota…) : bascule automatique sur les voix gratuites.
     Phonétique : Brio → Bri-o, WhatsApp → Ouat-sap, Premium → Prémium, IA → I.A., QCM → Q.C.M., PDF → P.D.F.,
     « 49 DH » → « 49 dirhams », « 1re Bac » → « première année Bac » (la voix seulement ; sous-titres naturels).
  4. Rapidité : lots de 4 synthèses, cache IndexedDB des voix Studio, lecteur instantané, export MP4 WebCodecs en
     tâche de fond (« Export MP4… % » → « Télécharger MP4 »).
  5. Son : musique synthétisée (OfflineAudioContext), ducking −18 dB sous la voix, whoosh aux changements de scène
     et aux coupes, pop aux badges. Transitions fondu + zoom bornées à l'image (aucun texte coupé).
  6. Zones sûres Instagram (720×1280) : titres à partir de y = 150, sous-titres mot à mot avec bas ≤ 1018 et
     bord droit ≤ 600, rien dans la bande des boutons Instagram.

v233 — IA Brio : historique groupé, volet repliable, accueil centré, raccourcis, infobulles
  1. Historique : groupes Aujourd'hui / Hier / 7 derniers jours / Plus ancien ; une conversation vide
     n'apparaît plus jamais (et « Nouvelle conversation » ne crée plus de doublon vide) ; « Vider
     l'historique » (avec confirmation) ; barres de défilement fines visibles au survol ; titres FR/AR
     dir="auto" + unicode-bidi:plaintext + text-align:start.
     Bug des apostrophes corrigé (pbCleanTitle retirait TOUS les « ' ») : « Jeune entraîneur d'échecs ».
     (Les titres déjà abîmés restent tels quels : renomme-les via « ⋯ ».)
  2. Volet repliable sur ordinateur (bouton en haut du volet, réouverture par le bouton ☰ de la barre du
     haut, transition 200 ms, mémorisé : brio_side_closed) ; tiroir + voile sur mobile, Échap le ferme.
  3. Pied du volet : avatar aux initiales (ou photo), « Saad Bennis » + point vert, bouton Soleil / Lune
     (même préférence que le bouton du site : window.PB_setTheme / PB_isDark).
  4. Accueil : salutation « Bonjour Saad » (prénom seul, bien écrit) → barre de saisie centrée → 4 raccourcis
     d'intention : Réviser un chapitre (choix matière → leçon Brio), Préparer un Régional (Raisonnement),
     Corriger ma photo (sélecteur photo), Créer une vidéo IA (mode Vidéo IA + focus). Au 1er message, la
     barre descend en douceur (animation FLIP).
  5. Barre du haut : « Retour à Brio » / « Retour au cours » ; infobulles (survol + focus clavier, délai
     court, désactivées au tactile). Puce du mode actif DANS la barre de saisie (Raisonnement, Vidéo IA,
     document joint) avec « × » ; placeholders adaptés au mode. « Lié au cours : … » quand IA Brio est ouvert
     sur une leçon (× pour détacher : la leçon n'est plus envoyée dans le contexte). Pied : « Brio IA peut
     faire des erreurs. Vérifie les informations importantes. »
  6. Clavier : Ctrl/⌘ + K (recherche), Ctrl/⌘ + Maj + O (nouvelle conversation), Échap (menus, tiroir).

v232 — Finition UI/UX de l'IA Brio (composer façon Gemini, icônes SVG, lecteur vidéo, historique)
  1. Vidéo : dès que le lecteur instantané est prêt, les 4 étapes et le bandeau jaune se replient (fondu +
     hauteur) ; plus de bannière au-dessus du lecteur. Barre d'actions sous le lecteur : bouton
     « Export MP4… 92 % » (micro-indicateur circulaire + remplissage discret) qui devient « Télécharger MP4 ».
     La carte complète (versions, son, partage) remplace le lecteur à la FIN de la lecture (plus de coupure à la pause).
  2. Lecteur : rail de progression sur mesure (le point est exactement à 0 % à 0:00 — avant, la 1re image
     affichée à 0,6 s décalait le curseur) avec repères de chapitres, glisser au doigt, clavier (← → Début Fin
     Espace). Pilules de chapitres homogènes, chapitre courant surligné et centré, défilement sans barre.
     Plus aucune durée annoncée en dur (« En vingt secondes ») : « En bref », « L'essentiel en une capsule ».
  3. Composer : champ flottant arrondi (26 px, 820 px de large), un seul bouton « + » (Importer une photo,
     PDF / document, Image IA, Options vidéo, Guide-moi, Recherche web, Conversation vocale — états cochés,
     point ambré sur « + » si un outil est actif ; clavier ↑ ↓ Échap), micro et bouton Envoyer circulaire
     (discret quand le champ est vide). Placeholders sans emoji (« Demande à Brio… », « Décris la vidéo à
     générer… »). Bouton « voix » discret à côté du « + » en mode Vidéo IA. Modes en pilules à icônes.
     Jeu d'icônes SVG unique (window.PB_icon, trait 1,75, currentColor) : composer, modes, en-têtes, accueil,
     badge « IA gratuite / IA Premium » sans emoji.
  4. Historique : un bouton « ⋯ » (au survol sur ordinateur, discret sur mobile) → Renommer (sur place) /
     Supprimer ; titres dir="auto" + points de suspension (français et arabe) ; conversation active
     surlignée ; recherche avec icône ; « Nouvelle conversation » en pilule ; tiroir mobile avec voile
     (toucher le voile le ferme).
  Aucune logique métier modifiée (pipeline vidéo, voix, ancrage, Firebase, Premium, examens).

v231 — Studio vidéo : arabe bien prononcé, ancrage réel sur les cours, capsule complète, illustrations
  1. Arabe (ElevenLabs) : eleven_multilingual_v2 pour TOUTES les pistes arabes (Flash déformait « 1914 »,
     « 28 يونيو ») ; Flash v2.5 gardé pour le français. normalizeArabicForTTS (brio-voice.js), appliqué
     UNIQUEMENT au texte envoyé à ElevenLabs : années et nombres en toutes lettres vocalisées
     (1914 → أَلْفٍ وَتِسْعِ مِئَةٍ وَأَرْبَعَةَ عَشَرَ, 28 → ثَمانِيَةٍ وَعِشْرِينَ), « بين 1914 - 1918 » → « … وَ… »,
     pourcentages, lettre de réponse du QCM (أ → أَلِف, ب → باء, ج → جيم, د → دال), « فَكِّرْ جَيِّدًا »,
     « أَعِدْ مُشاهَدَةَ الفِيديو », « بْرِيُو » ; « نهاية الفيديو » n'est plus jamais lu ni affiché.
  2. Ancrage sur les cours : la recherche ratait les demandes en français pour les chapitres arabes
     (« Première Guerre mondiale » → rien) et confondait « الحرب العالمية الأولى » avec la SECONDE guerre.
     Table de correspondances prioritaire (HG, physique, maths), ordinaux distingués ; une carte vidéo
     ouverte sans cours connu (vidéo proposée par l'IA) cherche quand même le cours et affiche le badge.
     Console : « [Brio] ancrage vidéo : cours Brio trouvé → … ».
  3. Capsule Express : 3 scènes obligatoires + « À retenir » (accroche + notion ; formule en vedette,
     lue et expliquée, y compris une formule écrite en puce comme « ΔEc = ΣW(F⃗) » ; exemple concret —
     écrit par l'IA s'il n'y en a pas dans la leçon). La capsule n'est plus recoupée à 70 mots (c'est ce
     qui faisait sauter la 2e puce : 12 s) ; une puce affichée est toujours dite. Sous-titres : « ?. »,
     « .. » nettoyés.
  4. Badges arabes طارق / هدى ; « ؟ » final épinglé (RTL) dans les titres arabes, même seul sur sa ligne ;
     frise : « texte » ne fuit plus, bulles jamais tronquées ; sous-titre, badge et réponse du QCM changent
     à l'instant exact où l'audio de la réplique commence ; outro « … À bientôt sur Brio ! » (Brio une fois).
  5. Illustrations : toute scène hors maths/physique sans visuel reçoit un cadre illustré — la photo
     Wikimedia de la scène en Ken Burns DANS le cadre (à côté des puces en 16:9, sous le titre en 9:16) ou,
     sans photo, une infographie animée selon le thème (échiquier avec trajet du cavalier, globe, livre,
     sablier, arabesque, réseau d'idées). L'IA est invitée à fournir des mots-clés photo en anglais.
  « François Berland » : nom affiché via la variable Cloudflare STUDIO_NARRATOR_NAME (voir v230).

v230 — Studio vidéo : rendu rapide réparé, lecture immédiate, ElevenLabs Flash, voix/format demandés respectés
  Bugs corrigés :
  1. LENTEUR — le rendu rapide WebCodecs (OfflineAudioContext + mp4-muxer, encodeQueueSize > 6, frame.close())
     existait déjà mais ÉCHOUAIT dès la 1re image : deux fonctions « tick » portaient le même nom dans
     brio-video.js (la pause d'encodage et la coche dessinée dans la vidéo promo) ; la 2e écrasait la 1re
     → erreur → repli silencieux sur l'enregistrement en temps réel (MediaRecorder, aussi long que la vidéo).
     La coche s'appelle désormais tickMark : l'export redevient plus rapide que la durée de la vidéo.
  2. Lecture IMMÉDIATE : dès que le scénario et l'audio sont prêts, un lecteur Canvas 2D + Web Audio apparaît
     (lecture/pause, barre cliquable, chapitres, plein écran) pendant que le MP4 s'exporte. Le son ne part
     qu'au clic. MP4 prêt pendant la lecture → bandeau « MP4 prêt » (la lecture n'est pas coupée) ;
     MP4 prêt en pause → bascule directe. L'export ralentit quand l'élève regarde (lecture fluide).
     24 i/s. ElevenLabs : eleven_flash_v2_5 en priorité (language_code fr/ar), repli automatique
     eleven_multilingual_v2 ; 4 requêtes simultanées ; cache IndexedDB des voix Studio (hash texte + voix) :
     une 2e version de la même vidéo ne coûte aucun crédit.
  3. Animation hors sujet (vidéo « échecs » → cercle trigonométrique) : une ligne « Visuel: cercle » ne suffit
     plus à classer une vidéo en maths ; les animations maths/physique ne sont gardées que si le domaine global
     est maths ou physique-chimie (sinon : frise, خطاطة, photos).
  4. Grounding : le cours Brio trouvé est gardé en mémoire et transmis à la RELECTURE, qui compare chaque date
     au cours (ex. « 1911 الحماية » → 1912) ; consigne « source de vérité absolue, pas de date en cas de doute ».
     window.findMatchingBrioLesson(prompt) = brioCourseFor.
  5. Arabe : frise « date=… ; événement=… » → une seule étape (plus jamais les mots date / événement à l'écran),
     bulles qui s'élargissent et réduisent la police au lieu de couper le texte ; QCM أ / ب / ج / د (voix :
     « الجواب الصحيح هو جيم ») ; « 100% » → « مئة في المئة » (nombres en lettres) avant ElevenLabs ;
     préfixes « طارق: / هدى: / Nicolas : / François Berland : » retirés des puces et des répliques.
  6. Badge du locuteur : dans l'en-tête de la barre de sous-titres (ne recouvre plus la dernière puce ni la case C).
     Nom du narrateur : variable Cloudflare STUDIO_NARRATOR_NAME (ex. « François Berland »).
  7. « avec la voix de Nicolas / Élodie / Tariq / Hoda / François Berland » → cette voix pour TOUTES les scènes ;
     « multi-voix / en dialogue » → multi-voix ; « 9:16 / vertical / TikTok / Reels / Shorts / عمودي » → vrai 720×1280.
     Répliques = phrases complètes (jamais une phrase coupée entre deux voix). Français : tutoiement imposé
     (scénario, dialogue, traduction, approfondissement, relecture).
  8. Capsule 20–30 s : la formule est expliquée à l'oral (plus jamais « Relations à apprendre ») + une scène
     d'exemple concret (≤ 70 mots).
  Variables Cloudflare (facultatives) : STUDIO_NARRATOR_NAME, ELEVEN_MODEL (ex. eleven_multilingual_v2 pour
  revenir à l'ancien modèle), ELEVEN_MODEL_AR (modèle pour l'arabe seulement).

v229 — Studio vidéo : vidéos ancrées sur les cours Brio, zéro fuite de script, visuels du bon domaine, alternance des voix
  Bugs corrigés (constatés sur de vraies vidéos) :
  1. Cours Brio ignorés en Histoire-géo / Éducation islamique : brioCourseFor lisait revision.html, où ces leçons
     sont vides (chargées à la demande) → app.js charge hg-data-*.js / isl-data-*.js et injecte la leçon complète
     (axes, dates, المصطلحات، الشواهد، الخطاطة). Recherche arabe corrigée (préfixes و/ال/ب, hamza, ة) et mot rare
     propre à un seul chapitre (« Antigone », « الزواج »). La carte affiche « Basé sur le cours officiel Brio : … »
     ou « Culture générale : aucun cours Brio correspondant ».
  2. Fuites de script (« Script pour la vidéo », « Narrateur : », « Introduction : », « Conseils de création :
     logiciel de montage… ») : nouveau DIRECTEUR DE SCÈNES (brio-video.js, direct()) qui nettoie chaque diapo ;
     si le brouillon fuit, app.js réécrit le scénario en JSON STRICT (screenTitle / screenBullets / narration /
     visualType…) via /api/chat opts.json → response_format json_object (OpenAI/Groq) ou responseMimeType (Gemini).
  3. Schémas d'électrostatique / barycentre dans une vidéo d'histoire : la RELECTURE IA avait pour consigne
     « ajoute un visuel animé à chaque diapo » et choisissait un schéma de physique. Désormais le domaine est
     détecté (cours Brio ou contenu) : hors maths/physique, aucun schéma scientifique (ni par l'IA, ni par la
     relecture) ; à la place : frise chronologique animée (dates, RTL en arabe), خطاطة causes → fait → conséquences.
  4. Fond bleu-violet unique → palette par domaine (histoire : ardoise/ambre ; islam : émeraude/or ; sciences :
     bleu nuit/cyan ; littérature/culture : charbon + accent). Nœuds lumineux sur la frise.
  5. Formules : « F⃗ext » collé, « E_c,B » mal indicé → conversion automatique en LaTeX (KaTeX : vraie flèche,
     vrais indices) pour les formules et les puces-formules.
  6. Multi-voix : la même voix pouvait dire plusieurs répliques de suite → alternance GARANTIE (jamais deux
     répliques de suite par la même voix) ; le badge lit le nom de la voix QUI A FABRIQUÉ l'audio de la réplique.
  7. Prononciation ElevenLabs : « l'IA Brio » (lu « li abrio ») → « l'intelligence artificielle Bri-o » ;
     en arabe « Brio / بريو / بيريو » → « بْرِيُو ».
  + titres ≤ ~6 mots, puces courtes, orthographe vérifiée par la relecture, capsule ≤ 70 mots, durée demandée en
    secondes → budget de mots (FR 2,3 mots/s, AR 2,0 mots/s), QCM final avec décompte de 3 s.

v228 — Studio vidéo : casting de 5 voix ElevenLabs, mode multi-voix, vidéos en arabe fiables
  - functions/api/studio.js : LISTE BLANCHE de 5 voix (studio = voix déjà configurée, nicolas, elodie, tariq, hoda),
    paramètre « voice » (ou « voiceId » validé contre la liste), modèle eleven_multilingual_v2 imposé, JSON UTF-8 strict,
    2 nouvelles tentatives sur 429/503 puis erreur « occupe » ; erreurs distinctes quota / jour / voix_indispo / eleven.
    GET /api/studio renvoie le casting (nom, langue, rôle). Même clé ELEVENLABS_API_KEY, rien à changer.
    Variable FACULTATIVE STUDIO_NARRATOR_NAME : nom affiché de la voix « studio » (par défaut « Voix Studio »).
  - brio-voice.js : file d'attente Studio (3 synthèses simultanées max) + réessais réseau/429 avec temporisation ;
    BrioVoice.render(…, { voice, strict }) : la voix demandée, sans bascule silencieuse vers une autre voix.
  - brio-video.js :
     · panneau « Langue : Auto | Français | العربية » (traduction IA du scénario, l'original est gardé) et
       « Voix : Auto | voix du casting filtrées par langue | 🎭 Multi-voix | Voix gratuite » (comptes Premium) ;
     · Auto : langue détectée + style du sujet → une voix (Tariq histoire/islamique, Hoda sinon ; Élodie littérature,
       Voix Studio histoire/culture, Nicolas sciences/capsules) ou un duo (débat, dialogue, prof/élève, Q/R) ;
     · Multi-voix : l'IA réécrit la narration en répliques {voiceId, speakerName, text} ; chaque segment a sa voix ;
       petit badge « qui parle » au-dessus du sous-titre (rendu toujours 100 % silencieux, aucun micro) ;
     · arabe : police Cairo 400/700/800 (fonts/, OFL) chargée par document.fonts.load AVANT la 1re image,
       ctx.direction = "rtl", aucune chaîne inversée, tashkeel léger envoyé à la voix et retiré de l'affichage,
       segments LTR (formules, « 1914 - 1918 ») isolés par LRI…PDI et insécables, chapitres en dir="rtl" ;
     · JSON de l'IA réparé avant JSON.parse (retours à la ligne, guillemets typographiques, virgules finales) ;
     · erreur ElevenLabs → carte claire + « Réessayer » / « Voix gratuite » / « Options », scénario conservé.
  - app.js : consigne vidéo arabe (فصحى + تشكيل خفيف dans "say") ; agJson tolère le JSON arabe abîmé.

v227 — Examens : 3 régionaux officiels de français (Tanger-Tétouan-Al Hoceïma 2024 et 2023, Rabat-Salé-Kénitra 2024)
  - data/regionaux-fr.js : + fr-tangertetouan-2024 (La Boîte à merveilles, le grand ménage du Msid), fr-rabatsale-2024
    (RSN 01, Moulay Larbi et Salama), fr-tangertetouan-2023 (Antigone, Créon et Antigone) — textes intégraux du sujet,
    questions, barèmes et ÉLÉMENTS DE RÉPONSE OFFICIELS des académies ; grille de production écrite officielle ;
    propositions de rédaction Brio étiquetées.
  - Tanger 2024, question 6 : coquille du sujet « De type de proposition… » rétablie en « De quel type… » (signalé).
  - Doublons reçus (fichiers identiques) : sujet et corrigé Tanger 2024 en double, corrigé Tanger 2023 en double.
  - Rabat 2024 : coefficient non imprimé sur le sujet → « — ».

v226 — Examens : 4 régionaux officiels d'histoire-géographie 2024 (Tanger-Tétouan-Al Hoceïma, Casablanca-Settat, Rabat-Salé-Kénitra, Oriental)
  - NOUVEAU data/regionaux-hg.js (source : gen/hg/*.js) : documents complets (tableaux, textes, sources), questions,
    barèmes et éléments de réponse officiels de chaque académie ; numérotation officielle des sous-questions.
  - Casablanca-Settat : le document 4 (diagramme en barres) est repris tel quel du sujet :
    data/img-hg-casasettat-2024-doc4.png (ajouté au cache hors-ligne).
  - Tanger : deux slips du corrigé officiel signalés par une « ملاحظة Brio » (14,5 تريليون en 2021 et 6.786 مليار أورو).
  - Rabat : coefficient non imprimé sur le sujet → affiché « — ».
  - Le PDF « sujet Oriental » a été reçu en double (fichier identique) : un seul examen intégré.

v225 — Examens : 3 nouveaux régionaux officiels (arabe Rabat-Salé-Kénitra 2024, islamique Tanger-Tétouan-Al Hoceïma 2024, islamique Marrakech-Safi 2024)
  - data/regionaux-ar.js : + ar-rabatsale-2024 (« آثار الثورة الرقمية », محمد آيت عبو) — RSN 23, عناصر الإجابة الرسمية ERSN 23.
  - NOUVEAU data/regionaux-ei.js (GÉNÉRÉ par gen/ei/build.py, versets tirés de quran.json, police BrioQuran) :
     · isl-tangertetouan-2024 (الأسرة، يوسف 21) — corrigé officiel de l'académie ;
     · isl-marrakechsafi-2024 (الشعوذة) — sujet officiel ; le PDF « corrigé » reçu appartient à un AUTRE examen
       (académie Dakhla-Oued Ed-Dahab, مدونة الأسرة) : il n'a pas été utilisé ; les éléments de réponse sont des
       propositions Brio étiquetées, réparties selon le barème officiel du sujet (corrigeOfficiel:false).
  - Mots corrigés selon le sens et signalés : « والمسؤولة » → « والمسؤولية » (Tanger), « قال رَسولَ اللهِ » → « رَسولُ » (Marrakech).
  - Numérotation officielle des sous-questions (3-أ, 3-ب…) : champ q.num, géré par exam-sheet.js et examens.html.
  - exam-sheet.js : correction d'un bug — deux impressions à moins de 1,5 s d'intervalle pouvaient donner une page blanche.

v224 — Examens : 3 nouveaux régionaux officiels (Souss-Massa FR 2024, arabe Tanger-Tétouan-Al Hoceïma 2024, arabe Casablanca-Settat 2024)
  - data/regionaux-fr.js : + fr-soussmassa-2024 (La Boîte à merveilles, l'Achoura et les punaises) — sujet SR02 transcrit
    au mot près, barème officiel ; corrigé fourni (Said El Alami, non officiel) + proposition de rédaction Brio étiquetée.
  - NOUVEAU data/regionaux-ar.js : ar-tangertetouan-2024 (« في معنى الحداثة », محمد المصباحي) et ar-casasettat-2024
    (« صدى عالمي لكرم المنكوبين… زلزال الحوز », الشرق الأوسط) — نص كامل، أسئلة، سلم التنقيط، وعناصر الإجابة الرسمية
    (دليل التصحيح الرسمي للأكاديمية). Les ajouts Brio (إنشاء نموذجي، أمثلة جمل) sont étiquetés « اقتراح Brio ».
  - Oriental 2025 : mot abîmé rétabli d'après le sens (« Rahma revint tout en larmes ») ; règle : mot peu lisible →
    corrigé selon le sens et signalé dans la note de source.
  - examens.html : description/en-tête ne parlent plus d'« examens blancs » (il n'y en a plus).

v223 — Examens : 100 % sujets officiels — 3 régionaux de français ajoutés, examens inventés retirés
  - SUPPRIMÉ : examens-blancs-fr.js (les 3 « examens blancs Brio » de la v222). Plus aucun sujet inventé.
  - data/regionaux-fr.js (nouveau) : transcription fidèle des sujets PDF fournis :
     · Casablanca-Settat, session normale 2025 — Le Dernier Jour d'un condamné (chap. XIII, départ de la chaîne) ;
     · Oriental, session normale 2025 — La Boîte à merveilles (Rahma perd Zineb) ;
     · Marrakech-Safi, session normale juin 2024 — La Boîte à merveilles (le cabochon de verre).
    Texte support intégral avec notes, consignes, questions, barèmes, tableaux à compléter, grilles d'évaluation.
    Corrigés : ceux fournis (« proposés par Said El Alami, professeur de français ») — affichés comme tels, pas
    comme corrigés officiels ; + « Proposition de rédaction conforme au barème officiel » rédigée par Brio.
    Oriental : un mot abîmé sur la photo (« lar…es ») marqué [ILLISIBLE_A_VERIFIER].
  - Feuille d'examen : la filière et le coefficient exacts du sujet (ex. 3/4) apparaissent dans l'en-tête ;
    tableaux à compléter lisibles sur téléphone et imprimables (cases vides en A4).
  FICHIERS : data/regionaux-fr.js (nouveau), examens-blancs-fr.js (À SUPPRIMER du dépôt), exam-sheet.js,
  examens.html, sw.js, *.html (version), README.txt, version.json.

v222 — Examens : feuille « format officiel », impression A4, révision, auto-correction (lot 1) + 3 examens blancs de français
  CRITIQUE faite avant de coder :
   - l'espace Examens existant (chronomètre, correction par l'IA, carnet d'erreurs, statistiques, 16 sujets
     officiels Fès-Meknès 2021-2024) fonctionne : il n'a PAS été réécrit, on lui a AJOUTÉ un module ;
   - les nouveaux sujets sont des EXAMENS BLANCS Brio : en-tête « Examen régional blanc — non officiel »,
     sans le nom du ministère et sans académie ni session réelle (sinon ce seraient de faux sujets officiels) ;
   - « La Boîte à merveilles » et « Antigone » sont protégées par le droit d'auteur : pas d'extrait recopié,
     le sujet désigne le passage à lire dans le livre + un rappel (résumé) rédigé par Brio ; même principe pour
     « Le Dernier Jour d'un condamné » (pas de texte recopié de mémoire).
  - exam-sheet.js (nouveau) : bouton « 📄 Feuille · révision · impression A4 » sur chaque sujet :
     en-tête encadré + grille (filière, matière, session, durée, coefficient, barème), texte en double cadre,
     barème en marge de chaque question ; FR en LTR, arabe / HG / islamique en RTL.
     Révision : « Voir la réponse » par question + « Afficher / masquer tout le corrigé ».
     Examen réel : lance le chronomètre et la correction IA d'origine.
     Auto-correction : ma réponse à côté du corrigé, points au barème (pas de 0,25 / 0,5), note /20 + mention,
     enregistrée dans l'historique (exam_log) avec les points Brio, comme une correction IA.
     Impression A4 (@page A4, 14 mm × 15 mm) : sujet seul (lignes manuscrites en option), corrigé seul,
     sujet + corrigé (saut de page) ; interface masquée, noir sur blanc, questions jamais coupées,
     pied de page « examen — Brio ».
  - Filtres ajoutés : session, type (officiels / examens blancs / devoirs surveillés), œuvre-thème, statut (à faire / terminés).
  - (retirés en v223) examens-blancs-fr.js : 3 examens blancs (La Boîte à merveilles ch. III, Antigone — le Prologue,
    Le Dernier Jour d'un condamné ch. XLIII) : 10 questions + production écrite, corrigé, barème officiel et
    rédaction modèle complète.
  FICHIERS : exam-sheet.js, examens-blancs-fr.js (nouveaux), examens.html, sw.js, *.html (version), README.txt, version.json.

v221 — التربية الإسلامية : les 20 leçons + ملف سورة يوسف en cours complets (fin de la refonte)
  - isl-data-2.js مدخل الاقتداء (5-8), isl-data-3.js مدخل الاستجابة (9-12, références à la مدونة الأسرة 2004
    et au دستور 2011), isl-data-4.js مدخل القسط (13-16), isl-data-5.js مدخل الحكمة (17-20),
    isl-data-6.js : NOUVELLE leçon 21 « ملف سورة يوسف » : 14 مقاطع (mêmes découpages que la page youssef.html),
    verset clé, معاني الكلمات, المضامين, القيم, et tableau de liaison avec les 5 مداخل ; lien vers la page d'écoute.
  - 277 citations coraniques, toutes générées depuis le texte othmani de référence et vérifiées par test.
  - Tableaux : sur téléphone, seuls les tableaux à 3 colonnes ou plus deviennent des fiches ; les tableaux
    « mot / sens » restent des tableaux compacts.
  - Compteur de la matière : 21 leçons.
  FICHIERS : isl-data-2…6.js (nouveaux), hg-lecons.js, revision.html, sw.js, *.html (version), README.txt, version.json.

v220 — التربية الإسلامية : refonte complète (lot 1 : مدخل التزكية) + الاجتماعيات : les 2 dossiers
  CRITIQUE faite avant de coder : le prompt disait que seule la leçon 18 d'HG restait ; en réalité la leçon 9
  (ملف العولمة) était dans le même cas → les DEUX dossiers ont été refaits.
  - hg-data-5.js : ملف العولمة (9) et ملف الشراكة المغرب–الاتحاد الأوربي (18), même format que les 16 leçons.
  - Moteur commun (hg-lecons.js) : même onglets / خطاطة / zoom / PNG / impression pour الاجتماعيات et التربية الإسلامية.
  - isl-data-1.js : leçons 1-4 (الإيمان والغيب، والعلم، والفلسفة، وعمارة الأرض), 820 à 1 350 mots chacune :
    نصوص الانطلاق → مضامين النصوص → المحاور (sous-points 1- 2- 3-) → القيم والأحكام + « نحو الامتحان الجهوي ».
    Mini-arbres لغة/اصطلاحا, شروط, أنواع (en colonne sur téléphone), encadrés de versets et de hadiths,
    encadré « الربط بسورة يوسف » dans chaque leçon. Onglets : الدرس الكامل | الخطاطة التركيبية | الشواهد والمفاهيم.
  - VERSETS : aucun n'est tapé à la main. Ils sont copiés automatiquement, par leur référence, depuis le texte
    othmani de quran-json 3.1.2 (source : quranenc.com) ; un test vérifie les 75 citations mot par mot.
    Les tanwīn « ouverts » sont recodés en Unicode standard (U+08F0-08F2) pour s'afficher correctement.
  - Police coranique embarquée : fonts/amiri-quran-arabic.woff2 (45 Ko, licence OFL jointe) → s'affiche même
    hors-ligne ou si Google Fonts est bloqué (sans elle, certaines lettres othmanies disparaissaient).
  - Hadiths : uniquement des hadiths authentiques connus (Bukhari, Muslim…), source indiquée ; À FAIRE RELIRE
    par un professeur d'التربية الإسلامية, comme les définitions.
  FICHIERS : hg-lecons.js, hg-data-5.js, isl-data-1.js, fonts/ (nouveaux), sw.js, *.html (version), README.txt, version.json.

v219 — Histoire-Géographie : les 16 leçons officielles en cours complets « examen régional »
  - hg-lecons.js (moteur, léger) + hg-data-1.js … hg-data-4.js (contenu ≈ 235 Ko, chargé SEULEMENT quand on ouvre
    الاجتماعيات, puis gardé hors-ligne par le service worker).
  - Histoire (leçons 1-8) et Géographie (leçons 9-16) réécrites en arabe académique (740 à 1 200 mots chacune) :
    تمهيد + 3 إشكاليات, محاور I/II/III détaillés (اقتصاديا / اجتماعيا / سياسيا / عسكريا ; المظاهر / العوامل / المشاكل),
    dates, acteurs, traités, conférences, chiffres clés, 1 à 3 tableaux par leçon, خاتمة qui ouvre sur la leçon suivante.
  - 3 onglets : 📖 الدرس الكامل | 🗺️ الخطاطة التركيبية | 📚 المصطلحات (11 à 14 définitions par leçon).
  - خطاطة : boîtes par axe (couleurs), flèches de causalité, synthèse ; 🔍 agrandir, ⬇ image PNG, 🖨️ imprimer/PDF.
  - Téléphone (360-430 px) : chaque ligne de tableau devient une fiche lisible (plus de défilement horizontal).
  - Conservés : « أخطاء شائعة », exercices corrigés, boutons Écouter / Demander à Brio / Fiche express.
    Les 2 dossiers (العولمة ; الشراكة المغرب–الاتحاد الأوربي) sont inchangés.
  - Choix assumé : l'ancien résumé reste dans revision.html comme secours hors-ligne (le retirer ne gagnait que 48 Ko,
    4 % de la page, et laissait des leçons vides si le contenu n'était pas encore en cache).
  - À FAIRE relire par un professeur de الاجتماعيات (contenu écrit de mémoire ; chiffres récents arrondis).
  FICHIERS : hg-lecons.js, hg-data-1.js, hg-data-2.js, hg-data-3.js, hg-data-4.js (nouveaux), revision.html, sw.js,
  *.html (version), README.txt, version.json.

v218 — Tuteur IA façon « Gemini » (réponse en direct, suites proposées, modes, PDF) + vraies images dans les vidéos
  Critique faite avant de coder : le studio photo demandé dans le prompt n'a PAS été remis (supprimé en v217) ;
  pas de vidéos « tous domaines » (cinéma, business…) : le chat répond sur tout, les vidéos restent des cours.
  TUTEUR IA :
   - Réponse EN DIRECT (le texte s'écrit pendant que l'IA répond) pour l'IA Premium — functions/api/chat.js relaie
     le flux SSE de Gemini / Groq / OpenAI (basculement de clé possible tant qu'aucun mot n'est parti ; anciens appels inchangés).
   - Bouton Envoyer → ■ Arrêter pendant l'écriture : la réponse s'interrompt et garde le début.
   - Suites proposées PAR L'IA à la fin de chaque explication (2-3 boutons cliquables, adaptés à la réponse).
   - Réponses directes dès la 1re phrase, structurées (titres, listes, tableaux, « À retenir »).
   - Sélecteur de mode : ✦ Assistant · 🧠 Raisonnement (solution complète vérifiée, réponse plus longue) · 🎬 Vidéo IA.
   - 📄 PDF / Word (.docx) / texte / Markdown / CSV / code : lu dans le navigateur (pdf.js chargé à la demande) ;
     pages scannées envoyées en photo ; résumé, quiz, vidéo ou fiche en 1 clic ; le document reste dans la conversation.
   - Historique : recherche (titres ET contenu) et ✎ renommer. Plein écran : colonne de lecture centrée (820 px),
     barre de saisie flottante, tableaux et code défilables, titres de conversation sans LaTeX brut.
  VIDÉOS : 📷 vraies images (Wikimedia Commons, licences libres, auteur + licence affichés dans la vidéo) pour les
   diapos où l'IA l'indique (lieux, personnes, êtres vivants, phénomènes…), jamais pour une formule ; aperçu dans la
   carte vidéo, l'élève retire d'un toucher celles qui ne conviennent pas ; mouvement de caméra lent, voile, vignettage,
   fondu d'entrée (thème Studio Brio). La musique baissait déjà sous la voix.
  FICHIERS : app.js, brio-chat.js (nouveau), brio-video.js, functions/api/chat.js, sw.js, *.html (version).

v217 — Synchro fiable (Premium + flamme), e-mails personnalisés, échecs niveaux 46-50, éditeur tous langages, site plus léger
  STUDIO PHOTO SUPPRIMÉ (brio-photo.js retiré, bouton ✎ et carte Outils retirés). La fiche mémo reste.
  SYNCHRONISATION (cause principale trouvée) :
   - Toutes les données étaient dans UNE fiche users/{uid} (conversations comprises). Firestore refuse toute fiche
     de plus de 1 Mo : au-delà, TOUTES les écritures du compte échouaient (flamme, dernière connexion…).
     → Les gros contenus sont maintenant à part : users/{uid}/data/sync (flamme, échecs, cartes, XP…),
       data/chat (conversations, taille plafonnée), data/pages. Migration automatique à la 1re connexion.
   - Flamme : les XP de chaque appareil sont ADDITIONNÉS (avant : on gardait le maximum → 6 XP sur le téléphone
     + 6 XP sur le PC ne suffisaient pas). Série et gels RECALCULÉS à partir des données (même résultat sur tous
     les appareils) ; un gel utilisé à tort est rendu ; la flamme n'est jugée qu'après la synchro du compte.
   - Synchro EN DIRECT (écoute Firestore) + écriture en transaction (deux appareils en même temps : rien n'est perdu).
   - Premium : relié au compte (uid), mis à jour en direct quand il est activé/prolongé ailleurs, revérifié auprès
     du serveur ; retiré à la déconnexion ; jamais transmis à un autre compte sur le même appareil.
   - Résumé de la flamme dans users/{uid}.flame (page Audience + e-mails).
   ⚠️ RÈGLES FIRESTORE À PUBLIER : regles-firestore-v217.txt (nouveau bloc match /data/{doc}). Sans elles, le site
     continue de marcher comme avant (repli automatique), mais sans la correction de la limite de 1 Mo.
  E-MAILS PERSONNALISÉS SELON LE STATUT (le script Google existant, emails/Code.gs, réécrit) :
   - 2 tournées par jour : 18 h (flamme en danger, palier, gel, longue série) et 9 h (flamme perdue, gel utilisé,
     palier atteint, bienvenue, premiers pas, absence 3/7/14/30 jours, bilan du dimanche, fin de Premium).
   - Plusieurs versions de chaque message, jamais la même deux fois de suite, prénom + chiffres de l'élève
     (série, record, XP manquants, jours travaillés…) + astuce du jour différente.
   - Garde-fous : 1 e-mail/jour, 5/semaine, quota Gmail (les plus urgents d'abord), désinscription respectée.
   - À FAIRE : coller le nouveau Code.gs dans le projet Apps Script puis exécuter installer() (GUIDE partie 12).
  ÉCHECS : niveaux 46 à 50 — 30 positions RÉELLES (Steinitz 1895, Morphy–Paulsen 1857, Petrossian 1961, Fischer 1963,
   Torre–Lasker 1925, Adams–Torre 1920, Marshall 1912, Botvinnik–Capablanca 1938, Short–Timman 1991, Nejmetdinov 1958,
   Rubinstein 1907…), coup UNIQUE gagnant prouvé par Stockfish 17.1, ≈ 2600 Elo en moyenne (41-45 : ≈ 2000).
  ÉDITEUR DE CODE : 61 langages colorés, détection automatique au collage, numéros de ligne, fermeture/indentation
   auto, Ctrl+/ et Ctrl+Entrée, console ; exécution RÉELLE : HTML/CSS/JS, Python (Pyodide), SQL (sql.js), Markdown,
   JSON ; autres langages : « Simulation IA » signalée comme telle ; 🧠 expliquer / erreurs / améliorer / commenter /
   complexité / traduire (y compris en pseudo-code « Algorithme… Début… Fin »). Nouveau fichier : code-plus.js.
   Correctif : « + Ajouter un fichier » copiait le contenu du fichier ouvert dans le nouveau.
  SITE PLUS LÉGER : brio-video.js (420 Ko) n'est plus chargé sur chaque page (chargé quand une vidéo apparaît) ;
   mise à jour du site : ~3,7 Mo pré-téléchargés au lieu de ~8,4 Mo (le reste au premier usage, gardé hors-ligne).
  FICHIERS : app.js, auth.js, sync.js, streak.js, premium.js, stats.html, sw.js, brio-video.js, brio-memo.js, outils.html,
   code-editor.js, code-plus.js (nouveau), chess-academy.js, chess-legends.js, index.html, code.html, firestore.rules,
   emails/Code.gs, GUIDE-configuration.txt, *.html (version).
   SUPPRIMER sur GitHub : brio-photo.js.

v216 — Couche IA : vidéos plus rapides et silencieuses, thèmes, capsules 20 s, studio photo, fiche mémo
  ARCHITECTURE (rien de nouveau côté serveur) :
   brio-video.js  moteur vidéo (WebCodecs + MP4 en mémoire, repli MediaRecorder), voix, animations, thèmes
   brio-photo.js  studio photo (nouveau, chargé seulement quand on l'ouvre)
   brio-memo.js   fiche mémo visuelle (nouveau, chargé seulement quand on l'utilise)
   app.js         chargeur à la demande (PB_openPhoto, PB_memo) + boutons dans le chat
  VIDÉOS :
   - Les voix déjà fabriquées sont gardées dans IndexedDB (90 Mo max, les plus anciennes effacées) :
     régénérer, changer de format, de thème ou de sous-titres = plus aucune synthèse vocale.
   - Formules (KaTeX) préparées EN MÊME TEMPS que la voix (avant : l'une après l'autre).
   - Génération 100 % silencieuse : même le moteur de secours (MediaRecorder) n'envoie plus rien aux
     haut-parleurs ; aucun micro n'est utilisé.
   - Étapes visibles : 1 Scénario → 2 Voix off (silencieuse) → 3 Animation → 4 Assemblage.
   - Nouvelle version « ⏱️ Capsule 20 s » (accroche → la notion clé avec son visuel → à retenir).
   - 3 thèmes : Studio Brio, Tableau noir moderne (cadre bois, craie), Cahier millimétré clair.
   - Nouvelles animations : frise chronologique et carte des relations (œuvres, personnages),
     résultat d'un calcul encadré à la craie quand il est écrit.
   - Mémoire libérée après l'export.
  STUDIO PHOTO (Outils → Studio photo, ou ✎ sur une photo jointe dans le chat) :
   amélioration auto, réglages, 9 filtres, détourage + fond uni/dégradé/flou/image + pinceau,
   scanner de document, gomme magique, consigne en français (IA ou mots-clés), calques (photo,
   texte, formes, flèches, cadres), recadrage 1:1 4:5 16:9 9:16 libre, rotation, miroir,
   annuler/rétablir, avant/après, export PNG/JPG/WebP, partage. Tout reste sur l'appareil.
  SYNERGIE :
   - Réponse à une photo d'exercice : bouton « 🎬 Générer la vidéo animée de cette correction ».
   - 🗂️ Fiche mémo : sur chaque explication longue de l'IA et sous chaque vidéo de leçon.
  FICHIERS : brio-video.js, app.js, outils.html, sw.js, brio-photo.js (nouveau), brio-memo.js (nouveau), *.html.

v215 — Nouvelle page Premium (élégante, claire, mobile-first)
  - Hero : titre axé 1ʳᵉ Bac Sciences Maths (contrôle continu → Examen Régional), statut du compte,
    bandeau de réassurance (programme officiel, accès immédiat, téléphone + ordinateur, sans renouvellement).
  - Formules Gratuit / Premium (Recommandé, bascule Mensuel 49 DH ↔ Annuel 399 DH) / Premium+ 99 DH,
    points clés + tableau comparatif détaillé (sans défilement sur 360 px).
  - Aperçu concret : copie corrigée étape par étape et réponse du tuteur IA (exemples), « Essayer le tuteur ».
  - Activation en 3 étapes : formule + montant exact → paiement Cash Plus / PayPal avec copie en un clic
    (nom du receveur, montant, adresse) et preuve WhatsApp pré-remplie → saisie du code avec états
    (vérification, succès avec date de fin, erreur du serveur, déjà Premium, connexion requise).
  - FAQ en accordéon (durée, délai d'activation, téléphone/PC, arrêt), mode sombre, animations douces.
  - Logique inchangée : PB_redeemCode → /api/premium (serveur), Firebase, règles Firestore.
  - checkout.html : économie annuelle corrigée (189 DH, soit 33 DH / mois).
  FICHIERS : premium.html, checkout.html, sw.js, *.html (version).

v214 — Vidéos IA plus nettes · IA Brio parfaite sur téléphone · Flammes et « plus sérieux » · Messages de l'admin
  VIDÉOS GÉNÉRÉES PAR L'IA :
   - Plus aucun contenu perdu : une diapo trop chargée (plus de 5 points, 6 étapes, 7 lignes de calcul)
     est coupée en deux diapos « (suite) », la narration partagée au prorata (synchro conservée).
   - Formules lisibles : une longue égalité « A = B = C » trop large s'écrit en escalier (signes =
     alignés) au lieu de rapetisser ; une étape/relation trop serrée passe en texte sur plusieurs lignes.
  IA BRIO SUR TÉLÉPHONE (360–430 px) :
   - Panneau en plein écran, suggestions sur une ligne qui défile, discussion qui prend la place.
   - Saisie toujours au-dessus du clavier (hauteur visible réelle), texte en 16 px (pas de zoom iPhone),
     outils + envoi sur une ligne, boutons ≥ 36–44 px, bouton « Brio » caché pendant la discussion.
   - Formules, tableaux, code et liens ne débordent plus (défilement horizontal dans la bulle).
   - Correctif : les blocs de code d'une discussion déjà enregistrée n'avaient pas de style.
  AUDIENCE :
   - Colonne 🔥 Flamme pour chaque compte (série en cours, jours travaillés sur 30, record).
   - « 🏅 Élève le plus sérieux » : encart, badge, mis en tête de liste, + podium de la régularité.
  MESSAGES DE L'ADMIN (Saad Bennis) :
   - ✉️ sur chaque compte (et « Le féliciter » dans l'encart) : message pré-rempli, signature modifiable,
     historique lu / pas encore lu.
   - L'élève le voit au premier plan dès qu'il ouvre Brio (n'importe quelle page) ; « Compris » ou ×
     le marque lu en base : il ne réapparaît plus, sur aucun appareil.
   - Sécurité : seul le compte administrateur peut écrire (règles Firestore « admin_msgs »).
  FICHIERS : app.js, brio-video.js, stats.html, brio-inbox.js (nouveau), firestore.rules, sw.js, *.html.
  ⚠ Publier les règles Firestore (regles-firestore-v214.txt).

v213 — Nouvelle vidéo publicitaire (toutes les nouveautés, voix Studio, téléphone + ordinateur)
  - Demande à Brio « fais-moi la vidéo de publicité » : la carte vidéo propose 🖥️ Ordinateur 16:9 ou
    📱 Téléphone 9:16, Courte (~35 s) ou Complète (~2 min 40), voix 🎙️ Studio (par défaut), Féminine
    ou Masculine, sous-titres. Rendu HD 1080p sur ordinateur puissant, 25 images/s.
  - 16 scènes animées dessinées image par image : tous les onglets de l'appli (Cours, QCM, Cartes,
    Outils, Progrès, Examens, Échecs, Code, Classe, Coran, Premium, Créations), tuteur IA, sujets
    inédits (données qui changent, figure tracée, chrono, tampon INÉDIT), copie corrigée comme par
    un prof (lecture, erreurs entourées, notes dans la marge, note finale), barème par étapes, copie
    modèle (puisque / donc / d'où), vidéo de ta copie, leçons en HD, classe en ligne (écran partagé,
    anti-bruit, REC 1080p), contrôles de classe (podium, notes 🔒 vérifiées), défis, flamme, échecs,
    Premium, fin avec l'adresse du site (elle suit automatiquement ton futur nom de domaine).
  - Version téléphone : visuel en haut, titre + 3 points clés au centre, sous-titres en bas.
  - Voix Studio : le compte administrateur n'a pas de quota ; un même texte n'est payé qu'une fois
    (la 2e version, téléphone ou ordinateur, réutilise la voix déjà fabriquée).
  FICHIERS : brio-video.js, app.js.

v212 — Partage d'écran net · Correction des copies plus fiable · Vidéo de copie « comme un prof »
  SALLE / ENREGISTREMENT :
   - Partage d'écran envoyé jusqu'en 2560×1440, 24 images/s, 4 Mb/s (mode « détail » : texte et
     plateaux nets). Mode économie : 10 i/s, 0,8 Mb/s.
   - Enregistrement de séance en 1080p (VP9, 1,5 Mb/s ≈ 11 Mo/min) sur ordinateur, 720p sinon (avant : 960×540 à 0,3 Mb/s) ; horloge
     dans un « worker » : l'enregistrement ne ralentit plus quand l'onglet est en arrière-plan ;
     incrustation caméra soignée, textes à l'échelle.
  CORRECTION DES COPIES :
   - Barème par étapes (méthode, calcul, résultat, unité, conclusion) : la note = somme des étapes,
     affichée sous chaque question (✓ / ◐ / ✗ et ce qui manque).
   - Annotations enrichies : pour chaque erreur, POURQUOI c'est faux et ce qu'il fallait écrire.
   - 2e lecture automatique quand la photo est peu lisible (relecture lente comparée à la 1re).
   - Contrôles de classe : notes VÉRIFIÉES PAR LE SERVEUR. /api/chat applique ses propres consignes,
     vérifie le barème et l'empreinte du corrigé publiés par le prof, lit les points et les signe ;
     /api/cls-result additionne les points signés et écrit la note (une seule tentative).
     Le navigateur ne peut plus écrire de note (règles Firestore). Le prof voit 🔒 (vérifiée) ou
     « ⚠ n non vérifiées » (IA de secours). Aucun nouveau secret : la signature utilise le
     compte de service Firebase déjà configuré (FIREBASE_SERVICE_ACCOUNT).
  VIDÉO DE LA COPIE :
   - Exercice par exercice, question par question : la copie de l'élève RECADRÉE sur la question,
     chaque erreur entourée au moment exact où la voix l'explique (zone éclairée), pourquoi c'est
     faux, « Il fallait écrire : … », le barème par étapes, puis la rédaction attendue et un bilan.
  FICHIERS : brio-salle.js, brio-rec.js, brio-classe.js, examens.html, annot.js, app.js,
     brio-video.js, copie-video.js, classe-ctrl.js, controle.js, firestore.rules,
     functions/api/chat.js, functions/api/grade.js (nouveau), functions/api/cls-result.js (nouveau).
  ⚠ Publier les règles Firestore (regles-firestore-v212.txt).

v211 — Vidéos plus nettes et plus naturelles · Audience précise et riche en analyses
  VIDÉOS (cours, corrigés, vidéo de copie)
  - Image 1080p (rendu vectoriel ×1,5 : texte, formules KaTeX et figures parfaitement nets), H.264 niveau 4.0,
    accélération matérielle si le téléphone l'a ; 720p automatique sur les appareils modestes ou en économie de données.
  - Fabrication plus rapide : 25 images/s (largement suffisant pour des diapositives) → la 1080p se fabrique plus vite
    que l'ancienne 720p (mesuré : 62 s au lieu de 65 s pour 77 s de vidéo, sur un petit processeur).
  - Voix plus naturelle : lit correctement v_B, h_max, uₙ₊₁, 10⁻⁷, AB→·AC→ (« vecteur AB scalaire vecteur AC »),
    f '(x) (« f prime de x »), f(1), ≡ 4 [5] (« congru à 4 modulo 5 »), ∈, ⟺, %, unités (Pa, mol, L, δ, g/mol…),
    sans confondre « 2 g AB » (gravité) avec des grammes ; respirations après « : », une question ou une formule.
  - Sous-titres synchronisés sur la VRAIE voix (la surbrillance attend pendant les pauses) ; typographie française
    (espace avant : ; ! ?). Indices affichés en vrais indices (v_B → v avec B en indice) dans les corrigés et la vidéo de copie.
  AUDIENCE (onglet réservé au propriétaire)
  - Chiffres EXACTS par période (activité jour par jour), comparaison avec la période précédente, tes propres
    visites exclues (case « Inclure mes propres visites »).
  - Temps actif réel : l'onglet oublié ouvert ne compte plus (3 min sans geste), mais la vidéo, l'écoute, l'examen
    chronométré et la salle de classe comptent. Visites réelles (pause de 30 min = nouvelle visite).
  - Nouveau : 💡 analyses automatiques (heure idéale des annonces, fidélité, chapitres à renforcer, cours quittés vite,
    pages lentes, erreurs, anciennes versions, meilleure source…), activité jour par jour, carte des heures, fidélité
    (J+1, J+7, 1 mois, cohortes), parcours des élèves, fonctionnalités utilisées, résultats (notes /20, réussite QCM,
    chapitres ratés), appareils / réseau / écran / mémoire / version / provenance (liens ?src=…), santé technique
    (erreurs JavaScript avec message et navigateur, temps d'ouverture des pages).
  - Aucune nouvelle règle Firestore nécessaire.

v210 — Salle de classe : son « studio » et image plus nette
  - 🎧 Anti-bruit IA (RNNoise, libre, dans vendor/rnnoise/) : ventilateur, rue, clavier, télé effacés AVANT l'envoi
    (−17 dB mesurés sur un ventilateur + clavier, la voix intacte). Bouton « Anti-bruit IA » pour le couper (musique).
  - Micro traité : passe-haut 85 Hz, présence de la voix, compresseur doux (niveau régulier), limiteur (jamais saturé).
    Si le moteur audio s'endort (veille du téléphone) → retour automatique au micro brut, l'appel ne coupe pas.
  - Son protégé contre les coupures : audio redondant RED (en HD, jusqu'à 6 personnes) + tampon de lecture adaptatif
    quand le réseau hache.
  - 👨‍🏫 Voix du prof prioritaire : quand il parle, les autres voix baissent à ~45 % ; les élèves envoient en priorité
    vers le prof ; sur un réseau très faible entre deux élèves, la caméra est suspendue pour garder le son.
  - Écran / tableau / feuille en VP9 (texte plus net à débit égal), image partagée en 1080p, débit HD relevé.
  - Enregistrement des séances : son 48 kHz 64 kb/s mixé avec compresseur (tout le monde au même volume), image 12 i/s.

v209 — Sujets inédits à l'infini, figures exactes, copie modèle, classement de classe, vidéo de ta copie
  - 🎲 Sujets inédits (variants.js) : 32 générateurs (17 maths, 15 physique-chimie) au format d'un vrai
    contrôle (barème /20 exact, durée, consignes, données encadrées). Données tirées au hasard, corrigé
    CALCULÉ par le programme (aucune erreur d'IA) ; vérifié sur 12 800 sujets. Même graine = même sujet.
    Utilisés en priorité par « Contrôle demain » et dans la Banque (boutons Semestre 1 / 2).
  - 📐 Figures 2D exactes (figures.js) : plan incliné, téléski, chute, disque, circuit, lentille (construction
    des rayons), solénoïde, rails de Laplace, dosage, repère, courbes. Une figure qui donnerait la réponse
    (courbe, image d'une lentille, cercle) n'apparaît qu'au corrigé. Ajoutées aussi aux contrôles de la banque.
  - 📝 Copie modèle sous chaque question du corrigé : rédaction attendue, mots de liaison en couleur
    (puisque, or, donc, alors, d'où…), sur papier ligné. Exacte pour les sujets inédits ; rédigée par l'IA
    pour la banque avec contrôle des résultats (et alerte si un résultat manque), mise en cache.
  - 🏆 Classe : le prof donne un contrôle (sujet inédit identique pour tous ou banque) ; chaque élève compose
    UNE fois, chronométré ; la note part au prof : moyenne, médiane, histogramme, 3 erreurs les plus
    fréquentes, classement + podium (affichable ou masqué pour les élèves). Fichier classe-ctrl.js.
    ⚠️ Publier les nouvelles règles Firestore (regles-firestore-v209.txt) dans la console Firebase.
  - 🎬 Vidéo de correction de TA copie : la photo de ta rédaction, erreurs entourées en rouge une par une
    et expliquées à voix haute, étapes justes cochées, note dans la marge, puis « ce qu'il fallait écrire ».
  - Le correcteur IA reçoit maintenant les données de l'exercice et la rédaction modèle exacte.

v208b — Vérification de la mise en ligne fiable
  - sw.js : les requêtes de vérification (?chk=) vont toujours au serveur (plus jamais une vieille copie du cache).
  - stats.html : un fichier signalé est revérifié automatiquement ; conseils si le déploiement Cloudflare est en cours.

v208 — Mode « Contrôle demain », 28 contrôles Maths/PC, copies mieux lues, classe en HD
  - controles-maths.js (17 contrôles, un par chapitre) + controles-pc.js (11 contrôles physique + chimie,
    semestres 1 et 2) : format des vrais devoirs marocains, barème /20, corrigés détaillés, valeurs vérifiées.
  - controle.js (page Examens, lien examens.html#controle, rappel dans le coach du jour) : matière + date +
    chapitres (ou chapitre libre) → plan jusqu'au jour J : fiche express, QCM ciblés, 2 exercices type,
    contrôle blanc composé sur EXACTEMENT ces chapitres (ou sujet sur mesure par l'IA) → note estimée /20,
    3 erreurs les plus coûteuses, puis note réelle → moyenne et écart. Synchronisé avec le compte (sync.js).
  - scan.js : photo de copie redressée (détection de la feuille), ombres retirées, écriture renforcée, 2200 px ;
    alerte photo floue / sombre / reflet / trop petite, recadrage manuel, « Reprendre » direct.
    Tuteur : photos de feuilles nettes en 2048 px (miniature dans l'historique).
  - examens.html : lecture de la copie en 2 temps (transcription dédiée → l'élève vérifie → correction).
  - functions/api/chat.js : options par requête (température basse, réponses longues), marge de « réflexion »
    Gemini (la lecture n'est plus coupée), images « haute définition » chez OpenAI, délai 70 s pour les photos.
  - brio-salle.js / brio-classe.js : caméra 720p 30 i/s, feuille/écran 1080p net, son Opus 64 kb/s + FEC,
    micro 48 kHz, débit adapté au réseau toutes les 4 s, bouton « Qualité HD / Mode économie ».

v207 — Suppression des comptes de test, e-mails vérifiés même sans serveur, page TOUJOURS verticale
  - Cause des comptes « abd@gmil.com / abc@gmail.com » : la mise à jour v206 n'était pas entièrement sur GitHub
    (functions/api/email-check.js absent, sync.js / sw.js / styles.css… anciens) ; le contrôle était alors sauté.
    Désormais les règles (fautes de frappe, Gmail impossibles, adresses jetables) sont AUSSI dans auth.js :
    elles s'appliquent même si le serveur ne répond pas.
  - stats.html (admin) : statut de chaque adresse (✓ Google / ✓ Confirmée / ⚠ Non confirmée), cases à cocher,
    « Sélectionner les adresses non confirmées », bouton 🗑️, confirmation ; nouveau functions/api/comptes.js
    (liste Firebase Authentication + suppression définitive : connexion + fiche + audience ; jamais un admin).
  - stats.html : « 🩺 Vérifier la mise en ligne » (version.json) → liste les fichiers oubliés sur GitHub.
  - orient.js réécrit : plus de message ; à l'horizontale sur téléphone la page est re-tournée automatiquement et
    reste exactement verticale (mise en page, défilement au doigt, fenêtres, menus). Vidéo plein écran : libre.

v206 — Inscription professionnelle, adresses e-mail vérifiées, téléphone en mode vertical
  - Nouvelle fenêtre Compte (toutes les pages) : titre, logo, bouton Google officiel (logo 4 couleurs),
    champs plus grands, œil pour afficher le mot de passe, touche Entrée, chargement animé, feuille en bas sur téléphone.
  - Vérification des e-mails à l'inscription : functions/api/email-check.js (format, fautes de frappe
    « gmial.com → gmail.com ? », adresses jetables refusées, Gmail impossibles, domaine qui n'existe pas / sans MX).
  - Lien de confirmation obligatoire : compte e-mail inactif tant que le lien n'est pas ouvert
    (pas de synchro, pas de classe, pas de code Premium). Écran « Confirme ton adresse » : ouvrir la boîte mail,
    renvoyer (60 s), changer d'adresse (supprime le compte non confirmé), mise à jour automatique.
    Google = adresse déjà vérifiée. Anciens comptes non confirmés : lien envoyé à la prochaine connexion.
  - Mot de passe des nouveaux comptes : 8 caractères min., lettres + chiffres. Nom demandé.
  - Règles Firestore : connecte() exige une adresse confirmée (regles-firestore-v206.txt) → À PUBLIER.
  - /api/premium (POST) : refuse un compte dont l'adresse n'est pas confirmée.
  - Téléphone en vertical : orient.js (toutes les pages) + manifest « portrait » + appli Android « portrait »
    (nouvelle APK à générer). Tablettes, PC et vidéo en plein écran : non concernés.

v205 — Correctif Premium : le statut ne se perd plus en changeant d'onglet ou de page
  - Cause : apres l'activation d'un code, les onglets/pages deja ouverts (ou restaures par « Retour »)
    gardaient l'ancien affichage « Gratuit » ; et a l'ouverture d'une page, une simple lecture de la fiche
    du compte sans plan visible suffisait a RETIRER le Premium de l'appareil.
  - premium.js : le Premium se propage tout de suite a tous les onglets (evenement storage), aux pages
    restaurees (pageshow) et au retour au premier plan ; le badge « IA » suit le nouveau plan.
  - auth.js : le Premium n'est plus jamais retire sur une seule lecture ; on demande au serveur
    (GET /api/premium). Retire seulement si le serveur CONFIRME ; serveur injoignable -> on garde.
  - functions/api/premium.js : nouveau GET (etat du plan relu cote serveur). Si un code a ete utilise
    par le compte mais que le plan manque dans sa fiche, le plan est reconstruit et reecrit (auto-reparation).
  - Aucune regle Firestore a changer.

v204 — Passage « production » : sécurité, cohérence, cadre légal, SEO
  SÉCURITÉ
  - Faille fermée : un utilisateur pouvait s'attribuer Premium en écrivant « plan » dans son document.
    Règles : users/{uid} interdit plan/role/admin côté navigateur ; premium_codes réservé à l'admin ;
    admin = e-mail du propriétaire ET vérifié (email_verified) ; membres/vidéos d'une classe visibles
    seulement par la classe ; inscription d'un membre limitée aux champs name/t/seen.
  - functions/api/premium.js : activation des codes 100 % serveur (compte de service, écriture atomique
    code + plan, 8 essais / 10 min, plus de cumul en réutilisant son propre code).
  - functions/api/admin.js : rôle admin vérifié par le serveur ; le lien « Générer des codes » n'existe
    plus dans le HTML, il est ajouté seulement après confirmation ; plus d'e-mail admin dans le code public.
  - Firebase hébergé par Brio (vendor/firebase, v10.12.5) : la connexion marche même si gstatic est bloqué.
  ACCUEIL / NAVIGATION
  - Carte « Créations » ; compteur d'espaces calculé (12) ; pied de page aligné sur le menu ;
    « Parler au Tuteur IA » et la carte Tuteur ouvrent le tuteur en plein écran (?tuteur=1).
  LÉGAL ET CONFIANCE
  - apropos.html, confidentialite.html (loi 09-08, CNDP, mineurs, caméra/micro/enregistrements),
    cgu-cgv.html (prix, codes, rétractation loi 31-08), mentions-legales.html ; identité dans site-config.js.
  - Pied de page légal sur toutes les pages (sauf Échecs et Code, inchangés) ; case CGU à l'inscription.
  - Classe : consentement avant d'entrer en salle, micro + caméra coupés à l'entrée, accord obligatoire
    pour entrer dans une séance enregistrée, alerte « Rester / Quitter » si l'enregistrement démarre.
  SEO
  - canonical + Open Graph + Twitter sur toutes les pages publiques, og-image.jpg (1200×630),
    sitemap.xml, robots.txt, manifest.json propre (nom Brio, icônes masquables, raccourcis).
  - scripts/domaine.mjs : change le domaine partout en une commande (modèle d'action GitHub :
    scripts/domaine-workflow.yml).

v203 — Clés de notification vérifiées + activation de la réception directe
  - Le test a révélé « Invalid EC key in JSON Web Key » : VAPID_PRIVATE ne correspond pas à VAPID_PUBLIC
    (aucune notification navigateur ne pouvait partir). GET /api/push?check=1 vérifie les clés et le compte FCM ;
    le diagnostic l'affiche. Espaces / retours à la ligne autour des clés tolérés.
  - Appli : « brio://fcm?back=… » récupère l'adresse directe du téléphone et la renvoie au site ;
    bouton « 🔗 Activer la réception directe » dans le diagnostic.

v202 — Appli Android : réception DIRECTE des appels (Firebase Cloud Messaging)
  - Constat (diagnostic sur le téléphone) : tout était enregistré, mais aucune notification n'arrivait
    par Chrome sur le téléphone. L'appli reçoit maintenant les notifications DIRECTEMENT (FCM, priorité
    haute) et fait sonner elle-même le téléphone : sans dépendre de Chrome.
  - android/ : BrioFcmService (sonnerie insistante 45 s pour les appels), BrioFcm (jeton), le jeton est
    transmis au site au lancement ; Firebase s'active dès que android/app/google-services.json existe.
  - functions/api/push.js : envoi FCM HTTP v1 (secret Cloudflare FCM_SERVICE_ACCOUNT = JSON du compte de
    service Firebase), pas de doublon avec le navigateur du même téléphone, repli automatique sur le Web Push.
  - Test de sonnerie : immédiat, affiche la réponse du serveur (« Google a accepté ») et vérifie la réception ;
    option « écran verrouillé (dans 8 s) ». Diagnostic : ligne « Réception directe de l'appli ».
  - Règles Firestore : documents push « uid__f… » (jeton de l'appli) autorisés (à recoller).

v201 — Sonnerie des appels fiable (appli Android + navigateur)
  - Causes corrigées : (1) un seul abonnement par personne → le téléphone était écrasé par l'ordinateur ;
    désormais un document PAR APPAREIL (classes/{code}/push/{uid}__{appareil}) ; (2) quand Brio était à l'écran,
    aucune vraie notification n'était affichée (donc pas de sonnerie de l'appli) : pour un appel, la
    notification système est maintenant TOUJOURS affichée ; (3) le bouton « Tester » envoyait la notification
    pendant que Brio était à l'écran → rien ne sonnait.
  - Nouveau « 📞 Tester la sonnerie » : le serveur envoie un vrai appel-test à CET appareil 8 s plus tard
    (le temps de verrouiller le téléphone), puis « As-tu entendu ? Oui / Non ».
  - Diagnostic des notifications (autorisation, service, abonnement, enregistrement, dernière notification
    reçue, moteur Chrome/Samsung Internet) + test du son de l'appli SANS Internet (brio://test-sonnerie).
  - Un appel ouvert depuis l'ordinateur fait aussi sonner le téléphone du même compte.
  - Appli Android : s'ouvre toujours avec Google Chrome s'il est installé (Samsung Internet ne transmet pas
    les notifications à l'appli), nouvelle activité de test de sonnerie / réglages.
  - Règles Firestore : bloc push/{pid} mis à jour (à recoller).

v200 — Analyse complète des 3 œuvres
  - oeuvres-analyse.js : pour chaque œuvre, l'essentiel, la structure, la narration, les registres,
    les procédés d'écriture, les symboles, l'analyse des personnages, la portée, des questions types
    du régional avec réponses et des sujets de production écrite avec plan ; + une analyse
    (Enjeu / Procédés / À retenir) pour CHACUNE des 79 parties du résumé.
  - Dossier : onglets « 🔬 Analyse » et « 📝 Examen » (voir la réponse, s'entraîner, correction par Brio),
    bouton « 🔍 Analyse de ce passage » sous chaque partie, la voix de Pierre lit résumé + analyse.
  - Quiz enrichi (symboles, registres), cartes mémoire (symboles, procédés, questions types),
    et la mémoire du tuteur contient désormais l'analyse.

v199 — Écoute des œuvres avec la voix gratuite de Pierre
  - Le dossier d'œuvre lit chaque partie avec la voix de Pierre (Piper, installée une fois, hors ligne,
    aucun crédit ElevenLabs) ; tout est écoutable pour tous. Pause / reprise / vitesse / enchaînement.
  - brio-voice.js : speak(..., { voice: 'male', rate }) impose un timbre (jamais la Voix Studio payante).
  - La voix Premium ElevenLabs reste possible plus tard (scripts/voix-oeuvres.mjs, non activé).

v198 — Œuvres : voix Premium, explication de passages, mémoire de Brio
  - brio-oeuvres.js : dossier d'œuvre enrichi (8 onglets : Résumé, Repères, Personnages, Thèmes,
    Citations, Méthode, Quiz, Questions). ▶ sur chaque partie + « Écouter tout le résumé » (lecteur,
    vitesse, enchaînement). Gratuit : présentation + 1re partie ; Premium : tout.
  - Sélection d'une phrase → « 📖 Expliquer ce passage » (situé dans l'œuvre, procédés, question d'examen).
  - Onglet Questions : questions suggérées, question libre, explication d'un passage collé depuis le livre.
  - Quiz de 10 questions fabriqué depuis le dossier (personnages, moments, thèmes, citations) + XP.
  - Mémoire : le tuteur reçoit automatiquement la fiche complète de l'œuvre dont on parle
    (titre, auteur ou personnage cité), sur toutes les pages.
  - Audio fabriqué UNE SEULE FOIS : scripts/voix-oeuvres.mjs + .github/workflows/voix-oeuvres.yml
    → audio/oeuvres/*.mp3 (secret GitHub ELEVENLABS_API_KEY). Ensuite 0 crédit par écoute.
  - functions/api/chat.js : les consignes système sont gardées même dans une longue conversation.

v197 — Appli Android Brio (sonnerie Brio même écran éteint)
  - Dossier android/ : appli « Brio » (com.brio.bac) qui ouvre le site dans Chrome (TWA),
    avec 2 canaux de notification : « Appels de la classe » (sonnerie Brio qui se répète 45 s)
    et « Messages, devoirs et rappels » (petit son Brio).
  - .github/workflows/android.yml : GitHub fabrique l'APK tout seul et publie Brio.apk sur le site.
    Secrets GitHub nécessaires : BRIO_KEYSTORE et BRIO_KEY_PASS (ne JAMAIS mettre la clé dans le dépôt).
  - .well-known/assetlinks.json : ajoute l'empreinte de la nouvelle appli (l'ancienne reste).
  - appli.html : page de téléchargement + installation. Lien en bas de l'accueil et dans 🔔 (Android).
  - Notifications de classe envoyées en priorité haute (arrivent même téléphone en veille).

v196 — Classe complète : salle d'étude, enregistrement, partage sur téléphone
  - Salle d'étude (élèves seuls) : réunion sans le prof, tout le monde parle et partage caméra/écran.
  - Téléphone : « Montrer ma feuille » (caméra arrière) + « Partager une image » à la place de l'écran.
  - Caméra : bouton Retourner (avant/arrière). Grille quand 3+ vidéos. Réactions 👍👏❤️😂🎉🤔.
  - Enregistrement de séance (image+son ou son seul, 90 min max), chapitres auto,
    revisionnage par toute la classe dans l'onglet Vidéos (+ téléchargement, suppression).
  - Prof : interrupteur « Les élèves peuvent partager caméra et écran ».
  - Sonnerie activée par défaut (en rejoignant/créant une classe) + fenêtre d'invitation sur nouvel appareil.
  - Classes rejointes retrouvées sur tout appareil (compte). Carte « Classe » sur l'accueil.
  - Plus aucun message technique « configurer Firebase » visible.
  - Règles Firestore : blocs etude, etudesig, recs (à recoller).

v195 — E-mails automatiques depuis contact.brio.bac@gmail.com
  - emails/Code.gs + emails/appsscript.json (Google Apps Script, gratuit) : campagne
    « nouveautés », bienvenue, relances après 5 / 12 / 26 jours d'absence (12 modèles
    différents, personnalisés), rappel fin de Premium, lien de désabonnement signé.
  - Compte : case « Recevoir les e-mails de Brio » + « Nous écrire » ; menu Plus → Nous contacter.
  - GUIDE partie 12.

v194 — Notifications de classe (gratuites) : messages, appels qui sonnent, devoirs
  - Web Push standard (functions/api/push.js, chiffrement RFC 8291 + VAPID), sans service payant.
  - Notification pour chaque message / annonce / sondage / quiz / vidéo de la classe, message
    privé, devoir rendu (au prof) et corrigé (à l'élève).
  - APPEL : quand la salle vocale s'ouvre, les autres reçoivent une notification qui sonne,
    vibre longtemps, reste affichée, avec « Rejoindre l'appel » ; page ouverte → sonnerie + vibration.
  - 🔔 dans chaque classe : activer, tester, couper messages et/ou appels par classe.
  - Pastille (nombre) sur l'icône de l'appli ; clic sur une notification → bon onglet de la classe.
  - Brio à l'écran : bannière dans la page au lieu d'une notification système.
  - cles-notifications.html : génère les clés VAPID (GUIDE partie 11). firestore.rules : bloc push.

v193 — Menu structuré, Classe enrichie, 5 niveaux d'échecs « Légendes »
  - Menu : Accueil · Apprendre ▾ (Cours, QCM, Cartes, Examens, Outils) · Progrès · Classe ·
    Plus ▾ (Échecs, Code, Coran, Créations) · bouton Premium doré ; icônes, descriptions ;
    sur téléphone : tiroir en sections (tuiles). Bouton « Brio » réduit en pastille au défilement.
  - Classe : 📝 Devoirs (date limite, photo de la copie, note + retour, rappel aux retardataires),
    🎯 Quiz chrono (bonne réponse secrète, points à la vitesse, révélation auto, podium),
    🏆 classement des quiz, 🙈 questions anonymes, 📅 prochaine séance (compte à rebours, .ics).
  - Échecs : niveaux 41 à 45 « Légendes » : positions RÉELLES (Morphy 1858, Anderssen 1851/1852,
    Lasker–Thomas 1912, Réti 1910, Fischer 1956, Boden 1853, Rubinstein 1907, Légal, Greco),
    prouvées par Stockfish + les problèmes les plus durs de la banque (mats en 5 à 7, coups calmes).
  - firestore.rules : devoirs, rendus, quiz → À RECOLLER dans Firebase.

v192 — Classe pro : écran & caméra du prof, sondages, nouveau design ; échecs +5 niveaux
  - Salle vocale : le prof partage son ÉCRAN (ordinateur) et sa CAMÉRA AVANT (PC/téléphone) ;
    grande scène + vignette, plein écran, arrivées en retard servies, sans renégociation.
  - Fil : 📊 sondages en direct (prof), vote modifiable, résultats après vote, clôture.
  - Design : nouvelle page Classe (bandeau, sélecteur Élève/Prof, cartes de classes, bandeau de
    classe coloré, onglets collants), mode « focus » dans une classe, PC + téléphone + sombre.
  - Correctif global : en thème automatique clair, plusieurs boutons violets avaient un texte
    noir illisible (bouton Brio, « Rejoindre », envoyer…) → corrigé partout.
  - Menu : Échecs et Code ne disparaissent plus sur téléphone (cadenas 🔒 si pas Premium).
  - Échecs : 5 niveaux experts (Grand Maître, Champion, Légende, Titan, Stockfish ultime), niveau mémorisé.
  - Salle vocale robuste : horloges décalées, attente du relais 4G, son débloqué au toucher,
    relance auto, panneau 🔧 Diagnostic.
  - firestore.rules mis à jour (sondages) : À RECOLLER dans Firebase.

v191 — Relais vocal ExpressTURN (gratuit, sans carte)
  - turn.js accepte un relais TURN fixe : secrets TURN_SERVER + TURN_USERNAME +
    TURN_PASSWORD (ExpressTURN : 1000 Go/mois gratuits). GUIDE partie 10, option 0.

v190 — Relais vocal 4G/5G gratuit sans carte bancaire
  - functions/api/turn.js : prend en charge Open Relay / Metered (secrets
    METERED_APP + METERED_API_KEY, 20 Go/mois gratuits) ; Cloudflare Realtime reste possible.
  - GUIDE partie 10 mise à jour.

v189 — Classe EN DIRECT + salle vocale
  - Chaque classe devient un espace vivant (Firestore en temps réel, sans recharger) :
    📣 Fil (messages, questions « Résolue », annonces épinglées, vidéos annoncées,
    réponses citées, formules $x^2$), ✉️ messages privés élève ↔ prof,
    👥 membres « en ligne / vu il y a… », badges non lus, présence.
  - 🎙️ Salle vocale de groupe (WebRTC, jusqu'à 8) : micro, main levée, indicateur
    « parle », écoute seule sans micro, prof : couper un micro / tout couper /
    fermer la salle / salle libre ou seulement en sa présence ; barre d'appel
    flottante ; 📝 tableau commun + ⏱️ minuteur partagés.
  - Nouveau : brio-salle.js, functions/api/turn.js (relais TURN Cloudflare, optionnel),
    firestore.rules (RÈGLES COMPLÈTES à coller dans Firebase).
  - GUIDE : partie 8 (règles) et partie 10 (TURN).
  - Relais TURN gratuit SANS carte bancaire : Open Relay / Metered (secrets
    METERED_APP + METERED_API_KEY), ou Cloudflare Realtime (TURN_KEY_ID + TURN_KEY_API_TOKEN).

v188 — Son de la leçon à télécharger
  - Sous chaque vidéo : bouton « 🎧 Son de la leçon » = toute l'explication
    (ta voix + musique de fond, exactement le mixage de la vidéo).
  - Format M4A (AAC) sur Chrome Windows/Mac/Android ; sinon MP3 léger
    (≈ 0,5 Mo/minute, encodeur LAME auto-hébergé : lame.min.js, LGPL).
  - Marche aussi pour les vidéos déjà enregistrées (son extrait du fichier).

v187 — Sous-titres propres + diapositives vivantes
  - BUG sous-titres : la consigne « Visuel: sécante ; f=… ; titre=… » était LUE et sous-titrée (souvent écrite
    en gras **Visuel :** ou collée dans la VOIX), et un « $ » mal fermé transformait des phrases entières en
    formule (lettres espacées, mots collés : « D e l a s é c a n t e »). Corrigé à 4 niveaux :
    lecture du texte de l'IA (gras/markdown, consigne dans la VOIX), nettoyage de la narration avant la vidéo
    (la consigne est retirée et l'animation REMISE à sa place), « $ » orphelins / morceaux de texte jamais
    traités comme des formules, mots ≥ 4 lettres lus comme des mots.
  - Diapositives vivantes : transition « page qui pousse » avec parallaxe, titre révélé mot par mot,
    pointeur lumineux qui glisse vers la puce expliquée, mots de la puce qui s'allument quand la voix les dit.
  - L'IA doit mettre un élément visuel animé dans CHAQUE section ; le relecteur en ajoute s'il en manque
    et retire toute consigne restée dans la voix.

v186 — Voix Studio (ElevenLabs) pour les comptes Premium
  - Voix principale : toujours la voix de Saad (locale, gratuite). Voix secondaire « 🎙️ Voix Studio » (ElevenLabs,
    voix 2Kq7CyAYFCD4htNaglDX) réservée aux comptes Premium : panneau 🎙️, vidéos, lecture du chat, FR et arabe.
  - SÉCURITÉ : la clé reste dans le coffre Cloudflare (secret ELEVENLABS_API_KEY) ; le serveur /api/studio vérifie
    l'origine, la signature du jeton Firebase, le compte Premium, la voix autorisée, la longueur du texte et un
    quota par élève et par jour (ELEVEN_DAILY_CHARS, 6000 par défaut) ; cache : un texte déjà lu ne coûte rien.
  - Économie de crédits : modèle Flash v2.5 par défaut (ELEVENLABS_MODEL pour changer), phrases regroupées.
  - Crédits épuisés, quota du jour atteint ou panne : bascule automatique sur la voix de Saad, avec un message.
  - Ajouter une voix : une ligne dans VOICES (functions/api/studio.js) + un bouton dans brio-voice.js.

v185 — Vidéos qui s'adaptent, méthode Feynman, rappels espacés, mode examen, copie annotée, mode classe
  - VIDÉO ADAPTATIVE : une mauvaise réponse à « À toi de jouer » déclenche, sur le moment, une mini-explication
    différente (3-4 étapes dites avec la voix de Brio) + une question de vérification, puis la vidéo reprend.
  - « 🎤 EXPLIQUE-LE À BRIO » (Feynman) : l'élève explique à voix haute ou par écrit ; Brio note sa compréhension
    /100, liste ce qui est compris, flou, faux, mémorise les points faibles et crée une mini-vidéo ciblée dans le chat.
  - ANIMATIONS DE CONSTRUCTION : sécante → tangente (h → 0), limite (zoom), transformations de courbes
    (f(x+a), f(x)+b, k·f(x)), intégrale (rectangles de plus en plus fins → aire).
  - TA COPIE CORRIGÉE EN VIDÉO : photo de la copie annotée à l'encre rouge (cercles tracés à la main, ✓, notes
    dans la marge, points, note finale entourée). Photo gardée sur l'appareil (IndexedDB), pas dans le cloud.
  - RAPPELS ESPACÉS : vidéo vue à 80 % → rappels de 30 s à J+1, J+3, J+7 (l'essentiel lu par la voix + une
    question) ; erreur → on recommence à J+1. Carte « 🔁 Rappel de 30 s » sur le site + notification du jour.
  - MODE EXAMEN : « Barème: », « Temps: », « Correcteur: » (cases cochées), « Piège: » ; bouton
    « 🎓 Corrigé d'examen en vidéo » dans le chat.
  - MODE CLASSE (page 🏫 Classe, brio-classe.js) : le prof crée une classe et envoie des vidéos ; les élèves
    rejoignent avec un code ; tableau de bord : % vu, réussite par question, passages les plus revus, tableau
    des élèves. À activer une fois : règles Firestore, GUIDE partie 8.

v184 — Vidéos de leçons « niveau prof » (toutes les idées appliquées)
  - RELECTEUR avant fabrication : contrôles automatiques (figure hors sujet, graphe annoncé mais absent,
    diapo vide, LaTeX dans la voix, doublons) + relecture par l'IA (maths justes, cohérence voix ↔ écran) ;
    corrections appliquées seulement si elles sont valides ; détail affiché sous la vidéo (« 🔎 Relue par Brio »).
  - TABLEAU DU PROF : lignes « Calcul: $…$ — justification » écrites à la craie, ligne par ligne, sur un tableau
    noir ; « Variations: … » et « Signes: … » → tableaux de variations / de signes qui se remplissent case par case
    (flèches ↗ ↘ animées, valeurs interdites ||) ; le terme dont parle la voix est éclairé dans la formule.
  - « À TOI DE JOUER » : sections QUESTION (Q:, A) à D), Réponse:, Explication:) → dans la vidéo : 4 cartes,
    anneau de réflexion, puis la bonne réponse ; dans le lecteur : la vidéo S'ARRÊTE, l'élève répond, Brio corrige
    (+5 XP), puis la vidéo reprend. Le relecteur en ajoute une si la leçon n'en a pas.
  - NOUVELLES FIGURES : droite des réels (intervalles, intersection), barycentre, avancement (réactif limitant),
    dipôle RC (charge/décharge, τ).
  - VERSIONS : ⚡ Express (~2 min), Standard, 🔬 Approfondie (l'IA ajoute exemple au tableau, exercice, question).
  - PLAN MODIFIABLE avant le rendu : réordonner, retirer, renommer, changer la voix d'une diapo ; « Plan d'origine ».
  - SOUS-TITRES BILINGUES : FR + عربي affichés ensemble.
  - REPRISE « ⏯ Reprendre à 2:31 » et SÉRIE du chapitre (tes autres vidéos sur le sujet, avec % vu).
  - VIDÉO PERSONNALISÉE : l'IA insiste sur les points faibles mémorisés de l'élève s'ils concernent le chapitre.

v183 — Voix de Saad partout + audit complet des vidéos
  - CAUSE « voix de femme » : (1) les réglages enregistrés avant la voix de Saad contenaient « female »
    (ou « voix en ligne ») → migration automatique vers la voix de Saad en HD ; (2) à la 1re lecture,
    Brio parlait avec la voix en ligne (féminine) pendant l'installation → il installe maintenant d'abord
    la voix (≈ 15 s, progression affichée) puis parle avec elle. Vérifié sur le Chrome de Saad : vidéo
    générée avec sa voix (hauteur moyenne 151 Hz, voix masculine), 0 appel à la voix en ligne.
  - Vidéos : figures et courbes visibles dès la 1re phrase de la diapo ; durée mini des animations 6 s
    (fini les longs silences) ; lecture des maths : intervalles (« l'intervalle ouvert de 0 à 1 »),
    « il existe un unique », « cosinus carré de x », m·s⁻², ℝ*, (mod n), ensembles {x ∈ ℝ | …}.
  - Nouveau test de bout en bout : 4 vidéos (maths 16:9 et 9:16, physique, arabe) — format, aucun silence
    > 3 s, voix présente, 100 % voix de Saad en français.

v182 — Version finale voix + vidéos
  - CAUSE RÉELLE « toujours la voix en ligne » (vérifiée sur le Chrome de Saad) : le service worker servait les
    pages depuis son cache AVANT de regarder le réseau → ce Chrome tournait encore en v177 (sans la voix de Saad).
    Les pages sont maintenant servies RÉSEAU D'ABORD (cache seulement hors-ligne ou après 4 s sans réponse),
    + bandeau « ✨ Nouvelle version de Brio — toucher pour mettre à jour » si une version sort pendant que la page est ouverte.
  - Vidéos : transition « fondu au noir » (fini les titres superposés pendant les changements de diapo).
  - Vidéos : l'IA demandait parfois le cercle trigonométrique pour la parité → remplacé par la bonne courbe (x² / x³).
  - Vidéos : la courbe se trace dès le début de la diapo ; animations à durée minimale 8 s (au lieu de 10 s de vide).
  - Maths affichées : ℝ∖{3}, {x ∈ ℝ | x > 0}, S = {1;2} (les accolades disparaissaient : « ℝ \3 ») ;
    lues « R privé de 3 », « l'ensemble des x de R tel que… ».

v181 — Voix de Saad dans les vidéos : solution fiable
  - Cause trouvée sur le Chrome de Saad : le moteur vocal venait de jsDelivr à ~250 Ko/s depuis le Maroc,
    l'installation n'aboutissait jamais à temps et la vidéo prenait la voix en ligne.
  - Le moteur est maintenant servi par le site : voix/moteur/ (ONNX Runtime Web 1.18, MIT ; piper-phonemize +
    données eSpeak NG, GPL-3). Les CDN ne servent plus que de secours. Installation complète mesurée : ~70 s, une fois.
  - Téléchargements fiables : 3 essais par fichier puis CDN de secours.
  - Vidéos : la voix choisie est installée AVANT de parler, avec la progression « 🎙️ Installation de la voix
    de Brio (une seule fois)… X % », sans limite de temps ; la voix en ligne seulement si l'installation échoue.
  - BrioVoice.ensure(gender, cb) ajouté.

v180 — Les vidéos parlent avec la voix de Saad
  - Bug : les réglages de la vidéo (👩/👨) étaient mémorisés à part et pouvaient garder « Masculine » ;
    et tant que la voix HD n'était pas installée, la vidéo prenait la voix en ligne.
  - Réglages vidéo : nouveau choix « ✨ Saad » (premier), qui suit toujours la voix choisie dans 🎙️.
  - La vidéo ATTEND maintenant que la voix choisie soit installée (1re fois) au lieu de basculer sur la voix en ligne.

v179 — La voix principale porte le nom de Saad
  - Panneau 🎙️ : premier timbre « ✨ Saad — voix principale de Brio », sélectionné par défaut.
  - Modèle de voix découpé en 6 morceaux de 10,6 Mo (l'envoi par le site GitHub refusait les gros fichiers).

v178 — LA VOIX DE SAAD devient la voix de Brio
  - Nouveau dossier voix/ : modèle Piper entraîné sur les 368 phrases enregistrées par Saad
    (329 époques sur Colab, base Siwis). Découpé en 6 morceaux de 11 Mo (envoi par le site GitHub limité à 25 Mo par fichier)
    + voix/brio.onnx.json. Servi par le site lui-même, recollé et gardé sur l'appareil (hors connexion).
  - C'est désormais la voix par défaut (timbre « ✨ Saad — voix principale de Brio ») pour le chat, les cours,
    les vidéos, les MP3 et les échecs ; Siwis et Pierre restent au choix. Arabe : voix en ligne.
  - sw.js ne met pas voix/ en double dans son cache.
  - Prononciation : « Très » (et autres mots courts en majuscule) n'est plus épelé ; « d'Ohm », « L'ADN »
    ne sont plus lus « prime » ; f'(x) → « f prime de x ».
  - Pour remplacer la voix plus tard : remplacer les fichiers de voix/ et augmenter ver dans brio-voice.js.

v177 — Carte vidéo élégante + voix automatique
  - Bug : brio-voice.js et brio-video.js utilisaient le même identifiant de style (« bvCss ») → la carte
    vidéo perdait toute sa mise en forme. Corrigé (bvoCss).
  - Nouvelle carte vidéo : scène arrondie, barre d'actions (Télécharger · Autre version · Sous-titres ·
    « Gardée dans ce chat »), deux outils en cartes (✋ Lever la main, 🧠 Vérifie que tu as compris),
    sommaire des chapitres repliable sur deux colonnes avec chapitre en cours surligné.
  - Voix : installation AUTOMATIQUE de la voix HD au premier usage (arrière-plan, pas en économie de données
    ni réseau lent) ; Brio parle tout de suite avec la voix en ligne puis passe à la voix HD tout seul.
  - Lecture des maths/physique complétée : toutes les lettres grecques (λ, θ, φ, ψ, χ, η, ν…), ∑ et ∫ avec
    bornes, modulo, ∘ (rond) vs ° (degrés), m·s⁻² en LaTeX, ≡, ∖, ∅, ¬, ∧, ∨, ∝, ↦…

v176 — Voix de Brio : prononciation corrigée
  - Bug majeur : les phonèmes étaient séparés par des espaces (le modèle entendait une frontière de mot
    entre chaque son) → mots déformés. Corrigé.
  - Le module phonétique s'épuisait après ~120 phrases (la voix HD tombait en panne) : renouvelé automatiquement.
  - Lecteur mathématique : =, ≠, ≤, ≥, <, >, ±, ×, ·, /, √, ², ³, 10⁻³, indices, f(x), f′(x), f⁻¹, ‖u‖, |x|,
    ∈, ∪, ∩, ⇒, ⇔, ∀, ∃, ¬, ∞, lettres grecques, sin², ln, lim… dits en français.
  - Unités dites en toutes lettres (9,8 N → 9,8 newtons ; m/s, m·s⁻², mol·L⁻¹, °C…), y compris « en m/s ».
  - Mots lus « à l'anglaise » par le phonétiseur (algorithme, arithmétique, rythme, éthanol, Pythagore,
    newton, maths…) : règle « th » → « t » + petit dictionnaire de prononciation. Vérifié sur les 4 268 phrases des cours.
  - Texte des leçons extrait proprement (plus de mots collés « L'intuitionImagine », tableaux, figures SVG ignorées,
    formules KaTeX relues depuis leur source).

v175 — La voix de Brio, construite dans le navigateur (sans API)
  - brio-voice.js : voix neuronale libre (Piper/VITS) générée sur l'appareil de l'élève,
    installée une fois (bouton 🎙️ du chat), puis hors connexion. Timbres : Siwis (féminine),
    Pierre (masculine). Exécutée dans un Worker : l'interface reste fluide.
  - Le « réalisateur » de prosodie : groupes de souffle, rôle de chaque phrase (ouverture,
    question, idée-clé, encouragement, énumération, conclusion) → tempo, hauteur (sans changer
    la durée), expressivité, silences dosés, déclinaison et micro-variations anti-monotonie.
  - Mastering : passe-haut, chaleur, présence 3 kHz, sifflantes adoucies, compression, volume constant.
  - Lecture enchaînée sans couture (synthèse en avance) ; MP3/WAV et vidéos de cours utilisent la même voix.
  - Arabe : voix en ligne (prononciation fiable) avec la même mise en scène et le même son.
  - /api/tts simplifié : plus aucun moteur à clé, seulement la voix gratuite de repli.

v173 — Onglets instantanés
  - Chaque page de la version installée est servie immédiatement depuis l'appareil, puis rafraîchie
    en arrière-plan (une nouvelle mise en ligne s'applique dès que le service worker est mis à jour).
  - Scripts et styles versionnés (?v=NNN) servis directement depuis le cache : plus de ~20 allers-retours
    réseau à chaque changement d'onglet. « revision.html » est demandée directement en « /revision »
    (plus de redirection Cloudflare).
  - Chrome pré-charge l'onglet survolé (règles de spéculation) : le changement d'onglet est quasi
    immédiat. La mesure d'audience ne compte la visite qu'à l'ouverture réelle.
  - Mesure locale (150 ms de latence par requête) : ~0,9-1 s → 0,13-0,4 s par changement d'onglet.

v172 — Correctif navigation entre les onglets
  - Plus de rechargement automatique quand une nouvelle version s'installe (il pouvait annuler
    le clic sur un onglet juste après une mise en ligne).
  - Service worker compatible avec les adresses « jolies » de Cloudflare (revision.html → /revision) :
    pages rangées sous des clés propres, plus aucune réponse « redirigée » servie au navigateur
    (cause d'onglets qui ne s'ouvraient pas hors-ligne ou sur connexion instable).
  - Détection de page compatible avec /revision, /qcm… (liens du coach, actions de l'IA).

v171 — Comprendre avant de calculer (pédagogie inspirée des éditions Mir)
  - Les 28 cours de maths et de physique-chimie commencent par un bloc « 🧭 Comprendre avant
    de calculer » : la question de départ (phénomène réel), l'intuition (image, expérience de
    pensée), la construction pas à pas de la relation, la relation encadrée, ce qu'elle dit
    (cas limites, exemple réel chiffré) et le piège de compréhension.
  - L'IA Brio (chat, vidéos de cours, vidéos express, correction en vidéo, « lever la main »)
    suit la même démarche : origine → intuition → construction → relation → sens → piège ;
    jamais une formule « tombée du ciel ». Les vidéos reprennent le cheminement du cours.
  - Formules des cours rendues avec le KaTeX embarqué (hors-ligne), CDN en secours.

v170 — « Lever la main » pendant la vidéo
  - L'élève met la vidéo en pause : « ✋ Une question sur ce passage ? » apparaît sur l'image
    (ou bouton « Lever la main » sous la vidéo). Brio connaît le moment exact, le chapitre,
    les phrases qui viennent d'être dites, le plan de la vidéo et le cours officiel du site.
  - Réponse de prof : reformule le blocage, réexplique pas à pas avec un exemple chiffré,
    formules en KaTeX, mini-question de vérification (réponse cachée), lue à voix haute.
  - Boutons rapides (pas compris / plus simplement / autre exemple / pourquoi ?), question
    écrite ou dictée 🎤, questions de suivi, « Revoir ce passage », « Reprendre la vidéo ».
  - Questions/réponses gardées avec la vidéo (repères cliquables « Tes questions »).

v169 — Studio vidéo pro
  1. Rendu RAPIDE (WebCodecs + mp4-muxer.min.js) : la vidéo MP4 (H.264) se fabrique 3 à 5×
     plus vite que sa durée, sans garder l'onglet au premier plan. Repli automatique sur
     l'ancien enregistrement en temps réel si le navigateur ne le permet pas.
  2. Photo d'exercice → vidéo de correction animée (bouton « 🎬 Correction en vidéo » ou
     « explique en vidéo » avec une photo) : énoncé, méthode, étapes, animations, à retenir.
  3. Mini-quiz « Vérifie que tu as compris » sous chaque vidéo (3 questions vérifiées par une
     2e passe de l'IA, gardées avec la vidéo, XP + score enregistrés).
  4. Chapitres cliquables sous la vidéo + sous-titres téléchargeables (.srt) ; sous-titres
     activables dans le lecteur quand ils ne sont pas incrustés.
  5. Vidéos express 60 s (format vertical) : « vidéo express sur … », bouton sur chaque
     chapitre de Révision, et « Ta vidéo express de la semaine » (point faible) dans le coach.
  6. Voix féminine/masculine, débit posé/normal/rapide (voix neurale Google), sous-titres
     en arabe pour une vidéo en français (traduction IA) ou en français pour une vidéo arabe.
     Les diapos sans puces affichent la phrase clé en grand.
  7. Option cloud : vidéos synchronisées sur tous les appareils via Firebase Storage
     (désactivée par défaut — GUIDE-configuration.txt partie 6, puis PB_VIDEO_CLOUD = true).

v168 — Les vidéos générées restent dans le chat
  - Chaque vidéo (leçon ou pub) reste attachée à son message : elle ne disparaît plus au message
    suivant, même pendant l'enregistrement, et elle est aussi visible en plein écran.
  - Fichier vidéo gardé dans l'appareil (IndexedDB, 24 dernières vidéos) : toujours là après un
    rechargement ou le lendemain. Plusieurs versions par vidéo (16:9, 9:16, 30 s…) avec sélecteur.
  - Sur un autre appareil, la carte permet de régénérer la même vidéo à l'identique.

v167 — Vidéos : narration et sous-titres impeccables, physique approfondie
  - Plus jamais de LaTeX lu ou affiché : les formules de la narration sont dites en français
    (« un demi fois 2 fois 3 au carré égale 9 joules », unités en toutes lettres) et affichées
    proprement en sous-titres (« Ec = ½ × 2 × 3² = 9 joules »). Aussi pour l'écoute des MP3.
  - Sous-titres élégants : pages de 1-2 lignes équilibrées, coupées aux virgules, jamais au
    milieu d'une formule ; apparition/disparition en fondu, surlignage progressif des mots.
  - Titres corrigés (plus de « INTRO | Introduction »), intro de l'IA fusionnée (pas de double
    « Bonjour »), contenu centré dans les vidéos verticales.
  - Physique : poids constant et vitesse croissante (chute), panier à 3,05 m, axes et g⃗
    (projectile), décomposition du poids et vecteur vitesse (skieur), tension et poids
    (pendule), polarité correcte des rails de Laplace, indicateur BBT réel (dosage).

v166 — Vidéos de cours « qui font comprendre » + moins de 100 fichiers
  - Visuels dynamiques dans les vidéos générées par l'IA (ligne « Visuel: … » par diapo) :
    MATHS : cercle trigonométrique (angles associés π−x, −x, π+x, π/2−x), tangente qui glisse
    et courbe colorée selon le signe de f′, suite récurrente (toile d'araignée), vecteurs
    (somme / produit scalaire). PHYSIQUE (exemples réels chiffrés, vraies lois) : chute libre
    d'une pomme + barres d'énergie, lancer franc au basket (vx constante, vy qui change),
    skieur sur plan incliné (forces, travaux, théorème de l'énergie cinétique), balançoire
    (Ec ↔ Epp), ressort avec x(t) tracé en direct, roue en rotation (v = R·ω), circuit avec
    électrons et bilan E·I = R·I² + r·I², champ électrostatique (déviation d'un électron),
    rails de Laplace, lentille convergente (3 rayons, loupe). CHIMIE : dosage (pH ou
    conductimétrie, équivalence Ca·Va = Cb·Ve). Chaque animation suit la voix : mise en
    place → phénomène → résultat chiffré + phrase « à retenir ».
  - Fichiers : 83 au lieu de 109 (polices KaTeX intégrées dans katex.min.css, guides
    regroupés dans GUIDE-configuration.txt, serveur de rappels fourni à part dans
    brio-serveur-rappels.zip). Le dépôt GitHub accepte donc tout en un seul glisser-déposer.

v165 — IA Brio enrichie
  - Vidéos de leçons fondées sur le COURS DU SITE : Brio retrouve le chapitre dans revision.html
    (définitions, propriétés, fiche express) et s'y appuie. Les formules sont rendues en KaTeX
    (katex/ embarqué, hors-ligne) et écrites à l'écran ; diapo « Relations à apprendre » en cartes.
  - Coach du jour (coach.js) : programme quotidien personnalisé + répétition espacée (1/3/7/21 j),
    carte sur l'accueil, bonus XP, synchronisé sur tous les appareils.
  - Mode « Guide-moi » (brio-ai.js) : bouton 🧭 dans le chat ; Brio guide pas à pas sans donner la
    solution, boutons rapides Un indice / Vérifie ma réponse / Voir la solution.
  - QCM vérifiés : chaque QCM généré est re-résolu par une 2e passe indépendante ; en cas de
    désaccord une 3e passe tranche (question corrigée ou retirée). Badge « Réponses vérifiées ».
  - Figures interactives (brio-figures.js) : fonction à paramètres (curseurs + tangente à faire
    glisser), suite récurrente (toile d'araignée), cercle trigonométrique, projectile. Créées par
    l'IA dans le chat (« figure interactive… »), enregistrées dans la conversation.
  - Correction annotée sur la photo (annot.js) : examens blancs et Atelier d'écriture — zones
    colorées (erreur / réussi / à préciser) numérotées directement sur la copie + liste des remarques.

v164 — Studio vidéo v2 (brio-video.js)
- Leçons vidéo expliquées par l'IA Brio : chaque point apparaît quand la voix en parle
  (voix générée phrase par phrase), point en cours mis en valeur, courbes tracées en direct
  (« Graphe: f(x)=… ; [a;b] »), formules qui s'écrivent, étapes de calcul (« Étape: … »),
  sous-titres karaoké, transitions, 16:9 ou 9:16, musique douce optionnelle.
- Vidéo publicitaire refaite avec toutes les nouveautés : 12 scènes animées (tuteur IA,
  leçons vidéo, défis, régional/photo, flamme, rappels, échecs, ligue, synchro, Premium),
  vraies pages (promo/*.jpg régénérées en HD), musique rythmée qui s'efface sous la voix,
  sous-titres ; courte (~30 s) ou complète (~85 s) ; YouTube 16:9 ou Reels/TikTok/Statut 9:16.
  Dans le chat : « fais la vidéo publicitaire de Brio » (+ « verticale », « courte »…).
