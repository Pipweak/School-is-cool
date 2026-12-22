# Campagne B — Essais des bâtiments

43 journées comprennent 46 intérieurs. Le numéro du niveau lance la journée entière. Les raccourcis locaux placent Mika à une glissade du passage indiqué, sans tutoriel. Suivre la flèche et attendre le vert si la route traverse le trajet. Les liens utilisent le serveur local du jeu sur le port 4173.

## À vérifier en priorité

- **30** — Entrer sans cartable, glisser vers le haut puis à droite. Vérifier le cartable sur le dos, revenir à gauche puis en bas et attendre devant la maison.
- **65** — Référence validée. Le cercle se referme sur Mika puis se rouvre à destination. Une touche maintenue ou un geste commencé pendant le fondu ne doit pas la faire repartir. En mouvement réduit, la transition est immédiate.
- **80 et 110** — Au 80, essayer aussi le café en premier (35 coups au mieux, contre 34 en commençant par la boulangerie). Au 110, les numéros imposent le café, la boulangerie puis Mamie. Vérifier que chaque visite validée reste cochée et que le bandeau indique la suivante.
- **140 et 150** — Vérifier le retour chez Mamie en forêt et à la bibliothèque en ville après le bus. Un trajet en bus garde son défilement latéral.
- **166 et 180** — Le casier ne déclenche aucun fondu. L’entrée en classe en déclenche un. Rejoindre la place de Mika termine la journée.
- **174** — La porte bleue ramène Mika dans une autre rue, où elle attend une direction.
- **176** — Seule Mika entre dans la bibliothèque. Au retour, vérifier que son camarade est resté à sa dernière position.

Dans les 38 visites avec retour, récupérer l’objectif puis rejoindre la porte. La glissade se termine devant la façade ou à la sortie bleue. Vérifier que le compteur reste fixe jusqu’au geste suivant, y compris après rechargement en partie normale. Les liens de débogage recréent leur point de départ à chaque actualisation.

## Parcours et minima

Les colonnes donnent les minima de la grille extérieure concernée, de la pièce et de la journée entière. Les étapes précédentes ou suivantes comptent dans la journée. Au 80 et au 110, la même grille extérieure dessert plusieurs pièces. Les lignes suivent l’ordre optimal.

