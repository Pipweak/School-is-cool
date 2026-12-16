import type { Level } from '../contracts'
import { chapterOf } from '../levels/chapters'
type District = ReturnType<typeof chapterOf>['district']
import { dice, ink as p, painter, rim, surface, tile } from './pixels'
import { blocker, goal, snow, wind } from './tiles'

const spruce = [
  '.........n.........',
  '........nwn........',
  '.......nwfwn.......',
  '.......nwwan.......',
  '......nwfaaan......',
  '.....nwwaappsn.....',
  '.....nwpwppsn......',
  '......nwwwasn......',
  '.....nwwwwaasn.....',
  '....nwwaafaaasn....',
  '...nwwawwaapppsn...',
  '...nsppwwpapsssn...',
  '....nnspwaapssn....',
  '....nwwwaawwppn....',
  '...nwwwwaaawaasn...',
  '..nwwafwwaapasasn..',
  '.nwwwpaawapppaassn.',
  'nwwpwwwappssppapsnn',
  'nsppapapssnnpspssn.',
  '.nnpssssnbsnnssnn..',
  '...nnnnnrbhnnnn....',
  '.......nrbhn.......',
  '.......nnnnn.......',
]
const sapling = [
  '.......n.......',
  '......nwn......',
  '.....nwwan.....',
  '.....nwfasn....',
  '....nwwapssn...',
  '....nswwpsn....',
  '...nwwwaasn....',
  '..nwwaaawpsn...',
  '...nwpawpssn...',
  '...nswwwaasn...',
  '..nwwaawwapsn..',
  '.nwwfapwaapssn.',
  'nwwwpwappppspsn',
  'nspspasssspspsn',
  '.nnssnnbnnssnn.',
  '...nnnrbhnnn...',
  '.....nrbhn.....',
  '.....nnnnn.....',
]
function pine(ctx: CanvasRenderingContext2D, x: number, y: number, small = false) {
  const { box, sprite } = painter(ctx)
  box(p.frost, x - 5, y - 2, 13, 4, 2)
  const rows = small ? sapling : spruce
  sprite(
    rows,
    {
      n: p.forest,
      s: p.pine,
      p: p.spruce,
      w: p.snow,
      f: p.pearl,
      a: p.frost,
      r: p.oak,
      b: p.cedar,
      h: p.sienna,
    },
    x - (small ? 7 : 9),
    y - rows.length + 1,
  )
}

function house(ctx: CanvasRenderingContext2D, x: number, y: number, style: number) {
  const { r, box } = painter(ctx)
  const roof = [p.brick, p.pine, p.grape][style]
  box(p.frost, x - 13, y - 2, 28, 4)
  r(p.navy, x - 11, y - 9, 22, 10)
  r(p.oak, x - 10, y - 8, 20, 8)
  r(p.cedar, x - 10, y - 7, 19, 6)
  for (let i = -9; i <= 3; i += 12) {
    r(p.wine, x + i, y - 7, 6, 6)
    r(p.gold, x + i + 1, y - 6, 4, 4)
    r(p.glow, x + i + 1, y - 6, 4, 2)
    r(p.oak, x + i + 3, y - 6, 1, 4)
  }
  r(p.wine, x - 2, y - 6, 4, 7)
  r(p.sienna, x - 1, y - 5, 2, 6)
  r(p.cedar, x, y - 3)
  r(p.navy, x - 9, y - 15, 4, 5)
  r(p.oak, x - 8, y - 14, 2, 4)
  r(p.snow, x - 10, y - 16, 6)
  for (let i = 0; i < 6; i++) {
    const w = 9 + i
    r(p.navy, x - w, y + i - 14, w * 2, 3)
    r(roof, x - w + 1, y + i - 13, w * 2 - 2)
    r(i < 3 ? p.snow : p.shade, x - w + 1, y + i - 14, w * 2 - 2)
  }
  r(p.pearl, x - 10, y - 10, 9)
  r(p.snow, x + 1, y - 11, 7)
  r(p.frost, x + 5, y - 9, 3, 2)
  r(p.frost, x - 9, y - 9, 4, 2)
}

