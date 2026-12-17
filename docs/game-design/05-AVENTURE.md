# 05 · Les matins de Mika

[Campagne](04-CAMPAGNE.md) · [Décisions](06-DECISIONS.md)

## Règles validées

- Une grille principale correspond à un biome. Un déplacement vers la suivante change de lieu et doit se comprendre dans l’histoire. Le bus relie deux lieux différents.
- Les objectifs peuvent être simples, liés à un bâtiment avec une courte animation ou joués dans un intérieur. Réserver les mini-grilles aux visites qui apportent une décision intéressante.
- Une fois la grille principale quittée, aucun retour. Seule exception, ressortir d’un bâtiment pour reprendre la grille principale en cours.
- Les quatre formes d’interaction ci-dessous sont retenues. Les exemples concrets restent modifiables.

| Interaction | Exemple de journée | Conséquence à montrer |
| --- | --- | --- |
| Objet transporté | Prendre une clé au village pour ouvrir le portail forestier. | Indiquer son usage avant de partir. |
| Commande distante | Actionner un mécanisme en forêt qui abaisse un pont sur la rivière. | Donner un aperçu du passage concerné. |
| Choix de destination | Deux arrêts au village mènent à la forêt ou à la rivière. | Annoncer les deux destinations et permettre de finir par chaque branche. |
| Sortie alternative | Entrer à la boulangerie et ressortir dans une autre rue du village. | Reprendre la même grille par une autre case, en conservant son état. |

## Intérieurs proposés

| Lieu | Première visite simulée | Objectif et mobilier | Visites indicatives |
| --- | --- | --- | ---: |
| Boulangerie du village | 65 | Croissant parmi comptoir et présentoirs | 10 |
| Café du village ou de la ville | 98 si village | Boisson entre tables et chaises | 9 |
| Maison de mamie en forêt ou au village | 134 | Bisou à mamie entre canapé et fauteuils | 8 |
| Bibliothèque en ville | À replacer | Rendre un livre parmi les rayonnages | 5 |
| École en ville | 166 | Rejoindre la classe parmi les casiers | 8 |

Autres lieux évoqués sans engagement de production — maison de Mika, épicerie, cabane du garde forestier, refuge, moulin, écluse et maison du pêcheur. Tester de petites surfaces de 5 × 5 ou 6 × 6. Garder les commandes habituelles. Les tables et canapés peuvent reprendre la collision d’un obstacle fixe.

## Objectifs visuels à prototyper

Mika doit pouvoir lire sa journée d’un coup d’œil. Essayer des bulles illustrées à droite sur ordinateur et une ligne intégrée à l’en-tête sur mobile, sans réduire le plateau. Montrer les objectifs à venir atténués, ceux disponibles en couleur, ceux accomplis éclairés avec une coche et ceux verrouillés avec un cadenas. Utiliser des repères qui restent lisibles sans couleur. Prévoir un nom accessible en français et en anglais.

Exemple de séquence proposée — café, croissant, visite à mamie, bus, école. Afficher l’ordre seulement lorsqu’il compte. Tester une courte animation vers la bulle lors de la collecte, compatible avec la réduction des mouvements.

## Conséquences à vérifier avant production

- Une décision irréversible doit toujours laisser une solution. Si une clé est obligatoire, retenir Mika avant le départ et expliquer ce qui manque. Tester chaque sortie, y compris les chemins moins efficaces.
- Conserver l’état extérieur pendant une visite. Définir les limites d’annulation, de reprise et de redémarrage, notamment après une sortie alternative.
- Pour des grilles indépendantes à destination fixe, les minima locaux s’additionnent. Dès qu’une action influence la suite, rechercher l’optimum sur le trajet entier, inventaire, sorties et commandes compris.
- Décider si plusieurs chemins optimaux sont acceptables pour un trajet à embranchement. Préciser le calcul des cloches et du chrono pour les intérieurs et les attentes de circulation.
