import { dice, ink as p, painter } from './pixels'

type Context = CanvasRenderingContext2D

// Taller, square silhouettes than the cottages in the outer frame. Like
// rocks and pines, their shadows occupy a single cell on the ice.
export function townhouse(ctx: Context, x: number, y: number, variant: number) {
  const { r, box } = painter(ctx)
  const [shade, wall] = [
    [p.slate, p.steel],
    [p.plum, p.brick],
    [p.forest, p.pine],
    [p.sienna, p.oak],
  ][variant]
  box(p.water, x - 10, y + 4, 22, 7, 3)
  r(p.night, x - 9, y - 8, 18, 17)
  r(shade, x - 8, y - 7, 16, 15)
  r(wall, x - 8, y - 7, 13, 14)
  for (let i = -7; i <= 3; i += 5) {
    for (const j of [-5, 2]) {
      r(p.night, x + i, y + j, 4, 5)
      r(p.gold, x + i + 1, y + j + 1, 2, 3)
      r(p.glow, x + i + 1, y + j + 1, 2, 2)
      r(p.shade, x + i, y + j + 4, 4)
    }
  }
  r(p.night, x - 3, y + 1, 5, 8)
  r(shade, x - 2, y + 2, 3, 6)
  r(p.gold, x - 2, y + 5)
  r(p.night, x - 10, y, 20, 2)
  for (let i = 0; i < 6; i++) r(i % 2 ? p.shade : p.coral, x - 9 + i * 3, y, 3)
  r(p.night, x + 2, y - 12, 5, 4)
  r(shade, x + 3, y - 11, 3, 2)
  box(p.night, x - 11, y - 10, 22, 5)
  r(p.frost, x - 10, y - 8, 20, 2)
  r(p.snow, x - 9, y - 9, 18, 2)
  r(p.snow, x - 8, y - 7, 7)
  r(p.shade, x - 7, y - 6, 2, 2)
  box(p.shade, x - 10, y + 7, 7, 3)
  r(p.snow, x - 9, y + 7, 4)
}

export function boulevard(ctx: Context, size: number, seed: number) {
  const { r, box } = painter(ctx)
  const random = dice(seed)
  // Street and pedestrian crossing, never over the playing surface.
  for (const x of [5, size - 15]) {
    r(p.navy, x, 14, 10, size - 25)
    r(p.slate, x + 1, 14, 8, size - 26)
    for (let y = 20; y < size - 19; y += 9) r(p.skin, x + 4, y, 2, 5)
  }
  const y = size - 16
  r(p.navy, 8, y, size - 16, 11)
  r(p.slate, 9, y + 1, size - 18, 9)
  for (let x = 12; x < size - 15; x += 9) r(p.skin, x, y + 5, 5, 1)
  r(p.slate, size / 2 - 16, y + 1, 32, 9)
  for (let i = -12; i <= 12; i += 4) r(p.pearl, size / 2 + i, y + 1, 2, 9)
  for (let x = 16; x < size - 27; x += 14) {
    const top = 2 + random(6)
    const color = [p.slate, p.grape, p.plum, p.forest][random(4)]
    r(p.night, x + 7, top - 2, 5, 4)
    r(p.navy, x, top, 14, 17 - top)
    r(color, x + 1, top + 1, 12, 15 - top)
    for (let dx = 2; dx < 13; dx += 4)
      for (let dy = top + 3; dy < 15; dy += 4) r(random(5) ? p.sun : p.steel, x + dx, dy, 2, 2)
    r(p.frost, x - 1, top, 16, 2)
    r(p.snow, x, top - 1, 12, 2)
  }
  const mid = size / 2
  box(p.night, mid - 9, 1, 18, 16, 2)
  box(p.wine, mid - 8, 2, 16, 15, 2)
  box(p.cream, mid - 6, 3, 12, 12, 3)
  box(p.sun, mid - 5, 4, 10, 10, 2)
  r(p.night, mid - 1, 5, 2, 5)
  r(p.night, mid, 8, 4, 2)
  r(p.snow, mid - 6, 0, 12, 2)
}

