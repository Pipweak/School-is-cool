import { trafficLight as crossingPhase, type Level } from '../contracts'
import { BITS, greenLight, pickupBit, switchBit } from '../core'
import { ink as p, painter, tile } from './pixels'

type Context = CanvasRenderingContext2D

// Small, fully opaque silhouettes for the objects Mika needs to recognise
// even on a 9×9 board. Keep the four corners free for the landing hint.
const paints = {
  n: p.night,
  s: p.slate,
  h: p.steel,
  f: p.frost,
  w: p.snow,
  i: p.shade,
  b: p.indigo,
  a: p.seam,
  t: p.ice,
  d: p.wine,
  r: p.brick,
  c: p.coral,
  l: p.redLight,
  o: p.saffron,
  g: p.gold,
  y: p.sun,
  u: p.glow,
  e: p.sienna,
  k: p.skin,
  p: p.pink,
  m: p.rose,
  v: p.grape,
}
const schoolBus = [
  '...nnnnnnnnnnnnnn...',
  '..nwwwwwwwwwwwwwwn..',
  '.nnggiiiiiiiiiiggnn.',
  '.ncrynnnnnnnnnnyrcn.',
  '.nrrnuyyuyyuyyunrrn.',
  '.nggnnnnnnnnnnnnggn.',
  '.nynwtaaanswtaaanon.',
  'nnynwtaabnswtaabnonn',
  'nsynwaabbnswaabbnysn',
  'nnynaaabbnsaaabbnynn',
  '.nynnnnnnnnnnnnnnyn.',
  '.nyyyyyyyyyyyyyyygn.',
  '.nggggnnnnnnnngggon.',
  '.nwwugnhhhhhhnouwwn.',
  '.nuuggnnnnnnnnoguun.',
  '.noooonhhhhhhnoooon.',
  '.nnnnnnnnnnnnnnnnnn.',
  '.nhssssnyyyynsssshn.',
  '..nnnnnnnnnnnnnnnn..',
  '..nsnn........nnsn..',
  '..nnnn........nnnn..',
]

export function bus(ctx: Context, x: number, y: number) {
  const { box, sprite } = painter(ctx)
  box(p.saffron, x - 12, y - 12, 24, 24, 3)
  box(p.sun, x - 11, y - 11, 22, 22, 2)
  box(p.glow, x - 10, y - 10, 20, 20, 2)
  sprite(schoolBus, paints, x - 10, y - 11)
}

export function lock(ctx: Context, x: number, y: number) {
  const { box, r } = painter(ctx)
  box(p.navy, x, y - 1, 10, 10, 3)
  box(p.cream, x + 2, y + 1, 6, 6, 2)
  r(p.navy, x + 3, y + 2, 4, 3)
  box(p.navy, x - 1, y + 4, 12, 8)
  r(p.coral, x, y + 5, 10, 6)
  r(p.snow, x + 4, y + 6, 2, 4)
}