| Niveau | Étape | Lieu | Raccourcis | Extérieur | Pièce | Journée | Tracé ajusté |
| --- | ---: | --- | --- | ---: | ---: | ---: | --- |
| [30](http://127.0.0.1:4173/?debug=30) | 1 | Chambre de Mika | [Entrée →](http://127.0.0.1:4173/?debug=30&start=entry) · [Sortie ↓](http://127.0.0.1:4173/?debug=30&start=exit) | 7 | 4 | 11 | Oui |
| [65](http://127.0.0.1:4173/?debug=65) | 1 | Boulangerie | [Entrée →](http://127.0.0.1:4173/?debug=65&start=entry) · [Sortie ↓](http://127.0.0.1:4173/?debug=65&start=exit) | 13 | 8 | 21 | — |
| [77](http://127.0.0.1:4173/?debug=77) | 1 | Boulangerie | [Entrée →](http://127.0.0.1:4173/?debug=77&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=77&start=exit) | 12 | 9 | 32 | Oui |
| [80](http://127.0.0.1:4173/?debug=80) | 1 | Boulangerie | [Entrée ↑](http://127.0.0.1:4173/?debug=80&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=80&start=exit) | 11 | 6 | 34 | Oui |
| [80](http://127.0.0.1:4173/?debug=80) | 1 | Café | [Entrée ←](http://127.0.0.1:4173/?debug=80&start=entry&visit=2) · [Sortie ↓](http://127.0.0.1:4173/?debug=80&start=exit&visit=2) | 11 | 6 | 34 | Oui |
| [88](http://127.0.0.1:4173/?debug=88) | 1 | Boulangerie | [Entrée ↑](http://127.0.0.1:4173/?debug=88&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=88&start=exit) | 12 | 9 | 33 | — |
| [98](http://127.0.0.1:4173/?debug=98) | 1 | Café | [Entrée ↑](http://127.0.0.1:4173/?debug=98&start=entry) · [Sortie ↓](http://127.0.0.1:4173/?debug=98&start=exit) | 12 | 8 | 20 | — |
| [100](http://127.0.0.1:4173/?debug=100) | 1 | Boulangerie | [Entrée ↓](http://127.0.0.1:4173/?debug=100&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=100&start=exit) | 13 | 8 | 34 | Oui |
| [107](http://127.0.0.1:4173/?debug=107) | 1 | Café | [Entrée ↓](http://127.0.0.1:4173/?debug=107&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=107&start=exit) | 13 | 10 | 23 | — |
| [110](http://127.0.0.1:4173/?debug=110) | 1 | Café | [Entrée →](http://127.0.0.1:4173/?debug=110&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=110&start=exit) | 13 | 6 | 57 | Oui |
| [110](http://127.0.0.1:4173/?debug=110) | 1 | Boulangerie | [Entrée ←](http://127.0.0.1:4173/?debug=110&start=entry&visit=2) · [Sortie ←](http://127.0.0.1:4173/?debug=110&start=exit&visit=2) | 13 | 6 | 57 | Oui |
| [110](http://127.0.0.1:4173/?debug=110) | 1 | Mamie | [Entrée ↓](http://127.0.0.1:4173/?debug=110&start=entry&visit=3) · [Sortie ←](http://127.0.0.1:4173/?debug=110&start=exit&visit=3) | 13 | 6 | 57 | Oui |
| [111](http://127.0.0.1:4173/?debug=111) | 1 | Boulangerie | [Entrée ←](http://127.0.0.1:4173/?debug=111&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=111&start=exit) | 14 | 8 | 35 | Oui |
| [116](http://127.0.0.1:4173/?debug=116) | 1 | Café | [Entrée ↓](http://127.0.0.1:4173/?debug=116&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=116&start=exit) | 14 | 9 | 37 | Oui |
| [123](http://127.0.0.1:4173/?debug=123) | 1 | Boulangerie | [Entrée ↓](http://127.0.0.1:4173/?debug=123&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=123&start=exit) | 14 | 9 | 23 | Oui |
| [124](http://127.0.0.1:4173/?debug=124) | 1 | Café | [Entrée ←](http://127.0.0.1:4173/?debug=124&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=124&start=exit) | 14 | 10 | 37 | — |
| [134](http://127.0.0.1:4173/?debug=134) | 1 | Mamie | [Entrée ↑](http://127.0.0.1:4173/?debug=134&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=134&start=exit) | 14 | 9 | 51 | — |
| [135](http://127.0.0.1:4173/?debug=135) | 1 | Café | [Entrée →](http://127.0.0.1:4173/?debug=135&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=135&start=exit) | 15 | 10 | 39 | Oui |
| [136](http://127.0.0.1:4173/?debug=136) | 1 | Boulangerie | [Entrée →](http://127.0.0.1:4173/?debug=136&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=136&start=exit) | 15 | 8 | 23 | Oui |
| [140](http://127.0.0.1:4173/?debug=140) | 2 | Mamie | [Entrée →](http://127.0.0.1:4173/?debug=140&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=140&start=exit) | 15 | 9 | 53 | Oui |
| [144](http://127.0.0.1:4173/?debug=144) | 1 | Café | [Entrée →](http://127.0.0.1:4173/?debug=144&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=144&start=exit) | 14 | 9 | 51 | Oui |
| [145](http://127.0.0.1:4173/?debug=145) | 1 | Mamie | [Entrée ↑](http://127.0.0.1:4173/?debug=145&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=145&start=exit) | 15 | 9 | 54 | — |
| [147](http://127.0.0.1:4173/?debug=147) | 1 | Boulangerie | [Entrée ↓](http://127.0.0.1:4173/?debug=147&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=147&start=exit) | 15 | 10 | 55 | — |
| [150](http://127.0.0.1:4173/?debug=150) | 2 | Bibliothèque | [Entrée ←](http://127.0.0.1:4173/?debug=150&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=150&start=exit) | 14 | 10 | 39 | — |
| [152](http://127.0.0.1:4173/?debug=152) | 2 | Mamie | [Entrée →](http://127.0.0.1:4173/?debug=152&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=152&start=exit) | 16 | 9 | 56 | Oui |
| [153](http://127.0.0.1:4173/?debug=153) | 1 | Café | [Entrée →](http://127.0.0.1:4173/?debug=153&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=153&start=exit) | 16 | 10 | 57 | — |
| [156](http://127.0.0.1:4173/?debug=156) | 3 | Bibliothèque | [Entrée ↑](http://127.0.0.1:4173/?debug=156&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=156&start=exit) | 15 | 10 | 54 | — |
| [158](http://127.0.0.1:4173/?debug=158) | 1 | Mamie | [Entrée ←](http://127.0.0.1:4173/?debug=158&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=158&start=exit) | 16 | 11 | 60 | — |
| [159](http://127.0.0.1:4173/?debug=159) | 1 | Boulangerie | [Entrée ↓](http://127.0.0.1:4173/?debug=159&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=159&start=exit) | 16 | 9 | 41 | Oui |
| [161](http://127.0.0.1:4173/?debug=161) | 3 | Bibliothèque | [Entrée ←](http://127.0.0.1:4173/?debug=161&start=entry) · [Sortie ↓](http://127.0.0.1:4173/?debug=161&start=exit) | 16 | 11 | 59 | — |
| [163](http://127.0.0.1:4173/?debug=163) | 2 | Mamie | [Entrée ↓](http://127.0.0.1:4173/?debug=163&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=163&start=exit) | 16 | 11 | 59 | Oui |
| [164](http://127.0.0.1:4173/?debug=164) | 1 | Café | [Entrée ←](http://127.0.0.1:4173/?debug=164&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=164&start=exit) | 16 | 11 | 59 | Oui |
| [166](http://127.0.0.1:4173/?debug=166) | 4 | Classe | [Entrée ↑](http://127.0.0.1:4173/?debug=166&start=entry) · [Fin →](http://127.0.0.1:4173/?debug=166&start=exit) | 16 | 5 | 69 | — |
| [167](http://127.0.0.1:4173/?debug=167) | 3 | Bibliothèque | [Entrée ←](http://127.0.0.1:4173/?debug=167&start=entry) · [Sortie →](http://127.0.0.1:4173/?debug=167&start=exit) | 16 | 10 | 59 | — |
| [168](http://127.0.0.1:4173/?debug=168) | 4 | Classe | [Entrée ↑](http://127.0.0.1:4173/?debug=168&start=entry) · [Fin ←](http://127.0.0.1:4173/?debug=168&start=exit) | 16 | 7 | 71 | — |
| [170](http://127.0.0.1:4173/?debug=170) | 3 | Classe | [Entrée →](http://127.0.0.1:4173/?debug=170&start=entry) · [Fin ↑](http://127.0.0.1:4173/?debug=170&start=exit) | 17 | 8 | 59 | — |
| [171](http://127.0.0.1:4173/?debug=171) | 2 | Mamie | [Entrée ↑](http://127.0.0.1:4173/?debug=171&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=171&start=exit) | 17 | 9 | 60 | Oui |
| [172](http://127.0.0.1:4173/?debug=172) | 3 | Classe | [Entrée →](http://127.0.0.1:4173/?debug=172&start=entry) · [Fin →](http://127.0.0.1:4173/?debug=172&start=exit) | 17 | 8 | 59 | — |
| [173](http://127.0.0.1:4173/?debug=173) | 4 | Classe | [Entrée ←](http://127.0.0.1:4173/?debug=173&start=entry) · [Fin →](http://127.0.0.1:4173/?debug=173&start=exit) | 17 | 7 | 75 | — |
| [174](http://127.0.0.1:4173/?debug=174) | 1 | Boulangerie | [Entrée ↑](http://127.0.0.1:4173/?debug=174&start=entry) · [Porte bleue ↓](http://127.0.0.1:4173/?debug=174&start=exit) | 17 | 11 | 79 | Oui |
| [175](http://127.0.0.1:4173/?debug=175) | 3 | Classe | [Entrée ←](http://127.0.0.1:4173/?debug=175&start=entry) · [Fin ↑](http://127.0.0.1:4173/?debug=175&start=exit) | 17 | 7 | 60 | — |
| [176](http://127.0.0.1:4173/?debug=176) | 4 | Bibliothèque | [Entrée →](http://127.0.0.1:4173/?debug=176&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=176&start=exit) | 18 | 11 | 82 | Oui |
| [177](http://127.0.0.1:4173/?debug=177) | 3 | Classe | [Entrée ↑](http://127.0.0.1:4173/?debug=177&start=entry) · [Fin ←](http://127.0.0.1:4173/?debug=177&start=exit) | 18 | 7 | 61 | — |
| [178](http://127.0.0.1:4173/?debug=178) | 2 | Mamie | [Entrée ←](http://127.0.0.1:4173/?debug=178&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=178&start=exit) | 18 | 11 | 65 | — |
| [179](http://127.0.0.1:4173/?debug=179) | 1 | Café | [Entrée ↓](http://127.0.0.1:4173/?debug=179&start=entry) · [Sortie ←](http://127.0.0.1:4173/?debug=179&start=exit) | 18 | 10 | 64 | Oui |
| [180](http://127.0.0.1:4173/?debug=180) | 4 | Classe | [Entrée ↑](http://127.0.0.1:4173/?debug=180&start=entry) · [Fin →](http://127.0.0.1:4173/?debug=180&start=exit) | 18 | 8 | 80 | — |

## Contrôles et sauvegardes

Avant l’ajout de la chambre du 30, les 157 grilles des 42 journées ont chacune une solution minimale unique. Le minimum de chaque journée reste identique à celui de la version validée au 65. Les 19 tracés ajustés sont tous extérieurs. Les 45 intérieurs restent inchangés et sans impasse. Les huit grilles extérieures encore concernées à cette étape ont depuis été corrigées dans le [lot impasses](IMPASSES-B.md).

Au 30, le nouveau tracé et la chambre remplacent la prise du cartable sur la grille extérieure. Le minimum de la journée passe à 11.

Pour les autres visites, la règle d’arrêt change la clé de sauvegarde de 33 journées. Le jeu archive leurs anciens records et reprend au début de la journée si elle était en cours. Les niveaux débloqués et les réglages sont conservés. Le lot bâtiments seul a conservé la clé du 65 et celles des huit journées qui se terminent en classe.
