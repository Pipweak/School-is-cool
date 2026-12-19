// Hand-drawn glyphs on a 16px grid. All icons are decorative, paired with a label.
const paths = {
  bus: 'M3 1h10v1h1v6h2v3h-2v3h-1v2h-2v-2H5v2H3v-2H2v-3H0V8h2V2h1zm1 3v4h8V4zm0 6v2h2v-2zm6 0v2h2v-2z',
  game: 'M3 3h10v1h1v2h1v3h1v4h-1v1h-3v-1h-1v-2H5v2H4v1H1v-1H0V9h1V6h1V4h1zM4 5v2H2v1h2v2h1V8h2V7H5V5zm7 0v2h2V5zM9 8v2h2V8z',
  video: 'M1 1h14v1h1v9h-1v1H9v1h3v2H4v-2h3v-1H1v-1H0V2h1zm1 2v7h12V3zM3 4h4v1H5v2H3z',
  play: 'M4 1h2v1h2v2h2v1h2v2h2v2h-2v2h-2v1H8v2H6v1H4z',
  settings:
    'M6 0h4v2h2V1h2v1h1v3h-2v1h3v4h-3v1h2v3h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-3h2v-1H0V6h3V5H1V2h1V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  map: 'M0 3h2V2h2V1h2v1h2v1h2V2h2V1h4v12h-2v1h-2v1H9v-1H7v-1H5v1H3v1H0zm2 2v7h1v-1h1V4H3v1zm4-1v7h2v1h1V5H8V4zm5 1v7h1v-1h2V4h-2v1z',
  next: 'M5 1h3v2h2v2h2v2h2v2h-2v2h-2v2H8v2H5v-3h2v-2h2V9h1V7H9V6H7V4H5z',
  back: 'M11 1H8v2H6v2H4v2H2v2h2v2h2v2h2v2h3v-3H9v-2H7V9H6V7h1V6h2V4h2z',
  home: 'M7 1h2v1h1v1h2v2h2v2h2v2h-2v6H9v-5H7v5H2V9H0V7h2V5h2V3h2V2h1z',
  sound: 'M6 2h2v12H6v-2H4v-1H1V5h3V4h2zm4 3h2v6h-2zm2-3h2v2h1v8h-1v2h-2v-2h1V4h-1z',
  mute: 'M6 2h2v12H6v-2H4v-1H1V5h3V4h2zm4 3h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
  full: 'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z',
  credits: 'M6 0h4v2h3v1h1v3h2v4h-2v3h-1v1h-3v2H6v-2H3v-1H2v-3H0V6h2V3h1V2h3zM7 3v2h2V3zM6 7v1h1v4h3v-1H9V7z',
  undo: 'M6 2v3h6v1h2v2h1v5h-2v1H9v-2h3v-1h1V9h-1V8h-2V7H6v3H5V9H3V7H1V5h2V3h2V2z',
  restart:
    'M5 1h6v1h2V0h2v6H9V4h2V3H6v1H4v2H3v4h1v2h2v1h4v-1h2v-2h1V8h2v3h-1v2h-2v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z',
  hint: 'M5 0h6v1h2v2h1v5h-2v2h-1v2H5v-2H4V8H2V3h1V1h2zM6 2v1H5v1H4v3h2V5h1V4h3V2zm0 12h4v2H6z',
  pause: 'M3 2h4v12H3zm6 0h4v12H9z',
  lock: 'M5 1h6v1h1v1h1v4h1v8H2V7h1V3h1V2h1zm1 2v1H5v3h6V4h-1V3zm1 6v3h2V9z',
  check: 'M1 8h2V7h1v1h1v1h2V7h2V5h2V3h2V2h2v4h-2v2h-2v2H9v2H7v2H5v-2H3v-2H1z',
  up: 'M7 1h2v2h2v2h2v2h2v2h-5v6H6V9H1V7h2V5h2V3h2z',
  pin: 'M5 1h6v1h2v2h1v5h-2v2h-2v2H9v2H7v-2H6v-2H4V9H2V4h1V2h2zM6 4v4h4V4z',
  snow: 'M7 0h2v4h2V2h2v2h-2v2H9v1h3V6h2v1h2v2h-2v1h-2V9H9v1h2v2h2v2h-2v-2H9v4H7v-4H5v2H3v-2h2v-2h2V9H4v1H2V9H0V7h2V6h2v1h3V6H5V4H3V2h2v2h2z',
}

export type Icon = keyof typeof paths | 'left' | 'down' | 'right'
export function icon(name: Icon) {
  const path = name === 'left' || name === 'down' || name === 'right' ? paths.up : paths[name]
  return `<svg class="glyph ${name}" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd"><path d="${path}"/></svg>`
}

