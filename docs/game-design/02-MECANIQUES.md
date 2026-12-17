# 02 · Catalogue pour l’audit

[Vision](01-VISION.md) · [Décisions](06-DECISIONS.md) · [Mesure des combinaisons](03-DIFFICULTE.md)

**Principe validé.** Garder un petit socle commun et donner à chaque biome une logique propre. Aucun quota de nouveautés. **Les règles ci-dessous sont candidates**, même si une version existe déjà dans le jeu. Les noms et l’affectation aux biomes restent ouverts.

## Socle proposé

| Règle | Décision du joueur |
| --- | --- |
| Glissade cardinale, cœur du jeu | Prévoir la prochaine position d’arrêt avant de partir. |
| Obstacle fixe | Utiliser la case précédente pour s’aligner. Rocher, arbre, berge et immeuble partagent cette collision. |
| Neige, statut universel à confirmer | S’arrêter sur la case elle-même, depuis plusieurs directions possibles. |

Les objectifs et transports sont décrits dans [Aventure](05-AVENTURE.md). Le vent existe dans le jeu actuel. Son avenir reste ouvert depuis le report de la montagne.

## Village · Manipuler le terrain

| Candidate | Règle envisagée et apport | À examiner |
| --- | --- | --- |
| Interrupteur | Ouvrir ou refermer une porte en passant sur une commande. Réutiliser la porte comme butée. | Deux circuits sont un approfondissement de la même règle. |
| Barrière fragile | Le premier choc arrête Mika puis détruit la barrière. | La butée doit être utile avant sa disparition. |
| Caisse | Un choc pousse la caisse d’une case libre et arrête Mika. | Peut-on créer un blocage définitif dans un coin ? |
| Plaque de pression | La caisse doit rester sur la plaque pour maintenir le passage ouvert. | Mettre en concurrence deux usages de la même caisse. |
| Portillon tournant | Chaque traversée fait pivoter l’axe autorisé de 90°. | Comparer au pont pivotant. |
| Caisse lestée | Variante évoquée tardivement, comportement à définir. | Écarter si elle ne change aucune décision. |

## Forêt · Transformer une trajectoire

| Candidate | Règle envisagée et apport | À examiner |
| --- | --- | --- |
| Tunnel forestier | Ressortir ailleurs dans la même direction, toujours en glissade. | Préparer l’angle d’entrée. Distinct du tunnel obscur reporté. |
| Tronc incliné | Réfléchir la trajectoire à angle droit selon la direction d’arrivée. | Comparer à une rafale à direction fixe. |
| Champignon | Rebondir de deux cases puis s’arrêter. | Définir le rebond si la voie est occupée. |
| Toile | Arrêter Mika et limiter la prochaine glissade à deux cases. | Vérifier que le choix du départ distingue cette règle du rebond. |
| Ours | Le premier passage à proximité déplace l’ours vers une case annoncée. | Prévoir sa nouvelle position, sans hasard ni collision ambiguë. |

## Rivière · Gérer les passages

| Candidate | Règle envisagée et apport | À examiner |
| --- | --- | --- |
| Radeau | Traverser entre deux rives. Le radeau reste du côté d’arrivée. | Prévoir sa disponibilité pour une traversée ultérieure dans la même grille. |
| Banquise | Une plaque dérive d’une case à chaque départ de Mika. | Définir sa course, ses limites et la sécurité de Mika. |
| Marée | Certaines cases alternent entre terre et eau toutes les trois glissades. | Comparer aux feux et préciser le cas d’une case occupée. |
| Barrage | Transférer définitivement l’eau d’une zone vers une autre. | Garantir une issue après chaque activation possible. |

## Ville · Lire la circulation

| Candidate | Règle envisagée et apport | À examiner |
| --- | --- | --- |
| Sens unique | N’autoriser l’entrée que dans une direction. | Rendre lisible le coût d’un engagement. |
| Voitures | Version actuelle au tour par tour. Variante proposée en mouvement continu sur voies visibles. | Comparer réflexion, réflexes et accessibilité. |
| Feux piétons | Variante continue avec vert protégé, vert clignotant puis rouge. | Les traiter comme signal de trafic. Traversée au rouge et sanction restent ouvertes. |
| Passage piéton | Choisir de s’arrêter ou de poursuivre la glissade. | Trouver une commande compatible avec le swipe seul, sans geste chronométré. |
| Métro | Choisir une station de sortie parmi plusieurs. | Comparer au tunnel et au choix de bus. |

Pour un éventuel prototype en temps réel, prévoir des arrêts sûrs, une attente illimitée et des cycles lisibles. Tester un retour au dernier arrêt après collision. Le solveur actuel raisonne par glissade et ne démontre pas la faisabilité d’un passage chronométré.

## Premier audit à mener en mode Élevé

1. Pour chaque règle, décrire la décision nouvelle, le changement d’état et la règle existante la plus proche.
2. Donner un exemple où la remplacer par sa voisine modifie réellement le raisonnement. Vérifier aussi les variantes visuelles.
3. Proposer plusieurs usages et au moins une interaction nécessaire. Exemple à tester au village, utiliser une barrière avant sa destruction pour placer une caisse sur une plaque.
4. Examiner les impasses, la lisibilité mobile, l’annulation et la capacité du solveur à valider chaque situation.
5. Rendre un tableau court par biome avec un avis motivé pour chaque règle. Garder, fusionner, retravailler ou reporter. Faire valider avant de figer les niveaux.

Paires à comparer lors de l’audit — liane et tunnel, pont-levis et porte, pont pivotant et portillon, courant et vent, tourbillon et tunnel, chantier et obstacle mobile. Une variante peut enrichir un biome sans être comptée deux fois.
