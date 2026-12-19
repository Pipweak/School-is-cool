# School is Cool V2 · Validation locale

Les deux actes de la V2 proposent 150 niveaux en huit chapitres, avec des commandes tactiles et clavier, trois degrés d’indice, des records locaux et des menus en français et en anglais. La V1 conserve son fichier HTML original dans `v1/`.

Le moteur TypeScript partage les règles de déplacement entre le jeu, le solveur et les indices. Phaser affiche le plateau et les animations. Les menus utilisent du HTML et les sons sont synthétisés par Web Audio. La sauvegarde locale est versionnée et doublée d’une copie de secours.

## Acte II · 16 décembre 2026

- Le build de production, le lint et les 304 tests Vitest passent localement. La couverture atteint 94,73 % des instructions et 92,12 % des branches.
- Le solveur vérifie 224 grilles, dont 148 pour l’acte II. Chaque grille possède une solution minimale unique et reste résoluble depuis tout état accessible. Chacun des 1 634 retraits change la longueur minimale ou empêche de terminer.
- Le parcours Chromium des quatre chapitres de l’acte II valide les 74 trajets et la finale à 450 cloches. Les tests de session et de rendu parcourent également les deux actes à la suite.
- Playwright a vérifié les gestes, la rotation, la stabilité du plateau, les options, la transition en bus, les reprises et le tutoriel sur Chromium, Firefox, WebKit et les profils émulés Pixel 5 et iPhone 13. Le test Pixel utilise des événements tactiles, les autres parcours de glisse simulent un déplacement du pointeur. Il reste à jouer sur des téléphones physiques.
- Sur Chromium, le plateau du niveau 126 mesure 308 px à 320 × 568, 378 px à 390 × 844 et 312 px à 667 × 320. Les déplacements tactiles se font exclusivement par glissement. Le chargement des anciennes sauvegardes supprime le réglage des boutons directionnels.
- La mesure locale confirme les chemins V2 et V1 sous `/School-is-cool/`. Les tests isolent le son dans le navigateur de test. Le jeu conserve les préférences audio du joueur.

## Acte I · 16 décembre 2026

- Les contrôles de types, le lint et le build passent. Vitest valide 135 tests avec 95,12 % des instructions et 90,84 % des branches couvertes.
- Le solveur confirme 76 solutions optimales uniques, sans impasse accessible. Les [545 retraits individuels](CAMPAGNE.md) changent tous le minimum ou la possibilité de gagner.
- Un contrôle local croisant les 36 tracés de la révision `15b30d6` avec les nouvelles clés a vérifié 1 404 scénarios de migration, relecture et reprise. Les tests permanents figurent dans `v2/tests/unit/save.test.ts` et `session.test.ts`.
- La carte a été vérifiée à 320 × 568, 390 × 844 et 750 × 360. La variante paysage compacte affiche le dernier chapitre en trois rangées de huit emplacements.
- La mesure Chromium locale sous `/School-is-cool/` confirme l’accès à la V2 et à la V1. Sur cette exécution, le menu était disponible en 1,50 s et le chargement à froid a transféré 2 962 074 octets. Les résultats dépendent du matériel et du réseau simulé.

Les profils mobiles sont émulés. Des tests sur téléphones physiques et des parties avec de nouveaux joueurs restent nécessaires pour apprécier le ressenti du rythme.

## Résultats historiques du 15 décembre 2026 · 36 niveaux

| Contrôle | Résultat |
| --- | --- |
| Installation propre du jeu au commit `9693e96` sous Windows, Node 22.13.0 | `npm ci`, build de production et couverture réussis |
| Vitest | 71 tests réussis. Sur la copie propre, 96,07 % des instructions et 91,88 % des branches couvertes |
| Solveur | 36 solutions optimales uniques, aucune impasse irréversible accessible |
| Playwright | 15 parcours réussis, dont la campagne complète avec 108 cloches sur chacun des cinq profils |
| Navigateurs | Chromium, Firefox, WebKit, Pixel 5 et iPhone 13 émulés |
| Hébergement local | Jeu et archive testés sous le préfixe `/School-is-cool/` |
| Lanceur ajouté ensuite | `npm start` depuis la racine, réponses HTTP 200 pour le jeu et le module principal sur le port de repli |

Les revues ont conduit à corriger la reprise après une pause pendant le dernier mouvement, la protection des sauvegardes entre onglets et la stabilité des boutons au survol.

## Mesures

Un passage de `npm run measure` sur Chromium 160 sans interface, en 1280 × 720, a transféré 2,95 Mo à froid avec une limite de 10 Mbit/s et 40 ms de latence. Le bouton de démarrage est apparu après 1,45 s et les polices et l’image étaient prêtes après 2,55 s. Sur 180 intervalles en jeu, la moyenne était de 60 images par seconde. Après dix cycles et récupération de mémoire, le tas JavaScript avait augmenté de 155 224 octets. La validation des 36 niveaux a pris 19 ms et le 95e centile des calculs d’indice au départ était de 0,128 ms.

## Reproduction et limites

Le [guide de démarrage](../README.md) donne les commandes de test et de génération des captures. Les résultats concernent la machine de développement. Une session de trente minutes, l’écoute sur plusieurs appareils, les essais sur téléphones physiques et la vérification du site public restent à réaliser. La publication Pages est une opération manuelle distincte.
