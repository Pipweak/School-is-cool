import type { Level, Move, Step } from '../contracts'
import { BITS } from '../core'
import { ink as p, painter, rim, tile } from './pixels'
import { bollardMs } from '../game/trialTiming'

type Point = [number, number]
const unit = (t: number) => Math.max(0, Math.min(1, t))
const smooth = (t: number) => t * t * (3 - 2 * t)

function control(c: CanvasRenderingContext2D, age: number, time: number, flip: boolean) {
  const { r, box, sprite } = painter(c)
  const z = age < 240 ? Math.round(2 * Math.sin((age / 240) * Math.PI)) : 0
  box(p.deep, -10, -8, 21, 20, 5)
  box(p.night, -11, -10, 22, 21, 5)
  box(p.steel, -10, -9, 20, 19, 4)
  box(p.sienna, -9, -9, 18, 18, 4)
  box(p.saffron, -9, -10 + z, 18, 18 - z, 4)
  box(p.gold, -9, -10 + z, 18, 15, 4)
  box(p.sun, -8, -9 + z, 16, 13, 3)
  r(p.glow, -5, -9 + z, 10)
  sprite(
    [
      '.nnnnn....n....',
      '.nn.nn...nnn...',
      '.nnnnn..nnnnn..',
      '.nn.nn....n....',
      '.nnnnn....n....',
      '.nn.nn.........',
      '.nnnnn..nnnnn..',
      'nnnnnnnnnnnnnn.',
    ],
    { n: p.night },
    -7,
    -6 + z,
  )
  for (const k of [-1, 1]) {
    r(p.night, 4 * k - 2, 6, 5, 2)
    r((k === 1) === flip ? p.jade : p.steel, 4 * k - 1, 6, 3)
  }
  if (time % 2600 < 330 || age < 250) r(p.snow, -4, -9 + z, 6)
}

function bollards(c: CanvasRenderingContext2D, openness: number) {
  const { r, box } = painter(c)
  for (const x of [-5, 5]) {
    const h = Math.round((1 - openness) * 14)
    box(p.indigo, x - 5, 2, 10, 7, 2)
    box(p.night, x - 5, 1, 10, 7, 2)
    box(p.steel, x - 4, 2, 8, 5, 2)
    r(p.frost, x - 3, 6, 6)
    box(p.navy, x - 3, 2, 6, 4)
    if (!h) {
      box(p.periwinkle, x - 3, 2, 6, 3)
      r(p.shade, x - 2, 2, 4)
      r(p.sun, x - 2, 4, 4)
      r(p.steel, x - 1, 3, 2)
    } else {
      box(p.night, x - 4, 3 - h, 8, h + 3, 2)
      for (let j = 0; j < h; j++) {
        const black = (j >= 4 && j < 7) || (j >= 11 && j < 13)
        r(black ? p.navy : p.saffron, x - 3, 4 - h + j, 6)
        r(black ? p.slate : p.gold, x - 3, 4 - h + j, 4)
        r(black ? p.steel : p.glow, x - 2, 4 - h + j)
      }
      box(p.night, x - 4, 1 - h, 8, 5)
      box(p.sun, x - 3, 2 - h, 6, 3)
      r(p.glow, x - 2, 2 - h, 4)
      if (h > 8) {
        r(p.frost, x - 4, 2 - h, 3, 2)
        r(p.snow, x - 3, 1 - h, 5, 2)
        r(p.foam, x - 2, -h, 3)
      }
    }
  }
}

function piece(
  c: CanvasRenderingContext2D,
  j: number,
  [x, y]: Point,
  flip: boolean,
  openness: number,
  age: number,
  t: number,
  duration: number,
) {
  const { r, box } = painter(c)
  c.save()
  c.translate(x, y)
  if (j === -1) control(c, age, t, flip)
  else {
    bollards(c, j ? openness : 1 - openness)
    box(p.navy, -5, 8, 10, 4)
    for (const dx of j ? [-3, 1] : [-1]) r(p.sun, dx, 9, 2, 2)
  }
  if (age < duration + 240) {
    const q = unit(age / (duration + 240))
    c.save()
    c.globalAlpha = 1 - q
    for (const m of [-1, 1])
      for (const n of [-1, 1]) {
        const k = 10 + Math.round(q * 4),
          a = m * k,
          b = n * k
        r(p.saffron, a, b, 2, 2)
        r(p.sun, a - (m > 0 ? 4 : 0), b, 5, 2)
        r(p.glow, a, b - (n > 0 ? 4 : 0), 2, 5)
      }
    if (j >= 0)
      for (let i = 0; i < 9; i++) {
        const h = unit((age - 40 - i * 7) / (duration + 120))
        if (h > 0 && h < 1)
          r(
            i % 3 ? p.foam : p.gold,
            (i % 2 ? 1 : -1) * (6 + h * (5 + (i % 4))),
            6 - 12 * Math.sin(Math.PI * h) - (i % 5),
            1 + (i % 2),
            2,
          )
      }
    c.restore()
  }
  c.restore()
}
function signal(c: CanvasRenderingContext2D, from: Point, to: Point, age: number, duration: number) {
  const { r } = painter(c)
  const [x, y] = from,
    [a, b] = to
  const n = Math.hypot(a - x, b - y)
  if (age > duration + 210) return
  c.save()
  c.globalAlpha = 0.82 * (1 - unit((age - 140) / (duration + 70)))
  const end = unit(age / Math.min(duration * 0.62, 200)) * n
  for (let i = 13; i < Math.min(end, n - 12); i += 5) {
    const X = x + ((a - x) * i) / n,
      Y = y + ((b - y) * i) / n
    r(p.sienna, X, Y + 1, 3, 2)
    r(p.sun, X, Y, 3, 2)
  }
  c.restore()
}

export function bollardScene(ctx: CanvasRenderingContext2D, level: Level) {
  const map = level.rows.join('')
  const width = level.rows[0].length
  function point(symbol: string): Point {
    const cell = map.indexOf(symbol)
    return [rim + tile * ((cell % width) + 0.5), rim + tile * (Math.floor(cell / width) + 0.5)]
  }
  const button = point('d'),
    lanes = [point('J'), point('H')]
  let start = -Infinity,
    duration = 460,
    from = 0
  function position(clock: number, diverted: boolean) {
    const progress = smooth(unit((clock - start - 24) / (duration - 24)))
    return from + (Number(diverted) - from) * progress
  }
  return {
    step(move: Move, step: Step, clock: number) {
      if (step.tile === 'd') {
        // Reverse from the current height if Mika comes straight back.
        from = position(clock, !(step.bits & BITS.diverted))
        duration = bollardMs(move)
        start = clock
      } else if (step.tile === 'H' || step.tile === 'J') {
        // A fast slide or a late frame may already have reached the open lane.
        start = Math.min(start, clock - duration)
      }
    },
    draw(bits: number, clock: number) {
      const age = clock - start,
        flip = !!(bits & BITS.diverted)
      const openness = position(clock, flip)
      for (const lane of lanes) signal(ctx, button, lane, age, duration)
      piece(ctx, -1, button, flip, openness, age, clock, duration)
      lanes.forEach((lane, j) => piece(ctx, j, lane, flip, openness, age, clock, duration))
    },
  }
}
