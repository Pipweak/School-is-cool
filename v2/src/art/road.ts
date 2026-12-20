import { trafficLight, type Dir, type Pos, type Level } from '../contracts'
import { painter, rim, tile } from './pixels'

type Context = CanvasRenderingContext2D
const navy = '#182646',
  white = '#f7f9ff',
  yellow = '#ffdf70'
const width = 9 * tile
const size = width + 2 * rim
const lightHeight = 16

// Derive both the snow cutouts and the signals from the actual crosswalks.
export function streetLayout(level: Level) {
  if (level.road === undefined) return
  const line = level.rows[level.road]
  const middle = rim + (level.road + 0.5) * tile
  const stripes = [line.indexOf('L'), line.lastIndexOf('L')].map((x) => rim + (x + 0.5) * tile)
  const signals = [
    [stripes[0] + 17, middle + tile / 2],
    [stripes[1] + 17, middle - tile / 2 - lightHeight],
  ]
  return { middle, stripes, signals }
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
    len = [21, 23, 23, 25, 22][id],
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

export function paintStreet(ctx: Context, { middle, stripes, signals }: Street) {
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
export function streetTraffic(ctx: Context, street: Street, ms: number, reduced: boolean) {
  const { middle, stripes, signals } = street
  const spacing = stripes[1] - stripes[0]
  const signal = trafficLight(ms)
  const phase = signal === 'red' ? 0 : signal === 'flash' ? 1 : 2
  for (const [x, y] of signals) miniLight(ctx, x, y, phase)
  // Start the animation at the beginning of pedestrian red.
  const time = ms + 2000
  const t = time % 6000
  const progress = reduced ? 1 : Math.min(1, t / 2000)
  // Groups stop one crossing apart. Their different gaps never close on a pedestrian.
  const n = Math.floor(time / 6000),
    travel = progress * progress * (3 - 2 * progress) * spacing
  ctx.save()
  ctx.beginPath()
  ctx.translate(0, middle)
  ctx.rect(rim + 4, -11, width - 8, 22)
  ctx.clip()
  for (let j = -3; j <= 4; j++) {
    const group = n - j,
      seed = ((group % 17) + 17) % 17
    const offsets = seed % 3 === 0 ? [0, 37 + (seed % 10)] : [0, 31 + (seed % 5), 65 + (seed % 3)]
    for (let k = 0; k < offsets.length; k++) {
      // A shorter block holds fewer cars. Leave clearance for the rear
      // bumper, braking lights and the preceding pedestrian crossing.
      if (offsets[k] > spacing - 52) break
      const x = Math.round(stripes[0] - 27 + spacing * j + travel - offsets[k])
      if (x < -15 || x > 270) continue
      car(ctx, x, (seed * 3 + k * 2 + Math.floor(seed / 3)) % 5, reduced || t > 1470 || t < 200)
    }
  }
  ctx.restore()
}
export function waitingArrow(ctx: Context, player: Pos, dir: Dir, time: number) {
  const { r: rect } = painter(ctx)
  const x = rim + (player.x + 0.5) * tile
  const y = rim + (player.y + 0.5) * tile
  const side = dir === 'down' ? -1 : 1
  ctx.save()
  ctx.globalAlpha = 0.79 + 0.21 * Math.cos(time / 140)
  rect('#ffdb6b', x - 9, y - side * 12 - 1, 18, 2)
  ctx.translate(x, y + (side === -1 ? -28 : 22) + Math.round(1.5 * Math.sin(time / 130)))
  if (dir === 'down') ctx.rotate(Math.PI)
  for (let i = 0; i < 6; i++) {
    rect(navy, -i, -6 + i, 2 * i + 1, 3)
    rect(navy, -3, -1, 7, 8)
  }
  for (let i = 0; i < 4; i++) rect(yellow, -i, -4 + i, 2 * i + 1, 2)
  rect(yellow, -2, 0, 5, 5)
  ctx.restore()
}
