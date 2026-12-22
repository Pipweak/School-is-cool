import { roadLayout, type RoadTrack } from '../core/roads'
import { trafficLight, type Dir, type Pos, type Level } from '../contracts'
import { painter, rim, tile, surface } from './pixels'

type Context = CanvasRenderingContext2D
const navy = '#182646',
  white = '#f7f9ff',
  yellow = '#ffdf70'
const width = 9 * tile
const size = width + 2 * rim
const lightHeight = 16

type Segment = { start: number; draw: (t: number) => number[] }
type Track = ReturnType<typeof makeTrack>
// Measure distance along straight runs and quarter circles so cars turn at constant speed.
function makeTrack({ path, crossings }: RoadTrack) {
  const nodes = path.map((p) => [p % 9, Math.floor(p / 9)].map((x) => rim + (x + 0.5) * tile))
  for (const [i, j] of [
    [0, 1],
    [nodes.length - 1, nodes.length - 2],
  ]) {
    for (const axis of [0, 1]) nodes[i][axis] += tile * Math.sign(nodes[i][axis] - nodes[j][axis])
  }
  const parts: Segment[] = []
  let len = 0,
    [x, y] = nodes[0]
  function push(l: number, draw: Segment['draw']) {
    parts.push({ start: len, draw })
    len += l
  }
  function line(u: number, v: number) {
    const a = x,
      b = y,
      h = Math.atan2(v - y, u - x),
      l = Math.hypot(v - y, u - x)
    push(l, (t) => [a + t * Math.cos(h), b + t * Math.sin(h), h])
    x = u
    y = v
  }
  for (let i = 1; i < nodes.length - 1; i++) {
    const [u, v] = nodes[i],
      [nx, ny] = nodes[i + 1],
      rad = 13
    const ax = Math.sign(u - x),
      ay = Math.sign(v - y),
      bx = Math.sign(nx - u),
      by = Math.sign(ny - v)
    line(u - ax * rad, v - ay * rad)
    const cx = x + bx * rad,
      cy = y + by * rad,
      sign = ax * by - ay * bx,
      h = Math.atan2(ay, ax)
    push((Math.PI * rad) / 2, (t) => {
      const angle = h + (t / rad) * sign
      return [cx + sign * rad * Math.sin(angle), cy - sign * rad * Math.cos(angle), angle]
    })
    x = u + bx * rad
    y = v + by * rad
  }
  const [endX, endY] = nodes[nodes.length - 1]
  line(endX, endY)
  function at(t: number) {
    let i = parts.length - 1
    while (i > 0 && t < parts[i].start) i--
    return parts[i].draw(t - parts[i].start)
  }
  const marks = crossings.map(({ x: u, y: v, vertical, side, segment }) => {
    // Straight runs alternate with arcs. Crosswalks always belong to a run.
    const run = parts[2 * segment]
    const [startX, startY, angle] = run.draw(0)
    const x = rim + (u + 0.5) * tile,
      y = rim + (v + 0.5) * tile
    const s = run.start + Math.hypot(x - startX, y - startY)
    return {
      x,
      y,
      s,
      angle,
      vertical,
      fx: x + 17 * (vertical ? side : 1),
      fy: vertical ? y + 12 : y + 20 * side - 8,
    }
  })
  const gap = marks[1].s - marks[0].s
  return { at, len, marks, span: gap / Math.max(1, Math.floor(gap / 90)) }
}
// Rasterize the snowy edges once per board. Distance to the same centerline
// drives both the asphalt width and the dashed markings, including at the joints.
function paintTrack(ctx: Context, track: Track) {
  const { r: rect } = painter(ctx)
  const { at, len, marks } = track
  const size = 254 * 254,
    dist = new Float32Array(size).fill(300),
    along = new Float32Array(size)
  for (let t = 0; t < len; t += 0.5) {
    const [x, y] = at(t)
    for (let i = Math.max(19, Math.floor(y - 15)); i <= Math.min(234, Math.ceil(y + 15)); i++)
      for (let j = Math.max(19, Math.floor(x - 15)); j <= Math.min(234, Math.ceil(x + 15)); j++) {
        const p = i * 254 + j,
          d = (i + 0.5 - y) ** 2 + (j + 0.5 - x) ** 2
        if (d < dist[p]) {
          dist[p] = d
          along[p] = t
        }
      }
  }
  for (let p = 0; p < size; p++) {
    if (dist[p] > 225) continue
    const d = Math.sqrt(dist[p]),
      t = along[p],
      x = p % 254,
      y = Math.floor(p / 254)
    const edge = 13.1 + 0.58 * Math.sin(t * 0.39) + 0.34 * Math.cos(t * 0.87)
    let c =
      d < 7
        ? '#394969'
        : d < 10.5
          ? '#485576'
          : d < 11.6
            ? '#283455'
            : d < edge
              ? white
              : d < edge + 1
                ? '#badff9'
                : null
    if (d < 10 && (x * 179 + y * 13 + Math.floor(t * 2)) % 133 < 2) c = '#58678a'
    if (d < 1.01 && t % 15 < 8 && marks.every((m) => Math.abs(t - m.s) > 18)) c = '#a7b3cb'
    if (c) rect(c, x, y)
  }
  for (const { x, y, angle } of marks) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    rect('#485573', -10, -12, 20, 24)
    for (let i = 0; i < 6; i++) rect('#fff6df', -8, -11 + i * 4, 16, 2)
    rect('#e3e4d9', -13, -10, 2, 20)
    for (const s of [-1, 1]) {
      rect('#f4c360', -9, s * 12 - 1, 18, 2)
      for (let i = -7; i <= 7; i += 3) rect('#b87542', i, s * 12)
    }
    ctx.restore()
  }
}
function ends(ctx: Context, track: Track) {
  const { r: rect } = painter(ctx)
  for (const end of [false, true]) {
    const [x, y, h] = track.at(end ? track.len - 12 : 12)
    ctx.save()
    ctx.translate(Math.round(x), Math.round(y))
    ctx.rotate(h + (end ? Math.PI : 0))
    rect('#1b263e', 0, -12, 1, 24)
    for (let i = 1; i < 4; i++) rect(['', '#213150', '#293b5b', '#35435f'][i], i, -11, 1, 22)
    for (const j of [-14, 11]) {
      rect(navy, 0, j, 5, 4)
      rect('#90aed4', 0, j, 4, 3)
      rect(white, 0, j, 4)
    }
    ctx.restore()
  }
}

