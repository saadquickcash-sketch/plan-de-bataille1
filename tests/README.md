# Tests de Brio

Installation (une fois). Il faut Node 20 ou plus récent.

```
cd tests
npm ci                          # playwright 1.63.0, version figée par package-lock.json
npx playwright install chromium
```

Lancer les tests :

```
node run-all.mjs                # toutes les suites, chacune comptée par sa ligne « N PASS / M FAIL »
node run-all.mjs --node-only    # moteurs seuls (sans navigateur), en quelques secondes
node run-all.mjs v2550          # filtre sur le nom de la suite
node v255-reason.test.mjs       # une suite seule (lancée depuis le dossier tests/)
```

- **Résultat** : une suite qui s'arrête sans afficher son bilan est comptée en **échec**. Le code de sortie vaut 1 en cas d'échec.
- **Sorties** : captures et rapports JSON vont dans `tests/.out/`, ou dans le dossier indiqué par `BRIO_TEST_OUT`.
- **Polices** (facultatif, pour des captures fidèles) : indiquer le dossier des paquets `@fontsource` dans `BRIO_FONTS_DIR`.
- **Harness** : `harness/lib.mjs` sert la racine du projet et ouvre la vraie page dans Chromium. `harness/paths.mjs` ne contient aucun chemin absolu.
- **IA** : les tests n'appellent **aucune** IA réelle. Toutes les réponses du modèle sont **simulées**, et chaque test l'indique.
- **Mesures de production** : elles sont rangées à part, dans `bench/v255-prod-v2541.json`.
- **Attendus** : ils sont calculés à la main ou par des oracles indépendants, écrits dans les tests.