const mug = [
  '.....ss...ss.....',
  '....sw...sw......',
  '...sw...sw.......',
  '....sw...sw......',
  '.....s....s......',
  '.dddddddddddd....',
  'dwuueeeeeeeuwd...',
  'dweeeeeeeeeewddd.',
  'dwwwwwwwwwwwdwwid',
  'dlcccccccccrdddwd',
  'dlccwwcwwccrd.dwd',
  'dlccwwwwwccrdddwd',
  '.dlccwwwccrdwwid.',
  '.dlcccwcccrdddd..',
  '..dccccccrd......',
  '...ddddddd.......',
]
const pastry = [
  '......ddddddd......',
  '...dddyyyyyyyddd...',
  '..dyyeduuuuudeyyd..',
  '.dyggedgyyygdeggyd.',
  '.duyogdgyyygdgoyud.',
  '.dgyogdgggggdgoygd.',
  '.dygggodgggdogggyd.',
  'dyeeggodooodoggeeyd',
  'dyuuedodddddodeuuyd',
  'dggggedd...ddeggggd',
  '.dgoood.....doooggd',
  '.dyyed.......deyyd.',
  '..dood.......dood..',
  '...dd.........dd...',
]
const granny = [
  '......nnnnn........',
  '.....nwwwwin.......',
  '.....nwiiffn.......',
  '....nnnnnnnnn......',
  '..nnwwwwwwwwwndd.dd',
  '.nwwwwwwwiiwndccdcc',
  '.nwwwwiiwiifndccccc',
  'nwiwiikkkiifindccc.',
  'nwifkkkkkkifin.dd..',
  'nifnnnnknnnnfn.....',
  '.nnwknknknkwnn.....',
  '.nknkknknkknkn.....',
  '.nllnnkkknnlln.....',
  '..nkkkddkkkkn......',
  '...nnkkkkknn.......',
  '..ndmnnnnnmdn......',
  '.nvmmdpppdmvvn.....',
  '.nvvmdmpmdmvvn.....',
  '.nnnnnnnnnnnnn.....',
]
const numerals = [
  ['.w.', 'ww.', '.w.', '.w.', 'www'],
  ['www', '..w', 'www', 'w..', 'www'],
  ['www', '..w', 'www', '..w', 'www'],
]
export function shopping(ctx: Context, x: number, y: number, symbol: string, index: number) {
  const { r, box, sprite } = painter(ctx)
  box(p.water, x - 9, y + 6, 18, 4, 2)
  box(p.glow, x - 10, y - 10, 20, 19, 5)
  box(p.cream, x - 9, y - 9, 18, 17, 5)
  r(p.snow, x - 10, y - 7, 5)
  r(p.snow, x - 8, y - 9, 1, 5)
  if (symbol === 'c') sprite(mug, paints, x - 8, y - 9)
  if (symbol === 'k') sprite(pastry, paints, x - 9, y - 7)
  if (symbol === 'm') sprite(granny, paints, x - 8, y - 10)
  if (index >= 0) orderBadge(ctx, x, y, index)
}

export function orderBadge(ctx: Context, x: number, y: number, index: number) {
  const { box, sprite } = painter(ctx)
  box(p.navy, x - 12, y - 12, 8, 9, 2)
  sprite(numerals[index], paints, x - 10, y - 10)
}

export function tunnel(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(p.deep, x - 11, y + 5, 23, 6, 2)
  box(p.night, x - 11, y - 9, 22, 18, 5)
  r(p.night, x - 11, y, 22, 10)
  box(p.steel, x - 10, y - 8, 20, 17, 4)
  r(p.slate, x - 10, y, 20, 9)
  for (const dx of [-10, 7]) {
    for (let j = 0; j < 3; j++) r(p.periwinkle, x + dx, y - 2 + j * 4, 3, 3)
    r(p.snow, x + dx, y - 2, 3)
    r(p.violet, x + dx, y + 7, 3)
  }
  box(p.grape, x - 7, y - 6, 14, 15, 4)
  box(p.night, x - 6, y - 5, 12, 15, 4)
  r(p.night, x - 6, y + 2, 12, 7)
  r(p.iris, x - 7, y + 8, 14)
  r(p.violet, x - 5, y + 9, 10)
  box(p.shade, x - 8, y - 10, 16, 4, 2)
  r(p.snow, x - 5, y - 10, 10, 2)
  r(p.snow, x - 7, y - 9, 5, 2)
  sprite(
    [
      '...vvv....',
      '..vwwwvv..',
      '.vw...vww.',
      'vw..vv..wv',
      'vw.vww..wv',
      'vw.v....wv',
      '.w..vvvvv.',
      '..ww..v...',
      '...vvv....',
    ],
    { v: p.iris, w: p.snow },
    x - 5,
    y - 3,
  )
}

