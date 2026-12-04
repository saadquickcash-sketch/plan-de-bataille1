// =====================================================================
//  CONFIGURATION DES COMPTES (Firebase) — À REMPLIR PAR TOI
//  Guide pas à pas : ouvre le fichier GUIDE-configuration.txt (partie 1)
// =====================================================================
//  Tant que les valeurs commencent par "VOTRE_", les comptes restent
//  désactivés (le site fonctionne normalement, sans connexion).
//  Remplace-les par celles de TON projet Firebase (gratuit).
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyB_Y5zr_G-BdPP81Hj4IhY2i22hhIPQVLg",
  authDomain: "plan-de-bataille-fffbd.firebaseapp.com",
  projectId: "plan-de-bataille-fffbd",
  storageBucket: "plan-de-bataille-fffbd.firebasestorage.app",
  messagingSenderId: "662791460123",
  appId: "1:662791460123:web:7f11ee932aea19373f2fbe"
};

// ---------------------------------------------------------------------
//  VIDÉOS DANS LE CLOUD (optionnel) — retrouver les vidéos générées sur
//  TOUS les appareils du compte. Nécessite Firebase Storage (offre Blaze,
//  quasi gratuite à petite échelle). Guide : GUIDE-configuration.txt (partie 6).
//  Passe à true une fois Storage activé et les règles publiées.
window.PB_VIDEO_CLOUD = false;
