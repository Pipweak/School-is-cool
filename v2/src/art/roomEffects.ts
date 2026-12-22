import type { Level, Pos, Step } from '../contracts'
import { BITS, pickupBit } from '../core'
import { schoolbag } from './bedroom'
import { grandmaPortrait } from './transit'
import type { mikaAtlas } from './mika'
import { roomDoor } from './interiors'
import { ink as p, painter, rim, tile } from './pixels'

type Context = CanvasRenderingContext2D
const px = (n: number) => rim + (n + 0.5) * tile

// The same blue door is visible from the street and from the bakery.
// Hold it open during the iris, then close it behind Mika.
export function roomEffects(
  ctx: Context,
  level: Level,
  bits: number,
  clock: number,
  player: Pos,
  idle: number,
) {
  const { room, rows } = level
  const { r, box } = painter(ctx)
  if (!room || bits & BITS.visit) {
    const row = rows.findIndex((line) => line.includes('E'))
    if (row < 0) return
    const col = rows[row].indexOf('E')
    const arrival = !room && player.x === col && player.y === row && bits & pickupBit('k')
    if (!room && !arrival) return
    const x = px(col),
      y = px(row)
    if (arrival && idle < 1100) roomDoor(ctx, x, y, true, true)
    const phase = arrival ? (idle - 420) / 780 : (clock % 2200) / 800
    if (phase > 0 && phase < 1) {
      ctx.save()
      ctx.globalAlpha = Math.sin(Math.PI * phase)
      for (const side of [-1, 1]) {
        const left = x + side * (9 + 4 * phase),
          top = y + 5 * side - 9 * phase
        r(p.ice, left - 2, top, 5)
        r(p.foam, left, top - 2, 1, 5)
      }
      ctx.restore()
    }
    return
  }
  if (room !== 'cafe' && room !== 'bakery' && room !== 'grandma') return
  const row = rows.findIndex((line) => line.includes('G'))
  if (row < 0) return
  const x = px(rows[row].indexOf('G')),
    y = px(row)
  if (room === 'grandma') {
    // A small wave on the left of her portrait, clear of her glasses.
    const t = (clock % 3400) / 1200
    const wave = t < 1 ? Math.sin(Math.PI * t) : 0
    const hand = x - 8 + Math.sin(t * 13) * wave,
      top = y + 4 - 6 * wave
    box(p.plum, x - 10, y + 3, 6, 5)
    box(p.wine, hand - 2, top - 2, 5, 6)
    box(p.skin, hand - 1, top - 1, 3, 4)
    return
  }
  ctx.save()
  for (let i = 0; i < 3; i++) {
    const t = (clock / 1370 + i / 3) % 1
    ctx.globalAlpha = 0.9 * Math.sin(t * Math.PI)
    for (let j = 0; j < 6; j++) {
      const dx = Math.sin(j * 0.82 + clock / 200 + i)
      r(p.snow, x - 4 + i * 4 + dx, y - 7 - 8 * t - j, 2)
    }
  }
  ctx.restore()
}

export const kissMs = 960
export function kissSide(level: Level, x: number) {
  return x > (level.rows[0].length - 1) / 2 ? -1 : 1
}

// Share the existing pickup clock. Neither gliding nor the next input is delayed.
export function roomPickup(
  ctx: Context,
  level: Level,
  step: Step,
  t: number,
  mika?: ReturnType<typeof mikaAtlas>,
) {
  const locker = step.tile === 'k' && level.interiors?.k?.room === 'school'
  const room = level.room
  if (!locker && (!room || step.tile !== 'G')) return false
  const x = px(step.x),
    y = px(step.y),
    lift = Math.sin(t * Math.PI)
  const { r, box, sprite } = painter(ctx)
  ctx.save()
  ctx.globalAlpha = Math.min(1, (1 - t) * 4)
  const side = step.x > (level.rows.length - 1) / 2 ? -1 : 1
  const cx = Math.round(x + side * 12),
    cy = Math.round(y - 5 - 10 * lift)
  if (locker) {
    const width = Math.round(6 * lift)
    if (width > 0) {
      const edge = x + (side > 0 ? 7 : -7 - width)
      r(p.night, edge, y - 9, width + 1, 18)
      r(p.indigo, edge + 1, y - 8, width, 16)
      r(p.ice, edge + width, y - 8, 1, 16)
      r(p.gold, edge + Math.ceil(width / 2), y, 1, 2)
    }
  } else if (room === 'home') {
    ctx.translate(cx, cy)
    ctx.scale(0.75, 0.75)
    schoolbag(ctx, 0, 0)
  } else if (room === 'grandma') {
    const facing = kissSide(level, step.x)
    const approach = Math.sin(Math.PI * Math.min(1, t / 0.68)) ** 2
    const settle = Math.min(1, Math.max(0, (t - 0.68) / 0.32))
    const cheek = x - facing * (5 - 2 * approach)
    const top = y - 3 - 2 * Math.sin((Math.PI * Math.max(0, t - 0.35)) / 0.65)
    ctx.save()
    ctx.globalAlpha = Math.max(0, 1 - settle * 2)
    grandmaPortrait(ctx, cheek, top)
    if (t > 0.29) {
      for (const dx of [-5, 3]) r(p.pink, cheek + dx, top + 2, 2, 2)
      r(p.wine, cheek - 1, top + 4, 2)
      r(p.wine, cheek - 2, top + 3)
      r(p.wine, cheek + 1, top + 3)
    }
    ctx.restore()
    const mx = x + facing * (14 - 4 * approach) * (1 - settle)
    ctx.globalAlpha = 1
    mika?.(ctx, mx, y + 1 - approach, facing === 1 ? 'left' : 'right', approach > 0.62 ? 'blink' : 'idle', 0)
    if (approach > 0.72) r(p.coral, mx - facing * 7, y - 4, 2, 2)
    if (t > 0.3) {
      const rise = (t - 0.3) / 0.7
      ctx.globalAlpha = Math.min(1, rise * 9, (1 - rise) * 5)
      sprite(
        [
          '..ww..ww..',
          '.wrrwwrrw.',
          'wrwwrrccrw',
          'wrwcccccrw',
          'wrccccccrw',
          '.wrccccrw.',
          '..wrccrw..',
          '...wrrw...',
          '....ww....',
        ],
        { r: p.wine, w: p.snow, c: p.coral },
        x - 5 - facing * (3 + 6 * rise),
        y - 22 - 8 * rise,
      )
    }
  } else if (room === 'library') {
    box(p.navy, cx - 6, cy - 3, 13, 9)
    r(p.ice, cx - 5, cy - 2, 11, 6)
    for (let i = 0; i < 6; i++) r(p.snow, cx + Math.cos(t * Math.PI) * i, cy - 2 - lift * i, 1, 6)
    r(p.steel, cx, cy - 2, 1, 7)
  } else {
    for (let i = 0; i < 10; i++) {
      const dx = (i % 2 ? 1 : -1) * (6 + t * (5 + (i % 4)))
      const color = room === 'bakery' ? (i % 3 ? p.gold : p.oak) : p.foam
      r(color, x + dx, y - 6 - lift * (7 + i) + t * 13, 2, 2)
    }
  }
  ctx.restore()
  return true
}
