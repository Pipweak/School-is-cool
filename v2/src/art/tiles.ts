import { ink as p, painter } from './pixels'

const school = [
  '............n.........',
  '............nrrr......',
  '............nrrrooo...',
  '............nrrr......',
  '.........nnnn.........',
  '........ndllln........',
  '...nnnnddaaaaddnnnn...',
  '..nrrodaaffffaddorrn..',
  '.nnrrrrfafnnfarrorrnn.',
  'nwwwwwwfafanfawwwwwwwn',
  'nnnnnnnafffffannnnnnnn',
  '.ncbbccaaaaaaaaccbbcn.',
  '.ncgnlocnnnnnncolngcn.',
  '.nclnlcnrroorrnclnlcn.',
  '.ncnnccnnnnnnnnccnncn.',
  '.ncccccnwglglgncccccn.',
  '.nynnnynwglglgnynnny n.',
  '.nyflgynwgnnggnyflgyn.',
  '.nygggynwglglgnygggyn.',
  '.nynnnynwglglgnynnny n.',
  '.naaaannnnnnnnn aaaaan.',
  '..nnnnnceeeebccnnnnn..',
  '.......nnnnnnnn.......',
].map((line) => line.replaceAll(' ', ''))
const schoolColors = {
  n: p.wine,
  d: p.brick,
  r: p.coral,
  o: p.redLight,
  l: p.gold,
  g: p.sun,
  f: p.snow,
  a: p.oak,
  b: p.peach,
  c: p.cream,
  w: p.glow,
  y: p.cedar,
  e: p.skin,
}

export function goal(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { box } = painter(ctx)
  box(p.saffron, x - 12, y - 12, 24, 24, 3)
  box(p.sun, x - 11, y - 11, 22, 22, 2)
  box(p.glow, x - 10, y - 10, 20, 20, 2)
  schoolhouse(ctx, x, y)
}

export function schoolhouse(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { r, sprite } = painter(ctx)
  sprite(school, schoolColors, x - 11, y - 13)
  r(p.night, x, y - 6)
  r(p.night, x, y - 5, 2)
}

// A broad, dark underside immediately separates these stop blocks from snow.
const rock = [
  '.....nnnnnnnnnnnn.....',
  '...nnffffffffffffnn...',
  '..nffffffffffwwwffwn..',
  '.nfffffwwfffffwwwwwwn.',
  '.nffwfwwwwwwwffwwaaawn.',
  'nwwwwwwwaawwwwwaaaaaan',
  'nwawwwwaaawwwaaaaacccn',
  'nwaaaawwccaaacaaacccdn',
  'naacccaaccacccacccdddn',
  'nccdcccccddccdcccddsdn',
  'ndddssdddssdddddddsssn',
  'ndsssssssnnsssssssssnn',
  'nsshhsssnnnsssssnnnsnn',
  'nshhhhhsssssssssnnnsnn',
  'nshhssnsssssnnnnnnsnnn',
  'nsssssnnnnnnnnnnnnnsnn',
  '.nsssnnnssssnnnnnnsnn.',
  '.nsssssssssssnnnnnnnn.',
  '..nnnnnnnnnnnnnnnnnn..',
]
export function blocker(ctx: CanvasRenderingContext2D, x: number, y: number, variant: number) {
  const { box, r, sprite } = painter(ctx)
  box(p.seam, x - 9, y - 3, 21, 15, 3)
  box(p.water, x - 10, y - 4, 21, 15, 3)
  ctx.save()
  ctx.translate(x, y)
  if (variant === 1) ctx.scale(-1, 1)
  sprite(
    rock,
    { n: p.navy, h: p.steel, s: p.slate, d: p.periwinkle, c: p.frost, a: p.shade, w: p.pearl, f: p.snow },
    -11,
    -10,
  )
  if (variant === 2) {
    r(p.periwinkle, -3, 1, 3)
    r(p.steel, -1, 2, 2)
    r(p.steel, -5, 2)
  }
  if (variant === 3) {
    r(p.slate, -2, -5)
    r(p.periwinkle, -1, -5)
    r(p.frost, -1, -4, 2)
    r(p.frost, 4, -7)
  }
  box(p.shade, -10, 7, 7, 3)
  r(p.snow, -10, 7, 5)
  r(p.pearl, -3, 9, 2)
  ctx.restore()
}

