import type { Level } from '../contracts'
import { ink as p, painter, rim, tile } from './pixels'

type Context = CanvasRenderingContext2D
const deep = '#175390'
const surf = '#68dee4'

type Span = { left: number; right: number }
// Width of the ice cap in native pixels, before its translucent underside.
const iceProfile = '222222233333333333333221122222333333333344444333332222222'

function thinIceRow(ctx: Context, spans: Span[], y: number, center: number) {
  const row = Math.floor(y / tile)
  const { left, right } = spans[row]
  const py = rim + y
  // Only the nearer row boundary can be within the eight-pixel shaded edge.
  const above = y % tile < tile / 2
  const neighbor = spans[row + (above ? -1 : 1)]
  const dy = above ? (y % tile) + 1 : tile - (y % tile)
  for (let x = left; x < right; x++) {
    let distance = Math.min(x - left + 1, right - x)
    let horizontal = false
    if (neighbor && dy <= 8) {
      // A diagonal step at a bend softens the join between two banks.
      const dx = Math.max(0, Math.min(x - neighbor.left + 1, neighbor.right - x))
      const corner = Math.max(dx, dy) + 0.46 * Math.min(dx, dy)
      if (corner < distance || (above && corner === distance)) {
        distance = corner
        horizontal = dx === 0
      }
    }
    const depth = Math.round(distance)
    if (depth > 8) continue
    const along = horizontal ? x + Math.floor(py / tile) * 7 : py + (x < center ? 0 : 27)
    const phase = along % iceProfile.length
    const edge = depth - Number(iceProfile[phase])
    const light = phase % 18
    if (edge < 0) {
      ctx.fillStyle = edge === -1 && light < 7 ? '#e4faff' : depth === 1 ? '#b9eaf9' : '#d6f7ff'
    } else if (edge === 0) ctx.fillStyle = '#f2ffff'
    else if (edge === 1) ctx.fillStyle = light < 6 ? '#9ddff2' : '#82d1ed'
    else if (edge === 2) ctx.fillStyle = light < 6 ? '#489dcb' : '#3e88bd'
    else if (edge === 3) ctx.fillStyle = '#1c5c97'
    else if (edge === 4 && light >= 6) ctx.fillStyle = '#1e6da9'
    else continue
    ctx.fillRect(x, py, 1, 1)
  }
}

// Extra glints in the wider pools of raft-86, clear of both landings.
const poolGlints = [
  [84, 30],
  [139, 29],
  [149, 125],
  [97, 128],
  [143, 149],
  [82, 174],
  [98, 164],
  [129, 130],
  [96, 31],
  [111, 25],
]

function reflections(ctx: Context, ms: number, center: number, height: number) {
  const { r } = painter(ctx)
  const cycle = ms / 2400
  const blue = '#4195c3'
  const sky = '#56b6de'
  const cyan = '#7bddf2'
  ctx.save()
  for (let i = 0; i < poolGlints.length; i++) {
    const [px, py] = poolGlints[i]
    const phase = (cycle + 0.37 * i) % 1
    const x = Math.round(px + Math.sin(i + 2 * Math.PI * phase))
    const y = Math.round(py + (phase - 0.5) * 8)
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.9
    r(blue, x - 2, y, 5)
    if (i % 2 === 0) {
      r(sky, x, y, 3)
      r(blue, x - 1, y + 2, 2)
    }
  }
  for (let i = 0; i < 26; i++) {
    const phase = (i * 0.618034 + cycle) % 1
    const y = Math.round(rim + ((i * 37 + 15) % height) + (phase - 0.5) * 21)
    if (y < rim + 4 || y > rim + height - 5) continue
    const x = Math.round(center + ((i * 17 + 3) % 21) - 10 + Math.sin(i + phase * 2 * Math.PI) * 1.5)
    const pulse = Math.sin(phase * Math.PI)
    ctx.globalAlpha = Math.min(1, phase * 6, (1 - phase) * 6, (y - rim - 3) / 5, (rim + height - 4 - y) / 5)
    const width = Math.max(1, Math.round(((i % 4) + 3) * pulse))
    r(i % 3 ? blue : sky, x - (width >> 1), y, width)
    if (i % 3 === 0) {
      r(cyan, x + 1, y, Math.ceil(width / 2))
      r(blue, x + 2, y + 2, Math.max(1, width - 2))
    }
    if (i % 5 === 0 && pulse > 0.88) {
      r('#e1fdff', x, y, 2)
      if (pulse > 0.98) {
        r(cyan, x, y - 1)
        r(cyan, x, y + 1)
      }
    }
  }
  ctx.restore()
}

