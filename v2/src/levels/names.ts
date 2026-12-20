import type { Room } from '../contracts'

type Label = [string, string]
export const buildings: Record<Room, Label> = {
  home: ['La chambre de Mika', 'Mika’s bedroom'],
  bakery: ['La boulangerie', 'The bakery'],
  cafe: ['Le café', 'The café'],
  grandma: ['Chez mamie', 'Grandma’s house'],
  library: ['La bibliothèque', 'The library'],
  school: ['Dans l’école', 'Inside school'],
}
const mornings = `
En retard !|Running late!
Le coin de la rue|Around the bend
Merci, les sapins|Thanks, pine trees
Demi-tour|Turn around
Le facteur|The postman
Première neige|First snow
Le chemin blanc|The white path
Au pied du clocher|By the steeple
Derrière la poste|Behind the post office
La bonne butée|Just the right stop
Un petit déclic|A little click
Retour au portail|Back to the gate
Le raccourci|The shortcut
La cour des voisins|Next door
Ouvert, fermé|Open, shut
Le tour du pâté|Around the block
Deux circuits|Two circuits
La clé des champs|Out in the fields
Les deux ruelles|Two little lanes
Les volets bleus|Blue shutters
Pas de côté|Sidestep
L’aller-retour|There and back
La cour en pente|The sloping yard
Crac !|Crack!
La dernière barrière|The last fence
Avant le dégel|Before the thaw
La vieille remise|The old shed
L’impasse|The blind alley
À travers la haie|Through the hedge
Mon cartable !|My schoolbag!
Le jardin de glace|The ice garden
Un pas de plus|One more step
Derrière chez nous|Our backyard
La cour du marché|The market square
Le grand ménage|Tidying up
Un peu de muscle|A little muscle
Le déménagement|Moving day
La caisse oubliée|Left behind
Au fond de la cour|Across the yard
Un coin libre|A free corner
Le petit entrepôt|The little warehouse
À bout de bras|At arm’s length
Changement de place|Switching places
La rue du moulin|Mill Street
Le tour du village|All around town
Le premier bus|The first bus
Sous les racines|Beneath the roots
La ligne du matin|Morning service
Le bruit du givre|Frost crackling
Le passage secret|Secret passage
À la lisière|The woodland edge
Le chemin creux|The hollow way
Les bonnets rouges|Red hats
Sur la piste|On the trail
Un poids en place|A weight in place
Entre deux pins|Between pines
Le sentier caché|The hidden trail
Sous la neige|Under the snow
L’autre versant|The far side
À angle droit|At right angles
Le tronc couché|The fallen log
Le retour du soleil|Sunlight returns
Un chemin de traverse|A side path
Aux aurores|At dawn
Un croissant chaud|A warm croissant
À la volée|On the fly
Le sentier des lutins|Elfin trail
La pente douce|Gentle slope
Sur les traces|Following tracks
Boïng !|Boing!
Sous le grand chêne|Under the oak
D’un bond|In one leap
La boucle du matin|Morning loop
La piste aux étoiles|Starlit trail
Le tourniquet|The turnstile
Le bon axe|The right angle
Du pain pour demain|Bread for tomorrow
De fil en aiguille|Little by little
Une trouée de ciel|A patch of sky
Deux petites courses|Two errands
La clairière|The clearing
Le dernier virage|The last bend
Le chant du merle|Blackbird song
À travers bois|Through the woods
La grande traversée|The long crossing
Sur le radeau|Raft ride
Au ras de l’eau|Water’s edge
Une bonne odeur|Something smells good
L’autre rive|The far bank
À contre-courant|Upstream
Le matin bleu|Blue morning
Un détour au sec|A dry detour
Le sous-bois|The undergrowth
Les fils d’argent|Silver threads
Un tout petit pas|A tiny step
Vers le large|Outward bound
La brume se lève|The mist lifts
Chocolat ou café ?|Cocoa or coffee?
Sous le pont|Under the bridge
Cent matins|A hundred mornings
L’appel de la rive|The river calls
Trois étapes|Three stops
Le long méandre|The long bend
Au bord du quai|On the quay
La petite île|Little island
La glace dérive|Drifting ice
Une tasse bien chaude|A warm cup
La courbe du fleuve|River bend
À la bonne heure|Right on time
Dans le bon ordre|In the right order
La fournée du jour|Today’s batch
Le bout du monde|The world’s edge
Deux rives, un chemin|Two banks, one path
La clé du portail|The gate key
La ligne des pins|The pine line
Un nuage de lait|A splash of milk
Sous les branches|Under the branches
Une queue rousse|A russet tail
Sur mes pas|In my footsteps
La trace du renard|Fox tracks
La rive change|Shifting shores
Marée montante|Rising tide
Le fournil|The bakehouse
À emporter|To go
Les grandes eaux|High water
Sens unique|One way
Au pied des tours|Below the towers
Le boulevard|The boulevard
D’un trottoir à l’autre|Across the street
En centre-ville|Downtown
L’avenue des écoles|School Avenue
Le quartier neuf|The new quarter
Un arrêt de plus|One more stop
Un bisou pour mamie|A kiss for Grandma
La terrasse|The terrace
Les petits pains|Fresh rolls
Au feu vert|Green light
Le flot des voitures|Rush hour
Un instant, Mika !|Wait a moment!
Le fauteuil rouge|The red armchair
Les vases communicants|Connected pools
Les reflets du ciel|Sky reflections
Le quai des brumes|Misty wharf
Le café des amis|The corner café
Le goûter de mamie|Grandma’s snack
L’écluse lointaine|The distant lock
Un croissant, vite !|A croissant in a hurry
Le tram du matin|Morning tram
Par les quais|Along the quays
Un livre à rendre|A book to return
Le grand carrefour|The crossroads
Le jardin de mamie|Grandma’s garden
Une minute de pause|A minute to spare
Quatre horizons|Four horizons
Le chemin des écoliers|The scenic route
Entre les rayons|Between the shelves
Route barrée|Road closed
La boîte à biscuits|The cookie tin
Le pain doré|Golden toast
En pleine lumière|In the sunlight
La page cornée|A folded page
Deux lignes de bus|Two bus routes
Une écharpe oubliée|A forgotten scarf
Le sucre en morceaux|Sugar cubes
Des toits à la rivière|Rooftops and rivers
Première récré|First recess
Des histoires plein la tête|A head full of stories
Mon casier|My locker
Comme deux gouttes d’eau|Seeing double
Un banc pour deux|A bench for two
Les moufles de mamie|Grandma’s mittens
Dans le couloir|Down the hall
Le préau|The schoolyard
La porte de côté|The side door
Le cahier bleu|The blue notebook
Encore un chapitre|One more chapter
La cour s’éveille|The playground wakes
Un dernier bisou|One last kiss
Le petit déjeuner|Breakfast time
La dernière sonnerie|The final bell
`
  .trim()
  .split('\n')
  .map((line) => line.split('|') as Label)

export const titleOf = (id: number) => mornings[id - 1]