export const bell = `<svg class="bell" aria-hidden="true" viewBox="0 0 20 20">
  <path fill="#282c51" d="M7 0h6v2h1v2h2v2h1v5h1v1h1v5h-6v2H7v-2H1v-5h1v-1h1V6h1V4h2V2h1z"/>
  <path fill="#ca5239" d="M8 1h4v1h1v2H7V2h1zM8 16h4v2H8z"/>
  <path fill="#ed832b" d="M7 4h6v1h2v2h1v5h1v1h1v2H2v-2h1v-1h1V7h1V5h2z"/>
  <path fill="#ffd94d" d="M7 4h5v1h1v2h1v4H4V7h1V5h2zM3 12h14v2H3z"/>
  <path fill="#ffffd3" d="M7 5h3v1H8v1H7v2H5V7h1V6h1zm-3 7h5v1H4zm4-11h2v1H8z"/>
</svg>`

// The title is an original set of 9×11 pixel capitals. Each pass traces a
// stepped silhouette so adjacent blocks share their outline, like an enamel pin.
const letters = {
  S: [126, 255, 483, 448, 496, 254, 31, 7, 391, 510, 252],
  C: [126, 255, 483, 448, 448, 448, 448, 448, 483, 255, 126],
  H: [455, 455, 455, 455, 511, 511, 511, 455, 455, 455, 455],
  O: [124, 254, 455, 455, 455, 455, 455, 455, 455, 254, 124],
  L: [448, 448, 448, 448, 448, 448, 448, 448, 448, 511, 511],
}
function word(label: string, shifts: number[], colors: string[]) {
  const pixels = new Set<number>()
  for (const [i, c] of [...label].entries()) {
    letters[c as keyof typeof letters].forEach((row, y) => {
      for (let x = 0; x < 9; x++) if (row & (256 >> x)) pixels.add(100 * (y + shifts[i]!) + x + 10 * i)
    })
  }
  const layers: string[] = []
  function paint(from: number, to: number, color: string, weight = 1, offset = 0) {
    const path = [...pixels]
      .filter((p) => p >= 100 * from && p < 100 * to)
      .map((p) => `M${p % 100} ${Math.floor(p / 100) + offset}h1v1h-1z`)
      .join('')
    layers.push(
      `<path d="${path}" fill="${color}" ${weight > 1 ? `stroke="${color}" stroke-width="${weight - 1}"` : ''}/>`,
    )
  }
  paint(0, 16, '#242847', 5, 2)
  paint(0, 16, '#242847', 5)
  paint(0, 16, '#4669a0', 3, 1)
  paint(0, 16, '#2f3964', 3)
  paint(0, 16, colors[2]!)
  paint(0, 10, colors[1]!)
  paint(0, 5, colors[0]!)
  return layers.join('')
}
const star =
  '<path fill="#282b50" d="M2 0h2v2h2v2H4v2H2V4H0V2h2z"/><path fill="#fff680" d="M2.5.5h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>'
export const logo = `<h1 class="wordmark" aria-label="School is Cool"><svg aria-hidden="true" viewBox="0 0 81 44" shape-rendering="crispEdges">
  <g transform="translate(10 4)">${word('SCHOOL', [2, 1, 0, 0, 1, 2], ['#fffef4', '#fff5d9', '#abd9f7'])}</g>
  <g transform="translate(27 22) scale(1.14)">${word('COOL', [1, 0, 0, 1], ['#fff483', '#ffcd45', '#fb853c'])}</g>
  <g transform="translate(9 24)">
    <path fill="#25294e" d="M1 0h14v1h2v9h-2v2H1v-2h-2V1h2z"/>
    <path fill="#cf3942" d="M1 1h14v1h1v7h-1v1H1V9H0V2h1z"/>
    <path fill="#fb5d4d" d="M1 1h14v1h1v5H0V2h1z"/>
    <path fill="#fffce4" d="M2 2h5v1H5.5v4H7v1H2V7h1.5V3H2zm7 0h5v1h-4v1h3v1h1v2h-1v1H8V7h4V6H9V5H8V3h1z"/>
  </g>
</svg>${[
  'translate(0 13)',
  'translate(71 0) scale(1.2)',
  'translate(75 25) scale(.8)',
  'translate(16 37) scale(.75)',
]
  .map(
    (position) =>
      `<svg class="twinkle" aria-hidden="true" viewBox="0 0 81 44" shape-rendering="crispEdges"><g transform="${position}">${star}</g></svg>`,
  )
  .join('')}</h1>`
