# 07 · Atelier de campagne

**[Ouvrir le dashboard](dashboard/index.html)** · Dans une copie locale du dépôt, ouvrir `docs/game-design/dashboard/index.html` dans le navigateur. Garder les fichiers voisins ensemble. Aucune installation, aucun compte, aucun serveur. L’atelier fonctionne hors ligne, sans audio et sans accéder à la progression du jeu.

## Premier parcours

Pour inspecter les grilles du jeu, lancer `npm start` et ouvrir [l’atlas local](http://127.0.0.1:4173/atlas.html?level=65). Les curseurs du dashboard restent des simulations.

1. **Progression → Scénario B** s’ouvre au niveau 46. Comparer B à A, puis examiner les niveaux 86 et 126. **Alerte suivante** mène à la respiration du 166 avec les réglages initiaux. Sélectionner un biome pour suivre ses retours. Un vide indique son absence. Les totaux du haut restent ceux de la campagne.
2. **Voir la rupture 76 → 77** ouvre le niveau 77 de la référence jouable. Revenir au 76, puis comparer les deux étapes du 77. Sur la courbe filtrée par lieu, deux grilles du même biome donnent un défi moyen. Déplacer le curseur sous chaque grille pour suivre une solution optimale. Cliquer sur un obstacle affiche le résultat du retrait calculé à l’avance. Les coordonnées commencent à 1.
3. **Calendrier** montre les quatre biomes côte à côte. Filtrer une règle ou les alertes. Dans A ou B, déplacer une introduction ou une visite. Un café placé en ville au 98 sera signalé tant que la ville commence au 126.
4. **Interactions** affiche les notes de conception. Cliquer sur une paire pour voir son intérêt et ses occurrences prévues. En mode Archive, la matrice se rapporte à A.
5. **Réglages** ajuste le transfert des acquis, la fréquence des longues journées, les poids et les seuils. L’archive utilise les poids de A. Le repère 76 → 77 dans B permet d’essayer d’autres poids. Les cibles simulées ont leur [propre calcul](03-DIFFICULTE.md).
6. Dans une journée simulée, **Ajuster cette grille** permet d’imposer une cible et des règles. Les modifications sont associées au numéro et au biome. Si ce biome disparaît ce jour-là, elles restent en mémoire pour son éventuel retour.

## Deux hypothèses de départ

| Réglage ou résultat | A · Reprise progressive | B · Continuité |
| --- | ---: | ---: |
| Transfert des acquis | 0 % | 85 % |
| Baisse de découverte | 7 % | 5 % |
| Poids de la grille la plus difficile | 60 % | 80 % |
| Décalage vers plusieurs grilles | 0 | +10 points |
| Tunnel, radeau, sens unique | 50, 90, 130 | 46, 86, 126 |
| Cibles aux niveaux 45 → 46 → 47 | 54 → 43 → 31 | 54 → 50 → 48 |
| Grilles principales et visites | 324 + 40 | 348 + 40 |
| Journées signalées | 38 | 1, respiration validée |

## Vérification du scénario B retenu

| Niveau | Découverte | Baisse initiale | Baisse corrigée | Défi du trajet avant → jour J → après |
| --- | --- | ---: | ---: | --- |
| 46 | Forêt et tunnel | 11,1 % | 7,4 % | 54 → 50 → 48 |
| 86 | Rivière et radeau | 11,8 % | 8,8 % | 68 → 62 → 64 |
| 126 | Ville et sens unique | 11,0 % | 7,3 % | 82 → 76 → 77 |
| 166 | Intérieur de l’école | 10,4 % | 10,4 % volontaire | 96 → 86 → 91 |

La neige accompagne chacune des trois nouvelles règles. Avancer les dates seules enrichit les grilles mais laisse les baisses du trajet inchangées. Le [modèle](03-DIFFICULTE.md) applique donc l’allègement uniquement à la nouvelle grille lors de ces trois arrivées. La journée suivante sert à pratiquer, sans visite intérieure ajoutée automatiquement. Les 180 itinéraires et les 40 visites de B conservent leur emplacement. Seules les cibles des trois arrivées et des trois jours suivants changent.

Une alerte invite à examiner le contenu. Modifier les seuils peut masquer le problème. Vérifier la durée, la compréhension et le plaisir sur des tracés avant de valider une variante.

## Comment le calendrier est construit

Le [plan](04-CAMPAGNE.md) utilise un tirage déterministe pour les fréquences. Les lieux obligatoires et les visites passent en premier, puis les lieux vus le moins récemment. Les étapes sont triées dans le sens du trajet. Au plus une visite intérieure par jour. Le curseur de visites modifie les quotas, les premières visites et réservations narratives restent prioritaires même au minimum.

Les règles nouvelles puis peu pratiquées et absentes depuis longtemps sont prioritaires. La matrice favorise les paires fortes. Le plan automatique évite les exclusions, ajoute la caisse avec la plaque et le trafic avec la déviation. Une modification manuelle peut volontairement provoquer une alerte. Une absence excessive se détecte lors du retour de la règle.

## Sauvegarder et reproduire

- À la réouverture, les anciennes dates locales de B (47, 87, 127) suivent les nouvelles arrivées si leur jalon et leur date étaient restés à leurs valeurs initiales. Les dates personnalisées et les autres réglages sont conservés. Un import JSON explicite restaure les valeurs du fichier.
- **Exporter → Sauvegarder les scénarios** enregistre les deux jeux de paramètres et les modifications manuelles en JSON. Réimporter ce fichier pour reprendre sur un autre poste. Le stockage local du navigateur peut être indisponible ou propre au chemin du fichier.
- **Exporter les grilles CSV** fournit une ligne par grille principale de la campagne sélectionnée avec sa visite éventuelle. Le fichier utilise un point-virgule comme séparateur. Les filtres visuels ne tronquent pas cet export.
- [Référence](dashboard/reference.js) figée sur la révision 85c8148. Pour la renouveler volontairement avec les dépendances de développement déjà installées, depuis `v2` lancer `node --import tsx ../docs/game-design/dashboard/snapshot.ts`. Vérifier ensuite la révision affichée, les chapitres, les alertes historiques et les valeurs de référence.
- Depuis la racine, `node docs/game-design/dashboard/check.mjs` vérifie le modèle et l’interface dans Chromium silencieux avec Playwright installé dans `v2`. Ces dépendances servent uniquement aux contrôles et à l’extraction.

Les projections décrivent des intentions de niveau. L’atelier ne fabrique aucun puzzle jouable. Les itinéraires alternatifs, la nécessité des combinaisons, les fenêtres de circulation, les intérieurs et les conséquences entre grilles restent à valider.
