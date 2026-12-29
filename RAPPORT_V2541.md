# Rapport v254.1 — Correctif critique de production

## 1. Ce que je peux affirmer, et ce que je ne peux pas

Je n'ai **aucun accès au site déployé** : ni requêtes réseau, ni journaux Cloudflare, ni clé de fournisseur. Je ne peux donc **pas** nommer avec certitude la cause de l'incident en production.

J'ai d'abord reproduit le parcours complet en local, dans la vraie page, avec le vrai gestionnaire serveur `functions/api/chat.js`. Seuls le fournisseur d'IA, Google et Firestore sont simulés au niveau réseau.

Sur ce banc, la v254 **fonctionne** dans les cas testés :
- clé OpenAI et clé Gemini ;
- flux SSE et réponse JSON ;
- 9 études de fonction successives dans une même conversation.

Le changement serveur de la v254 (`finish_reason`, `opts.fin`) **n'explique pas** à lui seul la panne :
- il est rétrocompatible ;
- les deux sens « vieux navigateur → nouveau serveur » et « nouveau navigateur → vieux serveur » fonctionnent ;
- `tests/ai-server.test.mjs` passe sans changement.

## 2. Ce que le code montrait : pourquoi l'incident était indiagnosticable

Le symptôme décrit correspond **exactement** à un seul chemin du code, quel que soit le déclencheur :

1. L'appel au serveur Brio échoue, pour **n'importe quelle** raison : 401 session, 429 quota, 5xx serveur ou fournisseur, délai dépassé, réseau, réponse vide, ou plan Premium non lu sur l'appareil.
2. Le navigateur **remplaçait le badge par « IA gratuite »**, comme si l'abonnement avait changé.
3. Il basculait **en silence** vers Puter puis Pollinations, y compris après un **quota épuisé**. C'était un contournement du quota.
4. Quand ces services échouaient aussi, il affichait « **Le service IA gratuit est momentanément indisponible** ». Le même message apparaissait pour une **erreur interne** de Brio : le bloc `catch` final englobait tout.

La vraie cause (code HTTP, message du serveur) était donc **perdue** à chaque fois.

Causes possibles compatibles avec le symptôme, par ordre de vérification :

| # | Cause | Comment la reconnaître |
|---|---|---|
| a | Fournisseur à court de quota, ou clé refusée | `HTTP 502`, message « Toutes les IA configurées… clé#1 : HTTP 429 / 401 » |
| b | Quota quotidien du compte (AI_PREM_DAILY) | `HTTP 429` + `quota: {used, limit}` |
| c | Session Firebase non restaurée ou expirée | `HTTP 401` |
| d | Contrôle d'usage indisponible (compte de service Firestore) | `HTTP 503` « contrôle d'usage » |
| e | Backend non redéployé, ou build Functions en échec | en-tête `X-Brio-Version` absent ou différent de `254.1` |
| f | Plan Premium non lu sur l'appareil (`pb_plan` expiré ou non synchronisé) | aucune requête `/api/chat` n'est envoyée ; `PB_aiDiag()` indique `premium: false` |

## 3. Corrections livrées (minimales, aucune refonte)

| Fichier | Correction |
|---|---|
| `premium.js` | Le badge affiche **l'abonnement réel** (PB_isPremium). Le fournisseur est indiqué **à part** : « IA Premium · IA de secours », « IA Premium · calcul local ». Une erreur d'API ne transforme plus jamais « IA Premium » en « IA gratuite ». |
| `app.js` — Provider Reliability | Une seule classification des erreurs (voir détail ci-dessous). |
| `app.js` — Local Intelligence First | Si le fournisseur ne répond pas, une étude de fonction (domaine, numérateur, limites, asymptotes, décomposition, dérivée, variations, extremums, tableau, courbe, tangente mobile, animations) ou un problème de physique reste traité **localement**, avec l'avertissement « Serveur IA indisponible (cause) » et un lien « Réessayer avec l'IA ». |
| `app.js` — messages | Fin de « gratuit indisponible » pour un abonné. Le message donne la **catégorie**, `HTTP <code>`, le quota, la version du serveur et celle de la page. Une erreur interne de Brio est dite comme telle. |
| `app.js` — historique | Seuls rôle et texte sont envoyés. Les figures (JSON de 3 à 9 ko chacune) sont résumées par leur titre, et le total est borné à 120 000 caractères (limite serveur : 200 000). C'est un risque latent de 413 dans les conversations riches en figures, que la v254 aggravait. |
| `app.js` — diagnostic | `PB_aiDiag()` dans la console : 20 derniers appels (statut, catégorie, quota, version serveur, version page, présence du jeton, plan lu). Aucun contenu, aucun secret. |
| `functions/api/chat.js` | En-tête `X-Brio-Version: 254.1` sur toutes les réponses, erreurs comprises, pour vérifier la compatibilité navigateur/serveur. |
| `sw.js`, pages | Cache `pb-v2541`, ressources `?v=2541` : les téléphones abandonnent l'ancien app.js. |

