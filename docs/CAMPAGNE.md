# Le chemin de Mika

> Archive de la version à 150 niveaux. Voir [la campagne B](CAMPAGNE-B.md) pour les 180 journées jouables.

Mika habite un village enneigé, assez loin de l’école. Chaque matin, elle retrouve une rue changée par le gel. Au début, elle apprend à se servir d’un arbre pour tourner au bon endroit. Bien plus tard, elle doit prendre le bus, passer à la boulangerie et trouver le temps d’embrasser mamie.

**Les actes I et II sont jouables.** Les 150 niveaux couvrent 224 grilles et permettent de gagner 450 cloches. Le troisième acte reste à concevoir et n’apparaît pas sur la carte.

| Acte | Niveaux | Nombre | Grilles par niveau | Lieux | État |
| --- | --- | ---: | --- | --- | --- |
| I · Les matins du village | 1–76 | 76 | 1 | Les quatre quartiers du village | Jouable |
| II · Le trajet en bus | 77–150 | 74 | 2 | Village, forêt, rivière, ville | Jouable |
| III · Jusqu’à la cour | 151–224 | 74 | 1 à 3 | Itinéraires combinés, montagne, école | Prévu |

## Le rythme recherché

Un joueur doit avoir le temps de comprendre une règle, de réussir sans aide, puis de découvrir une autre façon de s’en servir. Quand la prochaine surprise commence à manquer, on change la question posée au joueur. Un interrupteur peut ouvrir un passage, puis servir à recréer un mur. Ce changement vaut plusieurs puzzles sans ajouter une seule icône à l’écran.

La première esquisse de 60 niveaux réservait 12, 15, 15 et 18 grilles aux quatre familles. L’acte I passe à **16, 18, 20 et 22**. Ce temps supplémentaire sert aux interactions, aux erreurs récupérables et aux puzzles de synthèse. Les 36 grilles stratégiques précédentes restent présentes. Les 40 nouvelles sont fixes et ont un titre français et anglais.

### Acte I · Les quatre quartiers

| Niveaux | Quartier et apprentissage | Glissades optimales | Fausses pistes | Cloches possibles |
| --- | --- | ---: | ---: | ---: |
| 1–16 | Premier gel · les maisons | 2–8 | 1–10 | 48 |
| 17–34 | Raccourci enneigé · les sentiers | 5–11 | 5–15 | 54 |
| 35–54 | Le vent du canal · les hauteurs | 7–15 | 8–18 | 60 |
| 55–76 | Dernière sonnerie · la place | 9–20 | 10–26 | 66 |

Les intervalles donnent le minimum et le maximum observés. La règle du chapitre reste lisible grâce à un décor et une variation musicale propres à chaque quartier. Le fond d’écran et les bords du plateau changent de teinte sans modifier les collisions.

| Niveau | Ce que Mika découvre ou réutilise |
| ---: | --- |
| 1 | Trois bulles présentent Mika, l’école et le premier obstacle. Glisser à droite puis monter. |
| 5 | Repérer le bon obstacle pour s’aligner avec la sortie. |
| 10 | Accepter un détour pour trouver un meilleur angle. |
| 12 puis 16 | Une courte respiration, puis la première synthèse en huit glissades. |
| 17 | La neige arrête Mika sur place. La bulle désigne le premier tas. |
| 22 | Enchaîner deux arrêts sur neige. |
| 28 | Reprendre ses repères après une erreur. Repasser sur la neige reste possible pour se rétablir. |
| 34 | Organiser trois arrêts et choisir entre quinze fausses pistes. |
| 35 | Une flèche dévie Mika en pleine glissade. |
| 41 | Suivre deux rafales pendant une seule glissade. |
| 47 | Anticiper où la rafale déposera Mika dans la neige. |
| 54 | Prévoir une route de quinze glissades avec vent et neige. |
| 55 | Une plaque ouvre une grille. Un autre passage la referme. |
| 61 | Traverser la grille ouverte, la refermer, puis s’y arrêter au retour. |
| 66 | Distinguer deux paires indépendantes avec un cercle et une croix. |
| 71 | Relier les deux paires à une déviation et à un arrêt sur neige. |
| 76 | Résoudre la synthèse en vingt glissades. Les vingt-six fausses pistes restent récupérables. |

Les bulles apparaissent aux niveaux **1, 17, 35, 41, 47, 55, 61 et 66**. Elles visent une case réelle. Les autres paliers reposent sur la disposition des cases. Les options permettent de revoir les explications.

