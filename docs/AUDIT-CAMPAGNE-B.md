# School is Cool V2 — Audit de la campagne B

18 décembre 2026 · Branche `codex/campaign-b` · Base `861f743` avec le mode debug local du répertoire de travail. Rapport d’observation, sans modification du jeu.

**Les 180 journées sont terminables.** Le moteur donne parfois l’impression inverse. Il supprime notamment des rebonds complets et refuse certains départs sans indiquer le seul chemin encore jouable. Deux journées emploient encore des objectifs extérieurs incompatibles avec les visites prévues.

[Priorités](#priorites) · [Diagnostic](#diagnostic) · [Tutoriels](#tutoriels) · [Registre des niveaux](#niveaux) · [Détail des grilles](#grilles) · [Méthode et limites](#methode)

<a id="priorites"></a>
## Priorités

Chaque niveau compte une fois, à sa priorité la plus haute. Les constats détaillés se cumulent. La priorité évalue l’impact sur le joueur, y compris les incohérences avec l’expérience demandée. Elle ne mesure pas la fréquence réelle des incidents.

| Priorité | Niveaux | Critère |
|---|---:|---|
| P0 | 0 | Blocage empêchant de terminer la journée sur tous les parcours. |
| P1 | 61 | Trajet visible manquant, entrée franchie avant la transition, mission hors bâtiment ou démonstration trompeuse. |
| P2 | 38 | Refus déroutant, apprentissage incomplet, objectif peu lisible ou incohérence narrative. |
| P3 | 1 | Répétition, rythme ou détail éditorial à apprécier en jeu. |
| Sans alerte priorisée | 80 | Aucun des critères retenus ne signale la journée. Cela ne vaut pas validation visuelle intégrale. |

### Index par fonctionnalité

Les lignes se recoupent. Les numéros désignent les journées, même lorsque le problème ne concerne qu’une étape.

| Priorité | Constat | Niveaux concernés |
|---|---|---|
| P1 | Objectifs hors bâtiment | 80, 110 |
| P1 | Leçon contredite ou mal située | 60, 174 |
| P1 | Rebond non animé | 71, 72, 73, 76, 78, 80, 82, 83, 85, 86, 88, 91, 93, 96, 100, 101, 103, 105, 108, 110, 113, 116, 117, 125, 128, 132, 137, 140, 144, 146, 150, 154, 156, 160, 162, 165, 167, 169, 172, 174, 176, 178, 180 |
| P1 | Trajet effacé avec rondin | 80, 88, 102, 113, 117, 180 |
| P1 | Façade dépassée avant la visite, sortie spéciale comprise | 65, 77, 88, 98, 100, 111, 116, 123, 124, 134, 135, 136, 140, 144, 150, 152, 156, 159, 161, 163, 164, 167, 171, 174, 176, 179 |
| P2 | Impasse évitée par le moteur | 45, 57, 61, 69, 75, 77, 90, 100, 118, 119, 121, 124, 126, 130, 132, 138, 139, 142, 143, 145, 147, 148, 151, 152, 154, 155, 160, 161, 162, 163, 165, 166, 168, 169, 171, 173, 174, 175, 177, 179 |
| P2 | Aucun virage visible après le tronc | 72, 74, 82, 94, 100, 103, 118, 122, 126, 132, 161, 174, 179 |
| P2 | Approche refusée au rouge à distance | 137, 138, 139, 140, 141, 142, 143, 144, 145, 147, 148, 150, 151, 152, 153, 154, 157, 158, 159, 160, 161, 163, 164, 165, 166, 167, 168, 173, 175, 177, 180 |
| P2 | Fin de glissade interdite sur le feu | 140, 141, 142, 147, 150, 151, 158, 159, 160, 175, 180 |
| P2 | Fin de glissade refusée par la marée | 122, 126, 128, 129, 131, 139, 151, 154, 162, 163, 165, 167, 169, 172, 174 |
| P2 | Cartable extérieur | 30, 166, 168, 170, 172, 173, 175, 177, 180 |
| P2 | Contexte des missions, biomes et transitions | 46, 65, 86, 98, 114, 126, 134, 146 |
| P3 | Répétition, rythme, texte ou feu au contact | 17, 65, 77, 98, 100, 116, 144, 147, 150, 155, 156, 163 |

<a id="diagnostic"></a>
## Diagnostic et cas de reproduction

Ouvrir l’[atlas local](http://127.0.0.1:4173/atlas.html) avec `npm run debug` depuis la racine. Dans les exemples, partir de la grille indiquée, fermer la leçon et laisser chaque mouvement se terminer. Les coordonnées commencent à 1 depuis le haut à gauche, colonne puis ligne. Les flèches décrivent les commandes locales, indépendamment des coups déjà comptés avant cette étape.

### P1 · Les deux versions des missions se croisent

**N80, village.** Le croissant en (2,3) et la tasse en (3,3) sont deux objets traversables. Aucune pièce n’est associée à la journée. Le croissant est déjà enseigné au N65, mais le café ne sera présenté qu’au N98. La bulle « À toi de choisir l’ordre ! » reste exacte. On peut commencer par le croissant avec `→↑←↑←↓` ou par la tasse avec `→↑→↑←↓↓←` et finir dans les deux cas.

**N110, village.** Le trajet minimal prend la tasse en (2,1) au coup 2, le croissant en (7,6) au coup 6 et mamie en (6,1) au coup 12. L’ordre est bien imposé. La capture 1 montre donc la règle réelle. Le problème vient du lieu des trois objectifs et de la chronologie. La capture 6 montre la première maison de mamie au N134, après une première rencontre sur la glace.

**Périmètre vérifié.** Ce sont les deux seules journées où ces objets apparaissent ainsi. Le symbole de la tasse est aussi employé en interne pour le cartable du N30, la clé du N114 et la commande du N146. Le rendu les distingue. Les 40 autres visites se répartissent en 10 boulangeries, 9 cafés, 8 maisons, 5 bibliothèques et 8 classes. Le modèle actuel associe une pièce à une étape et un seul objectif de visite à celle-ci. Les deux courses multiples ne disposent d’aucune pièce.

### P1 · L’entrée est traitée à la fin de la glissade

Sur les 32 visites hors école, **26** autorisent un dépassement de l’entrée sur au moins un trajet récupérable. Le minimum en montre **25**. Le N134 ne le montre que sur détour. Aucune occurrence sur les N107, 145, 147, 153, 158 et 178. Les 8 écoles déclenchent leur visite à l’arrivée à l’école, indépendamment du ramassage du cartable.

| Exemple | Coup local | Entrée | Fin réelle avant transition |
|---|---:|---|---|
| N65 · Boulangerie | 9 | (7,4) | (8,4) |
| N98 · Café | 6 | (3,4) | (3,1) |
| N100 · Boulangerie | 11 | (4,2) | (4,8) |
| N167 · Bibliothèque | 14 | (5,8) | (5,1) |
| N174 · Boulangerie | 12 | (1,7) | (1,4), après passage par la sortie latérale |

Le moteur enregistre l’objectif au passage, puis continue. La session attend la fin de l’animation pour ouvrir la pièce. La reprise extérieure utilise l’arrêt final. Le décalage touche donc aussi la position de retour et les solutions enregistrées.

**N174, cas particulier.** Dès le début, la bulle cible la sortie extérieure (7,4). La glissade 12 traverse la façade, réapparaît en (7,4) et finit en (1,4) avant la visite. Dans la pièce, la vraie porte latérale se trouve en (6,5). Elle est traversée au coup 3, le croissant est pris au coup 7 et la sortie devient effective au coup 11. La leçon n’est pas affichée dans cette pièce. Les sept pas de la trace après la façade comprennent un saut de téléportation.

### P1 · Rebonds et redirections effacés

**Champignons.** Les 46 grilles avec champignon comportent un rebond sur la solution minimale. Sur 43 d’entre elles, 110 couples état–direction accessibles permettent aussi un rebond que le moteur écarte. L’action revient à l’état initial, le trajet est vidé et la vue ne joue qu’une réaction de blocage. Le N71 en forêt reproduit précisément le cas à deux cases. Jouer `←←↓→` puis `→` depuis (2,3). Le champignon est en (4,3). Au N137 en forêt, la première commande `→` suffit pour un aller-retour adjacent.

**Rondins.** Les deux orientations redirigent les quatre directions à angle droit. Sur 90 grilles avec rondin, 65 permettent un arrêt dessus, 46 en montrent un sur la solution minimale et 13 n’offrent aucun virage avec déplacement après le tronc sur les parcours récupérables. Six grilles effacent aussi un trajet comprenant un rondin. Certaines combinent tunnel et champignon. Les catégories se chevauchent.

**N60, première leçon.** Après `→↓←↓→↑←`, descendre sur le rondin en (1,7). La direction devient gauche, contre le bord. C’est l’unique contact de la solution minimale. À partir de cette case, faire `↓↑` pour voir le virage vers la droite. L’impression de fonctionnement à sens unique s’explique ici par la géométrie.

### P2 · Impasses et refus de commandes

**N100, capture 2.** Au départ ou après `→→←`, Mika est en (1,3). Après les trois coups, la barrière est brisée, comme sur la capture. Haut mène en (1,1) et bas en (1,8), dans les deux cas sans continuation gagnante. Seule la droite reste possible. Le message générique demande une autre direction sans l’indiquer et remplace les objectifs à l’écran. La grille reste terminable.

Sur **47 grilles de 40 journées**, 3 515 états théoriques sont perdants. Depuis les états récupérables, 1 371 couples état–direction y conduisent. Le solveur a confirmé ces 1 371 refus. Aucun faux positif identifié dans ce modèle. Six grilles permettent un refus dès la première commande, aux N75, 100, 119, 124, 162 ligne B et 163. Aucune impasse dans les intérieurs.

| Grille | Refus / directions physiquement acceptées depuis les états récupérables | Part |
|---|---:|---:|
| N151 · Rivière | 216 / 883 | 24,5 % |
| N154 · Rivière | 86 / 474 | 18,1 % |
| N174 · Rivière | 48 / 477 | 10,1 % |
| N162 · Rivière, ligne B | 60 / 672 | 8,9 % |
| N100 · Village | 24 / 318 | 7,5 % |
| N147 · Village | 216 / 12 378 | 1,7 % |

La part pondère chaque état de la même façon. Les N147 et 151 illustrent pourquoi le nombre brut de refus ne suffit pas à estimer la gêne.

**Feux, N137, capture 5.** En ville, jouer `↑→↓←↓→↑←↑→`. Depuis (8,6), le feu est en (3,6). À gauche au rouge, Mika ne parcourt aucune des quatre cases libres. Au vert, elle traverse. Le jeu vérifie toute la trajectoire au départ. Cette règle documentée concerne 33 grilles, dont 31 avec approche à distance et 22 avec approche à distance sur le trajet optimal. Un arrêt avant le feu changerait les positions accessibles et potentiellement les records. Le décompte d’un tel arrêt reste une décision de conception.

**Autres refus peu lisibles.** Sur 11 grilles, finir exactement sur le feu est interdit même au vert. Sur 15 grilles, une glissade qui finirait sur une case submergée au changement de marée est rejetée. Ces deux cas remontent comme un blocage ordinaire, sans message spécifique. Au N141 en ville, essayer `→` dès le départ au vert. Au N154 en rivière, essayer `↑←` puis `↓` pour la marée.

### P2 · Progression, narration et règles entre étapes

- **N30 et huit écoles.** Le cartable apparaît à l’extérieur au N30 puis aux N166, 168, 170, 172, 173, 175, 177 et 180. Sur le trajet minimal des N168, 173, 175 et 177, Mika le ramasse sans finir sa glissade dessus. Le récit n’explique ni l’absence initiale ni la répétition.
- **N46, 86 et 126.** La forêt est accueillie explicitement après le premier bus. La rivière et la ville ouvrent directement sur le radeau et le sens unique. La capture 7 correspond à l’étape 3 du N126. Les premières journées à trois et quatre étapes sont bien les N102 et 154.
- **N114.** La clé en (5,8) est obligatoire pour prendre le bus. Elle est obtenue au coup 10 du village. En forêt, le portail en (1,1) est déjà ouvert. Le premier mouvement optimal `←` le traverse. Une autre solution de 14 coups l’évite entièrement, `↓←↓→↓←↑→←↓↓→↑←`. La clé a donc un effet obligatoire sur le départ, mais le joueur peut manquer sa conséquence visuelle.
- **N146.** La commande est prise au coup 9 en forêt. La rivière commence avec les bassins au niveau intermédiaire. Le badge est coché dès l’arrivée. Sur une copie en mémoire sans cet état initial, le minimum passe de 15 à 6. L’effet est réel et important, mais le joueur n’observe aucune transition.
- **N65, 98, 134 et 150.** Les textes indiquent où aller et quoi prendre ou rendre. Le départ précipité, la fatigue ou l’occasion de rendre visite à mamie ne sont pas racontés. Seule la première boulangerie décrit explicitement le retour à la porte parmi ces quatre introductions.

### P3 · Rythme et répétitions

Le minimum d’une journée additionne les étapes et les intérieurs. Les N100 (12 → 34), 116 (14 → 51), 150 (16 → 54) et 163 (32 → 75) doublent au moins le minimum précédent avec 15 coups supplémentaires ou plus. Le seuil sert à repérer les ruptures de durée, sans conclure à une difficulté excessive. Les N176 et 179 culminent à 82 coups, contre 80 au N180. La sonnerie suit le minimum à raison de 10 secondes par coup, avec un plancher de 30 secondes. Le jeu continue après la sonnerie.

Aucun plan de grille identique. Deux paires d’intérieurs partagent toutefois exactement la même suite optimale, N65 et 98 puis N77 et 144. La seconde paire interrupteur/grille apparaît uniquement au N17. Au N147, le titre évoque une baguette alors que l’objectif est un croissant.

### Cas vérifié · Caisse du N41

Les captures 3 et 4 sont compatibles avec le comportement actuel. Depuis (6,5), `↓` place Mika en (6,6) et déplace la caisse de (6,7) à (6,8). Les deux tests Chromium ciblés de l’animation passent, y compris le contact adjacent et le mode de mouvement réduit. Les 61 grilles avec caisse exigent une poussée sur leur minimum. Aucun défaut de synchronisation reproduit dans les tests ciblés. Les captures fixes seules ne donnent pas la chronologie de l’animation.

<a id="tutoriels"></a>
## Chronologie des 39 bulles

Les cibles sont présentes sur les 35 grilles concernées. La présence de la bonne case ne garantit ni une première rencontre au bon moment ni une démonstration claire. La leçon est mémorisée par numéro de journée et les intérieurs sont exclus par la sélection actuelle.

| N° | Grille | Bulles dans l’ordre | Lecture |
|---:|---|---|---|
| 1 | 1 · Village | Voici Mika ! → Voici son école ! → À toi de jouer ! | Déplacement droite puis haut conforme. |
| 6 | 1 · Village | Un tas de neige ! | Première apparition cohérente. |
| 11 | 1 · Village | Un interrupteur ! → La grille | Première apparition cohérente. |
| 17 | 1 · Village | Deux circuits | Deux circuits ici seulement. Aucune réutilisation de la seconde paire interrupteur/grille après la leçon. |
| 24 | 1 · Village | Une seule fois | Première apparition cohérente. |
| 30 | 1 · Village | Mon cartable ! | Le cartable attend dehors sans motif d’oubli. Le texte demande seulement de passer dessus. |
| 36 | 1 · Village | Un coup de pouce | La poussée est nécessaire sur le minimum. |
| 46 | 2 · Forêt | Bienvenue en forêt ! → Sous les pins | Premier bus sans consigne préalable au village. Les deux bulles arrivent en forêt, après le trajet. |
| 55 | 1 · Village | Garde la porte ouverte | La caisse doit atteindre la plaque. |
| 60 | 1 · Forêt | Le tronc incliné | Le seul contact optimal avec le tronc finit sur place, contre le bord. La leçon promet un virage. |
| 65 | 1 · Village | La boulangerie | Première boulangerie. La bulle décrit le trajet sans expliquer pourquoi Mika a besoin du croissant. |
| 70 | 1 · Forêt | Boïng ! | Rebond visible ici. Premier retour effacé au N71. |
| 75 | 1 · Village | Le portillon | Première apparition cohérente. |
| 80 | 1 · Village | La liste du matin | Tasse et croissant à ramasser dehors. Première tasse 18 niveaux avant la leçon du café. |
| 86 | 2 · Rivière | Sur le radeau | Première rivière. La bulle passe directement au radeau, sans annoncer la nouvelle région. |
| 94 | 1 · Forêt | Un fil à la patte | Première apparition cohérente. |
| 98 | 1 · Village | Au café | Première entrée au café. La tasse est déjà apparue au N80. Aucune motivation donnée. |
| 102 | 1 · Village | Trois étapes | Première journée à trois étapes. |
| 106 | 2 · Rivière | La banquise | Première apparition cohérente. |
| 110 | 1 · Village | Dans l’ordre | Tasse, croissant et mamie dehors. La séquence obligatoire introduit mamie 24 niveaux avant sa maison. |
| 114 | 1 · Village | La clé des bois | Clé obligatoire avant le bus, portail déjà ouvert en forêt et contournable en 14 coups. |
| 118 | 2 · Forêt | Sur tes pas | Première apparition cohérente. |
| 122 | 2 · Rivière | La marée | Première marée. Refus possible à la montée. |
| 126 | 3 · Ville | Sens unique | Première ville. La bulle explique les chevrons sans annoncer la ville. |
| 134 | 1 · Forêt | Un bisou pour mamie | Première maison de mamie. Le personnage était déjà un objectif au N110. Le motif de la visite manque. |
| 137 | 3 · Ville | Regarde le feu | Première traversée au feu. Au rouge, même une approche de plusieurs cases est annulée. |
| 141 | 1 · Rivière | Les bassins | Première apparition cohérente. |
| 146 | 1 · Forêt | La commande du quai | La commande agit avant que les bassins soient visibles. Le changement est appliqué au chargement. |
| 150 | 3 · Ville | La bibliothèque | La première bibliothèque annonce le retour du livre sans mentionner le trajet de retour à la porte. |
| 154 | 1 · Village | Le grand trajet | Première journée à quatre étapes. |
| 157 | 2 · Ville | Déviation | Première apparition cohérente. |
| 162 | 1 · Village | Deux lignes | Deux lignes jouables de même longueur. |
| 166 | 4 · Ville | Dans l’école | Première classe. La leçon cible le cartable sur la glace, sans expliquer pourquoi il manque encore. |
| 169 | 3 · Ville | Les jumeaux | Les jumeaux sont introduits à leur première apparition. |
| 174 | 1 · Village | La porte de côté | La consigne de sortie intérieure pointe la rue extérieure. La glissade traverse déjà la sortie avant la visite. |

<a id="niveaux"></a>
## Registre des 180 niveaux

Chaque numéro ouvre la journée dans l’atlas. Les priorités inférieures restent indiquées dans la dernière colonne. Le minimum inclut les intérieurs. La sonnerie est en minutes et secondes.


### Acte I

| Niveau | Priorité | Minimum | Sonnerie | Constats par étape |
|---|---|---:|---:|---|
| [1 · En retard !](http://127.0.0.1:4173/atlas.html?level=1) | — | 2 | 0:30 | Aucune alerte retenue. |
| [2 · Le coin de la rue](http://127.0.0.1:4173/atlas.html?level=2) | — | 3 | 0:30 | Aucune alerte retenue. |
| [3 · Merci, les sapins](http://127.0.0.1:4173/atlas.html?level=3) | — | 3 | 0:30 | Aucune alerte retenue. |
| [4 · Demi-tour](http://127.0.0.1:4173/atlas.html?level=4) | — | 4 | 0:40 | Aucune alerte retenue. |
| [5 · Le facteur](http://127.0.0.1:4173/atlas.html?level=5) | — | 4 | 0:40 | Aucune alerte retenue. |
| [6 · Première neige](http://127.0.0.1:4173/atlas.html?level=6) | — | 4 | 0:40 | Aucune alerte retenue. |
| [7 · Le chemin blanc](http://127.0.0.1:4173/atlas.html?level=7) | — | 4 | 0:40 | Aucune alerte retenue. |
| [8 · Au pied du clocher](http://127.0.0.1:4173/atlas.html?level=8) | — | 4 | 0:40 | Aucune alerte retenue. |
| [9 · Derrière la poste](http://127.0.0.1:4173/atlas.html?level=9) | — | 4 | 0:40 | Aucune alerte retenue. |
| [10 · La bonne butée](http://127.0.0.1:4173/atlas.html?level=10) | — | 4 | 0:40 | Aucune alerte retenue. |
| [11 · Un petit déclic](http://127.0.0.1:4173/atlas.html?level=11) | — | 4 | 0:40 | Aucune alerte retenue. |
| [12 · Retour au portail](http://127.0.0.1:4173/atlas.html?level=12) | — | 4 | 0:40 | Aucune alerte retenue. |
| [13 · Le raccourci](http://127.0.0.1:4173/atlas.html?level=13) | — | 5 | 0:50 | Aucune alerte retenue. |
| [14 · La cour des voisins](http://127.0.0.1:4173/atlas.html?level=14) | — | 5 | 0:50 | Aucune alerte retenue. |
| [15 · Ouvert, fermé](http://127.0.0.1:4173/atlas.html?level=15) | — | 5 | 0:50 | Aucune alerte retenue. |
| [16 · Le tour du pâté](http://127.0.0.1:4173/atlas.html?level=16) | — | 5 | 0:50 | Aucune alerte retenue. |
| [17 · Deux circuits](http://127.0.0.1:4173/atlas.html?level=17) | P3 | 5 | 0:50 | 1 · Village · P3 · Deux circuits ici seulement. Aucune réutilisation de la seconde paire interrupteur/grille après la leçon. |
| [18 · La clé des champs](http://127.0.0.1:4173/atlas.html?level=18) | — | 6 | 1:00 | Aucune alerte retenue. |
| [19 · Les deux ruelles](http://127.0.0.1:4173/atlas.html?level=19) | — | 6 | 1:00 | Aucune alerte retenue. |
| [20 · Les volets bleus](http://127.0.0.1:4173/atlas.html?level=20) | — | 6 | 1:00 | Aucune alerte retenue. |
| [21 · Pas de côté](http://127.0.0.1:4173/atlas.html?level=21) | — | 6 | 1:00 | Aucune alerte retenue. |
| [22 · L’aller-retour](http://127.0.0.1:4173/atlas.html?level=22) | — | 6 | 1:00 | Aucune alerte retenue. |
| [23 · La cour en pente](http://127.0.0.1:4173/atlas.html?level=23) | — | 6 | 1:00 | Aucune alerte retenue. |
| [24 · Crac !](http://127.0.0.1:4173/atlas.html?level=24) | — | 6 | 1:00 | Aucune alerte retenue. |
| [25 · La dernière barrière](http://127.0.0.1:4173/atlas.html?level=25) | — | 7 | 1:10 | Aucune alerte retenue. |
| [26 · Avant le dégel](http://127.0.0.1:4173/atlas.html?level=26) | — | 7 | 1:10 | Aucune alerte retenue. |
| [27 · La vieille remise](http://127.0.0.1:4173/atlas.html?level=27) | — | 7 | 1:10 | Aucune alerte retenue. |
| [28 · L’impasse](http://127.0.0.1:4173/atlas.html?level=28) | — | 7 | 1:10 | Aucune alerte retenue. |
| [29 · À travers la haie](http://127.0.0.1:4173/atlas.html?level=29) | — | 7 | 1:10 | Aucune alerte retenue. |
| [30 · Mon cartable !](http://127.0.0.1:4173/atlas.html?level=30) | P2 | 7 | 1:10 | 1 · Village · P2 · Le cartable attend dehors sans motif d’oubli. Le texte demande seulement de passer dessus. |
| [31 · Le jardin de glace](http://127.0.0.1:4173/atlas.html?level=31) | — | 8 | 1:20 | Aucune alerte retenue. |
| [32 · Un pas de plus](http://127.0.0.1:4173/atlas.html?level=32) | — | 8 | 1:20 | Aucune alerte retenue. |
| [33 · Derrière chez nous](http://127.0.0.1:4173/atlas.html?level=33) | — | 8 | 1:20 | Aucune alerte retenue. |
| [34 · La cour du marché](http://127.0.0.1:4173/atlas.html?level=34) | — | 8 | 1:20 | Aucune alerte retenue. |
| [35 · Le grand ménage](http://127.0.0.1:4173/atlas.html?level=35) | — | 8 | 1:20 | Aucune alerte retenue. |
| [36 · Un peu de muscle](http://127.0.0.1:4173/atlas.html?level=36) | — | 8 | 1:20 | Aucune alerte retenue. |
| [37 · Le déménagement](http://127.0.0.1:4173/atlas.html?level=37) | — | 9 | 1:30 | Aucune alerte retenue. |
| [38 · La caisse oubliée](http://127.0.0.1:4173/atlas.html?level=38) | — | 9 | 1:30 | Aucune alerte retenue. |
| [39 · Au fond de la cour](http://127.0.0.1:4173/atlas.html?level=39) | — | 9 | 1:30 | Aucune alerte retenue. |
| [40 · Un coin libre](http://127.0.0.1:4173/atlas.html?level=40) | — | 9 | 1:30 | Aucune alerte retenue. |
| [41 · Le petit entrepôt](http://127.0.0.1:4173/atlas.html?level=41) | — | 9 | 1:30 | 1 · Village · Caisse contrôlée. Le premier ↓ déplace Mika puis la caisse. |
| [42 · À bout de bras](http://127.0.0.1:4173/atlas.html?level=42) | — | 10 | 1:40 | Aucune alerte retenue. |
| [43 · Changement de place](http://127.0.0.1:4173/atlas.html?level=43) | — | 10 | 1:40 | Aucune alerte retenue. |
| [44 · La rue du moulin](http://127.0.0.1:4173/atlas.html?level=44) | — | 10 | 1:40 | Aucune alerte retenue. |
| [45 · Le tour du village](http://127.0.0.1:4173/atlas.html?level=45) | P2 | 11 | 1:50 | 1 · Village · P2 · 20 refus anti-impasse possibles |

### Acte II

| Niveau | Priorité | Minimum | Sonnerie | Constats par étape |
|---|---|---:|---:|---|
| [46 · Le premier bus](http://127.0.0.1:4173/atlas.html?level=46) | P2 | 19 | 3:10 | 2 · Forêt · P2 · Premier bus sans consigne préalable au village. Les deux bulles arrivent en forêt, après le trajet. |
| [47 · Sous les racines](http://127.0.0.1:4173/atlas.html?level=47) | — | 10 | 1:40 | Aucune alerte retenue. |
| [48 · La ligne du matin](http://127.0.0.1:4173/atlas.html?level=48) | — | 19 | 3:10 | Aucune alerte retenue. |
| [49 · Le bruit du givre](http://127.0.0.1:4173/atlas.html?level=49) | — | 10 | 1:40 | Aucune alerte retenue. |
| [50 · Le passage secret](http://127.0.0.1:4173/atlas.html?level=50) | — | 20 | 3:20 | Aucune alerte retenue. |
| [51 · À la lisière](http://127.0.0.1:4173/atlas.html?level=51) | — | 10 | 1:40 | Aucune alerte retenue. |
| [52 · Le chemin creux](http://127.0.0.1:4173/atlas.html?level=52) | — | 10 | 1:40 | Aucune alerte retenue. |
| [53 · Les bonnets rouges](http://127.0.0.1:4173/atlas.html?level=53) | — | 20 | 3:20 | Aucune alerte retenue. |
| [54 · Sur la piste](http://127.0.0.1:4173/atlas.html?level=54) | — | 10 | 1:40 | Aucune alerte retenue. |
| [55 · Un poids en place](http://127.0.0.1:4173/atlas.html?level=55) | — | 20 | 3:20 | Aucune alerte retenue. |
| [56 · Entre deux pins](http://127.0.0.1:4173/atlas.html?level=56) | — | 10 | 1:40 | Aucune alerte retenue. |
| [57 · Le sentier caché](http://127.0.0.1:4173/atlas.html?level=57) | P2 | 11 | 1:50 | 1 · Village · P2 · 28 refus anti-impasse possibles |
| [58 · Sous la neige](http://127.0.0.1:4173/atlas.html?level=58) | — | 21 | 3:30 | Aucune alerte retenue. |
| [59 · L’autre versant](http://127.0.0.1:4173/atlas.html?level=59) | — | 10 | 1:40 | Aucune alerte retenue. |
| [60 · À angle droit](http://127.0.0.1:4173/atlas.html?level=60) | P1 | 10 | 1:40 | 1 · Forêt · P1 · Le seul contact optimal avec le tronc finit sur place, contre le bord. La leçon promet un virage. |
| [61 · Le tronc couché](http://127.0.0.1:4173/atlas.html?level=61) | P2 | 21 | 3:30 | 1 · Village · P2 · 12 refus anti-impasse possibles |
| [62 · Le retour du soleil](http://127.0.0.1:4173/atlas.html?level=62) | — | 11 | 1:50 | Aucune alerte retenue. |
| [63 · Un chemin de traverse](http://127.0.0.1:4173/atlas.html?level=63) | — | 21 | 3:30 | Aucune alerte retenue. |
| [64 · Aux aurores](http://127.0.0.1:4173/atlas.html?level=64) | — | 11 | 1:50 | Aucune alerte retenue. |
| [65 · Un croissant chaud](http://127.0.0.1:4173/atlas.html?level=65) | P1 | 20 | 3:20 | 1 · Village · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>1 · Village · P2 · Première boulangerie. La bulle décrit le trajet sans expliquer pourquoi Mika a besoin du croissant.<br>1 · Boulangerie · P3 · Même suite optimale que dans la pièce du N98 |
| [66 · À la volée](http://127.0.0.1:4173/atlas.html?level=66) | — | 22 | 3:40 | Aucune alerte retenue. |
| [67 · Le sentier des lutins](http://127.0.0.1:4173/atlas.html?level=67) | — | 22 | 3:40 | Aucune alerte retenue. |
| [68 · La pente douce](http://127.0.0.1:4173/atlas.html?level=68) | — | 11 | 1:50 | Aucune alerte retenue. |
| [69 · Sur les traces](http://127.0.0.1:4173/atlas.html?level=69) | P2 | 22 | 3:40 | 1 · Village · P2 · 2 refus anti-impasse possibles |
| [70 · Boïng !](http://127.0.0.1:4173/atlas.html?level=70) | — | 11 | 1:50 | Aucune alerte retenue. |
| [71 · Sous le grand chêne](http://127.0.0.1:4173/atlas.html?level=71) | P1 | 22 | 3:40 | 2 · Forêt · P1 · Rebond invisible |
| [72 · D’un bond](http://127.0.0.1:4173/atlas.html?level=72) | P1 | 22 | 3:40 | 2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables |
| [73 · La boucle du matin](http://127.0.0.1:4173/atlas.html?level=73) | P1 | 11 | 1:50 | 1 · Forêt · P1 · Rebond invisible |
| [74 · La piste aux étoiles](http://127.0.0.1:4173/atlas.html?level=74) | P2 | 23 | 3:50 | 2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables |
| [75 · Le tourniquet](http://127.0.0.1:4173/atlas.html?level=75) | P2 | 11 | 1:50 | 1 · Village · P2 · 2 refus anti-impasse possibles |
| [76 · Le bon axe](http://127.0.0.1:4173/atlas.html?level=76) | P1 | 23 | 3:50 | 2 · Forêt · P1 · Rebond invisible |
| [77 · Du pain pour demain](http://127.0.0.1:4173/atlas.html?level=77) | P1 | 32 | 5:20 | 1 · Village · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>1 · Village · P2 · 2 refus anti-impasse possibles<br>1 · Boulangerie · P3 · Même suite optimale que dans la pièce du N144 |
| [78 · De fil en aiguille](http://127.0.0.1:4173/atlas.html?level=78) | P1 | 12 | 2:00 | 1 · Forêt · P1 · Rebond invisible |
| [79 · Une trouée de ciel](http://127.0.0.1:4173/atlas.html?level=79) | — | 24 | 4:00 | Aucune alerte retenue. |
| [80 · Deux petites courses](http://127.0.0.1:4173/atlas.html?level=80) | P1 | 22 | 3:40 | 1 · Village · P1 · Tasse et croissant à ramasser dehors. Première tasse 18 niveaux avant la leçon du café.<br>2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P1 · Trajet avec tronc effacé |
| [81 · La clairière](http://127.0.0.1:4173/atlas.html?level=81) | — | 12 | 2:00 | Aucune alerte retenue. |
| [82 · Le dernier virage](http://127.0.0.1:4173/atlas.html?level=82) | P1 | 24 | 4:00 | 2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables |
| [83 · Le chant du merle](http://127.0.0.1:4173/atlas.html?level=83) | P1 | 12 | 2:00 | 1 · Forêt · P1 · Rebond invisible |
| [84 · À travers bois](http://127.0.0.1:4173/atlas.html?level=84) | — | 22 | 3:40 | Aucune alerte retenue. |
| [85 · La grande traversée](http://127.0.0.1:4173/atlas.html?level=85) | P1 | 26 | 4:20 | 2 · Forêt · P1 · Rebond invisible |

### Acte III

| Niveau | Priorité | Minimum | Sonnerie | Constats par étape |
|---|---|---:|---:|---|
| [86 · Sur le radeau](http://127.0.0.1:4173/atlas.html?level=86) | P1 | 23 | 3:50 | 1 · Forêt · P1 · Rebond invisible<br>2 · Rivière · P2 · Première rivière. La bulle passe directement au radeau, sans annoncer la nouvelle région. |
| [87 · Au ras de l’eau](http://127.0.0.1:4173/atlas.html?level=87) | — | 24 | 4:00 | Aucune alerte retenue. |
| [88 · Une bonne odeur](http://127.0.0.1:4173/atlas.html?level=88) | P1 | 33 | 5:30 | 1 · Village · P1 · Entrée dépassée de 2 cases sur le trajet optimal<br>2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P1 · Trajet avec tronc effacé |
| [89 · L’autre rive](http://127.0.0.1:4173/atlas.html?level=89) | — | 12 | 2:00 | Aucune alerte retenue. |
| [90 · À contre-courant](http://127.0.0.1:4173/atlas.html?level=90) | P2 | 24 | 4:00 | 1 · Village · P2 · 14 refus anti-impasse possibles |
| [91 · Le matin bleu](http://127.0.0.1:4173/atlas.html?level=91) | P1 | 24 | 4:00 | 1 · Forêt · P1 · Rebond invisible |
| [92 · Un détour au sec](http://127.0.0.1:4173/atlas.html?level=92) | — | 25 | 4:10 | Aucune alerte retenue. |
| [93 · Le sous-bois](http://127.0.0.1:4173/atlas.html?level=93) | P1 | 25 | 4:10 | 1 · Forêt · P1 · Rebond invisible |
| [94 · Les fils d’argent](http://127.0.0.1:4173/atlas.html?level=94) | P2 | 12 | 2:00 | 1 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables |
| [95 · Un tout petit pas](http://127.0.0.1:4173/atlas.html?level=95) | — | 25 | 4:10 | Aucune alerte retenue. |
| [96 · Vers le large](http://127.0.0.1:4173/atlas.html?level=96) | P1 | 24 | 4:00 | 1 · Forêt · P1 · Rebond invisible |
| [97 · La brume se lève](http://127.0.0.1:4173/atlas.html?level=97) | — | 25 | 4:10 | Aucune alerte retenue. |
| [98 · Chocolat ou café ?](http://127.0.0.1:4173/atlas.html?level=98) | P1 | 32 | 5:20 | 1 · Village · P1 · Entrée dépassée de 3 cases sur le trajet optimal<br>1 · Village · P2 · Première entrée au café. La tasse est déjà apparue au N80. Aucune motivation donnée.<br>1 · Café · P3 · Même suite optimale que dans la pièce du N65 |
| [99 · Sous le pont](http://127.0.0.1:4173/atlas.html?level=99) | — | 12 | 2:00 | Aucune alerte retenue. |
| [100 · Cent matins](http://127.0.0.1:4173/atlas.html?level=100) | P1 | 34 | 5:40 | 1 · Village · P1 · Entrée dépassée de 6 cases sur le trajet optimal<br>2 · Forêt · P1 · Rebond invisible<br>1 · Village · P2 · Deux refus verticaux dès le départ et après →→←. Seule la droite reste possible.<br>1 · Village · P2 · 24 refus anti-impasse possibles<br>2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>1 · Village · P3 · Hausse du minimum de 12 à 34 |
| [101 · L’appel de la rive](http://127.0.0.1:4173/atlas.html?level=101) | P1 | 26 | 4:20 | 1 · Forêt · P1 · Rebond invisible |
| [102 · Trois étapes](http://127.0.0.1:4173/atlas.html?level=102) | P1 | 38 | 6:20 | 2 · Forêt · P1 · Trajet avec tronc effacé |
| [103 · Le long méandre](http://127.0.0.1:4173/atlas.html?level=103) | P1 | 39 | 6:30 | 2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables |
| [104 · Au bord du quai](http://127.0.0.1:4173/atlas.html?level=104) | — | 26 | 4:20 | Aucune alerte retenue. |
| [105 · La petite île](http://127.0.0.1:4173/atlas.html?level=105) | P1 | 39 | 6:30 | 2 · Forêt · P1 · Rebond invisible |
| [106 · La glace dérive](http://127.0.0.1:4173/atlas.html?level=106) | — | 25 | 4:10 | Aucune alerte retenue. |
| [107 · Une tasse bien chaude](http://127.0.0.1:4173/atlas.html?level=107) | — | 23 | 3:50 | Aucune alerte retenue. |
| [108 · La courbe du fleuve](http://127.0.0.1:4173/atlas.html?level=108) | P1 | 37 | 6:10 | 2 · Forêt · P1 · Rebond invisible |
| [109 · À la bonne heure](http://127.0.0.1:4173/atlas.html?level=109) | — | 26 | 4:20 | Aucune alerte retenue. |
| [110 · Dans le bon ordre](http://127.0.0.1:4173/atlas.html?level=110) | P1 | 39 | 6:30 | 1 · Village · P1 · Tasse, croissant et mamie dehors. La séquence obligatoire introduit mamie 24 niveaux avant sa maison.<br>2 · Forêt · P1 · Rebond invisible |
| [111 · La fournée du jour](http://127.0.0.1:4173/atlas.html?level=111) | P1 | 35 | 5:50 | 1 · Village · P1 · Entrée dépassée de 6 cases sur le trajet optimal |
| [112 · Le bout du monde](http://127.0.0.1:4173/atlas.html?level=112) | — | 27 | 4:30 | Aucune alerte retenue. |
| [113 · Deux rives, un chemin](http://127.0.0.1:4173/atlas.html?level=113) | P1 | 41 | 6:50 | 2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P1 · Trajet avec tronc effacé |
| [114 · La clé du portail](http://127.0.0.1:4173/atlas.html?level=114) | P2 | 26 | 4:20 | 1 · Village · P2 · Clé obligatoire avant le bus, portail déjà ouvert en forêt et contournable en 14 coups.<br>2 · Forêt · P2 · Portail franchi au premier coup optimal, sans animation d’ouverture. |
| [115 · La ligne des pins](http://127.0.0.1:4173/atlas.html?level=115) | — | 14 | 2:20 | Aucune alerte retenue. |
| [116 · Un nuage de lait](http://127.0.0.1:4173/atlas.html?level=116) | P1 | 51 | 8:30 | 1 · Village · P1 · Entrée dépassée de 5 cases sur le trajet optimal<br>2 · Forêt · P1 · Rebond invisible<br>1 · Village · P3 · Hausse du minimum de 14 à 51 |
| [117 · Sous les branches](http://127.0.0.1:4173/atlas.html?level=117) | P1 | 28 | 4:40 | 1 · Forêt · P1 · Rebond invisible<br>1 · Forêt · P1 · Trajet avec tronc effacé |
| [118 · Une queue rousse](http://127.0.0.1:4173/atlas.html?level=118) | P2 | 39 | 6:30 | 2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>2 · Forêt · P2 · 13 refus anti-impasse possibles |
| [119 · Sur mes pas](http://127.0.0.1:4173/atlas.html?level=119) | P2 | 28 | 4:40 | 1 · Forêt · P2 · 37 refus anti-impasse possibles |
| [120 · La trace du renard](http://127.0.0.1:4173/atlas.html?level=120) | — | 26 | 4:20 | Aucune alerte retenue. |
| [121 · La rive change](http://127.0.0.1:4173/atlas.html?level=121) | P2 | 42 | 7:00 | 2 · Forêt · P2 · 2 refus anti-impasse possibles |
| [122 · Marée montante](http://127.0.0.1:4173/atlas.html?level=122) | P2 | 27 | 4:30 | 1 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication |
| [123 · Le fournil](http://127.0.0.1:4173/atlas.html?level=123) | P1 | 23 | 3:50 | 1 · Village · P1 · Entrée dépassée de 2 cases sur le trajet optimal |
| [124 · À emporter](http://127.0.0.1:4173/atlas.html?level=124) | P1 | 37 | 6:10 | 1 · Village · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>1 · Village · P2 · 58 refus anti-impasse possibles |
| [125 · Les grandes eaux](http://127.0.0.1:4173/atlas.html?level=125) | P1 | 45 | 7:30 | 2 · Forêt · P1 · Rebond invisible |

### Acte IV

| Niveau | Priorité | Minimum | Sonnerie | Constats par étape |
|---|---|---:|---:|---|
| [126 · Sens unique](http://127.0.0.1:4173/atlas.html?level=126) | P2 | 41 | 6:50 | 1 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>1 · Forêt · P2 · 1 refus anti-impasse possibles<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>3 · Ville · P2 · Première ville. La bulle explique les chevrons sans annoncer la ville. |
| [127 · Au pied des tours](http://127.0.0.1:4173/atlas.html?level=127) | — | 28 | 4:40 | Aucune alerte retenue. |
| [128 · Le boulevard](http://127.0.0.1:4173/atlas.html?level=128) | P1 | 28 | 4:40 | 1 · Forêt · P1 · Rebond invisible<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication |
| [129 · D’un trottoir à l’autre](http://127.0.0.1:4173/atlas.html?level=129) | P2 | 42 | 7:00 | 2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication |
| [130 · En centre-ville](http://127.0.0.1:4173/atlas.html?level=130) | P2 | 28 | 4:40 | 1 · Forêt · P2 · 25 refus anti-impasse possibles |
| [131 · L’avenue des écoles](http://127.0.0.1:4173/atlas.html?level=131) | P2 | 43 | 7:10 | 2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication |
| [132 · Le quartier neuf](http://127.0.0.1:4173/atlas.html?level=132) | P1 | 41 | 6:50 | 1 · Forêt · P1 · Rebond invisible<br>1 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>2 · Rivière · P2 · 24 refus anti-impasse possibles |
| [133 · Un arrêt de plus](http://127.0.0.1:4173/atlas.html?level=133) | — | 29 | 4:50 | Aucune alerte retenue. |
| [134 · Un bisou pour mamie](http://127.0.0.1:4173/atlas.html?level=134) | P1 | 51 | 8:30 | 1 · Forêt · P1 · Entrée dépassée sur un détour<br>1 · Forêt · P2 · Première maison de mamie. Le personnage était déjà un objectif au N110. Le motif de la visite manque. |
| [135 · La terrasse](http://127.0.0.1:4173/atlas.html?level=135) | P1 | 39 | 6:30 | 1 · Village · P1 · Entrée dépassée de 1 case sur le trajet optimal |
| [136 · Les petits pains](http://127.0.0.1:4173/atlas.html?level=136) | P1 | 23 | 3:50 | 1 · Village · P1 · Entrée dépassée de 5 cases sur le trajet optimal |
| [137 · Au feu vert](http://127.0.0.1:4173/atlas.html?level=137) | P1 | 42 | 7:00 | 1 · Forêt · P1 · Rebond invisible<br>3 · Ville · P2 · Première traversée au feu. Au rouge, même une approche de plusieurs cases est annulée. |
| [138 · Le flot des voitures](http://127.0.0.1:4173/atlas.html?level=138) | P2 | 29 | 4:50 | 1 · Village · P2 · 10 refus anti-impasse possibles<br>2 · Ville · P2 · Approche annulée au rouge |
| [139 · Un instant, Mika !](http://127.0.0.1:4173/atlas.html?level=139) | P2 | 44 | 7:20 | 1 · Forêt · P2 · 6 refus anti-impasse possibles<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>3 · Ville · P2 · Approche annulée au rouge |
| [140 · Le fauteuil rouge](http://127.0.0.1:4173/atlas.html?level=140) | P1 | 53 | 8:50 | 2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P1 · Entrée dépassée de 3 cases sur le trajet optimal<br>3 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>3 · Ville · P2 · Approche annulée au rouge |
| [141 · Les vases communicants](http://127.0.0.1:4173/atlas.html?level=141) | P2 | 29 | 4:50 | 2 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>2 · Ville · P2 · Approche annulée au rouge |
| [142 · Les reflets du ciel](http://127.0.0.1:4173/atlas.html?level=142) | P2 | 45 | 7:30 | 1 · Village · P2 · 4 refus anti-impasse possibles<br>2 · Forêt · P2 · 12 refus anti-impasse possibles<br>3 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>3 · Ville · P2 · Approche annulée au rouge |
| [143 · Le quai des brumes](http://127.0.0.1:4173/atlas.html?level=143) | P2 | 30 | 5:00 | 1 · Rivière · P2 · 19 refus anti-impasse possibles<br>2 · Ville · P2 · Approche annulée au rouge |
| [144 · Le café des amis](http://127.0.0.1:4173/atlas.html?level=144) | P1 | 51 | 8:30 | 1 · Village · P1 · Entrée dépassée de 5 cases sur le trajet optimal<br>2 · Forêt · P1 · Rebond invisible<br>3 · Ville · P2 · Approche annulée au rouge<br>1 · Café · P3 · Même suite optimale que dans la pièce du N77 |
| [145 · Le goûter de mamie](http://127.0.0.1:4173/atlas.html?level=145) | P2 | 54 | 9:00 | 1 · Forêt · P2 · 42 refus anti-impasse possibles<br>3 · Ville · P2 · Approche annulée au rouge |
| [146 · L’écluse lointaine](http://127.0.0.1:4173/atlas.html?level=146) | P1 | 30 | 5:00 | 1 · Forêt · P1 · Rebond invisible<br>1 · Forêt · P2 · La commande agit avant que les bassins soient visibles. Le changement est appliqué au chargement.<br>2 · Rivière · P2 · Bassins initialisés au niveau intermédiaire. Seul un badge rappelle la commande. |
| [147 · Une baguette, vite !](http://127.0.0.1:4173/atlas.html?level=147) | P2 | 55 | 9:10 | 1 · Village · P2 · 216 refus anti-impasse possibles<br>3 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>3 · Ville · P2 · Approche annulée au rouge<br>1 · Village · P3 · Le titre annonce une baguette. La mission et le pictogramme demandent un croissant. |
| [148 · Le tram du matin](http://127.0.0.1:4173/atlas.html?level=148) | P2 | 30 | 5:00 | 1 · Forêt · P2 · 15 refus anti-impasse possibles<br>2 · Ville · P2 · Approche annulée au rouge |
| [149 · Par les quais](http://127.0.0.1:4173/atlas.html?level=149) | — | 16 | 2:40 | Aucune alerte retenue. |
| [150 · Un livre à rendre](http://127.0.0.1:4173/atlas.html?level=150) | P1 | 54 | 9:00 | 2 · Forêt · P1 · Rebond invisible<br>3 · Ville · P1 · Entrée dépassée de 3 cases sur le trajet optimal<br>3 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>3 · Ville · P2 · Approche annulée au rouge<br>1 · Village · P3 · Hausse du minimum de 16 à 54<br>3 · Ville · P3 · La première bibliothèque annonce le retour du livre sans mentionner le trajet de retour à la porte. |
| [151 · Le grand carrefour](http://127.0.0.1:4173/atlas.html?level=151) | P2 | 32 | 5:20 | 1 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>1 · Rivière · P2 · 216 refus anti-impasse possibles<br>2 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>2 · Ville · P2 · Approche annulée au rouge |
| [152 · Le jardin de mamie](http://127.0.0.1:4173/atlas.html?level=152) | P1 | 56 | 9:20 | 2 · Forêt · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>1 · Village · P2 · 8 refus anti-impasse possibles<br>2 · Forêt · P2 · 33 refus anti-impasse possibles<br>3 · Ville · P2 · Approche annulée au rouge |
| [153 · Une minute de pause](http://127.0.0.1:4173/atlas.html?level=153) | P2 | 57 | 9:30 | 3 · Ville · P2 · Approche annulée au rouge |
| [154 · Quatre horizons](http://127.0.0.1:4173/atlas.html?level=154) | P1 | 60 | 10:00 | 2 · Forêt · P1 · Rebond invisible<br>3 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>3 · Rivière · P2 · 86 refus anti-impasse possibles<br>4 · Ville · P2 · Approche annulée au rouge |
| [155 · Le chemin des écoliers](http://127.0.0.1:4173/atlas.html?level=155) | P2 | 63 | 10:30 | 2 · Forêt · P2 · 16 refus anti-impasse possibles<br>3 · Rivière · P2 · 6 refus anti-impasse possibles<br>4 · Ville · P3 · Feu au contact seulement |
| [156 · Entre les rayons](http://127.0.0.1:4173/atlas.html?level=156) | P1 | 54 | 9:00 | 1 · Forêt · P1 · Rebond invisible<br>3 · Ville · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>3 · Ville · P3 · Feu au contact seulement |
| [157 · Route barrée](http://127.0.0.1:4173/atlas.html?level=157) | P2 | 31 | 5:10 | 2 · Ville · P2 · Approche annulée au rouge |
| [158 · La boîte à biscuits](http://127.0.0.1:4173/atlas.html?level=158) | P2 | 60 | 10:00 | 3 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>3 · Ville · P2 · Approche annulée au rouge |
| [159 · Le pain doré](http://127.0.0.1:4173/atlas.html?level=159) | P1 | 41 | 6:50 | 1 · Village · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>2 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>2 · Ville · P2 · Approche annulée au rouge |
| [160 · En pleine lumière](http://127.0.0.1:4173/atlas.html?level=160) | P1 | 63 | 10:30 | 2 · Forêt · P1 · Rebond invisible<br>1 · Village · P2 · 16 refus anti-impasse possibles<br>4 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>4 · Ville · P2 · Approche annulée au rouge |
| [161 · La page cornée](http://127.0.0.1:4173/atlas.html?level=161) | P1 | 59 | 9:50 | 3 · Ville · P1 · Entrée dépassée de 6 cases sur le trajet optimal<br>1 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>1 · Forêt · P2 · 16 refus anti-impasse possibles<br>3 · Ville · P2 · Approche annulée au rouge |
| [162 · Deux lignes de bus](http://127.0.0.1:4173/atlas.html?level=162) | P1 | 32 | 5:20 | 2A · Forêt · P1 · Rebond invisible<br>2B · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>2B · Rivière · P2 · 60 refus anti-impasse possibles |
| [163 · Une écharpe oubliée](http://127.0.0.1:4173/atlas.html?level=163) | P1 | 75 | 12:30 | 2 · Forêt · P1 · Entrée dépassée de 2 cases sur le trajet optimal<br>1 · Village · P2 · 2 refus anti-impasse possibles<br>2 · Forêt · P2 · 43 refus anti-impasse possibles<br>3 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>4 · Ville · P2 · Approche annulée au rouge<br>1 · Village · P3 · Hausse du minimum de 32 à 75 |
| [164 · Le sucre en morceaux](http://127.0.0.1:4173/atlas.html?level=164) | P1 | 59 | 9:50 | 1 · Village · P1 · Entrée dépassée de 2 cases sur le trajet optimal<br>3 · Ville · P2 · Approche annulée au rouge |
| [165 · Des toits à la rivière](http://127.0.0.1:4173/atlas.html?level=165) | P1 | 68 | 11:20 | 2 · Forêt · P1 · Rebond invisible<br>1 · Village · P2 · 19 refus anti-impasse possibles<br>3 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>4 · Ville · P2 · Approche annulée au rouge |

### Acte V

| Niveau | Priorité | Minimum | Sonnerie | Constats par étape |
|---|---|---:|---:|---|
| [166 · Première récré](http://127.0.0.1:4173/atlas.html?level=166) | P2 | 69 | 11:30 | 2 · Forêt · P2 · 14 refus anti-impasse possibles<br>4 · Ville · P2 · Première classe. La leçon cible le cartable sur la glace, sans expliquer pourquoi il manque encore.<br>4 · Ville · P2 · Approche annulée au rouge |
| [167 · Des histoires plein la tête](http://127.0.0.1:4173/atlas.html?level=167) | P1 | 59 | 9:50 | 1 · Forêt · P1 · Rebond invisible<br>3 · Ville · P1 · Entrée dépassée de 7 cases sur le trajet optimal<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>3 · Ville · P2 · Approche annulée au rouge |
| [168 · Mon casier](http://127.0.0.1:4173/atlas.html?level=168) | P2 | 71 | 11:50 | 2 · Forêt · P2 · 16 refus anti-impasse possibles<br>4 · Ville · P2 · Cartable sur la glace<br>4 · Ville · P2 · Approche annulée au rouge |
| [169 · Comme deux gouttes d’eau](http://127.0.0.1:4173/atlas.html?level=169) | P1 | 48 | 8:00 | 1 · Forêt · P1 · Rebond invisible<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>2 · Rivière · P2 · 19 refus anti-impasse possibles |
| [170 · Un banc pour deux](http://127.0.0.1:4173/atlas.html?level=170) | P2 | 42 | 7:00 | 2 · Ville · P2 · Cartable sur la glace |
| [171 · Les moufles de mamie](http://127.0.0.1:4173/atlas.html?level=171) | P1 | 77 | 12:50 | 2 · Forêt · P1 · Entrée dépassée de 1 case sur le trajet optimal<br>1 · Village · P2 · 8 refus anti-impasse possibles<br>2 · Forêt · P2 · 10 refus anti-impasse possibles<br>3 · Rivière · P2 · 46 refus anti-impasse possibles |
| [172 · Dans le couloir](http://127.0.0.1:4173/atlas.html?level=172) | P1 | 59 | 9:50 | 1 · Forêt · P1 · Rebond invisible<br>2 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>3 · Ville · P2 · Cartable sur la glace |
| [173 · Le préau](http://127.0.0.1:4173/atlas.html?level=173) | P2 | 75 | 12:30 | 2 · Forêt · P2 · 6 refus anti-impasse possibles<br>3 · Rivière · P2 · 32 refus anti-impasse possibles<br>4 · Ville · P2 · Cartable sur la glace<br>4 · Ville · P2 · Approche annulée au rouge |
| [174 · La porte de côté](http://127.0.0.1:4173/atlas.html?level=174) | P1 | 79 | 13:10 | 1 · Village · P1 · La consigne de sortie intérieure pointe la rue extérieure. La glissade traverse déjà la sortie avant la visite.<br>2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>3 · Rivière · P2 · Arrivée sur marée montante refusée sans explication<br>3 · Rivière · P2 · 48 refus anti-impasse possibles |
| [175 · Le cahier bleu](http://127.0.0.1:4173/atlas.html?level=175) | P2 | 60 | 10:00 | 1 · Forêt · P2 · 28 refus anti-impasse possibles<br>3 · Ville · P2 · Cartable sur la glace<br>3 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>3 · Ville · P2 · Approche annulée au rouge |
| [176 · Encore un chapitre](http://127.0.0.1:4173/atlas.html?level=176) | P1 | 82 | 13:40 | 2 · Forêt · P1 · Rebond invisible<br>4 · Ville · P1 · Entrée dépassée de 2 cases sur le trajet optimal |
| [177 · La cour s’éveille](http://127.0.0.1:4173/atlas.html?level=177) | P2 | 61 | 10:10 | 1 · Forêt · P2 · 20 refus anti-impasse possibles<br>3 · Ville · P2 · Cartable sur la glace<br>3 · Ville · P2 · Approche annulée au rouge |
| [178 · Un dernier bisou](http://127.0.0.1:4173/atlas.html?level=178) | P1 | 47 | 7:50 | 2 · Forêt · P1 · Rebond invisible |
| [179 · Le petit déjeuner](http://127.0.0.1:4173/atlas.html?level=179) | P1 | 82 | 13:40 | 1 · Village · P1 · Entrée dépassée de 2 cases sur le trajet optimal<br>2 · Forêt · P2 · Tronc sans virage visible sur les trajets récupérables<br>2 · Forêt · P2 · 15 refus anti-impasse possibles |
| [180 · La dernière sonnerie](http://127.0.0.1:4173/atlas.html?level=180) | P1 | 80 | 13:20 | 2 · Forêt · P1 · Rebond invisible<br>2 · Forêt · P1 · Trajet avec tronc effacé<br>4 · Ville · P2 · Cartable sur la glace<br>4 · Ville · P2 · Arrivée sur le feu refusée même au vert<br>4 · Ville · P2 · Approche annulée au rouge |

<a id="grilles"></a>
## Détail des 389 grilles

Chaque lien démarre la grille dans le jeu local. Le numéro d’étape est suivi du lieu. Une pièce porte le numéro de son étape extérieure. Les lignes A et B du N162 sont alternatives.

**Lecture.** Min. est le nombre de coups de la grille seule. Dans « États », le premier nombre compte tous les états accessibles et le second ceux sans issue. « Refus » compte les commandes anti-impasse depuis des états récupérables. Les autres refus, par exemple une arrivée sur un feu, ne sont pas inclus.

**Reproduction.** Exécuter les flèches avant le point médian, puis tester celle après le point. Si le point est au début, tester dès le départ. La position indiquée précède la commande testée. Pour un refus anti-impasse, les flèches après « reste » sont les alternatives possibles. Les exemples privilégient des chemins courts. Le compteur du debug peut inclure les étapes précédentes.


### Grilles de l’acte I

| N° | Grille jouable | Min. | États / perdants | Refus | Observations et reproductions |
|---:|---|---:|---:|---:|---|
| 1 | [1 · Village](http://127.0.0.1:4173/?debug=1&board=classic-1) | 2 | 6 / 0 | 0 | Leçon · Voici Mika ! / Voici son école ! / À toi de jouer !<br>Cible 3 · écart toléré |
| 2 | [1 · Village](http://127.0.0.1:4173/?debug=2&board=classic-2) | 3 | 6 / 0 | 0 | Aucune alerte locale. |
| 3 | [1 · Village](http://127.0.0.1:4173/?debug=3&board=classic-3) | 3 | 11 / 0 | 0 | Aucune alerte locale. |
| 4 | [1 · Village](http://127.0.0.1:4173/?debug=4&board=classic-4) | 4 | 8 / 0 | 0 | Cible 3 · écart toléré |
| 5 | [1 · Village](http://127.0.0.1:4173/?debug=5&board=classic-5) | 4 | 12 / 0 | 0 | Cible 3 · écart toléré |
| 6 | [1 · Village](http://127.0.0.1:4173/?debug=6&board=morning-6-qgjjy6) | 4 | 23 / 0 | 0 | Leçon · Un tas de neige ! |
| 7 | [1 · Village](http://127.0.0.1:4173/?debug=7&board=morning-7-8pcwgn) | 4 | 11 / 0 | 0 | Aucune alerte locale. |
| 8 | [1 · Village](http://127.0.0.1:4173/?debug=8&board=morning-8-12rx2hh) | 4 | 13 / 0 | 0 | Aucune alerte locale. |
| 9 | [1 · Village](http://127.0.0.1:4173/?debug=9&board=morning-9-t3j) | 4 | 17 / 0 | 0 | Aucune alerte locale. |
| 10 | [1 · Village](http://127.0.0.1:4173/?debug=10&board=morning-10-7jlm7x) | 4 | 9 / 0 | 0 | Aucune alerte locale. |
| 11 | [1 · Village](http://127.0.0.1:4173/?debug=11&board=morning-11-oj2wum) | 4 | 31 / 0 | 0 | Leçon · Un interrupteur ! / La grille |
| 12 | [1 · Village](http://127.0.0.1:4173/?debug=12&board=morning-12-1cmnex9) | 4 | 12 / 0 | 0 | Aucune alerte locale. |
| 13 | [1 · Village](http://127.0.0.1:4173/?debug=13&board=morning-13-8p04xx) | 5 | 21 / 0 | 0 | Aucune alerte locale. |
| 14 | [1 · Village](http://127.0.0.1:4173/?debug=14&board=morning-14-18fvnqb) | 5 | 16 / 0 | 0 | Aucune alerte locale. |
| 15 | [1 · Village](http://127.0.0.1:4173/?debug=15&board=morning-15-168o8v2) | 5 | 13 / 0 | 0 | Aucune alerte locale. |
| 16 | [1 · Village](http://127.0.0.1:4173/?debug=16&board=morning-16-18mupfl) | 5 | 14 / 0 | 0 | Aucune alerte locale. |
| 17 | [1 · Village](http://127.0.0.1:4173/?debug=17&board=morning-17-1ecj860) | 5 | 49 / 0 | 0 | Leçon · Deux circuits |
| 18 | [1 · Village](http://127.0.0.1:4173/?debug=18&board=morning-18-k4dg63) | 6 | 36 / 0 | 0 | Aucune alerte locale. |
| 19 | [1 · Village](http://127.0.0.1:4173/?debug=19&board=morning-19-uw3zfd) | 6 | 32 / 0 | 0 | Aucune alerte locale. |
| 20 | [1 · Village](http://127.0.0.1:4173/?debug=20&board=morning-20-10oy59x) | 6 | 18 / 0 | 0 | Aucune alerte locale. |
| 21 | [1 · Village](http://127.0.0.1:4173/?debug=21&board=morning-21-13uvwu3) | 6 | 21 / 0 | 0 | Aucune alerte locale. |
| 22 | [1 · Village](http://127.0.0.1:4173/?debug=22&board=morning-22-451l59) | 6 | 29 / 0 | 0 | Aucune alerte locale. |
| 23 | [1 · Village](http://127.0.0.1:4173/?debug=23&board=morning-23-45q832) | 6 | 22 / 0 | 0 | Aucune alerte locale. |
| 24 | [1 · Village](http://127.0.0.1:4173/?debug=24&board=morning-24-10cju2m) | 6 | 38 / 0 | 0 | Leçon · Une seule fois |
| 25 | [1 · Village](http://127.0.0.1:4173/?debug=25&board=morning-25-1j3zn6e) | 7 | 28 / 0 | 0 | Aucune alerte locale. |
| 26 | [1 · Village](http://127.0.0.1:4173/?debug=26&board=morning-26-otfhuk) | 7 | 43 / 0 | 0 | Aucune alerte locale. |
| 27 | [1 · Village](http://127.0.0.1:4173/?debug=27&board=morning-27-1ubxpvs) | 7 | 35 / 0 | 0 | Aucune alerte locale. |
| 28 | [1 · Village](http://127.0.0.1:4173/?debug=28&board=morning-28-1vx056q) | 7 | 18 / 0 | 0 | Aucune alerte locale. |
| 29 | [1 · Village](http://127.0.0.1:4173/?debug=29&board=morning-29-1opfmnq) | 7 | 33 / 0 | 0 | Aucune alerte locale. |
| 30 | [1 · Village](http://127.0.0.1:4173/?debug=30&board=morning-30-8v1j74) | 7 | 84 / 0 | 0 | Leçon · Mon cartable !<br>Cartable extérieur |
| 31 | [1 · Village](http://127.0.0.1:4173/?debug=31&board=morning-31-1cdz3b3) | 8 | 27 / 0 | 0 | Aucune alerte locale. |
| 32 | [1 · Village](http://127.0.0.1:4173/?debug=32&board=morning-32-1159mab) | 8 | 71 / 0 | 0 | Aucune alerte locale. |
| 33 | [1 · Village](http://127.0.0.1:4173/?debug=33&board=morning-33-4qx841) | 8 | 40 / 0 | 0 | Aucune alerte locale. |
| 34 | [1 · Village](http://127.0.0.1:4173/?debug=34&board=morning-34-jm91od) | 8 | 92 / 0 | 0 | Aucune alerte locale. |
| 35 | [1 · Village](http://127.0.0.1:4173/?debug=35&board=morning-35-xax93w) | 8 | 41 / 0 | 0 | Aucune alerte locale. |
| 36 | [1 · Village](http://127.0.0.1:4173/?debug=36&board=morning-36-mtps02) | 8 | 24 / 0 | 0 | Leçon · Un coup de pouce |
| 37 | [1 · Village](http://127.0.0.1:4173/?debug=37&board=morning-37-mqj0ig) | 9 | 90 / 0 | 0 | Aucune alerte locale. |
| 38 | [1 · Village](http://127.0.0.1:4173/?debug=38&board=morning-38-ztjjlg) | 9 | 114 / 0 | 0 | Aucune alerte locale. |
| 39 | [1 · Village](http://127.0.0.1:4173/?debug=39&board=morning-39-1esir04) | 9 | 206 / 0 | 0 | Aucune alerte locale. |
| 40 | [1 · Village](http://127.0.0.1:4173/?debug=40&board=morning-40-1hppnyo) | 9 | 49 / 0 | 0 | Aucune alerte locale. |
| 41 | [1 · Village](http://127.0.0.1:4173/?debug=41&board=morning-41-dup2vn) | 9 | 275 / 0 | 0 | Poussée `·↓` en (6,5) |
| 42 | [1 · Village](http://127.0.0.1:4173/?debug=42&board=morning-42-25wwqs) | 10 | 269 / 0 | 0 | Aucune alerte locale. |
| 43 | [1 · Village](http://127.0.0.1:4173/?debug=43&board=morning-43-o424bi) | 10 | 273 / 0 | 0 | Aucune alerte locale. |
| 44 | [1 · Village](http://127.0.0.1:4173/?debug=44&board=morning-44-11jhrcf) | 10 | 565 / 0 | 0 | Aucune alerte locale. |
| 45 | [1 · Village](http://127.0.0.1:4173/?debug=45&board=morning-45-141rimu) | 11 | 279 / 69 | 20 | Impasse `↑·→` en (2,1), reste ↓ |

### Grilles de l’acte II

| N° | Grille jouable | Min. | États / perdants | Refus | Observations et reproductions |
|---:|---|---:|---:|---:|---|
| 46 | [1 · Village](http://127.0.0.1:4173/?debug=46&board=morning-46-eyt7d1) | 10 | 43 / 0 | 0 | Aucune alerte locale. |
| 46 | [2 · Forêt](http://127.0.0.1:4173/?debug=46&board=morning-46-eyt7d1-1) | 9 | 28 / 0 | 0 | Leçon · Bienvenue en forêt ! / Sous les pins |
| 47 | [1 · Forêt](http://127.0.0.1:4173/?debug=47&board=morning-47-h2xriz) | 10 | 24 / 0 | 0 | Aucune alerte locale. |
| 48 | [1 · Village](http://127.0.0.1:4173/?debug=48&board=morning-48-gq1yw0) | 10 | 462 / 0 | 0 | Aucune alerte locale. |
| 48 | [2 · Forêt](http://127.0.0.1:4173/?debug=48&board=morning-48-gq1yw0-1) | 9 | 28 / 0 | 0 | Aucune alerte locale. |
| 49 | [1 · Forêt](http://127.0.0.1:4173/?debug=49&board=morning-49-uhu36z) | 10 | 21 / 0 | 0 | Aucune alerte locale. |
| 50 | [1 · Village](http://127.0.0.1:4173/?debug=50&board=morning-50-1pa75gw) | 10 | 325 / 0 | 0 | Aucune alerte locale. |
| 50 | [2 · Forêt](http://127.0.0.1:4173/?debug=50&board=morning-50-1pa75gw-1) | 10 | 30 / 0 | 0 | Aucune alerte locale. |
| 51 | [1 · Forêt](http://127.0.0.1:4173/?debug=51&board=morning-51-12y89ho) | 10 | 25 / 0 | 0 | Aucune alerte locale. |
| 52 | [1 · Village](http://127.0.0.1:4173/?debug=52&board=morning-52-1igdfeo) | 10 | 1832 / 0 | 0 | Aucune alerte locale. |
| 53 | [1 · Village](http://127.0.0.1:4173/?debug=53&board=morning-53-178tzlc) | 10 | 115 / 0 | 0 | Aucune alerte locale. |
| 53 | [2 · Forêt](http://127.0.0.1:4173/?debug=53&board=morning-53-178tzlc-1) | 10 | 21 / 0 | 0 | Aucune alerte locale. |
| 54 | [1 · Forêt](http://127.0.0.1:4173/?debug=54&board=morning-54-meggdg) | 10 | 21 / 0 | 0 | Aucune alerte locale. |
| 55 | [1 · Village](http://127.0.0.1:4173/?debug=55&board=morning-55-en2c6f) | 10 | 65 / 0 | 0 | Leçon · Garde la porte ouverte |
| 55 | [2 · Forêt](http://127.0.0.1:4173/?debug=55&board=morning-55-en2c6f-1) | 10 | 28 / 0 | 0 | Aucune alerte locale. |
| 56 | [1 · Forêt](http://127.0.0.1:4173/?debug=56&board=morning-56-149wol3) | 10 | 31 / 0 | 0 | Aucune alerte locale. |
| 57 | [1 · Village](http://127.0.0.1:4173/?debug=57&board=morning-57-15eb0fs) | 11 | 599 / 200 | 28 | Impasse `→↓←↑←↓←←↓←·↑` en (1,9), reste → |
| 58 | [1 · Village](http://127.0.0.1:4173/?debug=58&board=morning-58-7wysqj) | 11 | 151 / 0 | 0 | Aucune alerte locale. |
| 58 | [2 · Forêt](http://127.0.0.1:4173/?debug=58&board=morning-58-7wysqj-1) | 10 | 30 / 0 | 0 | Aucune alerte locale. |
| 59 | [1 · Forêt](http://127.0.0.1:4173/?debug=59&board=morning-59-19if81t) | 10 | 30 / 0 | 0 | Aucune alerte locale. |
| 60 | [1 · Forêt](http://127.0.0.1:4173/?debug=60&board=morning-60-1ihlypa) | 10 | 19 / 0 | 0 | Leçon · Le tronc incliné<br>Virage visible `→↓←↓→↑←↓↓·↑` en (1,8) |
| 61 | [1 · Village](http://127.0.0.1:4173/?debug=61&board=morning-61-1bapf3j) | 11 | 239 / 16 | 12 | Impasse `←↑·↑` en (1,6), reste → |
| 61 | [2 · Forêt](http://127.0.0.1:4173/?debug=61&board=morning-61-1bapf3j-1) | 10 | 25 / 0 | 0 | Aucune alerte locale. |
| 62 | [1 · Forêt](http://127.0.0.1:4173/?debug=62&board=morning-62-1rhjh19) | 11 | 21 / 0 | 0 | Aucune alerte locale. |
| 63 | [1 · Village](http://127.0.0.1:4173/?debug=63&board=morning-63-1y76m3f) | 10 | 111 / 0 | 0 | Cible 11 · écart toléré |
| 63 | [2 · Forêt](http://127.0.0.1:4173/?debug=63&board=morning-63-1y76m3f-1) | 11 | 28 / 0 | 0 | Aucune alerte locale. |
| 64 | [1 · Forêt](http://127.0.0.1:4173/?debug=64&board=morning-64-3ejgh8) | 11 | 19 / 0 | 0 | Aucune alerte locale. |
| 65 | [1 · Village](http://127.0.0.1:4173/?debug=65&board=morning-65-uel2g1) | 12 | 1634 / 0 | 0 | Leçon · La boulangerie<br>Boulangerie au coup 9 · (7,4) → (8,4)<br>Entrée franchie `↑←↓→→↑←↓·→` en (6,4) · 7,4→8,4<br>Cible 11 · écart toléré |
| 65 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=65&board=morning-65-uel2g1-inside) | 8 | 30 / 0 | 0 | Retour par la porte initiale |
| 66 | [1 · Village](http://127.0.0.1:4173/?debug=66&board=morning-66-xgg3i9) | 11 | 618 / 0 | 0 | Aucune alerte locale. |
| 66 | [2 · Forêt](http://127.0.0.1:4173/?debug=66&board=morning-66-xgg3i9-1) | 11 | 26 / 0 | 0 | Aucune alerte locale. |
| 67 | [1 · Village](http://127.0.0.1:4173/?debug=67&board=morning-67-1g17imr) | 11 | 56 / 0 | 0 | Aucune alerte locale. |
| 67 | [2 · Forêt](http://127.0.0.1:4173/?debug=67&board=morning-67-1g17imr-1) | 11 | 20 / 0 | 0 | Aucune alerte locale. |
| 68 | [1 · Forêt](http://127.0.0.1:4173/?debug=68&board=morning-68-1g2ewt8) | 11 | 29 / 0 | 0 | Aucune alerte locale. |
| 69 | [1 · Village](http://127.0.0.1:4173/?debug=69&board=morning-69-rt4jwm) | 11 | 155 / 2 | 2 | Impasse `←↓↓→↑←↑↑→↓·↑` en (9,6), reste ← |
| 69 | [2 · Forêt](http://127.0.0.1:4173/?debug=69&board=morning-69-rt4jwm-1) | 11 | 22 / 0 | 0 | Aucune alerte locale. |
| 70 | [1 · Forêt](http://127.0.0.1:4173/?debug=70&board=morning-70-f3xmdz) | 11 | 21 / 0 | 0 | Leçon · Boïng ! |
| 71 | [1 · Village](http://127.0.0.1:4173/?debug=71&board=morning-71-1nzsckk) | 11 | 784 / 0 | 0 | Aucune alerte locale. |
| 71 | [2 · Forêt](http://127.0.0.1:4173/?debug=71&board=morning-71-1nzsckk-1) | 11 | 30 / 0 | 0 | Rebond effacé `←←↓→·→` en (2,3) |
| 72 | [1 · Village](http://127.0.0.1:4173/?debug=72&board=morning-72-114631y) | 11 | 70 / 0 | 0 | Aucune alerte locale. |
| 72 | [2 · Forêt](http://127.0.0.1:4173/?debug=72&board=morning-72-114631y-1) | 11 | 23 / 0 | 0 | Rebond effacé `↑←↓→·↓` en (5,5)<br>Tronc sans virage visible `↑←·↑` en (1,4) |
| 73 | [1 · Forêt](http://127.0.0.1:4173/?debug=73&board=morning-73-1khlwxa) | 11 | 28 / 0 | 0 | Rebond effacé `↓←←·←` en (4,5) |
| 74 | [1 · Village](http://127.0.0.1:4173/?debug=74&board=morning-74-3xe010) | 12 | 82 / 0 | 0 | Aucune alerte locale. |
| 74 | [2 · Forêt](http://127.0.0.1:4173/?debug=74&board=morning-74-3xe010-1) | 11 | 20 / 0 | 0 | Tronc sans virage visible `↑→↑←↑←↑→→·↓` en (3,1) |
| 75 | [1 · Village](http://127.0.0.1:4173/?debug=75&board=morning-75-1ffsbg1) | 11 | 68 / 9 | 2 | Leçon · Le portillon<br>Impasse `·→` en (5,4), reste ↑ |
| 76 | [1 · Village](http://127.0.0.1:4173/?debug=76&board=morning-76-5itgts) | 12 | 1004 / 0 | 0 | Aucune alerte locale. |
| 76 | [2 · Forêt](http://127.0.0.1:4173/?debug=76&board=morning-76-5itgts-1) | 11 | 30 / 0 | 0 | Rebond effacé `→↑·←` en (8,1) |
| 77 | [1 · Village](http://127.0.0.1:4173/?debug=77&board=morning-77-1w678pu) | 12 | 261 / 3 | 2 | Boulangerie au coup 4 · (4,6) → (5,6)<br>Entrée franchie `↑→↓·→` en (3,6) · 4,6→5,6<br>Impasse `↑←↓→↓→→→↑→↓←↑←↓→↓←↑→↑→↓·→` en (6,3), reste ↑← |
| 77 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=77&board=morning-77-1w678pu-inside) | 9 | 20 / 0 | 0 | Retour par la porte initiale |
| 77 | [2 · Forêt](http://127.0.0.1:4173/?debug=77&board=morning-77-1w678pu-1) | 11 | 21 / 0 | 0 | Aucune alerte locale. |
| 78 | [1 · Forêt](http://127.0.0.1:4173/?debug=78&board=morning-78-1p7dhg2) | 12 | 24 / 0 | 0 | Rebond effacé `↑→↓↑→↑←↓→·→` en (3,2) |
| 79 | [1 · Village](http://127.0.0.1:4173/?debug=79&board=morning-79-zb9psu) | 12 | 246 / 0 | 0 | Aucune alerte locale. |
| 79 | [2 · Forêt](http://127.0.0.1:4173/?debug=79&board=morning-79-zb9psu-1) | 12 | 28 / 0 | 0 | Aucune alerte locale. |
| 80 | [1 · Village](http://127.0.0.1:4173/?debug=80&board=morning-80-z19tlc) | 11 | 588 / 0 | 0 | Leçon · La liste du matin<br>Deux objets dehors |
| 80 | [2 · Forêt](http://127.0.0.1:4173/?debug=80&board=morning-80-z19tlc-1) | 11 | 26 / 0 | 0 | Rebond effacé `←↑↓→·→` en (3,8)<br>Tronc, trajet effacé `←↑·↑` en (2,3) |
| 81 | [1 · Forêt](http://127.0.0.1:4173/?debug=81&board=morning-81-vanik9) | 12 | 31 / 0 | 0 | Aucune alerte locale. |
| 82 | [1 · Village](http://127.0.0.1:4173/?debug=82&board=morning-82-1qit25q) | 12 | 114 / 0 | 0 | Aucune alerte locale. |
| 82 | [2 · Forêt](http://127.0.0.1:4173/?debug=82&board=morning-82-1qit25q-1) | 12 | 22 / 0 | 0 | Rebond effacé `→↓↓·←` en (3,7)<br>Tronc sans virage visible `→·↓` en (8,1) |
| 83 | [1 · Forêt](http://127.0.0.1:4173/?debug=83&board=morning-83-vzw2c1) | 12 | 23 / 0 | 0 | Rebond effacé `↑→↓←↑→·↓` en (3,7) |
| 84 | [1 · Village](http://127.0.0.1:4173/?debug=84&board=morning-84-14ap1dc) | 11 | 88 / 0 | 0 | Aucune alerte locale. |
| 84 | [2 · Forêt](http://127.0.0.1:4173/?debug=84&board=morning-84-14ap1dc-1) | 11 | 22 / 0 | 0 | Aucune alerte locale. |
| 85 | [1 · Village](http://127.0.0.1:4173/?debug=85&board=morning-85-1dsok3c) | 13 | 128 / 0 | 0 | Aucune alerte locale. |
| 85 | [2 · Forêt](http://127.0.0.1:4173/?debug=85&board=morning-85-1dsok3c-1) | 13 | 27 / 0 | 0 | Rebond effacé `→↓←↓←←↑→·→` en (7,6) |

### Grilles de l’acte III

| N° | Grille jouable | Min. | États / perdants | Refus | Observations et reproductions |
|---:|---|---:|---:|---:|---|
| 86 | [1 · Forêt](http://127.0.0.1:4173/?debug=86&board=morning-86-127g8rk) | 12 | 23 / 0 | 0 | Rebond effacé `←↑→↑←↑·↑` en (8,4) |
| 86 | [2 · Rivière](http://127.0.0.1:4173/?debug=86&board=morning-86-127g8rk-1) | 11 | 31 / 0 | 0 | Leçon · Sur le radeau |
| 87 | [1 · Village](http://127.0.0.1:4173/?debug=87&board=morning-87-h95lys) | 12 | 84 / 0 | 0 | Aucune alerte locale. |
| 87 | [2 · Rivière](http://127.0.0.1:4173/?debug=87&board=morning-87-h95lys-1) | 12 | 50 / 0 | 0 | Aucune alerte locale. |
| 88 | [1 · Village](http://127.0.0.1:4173/?debug=88&board=morning-88-1n0hca7) | 12 | 152 / 0 | 0 | Boulangerie au coup 7 · (6,3) → (6,1)<br>Entrée franchie `→↑↑←↓→·↑` en (6,7) · 6,3→6,1 |
| 88 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=88&board=morning-88-1n0hca7-inside) | 9 | 26 / 0 | 0 | Retour par la porte initiale |
| 88 | [2 · Forêt](http://127.0.0.1:4173/?debug=88&board=morning-88-1n0hca7-1) | 12 | 22 / 0 | 0 | Rebond effacé `←↑←↓·→` en (1,3)<br>Tronc, trajet effacé `←↑←↓·→` en (1,3) |
| 89 | [1 · Rivière](http://127.0.0.1:4173/?debug=89&board=morning-89-1d8wkt3) | 12 | 33 / 0 | 0 | Aucune alerte locale. |
| 90 | [1 · Village](http://127.0.0.1:4173/?debug=90&board=morning-90-bkyky4) | 12 | 376 / 149 | 14 | Impasse `↓→↑→↑←↓↓·↓` en (2,5), reste ↑→← |
| 90 | [2 · Forêt](http://127.0.0.1:4173/?debug=90&board=morning-90-bkyky4-1) | 12 | 23 / 0 | 0 | Aucune alerte locale. |
| 91 | [1 · Forêt](http://127.0.0.1:4173/?debug=91&board=morning-91-13oh6b8) | 12 | 40 / 0 | 0 | Rebond effacé `→·←` en (9,3) |
| 91 | [2 · Rivière](http://127.0.0.1:4173/?debug=91&board=morning-91-13oh6b8-1) | 12 | 39 / 0 | 0 | Aucune alerte locale. |
| 92 | [1 · Village](http://127.0.0.1:4173/?debug=92&board=morning-92-x9or7f) | 13 | 90 / 0 | 0 | Aucune alerte locale. |
| 92 | [2 · Rivière](http://127.0.0.1:4173/?debug=92&board=morning-92-x9or7f-1) | 12 | 27 / 0 | 0 | Aucune alerte locale. |
| 93 | [1 · Forêt](http://127.0.0.1:4173/?debug=93&board=morning-93-19zgiaw) | 13 | 39 / 0 | 0 | Rebond effacé `↑→↑→·↓` en (3,1) |
| 93 | [2 · Rivière](http://127.0.0.1:4173/?debug=93&board=morning-93-19zgiaw-1) | 12 | 42 / 0 | 0 | Aucune alerte locale. |
| 94 | [1 · Forêt](http://127.0.0.1:4173/?debug=94&board=morning-94-ut95kw) | 12 | 33 / 0 | 0 | Leçon · Un fil à la patte<br>Tronc sans virage visible `↑→↑↓←↓←↓·←` en (4,6) |
| 95 | [1 · Village](http://127.0.0.1:4173/?debug=95&board=morning-95-182m5jz) | 13 | 401 / 0 | 0 | Aucune alerte locale. |
| 95 | [2 · Rivière](http://127.0.0.1:4173/?debug=95&board=morning-95-182m5jz-1) | 12 | 44 / 0 | 0 | Aucune alerte locale. |
| 96 | [1 · Forêt](http://127.0.0.1:4173/?debug=96&board=morning-96-plnawp) | 12 | 21 / 0 | 0 | Rebond effacé `←·↑` en (1,7) |
| 96 | [2 · Rivière](http://127.0.0.1:4173/?debug=96&board=morning-96-plnawp-1) | 12 | 36 / 0 | 0 | Aucune alerte locale. |
| 97 | [1 · Village](http://127.0.0.1:4173/?debug=97&board=morning-97-15uw68i) | 13 | 120 / 0 | 0 | Aucune alerte locale. |
| 97 | [2 · Rivière](http://127.0.0.1:4173/?debug=97&board=morning-97-15uw68i-1) | 12 | 29 / 0 | 0 | Aucune alerte locale. |
| 98 | [1 · Village](http://127.0.0.1:4173/?debug=98&board=morning-98-1ax7mqz) | 12 | 328 / 0 | 0 | Leçon · Au café<br>Café au coup 6 · (3,4) → (3,1)<br>Entrée franchie `→↓←↓←·↑` en (3,8) · 3,4→3,1 |
| 98 | [1 · Café](http://127.0.0.1:4173/?debug=98&board=morning-98-1ax7mqz-inside) | 8 | 27 / 0 | 0 | Retour par la porte initiale |
| 98 | [2 · Forêt](http://127.0.0.1:4173/?debug=98&board=morning-98-1ax7mqz-1) | 12 | 27 / 0 | 0 | Aucune alerte locale. |
| 99 | [1 · Rivière](http://127.0.0.1:4173/?debug=99&board=morning-99-16ijcfb) | 12 | 36 / 0 | 0 | Aucune alerte locale. |
| 100 | [1 · Village](http://127.0.0.1:4173/?debug=100&board=morning-100-1ehrhfs) | 13 | 162 / 30 | 24 | Boulangerie au coup 11 · (4,2) → (4,8)<br>Entrée franchie `→→↓→←→↑·←` en (5,2) · 4,2→1,2<br>Impasse `·↑` en (1,3), reste → |
| 100 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=100&board=morning-100-1ehrhfs-inside) | 8 | 21 / 0 | 0 | Retour par la porte initiale |
| 100 | [2 · Forêt](http://127.0.0.1:4173/?debug=100&board=morning-100-1ehrhfs-1) | 13 | 29 / 0 | 0 | Rebond effacé `↑→↑·↑` en (5,3)<br>Tronc sans virage visible `↑→↑·→` en (5,3) |
| 101 | [1 · Forêt](http://127.0.0.1:4173/?debug=101&board=morning-101-1aqbv0o) | 13 | 25 / 0 | 0 | Rebond effacé `←↑·↑` en (1,6) |
| 101 | [2 · Rivière](http://127.0.0.1:4173/?debug=101&board=morning-101-1aqbv0o-1) | 13 | 52 / 0 | 0 | Aucune alerte locale. |
| 102 | [1 · Village](http://127.0.0.1:4173/?debug=102&board=morning-102-1ujof2r) | 13 | 55 / 0 | 0 | Leçon · Trois étapes |
| 102 | [2 · Forêt](http://127.0.0.1:4173/?debug=102&board=morning-102-1ujof2r-1) | 13 | 25 / 0 | 0 | Tronc, trajet effacé `↑↑↑·↑` en (3,6) |
| 102 | [3 · Rivière](http://127.0.0.1:4173/?debug=102&board=morning-102-1ujof2r-2) | 12 | 25 / 0 | 0 | Aucune alerte locale. |
| 103 | [1 · Village](http://127.0.0.1:4173/?debug=103&board=morning-103-o7egyk) | 13 | 90 / 0 | 0 | Aucune alerte locale. |
| 103 | [2 · Forêt](http://127.0.0.1:4173/?debug=103&board=morning-103-o7egyk-1) | 13 | 34 / 0 | 0 | Rebond effacé `↓→·→` en (5,5)<br>Tronc sans virage visible `↑→↓←↓→↓↓→·↓` en (9,7) |
| 103 | [3 · Rivière](http://127.0.0.1:4173/?debug=103&board=morning-103-o7egyk-2) | 13 | 39 / 0 | 0 | Aucune alerte locale. |
| 104 | [1 · Forêt](http://127.0.0.1:4173/?debug=104&board=morning-104-r9tqka) | 13 | 28 / 0 | 0 | Aucune alerte locale. |
| 104 | [2 · Rivière](http://127.0.0.1:4173/?debug=104&board=morning-104-r9tqka-1) | 13 | 33 / 0 | 0 | Aucune alerte locale. |
| 105 | [1 · Village](http://127.0.0.1:4173/?debug=105&board=morning-105-jiag9q) | 13 | 140 / 0 | 0 | Aucune alerte locale. |
| 105 | [2 · Forêt](http://127.0.0.1:4173/?debug=105&board=morning-105-jiag9q-1) | 13 | 22 / 0 | 0 | Rebond effacé `·↓` en (9,3) |
| 105 | [3 · Rivière](http://127.0.0.1:4173/?debug=105&board=morning-105-jiag9q-2) | 13 | 51 / 0 | 0 | Aucune alerte locale. |
| 106 | [1 · Forêt](http://127.0.0.1:4173/?debug=106&board=morning-106-cckk7x) | 13 | 31 / 0 | 0 | Aucune alerte locale. |
| 106 | [2 · Rivière](http://127.0.0.1:4173/?debug=106&board=morning-106-cckk7x-1) | 12 | 141 / 0 | 0 | Leçon · La banquise |
| 107 | [1 · Village](http://127.0.0.1:4173/?debug=107&board=morning-107-1hftqth) | 13 | 332 / 0 | 0 | Café au coup 2 · (8,7) → (8,7) |
| 107 | [1 · Café](http://127.0.0.1:4173/?debug=107&board=morning-107-1hftqth-inside) | 10 | 24 / 0 | 0 | Retour par la porte initiale |
| 108 | [1 · Village](http://127.0.0.1:4173/?debug=108&board=morning-108-18jl267) | 13 | 65 / 0 | 0 | Aucune alerte locale. |
| 108 | [2 · Forêt](http://127.0.0.1:4173/?debug=108&board=morning-108-18jl267-1) | 13 | 22 / 0 | 0 | Rebond effacé `→↑↑←·↓` en (1,1) |
| 108 | [3 · Rivière](http://127.0.0.1:4173/?debug=108&board=morning-108-18jl267-2) | 11 | 173 / 0 | 0 | Cible 12 · écart toléré |
| 109 | [1 · Forêt](http://127.0.0.1:4173/?debug=109&board=morning-109-13gfj0j) | 13 | 37 / 0 | 0 | Aucune alerte locale. |
| 109 | [2 · Rivière](http://127.0.0.1:4173/?debug=109&board=morning-109-13gfj0j-1) | 13 | 91 / 0 | 0 | Aucune alerte locale. |
| 110 | [1 · Village](http://127.0.0.1:4173/?debug=110&board=morning-110-1y2bkeu) | 13 | 179 / 0 | 0 | Leçon · Dans l’ordre<br>Trois objectifs dehors |
| 110 | [2 · Forêt](http://127.0.0.1:4173/?debug=110&board=morning-110-1y2bkeu-1) | 13 | 26 / 0 | 0 | Rebond effacé `←↑·↑` en (1,3) |
| 110 | [3 · Rivière](http://127.0.0.1:4173/?debug=110&board=morning-110-1y2bkeu-2) | 13 | 59 / 0 | 0 | Aucune alerte locale. |
| 111 | [1 · Village](http://127.0.0.1:4173/?debug=111&board=morning-111-1mlxsln) | 14 | 377 / 0 | 0 | Boulangerie au coup 9 · (7,5) → (1,5)<br>Entrée franchie `←←↓←↑→↑↑·←` en (9,5) · 7,5→1,5 |
| 111 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=111&board=morning-111-1mlxsln-inside) | 8 | 22 / 0 | 0 | Retour par la porte initiale |
| 111 | [2 · Rivière](http://127.0.0.1:4173/?debug=111&board=morning-111-1mlxsln-1) | 13 | 91 / 0 | 0 | Aucune alerte locale. |
| 112 | [1 · Forêt](http://127.0.0.1:4173/?debug=112&board=morning-112-1q6qhjn) | 14 | 39 / 0 | 0 | Aucune alerte locale. |
| 112 | [2 · Rivière](http://127.0.0.1:4173/?debug=112&board=morning-112-1q6qhjn-1) | 13 | 424 / 0 | 0 | Aucune alerte locale. |
| 113 | [1 · Village](http://127.0.0.1:4173/?debug=113&board=morning-113-zc9ff9) | 14 | 121 / 0 | 0 | Aucune alerte locale. |
| 113 | [2 · Forêt](http://127.0.0.1:4173/?debug=113&board=morning-113-zc9ff9-1) | 14 | 26 / 0 | 0 | Rebond effacé `↑→↑·↑` en (2,5)<br>Tronc, trajet effacé `↑→↑→↑→↓←↓→↑←·↓` en (2,1) |
| 113 | [3 · Rivière](http://127.0.0.1:4173/?debug=113&board=morning-113-zc9ff9-2) | 13 | 58 / 0 | 0 | Aucune alerte locale. |
| 114 | [1 · Village](http://127.0.0.1:4173/?debug=114&board=morning-114-1bu2kjr) | 13 | 335 / 0 | 0 | Leçon · La clé des bois |
| 114 | [2 · Forêt](http://127.0.0.1:4173/?debug=114&board=morning-114-1bu2kjr-1) | 13 | 31 / 0 | 0 | Passage du portail `·←` en (6,1) |
| 115 | [1 · Rivière](http://127.0.0.1:4173/?debug=115&board=morning-115-vkxmx8) | 14 | 118 / 0 | 0 | Aucune alerte locale. |
| 116 | [1 · Village](http://127.0.0.1:4173/?debug=116&board=morning-116-1jyafiy) | 14 | 193 / 0 | 0 | Café au coup 7 · (7,3) → (7,8)<br>Entrée franchie `↑→↑→↑←·↓` en (7,1) · 7,3→7,8 |
| 116 | [1 · Café](http://127.0.0.1:4173/?debug=116&board=morning-116-1jyafiy-inside) | 9 | 24 / 0 | 0 | Retour par la porte initiale |
| 116 | [2 · Forêt](http://127.0.0.1:4173/?debug=116&board=morning-116-1jyafiy-1) | 14 | 30 / 0 | 0 | Rebond effacé `→↓→↓→↑←←·←` en (6,8) |
| 116 | [3 · Rivière](http://127.0.0.1:4173/?debug=116&board=morning-116-1jyafiy-2) | 14 | 291 / 0 | 0 | Aucune alerte locale. |
| 117 | [1 · Forêt](http://127.0.0.1:4173/?debug=117&board=morning-117-dkt53w) | 14 | 42 / 0 | 0 | Rebond effacé `→↓←↑→↑·↑` en (4,6)<br>Tronc, trajet effacé `→↓←↑→↑→↑↑←↓←↑→·↓` en (5,3) |
| 117 | [2 · Rivière](http://127.0.0.1:4173/?debug=117&board=morning-117-dkt53w-1) | 14 | 76 / 0 | 0 | Aucune alerte locale. |
| 118 | [1 · Village](http://127.0.0.1:4173/?debug=118&board=morning-118-1prvmlq) | 13 | 238 / 0 | 0 | Aucune alerte locale. |
| 118 | [2 · Forêt](http://127.0.0.1:4173/?debug=118&board=morning-118-1prvmlq-1) | 13 | 499 / 1 | 13 | Leçon · Sur tes pas<br>Impasse `↓↑←→←·↑` en (4,7), reste →↓←<br>Tronc sans virage visible `↓↑←↓←·↑` en (1,9) |
| 118 | [3 · Rivière](http://127.0.0.1:4173/?debug=118&board=morning-118-1prvmlq-2) | 13 | 41 / 0 | 0 | Aucune alerte locale. |
| 119 | [1 · Forêt](http://127.0.0.1:4173/?debug=119&board=morning-119-2ni0es) | 14 | 323 / 9 | 37 | Impasse `·←` en (2,1), reste ↓ |
| 119 | [2 · Rivière](http://127.0.0.1:4173/?debug=119&board=morning-119-2ni0es-1) | 14 | 100 / 0 | 0 | Aucune alerte locale. |
| 120 | [1 · Village](http://127.0.0.1:4173/?debug=120&board=morning-120-yfo9ny) | 13 | 171 / 0 | 0 | Aucune alerte locale. |
| 120 | [2 · Rivière](http://127.0.0.1:4173/?debug=120&board=morning-120-yfo9ny-1) | 13 | 176 / 0 | 0 | Aucune alerte locale. |
| 121 | [1 · Village](http://127.0.0.1:4173/?debug=121&board=morning-121-995j8x) | 14 | 181 / 0 | 0 | Aucune alerte locale. |
| 121 | [2 · Forêt](http://127.0.0.1:4173/?debug=121&board=morning-121-995j8x-1) | 14 | 819 / 2 | 2 | Impasse `↑←↑↓←↑↓←↓←↓←↓→←→←→·→` en (5,9), reste ← |
| 121 | [3 · Rivière](http://127.0.0.1:4173/?debug=121&board=morning-121-995j8x-2) | 14 | 204 / 0 | 0 | Aucune alerte locale. |
| 122 | [1 · Forêt](http://127.0.0.1:4173/?debug=122&board=morning-122-1s4pp89) | 14 | 759 / 0 | 0 | Tronc sans virage visible `↑←↑→←→←→←→←→·↓` en (7,1) |
| 122 | [2 · Rivière](http://127.0.0.1:4173/?debug=122&board=morning-122-1s4pp89-1) | 13 | 780 / 0 | 0 | Leçon · La marée<br>Marée `↑←↓↑→↓←↑·←` en (8,5) |
| 123 | [1 · Village](http://127.0.0.1:4173/?debug=123&board=morning-123-130qyir) | 14 | 109 / 0 | 0 | Boulangerie au coup 7 · (7,4) → (9,4)<br>Entrée franchie `↓←↑·↑` en (7,5) · 7,4→7,1 |
| 123 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=123&board=morning-123-130qyir-inside) | 9 | 26 / 0 | 0 | Retour par la porte initiale |
| 124 | [1 · Village](http://127.0.0.1:4173/?debug=124&board=morning-124-1rbxb8o) | 14 | 863 / 360 | 58 | Café au coup 12 · (2,4) → (1,4)<br>Entrée franchie `→↓←↑→↓→↓↑←↑·←` en (3,4) · 2,4→1,4<br>Impasse `·↑` en (1,6), reste → |
| 124 | [1 · Café](http://127.0.0.1:4173/?debug=124&board=morning-124-1rbxb8o-inside) | 10 | 22 / 0 | 0 | Retour par la porte initiale |
| 124 | [2 · Rivière](http://127.0.0.1:4173/?debug=124&board=morning-124-1rbxb8o-1) | 13 | 608 / 0 | 0 | Cible 14 · écart toléré |
| 125 | [1 · Village](http://127.0.0.1:4173/?debug=125&board=morning-125-17mnp0a) | 15 | 181 / 0 | 0 | Aucune alerte locale. |
| 125 | [2 · Forêt](http://127.0.0.1:4173/?debug=125&board=morning-125-17mnp0a-1) | 15 | 34 / 0 | 0 | Rebond effacé `↑↑·↑` en (8,8) |
| 125 | [3 · Rivière](http://127.0.0.1:4173/?debug=125&board=morning-125-17mnp0a-2) | 15 | 832 / 0 | 0 | Aucune alerte locale. |

### Grilles de l’acte IV

| N° | Grille jouable | Min. | États / perdants | Refus | Observations et reproductions |
|---:|---|---:|---:|---:|---|
| 126 | [1 · Forêt](http://127.0.0.1:4173/?debug=126&board=morning-126-1xllfc0) | 14 | 691 / 1 | 1 | Impasse `→↓↑→←↓→→↑↑↓←→→·↑` en (9,2), reste ↓<br>Tronc sans virage visible `→↓↑→←↓→→·↑` en (9,4) |
| 126 | [2 · Rivière](http://127.0.0.1:4173/?debug=126&board=morning-126-1xllfc0-1) | 14 | 1902 / 0 | 0 | Marée `→↑↑↓↑↓←↑·→` en (3,6) |
| 126 | [3 · Ville](http://127.0.0.1:4173/?debug=126&board=morning-126-1xllfc0-2) | 13 | 34 / 0 | 0 | Leçon · Sens unique |
| 127 | [1 · Village](http://127.0.0.1:4173/?debug=127&board=morning-127-19mp6f5) | 14 | 725 / 0 | 0 | Aucune alerte locale. |
| 127 | [2 · Ville](http://127.0.0.1:4173/?debug=127&board=morning-127-19mp6f5-1) | 14 | 38 / 0 | 0 | Aucune alerte locale. |
| 128 | [1 · Forêt](http://127.0.0.1:4173/?debug=128&board=morning-128-186g6de) | 14 | 33 / 0 | 0 | Rebond effacé `→↓·↓` en (3,2) |
| 128 | [2 · Rivière](http://127.0.0.1:4173/?debug=128&board=morning-128-186g6de-1) | 14 | 229 / 0 | 0 | Marée `→→↓↑→↓↑←·↑` en (6,2) |
| 129 | [1 · Village](http://127.0.0.1:4173/?debug=129&board=morning-129-ruupyp) | 14 | 169 / 0 | 0 | Aucune alerte locale. |
| 129 | [2 · Rivière](http://127.0.0.1:4173/?debug=129&board=morning-129-ruupyp-1) | 14 | 646 / 0 | 0 | Marée `↑↓↑↓↑↓→↑→↑→←↓→·←` en (4,4) |
| 129 | [3 · Ville](http://127.0.0.1:4173/?debug=129&board=morning-129-ruupyp-2) | 14 | 38 / 0 | 0 | Aucune alerte locale. |
| 130 | [1 · Forêt](http://127.0.0.1:4173/?debug=130&board=morning-130-19qo5t9) | 14 | 459 / 2 | 25 | Impasse `←↑↑→↓·→` en (5,9), reste ↑← |
| 130 | [2 · Ville](http://127.0.0.1:4173/?debug=130&board=morning-130-19qo5t9-1) | 14 | 29 / 0 | 0 | Aucune alerte locale. |
| 131 | [1 · Village](http://127.0.0.1:4173/?debug=131&board=morning-131-e268oq) | 15 | 53 / 0 | 0 | Aucune alerte locale. |
| 131 | [2 · Rivière](http://127.0.0.1:4173/?debug=131&board=morning-131-e268oq-1) | 14 | 552 / 0 | 0 | Marée `↑→↓↑↓←↓→·↑` en (4,9) |
| 131 | [3 · Ville](http://127.0.0.1:4173/?debug=131&board=morning-131-e268oq-2) | 14 | 36 / 0 | 0 | Aucune alerte locale. |
| 132 | [1 · Forêt](http://127.0.0.1:4173/?debug=132&board=morning-132-pb0juf) | 14 | 34 / 0 | 0 | Rebond effacé `↓→→↑←·←` en (7,4)<br>Tronc sans virage visible `↓·→` en (2,7) |
| 132 | [2 · Rivière](http://127.0.0.1:4173/?debug=132&board=morning-132-pb0juf-1) | 14 | 1817 / 262 | 24 | Impasse `→←↑↓←↑←↓→←→←→←→←·↑` en (8,5), reste →← |
| 132 | [3 · Ville](http://127.0.0.1:4173/?debug=132&board=morning-132-pb0juf-2) | 13 | 27 / 0 | 0 | Aucune alerte locale. |
| 133 | [1 · Village](http://127.0.0.1:4173/?debug=133&board=morning-133-1v0bgvm) | 15 | 138 / 0 | 0 | Aucune alerte locale. |
| 133 | [2 · Ville](http://127.0.0.1:4173/?debug=133&board=morning-133-1v0bgvm-1) | 14 | 38 / 0 | 0 | Aucune alerte locale. |
| 134 | [1 · Forêt](http://127.0.0.1:4173/?debug=134&board=morning-134-hrq7yo) | 14 | 1220 / 0 | 0 | Leçon · Un bisou pour mamie<br>Chez mamie au coup 4 · (6,1) → (6,1)<br>Entrée franchie `↓↑←↓↑↓·→` en (5,1) · 6,1→7,1 |
| 134 | [1 · Chez mamie](http://127.0.0.1:4173/?debug=134&board=morning-134-hrq7yo-inside) | 9 | 21 / 0 | 0 | Retour par la porte initiale |
| 134 | [2 · Rivière](http://127.0.0.1:4173/?debug=134&board=morning-134-hrq7yo-1) | 14 | 333 / 0 | 0 | Aucune alerte locale. |
| 134 | [3 · Ville](http://127.0.0.1:4173/?debug=134&board=morning-134-hrq7yo-2) | 14 | 42 / 0 | 0 | Aucune alerte locale. |
| 135 | [1 · Village](http://127.0.0.1:4173/?debug=135&board=morning-135-p2w4wd) | 15 | 1224 / 0 | 0 | Café au coup 9 · (3,9) → (4,9)<br>Entrée franchie `↑→↓←↑←←↓·→` en (1,9) · 3,9→4,9 |
| 135 | [1 · Café](http://127.0.0.1:4173/?debug=135&board=morning-135-p2w4wd-inside) | 10 | 25 / 0 | 0 | Retour par la porte initiale |
| 135 | [2 · Ville](http://127.0.0.1:4173/?debug=135&board=morning-135-p2w4wd-1) | 14 | 24 / 0 | 0 | Aucune alerte locale. |
| 136 | [1 · Village](http://127.0.0.1:4173/?debug=136&board=morning-136-jbqoka) | 15 | 204 / 0 | 0 | Boulangerie au coup 11 · (4,6) → (9,6)<br>Entrée franchie `↓←↑→↓←↓←↑↑·→` en (1,6) · 4,6→9,6 |
| 136 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=136&board=morning-136-jbqoka-inside) | 8 | 25 / 0 | 0 | Retour par la porte initiale |
| 137 | [1 · Forêt](http://127.0.0.1:4173/?debug=137&board=morning-137-1lcarfb) | 14 | 35 / 0 | 0 | Rebond effacé `·→` en (1,8) |
| 137 | [2 · Rivière](http://127.0.0.1:4173/?debug=137&board=morning-137-1lcarfb-1) | 14 | 418 / 0 | 0 | Aucune alerte locale. |
| 137 | [3 · Ville](http://127.0.0.1:4173/?debug=137&board=morning-137-1lcarfb-2) | 14 | 23 / 0 | 0 | Leçon · Regarde le feu<br>Au rouge `↑→↓←↓→↑←↑·←` en (7,6) · feu à 4 cases |
| 138 | [1 · Village](http://127.0.0.1:4173/?debug=138&board=morning-138-1ri577) | 15 | 381 / 20 | 10 | Impasse `→·↑` en (9,4), reste ← |
| 138 | [2 · Ville](http://127.0.0.1:4173/?debug=138&board=morning-138-1ri577-1) | 14 | 24 / 0 | 0 | Au rouge `↑·↓` en (4,1) · feu à 7 cases |
| 139 | [1 · Forêt](http://127.0.0.1:4173/?debug=139&board=morning-139-fwl406) | 15 | 266 / 2 | 6 | Impasse `←↑→←→·→` en (4,1), reste ↓← |
| 139 | [2 · Rivière](http://127.0.0.1:4173/?debug=139&board=morning-139-fwl406-1) | 15 | 1574 / 0 | 0 | Marée `→↓↑↓↑←↓←·↓` en (2,3) |
| 139 | [3 · Ville](http://127.0.0.1:4173/?debug=139&board=morning-139-fwl406-2) | 14 | 34 / 0 | 0 | Au rouge `←↑→↓←↑→↓←↑→↓·→` en (5,8) · feu à 3 cases |
| 140 | [1 · Village](http://127.0.0.1:4173/?debug=140&board=morning-140-e1y46w) | 15 | 86 / 0 | 0 | Aucune alerte locale. |
| 140 | [2 · Forêt](http://127.0.0.1:4173/?debug=140&board=morning-140-e1y46w-1) | 15 | 55 / 0 | 0 | Chez mamie au coup 7 · (7,9) → (6,9)<br>Rebond effacé `↑←↓·↓` en (8,7)<br>Entrée franchie `↓←↓←↑→·→` en (6,9) · 7,9→6,9 |
| 140 | [2 · Chez mamie](http://127.0.0.1:4173/?debug=140&board=morning-140-e1y46w-1-inside) | 9 | 32 / 0 | 0 | Retour par la porte initiale |
| 140 | [3 · Ville](http://127.0.0.1:4173/?debug=140&board=morning-140-e1y46w-2) | 14 | 24 / 0 | 0 | Arrêt interdit au vert `↓·←` en (9,5)<br>Au rouge `↑←↓←·↓` en (1,2) · feu à 3 cases |
| 141 | [1 · Rivière](http://127.0.0.1:4173/?debug=141&board=morning-141-mftk9u) | 15 | 217 / 0 | 0 | Leçon · Les bassins<br>Cible 14 · écart toléré |
| 141 | [2 · Ville](http://127.0.0.1:4173/?debug=141&board=morning-141-mftk9u-1) | 14 | 30 / 0 | 0 | Arrêt interdit au vert `·→` en (1,8)<br>Au rouge `↑→↑→↓←↑→↓→·↓` en (9,6) · feu à 2 cases |
| 142 | [1 · Village](http://127.0.0.1:4173/?debug=142&board=morning-142-qa16wg) | 15 | 363 / 118 | 4 | Impasse `←↑←↓↓↓·↓` en (1,3), reste ↑→ |
| 142 | [2 · Forêt](http://127.0.0.1:4173/?debug=142&board=morning-142-qa16wg-1) | 15 | 403 / 3 | 12 | Impasse `→←·←` en (2,1), reste ↓ |
| 142 | [3 · Ville](http://127.0.0.1:4173/?debug=142&board=morning-142-qa16wg-2) | 15 | 28 / 0 | 0 | Arrêt interdit au vert `↓←↓←↑←↓←↓←↑→↑←↓·←` en (2,5)<br>Au rouge `↓←↓←↑←↓←↓←·↑` en (1,9) · feu à 4 cases |
| 143 | [1 · Rivière](http://127.0.0.1:4173/?debug=143&board=morning-143-16tz9gk) | 15 | 337 / 11 | 19 | Impasse `↑→↑→↑←↓↑↓↑↓→↓→↓·→` en (7,9), reste ↑ |
| 143 | [2 · Ville](http://127.0.0.1:4173/?debug=143&board=morning-143-16tz9gk-1) | 15 | 39 / 0 | 0 | Au rouge `→↓←↑←↑←↑→↑←↓→↑←·↓` en (2,1) · feu à 2 cases |
| 144 | [1 · Village](http://127.0.0.1:4173/?debug=144&board=morning-144-10ymg8l) | 14 | 199 / 0 | 0 | Café au coup 7 · (4,3) → (9,3)<br>Entrée franchie `↓→↑←↓·→` en (1,3) · 4,3→9,3 |
| 144 | [1 · Café](http://127.0.0.1:4173/?debug=144&board=morning-144-10ymg8l-inside) | 9 | 38 / 0 | 0 | Retour par la porte initiale |
| 144 | [2 · Forêt](http://127.0.0.1:4173/?debug=144&board=morning-144-10ymg8l-1) | 14 | 40 / 0 | 0 | Rebond effacé `←↑·↑` en (2,8) |
| 144 | [3 · Ville](http://127.0.0.1:4173/?debug=144&board=morning-144-10ymg8l-2) | 14 | 34 / 0 | 0 | Au rouge `←↑→↑↑→↓·↑` en (6,5) · feu à 3 cases |
| 145 | [1 · Forêt](http://127.0.0.1:4173/?debug=145&board=morning-145-1snseh5) | 15 | 1072 / 7 | 42 | Chez mamie au coup 6 · (5,7) → (5,7)<br>Impasse `→·↓` en (9,2), reste ↑← |
| 145 | [1 · Chez mamie](http://127.0.0.1:4173/?debug=145&board=morning-145-1snseh5-inside) | 9 | 35 / 0 | 0 | Retour par la porte initiale |
| 145 | [2 · Rivière](http://127.0.0.1:4173/?debug=145&board=morning-145-1snseh5-1) | 15 | 228 / 0 | 0 | Aucune alerte locale. |
| 145 | [3 · Ville](http://127.0.0.1:4173/?debug=145&board=morning-145-1snseh5-2) | 15 | 36 / 0 | 0 | Au rouge `↓→↑→↓←↓→↑←↓→·←` en (9,9) · feu à 2 cases |
| 146 | [1 · Forêt](http://127.0.0.1:4173/?debug=146&board=morning-146-1fyc0mr) | 15 | 62 / 0 | 0 | Leçon · La commande du quai<br>Rebond effacé `↑↑→·→` en (2,1) |
| 146 | [2 · Rivière](http://127.0.0.1:4173/?debug=146&board=morning-146-1fyc0mr-1) | 15 | 440 / 0 | 0 | Aucune alerte locale. |
| 147 | [1 · Village](http://127.0.0.1:4173/?debug=147&board=morning-147-5h36ka) | 15 | 5310 / 421 | 216 | Boulangerie au coup 8 · (9,3) → (9,3)<br>Impasse `→·↑` en (9,2), reste ← |
| 147 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=147&board=morning-147-5h36ka-inside) | 10 | 33 / 0 | 0 | Retour par la porte initiale |
| 147 | [2 · Rivière](http://127.0.0.1:4173/?debug=147&board=morning-147-5h36ka-1) | 15 | 888 / 0 | 0 | Aucune alerte locale. |
| 147 | [3 · Ville](http://127.0.0.1:4173/?debug=147&board=morning-147-5h36ka-2) | 15 | 30 / 0 | 0 | Arrêt interdit au vert `→↓←·↓` en (3,5)<br>Au rouge `↓←↑→↓→↓→↓→↑←→↑←·→` en (1,6) · feu à 2 cases |
| 148 | [1 · Forêt](http://127.0.0.1:4173/?debug=148&board=morning-148-14lueb6) | 15 | 372 / 3 | 15 | Impasse `↓·→` en (3,5), reste ↑← |
| 148 | [2 · Ville](http://127.0.0.1:4173/?debug=148&board=morning-148-14lueb6-1) | 15 | 23 / 0 | 0 | Au rouge `→↓←↑·←` en (6,3) · feu à 4 cases |
| 149 | [1 · Rivière](http://127.0.0.1:4173/?debug=149&board=morning-149-1hs2e08) | 16 | 725 / 0 | 0 | Aucune alerte locale. |
| 150 | [1 · Village](http://127.0.0.1:4173/?debug=150&board=morning-150-4o32sw) | 15 | 207 / 0 | 0 | Aucune alerte locale. |
| 150 | [2 · Forêt](http://127.0.0.1:4173/?debug=150&board=morning-150-4o32sw-1) | 15 | 39 / 0 | 0 | Rebond effacé `↓·↓` en (5,6) |
| 150 | [3 · Ville](http://127.0.0.1:4173/?debug=150&board=morning-150-4o32sw-2) | 14 | 72 / 0 | 0 | Leçon · La bibliothèque<br>Bibliothèque au coup 8 · (5,7) → (2,7)<br>Entrée franchie `↓→↑→↓→↓·←` en (8,7) · 5,7→2,7<br>Arrêt interdit au vert `←↓→↓→·↑` en (7,8)<br>Au rouge `↓→↓→↑·←` en (9,6) · feu à 2 cases |
| 150 | [3 · Bibliothèque](http://127.0.0.1:4173/?debug=150&board=morning-150-4o32sw-2-inside) | 10 | 31 / 0 | 0 | Retour par la porte initiale |
| 151 | [1 · Rivière](http://127.0.0.1:4173/?debug=151&board=morning-151-ao3853) | 17 | 905 / 554 | 216 | Impasse `→·↑` en (9,5), reste ←<br>Marée `↑→·↓` en (9,2)<br>Cible 16 · écart toléré |
| 151 | [2 · Ville](http://127.0.0.1:4173/?debug=151&board=morning-151-ao3853-1) | 15 | 41 / 0 | 0 | Arrêt interdit au vert `→↑←↑←↓·→` en (1,5)<br>Au rouge `→↑←↑←↓↑→↓→↓←↑·↓` en (3,1) · feu à 4 cases |
| 152 | [1 · Village](http://127.0.0.1:4173/?debug=152&board=morning-152-2o3mn8) | 16 | 533 / 55 | 8 | Impasse `→→↑→↑←↑←↓←↑→↓←↓↓↓·↑` en (1,6), reste → |
| 152 | [2 · Forêt](http://127.0.0.1:4173/?debug=152&board=morning-152-2o3mn8-1) | 16 | 883 / 9 | 33 | Chez mamie au coup 11 · (6,8) → (6,7)<br>Entrée franchie `→↓←↓←↑←↓→←·↑` en (6,9) · 6,8→6,7<br>Impasse `←↓↑·←` en (5,4), reste ↑→ |
| 152 | [2 · Chez mamie](http://127.0.0.1:4173/?debug=152&board=morning-152-2o3mn8-1-inside) | 9 | 24 / 0 | 0 | Retour par la porte initiale |
| 152 | [3 · Ville](http://127.0.0.1:4173/?debug=152&board=morning-152-2o3mn8-2) | 15 | 33 / 0 | 0 | Au rouge `↓←↑↑→↑←↓→↑→·↓` en (8,2) · feu à 6 cases |
| 153 | [1 · Village](http://127.0.0.1:4173/?debug=153&board=morning-153-1odx5f6) | 16 | 317 / 0 | 0 | Café au coup 8 · (8,1) → (8,1) |
| 153 | [1 · Café](http://127.0.0.1:4173/?debug=153&board=morning-153-1odx5f6-inside) | 10 | 34 / 0 | 0 | Retour par la porte initiale |
| 153 | [2 · Rivière](http://127.0.0.1:4173/?debug=153&board=morning-153-1odx5f6-1) | 16 | 159 / 0 | 0 | Aucune alerte locale. |
| 153 | [3 · Ville](http://127.0.0.1:4173/?debug=153&board=morning-153-1odx5f6-2) | 15 | 28 / 0 | 0 | Au rouge `←·↓` en (4,1) · feu à 3 cases |
| 154 | [1 · Village](http://127.0.0.1:4173/?debug=154&board=morning-154-1amvrz0) | 15 | 151 / 0 | 0 | Leçon · Le grand trajet |
| 154 | [2 · Forêt](http://127.0.0.1:4173/?debug=154&board=morning-154-1amvrz0-1) | 15 | 28 / 0 | 0 | Rebond effacé `↓←↑·→` en (5,4) |
| 154 | [3 · Rivière](http://127.0.0.1:4173/?debug=154&board=morning-154-1amvrz0-2) | 15 | 490 / 299 | 86 | Impasse `←·→` en (1,2), reste ↑<br>Marée `↑←·↓` en (1,1) |
| 154 | [4 · Ville](http://127.0.0.1:4173/?debug=154&board=morning-154-1amvrz0-3) | 15 | 29 / 0 | 0 | Au rouge `←↑←→↓→↓←·→` en (1,8) · feu à 4 cases |
| 155 | [1 · Village](http://127.0.0.1:4173/?debug=155&board=morning-155-121lqim) | 16 | 141 / 0 | 0 | Aucune alerte locale. |
| 155 | [2 · Forêt](http://127.0.0.1:4173/?debug=155&board=morning-155-121lqim-1) | 15 | 572 / 3 | 16 | Impasse `←↑↓↑·↑` en (1,2), reste →↓<br>Cible 16 · écart toléré |
| 155 | [3 · Rivière](http://127.0.0.1:4173/?debug=155&board=morning-155-121lqim-2) | 16 | 142 / 25 | 6 | Impasse `→↑←↑→←·→` en (2,1), reste ↓ |
| 155 | [4 · Ville](http://127.0.0.1:4173/?debug=155&board=morning-155-121lqim-3) | 16 | 37 / 0 | 0 | Feu adjacent |
| 156 | [1 · Forêt](http://127.0.0.1:4173/?debug=156&board=morning-156-1v9gh30) | 15 | 34 / 0 | 0 | Rebond effacé `↑←←↓→↓←↓→↓→·↓` en (5,7) |
| 156 | [2 · Rivière](http://127.0.0.1:4173/?debug=156&board=morning-156-1v9gh30-1) | 14 | 3714 / 0 | 0 | Cible 15 · écart toléré |
| 156 | [3 · Ville](http://127.0.0.1:4173/?debug=156&board=morning-156-1v9gh30-2) | 15 | 37 / 0 | 0 | Bibliothèque au coup 9 · (2,5) → (1,5)<br>Entrée franchie `↑←↓→←↑←↑·←` en (4,5) · 2,5→1,5<br>Feu adjacent |
| 156 | [3 · Bibliothèque](http://127.0.0.1:4173/?debug=156&board=morning-156-1v9gh30-2-inside) | 10 | 37 / 0 | 0 | Retour par la porte initiale |
| 157 | [1 · Village](http://127.0.0.1:4173/?debug=157&board=morning-157-d1xn3b) | 16 | 96 / 0 | 0 | Cible 15 · écart toléré |
| 157 | [2 · Ville](http://127.0.0.1:4173/?debug=157&board=morning-157-d1xn3b-1) | 15 | 55 / 0 | 0 | Leçon · Déviation<br>Au rouge `→·←` en (8,4) · feu à 5 cases |
| 158 | [1 · Forêt](http://127.0.0.1:4173/?debug=158&board=morning-158-m2t0ie) | 16 | 1089 / 0 | 0 | Chez mamie au coup 9 · (8,6) → (8,6) |
| 158 | [1 · Chez mamie](http://127.0.0.1:4173/?debug=158&board=morning-158-m2t0ie-inside) | 11 | 41 / 0 | 0 | Retour par la porte initiale |
| 158 | [2 · Rivière](http://127.0.0.1:4173/?debug=158&board=morning-158-m2t0ie-1) | 16 | 143 / 0 | 0 | Aucune alerte locale. |
| 158 | [3 · Ville](http://127.0.0.1:4173/?debug=158&board=morning-158-m2t0ie-2) | 17 | 59 / 0 | 0 | Arrêt interdit au vert `→↓←↓·→` en (7,7)<br>Au rouge `→↓←↑←↓→↓←↓↑←↓→↓→·↓` en (9,5) · feu à 2 cases<br>Cible 16 · écart toléré |
| 159 | [1 · Village](http://127.0.0.1:4173/?debug=159&board=morning-159-1qndiie) | 16 | 77 / 0 | 0 | Boulangerie au coup 16 · (8,7) → (8,8)<br>Entrée franchie `←↑↑→←→←↓←↓→↑→↑→·↓` en (8,5) · 8,7→8,8 |
| 159 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=159&board=morning-159-1qndiie-inside) | 9 | 35 / 0 | 0 | Retour par la porte initiale |
| 159 | [2 · Ville](http://127.0.0.1:4173/?debug=159&board=morning-159-1qndiie-1) | 16 | 46 / 0 | 0 | Arrêt interdit au vert `↑←↑·←` en (6,3)<br>Au rouge `↑←↓←·↑` en (4,6) · feu à 3 cases |
| 160 | [1 · Village](http://127.0.0.1:4173/?debug=160&board=morning-160-1dllnlo) | 16 | 529 / 112 | 16 | Impasse `↓→↓←↑↑←↑→↑←←·←` en (4,1), reste →↓ |
| 160 | [2 · Forêt](http://127.0.0.1:4173/?debug=160&board=morning-160-1dllnlo-1) | 16 | 24 / 0 | 0 | Rebond effacé `↑←↑←↓·↓` en (1,4) |
| 160 | [3 · Rivière](http://127.0.0.1:4173/?debug=160&board=morning-160-1dllnlo-2) | 15 | 501 / 0 | 0 | Cible 16 · écart toléré |
| 160 | [4 · Ville](http://127.0.0.1:4173/?debug=160&board=morning-160-1dllnlo-3) | 16 | 56 / 0 | 0 | Arrêt interdit au vert `↑→↑→↓←·↓` en (2,6)<br>Au rouge `→↓·←` en (5,9) · feu à 3 cases |
| 161 | [1 · Forêt](http://127.0.0.1:4173/?debug=161&board=morning-161-1i2vmrv) | 16 | 450 / 5 | 16 | Impasse `↓·←` en (7,9), reste →<br>Tronc sans virage visible `↓·→` en (7,9) |
| 161 | [2 · Rivière](http://127.0.0.1:4173/?debug=161&board=morning-161-1i2vmrv-1) | 16 | 408 / 0 | 0 | Aucune alerte locale. |
| 161 | [3 · Ville](http://127.0.0.1:4173/?debug=161&board=morning-161-1i2vmrv-2) | 16 | 37 / 0 | 0 | Bibliothèque au coup 11 · (8,8) → (2,8)<br>Entrée franchie `↓←↑→↓←↓→→↑·←` en (9,8) · 8,8→2,8<br>Au rouge `↓←↑→↓←↓→·→` en (4,9) · feu à 4 cases |
| 161 | [3 · Bibliothèque](http://127.0.0.1:4173/?debug=161&board=morning-161-1i2vmrv-2-inside) | 11 | 38 / 0 | 0 | Retour par la porte initiale |
| 162 | [1 · Village](http://127.0.0.1:4173/?debug=162&board=morning-162-dzqm2k) | 16 | 188 / 0 | 0 | Leçon · Deux lignes |
| 162 | [2B · Rivière](http://127.0.0.1:4173/?debug=162&board=morning-162-dzqm2k-river) | 16 | 313 / 42 | 60 | Impasse `·↑` en (9,6), reste ←<br>Marée `←↑→←↑→↑↓·↑` en (5,3) |
| 162 | [2A · Forêt](http://127.0.0.1:4173/?debug=162&board=morning-162-dzqm2k-1) | 16 | 31 / 0 | 0 | Rebond effacé `→↓←↑→↓←↑→·→` en (3,1) |
| 163 | [1 · Village](http://127.0.0.1:4173/?debug=163&board=morning-163-xt5qb2) | 16 | 1093 / 35 | 2 | Impasse `·←` en (3,2), reste ↑→↓ |
| 163 | [2 · Forêt](http://127.0.0.1:4173/?debug=163&board=morning-163-xt5qb2-1) | 16 | 1099 / 7 | 43 | Chez mamie au coup 8 · (9,7) → (9,9)<br>Entrée franchie `↓↑→↑←↓→·↓` en (9,6) · 9,7→9,9<br>Impasse `↓↑→↓·→` en (4,9), reste ← |
| 163 | [2 · Chez mamie](http://127.0.0.1:4173/?debug=163&board=morning-163-xt5qb2-1-inside) | 11 | 37 / 0 | 0 | Retour par la porte initiale |
| 163 | [3 · Rivière](http://127.0.0.1:4173/?debug=163&board=morning-163-xt5qb2-2) | 16 | 819 / 0 | 0 | Marée `↓→↑←→↓→↓←→↑↑→↑·↓` en (1,4) |
| 163 | [4 · Ville](http://127.0.0.1:4173/?debug=163&board=morning-163-xt5qb2-3) | 16 | 41 / 0 | 0 | Au rouge `·↑` en (5,9) · feu à 2 cases |
| 164 | [1 · Village](http://127.0.0.1:4173/?debug=164&board=morning-164-1wmtiid) | 16 | 214 / 0 | 0 | Café au coup 10 · (3,4) → (1,4)<br>Entrée franchie `→↑↓←↑←↓→↑·←` en (5,4) · 3,4→1,4 |
| 164 | [1 · Café](http://127.0.0.1:4173/?debug=164&board=morning-164-1wmtiid-inside) | 11 | 30 / 0 | 0 | Retour par la porte initiale |
| 164 | [2 · Rivière](http://127.0.0.1:4173/?debug=164&board=morning-164-1wmtiid-1) | 16 | 409 / 0 | 0 | Aucune alerte locale. |
| 164 | [3 · Ville](http://127.0.0.1:4173/?debug=164&board=morning-164-1wmtiid-2) | 16 | 51 / 0 | 0 | Au rouge `→↓·←` en (9,8) · feu à 4 cases |
| 165 | [1 · Village](http://127.0.0.1:4173/?debug=165&board=morning-165-1juzfu9) | 17 | 932 / 156 | 19 | Impasse `↓↓←↓·→` en (3,9), reste ↑ |
| 165 | [2 · Forêt](http://127.0.0.1:4173/?debug=165&board=morning-165-1juzfu9-1) | 17 | 35 / 0 | 0 | Rebond effacé `↓→←↑→↑→↓·↓` en (9,3) |
| 165 | [3 · Rivière](http://127.0.0.1:4173/?debug=165&board=morning-165-1juzfu9-2) | 17 | 435 / 0 | 0 | Marée `←→·↓` en (6,6) |
| 165 | [4 · Ville](http://127.0.0.1:4173/?debug=165&board=morning-165-1juzfu9-3) | 17 | 56 / 0 | 0 | Au rouge `←·↑` en (2,6) · feu à 3 cases |

### Grilles de l’acte V

| N° | Grille jouable | Min. | États / perdants | Refus | Observations et reproductions |
|---:|---|---:|---:|---:|---|
| 166 | [1 · Village](http://127.0.0.1:4173/?debug=166&board=morning-166-1kxbfec) | 16 | 271 / 0 | 0 | Aucune alerte locale. |
| 166 | [2 · Forêt](http://127.0.0.1:4173/?debug=166&board=morning-166-1kxbfec-1) | 16 | 410 / 3 | 14 | Impasse `←·↑` en (1,2), reste → |
| 166 | [3 · Rivière](http://127.0.0.1:4173/?debug=166&board=morning-166-1kxbfec-2) | 16 | 421 / 0 | 0 | Aucune alerte locale. |
| 166 | [4 · Ville](http://127.0.0.1:4173/?debug=166&board=morning-166-1kxbfec-3) | 16 | 82 / 0 | 0 | Leçon · Dans l’école<br>Cartable au coup 6 en (3,9)<br>Au rouge `·↓` en (5,1) · feu à 2 cases |
| 166 | [4 · Classe](http://127.0.0.1:4173/?debug=166&board=morning-166-1kxbfec-3-inside) | 5 | 15 / 0 | 0 | Fin en classe |
| 167 | [1 · Forêt](http://127.0.0.1:4173/?debug=167&board=morning-167-93s3xt) | 17 | 39 / 0 | 0 | Rebond effacé `←↓→↑←↓→↓·↓` en (3,4) |
| 167 | [2 · Rivière](http://127.0.0.1:4173/?debug=167&board=morning-167-93s3xt-1) | 16 | 1092 / 0 | 0 | Marée `←↑·←` en (3,4)<br>Cible 17 · écart toléré |
| 167 | [3 · Ville](http://127.0.0.1:4173/?debug=167&board=morning-167-93s3xt-2) | 16 | 85 / 0 | 0 | Bibliothèque au coup 14 · (5,8) → (5,1)<br>Entrée franchie `↓→↑←↓←↑→←↓←↓→·↑` en (5,9) · 5,8→5,1<br>Au rouge `↓→↑·←` en (9,4) · feu à 2 cases |
| 167 | [3 · Bibliothèque](http://127.0.0.1:4173/?debug=167&board=morning-167-93s3xt-2-inside) | 10 | 31 / 0 | 0 | Retour par la porte initiale |
| 168 | [1 · Village](http://127.0.0.1:4173/?debug=168&board=morning-168-1775ljy) | 16 | 130 / 0 | 0 | Aucune alerte locale. |
| 168 | [2 · Forêt](http://127.0.0.1:4173/?debug=168&board=morning-168-1775ljy-1) | 16 | 363 / 5 | 16 | Impasse `→↑·→` en (8,1), reste ← |
| 168 | [3 · Rivière](http://127.0.0.1:4173/?debug=168&board=morning-168-1775ljy-2) | 16 | 304 / 0 | 0 | Aucune alerte locale. |
| 168 | [4 · Ville](http://127.0.0.1:4173/?debug=168&board=morning-168-1775ljy-3) | 16 | 81 / 0 | 0 | Cartable au coup 11 en (4,4)<br>Au rouge `←↓→↑·←` en (9,5) · feu à 5 cases |
| 168 | [4 · Classe](http://127.0.0.1:4173/?debug=168&board=morning-168-1775ljy-3-inside) | 7 | 18 / 0 | 0 | Fin en classe |
| 169 | [1 · Forêt](http://127.0.0.1:4173/?debug=169&board=morning-169-qyr7kx) | 16 | 35 / 0 | 0 | Rebond effacé `↑←↑←↓←·↓` en (1,4) |
| 169 | [2 · Rivière](http://127.0.0.1:4173/?debug=169&board=morning-169-qyr7kx-1) | 16 | 607 / 6 | 19 | Impasse `↑→↓→↑→↑→·↓` en (8,1), reste ←<br>Marée `→↑→↑→↑→↓↑↓↑↓←↓·→` en (8,5) |
| 169 | [3 · Ville](http://127.0.0.1:4173/?debug=169&board=morning-169-qyr7kx-2) | 16 | 362 / 0 | 0 | Leçon · Les jumeaux |
| 170 | [1 · Village](http://127.0.0.1:4173/?debug=170&board=morning-170-1hjfue0) | 17 | 159 / 0 | 0 | Aucune alerte locale. |
| 170 | [2 · Ville](http://127.0.0.1:4173/?debug=170&board=morning-170-1hjfue0-1) | 17 | 623 / 0 | 0 | Cartable au coup 12 en (1,1) |
| 170 | [2 · Classe](http://127.0.0.1:4173/?debug=170&board=morning-170-1hjfue0-1-inside) | 8 | 17 / 0 | 0 | Fin en classe |
| 171 | [1 · Village](http://127.0.0.1:4173/?debug=171&board=morning-171-ynh3ed) | 17 | 101 / 6 | 8 | Impasse `→↓→↓→↓←↑→↓←↑→↑→·→` en (8,1), reste ↓ |
| 171 | [2 · Forêt](http://127.0.0.1:4173/?debug=171&board=morning-171-ynh3ed-1) | 17 | 833 / 2 | 10 | Chez mamie au coup 10 · (2,3) → (2,4)<br>Entrée franchie `←→↑←↑↓←↑→·↓` en (2,1) · 2,3→2,4<br>Impasse `→↑←→↑·→` en (8,1), reste ↓← |
| 171 | [2 · Chez mamie](http://127.0.0.1:4173/?debug=171&board=morning-171-ynh3ed-1-inside) | 9 | 37 / 0 | 0 | Retour par la porte initiale |
| 171 | [3 · Rivière](http://127.0.0.1:4173/?debug=171&board=morning-171-ynh3ed-2) | 17 | 1050 / 292 | 46 | Impasse `↓←↑↓↓←↓·→` en (6,9), reste ↑ |
| 171 | [4 · Ville](http://127.0.0.1:4173/?debug=171&board=morning-171-ynh3ed-3) | 17 | 378 / 0 | 0 | Aucune alerte locale. |
| 172 | [1 · Forêt](http://127.0.0.1:4173/?debug=172&board=morning-172-d15ylj) | 17 | 38 / 0 | 0 | Rebond effacé `↑·↑` en (4,5) |
| 172 | [2 · Rivière](http://127.0.0.1:4173/?debug=172&board=morning-172-d15ylj-1) | 17 | 1039 / 0 | 0 | Marée `↑↓→↑←↑→←·←` en (2,1) |
| 172 | [3 · Ville](http://127.0.0.1:4173/?debug=172&board=morning-172-d15ylj-2) | 17 | 820 / 0 | 0 | Cartable au coup 10 en (6,2) |
| 172 | [3 · Classe](http://127.0.0.1:4173/?debug=172&board=morning-172-d15ylj-2-inside) | 8 | 17 / 0 | 0 | Fin en classe |
| 173 | [1 · Village](http://127.0.0.1:4173/?debug=173&board=morning-173-17y420o) | 17 | 58 / 0 | 0 | Aucune alerte locale. |
| 173 | [2 · Forêt](http://127.0.0.1:4173/?debug=173&board=morning-173-17y420o-1) | 17 | 319 / 1 | 6 | Impasse `←↓↑↓·↓` en (1,4), reste → |
| 173 | [3 · Rivière](http://127.0.0.1:4173/?debug=173&board=morning-173-17y420o-2) | 17 | 262 / 87 | 32 | Impasse `←↑←↑↑·↑` en (5,6), reste →← |
| 173 | [4 · Ville](http://127.0.0.1:4173/?debug=173&board=morning-173-17y420o-3) | 17 | 104 / 0 | 0 | Cartable au coup 8 en (7,5)<br>Au rouge `←↓←↑→↓→↓·→` en (4,8) · feu à 3 cases |
| 173 | [4 · Classe](http://127.0.0.1:4173/?debug=173&board=morning-173-17y420o-3-inside) | 7 | 16 / 0 | 0 | Fin en classe |
| 174 | [1 · Village](http://127.0.0.1:4173/?debug=174&board=morning-174-iaa4hn) | 17 | 142 / 0 | 0 | Leçon · La porte de côté<br>Boulangerie au coup 12 · (1,7) → (1,4)<br>Entrée franchie `↑←↓→→↓←↓←→↑·←` en (8,7) · 1,7→1,4 |
| 174 | [1 · Boulangerie](http://127.0.0.1:4173/?debug=174&board=morning-174-iaa4hn-inside) | 11 | 38 / 0 | 0 | Retour par E |
| 174 | [2 · Forêt](http://127.0.0.1:4173/?debug=174&board=morning-174-iaa4hn-1) | 17 | 33 / 0 | 0 | Rebond effacé `↑→↓←↓→↓·↓` en (8,4)<br>Tronc sans virage visible `↑→↓←↓←↑→↑·←` en (4,1) |
| 174 | [3 · Rivière](http://127.0.0.1:4173/?debug=174&board=morning-174-iaa4hn-2) | 17 | 311 / 96 | 48 | Impasse `↑→↓→↑←↑→↓↑←↑→↑·↑` en (4,3), reste →←<br>Marée `↑→↓→↑←↓↑·→` en (1,5) |
| 174 | [4 · Ville](http://127.0.0.1:4173/?debug=174&board=morning-174-iaa4hn-3) | 17 | 199 / 0 | 0 | Aucune alerte locale. |
| 175 | [1 · Forêt](http://127.0.0.1:4173/?debug=175&board=morning-175-143hr9l) | 18 | 474 / 8 | 28 | Impasse `↓→←·←` en (2,9), reste → |
| 175 | [2 · Rivière](http://127.0.0.1:4173/?debug=175&board=morning-175-143hr9l-1) | 18 | 425 / 0 | 0 | Aucune alerte locale. |
| 175 | [3 · Ville](http://127.0.0.1:4173/?debug=175&board=morning-175-143hr9l-2) | 17 | 68 / 0 | 0 | Cartable au coup 12 en (8,8)<br>Arrêt interdit au vert `↑←←↓→↑→↑→↓←↓→↑←·↑` en (6,8)<br>Au rouge `↑·←` en (9,1) · feu à 3 cases |
| 175 | [3 · Classe](http://127.0.0.1:4173/?debug=175&board=morning-175-143hr9l-2-inside) | 7 | 13 / 0 | 0 | Fin en classe |
| 176 | [1 · Village](http://127.0.0.1:4173/?debug=176&board=morning-176-1orx6a5) | 18 | 86 / 0 | 0 | Aucune alerte locale. |
| 176 | [2 · Forêt](http://127.0.0.1:4173/?debug=176&board=morning-176-1orx6a5-1) | 18 | 33 / 0 | 0 | Rebond effacé `←←↓↓→↑·←` en (9,8) |
| 176 | [3 · Rivière](http://127.0.0.1:4173/?debug=176&board=morning-176-1orx6a5-2) | 17 | 535 / 0 | 0 | Cible 18 · écart toléré |
| 176 | [4 · Ville](http://127.0.0.1:4173/?debug=176&board=morning-176-1orx6a5-3) | 18 | 348 / 0 | 0 | Bibliothèque au coup 10 · (3,6) → (5,6)<br>Entrée franchie `↓←↑←↓·→` en (1,6) · 3,6→5,6 |
| 176 | [4 · Bibliothèque](http://127.0.0.1:4173/?debug=176&board=morning-176-1orx6a5-3-inside) | 11 | 35 / 0 | 0 | Retour par la porte initiale |
| 177 | [1 · Forêt](http://127.0.0.1:4173/?debug=177&board=morning-177-19l897g) | 18 | 399 / 3 | 20 | Impasse `→↓←→←·←` en (7,9), reste ↑ |
| 177 | [2 · Rivière](http://127.0.0.1:4173/?debug=177&board=morning-177-19l897g-1) | 18 | 193 / 0 | 0 | Aucune alerte locale. |
| 177 | [3 · Ville](http://127.0.0.1:4173/?debug=177&board=morning-177-19l897g-2) | 18 | 88 / 0 | 0 | Cartable au coup 11 en (2,2)<br>Au rouge `←←↓→·↑` en (3,9) · feu à 2 cases |
| 177 | [3 · Classe](http://127.0.0.1:4173/?debug=177&board=morning-177-19l897g-2-inside) | 7 | 16 / 0 | 0 | Fin en classe |
| 178 | [1 · Village](http://127.0.0.1:4173/?debug=178&board=morning-178-1s4azvd) | 18 | 413 / 0 | 0 | Aucune alerte locale. |
| 178 | [2 · Forêt](http://127.0.0.1:4173/?debug=178&board=morning-178-1s4azvd-1) | 18 | 58 / 0 | 0 | Chez mamie au coup 10 · (6,8) → (6,8)<br>Rebond effacé `→↑→↓·←` en (9,5) |
| 178 | [2 · Chez mamie](http://127.0.0.1:4173/?debug=178&board=morning-178-1s4azvd-1-inside) | 11 | 31 / 0 | 0 | Retour par la porte initiale |
| 179 | [1 · Village](http://127.0.0.1:4173/?debug=179&board=morning-179-a4z1tv) | 18 | 290 / 0 | 0 | Café au coup 9 · (7,3) → (9,3)<br>Entrée franchie `→↓→↑→↑←·↓` en (7,1) · 7,3→7,4 |
| 179 | [1 · Café](http://127.0.0.1:4173/?debug=179&board=morning-179-a4z1tv-inside) | 10 | 27 / 0 | 0 | Retour par la porte initiale |
| 179 | [2 · Forêt](http://127.0.0.1:4173/?debug=179&board=morning-179-a4z1tv-1) | 18 | 316 / 4 | 15 | Impasse `↓←→·←` en (7,9), reste ↑→<br>Tronc sans virage visible `←↓→↑→↑↑←↓←·↑` en (1,9) |
| 179 | [3 · Rivière](http://127.0.0.1:4173/?debug=179&board=morning-179-a4z1tv-2) | 18 | 570 / 0 | 0 | Aucune alerte locale. |
| 179 | [4 · Ville](http://127.0.0.1:4173/?debug=179&board=morning-179-a4z1tv-3) | 18 | 403 / 0 | 0 | Aucune alerte locale. |
| 180 | [1 · Village](http://127.0.0.1:4173/?debug=180&board=morning-180-11alk7q) | 18 | 437 / 0 | 0 | Aucune alerte locale. |
| 180 | [2 · Forêt](http://127.0.0.1:4173/?debug=180&board=morning-180-11alk7q-1) | 18 | 39 / 0 | 0 | Rebond effacé `→↑→↑→·→` en (4,2)<br>Tronc, trajet effacé `→↑→↑→↑→↓→↓←↑←·↑` en (6,4) |
| 180 | [3 · Rivière](http://127.0.0.1:4173/?debug=180&board=morning-180-11alk7q-2) | 18 | 366 / 0 | 0 | Aucune alerte locale. |
| 180 | [4 · Ville](http://127.0.0.1:4173/?debug=180&board=morning-180-11alk7q-3) | 18 | 80 / 0 | 0 | Cartable au coup 5 en (4,8)<br>Arrêt interdit au vert `←↓·←` en (4,6)<br>Au rouge `→↓←↑↑→↑·↓` en (2,3) · feu à 3 cases |
| 180 | [4 · Classe](http://127.0.0.1:4173/?debug=180&board=morning-180-11alk7q-3-inside) | 8 | 18 / 0 | 0 | Fin en classe |

<a id="methode"></a>
## Méthode et limites

- **Couverture.** 72 journées à une étape, 61 à deux, 34 à trois et 13 à quatre. Les 348 étapes principales, la ligne B du N162 et les 40 intérieurs donnent 389 grilles distinctes. Les deux lignes du N162 demandent 32 coups chacune. Les 180 journées totalisent 4 884 coups optimaux avec une seule ligne au choix.
- **Résolution.** Validation structurelle et exploration de 87 014 états locaux accessibles depuis les départs, y compris les états que le jeu protège ensuite. Un second parcours du graphe a recalculé les états gagnants à rebours. Les deux parcours utilisent la même physique. Aucune boucle de redirection détectée. Les 389 minima correspondent aux données et sont uniques par grille. Seize étapes s’écartent d’un coup de la cible de conception, aucune de plus d’un.
- **Parcours complets.** 181 passages dans la session avec rendu et son simulés, les deux lignes du N162 incluses. Les 4 916 commandes optimales ont mené aux résultats attendus. Vérification séparée de 5 097 préfixes de sauvegarde, départs et arrivées compris, et de la direction d’indice aux positions intermédiaires. Les feux sont franchis au vert. Les délais simulés ne mesurent pas le temps humain.
- **Utilité des cases.** 4 824 retraits unitaires sur des copies en mémoire avec l’outil de revue existant. Aucun retrait classé sans effet par ses critères. Un changement de trajet, de choix ou de coût suffit, et certains passages sont reconnus par leur traversée. Les 218 meubles intérieurs changent le minimum ou empêchent la résolution si on les retire. Ces tests ne garantissent pas l’intérêt pédagogique d’un obstacle.
- **Mouvements rejetés.** Observation en mémoire des chemins normalement effacés lors d’un refus, sans modifier les fichiers du moteur. Les exemples partent d’états récupérables. Le comptage local ne pondère pas les détours par leur probabilité. Pour une visite déclenchée en cours de séquence, terminer la pièce puis reprendre les flèches extérieures. Au feu, attendre le vert pour les coups préparatoires.
- **Interface.** Les sept captures ont été rapprochées des grilles. Les 39 bulles françaises sur 35 journées ont été ouvertes sur leur grille avec Chromium en mode debug, à 1 366 × 768 et 390 × 844. Aucun texte tronqué, bouton hors écran ou chevauchement de la cible selon les mesures effectuées. Le déclenchement a été contrôlé séparément par les sessions simulées. Les 389 grilles n’ont pas fait l’objet d’une partie manuelle filmée. La fluidité, les autres navigateurs, la compréhension par les enfants et l’équilibrage perçu restent à apprécier.
- **Confidentialité des essais.** Parties et sauvegardes de test en mémoire. Aucun changement aux données de campagne, à la progression personnelle ni aux règles.

### Fichiers de référence

[Campagne B](CAMPAGNE-B.md) · [Assemblage](../v2/src/levels/index.ts) · [Physique et solveur](../v2/src/core/index.ts) · [Session](../v2/src/app/session.ts) · [Reprise et visites](../v2/src/app/save.ts) · [Leçons](../v2/src/app/lessons.ts) · [Objectifs](../v2/src/ui/objectives.ts) · [Rendu](../v2/src/game/presentation.ts) · [Revue des grilles](../v2/tools/adventure.ts)
