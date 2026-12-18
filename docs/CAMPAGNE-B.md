# Les 180 matins de Mika

Lancer `npm start` à la racine, puis ouvrir [le jeu](http://127.0.0.1:4173/) ou [l’atlas au niveau 65](http://127.0.0.1:4173/atlas.html?level=65). Dans l’atlas, le sélecteur permet de voir chaque grille et de rejouer la solution glissade par glissade sans écrire dans la sauvegarde. L’atlas est disponible sur le serveur de développement uniquement.

## Progression jouable

| Acte | Niveaux | Découvertes |
| --- | --- | --- |
| I | 1–45 | Village, neige au 6, interrupteur au 11, deux circuits au 17, barrière fragile au 24, cartable au 30 et caisse au 36. |
| II | 46–85 | Bus et tunnel de la forêt au 46, plaque au 55, tronc au 60, boulangerie au 65, champignon au 70, portillon au 75 et double course au 80. |
| III | 86–125 | Radeau au 86, toile au 94, café au 98, trois étapes au 102, banquise au 106, courses ordonnées au 110, clé au 114, renard au 118 et marée au 122. |
| IV | 126–165 | Sens unique en ville au 126, mamie au 134, circulation au 137, bassins au 141, écluse au 146, bibliothèque au 150, quatre étapes au 154, déviation au 157 et deux bus au 162. |
| V | 166–180 | Première classe au 166, jumeaux au 169, porte latérale au 174 et dernier trajet au 180. |

Les 72 journées à une grille, 61 à deux, 34 à trois et 13 à quatre donnent **348 grilles principales**. La branche alternative du 162 et les 40 intérieurs portent le total à **389 grilles distinctes**. Les deux lignes du 162 ont le même minimum. Chaque journée rapporte jusqu’à trois cloches, soit 540 au total.

## Missions et sorties

- Dans 31 pièces, Mika glisse jusqu’à l’objectif, puis revient à la porte d’entrée éclairée en vert. Au [65](http://127.0.0.1:4173/atlas.html?level=65), il faut au minimum cinq glissades pour le croissant, puis trois pour retrouver la porte.
- Au [174](http://127.0.0.1:4173/atlas.html?level=174), la sortie bleue sur le côté mène à une autre rue du village. Le minimum dans la boulangerie est de sept glissades à l’aller et quatre jusqu’à la sortie.
- Dans les huit écoles, l’arrivée en classe termine la journée. Le [166](http://127.0.0.1:4173/atlas.html?level=166) propose une première classe en cinq glissades.
- La sortie ramène au point d’arrêt de la glissade extérieure. Le trajet, ses objets et ses mécanismes sont reconstitués depuis les commandes sauvegardées. Annuler reste limité à l’étape en cours. La pause permet de rejouer l’étape ou de reprendre toute la journée.
- Les feux suivent le temps de jeu. Le vert dure trois secondes, puis clignote une seconde. Le rouge dure deux secondes. Une tentative au rouge ne coûte aucun coup. La pause suspend le cycle. Les jumeaux ne rencontrent ni voitures ni déviations. Le premier arrivé attend le second.

## Vérification et réglages

Depuis `v2`, lancer `npm run audit:levels -- 65` pour afficher les tracés, les solutions et le résultat du retrait de chaque obstacle. Pour voir les deux lignes de bus, remplacer 65 par 162. Le build vérifie la structure, les cibles et l’unicité de la solution minimale de chaque grille.

Les 218 meubles des intérieurs ont chacun un effet sur le minimum. Aucune pièce ne comporte d’impasse. Sur 47 grilles principales ou alternatives, certaines configurations théoriques empêcheraient de finir. Le jeu refuse une glissade qui mènerait à une telle configuration, sans décompter de coup. Il laisse les détours récupérables.

Le [dashboard](game-design/dashboard/index.html) conserve la référence à 150 niveaux et les deux simulations. Les principales de B sont à une glissade ou moins de leur cible. Le solveur vérifie les déplacements en supposant que le joueur peut attendre le vert. La difficulté ressentie et la lisibilité en conditions réelles restent à évaluer avec des joueurs.

Les parcours sont assemblés dans [levels/index.ts](../v2/src/levels/index.ts) à partir de `itinerary.json`, `boards-b.json`, `rooms.json` et `fork.json`. Les outils de création fonctionnent hors du jeu. Le navigateur charge les tracés enregistrés dans le dépôt. Les cinq premiers tracés conservent leurs clés historiques. Les anciens scores des tracés remplacés sont archivés, les réglages et l’accès aux niveaux sont conservés.
