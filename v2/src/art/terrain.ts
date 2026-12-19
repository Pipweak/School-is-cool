import { BITS, basinDepth, tidePhase } from '../core'
import { ink as p, painter } from './pixels'

type Context = CanvasRenderingContext2D
const paints = {
  n: p.night,
  s: p.slate,
  b: p.indigo,
  a: p.aqua,
  i: p.shade,
  w: p.snow,
  r: p.coral,
  c: p.brick,
  p: p.pink,
  f: p.forest,
  j: p.jade,
  t: p.spruce,
  m: p.mint,
  d: p.sienna,
  e: p.wine,
  o: p.oak,
  k: p.peach,
  y: p.sun,
  h: p.cream,
  g: p.gold,
  l: p.glow,
  v: p.grape,
  u: p.iris,
  x: p.violet,
}

// Color and glyph together identify the crate circuit. The switch circuits
// already use a yellow ring and violet cross, so this one has a teal square.
function plate(ctx: Context, x: number, y: number, door: boolean, down: boolean) {
  const { r, box } = painter(ctx)
  if (door) {
    for (const dx of [-11, 7]) {
      const h = down ? 6 : 20
      box(p.night, x + dx, y + 10 - h, 5, h)
      r(p.pine, x + dx + 1, y + 11 - h, 3, h - 2)
      r(p.mint, x + dx + 1, y + 11 - h, 2, h - 2)
      r(p.snow, x + dx + 1, y + 11 - h, 3)
    }
    if (!down) {
      box(p.night, x - 10, y - 9, 21, 18, 2)
      for (let i = 0; i < 4; i++) {
        r(p.pine, x - 9 + 5 * i, y - 8, 4, 16)
        r(p.spruce, x - 9 + 5 * i, y - 8, 2, 15)
      }
      r(p.jade, x - 10, y - 7, 21, 2)
      r(p.jade, x - 10, y + 5, 21, 2)
    }
  } else {
    box(p.indigo, x - 11, y - 9, 22, 20, 3)
    box(p.forest, x - 11, y - 11, 22, 21, 3)
    box(down ? p.spruce : p.jade, x - 10, y - 10, 20, 18, 2)
    for (const dx of [-9, 7]) for (const dy of [-9, 5]) r(p.snow, x + dx, y + dy, 2, 2)
  }
  box(p.forest, x - 6, y - 7, 13, 13, 2)
  r(p.foam, x - 4, y - 5, 9, 9)
  r(p.mint, x - 2, y - 3, 5, 5)
}

export function crate(ctx: Context, x: number, y: number, onPlate: boolean) {
  const { box, r } = painter(ctx)
  box(p.deep, x - 9, y + 5, 20, 6, 2)
  box(p.night, x - 10, y - 10, 20, 20, 2)
  r(p.cedar, x - 9, y - 9, 18, 17)
  for (const dx of [-7, -2, 3]) {
    r(p.sienna, x + dx, y - 6, 5, 12)
    r(p.oak, x + dx, y - 5, 4, 10)
  }
  for (let i = 0; i < 12; i++) {
    r(p.sienna, x - 6 + i, y + 4 - i, 2, 4)
    r(p.peach, x - 6 + i, y + 3 - i, 2, 2)
    r(p.peach, x - 6 + i, y - 6 + i, 2, 2)
  }
  for (const dy of [-9, 5]) {
    r(p.sienna, x - 9, y + dy, 18, 4)
    r(p.peach, x - 9, y + dy, 18)
    r(p.cedar, x - 9, y + dy + 1, 18, 2)
    for (const dx of [-8, 6]) r(p.wine, x + dx, y + dy + 1, 2, 2)
  }
  if (onPlate) {
    box(p.forest, x - 6, y - 6, 13, 12, 3)
    box(p.mint, x - 5, y - 5, 11, 10, 2)
    painter(ctx).sprite(['......ww', '.....ww.', 'ww..ww..', '.wwww...', '..ww....'], paints, x - 4, y - 2)
  }
}

