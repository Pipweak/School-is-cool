import type { Dir } from '../contracts'
import { ink as p, painter, surface } from './pixels'

const cap = [
  '.......nnnn.......',
  '......nffwfn......',
  '......nwwgwn......',
  '.....nnnllnnn.....',
  '...nnggggggttnn...',
  '..ngggggggggtttn..',
  '.ngwwggggggggttln.',
  '.ngwgggggggggtlln.',
  'ntgggggggggggttlln',
  'nnnllllllllllllnnn',
  'ngwgwggtggtggtgttn',
  'ngwgwggtggtggtgttn',
  '.nnttttttttttllnn.',
]
const face = [
  '.nnnnnnnnnnnnnn.',
  'nnsnsnsssnssnsnn',
  'nssbbbbbbbbbbsnn',
  'nsbbnnbbbbnnbsnn',
  'nsbbnnbbbbnnbsnn',
  '.nbbrbbnnbbrbbn.',
  '..nnbbbbbbbbnn..',
  '....nnnnnnnn....',
]
const profile = [
  '.nnnnnnnnnnnnnn.',
  'nssnnsnssnssnsnn',
  'nssssssbbbbbbbn.',
  'nsssbbbbbbbnnnb.',
  'nsssbbsbbbbnnbbn',
  '.nssbbrrbbbbbon.',
  '..nnnnbbbbbbbn..',
  '....nnnnnnnnn...',
]
const back = [
  '.nnnnnnnnnnnnnn.',
  'nssnnsssnsssnsnn',
  'nssnsssssssssnsn',
  'nsssssssssssnssn',
  'nsssssnsnssssssn',
  '.nnssnsnnssssnn.',
  '..nnnnnnnnnnnn..',
  '....nnnnnnnn....',
]
const pack = [
  '.nnnnnnnn.',
  'njjjjjjjjn',
  'njmmmmmmun',
  'nummwummun',
  'nuuuppuuun',
  'nummmmmmun',
  'nummmmmuun',
  'npuuuuuupn',
  '.nnnnnnnn.',
]
const colors = {
  n: p.night,
  s: p.wine,
  b: p.skin,
  r: p.redLight,
  o: p.oak,
  w: p.glow,
  f: p.snow,
  l: p.saffron,
  t: p.gold,
  g: p.sun,
  p: p.pine,
  u: p.spruce,
  m: p.mint,
  j: p.jade,
}

// A lavender hat and mint mittens keep the two skaters legible in motion.
const partnerColors = { ...colors, g: p.violet, t: p.iris, l: p.grape, w: p.snow }
const mikoColors = { ...partnerColors, g: p.jade, t: p.mint, l: p.pine }
export function portrait(ctx: CanvasRenderingContext2D, x: number, y: number, miko = false, blink = false) {
  const { r, box, sprite } = painter(ctx)
  box(p.night, x - 7, y + 6, 14, 5, 2)
  r(miko ? p.gold : p.brick, x - 6, y + 7, 12, 3)
  r(miko ? p.glow : p.coral, x - 5, y + 8, 9)
  sprite(face, colors, x - 8, y + 1)
  sprite(cap, miko ? mikoColors : colors, x - 9, y - 10)
  r(p.brick, x - 6, y - 2, 3, 3)
  r(p.snow, x - 6, y - 1, 3)
  r(p.snow, x - 5, y - 2, 1, 3)
  if (blink)
    for (const off of [-4, 2]) {
      r(p.skin, x + off, y + 4, 2, 2)
      r(p.night, x + off, y + 5, 2)
    }
}
const poses = ['idle', 'blink', 'lean', 'slide', 'wobble', 'stop', 'bump', 'hint', 'win', 'salute'] as const
type Pose = (typeof poses)[number]
const frames: Record<Pose, number> = {
  idle: 4,
  blink: 1,
  lean: 2,
  slide: 4,
  wobble: 3,
  stop: 3,
  bump: 4,
  hint: 4,
  win: 8,
  salute: 8,
}
const directions: Dir[] = ['down', 'right', 'up', 'left']
// Keep the highest jump and the longest scarf inside their own atlas cell.
const frameSize = 40
const anchorX = frameSize / 2
const anchorY = 26
const rowSize = Object.values(frames).reduce((n, m) => n + m, 0)

