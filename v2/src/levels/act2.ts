import type { Biome, Level } from '../contracts'

// Each leg has an independently verified minimum. Reaching the bus fixes
// its destination, so the journey minimum is the sum of both minima.
type Leg = [biome: Biome, optimal: number, layout: string, ordered?: boolean]

function trip(key: string, title: Level['title'], outbound: Leg, arrival: Leg) {
  function leg([biome, optimal, layout, ordered]: Leg, key: string) {
    return { key, title, biome, optimal, rows: layout.split('/'), ordered }
  }
  return { ...leg(outbound, key), next: leg(arrival, key + '-end') }
}

// The key records the original journey. Inserting or reordering levels only
// changes the display number, never the key stored in a player's save.
export const bus = [
  trip(
    'trip-77',
    ['Le premier bus', 'The first bus'],
    ['village', 7, '.#....../......../.....G*./......../......../......../.......#/..#....S'],
    ['village', 7, '...S.../.....G./......./......./...#v../......#/..#....'],
  ),
  trip(
    'trip-78',
    ['Les bottes de Papa', 'Dad’s boots'],
    ['village', 7, '...#../.G..../..S.../.....#/..#.../......'],
    ['village', 7, '...##S./..*..../......./#.<..../....G../.#...../..#....'],
  ),
  trip(
    'trip-79',
    ['La rue des lanternes', 'Lantern Lane'],
    ['village', 7, '....G../..#..A./##....#/......#/....a../..S..../.......'],
    ['village', 7, '..#...../......../*..#..../..*...G./......../......../...#...S/......#.'],
  ),
  trip(
    'trip-80',
    ['Deux petits bonds', 'Two short hops'],
    ['village', 8, 'S..#.../......#/......./..#.G../#....../.>.*.../.......'],
    ['village', 8, '..#.a./.A#.S./..G#../...#../.#..../......'],
  ),
  trip(
    'trip-81',
    ['La boîte aux lettres', 'The mailbox'],
    ['village', 9, '..*.../##.G../...A.S/....../....#./#.a..#'],
    ['village', 8, '..#..../.#.#.../.G...../..#^.../.....##/.#...S./.......'],
  ),
  trip(
    'trip-82',
    ['Dernier arrêt au village', 'Last stop in town'],
    ['village', 9, '.>...#/.S..../#....#/.#..../....../.G#...'],
    ['village', 8, '......#./......../......../#...#a../.....#../.....#../.A.S..../G.#..^..'],
  ),
  trip(
    'trip-83',
    ['À l’ombre des sapins', 'Under the firs'],
    ['forest', 8, '.....#../..*...../......../....#.../..#G...#/....#.../......../....S...'],
    ['forest', 8, '...S.../......./......#/.#...../..A..../..G..../.a#....'],
  ),
  trip(
    'trip-84',
    ['Les branches basses', 'Low branches'],
    ['forest', 9, '......../.....##S/..*...../....#..</......../.....#.#/....#.G./..#.....'],
    ['village', 8, '.*..../.a..../.#S.../.....#/....../.#AG#.'],
  ),
  trip(
    'trip-85',
    ['La scierie', 'The sawmill'],
    ['village', 10, '.#aS../...#.</G#..../A.#.../#...#./...#..'],
    ['forest', 10, '......./...G.../....*a./#....../......#/...A..S/..#....'],
  ),
  trip(
    'trip-86',
    ['Un tunnel dans la colline', 'Through the hill'],
    ['forest', 6, '...#o../.....#./.o....G/......./......./......#/..#.S..'],
    ['forest', 7, '......../......../.#..G.../....*.../......../..#...../#......./.......S'],
  ),
  trip(
    'trip-87',
    ['La sortie secrète', 'The secret exit'],
    ['forest', 7, '......../*.#...../......../.....o../......../......../.......#/.#.G..oS'],
    ['village', 7, '...#../....G#/....#./....../S.#.../....^#'],
  ),
  trip(
    'trip-88',
    ['Des traces sous la neige', 'Tracks under the snow'],
    ['forest', 8, '.....o./...S.../..#.#.#/.G.#.../......./..o..../.#.....'],
    ['forest', 8, '.#...S.#/.....#../.*....o./......../....G.#./......../..#.o.../.......#'],
  ),
  trip(
    'trip-89',
    ['La bourrasque du tunnel', 'A gust in the tunnel'],
    ['forest', 9, '......../..S...../..o#..../......../..#.G.../...o.v../......../...#..#.'],
    ['forest', 9, 'S...o#./#....../G...#../..o..../......./......./.#.....'],
  ),
  trip(
    'trip-90',
    ['Le chapeau du garde', 'The ranger’s hat'],
    ['village', 9, '....S.../......a./#.G...../..A...#./......../......../......../..^..#..'],
    ['forest', 9, '...#.../S...#.</..##.../#.G..../....o*./#o.#.../.......'],
  ),
  trip(
    'trip-91',
    ['Le verrou du refuge', 'The cabin latch'],
    ['forest', 10, '...#.../......./ao..G#./......#/....#../o....../..#AS..'],
    ['village', 9, '..#G##/#...S./A..^../....../...a../.#....'],
  ),
  trip(
    'trip-92',
    ['Par-delà les pins', 'Beyond the pines'],
    ['forest', 13, '.....#./.#...../.S#.#.o/#.G#.../.o.#.../...<.../#..*.#.'],
    ['forest', 10, '.o#...../...SAG.#/.#...#../......../....a.../#.#..v../...#.o../........'],
  ),
]

