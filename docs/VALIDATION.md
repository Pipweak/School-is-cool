# School is Cool V2 · Validation locale

La V2 propose 36 niveaux en quatre chapitres, avec des commandes tactiles et clavier, trois degrés d’indice, des records locaux et des menus en français et en anglais. La V1 conserve son fichier HTML original dans `v1/`.

Le moteur TypeScript partage les règles de déplacement entre le jeu, le solveur et les indices. Phaser affiche le plateau et les animations. Les menus utilisent du HTML et les sons sont synthétisés par Web Audio. La sauvegarde locale est versionnée et doublée d’une copie de secours.

## Résultats du 15 décembre 2026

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