function barrier(ctx: Context, x: number, y: number, broken: boolean) {
  const { r, box, sprite } = painter(ctx)
  if (broken) {
    for (const [dx, dy] of [
      [-9, 5],
      [-5, 8],
      [3, 4],
      [7, 7],
      [-8, -7],
      [7, -9],
    ]) {
      r(p.deep, x + dx, y + dy + 1, 3)
      r(p.snow, x + dx, y + dy, 2)
    }
    return
  }
  box(p.deep, x - 10, y + 3, 21, 8, 3)
  box(p.navy, x - 11, y - 10, 22, 19, 2)
  for (let i = 0; i < 3; i++) {
    const top = y - 9 + i * 6
    r(p.plum, x - 10, top, 20, 5)
    for (let left = x - 10; left < x + 9; left += 5) {
      r(p.coral, left, top, 4, 4)
      r(p.redLight, left, top, 4)
    }
  }
  box(p.shade, x - 11, y - 11, 21, 4)
  r(p.snow, x - 9, y - 11, 18, 2)
  r(p.snow, x + 7, y - 10, 2, 5)
  sprite(
    [
      '.....nnn..',
      '....nwnn..',
      '...nwnn...',
      '..nwwn....',
      '.nwwn.....',
      'nwwwnnnn..',
      'nnwwwwwnn.',
      '...nnnwwn.',
      '.....nwn..',
      '....nwn...',
      '...nwn....',
      '..nwn.....',
      '..nn......',
    ],
    paints,
    x - 4,
    y - 9,
  )
  r(p.navy, x - 2, y + 3, 2, 3)
  r(p.navy, x - 3, y + 5, 2, 4)
}

function turnstile(ctx: Context, x: number, y: number, horizontal: boolean) {
  const { box, r, sprite } = painter(ctx)
  ctx.save()
  ctx.translate(x, y)
  if (horizontal) ctx.rotate(Math.PI / 2)
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI)
    box(p.night, -11, -10, 5, 20)
    r(p.grape, -10, -9, 3, 18)
    r(p.iris, -10, -8, 2, 16)
    for (const dy of [-8, 6]) r(p.glow, -10, dy, 3, 2)
    sprite(['...n...', '..nwn..', '.nwwwn.', 'nwwwwwn', 'nnnwnnn', '..nwn..', '..nnn..'], paints, -3, -11)
  }
  box(p.night, -5, -5, 10, 10, 3)
  box(p.iris, -4, -4, 8, 8, 2)
  r(p.snow, -1, -3, 2, 6)
  ctx.restore()
}

function log(ctx: Context, x: number, y: number, ascending: boolean) {
  const { box, r } = painter(ctx)
  ctx.save()
  ctx.translate(x, y)
  if (!ascending) ctx.scale(-1, 1)
  for (let i = -6; i <= 6; i++) {
    r(p.forest, i, -i - 4, 3, 10)
    r(p.wine, i, -i - 3, 3, 8)
    r(p.cedar, i, -i - 3, 3, 6)
    r(p.oak, i, -i + 1, 3, 3)
    r(p.cream, i, -i - 3, 3, 1)
  }
  for (const i of [-5, -1, 4]) r(p.sienna, i, -i - 2, 2, 4)
  for (const dx of [-1, 1]) {
    box(p.wine, 7 * dx - 4, -7 * dx - 4, 9, 9, 3)
    box(p.peach, 7 * dx - 3, -7 * dx - 3, 7, 7, 2)
    box(p.cedar, 7 * dx - 2, -7 * dx - 2, 5, 5)
    r(p.sienna, 7 * dx - 1, -7 * dx - 1, 2, 2)
  }
  ctx.restore()
}

function web(ctx: Context, x: number, y: number) {
  const { box, r, sprite } = painter(ctx)
  box(p.deep, x - 11, y - 9, 22, 20, 6)
  box(p.grape, x - 11, y - 11, 22, 21, 6)
  box(p.iris, x - 10, y - 10, 20, 19, 5)
  ctx.save()
  ctx.translate(x, y - 1)
  for (let i = 0; i < 4; i++) {
    r(p.snow, -9, 0, 9)
    r(p.violet, -6, 0, 1, 4)
    r(p.violet, -7, 4, 1, 4)
    r(p.violet, -7, 6, 5)
    r(p.violet, -3, 5, 3)
    for (let j = 2; j < 8; j++) r(p.snow, -j, j)
    ctx.rotate(Math.PI / 2)
  }
  ctx.restore()
  box(p.navy, x - 5, y - 6, 10, 11, 2)
  sprite(['.www.', 'ww.ww', '...ww', '..ww.', '.ww..', 'ww...', 'wwwww'], paints, x - 3, y - 4)
}