export const bridges = [
  trip(
    'trip-93',
    ['Les rives bleues', 'Blue banks'],
    ['river', 9, '..G.#../.....#S/#....../....#../.....#./...~.../...~~..'],
    ['forest', 8, '......../.#G#S.../##....../....o.../......../......../..#....o/........'],
  ),
  trip(
    'trip-94',
    ['Les galets blancs', 'White pebbles'],
    ['river', 8, '.#...../.....#./......#/*.#..../......G/....~.#/....~S.'],
    ['river', 9, '..G#..../.#...#../#......./...o..../o.....#./......../..~S..../..~.....'],
  ),
  trip(
    'trip-95',
    ['Le premier pont', 'The first bridge'],
    ['river', 7, '..~.#./.P~.p./S....#/.G.#../....../......'],
    ['river', 6, '..#...../G......./...*..../......../......../~~....../......../.S......'],
  ),
  trip(
    'trip-96',
    ['Le sentier du castor', 'The beaver trail'],
    ['river', 7, '#...#.../.#...~~./...~G~.o/.o.~..../......../......../......../......S.'],
    ['river', 7, '.p..#../...S.../......./~....../P.G..../......./..~~...'],
  ),
  trip(
    'trip-97',
    ['Le quai de la poste', 'The mail dock'],
    ['river', 9, '..S.#./....p*/~~..../..P~../....../..G.#.'],
    ['river', 8, '...#.../G...~../.~~.~../P....../~.....p/S..#.../......#'],
  ),
  trip(
    'trip-98',
    ['La galerie noyée', 'The flooded passage'],
    ['forest', 9, '.G.#..../.o....../......../...o..../..#...../#..#S#../.#....../.....^..'],
    ['river', 8, '......./.#....o/......./....#p./...G.../.S.~Po./...~...'],
  ),
  trip(
    'trip-99',
    ['Vent de travers', 'Crosswind'],
    ['river', 11, '.....S/P...G./~~..../....~~/.^..p./......'],
    ['river', 10, '.p.~.../.#.~.../...S.*./#....../....~P./.....G./.......'],
  ),
  trip(
    'trip-100',
    ['Les ponts jumeaux', 'Twin bridges'],
    ['river', 8, '~...../P.P~.#/....p./....G./.#...S/......'],
    ['river', 8, '.#....#/...#.../......G/.....~~/......./.....S./.*.....'],
  ),
  trip(
    'trip-101',
    ['Le moulin à eau', 'The watermill'],
    ['river', 9, '.......#/......../..o...~P/.....G../..#...../#......./p....#.o/...S....'],
    ['river', 11, '....#../P~...#S/p~G..../..#...*/......./......./....P~.'],
  ),
  trip(
    'trip-102',
    ['La double écluse', 'The double lock'],
    ['river', 10, '.p....../......../~P....../..S....#/..#...../...PG.../...~..../.#......'],
    ['river', 11, '.#..../....../.^..p./...S~~/..~P../..~..G'],
  ),
  trip(
    'trip-103',
    ['Un quart de tour', 'A quarter turn'],
    ['river', 8, '..#.G./....~R/....../r~~.../.~S.../.....#'],
    ['river', 7, '.....S./....~~./##....#/...#.../G....../..#..../.......'],
  ),
  trip(
    'trip-104',
    ['Le compas du marin', 'The sailor’s compass'],
    ['river', 8, '..#.#../..S..#G/~....../~p...~P/.#...../......./.......'],
    ['river', 9, '..S.#.../......../......../......../......../#....r.*/.~~R..../..G.#...'],
  ),
  trip(
    'trip-105',
    ['La grotte de glace', 'The ice cave'],
    ['river', 10, '#......./..G...../#....#../.~R...../o#....../...S#..o/......../.......r'],
    ['forest', 9, '......./.vo..../...*..#/......S/#...o../....#.#/...#G..'],
  ),
  trip(
    'trip-106',
    ['Au fil du courant', 'Downstream'],
    ['river', 9, '......v/....#../....G.#/......./..r..../.#..R~./.S...~.'],
    ['river', 12, '.#..P../.S..~../....#../.....#./...p.../.....#./..#.P~G'],
  ),
  trip(
    'trip-107',
    ['Sous le viaduc', 'Under the viaduct'],
    ['river', 10, '..#..G/...R~~/P...~./~r...p/....../..S..#'],
    ['river', 10, '....#../~~...#./..o..G./#....../S..#..o/......./.......'],
  ),
  trip(
    'trip-108',
    ['La maison de l’éclusier', 'The lockkeeper’s cottage'],
    ['river', 10, '..#...../......../..~P..../....#.../......G./......#./..*p..../...~P.S.'],
    ['river', 10, '#a...../...#S.#/A..r.../......./.~R..../#G...../..#....'],
  ),
  trip(
    'trip-109',
    ['Les vannes du barrage', 'The floodgates'],
    ['forest', 12, '.....#../......S./......../.GA...../...>...#/..a...../......#o/.#.o.#..'],
    ['river', 11, 'p....P~/...#.../.....S./....~R./#...G../.#...#./r......'],
  ),
  trip(
    'trip-110',
    ['La grande traversée', 'The great crossing'],
    ['river', 13, '#.....S/p.#..../......./rP..#../.~.#.~R/..~G.../..~....'],
    ['river', 11, '......S./......../.....~P./....*.../......../...GP.../....~.../.p.....#'],
  ),
]