### Pourquoi le nombre de coups redescend

On donne du poids à la découverte d’une règle. Ce coût décroît quand la règle devient familière. Chaque nouvelle famille commence ainsi avec un trajet plus court et moins de choix à lire.

```text
indice = glissades optimales + 0,5 × fausses pistes + découverte + interaction
```

- Une fausse piste est une arrivée distincte accessible depuis une étape optimale, qui coûte au moins une glissade supplémentaire même en corrigeant parfaitement. Les retours directs à des états déjà parcourus, commandes bloquées et impasses sont exclus. La position de Mika et l’état des grilles comptent ensemble.
- La découverte vaut 2 points pour la neige, 3 pour le vent, 4 pour le premier interrupteur et 3 pour la deuxième paire. Le poids vaut successivement 100 %, 75 %, 50 %, 25 %, puis zéro sur les grilles qui utilisent la règle. Deux tas sur une même grille ne doublent rien.
- L’interaction vaut 2 points si une déviation mène dans la neige pendant la même glissade optimale. Deux symboles simplement présents sur la carte ne suffisent pas.

| Transition | Glissades | Fausses pistes | Indice avant → après | Allègement |
| --- | ---: | ---: | ---: | ---: |
| 16 → 17 · neige | 8 → 5 | 10 → 5 | 13 → 9,5 | 27 % |
| 34 → 35 · vent | 11 → 7 | 15 → 8 | 18,5 → 14 | 24 % |
| 54 → 55 · interrupteur | 15 → 9 | 17 → 10 | 23,5 → 18 | 23 % |
| 65 → 66 · double paire | 15 → 11 | 21 → 13 | 25,5 → 20,5 | 20 % |

Dans l’acte I, le solveur vérifie un allègement de 15 à 30 % aux introductions. Les respirations prévues aux niveaux 12, 21, 28, 41, 46, 49, 52 et 61 réduisent l’indice de 5 à 15 %. Ailleurs, la hausse est limitée à 25 % de la valeur précédente plus un demi-point. Un quart de point de baisse est toléré lors de l’apprentissage. Chaque finale doit dépasser tous les scores de son chapitre.

Cet indice guide la conception. Il n’affecte ni les cloches, ni le chronomètre, ni les déblocages. Avant d’ajuster les poids, faire jouer des personnes découvrant le jeu, en particulier autour des quatre transitions. Observer où elles hésitent, combien de fois elles annulent, quand elles demandent un indice et si elles savent expliquer le nouvel obstacle. Un trajet évident à l’œil peut rester long pour le solveur.

### Chaque obstacle doit servir

Le contrôle retire chaque élément séparément et résout à nouveau le niveau. Sur les **545 éléments** de l’acte I, 291 retraits rendent l’école inaccessible, 231 révèlent un raccourci et 23 allongent la solution. Une variante de même longueur est refusée. Le solveur vérifie également les paires complètes, l’usage des virages, l’unicité de la solution optimale et la possibilité de revenir de toute erreur. Une rotation, une symétrie ou un échange des symboles ne suffit pas à faire une nouvelle grille.

Pour examiner le niveau 61 depuis `v2`, exécuter `npm run audit:levels -- 61`. Le rapport affiche les coordonnées à partir de 1, la route, les effets de chaque retrait et le coût des détours. Lancer `npm run audit:levels` pour comparer toute la courbe et `npm run validate` pour faire appliquer les critères.

## Acte II · Le trajet en bus

Chaque niveau commence sur une grille où Mika doit attraper le bus. Le plateau glisse vers la gauche pendant 690 ms, puis Mika rejoint l’école sur la deuxième grille. L’option de réduction des animations rend ce passage immédiat. La destination est fixe, donc additionner les deux solutions minimales donne le meilleur trajet complet.

Le bus enregistre la première étape. **Annuler** et **Rejouer** agissent sur l’étape en cours. En pause, on peut aussi repartir du début du trajet. Les glissades et le temps s’additionnent, sauf pendant les explications, la pause et le passage en bus. La sonnerie n’empêche jamais de terminer. Les cloches sont attribuées à l’école.

| Niveaux | Chapitre | Glissades optimales | Fausses pistes | Indice final |
| --- | --- | ---: | ---: | ---: |
| 77–92 | Le bus des sapins | 13–23 | 16–26 | 34 |
| 93–110 | Les ponts du givre | 13–24 | 14–26 | 37 |
| 111–130 | Chez mamie | 15–24 | 18–30 | 39 |
| 131–150 | La ville s’éveille | 15–27 | 16–28 | 41 |

