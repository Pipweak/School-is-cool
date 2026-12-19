import { ink as p, rim, tile, painter } from './pixels'

type Context = CanvasRenderingContext2D
const ink = '#402338',
  mahogany = '#682d39',
  caramel = '#af5836',
  honey = '#ed933b',
  butter = '#ffd46d',
  cream = '#fff1c7'
const bread = {
  n: ink,
  b: mahogany,
  s: caramel,
  o: honey,
  y: butter,
  w: cream,
  c: p.coral,
  r: p.brick,
  a: p.ice,
  t: p.pine,
  g: p.mint,
  f: p.forest,
}

// A scored sourdough loaf, an upright baguette and a raspberry tart.
const loaf = [
  '..bbbbbb..',
  '.booyyyyb.',
  'boywysyyyb',
  'byoyysosob',
  'bsoooooosb',
  '.bssssssb.',
  '..bbbbbb..',
]
const baguette = [
  '.bbb.',
  'byyyb',
  'bowyb',
  'byowb',
  'byyob',
  'bowyb',
  'byowb',
  'byyob',
  'bowyb',
  'byowb',
  'byyob',
  'boosb',
  '.bsb.',
]
const tart = ['..brb..', '.brcrb.', 'bwwwwwb', 'byrrryb', 'booooob', '.bbbbb.']
function greens(ctx: Context, x: number, y: number) {
  painter(ctx).sprite(
    [
      '....ff.......',
      '...fgff..ff..',
      '.fffgftfftgf.',
      'fggftffggtf..',
      '.ftftftftfff.',
      '...ftftffgtgf',
      '..fgtftfffff.',
      '.ftffftf.....',
      '..f..ff......',
    ],
    bread,
    x,
    y,
  )
}

function oven(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(ink, x - 10, y - 9, 20, 19, 4)
  r(ink, x - 10, y, 20, 10)
  box(mahogany, x - 9, y - 8, 18, 16, 3)
  r(caramel, x - 9, y, 18, 9)
  // Copper flue and the keystone above the brick arch.
  r(ink, x - 4, y - 12, 8, 5)
  r(p.cedar, x - 3, y - 11, 6, 3)
  r(butter, x - 2, y - 11, 1, 3)
  r(ink, x - 5, y - 12, 10)
  for (let row = 0; row < 5; row++) {
    const half = Math.min(9, 5 + row * 3)
    for (let i = -half; i < half; i++) {
      if ((i + 12 + row * 2) % 5 !== 0) r(row % 2 ? '#d26139' : '#e97b48', x + i, y - 8 + row * 3, 1, 2)
    }
  }
  box(ink, x - 8, y - 6, 16, 12, 5)
  box(honey, x - 7, y - 5, 14, 10, 4)
  box(ink, x - 6, y - 4, 12, 10, 3)
  r(ink, x - 6, y, 12, 6)
  box(mahogany, x - 2, y - 8, 5, 4)
  r(butter, x - 1, y - 7, 3, 2)
  sprite(
    [
      '......c.....',
      '..r..cc.....',
      '..cc.cy..r..',
      '.rcyccyc.cr.',
      '.cyycywycyc.',
      'rcywwywwyycr',
      'cywwwwwwwwyc',
    ],
    bread,
    x - 6,
    y - 2,
  )
  box(ink, x - 11, y + 4, 22, 4)
  r(p.peach, x - 10, y + 5, 20)
  r(p.cedar, x - 9, y + 6, 18)
  r(mahogany, x - 6, y + 8, 12, 2)
  for (let i = 0; i < 3; i++) r(honey, x - 5 + 4 * i, y + 8, 2)
}