export const errands = [
  trip(
    'trip-111',
    ['Un café à emporter', 'Coffee to go'],
    ['village', 8, 'S....#/.G..../....../...c#./#..#../......'],
    ['village', 7, '...#..../..#...../#......./......../.....G../.#.#S.../.#.....*/........'],
  ),
  trip(
    'trip-112',
    ['La tasse bleue', 'The blue cup'],
    ['village', 8, '......./......S/.#...../......G/..*..#./....c.#/.......'],
    ['village', 9, '.......#/......../......../S......./#......a/...G..#./A......./......#.'],
  ),
  trip(
    'trip-113',
    ['Le café des bois', 'Woodland café'],
    ['village', 10, '......../......../...#..../#.>..G../..#...../..c...../S......./.#......'],
    ['forest', 9, '..#.G.#./......../.#...o../..#...../.S.#...o/......../....#.../.....#..'],
  ),
  trip(
    'trip-114',
    ['Le thermos de voyage', 'The travel mug'],
    ['village', 10, '..S..../...#a../..G...#/..#...A/...c.../......./.......'],
    ['river', 10, '.....#../.......p/.S.~..../...~..~./##....~~/..#.P~../......../.G......'],
  ),
  trip(
    'trip-115',
    ['La première fournée', 'Fresh from the oven'],
    ['village', 8, 'k..#..../......../......../......../....S.G./......../..#...../.....#..'],
    ['village', 9, '.....#G/......./......./..>...#/...#..S/......./...#...'],
  ),
  trip(
    'trip-116',
    ['La farine sur le nez', 'A dusting of flour'],
    ['village', 9, '.*...../....#.#/...#k../...G.../.#...S./......./.......'],
    ['village', 9, '...#../.S*AG#/....#a/....../....../......'],
  ),
  trip(
    'trip-117',
    ['Le raccourci du boulanger', 'The baker’s shortcut'],
    ['forest', 9, '.....S./.#k...o/......./#o...../G#...../......./#......'],
    ['village', 10, '.....#/..GA../...>../...S.#/.a..../..#...'],
  ),
  trip(
    'trip-118',
    ['Un croissant tout chaud', 'Warm and flaky'],
    ['village', 10, '...#..../......k./....#.../#....a../......#./S......./......../.....AG#'],
    ['river', 11, 'G#.r.#./......./R~...../.....~./.....~S/......./#......'],
  ),
  trip(
    'trip-119',
    ['Deux courses en chemin', 'Two errands'],
    ['village', 9, '..#..#./......./......./...S.../.k...../....#../.G..#c#'],
    ['village', 9, '.#..S../....#../......./.##..../.....*./...G.../..#..#.'],
  ),
  trip(
    'trip-120',
    ['La petite monnaie', 'Pocket change'],
    ['village', 10, '....../.S.G../..c.../.*..#k/....../..#..#'],
    ['village', 9, '#..#..../....S.#./.G....../....a.../.#A...../.....#../......../........'],
  ),
  trip(
    'trip-121',
    ['Le panier d’osier', 'The wicker basket'],
    ['forest', 10, '...#.../..G..#./..#c.../......./...o.../......./.oSk#..'],
    ['river', 11, '..~~..../..PG..../So.#..../......../......p./..#...../#......./.....o#.'],
  ),
  trip(
    'trip-122',
    ['Le dernier croissant', 'The last croissant'],
    ['village', 13, '..k..S/#....</....#./..G..c/....../.#..#.'],
    ['village', 11, 'S.#av./....../....../.A..../#.#.#./.G#...'],
  ),
  trip(
    'trip-123',
    ['Une liste à suivre', 'A shopping list'],
    ['village', 9, '......../......../.#S...../c......./...#..../...k#.../.......G/....#...', true],
    ['village', 8, '#....../S..#.../......#/....*../......G/......#/.......'],
  ),
  trip(
    'trip-124',
    ['Les deux comptoirs', 'Two counters'],
    ['village', 9, '..#.../.#...k/..S..#/....../G..c../...*..', true],
    ['village', 9, '.....S../.....#../.......#/......../......../......#./.G....A./.....a##'],
  ),
  trip(
    'trip-125',
    ['Par le chemin creux', 'The sunken lane'],
    ['forest', 10, '.o....../G......c/......../......S./......../......../...#...o/..#...k#', true],
    ['river', 10, '......o./......../..#....S/...#.#../.#.....#/o...r.../.....GR~/..#.....'],
  ),
  trip(
    'trip-126',
    ['Un bisou pour mamie', 'A kiss for Grandma'],
    ['village', 8, '...#.../.c...../......./......G/#....../......./..mS.k.', true],
    ['village', 9, '......./>.....#/....G.#/...#.../......./..#..../#.S#.#.'],
  ),
  trip(
    'trip-127',
    ['Les moufles de mamie', 'Grandma’s mittens'],
    ['village', 9, '....../....Gm/...S../.#..../...#../#.c.*k', true],
    ['forest', 9, '..#.G.#./#..##..o/......../......../....S.../......../....o.../.#......'],
  ),
  trip(
    'trip-128',
    ['La recette de famille', 'The family recipe'],
    ['village', 11, '.#S.../....v#/.....c/.k..../.m..../..#..G', true],
    ['river', 11, '.~Pp.#./G~.#.../.P..S../.~..#../#..#.../..#..../......#'],
  ),
  trip(
    'trip-129',
    ['Le chalet de mamie', 'Grandma’s cabin'],
    ['forest', 11, '......./k.S..#./#.c..../......./o#...../......G/m..#.o.', true],
    ['village', 11, '..S..../...#.../.*A..../......#/.#G..../......./a...#..'],
  ),
  trip(
    'trip-130',
    ['La tournée du matin', 'The morning round'],
    ['village', 13, '..#A..../...m..../......c./...S.a.k/.G....../......../....#.../.......#', true],
    ['village', 11, '......#./....#.../a#....../....A.../.....#S./..G...../......../#...*...'],
  ),
]