export function streetLayout(level: Level) {
  const layout = roadLayout(level)
  if (!layout) return
  return { tracks: layout.tracks.map(makeTrack), horizontal: typeof level.road === 'number' }
}
type Street = NonNullable<ReturnType<typeof streetLayout>>

function miniLight(ctx: Context, x: number, y: number, phase: number) {
  const { r: rect, box } = painter(ctx)
  box('#111a35', x - 5, y, 10, 16, 2)
  box('#526384', x - 4, y + 1, 8, 14)
  rect('#91a6c5', x - 4, y + 2, 1, 11)
  box('#141f39', x - 3, y + 1, 6, 14)
  rect('#aec4dc', x - 3, y, 6)
  for (let i = 0; i < 3; i++) {
    const top = y + 1 + i * 5,
      lit = i === phase
    const c = lit ? ['#ff443d', '#ffae17', '#22ed8d'][i] : ['#793544', '#6b502e', '#21554e'][i]
    box(c, x - 2, top, 4, 4)
    if (lit) {
      rect(['#ffa08a', '#ffe779', '#89ffd1'][i], x - 1, top, 2)
      rect('#fffde3', x - 1, top + 1)
      rect(['#ce3036', '#e8901b', '#109866'][i], x - 1, top + 3, 2)
    }
  }
}
const carLengths = [21, 23, 23, 25, 22]
const cars = [
  ['#de4643', '#ff8170', '#9d3652'],
  ['#3596d4', '#75d9fa', '#235799'],
  ['#f4aa38', '#ffe667', '#bf663f'],
  ['#c5d3eb', '#ffffff', '#7287b3'],
  ['#369b86', '#64e5a0', '#176076'],
]
function car(ctx: Context, x: number, id: number, brake: boolean) {
  const { r: rect, box } = painter(ctx)
  const [c, shine, shade] = cars[id],
    len = carLengths[id],
    l = x - (len >> 1),
    y = -7,
    r = l + len
  box('#242f4d', l - 1, y + 2, len + 2, 14, 3)
  for (const a of [l + 3, r - 7]) {
    rect('#121933', a, y - 1, 5, 3)
    rect('#121933', a, y + 12, 5, 3)
  }
  box('#101831', l, y, len, 14, 3)
  box(shade, l + 1, y + 1, len - 2, 12, 2)
  box(c, l + 1, y + 1, len - 2, 10, 2)
  rect(shine, l + 3, y + 1, len - 6, 1)
  rect('#192a50', l + 4, y + 2, len - 9, 10)
  rect('#446390', l + 5, y + 3, len - 11, 8)
  for (let j = 0; j < 3; j++) {
    rect('#95d9f4', r - 8 + (j % 2), y + 3 + j, 2)
    rect('#6caad6', l + 5, y + 3 + j, 1)
  }
  const roof = id === 3 ? l + 2 : l + 7
  box(c, roof, y + 2, r - 8 - roof, 10)
  rect(shine, roof + 1, y + 2, r - 10 - roof, 2)
  rect(shade, roof + 1, y + 10, r - 10 - roof, 2)
  rect(shine, r - 5, y + 3, 2, 7)
  rect('#c0ddf2', r - 1, y + 5, 1, 4)
  for (const d of [2, 9]) {
    rect('#fff8bb', r - 2, y + d, 2, 3)
    rect(brake ? '#ff423c' : '#a5344c', l, y + d, 2, 3)
    if (brake) {
      rect('#ffc58c', l, y + d, 1, 2)
      rect('#f3535f', l - 1, y + d + 1)
    }
  }
  if (id === 2) {
    rect(navy, roof + 1, y + 4, 5, 6)
    rect(white, roof + 2, y + 5, 3, 4)
    rect('#ffbc26', roof + 2, y + 6, 3, 2)
  }
  if (id === 3) for (const a of [5, 8, 11]) rect('#a3b6d1', l + a, y + 4, 1, 6)
}

