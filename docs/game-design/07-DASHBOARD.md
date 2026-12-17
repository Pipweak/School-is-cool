# 07 · Atelier de campagne

**[Ouvrir le dashboard](dashboard/index.html)** · Dans une copie locale du dépôt, ouvrir `docs/game-design/dashboard/index.html` dans le navigateur. Garder les fichiers voisins ensemble. Aucune installation, aucun compte, aucun serveur. L’atelier fonctionne hors ligne, sans audio et sans accéder à la progression du jeu.

## Premier parcours

1. **Progression → Actuel** ouvre le niveau 77. Revenir au 76, puis comparer les deux étapes du 77. Déplacer le curseur sous chaque grille pour suivre une solution optimale. Cliquer sur un obstacle affiche le résultat du retrait calculé à l’avance. Les coordonnées commencent à 1.
2. **Scénario B** compare B à A. Aller au niveau 46 puis utiliser **Alerte suivante**. Sélectionner un biome pour suivre ses retours. Un vide indique son absence. La courbe filtrée moyenne les défis si deux étapes actuelles partagent le lieu. Les totaux du haut restent ceux de la campagne.
3. **Calendrier** montre les quatre biomes côte à côte. Filtrer une règle ou les alertes. Dans A ou B, déplacer une introduction ou une visite. Un café placé en ville au 98 sera signalé tant que la ville commence au 126.
4. **Interactions** affiche les notes de conception. Cliquer sur une paire pour voir son intérêt et ses occurrences prévues. En mode Actuel, la matrice se rapporte à A.
5. **Réglages** ajuste le transfert des acquis, la fréquence des longues journées, les poids et les seuils. Actuel utilise les poids de A. Le repère 76 → 77 dans B permet d’essayer d’autres poids. Les cibles simulées ont leur [propre calcul](03-DIFFICULTE.md).
6. Dans une journée simulée, **Ajuster cette grille** permet d’imposer une cible et des règles. Les modifications sont associées au numéro et au biome. Si ce biome disparaît ce jour-là, elles restent en mémoire pour son éventuel retour.

## Deux hypothèses de départ

| Réglage ou résultat | A · Reprise progressive | B · Continuité |
| --- | ---: | ---: |
| Transfert des acquis | 0 % | 85 % |
| Baisse de découverte | 7 % | 5 % |
| Poids de la grille la plus difficile | 60 % | 80 % |
| Décalage vers plusieurs grilles | 0 | +10 points |
| Tunnel, radeau, sens unique | 50, 90, 130 | 47, 87, 127 |
| Cibles aux niveaux 45 → 46 → 47 | 54 → 43 → 31 | 54 → 48 → 45 |
| Grilles principales et visites | 324 + 40 | 348 + 40 |
| Journées signalées | 38 | 4 |

**Point de départ recommandé** · B amortit la rupture, au prix de 24 grilles principales supplémentaires. Les deux scénarios modifient plusieurs paramètres. Pour isoler un effet, sauvegarder, copier B dans A puis changer un seul réglage.

| Alerte de B | Cause probable | Essai à comparer |
| --- | --- | --- |
| 46, 86, 126 | Après une synthèse, un nouveau biome reçoit un objectif élevé avec seulement la neige comme règle spéciale. La baisse globale dépasse 10 %. | Avancer la première règle locale d’un niveau. Examiner la double découverte signalée et garder une seule leçon à lire. |
| 166 | Le premier intérieur de l’école suit la synthèse du 165. La baisse atteint 10,4 %. | Tester une cible un peu plus haute sur la principale ou accepter cette respiration si l’intérieur le justifie. |

Une alerte invite à examiner le contenu. Modifier les seuils peut masquer le problème. Vérifier la durée, la compréhension et le plaisir sur des tracés avant de valider une variante.

## Comment le calendrier est construit

Le [plan](04-CAMPAGNE.md) utilise un tirage déterministe pour les fréquences. Les lieux obligatoires et les visites passent en premier, puis les lieux vus le moins récemment. Les étapes sont triées dans le sens du trajet. Au plus une visite intérieure par jour. Le curseur de visites modifie les quotas, les premières visites et réservations narratives restent prioritaires même au minimum.

Les règles nouvelles puis peu pratiquées et absentes depuis longtemps sont prioritaires. La matrice favorise les paires fortes. Le plan automatique évite les exclusions, ajoute la caisse avec la plaque et le trafic avec la déviation. Une modification manuelle peut volontairement provoquer une alerte. Une absence excessive se détecte lors du retour de la règle.

## Sauvegarder et reproduire

- **Exporter → Sauvegarder les scénarios** enregistre les deux jeux de paramètres et les modifications manuelles en JSON. Réimporter ce fichier pour reprendre sur un autre poste. Le stockage local du navigateur peut être indisponible ou propre au chemin du fichier.
- **Exporter les grilles CSV** fournit une ligne par grille principale de la campagne sélectionnée avec sa visite éventuelle. Le fichier utilise un point-virgule comme séparateur. Les filtres visuels ne tronquent pas cet export.
- [Référence](dashboard/reference.js) figée sur la révision 85c8148. Pour la renouveler volontairement avec les dépendances de développement déjà installées, depuis `v2` lancer `node --import tsx ../docs/game-design/dashboard/snapshot.ts`. Vérifier ensuite la révision affichée, les chapitres, les alertes historiques et les valeurs de référence.
- Depuis la racine, `node docs/game-design/dashboard/check.mjs` vérifie le modèle et l’interface dans Chromium silencieux avec Playwright installé dans `v2`. Ces dépendances servent uniquement aux contrôles et à l’extraction.

Les projections décrivent des intentions de niveau. L’atelier ne fabrique aucun puzzle jouable. Les itinéraires alternatifs, la nécessité des combinaisons, les fenêtres de circulation, les intérieurs et les conséquences entre grilles restent à valider.