function lamp(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { r, box } = painter(ctx)
  box(p.frost, x - 3, y - 1, 9, 3)
  r(p.navy, x - 1, y - 9, 3, 10)
  r(p.slate, x, y - 9, 1, 9)
  box(p.navy, x - 4, y - 14, 9, 9)
  r(p.sienna, x - 3, y - 13, 7, 7)
  r(p.gold, x - 2, y - 12, 5, 5)
  r(p.glow, x - 1, y - 12, 3, 4)
  r(p.navy, x - 5, y - 14, 11, 2)
  box(p.shade, x - 5, y - 16, 11, 3)
  r(p.snow, x - 3, y - 17, 7, 2)
}

function snowman(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { box, r } = painter(ctx)
  box(p.frost, x - 6, y - 2, 16, 3)
  box(p.steel, x - 6, y - 10, 13, 11, 4)
  box(p.shade, x - 5, y - 9, 11, 9, 3)
  box(p.snow, x - 5, y - 9, 9, 8, 3)
  box(p.steel, x - 5, y - 17, 11, 9, 3)
  box(p.pearl, x - 4, y - 16, 9, 7, 2)
  box(p.snow, x - 4, y - 16, 7, 6, 2)
  r(p.navy, x - 3, y - 13)
  r(p.navy, x + 1, y - 13)
  r(p.saffron, x - 5, y - 12, 5)
  r(p.coral, x - 4, y - 9, 9, 2)
  r(p.brick, x + 2, y - 8, 2, 4)
  r(p.navy, x - 1, y - 5)
  r(p.navy, x - 1, y - 3)
  box(p.wine, x - 4, y - 19, 9, 4)
  r(p.brick, x - 3, y - 18, 7, 3)
  r(p.coral, x - 3, y - 18, 5, 3)
  r(p.snow, x - 2, y - 20, 5, 2)
}

function frame(ctx: CanvasRenderingContext2D, size: number, district: District, seed: number, n: number) {
  const { r, box } = painter(ctx)
  const random = dice(seed)
  const mid = size / 2
  const cold = district === 'hills'
  // Blue strata of ice underneath a bank of fresh snow.
  box(p.navy, 1, 7, size - 2, size - 7, 9)
  box(p.indigo, 2, 6, size - 4, size - 8, 8)
  box(p.periwinkle, 3, 6, size - 6, size - 10, 8)
  box(p.frost, 3, 5, size - 6, size - 12, 8)
  box(p.shade, 3, 5, size - 6, size - 15, 8)
  box(p.pearl, 4, 5, size - 8, size - 18, 8)
  box(p.snow, 5, 6, size - 10, size - 20, 8)
  for (let x = 9; x < size - 9; x += 4) {
    const y = size - 15 + random(3)
    box(p.shade, x, y, 5, 4 + random(4))
    r(p.frost, x + 2, y + 4, 1, 2)
    r(p.pearl, x, y + 1, 3, 4)
    r(p.snow, x - 1, y - 1, 5, 3)
  }
  for (let i = 0; i < size / 3; i++) {
    const side = random(2) === 0
    const x = side ? 4 + random(11) : size - 15 + random(10)
    const y = 19 + random(size - 35)
    r(p.shade, x, y, 1 + random(3))
  }
  if (cold) {
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? 5 : size - 15
      box(p.deep, x, 17, 10, size - 39, 3)
      box(p.indigo, x + 1, 18, 8, size - 40, 3)
      for (let y = 20; y < size - 22; y += 3) r(random(2) ? p.water : p.deep, x + random(6), y, 3)
    }
  }
  // Cache the layers in depth order. The rink lip must sit behind the
  // trees and the foreground fence, including their overhanging pixels.
  ice(ctx, n, district, seed * 71)
  for (let side = 0; side < 2; side++) {
    const x = side === 0 ? 9 : size - 10
    for (let y = 19; y < size - 27; y += 24) {
      const variant = (y + side * 24 + seed * 24) % 72
      if (variant === 43) lamp(ctx, x, y)
      else pine(ctx, x, y, y < 21 || variant === 19)
    }
  }
  // Skyline, narrowing to a lit street in the school district.
  for (let x = 23; x < size - 16; x += 13) {
    pine(ctx, x, 17 + random(2), true)
  }
  if (district !== 'snowfall') {
    for (
      let x = mid - (district === 'square' ? 30 : 17);
      x <= mid + (district === 'square' ? 30 : 17);
      x += district === 'square' ? 30 : 34
    ) {
      house(ctx, x, 16, random(3))
    }
  }
  // Split-rail cedar fence in front of the rink.
  for (let i = 0; i < 2; i++) {
    const left = i === 0 ? 16 : mid + 11
    const right = i === 0 ? mid - 11 : size - 16
    const y = size - 11
    r(p.wine, left, y - 2, right - left, 4)
    r(p.cedar, left, y - 1, right - left)
    r(p.oak, left, y, right - left)
    r(p.frost, left, y - 3, right - left)
    r(p.snow, left, y - 4, right - left)
    for (let x = left; x < right; x += 11) {
      box(p.wine, x - 2, y - 4, 5, 8)
      r(p.oak, x - 1, y - 3, 3, 6)
      r(p.cedar, x - 1, y - 3, 1, 6)
      box(p.frost, x - 3, y - 6, 7, 4)
      box(p.snow, x - 3, y - 7, 7, 4)
    }
  }
  pine(ctx, 10, size - 7)
  pine(ctx, size - 11, size - 7)
  if (district === 'snowfall') lamp(ctx, mid - 1, size - 4)
  else snowman(ctx, mid, size - 4)
}

