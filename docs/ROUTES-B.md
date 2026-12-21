# Routes et circulation — Campagne B

Le niveau 137 reste le pilote. La Ville compte six routes horizontales, sept verticales, sept en L, sept en S et six doubles. Les six horizontales conservent leur grille précédente.

**Essai court** — [138, verticale](http://127.0.0.1:4173/?debug=138&board=road-138), [139, en L](http://127.0.0.1:4173/?debug=139&board=road-139), [140, en S](http://127.0.0.1:4173/?debug=140&board=road-140), [145, double](http://127.0.0.1:4173/?debug=145&board=road-145) et [167, cinq traversées](http://127.0.0.1:4173/?debug=167&board=road-167).

## Essai en jeu

Le numéro ouvre la Ville au début de l’étape. **Au rouge** place Mika avant la première traversée du trajet optimal. Les liens utilisent le serveur local sur le port 4173 et une sauvegarde de test séparée.

1. Glisser dans le sens du lien pendant le rouge. Si le feu a changé, attendre le rouge suivant. C’est la couleur à l’arrivée au trottoir qui compte.
2. L’approche indique le nombre de cases entre Mika et le trottoir. À zéro, la tentative est gratuite. Sinon, elle avance et s’arrête pour une glissade.
3. Attendre le vert sans toucher aux commandes. Mika doit rester immobile. Redonner la direction pour traverser. Si le feu est vert ou orange dès l’arrivée, une seule glissade suffit.

Les flèches donnent le sens des traversées successives du parcours optimal. Le premier minimum concerne la Ville extérieure, le second la journée avec ses intérieurs.

| Niveau | Tracé | Étape | Au rouge | Approche | Traversées | Min. Ville / jour | Positions | À vérifier |
| --- | --- | ---: | --- | ---: | --- | ---: | ---: | --- |
| [137](http://127.0.0.1:4173/?debug=137&board=road-137) | Horizontale | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=137&board=road-137&start=red) | 0 | ↓ ↑ | 14 / 42 | 35 | Retester le pilote sans bouger avant le vert. |
| [138](http://127.0.0.1:4173/?debug=138&board=road-138) | Verticale | 2 | [→ Droite](http://127.0.0.1:4173/?debug=138&board=road-138&start=red) | 0 | → ← | 14 / 29 | 30 | Traverser vers la droite puis revenir par le passage du bas. |
| [139](http://127.0.0.1:4173/?debug=139&board=road-139) | En L | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=139&board=road-139&start=red) | 0 | ↑ ← | 14 / 44 | 32 | Tester les deux branches perpendiculaires et le blocage dans le coude. |
| [140](http://127.0.0.1:4173/?debug=140&board=road-140) | En S | 3 | [← Gauche](http://127.0.0.1:4173/?debug=140&board=road-140&start=red) | 0 | ← → | 14 / 53 | 41 | Observer les deux virages et le passage du bas près du bord. |
| [141](http://127.0.0.1:4173/?debug=141&board=road-141) | Horizontale | 2 | [↓ Bas](http://127.0.0.1:4173/?debug=141&board=road-141&start=red) | 0 | ↓ ↑ | 14 / 29 | 32 | Essayer de traverser hors des bandes. |
| [142](http://127.0.0.1:4173/?debug=142&board=road-142) | En L | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=142&board=road-142&start=red) | 0 | ↑ → | 15 / 45 | 32 | Traverser vers le haut puis vers la droite. |
| [143](http://127.0.0.1:4173/?debug=143&board=road-143) | Verticale | 2 | [← Gauche](http://127.0.0.1:4173/?debug=143&board=road-143&start=red) | 0 | ← → | 15 / 30 | 31 | Comparer le départ au bord et le retour après une case. |
| [144](http://127.0.0.1:4173/?debug=144&board=road-144) | En S | 3 | [← Gauche](http://127.0.0.1:4173/?debug=144&board=road-144&start=red) | 1 | ← → | 14 / 51 | 36 | Glisser à gauche au rouge, annuler, puis reprendre au vert. |
| [145](http://127.0.0.1:4173/?debug=145&board=road-145) | Double | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=145&board=road-145&start=red) | 1 | ↓ ↓ ↑ ↑ | 15 / 54 | 37 | Franchir les deux rues à l’aller puis au retour. |
| [147](http://127.0.0.1:4173/?debug=147&board=road-147) | Verticale | 3 | [→ Droite](http://127.0.0.1:4173/?debug=147&board=road-147&start=red) | 0 | → ← | 15 / 55 | 34 | Essayer les deux sens depuis le trottoir. |
| [148](http://127.0.0.1:4173/?debug=148&board=road-148) | En L | 2 | [→ Droite](http://127.0.0.1:4173/?debug=148&board=road-148&start=red) | 1 | → ↑ | 15 / 30 | 40 | Après l’arrêt à droite, vérifier la flèche puis monter au second passage. |
| [150](http://127.0.0.1:4173/?debug=150&board=road-150) | Horizontale | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=150&board=road-150&start=red) | 2 | ↑ ↓ | 14 / 39 | 58 | Visiter la bibliothèque entre les deux passages. |
| [151](http://127.0.0.1:4173/?debug=151&board=road-151) | Double | 2 | [↓ Bas](http://127.0.0.1:4173/?debug=151&board=road-151&start=red) | 2 | ↓ ↑ ↑ ↓ | 15 / 32 | 33 | Comparer les deux traversées du bas puis les deux du haut. |
| [152](http://127.0.0.1:4173/?debug=152&board=road-152) | En S | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=152&board=road-152&start=red) | 0 | ↑ ↓ | 15 / 56 | 34 | Suivre les voitures dans les deux virages près du passage de droite. |
| [153](http://127.0.0.1:4173/?debug=153&board=road-153) | Verticale | 3 | [← Gauche](http://127.0.0.1:4173/?debug=153&board=road-153&start=red) | 1 | ← → | 15 / 57 | 32 | Approcher par la gauche au retour et annuler l’arrêt après trois cases. |
| [154](http://127.0.0.1:4173/?debug=154&board=road-154) | En L | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=154&board=road-154&start=red) | 2 | ↑ ← | 15 / 60 | 39 | Enchaîner les deux traversées en changeant de direction. |
| [155](http://127.0.0.1:4173/?debug=155&board=road-155) | Double | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=155&board=road-155&start=red) | 0 | ↑ ↑ ↓ ↓ | 16 / 63 | 36 | Remonter les deux routes avant de redescendre vers la sortie. |
| [156](http://127.0.0.1:4173/?debug=156&board=road-156) | En S | 3 | [↑ Haut](http://127.0.0.1:4173/?debug=156&board=road-156&start=red) | 1 | ↑ ↓ | 15 / 54 | 52 | Revenir de la bibliothèque et traverser le bras supérieur. |
| [157](http://127.0.0.1:4173/?debug=157&board=road-157) | Horizontale | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=157&board=road-157&start=red) | 2 | ↓ ↑ | 15 / 47 | 39 | Activer la déviation avant la première traversée. |
| [158](http://127.0.0.1:4173/?debug=158&board=road-158) | Verticale | 3 | [→ Droite](http://127.0.0.1:4173/?debug=158&board=road-158&start=red) | 2 | → ← | 17 / 60 | 60 | Au retour, vérifier la déviation et l’approche de quatre cases. |
| [159](http://127.0.0.1:4173/?debug=159&board=road-159) | En L | 2 | [↑ Haut](http://127.0.0.1:4173/?debug=159&board=road-159&start=red) | 2 | ↑ → | 16 / 41 | 69 | Tester la déviation dans les deux états avant et après le coude. |
| [160](http://127.0.0.1:4173/?debug=160&board=road-160) | Double | 4 | [↓ Bas](http://127.0.0.1:4173/?debug=160&board=road-160&start=red) | 0 | ↓ ↓ ↑ ↑ | 16 / 63 | 54 | Changer la déviation entre l’aller et le retour. |
| [161](http://127.0.0.1:4173/?debug=161&board=road-161) | En S | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=161&board=road-161&start=red) | 1 | ↓ ↑ | 16 / 59 | 36 | Retrouver le passage du bas après la bibliothèque. |
| [163](http://127.0.0.1:4173/?debug=163&board=road-163) | Horizontale | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=163&board=road-163&start=red) | 2 | ↓ ↑ | 16 / 59 | 54 | Annuler la déviation entre les passages. |
| [164](http://127.0.0.1:4173/?debug=164&board=road-164) | Verticale | 3 | [← Gauche](http://127.0.0.1:4173/?debug=164&board=road-164&start=red) | 2 | ← → | 16 / 59 | 58 | Revenir en haut de la rue après la déviation. |
| [165](http://127.0.0.1:4173/?debug=165&board=road-165) | En L | 4 | [← Gauche](http://127.0.0.1:4173/?debug=165&board=road-165&start=red) | 0 | ← ↓ | 17 / 68 | 74 | Après la deuxième traversée, ouvrir le passage à côté de l’école. |
| [166](http://127.0.0.1:4173/?debug=166&board=road-166) | Horizontale | 4 | [↓ Bas](http://127.0.0.1:4173/?debug=166&board=road-166&start=red) | 0 | ↓ ↑ | 16 / 69 | 60 | Récupérer le cartable avant la route et rejoindre la classe. |
| [167](http://127.0.0.1:4173/?debug=167&board=road-167) | Double | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=167&board=road-167&start=red) | 0 | ↓ ↓ ↑ ↑ ↓ | 16 / 59 | 91 | Repasser sur les premières bandes après la bibliothèque et les deux déviations. |
| [168](http://127.0.0.1:4173/?debug=168&board=road-168) | En S | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=168&board=road-168&start=red) | 0 | ↑ ↓ | 16 / 71 | 127 | Prendre appui sur les bornes, ranger le cartable, puis passer à leur emplacement. |
| [173](http://127.0.0.1:4173/?debug=173&board=road-173) | Verticale | 4 | [→ Droite](http://127.0.0.1:4173/?debug=173&board=road-173&start=red) | 3 | → ← | 17 / 75 | 80 | Vérifier le cartable et la déviation avant les deux traversées finales. |
| [175](http://127.0.0.1:4173/?debug=175&board=road-175) | En L | 3 | [→ Droite](http://127.0.0.1:4173/?debug=175&board=road-175&start=red) | 0 | → ↑ | 17 / 60 | 129 | Inverser les bornes avant et après le casier. |
| [177](http://127.0.0.1:4173/?debug=177&board=road-177) | Double | 3 | [↓ Bas](http://127.0.0.1:4173/?debug=177&board=road-177&start=red) | 1 | ↓ ↓ ↑ ↑ | 18 / 61 | 97 | Tester les quatre passages avec le cartable et la déviation. |
| [180](http://127.0.0.1:4173/?debug=180&board=road-180) | En S | 4 | [↑ Haut](http://127.0.0.1:4173/?debug=180&board=road-180&start=red) | 1 | ↑ ↓ | 18 / 80 | 80 | Rejoindre la classe après le cartable, la déviation et le retour par le haut. |

<a id="bornes"></a>
## Bornes escamotables — Étape 5

La variante C équipe les 14 déviations. Les huit dernières grilles conservent leur tracé et leur minimum. Le solveur confirme une solution optimale unique par grille et aucune impasse parmi les 1 072 positions accessibles.

Dans ce tableau, le numéro ouvre la Ville et chaque [essai](http://127.0.0.1:4173/p2.html?piece=bollards) place Mika juste avant le bouton. Joue la flèche indiquée. Le numéro du coup compte uniquement les glissades en Ville, hors visites et arrêts au rouge. Le compteur à l’écran inclut toute la journée. Au 167, le deuxième essai reprend après la bibliothèque.

| Niveau | Lot | Minimum en ville | Essais directs |
| --- | --- | --- | --- |
| [158](http://127.0.0.1:4173/?debug=158&board=road-158) | Étape 5 | 17 | [Coup 14 ←](http://127.0.0.1:4173/?debug=158&start=trial&piece=bollards) |
| [160](http://127.0.0.1:4173/?debug=160&board=road-160) | Étape 5 | 16 | [Coup 7 →](http://127.0.0.1:4173/?debug=160&start=trial&piece=bollards) |
| [164](http://127.0.0.1:4173/?debug=164&board=road-164) | Étape 5 | 16 | [Coup 6 ↑](http://127.0.0.1:4173/?debug=164&start=trial&piece=bollards) |
| [166](http://127.0.0.1:4173/?debug=166&board=road-166) | Étape 5 | 16 | [Coup 6 ↓](http://127.0.0.1:4173/?debug=166&start=trial&piece=bollards) |
| [167](http://127.0.0.1:4173/?debug=167&board=road-167) | Étape 5 | 16 | [Coup 3 ↓](http://127.0.0.1:4173/?debug=167&start=trial&piece=bollards) · [Coup 15 →](http://127.0.0.1:4173/?debug=167&start=trial&piece=bollards&activation=2) |
| [173](http://127.0.0.1:4173/?debug=173&board=road-173) | Étape 5 | 17 | [Coup 6 ↓](http://127.0.0.1:4173/?debug=173&start=trial&piece=bollards) |
| [177](http://127.0.0.1:4173/?debug=177&board=road-177) | Étape 5 | 18 | [Coup 10 →](http://127.0.0.1:4173/?debug=177&start=trial&piece=bollards) |
| [180](http://127.0.0.1:4173/?debug=180&board=road-180) | Étape 5 | 18 | [Coup 9 ↑](http://127.0.0.1:4173/?debug=180&start=trial&piece=bollards) |
| [157](http://127.0.0.1:4173/?debug=157&board=road-157) | Pilote | 15 | [Coup 4 →](http://127.0.0.1:4173/?debug=157&start=trial&piece=bollards) |
| [159](http://127.0.0.1:4173/?debug=159&board=road-159) | Pilote | 16 | [Coup 11 ↓](http://127.0.0.1:4173/?debug=159&start=trial&piece=bollards) · [Coup 13 →](http://127.0.0.1:4173/?debug=159&start=trial&piece=bollards&activation=2) |
| [163](http://127.0.0.1:4173/?debug=163&board=road-163) | Pilote | 16 | [Coup 7 →](http://127.0.0.1:4173/?debug=163&start=trial&piece=bollards) |
| [165](http://127.0.0.1:4173/?debug=165&board=road-165) | Étape 4 | 17 | [Coup 12 ←](http://127.0.0.1:4173/?debug=165&start=trial&piece=bollards) |
| [168](http://127.0.0.1:4173/?debug=168&board=road-168) | Étape 4 | 16 | [Coup 7 →](http://127.0.0.1:4173/?debug=168&start=trial&piece=bollards) |
| [175](http://127.0.0.1:4173/?debug=175&board=road-175) | Étape 4 | 17 | [Coup 5 →](http://127.0.0.1:4173/?debug=175&start=trial&piece=bollards) · [Coup 15 ↑](http://127.0.0.1:4173/?debug=175&start=trial&piece=bollards&activation=2) |

### Parcours révisés à l’étape 4

Les numéros du tableau précédent ouvrent le début de la Ville. Les raccourcis suivants rejouent les glissades précédentes et placent Mika devant le bouton. Les feux restent actifs. Les coups sont comptés depuis l’entrée dans la Ville, sans arrêt au rouge.

| Niveau | Avant | Après | Minimum en ville | Essai direct |
| --- | --- | --- | --- | --- |
| 165 | Le bouton au coup 15 ne changeait pas la solution. | Après les deux traversées, le bouton au coup 12 ferme une voie et ouvre celle de l’école. | 17 → 17 | [← → ↓ → ↓ ←](http://127.0.0.1:4173/?debug=165&start=bollards) |
| 168 | Le bouton au coup 12 influençait seulement les détours. | Les bornes arrêtent Mika dès la première glissade ↓. Elle range son cartable au coup 6, inverse les passages au coup 7 et franchit les mêmes bornes au coup 12. | 16 → 16 | [Après le casier](http://127.0.0.1:4173/?debug=168&start=bollards) · → ↓ ← ↑ → ↓ ← ↑ ← ↑ |
| 175 | Trois activations aux coups 4, 7 et 17 sans emprunter les passages. | Deux activations aux coups 5 et 15, de part et d’autre du dépôt du cartable au coup 11. Mika franchit les deux passages. | 17 → 17 | [Première inversion](http://127.0.0.1:4173/?debug=175&start=bollards) · → ← ↓ ← ↓ → ↓ ← ↑ → puis [seconde inversion](http://127.0.0.1:4173/?debug=175&start=bollards&activation=2) · ↑ ↓ ← |

Les trois plans conservent les mêmes routes, passages piétons, départs et destinations. Le 165 déplace aussi un bâtiment et le 168 un sens unique. Le 175 déplace uniquement la commande et les bornes. Neutraliser la commande laisse l’ancien minimum intact sur les anciens plans et empêche de terminer les trois nouveaux, même en utilisant les arrêts au rouge. Les records des anciens tracés restent archivés.

## Contrôles de difficulté

Les 33 grilles conservent leur minimum précédent de 14 à 18 glissades et un seul itinéraire optimal, y compris avec les arrêts au rouge. Aucun arrêt au rouge n’est nécessaire pour terminer. Fermer un seul des 78 passages rend la grille correspondante insoluble. Au niveau 167, le parcours optimal emprunte deux fois le même passage.

Le solveur explore les positions de Mika et les états des objectifs et des déviations. Les 1 773 positions accessibles permettent toutes de finir. Les tests de journée vérifient les visites et les trois cloches. La difficulté ressentie reste à évaluer en jouant, en particulier sur les doubles routes.

Les 27 nouvelles grilles modifient la clé de leur journée. Les anciens records restent archivés, les journées débloquées restent ouvertes et une partie en cours sur un ancien tracé reprend au début de la journée.
