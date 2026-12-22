import { ink as p, painter } from './pixels'
export function lift(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cx: number,
  cy: number,
  gx: number,
  gy: number,
  time: number,
  age: number,
) {
  const { r, box } = painter(ctx)
  const smooth = (n: number) => {
    n = Math.min(1, Math.max(0, n))
    return n * n * (3 - 2 * n)
  }
  const down = smooth((age - 85) / 406)
  const click = age >= 35 && age < 129 ? 1 : 0
  const settle = age >= 484 && age < 530 ? 1 : 0
  const lock = age >= 530
  const drive = Math.round(down * 14)
  const bolt = (a: number, b: number, lit: boolean) => {
    r(p.forest, a, b, 2, 2)
    r(lit ? p.jade : p.periwinkle, a, b, 2)
    r(lit ? p.foam : p.pearl, a, b)
    r(lit ? p.spruce : p.steel, a, b + 1)
  }
  // Wooden boards with bevelled leading edges, grain and flush fasteners.
  function boards(u: number, v: number, h: number, icy: boolean) {
    r(p.sienna, u - 9, v, 18, h)
    for (let line = 0; line < h; line += 4) {
      const n = Math.min(4, h - line),
        z = v + line
      r(p.peach, u - 9, z, 18)
      if (n >= 2) r(p.cedar, u - 9, z + 1, 18, n === 2 ? 1 : n - 2)
      if (n > 2) r(p.oak, u + (((line / 4) * 7) % 10) - 7, z + 2, 4)
      if (n > 2) for (const dx of [-8, 7]) r(p.sienna, u + dx, z + 1)
      if (icy && n >= 4) {
        r(p.skin, u + (((line / 4) * 3) % 7) - 4, z, 6)
        r(p.cream, u + (((line / 4) * 3) % 7) - 4, z, 3)
      }
    }
  }
  function hatch(u: number, v: number, isPit: boolean) {
    box(p.seam, u - 12, v - 9, 24, 21, 2)
    box(p.indigo, u - 12, v - 10, 24, 21, 2)
    box(p.night, u - 11, v - 10, 22, 20, 1)
    if (isPit) {
      const liftH = Math.min(18, Math.max(0, Math.round(20 * down) - settle - 2))
      const top = v + 9 - liftH
      if (liftH < 18) {
        // The exposed wall of the shaft darkens below the icy lip.
        for (let j = 0; j < 18 - liftH; j++) {
          const a = v - 9 + j
          r(j < 2 ? p.deep : j < 5 ? p.indigo : j < 8 ? p.navy : p.night, u - 9, a, 18)
          for (const dir of [-1, 1]) {
            const at = u + (dir === -1 ? -8 : 6)
            r(p.night, at, a, 2)
            r((j + drive) % 4 === 0 ? p.periwinkle : p.steel, at + (((j + drive) >> 1) & 1), a)
          }
        }
        if (liftH < 14) {
          r(p.aqua, u - 5, v - 9, 2, 2)
          r(p.ice, u - 5, v - 7)
          r(p.ice, u + 2, v - 9, 3)
        }
      }
      if (liftH > 0) {
        boards(u, top, liftH, true)
        r(p.cream, u - 8, top, 16)
        if (liftH > 3) for (const dx of [-9, 7]) bolt(u + dx, top + 1, lock)
      }
    } else {
      // Recessed mint pressure pad, retaining the V2 square motif.
      const z = v + click + Math.round(3 * down)
      r(p.pine, u - 9, v - 8, 18, 17)
      box(p.forest, u - 9, z - 9, 18, 15, 2)
      box(p.mint, u - 9, z - 10, 18, 15, 2)
      r(p.jade, u - 7, z - 10, 14, 2)
      r(p.spruce, u - 7, z + 3, 14)
      for (const dx of [-8, 6]) for (const offset of [-8, 1]) bolt(u + dx, z + offset, true)
      box(p.pine, u - 5, z - 8, 10, 11, 1)
      box(p.forest, u - 5, z - 8, 10, 10, 1)
      box(p.jade, u - 4, z - 7, 8, 8, 1)
      box(p.foam, u - 4, z - 7, 8, 7, 1)
      r(p.spruce, u - 2, z - 5, 4, 4)
      r(p.mint, u - 2, z - 4, 4, 3)
      for (let i = 0; i < 3; i++) r(p.mint, u - 6 + i * 5, v + 7, 3)
    }
    for (const dx of [-12, 9]) {
      const a = u + dx
      box(p.forest, a, v - 9, 3, 18, 1)
      r(lock ? p.mint : p.spruce, a + 1, v - 8, 1, 16)
      for (let j = 0; j < 14; j += 4) {
        const dy = (j + drive * (isPit ? -1 : 1) + 16) % 16
        r(lock ? p.jade : p.mint, a + 1, v - 8 + dy)
      }
      for (const dy of [-9, 6]) {
        r(p.pine, a, v + dy, 3, 3)
        bolt(a, v + dy, lock)
      }
    }
    for (const dx of [-9, 4]) {
      r(p.glint, u + dx, v - 11, 5)
      r(p.snow, u + dx + 1, v - 11, 3)
      r(p.ice, u + dx + 2, v - 10, 2)
    }
    r(p.foam, u - 8, v + 9, 6)
    r(p.ice, u - 6, v + 10, 3)
    r(p.ice, u + 6, v + 9, 3)
  }
  hatch(x, y, false)
  hatch(gx, gy, true)
  // Keep the lid visible as the front brace slips behind the lip of the shaft.
  const a = Math.round(cx),
    b = Math.round(cy)
  const top = b - 11 + click + Math.round(down * 3) + settle
  const depth = Math.min(18, 5 + Math.round(down))
  const edge = top + depth
  const bottom = b + 9
  if (age < 0) box(p.deep, a - 8, b + 7, 18, 4, 2)
  box(p.night, a - 10, top - 1, 20, bottom - top + 2, 1)
  boards(a, top, depth, false)
  if (edge < bottom) {
    r(p.wine, a - 9, edge, 18, bottom - edge)
    for (let i = 0; edge + 1 + i < bottom; i++) {
      const z = edge + 1 + i
      r(p.oak, a - 9, z, 18)
      for (const dx of [-9, 7]) r(p.cedar, a + dx, z, 2)
      for (const dx of [-7, -3, 2, 6]) r(p.sienna, a + dx, z)
      if (i < 2 || i >= 11) {
        r(i === 0 || i === 11 ? p.peach : p.cedar, a - 9, z, 18)
        if (i === 1 || i === 12) for (const dx of [-8, 7]) r(p.wine, a + dx, z)
      } else {
        const k = Math.round(((i - 2) * 10) / 8)
        for (const dx of [-6 + k, 4 - k]) {
          r(p.sienna, a + dx - 1, z, 4)
          r(p.peach, a + dx, z, 2)
        }
      }
    }
  }
  if (age >= 0) {
    r(p.pine, x - 8, y + 9, 16)
    r(lock ? p.jade : p.mint, x - 7, y + 9, 14)
    if (lock) {
      r(p.snow, x - 8, top, 5)
      r(p.ice, x - 7, top + 1, 3)
    }
  }
  if (lock) {
    const u = gx,
      v = gy
    r(p.glint, u - 9, v - 9, 6)
    r(p.foam, u - 9, v - 8, 3)
    r(p.ice, u - 9, v - 7, 2)
    r(p.glint, u + 6, v + 8, 3)
    r(p.snow, u + 7, v + 7, 2)
    r(p.ice, u + 8, v + 6)
    r(p.skin, u + 2, v - 4, 3)
    r(p.cream, u + 3, v - 5, 3)
    r(p.glint, u - 5, v + 3, 3)
    r(p.cream, u - 6, v + 4, 2)
    // A broken glint travelling across the frozen top of the timber.
    const k = Math.floor(((time + 250) % 2600) / 47)
    for (let i = -7; i <= 7; i++) {
      const dx = k - 11 - Math.floor(i / 2)
      if (Math.abs(dx) < 8 && i % 4 !== 2) r(i & 1 ? p.cream : p.skin, u + dx, v + i, 2)
    }
  }
  if (age > 410 && age < 827) {
    for (let i = 0; i < 12; i++) {
      const t = (age - 410 - ((i * 19) % 85)) / 318
      if (t < 0 || t > 1) continue
      const remote = i >= 6
      const u = (remote ? gx : x) + (i % 2 ? 1 : -1) * (8 + 3 * t)
      const v = (remote ? gy : y) + 7 - ((i * 7) % 13) - (2 + (i % 4)) * 4 * t * (1 - t)
      r(i % 3 ? p.snow : p.aqua, u, v, t < 0.37 && i % 2 ? 2 : 1)
    }
  }
}
