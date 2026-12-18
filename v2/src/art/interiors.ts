import type { Room } from '../contracts'
import { ink as p, painter, rim, tile } from './pixels'
import { shopping } from './transit'
import { bakery, bakeryStand } from './bakery'
import { decorateRoom, roomFurniture } from './roomDetails'

type Context = CanvasRenderingContext2D
const palettes: Record<Room, [string, string, string, string]> = {
  bakery: [p.plum, p.coral, '#ffe2a8', '#ffcf94'],
  cafe: [p.pine, p.mint, '#f7d5ab', '#edc896'],
  grandma: [p.plum, p.rose, '#ffddcb', '#ffcbba'],
  library: [p.grape, p.iris, '#ebe1f9', '#d8d1ee'],
  school: [p.forest, p.deep, '#e9e4c9', '#d4d9b9'],
}
const colors = {
  n: p.night,
  s: p.slate,
  d: p.wine,
  o: p.sienna,
  c: p.cedar,
  k: p.oak,
  g: p.gold,
  y: p.sun,
  l: p.glow,
  w: p.snow,
  a: p.shade,
  r: p.coral,
  e: p.brick,
  p: p.pink,
  t: p.pine,
  m: p.mint,
  f: p.jade,
  b: p.ice,
}

function book(ctx: Context, x: number, y: number) {
  const { sprite } = painter(ctx)
  sprite(
    [
      '.nnnnnn...nnnnnn.',
      '.nwwwwwnnnwwwwwn.',
      'nnwaaawwnwwaaawnn',
      'nbwwwwwwnwwwwwwbn',
      'nbwaaaawnwaaaawbn',
      'nbwwwwwwnwwwwwwbn',
      'nbwaawwwnwwwaawbn',
      'nbwwwwwwnwwwwwwbn',
      'nbnnnnwwnwwnnnnbn',
      'ntmmmmnnnnnmmmmtn',
      '.nnnnnnnrnnnnnnn.',
      '.......rrr.......',
    ],
    colors,
    x - 8,
    y - 6,
  )
}
function chalk(ctx: Context, x: number, y: number) {
  const { r, box } = painter(ctx)
  box(p.night, x - 10, y - 8, 20, 16)
  r(p.cedar, x - 9, y - 7, 18, 14)
  r(p.pine, x - 8, y - 6, 16, 11)
  r(p.snow, x + 2, y + 4, 4)
  r(p.glow, x - 6, y - 4, 3)
  for (let i = 0; i < 6; i++) {
    r(p.snow, x - 7 + Math.floor((5 - i) / 2), y - 3 + i)
    r(p.snow, x - 2 - Math.floor((5 - i) / 2), y - 3 + i)
  }
  r(p.snow, x - 6, y, 4)
  r(p.snow, x + 1, y - 1, 5)
  r(p.snow, x + 3, y - 3, 1, 5)
  r(p.sienna, x - 8, y + 6, 16)
}

export function insideGoal(ctx: Context, x: number, y: number, room: Room) {
  const { box } = painter(ctx)
  box(p.sienna, x - 12, y - 12, 24, 24, 4)
  box(p.gold, x - 11, y - 11, 22, 22, 3)
  box(p.glow, x - 10, y - 10, 20, 20, 3)
  if (room === 'library') book(ctx, x, y)
  else if (room === 'school') chalk(ctx, x, y)
  else shopping(ctx, x, y, room === 'bakery' ? 'k' : room === 'cafe' ? 'c' : 'm', -1)
}