export function paintStreet(ctx: Context, { tracks, horizontal }: Street) {
  const { r: rect } = painter(ctx)
  // Snow-capped rail under the rink.
  rect('#394265', 19, 236, 216, 12)
  for (let x = 19; x < 235; x += 6) {
    rect('#859bbe', x, 237, 2, 9)
    rect('#626f99', x + 2, 237, 1, 9)
  }
  rect('#97bde2', 19, 236, 216, 2)
  rect('#f1fbff', 19, 236, 216, 1)
  rect('#afcced', 19, 245, 216, 2)
  for (let x = 19; x < 235; x += 24) {
    rect(navy, x - 2, 236, 5, 11)
    rect('#7a87a6', x - 1, 237, 3, 8)
    rect(white, x - 2, 236, 5, 2)
  }
  if (!horizontal) {
    for (const track of tracks) {
      paintTrack(ctx, track)
      ends(ctx, track)
    }
    return
  }
  const { marks } = tracks[0]
  const middle = marks[0].y,
    stripes = marks.map((m) => m.x),
    signals = marks.map((m) => [m.fx, m.fy])
  // Keep the snowy edges inside the rink and clear of the lights.
  ctx.save()
  ctx.beginPath()
  ctx.rect(rim, middle - 16, width, 32)
  for (const [x, y] of signals)
    ctx.rect(
      x - 5,
      Math.max(middle - 16, y),
      10,
      Math.min(middle + 16, y + lightHeight) - Math.max(middle - 16, y),
    )
  ctx.clip('evenodd')
  ctx.translate(0, middle)
  rect('#233151', 0, -12, size, 24)
  rect('#485576', 0, -11, size, 21)
  rect('#394969', 0, -7, size, 14)
  for (let x = 0; x < size; x++) {
    const d = Math.round(Math.sin(x * 0.39) + 0.5 * Math.sin(x * 0.83))
    for (const s of [-1, 1]) {
      const edge = s * 12
      rect('#8eabd0', x, edge - s, 1, 1)
      rect('#daf5ff', x, edge, 1, 1)
      rect(white, x, edge + (s > 0 ? 0 : -1), 1, 2)
      if (d > 0) rect('#bed9ef', x, edge + s * 2)
    }
  }
  for (let i = 0; i < 36; i++) {
    const x = (i * 79 + 11) % size
    rect('#566684', x, -9 + ((i * 23) % 18), 1 + (i % 3))
  }
  for (let x = 3; x < 250; x += 15) {
    if (stripes.some((z) => Math.abs(x + 4 - z) < 19)) continue
    rect('#a7b3cb', x, -1, 8, 2)
  }
  for (const x of stripes) {
    rect('#485573', x - 10, -12, 20, 24)
    for (let i = 0; i < 6; i++) rect('#fff6df', x - 8, -11 + i * 4, 16, 2)
    rect('#e3e4d9', x - 13, -10, 2, 20)
    for (const s of [-1, 1]) {
      rect('#f4c360', x - 9, s * 12 - 1, 18, 2)
      for (let i = -7; i <= 7; i += 3) rect('#b87542', x + i, s * 12, 1, 1)
    }
  }
  // Recessed stone returns inside the playable grid.
  for (const x of [19, 234]) {
    const d = x === 19 ? 1 : -1
    rect('#1b263e', x, -12, 1, 24)
    for (let j = 1; j < 4; j++) rect(['', '#213150', '#293b5b', '#35435f'][j], x + j * d, -11, 1, 22)
    for (const y of [-14, 11]) {
      rect(navy, x + (d < 0 ? -4 : 0), y, 5, 4)
      rect('#90aed4', x + (d < 0 ? -3 : 0), y, 4, 3)
      rect(white, x + (d < 0 ? -3 : 0), y, 4, 1)
    }
  }
  ctx.restore()
}
// Rotate the finished pixel sprite, not its individual highlights and windows.
const fleet: HTMLCanvasElement[] = []
function sprite(id: number, brake: boolean) {
  const key = id + (brake ? 5 : 0)
  if (!fleet[key]) {
    const ctx = surface(30, 20)
    ctx.translate(15, 10)
    car(ctx, 0, id, brake)
    fleet[key] = ctx.canvas
  }
  return fleet[key]
}

