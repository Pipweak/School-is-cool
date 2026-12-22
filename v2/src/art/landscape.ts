import { objectiveCorners } from './bedroom'
import { paintStreet, streetLayout } from './road'
import type { Biome, Level } from '../contracts'
import { chapterOf } from '../levels/chapters'
import { dice, ink as p, painter, rim, surface, tile } from './pixels'
import { blocker, goal, mechanism, snow, wind } from './tiles'
import { lock, oneWay, orderBadge, transit, tunnel, water } from './transit'
import {
  interior,
  insideGoal,
  storefront,
  furniture,
  sideDoor,
  locker,
  mission,
  roomDoor,
  visitedGoal,
} from './interiors'
import { terrain, raft, basin, tide } from './terrain'
import { riverChannel, sluiceContour } from './ferry'
import { tidalBank } from './tidalBank'
import { awning, boulevard, riverbank, mill, townhouse } from './landmarks'
import { BITS, pickupBit, requiredItems, roomExit } from '../core'

type District = ReturnType<typeof chapterOf>['district'] | Biome
const icePalette: Partial<Record<District, [string, string, string]>> = {
  forest: ['#b5f2ed', '#a1e6e5', '#73cacc'],
  city: ['#c4dcff', '#b0d0fa', '#90b8ee'],
  river: [p.aqua, p.seam, p.water],
  hills: [p.aqua, p.seam, p.water],
}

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
export function pine(ctx: CanvasRenderingContext2D, x: number, y: number, small = false) {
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

export function house(ctx: CanvasRenderingContext2D, x: number, y: number, style: number) {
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
  const cold = district === 'hills' || district === 'river'
  const woods = district === 'forest'
  const city = district === 'city'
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
  if (city) boulevard(ctx, size, seed)
  for (let side = 0; side < 2; side++) {
    const x = side === 0 ? 9 : size - 10
    for (let y = 19; y < size - 27; y += woods ? 15 : 24) {
      const variant = (y + side * 24 + seed * 24) % 72
      if (city || variant === 43) lamp(ctx, x, y)
      else if (district === 'river') {
        r(p.sienna, x - 3, y + 1, 7, 4)
        r(p.cedar, x - 3, y, 7, 3)
        r(p.peach, x - 2, y, 5)
        r(p.snow, x - 3, y - 1, 6, 2)
      } else pine(ctx, x, y, y < 21 || variant === 19)
    }
  }
  if (city) {
    lamp(ctx, 12, size - 7)
    lamp(ctx, size - 13, size - 7)
    return
  }
  // Skyline, narrowing to a lit street in the school district.
  for (let x = 23; x < size - 16; x += 13) {
    pine(ctx, x, 17 + random(2), true)
  }
  if (district === 'river') {
    house(ctx, mid - 8, 16, 0)
    mill(ctx, mid + 10)
  } else if (district !== 'snowfall' && !woods) {
    const mainStreet = district === 'square' || district === 'village'
    for (const dx of mainStreet ? [-30, 0, 30] : [-17, 17]) house(ctx, mid + dx, 16, random(3))
    if (district === 'village') awning(ctx, mid)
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
  if (woods || district === 'snowfall' || district === 'river') lamp(ctx, mid - 1, size - 4)
  else snowman(ctx, mid, size - 4)
}

function ice(ctx: CanvasRenderingContext2D, n: number, district: District, seed: number) {
  const random = dice(seed)
  const { r, box } = painter(ctx)
  const dim = n * tile
  const [pale, dark, seam] = icePalette[district] ?? [p.ice, p.aqua, p.seam]
  box(p.frost, rim - 3, rim - 3, dim + 6, dim + 6, 3)
  box(p.deep, rim - 2, rim - 2, dim + 4, dim + 4, 2)
  r(p.water, rim - 1, rim - 1, dim + 2, dim + 2)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = rim + i * tile
      const y = rim + j * tile
      const light = (i + j) % 2 === 0
      r(light ? pale : dark, x, y, tile, tile)
      r(seam, x, y, tile)
      r(seam, x, y, 1, tile)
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
  const district = level.biome ?? chapterOf(level.id).district
  const ctx = surface(size)
  const door = roomExit(level)
  let threshold = { x: 0, y: 0 }
  if (level.room)
    interior(
      ctx,
      level.room,
      level.rows.length,
      rim + tile * ((level.rows.join('').indexOf('S') % level.rows.length) + 0.5),
    )
  else frame(ctx, size, district, level.id, level.rows.length)
  // Restore the exact ice texture under a moving gate, spring or switch.
  const underlay = level.rows.some((row) => /[aAbBh|]/.test(row)) ? surface(size) : undefined
  underlay?.drawImage(ctx.canvas, 0, 0)
  const current = level.ferry ? riverChannel(ctx, level) : undefined
  const junction = level.sluice ? sluiceContour(level) : undefined
  const shore = level.tidalBank ? tidalBank(level) : undefined
  const mechanics: { x: number; y: number; symbol: string }[] = []
  const crossings: { x: number; y: number }[] = []
  const cars: { x: number; y: number; col: number; row: number }[] = []
  const required = requiredItems(level)
  const order = level.ordered ? [...'ckm'].filter((key) => required & pickupBit(key)) : []
  let school = { x: 0, y: 0 }
  const ovens: { x: number; y: number }[] = []
  let fixture = 0
  level.rows.forEach((row, j) =>
    [...row].forEach((symbol, i) => {
      const x = rim + i * tile + tile / 2,
        y = rim + j * tile + tile / 2
      if (level.ferry && (symbol === '~' || symbol === 'F')) return
      // These pieces are animated by the scene instead of baked into the ice.
      if (
        (level.mechanics?.snowman && symbol === '!') ||
        (level.mechanics?.lift && '=D'.includes(symbol)) ||
        (level.mechanics?.log && '/%'.includes(symbol)) ||
        (level.mechanics?.web && symbol === 'w')
      )
        return
      const gate = level.sluice
      if (
        gate &&
        ('qQV'.includes(symbol) ||
          (i === gate.x && j > gate.y && j <= gate.y + Math.max(gate.leftHeight, gate.rightHeight)))
      )
        return
      if (shore && symbol === 'z') return
      if (symbol === '#') {
        if (level.room === 'bakery' && fixture % 5 === 0) ovens.push({ x, y })
        const variant = (i * 3 + j + level.id) % 4
        if (level.room) furniture(ctx, x, y, level.room, fixture++)
        else if (district === 'city') townhouse(ctx, x, y, variant)
        else if (district === 'river') riverbank(ctx, x, y, variant)
        else if (level.id === 3 || district === 'snowfall' || district === 'forest' || variant === 1) {
          painter(ctx).box(p.water, x - 10, y + 3, 21, 8, 4)
          pine(ctx, x, y + 9, variant === 2)
          if (district === 'forest' && variant === 3) {
            const { r } = painter(ctx)
            for (const dx of [-5, 3]) {
              r(p.wine, x + dx, y + 3, 3, 3)
              r(p.coral, x + dx, y + 3, 2, 2)
              r(p.redLight, x + dx, y + 3)
            }
          }
        } else blocker(ctx, x, y, variant)
      }
      if (symbol === 'G') {
        if (door) mechanics.push({ x, y, symbol })
        else if (level.room) insideGoal(ctx, x, y, level.room)
        else if (!level.next) goal(ctx, x, y)
        school = { x, y }
      }
      if (symbol === '*') snow(ctx, x, y)
      if ('^>v<'.includes(symbol)) wind(ctx, x, y, symbol)
      if ('~PRFzQV'.includes(symbol)) water(ctx, x, y, level, i, j)
      if ('1234'.includes(symbol)) oneWay(ctx, x, y, symbol)
      if (symbol === 'o') tunnel(ctx, x, y)
      if (symbol === 'C') cars.push({ x, y, col: i, row: j })
      if (symbol === 'L') crossings.push({ x, y })
      if (symbol === door) {
        threshold = { x, y }
        mechanics.push({ x, y, symbol })
      } else if (symbol === 'E') sideDoor(ctx, x, y)
      if ('/%hwK'.includes(symbol)) terrain(ctx, x, y, symbol, 0)
      if ('aAbBpPrRckmtu!=D|FzqQV'.includes(symbol)) mechanics.push({ x, y, symbol })
    }),
  )
  const street = streetLayout(level)
  if (street) paintStreet(ctx, street)
  // Repaint the stateful sprites only when a plate fires, a pickup is
  // collected or the traffic changes. The car animation is composited last.
  const house =
    level.interiors?.c?.room === 'home' ? mechanics.find((point) => point.symbol === 'c') : undefined
  const dock = mechanics.find((a) => a.symbol === 'F')
  const dynamic = mechanics.length ? surface(size) : undefined
  let lastBits: number | undefined
  function background(bits: number) {
    if (!dynamic) return ctx.canvas
    if (lastBits !== bits) {
      dynamic.clearRect(0, 0, size, size)
      dynamic.drawImage(ctx.canvas, 0, 0)
      for (const point of mechanics) {
        const { x, y, symbol } = point
        const visit = level.interiors?.[symbol]?.room
        if (symbol === door) roomDoor(dynamic, x, y, !!(bits & BITS.visit), symbol === 'E')
        else if (symbol === 'G' && level.room) {
          if (bits & BITS.visit) visitedGoal(dynamic, x, y, level.room)
          else insideGoal(dynamic, x, y, level.room)
        } else if ('aAbB'.includes(symbol)) mechanism(dynamic, x, y, symbol, bits)
        else if ('!=D|'.includes(symbol)) terrain(dynamic, x, y, symbol, bits)
        else if ('qQV'.includes(symbol)) basin(dynamic, x, y, symbol, bits)
        else if (symbol === 'z') tide(dynamic, x, y, bits)
        else if (symbol === 'F') raft(dynamic, x, y, (dock === point) !== !!(bits & BITS.raft))
        else if (visit === 'school') {
          locker(dynamic, x, y, !!(bits & pickupBit(symbol)))
        } else if (visit) {
          if (!(bits & pickupBit(symbol))) {
            const number = order.indexOf(symbol)
            dynamic.save()
            if (number > 0 && order.slice(0, number).some((item) => !(bits & pickupBit(item))))
              dynamic.globalAlpha = 0.55
            storefront(dynamic, x, y, visit)
            dynamic.restore()
            if (number >= 0) orderBadge(dynamic, x, y, number)
          } else {
            const { box, sprite } = painter(dynamic)
            if (level.stopAtDoor) storefront(dynamic, x, y, visit)
            const offset = level.stopAtDoor ? 7 : 0
            box(p.forest, x + offset - 5, y - offset - 5, 11, 11, 3)
            sprite(
              ['......ww', '.....ww.', 'ww..ww..', '.wwww...', '..ww....'],
              { w: p.jade },
              x + offset - 4,
              y - offset - 2,
            )
          }
        } else if (symbol === 'c' && [114, 146].includes(level.id)) {
          if (!(bits & pickupBit('c'))) mission(dynamic, x, y, level.id)
        } else transit(dynamic, x, y, symbol, bits, order.indexOf(symbol))
      }
      if ((required & bits) !== required) lock(dynamic, school.x, school.y)
      if (level.room === 'home' || house) {
        const target = house
          ? bits & pickupBit('c')
            ? school
            : house
          : bits & BITS.visit
            ? threshold
            : school
        objectiveCorners(dynamic, target.x, target.y)
      }
      lastBits = bits
    }
    return dynamic.canvas
  }
  return {
    size,
    background,
    underlay: underlay?.canvas,
    school,
    cars,
    crossings,
    street,
    ovens,
    threshold,
    current,
    shore,
    junction,
  }
}
