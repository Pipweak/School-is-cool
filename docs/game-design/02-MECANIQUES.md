# 02 · Catalogue après audit

[Décisions validées](06-DECISIONS.md) · [Interactions](08-INTERACTIONS.md) · [Calendrier](04-CAMPAGNE.md)

**Base de conception proposée** · Trois règles communes et dix-huit règles locales. Pour en retenir une, il faut pouvoir nommer une décision que le joueur ne prenait pas déjà. Les jumeaux et leur séparation du trafic sont validés. Les paramètres précis et les arbitrages de l’audit restent à éprouver sur des grilles.

## Socle commun

| Règle | Ce que Mika peut prévoir |
| --- | --- |
| Glissade | Une direction engage tout le déplacement jusqu’à un arrêt. |
| Butée fixe | S’aligner sur la case précédente. Rocher, sapin, berge et immeuble partagent cette collision. Aucun nouveau tutoriel. |
| Neige | S’arrêter **sur** la case, quelle que soit la direction d’arrivée. |

Les [missions et transports](05-AVENTURE.md) donnent un but au trajet. Les objets et les variantes graphiques ne comptent pas comme des règles de déplacement supplémentaires.

## Village · Préparer le terrain

| Règle | Décision distinctive |
| --- | --- |
| Interrupteur | Inverser l’état d’une porte à chaque passage. La refermer peut rendre une butée indispensable. Deux circuits approfondissent cette règle. |
| Barrière fragile | Le premier choc arrête Mika et détruit la barrière. Choisir de quel côté consommer cet appui unique. |
| Caisse | Le choc arrête Mika et pousse la caisse d’une case libre. Construire soi-même sa prochaine butée. |
| Plaque | Le passage reste ouvert tant qu’une caisse occupe la plaque. Arbitrer entre conserver la porte et récupérer l’appui. |
| Portillon | Chaque traversée fait pivoter l’axe autorisé de 90°. Préparer l’orientation du prochain passage. |

Tester la poussée dans les coins, la fermeture d’un passage occupé et la lisibilité des axes. Une plaque exige une caisse disponible.

## Forêt · Composer des trajectoires

| Règle | Décision distinctive |
| --- | --- |
| Tunnel | Ressortir ailleurs avec le même cap, sans s’arrêter. Calculer l’alignement à distance. |
| Tronc incliné | Tourner de 90° selon l’angle d’entrée. Choisir la bonne face pour viser la sortie. |
| Champignon | Rebondir de deux cases en sens inverse puis s’arrêter. Viser une position en retrait. |
| Toile | S’arrêter puis choisir la direction d’une glissade limitée à deux cases. Préparer volontairement un petit déplacement. |
| Renard | Le renard prend la position précédente de Mika et devient une butée. Anticiper où laisser cet appui temporaire. |

Tester les rebonds interrompus, les boucles de tunnels et la priorité en cas de retour sur le renard. La distance de deux cases reste une hypothèse.

## Rivière · Préserver des accès

| Règle | Décision distinctive |
| --- | --- |
| Radeau | Il attend sur la rive d’arrivée. Choisir de quel côté il sera disponible ensuite. |
| Banquise | Une plaque traversée dérive d’une case vers l’aval. Prévoir le prochain alignement après usage. |
| Marée | Des cases alternent terre et eau selon le nombre de glissades. Préparer l’arrivée à la bonne phase. Tester un cycle de trois coups. |
| Bassins communicants | Transférer de l’eau entre deux bassins à trois hauteurs en conservant le volume total. Gagner un passage peut en condamner un autre. |

Montrer la prochaine phase et les limites de dérive. Garantir une issue si le niveau d’eau change sous Mika. Une commande depuis la forêt peut modifier l’état initial des bassins.

## Ville · Gérer les engagements

| Règle | Décision distinctive |
| --- | --- |
| Sens unique | Choisir un axe d’entrée en acceptant de perdre la possibilité de revenir par la même voie. |
| Circulation et feux | Des voitures circulent en continu. Attendre une fenêtre de traversée lisible, même sans effectuer de coup. |
| Déviation | Basculer durablement le trafic entre deux itinéraires. Décider quelle voie libérer et laquelle charger. Exige la circulation. |
| Jumeaux | Une même commande déplace les deux personnages. Exploiter une butée ou un sens unique pour décaler leurs positions et les conduire à l’école. |

**Jumeaux** · Le premier arrivé est en sécurité et sort des collisions. Le joueur conduit ensuite le second avec les mêmes commandes. Les deux peuvent arriver ensemble. Exclure les voitures et les déviations pour le moment. Pour le prototype, accepter le coup si au moins un personnage bouge, traiter l’autre comme appui et restaurer les deux avec une seule annulation. Tester les croisements et les conflits de destination.

**Circulation** · Tester d’abord une voie lente, puis plusieurs voies. Vert protégé, vert clignotant et rouge indiquent une même règle. Laisser attendre indéfiniment en sécurité. Prévoir une marge suffisante pour un swipe ordinaire et tester le retour au dernier arrêt en cas de choc. Une traversée sans feu reste à évaluer. Le solveur par glissades ne certifie pas ces fenêtres temporelles.

## Fusions et retraits proposés

| Pistes | Arbitrage et raison |
| --- | --- |
| Caisse lestée, porte temporisée | Conserver la caisse simple et la plaque. Éviter une variante de poids sans décision nouvelle et un deuxième système de temps. |
| Vent, liane, branche, ours | Concentrer la déviation sur le tronc. Le tunnel couvre le raccourci, la barrière l’appui consommable et le renard l’appui mobile. |
| Pont-levis, pont pivotant, tourbillon, courant, glace thermique | La porte, le portillon, le tunnel et le tronc couvrent les premiers effets. Réserver l’évolution de l’eau à la marée et aux bassins. |
| Arrêt piéton facultatif, métro, chantier, passage à niveau | Éviter un nouveau geste tactile et la duplication de la neige, du voyage ou du trafic. Préserver ces éléments comme décors éventuels. |
| Montagne et tunnel obscur en bus | [Reportés](06-DECISIONS.md). Le tunnel forestier reste un passage local contrôlé avec Mika. |