// Paint the channel in one pass. The flecks follow the current, not the grid.
export function riverChannel(ctx: Context, level: Level) {
  const { r, box } = painter(ctx)
  const thinIce = level.key === 'raft-86'
  const spans = level.rows.map((row) => ({
    left: rim + row.search(/[~F]/) * tile,
    right: rim + (Math.max(row.lastIndexOf('~'), row.lastIndexOf('F')) + 1) * tile,
  }))
  const height = tile * spans.length
  const { left, right, row } = level.ferry!
  const origin = rim + (left + 0.5) * tile
  const length = (right - left) * tile
  const center = (spans[1].left + spans[1].right) / 2
  for (let y = 0; y < height; y++) {
    const { left, right } = spans[Math.floor(y / tile)]
    const inset = Math.round(Math.sin(y / 13) * 3)
    // Keep the deep current continuous as the banks widen around the landing.
    const mid = center + Math.round(5 * Math.sin(y / 19) + 2 * Math.sin(y / 7))
    r('#207cbd', left, rim + y, right - left)
    r('#196aab', left + 7 + inset, rim + y, right - left - 14)
    r(deep, mid - 9 + inset, rim + y, 17)
    if (thinIce) {
      thinIceRow(ctx, spans, y, center)
      continue
    }
    for (const side of [-1, 1]) {
      const bank = side === 1 ? left : right - 1
      const lip = 3 + Math.round(Math.sin(y / 6 + side) + Math.cos(y / 3) + Math.sin(y * 1.3) * 0.6)
      const strip = (color: string, width: number) =>
        r(color, bank - (side === 1 ? 0 : width - 1), rim + y, width)
      strip('#17477c', lip + 4)
      strip(p.water, lip + 2)
      strip(p.aqua, lip + 1)
      strip(y % 13 < 8 ? p.snow : p.glint, lip)
    }
  }
  for (let i = 1; !thinIce && i < spans.length; i++) {
    for (const side of ['left', 'right'] as const) {
      const a = spans[i - 1][side],
        b = spans[i][side]
      const width = Math.abs(b - a)
      if (!width) continue
      const top = side === 'left' ? b < a : b > a
      const x = Math.min(a, b),
        y = rim + tile * i
      r(p.forest, x, top ? y : y - 4, width, 4)
      r(p.aqua, x, top ? y : y - 3, width, 3)
      r(p.snow, x, top ? y : y - 1, width)
      r(p.glint, x + 3, top ? y + 1 : y - 2, 8)
    }
  }
  // The two fixed timber landings remain visible while the raft is away.
  for (const col of [left, right]) {
    const x = rim + (col + 0.5) * tile,
      y = rim + (row + 0.5) * tile
    const side = col === left ? -1 : 1
    box(p.forest, x - 10, y - 8, 20, 19, 2)
    for (let j = -8; j < 9; j += 4) {
      r(p.sienna, x - 10, y + j, 20, 4)
      r(p.oak, x - 10, y + j, 20, 3)
      r(p.cedar, x - 9, y + j, 17)
      r(p.night, x + side * 7, y + j + 1)
    }
    for (const dy of [-9, 9]) {
      const post = x + side * 9
      box(p.night, post - 3, y + dy - 4, 7, 8)
      r(p.oak, post - 2, y + dy - 2, 5, 5)
      r(p.peach, post - 2, y + dy, 5)
      r(p.snow, post - 2, y + dy - 3, 5, 2)
      r(p.ice, post - 1, y + dy - 1, 3)
    }
  }
  return (target: Context, ms: number) => {
    if (thinIce) return reflections(target, ms, center, height)
    const { r, box } = painter(target)
    for (let i = 0; i < 95; i++) {
      const y = (i * 47 + Math.floor(ms / (64 + 13 * (i % 4)))) % height
      const { left, right } = spans[Math.floor(y / tile)]
      const x = origin + ((i * 31) % length)
      if (y < 3 || y > height - 4 || x < left + 7 || x > right - 12) continue
      if (Math.abs(y - (row + 0.5) * tile) < 14 && (x < left + tile || x > right - tile - 6)) continue
      if (i % 13 === 0) {
        box(p.seam, x - 2, rim + y - 1, 7, 4)
        r(p.glint, x - 1, rim + y - 1, 5, 2)
        r(p.snow, x, rim + y - 2, 3)
      } else {
        r(i % 4 ? p.deep : surf, x, rim + y, 2 + (i % 5))
        if (i % 3 === 0) r(p.water, x + 2, rim + y + 1, 2)
      }
    }
  }
}

export function timberRaft(ctx: Context, x: number, y: number, clock: number, wake = 0) {
  const { r, box } = painter(ctx)
  box(p.forest, x - 11, y - 6, 23, 17, 3)
  if (wake) {
    for (let i = 0; i < 12; i++) {
      const t = (i * 7 + Math.floor(clock / 30)) % 14
      const s = i % 2 ? -1 : 1
      r(t < 7 ? p.foam : surf, x - wake * (9 + t), y + s * (6 + (t >> 2)) + 2, 2 + (i % 2))
    }
  }
  for (let i = 0; i < 4; i++) {
    const top = y - 7 + i * 4
    box(p.night, x - 11, top, 23, 5)
    r(p.sienna, x - 10, top + 1, 21, 3)
    r(p.cedar, x - 10, top + 1, 21, 2)
    r(p.peach, x - 9, top + 1, 18)
    r(p.oak, x - 4 + i, top + 2, 4)
    r(p.gold, x - 10, top + 2)
    r(p.gold, x + 9, top + 2)
  }
  for (const dx of [-7, 6]) {
    r(p.wine, x + dx - 1, y - 7, 4, 17)
    r(p.sun, x + dx, y - 7, 2, 16)
    for (let j = -6; j <= 8; j += 3) r(p.saffron, x + dx, y + j, 2)
  }
  r(p.night, x + 8, y - 17, 2, 17)
  r(p.peach, x + 8, y - 16, 1, 15)
  for (let i = 0; i < 7; i++) {
    const flutter = i > 3 ? Math.round(Math.sin(clock / 180)) : 0
    r(p.brick, x + 9 + i, y - 17 + flutter, 1, 8 - i)
    r(p.coral, x + 9 + i, y - 17 + flutter, 1, 7 - i)
    r(p.redLight, x + 9 + i, y - 17 + flutter)
  }
  r(p.glow, x + 8, y - 18, 2, 2)
  r(p.foam, x - 7, y + 11, 5)
  r(surf, x + 3, y + 11, 6)
}
