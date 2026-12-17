# 03 · Mesurer le défi, la richesse et la longueur

[Décisions](06-DECISIONS.md) · [Campagne](04-CAMPAGNE.md) · [Dashboard](07-DASHBOARD.md)

## Validé

Suivre trois indicateurs indépendants, par grille et par niveau. Garder les acquis actifs, avec des baisses ponctuelles d’environ 5 à 10 % lors des découvertes. Cette fourchette est un repère de conception à calibrer. Chaque finale doit valoriser la maîtrise acquise.

| Indicateur | Question | Mesures envisagées |
| --- | --- | --- |
| Difficulté | Que faut-il anticiper pour trouver la solution ? | Choix plausibles, conséquences éloignées, états à coordonner, coût des détours. |
| Richesse | Quelles règles doit-on faire interagir ? | Dépendances nécessaires, réutilisation et originalité du raisonnement. |
| Longueur | Combien d’actions et d’étapes demande la journée ? | Glissades optimales, grilles, intérieurs, objectifs et transitions séparés. |

## Point de départ mesuré

Le [modèle actuel](../../v2/tools/difficulty.ts) additionne les glissades optimales, la moitié des fausses pistes, un poids de découverte puis un bonus pour certaines interactions. Le poids passe par 100 %, 75 %, 50 %, 25 % et zéro. Les deux étapes comptent ensemble. Entre les niveaux 76 et 77, l’indice passe de 33 à 24 alors que le plus long puzzle passe de 20 à 7 coups. Ce cas servira de test de référence.

## Hypothèses de calcul à discuter après l’audit

| Difficulté intellectuelle | Poids | Richesse | Poids |
| --- | ---: | --- | ---: |
| Profondeur d’anticipation | 25 % | Diversité des règles utiles | 15 % |
| Décisions stratégiques | 20 % | Interactions indispensables | 30 % |
| Interdépendance des règles | 20 % | Profondeur des combinaisons | 25 % |
| Changements d’état à coordonner | 15 % | Réutilisation d’un élément | 20 % |
| Coût des erreurs récupérables | 10 % | Originalité face aux puzzles récents | 10 % |
| Longueur optimale | 10 % | | |

Ces pondérations supposent des mesures ramenées à une même échelle. Définir les bornes, tester les corrélations et vérifier si la longueur et l’interdépendance sont comptées deux fois. Aucun score humain sur 100 n’est établi.

**Trajet proposé.** Pondérer la grille principale la plus difficile à 60 % et la moyenne des principales à 40 %. Tester ensuite un bonus plafonné pour les dépendances entre grilles. Suivre les intérieurs séparément. Ainsi deux grilles à 40 donnent 40, et des grilles à 80 et 40 donnent 72 avant bonus. Toujours montrer les valeurs individuelles. Une baisse locale de 20 à 25 % sur une grille d’apprentissage reste une hypothèse.

## Reconnaître une vraie combinaison

| Cas | Exemple | Ce que l’audit doit vérifier |
| --- | --- | --- |
| Présence | Une plaque et une caisse figurent sur la grille. | Les deux jouent-elles un rôle ? |
| Dépendance | Seule la caisse permet de maintenir la plaque enfoncée. | Peut-on contourner cette relation sur une solution optimale ? |
| Enchaînement | La barrière est nécessaire pour pousser la caisse sur la plaque. | Faut-il préparer les actions dans cet ordre ? |
| Réutilisation | Une porte ouverte doit ensuite servir de butée. | L’ouverture puis la fermeture sont-elles indispensables ? |

Le retrait individuel détecte les éléments inutiles. Pour aller plus loin, neutraliser une relation, comparer les solutions possibles et rechercher un contournement. Pour un choix erroné, comparer le meilleur coût restant avant et après le choix, en incluant le coup joué. Une impasse doit être signalée séparément. Ne pas favoriser les longues pénalités.

## Calibration

Comparer des puzzles courts et riches à des parcours longs mais répétitifs. Observer des joueurs débutants, réguliers et experts. Relever les hésitations, annulations, indices, temps de première résolution et capacité à expliquer le déclic. Distinguer une règle mal comprise d’une difficulté de planification. Réviser les poids avant de fixer des seuils.
