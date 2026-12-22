import type { Level } from '../contracts'
import { ink as p, painter, rim, tile } from './pixels'

type Context = CanvasRenderingContext2D
const deep = '#175390'
const surf = '#68dee4'

type Span = { left: number; right: number }
// Width of the ice cap in native pixels, before its translucent underside.
const iceProfile = '222222233333333333333221122222333333333344444333332222222'

function thinIceRow(ctx: Context, spans: Span[], y: number, center: number, from = 0, until = Infinity) {
  const row = Math.floor(y / tile)
  const { left, right } = spans[row]
  const py = rim + y
  // Only the nearer row boundary can be within the eight-pixel shaded edge.
  const above = y % tile < tile / 2
  const neighbor = spans[row + (above ? -1 : 1)]
  const dy = above ? (y % tile) + 1 : tile - (y % tile)
  for (let x = Math.max(left, from); x < right && x < until; x++) {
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

// Keep the hand-placed highlights in the introductory river.
const introGlints = [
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

function reflections(ctx: Context, ms: number, centers: number[], poolGlints: number[][], water?: Path2D) {
  const height = centers.length
  const { r } = painter(ctx)
  const cycle = ms / 2400
  const blue = '#4195c3'
  const sky = '#56b6de'
  const cyan = '#7bddf2'
  ctx.save()
  if (water) ctx.clip(water)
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
    const x = Math.round(
      centers[y - rim] + ((i * 17 + 3) % 21) - 10 + Math.sin(i + phase * 2 * Math.PI) * 1.5,
    )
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

function channelSpans(level: Level) {
  return level.rows.map((row) => ({
    left: rim + row.search(level.tidalBank ? /[~Fz]/ : /[~F]/) * tile,
    right:
      rim +
      (Math.max(row.lastIndexOf('~'), row.lastIndexOf('F'), level.tidalBank ? row.lastIndexOf('z') : -1) +
        1) *
        tile,
  }))
}

// Rebuild just the strip where the two bodies of water meet, including
// the corners on the rows immediately above and below the mouth.
function junction(level: Level) {
  const gate = level.sluice!
  const west = gate.riverOnRight
  const sign = west ? -1 : 1
  const axis = rim + (gate.x + 0.5) * tile
  const mouth = axis - sign * (gate.width + 0.5) * tile
  const top = (gate.y + 1) * tile
  const bottom = top + (west ? gate.rightHeight : gate.leftHeight) * tile
  const from = west ? axis + 10 : mouth - 8
  const until = west ? mouth + 8 : axis - 10
  return { west, sign, axis, mouth, top, bottom, from, until }
}

export function sluiceContour(level: Level) {
  const { west, sign, axis, mouth, top, bottom, from, until } = junction(level)
  const spans = channelSpans(level)
  const moving = spans[top / tile]
  spans.fill(moving, top / tile, bottom / tile)
  const ferry = level.ferry!
  return (ctx: Context, joined: boolean) => {
    const { r } = painter(ctx)
    for (let y = top - 8; y < bottom + 8; y++) {
      const local = y - top
      const depth = Math.min(local, bottom - 1 - y)
      const inside = depth >= 0
      // On dry ice the cap tapers into the moving foam at either end.
      if (!joined && depth >= 6) continue
      const reach = joined ? axis : mouth + sign * Math.min(3, Math.max(0, depth))
      if (west) moving.left = reach
      else moving.right = reach
      if (joined && depth >= 5) {
        // Only extend the deep band. Repainting the vertical current would
        // cut off its bends at either end of the junction.
        const side = local < (bottom - top) / 2 ? -1 : 1
        const inset = Math.min(16, Math.round((bottom - top) * 0.3))
        const start = mouth - sign * 12
        const end = axis - sign * 8
        const distance = inset - depth
        const length = Math.abs(end - start)
        const run =
          distance <= 0
            ? length
            : Math.min(
                length,
                Math.round((length - 2) * Math.exp(-distance / 2.8) + 10 - distance + side * Math.sin(y / 3)),
              )
        if (run > 0) r(deep, west ? start - run : start, rim + y, run)
      }
      if (!joined && inside) ctx.globalAlpha = (6 - depth) / 6
      thinIceRow(ctx, spans, y, mouth - sign * 12, from, until)
      ctx.globalAlpha = 1
    }
    if (ferry.row === top / tile - 1 || ferry.row === bottom / tile)
      landing(ctx, level, west ? ferry.left : ferry.right)
  }
}

// Paint the channel in one pass. The flecks follow the current, not the grid.
export function riverChannel(ctx: Context, level: Level) {
  const { r } = painter(ctx)
  const join = level.sluice ? junction(level) : undefined
  const intro = level.id === 86
  const spans = channelSpans(level)
  const height = tile * spans.length
  const { left, right } = level.ferry!
  const centers: number[] = []
  const glints = intro ? introGlints : []
  const water = intro ? undefined : new Path2D()
  // Track the open water, excluding the timber platforms. Only the drawing
  // of the first river has a fixed centre line and hand-placed reflections.
  const stream = level.rows.map((line, i) => {
    const start = rim + line.indexOf('~') * tile
    const end = rim + (line.lastIndexOf('~') + 1) * tile
    if (!intro && end - start >= 2 * tile) {
      const py = rim + i * tile + 12
      glints.push([start + 13, py - 1], [end - 13, py + 1])
    }
    return { start, end, mid: (start + end) / 2 }
  })
  for (let y = 0; y < height; y++) {
    const i = Math.floor(y / tile)
    const { start, end, mid: axis } = stream[i]
    const offset = (y % tile) - tile / 2
    const neighbor = stream[i + Math.sign(offset)] ?? stream[i]
    const bend = axis + ((neighbor.mid - axis) * Math.abs(offset)) / tile
    const center = intro ? stream[1].mid : Math.max(start + 12, Math.min(end - 12, bend))
    centers.push(center)
    if (water) {
      const nearEdge = Math.abs(offset) > 4
      const min = nearEdge ? Math.max(start, neighbor.start) : start
      const max = nearEdge ? Math.min(end, neighbor.end) : end
      water.rect(min + 8, rim + y, max - min - 16, 1)
    }
    const { left, right } = spans[Math.floor(y / tile)]
    const inset = Math.round(Math.sin(y / 13) * 3)
    // Keep the deep current continuous as the banks widen around the landing.
    const mid = center + Math.round(5 * Math.sin(y / 19) + 2 * Math.sin(y / 7))
    r('#207cbd', left, rim + y, right - left)
    r('#196aab', left + 7 + inset, rim + y, right - left - 14)
    const from = Math.max(start + 3, mid - 9 + inset)
    r(deep, from, rim + y, Math.min(end - 3, mid + 8 + inset) - from)
    if (join && y >= join.top - 8 && y < join.bottom + 8) {
      thinIceRow(ctx, spans, y, center, 0, join.from)
      thinIceRow(ctx, spans, y, center, join.until)
    } else thinIceRow(ctx, spans, y, center)
  }
  // The two fixed timber landings remain visible while the raft is away.
  for (const col of [left, right]) landing(ctx, level, col)
  return (target: Context, ms: number) => reflections(target, ms, centers, glints, water)
}

function landing(ctx: Context, level: Level, col: number) {
  const { left, row } = level.ferry!
  const { r, box } = painter(ctx)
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

// The bank changes width on each scanline. Reuse the channel's bevel at both
// bends, including the part that wraps under the wooden platform at low tide.
export function tidalContour(level: Level, east: boolean) {
  const bank = level.tidalBank!
  const spans = channelSpans(level)
  const x = rim + bank.x * tile
  const end = x + bank.width * tile
  const from = east ? x - 8 : x
  const until = east ? end : end + 8
  const center = east ? from : until
  const ferry = level.ferry!
  const top = bank.y * tile
  const bottom = top + bank.height * tile
  // Adjacent rows share the moving edge to avoid seams between tiles.
  const moving = spans[bank.y]
  spans.fill(moving, bank.y, bank.y + bank.height)
  return (ctx: Context, rims: Int16Array) => {
    for (let y = top; y < bottom; y++) {
      if (east) moving.right = end - rims[y - top]
      else moving.left = x + rims[y - top]
      thinIceRow(ctx, spans, y, center, from, until)
    }
    const above = ferry.row < bank.y
    if (above) {
      if (east) moving.right = end - rims[0]
      else moving.left = x + rims[0]
    }
    const lip = above ? top - 8 : bottom
    for (let y = lip; y < lip + 8; y++) thinIceRow(ctx, spans, y, center, from, until)
    landing(ctx, level, east ? ferry.right : ferry.left)
  }
}

export function timberRaft(
  ctx: Context,
  x: number,
  y: number,
  clock: number,
  wake = 0,
  landingMs = Infinity,
) {
  const { r, box } = painter(ctx)
  box(p.forest, x - 11, y - 6, 23, 17, 3)
  if (wake) {
    for (let i = 0; i < 12; i++) {
      const t = (i * 7 + Math.floor(clock / 30)) % 14
      const s = i % 2 ? -1 : 1
      r(t < 7 ? p.foam : surf, x - wake * (9 + t), y + s * (6 + (t >> 2)) + 2, 2 + (i % 2))
    }
    for (let i = 0; i < 6; i++) {
      const t = (clock / 320 + i / 6) % 1
      const dy = i % 2 === 0 ? 8 : -6
      r(p.glint, x - wake * (10 + t * 11), y + dy - 4 * Math.sin(t * Math.PI), 2, 2)
    }
  }
  if (landingMs < 420) {
    // The spray follows the same impact as the floating deck and the skater.
    for (let i = 0; i < 12; i++) {
      const t = (landingMs - (i % 3) * 38) / 340
      if (t <= 0 || t >= 1) continue
      const dx = (i % 2 ? -1 : 1) * (9 + (4 + (i % 5)) * t)
      const dy = 6 + (i % 4) - (8 + (i % 5)) * Math.sin(t * Math.PI)
      r(i % 3 ? p.foam : p.water, x + dx, y + dy, 2, t < 0.65 ? 2 : 1)
    }
    const spread = Math.min(1, landingMs / 400)
    r(p.glint, x - 7 - spread * 7, y + 12, 5, 1)
    r(p.glint, x + 3 + spread * 7, y + 12, 5, 1)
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