// The entrance has its own awning and hanging sign. The player's goal is
// the object inside, with the same gold border as the main destination.
export function storefront(ctx: Context, x: number, y: number, room: Room) {
  const { r, box, sprite } = painter(ctx)
  const [dark, light] = palettes[room]
  box(p.deep, x - 10, y + 6, 21, 5, 2)
  box(p.night, x - 10, y - 7, 20, 17)
  r(p.peach, x - 9, y - 6, 18, 14)
  r(p.cream, x - 8, y - 5, 15, 12)
  for (const dx of [-8, 4]) {
    r(dark, x + dx, y, 5, 6)
    r(p.sun, x + dx + 1, y + 1, 3, 4)
    r(p.glow, x + dx + 1, y + 1, 2, 2)
    r(p.cedar, x + dx - 1, y + 6, 6)
  }
  box(p.wine, x - 3, y, 7, 10)
  r(dark, x - 2, y + 1, 5, 8)
  r(light, x - 2, y + 1, 4, 6)
  r(p.glow, x + 1, y + 5)
  r(p.navy, x - 4, y + 8, 9, 2)
  r(p.shade, x - 3, y + 8, 7)
  box(p.night, x - 11, y - 8, 22, 8, 2)
  for (let i = 0; i < 7; i++) {
    const left = x - 10 + 3 * i
    r(i % 2 ? p.cream : light, left, y - 6, 3, 4)
    r(i % 2 ? p.peach : dark, left, y - 2, 3)
  }
  box(p.night, x - 7, y - 12, 15, 10, 2)
  box(p.glow, x - 6, y - 11, 13, 8)
  const emblem = {
    bakery: ['..ddddd..', '.dgyyygd.', 'dlygogyld', 'dgodddogd', 'dgd...dgd', '.d.....d.'],
    cafe: ['..o..o...', '...o..o..', 'rrrrrrree', 'errrrre.e', '.errreee.', '..eee....'],
    grandma: ['.ee...ee.', 'errrerrre', 'errrrrrre', '.errrrre.', '..errre..', '...eee...'],
    school: ['..nnnn...', '.nyyyyn..', '.nyyyyn..', 'nyyyyyyn.', 'nnnnnnnn.', '...ee....'],
    library: ['nnnn.nnnn', 'nwwwnwwwn', 'nawwnawwn', 'nwwwnwwwn', 'nnwwnwwnn', '..nnnnn..'],
  }
  sprite(emblem[room], colors, x - 4, y - 10)
}

export function sideDoor(ctx: Context, x: number, y: number) {
  const { r, box, sprite } = painter(ctx)
  box(p.night, x - 8, y - 10, 16, 19, 3)
  box(p.cedar, x - 7, y - 9, 14, 17, 2)
  box(p.oak, x - 5, y - 7, 10, 14, 2)
  r(p.sienna, x - 2, y - 7, 1, 14)
  r(p.sienna, x + 2, y - 7, 1, 14)
  box(p.wine, x - 10, y + 7, 20, 4)
  r(p.peach, x - 9, y + 8, 18)
  sprite(
    ['...www...', '...www...', '...www...', 'wwwwwwwww', '.wwwwwww.', '..wwwww..', '...www...', '....w....'],
    colors,
    x - 4,
    y - 5,
  )
}

export function roomDoor(ctx: Context, x: number, y: number, open: boolean, side: boolean) {
  const { r, box, sprite } = painter(ctx)
  const frame = side ? p.indigo : p.sienna
  const trim = side ? p.water : p.cedar
  const edge = side ? p.ice : p.peach
  box(p.night, x - 9, y - 11, 18, 20, 3)
  box(trim, x - 8, y - 10, 16, 19, 2)
  r(edge, x - 6, y - 10, 12)
  box(frame, x - 7, y - 9, 14, 18, 2)
  box(p.night, x - 10, y + 7, 20, 4)
  r(frame, x - 9, y + 8, 18, 2)
  r(edge, x - 9, y + 8, 18)
  if (!open) {
    box(side ? p.deep : p.oak, x - 6, y - 8, 12, 15)
    for (const dx of [-3, 0, 3]) r(frame, x + dx, y - 1, 1, 8)
    box(p.navy, x - 5, y - 7, 10, 7)
    for (const dx of [-4, 1]) {
      r(p.deep, x + dx, y - 6, 3, 5)
      r(p.seam, x + dx, y - 6, 3, 3)
    }
    box(p.wine, x + 2, y + 1, 4, 4)
    r(p.gold, x + 3, y + 2, 2, 2)
    r(p.glow, x + 3, y + 2)
    return
  }
  box(p.glow, x - 7, y - 9, 14, 17, 2)
  r(p.cream, x - 6, y + 6, 12, 3)
  box(p.forest, x - 7, y - 8, 14, 14, 2)
  box('#147350', x - 6, y - 7, 12, 12)
  r(p.mint, x - 5, y - 7, 10)
  // Turn the same exit sign towards the edge of the room.
  const arrow = [
    '...www...',
    '...www...',
    '...www...',
    '...www...',
    'wwwwwwwww',
    '.wwwwwww.',
    '..wwwww..',
    '...www...',
    '....w....',
  ]
  if (side) {
    const direction = x === rim + tile / 2 ? -1 : 1
    arrow.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        if (line[i] === 'w') r(p.snow, x + direction * (j - 4), y + i - 5)
      }
    })
  } else sprite(arrow, colors, x - 4, y - 5)
  for (const dx of [-10, 9]) {
    const top = dx < 0 ? y - 6 : y + 1
    r(p.gold, x + dx, top, 1, 5)
    r(p.glow, x + dx - 1, top + 2, 3)
    r(p.snow, x + dx, top + 1, 1, 3)
  }
}

