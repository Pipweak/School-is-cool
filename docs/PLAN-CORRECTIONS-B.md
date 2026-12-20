# School is Cool V2 — Plan de correction de la campagne B

Ce suivi reprend les priorités du rapport initial sur `Tests-campagne-B.csv` et les décisions prises pendant les essais. Le fonctionnement déjà livré et les liens de test sont détaillés dans [CAMPAGNE-B.md](CAMPAGNE-B.md).

**Prochaine décision** — Valider le concept des routes sur la troisième grille du [niveau 137, Au feu vert](http://127.0.0.1:4173/atlas.html?level=137), avant tout développement. La proposition figure [en fin de document](#pilote-routes). Aucun autre niveau ne doit changer pendant le prototype.

## P1 — Mécaniques fondamentales

La numérotation suit le rapport initial. Les marées et les écluses ont été traitées avant les routes.

| Lot | Pilote | Travail et état |
| --- | --- | --- |
| 1. Rivières | 86 | Validé sur 71 grilles. Chenal continu, pontons, radeau animé, banquise fine et reflets. [PR #7](https://github.com/Pipweak/School-is-cool/pull/7) fusionnée. |
| 2. Routes | 137 | **Proposition à valider.** Route de bord à bord, circulation, passages piétons et feux. 33 grilles Ville avec feu à examiner après validation du pilote. |
| 3. Marées | 122 | Validé sur 25 grilles. Cycle de trois glissades, dimensions variables, vagues progressives, déplacement pendant la transition et arrêt sur la dernière case sûre. PR #7 fusionnée. |
| 4. Écluses | 141 prévu, 146 retenu | Validé sur 17 grilles. Roue activée par glissade, bras de 1 à 3 cases, transfert réversible et raccords avec la rivière. Introduction au 141. [PR #8](https://github.com/Pipweak/School-is-cool/pull/8) ouverte en brouillon au dernier suivi. |
| 5. Bâtiments | 65 | À faire. Arrêter Mika à la façade, entrer, accomplir l’objectif intérieur et revenir à la façade. Attendre une nouvelle direction pour repartir. Reproduire également la sortie involontaire du 76. |
| 6. Impasses | 75 | À faire. Reconcevoir les départs à gauche et à droite, conserver le minimum de 11 glissades. Après validation, réexaminer les 47 grilles signalées dans l’audit initial. Recompter les grilles encore concernées après les refontes. |
| 7. Cartable | 30 | À faire après les bâtiments. Créer l’intérieur de la maison de Mika, récupérer le cartable et ressortir. |

## P2 — Mécaniques à enrichir ou simplifier

Les pistes ci-dessous restent à valider individuellement. Les décisions ultérieures priment sur les idées initiales.

| Niveau | Piste | État |
| --- | --- | --- |
| 24 | Remplacer la barrière fragile par un bonhomme de neige destructible. | À proposer |
| 55 | Conserver la plaque de pression. Étudier un pont rétractable à la place de la porte. | À discuter |
| 60 | Rendre la déviation du rondin physiquement compréhensible. | À proposer |
| 94 | Montrer la tension des fils sur la première case puis leur rupture sur la seconde. | À proposer |
| 106 | Varier la direction de dérive de la banquise selon la grille. La montrer et la garder prévisible pendant la partie. | À proposer |
| 114 | Réévaluer l’utilité de la clé et du portail, y compris leur éventuel retrait. | En pause sur décision de Vincent |
| 118 | Animer le déplacement du renard jusqu’à la position précédente de Mika. | À proposer |
| 146 | Le levier existant en forêt débloque la roue. Le transfert se commande sur la roue. | Traité avec les écluses. Pas de nouveau levier prévu. |
| 157, 163 | Repenser la déviation jaune autour de la nouvelle route. Montrer quel passage ferme et lequel s’ouvre. | Après validation du 137. 14 grilles Ville utilisent une déviation. |
| 162 | Étudier la suppression du choix de bus au profit d’un trajet cohérent. | À décider avant de modifier les branches |
| 169 | Présenter le second personnage comme un ami de Mika. Miko est un nom proposé. | À discuter |

## P3 — Tutoriels et narration

Prévoir les textes français et anglais, lisibles sur mobile et sur ordinateur. Vérifier l’apparition réelle des bulles, leur cible, leur ordre, la reprise de partie et la possibilité de retrouver l’étape dans l’Atlas.

| Niveaux | Travail prévu |
| --- | --- |
| 1 | Quatre bulles sur Mika, l’école, l’obstacle et le déplacement avec fantôme de destination. |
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
- **157 et 163** — Déviation introduite à la troisième étape du 157. Pas de leçon distincte au 163. Vérifier la lisibilité du rappel après la refonte des routes.
- **166** — Quatrième étape en Ville, puis intérieur de l’école.

## P4 — Interface et animations

- Refaire l’arbre de progression en pixel art. Placer la tête de Mika sur l’étape active et marquer les étapes terminées sur les tuiles de biome et d’école.
- Proposer une présentation verticale sur ordinateur et horizontale sur mobile. Cibler cet arbre dans les tutoriels des niveaux 102 et 154.
- Montrer le bus de profil, son attente, son départ et son arrivée. Ajouter les bruitages correspondants.
- Revoir la représentation de la sortie secondaire au 174.
- Harmoniser les sprites et les messages système.

## Méthode de validation

1. Décrire la mécanique sur une seule grille pilote et recueillir l’accord de Vincent.
2. Si une maquette est nécessaire, la présenter séparément avant d’intégrer le prototype.
3. Développer le pilote en debug local. Travailler en solo avec des tests ciblés et silencieux.
4. Fournir un lien direct et les gestes à essayer. Recueillir les retours sur la mécanique, les animations et la lisibilité.
5. Attendre la validation explicite du pilote avant de généraliser.
6. Comparer chaque grille à son état précédent. Vérifier solutions, difficulté, impasses, indices, annulation, sauvegardes et transitions.
7. Mettre à jour le suivi, enregistrer les changements et publier les lots validés selon le mandat de Vincent. Distinguer validation, publication et fusion.

<a id="pilote-routes"></a>
## Proposition à valider — Au feu vert, niveau 137

### Point de départ

La troisième grille, Ville, fait 9 × 9. La Forêt et la Rivière demandent chacune 14 glissades. La Ville en demande 14 également, avec une seule solution optimale et aucune position accessible insoluble. Le trajet actuel passe sur la case de feu en ligne 6, colonne 3, vers la gauche au dixième coup puis vers le haut au dernier coup. Une chaussée horizontale rendrait le premier passage longitudinal.

### Plan de principe

Conserver Mika en ligne 4, colonne 5, et l’école en ligne 5, colonne 3. Proposer une rue horizontale d’une case d’épaisseur en ligne 6, deux passages en colonnes 3 et 8 et un détour par le trottoir sud. Les obstacles du haut doivent séparer l’accès à l’école de la zone de départ. Les voitures entrent par le bord gauche et sortent à droite.

~~~text
Colonnes        1 2 3 4 5 6 7 8 9
Ligne 4         · · · · M · · · ·
Ligne 5         · · E · · · · ↓ ·
Ligne 6         ─ ─ ╫ ─ ─ ─ ─ ╫ ─
Ligne 7         · · ↑ · · · · ↓ ·
Lignes 8 et 9      ← détour sur la glace
~~~

Ce schéma situe les deux traversées. Les flèches indiquent le trajet souhaité, pas des tuiles à sens unique. L’emplacement des immeubles, la tuile à sens unique existante et les points d’arrêt restent à régler au solveur. Les deux passages doivent être utiles et accessibles dans les deux sens.

### Règles et animation proposées

- Glisser vers la chaussée hors passage arrête Mika sur la dernière case de glace. Si elle est déjà contre le trottoir, le refus est gratuit. Une commande parallèle à la route reste sur la glace.
- Une traversée valide continue tout droit jusqu’au prochain arrêt normal. Aucun arrêt sur les bandes. Prévoir un dégagement sur chaque rive et éviter toute trajectoire qui se terminerait sur la chaussée.
- Les deux feux piétons sont synchronisés. Conserver le cycle de six secondes en temps de jeu, avec trois secondes de vert fixe, une seconde de vert clignotant et deux secondes de rouge. Les passages sont réservés aux piétons pendant tout le vert.
- Au rouge, Mika attend avant les bandes et repart automatiquement au vert. Si elle est déjà au bord, proposer de mémoriser la direction au lieu d’exiger une deuxième saisie. Une autre direction valide annule cette intention. Une attente sans mouvement ne coûte rien.
- Une glissade commencée reste une seule action. Une traversée déjà engagée se termine avant le redémarrage des voitures. Annuler restaure le départ de l’action. Pause et reprise conservent la phase et l’attente.
- Les voitures suivent une seule file, avec des silhouettes, couleurs et espacements variés. Prévoir les freinages et la place après les bandes. Une voiture qui ne peut pas dégager le passage attend avant la ligne. Aucun véhicule ne doit masquer Mika, stationner sur les bandes ou modifier une solution.
- Chaussée bleu ardoise bordée de neige, zébras crème, feux sur le trottoir et symboles distincts pour le rouge et le vert. Faire entrer et sortir les voitures par des ouvertures du décor. En mouvements réduits, conserver les états et signaux lisibles.
- Une seule bulle à la première arrivée en Ville au 137, avec les deux passages mis en évidence. Valider le déclenchement réel avant de décider d’un rappel au 138.

### Conditions de validation du prototype

Viser 14 glissades en Ville et 42 sur la journée, une solution optimale unique et aucune impasse. Vérifier les deux traversées, les départs au bord et à distance, les changements de feu en plein mouvement, la pause, l’annulation, la reprise et les indices. Comparer clavier et balayage sur écran étroit. Vérifier visuellement le trafic aux deux passages. Garder les 32 autres grilles et les déviations jaunes hors du prototype.