Détail de la classification des erreurs (Provider Reliability) :

| Erreur | Catégorie | Comportement |
|---|---|---|
| 401 | `auth` | aucun repli |
| 403 | `droits` | aucun repli |
| 429 quota du compte | `quota` | aucun contournement |
| 429 débit | `debit` | 1 nouvel essai |
| 413 / 400 | `requete` | aucun repli |
| 503 contrôle d'usage | `controle` | aucun repli |
| 503 IA non configurée | `config` | aucun repli |
| 5xx avec 429 du fournisseur | `fournisseur_sature` | 1 nouvel essai, puis secours |
| 5xx avec 401/403 du fournisseur | `fournisseur_cle` | aucun repli |
| autre 5xx | `serveur` | 1 nouvel essai, puis secours |
| délai dépassé | `delai` | 1 nouvel essai, puis secours |
| réseau | `reseau` | 1 nouvel essai, puis secours |
| réponse vide | `vide` | 1 nouvel essai, puis secours |
| flux interrompu | `flux` | 1 nouvel essai, puis secours |

- Le nouvel essai n'a lieu qu'**une seule fois**, en respectant `Retry-After` (8 s au plus), et jamais si du texte est déjà arrivé.
- Le repli vers l'IA de secours n'est autorisé **que** pour les erreurs transitoires, et il est annoncé.
- Il n'y a ni boucle de repli ni contournement de quota.

Toutes les fonctionnalités de la v254 sont conservées.

### Trois défauts trouvés en refaisant la régression complète

Une **correction de mon rapport v254** d'abord : j'y annonçais « 565/565 ». C'était faux. `tests/v249.test.mjs` échouait (2 FAIL puis arrêt du test), et mon décompte ne comptait que les lignes « PASS / ». Ce test passait 26/26 en v253. Je compte désormais chaque suite par sa ligne de bilan, et une suite sans bilan est signalée.