export function hearth(ctx: Context, x: number, y: number, ms: number) {
  const { r } = painter(ctx)
  const t = Math.floor(ms / 145)
  r(ink, x - 5, y - 2, 10, 6)
  for (let i = 0; i < 10; i++) {
    const height = 1 + Math.floor(2 * Math.sin(i * 0.35) + Math.sin(t * 1.8 + i * 2.5) + 1.2)
    r(p.coral, x - 5 + i, y + 4 - height, 1, height)
    if (height > 1) r(honey, x - 5 + i, y + 5 - height, 1, height - 1)
    if (height > 2) r(p.sun, x - 5 + i, y + 6 - height, 1, height - 2)
    if (height > 3) r(cream, x - 5 + i, y + 3)
  }
}
function caseOfCakes(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(ink, x - 11, y - 10, 22, 20, 3)
  box(p.pine, x - 10, y - 9, 20, 18, 2)
  box(p.mint, x - 9, y - 8, 18, 16, 2)
  r(p.forest, x - 9, y - 6, 18, 12)
  for (const dx of [-8, 1]) {
    sprite(tart, bread, x + dx, y - 7)
    box(ink, x + dx, y + 1, 7, 5)
    r(p.pink, x + dx + 1, y + 2, 5)
    r(honey, x + dx + 1, y + 3, 5, 2)
    r(cream, x + dx + 1, y + 4, 5)
  }
  for (const dy of [-1, 6]) {
    r(ink, x - 10, y + dy, 20, 2)
    r(p.cream, x - 9, y + dy, 18)
  }
  r(p.glint, x - 8, y - 8, 15)
  // Reflections remain within the curved glass.
  ctx.globalAlpha = 0.5
  for (let i = 0; i < 8; i++) {
    r(p.snow, x - 8 + i, y - i, 2)
    r(p.glint, x + i, y + 5 - i, 1)
  }
  ctx.globalAlpha = 1
  r(ink, x - 10, y + 8, 20, 2)
  r(caramel, x - 9, y + 8, 18)
  r(butter, x - 2, y + 8, 4)
}
function basket(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(ink, x - 10, y - 3, 20, 12, 3)
  box(mahogany, x - 9, y - 2, 18, 10, 3)
  for (const dx of [-7, 0, 6]) {
    ctx.save()
    ctx.translate(x + dx, y)
    // Hand-step the lean of each loaf to keep the pixel edges sharp.
    for (const [i, line] of baguette.entries())
      sprite([line], bread, -2 - Math.sign(dx) * Math.floor(i / 5), i - (dx ? 10 : 12))
    ctx.restore()
  }
  box(ink, x - 10, y, 20, 5)
  r(honey, x - 9, y + 1, 18, 2)
  r(butter, x - 8, y + 1, 16)
  r(mahogany, x - 8, y + 4, 16, 5)
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 5; k++) r(k % 2 ? caramel : p.cedar, x - 7 + k * 3 + j, y + 4 + j * 2, 2, 2)
  r(ink, x - 7, y + 9, 14)
  sprite(['nnnnnnnn', 'nwrwrwrn', 'nrcrcrcn', 'nwrwrwrn', 'nnnnnnnn'], bread, x - 1, y + 1)
}
function prep(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  for (const dx of [-9, 5]) {
    r(ink, x + dx, y + 4, 4, 6)
    r(caramel, x + dx + 1, y + 5, 2, 4)
  }
  box(ink, x - 11, y - 7, 22, 15, 2)
  box(caramel, x - 10, y - 6, 20, 13)
  r(honey, x - 10, y - 6, 20, 10)
  for (let i = 0; i < 5; i++) {
    r(p.brick, x - 9 + i * 4, y - 6, 3, 11)
    for (let j = 0; j < 3; j++) r(p.cream, x - 9 + i * 4, y - 6 + j * 4, 3, 2)
  }
  sprite(loaf, bread, x - 9, y - 9)
  sprite(loaf, bread, x - 4, y - 4)
  sprite(baguette, bread, x + 4, y - 10)
  r(mahogany, x - 9, y + 5, 18)
}
function register(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(ink, x - 11, y - 5, 22, 14, 2)
  box(caramel, x - 10, y - 4, 20, 12, 2)
  r(p.peach, x - 9, y - 4, 18, 8)
  r(mahogany, x - 9, y + 5, 18, 2)
  r(honey, x - 3, y + 5, 6)
  sprite(
    [
      '..nnnnnnnn.....',
      '.ntfffffftn....',
      '.nfwywywyfn.ww.',
      '.ntfffffftn.w..',
      '.nggggggggnnww.',
      '.ntttttttttttn.',
      'nngggggggggggnn',
      'ntwwfwfwfwywftn',
      'ngggggggggggggn',
      'ntwfwfwfwfrcftn',
      'ntttttttttttttn',
      'nfffffffffffffn',
      'ntttttyyytttttn',
      'nnnnnnnnnnnnnnn',
    ],
    bread,
    x - 7,
    y - 11,
  )
}
export function bakeryStand(ctx: Context, x: number, y: number, number: number) {
  const { box } = painter(ctx)
  box('#c5845f', x - 10, y + 4, 21, 7, 3)
  const stand = [oven, caseOfCakes, basket, prep, register][number % 5]
  stand(ctx, x, y)
}

function sign(ctx: Context, x: number) {
  const { r, box } = painter(ctx)
  // Five-pixel high painted letters, independent of locale and font loading.
  const letters: Record<string, number[]> = {
    B: [6, 5, 6, 5, 6],
    O: [7, 5, 5, 5, 7],
    U: [5, 5, 5, 5, 7],
    L: [4, 4, 4, 4, 7],
    A: [2, 5, 7, 5, 5],
    N: [5, 7, 7, 7, 5],
    G: [7, 4, 5, 5, 7],
    E: [7, 4, 6, 4, 7],
    R: [6, 5, 6, 5, 5],
    I: [7, 2, 2, 2, 7],
  }
  box(ink, x - 30, 5, 61, 13, 3)
  box(honey, x - 29, 6, 59, 11, 2)
  box(mahogany, x - 28, 7, 57, 9, 2)
  for (const [i, c] of [...'BOULANGERIE'].entries())
    for (const [j, row] of letters[c].entries())
      for (let k = 0; k < 3; k++) if (row & (4 >> k)) r(cream, x - 21 + i * 4 + k, 9 + j)
  for (const dx of [-25, 25]) {
    r(butter, x + dx, 9, 1, 5)
    r(butter, x + dx - 1, 11, 3)
  }
}

