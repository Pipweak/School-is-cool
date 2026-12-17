# 06 · Registre des décisions

**17 décembre 2026 · Bilan des audits de conception.** En cas de divergence avec un tableau de simulation, ce registre fait foi pour la conception. La [documentation du jeu actuel](../CAMPAGNE.md) décrit la révision 85c8148.

## Validé par le créateur

| Sujet | Décision |
| --- | --- |
| Expérience | Accessible au départ, progressivement exigeante. Privilégier les déclics, les combinaisons et le plaisir d’optimiser. |
| Histoire | Une journée par niveau, une géographie cohérente et de petites missions narratives. |
| Campagne | Cible de **180 niveaux**. Village → Forêt → Rivière → Ville → École. L’école est la destination finale. |
| Difficulté | Distinguer difficulté intellectuelle, richesse et longueur. Progression cumulative avec respirations. Baisse indicative de 5 à 10 % lors d’une découverte, à calibrer. |
| Continuité | Faire évoluer les biomes déjà connus et réutiliser les acquis. Introduire progressivement les grilles supplémentaires. |
| Identité | Petit socle global, majorité de règles propres aux biomes. Une différence graphique seule ne constitue aucune nouvelle mécanique. |
| Voyage | Un biome par grille principale. Chaque transition principale change de biome et possède une raison géographique. |
| Bâtiments | Alterner objectifs simples et intérieurs jouables. Réserver la mini-grille aux visites pertinentes. |
| Interactions | Accepter les clés transportées, les commandes distantes, le choix entre destinations et les sorties alternatives de bâtiments. |
| Retours | Aucun retour à une grille principale antérieure. Une visite intérieure ramène à la grille principale en cours. |
| Jumeaux en ville | Une commande pour les deux. Le premier arrivé reste à l’école, le second termine seul. La journée se termine à la seconde arrivée. Exclure pour l’instant toute circulation en temps réel dans ces grilles, y compris sa déviation. |
| Commandes | Le swipe est le seul déplacement tactile. Conserver le clavier sur ordinateur. |
| Production | Gratuit, français et anglais. Tests automatisés silencieux. Concevoir et valider avant d’engager la refonte du jeu. |

## À discuter

- [Catalogue après audit](02-MECANIQUES.md) et [interactions](08-INTERACTIONS.md) — la sélection de trois règles communes et dix-huit locales est la base de travail. Les détails de collision, les variantes de circulation et les notes par paire restent à tester.
- [Difficulté](03-DIFFICULTE.md) — normalisation, pondérations, seuils locaux, équilibre entre anticipation et temps réel. Les durées dépendent du joueur.
- [Campagne](04-CAMPAGNE.md) — limites des actes, jalons précis, fréquence des trajets, nombre de grilles et répartition des visites.
- [Aventure](05-AVENTURE.md) — emplacement du café et de mamie, missions, bulles, états persistants, règles de reprise et récompenses.
- [Simulation](07-DASHBOARD.md) — comparer A et B, examiner les quatre alertes de B. Ces réglages restent des propositions.

## Reporté ou écarté

| Statut | Sujet |
| --- | --- |
| Reporté | Montagne, tremplins à élan variable, dénivelés, glace fragile, avalanches et boules de neige. |
| Reporté | Bus pilotable dans un tunnel obscur. Phares, éclairage progressif par lampadaires et générateurs. Préserver l’idée de vraie obscurité. Tester la difficulté et la rupture de contrôle avant toute réintégration. |
| Écarté | Retour libre entre grilles, flèches tactiles, tutoriel pour un simple changement d’apparence et passage automatique à deux grilles pour tout le reste du jeu. |
| Remplacé | L’ancien objectif de 224 niveaux cède la place à 180. Les 224 **grilles jouables** actuelles correspondent à 150 niveaux. |

## Suite proposée

1. Examiner les niveaux 46, 86, 126 et 166 de B. Comparer le contenu de chaque grille avec la cible annoncée.
2. Tester une seule différence à la fois en copiant un scénario dans l’autre. Exporter les réglages retenus avant de les modifier.
3. Avant toute production, vérifier sur quelques tracés que les interactions sont nécessaires, que les règles se comprennent et que les erreurs se rattrapent.

L’atelier local et ses mesures restent dans la documentation. La campagne jouable, les sauvegardes et la publication restent indépendantes de ces essais.
