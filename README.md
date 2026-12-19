# School is Cool

Mika est en retard. La rue a gelé pendant la nuit. Chaque impulsion l’entraîne jusqu’à un obstacle, une plaque de neige ou la porte de l’école. Le défi consiste à trouver le chemin le plus court dans les **180 niveaux** de la campagne.

La [V1](v1/index.html) conserve le jeu original. La [V2](v2/) est un jeu statique bilingue en TypeScript et Phaser. Les graphismes, les polices et le son sont locaux. La progression appartient au navigateur et à l’adresse utilisés.

La [campagne B](docs/CAMPAGNE-B.md) suit Mika du village à l’école en cinq actes. Elle traverse la forêt, longe la rivière et découvre la ville. Les **389 grilles** comprennent 348 étapes principales, 40 intérieurs et une destination alternative au niveau 162. Le jeu propose jusqu’à **540 cloches**.

## Lancer la V2

Avec Node.js 22.13.0 et npm, lancer cette commande à la racine du projet ou dans `v2`.

```sh
npm start
```

Au premier lancement, les dépendances sont installées automatiquement. Le jeu s’ouvre dans Chrome sous Windows s’il est installé à un emplacement standard, sinon dans le navigateur par défaut. Garder le terminal ouvert et utiliser **Ctrl+C** pour arrêter le serveur.

L’adresse habituelle est [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Si le port est occupé, Vite en choisit un autre. Les sauvegardes sont distinctes pour chaque port.

Avec ce serveur local, ouvrir [l’atlas des niveaux](http://127.0.0.1:4173/atlas.html?level=65) pour parcourir les grilles, leurs intérieurs et leurs solutions pas à pas. Cet outil de développement fonctionne en silence et laisse la progression intacte.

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

`npm test` lance Vitest sans rapport de couverture. Les tests en navigateur et les mesures coupent le son dans leur propre session. Le test de rendu Vitest utilise lui aussi Chromium. Sous Linux, ajouter `--with-deps` à la commande d’installation des navigateurs si nécessaire. Le build vérifie les types, les 389 solutions et la structure des niveaux, puis génère `v2/dist/`. La prévisualisation sert [la V2](http://127.0.0.1:4173/) et [la V1](http://127.0.0.1:4173/v1/). Les captures de mesure se trouvent sous `v2/.review/` et celles des parcours sous `v2/test-results/`.

## Auditer les niveaux

Dans `v2`, lancer `npm run audit:levels` pour comparer les 180 niveaux ou `npm run audit:levels -- 65` pour examiner le village et la boulangerie. Le rapport indique la solution, les impasses et le nombre de glissades nécessaires après retrait de chaque élément. Les coordonnées commencent à 1 en haut à gauche.

La sauvegarde conserve les réglages et l’accès aux niveaux débloqués. Les records restent liés à leur tracé. Si un niveau a changé, ses anciens records sont archivés et le trajet en cours reprend au début de la journée.

## Jouer

Sur mobile, glisser le doigt sur le plateau. Au clavier, utiliser les flèches, WASD ou ZQSD. La touche **U** annule, **R** recommence l’étape, **H** donne un indice progressif et **Échap** met en pause. On obtient une cloche en terminant, deux à un ou deux coups de l’optimum et trois en atteignant l’optimum.

Chaque bus change de biome et sauvegarde le trajet. Après une course dans un bâtiment, regagner l’entrée éclairée en vert. Le niveau 174 utilise la porte latérale. À l’école, rejoindre la classe termine la journée. Toutes les glissades de la journée comptent pour le même record. Le chrono se fige pendant les transitions et la sonnerie reste indicative.

## Contrôles et publication

Le workflow **V2** construit le jeu une seule fois. Les cinq profils Playwright testent en parallèle cette même archive. La couverture Vitest tourne une seule fois dans le job Chromium. Lors d’une mise à jour de Playwright, aligner la version et l’empreinte de l’image dans `.github/workflows/checks.yml` sur le verrou npm.

- **PR et push sur main** — lint, types, solveur complet, couverture et scénarios rapides sur les cinq profils. Seuls les parcours exhaustifs marqués `@campaign` sont exclus. Une mise à jour de PR annule son contrôle précédent.
- **V2 lancé manuellement** — tous les tests, y compris les 180 niveaux sur chaque profil, sans déploiement.
- **Publish School is Cool** — validation complète obligatoire. Pages reçoit le même build après réussite de tous les profils.

Le contenu de `v2/dist/` se sert tel quel à la racine du site ou sous un préfixe. La V1 reste accessible dans le sous-répertoire `v1/`. Le contrôle continu ne publie rien. Après approbation du propriétaire et intégration sur `main`, sélectionner GitHub Actions comme source Pages et déclencher manuellement le workflow **Publish School is Cool** sur `main` avec la case d’autorisation cochée. Aucun compte, serveur applicatif ou service payant n’est nécessaire au jeu.

Voir les [décisions et spécifications](docs/README.md), les [ressources](docs/ASSET_INVENTORY.md) et le [rapport de production](docs/VALIDATION.md).