export function snow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const { box, r } = painter(ctx)
  box(p.water, x - 11, y - 10, 23, 22, 4)
  box(p.shade, x - 11, y - 11, 22, 22, 4)
  box(p.snow, x - 11, y - 11, 22, 20, 4)
  for (const s of [-1, 1]) {
    r(p.frost, x - 1, y + s * 6, 2, 2)
    r(p.frost, x - 6, y + s * 3, 2, 2)
    r(p.frost, x + 5, y + s * 3, 2, 2)
  }
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      r(p.seam, x + dx * 3, y + dy * 3, 2, 2)
      r(p.seam, x + dx * 1, y + dy * 1, 2, 2)
      r(p.seam, x + dx * 5, y + dy * 4, 2)
      r(p.seam, x + dx * 4, y + dy * 5, 2)
      r(p.frost, x + dx * 7, y + dy * 6)
    }
  r(p.seam, x - 6, y, 14, 2)
  r(p.seam, x, y - 6, 2, 14)
}

export function wind(ctx: CanvasRenderingContext2D, x: number, y: number, symbol: string) {
  const { box, sprite } = painter(ctx)
  box(p.deep, x - 11, y - 10, 22, 21, 5)
  box(p.pine, x - 11, y - 11, 22, 21, 5)
  box(p.spruce, x - 10, y - 10, 20, 19, 4)
  box(p.mint, x - 9, y - 9, 18, 15, 3)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(('>v<^'.indexOf(symbol) * Math.PI) / 2)
  sprite(
    [
      '......wwww.....',
      '.......wwww....',
      '........wwww...',
      '.........wwww..',
      'wwwwwwwwwwwwww.',
      '..wwwwwwwwwwwww',
      'wwwwwwwwwwwwww.',
      '.........wwww..',
      '........wwww...',
      '.......wwww....',
      '......wwww.....',
    ],
    { w: p.snow },
    -7,
    -6,
  )
  ctx.restore()
}

export function mechanism(ctx: CanvasRenderingContext2D, x: number, y: number, symbol: string, bits: number) {
  const { box, r } = painter(ctx)
  const circle = symbol.toLowerCase() === 'a'
  const open = (bits & (circle ? 1 : 2)) !== 0
  const [dark, mid, light] = circle ? [p.sienna, p.saffron, p.sun] : [p.grape, p.iris, p.violet]
  function badge() {
    if (circle) {
      box(dark, x - 5, y - 5, 10, 10, 3)
      box(p.snow, x - 4, y - 4, 8, 8, 2)
      box(mid, x - 2, y - 2, 4, 4)
    } else {
      box(dark, x - 6, y - 6, 12, 12, 2)
      for (let i = -4; i < 4; i++) {
        r(p.snow, x + i - 1, y + i, 3)
        r(p.snow, x - i - 2, y + i, 3)
      }
    }
  }
  if (symbol === symbol.toLowerCase()) {
    box(p.deep, x - 10, y - 8, 20, 19, 6)
    box(dark, x - 10, y - 10, 20, 20, 6)
    box(mid, x - 9, y - 9, 18, 18, 5)
    box(open ? dark : light, x - 8, y - 8, 16, 15, 5)
    if (open) box(mid, x - 7, y - 6, 14, 13, 4)
    badge()
  } else {
    for (const side of [-1, 1]) {
      const cx = x + side * 9
      const cy = y + (open ? 5 : -9)
      box(p.navy, cx - 2, cy, 5, 10 + y - cy)
      r(dark, cx - 1, cy + 1, 3, 8 + y - cy)
      r(mid, cx - 1, cy + 1, 2, 8 + y - cy)
      r(light, cx - 1, cy + 1, 3)
    }
    if (open) {
      for (let i = -6; i <= 6; i += 4) r(mid, x + i, y + 7, 2)
      badge()
      return
    }
    for (let i = -6; i <= 6; i += 4) {
      r(p.navy, x + i - 1, y - 9, 3, 18)
      r(mid, x + i, y - 8, 1, 16)
    }
    for (const yy of [y - 9, y + 3]) {
      box(p.navy, x - 11, yy, 22, 5)
      r(mid, x - 10, yy + 1, 20, 3)
      r(light, x - 10, yy + 1, 20)
    }
    box(dark, x - 6, y - 6, 12, 12, 3)
    badge()
  }
}