function mushroom(ctx: Context, x: number, y: number) {
  const { box, sprite } = painter(ctx)
  box(p.deep, x - 10, y + 4, 20, 7, 3)
  sprite(
    [
      '.......nnnnnn.......',
      '.....nnwwwwwwnn.....',
      '...nnwwwrrrrwwwnn...',
      '..nrrrwwrrrrwwrrrn..',
      '.nrrrrrrrrrrrrrrrrn.',
      '.nrrrwwwrrrrwwwrrrn.',
      'nprrwwwwwrrwwwwwrrrn',
      'nprrrwwwrrrrwwwrrrrn',
      'nrrcccrrrrrrrrcccccn',
      'nccnnnnnnnnnnnnnnccn',
      '.nnnhhyyyyyyyyyhhnn.',
      '...nnnnnnnnnnnnnn...',
      '.....nwwhhhhkkkn....',
      '.....nhhnkknhhkn....',
      '.....nhhnkknhhkn....',
      '.....nhhhhhhhhkn....',
      '....nwwwhhhhhhkon...',
      '....nhhhhhhhkkkon...',
      '.....nnnnnnnnnnn....',
    ],
    paints,
    x - 10,
    y - 10,
  )
}

function keyGate(ctx: Context, x: number, y: number) {
  const { box, r } = painter(ctx)
  for (const dx of [-11, 7]) {
    box(p.night, x + dx, y - 9, 5, 19)
    r(p.oak, x + dx + 1, y - 8, 3, 17)
    r(p.gold, x + dx + 1, y - 8, 3, 3)
    r(p.sun, x + dx + 1, y - 8, 2, 2)
  }
  box(p.wine, x - 11, y - 10, 23, 6)
  r(p.cedar, x - 10, y - 9, 21, 4)
  r(p.cream, x - 9, y - 10, 19)
  box(p.wine, x - 5, y - 12, 11, 10, 2)
  box(p.sun, x - 4, y - 11, 9, 8, 2)
  r(p.sienna, x - 1, y - 9, 3, 3)
  r(p.sienna, x, y - 6, 1, 2)
}

export function terrain(ctx: Context, x: number, y: number, symbol: string, bits: number) {
  switch (symbol) {
    case '!':
      return barrier(ctx, x, y, !!(bits & BITS.broken))
    case '=':
    case 'D':
      return plate(ctx, x, y, symbol === 'D', !!(bits & BITS.plate))
    case '|':
      return turnstile(ctx, x, y, !!(bits & BITS.horizontal))
    case '/':
    case '%':
      return log(ctx, x, y, symbol === '/')
    case 'h':
      return mushroom(ctx, x, y)
    case 'w':
      return web(ctx, x, y)
    case 'K':
      return keyGate(ctx, x, y)
  }
}

// A sandy plank deck means passable. Exposed blue water means blocked.
function deck(ctx: Context, x: number, y: number) {
  const { box, r } = painter(ctx)
  box(p.night, x - 10, y - 9, 20, 18, 2)
  for (let j = -8; j <= 4; j += 4) {
    r(p.cedar, x - 9, y + j, 18, 3)
    r(p.peach, x - 9, y + j, 18)
    for (const dx of [-8, 7]) r(p.sienna, x + dx, y + j + 1)
  }
}

export function raft(ctx: Context, x: number, y: number, occupied: boolean) {
  const { box, r } = painter(ctx)
  if (!occupied) {
    for (const dx of [-9, 5]) {
      box(p.night, x + dx, y, 5, 9)
      r(p.cedar, x + dx + 1, y + 1, 3, 7)
      r(p.glow, x + dx + 1, y + 1, 3, 2)
      r(p.foam, x + dx - 1, y + 8, 6)
    }
    box(p.night, x - 6, y - 8, 12, 7, 2)
    r(p.cream, x - 4, y - 5, 8)
    r(p.cream, x - 4, y - 6, 1, 3)
    r(p.cream, x + 3, y - 6, 1, 3)
    return
  }
  deck(ctx, x, y + 3)
  for (const dx of [-7, 5]) {
    r(p.sienna, x + dx - 1, y - 6, 4, 16)
    r(p.glow, x + dx, y - 6, 2, 16)
  }
  r(p.wine, x - 2, y - 11, 2, 17)
  for (let i = 0; i < 7; i++) {
    r(p.night, x - 2, y + i - 10, 4 + i)
    r(i === 3 ? p.cream : p.coral, x - 1, y + i - 10, 2 + i)
  }
  r(p.night, x - 2, y - 3, 11)
  r(p.foam, x - 10, y + 11, 7)
  r(p.foam, x + 3, y + 11, 6)
}

