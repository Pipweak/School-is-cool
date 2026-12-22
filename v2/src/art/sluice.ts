import type { Level } from '../contracts'
import { BITS } from '../core'
import { painter, rim, tile } from './pixels'

const waterColor = (depth: number) => (depth < 6 ? '#1d75b0' : depth < 16 ? '#196aab' : '#175390')
const navy = '#13213f'
function ease(value: number) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

export function drawSluice(
  ctx: CanvasRenderingContext2D,
  gate: NonNullable<Level['sluice']>,
  bits: number,
  clock: number,
  elapsed: number,
  contour?: (ctx: CanvasRenderingContext2D, joined: boolean) => void,
) {
  const { r, box: block } = painter(ctx)
  // Work in local coordinates with the permanent channel on the left.
  const span = (gate.width + 0.5) * tile
  const near = (gate.riverOnRight ? gate.rightHeight : gate.leftHeight) * tile
  const far = (gate.riverOnRight ? gate.leftHeight : gate.rightHeight) * tile
  const height = Math.max(near, far)
  const inlandX = gate.x + (gate.riverOnRight ? -1 : 1) * (gate.width + 1)
  const inlandIce = inlandX >= 0 && rim + (inlandX + 1) * tile <= ctx.canvas.width - rim
  const nearFull = !!(bits & BITS.water) !== gate.riverOnRight
  const t = elapsed / 920
  const down = ease(t / 0.23) - ease((t - 0.77) / 0.23)
  const flow = ease((t - 0.23) / 0.54)
  const offset = Math.round(span * (nearFull ? 1 - flow : flow))
  function local() {
    ctx.save()
    ctx.translate(rim + (gate.x + 0.5) * tile, rim + (gate.y + 1) * tile)
    if (gate.riverOnRight) ctx.scale(-1, 1)
  }
  function clip() {
    // Clip the moving water and glints to the actual footprint. The shorter
    // arm can have an exit, a floe or a normal glide directly below it.
    ctx.save()
    ctx.beginPath()
    ctx.rect(-span - 8, 0, span + 8, near)
    ctx.rect(0, 0, span, far)
    ctx.clip()
  }
  local()
  clip()
  // Exposed ice keeps the same grid as the rest of the board.
  for (let j = 0; j * tile < height; j++)
    for (let i = -gate.width; i <= gate.width; i++) {
      const x = i * tile - 12,
        y = j * tile
      r('#8fcac7', x, y, tile, tile)
      r((i + j) % 2 ? '#a4e3d8' : '#b3e9df', x + 1, y + 1, 23, 23)
      r('#d9fff3', x + 1, y + 1, 22)
      for (let k = 0; k < 5; k++) r('#e0fff5', x + 5 + k, y + 15 - k, 2)
    }
  const from = offset - span

  const seconds = clock / 1000
  const surge = Math.sin(flow * Math.PI)
  const direction = nearFull ? -1 : 1
  // Mirror the incoming tide along the exposed edge of the left arm.
  const phase = seconds * 0.38 * Math.PI * 2
  for (let y = 0; y < height; y++) {
    const swell = Math.sin(y * 0.33 + seconds * 3.05)
    const chop = Math.cos(y * 0.52 - seconds * 2.37)
    const arc = Math.sin((Math.PI * y) / (height - 1))
    const displacement = Math.round(surge * arc * (direction * 3 + swell + chop))
    const start = Math.max(-span, from + displacement)
    const end = Math.min(span, offset + displacement)
    const depth = Math.min(y, near - 1 - y)
    paintRow(start, Math.min(0, end), y, depth)
    paintRow(Math.max(0, start), end, y, Math.min(y, far - 1 - y))
    if (start > -span && y < near) {
      const gap = start + span
      const wave = Math.sin(y * 0.39 + phase) + 0.53 * Math.cos(y * 0.7 - phase)
      const blend = ease(depth / 7)
      const reach = Math.min(gap, Math.round((2 + wave) * blend))
      const edge = -span + reach
      r('#3592c6', -span - 2, y, reach + 2)
      r('#82d1ed', edge - 2, y, 2)
      const crest = Math.sin(y * 0.46 + phase)
      ctx.globalAlpha = blend
      if (crest > -0.5 && reach + 1 < gap) {
        r('#b2f8ff', edge, y)
        r('#efffff', edge + 1, y)
      }
      if (crest > 0.2 && reach + 2 < gap) r('#d2ffff', edge + 2, y)
      if (Math.cos(y * 0.4 - phase) > 0.1) r('#a6effc', edge - 4 - Math.round(swell), y)
      ctx.globalAlpha = 1
    }

    // Cap only the inland end. The other end must blend into the current.
    if (inlandIce && end === span && y < far) {
      const lip = Math.round(2 + Math.sin(y * 0.38) + 0.5 * chop)
      r('#82d1ed', span - lip - 1, y)
      r('#e4faff', span - lip, y, lip)
    }
    if (surge > 0 && y >= 4 && y < height - 4) {
      ripple(start, y, 1, surge, swell, chop)
      ripple(end - 1, y, -1, surge, -chop, swell)
    }
  }
  function paintRow(start: number, end: number, y: number, depth: number) {
    if (depth < 0 || end <= start) return
    r(waterColor(depth), start, y, end - start)
    if (depth >= 4 || (contour && start === -span && offset === 0)) return
    for (let x = start; x < end; x++) {
      const lip = Math.round(Math.sin(x * 0.23) + 0.65 * Math.cos(x * 0.57))
      if (depth <= 1 + lip) r('#e4faff', x, y)
      else if (depth === 2 + lip) r('#6fc7e4', x, y)
    }
  }
  function ripple(x: number, y: number, sign: number, strength: number, a: number, b: number) {
    const foam = ease(0.42 + a * 0.56 + b * 0.28)
    ctx.globalAlpha = strength * (0.28 + 0.72 * foam)
    r('#9ee7fb', x, y)
    ctx.globalAlpha = strength * foam
    r('#e0fcff', x + sign, y)
    if (a > 0) {
      ctx.globalAlpha *= 0.7
      r('#88d9f4', x + sign * (3 + Math.round(b)), y)
      if (b > 0) r('#59bde9', x + sign * 6, y)
    }
    ctx.globalAlpha = 1
  }
  ctx.restore()
  ctx.restore()
  contour?.(ctx, offset === 0)
  // Glints sit on top of the joined current.
  local()
  clip()
  for (let i = 0; i < 14; i++) {
    const phase = clock / 420 + i * 13
    const x = from + 3 + ((i * 29) % (span - 10))
    const y = 5 + ((i * 17) % (height - 10))
    if (Math.sin(phase) > 0.1) r('#65b9df', x, y, 3 + Math.round(Math.cos(phase)))
  }
  if (flow > 0 && flow < 1) {
    for (let i = 0; i < 12; i++) {
      const v = (i * 0.618 + flow * 2) % 1
      r('#c5f7fc', from + 2 + (nearFull ? 1 - v : v) * (span - 10), 4 + ((i * 23) % (height - 8)), 6)
      // Spray from the moving gate stays clipped to the two flooded arms.
      const u = (flow - (i % 4) * 0.075) / 0.73
      if (u > 0 && u < 1) {
        const x = direction * (2 + (9 + (i % 5)) * u)
        const y = 6 + ((i * 13) % (height - 10)) - Math.sin(Math.PI * u) * 6
        r(i % 3 ? '#e4faff' : '#77d2fc', x, y, 2, u < 0.6 ? 2 : 1)
      }
    }
  }
  ctx.restore()
  const half = Math.round(8 * (1 - down))
  if (half) {
    r(navy, -half, 0, 2 * half, height)
    const wood = ['#90452f', '#da8551', '#b75d38', '#a55337', '#e28d51']
    for (let x = 1 - half; x < half; x++) r(wood[(x + 10) % 5], x, 1, 1, height - 2)
    for (let y = 5; y < height - 4; y += 16) {
      r(navy, -half, y, 2 * half, 5)
      if (half > 1) {
        r('#62778b', 1 - half, y + 1, 2 * half - 2, 3)
        r('#96b2c0', 1 - half, y + 1, 2 * half - 2)
      }
      if (half > 4)
        for (const x of [3 - half, half - 4]) {
          r('#243554', x, y + 1, 2, 3)
          r('#ffdc86', x, y + 1)
        }
    }
  }
  guide(0, 0)
  guide(0, height + 1)
  wheel(0, -14, Math.PI * (nearFull ? -1 : 1) * ease(t / 0.32), t < 0.32)
  ctx.restore()
  function wheel(x: number, y: number, angle: number, on: boolean) {
    block('#23355b', x - 11, y + 4, 23, 8, 2)
    block('#914634', x - 10, y + 5, 21, 6)
    r('#ec9953', x - 9, y + 5, 19)
    r('#c36d40', x - 9, y + 8, 19)
    r('#684037', x - 8, y + 7, 17)
    for (const sx of [-8, 8]) {
      r(navy, x + sx - 1, y + 7, 3, 3)
      r('#badbeb', x + sx, y + 7)
    }
    r(navy, x - 3, y - 2, 7, 11)
    r('#6687a7', x - 2, y - 2, 5, 10)
    r('#38537a', x, y - 1, 2, 9)
    for (let j = -10; j <= 10; j++)
      for (let i = -10; i <= 10; i++) {
        const d = Math.hypot(i, j),
          u = Math.abs(i * Math.cos(angle) + j * Math.sin(angle)),
          v = Math.abs(i * Math.sin(angle) - j * Math.cos(angle))
        const a = Math.min(u, v)
        if (d > 9.6) continue
        if (d > 5.2 || a < 1.95)
          r(
            d > 8.45 || ((d < 6.5 || (d < 6.8 && j < 0)) && a > 1.15)
              ? navy
              : j > 3
                ? '#b33438'
                : j < -6 || i < -6
                  ? '#ff9381'
                  : '#f65549',
            x + i,
            y + j,
          )
      }
    block(navy, x - 3, y - 3, 7, 7)
    block('#fcab34', x - 2, y - 2, 5, 5)
    r('#ffed8e', x - 1, y - 2, 3, 2)
    r('#ffcb64', x - 1, y - 1, 3, 2)
    const a = x + Math.round(Math.cos(angle - Math.PI / 2) * 7.5),
      b = y + Math.round(Math.sin(angle - Math.PI / 2) * 7.5)
    r('#ffdd78', a - 1, b - 1, 3, 3)
    if (on) {
      r('#fff9bc', x + 11, y - 6, 3)
      r('#fff9bc', x + 12, y - 7, 1, 3)
      r('#fff9bc', x - 12, y - 6, 2)
    }
  }
  function guide(x: number, y: number) {
    block(navy, x - 10, y - 3, 20, 8)
    block('#576d95', x - 9, y - 2, 18, 6)
    r('#9ab5cf', x - 9, y - 2, 18, 2)
    for (const i of [-8, 5]) {
      r(navy, x + i, y - 2, 3, 5)
      r('#769bb8', x + i + 1, y - 1, 1, 3)
    }
    block('#ddf6ff', x - 9, y - 4, 18, 4)
    r('#fffefa', x - 7, y - 4, 13, 2)
  }
}
