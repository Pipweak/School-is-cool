import type { Dir, Pos } from '../contracts'
import { ink as p, painter } from './pixels'
// Hand-cut ice profile in the same native pixels as the V2 terrain.
export function floe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  phase: 'idle' | 'land' | 'drift',
  age: number,
  blocked: boolean,
  { x: dx, y: dy }: Pos,
) {
  const { r, box, sprite } = painter(ctx)
  const drifting = phase === 'drift',
    landing = phase === 'land'
  const drift = Math.min(1, age / 380),
    step = Math.min(1, age / 410)
  const bob = Math.round(Math.sin(time / 410) * 0.63)
  const sink = landing
    ? Math.round(2 * Math.sin(Math.PI * step))
    : drifting
      ? -Math.round(Math.sin(Math.PI * drift))
      : 0
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  const weight = ctx.globalAlpha
  // A narrow gap of open water and a turquoise underside, never a square tile.
  box(p.seam, -12, -9, 24, 20, 6)
  box(p.deep, -11, -9, 22, 20, 5)
  r(p.aqua, -7, 10, 4)
  r(p.ice, 3, 10, 4)
  const streak = (color: string, u: number, v: number, length: number) => {
    for (let i = 0; i < length; i++) r(color, (u + i) * dx - v * dy, (u + i) * dy + v * dx)
  }
  const ripple = (color: string, u: number, v: number, length: number) => {
    for (let i = 0; i < length; i++) streak(color, u, v + i, 1)
  }
  if (landing && step < 1) {
    ctx.globalAlpha = weight * (1 - step)
    const rad = 8 + Math.round(4 * step)
    for (const side of [-1, 1]) {
      r(p.water, -5, side * (rad - 1), 10)
      r(p.foam, -4, side * (rad - 1), 8)
      for (const end of [-1, 1]) {
        r(p.seam, end * (rad - 2), side * 6, 2)
        r(p.snow, end * (rad - 2), side * 6)
      }
    }
  }
  ctx.globalAlpha = weight
  ctx.save()
  ctx.translate(0, bob + sink)
  sprite(
    [
      '......nnnnnnnn......',
      '...nnnwwwwwwwwnn....',
      '..nwwwwwggggggwwnn..',
      '.nwwwwgggggiigggwwn.',
      '.nwgggggggiissgggwn.',
      'nwwgggiiiiiiggggggwn',
      'nwgiiiiiiiiiggggggwn',
      'nwgiiiiigggggggggwnn',
      'nwgiggggggggggggiwwn',
      '.nwigggggggggiigggwn',
      '.nwwggggggggisiggwnn',
      '..nwgggggiiisigwwncn',
      '..nnwwwgggiiiiwnnccn',
      '...nccnwwwwwwwncccn.',
      '....ncnnccccccccnn..',
      '.....nnncccacnnn....',
      '........nnnnn.......',
    ],
    { n: p.indigo, w: p.snow, g: p.glint, i: p.ice, s: p.seam, c: p.water, a: p.aqua },
    -10,
    -9,
  )
  r(p.foam, -6, -5, 3)
  r(p.foam, -8, -4, 3)
  r(p.foam, 3, 0, 2)
  r(p.aqua, 3, 4, 1, 2)
  r(p.ice, -1, 5, 1, 2)
  r(p.ice, -4, 4)
  if ((time + 360) % 2600 < 250) {
    r(p.snow, -5, -5, 1, 3)
    r(p.snow, -6, -4, 3)
  }
  // Recessed blue arrow, with the natural facets preserved around it.
  ctx.translate(0, -1)
  ctx.transform(dx, dy, -dy, dx, 0, 0)
  sprite(
    [
      '.....sd...',
      '.....sbd..',
      'sdddddbbd.',
      'sbbbbbbbbd',
      'slllllbblt',
      '.ttttsblt.',
      '.....slt..',
      '......t...',
    ],
    { d: '#1d5079', b: '#296992', l: '#3883a9', s: '#99dcec', t: '#8dd8eb' },
    -5,
    -4,
  )
  ctx.restore()
  // Moving glints flow past both edges. Short streaks leave a darker trailing end.
  {
    for (const side of [-1, 1])
      for (let j = 0; j < 2; j++) {
        const k = (time / 1170 + 0.5 * j + 0.18 * side + 1) % 1
        const u = Math.round(-10 + 17 * k),
          v = side * (j === 1 ? 10 : 9)
        ctx.globalAlpha = weight * Math.min(1, k * 6, (1 - k) * 6)
        streak(p.deep, u - 1, v, 5)
        streak(p.seam, u, v, 3)
        streak(p.foam, u + 2, v, 2)
        streak(p.snow, u + 1, v - side, 1)
      }
  }
  if (!blocked || drifting) {
    for (let j = 0; j < 2; j++) {
      const k = (time / (drifting ? 540 : 1460) + j * 0.5) % 1
      ctx.globalAlpha = weight * (1 - k * 0.88)
      for (const side of [-1, 1]) {
        const u = -5 - Math.round(k * (drifting ? 5 : 4))
        for (let i = 0; i < 4; i++) {
          const v = side * (4 + i + Math.round(k * 2))
          const edge = Math.max(-11, u - i)
          streak(p.deep, edge, v, 3)
          streak(i % 2 ? p.foam : p.snow, edge, v, 2)
        }
      }
    }
  }
  if (drifting && drift < 1) {
    ctx.globalAlpha = weight * Math.sin(drift * Math.PI)
    ripple(p.deep, 11, -4, 9)
    ripple(p.foam, 10, -4, 9)
    for (const side of [-1, 1]) {
      streak(p.snow, 9, side * 5, 2)
      streak(p.ice, 8, side * 6, 2)
      streak(p.deep, -11, side * 5, 2)
      streak(p.foam, -10, side * 5, 2)
    }
  }
  ctx.restore()
}

