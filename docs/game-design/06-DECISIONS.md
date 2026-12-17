# 06 · Registre des décisions

**17 décembre 2026 · Conception avant audit.** En cas de divergence avec un tableau de simulation, ce registre fait foi pour la conception. La [documentation du jeu actuel](../CAMPAGNE.md) décrit la révision 85c8148.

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
| Commandes | Le swipe est le seul déplacement tactile. Conserver le clavier sur ordinateur. |
| Production | Gratuit, français et anglais. Tests automatisés silencieux. Concevoir et valider avant d’engager la refonte du jeu. |

## À discuter

- [Catalogue](02-MECANIQUES.md) — composition exacte du socle, avenir du vent, règles propres à chaque lieu et doublons. Aucun nombre minimal d’obstacles par biome.
- [Difficulté](03-DIFFICULTE.md) — normalisation, pondérations, seuils locaux, équilibre entre anticipation et temps réel. Les durées dépendent du joueur.
- [Campagne](04-CAMPAGNE.md) — limites des actes, jalons précis, fréquence des trajets, nombre de grilles et répartition des visites.
- [Aventure](05-AVENTURE.md) — emplacement du café et de mamie, missions, bulles, états persistants, règles de reprise et récompenses.
- [Simulation](07-DASHBOARD.md) — fonctionnalités, ergonomie et règles d’alerte du futur outil.

## Reporté ou écarté

| Statut | Sujet |
| --- | --- |
| Reporté | Montagne, tremplins à élan variable, dénivelés, glace fragile, avalanches et boules de neige. |
| Reporté | Bus pilotable dans un tunnel obscur. Phares, éclairage progressif par lampadaires et générateurs. Préserver l’idée de vraie obscurité. Tester la difficulté et la rupture de contrôle avant toute réintégration. |
| Écarté | Retour libre entre grilles, flèches tactiles, tutoriel pour un simple changement d’apparence et passage automatique à deux grilles pour tout le reste du jeu. |
| Remplacé | L’ancien objectif de 224 niveaux cède la place à 180. Les 224 **grilles jouables** actuelles correspondent à 150 niveaux. |

## Prochaines décisions

1. **Passer en Élevé pour l’audit des mécaniques.** Commencer par le socle et le village, puis examiner un biome à la fois. Rendre une recommandation courte et attendre l’arbitrage avant de figer le catalogue.
2. Définir et calibrer les mesures en Élevé. Valider les spécifications du simulateur avant de le développer.
3. Itérer en Moyen sur les scénarios. Revenir en Élevé pour la revue d’ensemble.
4. Réserver le mode Très élevé et le travail en équipe à la production approuvée. Cette documentation ne lance aucune implémentation.

Pour chaque arbitrage futur, indiquer la date, la décision et sa raison, puis mettre à jour les documents concernés.