export function bakery(ctx: Context, n: number, entry: number) {
  const { r, box, sprite } = painter(ctx)
  const size = n * tile + rim * 2
  const mid = size / 2
  box(ink, 1, 3, size - 2, size - 4, 6)
  box(mahogany, 2, 4, size - 4, size - 7, 5)
  box(caramel, 3, 5, size - 6, size - 10, 4)
  box(ink, rim - 3, rim - 3, n * tile + 6, n * tile + 6, 2)
  // Honey tile floor. Small marquetry diamonds mark the intersections.
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = rim + tile * i,
        y = rim + tile * j
      r('#be835b', x, y, tile, tile)
      r((i + j) % 2 ? '#f1c997' : '#f9daaa', x + 1, y + 1, tile - 1, tile - 1)
      r('#fff0c9', x + 1, y + 1, 22)
      r('#fff0c9', x + 1, y + 2, 1, 20)
      r('#e1a977', x + 1, y + 23, 22)
      if (!j) r('#d39a70', x + 1, y + 1, 23, 2)
      if (!i) r('#d39a70', x + 1, y + 1, 2, 22)
      if (i && j) sprite(['..s..', '.sos.', 'soyos', '.sos.', '..s..'], bread, x - 2, y - 2)
    }
  for (const left of [4, size - 17]) {
    r(ink, left, rim, 13, n * tile)
    for (let j = 0; j < n * 2; j++) {
      const y = rim + j * 12
      r(mahogany, left + 1, y, 11, 11)
      r('#542331', left + 2, y + 1, 9, 8)
      if (j % 4 === 1) sprite(tart, bread, left + 3, y + 2)
      else if (j % 4 === 3) {
        for (let h = 0; h < 2; h++) sprite(baguette.slice(0, 9), bread, left + 1 + h * 5, y)
      } else sprite(loaf, bread, left + 2, y + 2)
      r(caramel, left, y + 9, 13, 2)
      r(p.peach, left + 1, y + 9, 11)
      if (j % 4 === 2) r(butter, left + 5, y + 10, 4)
    }
  }
  for (const x of [mid - 52, mid + 32]) {
    box(ink, x, 3, 20, 15, 2)
    r(p.deep, x + 1, 4, 18, 12)
    r(p.ice, x + 2, 5, 16, 10)
    r(p.snow, x + 2, 13, 16, 2)
    for (let i = 0; i < 5; i++) r(p.pearl, x + 3 + i, 12 - i, 2)
    r(mahogany, x + 9, 5, 2, 11)
    r(mahogany, x + 1, 10, 18)
    r(p.peach, x, 16, 20)
  }
  // Scalloped red-and-cream awning, brass lamps and a hand-painted shop sign.
  for (let x = mid - 54, i = 0; i < 18; i++, x += 6) {
    box(ink, x, 0, 7, 8, 1)
    r(i % 2 ? p.coral : p.cream, x + 1, 1, 5, 5)
    r(i % 2 ? p.redLight : p.snow, x + 1, 1, 5)
    r(i % 2 ? p.brick : p.peach, x + 1, 5, 5)
    r(i % 2 ? p.plum : p.cedar, x + 2, 6, 3)
  }
  sign(ctx, mid)
  for (const x of [13, size - 13]) {
    r(ink, x - 1, 2, 3, 7)
    box(ink, x - 5, 6, 11, 11, 3)
    box(honey, x - 4, 7, 9, 9, 2)
    box(p.glow, x - 3, 8, 7, 6, 2)
    r(p.snow, x - 2, 9, 3, 3)
    greens(ctx, x - 7, size - 18)
    box(ink, x - 5, size - 11, 10, 7)
    r(p.coral, x - 4, size - 10, 8, 4)
    r(p.redLight, x - 3, size - 9, 2, 3)
  }
  // Front counter with fresh loaves on each side of the entrance mat.
  for (let i = 0; i < 2; i++) {
    const x = i ? entry + 18 : rim
    const w = (i ? size - entry : entry) - rim - 18
    box(ink, x, size - 17, w, 13, 2)
    r(mahogany, x + 1, size - 16, w - 2, 10)
    for (let k = 0; k < Math.floor(w / 12); k++) sprite(loaf, bread, x + 3 + k * 12, size - 14)
    r(p.peach, x + 1, size - 7, w - 2)
    r(p.cedar, x + 1, size - 6, w - 2)
  }
  box(ink, entry - 17, size - 18, 34, 15, 2)
  box(p.brick, entry - 16, size - 17, 32, 13)
  r(p.coral, entry - 15, size - 16, 30, 10)
  for (let j = 0; j < 2; j++) r(butter, entry - 15, size - 16 + j * 9, 30)
  for (let i = 0; i < 8; i++) r(cream, entry - 15 + i * 4, size - 5, 2, 2)
  for (const d of [-9, 0, 9])
    sprite(['..y..', '.yyy.', 'yywyy', '.yyy.', '..y..'], bread, entry + d - 2, size - 14)
}
