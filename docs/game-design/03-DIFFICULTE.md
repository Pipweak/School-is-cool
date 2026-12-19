# 03 · Mesurer le défi, la richesse et la longueur

[Décisions](06-DECISIONS.md) · [Campagne](04-CAMPAGNE.md) · [Dashboard](07-DASHBOARD.md)

## Validé

Suivre trois indicateurs indépendants, par grille et par niveau. Garder les acquis actifs, avec des baisses ponctuelles d’environ 5 à 10 % lors des découvertes. Cette fourchette est un repère de conception à calibrer. Chaque finale doit valoriser la maîtrise acquise.

| Indicateur | Question | Mesures recherchées |
| --- | --- | --- |
| Difficulté | Que faut-il anticiper pour trouver la solution ? | Choix plausibles, conséquences éloignées, états à coordonner, coût des détours. |
| Richesse | Quelles règles doit-on faire interagir ? | Dépendances nécessaires, réutilisation et originalité du raisonnement. |
| Longueur | Combien d’actions et d’étapes demande la journée ? | Glissades optimales, grilles, intérieurs, objectifs et transitions séparés. |

## Point de départ mesuré

Le [modèle actuel](../../v2/tools/difficulty.ts) additionne les glissades optimales, la moitié des fausses pistes, un poids de découverte puis un bonus pour certaines interactions. Le poids passe par 100 %, 75 %, 50 %, 25 % et zéro. Les deux étapes comptent ensemble. Entre les niveaux 76 et 77, l’indice passe de 33 à 24 alors que le plus long puzzle passe de 20 à 7 coups. Ce cas servira de test de référence.

## Défi estimé sur les grilles existantes

Le [solveur et l’audit](../../v2/tools/audit-levels.ts) fournissent les données. Les scores suivants sont propres au [dashboard](dashboard/model.js). Ils ne changent aucune récompense. Chaque composante vaut 100 au plafond, zéro si absente. Arrondir chaque composante sur 100, puis la moyenne pondérée en divisant par la somme des poids.

| Composante | Poids initial | Plafond | Ce qui compte sur le chemin optimal examiné |
| --- | ---: | ---: | --- |
| Choix | 35 | 12 | Nombre de coups où au moins une autre direction mène à un détour récupérable |
| Détours | 20 | 20 | Nombre de ces alternatives distinctes, hors retours, doublons et solutions aussi bonnes |
| Coût | 15 | 6 | Moyenne des glissades supplémentaires pour finir après chaque détour, chaque valeur limitée à 6 |
| États | 20 | 6 | Coups modifiant les états logiques enregistrés, même si plusieurs éléments changent ensemble |
| Glissades | 10 | 20 | Minimum prouvé pour la grille |

Le poids du pic combine la grille principale la plus difficile avec la moyenne des principales. Avec 60 % de pic et 40 % de moyenne, deux grilles à 40 donnent 40. Une grille à 80 et une à 40 donnent 72. La longueur additionne les glissades. Les visites intérieures restent à part. Aucun bonus automatique pour une dépendance entre grilles tant qu’un solveur de trajet ne la confirme pas.

| Niveau jouable | Glissades | Ancien indice | Défi estimé par grille | Défi du niveau | Richesse estimée |
| --- | --- | ---: | --- | ---: | ---: |
| 76 | 20 | 33 | 76 | 76 | 61 |
| 77 | 7 + 7 | 24 | 30 et 32 | 32 | 8 |

Les deux indices utilisent des échelles différentes. La chute 76 → 32 sur la nouvelle échelle alerte sur la rupture. Elle ne signifie pas qu’un joueur jugera le 77 exactement deux fois plus facile. Les choix et détours sont corrélés, une alternance automatique peut gonfler les états, les impasses sont exclues et les plafonds peuvent masquer des écarts au sommet.

## Richesse et potentiel

- **Référence jouable** · 30 points pour quatre familles spéciales, 35 pour trois relations distinctes, 20 pour trois familles dans une glissade (0 pour une, 10 pour deux), 15 pour une case spéciale revisitée. Chaque composante est plafonnée. Les relations observées incluent deux familles touchées dans une glissade, un circuit activé puis franchi ou un ordre de collecte qui allonge le minimum.
- **Projet** · 40 points pour quatre familles prévues et 60 pour trois paires fortes de la [matrice](08-INTERACTIONS.md), proportionnellement et avec plafonds. Les butées fixes, la glissade et les destinations sont exclues des familles spéciales. La neige compte.
- **Niveau** · Moyenne des grilles. Garder les deux échelles séparées. Une juxtaposition peut avoir beaucoup de potentiel sans créer de relation nécessaire.

## Cibles des scénarios de 180 journées

1. Interpoler linéairement les points (niveau, défi) suivants — (1, 5), (45, 50), (90, 65), (135, 80), (165, 90), (180, 100).
2. À l’ouverture de la forêt, de la rivière et de la ville, soustraire respectivement 20, 26 et 30 points au nouveau biome. Cette réduction disparaît linéairement en 54 niveaux. Le transfert des acquis la réduit encore. À 85 % de transfert il reste 3 points de baisse initiale en forêt.
3. Ajouter l’ajustement manuel global. Appliquer en priorité +7 % aux synthèses, sinon la baisse de découverte sur les étapes concernées, sinon −6 % tous les douze niveaux par défaut. Arrondir entre 1 et 100. Une cible imposée manuellement remplace le résultat pour la grille.
4. Estimer un budget de glissades par grille, arrondi de 2 + 0,16 × cible. Agréger les défis avec la même règle de pic que pour la référence. Le doublement de longueur ne double jamais mécaniquement ce défi.
5. Signaler par défaut une baisse globale supérieure à 10 %, une hausse supérieure à 25 %, une chute de plus de 30 % de la plus longue grille ou un défi d’au moins 45 avec moins de deux familles spéciales. Les deux premiers seuils sont réglables. Les pourcentages se calculent par rapport au niveau précédent.

**Arrivées dans B** · Le modèle regroupe l’arrivée et sa règle locale en une seule leçon (premier bus et tunnel, rivière et radeau, ville et sens unique). Lorsqu’elles coïncident, la baisse d’apprentissage de 5 % concerne uniquement la nouvelle grille. Les étapes déjà connues suivent leur progression habituelle. Toute autre découverte continue à alléger la journée entière. Une troisième nouveauté simultanée déclenche toujours une alerte.

**École** · Le passage de 96 à 86 au niveau 166 reste visible avec la mention « Respiration validée ». Le seuil de 10 % reste inchangé. Si les scores de cette transition changent ou que la visite est déplacée, le diagnostic ordinaire s’applique.

L’objectif de difficulté et la sélection de règles sont deux propositions indépendantes. Une cible élevée ne prouve ni richesse ni faisabilité. Les alertes rendent visibles certains écarts. Les anciens poids proposés pour l’anticipation et l’originalité sont suspendus jusqu’à disposer de mesures fiables.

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