export function visitedGoal(ctx: Context, x: number, y: number, room: Room) {
  const { box, sprite } = painter(ctx)
  const [, thread, , fabric] = palettes[room]
  box(thread, x - 7, y - 3, 14, 9, 3)
  box(fabric, x - 6, y - 2, 12, 7, 2)
  sprite(['......tt', '.....ttt', 'tt..ttt.', '.ttttt..', '..ttt...'], colors, x - 4, y - 1)
}

export function bagStop(ctx: Context, x: number, y: number, locker: boolean, done: boolean) {
  const { box, r, sprite } = painter(ctx)
  box(p.deep, x - 10, y + 6, 21, 5, 2)
  if (locker) {
    box(p.night, x - 9, y - 11, 18, 22)
    r(p.ice, x - 8, y - 10, 16, 19)
    for (const dx of [-7, 1]) {
      r(p.slate, x + dx, y - 9, 7, 18)
      r(p.deep, x + dx, y - 8, 6, 16)
      for (const dy of [-7, -5, 5]) r(p.night, x + dx + 1, y + dy, 4)
      r(p.sun, x + dx + 1, y - 1, 1, 3)
    }
  } else {
    box(p.night, x - 9, y - 3, 18, 13)
    r(p.oak, x - 8, y - 2, 16, 11)
    r(p.wine, x - 4, y, 8, 9)
    r(p.coral, x - 3, y + 1, 6, 8)
    for (const dx of [-7, 5]) r(p.glow, x + dx, y + 1, 2, 4)
    for (let i = 0; i < 10; i++) {
      r(p.night, x - i - 2, y - 12 + i, 4 + i * 2)
      if (i) r(p.snow, x - i - 1, y - 12 + i, 2 + i * 2)
      if (i > 2) r(p.brick, x - i + 2, y - 12 + i, i * 2 - 4)
    }
    r(p.wine, x - 11, y - 2, 22)
  }
  if (done) {
    box(p.forest, x - 5, y - 4, 11, 11, 3)
    sprite(['......ww', '.....ww.', 'ww..ww..', '.wwww...', '..ww....'], { w: p.jade }, x - 4, y - 1)
  } else {
    sprite(
      ['..nnnn..', '.nmmmmn.', 'nmmmmmfn', 'nttyyttn', 'nffffffn', 'nfmmmftn', 'nttttttn', '.nnnnnn.'],
      colors,
      x - 4,
      y,
    )
  }
}

export function mission(ctx: Context, x: number, y: number, id: number) {
  const { box, sprite } = painter(ctx)
  box(p.deep, x - 10, y - 7, 21, 18, 5)
  box(p.snow, x - 10, y - 10, 20, 20, 5)
  box(p.glow, x - 9, y - 9, 18, 18, 4)
  if (id === 114) {
    sprite(
      [
        '........nnnnnn.',
        '.......nyyyyggn',
        '......nyylllygn',
        '......nlynngggn',
        '......nyynngggn',
        '......nyyyggggn',
        '.....nyyyggggn.',
        '....nyyggnnnn..',
        '...nyyggn......',
        '..nyyggn.......',
        '.nyyygggn......',
        'nyygggggn......',
        'nyggnngn.......',
        'nggggnn........',
        '.nnnnn.........',
      ],
      colors,
      x - 7,
      y - 7,
    )
  } else if (id === 146) {
    sprite(
      [
        '.........nnnn.',
        '........nprrrn',
        '........nrrren',
        '........neeeen',
        '.......nsnnnn.',
        '......nsn.....',
        '.....nsn......',
        '....nsn.......',
        '.nnnnnnnnnnnn.',
        'nmmmmmmmmmmmmn',
        'nffnnnnnnnnttn',
        'nmmmnnnnnnmttn',
        'nttttttttttttn',
        '.nnnnnnnnnnnn.',
      ],
      colors,
      x - 7,
      y - 7,
    )
  } else {
    sprite(
      [
        '.....nnnnnn.....',
        '....nttttttn....',
        '...nnnnnnnnnn...',
        '..nffffffffffn..',
        '.nfmmmmmmmmmmmn.',
        '.nmmmmmmmmmmmtn.',
        'nntttnnnnnttttnn',
        'nmmttnyyynttttmn',
        'nmmttnnnnnttttmn',
        'ntmnmmmmmmmmnttn',
        'ntmnffffffffnttn',
        'ntmnmmmmmmmtnttn',
        'ntmnmnnnnmmtnttn',
        '.nnnmtttttttnnn.',
        '..ntnnnnnnnntn..',
        '...nnnnnnnnnn...',
      ],
      colors,
      x - 8,
      y - 8,
    )
  }
}

