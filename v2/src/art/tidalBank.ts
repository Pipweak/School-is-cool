import type { Level } from '../contracts'
import { tidePhase } from '../core'
import { tidalContour } from './ferry'
import { ink, painter, rim, surface, tile } from './pixels'

const TAU = Math.PI * 2
const ramp = (n: number) => Math.max(0, Math.min(1, n))
const smooth = (n: number) => ramp(n) ** 2 * (3 - 2 * ramp(n))

const warning = [
  '......nn......',
  '.....nwwn.....',
  '.....nwyn.....',
  '....nwnnyn....',
  '....nwnnyn....',
  '...nwynnygn...',
  '...nwynnygn...',
  '..nwyyyyyygn..',
  '..nwyynnyygn..',
  '.nwyyynnyyygn.',
  '.nyyyyyyyyyyn.',
  'nggggggggggggn',
  '.nnnnnnnnnnnn.',
]

export function tideSign(ctx: CanvasRenderingContext2D, x: number, y: number, refused: boolean) {
  const { r, sprite } = painter(ctx)
  // Leave room for Mika's hat on the tile directly below the warning.
  sprite(warning, { n: ink.night, w: ink.glow, y: ink.sun, g: ink.saffron }, x - 7, y - 10)
  const color = refused ? ink.coral : ink.saffron
  const size = refused ? 6 : 4
  const stroke = refused ? 2 : 1
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      r(color, x + (dx < 0 ? -11 : 11 - size), y + (dy < 0 ? -11 : 11 - stroke), size, stroke)
      r(color, x + (dx < 0 ? -11 : 11 - stroke), y + (dy < 0 ? -11 : 11 - size), stroke, size)
    }
  }
}

