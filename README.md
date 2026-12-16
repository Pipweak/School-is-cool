# School is Cool

Mika est en retard. La rue a gelé pendant la nuit. Chaque impulsion l’entraîne jusqu’à un obstacle, une plaque de neige ou la porte de l’école. Le défi consiste à trouver le chemin le plus court dans les 76 tableaux des quatre quartiers.

La [V1](v1/index.html) conserve le jeu original. La [V2](v2/) est un jeu statique bilingue en TypeScript et Phaser. Les graphismes, les polices et le son sont locaux. La progression appartient au navigateur et à l’adresse utilisés.

L’[acte I](docs/CAMPAGNE.md) propose 16 niveaux de glace, 18 de neige, 20 de vent et 22 avec interrupteurs. Les options se répartissent entre **Jeu**, **Vidéo**, **Audio** et **Autres**. Le [plan de la campagne](docs/CAMPAGNE.md) situe les prochains biomes et les trajets à plusieurs grilles dans les actes II et III.

## Lancer la V2

Avec Node.js 22.13.0 et npm, lancer cette commande à la racine du projet ou dans `v2`.

```sh
npm start
```

Au premier lancement, les dépendances sont installées automatiquement. Le jeu s’ouvre dans Chrome sous Windows s’il est installé à un emplacement standard, sinon dans le navigateur par défaut. Garder le terminal ouvert et utiliser **Ctrl+C** pour arrêter le serveur.

L’adresse habituelle est [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Si le port est occupé, Vite en choisit un autre. Les sauvegardes sont distinctes pour chaque port.

## Développement et tests

Pour installer les dépendances manuellement et lancer Vite sans ouverture automatique, partir de la racine du dépôt.

```sh
cd v2
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Vite. Pour tester les livrables tels qu’ils seraient servis en ligne, rester dans `v2`.

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run coverage
npm run build
npm run test:e2e
npm run measure
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

`npm test` lance Vitest sans rapport de couverture. Le test de rendu Vitest utilise lui aussi Chromium. Sous Linux, ajouter `--with-deps` à la commande d’installation des navigateurs si nécessaire. Le build vérifie les types, les 76 solutions et la structure des niveaux, puis génère `v2/dist/`. La prévisualisation sert [la V2](http://127.0.0.1:4173/) et [la V1](http://127.0.0.1:4173/v1/). Les captures de mesure se trouvent sous `v2/.review/` et celles des parcours sous `v2/test-results/`.

## Auditer les niveaux

Dans `v2`, lancer `npm run audit:levels` pour comparer les 76 grilles ou `npm run audit:levels -- 61` pour examiner une grille. Le rapport indique la solution, les bifurcations et le nombre de glissades nécessaires après retrait de chaque élément. Les coordonnées commencent à 1 en haut à gauche.

Le [contrôle de progression](docs/LEVEL_DESIGN.md#campaign-checks) mesure le rôle de chaque obstacle et la difficulté pondérée. Les réglages, les accès et les records des 36 grilles stratégiques sont repris. Les records du premier format, issus de tracés différents, restent archivés.

## Jouer

Utiliser les flèches, WASD, ZQSD, un geste sur le plateau ou la croix activable dans les options. La touche **U** annule, **R** recommence, **H** donne un indice progressif et **Échap** met en pause. On obtient une cloche en terminant, deux à un ou deux coups de l’optimum et trois en atteignant l’optimum.

## Publication

Le contenu de `v2/dist/` se sert tel quel à la racine du site ou sous un préfixe. La V1 reste accessible dans le sous-répertoire `v1/`. Le contrôle continu ne publie rien. Après approbation du propriétaire et intégration sur `main`, sélectionner GitHub Actions comme source Pages et déclencher manuellement le workflow **Publish School is Cool** sur `main` avec la case d’autorisation cochée. Aucun compte, serveur applicatif ou service payant n’est nécessaire au jeu.

Voir les [décisions et spécifications](docs/README.md), les [ressources](docs/ASSET_INVENTORY.md) et le [rapport de production](docs/VALIDATION.md).
