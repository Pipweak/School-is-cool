import type { Level, Pos, State } from '../contracts'
import { basinDepth, BITS, requiredItems, switchBit } from '../core'
import { ink as p, painter, rim, surface, tile } from './pixels'
import { lock } from './transit'

const clamp = (t: number) => Math.max(0, Math.min(1, t))
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t))
type Context = CanvasRenderingContext2D
export const busTiming = { depart: 800, slide: 690, arrive: 1360 }

// The sprite is always 24 × 24. Only its origin moves, including the snow trail.
function classic(ctx: Context, x: number, y: number, time: number, t: number) {
  const driving = (t > 1.99 && t < 4.72) || t > 6.06
  const blink = time % 1.35 < 0.27 || (t > 4.28 && t < 4.96)
  const squat = (t > 1.73 && t < 2.09) || (t > 4.55 && t < 5.36) || (t > 5.98 && t < 6.16)
  const door =
    t < 1.75
      ? 2
      : t < 2
        ? 2 - Math.round(2 * clamp((t - 1.75) / 0.24))
        : t < 4.79
          ? 0
          : Math.round(2 * clamp((t - 4.79) / 0.22)) - Math.round(2 * clamp((t - 5.87) / 0.23))
  const { r, box } = painter(ctx)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.translate(-12, -12)
  ctx.beginPath()
  ctx.rect(0, 0, tile, tile)
  ctx.clip()
  const n = p.night
  ctx.save()
  ctx.globalAlpha *= 0.58
  box(t >= 3.79 ? p.deep : p.oak, 3, 19, 18, 3, 1)
  ctx.restore()
  ctx.save()
  ctx.translate(0, squat ? 1 : !driving && time % 3.6 > 3.27 ? -1 : 0)
  box(n, 1, 5, 18, 14, 2)
  box(n, 1, 11, 22, 8)
  box(p.sun, 2, 6, 16, 12)
  r(p.sun, 2, 12, 20, 5)
  r(p.saffron, 2, 16, 20)
  r(p.saffron, 2, 13, 20)
  box(n, 2, 3, 16, 4)
  r(p.shade, 3, 4, 14, 2)
  r(p.snow, 4, 4, 12)
  r(p.snow, 6, 3, 4)
  r(p.snow, 13, 5, 3)
  for (const [a, w] of [
    [2, 6],
    [7, 5],
    [14, 5],
  ]) {
    r(n, a, 7, w, 6)
    r(p.indigo, a + 1, 8, w - 2, 4)
    r(p.water, a + 1, 8, w - 2, 2)
    r(p.foam, a + 1, 9)
    r(p.shade, a + 2, 8)
  }
  if (t > 1.67 && t < 4.78) {
    r(p.gold, 3, 9, 4)
    r(p.sun, 4, 8, 2)
    r(p.skin, 3, 10, 4, 2)
    r(n, 3, 10)
    r(n, 6, 10)
    r(p.coral, 3, 12, 4)
  }
  r(n, 11, 7, 5, 11)
  r(p.slate, 12, 8, 3, 8)
  if (door < 2) {
    for (const a of [12, 14]) {
      r(p.aqua, a, 8, 1, 4)
      r(p.sun, a, 13, 1, 3)
    }
    if (door === 1) r(n, 12, 8, 2, 8)
  } else {
    r(p.navy, 12, 8, 3, 7)
    r(p.periwinkle, 12, 15, 3)
    r(p.shade, 12, 17, 3)
  }
  for (const a of [0, 21]) {
    r(n, a, 16, 3, 2)
    r(p.steel, a ? 22 : 0, 16, 2)
  }
  r(blink ? p.glow : p.coral, 16, 6, 2)
  r(blink ? p.glow : p.coral, 2, 6, 2)
  r(t > 4.28 && t < 4.96 ? p.redLight : p.brick, 1, 13, 2, 2)
  r(blink ? p.snow : p.glow, 21, 13, 2, 2)
  ctx.restore()
  for (const a of [5, 18]) {
    box(n, a - 2, 16, 5, 5)
    box(p.slate, a - 1, 17, 3, 3)
    r(p.shade, a, 18)
    const phase = driving ? Math.floor(t * 19) % 4 : 0
    r(p.frost, a + [0, 1, 0, -1][phase], 18 + [-1, 0, 1, 0][phase])
  }
  const u = (time * 0.78) % 1
  ctx.globalAlpha *= Math.sin(u * Math.PI) * 0.94
  box(p.snow, 0, 15 - u * 9, 2 + Math.round(u), 2 + Math.round(u))
  if (driving)
    for (let j = 0; j < 6; j++) {
      const f = (time * 3 + j / 6) % 1
      r(p.snow, 4 - f * 4, 19 - Math.sin(Math.PI * f) * 3 + (j % 2), 2)
      r(p.snow, 16 - f * 5, 21 - Math.sin(Math.PI * f) * 2, 2)
    }
  ctx.restore()
}

