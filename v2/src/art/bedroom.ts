const dark = '#472836'
type Context = CanvasRenderingContext2D
function palette(c: Context) {
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const box = (x: number, y: number, w: number, h: number, a: string, b = '#512f40') => {
    r(x, y, w, h, b)
    r(x + 1, y + 1, w - 2, h - 2, a)
  }
  return [r, box] as const
}

export function cabin(c: Context, x: number, y: number) {
  const [r, b] = palette(c),
    ink = '#322c4e'
  c.save()
  c.translate(x - 12, y - 12)
  b(2, 8, 20, 15, '#c56b43', ink)
  b(16, 1, 4, 8, '#af4b38', ink)
  for (let i = 0; i < 6; i++) {
    r(6 - i, i + 2, 12 + i * 2, 1, ink)
    if (i) r(7 - i, i + 2, 10 + i * 2, 1, i < 4 ? '#fffaff' : '#e05444')
  }
  r(1, 8, 22, 3, ink)
  r(2, 9, 20, 2, '#8f3742')
  r(2, 8, 20, 1, '#b8ddff')
  for (const i of [4, 16]) {
    b(i, 12, 5, 6, '#ffda70')
    r(i + 1, 13, 1, 4, '#fff9cc')
    r(i - 1, 18, 7, 1, '#ffe6bb')
  }
  b(9, 12, 6, 10, '#315e74')
  r(10, 13, 4, 3, '#fff0aa')
  r(13, 18, 1, 1, '#ffdc67')
  r(7, 22, 10, 1, '#fbe3b8')
  r(11, 5, 3, 1, '#fff2d7')
  r(12, 4, 1, 3, '#fff2d7')
  c.restore()
}

export function bedroom(c: Context) {
  const [r, b] = palette(c),
    wood = '#915039',
    oak = '#d48950',
    light = '#ffcf86',
    milk = '#fff1d1'
  b(1, 1, 156, 156, '#743e36', '#2a2542')
  b(3, 3, 152, 150, oak)
  r(4, 4, 150, 14, '#f6bc79')
  for (let x = 4; x < 154; x += 6) r(x, 4, 1, 14, '#df955a')
  for (const x of [5, 34, 119, 148]) b(x, 3, 5, 150, wood)
  for (let y = 21; y < 138; y += 10)
    for (const x of [10, 140]) {
      r(x, y, 8, 1, wood)
      r(x, y + 1, 8, 1, light)
    }
  for (const x of [41, 95]) {
    b(x, 2, 22, 15, '#89c5e3')
    r(x + 2, 4, 18, 4, '#6291c5')
    r(x + 1, 12, 20, 3, '#fffefa')
    r(x + 10, 3, 2, 13, milk)
    r(x + 1, 8, 20, 1, milk)
    for (const u of [x - 1, x + 19]) {
      r(u, 2, 4, 14, '#aa4046')
      r(u, 3, 2, 8, '#ef6750')
      r(u, 11, 4, 1, '#ffcb6b')
    }
    b(x - 2, 15, 26, 3, light)
  }
  b(72, 3, 14, 13, wood)
  r(74, 5, 10, 9, milk)
  r(78, 6, 1, 4, dark)
  r(79, 9, 3, 1, dark)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5; i++) {
      const x = 19 + i * 24,
        y = 19 + j * 24
      r(x, y, 24, 24, '#bf7753')
      r(x + 1, y + 1, 23, 23, (i + j) % 2 ? '#f1ba80' : '#f7c990')
      r(x + 1, y + 1, 23, 1, '#ffe1a6')
      r(x + 1, y + 2, 1, 22, '#ffdaa0')
      for (let v = 8; v <= 16; v += 8) {
        r(x + 1, y + v, 23, 1, '#df9f68')
        r(x + 3 + ((j * v + i) % 11), y + v - 3, 6, 1, '#e4a774')
      }
    }
  r(18, 18, 122, 1, wood)
  r(18, 19, 1, 121, wood)
  r(139, 18, 1, 122, wood)
  r(18, 139, 122, 2, wood)
  for (const x of [7, 128])
    for (const y of [5, 140]) {
      b(x, y, 20, 10, wood)
      r(x + 1, y + 1, 18, 2, light)
      r(x + 9, y + 4, 2, 2, light)
    }
  for (const x of [7, 140])
    for (const y of [43, 105]) {
      b(x, y, 10, 8, wood)
      r(x + 1, y + 1, 8, 2, oak)
      for (const [i, j] of [
        [-3, -4],
        [3, -4],
        [0, -8],
      ]) {
        b(x + i + 2, y + j, 6, 7, '#498460')
        r(x + i + 3, y + j + 1, 2, 2, '#9cc961')
      }
      r(x + 4, y - 3, 3, 3, '#ffba57')
    }
  b(65, 141, 28, 11, '#ab4f44')
  r(67, 143, 24, 1, light)
  r(67, 149, 24, 1, light)
}

