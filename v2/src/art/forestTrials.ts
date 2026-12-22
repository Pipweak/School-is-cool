import { ink as p, painter, dice } from './pixels'
export function silk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  phase: 'idle' | 'pull' | 'snap' | 'catch',
  mx: number,
  my: number,
  age: number,
  front: boolean,
) {
  const { r, box } = painter(ctx)
  const caught = phase === 'catch',
    pull = phase === 'pull',
    snap = phase === 'snap'
  if (front && (phase === 'idle' || (snap && age > 270))) return
  const X = mx - x,
    Y = my - y
  const t = snap ? Math.min(1, age / 240) : 0
  const bend = snap ? 1 - t : pull ? 1 : 0
  const wobble = caught ? Math.sin(age / 35) * Math.max(0, 1 - age / 380) * 3 : 0
  const cx = Math.round((X / 9) * bend),
    cy = Math.round(((Y - 9) / 9) * bend + (caught ? 4 + wobble : 2 * bend))
  function thread(c: string, a: number, b: number, u: number, v: number, sag = 0) {
    const n = Math.max(1, Math.abs(u - a), Math.abs(v - b))
    for (let i = 0; i <= n; i++) {
      const k = i / n
      r(c, a + (u - a) * k, b + (v - b) * k + sag * 4 * k * (1 - k))
    }
  }
  ctx.save()
  ctx.translate(x, y)
  if (!front) {
    const ends = [
      [0, -10],
      [9, -9],
      [10, 0],
      [9, 9],
      [0, 10],
      [-9, 9],
      [-10, 0],
      [-9, -9],
    ]
    for (const d of [1, 0]) {
      const C = d ? p.grape : p.snow
      for (const [a, b] of ends) thread(C, cx, cy + d, a, b + d)
      for (const scale of [0.32, 0.61, 0.86]) {
        const rim = ends.map(([a, b]) => [
          Math.round(cx + (a - cx) * scale),
          Math.round(cy + (b - cy) * scale),
        ])
        rim.forEach(([a, b], i) => {
          const [u, v] = rim[(i + 1) % 8]
          const l = Math.round((a + u) * 0.43),
            m = Math.round((b + v) * 0.43)
          thread(d ? p.iris : p.foam, a, b + d, l, m + d)
          thread(d ? p.iris : p.foam, l, m + d, u, v + d)
        })
      }
    }
    for (const [a, b] of ends) {
      box(p.grape, a - 1, b - 1, 3, 3)
      r(p.violet, a, b)
      r(p.snow, a, b - 1)
    }
    const n = Math.floor(time / 210) % 8,
      [a, b] = ends[n]
    r(p.snow, a * 0.76 - 1, b * 0.76, 3)
    r(p.snow, a * 0.76, b * 0.76 - 1, 1, 3)
  } else {
    for (let i = -1; i <= 1; i++) {
      const q = snap ? Math.max(0, Math.min(1, (age - (i + 1) * 30) / 175)) : 0
      if (q === 1) continue
      const a = i * 8,
        b = i ? 7 : -8
      const u = X + i * 4,
        v = Y - 1 - Math.abs(i)
      const sag = (1 + Math.sin(time / 29 + i)) * (snap ? 4 : pull ? 0.6 : 1.7)
      for (const d of [1, 0]) {
        const c = d ? p.grape : p.snow
        if (!q) thread(c, a, b + d, u, v + d, sag)
        else {
          const k = 0.62 * (1 - q) ** 2
          thread(c, a, b + d, a + (u - a) * k, b + (v - b) * k + d, sag)
          thread(c, u, v + d, u + (a - u) * k * 0.6, v + (b - v) * k * 0.6 + d, -sag)
          r(c, (a + u) * 0.5 + 6 * i * q, (b + v) * 0.5 - 8 * q + d, 2)
        }
      }
    }
    if (!snap || age < 66) {
      thread(p.iris, X - 5, Y - 1, X + 5, Y - 3)
      thread(p.snow, X - 5, Y - 2, X + 5, Y - 4)
    }
  }
  ctx.restore()
}
export function snowGuy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  age: number,
  dx: number,
  dy: number,
) {
  const { r, box, sprite } = painter(ctx),
    end = 625
  if (age > end) return
  const clamp = (u: number) => Math.min(1, Math.max(0, u))
  const compress = age < 0 ? 0 : Math.sin(Math.PI * clamp(age / 120))
  const u = clamp((age - 83) / (end - 140)),
    fall = 4 * u * (1 - u)
  const w = Math.round(2 * compress),
    h = Math.round(3 * compress)
  const sway = Math.round(Math.sin(time * 0.0043)),
    lean = Math.round(compress * dx * 2)
  const headY = -2 + h - Math.round(4 * Math.sin(Math.PI * clamp((age - 68) / 181)))
  const headX = lean + Math.round(4 * u * dx)
  const colors = { b: p.wine, l: p.redLight, r: p.coral, d: p.brick, s: p.snow, w: p.shade, c: p.steel }
  ctx.save()
  ctx.translate(x, y)
  const alpha = ctx.globalAlpha
  ctx.globalAlpha = alpha * (1 - u)
  box(p.periwinkle, -7, 8, 16, 4, 2)
  box(p.frost, -8, 7, 16, 4, 2)
  r(p.foam, -6, 9, 10)
  ctx.globalAlpha = alpha * (1 - clamp((u - 0.35) * 2.1))
  for (const k of [-1, 1]) {
    ctx.save()
    ctx.translate(Math.round(k * (5 + 4 * u) + dx * 3 * u), Math.round(4 + h + 6 * u - 5 * fall))
    ctx.scale(k, 1)
    ctx.rotate((Math.round(u * 4) * Math.PI) / 2)
    sprite(['...b..', '...ob.', '..bobb', '.boob.', 'boob..', 'bb....'], { b: p.wine, o: p.cedar }, 0, -4)
    ctx.restore()
  }
  if (age < 216) {
    ctx.globalAlpha = alpha * (1 - clamp((age - 110) / 106))
    const b = Math.round(3 * clamp((age - 90) / 100))
    box(p.slate, -7 - w, h + b, 14 + 2 * w, 11 - h - b, 3)
    box(p.frost, -6 - w, h + b + 1, 12 + 2 * w, 9 - h - b, 2)
    box(p.shade, -6 - w, h + b + 1, 11 + 2 * w, 8 - h - b, 2)
    box(p.snow, -6 - w, h + b + 1, 10 + 2 * w, 7 - h - b, 2)
    for (const a of [4, 7]) r(p.navy, -1 + lean, a + Math.round(h / 2), 2, 2)
    r(p.steel, -1 + lean, 4 + Math.round(h / 2))
    box(p.slate, headX - 6, headY - 4, 12, 9, 3)
    box(p.shade, headX - 5, headY - 3, 10, 7, 2)
    box(p.snow, headX - 5, headY - 3, 9, 6, 2)
    for (const eye of [-3, 1]) {
      r(p.night, headX + eye, headY - 1, 1, h === 3 ? 1 : 2)
      r(p.rose, headX + eye + (eye < 0 ? -1 : 1), headY + 1, 2)
    }
    const sy = h + 1
    box(p.wine, lean - 6, sy - 1, 12, 4)
    r(p.coral, lean - 5, sy, 10, 2)
    r(p.redLight, lean - 4, sy, 6)
    r(p.brick, lean + 3, sy, 2, 2)
    for (let i = 0; i < 5; i++) {
      const v = sy + 2 + Math.round(i * 0.35 + Math.sin(0.005 * time + i * 0.5) * 0.8)
      r(p.wine, lean + 3 + i, v - 1, 1, 4)
      r(i === 3 ? p.cream : p.coral, lean + 3 + i, v, 1, 2)
    }
  }
  ctx.globalAlpha = alpha * (1 - clamp((u - 0.54) * 3))
  ctx.save()
  ctx.translate(Math.round(headX - 2 + dx * 6 * u), Math.round(headY + 1 + 10 * u + dy * 3 * u - 3 * fall))
  ctx.rotate((Math.round(3 * u) * Math.PI) / 2)
  sprite(['..yyy', 'ooooo', '...b.'], { o: p.saffron, y: p.gold, b: p.oak }, -4, -1)
  ctx.restore()
  ctx.save()
  ctx.translate(
    Math.round(headX + u * (dx * 5 + 4)),
    Math.round(age < 83 ? headY - 4 : -5 + 14 * u - 7 * fall),
  )
  ctx.rotate((Math.round((dx || 1) * u * 4) * Math.PI) / 2)
  sprite(
    ['.....bbbb..', '...bblrrdb.', '..blrrrddbb', '..brrrdrddb', '.bbbbbbbbbb', 'bsssssssswb', '.bwwwwwwwb.'],
    colors,
    -6,
    -5,
  )
  box(p.steel, 3 + sway, -6, 4, 4)
  box(p.snow, 3 + sway, -6, 3, 3)
  ctx.restore()
  if (age >= 72) {
    const rnd = dice(2417)
    for (let i = 0; i < 22; i++) {
      const t = clamp((age - 72 - rnd(90)) / (end - 160 - rnd(120)))
      const a = rnd(628) / 100,
        v = 3 + rnd(9)
      const X = Math.round((1 - (1 - t) ** 2) * (Math.cos(a) * v + dx * 6)),
        Y = Math.round(
          (i % 3 === 0 ? -4 : 4) * (1 - t) +
            t * (9 + Math.sin(a) * 6 + dy * 5) -
            4 * t * (1 - t) * (3 + rnd(8)),
        )
      if (t <= 0 || t >= 1) continue
      ctx.globalAlpha = alpha * (1 - clamp((t - 0.53) / 0.47))
      const z = Math.ceil((1 - t) * (i % 4 === 0 ? 5 : 2))
      if (z > 2) {
        box(p.periwinkle, X - 2, Y - 2, z + 1, z + 1)
        box(p.snow, X - 2, Y - 2, z, z)
        r(p.shade, X, Y, z - 2)
      } else {
        r(p.deep, X, Y + 1, z, z)
        r(p.snow, X, Y, z, z)
      }
    }
  }
  ctx.restore()
}