// Compose Mika in pixels at load time. The shared boot anchor is fixed even
// when head, scarf tip, mitten and backpack frames move independently.
function paintMika(
  ctx: CanvasRenderingContext2D,
  dir: Dir,
  pose: Pose,
  k: number,
  twin: boolean,
  hasBag: boolean,
  miko: boolean,
) {
  const { r, box, sprite } = painter(ctx)
  const sliding = pose === 'slide' || pose === 'wobble'
  const profileView = dir === 'left' || dir === 'right'
  const blink = pose === 'blink' || pose === 'bump' || pose === 'lean' || pose === 'win'
  const lean = pose === 'lean'
  const impact = pose === 'stop' || pose === 'bump'
  const up = dir === 'up'
  const celebrate = pose === 'win'
  const bob = sliding ? [0, 1, 0, -1][k] : pose === 'hint' ? [0, 1, -1, 0][k] : k === 1 ? 1 : 0
  const squat = lean ? k + 1 : impact ? [2, 2, 1, 0][k] : 0
  const jump = celebrate ? [1, 2, -1, -4, -5, -3, -1, 0][k] : 0
  const drift = profileView
    ? sliding
      ? -2
      : impact
        ? 2 - k
        : lean
          ? k + 1
          : 0
    : pose === 'wobble'
      ? [2, 0, -2][k]
      : 0
  ctx.save()
  ctx.translate(anchorX, anchorY - 19 + jump)
  if (dir === 'left') ctx.scale(-1, 1)
  const chest = 18 + Math.min(squat, 1)
  // A ripple travels down the scarf instead of moving it with the torso.
  function scarf() {
    const trail = sliding && profileView
    const sign = up ? 1 : -1
    const length = trail ? 13 : 10
    for (let i = length; i >= 0; i--) {
      const dx = sign * (i + 3)
      const phase = i * 0.56 - k * 1.5
      const dy = Math.round((trail ? -i * 0.19 : i * 0.37) + Math.sin(phase) * (sliding ? 1.3 : 0.7))
      const y = chest + dy - 2
      r(p.night, dx, y, 1, 5)
      if (i === length) continue
      r(i === length - 2 ? p.cream : miko ? p.gold : p.coral, dx, y + 1, 1, 2)
      r(miko ? p.saffron : p.brick, dx, y + 3)
    }
  }
  if (!up) scarf()

  // Boots and sole highlights
  for (const side of [-1, 1]) {
    const x = side * (sliding || lean ? 4 : 3) + (sliding && profileView ? 2 : 0)
    const y = 24 - (sliding && k < 2 === side < 0 ? 1 : 0)
    box(p.night, x - 3, y, 6, 4)
    r(p.slate, x - 2, y + 1, 4, 1)
    r(p.steel, x - 2, y + 1)
    r(p.frost, x - 2, y + 2, 4)
  }
  function mitten(side: number) {
    const saluting = pose === 'salute' && side === (twin ? -1 : 1)
    const wave = saluting || (celebrate && k > 1 && k < 7)
    const out = sliding || wave || impact
    const x = side * (saluting ? 10 + Math.round(2 * Math.sin(k * 1.6)) : out ? 9 : 6)
    const y = saluting
      ? 11 + Math.round(Math.cos(k * 1.6) * 2)
      : wave
        ? 13
        : sliding
          ? 17 + (side > 0 ? bob : -bob)
          : chest + 2
    box(p.night, side > 0 ? 4 : x, Math.min(chest, y), out ? 6 : 4, Math.abs(y - chest) + 4)
    r(p.slate, side > 0 ? 5 : x + 1, Math.min(chest, y) + 1, out ? 4 : 2, Math.abs(y - chest) + 2)
    box(p.night, x - 2, y, 5, 5)
    r(twin ? p.mint : p.coral, x - 1, y + 1, 3, 2)
    r(twin ? p.jade : p.redLight, x - 1, y + 1)
    r(twin ? p.pine : p.brick, x - 1, y + 3, 3)
  }
  if (!profileView) {
    mitten(-1)
    mitten(1)
  } else mitten(1)
  // Short wool duffel coat
  box(p.night, -6, chest - 2, 12, 10 - (chest - 18), 2)
  r(p.slate, -5, chest, 10, 24 - chest)
  r(p.navy, 2, chest, 3, 24 - chest)
  r(p.navy, 0, chest, 1, 24 - chest)
  r(p.periwinkle, -4, chest + 1, 1, 3)
  r(p.sun, 0, 21)
  r(p.gold, 0, 23)
  if (profileView) {
    if (hasBag) sprite(pack, colors, -9, chest - 2 + (sliding ? bob : 0))
    mitten(-1)
  } else if (up && hasBag) sprite(pack, colors, -5, chest - 1 + (sliding ? bob : 0))
  else if (hasBag) {
    r(p.pine, -5, chest, 2, 4)
    r(p.pine, 3, chest, 2, 4)
    r(p.jade, -5, chest, 1, 3)
    r(p.mint, 3, chest, 1, 3)
  }
  // Face and hat move on a different beat from the bag.
  const head = bob + squat
  const fx = drift - 8
  sprite(up ? back : profileView ? profile : face, colors, fx, 10 + head)
  if (!up && blink) {
    const eyes = profileView ? [11] : [4, 10]
    for (const eye of eyes) {
      r(p.skin, fx + eye, 13 + head, 2, 2)
      r(p.night, fx + eye - 1, 14 + head, 3)
      if (celebrate) r(p.night, fx + eye, 13 + head)
    }
  }
  if (!profileView && !up && (sliding || impact)) r(p.wine, drift - 1, 15 + head, 2, 2)
  if (!profileView && !up && celebrate) r(p.coral, drift - 2, 15 + head, 4, 1)
  sprite(cap, miko ? mikoColors : twin ? partnerColors : colors, drift - 9, head - 1)
  // Ivory stitched six-point snow emblem.
  const patchX = drift + (profileView ? 4 : -5)
  r(p.brick, patchX - 1, 7 + head, 3, 3)
  r(p.snow, patchX - 1, 8 + head, 3)
  r(p.snow, patchX, 7 + head, 1, 3)
  box(p.night, -7, 16 + squat, 14, 4)
  r(miko ? p.gold : p.coral, -6, 17 + squat, 12, 2)
  r(miko ? p.glow : p.redLight, -5, 17 + squat, 6)
  r(miko ? p.saffron : p.brick, 2, 18 + squat, 4)
  if (up) scarf()
  ctx.restore()
}

export function mikaAtlas(twin = false, hasBag = true, miko = false) {
  const c = surface(rowSize * frameSize, directions.length * frameSize)
  const start = {} as Record<Pose, number>
  let col = 0
  for (const pose of poses) {
    start[pose] = col
    for (let k = 0; k < frames[pose]; k++, col++)
      directions.forEach((d, row) => {
        c.save()
        c.translate(col * frameSize, row * frameSize)
        c.beginPath()
        c.rect(0, 0, frameSize, frameSize)
        c.clip()
        paintMika(c, d, pose, k, twin, hasBag, miko)
        c.restore()
      })
  }
  return (ctx: CanvasRenderingContext2D, x: number, y: number, dir: Dir, pose: Pose, k: number) => {
    const sx = (start[pose] + (k % frames[pose])) * frameSize
    ctx.drawImage(
      c.canvas,
      sx,
      directions.indexOf(dir) * frameSize,
      frameSize,
      frameSize,
      Math.round(x) - anchorX,
      Math.round(y) - anchorY,
      frameSize,
      frameSize,
    )
  }
}
