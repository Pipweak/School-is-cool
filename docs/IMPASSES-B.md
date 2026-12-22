# Campagne B — Vérification des impasses

Le niveau 75 sert de référence. Après sa validation, 36 grilles sur 394 contenaient encore des impasses, réparties sur 32 journées. Le nouveau tracé de chacune conserve ses mécanismes, son minimum et une seule solution optimale. La suite de directions optimale change sur 26 grilles.

## Essais prioritaires

- **[45](http://127.0.0.1:4173/?debug=45)** — Monter puis partir à gauche. Rejouer en partant à droite après la montée. Dans les deux cas, poursuivre sans revenir au départ.
- **[100](http://127.0.0.1:4173/?debug=100)** — Après la barrière, tester les deux directions verticales. Essayer aussi de remonter après la sortie de la boulangerie.
- **[119](http://127.0.0.1:4173/?debug=119) et [124](http://127.0.0.1:4173/?debug=124)** — Commencer par la gauche au 119, puis essayer le haut et le bas au 124. Ces départs étaient refusés.
- **[147](http://127.0.0.1:4173/?debug=147)** — Aller à droite puis en haut. Le chemin vers la boulangerie reste praticable.
- **163** — Tester les deux étapes ci-dessous. Partir à gauche au village puis vérifier en forêt que le renard ne coince pas Mika.
- **[175](http://127.0.0.1:4173/?debug=175)** — Suivre ↓ → ← ← puis demander un indice. Vérifier qu’il reste possible de continuer malgré le renard et la toile.

## Les 36 grilles modifiées

Les liens ouvrent la bonne étape sur le serveur local. Fermer le tutoriel éventuel et suivre les flèches. Chaque direction de la séquence doit compter une glissade. Demander un indice, puis continuer sans annuler ni recommencer.

« Reste » donne le minimum de glissades extérieures après la séquence. « Départ » donne ce minimum au début de la grille. Les visites intérieures et les autres étapes de la journée sont exclues. Un état inclut la position de Mika et celle des éléments mobiles, ainsi que les mécanismes activés. Une même case peut donc correspondre à plusieurs états.

| Niveau et zone | Étape | Essai | Reste | Départ | États sans issue avant → après |
| --- | ---: | --- | ---: | ---: | ---: |
| [45 · Village](http://127.0.0.1:4173/?debug=45) | 1 | ↑← | 12 | 11 | 69 → 0 |
| [57 · Village](http://127.0.0.1:4173/?debug=57) | 1 | →↓ | 13 | 11 | 200 → 0 |
| [61 · Village](http://127.0.0.1:4173/?debug=61) | 1 | ←↑↑ | 10 | 11 | 16 → 0 |
| [69 · Village](http://127.0.0.1:4173/?debug=69) | 1 | ←↓→↑ | 8 | 11 | 2 → 0 |
| [77 · Village](http://127.0.0.1:4173/?debug=77) | 1 | →→ | 13 | 12 | 3 → 0 |
| [90 · Village](http://127.0.0.1:4173/?debug=90) | 1 | ↓→↑ | 11 | 12 | 149 → 0 |
| [100 · Village](http://127.0.0.1:4173/?debug=100) | 1 | →→←↑ | 12 | 13 | 24 → 0 |
| [118 · Forêt](http://127.0.0.1:4173/?debug=118&board=morning-118-14dw76u-1) | 2 | ←↓→ | 13 | 13 | 1 → 0 |
| [119 · Forêt](http://127.0.0.1:4173/?debug=119) | 1 | ← | 14 | 14 | 9 → 0 |
| [121 · Forêt](http://127.0.0.1:4173/?debug=121&board=morning-121-1ppq8s7-1) | 2 | ←↑←↓ | 12 | 14 | 2 → 0 |
| [124 · Village](http://127.0.0.1:4173/?debug=124) | 1 | ↑ | 17 | 14 | 360 → 0 |
| [126 · Forêt](http://127.0.0.1:4173/?debug=126) | 1 | →←→← | 14 | 14 | 1 → 0 |
| [130 · Forêt](http://127.0.0.1:4173/?debug=130) | 1 | ←↑↑→ | 10 | 14 | 2 → 0 |
| [138 · Village](http://127.0.0.1:4173/?debug=138) | 1 | ↓→↓↓ | 12 | 15 | 20 → 0 |
| [139 · Forêt](http://127.0.0.1:4173/?debug=139) | 1 | →↓ | 14 | 15 | 2 → 0 |
| [142 · Village](http://127.0.0.1:4173/?debug=142) | 1 | ↓←↑↑ | 12 | 15 | 118 → 0 |
| [142 · Forêt](http://127.0.0.1:4173/?debug=142&board=morning-142-1ftwgvh-1) | 2 | ↓→ | 14 | 15 | 3 → 0 |
| [145 · Forêt](http://127.0.0.1:4173/?debug=145) | 1 | ←↓←↓ | 14 | 15 | 7 → 0 |
| [147 · Village](http://127.0.0.1:4173/?debug=147) | 1 | →↑ | 15 | 15 | 421 → 0 |
| [148 · Forêt](http://127.0.0.1:4173/?debug=148) | 1 | ←↓→↑ | 16 | 15 | 3 → 0 |
| [152 · Village](http://127.0.0.1:4173/?debug=152) | 1 | →↑ | 16 | 16 | 55 → 0 |
| [152 · Forêt](http://127.0.0.1:4173/?debug=152&board=morning-152-1ew3mvg-1) | 2 | ↑← | 16 | 16 | 7 → 0 |
| [155 · Forêt](http://127.0.0.1:4173/?debug=155&board=morning-155-3103jl-1) | 2 | ←↑→ | 14 | 15 | 3 → 0 |
| [160 · Village](http://127.0.0.1:4173/?debug=160) | 1 | ↑← | 19 | 16 | 112 → 0 |
| [161 · Forêt](http://127.0.0.1:4173/?debug=161) | 1 | ←↓→ | 14 | 16 | 5 → 0 |
| [163 · Village](http://127.0.0.1:4173/?debug=163) | 1 | ←↑↑ | 16 | 16 | 35 → 0 |
| [163 · Forêt](http://127.0.0.1:4173/?debug=163&board=morning-163-1xso1w9-1) | 2 | →↓→↑ | 18 | 16 | 7 → 0 |
| [165 · Village](http://127.0.0.1:4173/?debug=165) | 1 | ↓← | 17 | 17 | 156 → 0 |
| [166 · Forêt](http://127.0.0.1:4173/?debug=166&board=morning-166-7vet5i-1) | 2 | ↑→ | 17 | 16 | 3 → 0 |
| [168 · Forêt](http://127.0.0.1:4173/?debug=168&board=morning-168-1dwheci-1) | 2 | →↓← | 17 | 16 | 5 → 0 |
| [171 · Village](http://127.0.0.1:4173/?debug=171) | 1 | ↓← | 19 | 17 | 6 → 0 |
| [171 · Forêt](http://127.0.0.1:4173/?debug=171&board=morning-171-7nf99d-1) | 2 | ←↑← | 16 | 17 | 2 → 0 |
| [173 · Forêt](http://127.0.0.1:4173/?debug=173&board=morning-173-ywecoi-1) | 2 | ↑→ | 16 | 17 | 1 → 0 |
| [175 · Forêt](http://127.0.0.1:4173/?debug=175) | 1 | ↓→←← | 20 | 18 | 8 → 0 |
| [177 · Forêt](http://127.0.0.1:4173/?debug=177) | 1 | ↓→ | 17 | 18 | 3 → 0 |
| [179 · Forêt](http://127.0.0.1:4173/?debug=179&board=morning-179-egaddb-1) | 2 | ←↓←→ | 14 | 18 | 4 → 0 |

## Résultats de l’audit

- 16 grilles au village et 20 en forêt. Les niveaux 142, 152, 163 et 171 ont chacun deux grilles modifiées.
- 1 824 états sans issue avant correction. Après correction, les 18 496 états accessibles sur ces 36 grilles permettent tous de finir.
- Le contrôle de campagne vérifie les 348 grilles principales, les 45 intérieurs et la variante du 162. Il échoue si le solveur détecte un état sans issue avant intervention de la protection du jeu. Les arrêts supplémentaires au feu rouge sont contrôlés séparément sur les 33 routes.
- Les 32 journées conservent leur minimum total. La difficulté ressentie reste à confirmer en jeu.
- Les nouveaux tracés changent la clé de sauvegarde de ces journées. Leurs anciens records sont archivés et une partie en cours sur une journée modifiée reprend au début de celle-ci. Les réglages et les niveaux débloqués sont conservés.