function shelf(ctx: Context, x: number, y: number, width: number) {
  const { r, box } = painter(ctx)
  box(p.night, x, y, width, 19)
  r(p.cedar, x + 1, y + 1, width - 2, 16)
  for (const dy of [2, 10]) {
    r(p.wine, x + 2, y + dy, width - 4, 6)
    for (let i = 2; i < width - 3; i += 2) {
      const h = 4 + ((i + dy) % 3)
      r([p.coral, p.mint, p.sun, p.iris, p.frost][(i + dy) % 5], x + i, y + dy + 6 - h, 2, h)
      r(p.cream, x + i, y + dy + 7 - h, 1)
    }
    r(p.peach, x + 1, y + dy + 6, width - 2)
  }
}

function sofa(ctx: Context, x: number, y: number) {
  const { r, box } = painter(ctx)
  box(p.wine, x - 10, y - 9, 20, 15, 3)
  box(p.rose, x - 9, y - 8, 18, 13, 2)
  for (const dx of [-7, 0]) {
    box(p.plum, x + dx, y - 7, 7, 10)
    box(p.pink, x + dx, y - 7, 6, 7)
    r(p.rose, x + dx + 2, y - 5, 2, 2)
    r(p.rose, x + dx + 1, y + 1, 6, 2)
  }
  box(p.wine, x - 10, y + 3, 20, 5)
  r(p.brick, x - 9, y + 4, 18, 3)
  for (const dx of [-11, 7]) {
    box(p.wine, x + dx, y - 2, 5, 9)
    r(p.rose, x + dx + 1, y - 1, 3, 6)
    r(p.pink, x + dx + 1, y - 1, 3, 2)
    r(p.wine, x + dx + 1, y + 8, 3, 2)
  }
}
export function furniture(ctx: Context, x: number, y: number, room: Room, variant: number) {
  const { r, box } = painter(ctx)
  if (room === 'bakery') return bakeryStand(ctx, x, y, variant)
  variant %= 4
  box('#b07c77', x - 9, y + 6, 20, 5, 2)
  if (roomFurniture(ctx, x, y, room, variant)) return
  if (room === 'grandma' && variant !== 2) return sofa(ctx, x, y)
  if (room === 'library' && variant !== 2) return shelf(ctx, x - 9, y - 9, 19)
  if (room === 'school' && variant === 2) {
    for (const dx of [-9, 0]) {
      box(p.night, x + dx, y - 10, 10, 20)
      r(p.deep, x + dx + 1, y - 9, 8, 18)
      r(p.water, x + dx + 1, y - 9, 7, 16)
      for (const i of [-7, -5, -3]) r(p.indigo, x + dx + 2, y + i, 5)
      r(p.glow, x + dx + 2, y + 1, 2, 3)
    }
    return
  }
  const wide = room === 'school'
  for (const dx of [-8, 4]) {
    r(p.night, x + dx, y + 1, 4, 9)
    r(p.oak, x + dx + 1, y + 2, 2, 7)
  }
  box(p.night, x - 11, y - 7, 22, 13, wide ? 1 : 4)
  box(p.oak, x - 10, y - 6, 20, 11, wide ? 1 : 3)
  box(p.cedar, x - 10, y - 7, 20, 10, wide ? 1 : 3)
  box(p.peach, x - 9, y - 6, 18, 7, wide ? 1 : 3)
  r(p.skin, x - 8, y - 6, 16)
  r(p.sienna, x - 7, y + 3, 14)
  if (room === 'school' || room === 'library') {
    r(p.brick, x - 6, y - 5, 8, 6)
    r(p.cream, x - 6, y - 6, 8, 5)
    r(p.deep, x - 5, y - 5, 5)
    r(p.deep, x - 5, y - 3, 4)
    r(p.saffron, x + 4, y - 5, 2, 6)
    r(p.wine, x + 4, y - 5, 2)
  } else {
    box(p.wine, x - 3, y - 7, 7, 7, 2)
    box(p.pine, x - 2, y - 6, 5, 5)
    r(p.mint, x - 1, y - 6, 2, 4)
    for (const dx of [-3, 0, 3]) {
      r(p.spruce, x + dx, y - 9, 1, 4)
      box(variant % 2 ? p.brick : p.grape, x + dx - 1, y - 11, 3, 3)
      r(p.sun, x + dx, y - 10)
    }
  }
}