Les deux étapes comptent pour une seule découverte. Le poids décroît sur quatre trajets utilisant la règle. Le bus, la rivière, le café, l’ordre des courses, la visite et les feux décalés valent chacun 2 points. Le tunnel, les deux familles de ponts, les feux et le sens unique valent chacun 3 points. Le croissant vaut 1 point et la voiture 4. L’enchaînement vent-neige est désormais familier. Une introduction réduit l’indice de 35 % au maximum. Une respiration peut le réduire de 25 %. Les quatre finales atteignent chacune le sommet de leur chapitre.

Sur **1 089 éléments** testés dans l’acte II, 453 retraits coupent le trajet, 562 créent un raccourci et 74 allongent la solution. Le solveur trouve 1 381 glissades optimales au total. Ces mesures ne remplacent pas une partie avec de nouveaux joueurs.

| Niveau | Grilles | Lieu | Nouveauté ou défi |
| ---: | ---: | --- | --- |
| 77 | 2 | Village | Rejoindre le bus. La première grille glisse vers la gauche et révèle la suite. |
| 80 | 2 | Village | Coordonner deux courts parcours familiers. |
| 83 | 2 | Forêt | Nouveau biome, repères en bois et sentiers entre les sapins. |
| 86 | 2 | Forêt | Traverser un tunnel dont les deux extrémités sont marquées. |
| 89 puis 92 | 2 | Forêt | Combiner la sortie du tunnel avec le vent, puis synthèse. |
| 93 | 2 | Rivière | Suivre les berges. La rivière dessine des couloirs infranchissables. |
| 95 | 2 | Rivière | Abaisser un premier pont. |
| 100 puis 103 | 2 | Rivière | Commander plusieurs ponts, puis orienter un pont pivotant. |
| 107 puis 110 | 2 | Rivière | Mêler traversées et règles connues, puis finale des berges. |
| 111 | 2 | Village | Récupérer un café avant de rejoindre le bus. |
| 115 puis 119 | 2 | Boulangerie | Chercher un croissant, puis plusieurs objets. |
| 123 puis 126 | 2 | Chez mamie | Respecter un ordre, apporter le petit déjeuner et faire un bisou à mamie. |
| 130 | 2 | Village | Dernière tournée avant la ville. |
| 131 | 2 | Ville | Découvrir les rues et les immeubles qui remplacent visuellement les rochers. |
| 133 puis 137 | 2 | Ville | Les feux changent au tour par tour, puis se décalent entre carrefours. |
| 141 | 2 | Ville | Des voitures suivent un cycle prévisible. Montrer leur prochain déplacement. |
| 146 puis 150 | 2 | Ville | Rues à sens unique, puis traversée complète de la ville. |

### Lire et vérifier un trajet

Depuis `v2`, lancer `npm run audit:levels -- 126`. Le rapport montre les deux grilles, les directions optimales et le coût de chaque retrait, par étape et sur le trajet complet. Les parcours sont définis dans [act2.ts](../v2/src/levels/act2.ts).

| Cases | Effet |
| --- | --- |
| `S`, `G` | Départ et destination. La première destination est le bus, la seconde l’école. |
| `o` | Les deux entrées du tunnel communiquent et conservent la direction. |
| `~`, `p/P`, `r/R` | Eau infranchissable, commande et pont-levis, commande et pont pivotant. Le pont pivotant commence à l’horizontale. |
| `c`, `k`, `m` | Café, croissant et visite chez mamie. La destination attend toutes les courses de la grille. En mode ordonné, passer trop tôt sur une course oblige à y revenir. |
| `t`, `u`, `C` | Feux en phases opposées et voiture. Une glissade acceptée inverse les feux et déplace la voiture d’une case en alternance. Mika ne peut pas finir sur sa prochaine case. |
| `1` à `4` | Entrée à sens unique vers le haut, la droite, le bas ou la gauche. |

## Acte III · Projet de trajets à trois grilles à partir du niveau 151

