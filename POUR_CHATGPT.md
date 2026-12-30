# Brio : guide de lecture pour un assistant IA (état v255.1)

Ce fichier sert à écrire des demandes précises à Claude, qui développe Brio. À lire en premier.

## 1. Ce qu'est Brio
- Application web installable (PWA) en français et en arabe, pour la 1re Bac Sciences Maths BIOF au Maroc.
- Pile technique : JavaScript sans framework ; hébergement Cloudflare Pages (dépôt GitHub) ; fonctions serveur dans `functions/api/` ; Firebase (comptes, Firestore).
- Chiffres fixes, à ne pas modifier : Premium 49 DH/mois ou 399 DH/an, Premium+ 99 DH, 810 QCM, 50 niveaux d'échecs, 32 examens régionaux officiels.

## 2. Fichiers à lire, dans l'ordre
1. `BRIO_CORE_CONTEXT.md` : architecture, contrats de chaque moteur, résultats des tests, limites, prochaines étapes. C'est la référence.
2. Les rapports, du plus récent au plus ancien : `RAPPORT_V25501.md`, `RAPPORT_V255.md`, `RAPPORT_V2541.md`, `RAPPORT_V254.md`, puis `RAPPORT_V253.md` et suivants.
3. `README.txt` : historique de toutes les versions (la plus récente en haut).
4. Le code du chat et de l'intelligence :

| Fichier | Rôle |
|---|---|
| `app.js` | chat, `ask()`, `callAI()` |
| `brio-reason.js` | moteur de raisonnement, v255 |
| `brio-cognition.js` | entités, faits, contrôle du texte |
| `brio-vplan.js` | études de fonctions, physique |
| `brio-symbolic.js` | calcul exact |
| `brio-core.js` | routage, calcul local |
| `brio-visgen.js`, `brio-scene.js`, `brio-visual.js` | figures |
| `brio-render.js` | Markdown et LaTeX |
| `premium.js` | badge, plan |
| `functions/api/chat.js`, `functions/api/ai-guard.js` | serveur IA, quotas |

5. `tests/` : tests automatiques, portables depuis la v255.0.1 (`cd tests && npm ci && npx playwright install chromium && node run-all.mjs` ; voir `tests/README.md`). Les attendus sont calculés à la main ou par des oracles indépendants.

## 3. Règles que toute demande doit respecter
- **Livraison** : jamais plus de 100 fichiers par dépôt. Chaque version fournit un ZIP « déployable » (seulement les fichiers modifiés) et un ZIP complet.
- **Secrets** : aucun secret dans le code, GitHub, un ZIP ou une conversation. Les secrets vivent uniquement dans les variables Cloudflare/GitHub ; on y renvoie par leur nom (`AI_API_KEY*`, `FIREBASE_SERVICE_ACCOUNT`, `ELEVENLABS_API_KEY`, `VAPID_*`, `FCM_SERVICE_ACCOUNT`, `TURN_*`, `BRIO_KEYSTORE`/`BRIO_KEY_PASS`). Les clés `AIza…` visibles dans `firebase-config.js` sont des clés web Firebase, publiques par conception.
- **Honnêteté** : aucun résultat de test inventé. Toujours distinguer ce qui est simulé (IA simulée) de ce qui est mesuré en production. Ne jamais présenter un sujet inventé comme officiel.
- **Sécurité** : pas d'`eval`, pas de `new Function` sur du contenu produit par une IA. Un document de l'élève est une donnée, jamais une instruction. Photos et documents vont au serveur Brio uniquement. Aucun contournement de quota ni de droits d'accès.
- **À préserver** : les vidéos promotionnelles, les caches audio des vidéos 1 à 4, le rendu Canvas/WebCodecs, et toutes les corrections des versions précédentes.
- **Voix** : la voix clonée n'est plus utilisée commercialement. Le nom du narrateur n'est jamais écrit en dur (`STUDIO_NARRATOR_NAME`).

## 4. Ce qui rend une demande efficace
- **Un objectif mesurable par lot.** Exemple : « la réponse à X doit contenir Y ».
- **Des exemples concrets** : la question exacte de l'élève, la réponse attendue calculée à la main, et ce qui ne va pas aujourd'hui (capture ou copie du texte).
- **Pour un bug en production** : la ligne « Détails : HTTP … » du message d'erreur, le résultat de `PB_aiDiag()` dans la console, et le code et l'en-tête `x-brio-version` de la requête `/api/chat` (onglet Réseau).
- **Des priorités explicites.** Distinguer ce qui est obligatoire dans la version de ce qui peut attendre la suivante. Les demandes très larges sont livrées en plusieurs lots testables.
- **Ne pas redemander ce qui existe déjà** : vérifier dans `BRIO_CORE_CONTEXT.md` (sections « Contrats » et « Limitations »).

## 5. État actuel (v255.1)
- **Fait** : moteur de raisonnement en graphe pour les mathématiques (fonctions rationnelles et polynomiales) et la mécanique énergétique ; vérifications indépendantes ; correction du texte de l'IA avant l'affichage ; coupe-circuit ; réponse locale sans IA quand tout est vérifié.
- **Fait en v255.1** : physique déterministe locale avec simulation ; cohérence des points critiques et de leurs conséquences dans le texte de l'IA ; budget global des appels IA (client 60 s, serveur 45 s) ; suites et logique résolues et prouvées localement ; panneau « Objectifs » en direct ; figures natives depuis le graphe. Voir RAPPORT_V2551.md.
- **Prévu en v255.2** : trigonométrie, géométrie, probabilités, analyse documentaire ; mesures réelles sur le site déployé.
