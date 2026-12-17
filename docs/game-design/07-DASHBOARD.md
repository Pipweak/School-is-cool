# 07 · Simulateur de campagne envisagé

**Proposition à valider après l’audit.** Cet outil local reste à construire. Il doit permettre de comparer plusieurs scénarios sans modifier les niveaux jouables, relancer un build ou solliciter une IA pour chaque ajustement.

## Parcours de travail

1. Charger les mesures du jeu actuel comme référence en lecture seule.
2. Créer une hypothèse de campagne à 180 niveaux. Distinguer visuellement données mesurées, cibles proposées et valeurs inconnues.
3. Déplacer une introduction, modifier une fréquence ou un poids, puis voir les conséquences sur toutes les vues.
4. Comparer deux variantes, enregistrer les hypothèses et exporter une synthèse des arbitrages. Ne jamais écraser la progression d’un joueur.

## Vues proposées

| Vue | Question à résoudre |
| --- | --- |
| Courbes synchronisées | Où chute la difficulté par grille, même quand le total du niveau monte ? Afficher séparément richesse et longueur. |
| Progression par biome | Le village continue-t-il à évoluer après l’arrivée de la forêt ? Un biome absent laisse un vide sur la courbe. |
| Matrice des mécaniques | Quand une règle apparaît-elle, revient-elle ou participe-t-elle à une combinaison indispensable ? Distinguer présence et usage. |
| Trajet de la journée | Où mène le bus ? Montrer chaque grille, intérieur, sortie, objet et conséquence distante. |
| Inspection du puzzle | Pour une grille existante, voir le tracé, les solutions, les détours et l’effet du retrait d’un élément. Pour un projet sans grille, indiquer les données manquantes. |
| Comparaison | Quelles introductions, répétitions, variations de difficulté et durées estimées distinguent deux scénarios ? |

## Réglages à tester

- Ajuster les poids des [trois indicateurs](03-DIFFICULTE.md) et les limites de baisse ou de hausse. Montrer la formule et l’origine de chaque chiffre.
- Déplacer les dates de découverte, la durée d’assimilation, les respirations, les synthèses et les réapparitions de règles.
- Ajuster les proportions de trajets à une, deux, trois ou quatre grilles. Compter à part les visites intérieures.
- Changer le biome d’une mission et signaler une date antérieure à la découverte du lieu.

## Cas de contrôle avant utilisation

| Scénario | Résultat attendu |
| --- | --- |
| Niveau 76 puis 77 actuel | Rendre visible le passage de 20 coups sur une grille à 7 puis 7 sur deux grilles. |
| Sapin à la place d’un rocher | Aucun gain de richesse ni nouveau tutoriel. |
| Café déplacé en ville au niveau 98 | Signaler que la ville n’apparaît qu’au 126 dans la simulation. |
| Deux grilles du même biome reliées par le bus | Signaler la transition incohérente. Accepter le retour d’un intérieur. |
| Une clé conditionne l’étape suivante | Signaler la dépendance. Exiger une validation du trajet complet lorsqu’un tracé existe. |

Une simulation de poids ne prouve ni la solvabilité ni le plaisir de jeu. Le solveur vérifiera les tracés réels, puis des essais humains permettront de juger le rythme. [Registre et étapes suivantes](06-DECISIONS.md).
