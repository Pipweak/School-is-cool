# School is Cool V2 — Plan de correction de la campagne B

Ce suivi reprend les priorités du rapport initial sur `Tests-campagne-B.csv` et les décisions prises pendant les essais. Le fonctionnement déjà livré et les liens de test sont détaillés dans [CAMPAGNE-B.md](CAMPAGNE-B.md).

**À tester** — [Maison de Mika au niveau 30](http://127.0.0.1:4173/?debug=30). Les [essais des impasses](IMPASSES-B.md) restent prévus en fin de campagne.

## P1 — Mécaniques fondamentales

La numérotation suit le rapport initial. Les marées et les écluses ont été traitées avant les routes.

| Lot | Pilote | Travail et état |
| --- | --- | --- |
| 1. Rivières | 86 | Validé sur 71 grilles. Chenal continu, pontons, radeau animé, banquise fine et reflets. [PR #7](https://github.com/Pipweak/School-is-cool/pull/7) fusionnée. |
| 2. Routes | 137 | **Cinq configurations validées sur 33 grilles.** Minima conservés, deux passages obligatoires par rue et reprise manuelle au vert. [Essais par niveau](ROUTES-B.md). |
| 3. Marées | 122 | Validé sur 25 grilles. Cycle de trois glissades, dimensions variables, vagues progressives, déplacement pendant la transition et arrêt sur la dernière case sûre. PR #7 fusionnée. |
| 4. Écluses | 141 prévu, 146 retenu | Validé sur 17 grilles. Roue activée par glissade, bras de 1 à 3 cases, transfert réversible et raccords avec la rivière. Introduction au 141. [PR #8](https://github.com/Pipweak/School-is-cool/pull/8) ouverte en brouillon au dernier suivi. |
| 5. Bâtiments | 65 | 65 validé. Fondu généralisé à 45 intérieurs, dont 37 avec retour manuel et 8 classes. Les 19 tracés rééquilibrés conservent les minima. Le signalement du 76 reste à identifier. Sa grille actuelle ne contient aucun bâtiment à visiter. |
| 6. Impasses | [75](http://127.0.0.1:4173/?debug=75) | 75 validé. Les 36 grilles encore concernées ont été corrigées. Aucune impasse détectée sur les 394 grilles. Minima conservés, validation en jeu à poursuivre. |
| 7. Cartable | 30 | Maquette validée et intégrée. Chambre 5 × 5, cartable près du lit, retour manuel après fondu. Minimum de 11 glissades. |

## P2 — Mécaniques à enrichir ou simplifier

**Clôturée et validée par Vincent.** Les huit derniers niveaux à bornes ont été testés et acceptés. La clé et le portail (114) ainsi que le choix du bus (162) restent en pause, hors P3. Le levier du 146 a été traité en P1.

Au commit `5f3a697`, les 395 grilles ont passé la validation et les 851 tests ont réussi. Les 14 grilles à bornes ont chacune une solution optimale unique et aucune impasse sur 1 072 positions accessibles. Les 17 activations et leur annulation ont été vérifiées dans Chromium.

Les huit mécaniques couvrent 258 grilles sur 140 niveaux. Le [tableau interactif](http://127.0.0.1:4173/p2.html) rassemble les 337 essais des [sept premières mécaniques](TESTS-P2.md) et les 17 essais des [bornes](ROUTES-B.md#bornes). Les touches indiquées déclenchent l’action après les éventuels tutoriels.

| Niveau | Piste | État |
| --- | --- | --- |
| [24](http://127.0.0.1:4173/?debug=24&start=trial) | Bonhomme de neige, poudreuse légère et arrêt au premier choc. | 91 grilles · ↓ |
| [55](http://127.0.0.1:4173/?debug=55&start=trial) | Monte-charge à contrepoids. La caisse reste bloquante et le plancher distant remonte au bruit de la chaîne. | 39 grilles · → |
| [60](http://127.0.0.1:4173/?debug=60&start=trial) | Demi-tronc givré et déviation à angle droit. La sortie de gauche est bloquée. | 90 grilles · ↓ |
| [94](http://127.0.0.1:4173/?debug=94&start=trial) | Tension sur la première case, rupture et accélération vers la seconde en une glissade. | 32 grilles · ↓ puis ↑ |
| [106](http://127.0.0.1:4173/?debug=106&start=trial) | Courant, sillage et flèche bleue en relief. Dérive à droite sur cette grille. Chaque grille conserve sa direction. | 55 grilles · ↑ puis ↑ |
| 114 | Réévaluer l’utilité de la clé et du portail, y compris leur éventuel retrait. | En pause sur décision de Vincent |
| [118](http://127.0.0.1:4173/?debug=118&start=trial) | Le renard suit le trajet précédent de Mika avec des empreintes et des pas feutrés. | 23 grilles · ← puis ↓ |
| 146 | Le levier existant en forêt débloque la roue. Le transfert se commande sur la roue. | Traité avec les écluses. Pas de nouveau levier prévu. |
| [157](http://127.0.0.1:4173/?debug=157&start=bollards), [159](http://127.0.0.1:4173/?debug=159&start=bollards), [163](http://127.0.0.1:4173/?debug=163&start=bollards) | Bornes escamotables, variante C. Le bouton jaune inverse les passages. | Trois pilotes validés en jeu. |
| [165](http://127.0.0.1:4173/?debug=165&start=bollards), [168](http://127.0.0.1:4173/?debug=168&start=bollards), [175](http://127.0.0.1:4173/?debug=175&start=bollards) | Bornes indispensables sur les trois [parcours révisés](ROUTES-B.md#bornes). | Étape 4 validée en jeu. |
| 158, 160, 164, 166, 167, 173, 177 et 180 | Même bouton, bornes animées et son sur les huit autres déviations. | Étape 5 validée en jeu. [Rejouer les 14 niveaux](http://127.0.0.1:4173/p2.html?piece=bollards). |
| 162 | Étudier la suppression du choix de bus au profit d’un trajet cohérent. | En pause sur décision de Vincent |
| [169](http://127.0.0.1:4173/?debug=169&start=trial) | Miko, ami de Mika. Salut, deux notes sans voix et tutoriel bilingue. Les deux enfants rejoignent l'école. | 7 grilles · après OK puis ↑ |

## P3 — Tutoriels et narration

**P3.1 et P3.2 validées par Vincent et clôturées.** Les [liens de test FR et EN](TESTS-P3.2.md) couvrent 50 bulles sur 33 niveaux. Le [tableau P3](P3-TUTORIELS-B.md) conserve l’audit initial, les textes validés et le bilan des contrôles.

Les contrôles ont porté sur les 395 grilles, les déclenchements, la lisibilité, la reprise de partie et les accès directs depuis l’Atlas.

| Niveaux | Objectifs validés |
| --- | --- |
| 1 | P3.1 validée. Quatre bulles natives sur Mika, l’école, l’obstacle et le déplacement avec fantôme de destination. |
| 6, 11, 17, 36 | Harmoniser les titres et les termes. Présenter la grille avant le bouton au 11. Au 17, entourer ensemble un bouton et la grille du même symbole. |
| 46 | Distinguer la raison du trajet en bus, l’arrivée en forêt et l’introduction des tunnels. |
| 65 | Répartir le tutoriel entre la façade et l’intérieur de la boulangerie. |
| 80, 98 | Présenter le café une seule fois et supprimer le doublon. |
| 110, 134 | Présenter Mamie au 110, cibler sa maison et retirer la seconde introduction. |
| 137 à 166 | Vérifier les premières rencontres et les étapes accessibles dans l’Atlas, notamment les cas ci-dessous. |
| 150 | Relier la bibliothèque à l’emprunt d’un livre d’exercices. |

Repères pour les tutoriels signalés comme absents ou difficiles à retrouver

- **137 et 138** — Feu prévu en Ville à la troisième étape du 137. Pas de leçon distincte au 138. Vérifier une première arrivée normale et le lien de test direct.
- **141 et 146** — L’écluse apparaît dès la première grille du 141. Au 146, le levier précède le rappel sur la roue en rivière.
- **157, 159 et 163** — Le [tutoriel du 157](http://127.0.0.1:4173/?debug=157&board=road-157) montre le bouton et les deux passages. Les liens des pilotes dans le tableau ouvrent la ville à la position de la maquette. Au 157, jouer → pour franchir les deux passages en une glissade. Au 159, jouer ↓ ← → pour déclencher deux inversions. Au rouge, Mika s’arrête au trottoir après la seconde activation. Au 163, jouer ↑ → puis annuler pour contrôler les deux passages éloignés. Les minima des trois grilles restent de 15, 16 et 16 glissades.
- **166** — Quatrième étape en Ville, puis intérieur de l’école.

## P4 — Interface et animations

**P4.1 clôturée et validée par Vincent.** La variante A couvre les 110 trajets à plusieurs étapes et les 6 trajets à une étape avec visite, soit 331 grilles. Les 64 parcours simples restent inchangés. Les médaillons sont à droite en paysage et sous la grille en portrait. Les objectifs figurent dans le compteur, sans bandeau. Les visites restent rattachées à leur étape, sauf la classe qui active l’école. Les médaillons suivent le trajet sans permettre de sauter une étape.

Les accueils de la forêt (46), de la rivière (86) et de la ville (126) ciblent le médaillon actif. La P3.2 a étendu ce ciblage aux trajets de trois et quatre étapes (102 et 154). Les 395 grilles ont été validées par le solveur. Les essais de la P4.1 couvrent 39 parcours de test et 216 contrôles de mise en page sur ordinateur et mobile émulé.

### P4 restante · ordre proposé

| Sujet | Déjà livré | Reste à vérifier ou à réaliser |
| --- | --- | --- |
| Bus · [46](http://127.0.0.1:4173/?debug=46) et [102](http://127.0.0.1:4173/?debug=102) | Arrêt, transition entre les grilles, progression animée et sons de trajet. | Montrer le bus de profil à l’attente, au départ et à l’arrivée. Synchroniser les sons du véhicule sans allonger inutilement le trajet. |
| Sortie secondaire · [174](http://127.0.0.1:4173/?debug=174&start=exit) | Porte bleue fonctionnelle et tutoriel à l’intérieur de la boulangerie. | Vérifier si le joueur reconnaît la sortie depuis la rue et comprend où Mika réapparaît. Ajuster le repère visuel si nécessaire. |
| Sprites et messages système | Bulles et médaillons validés. | Relever les incohérences restantes sur ordinateur et mobile, notamment pour les indices, les blocages et les messages de circulation. Limiter les retouches aux écarts observés. |

## Méthode de validation

1. Décrire la mécanique sur une seule grille pilote et recueillir l’accord de Vincent.
2. Si une maquette est nécessaire, la présenter séparément avant d’intégrer le prototype.
3. Développer le pilote en debug local. Travailler en solo avec des tests ciblés et silencieux.
4. Fournir un lien direct et les gestes à essayer. Recueillir les retours sur la mécanique, les animations et la lisibilité.
5. Attendre la validation explicite du pilote avant de généraliser.
6. Comparer chaque grille à son état précédent. Vérifier solutions, difficulté, impasses, indices, annulation, sauvegardes et transitions.
7. Mettre à jour le suivi, enregistrer les changements et publier les lots validés selon le mandat de Vincent. Distinguer validation, publication et fusion.

<a id="pilote-routes"></a>
## Au feu vert — Pilote V5 validé au niveau 137

La route traverse la sixième ligne de la [grille Ville](http://127.0.0.1:4173/?debug=137&board=road-137). Les deux passages sont obligatoires. La solution optimale traverse à droite vers le bas au sixième coup, puis à gauche vers l’école au quatorzième. La Forêt et la Rivière conservent leurs 14 glissades chacune.

- **[Essai au feu rouge](http://127.0.0.1:4173/?debug=137&board=road-137&start=red)** — Glisser immédiatement vers le bas. Mika est déjà au trottoir. Au rouge, cette tentative est gratuite. Même au vert, Mika reste immobile jusqu’à la prochaine direction.
- **[Arrivée de loin](http://127.0.0.1:4173/?debug=137&board=road-137&start=approach)** — Glisser immédiatement vers le bas. Si le feu est rouge à l’arrivée, la glissade se termine au trottoir. Glisser à nouveau au vert pour traverser. Les deux glissades se comptent et s’annulent séparément. Si le passage est libre dès l’arrivée, une seule glissade suffit. Hors passage, elle s’arrête sur la dernière case de glace.
- **Circulation** — Deux secondes de rouge, trois secondes de vert et une seconde d’orange encore franchissable. Une traversée engagée retarde le départ des voitures. Le chronomètre de la journée continue.
- **Contrôles** — Une seule solution optimale en 14 glissades, 35 positions accessibles sans impasse en incluant les arrêts au rouge, 42 glissades sur la journée. Les essais locaux en mode debug ne modifient pas la sauvegarde normale.

Les [33 grilles de circulation](ROUTES-B.md) reprennent ces règles. Les 14 déviations jaunes utilisent les [bornes escamotables](ROUTES-B.md#bornes).
