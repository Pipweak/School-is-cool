import type { Biome, Level, Room } from '../contracts'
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

// Short interiors for mornings with multiple visits, keyed by outdoor mission tile.
const errands: Record<number, Record<string, { room: Room; rows: string[]; optimal: number }>> = {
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
    const visit = ('room' in leg ? leg.room : undefined) as Room | undefined
    const level: Level = {
      ...boards[i][j],
      id,
      key: j ? key + '-' + j : key,
      title,
      biome,
      stage: j + 1,
      next,
      target: leg.moves,
      ordered: id === 110 && biome === 'village',
      startBits: id === 146 && biome === 'river' ? BITS.water : 0,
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
    if (id === 146 && biome === 'river') level.sluice = { x: 6, y: 2, width: 2, height: 2 }
    setTide(level)
    if (id === 162 && !j) {
      level.alternate = { ...fork[0], id, title, biome: 'river', stage: 2, key: key + '-river' }
      setTide(level.alternate)
    }
    next = level
  }
  return next!
})