export function bedroomFurniture(c: Context, x: number, y: number, variant: number) {
  const [r, b] = palette(c),
    wood = '#915039',
    oak = '#d48950',
    light = '#ffcf86',
    milk = '#fff1d1'
  c.save()
  c.translate(x, y)
  if (variant === 0) {
    b(-11, -12, 22, 22, wood)
    r(-10, -11, 20, 2, light)
    for (const y of [-8, 0]) {
      r(-9, y, 18, 7, dark)
      for (let i = 0; i < 6; i++) {
        const h = 4 + ((i + y + 31) % 3)
        r(-8 + i * 3, y + 6 - h, 2, h, ['#ee7660', '#ffd373', '#8ccabd', '#a188c2'][(i + 3) % 4])
        r(-8 + i * 3, y + 4, 2, 1, milk)
      }
      r(-10, y + 7, 20, 1, oak)
    }
  } else if (variant === 1) {
    b(-11, -7, 22, 14, wood)
    b(-11, -10, 22, 12, oak)
    r(-10, -9, 20, 1, light)
    r(-9, -3, 9, 1, wood)
    r(-8, -6, 7, 5, milk)
    r(-7, -5, 4, 1, '#9896a4')
    r(-7, -3, 5, 1, '#9896a4')
    b(2, -12, 7, 6, '#ffb737')
    r(5, -6, 1, 4, dark)
    r(3, -2, 5, 1, dark)
    b(-4, 3, 9, 6, '#ba5044')
  } else {
    b(-10, -12, 20, 23, wood)
    b(-9, -11, 18, 20, '#d8eaff')
    b(-7, -10, 14, 6, milk, '#987386')
    r(-8, -3, 16, 10, '#4b82b0')
    r(-8, -3, 16, 2, '#8ad9de')
    for (const x of [-5, 0, 5]) {
      r(x, 1, 1, 3, milk)
      r(x - 1, 2, 3, 1, milk)
    }
    r(-9, 8, 18, 2, oak)
  }
  c.restore()
}

export function schoolbag(c: Context, x: number, y: number) {
  const [r, b] = palette(c)
  c.save()
  c.translate(x, y)
  const navy = '#252d4e'
  r(-7, 7, 15, 2, '#c08157')
  b(-3, -10, 7, 5, '#287a88', navy)
  b(-8, -3, 17, 10, '#275674', navy)
  b(-7, -7, 15, 15, '#2c8d99', navy)
  r(-6, -6, 13, 4, '#55cbb5')
  r(-5, -6, 11, 1, '#a2f1d0')
  r(-6, -2, 13, 1, navy)
  r(-1, -3, 3, 3, '#ffdb69')
  b(-5, 1, 11, 6, '#247584', navy)
  r(-4, 2, 9, 1, '#6bcdbc')
  r(4, 3, 1, 2, '#ffe389')
  c.restore()
}

export function objectiveCorners(c: Context, x: number, y: number) {
  const [r] = palette(c)
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      const left = x + dx * 11
      const top = y + dy * 11
      for (const [color, width] of [
        ['#814128', 2],
        ['#ffdf62', 1],
      ] as const) {
        r(left - (dx > 0 ? 4 : 0), top, 5, width, color)
        r(left, top - (dy > 0 ? 4 : 0), width, 5, color)
      }
    }
  }
}
