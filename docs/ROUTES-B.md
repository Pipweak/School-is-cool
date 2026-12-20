# Routes et circulation — Campagne B

Le 137 est le pilote validé. Les 32 autres grilles reprennent ses règles. Pour un essai court, commencer par les niveaux **140, 142, 150, 165, 168 et 180**.

## Essai en jeu

Le numéro ouvre la Ville au début de l’étape. Le lien **Au rouge** place Mika avant la première traversée. Ces liens utilisent le serveur local sur le port 4173 et une sauvegarde de test séparée.

1. Glisser immédiatement dans le sens du lien. Si le feu a changé, attendre le rouge suivant. C’est la couleur à l’arrivée qui compte.
2. Avec une approche de zéro case, Mika est déjà au bord et la tentative est gratuite. Sinon elle avance du nombre de cases indiqué et s’arrête pour une glissade.
3. Attendre le vert sans toucher aux commandes. Mika doit rester immobile. Redonner la direction pour traverser. Si le feu était vert ou orange dès l’arrivée, une seule glissade aurait suffi.

Les colonnes sont comptées de gauche à droite à partir de 1. Les flèches indiquent le sens de chaque traversée sur le parcours optimal. Le premier minimum concerne la Ville extérieure, le second la journée complète avec les intérieurs.