| Niveau | Lieu | Nouveauté ou défi à prototyper |
| ---: | --- | --- |
| 151 | Village → forêt → ville | Premier trajet de trois grilles avec des règles familières. |
| 155 | Plusieurs lieux | Répartir les étapes d’une même mission sur le trajet. |
| 158 | Montagne | Nouveau biome, relief et repères en altitude. |
| 160 puis 164 | Montagne | Introduire la glace fragile, puis un saut à réception prévisible. |
| 166 | Montagne | Synthèse des passages alpins. |
| 167 puis 171 | Plusieurs lieux | Transporter une clé, puis distinguer plusieurs clés. |
| 175 puis 180 | Plusieurs lieux | Une commande agit sur la grille suivante. Relier ensuite trois interactions visibles. |
| 184 | Plusieurs lieux | Finale des commandes à distance. |
| 185 puis 190 | Carrefour | Choisir une sortie, puis un transport. |
| 194 puis 199 | Carrefour | Le point d’arrivée dépend du départ. Proposer un itinéraire alternatif. |
| 204 | Carrefour | Synthèse des choix d’itinéraire. |
| 205 | École | Entrer sur le dernier site et reconnaître les repères de la cour. |
| 208 puis 213 | École | Déplacer des casiers, puis combiner les familles déjà maîtrisées. |
| 218 | Chez mamie | Dernière visite avant le grand trajet. |
| 222 puis 224 | École | Défis de maîtrise puis arrivée à l’école. À trois cloches par trajet, la campagne complète en compterait 672. |

### Exemple d’un trajet de l’acte III

| Étape | Objectif | Règles mises en avant | Cible indicative |
| --- | --- | --- | ---: |
| Village | Récupérer le croissant | Glace et arrêts sur neige | 8 glissades |
| Forêt | Rejoindre le bus | Vent et tunnel | 10 glissades |
| Ville | Atteindre l’école | Interrupteurs et sens uniques | 9 glissades |

Le total illustratif est de 27 glissades. Chaque biome peut réutiliser les règles acquises et avoir plusieurs mécaniques propres. Une grille en montre une sélection pour garder un trajet lisible sur téléphone. Une grille courte peut aussi revenir après un grand voyage.

### Conditions avant de livrer un trajet

1. Afficher l’étape, la destination et les objets utiles. Mettre en pause les commandes et le chrono durant la transition horizontale, nettement sous deux secondes, et proposer un changement direct avec les animations réduites.
2. Sauvegarder chaque arrivée et l’inventaire. Permettre d’annuler et de recommencer l’étape ou le trajet complet. Un point de reprise doit toujours laisser une solution.
3. Résoudre le trajet entier dès qu’une décision change la grille suivante. Le coût minimal local peut faire perdre un raccourci ultérieur. Inclure sortie, inventaire, commandes et cycles dans l’état de recherche. Les indices suivent le même modèle.
4. Donner un exemple sûr et une bulle bilingue lors d’une découverte. Maintenir la sonnerie indicative et le jeu sans limite de temps. Éviter de cumuler découverte de biome, nouvelle commande et nouveau type de trajet sur la même grille.
5. Continuer à fonctionner en site statique, sans compte, service payant ou dépendance réseau en jeu. Garder le chat du village et les variantes cosmétiques comme pistes facultatives.

## Interface, sauvegarde et ajout de niveaux

Les onglets **Jeu**, **Vidéo**, **Audio** et **Autres** regroupent les options. Les flèches gauche et droite, Début et Fin changent d’onglet. Tab rejoint les réglages. L’effacement et la restauration demandent confirmation. Quitter un niveau se fait depuis la pause. Les boutons dépendent des capacités de l’appareil pour les vibrations et le plein écran.

Les fichiers de [niveaux](../v2/src/levels/) regroupent les grilles par chapitre. Le [catalogue](../v2/src/levels/chapters.ts) calcule les bornes, le quartier et la musique. Pour insérer une grille, choisir une clé permanente, un titre dans chaque langue, le nombre optimal et les lignes. En cas de modification du tracé, donner une nouvelle clé. Vérifier la courbe, les bulles et la carte. Les tests des jalons et ce document doivent suivre tout déplacement volontaire.

La sauvegarde locale conserve la clé de stockage `school-is-cool:v2`. Le format 3 mémorise l’ordre des clés. Les records des 36 grilles stratégiques suivent leur tracé, même après déplacement. Les nouveaux niveaux accessibles restent sans cloche jusqu’à leur résolution. Les records du premier format V2, calculés sur des tracés différents, restent archivés. Après une finale de l’acte I enregistrée sans trajet en cours, Continuer mène au premier bus. Les trajets sont rejoués avant reprise pour reconstruire les courses et l’état de la circulation. Le jeu HTML de `v1/` reste indépendant.