export function streetTraffic(
  ctx: Context,
  street: Street,
  ms: number,
  reduced: boolean,
  effects = !reduced,
) {
  const signal = trafficLight(ms)
  const phase = signal === 'red' ? 0 : signal === 'flash' ? 1 : 2
  const time = ms + 2000,
    t = time % 6000,
    n = Math.floor(time / 6000)
  const progress = reduced ? 1 : Math.min(1, t / 2000)
  const { r } = painter(ctx)
  const sinceSwitch = (ms % 6000) - [4000, 3000, 0][phase]
  for (const [index, track] of street.tracks.entries()) {
    const { marks, at, len } = track
    const legacy = street.horizontal
    const spacing = legacy ? marks[1].s - marks[0].s : track.span
    const travel = progress * progress * (3 - 2 * progress) * spacing
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.beginPath()
    if (legacy) ctx.rect(rim + 4, marks[0].y - 11, width - 8, 22)
    else ctx.rect(rim, rim, width, width)
    ctx.clip()
    // Divide the distance between walkways into equal blocks. At green
    // every queue stops short of its stripe, even on a longer curved road.
    for (let j = -3; j <= Math.ceil(len / spacing) + 1; j++) {
      const seed = (((n - j + index * 5) % 17) + 17) % 17
      const offsets = legacy
        ? seed % 3 === 0
          ? [0, 37 + (seed % 10)]
          : [0, 31 + (seed % 5), 65 + (seed % 3)]
        : seed % 4 === 2
          ? [0]
          : [0, 36, 66]
      for (let k = 0; k < offsets.length; k++) {
        if (offsets[k] > spacing - (legacy ? 52 : 55)) break
        const u = marks[0].s - (legacy ? 27 : 28) + spacing * j + travel - offsets[k]
        if (u < -5 || u > len + 5) continue
        const [x, y, h] = at(u)
        ctx.save()
        ctx.translate(Math.round(x), Math.round(y))
        ctx.rotate(h)
        const id = (seed * 3 + k * 2 + Math.floor(seed / 3)) % 5
        const brake = reduced || t > 1470 || t < 200
        const vehicle = sprite(id, brake)
        ctx.drawImage(vehicle, -15, -10)
        if (effects && progress < 1) {
          const length = carLengths[id],
            rear = -(length >> 1)
          if (brake) {
            if (t > 1470) for (const y of [-5, 2]) r('#ff506954', rear - 3, y, 3, 3)
          } else {
            // Vehicles are seen from above. The tyre highlights follow actual travel.
            for (const wheel of [rear + 3, rear + length - 7]) {
              const tread = wheel + (Math.floor(travel / 2) % 4)
              r('#8eabd0', tread, -8)
              r('#8eabd0', tread, 7)
            }
            for (let j = 0; j < 4; j++) {
              const f = (travel / 12 + j / 4) % 1
              r('#d9f3ffb0', rear - 1 - 5 * f, (j % 2 ? 1 : -1) * (6 + 2 * Math.sin(f * Math.PI)), 2)
            }
          }
        }
        ctx.restore()
      }
    }
    ctx.restore()
    if (!legacy) ends(ctx, track)
    for (const m of marks) {
      miniLight(ctx, m.fx, m.fy, phase)
      if (effects && sinceSwitch < 300) {
        for (const d of [-1, 1]) {
          // Stay outside the pedestrian crossing even on the innermost bend.
          const x = m.fx + d * (5 + Math.floor(sinceSwitch / 150))
          r(['#ff9881', '#ffdf70', '#9effdb'][phase], x, m.fy + 1 + phase * 5, 1, 3)
        }
      }
    }
  }
}

export function waitingArrow(ctx: Context, player: Pos, dir: Dir, time: number) {
  const { r: rect } = painter(ctx)
  const x = rim + (player.x + 0.5) * tile
  const y = rim + (player.y + 0.5) * tile
  const angle = ({ up: 0, right: 1, down: 2, left: 3 }[dir] * Math.PI) / 2
  ctx.save()
  ctx.globalAlpha = 0.79 + 0.21 * Math.cos(time / 140)
  ctx.translate(x, y)
  ctx.rotate(angle)
  rect('#ffdb6b', -9, -13, 18, 2)
  ctx.translate(0, (dir === 'down' ? 28 : 22) + Math.round(1.5 * Math.sin(time / 130)))
  for (let i = 0; i < 6; i++) {
    rect(navy, -i, -6 + i, 2 * i + 1, 3)
    rect(navy, -3, -1, 7, 8)
  }
  for (let i = 0; i < 4; i++) rect(yellow, -i, -4 + i, 2 * i + 1, 2)
  rect(yellow, -2, 0, 5, 5)
  ctx.restore()
}
