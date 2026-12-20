# Les 180 matins de Mika

Lancer `npm start` à la racine, puis ouvrir [le jeu](http://127.0.0.1:4173/) ou [l’atlas au niveau 65](http://127.0.0.1:4173/atlas.html?level=65). Dans l’atlas, le sélecteur permet de voir chaque grille et de rejouer la solution glissade par glissade sans écrire dans la sauvegarde. L’atlas est disponible sur le serveur de développement uniquement.

## Mode debug local

Lancer `npm run debug` à la racine pour ouvrir l’atlas. Si le serveur tourne déjà, ouvrir [l’atlas](http://127.0.0.1:4173/atlas.html). Choisir un niveau, puis **Jouer cette étape** ou **Jouer dans ce bâtiment**. Pour commencer directement une journée, ouvrir par exemple [le niveau 100](http://127.0.0.1:4173/?debug=100).

Le jeu reconstitue les étapes précédentes avec leur solution minimale. Le compteur inclut ces glissades, le chrono démarre à zéro et **Min.** indique le minimum de la grille affichée. **Atlas** revient au sélecteur. Recharger la page relance le point de départ choisi, tutoriel compris.

Les essais restent en mémoire, sans lecture ni écriture de la sauvegarde habituelle. **Jeu normal** quitte le debug. Ce mode est réservé au serveur de développement sur la machine locale et exclu de la version de production.

### Radeau · 71 grilles Rivière

Le jeu et l’Atlas utilisent les mêmes tracés avec les bordures **Banquise fine** et les reflets. Choisir **Jouer la traversée** ou **Jouer la marée** dans l’Atlas. Le [lien direct du 86](http://127.0.0.1:4173/?debug=86&board=raft-86) reste valable. Les 12 glissades de la forêt sont déjà comptées et la rivière en demande 11 au minimum.

Le radeau attend Mika sur sa rive de départ. Mika s’arrête au ponton. Une commande vers l’autre rive déclenche la traversée et coûte une glissade, quelle que soit la largeur du chenal. La marée avance alors d’un coup. Le radeau reste au ponton d’arrivée jusqu’au retour. **Annuler** rétablit les positions et la phase de marée.

Au 86, la leçon de traversée apparaît à l’embarquement. Les autres introductions restent propres aux niveaux 106 (glace flottante), 122 (marée), 141 (roue de l’écluse) et 146 (levier en forêt).

### Écluses · 17 grilles Rivière

Mika s’arrête sur la roue rouge. La vanne descend, l’eau passe de l’autre côté et la vanne remonte. Revenir sur la roue inverse le transfert. Au départ, le bras adjacent à la rivière est plein. Le bandeau indique le côté praticable. Les remous sur la glace verte ne bloquent aucune case.

Les liens ouvrent directement la rivière en mode debug. Les deux épaisseurs sont en cases, les minima en glissades. Le tracé du 146 est conservé. Pour les 16 autres journées, un ancien record est archivé et un trajet en cours reprend au début de la journée sans perdre les niveaux débloqués.

| Niveau | Bras gauche | Bras droit | Minimum rivière | Minimum journée |
| --- | ---: | ---: | ---: | ---: |
| [141](http://127.0.0.1:4173/?debug=141&board=sluice-141) | 1 | 1 | 15 | 29 |
| [143](http://127.0.0.1:4173/?debug=143&board=sluice-143) | 1 | 3 | 15 | 30 |
| [145](http://127.0.0.1:4173/?debug=145&board=sluice-145) | 3 | 1 | 15 | 54 |
| [146](http://127.0.0.1:4173/?debug=146&board=sluice-146) | 2 | 2 | 15 | 30 |
| [149](http://127.0.0.1:4173/?debug=149&board=sluice-149) | 2 | 3 | 16 | 31 |
| [153](http://127.0.0.1:4173/?debug=153&board=sluice-153) | 1 | 3 | 16 | 57 |
| [155](http://127.0.0.1:4173/?debug=155&board=sluice-155) | 1 | 2 | 16 | 63 |
| [158](http://127.0.0.1:4173/?debug=158&board=sluice-158) | 3 | 1 | 16 | 60 |
| [161](http://127.0.0.1:4173/?debug=161&board=sluice-161) | 2 | 1 | 16 | 59 |
| [164](http://127.0.0.1:4173/?debug=164&board=sluice-164) | 3 | 3 | 16 | 59 |
| [166](http://127.0.0.1:4173/?debug=166&board=sluice-166) | 2 | 3 | 16 | 69 |
| [168](http://127.0.0.1:4173/?debug=168&board=sluice-168) | 3 | 2 | 16 | 71 |
| [170](http://127.0.0.1:4173/?debug=170&board=sluice-170) | 2 | 1 | 17 | 59 |
| [173](http://127.0.0.1:4173/?debug=173&board=sluice-173) | 2 | 2 | 17 | 75 |
| [175](http://127.0.0.1:4173/?debug=175&board=sluice-175) | 3 | 2 | 18 | 60 |
| [177](http://127.0.0.1:4173/?debug=177&board=sluice-177) | 3 | 3 | 18 | 61 |
| [180](http://127.0.0.1:4173/?debug=180&board=sluice-180) | 2 | 3 | 18 | 80 |

Pour tester un transfert, vérifier que Mika s’arrête sur la roue, que le bras libéré devient praticable et qu’Annuler rétablit le côté précédent. Sur les bras asymétriques, la glace sous le bras court doit rester visible. Le solveur vérifie que bloquer l’eau dans son état initial rend chaque grille impossible, même si la roue garde son effet d’arrêt.

### Marées V6 · 25 grilles Rivière

Les raccourcis suivants ouvrent directement la rivière en debug local. Les minima restent identiques. Comme pour les autres changements de tracé, les anciens records des journées concernées sont archivés et une partie en cours reprend au début de la journée. Les niveaux débloqués restent accessibles.

[122](http://127.0.0.1:4173/?debug=122&board=tide-122), [124](http://127.0.0.1:4173/?debug=124&board=tide-124), [125](http://127.0.0.1:4173/?debug=125&board=tide-125), [126](http://127.0.0.1:4173/?debug=126&board=tide-126), [128](http://127.0.0.1:4173/?debug=128&board=tide-128), [129](http://127.0.0.1:4173/?debug=129&board=tide-129), [131](http://127.0.0.1:4173/?debug=131&board=tide-131), [132](http://127.0.0.1:4173/?debug=132&board=tide-132), [134](http://127.0.0.1:4173/?debug=134&board=tide-134), [137](http://127.0.0.1:4173/?debug=137&board=tide-137), [139](http://127.0.0.1:4173/?debug=139&board=tide-139), [147](http://127.0.0.1:4173/?debug=147&board=tide-147), [151](http://127.0.0.1:4173/?debug=151&board=tide-151), [154](http://127.0.0.1:4173/?debug=154&board=tide-154), [156](http://127.0.0.1:4173/?debug=156&board=tide-156), [157](http://127.0.0.1:4173/?debug=157&board=tide-157), [160](http://127.0.0.1:4173/?debug=160&board=tide-160), [162 B](http://127.0.0.1:4173/?debug=162&board=tide-162), [165](http://127.0.0.1:4173/?debug=165&board=tide-165), [167](http://127.0.0.1:4173/?debug=167&board=tide-167), [169](http://127.0.0.1:4173/?debug=169&board=tide-169), [172](http://127.0.0.1:4173/?debug=172&board=tide-172), [174](http://127.0.0.1:4173/?debug=174&board=tide-174), [176](http://127.0.0.1:4173/?debug=176&board=tide-176), [178](http://127.0.0.1:4173/?debug=178&board=tide-178).

La partie commence à marée haute. Les vagues et leurs répliques annoncent le changement. La traversée en radeau reste possible quel que soit le niveau de l’eau. Mika peut repartir dès son arrivée, même pendant le retrait ou la remontée. Si elle rejoint la rive qui se découvre, l’eau se retire plus vite devant ses patins.

La longueur suit la rive et la profondeur se mesure vers le centre de la rivière. Les neuf combinaisons sont jouables. Le tableau indique les niveaux de chaque format.

| Longueur | Profondeur de 1 case | Profondeur de 2 cases | Profondeur de 3 cases |
| --- | --- | --- | --- |
| 1 case | 151, 176 | 128, 165 | 132, 147 |
| 2 cases | 174 | 131, 134, 157 | 125, 169 |
| 3 cases | 124, 160 | 122, 126, 129, 137, 139, 154, 156, 162 B, 172, 178 | 167 |

Le 122 présente une seule fois le souvenir de Mamie. Le compteur démarre à 14 après la forêt et la rivière demande 13 glissades au minimum.

- ↓ ← ↓ pour voir la bordure reculer, les vagues et leurs répliques s’intensifier, puis les six cases de glace verte apparaître.
- ← ↑ ← pour voir l’eau revenir. La traversée en radeau déclenche la remontée au troisième coup.
- ↑ juste après la traversée pour vérifier qu’un passage sous l’eau est refusé sans décompter de coup. **Annuler** ramène alors Mika et le radeau avant la traversée, à marée basse.

Au dernier coup avant la remontée, Mika peut traverser la zone verte entièrement si elle rejoint une case sûre. Quand elle risque de finir dans l’eau, le triangle indique la première case inondable devant laquelle elle doit s’arrêter. Mika avance jusqu’à la dernière case sûre, puis l’eau remonte. Cette glissade compte pour un coup. Si aucune case sûre ne sépare Mika du triangle, elle reste sur place et la marée ne change pas.

- Au [132](http://127.0.0.1:4173/?debug=132&board=tide-132), jouer ← ↓ ↓ ↓ → puis ↑. Mika avance de trois cases. **Annuler** rétablit la position et le triangle.
- Au 132, recharger et jouer ← ↓ ↓ → ↑. La droite est bloquée sans coût. La gauche permet de traverser la glace verte.
- Au [154](http://127.0.0.1:4173/?debug=154&board=tide-154), jouer ↑ ← ↓ → ↑ puis →. Mika avance de deux cases avant de s’arrêter au bord de la zone inondable.

Les rivières des niveaux 125, 128, 129, 131, 134, 137, 154, 157, 165 et 167 ont été rééquilibrées pour conserver leurs minima et l’utilité de leurs obstacles. Au 162, seule la ligne B passe par la rivière.

## Progression jouable

| Acte | Niveaux | Découvertes |
| --- | --- | --- |
| I | 1–45 | Village, neige au 6, interrupteur au 11, deux circuits au 17, barrière fragile au 24, cartable au 30 et caisse au 36. |
| II | 46–85 | Bus et tunnel de la forêt au 46, plaque au 55, tronc au 60, boulangerie au 65, champignon au 70, portillon au 75, premier café et double course au 80. |
| III | 86–125 | Radeau au 86, toile au 94, trois étapes au 102, banquise au 106, courses ordonnées et première visite chez mamie au 110, clé au 114, renard au 118 et marée au 122. |
| IV | 126–165 | Sens unique en ville au 126, circulation au 137, écluse au 141, levier en forêt au 146, bibliothèque au 150, quatre étapes au 154, déviation au 157 et deux bus au 162. |
| V | 166–180 | Première classe au 166, jumeaux au 169, porte latérale au 174 et dernier trajet au 180. |

Les 70 journées à une étape, 62 à deux, 38 à trois et 10 à quatre donnent **348 grilles principales**. La branche alternative du 162 et les 45 intérieurs portent le total à **394 grilles distinctes**. Les deux lignes du 162 ont le même minimum. Chaque journée rapporte jusqu’à trois cloches, soit 540 au total.

## Rythme de la campagne

Sept étapes ont changé de journée. Le tableau compare les minima en glissades, intérieurs compris, après l’ajout des visites du 110. L’objectif est d’éviter de doubler le minimum d’un jour au suivant en ajoutant au moins 15 glissades.

| Journées | Avant | Après | Étape déplacée |
|---|---:|---:|---|
| 99 → 100 | 12 → 34 | 24 → 34 | Forêt du 98 au 99 |
| 109 → 110 | 26 → 57 | 39 → 57 | Village du 108 au 109 |
| 115 → 116 | 14 → 51 | 28 → 37 | Forêt du 116 au 115 |
| 149 → 150 | 16 → 54 | 31 → 39 | Village du 150 au 149 |
| 162 → 163 | 32 → 75 | 32 → 59 | Rivière du 163 au 157 |
| 170 → 171 | 42 → 77 | 59 → 60 | Rivière du 171 au 170 |
| 178 → 179 | 47 → 82 | 65 → 64 | Rivière du 179 au 178 |

Le 22 réutilise les deux circuits du 17. Les cafés des 98 et 144 ont chacun une solution différente des boulangeries des 65 et 77. Au 155, Mika traverse deux rues à l’aller et au retour. Au 156, elle rejoint la bibliothèque entre les deux traversées de la route en S.

Les outils de création appliquent [ces déplacements](../v2/tools/pace-b.mjs) à la simulation du dashboard. Les données jouées sont les grilles enregistrées dans le dépôt. Les journées modifiées sont les 22, 98, 99, 108, 109, 115, 116, 144, 149, 150, 156, 157, 163, 170, 171, 178 et 179. Leurs anciens records sont archivés et une partie en cours sur un ancien tracé reprend au début de la journée.

## Tutoriels et étapes

Le village est présenté au niveau 1. Au 46, la première bulle vise le bus au village. La forêt au 46, la rivière au 86 et la ville au 126 sont annoncées à l’arrivée, avant le tunnel, le radeau ou le sens unique.

Au 114, la clé du village ouvre le portail en forêt. Au 146, le levier en forêt débloque la roue de l’écluse. Le bandeau indique ensuite quel passage est ouvert. Ces deux effets sont expliqués sur la grille d’arrivée.

Les leçons d’une même journée sont mémorisées séparément par grille. Les anciennes journées déjà marquées comme vues restent silencieuses. **Revoir les tutoriels** dans les réglages permet de retrouver les nouvelles bulles.

## Missions et sorties

- Au 30, Mika part sans son cartable et le reprend chez elle. Aux 166, 168, 170, 172, 173, 175, 177 et 180, elle le porte jusqu’au casier avant d’entrer à l’école. La maison et le casier sont des arrêts sur la grille extérieure. La glissade reprend automatiquement sans coup supplémentaire. Le mode à mouvements réduits supprime la pause visuelle.

- Dans 36 pièces, Mika glisse jusqu’à l’objectif, puis revient à la porte d’entrée éclairée en vert. Au [65](http://127.0.0.1:4173/atlas.html?level=65), il faut au minimum cinq glissades pour le croissant, puis trois pour retrouver la porte.
- Au [80](http://127.0.0.1:4173/atlas.html?level=80), le café et la boulangerie se visitent dans l’ordre de son choix. Le minimum de la journée est de 34 glissades, dont 12 en intérieur.
- Au [110](http://127.0.0.1:4173/atlas.html?level=110), les façades numérotées indiquent l’ordre du petit déjeuner de mamie. Visiter le café, puis la boulangerie et enfin sa maison. Le minimum est de 57 glissades, dont 18 en intérieur.
- Les cinq pièces de ces deux journées sont définies dans `errands` dans [levels/index.ts](../v2/src/levels/index.ts). Les anciens records du 80 et du 110 sont archivés. Une partie sauvegardée au milieu d’une de ces deux anciennes journées reprend au début de la journée, avec les niveaux débloqués et les réglages conservés.
- Au [174](http://127.0.0.1:4173/atlas.html?level=174), la sortie bleue sur le côté mène à une autre rue du village. Le minimum dans la boulangerie est de sept glissades à l’aller et quatre jusqu’à la sortie.
- Dans les huit écoles, l’arrivée en classe termine la journée. Le [166](http://127.0.0.1:4173/atlas.html?level=166) propose une première classe en cinq glissades.
- **Prototype du 65 uniquement.** La première glissade vers la boulangerie se termine à la façade. Un fondu circulaire accompagne chaque changement de grille, sauf en mouvement réduit. Après le croissant, revenir à la porte verte ramène Mika devant la boutique. Elle attend une nouvelle direction. [Tester l’entrée](http://127.0.0.1:4173/?debug=65&start=entry) en glissant à droite ou [tester la sortie](http://127.0.0.1:4173/?debug=65&start=exit) en glissant vers le bas. Le compteur doit rester à 17 jusqu’au prochain geste.
- Un rocher à gauche de la boutique maintient un trajet optimal unique. Le minimum du 65 passe de 20 à 21 glissades, dont 13 au village et 8 à l’intérieur. L’ancien record est archivé et une ancienne partie en cours sur ce niveau reprend en début de journée. Les niveaux débloqués restent accessibles.
- Pour les autres visites avec retour, Mika s’arrête à la façade avant la visite. À la sortie, elle termine automatiquement la même glissade, sans coup supplémentaire. Au 174, la leçon vise la porte dans la boulangerie et la glissade reprend dans l’autre rue. Le trajet, ses objets et ses mécanismes sont reconstitués depuis les commandes sauvegardées. Annuler reste limité à l’étape en cours. La pause permet de rejouer l’étape ou de reprendre toute la journée.
- Un aller-retour sur un champignon ou un tronc qui rétablit exactement l’état initial est animé sans ajouter de coup ni d’action à annuler. Si la sortie du tronc est bloquée, Mika se tourne vers l’obstacle et reste sur le tronc.
- Les [33 grilles de circulation](ROUTES-B.md) proposent cinq tracés. Chaque rue comporte deux passages obligatoires, soit quatre sur les doubles routes. Les voitures suivent les virages. Mika traverse perpendiculairement à la chaussée. Hors des bandes, Mika s’arrête au bord de la route.
- Les feux synchronisés suivent le temps de jeu. Le rouge dure deux secondes, le vert trois secondes et l’orange une seconde. Le vert et l’orange permettent de traverser. Les voitures attendent la fin d’une traversée engagée.
- Au rouge, Mika termine sa glissade au trottoir. Si elle y est déjà, la tentative est gratuite. Elle reste immobile au vert jusqu’à la prochaine direction, même après une sauvegarde. Les deux glissades s’annulent séparément. La pause suspend le cycle.
- La marée alterne tous les trois coups. Le bandeau annonce le prochain retrait ou la prochaine remontée. Une glissade raccourcie compte pour un coup. Les refus ne consomment aucun coup et ne font pas avancer la marée.
- Les jumeaux ne rencontrent ni voitures ni déviations. Le premier arrivé attend le second.

## Vérification et réglages

Depuis `v2`, lancer `npm run audit:levels -- 65` pour afficher les tracés, les solutions et le résultat du retrait de chaque obstacle. Pour voir les deux lignes de bus, remplacer 65 par 162. Le build vérifie la structure, les cibles et l’unicité de la solution minimale de chaque grille.

Les 238 meubles des intérieurs ont chacun un effet sur le minimum. Aucune pièce ne comporte d’impasse. Les 25 rivières à marée, y compris celles du 151 et du 154, restent solubles depuis chaque position accessible. L’audit compare la zone inondable entière à une rive de glace permanente. Sur les autres grilles, le jeu refuse les glissades qui mèneraient à une impasse, sans décompter de coup.

Le [dashboard](game-design/dashboard/index.html) conserve la référence à 150 niveaux et les deux simulations. Les principales de B sont à une glissade ou moins de leur cible. Le solveur vérifie les déplacements en supposant que le joueur peut attendre le vert. La difficulté ressentie et la lisibilité en conditions réelles restent à évaluer avec des joueurs.

Les parcours sont assemblés dans [levels/index.ts](../v2/src/levels/index.ts) à partir de `itinerary.json`, `boards-b.json`, `rooms.json` et `fork.json`. Les outils de création fonctionnent hors du jeu. Le navigateur charge les tracés enregistrés dans le dépôt. Les cinq premiers tracés conservent leurs clés historiques. Les anciens scores des tracés remplacés sont archivés, les réglages et l’accès aux niveaux sont conservés.
