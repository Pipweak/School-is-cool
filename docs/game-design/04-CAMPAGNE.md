# 04 · Simulation de la campagne de 180 niveaux

[Décisions](06-DECISIONS.md) · [Règles de voyage](05-AVENTURE.md)

**Validé** — 180 niveaux comme cible, quatre biomes principaux dans l’ordre Village → Forêt → Rivière → Ville, puis arrivée à l’école. Les anciens biomes restent actifs et gagnent en profondeur.

**À discuter** — Toutes les dates d’introduction, répartitions et valeurs ci-dessous. Le tableau suit le scénario A du [dashboard](07-DASHBOARD.md). B avance le tunnel au 47, le radeau au 87 et le sens unique au 127. La [version jouable](../CAMPAGNE.md) conserve son propre découpage de 150 niveaux. L’ancien horizon de 224 niveaux est écarté pour cette refonte.

## Jalons proposés

Chaque ligne montre ce qui change. Un tiret laisse la place au perfectionnement si le biome apparaît ce jour-là. Les colonnes ne prescrivent pas le trajet de chaque niveau. Les grilles supplémentaires deviennent possibles à partir du jalon indiqué.

| Niveau | Village | Forêt | Rivière | Ville |
| ---: | --- | --- | --- | --- |
| 1 | Glissade et obstacles fixes | — | — | — |
| 6 | Neige | — | — | — |
| 11 | Interrupteur | — | — | — |
| 17 | Deux circuits | — | — | — |
| 24 | Barrière fragile | — | — | — |
| 30 | Retrouver son cartable | — | — | — |
| 36 | Caisse mobile | — | — | — |
| 45 | Maîtrise I | — | — | — |
| 46 | Premier bus | **Deuxième grille**, arrivée en forêt | — | — |
| 50 | — | Tunnel | — | — |
| 55 | Plaque de pression | — | — | — |
| 60 | — | Tronc incliné | — | — |
| 65 | **Premier intérieur**, boulangerie | — | — | — |
| 70 | — | Champignon | — | — |
| 75 | Portillon tournant | — | — | — |
| 80 | Collecte multiple | — | — | — |
| 85 | Maîtrise II | Maîtrise I | — | — |
| 86 | — | Chemin vers la rive | Découverte des berges | — |
| 90 | — | — | Radeau | — |
| 94 | — | Toile | — | — |
| 98 | Intérieur du café, lieu à revoir | — | — | — |
| 102 | Départ | Traversée | **Troisième grille** | — |
| 106 | — | — | Banquise | — |
| 110 | Courses ordonnées | — | — | — |
| 114 | Trouver une clé | Ouvrir le portail avec cette clé | — | — |
| 118 | — | Renard | — | — |
| 122 | — | — | Marée | — |
| 125 | Maîtrise III | Maîtrise II | Maîtrise I | — |
| 126 | — | — | Accès à la ville | Découverte des rues |
| 130 | — | — | — | Sens unique |
| 134 | — | Intérieur de mamie, lieu proposé | — | — |
| 137 | — | — | — | Circulation et feux piétons |
| 141 | — | — | Bassins communicants | — |
| 146 | — | Actionner une commande | Modifier les bassins | — |
| 150 | — | — | — | Bibliothèque |
| 154 | Départ | Traversée | Traversée | **Quatrième grille** |
| 157 | — | — | — | Déviation de la circulation |
| 162 | Choisir son bus | Destination A | Destination B | — |
| 165 | Maîtrise IV | Maîtrise III | Maîtrise II | Maîtrise I |
| 166 | — | — | — | Premier intérieur de l’école |
| 169 | — | — | — | Jumeaux, sans voitures |
| 174 | Sortie alternative de la boulangerie | — | — | — |
| 180 | Départ du dernier matin | Synthèse | Synthèse | Rejoindre sa classe |

**Arbitrages.** Déplacer le café en ville oblige à décaler le niveau 98 après le 126. Mamie était initialement au village. Au 162, la simulation affiche le trajet de référence vers la forêt. La seconde branche vers la rivière reste à concevoir et à résoudre.

## Ce que les biomes déjà connus continuent à enseigner

| Période | Village | Forêt | Rivière | Ville |
| --- | --- | --- | --- | --- |
| 1–45 | Se placer, ouvrir puis refermer, pousser | — | — | — |
| 46–85 | Sacrifier une butée pour maintenir une plaque | Prévoir une sortie de tunnel puis un rebond | — | — |
| 86–125 | Coordonner caisses et circuits pour préparer la suite | Placer le renard sur une ancienne position pour créer un appui | Positionner le radeau, prévoir la marée | — |
| 126–165 | Arbitrer entre deux accès au bus | Préparer la traversée de la rivière | Gérer les niveaux d’eau et la commande distante | Anticiper les sens uniques puis la circulation |
| 166–180 | Choisir l’itinéraire | Préparer les passages | Exploiter les choix précédents | Rejoindre la classe avec les acquis |

Le [modèle](03-DIFFICULTE.md) calcule une cible par grille. Dans le dashboard, filtrer la courbe sur un biome pour examiner la progression de ce lieu au fil des actes. Les synthèses des niveaux 45, 85, 125, 165 et 180 utilisent le maximum de grilles disponibles.

## Fréquences indicatives de départ pour A

| Niveaux | 1 grille | 2 grilles | 3 grilles | 4 grilles |
| --- | ---: | ---: | ---: | ---: |
| 1–45 | 100 % | 0 % | 0 % | 0 % |
| 46–65 | 75 % | 25 % | 0 % | 0 % |
| 66–85 | 50 % | 50 % | 0 % | 0 % |
| 86–101 | 30 % | 70 % | 0 % | 0 % |
| 102–125 | 25 % | 50 % | 25 % | 0 % |
| 126–153 | 20 % | 40 % | 40 % | 0 % |
| 154–165 | 10 % | 30 % | 40 % | 20 % |
| 166–180 | 0 % | 20 % | 40 % | 40 % |

La répartition dépend aussi des étapes imposées, des visites et des synthèses. Dans B on décale de dix points le tirage de fréquence vers les trajets longs. Ce décalage ne garantit pas dix points de plus dans chaque colonne.

| Simulation par défaut | 1 grille | 2 grilles | 3 grilles | 4 grilles | Principales | Intérieurs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 84 | 57 | 30 | 9 | 324 | 40 |
| B | 72 | 61 | 34 | 13 | 348 | 40 |

Les volumes indiquent des emplacements à concevoir. La durée réelle dépendra du tracé et des joueurs. Les 540 cloches supposent le maintien de trois récompenses par journée.
