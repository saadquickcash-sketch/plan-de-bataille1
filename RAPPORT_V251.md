# Rapport v251 — Scientific Video Engine

## 1. Défauts de production : reproduits, puis corrigés

| Défaut signalé | Cause démontrée | Correction |
|---|---|---|
| Tableau de f mal aligné vers 2 min 10 s ; limites et extremums sous les mauvaises abscisses ; dernière flèche absente | Le tableau était écrit en texte (`x: … ; f(x): −∞ ↗ … −∞‖+∞ …`), puis **relu** par `parseTab`. La valeur `−∞‖+∞` était coupée en deux colonnes, ce qui décalait tout vers la droite. Le `‖` de la valeur interdite était perdu, la 5e valeur et la dernière flèche aussi. Reproduction : `parseTab` donne `vals = [−∞, 2−2√2, −∞, +∞, 2+2√2]` au lieu de `[−∞, 2−2√2, −∞‖+∞, 2+2√2, +∞]`. | **Tableau universel** (`VariationSpec`) construit à partir des données calculées et dessiné sans relecture de texte (`tabFromSpec`). Le même composant sert dans le chat (`BrioVisual`, type `variations`). Un contrôle de cohérence refuse un tableau incomplet. |
| g(x) = (x²−4)/(x−1) : la narration annonce des extremums inexistants (1 min 45 s), « pente négative ou nulle » (2 min 19 s) | Les phrases de la v250 étaient **figées** (« Puis le maximum local et le minimum local », « s'annule au sommet »), quelles que soient les propriétés calculées. | **Planificateur conditionnel** : chaque scène et chaque phrase dépendent des propriétés calculées (nombre et nature des extremums, signe constant, racine double, trou, asymptotes présentes). **Contrôle des affirmations** avant la voix. |
| Point de tangence hors du repère, sur la zone de texte | Déplacement de M fixé (`x0 − 1`), sans tenir compte de la fenêtre. Un point hors cadre restait dessiné. | Déplacement limité à la branche **et** au cadre. Un point hors du repère n'est jamais dessiné ; l'étiquette se replace à l'intérieur. |
| Vertical demandé, horizontal reçu | Le format n'était lu que dans le message « Fais-en une vidéo ». Écrit dans un message précédent, il était perdu. | Le dossier hérite du format de la conversation (`format.source = demande / conversation / défaut`). Vocabulaire élargi : portrait, mobile, story, Instagram… |
| Vidéo de physique « approfondie » de 43 s, sans données ni calculs | Aucun planificateur de physique : le scénario venait d'une IA généraliste, validé sur sa seule structure JSON. | **Moteur physique déterministe** (ci-dessous) et **contrôle de couverture des objectifs**. |
| Réponse écrite : tableau Markdown cassé, LaTeX collé, figures absentes de l'export | Tableau inventé par le modèle ; « $a$$b$ » lu comme un bloc ; l'export `.md` recopiait le texte brut, avec les blocs `brio-visual` illisibles. | Les faits exacts sont envoyés au modèle, avec la consigne de ne pas écrire de tableau. Brio ajoute **son** tableau et **sa** courbe, et remplace un tableau Markdown de variations. Les formules sont séparées. L'export Markdown intègre chaque figure en **image SVG statique**, avec la mention que l'interaction reste dans Brio. |

**Défaut supplémentaire trouvé** : une demande de vidéo contenant « application numérique » ouvrait la **vidéo vitrine de Brio**, parce que `agWantsPromo` lisait « application » comme l'appli Brio. Corrigé et testé.

## 2. Architecture

- **ScientificModel** (`brio-vplan.js`) : `{ subject, topic, givens, assumptions, domain, laws, facts[], derivations, results, conditions, uncertainties, sources, props }`.
  - Chaque fait a un identifiant stable, une valeur ou expression, une unité, des conditions, une provenance et un **statut** : `verifie | ressource | hypothese | neuronal`.
  - Les scènes citent les faits qu'elles utilisent (`faits[]`). Figures, équations, narration et QCM lisent les mêmes valeurs.
- **Planificateur conditionnel** (fonctions) : règles R1 à R11.
  - accroche adaptée ;
  - domaine (sans conclure à une asymptote) ;
  - discontinuité amovible : cercle ouvert, aucune asymptote ;
  - asymptote oblique, horizontale ou aucune ;
  - limites aux pôles ;
  - dérivée avec termes colorés ; conclusion selon le signe réel, avec la forme 1 + k/(x−a)² quand elle existe ;
  - tableau : narration adaptée au nombre et à la nature des extremums ; racine double = pas d'extremum ;
  - construction : on ne cite que ce qui existe ;
  - tangente : mouvement dans le cadre ;
  - question choisie selon les propriétés ; bilan.
- **Moteur physique** (`physParse` → `physSolve` → `planPhys`) : translation rectiligne, forces constantes.
  - Lois : W = F·d·cos θ ; ΔEc = ΣW ; Ec = ½mv².
  - **g n'est jamais supposé** : sans g, le poids et la réaction ne sont pas chiffrés. Sur un plan incliné, Brio demande g.
  - **Faisabilité** : si Ec devient négative, le solide s'arrête (distance d'arrêt calculée) et aucune racine d'un nombre négatif n'est écrite.
  - Simulation paramétrée **par la distance**, et c'est annoncé dans la narration : Ec(x) et v(x) sont recalculés à chaque image.
  - Exercice : une variante **faisable**, résolue indépendamment par le même modèle, puis vérifiée.
