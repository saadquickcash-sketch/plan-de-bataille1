# Rapport v252 — Generative Visual & Motion Intelligence

État : sous-lots **A, B et C livrés et testés**, sous-lot **D partiel** (scènes et morphing dans la vidéo, caméra disponible mais pas encore utilisée par le planificateur).
Toutes les mesures ci-dessous viennent de tests exécutés. **IA simulée** dans les tests de page, et **voix simulée** (signal de synthèse) dans les vidéos : ce ne sont pas des exports définitifs.

## 1. Ce qui a été construit
| Étage | Fichier | Rôle |
|---|---|---|
| Visual Planner | `brio-vplan.js` (`visualPlan`, `morphDecomp`) | choisit la représentation selon la difficulté : second degré → parabole à curseurs ; asymptote oblique → morphing de la décomposition |
| VisualSpec v2 + graphe | `brio-scene.js` (`compile`) | paramètres, grandeurs dérivées, régimes, panneaux, objets, timeline ; références et cycles vérifiés |
| Moteur réactif | `setParam`, `State` | seuls les descendants du paramètre modifié sont recalculés ; états « indéfini » et « hors régime » explicites |
| Tracé adaptatif | `plotCurve` | valeurs interdites, trous, subdivision selon l'écart en pixels, découpage |
| Mise en page | `layoutPanels`, `placeLabels` | paysage → ligne, portrait → colonne ; géométrie orthonormée ; étiquettes placées par coût (graduations comprises) |
| Morphing | `morphPlan`, `morphAt`, `morphScene` | correspondance des termes par provenance ; fondu si la correspondance est ambiguë |
| Timeline + caméra | `at`, `frameOn` | `état(t)` pur, déplacement temporel exact, cadrage par boîte englobante |
| Critique | `critic` | erreurs, chevauchements, débordements avant affichage |
| Rendu | `brio-visual.js` (SVG, chat), `brio-video.js` (Canvas, vidéo) | **même** scène dans le chat, le lecteur et la vidéo |

Sécurité : pas d'`eval` ni de `Function`, pas de SVG ni de HTML venant du modèle, attributs `on*`, `href`, `style`, `src` et scripts refusés, taille des expressions et nombre de nœuds bornés.

## 2. Tests imposés
| Test | Résultat | Où |
|---|---|---|
| A — parabole, cas dégénérés | a = 0 : sommet et Δ retirés, carte « sans objet », régime « Cas affine » ; a = b = 0 : constante ; Δ < 0 : pas de racine ; valeur hors intervalle refusée | Node + vraie page |
| A — recalcul ciblé | changer c recalcule 5 grandeurs ; 7 groupes du SVG redessinés au lieu de la figure entière | Node + vraie page |
| A — latence | 0,48 ms par interaction (Node) ; médiane 1 ms dans la page (recalcul + mise à jour du SVG) ; **0 appel IA** | mesuré |
| B — rationnelle + morphing | (x²+1)/(x−1) → (x²−1+2)/(x−1) → [(x−1)(x+1)+2]/(x−1) → x + 1 + 2/(x−1), pour x ≠ 1 ; facteurs (x−1) barrés ; fondu si la correspondance est ambiguë | Node + chat + vidéo |
| h(x) = (x²−1)/(x−1) | trou en (1 ; 2), pas de singularité, « pas d'asymptote verticale en 1 ; la courbe est la droite y = x + 1 privée de (1 ; 2) » | Node |
| C — énergie cinétique, cas d'arrêt | déjà couvert par le moteur physique v251 (arrêt à 1,125 m) ; pas encore réécrit en scène v2 | Node (v251) |
| D — composition inédite | cercle + projection + courbe du sinus + lien entre panneaux, uniquement avec les primitives génériques ; animée ; état à 3 s identique après un saut à 7,5 s | Node + chat + vidéo |
| 9:16 / 16:9 | téléphone 360 px : panneaux en colonne, aucun débordement ; vidéo 9:16 : panneaux empilés | page + vidéo |
| clair / sombre | palettes distinctes ; redessin au changement de thème | captures |
| rechargement | scènes et morphing conservés | page |