| Niveau | Étape | Au rouge | Approche en cases | Colonnes et sens | Min. Ville / jour | Positions | À vérifier |
| --- | ---: | --- | ---: | --- | ---: | ---: | --- |
| [137](http://127.0.0.1:4173/?debug=137&board=road-137) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=137&board=road-137&start=red) | 0 | 8↓ · 3↑ | 14 / 42 | 35 | Retester le pilote, déjà au bord du premier passage. |
| [138](http://127.0.0.1:4173/?debug=138&board=road-138) | 2 | [↓ Bas](http://127.0.0.1:4173/?debug=138&board=road-138&start=red) | 0 | 2↓ · 6↑ | 14 / 29 | 30 | Comparer le départ au bord et le retour à une case. |
| [139](http://127.0.0.1:4173/?debug=139&board=road-139) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=139&board=road-139&start=red) | 1 | 8↓ · 3↑ | 14 / 44 | 30 | Annuler l’arrêt après une case, puis refaire le trajet au vert. |
| [140](http://127.0.0.1:4173/?debug=140&board=road-140) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=140&board=road-140&start=red) | 2 | 2↓ · 5↑ | 14 / 53 | 31 | Tester le rouge dès la première glissade. |
| [141](http://127.0.0.1:4173/?debug=141&board=road-141) | 2 | [↓ Bas](http://127.0.0.1:4173/?debug=141&board=road-141&start=red) | 0 | 2↓ · 8↑ | 14 / 29 | 32 | Essayer de traverser hors des bandes, puis sur les deux passages. |
| [142](http://127.0.0.1:4173/?debug=142&board=road-142) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=142&board=road-142&start=red) | 5 | 8↑ · 4↓ | 15 / 45 | 35 | Partir de loin et observer la couleur à l’arrivée. |
| [143](http://127.0.0.1:4173/?debug=143&board=road-143) | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=143&board=road-143&start=red) | 0 | 5↑ · 2↓ | 15 / 30 | 31 | Vérifier l’arrêt en montant vers la route en haut de grille. |
| [144](http://127.0.0.1:4173/?debug=144&board=road-144) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=144&board=road-144&start=red) | 1 | 8↑ · 5↓ | 14 / 51 | 35 | Comparer une montée au rouge et au vert depuis la même case. |
| [145](http://127.0.0.1:4173/?debug=145&board=road-145) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=145&board=road-145&start=red) | 0 | 4↓ · 8↑ | 15 / 54 | 31 | Vérifier la lisibilité du feu près du bas de la grille. |
| [147](http://127.0.0.1:4173/?debug=147&board=road-147) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=147&board=road-147&start=red) | 0 | 2↓ · 5↑ | 15 / 55 | 34 | Tenter les deux passages au rouge depuis le trottoir. |
| [148](http://127.0.0.1:4173/?debug=148&board=road-148) | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=148&board=road-148&start=red) | 2 | 7↑ · 4↓ | 15 / 30 | 35 | Vérifier la traversée finale vers le bas. |
| [150](http://127.0.0.1:4173/?debug=150&board=road-150) | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=150&board=road-150&start=red) | 2 | 8↑ · 3↓ | 14 / 39 | 58 | Entrer à la bibliothèque entre les deux passages, puis revenir. |
| [151](http://127.0.0.1:4173/?debug=151&board=road-151) | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=151&board=road-151&start=red) | 0 | 3↑ · 8↓ | 15 / 32 | 28 | Essayer le rouge dans les deux sens, sans décompte au bord. |
| [152](http://127.0.0.1:4173/?debug=152&board=road-152) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=152&board=road-152&start=red) | 0 | 8↑ · 5↓ | 15 / 56 | 33 | Repartir vers le bas après trois cases d’approche au retour. |
| [153](http://127.0.0.1:4173/?debug=153&board=road-153) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=153&board=road-153&start=red) | 1 | 8↑ · 4↓ | 15 / 57 | 32 | Comparer les deux approches, une puis trois cases. |
| [154](http://127.0.0.1:4173/?debug=154&board=road-154) | 4 | [↓ Bas](http://127.0.0.1:4173/?debug=154&board=road-154&start=red) | 0 | 3↓ · 6↑ | 15 / 60 | 32 | Tester les deux départs au bord à la quatrième étape. |
| [155](http://127.0.0.1:4173/?debug=155&board=road-155) | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=155&board=road-155&start=red) | 5 | 8↑ · 3↓ | 16 / 63 | 36 | Comparer l’approche de cinq cases et le retour au bord. |
| [156](http://127.0.0.1:4173/?debug=156&board=road-156) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=156&board=road-156&start=red) | 4 | 8↑ · 5↓ | 15 / 54 | 51 | Reprendre la route après la bibliothèque. |
| [157](http://127.0.0.1:4173/?debug=157&board=road-157) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=157&board=road-157&start=red) | 2 | 3↓ · 7↑ | 15 / 47 | 39 | Activer la déviation avant la première traversée. |
| [158](http://127.0.0.1:4173/?debug=158&board=road-158) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=158&board=road-158&start=red) | 2 | 3↓ · 6↑ | 17 / 60 | 60 | Vérifier la déviation sur la glissade du retour. |
| [159](http://127.0.0.1:4173/?debug=159&board=road-159) | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=159&board=road-159&start=red) | 0 | 2↑ · 5↓ | 16 / 41 | 44 | Changer de passage après la déviation. |
| [160](http://127.0.0.1:4173/?debug=160&board=road-160) | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=160&board=road-160&start=red) | 0 | 5↑ · 8↓ | 16 / 63 | 64 | Tester le retour de deux cases après la déviation. |
| [161](http://127.0.0.1:4173/?debug=161&board=road-161) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=161&board=road-161&start=red) | 1 | 8↑ · 4↓ | 16 / 59 | 71 | Revenir de la bibliothèque et aborder le second feu de loin. |
| [163](http://127.0.0.1:4173/?debug=163&board=road-163) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=163&board=road-163&start=red) | 2 | 4↓ · 8↑ | 16 / 59 | 54 | Activer la déviation entre les passages, puis annuler. |
| [164](http://127.0.0.1:4173/?debug=164&board=road-164) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=164&board=road-164&start=red) | 2 | 8↑ · 2↓ | 16 / 59 | 58 | Vérifier le détour entre les deux passages très espacés. |
| [165](http://127.0.0.1:4173/?debug=165&board=road-165) | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=165&board=road-165&start=red) | 2 | 2↑ · 2↓ · 7↑ | 17 / 68 | 54 | Repasser en sens inverse sur les mêmes bandes après la déviation. |
| [166](http://127.0.0.1:4173/?debug=166&board=road-166) | 4 | [↓ Bas](http://127.0.0.1:4173/?debug=166&board=road-166&start=red) | 0 | 5↓ · 8↑ | 16 / 69 | 60 | Récupérer le cartable avant la route, puis rejoindre la classe. |
| [167](http://127.0.0.1:4173/?debug=167&board=road-167) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=167&board=road-167&start=red) | 0 | 7↑ · 4↓ | 16 / 59 | 81 | Sortir de la bibliothèque et vérifier la déviation au retour. |
| [168](http://127.0.0.1:4173/?debug=168&board=road-168) | 4 | [↓ Bas](http://127.0.0.1:4173/?debug=168&board=road-168&start=red) | 2 | 4↓ · 7↑ · 4↓ | 16 / 71 | 115 | Récupérer le cartable entre la deuxième et la troisième traversée. |
| [173](http://127.0.0.1:4173/?debug=173&board=road-173) | 4 | [↓ Bas](http://127.0.0.1:4173/?debug=173&board=road-173&start=red) | 3 | 4↓ · 8↑ | 17 / 75 | 80 | Vérifier le cartable et la déviation sur la même glissade. |
| [175](http://127.0.0.1:4173/?debug=175&board=road-175) | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=175&board=road-175&start=red) | 0 | 5↓ · 2↑ · 5↓ | 17 / 60 | 94 | Revenir au premier passage après le détour par le second. |
| [177](http://127.0.0.1:4173/?debug=177&board=road-177) | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=177&board=road-177&start=red) | 3 | 7↑ · 4↓ | 18 / 61 | 94 | Récupérer le cartable après la première traversée. |
| [180](http://127.0.0.1:4173/?debug=180&board=road-180) | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=180&board=road-180&start=red) | 0 | 3↑ · 3↓ · 6↑ · 3↓ | 18 / 80 | 128 | Enchaîner quatre traversées, deux changements de déviation et le cartable. |

## Contrôles de difficulté

Chaque grille conserve son minimum précédent et un seul itinéraire optimal, même en autorisant les arrêts au rouge. Fermer l’un ou l’autre des deux passages rend la grille insoluble. Aucun arrêt au rouge n’est nécessaire pour terminer.

Le solveur explore les positions de Mika et les états des objectifs et des déviations, y compris après un arrêt au rouge. Sur 1 690 positions pour les nouvelles grilles et 35 pour le pilote, aucune impasse détectée. Les tests de journée vérifient aussi les visites et les trois cloches. La lisibilité des passages et la difficulté ressentie restent à apprécier en jouant.
