import type { Biome, Level, Room, Dir, Mechanic } from '../contracts'
import { BITS } from '../core'
import boards from './boards-b.json' with { type: 'json' }
import plan from './itinerary.json' with { type: 'json' }
import rooms from './rooms.json' with { type: 'json' }
import fork from './fork.json' with { type: 'json' }
import { buildings, titleOf } from './names'

export function* stages(first: Level): Generator<Level> {
  for (let leg: Level | undefined = first; leg; leg = leg.next) {
    yield leg
    yield* Object.values(leg.interiors ?? {})
    if (leg.alternate) yield leg.alternate
  }
}

// Short interiors keyed by outdoor mission tile.
const errands: Record<number, Record<string, { room: Room; rows: string[]; optimal: number }>> = {
  30: { c: { room: 'home', rows: ['..#..', '.#.G.', '...#.', '.....', '..S..'], optimal: 4 } },
  80: {
    c: { room: 'cafe', rows: ['.....', '.G#..', '#..#.', '.#...', '..S..'], optimal: 6 },
    k: { room: 'bakery', rows: ['...G#', '.##..', '#....', '.....', '.S...'], optimal: 6 },
  },
  110: {
    c: { room: 'cafe', rows: ['#.G..', '.....', '.#.#.', '.....', '.S..#'], optimal: 6 },
    k: { room: 'bakery', rows: ['.#G.#', '..#..', '.....', '.....', '.S..#'], optimal: 6 },
    m: { room: 'grandma', rows: ['..G#.', '#....', '...#.', '.#...', '.S...'], optimal: 6 },
  },
}

// Each key identifies a whole trip, including visits, branch and rules. A changed
// layout retires the old record while preserving the player's unlock frontier.
function keyFor(id: number, data: unknown) {
  let hash = 2166136261
  for (const ch of JSON.stringify(data)) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619)
  return 'morning-' + id + '-' + (hash >>> 0).toString(36)
}

// The same tiles drive collisions, the animated waterline and the tutorial.
function setTide(level: Level) {
  if (!level.ferry) return
  const rows = level.rows.filter((row) => row.includes('z'))
  if (!rows.length) return
  level.tidalBank = {
    x: rows[0].indexOf('z'),
    y: level.rows.indexOf(rows[0]),
    width: rows[0].lastIndexOf('z') - rows[0].indexOf('z') + 1,
    height: rows.length,
  }
  level.startBits = 3 * BITS.tide
}

// The wheel sits above the separating wall. The arm next to the river starts full.
function setSluice(level: Level) {
  if (!level.ferry) return
  const y = level.rows.findIndex((row) => row.includes('q'))
  if (y < 0) return
  const x = level.rows[y].indexOf('q')
  const first = level.rows[y + 1]
  const riverOnRight = first.indexOf('~') > x
  level.sluice = {
    x,
    y,
    riverOnRight,
    width: x - first.indexOf('Q'),
    leftHeight: level.rows.filter((row) => row.includes('Q')).length,
    rightHeight: level.rows.filter((row) => row.includes('V')).length,
  }
  level.startBits = riverOnRight ? 0 : BITS.water
}

// Several independent interactions can share the same board.
const symbols: Record<Mechanic, RegExp> = {
  snowman: /!/,
  lift: /=/,
  log: /[/%]/,
  web: /w/,
  ice: /I/,
  fox: /f/,
  duo: /T/,
}
function pieces(rows: readonly string[]) {
  const layout = rows.join('')
  const active = (Object.keys(symbols) as Mechanic[]).filter((name) => symbols[name].test(layout))
  return active.length ? Object.fromEntries(active.map((name) => [name, true])) : undefined
}

// Fixed for the entire crossing. Unlisted rivers retain the original eastward flow.
function current(id: number): Dir {
  if ([109, 111, 116, 119, 121, 129, 145, 146, 153, 154, 165, 173].includes(id)) return 'left'
  if ([108, 113, 118, 122, 128, 131, 132, 139, 149, 155, 156, 160, 170, 178].includes(id)) return 'down'
  if ([110, 115, 117, 120, 126, 134, 147, 151, 157, 161, 169, 176].includes(id)) return 'up'
  return 'right'
}

export const levels: Level[] = plan.map((trip, i) => {
  const id = i + 1
  const title = titleOf(id)
  const interior = rooms.find((r) => r.id === id)
  const key =
    id <= 5
      ? 'classic-' + id
      : keyFor(id, [trip, boards[i], errands[id] ?? interior, id === 162 ? fork : undefined])
  let next: Level | undefined
  for (let j = trip.length - 1; j >= 0; j--) {
    const leg = trip[j]
    const biome = leg.biome as Biome
    const mechanics = pieces(boards[i][j].rows)
    const visit = ('room' in leg ? leg.room : undefined) as Room | undefined
    const level: Level = {
      ...boards[i][j],
      id,
      key: j ? key + '-' + j : key,
      title: id === 169 && mechanics?.duo ? ['Sur le chemin de l’école', 'The way to school'] : title,
      biome,
      mechanics,
      bollards: biome === 'city' && [157, 159, 163, 165, 168, 175].includes(id),
      drift: mechanics?.ice ? current(id) : undefined,
      stage: j + 1,
      next,
      target: leg.moves,
      ordered: id === 110 && biome === 'village',
      startBits: 0,
    }
    const roomsHere = visit && interior ? { k: { ...interior, room: visit } } : j === 0 && errands[id]
    if (roomsHere) {
      level.interiors = {}
      for (const [tile, layout] of Object.entries(roomsHere)) {
        level.interiors[tile] = {
          ...layout,
          id,
          key: level.key + '-inside' + (visit ? '' : '-' + tile),
          title: buildings[layout.room],
          biome,
          stage: j + 1,
        }
      }
    }
    setSluice(level)
    setTide(level)
    if (id === 162 && !j) {
      level.alternate = { ...fork[0], id, title, biome: 'river', stage: 2, key: key + '-river' }
      setTide(level.alternate)
    }
    next = level
  }
  return next!
})
