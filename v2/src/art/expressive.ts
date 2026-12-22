import type { Dir, Level, Pos, Step } from '../contracts'
import { BITS, switchBit } from '../core'
import { painter, ink as p, rim, tile } from './pixels'
import { crate as drawCrate, terrain } from './terrain'
import { mechanism } from './tiles'

const pixel = (n: number) => rim + (n + 0.5) * tile
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const delta = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

// All times originate at a physical contact on the current slide. They never
// delay the next move or change the bits used by the puzzle.
export function expressiveScene(ctx: CanvasRenderingContext2D, level: Level, underlay?: HTMLCanvasElement) {
  const { r, box } = painter(ctx)
  const size = level.rows.length * tile + 2 * rim
  const contacts = new Map<number, Step & { start: number }>()
  const gates: (Pos & { symbol: string })[] = []
  let bounce = -Infinity
  let landing = -Infinity
  let now = 0
  const flag = !level.next && !level.room
  const goal = level.rows.join('').indexOf('G')
  const school = { x: pixel(goal % level.rows.length), y: pixel(Math.floor(goal / level.rows.length)) }
  if (underlay)
    level.rows.forEach((row, y) =>
      [...row].forEach((symbol, x) => {
        if ('AB|'.includes(symbol)) gates.push({ x, y, symbol })
      }),
    )

  function star(x: number, y: number, strength: number, color: string) {
    if (strength < 0.15) return
    const radius = Math.ceil(strength * 1.8)
    r(color, x - radius, y, 2 * radius + 1)
    r(color, x, y - radius, 1, 2 * radius + 1)
    r(p.snow, x, y)
  }

  function powder(x: number, y: number, age: number, count = 14) {
    for (let i = 0; i < count; i++) {
      const t = (age - ((i * 11) % 7) * 9) / (270 + (i % 5) * 39)
      if (t < 0 || t >= 1) continue
      const sx = x + (i % 2 ? 1 : -1) * (4 + t * (6 + ((i * 13) % 12)))
      const sy = y - t * (1 - t) * (20 + ((i * 17) % 38))
      const z = t < 0.55 && i % 3 ? 2 : 1
      r(p.seam, sx, sy + 1, z, z)
      r(p.snow, sx, sy, z, z)
    }
  }

  function scenery() {
    if (level.room) return
    if (level.biome === 'forest') {
      const cycle = Math.floor(now / 4700)
      for (let i = 0; i < 10; i++) {
        const u = ((now % 4700) - 2000 - i * 32) / (610 + 66 * (i % 3))
        if (u <= 0 || u >= 1) continue
        const x = (cycle % 2 ? 8 : size - 10) + Math.sin(u * 4 + i) * 3
        const y = 29 + ((cycle * 30) % (size - 71)) + (i % 3) + 18 * u * u
        r(p.frost, x, y + 1, 2)
        r(p.snow, x, y, 2)
      }
    } else if (level.biome === 'village') {
      // Only a few pixels separate the chimney pots from the top of the frame.
      ctx.save()
      for (const dx of [-30, 30])
        for (let i = 0; i < 3; i++) {
          const u = ((now + i * 840 + (dx > 0 ? 340 : 0)) % 2520) / 2520
          ctx.globalAlpha = Math.sin(Math.PI * u) * 0.6
          box(p.snow, size / 2 + dx - 7 + u * 12, 1 + Math.sin(5 * u), 3 + Math.round(3 * u), 3)
        }
      ctx.restore()
    }
    if (flag && goal >= 0) {
      const { x, y } = school
      const wave = Math.round(Math.sin(now * 0.006))
      r(p.brick, x + 2, y - 13, 4, 3)
      r(p.coral, x + 5, y - 13 + wave, 3, 3)
      r(p.redLight, x + 8, y - 13 + wave, 1, 2)
    }
  }

  function animate(step: Step, age: number) {
    const { tile: symbol, bits } = step
    const x = pixel(step.x),
      y = pixel(step.y)
    if (symbol === '*') {
      powder(x, y + 9, age)
      powder(x - 1, y + 9, age - 105, 9)
    } else if (symbol === 'o') {
      powder(x, y + 8, age, 9)
      for (const side of [-1, 1]) star(x + side * 10, y - 7, Math.sin(Math.PI * clamp(age / 325)), p.violet)
    } else if (symbol === 'G') {
      if (flag) {
        for (const dx of [-5, 3]) r(p.glow, x + dx, y + 1, 3, 2)
        for (let i = 0; i < 5; i++)
          star(
            x + (i % 2 ? 1 : -1) * (8 + i),
            y - 12 + i * 3,
            Math.sin(Math.PI * clamp((age - i * 70) / 390)),
            p.sun,
          )
      }
    } else if (underlay && age < 370) {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.rect(-12, -12, 24, 24)
      ctx.clip()
      ctx.drawImage(underlay, x - 12, y - 12, 24, 24, -12, -12, 24, 24)
      if (symbol === 'h') {
        const squash = ease(age / 70) - 1.4 * ease((age - 70) / 90) + 0.4 * ease((age - 160) / 165)
        ctx.translate(0, 4 * squash)
        ctx.scale(1 + 0.15 * squash, 1 - 0.4 * squash)
        terrain(ctx, 0, 0, symbol, bits)
      } else if (symbol === '|') {
        const spin = ease(age / 250) + 0.07 * Math.sin(Math.PI * clamp((age - 215) / 155))
        ctx.rotate((spin * Math.PI) / 2)
        terrain(ctx, 0, 0, symbol, bits ^ BITS.horizontal)
      } else {
        const depressed = !!(bits & switchBit(symbol.toLowerCase()))
        const t = ease(age / 225)
        if (symbol === 'a' || symbol === 'b') {
          const press = Math.sin(t * Math.PI)
          ctx.translate(0, 2 * press)
          ctx.scale(1, 1 - 0.2 * press)
          mechanism(ctx, 0, 0, symbol, bits)
        } else {
          const opening = depressed ? t : 1 - t
          if (opening > 0.6) mechanism(ctx, 0, 0, symbol, 3)
          if (opening < 1) mechanism(ctx, 0, Math.round(22 * opening), symbol, 0)
        }
      }
      ctx.restore()
      for (const side of [-1, 1])
        star(x + side * 10, y - 6, Math.sin(Math.PI * clamp((age - 80) / 290)), p.glow)
    }
  }

  return {
    step(step: Step, clock: number) {
      if (!'*oGh|ab'.includes(step.tile)) return
      if (step.tile === 'h') bounce = clock
      if (step.tile === '*') landing = clock
      const record = (s: Step) => contacts.set(s.y * level.rows.length + s.x, { ...s, start: clock })
      record(step)
      for (const gate of gates)
        if (gate.symbol === step.tile.toUpperCase())
          record({ x: gate.x, y: gate.y, tile: gate.symbol, bits: step.bits })
    },
    draw(clock: number) {
      now = clock
      scenery()
      for (const [index, step] of contacts) {
        const age = now - step.start
        if (age > 680) contacts.delete(index)
        else animate(step, age)
      }
    },
    crate(x: number, y: number, pressed: boolean, progress: number) {
      if (progress <= 0 || progress >= 1) return drawCrate(ctx, x, y, pressed)
      // The initial shove tips the box, then it runs flat on the ice.
      const tilt = progress < 0.45 ? Math.sin((Math.PI * progress) / 0.45) : 0
      ctx.save()
      ctx.translate(Math.round(x), Math.round(y))
      ctx.rotate(0.08 * tilt)
      drawCrate(ctx, 0, 0, pressed)
      ctx.restore()
      powder(x, y + 10, progress * 330, 7)
    },
    recoil(x: number, y: number, dir: Dir, elapsed: number) {
      if (elapsed > 190) return 0
      const [dx, dy] = delta[dir]
      const col = Math.round((x - pixel(0)) / tile) + dx
      const row = Math.round((y - pixel(0)) / tile) + dy
      const obstacle = level.rows[row]?.[col]
      if (obstacle && obstacle !== '#') return 0
      return Math.round(3 * Math.sin((elapsed * Math.PI) / 190))
    },
    height(clock: number, twin: boolean, action: string, elapsed: number) {
      if (action === 'win')
        return -Math.round(3 * Math.sin(Math.PI * clamp((elapsed - (twin ? 90 : 0)) / 540)))
      if (clock - bounce >= 275 && clock - landing >= 185) return 0
      const lift = Math.sin(Math.PI * clamp((clock - bounce - 45) / 230))
      const sink = Math.sin(Math.PI * clamp((clock - landing) / 185))
      return Math.round(2 * sink - 6 * lift)
    },
    skater(
      clock: number,
      x: number,
      y: number,
      twin: boolean,
      moving: boolean,
      action: string,
      elapsed: number,
      wave: number,
    ) {
      const side = twin ? -1 : 1
      if (moving) return
      if (action === 'win') {
        const t = clamp((elapsed - (twin ? 135 : 60)) / 890)
        if (t <= 0 || t >= 1) return
        for (let i = 0; i < 13; i++) {
          const dx = Math.cos(i * 2.4) * (14 + i) * t
          const dy = t * (t * 65 - 68) + (i % 6)
          r([p.coral, p.gold, p.mint][i % 3], x + dx, y + dy - 4, 1, 2)
        }
      } else if (wave >= 0 && wave < 580) {
        star(x - side * 10, y - 11, Math.sin((Math.PI * wave) / 580), p.sun)
      } else if (!level.room && (action === 'idle' || (action === 'stop' && elapsed > 230))) {
        const t = ((clock + (twin ? 1220 : 0)) % 2950) / 1150
        if (t >= 1) return
        ctx.save()
        ctx.globalAlpha *= Math.sin(Math.PI * t) * 0.76
        for (let i = 0; i < 4; i++) {
          const width = Math.round(1 + t * 2)
          r(p.snow, x + side * (6 + t * 8 + i), y - 3 - t * 8 + Math.sin(i + 3 * t), width, width)
        }
        ctx.restore()
      }
    },
  }
}