Séries : `tests/v252-scene.test.mjs` **33/33**, `tests/v252-flow.test.mjs` **11/11**. Régression complète : **488/488** (promotions et anciennes vidéos inchangées ; un test v251 mis à jour car la réponse écrite ajoute désormais le morphing, un test v250 corrigé car il validait le défaut du QCM).

## 3. Vidéos
- **Séquence courte** (44 s, 9:16 et 16:9, rendue en 13 à 15 s) : morphing synchronisé sur la voix (transitions sur « écrit », « Or », « simplifie »), puis scène cercle → sinus.
- **Rendu de référence complet** : f(x) = (x²+1)/(x−1), 9:16, 4 min 06 s, rendu en 186 s, 0 appel IA, contrôle scientifique sans blocage. Il n'a été lancé qu'une seule fois après validation ; un deuxième rendu a suivi la correction du QCM (§ 4).

## 4. Défauts trouvés pendant la validation (et corrigés)
1. **QCM faux dans la vidéo de référence** (défaut v251) : le contrôle de la question « la courbe ne traverse jamais la droite » supposait la bonne réponse en position A. Après le mélange des choix, il « corrigeait » une réponse juste en réponse fausse et affichait « Valeur exacte : −∞ ». La bonne proposition est maintenant repérée par son contenu. L'ancien test v250 validait ce comportement : il a été corrigé.
2. Morphing figé à l'avant-dernière étape en vidéo : transitions maintenant ancrées sur les mots de la narration, et l'état final est garanti.
3. Scène en 9:16 dessinée en paysage (texte illisible) : les panneaux s'empilent et le texte est agrandi d'environ 1,5×.
4. Chat en thème clair : encre pâle (palette vidéo) illisible. Palette claire ajoutée, avec redessin au changement de thème.
5. « f(x) = 0x² + −2x + −3 » : remplacé par un polynôme lisible (« −2x − 3 »).
6. Le libellé du régime débordait du cadre, et la note sous la figure restait figée sur l'ancien régime. Corrigés.
7. Le téléphone réduisait la scène (max-height) : elle est maintenant dessinée à la largeur réelle.
8. La condition « pour x ≠ 1 » chevauchait la règle. Le titre de fin de vidéo débordait. La règle apparaissait en double en vidéo. Corrigés.
9. `exprsIn` ne lisait pas « f(x) = x² − 2x − 3 : sommet… » (deux-points) : corrigé.

## 5. Points de la spécification contestés
- **« Group, Node, Edge, Table » dans le même moteur** : pas fait. Les schémas et tableaux restent en v1, déjà testés. Les migrer sans besoin pédagogique précis ajouterait du risque sans gain.
- **Morphing « général »** : une correspondance automatique fiable entre deux expressions quelconques est un problème ouvert. Brio ne morphe que lorsque la provenance des termes est **calculée** (décomposition, pour l'instant). Sinon il fait un fondu : un faux morphing enseignerait une fausse transformation.
- **Caméra « intelligente »** : le cadrage est implémenté. Zoomer automatiquement à chaque diapositive nuirait à la lisibilité, donc il n'est utilisé que si le planificateur le demande, ce qui n'est pas encore branché.
- **Latence** : les mesures viennent d'un navigateur sans GPU. Sur un téléphone d'entrée de gamme, il faut mesurer avec un appareil réel.
- **v251 n'est pas validée** tant qu'elle n'a pas été écoutée avec la voix définitive : toutes les vidéos ci-dessus utilisent une voix simulée.

## 6. Reste à faire
- Planificateur vidéo : utiliser la caméra, et ajouter d'autres morphings (forme canonique, dérivée d'un quotient).
- Scène v2 pour l'énergie cinétique (curseurs F, f, d avec le cas d'arrêt), en réutilisant `physSolve`.
- Reformulation neuronale de la narration : pas branchée.
- Mesures sur téléphone réel.
