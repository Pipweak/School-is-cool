import { puzzle } from './puzzle'

export const ice = [
  puzzle('classic-1', 2, 'En retard !', 'Running late!', '...../...../..G../...../S..#.', [
    'À droite jusqu’à l’obstacle, puis en haut vers l’école.',
    'Slide right to the obstacle, then up to school.',
  ]),
  puzzle('classic-2', 3, 'Le coin de la rue', 'Around the bend', '...../....#/.G.../...../S....', [
    'La glissade continue jusqu’au bord.',
    'Keep sliding until you reach an edge.',
  ]),
  puzzle('classic-3', 3, 'Merci, les sapins', 'Thanks, pine trees', 'S..../...G./...../....#/#....', [
    'Utilise un obstacle pour t’arrêter juste avant.',
    'Stop just in front of an obstacle.',
  ]),
  puzzle('classic-4', 4, 'Demi-tour', 'Turnabout', '....#/...../...../.#.G./.S...'),
  puzzle('classic-5', 4, 'Le facteur', 'The postman', 'G...../#...../....../..#.../....../S..#..'),
  puzzle('classic-6', 5, 'Les deux ruelles', 'Twin lanes', '....../....../....G./#...../S...../......'),
  puzzle('classic-7', 5, 'La balançoire', 'The swing', '.S#G.#/..#.../....../....../....../......'),
  puzzle('classic-8', 6, 'Les pas perdus', 'Lost footsteps', '....../..#.../...G../....../....../...#S.'),
  puzzle(
    'classic-9',
    6,
    'Au bout du quartier',
    'At the edge of town',
    '.....#/.....S/....../....../...G.#/..#...',
  ),
  puzzle(
    'ice-turnstile',
    7,
    'Les barrières',
    'Across the fences',
    '......#/......./......./......./#G...../S.....#/.......',
  ),
  puzzle(
    'ice-lantern',
    7,
    'Le lampadaire',
    'The lamppost',
    '......./......./#....../...#.../......./..G#S.#/....#..',
  ),
  puzzle(
    'ice-recess',
    6,
    'La petite pause',
    'A little break',
    '.....S#/#....../......./......./......./....G../.#.....',
  ),
  puzzle(
    'ice-behind',
    7,
    'Juste derrière',
    'Just behind',
    '.#...../....#../......#/....S#G/#...#../......./.......',
  ),
  puzzle(
    'ice-hedge',
    7,
    'De l’autre côté',
    'The other side',
    '.#...../......./......./....#../...#..#/...S#G#/#......',
  ),
  puzzle(
    'ice-long-slide',
    8,
    'La grande glissade',
    'The long glide',
    '#......./.......#/...#...S/......../#.....G./......../.......#/..#.....',
  ),
  puzzle(
    'ice-square',
    8,
    'Le tour du quartier',
    'Around the block',
    '..S..../....##./......#/...G.../......./......./.....#.',
  ),
]