// V6: one continuous edge across the exposed tiles. The permanent channel
// remains open for the raft; its highlights are drawn by riverChannel.
export function tidalBank(river: Level) {
  const bank = river.tidalBank!
  const east = river.rows[bank.y].indexOf('~') < bank.x
  const contour = tidalContour(river, east)
  const span = bank.width * tile
  const height = bank.height * tile
  const glints = Math.round((14 * bank.width * bank.height) / 6)
  function local(p: CanvasRenderingContext2D) {
    p.save()
    p.translate(rim + bank.x * tile + (east ? span : 0), rim + bank.y * tile)
    if (east) p.scale(-1, 1)
  }
  const rims = new Int16Array(height)
  const ice = surface(span, height)
  const paint = painter(ice)
  for (let y = 0; y < height; y += tile)
    for (let x = 0; x < span; x += tile) {
      const i = (x + y) / tile
      paint.r(i % 2 ? '#9ceadf' : '#90e5d8', x, y, tile, tile)
      for (const [inset, color] of [
        [0, '#b7f6eb'],
        [tile - 1, '#6dc4c6'],
      ] as const) {
        paint.r(color, x + inset, y, 1, tile)
        paint.r(color, x, y + inset, tile)
      }
      const a = [4, 8, 12][i % 3],
        b = [9, 17, 12][i % 3]
      for (let j = 0; j < 5; j++) {
        if (j < 4) paint.r('#d6fff6', x + a + j, y + b - j, 2)
        paint.r('#d6fff6', x + a + j + 3, y + b - j, 2)
      }
      paint.r('#70d0c6', x + 3, y + 19, 2)
      paint.r('#bcf9ed', x + 5, y + 20, 2)
      paint.r('#d7fff4', x + 18, y + 4, 2)
    }
  return (p: CanvasRenderingContext2D, bits: number, ms: number, progress: number) => {
    const { r } = painter(p)
    const clock = ms / 1000
    const turn = tidePhase(bits)
    const incoming = turn < 3
    const stage = turn % 3
    const level = stage === 2 ? 2 : stage + smooth(progress)
    const transition = stage === 2 ? smooth(progress) : 0
    const adv = 0.014 * ramp(level) + 0.061 * ramp(level - 1)
    const m = (1 - adv) * (1 - transition)
    const early = ramp(level - 1),
      keep = 1 - smooth(transition * 4)
    const warn = incoming ? keep * 0.36 * early : 0
    const phase = clock * 0.38
    local(p)
    p.drawImage(ice.canvas, 0, 0)
    for (let y = 0; y < height; y++) {
      const a = incoming ? edge(y, height, m, phase, span) : ebbRim(y, clock, level, transition)
      rims[y] = a
      r('#207cbd', a, y, span + 8 - a)
      const inset = 7 + Math.round(Math.sin((bank.y * tile + y) / 13) * 3)
      r('#196aab', a + inset, y, Math.max(0, span + 8 - a - inset))
    }
    p.restore()
    contour(p, rims)
    local(p)
    p.beginPath()
    p.rect(0, 0, span + tile * 1.5, height)
    p.clip()
    for (let y = 4; y < height - 1; y++) {
      const a = rims[y] + 2
      wave(a, y, phase, warn)
      if (transition > 0 && transition < 1 && y % 4 === 0) {
        const surge = Math.sin(transition * Math.PI)
        const dx = (2 + (y % 7)) * surge
        p.globalAlpha = surge
        r('#e1fcff', a + dx, y - 3 * surge, 2, 2)
        r('#9ee7fb', a + dx * 2, y, 3)
        p.globalAlpha = 1
      }
      if (level > 0 && keep > 0) {
        p.globalAlpha = keep * (0.18 * ramp(level) + 0.32 * early)
        r('#b3f7ff', a + 1, y)
        p.globalAlpha = 1
      }
      if (!incoming && early > 0 && keep > 0) ebbFoam(a, y, clock, early * keep)
    }
    for (let i = 0; i < glints; i++) {
      const v = (i * 0.618 + clock * 0.42) % 1
      const x = 5 + ((i * 37) % (span - 9)),
        y = Math.round(5 + ((i * 29) % (height - 10)) + (v - 0.5) * 8)
      if (x <= rims[y] + 6) continue
      const w = Math.round((3 + (i % 5)) * Math.sin(v * Math.PI))
      if (w) r(i % 3 ? '#4397c6' : '#69c5df', x - (w >> 1), y, w)
      if (i % 4 === 0 && v > 0.36 && v < 0.64) r('#adf2fc', x, y, 2)
    }
    if (level && keep) {
      front(clock - 0.96, level, incoming, keep * 0.38, 0.51)
      front(clock - 0.49, level, incoming, keep * 0.64, 0.76)
      front(clock, level, incoming, keep, 1)
    }
    p.restore()
    function arc(y: number, h: number) {
      const f = Math.abs((2 * y) / (h - 1) - 1)
      return Math.round(4 * (1 - Math.sqrt(1 - f * f)))
    }
    function edge(y: number, h: number, m: number, t: number, w: number) {
      const ripple = Math.round((Math.sin(y * 0.39 + t * TAU) + 0.53 * Math.cos(y * 0.7 - t * TAU)) * 0.75)
      const bowl = arc(y, h)
      return Math.round(m * w - m ** 2 * (1 + bowl) + ripple * 3.5 * m * (1 - m))
    }
    function wave(x: number, y: number, t: number, extra: number) {
      const crest = Math.sin(y * 0.46 + t * TAU)
      if (extra > 0.25) {
        const v = Math.round(2.5 * extra)
        if (crest > -0.5) {
          r('#efffff', x - 2 - v, y)
          r('#b2f8ff', x - 1 - v, y)
        }
        if (crest > 0.2) r('#d2ffff', x + 2, y)
        if (Math.cos(y * 0.4 - TAU * t) > 0.1) r('#a6effc', x + 3 + Math.round(Math.sin(y * 0.47)), y)
      }
    }
    function ebbRim(y: number, clock: number, level: number, transition: number) {
      const first = ramp(level),
        second = ramp(level - 1)
      const swell = Math.sin(0.227 * y + clock * 2.6) + 0.37 * Math.sin(0.415 * y - clock * 1.87)
      const chop = Math.sin(0.54 * y + clock * 3.55)
      const shift = first * (2.3 + 0.69 * swell) + second * (3.25 + 0.73 * swell + 0.55 * chop)
      const bow = arc(y, height)
      const ripples = Math.sin(0.39 * y + clock * 2.4) + 0.53 * Math.cos(0.7 * y - clock * 2.4)
      return Math.round(
        shift * (1 - transition) +
          transition * (span - 1 - bow) +
          ripples * 3 * transition * (1 - transition),
      )
    }
    function ebbFoam(x: number, y: number, clock: number, amount: number) {
      const arc1 = Math.sin(0.33 * y + clock * 3.05)
      const arc2 = Math.cos(0.52 * y - clock * 2.37)
      const foam = smooth(0.4 + arc1 * 0.6 + arc2 * 0.24)
      p.globalAlpha = amount * (0.48 + 0.52 * foam)
      r('#edffff', x + 1, y)
      p.globalAlpha = amount * foam
      r('#bdf5ff', x + 2, y)
      if (arc1 > 0.1) {
        p.globalAlpha = amount * 0.8 * foam
        r('#80d6f2', x + 3 + Math.round(arc1), y)
      }
      p.globalAlpha = 1
    }

    function front(clock: number, level: number, incoming: boolean, fade: number, scale: number) {
      const force = ramp(level - 1),
        sign = incoming ? -1 : 1
      const phase = (((clock / 2.8 + 0.24) % 1) + 1) % 1
      const strength =
        (scale < 1 ? smooth((clock + 0.672) / 0.24) : 1) *
        ramp(level) *
        fade *
        smooth(phase / 0.16) *
        smooth((1 - phase) / 0.19)
      const middle = (height - 1) / 2 + Math.sin(clock * 1.3) * 0.8
      const radius = height * (0.3 + force * 0.14) * scale
      // Incoming waves travel in the channel. Outgoing waves travel over the
      // bank itself, so the crest and both echoes must fit its actual depth.
      const reach = incoming ? 30 : Math.round((span * 34) / (2 * tile))
      const phaseX = incoming ? 1 - phase : phase
      const offset = 4 + phaseX * reach
      const axis = (incoming ? span - 1 - 4 * force : 0) + offset
      const width = (3.4 + force * 2.1) * scale * (bank.width === 1 && !incoming ? 0.65 : 1)
      for (let y = 0; y < height; y++) {
        const v = (y - middle) / radius
        if (Math.abs(v) >= 1) continue
        const end = smooth((1 - Math.abs(v)) / 0.31)
        const strengthHere = strength * end
        const curve =
          width * (0.48 - v * v) +
          scale * (1.1 * Math.sin(5 * v + clock * 1.55) + 0.48 * Math.sin(9 * v - clock * 1.8))
        const x = Math.round(axis + sign * curve)
        const froth = 0.5 + 0.29 * Math.sin(y * 0.59 + clock * 3) + 0.21 * Math.sin(y * 0.91 - clock * 1.4)
        function pigment(dx: number, color: string, alpha: number) {
          const col = x + sign * dx
          if (col <= rims[y] + 2 || col > (incoming ? span + 35 : span - 1)) return
          p.globalAlpha = strengthHere * alpha
          r(color, col, y)
        }
        if (scale < 1) {
          pigment(0, '#c6faff', 0.74 + 0.25 * force)
          pigment(-1, '#77daf4', scale * (0.36 + 0.34 * force))
          if (scale > 0.6) pigment(-2, '#54b6e6', 0.23)
          continue
        }
        pigment(1, '#0f508f', 0.33 + 0.38 * force)
        pigment(0, '#a5f2ff', 0.64 + 0.32 * force)
        pigment(-1, '#68c5ea', 0.36 + 0.39 * force)
        pigment(-2, '#55acd6', 0.24 + 0.18 * force)
        pigment(-3, '#47aada', 0.14 + 0.14 * force)
        if (force > 0) {
          pigment(0, '#eeffff', force * (0.33 + froth * 0.65))
          if (froth > 0.43) pigment(-1, '#dbfbff', force * froth)
          if (froth > 0.73) pigment(-2, '#b6e7ff', force * 0.59)
          if (froth > 0.6) pigment(-4, '#81d8f9', force * 0.44)
        }
      }
      p.globalAlpha = 1
    }
  }
}
