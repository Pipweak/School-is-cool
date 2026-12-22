import type { Biome } from '../contracts'
import { house, pine } from './landscape'
import { portrait } from './mika'
import { schoolhouse } from './tiles'
import { raft } from './terrain'
import { ink as p, painter, surface } from './pixels'

export type Stop = Biome | 'school' | 'twoBuses'
const skies = {
  village: p.seam,
  forest: p.jade,
  river: p.ice,
  city: p.frost,
  school: p.frost,
  twoBuses: p.ice,
}
const sprites = new Map<string, string>()

// Cache at native resolution. The map and HUD resize without creating new game canvases.
export function medallion(place: Stop, active: boolean, blink = false, duo = false) {
  const key = place + (active ? (blink ? 'blink' : 'active') + (duo ? 'duo' : '') : '')
  const cached = sprites.get(key)
  if (cached) return cached
  const ctx = surface(56, 56)
  const { r, box } = painter(ctx)
  const x = 28,
    y = 26,
    s = active ? 25 : 22
  box('#17244655', x - s, y - s + 3, s * 2, s * 2 + 2, 6)
  box(p.night, x - s, y - s, s * 2, s * 2 + 2, 6)
  box(active ? p.saffron : p.slate, x - s + 1, y - s + 1, s * 2 - 2, s * 2, 5)
  box(active ? p.sun : p.shade, x - s + 1, y - s + 1, s * 2 - 2, s * 2 - 3, 5)
  box(active ? p.wine : p.navy, x - s + 3, y - s + 3, s * 2 - 6, s * 2 - 6, 4)
  box(active ? p.glow : p.snow, x - s + 4, y - s + 4, s * 2 - 8, s * 2 - 8, 3)
  box(skies[place], x - s + 5, y - s + 5, s * 2 - 10, s * 2 - 10, 3)
  r(p.pearl, 14, 14, 7)
  r(p.pearl, 34, 17, 6)
  const w = active ? 40 : 34
  const shore = !active ? 32 : place === 'river' ? 24 : place === 'city' ? 35 : 32
  for (let j = 0; j < w; j++) {
    const h = 2 + Math.round(1.7 * Math.cos(j * 0.38) + Math.cos(j * 0.63))
    r(p.shade, x - w / 2 + j, shore - h, 1, h + 4)
    r(p.snow, x - w / 2 + j, shore - h, 1, 2)
  }
  box(p.pearl, x - w / 2, shore, w, active ? 45 - shore : 11, 3)
  switch (place) {
    case 'twoBuses':
      pine(ctx, 19, 35, true)
      raft(ctx, 34, 34, true)
      for (const [dx, dy, w, h] of [
        [-4, 0, 9, 2],
        [3, 2, 2, 4],
        [0, 5, 4, 2],
        [0, 7, 2, 2],
        [0, 11, 2, 2],
      ])
        r(p.night, x + dx, 12 + dy, w, h)
      break
    case 'village': {
      const cx = active ? 24 : x,
        cy = active ? 30 : 38
      house(ctx, cx, cy, 0)
      box('#fffefaab', cx - 9, cy - 19, 3, 2)
      box('#fffefacc', cx - 8, cy - 22, 4, 2)
      box('#fffefa7f', cx - 5, cy - 25, 5, 2)
      if (active) {
        pine(ctx, 40, 30, true)
        portrait(ctx, x, 33, false, blink)
      }
      break
    }
    case 'forest':
      if (active) {
        pine(ctx, 17, 34)
        pine(ctx, 39, 34)
        portrait(ctx, x, 30, false, blink)
      } else {
        pine(ctx, 19, 37, true)
        pine(ctx, 36, 36, true)
        pine(ctx, x, 39)
      }
      break
    case 'river': {
      const width = active ? 40 : 30,
        top = active ? 24 : 30,
        height = active ? 22 : 12
      for (let j = 0; j < height; j++) {
        const inset = Math.max(0, j - height + 3)
        r(j === 0 ? p.glint : j < 3 ? p.water : '#176ba7', x - width / 2 + inset, top + j, width - inset * 2)
      }
      for (let j = 0; j < 10; j++)
        r(
          j % 2 ? p.aqua : p.ice,
          x - width / 2 + 2 + ((j * 7) % (width - 7)),
          top + 1 + ((j * 5) % (height - 2)),
          j % 2 ? 4 : 2,
        )
      if (!active) raft(ctx, x, 29, true)
      else {
        r(p.wine, 36, 18, 2, 22)
        r(p.snow, 36, 17, 1, 18)
        for (let i = 0; i < 6; i++) {
          const n = 9 - Math.abs(i - 2) * 2
          r(p.wine, 37, 18 + i, n)
          if (i > 0 && i < 5) r(i === 2 ? p.redLight : p.coral, 37, 18 + i, n - 1)
        }
        box(p.night, 15, 33, 25, 10, 2)
        for (const top of [34, 38]) {
          r(p.cedar, 16, top, 23, 3)
          r(p.peach, 16, top, 23)
        }
        for (const left of [17, 35]) {
          r(p.sienna, left, 33, 3, 10)
          r(p.sun, left + 1, 34, 1, 8)
        }
        r(p.foam, 14, 43, 7)
        r(p.foam, 33, 43, 6)
        portrait(ctx, 26, 25, false, blink)
      }
      break
    }
    case 'city': {
      const base = active ? 34 : 38
      for (const [left, h, c] of [
        [15, 20, p.indigo],
        [24, 26, p.slate],
        [31, 17, p.pine],
      ] as const) {
        r(p.night, left, base - h, 11, h)
        r(c, left + 1, base - h + 1, 9, h - 2)
        r(p.pearl, left, base - h + 1, 11, 2)
        r(p.snow, left + 1, base - h, 9)
        for (let row = 4; row < h - 2; row += 5)
          for (let k = 2; k < 9; k += 3) r((row + k) % 3 ? p.glow : p.seam, left + k, base - h + row, 2, 3)
      }
      r(p.night, 20, base - 9, 13, 10)
      r(p.oak, 21, base - 8, 11, 8)
      r(p.pearl, 20, base - 9, 13, 2)
      for (let k = 0; k < 3; k++) r(p.sun, 22 + 3 * k, base - 5, 2, 3)
      if (active && duo) {
        portrait(ctx, 37, 33, true, blink)
        portrait(ctx, 19, 33, false, blink)
      } else if (active) portrait(ctx, x, 33, false, blink)
      break
    }
    case 'school':
      schoolhouse(ctx, x, 29)
      r(p.night, 36, 3, 3, 15)
      r(p.pearl, 37, 4, 1, 13)
      r(p.night, 38, 3, 12, 10)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 4; k++) r((j + k) % 2 ? p.snow : p.night, 38 + k * 3, 4 + j * 3, 3, 3)
  }
  const url = ctx.canvas.toDataURL()
  sprites.set(key, url)
  return url
}