// Banks connect across adjacent water squares and bridge sockets.
export function water(ctx: Context, x: number, y: number, level: Level, col: number, row: number) {
  const { r } = painter(ctx)
  r(p.indigo, x - 12, y - 12, tile, tile)
  for (let i = 0; i < 5; i++) {
    const dx = (i * 11 + row * 3 + col * 5) % 15
    r(p.deep, x - 12 + dx, y - 10 + i * 4, 9, 2)
    r(i % 3 ? p.water : p.aqua, x - 10 + dx, y - 10 + i * 4, 4)
    r(p.deep, x - 8 + dx, y - 8 + i * 4, 3)
  }
  ctx.save()
  ctx.translate(x, y)
  for (const [dx, dy] of [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    if (!'~PR'.includes(level.rows[row + dy]?.[col + dx] ?? '.')) {
      r(p.forest, -12, -12, 24, 4)
      r(p.ice, -12, -12, 24, 2)
      r(p.foam, -10, -11, 8, 2)
      r(p.glint, 4, -11, 5, 2)
    }
    ctx.rotate(Math.PI / 2)
  }
  ctx.restore()
}

function bridge(ctx: Context, x: number, y: number, symbol: string, bits: number) {
  const { r, box, sprite } = painter(ctx)
  const pivot = symbol.toLowerCase() === 'r'
  const active = !!(bits & switchBit(symbol))
  const color = pivot ? p.grape : p.forest
  const accent = pivot ? p.violet : p.aqua
  if (symbol === symbol.toLowerCase()) {
    box(p.deep, x - 10, y - 8, 20, 19, 6)
    box(color, x - 10, y - 10, 20, 20, 6)
    box(active ? color : accent, x - 9, y - 9, 18, 17, 5)
    box(active ? accent : p.snow, x - 8, y - 8, 16, 14, 4)
  } else {
    ctx.save()
    ctx.translate(x, y)
    if (pivot && active) ctx.rotate(Math.PI / 2)
    if (!pivot && !active) {
      for (const dx of [-11, 5]) {
        box(p.night, dx, -10, 6, 20)
        r(p.oak, dx + 1, -9, 4, 18)
        r(p.peach, dx + 1, -9, 2, 18)
      }
      for (const dy of [-9, 4]) {
        r(p.wine, -10, dy, 20, 5)
        r(p.snow, -9, dy + 1, 18, 3)
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) r(p.coral, -7 - j + i * 6, dy + j + 1, 3)
      }
    } else {
      // A lowered drawbridge is passable from all four sides. Only the
      // rotating bridge keeps continuous guard rails along a single axis.
      const half = pivot ? 8 : 12
      r(p.sienna, -12, -half, 24, 2 * half)
      for (let i = -12; i < 12; i += 4) {
        r(p.cedar, i, -half, 3, 2 * half)
        r(p.peach, i, 2 - half, 2, 2 * half - 5)
      }
      if (pivot) {
        for (const dy of [-9, 6]) {
          r(p.night, -12, dy, 24, 4)
          r(color, -11, dy + 1, 22, 2)
          r(accent, -11, dy + 1, 22)
        }
        for (let side = 0; side < 2; side++) {
          sprite(['.n...', '.wn..', '.wwn.', 'wwwwn', '.wwn.', '.wn..', '.n...'], paints, 6, -3)
          ctx.rotate(Math.PI)
        }
      } else {
        for (const dx of [-11, 7])
          for (const dy of [-11, 7]) {
            box(p.navy, dx, dy, 4, 4)
            r(p.shade, dx + 1, dy + 1, 2, 2)
          }
      }
    }
    ctx.restore()
  }
  box(color, x - 6, y - 6, 12, 12, 4)
  if (pivot) {
    for (let i = -4; i <= 4; i++) r(p.sun, x - 4 + Math.abs(i), y + i, 9 - 2 * Math.abs(i))
    r(p.glow, x - 2, y - 1, 3, 2)
  } else {
    sprite(
      ['...w...', '..wwt..', '..wtt..', '.wttta.', 'wttttta', 'twtttaa', 'twwtaaa', '.ttaaa.', '..aaa..'],
      paints,
      x - 3,
      y - 5,
    )
  }
}