function clearSurface(level: Level, state: State, x: number, y: number) {
  const index = y * level.rows[0].length + x
  const cell = level.rows[y]?.[x]
  if (!cell || state.crate === index || state.twin === index) return false
  return (
    '.So*'.includes(cell) ||
    state.ice === index ||
    ('ABP'.includes(cell) && !!(state.bits & switchBit(cell))) ||
    (cell === 'D' && !!(state.bits & BITS.plate)) ||
    (cell === 'Q' && basinDepth(state.bits) === 0)
  )
}

// Keep the fox's small hop at enclosed stops after the win.
export function foxAside(level: Level, state: State) {
  if (!state.won || !level.next || state.fox === undefined || !level.mechanics?.fox) return
  const width = level.rows[0].length
  const x = state.fox % width,
    y = Math.floor(state.fox / width)
  const dx = x - state.x,
    dy = y - state.y
  if (Math.abs(dx) + Math.abs(dy) !== 1 || level.rows[y][x] !== '.') return
  const paths = [
    [-dy, dx],
    [dy, -dx],
    [-dx, -dy],
  ]
  if (paths.some(([a, b]) => clearSurface(level, state, state.x + a, state.y + b))) return
  return [
    [-dy, dx],
    [dy, -dx],
    [dx, dy],
  ].find(([a, b]) => level.rows[y + b]?.[x + a] === '.' && state.crate !== (y + b) * width + x + a)
}

export function busAnimation(ctx: Context) {
  const { box } = painter(ctx)
  const sprite = surface(tile)
  // Fade the assembled image once. Applying opacity to every pixel layer
  // separately would keep overlapping panes and wheels almost opaque.
  // Travel always follows the next board to the right. At a wall or the
  // rim the sprite disappears behind the tile edge instead of reversing.
  function vehicle(level: Level, state: State, origin: Pos, offset: number, time: number, t: number) {
    sprite.clearRect(0, 0, tile, tile)
    classic(sprite, tile / 2, tile / 2, time, t)
    if (offset) {
      const side = Math.sign(offset)
      const col = Math.floor((origin.x - rim) / tile) + side
      const row = Math.floor((origin.y - rim) / tile)
      const index = row * level.rows[0].length + col
      if (!clearSurface(level, state, col, row) || (state.fox === index && !foxAside(level, state))) {
        ctx.beginPath()
        ctx.rect(origin.x - tile / 2, origin.y - tile / 2, tile, tile)
        ctx.clip()
      }
    }
    ctx.drawImage(sprite.canvas, Math.round(origin.x + offset) - tile / 2, Math.round(origin.y) - tile / 2)
  }
  let phase: 'departure' | 'arrival' | undefined
  let start = 0
  return {
    begin(next: typeof phase, delay = 0) {
      phase = next
      start = performance.now() + delay
    },
    draw(level: Level, state: State, stop: Pos, clock: number, effects: boolean) {
      const elapsed = Math.max(0, performance.now() - start)
      // Map the field recording's landmarks to the short in-game transfer.
      const leaving = phase === 'departure',
        arriving = phase === 'arrival'
      const t = leaving
        ? 1.46 + 1.64 * clamp(elapsed / busTiming.depart)
        : arriving
          ? 3.79 + 3.14 * clamp(elapsed / busTiming.arrive)
          : 0
      const time = effects ? clock / 1000 : 0
      if (level.next && !level.room) {
        const q = clamp((t - 1.98) / 1.1)
        ctx.save()
        ctx.globalAlpha = leaving ? 1 - ease((q - 0.3) / 0.7) : 1
        box('#e89929', stop.x - 12, stop.y - 12, 24, 24, 3)
        box('#ffdd6a', stop.x - 11, stop.y - 11, 22, 22, 2)
        box('#fff4af', stop.x - 10, stop.y - 10, 20, 20, 2)
        const shift = leaving ? tile * q ** 1.33 : 0
        ctx.globalAlpha = leaving ? 1 - ease((q - 0.46) / 0.54) : 1
        vehicle(level, state, stop, shift, time, leaving ? t : 0)
        ctx.restore()
        const required = requiredItems(level)
        if ((required & state.bits) !== required) lock(ctx, stop.x, stop.y)
      }
      if (arriving) {
        const pos = { x: rim + (state.x + 0.5) * tile, y: rim + (state.y + 0.5) * tile }
        const entered = clamp((t - 3.79) / 0.93),
          away = clamp((t - 6.03) / 0.9)
        const travel = tile * (1 - entered) ** 1.45,
          exit = tile * away ** 1.25
        ctx.save()
        ctx.globalAlpha = ease(entered / 0.76) * (1 - ease((away - 0.34) / 0.66))
        vehicle(level, state, pos, exit - travel, time, t)
        ctx.restore()
      }
      return leaving || (arriving && t < 6.03)
    },
  }
}