export function cub(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  dir: Dir,
  phase: 'run' | 'stop' | 'idle',
  age: number,
) {
  const { r, box, sprite } = painter(ctx)
  const colors = {
    n: p.wine,
    b: p.night,
    o: p.saffron,
    g: p.gold,
    w: p.cream,
    f: p.snow,
    c: p.peach,
    a: p.oak,
    t: p.sienna,
  }
  const run = phase === 'run',
    stop = phase === 'stop' && age < 270
  const side = dir === 'left' || dir === 'right',
    rear = dir === 'up'
  const stride = Math.floor(age / 59) % 4
  const skid = stop ? Math.sin((Math.PI * age) / 270) : 0
  const blink = !rear && !run && (time % 3370 < 128 || skid > 0.68)
  const flick = time % 4810 > 4440 && time % 4810 < 4640
  const bounce = run
    ? [0, -1, 0, -1][stride]
    : stop
      ? Math.round(skid)
      : Math.round((Math.sin(time / 356) - 1) * 0.37)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (dir === 'left') ctx.scale(-1, 1)
  const weight = ctx.globalAlpha
  ctx.globalAlpha = weight * 0.64
  box(p.frost, side ? -9 : -7, 5, side ? 18 : 14, 4, 2)
  r(p.periwinkle, -4, 7, 9)
  ctx.globalAlpha = weight
  if (stop) {
    ctx.globalAlpha = weight * (1 - age / 270)
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? -1 : 1
      const u = 3 + Math.round(((4 + (i % 3)) * age) / 270)
      const v = 6 - Math.round(((i % 3) + 1) * skid)
      r(p.aqua, side ? u + s : s * u, v + 1, 2)
      r(p.snow, side ? u + s : s * u, v, 2)
    }
    ctx.globalAlpha = weight
  }
  ctx.translate(0, bounce)
  function tail() {
    // The brush pivots at its root, the white tip follows with a delay.
    const wag = run ? Math.sin(age / 57) : Math.sin(time / 344)
    const tufts = []
    for (let j = 0; j <= 8; j++) {
      const t = j / 8
      const tx = side ? -3 - t * 7 : (rear ? 1 : -2) + (rear ? 1 : -1) * (Math.sin(t * 2) * 5 + wag * t * 2)
      const ty = side
        ? run
          ? 3 - t * 2 + wag * t * 1.6
          : 4 - t * (6 + 2 * wag)
        : rear
          ? 2 + t * 5
          : 4 - t * (6 + 2 * wag)
      tufts.push([Math.round(tx), Math.round(ty), j === 8 ? 1 : j < 2 || j >= 6 ? 2 : 3])
    }
    for (const outline of [true, false])
      tufts.forEach(([a, b, size], i) => {
        const k = size - (outline ? 0 : 1)
        box(
          outline ? p.wine : i > 5 ? p.cream : i > 1 ? p.saffron : p.oak,
          a - k,
          b - k,
          1 + k * 2,
          1 + k * 2,
          Math.min(k, 1),
        )
        if (!outline && k) r(i > 5 ? p.snow : p.gold, a - k + 1, b - k, k)
      })
  }
  if (!rear) tail()
  const leg = run ? [-1, 0, 1, 0][stride] : 0
  for (const sign of [-1, 1]) {
    const offset = side ? sign * leg : 0
    const foot = side ? 0 : sign * leg
    const ax = sign * (side ? 3 : 2) + offset + (stop && side ? 1 : 0)
    r(p.wine, ax - 1, 3, 3, 4 + foot)
    r(p.oak, ax, 3, 1, 2 + foot)
    r(p.night, ax - 1 + (side ? 1 : 0), 6 + foot, 3)
  }
  if (side) {
    sprite(
      [
        '..nnnnnnnn..',
        '.nggggggoon.',
        'ngooooooocwn',
        'nooooooocwwn',
        'naaoooocwwn.',
        '.ntaaacwwn..',
        '..nnnnnnn...',
      ],
      colors,
      -6,
      -1,
    )
  } else {
    sprite(
      ['..nnnnn..', '.ngggggn.', 'nooooooon', 'noowwwoon', 'naowwwon.', '.naowon..', '..nnnnn..'],
      rear ? { ...colors, w: p.saffron } : colors,
      -4,
      -1,
    )
  }
  const hy = -9 + (stop ? 1 : 0)
  if (side) {
    sprite(
      [
        '.b.....b...',
        '.bn...bn...',
        '.ncnnnan...',
        '.ncoggon...',
        'nooggggon..',
        'naooooobon.',
        '.nwcwoobwbb',
        '..nwwwwwwn.',
        '...nwwwnn..',
        '....nnn....',
      ],
      colors,
      0,
      hy,
    )
    if (blink) {
      r(p.saffron, 7, hy + 5)
      r(p.night, 6, hy + 6, 2)
    }
    if (flick && !run) r(p.wine, 0, hy + 1)
  } else {
    const hx = -6
    const face = rear
      ? [
          '.b.........b.',
          '.bn.......nb.',
          '.ntnnnnnnntn.',
          '.naogggggoan.',
          '.nogggggggon.',
          'nooooooooooon',
          'naoooooooaoan',
          '.naaaaaaaaan.',
          '..nncccccnn..',
          '....nnnnn....',
        ]
      : [
          '.b.........b.',
          '.bn.......nb.',
          '.ncnnnnnnncn.',
          '.ncogggggocn.',
          '.noogggggoon.',
          'nooboooooboon',
          'nwcbwooowbcwn',
          '.nwwwwbwwwwn.',
          '..nnwwwwwnn..',
          '....nnnnn....',
        ]
    sprite(face, colors, hx, hy)
    if (blink) {
      for (const sx of [-3, 3]) {
        r(p.saffron, sx, hy + 5)
        r(p.night, sx - 1, hy + 6, 2)
      }
    }
    if (flick && !run) r(p.wine, -6, hy + 1)
  }
  if (rear) tail()
  ctx.restore()
}
