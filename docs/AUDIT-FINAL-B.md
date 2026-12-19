# School is Cool V2 · Audit final de la campagne B

État local de `codex/campaign-b`, base `861f743`, modifications P1 à P3 incluses. Le [rapport initial](AUDIT-CAMPAGNE-B.md) portait sur 389 grilles. Les cinq pièces supplémentaires des niveaux 80 et 110 sont incluses ici.

**Aucun blocage P1 reproduit.** Les 180 journées sont terminables avec trois cloches. Les 394 grilles ont chacune une solution minimale unique. Les corrections de fin de campagne ont été vérifiées par des tests ciblés.

[Détail des 394 grilles au format CSV](AUDIT-FINAL-B.csv) · [Règles et changements de parcours](CAMPAGNE-B.md)

## Suivi des dernières corrections

| Priorité | Où | Résultat |
|---|---|---|
| P2 · Affichage debug | [154](http://127.0.0.1:4173/atlas.html?level=154), Rivière | ↑ ← ↓ déclenche l’alerte de marée. Les commandes en 568 × 320 et l’itinéraire en 1080 × 600 restent visibles. |
| P3 · Affichage debug | [141](http://127.0.0.1:4173/atlas.html?level=141), Ville | → déclenche l’alerte du feu. Les commandes restent dans l’écran en 568 × 320. |
| P3 · Impasses | 147 Village, 151 et 154 Rivière | La consigne « Essaie » distingue les sorties possibles du refus. Après → ↑ aux 147 et 151, la gauche reste libre. Après ← → au 154, le haut reste libre. Le refus ne coûte pas de coup. |
| P3 · Rythme | 170 → 171 et 178 → 179 | Les deux hausses de 35 glissades sont ramenées à +1 et −1 par déplacement de deux étapes de rivière. Les minima passent de 42 et 77 à 59 et 60, puis de 47 et 82 à 65 et 64. |

Après correction, cinq scénarios ont été contrôlés sous Chromium en français, en jeu normal et en debug, en 320 × 568, 568 × 320, 1080 × 600 et 1366 × 768. Aucun dépassement des commandes ou de l’itinéraire dans ces essais. Les tests ciblés confirment les trois cloches sur les quatre journées redistribuées. Le CSV intègre leurs 16 grilles. La difficulté ressentie et la compréhension des messages restent à évaluer avec des joueurs.

## Bilan des corrections

| Lot | Résultat |
|---|---|
| P1 · Champignons et rondins | 110 allers-retours gratuits de champignon sur 43 grilles et 6 retours de rondin sur 6 grilles conservent un chemin d’animation. Les tests de rendu vérifient le rebond et l’orientation face à une sortie bloquée. Le 60 explique cet arrêt. |
| P1 · Visites | 37 visites avec retour ou sortie et 8 classes. Les 80 et 110 ont respectivement deux et trois intérieurs. Sur 518 entrées possibles hors école, 298 ont une portion de glissade à reprendre. La présentation s’arrête à la bonne façade. Aucun cas récupérable où un feu ultérieur couperait cette entrée. La porte bleue du 174 est expliquée dans la boulangerie. |
| P2 · Impasses | Sur 87 146 états théoriques, 3 515 ne permettent plus de gagner. Ils concernent 47 grilles extérieures sur 41 journées. Le moteur protège les 1 371 transitions qui y conduiraient depuis un état récupérable. Aucun intérieur sans issue. |
| P2 · Feux et marée | 32 grilles permettent une approche du feu à distance. Le 155 conserve uniquement le contact direct, le 156 offre une approche à distance. Les arrêts interdits sur le feu concernent 11 grilles, ceux à marée montante 15. Les tests vérifient notamment l’attente au rouge, la reprise et les refus sans coup supplémentaire. |
| P2 · Tutoriels et objectifs | 45 bulles sur 39 grilles, toutes avec cible présente. Introductions des biomes aux 1, 46, 86 et 126. Les leçons avant et après transition sont vérifiées aux 46, 114, 146 et 166. Cartable vérifié au 30 et dans les huit journées avec classe. |
| P3 · Rythme et répétitions | Les cinq pics identifiés après le lot P1 sont résorbés. Aucune hausse ne double le minimum tout en ajoutant au moins 15 coups. Aucun tracé identique ni suite minimale identique parmi les 394 grilles. Les cafés 98 et 144 ont leurs propres solutions. Le 22 reprend les deux circuits du 17. Le titre du 147 correspond au croissant. |

## Étendue et limites

- Validation du dépôt sur 348 grilles principales, une variante au 162 et 45 intérieurs. Les 4 846 retraits d’éléments testés ont tous un effet relevé par le validateur. Les 394 accès directs de debug reconstituent la grille demandée.
- Lors de l’audit initial des 394 grilles, 98 tests de logique et 9 tests Chromium réussis. Le parcours automatisé des 180 journées atteint 540 cloches. Il choisit la forêt au 162 et active les mouvements réduits après le 29. L’autre ligne est contrôlée séparément par les tests de reprise et le solveur.
- Le CSV donne le minimum de la journée répété sur chaque ligne et les commandes propres à la grille. Une visite interrompt la suite extérieure. Au 162, choisir une seule des deux étapes 2. Les colonnes de mouvements comptent les couples état-direction issus de positions récupérables. Les états sans issue sont comptés avant protection. Le solveur suppose que le joueur peut attendre le vert.
- Les tests ne couvrent pas chaque animation en temps réel, toutes les tailles d’écran ou les autres moteurs de navigateur. Le confort de jeu et la compréhension des textes restent à apprécier en partie.
