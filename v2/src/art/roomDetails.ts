import type { Room } from '../contracts'
import { ink as p, painter, rim, tile } from './pixels'

type Interior = Exclude<Room, 'bakery' | 'home'>
type Context = CanvasRenderingContext2D

const colors = {
  n: p.night,
  b: p.navy,
  d: p.wine,
  o: p.sienna,
  k: p.oak,
  c: p.cedar,
  h: p.peach,
  y: p.sun,
  g: p.gold,
  l: p.glow,
  w: p.snow,
  a: p.cream,
  r: p.coral,
  e: p.brick,
  p: p.pink,
  s: p.rose,
  f: p.pine,
  t: p.spruce,
  m: p.mint,
  j: p.jade,
  i: p.ice,
  v: p.violet,
  u: p.grape,
}

const cup = [
  '..a...a....',
  '...a...a...',
  '..a...a....',
  '...........',
  'aaaaaaaa...',
  'whhhhhhaaa.',
  'awwwwaha.a.',
  '.awwaha.a..',
  '..aaaaaa...',
  '...........',
  'aaaaaaaaaa.',
]

const flame = [
  '......r.......',
  '.....rr.......',
  '.....rgr...r..',
  '..r.rggrr..r..',
  '.rgrrgygrrrgr.',
  '.rggrylygrggr.',
  '.rgygyllygggr.',
  '..rylylllyyr..',
  '.cokkkkkkkkoc.',
  '.koddddddddok.',
]

const openBook = [
  '...aaaaa...aaaaa...',
  '.aaawwwwaaawwwwaaa.',
  'hawhhwwwwawwwhhhwah',
  'hawwwhhwwawhhwwwwah',
  'hawwwwwwwawwwwwwwah',
  'hawhhwwwwawwwhhhwah',
  'hawwwhhwwawhhwwwwah',
  'haaaaaawwaawaaaaaah',
  'hhhhhhhaaaaahhhhhhh',
  '.......hrrrh.......',
  '........rrr........',
]

// The centrepiece replaces the wall clock between the two frosted windows.
function mantel(ctx: Context, x: number, room: Interior) {
  const { r, box, sprite } = painter(ctx)
  box(p.wine, x - 17, 1, 34, 17, 2)
  r(p.cedar, x - 16, 2, 32, 14)
  r(p.peach, x - 15, 2, 30)
  if (room === 'grandma') {
    r(p.sienna, x - 15, 4, 30, 13)
    for (let j = 0; j < 4; j++) {
      for (let i = -14; i <= 10; i += 6) {
        r((i + 3 * j) % 4 ? p.oak : p.cedar, x + i, 5 + 3 * j, 5, 2)
      }
    }
    box(p.wine, x - 10, 4, 20, 13, 3)
    box(p.night, x - 9, 5, 18, 12, 3)
    sprite(flame, colors, x - 7, 6)
    r(p.peach, x - 16, 16, 32)
    for (const dx of [-14, 11]) {
      sprite(['aaaa.', 'errd.', 'rrrd.', 'rrrd.', 'rrrra', 'errra', '.ddd.'], colors, x + dx - 1, 4)
    }
    return
  }
  r(room === 'library' ? p.grape : '#174754', x - 15, 3, 30, 12)
  if (room === 'cafe') {
    sprite(cup, colors, x - 12, 3)
    for (const dy of [5, 8, 11]) {
      r(p.skin, x + 1, dy, dy === 8 ? 6 : 8)
      r(p.sun, x + 11, dy, 2)
    }
  } else if (room === 'library') {
    sprite(openBook, colors, x - 9, 4)
    for (const dx of [-12, 12]) {
      r(p.sun, x + dx, 7, 1, 5)
      r(p.glow, x + dx - 1, 9, 3)
    }
  } else {
    sprite(
      [
        '.w.......www.......www.',
        'ww.......w.w.......w.w.',
        '.w...y.....w..mmm....w.',
        '.w..yyy..www.......www.',
        '.w...y...w....mmm....w.',
        '.w.......w.........w.w.',
        'www......www.......www.',
      ],
      colors,
      x - 11,
      5,
    )
    r(p.cream, x - 11, 14, 4)
    r(p.coral, x + 6, 13, 6, 2)
    r(p.pink, x + 6, 13, 6)
  }
  r(p.skin, x - 16, 15, 32)
}

