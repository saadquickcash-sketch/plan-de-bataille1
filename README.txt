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
  réglages dans Progrès. Serveur de rappels : voir NOTIFICATIONS-configuration.txt.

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
  Ligue : voir LIGUES-configuration.txt (2 minutes, une seule fois).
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