export function mill(ctx: Context, x: number) {
  const { r, box } = painter(ctx)
  // Mill wheel set against the dark water below the eaves.
  box(p.deep, x - 9, 10, 20, 8, 3)
  box(p.night, x - 8, 0, 16, 16, 5)
  box(p.oak, x - 7, 1, 14, 14, 4)
  box(p.navy, x - 5, 3, 10, 10, 3)
  for (let i = 0; i < 4; i++) {
    const dx = [-1, 3, 5, 3][i],
      dy = [-5, -3, 0, 3][i]
    r(p.peach, x + dx, 7 + dy, 2, 2)
    r(p.peach, x - dx - 2, 7 - dy, 2, 2)
  }
  r(p.cedar, x - 5, 7, 10, 2)
  r(p.cedar, x - 1, 3, 2, 10)
  box(p.sienna, x - 3, 5, 6, 6, 2)
  r(p.gold, x - 1, 7, 2, 2)
  r(p.snow, x - 5, 0, 9, 2)
  r(p.foam, x - 6, 15, 6)
  r(p.aqua, x + 2, 16, 8)
  r(p.snow, x + 6, 14, 3)
}

export function awning(ctx: Context, x: number) {
  const { r } = painter(ctx)
  r(p.wine, x - 12, 7, 24, 5)
  for (let i = 0; i < 8; i++) {
    r(i % 2 ? p.cream : p.coral, x - 12 + 3 * i, 7, 3, 3)
    r(i % 2 ? p.peach : p.brick, x - 12 + 3 * i, 10, 3)
  }
}

export function fox(ctx: Context, x: number, y: number) {
  const { box, sprite } = painter(ctx)
  box(p.frost, x - 10, y - 2, 21, 4, 2)
  sprite(
    [
      '...n.......n.......',
      '...nn.....nn.......',
      '...nonnnnnon.......',
      '...nooooooon.......',
      '..nooooooooon...nnn',
      '..nnonoowonon..nwwn',
      '..nwwnooonwwn.nwwon',
      '...nwwwnwwwn.nooon.',
      '....nnwwwnn.nooon..',
      '....nowwwonnooon...',
      '....noowooonoon....',
      '....nnononnnnn.....',
      '.....nnnnn.........',
    ],
    { n: p.wine, o: p.saffron, w: p.cream },
    x - 9,
    y - 12,
  )
}

// Breaks in the river ice reveal the water around these fixed banks.
// The dark front face keeps the silhouette distinct from floating ice.
export function riverbank(ctx: Context, x: number, y: number, variant: number) {
  const { r, box } = painter(ctx)
  box(p.forest, x - 11, y - 8, 23, 19, 5)
  box(p.indigo, x - 10, y - 7, 21, 17, 4)
  r(p.deep, x - 9, y + 5, 18, 4)
  r(p.aqua, x - 6, y + 9, 5)
  r(p.foam, x + 2, y + 6, 7)
  box(p.night, x - 10, y - 7, 19, 15, 4)
  box(p.slate, x - 9, y - 6, 17, 13, 3)
  r(p.steel, x - 8, y + 1, 7, 4)
  r(p.indigo, x - 1, y + 1, 8, 2)
  r(p.frost, x - 7, y + 5, 4)
  box(p.frost, x - 9, y - 8, 17, 11, 3)
  box(p.snow, x - 8, y - 9, 14, 9, 3)
  r(p.shade, x - 7, y - 3, 13, 3)
  r(p.pearl, x - 4, y - 7, 10, 3)
  r(p.shade, x - 6, y - 2, 3, 5)
  r(p.snow, x - 5, y - 2, 1, 4)
  const dx = variant % 2 ? -6 : 4
  for (let i = 0; i < 3; i++) {
    const h = 4 + ((variant + i * 3) % 5)
    const left = x + dx + 2 * i
    r(p.oak, left, y - h, 1, h)
    r(p.sienna, left - 1, y - h - 3, 2, 4)
    r(p.cedar, left - 1, y - h - 3, 1, 2)
  }
  r(p.snow, x + dx - 1, y - 1, 6)
}