| Fichier | Défaut | Effet pour l'élève |
|---|---|---|
| `brio-cognition.js` (v254) | « Montre la courbe de la **fonction carré** » était rattachée à la fonction déjà étudiée dans la conversation. | Brio traçait la mauvaise courbe. Les fonctions usuelles nommées (carré, cube, inverse, racine, exponentielle, logarithme, sinus, cosinus, tangente, valeur absolue, partie entière, identité) sont maintenant un sujet propre. « Trace la tangente » et « cette fonction » restent rattachées. |
| `app.js` (ancien, antérieur à v253) | `agMathNormalize` modifiait aussi l'intérieur des blocs de code. Une ligne JSON de figure contenant `x^2` était encadrée par `$$`. | Des figures proposées par le modèle s'affichaient « Figure non affichée : description illisible ». Désormais, les blocs \`\`\`…\`\`\` ne sont jamais retouchés. |
| `app.js` (ancien) | Dans la barre d'actions, la variable du message (`mm`) était écrasée par le bouton « Fiche mémo ». | Le bouton « Régénérer la réponse » disparaissait de **toutes les réponses de plus de 160 caractères**. |

Ces défauts ne causent pas la panne « IA indisponible ». Ils sont corrigés parce qu'ils touchent directement le chat.

## 4. Tests (aucun ne remplace un test réel)

`tests/v2541-integration.test.mjs` — **vrai navigateur + vrai serveur** (fournisseur simulé) : **11/11**

1. Question simple, compte Premium : réponse du serveur, badge « IA Premium », aucun service extérieur.
2. Étude de f : réponse du serveur et 4 figures calculées.
3. Quota épuisé (`AI_PREM_DAILY=1`) : « quota du jour atteint (429) » affiché, **0 appel extérieur**, abonnement intact.
4. Quota épuisé, puis étude de f : résultats **locaux complets** (domaine, limites, dérivée, tableau, figures) ; badge « IA Premium · calcul local ».
5. Session invalide : « reconnecte-toi (401) », aucun repli, badge Premium intact.
6. Fournisseur en panne : « erreur du serveur Brio (502) », badge intact.
7. Fournisseur en panne, puis étude de f : résultats locaux.
8. Toutes les clés en panne : catégorie affichée, aucune erreur JavaScript.
9. Tentatives bornées : 8 appels au fournisseur pour 2 demandes (2 essais côté navigateur × 2 tentatives côté serveur, en flux puis en JSON).
10. Résolution entièrement locale (Ec = 9 J) : **0 appel** au fournisseur.
11. Plan Premium **jamais modifié** par une erreur, sur les 8 scénarios.

`tests/v2541-regress.test.mjs` — les 3 défauts ci-dessus, plus des contrôles de non-régression : **11/11**. `tests/v249.test.mjs` : **26/26** (il échouait depuis la v254).

Régression complète : **619 PASS / 0 FAIL sur 42 suites**. Chaque suite est comptée par sa ligne de bilan, et aucune ne s'est arrêtée sans bilan. Corpus du site : 0 alerte sur 954 textes. Les promotions et les anciennes vidéos sont inchangées.

**Non vérifié en production.** Les tests réels demandés exigent le site déployé et un compte Premium : question simple, demande complexe, quota épuisé, authentification, fournisseur indisponible, panne totale, résolution locale, stabilité du badge.

## 5. Ce que tu dois faire, et ce que je dois recevoir

### A. Redéploiement
1. Pousse **tous** les fichiers du ZIP sur GitHub, y compris `functions/api/chat.js` **à ce chemin exact**.
2. Dans Cloudflare Pages → Déploiements, vérifie que le dernier build est « Réussi ». Ouvre-le → onglet **Functions** : `/api/chat` doit être listé.
3. Vérifie les **variables d'environnement** de production (sans m'envoyer leurs valeurs) :
   - présence de `AI_API_KEY` (et `AI_API_KEY2…` s'il y en a) ;
   - présence de `FIREBASE_SERVICE_ACCOUNT` ;
   - valeur éventuelle de `AI_PREM_DAILY` ;
   - `AI_PROVIDER` / `AI_MODEL`.

### B. Test du serveur seul (30 secondes, sans compte)
Dans un terminal :
`curl -s -i -X POST https://<ton-domaine>/api/chat -H 'Content-Type: application/json' -d '{}'`

Résultat attendu : `HTTP/2 401` et l'en-tête `x-brio-version: 254.1`.
- Pas d'en-tête : le serveur v254.1 n'est **pas** déployé.
- Code 503 « pas encore configurée » : `AI_API_KEY` manquante.

### C. Test réel dans le chat (compte Premium)
1. Ouvre le site, connecte-toi, **attends 3 secondes** (restauration de la session), puis envoie « Bonjour ».
2. En cas d'échec, le message affiche maintenant `Détails : HTTP … · quota … · serveur … · page v2541`. Envoie-moi cette ligne.
3. Console du navigateur (F12) : tape `PB_aiDiag()` et copie le résultat. Il ne contient ni message ni secret.
4. Onglet Réseau, filtre « chat » : pour la requête `/api/chat`, envoie-moi :
   - le **code**, l'en-tête `x-ai-quota`, l'en-tête `x-brio-version` ;
   - le **corps de la réponse** si le code n'est pas 200 (les clés y sont masquées par le serveur).
5. Cloudflare → Pages → projet → **Functions → Journaux en temps réel**, pendant l'envoi : copie les lignes d'erreur.

Avec ces informations, je peux te donner la cause exacte en une réponse et, si besoin, un correctif ciblé.

## 6. Ce qui n'est pas fait

- Pas de disjoncteur de session (le fournisseur est réessayé à chaque demande ; une seule fois par demande).
- Une étude de fonction appelle toujours le modèle pour la rédaction quand il est disponible. Le local ne remplace que les **résultats**, et seulement en cas de panne.
- Le Deep Reasoning Engine reste **bloqué** jusqu'au rétablissement confirmé du service en production.