function books(ctx: Context, x: number, y: number, offset: number) {
  const { r } = painter(ctx)
  const bindings = [p.coral, p.sun, p.grape, p.mint, p.iris, p.redLight, p.deep]
  for (let i = 0; i < 5; i++) {
    const h = 5 + ((offset + i * 2) % 4)
    const dx = x + 2 * i
    r(bindings[(i + offset) % bindings.length], dx, y - h, 2, h)
    r(p.cream, dx, y - h + 1)
    r(p.wine, dx + 1, y - 1)
  }
  r(p.peach, x - 1, y, 12)
  r(p.cedar, x - 1, y + 1, 12)
}

function plant(ctx: Context, x: number, y: number) {
  painter(ctx).sprite(
    [
      '.....ff....',
      '..ff.fjf...',
      '.fjjfmjf.f.',
      '..fmffmffjf',
      'ff.ftmtfmf.',
      'fjmffftff..',
      '.ffmftf....',
      '..ddddddd..',
      '..dhhhccd..',
      '..doooood..',
      '...dhckd...',
      '...dcckd...',
      '...dddd....',
    ],
    colors,
    x - 5,
    y - 13,
  )
}

function wallPanel(ctx: Context, x: number, y: number, room: Interior, index: number) {
  const { r, box, sprite } = painter(ctx)
  r(p.wine, x - 6, y, 13, tile)
  r(p.cedar, x - 5, y, 11, tile - 2)
  r(p.sienna, x - 4, y + 1, 9, tile - 4)
  if (room === 'library') {
    r(p.wine, x - 5, y + 1, 11, tile - 3)
    for (const dy of [10, 21]) books(ctx, x - 5, y + dy, index + dy)
  } else if (room === 'school') {
    const accent = [p.deep, p.spruce, p.indigo][index % 3]
    r(p.navy, x - 6, y, 13, tile)
    r(accent, x - 5, y + 1, 11, 22)
    r(p.aqua, x - 5, y + 1, 10)
    r(p.water, x - 5, y + 2, 1, 20)
    for (const dy of [4, 6, 8]) r(p.navy, x - 3, y + dy, 7)
    r(p.navy, x - 3, y + 13, 3, 5)
    r(p.pearl, x - 3, y + 13, 2, 4)
    if (index % 3 === 1) sprite(['.y.y.', 'yyyyy', 'yyyyy', '.yyy.', '..y..'], colors, x, y + 10)
  } else if (room === 'cafe') {
    r(p.pine, x - 5, y + 1, 11, 20)
    if (index % 2) {
      plant(ctx, x, y + 20)
    } else {
      for (const dy of [3, 12]) {
        sprite(['aaaaa...', 'awwhaaa.', 'awaha.a.', '.aaa.aa.', '..aaa...'], colors, x - 4, y + dy)
        r(p.peach, x - 5, y + dy + 5, 11)
        r(p.oak, x - 5, y + dy + 6, 11)
      }
    }
  } else {
    r(p.rose, x - 5, y + 1, 11, 20)
    for (const dx of [-4, 0, 4]) r(p.pink, x + dx, y + 1, 1, 20)
    if (index % 2) {
      plant(ctx, x, y + 20)
    } else {
      box(p.wine, x - 6, y + 5, 13, 13)
      r(p.gold, x - 5, y + 6, 11, 11)
      r(p.cream, x - 4, y + 7, 9, 9)
      sprite(['.rr.rr.', 'rprrrrr', 'rrrrrrr', '.rrrre.', '..rre..', '...e...'], colors, x - 3, y + 9)
    }
  }
}

