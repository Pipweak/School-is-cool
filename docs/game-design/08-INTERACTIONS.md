# 08 · Interactions entre mécaniques

[Catalogue](02-MECANIQUES.md) · [Dashboard local](dashboard/index.html) · [Modèle](03-DIFFICULTE.md)

Chaque paire figure une fois. **3** indique un fort potentiel, **2** une bonne combinaison, **1** un risque de confusion, **0** une association à éviter. **X** matérialise l’exclusion validée des jumeaux avec le trafic. Les autres notes sont des hypothèses. Dans l’onglet Interactions, sélectionner une case pour lire son intention et retrouver ses occurrences.

## Village

| Avec… | Interrupteur | Barrière | Caisse | Plaque | Portillon |
| --- | ---: | ---: | ---: | ---: | ---: |
| Neige | 3 | 2 | 3 | 2 | 3 |
| Interrupteur | — | 3 | 3 | 2 | 3 |
| Barrière | | — | 3 | 2 | 2 |
| Caisse | | | — | 3 | 1 |
| Plaque | | | | — | 1 |

**À chercher** · La barrière aligne la première poussée. La caisse doit ensuite rester sur la plaque. Vérifier que la porte est réellement empruntée. Clarifier le passage des caisses à travers le portillon avant de combiner les trois états.

## Forêt

| Avec… | Tunnel | Tronc | Champignon | Toile | Renard |
| --- | ---: | ---: | ---: | ---: | ---: |
| Neige | 3 | 3 | 1 | 1 | 3 |
| Tunnel | — | 3 | 2 | 2 | 3 |
| Tronc | | — | 3 | 3 | 2 |
| Champignon | | | — | 1 | 1 |
| Toile | | | | — | 3 |

**À chercher** · Utiliser la toile pour placer le renard, puis prendre appui sur lui afin d’entrer dans le tunnel. Éviter les séquences où le joueur doit deviner si l’arrêt ou le rebond prend la priorité.

## Rivière

| Avec… | Radeau | Banquise | Marée | Bassins |
| --- | ---: | ---: | ---: | ---: |
| Neige | 2 | 2 | 3 | 2 |
| Radeau | — | 3 | 3 | 2 |
| Banquise | | — | 3 | 3 |
| Marée | | | — | 0 |

**À chercher** · Faire dériver la plaque pour rejoindre le radeau à marée basse. Séparer variation cyclique et transfert volontaire de l’eau tant que leur lecture simultanée reste ambiguë.

## Ville

| Avec… | Sens unique | Circulation | Déviation | Jumeaux |
| --- | ---: | ---: | ---: | ---: |
| Neige | 3 | 3 | 2 | 3 |
| Sens unique | — | 3 | 2 | 3 |
| Circulation | | — | 3 | X |
| Déviation | | | — | X |

**À chercher** · La neige retient un jumeau pendant que l’autre franchit le sens unique. Sur une autre grille, dévier les voitures libère un passage à sens unique. Une déviation seule n’a aucun effet.

## Comment évaluer une combinaison

| Relation | Exemple à vérifier |
| --- | --- |
| Isolée | Une seule règle intervient. |
| Indépendante | Deux règles servent successivement, sans modifier leurs usages respectifs. |
| Directe | Un tronc envoie Mika dans un tunnel. |
| Chaîne nécessaire | Seule la barrière permet de pousser la caisse sur la plaque. |
| Interdépendance | La porte doit s’ouvrir, puis redevenir une butée pour replacer la caisse. |
| Entre grilles | Une action en forêt modifie la hauteur des bassins et le trajet sur la rivière. |

Ces catégories décrivent la relation. Une clé obligatoire remise automatiquement peut demander moins de réflexion qu’une porte à refermer. Pour prouver une dépendance, neutraliser la relation et rechercher une solution équivalente. La [simulation](07-DASHBOARD.md) repère des occasions de combinaison. La validation dépendra des futurs tracés.
