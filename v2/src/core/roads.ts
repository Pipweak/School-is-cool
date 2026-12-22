import type { Level, Pos } from '../contracts'

type Crossing = Pos & { vertical: boolean; side: number; segment: number }
export type RoadTrack = { path: readonly number[]; crossings: Crossing[] }

export function roadLayout({ road, rows }: Level) {
  if (road === undefined) return
  const paths = typeof road === 'number' ? [[road * 9, road * 9 + 8]] : road
  const axes = new Map<number, 'horizontal' | 'vertical' | 'corner'>()
  const tracks: RoadTrack[] = paths.map((path) => {
    const crossings: Crossing[] = []
    for (let j = 1; j < path.length; j++) {
      const a = path[j - 1],
        b = path[j],
        vertical = a % 9 === b % 9
      if (
        a === b ||
        (!vertical && Math.floor(a / 9) !== Math.floor(b / 9)) ||
        ![a, b].every((p) => Number.isInteger(p) && p >= 0 && p < 81)
      )
        throw Error('Invalid road segment')
      const step = Math.sign(b - a) * (vertical ? 9 : 1)
      for (let p = a; ; p += step) {
        const x = p % 9,
          y = Math.floor(p / 9)
        const corner = p === a && j > 1
        if (!corner && axes.has(p)) throw Error('Overlapping roads')
        axes.set(p, corner ? 'corner' : vertical ? 'vertical' : 'horizontal')
        if (!corner && rows[y]?.[x] === 'L')
          crossings.push({ x, y, vertical, side: crossings.length ? -1 : 1, segment: j - 1 })
        if (p === b) break
      }
    }
    return { path, crossings }
  })
  return { axes, tracks }
}

export function validateRoad(level: Level) {
  const layout = roadLayout(level)
  if (!layout) return
  const { rows } = level,
    { tracks, axes } = layout
  const flat = rows.join('')
  if (
    rows.length !== 9 ||
    rows[0].length !== 9 ||
    tracks.length < 1 ||
    tracks.length > 2 ||
    flat.split('L').length !== 1 + 2 * tracks.length
  )
    throw Error('Invalid road layout')
  for (const [p, axis] of axes) {
    if (flat[p] !== '.' && (flat[p] !== 'L' || axis === 'corner'))
      throw Error('Occupied road or zebra on bend')
  }
  const lanes = new Set<string>()
  for (const { path, crossings } of tracks) {
    if (path.length < 2 || path.length > 4 || crossings.length !== 2)
      throw Error('Expected two crossings per street')
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      const vertical = a % 9 === b % 9
      const lane = vertical ? a % 9 : Math.floor(a / 9)
      if (
        lane < 2 ||
        lane > 6 ||
        Math.abs(b - a) < (vertical ? 18 : 2) ||
        (i > 1 && vertical === (path[i - 2] % 9 === a % 9))
      )
        throw Error('Invalid road bend or missing ice bank')
    }
    const [first, second] = crossings
    if (first.segment === second.segment && Math.hypot(first.x - second.x, first.y - second.y) < 3)
      throw Error('Too little space for stopped cars')
    for (const [i, j] of [
      [0, 1],
      [path.length - 1, path.length - 2],
    ]) {
      const p = path[i],
        vertical = p % 9 === path[j] % 9
      const edge = vertical ? Math.floor(p / 9) : p % 9
      if (edge !== 0 && edge !== 8) throw Error('Road must meet the frame')
    }
    for (const { x, y, vertical, side } of crossings) {
      const lane = vertical ? 'row' + y : 'column' + x
      const line = vertical ? rows[y] : rows.map((row) => row[x]).join('')
      const near = vertical ? x : y
      const across = vertical ? 1 : 9
      const p = 9 * y + x
      // A glide must never encounter two signals or open a room mid-crossing.
      if (
        lanes.has(lane) ||
        x === 0 ||
        y === 0 ||
        x === 8 ||
        y === 8 ||
        axes.has(p - across) ||
        axes.has(p + across) ||
        line.includes('k') ||
        !'.G'.includes(line[near - 1]) ||
        !'.G'.includes(line[near + 1]) ||
        rows[y + (vertical ? 1 : side)]?.[x + (vertical ? side : 1)] !== '.' ||
        axes.has((y + (vertical ? 1 : side)) * 9 + x + (vertical ? side : 1))
      )
        throw Error('Blocked crosswalk or signal')
      lanes.add(lane)
    }
  }
}