export const traffic = [
  trip(
    'trip-131',
    ['Les toits de la ville', 'City rooftops'],
    ['city', 11, '.*....#/.A.#.../...G.../S#.#.../..#a.#./....#../.......'],
    ['city', 10, '......../..S.#.../....#..*/......../...#..../.G#...#./.^...#.#/.#......'],
  ),
  trip(
    'trip-132',
    ['Dans le vieux quartier', 'The old quarter'],
    ['city', 11, '.##.../..a.../...S../...A.#/...#.G/..#.>.'],
    ['city', 10, '..*...#./....G.../......../#..S..a./....A#../......../......../..#.....'],
  ),
  trip(
    'trip-133',
    ['Le premier feu', 'The first traffic light'],
    ['city', 7, '.G#..../.#...../...t.../..#..../.#.S.../.#...../..#....'],
    ['city', 8, '..#..../.S#..../......./.....G./......./#...*../...#..#'],
  ),
  trip(
    'trip-134',
    ['Le passage piéton', 'The crosswalk'],
    ['city', 8, '....../...t../#....#/.....G/.....#/..#S..'],
    ['city', 9, '......#S/.t.....*/......../......../..#...../#......./..G...../....#...'],
  ),
  trip(
    'trip-135',
    ['Les vitrines givrées', 'Frosted windows'],
    ['city', 9, 'S....../..G..../.<...../.t...../#....../......./#......'],
    ['city', 11, '#...../....#./.#..#./#...at/..A##S/.#.G#.'],
  ),
  trip(
    'trip-136',
    ['L’avenue des écoles', 'School Avenue'],
    ['city', 8, '..#.G#./......./...A.../......./.....a./....t../...S..#'],
    ['city', 13, '.*..../....S#/#...#./...#G./..t.../..#..#'],
  ),
  trip(
    'trip-137',
    ['Deux feux en décalage', 'Out of sync'],
    ['city', 8, '.t..u../......#/S....../...#.../....G#./......./.......'],
    ['city', 8, '.G#S..v./......../.#....../#......./...#..../......../......../........'],
  ),
  trip(
    'trip-138',
    ['La rue des horloges', 'Clock Street'],
    ['city', 8, '......#/..*..../......./.....#./..t.G../......./......S'],
    ['city', 8, '......../......../#......./..uG..../.#....../......../#......./...t.S..'],
  ),
  trip(
    'trip-139',
    ['L’heure de pointe', 'Rush hour'],
    ['city', 9, '...#.../...u.../..#.t../#.G#.../......./...#S../..*.#..'],
    ['city', 10, '.......A/......../S..##.../t......#/....#.../...a.G../......../.......#'],
  ),
  trip(
    'trip-140',
    ['La place du marché', 'Market Square'],
    ['city', 11, '...#AG/..#.u#/.....#/...t../.a..../....S#'],
    ['city', 11, '......../...S.#../...#..../..t...../.uG...../.#....../#......./....#...'],
  ),
  trip(
    'trip-141',
    ['La voiture du voisin', 'The neighbour’s car'],
    ['city', 8, '......../..G...#./.#....../......../......../......C./.....#../S...#...'],
    ['city', 7, '.#..../...t../..S.../..#.../....G./..#...'],
  ),
  trip(
    'trip-142',
    ['Devant le garage', 'Outside the garage'],
    ['city', 9, '..#..../.....C./......./#*..G../......./......S/......#'],
    ['city', 10, '.C..../..t.../#..#../...#G#/.#...S/......'],
  ),
  trip(
    'trip-143',
    ['Le détour du taxi', 'Taxi detour'],
    ['city', 10, '.....u.S/......../#......./..G...../......../#...C.../......../........'],
    ['city', 9, '..#t.../..Gu..#/.....*./......./......./...#.../...S...'],
  ),
  trip(
    'trip-144',
    ['Le parking couvert', 'The car park'],
    ['city', 11, 'S....C./......./......./..#t.../.G..u../......./.......'],
    ['city', 11, '...#../..#.../...C.S/....../A.Ga../#.....'],
  ),
  trip(
    'trip-145',
    ['Les rues en damier', 'City blocks'],
    ['city', 12, '..#G../...#../..a.../...A../.C...#/S.....'],
    ['city', 13, 't......./.#....../..G..#../....u.#./#......./....C.../......../.......S'],
  ),
  trip(
    'trip-146',
    ['Une rue à sens unique', 'One-way street'],
    ['city', 8, 'S......./......../.#.G..../..2...../......../......../.....#../#.....#.'],
    ['city', 8, '#.....G./.....#.#/....#.../......../...#..../..#..S../......../C.......'],
  ),
  trip(
    'trip-147',
    ['Le sens du trajet', 'Follow the signs'],
    ['city', 11, '....##./..#..../......./...#.G./S..#t#./..#..../...3..#'],
    ['city', 8, '......./...G.../......S/...1.../.#...C./#...#../..##...'],
  ),
  trip(
    'trip-148',
    ['La route du stade', 'Stadium Road'],
    ['city', 10, 'S...#.../.G....../.#.....#/......../C..#..1./....#..#/.....#../..u.....'],
    ['city', 12, '....../..#..S/.a.A.t/...u../...G../......'],
  ),
  trip(
    'trip-149',
    ['Le dernier carrefour', 'The last junction'],
    ['city', 11, '......./..S..../..#t..*/#4...../.....G./......./.C.....'],
    ['city', 14, '.....C./...G#../....1../...#.#S/......./......./....ut.'],
  ),
  trip(
    'trip-150',
    ['La ville à mes pieds', 'The city at my feet'],
    ['city', 14, '#....u#./.#....G./.#....t./.....2C./......#./......../......../S.#...#.'],
    ['city', 13, '.#....../..#...../.1....../G.C...../#......t/...u..../#......./.......S'],
  ),
]