export function oneWay(ctx: Context, x: number, y: number, symbol: string) {
  const { r, box } = painter(ctx)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(((Number(symbol) - 1) * Math.PI) / 2)
  box(p.navy, -9, -11, 18, 22, 2)
  box(p.indigo, -8, -10, 16, 20)
  r(p.deep, -7, -9, 14, 17)
  for (const top of [-8, -1]) {
    for (let i = -6; i <= 6; i++) r(p.snow, i, top + Math.floor(Math.abs(i) * 0.85), 1, 3)
  }
  ctx.restore()
}

function trafficLight(ctx: Context, x: number, y: number, green: boolean) {
  const { r, box } = painter(ctx)
  box(p.deep, x - 8, y - 8, 17, 20, 3)
  box(p.night, x - 8, y - 11, 16, 22, 3)
  box(p.slate, x - 7, y - 10, 14, 20, 2)
  for (const dy of [-5, 5]) box(p.night, x - 5, y + dy - 4, 10, 9, 2)
  if (green) {
    box(p.pine, x - 6, y, 12, 10, 2)
    box(p.mint, x - 5, y + 1, 10, 8, 2)
    for (let i = 0; i < 3; i++) r(p.snow, x - 4 + i, y + 4 + i, 2, 2)
    for (let i = 0; i < 5; i++) r(p.snow, x - 1 + i, y + 6 - i, 2, 2)
    r(p.brick, x - 2, y - 6, 4)
  } else {
    box(p.brick, x - 6, y - 10, 12, 10, 2)
    box(p.coral, x - 5, y - 9, 10, 8, 2)
    r(p.snow, x - 4, y - 6, 8, 2)
    r(p.pine, x - 2, y + 4, 4)
  }
}

const hatchback = [
  '......nnnnnnnn......',
  '.....nccccccccn.....',
  '....nlnnnnnnnncn....',
  '...nlntttnnaabncn...',
  '..ncnwtaanndaabncn..',
  '..ncnwwwbnnaaabncn..',
  '.nncnnnnnnnnnnnncn..',
  'ncllllllllllllllccnn',
  'ncyycccccccccccuggnn',
  'nccnnnrcccrrrnnnrrgn',
  'nrnsnsnrrrdrnsnsnddn',
  'nnnhwhnnnnnnnhwhnnnn',
  '..nsnsn.....nsnsn...',
  '...nnn.......nnn....',
]

// The parked car is solid. A striped parking bay and chevron mark the
// cell that will be occupied at the end of the next accepted move.
export function car(ctx: Context, x: number, y: number, right: boolean, fraction: number) {
  const { r, box, sprite } = painter(ctx)
  const target = x + (right ? 0 : tile)
  for (const dy of [-8, 8]) {
    for (let i = -10; i < 10; i += 5) r(p.steel, target + i, y + dy, 3, 2)
  }
  for (let i = -4; i <= 4; i++) {
    r(p.steel, target + (right ? 1 : -1) * (Math.abs(i) - 2) - 1, y + i, 3)
  }
  const cx = Math.round(x + tile * fraction)
  box(p.deep, cx - 10, y + 4, 21, 5, 2)
  ctx.save()
  ctx.translate(cx, y)
  if (right) ctx.scale(-1, 1)
  sprite(hatchback, paints, -10, -7)
  ctx.restore()
}

export function transit(ctx: Context, x: number, y: number, symbol: string, bits: number, index: number) {
  if ('pPrR'.includes(symbol)) bridge(ctx, x, y, symbol, bits)
  if (symbol === 't' || symbol === 'u') trafficLight(ctx, x, y, greenLight(symbol, bits))
  const item = pickupBit(symbol)
  if (item && !(bits & item)) shopping(ctx, x, y, symbol, index)
}