export function timber(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  ascending: boolean,
  age: number,
  dx: number,
  dy: number,
  blocked: boolean,
) {
  const { r, sprite } = painter(ctx)
  const t = age < 0 ? 1 : Math.min(1, age / 285)
  const j = Math.round(Math.sin(t * 17) * (1 - t) * 1.6)
  const sign = ascending ? 1 : -1
  ctx.save()
  ctx.translate(x, y)
  ctx.save()
  ctx.translate(j * sign, j)
  ctx.scale(sign, 1)
  const wood = {
    n: p.wine,
    o: p.oak,
    b: p.sienna,
    s: p.peach,
    c: p.cedar,
    h: p.cream,
    f: p.snow,
    i: p.ice,
    a: p.deep,
  }
  for (let i = -8; i <= 8; i++) {
    const yi = -i
    r(p.periwinkle, i, yi + 2, 2, 3)

    r(p.wine, i, yi - 3, 2, 8)
    r(p.oak, i, yi - 2, 2, 5)
    r(p.peach, i, yi - 2, 2, 2)
    if (i % 5 === 0) r(p.sienna, i, yi, 2, 2)
    r(p.indigo, i, yi + 1, 2, 3)
    r(p.water, i, yi + 1, 2, 2)
    r(i % 5 === 0 ? p.snow : p.glint, i, yi + 1, 2)
    if (i < -3 || i > 3) r(p.snow, i, yi - 3, 2)
  }
  for (const k of [-1, 1]) {
    const a = k * 7
    sprite(['..nnn..', '.nhssn.', 'nscoocn', 'nscnocn', '.nscian', '..nian.', '...an..'], wood, a - 3, -a - 3)
  }
  const g = ((Math.floor(time / 110) + 8) % 34) - 9
  if (g >= -5 && g <= 5) {
    r(p.snow, g, -g + 1, 1, 3)
    r(p.snow, g - 1, -g + 2, 3)
  }
  ctx.restore()
  if (t < 1) {
    ctx.globalAlpha *= 1 - t * t
    for (let i = 0; i < 8; i++) {
      const s = (((blocked ? 3 : 10) * ((i % 3) + 1)) / 3) * t + 4
      const d = (i % 2 === 0 ? 1 : -1) * (2 + t * ((i % 4) + 2))
      const u = dx * s + dy * d,
        v = dy * s + dx * d - 9 * t * (1 - t)
      r(p.deep, u, v + 1, 1 + (i % 2))
      r(p.snow, u, v, 1 + (i % 2))
    }
  }
  ctx.restore()
}