export function floe(ctx: Context, x: number, y: number, moving: boolean) {
  const { r, box, sprite } = painter(ctx)
  box(p.indigo, x - 11, y - 8, 22, 19, 5)
  box(p.deep, x - 10, y - 7, 20, 17, 4)
  box(p.navy, x - 11, y - 10, 22, 18, 5)
  box(p.foam, x - 10, y - 9, 20, 16, 4)
  box(p.aqua, x - 9, y - 8, 18, 14, 3)
  r(p.snow, x - 6, y - 7, 7)
  r(p.snow, x - 8, y - 6, 6)
  r(p.snow, x + 3, y + 4, 4)
  if (moving) sprite(['....b..', '....bb.', 'bbbbbbb', 'bbbbbbb', '....bb.', '....b..'], paints, x - 3, y - 4)
  else sprite(['nnn...nnn', 'n.......n', 'n.......n', 'n.......n', 'nnn...nnn'], paints, x - 4, y - 3)
  for (const dx of [-6, -3, 4]) r(p.ice, x + dx, y + 8, 1, 2)
}

export function tide(ctx: Context, x: number, y: number, bits: number) {
  const { r, box, sprite } = painter(ctx)
  const phase = tidePhase(bits)
  const low = phase < 3
  if (low) deck(ctx, x, y)
  box(p.navy, x - 9, y - 9, 18, 11, 2)
  sprite(
    ['..ww....ww....', 'ww..wwww..wwww', '..............', '..aa....aa....', 'aa..aaaa..aaaa'],
    paints,
    x - 7,
    y - 6,
  )
  // One pip disappears per move. Color and fill both change when the tide turns.
  for (let i = 0; i < 3; i++) {
    box(p.night, x - 9 + 6 * i, y + 2, 6, 7)
    if (i < 3 - (phase % 3)) {
      r(low ? p.jade : p.coral, x - 8 + 6 * i, y + 3, 4, 5)
      r(p.snow, x - 8 + 6 * i, y + 3, 3)
    }
  }
}

export function basin(ctx: Context, x: number, y: number, symbol: string, bits: number) {
  const { box, r } = painter(ctx)
  const depth = basinDepth(bits)
  // The two gauges are inverse and can be read before stepping on the wheel.
  function gauge(dx: number, base: number, value: number) {
    box(p.night, x + dx - 3, y + base - 9, 7, 12)
    for (let j = 0; j < 3; j++) {
      r(j === 2 ? p.grape : p.indigo, x + dx - 2, y + base - 8 + 3 * j, 5, 2)
      if (j === 2 - value) r(value ? p.aqua : p.glow, x + dx - 2, y + base - 8 + 3 * j, 5, 2)
    }
  }
  if (symbol === 'q') {
    box(p.night, x - 11, y - 10, 22, 21, 4)
    box(p.slate, x - 10, y - 9, 20, 19, 3)
    for (const dx of [-5, 5]) {
      gauge(dx, 0, dx < 0 ? depth : 2 - depth)
      r(dx < 0 ? p.pink : p.sun, x + dx - 3, y + 3, 7)
    }
    box(p.wine, x - 5, y, 11, 11, 4)
    box(p.coral, x - 4, y + 1, 9, 9, 3)
    box(p.wine, x - 2, y + 3, 5, 5, 2)
    r(p.glow, x - 3, y + 5, 7)
    r(p.glow, x, y + 2, 1, 7)
  } else {
    const value = symbol === 'Q' ? depth : 2 - depth
    if (!value) deck(ctx, x, y)
    gauge(0, 4, value)
    const color = symbol === 'Q' ? p.pink : p.sun
    for (const dx of [-8, 6]) {
      box(p.night, x + dx - 1, y - 7, 5, 14)
      r(color, x + dx, y - 6, 3, 12)
      r(p.snow, x + dx, y - 6, 3)
      for (let j = 0; j < (symbol === 'Q' ? 1 : 2); j++) r(p.night, x + dx, y - 2 + 3 * j, 3)
    }
  }
}