export function interior(ctx: Context, room: Room, n: number, entry: number) {
  if (room === 'bakery') return bakery(ctx, n, entry)
  const { r, box } = painter(ctx)
  const [dark, light, floor, seam] = palettes[room]
  const size = n * tile + rim * 2
  box(p.night, 1, 2, size - 2, size - 2, 7)
  box(p.wine, 2, 3, size - 4, size - 5, 6)
  box(dark, 3, 4, size - 6, size - 9, 5)
  box(light, 4, 5, size - 8, size - 12, 4)
  // Wallpaper, lamp-lit back wall and oak dado.
  for (let x = 7; x < size - 8; x += 5) r(dark, x, 5, 1, size - 14)
  for (const y of [3, 14, size - 17, size - 10]) {
    r(p.wine, 6, y, size - 12, 4)
    r(p.cedar, 6, y, size - 12, 2)
    r(p.peach, 6, y, size - 12)
  }
  for (const x of [4, size - 17]) {
    for (let y = 18; y < size - 22; y += 12) {
      box(p.wine, x, y, 13, 12)
      r(p.cedar, x + 1, y + 1, 11, 10)
      r(p.oak, x + 2, y + 2, 9, 8)
      r(p.sienna, x + 2, y + 2, 9)
      r(p.peach, x + 2, y + 10, 9)
    }
  }
  for (const x of [size / 2 - 41, size / 2 + 19]) {
    box(p.wine, x, 1, 22, 16)
    r(p.deep, x + 1, 2, 20, 14)
    r(p.ice, x + 2, 3, 18, 12)
    r(p.snow, x + 3, 12, 16, 3)
    for (let i = 0; i < 6; i++) r(p.snow, x + 4 + i, 10 - i, 2)
    r(p.navy, x + 10, 2, 2, 14)
    r(p.navy, x + 1, 8, 20)
    for (const dx of [0, 17]) {
      r(dark, x + dx, 2, 5, 14)
      r(light, x + dx + 1, 2, 2, 14)
      r(p.sun, x + dx, 10, 5)
    }
    r(p.peach, x - 1, 16, 24)
  }
  const mid = size / 2
  box(p.wine, mid - 8, 1, 16, 16, 4)
  box(p.gold, mid - 7, 2, 14, 14, 4)
  box(p.cream, mid - 6, 3, 12, 12, 4)
  r(p.night, mid, 5, 1, 5)
  r(p.night, mid - 3, 9, 4)
  for (const x of [11 + 1, size - 12]) {
    for (const y of [15, size - 20]) {
      box(p.night, x - 5, y - 9, 10, 10, 2)
      box(p.gold, x - 4, y - 8, 8, 7, 2)
      box(p.glow, x - 3, y - 7, 6, 5)
      r(p.snow, x - 2, y - 6, 2, 3)
      r(p.wine, x - 2, y + 1, 4, 3)
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = rim + i * tile,
        y = rim + j * tile
      r((i + j) % 2 ? floor : seam, x, y, tile, tile)
      r('#b78e83', x, y, tile)
      r('#b78e83', x, y, 1, tile)
      r(p.cream, x + 1, y + 1, tile - 2)
      r(p.cream, x + 1, y + 2, 1, 4)
      for (const dy of [8, 16]) {
        r((i + j) % 2 ? seam : floor, x + 1, y + dy, tile - 1)
        r((i + j) % 2 ? seam : floor, x + 5, y + dy + 2, 6)
      }
    }
  for (let i = 0; i < 12; i++) {
    const x = entry - 24 + i * 4
    r(p.wine, x, size - 17, 4, 11)
    r(i % 2 === 0 ? light : dark, x, size - 16, 4, 9)
    r(p.glow, x + 1, size - 15, 2)
    r(p.glow, x + 1, size - 9, 2)
    r(p.sun, x + 1, size - 6, 2, 2)
  }
  decorateRoom(ctx, room, n, entry)
}
