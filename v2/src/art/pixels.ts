// One unit is one painted pixel. All world artwork uses this common palette.
export const ink = {
  night: '#172446',
  navy: '#293961',
  slate: '#405482',
  steel: '#6378a2',
  periwinkle: '#879cc8',
  frost: '#a8c5ee',
  shade: '#cae1ff',
  pearl: '#e7f5ff',
  snow: '#fffefa',
  indigo: '#346598',
  deep: '#4587b5',
  water: '#5bb4d6',
  seam: '#84cbea',
  aqua: '#9bddf1',
  ice: '#b4e9fb',
  glint: '#cff6ff',
  foam: '#ecffff',
  forest: '#144060',
  pine: '#166277',
  spruce: '#218a8b',
  mint: '#4eb6a3',
  jade: '#88e1c8',
  wine: '#653048',
  plum: '#963b50',
  brick: '#c23d4f',
  coral: '#ef5150',
  redLight: '#ff9168',
  sienna: '#824331',
  oak: '#ae6142',
  cedar: '#d58c56',
  peach: '#ffbb80',
  skin: '#ffdaac',
  saffron: '#e78821',
  gold: '#ffb72b',
  sun: '#ffdc62',
  glow: '#fff4a0',
  cream: '#fff4d3',
  grape: '#6249a4',
  iris: '#9876e6',
  violet: '#c6a5f9',
  rose: '#ef93ab',
  pink: '#ffc9cf',
} as const
export type Pigment = string
export const tile = 24
export const rim = 19
export function surface(width: number, height = width) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  if (!c) throw new Error('No 2D drawing context')
  c.imageSmoothingEnabled = false
  return c
}

export function painter(ctx: CanvasRenderingContext2D) {
  const r = (c: Pigment, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const box = (c: Pigment, x: number, y: number, w: number, h: number, corner = 1) => {
    r(c, x + corner, y, w - 2 * corner, h)
    for (let i = 0; i < corner; i++) {
      const inset = corner - i
      r(c, x + i, y + inset, 1, h - 2 * inset)
      r(c, x + w - i - 1, y + inset, 1, h - 2 * inset)
    }
  }
  function sprite(rows: readonly string[], colors: Record<string, Pigment>, x: number, y: number) {
    rows.forEach((line, i) => {
      for (let k = 0; k < line.length; k++) {
        const color = colors[line[k]]
        if (color) r(color, x + k, y + i)
      }
    })
  }
  return { r, box, sprite }
}

export function swatches() {
  const colors = Object.values(ink)
  const ctx = surface(8 * 8, Math.ceil(colors.length / 8) * 8)
  const { r } = painter(ctx)
  colors.forEach((color, index) => r(color, (index % 8) * 8, Math.floor(index / 8) * 8, 8, 8))
  return ctx.canvas
}

// Reproducible decorative details across restarts and screenshots.
export function dice(seed: number) {
  let value = seed
  return (range: number) => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return Math.floor((value / 4294967296) * range)
  }
}