export function decorateRoom(ctx: Context, room: Interior, n: number, entry: number) {
  const { r, box, sprite } = painter(ctx)
  const size = 2 * rim + n * tile
  const mid = size / 2
  mantel(ctx, mid, room)
  for (const side of [-1, 1]) {
    // Keep the corner lamps and stop one tile before the bottom wall.
    for (let j = 0; j < n - 1; j++) {
      wallPanel(ctx, side === -1 ? 10 : size - 11, rim + j * tile, room, n + j + (side === 1 ? 1 : 0))
    }
    const x = mid + side * 51
    if (room === 'library') {
      r(p.wine, x - 6, 4, 13, 12)
      books(ctx, x - 5, 14, n + side)
    } else if (room === 'school' && side === 1) {
      sprite(
        [
          'ddddddddddddd',
          '.hhhhhhhhhhh.',
          '.deeeeeeeeed.',
          '.derrryrrred.',
          '.derryyyrred.',
          '.deyyyyyyyed.',
          '.deryyyyyred.',
          '.deryyryyred.',
          '.derrrrrrred.',
          '.deeeeeeeeed.',
          '..ddeeeeedd..',
          '....ddedd....',
          '......d......',
        ],
        colors,
        x - 6,
        3,
      )
    } else if (room === 'school') {
      box(p.navy, x - 6, 3, 13, 13, 4)
      box(p.cream, x - 5, 4, 11, 11, 4)
      r(p.navy, x, 6, 1, 4)
      r(p.navy, x - 3, 9, 4)
    } else plant(ctx, x, 17)
  }
  // A stitched runner repeats the room colour at the threshold.
  const [border, fill] = {
    cafe: [p.pine, p.mint],
    grandma: [p.plum, p.coral],
    school: [p.indigo, p.deep],
    library: [p.grape, p.iris],
  }[room]
  r(border, entry - 24, size - 16, 48, 9)
  r(fill, entry - 23, size - 15, 46, 7)
  for (let i = -20; i <= 20; i += 8) {
    for (let j = -2; j <= 2; j++) {
      const w = 2 - Math.abs(j)
      r(p.cream, entry + i - w - 1, size - 12 + j, 2 * w + 2)
    }
    r(border, entry + i - 1, size - 12, 2)
  }
}

function desk(ctx: Context, x: number, y: number) {
  const { box, r } = painter(ctx)
  for (const dx of [-8, 5]) {
    r(p.night, x + dx, y + 2, 4, 8)
    r(p.cedar, x + dx + 1, y + 3, 2, 6)
  }
  box(p.night, x - 11, y - 4, 22, 11)
  r(p.oak, x - 10, y - 3, 20, 9)
  r(p.peach, x - 10, y - 3, 20, 5)
  r(p.sienna, x - 10, y + 2, 20)
  r(p.cedar, x - 9, y + 3, 18, 2)
  r(p.wine, x - 2, y + 3, 5, 2)
  r(p.sun, x - 1, y + 3, 3)
}

const globe = [
  '......n.......',
  '....nnnnn.....',
  '...nwiiffnn.n.',
  '..nwjjjjmtfnkn',
  '.nwijjttmffnkn',
  '.nimmfffiibnkn',
  '.nitfffiibbnkn',
  '.niifiijjmbnkn',
  '..niiijmmbnkn.',
  '...nbimfbnkn..',
  '..nknnnnnkn...',
  '...nkkkkkn....',
  '.....nkn......',
  '...nnnknnn....',
  '..ncccccccn...',
  '..nnnnnnnnn...',
]

const espresso = [
  '...aaaa...aaaa....',
  '...whha...whha....',
  'nnnnnnnnnnnnnnnnnn',
  'nppprrrrrrrrrrrren',
  'nrrraaaaaaaaaarren',
  'nrenrnrnnnmnngeren',
  'nrennnnnnnnnnnnren',
  'nrenbbinnbbinbnren',
  'nrenbbnonbbbonnren',
  'nrenaaaanbaaanbren',
  'nrenwahwnbwhanbren',
  'nrenbhhnbbbhnbbren',
  'nreniiiiiiiiiibren',
  'neennnnnnnnnnnneen',
  'neeeeeeeeeeeeeeeen',
  'nnnnnnnnnnnnnnnnnn',
]

const clock = [
  '....ddddd....',
  '..ddhcccodd..',
  '.dhhhccckkod.',
  'ddkkkkkkkkkdd',
  'dckddgggddokd',
  'dcdgaanaagdkd',
  'dcgaaanaaagkd',
  'dcgannnaaagkd',
  'dcgaaaaaaagkd',
  'dcdgaaaaagdkd',
  'dckddgggddkkd',
  '.dcccccccccd.',
  '.dkooooodokd.',
  '.dkoobgbdokd.',
  '.dkoobgbdokd.',
  '.dkoogggdokd.',
  '.dkoglygyokd.',
  '.dkogyyggokd.',
  '.dkoogggdokd.',
  'ddkkkkkkkkkdd',
  'dhhhhhhhccckd',
  'dkkkkkkkkkkod',
  'ddddddddddddd',
]

