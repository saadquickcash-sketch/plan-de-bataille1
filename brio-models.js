/* =========================================================================
   Brio — REGISTRE DES GÉNÉRATIONS D'IA (v245)
   Une « génération » = une STRATÉGIE d'orchestration du tuteur (contexte, raisonnement, vérification), indépendante :
   • du MODE choisi par l'élève (Assistant · Raisonnement · Vidéo IA) ;
   • du FOURNISSEUR réel (clés AI_API_KEY… du serveur, ou IA gratuite) — le registre ne prétend jamais à un autre modèle.
   Ajouter une génération = ajouter une entrée ici (et, si besoin, son hook dans app.js) : l'interface se construit seule.
   Seules les capacités RÉELLEMENT implémentées sont listées (caps) ; chacune a un test dans tests/brio2.test.mjs.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioModels) return;
  var CAPS = {
    outils: 'Outils du site (QCM, documents, vidéos, cartes mentales…)',
    vision: 'Lecture de photos et de documents',
    memoire: 'Mémoire de l’élève (si elle est activée)',
    profil: 'Profil calculé : maîtrise de chaque chapitre, lacunes, prérequis',
    raisonnement_adaptatif: 'Profondeur du raisonnement selon la difficulté de la question',
    sources: 'Ressources du cours Brio citées et vérifiables',
    autocorrection: 'Calculs revérifiés ; une erreur détectée est corrigée avant l’affichage',
    remediation: 'Exercices et vidéos ciblés sur les lacunes réelles',
    video_scenario: 'Vidéos de maths et de physique scénarisées : figures calculées et animées, calculs vérifiés avant le rendu'
  };
  var LIST = [
    { id: 'classic', label: 'Brio Classic', tagline: 'Rapide et polyvalent', icon: 'spark', version: '1', short: 'Classic', desc: 'L’assistant historique : réponses directes, mêmes outils.',
      caps: ['outils', 'vision', 'memoire'], strategy: 'single-pass', provider: 'serveur Brio (Premium) ou IA gratuite', available: function () { return true; }, perms: 'tous' },
    { id: 'brio2', label: 'Brio 2.0', version: '2.0', short: '2.0', tagline: 'Adaptatif et scientifique', icon: 'steps', badge: 'Nouveau', desc: 'S’adapte à tes acquis : profil calculé, raisonnement selon la difficulté, sources du cours, calculs revérifiés.',
      caps: ['outils', 'vision', 'memoire', 'profil', 'raisonnement_adaptatif', 'sources', 'autocorrection', 'remediation', 'video_scenario'], strategy: 'adaptive: diagnostic → contexte → raisonnement → vérification → correction', provider: 'serveur Brio (Premium) ou IA gratuite',
      available: function () { return true; }, perms: 'tous (la correction automatique compte comme une requête ; une vidéo scénarisée en demande 1 ou 2 de plus)' }
  ];
  var DEFAULT = 'brio2';
  function get(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  function valid(id) { var m = get(id); return !!(m && m.available()); }
  window.BrioModels = { list: function () { return LIST.filter(function (m) { return m.available(); }); }, get: get, valid: valid, caps: CAPS,
    defaultId: function () { return DEFAULT; }, register: function (m) { if (m && m.id && !get(m.id)) LIST.push(m); } };
})();