function ice(ctx: CanvasRenderingContext2D, n: number, district: District, seed: number) {
  const random = dice(seed)
  const { r, box } = painter(ctx)
  const dim = n * tile
  box(p.frost, rim - 3, rim - 3, dim + 6, dim + 6, 3)
  box(p.deep, rim - 2, rim - 2, dim + 4, dim + 4, 2)
  r(p.water, rim - 1, rim - 1, dim + 2, dim + 2)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = rim + i * tile
      const y = rim + j * tile
      const light = (i + j) % 2 === 0
      const base = district === 'hills' ? (light ? p.aqua : p.seam) : light ? p.ice : p.aqua
      r(base, x, y, tile, tile)
      r(district === 'hills' ? p.water : p.seam, x, y, tile)
      r(district === 'hills' ? p.water : p.seam, x, y, 1, tile)
      if (i === 0) r(p.seam, x + 1, y, 1, tile)
      if (j === 0) r(p.seam, x, y + 1, tile)
      r(light ? p.glint : p.ice, x + 1, y + 1, 6 + random(14))
      r(light ? p.glint : p.ice, x + 1, y + 2, 1, 3 + random(7))
      r(light ? p.glint : p.ice, x + tile - 6, y + tile - 1, 6)
      if (random(4)) {
        const start = 4 + random(11)
        const off = 4 + random(11)
        const length = 2 + random(6)
        for (let k = 0; k < length; k++) {
          r(light ? p.glint : p.ice, x + start + k, y + off + length - k, 3)
          if (k > 1 && k < length - 1)
            r(light ? p.pearl : p.glint, x + start + k + 2, y + off + length - k + 2)
        }
      }
      for (let k = 0; k < 2; k++) r(p.glint, x + 3 + random(17), y + 3 + random(17), 1 + random(2))
    }
}

export function board(level: Level) {
  const size = level.rows.length * tile + 2 * rim
  const { district } = chapterOf(level.id)
  const ctx = surface(size)
  frame(ctx, size, district, level.id, level.rows.length)
  const mechanics: { x: number; y: number; symbol: string }[] = []
  let school = { x: 0, y: 0 }
  level.rows.forEach((row, j) =>
    [...row].forEach((symbol, i) => {
      const x = rim + i * tile + tile / 2,
        y = rim + j * tile + tile / 2
      if (symbol === '#') {
        const variant = (i * 3 + j + level.id) % 4
        if (level.id === 3 || district === 'snowfall' || variant === 1) {
          painter(ctx).box(p.water, x - 10, y + 3, 21, 8, 4)
          pine(ctx, x, y + 9)
        } else blocker(ctx, x, y, variant)
      }
      if (symbol === 'G') {
        goal(ctx, x, y)
        school = { x, y }
      }
      if (symbol === '*') snow(ctx, x, y)
      if ('^>v<'.includes(symbol)) wind(ctx, x, y, symbol)
      if ('aAbB'.includes(symbol)) mechanics.push({ x, y, symbol })
    }),
  )
  return { size, canvas: ctx.canvas, mechanics, school }
}