function armchair(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(p.wine, x - 9, y - 10, 18, 19, 3)
  box(p.grape, x - 8, y - 9, 16, 16, 2)
  box(p.violet, x - 7, y - 9, 14, 10, 2)
  r(p.iris, x - 6, y, 12, 5)
  r(p.violet, x - 5, y + 1, 10, 2)
  for (const dx of [-11, 6]) {
    box(p.wine, x + dx, y - 3, 5, 11)
    r(p.iris, x + dx + 1, y - 2, 3, 8)
    r(p.violet, x + dx + 1, y - 2, 3, 2)
    r(p.wine, x + dx + 1, y + 8, 3, 2)
  }
  sprite(
    ['.ddddddd.', 'daaaaaaad', 'darrarrad', 'darrrrrad', 'daarrraad', 'daaaraaad', 'dahhhhhad', '.ddddddd.'],
    colors,
    x - 4,
    y - 7,
  )
}

function teaTable(ctx: Context, x: number, y: number) {
  const { box, r, sprite } = painter(ctx)
  box(p.night, x - 5, y + 6, 11, 4)
  r(p.pine, x - 4, y + 7, 9, 2)
  r(p.night, x - 2, y + 3, 5, 5)
  r(p.mint, x - 1, y + 4, 2, 4)
  box(p.night, x - 11, y - 6, 22, 13, 4)
  box(p.oak, x - 10, y - 5, 20, 11, 3)
  box(p.cream, x - 10, y - 5, 20, 9, 3)
  for (let i = 0; i < 5; i++) {
    r(p.pink, x - 9 + i * 4, y - 3, 2, 6)
    r(p.coral, x - 9 + i * 4, y, 2, 2)
  }
  sprite(
    [
      '....nnn.....',
      '...nmmmn....',
      '..nnnnnnn...',
      'nnnjjjmmnnn.',
      'nmnjjmmmfnfn',
      '.nnjmmmtfnfn',
      '..nmmmtffnn.',
      '...nffftn...',
      '....nnnn....',
    ],
    colors,
    x - 7,
    y - 10,
  )
  box(p.wine, x + 3, y - 4, 6, 5, 2)
  r(p.sun, x + 4, y - 3, 4, 2)
  r(p.cream, x + 5, y - 3, 2)
}

export function roomFurniture(ctx: Context, x: number, y: number, room: Interior, variant: number): boolean {
  // Keep the original sofa, flower table, bookcases, notebooks and lockers.
  if (room === 'grandma' && (variant === 0 || variant === 3)) return false
  if (room === 'school' && (variant === 1 || variant === 2)) return false
  if (room === 'library' && variant !== 1) return false
  if (room === 'cafe' && variant === 1) return false
  const { box, sprite, r } = painter(ctx)
  box('#b07c77', x - 9, y + 6, 20, 5, 2)
  if (room === 'grandma') {
    if (variant === 2) sprite(clock, colors, x - 6, y - 12)
    else armchair(ctx, x, y)
  } else if (room === 'cafe' && variant !== 3) teaTable(ctx, x, y)
  else {
    desk(ctx, x, y)
    if (room === 'cafe') sprite(espresso, colors, x - 9, y - 12)
    else if (room === 'school' && variant === 0) sprite(globe, colors, x - 7, y - 12)
    else if (room === 'school') {
      sprite(
        [
          '....nnn...........',
          '...n...n..........',
          '..nnnnnnn......r..',
          '.nrrrrrrrn..w..r.g',
          'nrrppprrren.w.ru.g',
          'nrrrrrrrren.w.ru.g',
          'neeeeyeeeen.nnnnnn',
          'nerregerren.nijjfn',
          'nerrrrrrren.nimmfn',
          'neeeeeeeeen.nimmfn',
          '.nnnnnnnnn..nnnnnn',
        ],
        colors,
        x - 9,
        y - 10,
      )
    } else {
      sprite(
        [
          '...nnnnnnn...',
          '..njjjjmttn..',
          '.njmmmmtfffn.',
          '.nfffffffffn.',
          '.nlllyyygggn.',
          '..nnngnnnnn..',
          '...ndgn..g...',
          '...ndgn..g...',
          '...ndgn......',
          '...ndgn......',
          '..nnggnn.....',
          '.ngyygggn....',
          '.nnnnnnnn....',
        ],
        colors,
        x - 10,
        y - 11,
      )
      for (const [i, color] of [p.brick, p.pine, p.grape].entries()) {
        const left = x + (i % 2)
        const top = y - i * 3
        r(p.night, left, top - 1, 10, 4)
        r(color, left + 1, top, 8, 2)
        r(p.cream, left + 3, top, 6)
      }
    }
  }
  return true
}