function road(ctx: Context, x: number, y: number) {
  const { box, r } = painter(ctx)
  box(p.night, x - 11, y - 11, 22, 22, 3)
  box(p.slate, x - 10, y - 10, 20, 20, 2)
  for (let i = -8; i <= 8; i += 4) r(p.shade, x + i, y - 6, 2, 12)
}

// The clock is supplied by the session so that a pause cannot let traffic
// drift out of sync with the crossing rule. A green check remains visible
// during the last second. Only the rim flashes.
export function crossing(ctx: Context, x: number, y: number, elapsed: number, reduced: boolean) {
  const { r, box, sprite } = painter(ctx)
  const phase = crossingPhase(elapsed)
  const go = phase !== 'red'
  const t = elapsed % 6000
  road(ctx, x, y)
  if (!go) {
    // Clip the car to the actual lane. Adjacent cells are always clear.
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 10, y - 8, 20, 17)
    ctx.clip()
    const left = reduced ? x - 10 : x + 10 - Math.floor(((t - 4000) * 40) / 2000)
    sprite(hatchback, paints, left, y - 5)
    ctx.restore()
  }
  const flash = !reduced && phase === 'flash' && Math.floor(t / 180) % 2
  box(p.night, x - 7, y - 12, 14, 12, 3)
  box(go ? (flash ? p.spruce : p.mint) : p.coral, x - 6, y - 11, 12, 10, 2)
  if (go)
    sprite(
      ['.......ww', '......ww.', 'ww...ww..', '.ww.ww...', '..www....', '...w.....'],
      paints,
      x - 4,
      y - 9,
    )
  else r(p.snow, x - 4, y - 7, 8, 2)
  const remaining = go ? 1 - t / 4000 : 1 - (t - 4000) / 2000
  r(p.night, x - 9, y + 7, 18, 4)
  r(go ? p.jade : p.redLight, x - 8, y + 8, Math.ceil(remaining * 16), 2)
}

export function detour(ctx: Context, x: number, y: number, symbol: string, bits: number) {
  const { r, box, sprite } = painter(ctx)
  const diverted = !!(bits & BITS.diverted)
  if (symbol === 'd') {
    box(p.night, x - 11, y - 11, 22, 22, 5)
    box(p.saffron, x - 10, y - 10, 20, 20, 4)
    box(p.sun, x - 9, y - 9, 18, 17, 4)
    ctx.save()
    ctx.translate(x, y)
    if (diverted) ctx.scale(-1, 1)
    sprite(
      [
        '.........n.....',
        '.........nn....',
        '...nnnnnnnnn...',
        '..nnnnnnnnnnn..',
        '..nn.....nnn...',
        '..nn.....nn....',
        '..nn.....n.....',
        '..nn...........',
        '..nn...........',
        '..nn...........',
      ],
      paints,
      -7,
      -6,
    )
    ctx.restore()
    for (const dx of [-9, 6]) r(p.sienna, x + dx, y + 6, 3, 2)
    r(diverted ? p.grape : p.pine, x - 3, y + 5, 6, 2)
    return
  }
  const closed = symbol === (diverted ? 'J' : 'H')
  road(ctx, x, y)
  if (closed) sprite(hatchback, paints, x - 10, y - 9)
  const shade = symbol === 'J' ? p.grape : p.pine
  box(p.night, x - 9, y + 4, 18, 7)
  r(shade, x - 8, y + 5, 16, 5)
  for (const dx of symbol === 'J' ? [-3, 1] : [-1]) r(p.snow, x + dx, y + 5, 2, 5)
  if (!closed) sprite(['......ww', '.....ww.', 'ww..ww..', '.wwww...', '..ww....'], paints, x - 4, y - 4)
}