- **Contrôle scientifique étendu** :
  - affirmations de la narration (extremums, signe, asymptotes) ;
  - chaque valeur en joules ou en m/s dite par la voix doit exister dans le modèle physique ;
  - QCM de physique et « nombre d'extremums » recalculés ;
  - cohérence du tableau ;
  - **couverture** des objectifs demandés (bilan des forces, simulation, application numérique, exercice, tableau, courbe, tangente, limites, dérivée, énergie, travail).
- **Vidéo** : nouveaux éléments et options :
  - force `motrice` (avec angle) ;
  - sol horizontal avec mouvement de gauche à droite ;
  - `valeur` (grandeur calculée en direct) ;
  - point `ouvert` ;
  - termes d'équation colorés (`\color`) : première « transformation » visible.

## 3. Mesures (rendus réels, voix SIMULÉE)

| Vidéo | Format | Durée | Appels IA | Contrôle |
|---|---|---|---|---|
| Physique de référence (2 kg, 4 m, 10 N, 2 N, 3 m/s) | 9:16 et 16:9 | 3 min 13 s | 0 | 12 scènes, 9 faits, QCM variante vérifié, couverture 4/4 |
| Variante ΣW < 0 (le solide s'arrête à 1,125 m) | 9:16 | 3 min 03 s | 0 | aucune racine d'un nombre négatif |
| f(x) = (x²+1)/(x−1) | 9:16 | 3 min 53 s | 0 | tableau universel (comparaison avant/après) |
| g(x) = (x²−4)/(x−1) | 16:9 | 3 min 49 s | 0 | aucune phrase sur un extremum ; g′ = 1 + 3/(x−1)² |
| h(x) = (x²−1)/(x−1) | 9:16 | 2 min 29 s | 0 | trou, aucune asymptote |

Ces rendus sont réels et inspectés image par image (planches-contact). La voix est **simulée** (signal de la durée d'une vraie narration) : il n'y a ni crédit audio consommé ni export définitif. Les tests en page utilisent une IA simulée.

Défaut trouvé pendant l'inspection, corrigé avant livraison : la scène « Un trou, pas une asymptote » était retirée par le contrôle, parce que « lim h(x) = 2 » était lu comme la définition d'une autre fonction. D'autres défauts ont été corrigés de la même façon : barres d'énergie invisibles pendant la simulation ; travaux négatifs affichés sans signe ; équations trop larges retombant en texte avec un √ illisible.

## 4. Ce qui reste (sous-lot documenté)

- **Non couvert localement** : suites, géométrie et vecteurs, intersections. Ces sujets restent sur le chemin hybride (IA + contrôle), avec le statut « non vérifié » quand Brio ne sait pas calculer.
- **Physique non couverte** : plan incliné (exige g), forces non constantes, mouvement circulaire, énergie potentielle et énergie mécanique.
- **v252** : morphing d'équations (au-delà de la mise en couleur), caméra virtuelle, transitions entre représentations.
- **Narration** : produite par des règles locales. La reformulation par l'IA, en un seul appel contrôlé, n'est pas encore branchée.
- **Mesure des coûts** : le comptage séparé (appels IA, tokens, appels fournisseurs, crédits audio) existe côté serveur (`ai_usage`) et dans la timeline vidéo. Il n'y a pas encore de tableau de bord unifié des crédits ElevenLabs.
