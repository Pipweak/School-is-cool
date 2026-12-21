# P3 — Tutoriels et narration

Proposition issue du [plan de correction](PLAN-CORRECTIONS-B.md) et du jeu à la clôture de la P2 (`5f3a697`). Les priorités et la complexité sont des estimations. Aucun changement de jeu dans cette préparation.

## Tableau de travail

| Priorité | Niveaux | Constat | Proposition et résultat attendu | Complexité |
| --- | --- | --- | --- | --- |
| Haute | [166 en Ville](http://127.0.0.1:4173/?debug=166&board=road-166) et [classe](http://127.0.0.1:4173/?debug=166&board=morning-166-7vet5i-3-inside) | La leçon de la classe apparaît après la Ville. Le lien direct indique déjà que le niveau entier a été vu. | Rendre les deux leçons testables séparément depuis l’Atlas. Préserver les choix du joueur lors d’une reprise normale. | Moyenne |
| Haute | [1](http://127.0.0.1:4173/?debug=1) | Trois bulles. L’obstacle et le geste ne sont pas expliqués séparément. | Préparer quatre temps, Mika, école, obstacle puis glissade. Montrer la destination avec un fantôme qui correspond au premier mouvement. | Élevée |
| Haute | [11](http://127.0.0.1:4173/?debug=11) et [17](http://127.0.0.1:4173/?debug=17) | Au 11, le bouton précède la grille. Au 17, un seul bouton est ciblé. | Montrer d’abord la grille fermée, puis son bouton. Au 17, entourer simultanément le bouton et la grille de même symbole. | Moyenne |
| Haute | [137](http://127.0.0.1:4173/?debug=137&board=road-137), [138](http://127.0.0.1:4173/?debug=138), [141](http://127.0.0.1:4173/?debug=141&board=sluice-141), [146](http://127.0.0.1:4173/?debug=146), [157](http://127.0.0.1:4173/?debug=157&board=road-157) | Les leçons dépendent de l’étape. Le feu est au 137, sans leçon distincte au 138. | Vérifier en parcours normal et via l’Atlas le feu, l’écluse, le levier puis la roue du 146 et les deux passages du 157. Conserver les introductions déjà correctes. | Moyenne |
| Normale | [6](http://127.0.0.1:4173/?debug=6) et [36](http://127.0.0.1:4173/?debug=36) | Les titres évoquent la neige et un coup de pouce. | Harmoniser le vocabulaire avec les niveaux 11 et 17. Expliquer comment la neige arrête Mika et comment la caisse crée un nouvel arrêt. | Faible |
| Normale | [46](http://127.0.0.1:4173/?debug=46) | Les trois bulles existent déjà. Le bus et la forêt occupent deux étapes. | Expliquer la raison du trajet avant le départ. À l’arrivée, présenter la forêt puis cibler le tunnel. | Faible |
| Normale | [65](http://127.0.0.1:4173/?debug=65) | La façade donne toutes les consignes avant l’entrée. | Annoncer la visite dehors. Montrer le croissant et la sortie une fois dedans. Éviter de répéter la consigne au retour. | Moyenne |
| Normale | [80](http://127.0.0.1:4173/?debug=80) et [98](http://127.0.0.1:4173/?debug=98) | Le café est déjà accessible au 80. Le 98 le présente à nouveau. | Garder la découverte au 80 et le libre choix de l’ordre des visites. Au 98, conserver seulement le motif de la visite si utile. | Faible |
| Normale | [110](http://127.0.0.1:4173/?debug=110) et [134](http://127.0.0.1:4173/?debug=134) | Au 110, la bulle cible le café au lieu de la maison de Mamie. | Cibler la maison, préserver l’ordre des courses et transformer le 134 en retrouvailles. | Faible |
| Normale | [150](http://127.0.0.1:4173/?debug=150&board=morning-150-1y47znb-1) | La mission parle d’un livre à rendre. | Présenter l’emprunt d’un livre d’exercices. Vérifier la cohérence des deux langues avec le comptoir et le retour. | Faible |

## Vérifications et limites

Sur 22 entrées de grille comportant une leçon dans le périmètre du plan, 21 ouvrent le tutoriel dans une simulation de session avec les paramètres de l’Atlas. Au 166, l’accès direct à la classe ouvre le jeu. En suivant la solution depuis la Ville, la leçon de la classe apparaît. Ce contrôle ne mesure ni le cadrage ni la lisibilité des bulles.

Pour chaque leçon, tester la première arrivée, la reprise après lecture, la réinitialisation et l’accès depuis [l’Atlas](http://127.0.0.1:4173/atlas.html). Vérifier la cible et l’ordre des bulles en français et en anglais, sur mobile et ordinateur. Inclure les rappels des niveaux 154 et 162 dans la vérification des accès.

Le nouvel arbre de progression et ses cibles aux niveaux 102 et 154, les animations du bus et la sortie secondaire du 174 restent en P4. Les décisions de mise en pause de la P2 restent inchangées.
