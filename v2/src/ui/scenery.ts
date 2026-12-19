import { dice, ink, painter, surface } from '../art/pixels'
import type { Biome } from '../contracts'

// A little theatre behind the rink. Draw each panorama once at native pixel
// scale, then let the browser crop it around the live board at any aspect ratio.
const cache = new Map<Biome, string>()
export function backdrop(place: Biome) {
  if (place === 'village') return 'var(--winter)'
  const cached = cache.get(place)
  if (cached) return cached
  const forest = place === 'forest'
  const city = place === 'city'
  const rand = dice(forest ? 241 : city ? 633 : 379)
  const w = 512,
    h = 288
  const ctx = surface(w, h)
  const { r, box } = painter(ctx)
  const sky = ctx.createLinearGradient(0, 0, 0, 180)
  const colors = forest
    ? ['#223d78', '#58afc0', '#ffdbab']
    : city
      ? ['#42376c', '#c4719b', '#ffcb8d']
      : ['#3669b9', '#86c8eb', '#fff2db']
  colors.forEach((c, i) => sky.addColorStop(i / 2, c))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 180; i++) r(ink.pearl, rand(w), rand(110))
  const sun = city ? 422 : 76
  for (let v = -19; v <= 19; v++) {
    const span = Math.round(Math.sqrt(370 - v * v))
    r(ink.cream, sun - span, 82 + v, span * 2)
  }
  for (let i = 0; i < 42; i++) {
    const x = rand(w),
      y = rand(115)
    ctx.globalAlpha = 0.14 + rand(12) / 100
    for (let j = 0; j < 10; j++) box(ink.cream, x + rand(60) - 35, y + rand(8), rand(41) + 5, 2 + rand(3))
  }
  ctx.globalAlpha = 1
  for (let range = 0; range < 3; range++) {
    let drift = 0
    for (let x = 0; x < w; x++) {
      drift = drift * 0.92 + rand(5) - 2
      const crest =
        120 +
        17 * range +
        Math.round(Math.sin(x * 0.036 + range * 2) * 17 + Math.cos(x * 0.061 + range) * 7 + drift)
      r(
        (forest
          ? ['#78a7bb', '#538ba3', '#336a8a']
          : city
            ? ['#b28cb2', '#8c779f', '#636491']
            : ['#a0bbe1', '#81a1d0', '#6185b8'])[range],
        x,
        crest,
        1,
        h - crest,
      )
      if (!range && crest < 117) r(city ? ink.pink : ink.shade, x, crest, 1, Math.min(10, 117 - crest))
    }
  }
  const pine = (x: number, y: number, height: number, deep: string, light: string) => {
    const half = Math.floor(height / 5)
    r(deep, x - 1, y - height, 3, height)
    for (let k = 0; k < 5; k++) {
      const span = Math.ceil((half * (k + 2)) / 6)
      for (let j = 0; j <= span; j++) {
        const yy = y - height + Math.round(k * height * 0.147) + j * 2
        const edge = rand(3)
        r(deep, x - j, yy, j * 2 + 1, 4 + edge)
        r(light, x - j, yy, j + 1 + edge, 2)
        if (j > 2 && j < span - 1) r(light, x + j - 1, yy, 2, 2)
      }
    }
  }
  if (city) {
    for (let d = 0; d < 2; d++) {
      for (let x = -4; x < w;) {
        const width = 12 + rand(20) + 8 * d
        const y = 55 + rand(60) + d * 40
        const wall = d ? ['#41416c', '#564673', '#65486c'][rand(3)] : '#796491'
        r(wall, x, y, width, 182 - y)
        r(wall, x + 3, y - 4, width - 9, 4)
        if (rand(3) === 1) r(wall, x + 5, y - 21, 2, 20)
        r(ink.shade, x, y, width, 2)
        r(ink.periwinkle, x + width - 3, y + 2, 2, 178 - y)
        for (let j = y + 6; j < 168; j += 9)
          for (let i = x + 3; i < x + width - 4; i += 6) {
            const warm = rand(5) < 2
            r(warm ? ink.peach : ink.steel, i, j, 3, 5)
            if (warm) r(ink.cream, i, j, 3, 2)
          }
        x += width + rand(4)
      }
    }
  } else {
    for (let i = 0; i < 125; i++)
      pine(
        rand(w),
        170 + rand(12),
        15 + rand(forest ? 76 : 38),
        forest ? '#245374' : '#416b9b',
        forest ? '#598fa3' : '#82a7cf',
      )
  }
  // Ripples reflect the lit windows and the treeline.
  const lake = ctx.createLinearGradient(0, 178, 0, h)
  lake.addColorStop(0, city ? '#c995b1' : '#8cc6db')
  lake.addColorStop(1, city ? '#3e4473' : '#33669c')
  ctx.fillStyle = lake
  ctx.fillRect(0, 178, w, h - 178)
  ctx.globalAlpha = 0.45
  for (let y = 178; y < h; y++) ctx.drawImage(ctx.canvas, 0, 177 - (y - 178), w, 1, rand(9) - 4, y, w, 1)
  for (let i = 0; i < 600; i++) r(rand(3) ? ink.frost : ink.pearl, rand(w), 178 + rand(110), 2 + rand(14), 1)
  ctx.globalAlpha = 1
  if (forest) {
    for (let i = 0; i < 22; i++) pine(rand(w), 183 + rand(46), 56 + rand(63), ink.forest, ink.periwinkle)
    for (const x of [10, 49, 459, 503]) pine(x, 250, 137 + rand(46), ink.night, ink.frost)
  } else {
    for (let x = -10; x < w; x += 62) {
      r(ink.slate, x, 165, 9, 46)
      box(ink.navy, x - 3, 200, 15, 9)
      for (let i = 0; i < 54; i++) {
        const rise = Math.round(20 * Math.sqrt(1 - ((i - 27) / 27) ** 2))
        r(ink.navy, x + 9 + i, 162, 1, 28 - rise)
        r(ink.slate, x + 9 + i, 164, 1, 22 - rise)
      }
    }
    r(ink.navy, 0, 156, w, 7)
    r(ink.shade, 0, 155, w, 2)
    for (let x = 0; x < w; x += 8) r(ink.slate, x, 149, 2, 7)
    r(ink.slate, 0, 148, w, 2)
    r(ink.snow, 0, 147, w)
    for (let x = 26; x < w; x += 62) {
      r(ink.navy, x, 135, 2, 22)
      box(ink.navy, x - 3, 130, 8, 10)
      box(ink.glow, x - 2, 132, 6, 6)
      r(ink.pearl, x - 3, 129, 8, 2)
    }
  }
  for (let x = 0; x < w; x++) {
    const bank = 237 + Math.round(Math.sin(x / 37) * 7 + Math.sin(x / 13) * 2) + rand(3)
    r(ink.shade, x, bank, 1, 60)
    r(ink.periwinkle, x, bank + 6 + rand(3), 1, 58)
    r(ink.frost, x, bank + 13 + rand(4), 1, 52)
  }
  for (let i = 0; i < 300; i++) r(ink.pearl, rand(w), 260 + rand(30), rand(6) + 1)
  for (let i = 0; i < 270; i++) box(ink.snow, rand(w), rand(h), 2, 2)
  const url = 'url("' + ctx.canvas.toDataURL() + '")'
  cache.set(place, url)
  return url
}
