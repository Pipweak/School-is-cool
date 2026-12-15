import type { Level } from '../contracts'

function puzzle(
  id: number,
  optimal: number,
  fr: string,
  en: string,
  layout: string,
  cue?: [string, string],
): Level {
  return { id, optimal, title: [fr, en], rows: layout.split('/'), cue }
}

// First Frost. The first three landings are respectively the door, edge and pine.
export const levels: Level[] = [
  puzzle(1, 1, 'En retard !', 'Running late!', '.#.../....#/S...G/#..../...#.', [
    'Glisse vers l’école au doigt ou avec les flèches.',
    'Slide to school with the arrow keys or a swipe.',
  ]),
  puzzle(2, 2, 'Le coin de la rue', 'Around the bend', '...#G/..#../S..../.#.#./...#.', [
    'La glissade continue jusqu’au bord.',
    'Keep sliding until you reach an edge.',
  ]),
  puzzle(3, 2, 'Merci, le sapin', 'Thanks, pine tree', '..G../#..../....#/S..#./.#...', [
    'Utilise un obstacle pour t’arrêter juste avant.',
    'Stop just in front of an obstacle.',
  ]),
  puzzle(4, 3, 'Demi-tour', 'Turnabout', '#...../....##/.S#.../..#.#./....G./.....#'),
  puzzle(5, 4, 'Le facteur', 'The postman', '.#...#/#..#../...#../.#..../.....#/.S#..G'),
  puzzle(6, 5, 'Les deux ruelles', 'Twin lanes', 'S....../......./......#/..###G./#....../#.....#/......#'),
  puzzle(7, 5, 'La balançoire', 'The swing', '...#.../...#.#./..#..../.....#./.S#...G/..#.#../....#..'),
  puzzle(8, 6, 'Les pas perdus', 'Lost footsteps', '......#/S.#...#/...#.../.....#./......./.....G#/..###..'),
  puzzle(
    9,
    7,
    'Au bout du quartier',
    'At the edge of town',
    '......./..#.#.#/..#..../.#...../....#.G/...#.../#S....#',
  ),
  // Snowy Shortcut. Stop halfway, cross the same patch twice, then chain stops.
  puzzle(10, 2, 'Premier flocon', 'First snow', '.#.G../....../#...../S..*../....#./..#...', [
    'La neige arrête Mika. Choisis une autre direction.',
    'Snow stops Mika. Pick a new direction.',
  ]),
  puzzle(11, 4, 'Les yeux au ciel', 'Look up', '....*./....../.#..../....#G/.....#/S##...'),
  puzzle(12, 5, 'À petits pas', 'Baby steps', 'S#...#/....##/#.*.*G/...#../....../#.....'),
  puzzle(13, 5, 'Deux boules de neige', 'Snowball twins', 'S.#.../#..*.#/.##*../...#G./..#.../#.....'),
  puzzle(
    14,
    6,
    'Le banc du parc',
    'The park bench',
    '...#.../.S.#.../..#..../......G/...#*#./..#..../#....#.',
  ),
  puzzle(
    15,
    6,
    'Traces de lapin',
    'Rabbit tracks',
    '.*...*#/....#../......./...*.../....##./....##./S#...G#',
  ),
  puzzle(
    16,
    7,
    'L’étang secret',
    'The secret pond',
    '...#.../.....#./....#../......./*..##G./..*..../S#..#..',
  ),
  puzzle(
    17,
    8,
    'Au pied du pont',
    'By the bridge',
    '.#.#..../..##...#/#....#G./....#.*./....#..#/......../.*....../.S#...#.',
  ),
  puzzle(
    18,
    9,
    'Un dernier détour',
    'One more detour',
    '....*.../.S.#...#/....#..#/.....#../*...*.#./#......#/#....#.G/...#.#..',
  ),
  // River Wind. First ride the wind, then plan the landing after a turn.
  puzzle(19, 3, 'Petite brise', 'A little breeze', '...#.G/.#..../....../S..^../.#..#./..#...', [
    'Le vent tourne pour toi. Suis la flèche !',
    'Wind turns you mid-slide. Follow the arrow!',
  ]),
  puzzle(20, 4, 'Contre le courant', 'Upstream', '..#.#./....#./....##/.#...#/S.^.../#...G.'),
  puzzle(21, 5, 'Le tourbillon', 'Whirlwind', '..v..../#.#...G/...##.#/.....##/.*...../.S.#.../#..#...'),
  puzzle(22, 6, 'Voiles dehors', 'Full sail', 'S...#../....#../.#.>..^/....#../..##..G/....#../.#.....'),
  puzzle(23, 6, 'Le grand écart', 'The splits', '#..##.#/.....G./...#.../.#...../>.^..../S.#...#/...#...'),
  puzzle(
    24,
    7,
    'Sous les lanternes',
    'By lantern light',
    '.S...../.#....#/...#.../..#.v../....>*./....#.G/....#.#',
  ),
  puzzle(
    25,
    8,
    'Rafales',
    'Sudden gusts',
    '...#.#.G/..###.../....#.#./.#....#./....#*#./#S..#.^</......../........',
  ),
  puzzle(
    26,
    8,
    'Retour de flamme',
    'Backdraft',
    '.#....../....#.../..###.../..#...../....*.G./..v<###./.S#....#/.....#..',
  ),
  puzzle(
    27,
    9,
    'Le chant du canal',
    'The canal sings',
    '#.##..G./......#*/......../##.....#/.S##..../..#...^./...v#.../.>.#.#..',
  ),
  // Final Bell. Opening a gate does not require stopping on its switch.
  puzzle(28, 2, 'Sésame !', 'Open sesame!', '..#..G/.#...A/....../S.a.../.#.#../...#..', [
    'Passe sur la plaque pour ouvrir ou fermer la grille.',
    'Cross a switch to open or close its gate.',
  ]),
  puzzle(29, 4, 'La cour déserte', 'Empty courtyard', '....AG/....../.#..../.a##../.....#/#S....'),
  puzzle(30, 5, 'Dans les casiers', 'The lockers', '..a.#../.#...../.#..#../*....#./...A#../S#...../.#...G#'),
  puzzle(31, 6, 'Le préau', 'Under the roof', '..#...#/......./......#/a...#../>S.#.../....#.G/#..A...'),
  puzzle(
    32,
    7,
    'Deux par deux',
    'Two by two',
    '..#..B../......../...A..../.b..#.../.#.#.##./a......./.#...##G/S.#.##.#',
    ['Chaque plaque commande la grille au même symbole.', 'Each switch controls the gate with its symbol.'],
  ),
  puzzle(
    33,
    8,
    'La grande récré',
    'Recess',
    '*.....##/....#b../......#./..#...#G/.....a../.#B#...#/.S....../.#.A....',
  ),
  puzzle(
    34,
    9,
    'La cloche résonne',
    'The bell echoes',
    '....##.#/..#...../.#....../S...#..G/..A..#../...##..#/....#.../##.v.bBa',
  ),
  puzzle(
    35,
    10,
    'Plus qu’une minute',
    'One minute left',
    '.##....../.#.....aB/........#/#...#..../.>.b..A../....##.../.S...#.../.##...#.G/#.#..#...',
  ),
  puzzle(
    36,
    12,
    'La dernière sonnerie',
    'The final bell',
    '....a.#../..#.b.#G./S#.#.#.../..#...#.A/*.B...v../.#....#../.....#.../....#..#./...#.#...',
  ),
]
