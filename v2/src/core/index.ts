import type { Dir, Level, Move, Pos, State, Step } from '../contracts'

// This order breaks ties between equally short solutions, including hints.
const directions: readonly Dir[] = ['up', 'right', 'down', 'left']
const vectors: Record<Dir, Pos> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
}
const wind: Partial<Record<string, Dir>> = { '^': 'up', '>': 'right', v: 'down', '<': 'left' }
const oneWay: Partial<Record<string, Dir>> = { 1: 'up', 2: 'right', 3: 'down', 4: 'left' }
const switches = { a: 1, b: 2, p: 4, r: 8 }
const gate: Partial<Record<string, number>> = { A: switches.a, B: switches.b, P: switches.p }
const pickups = { c: 16, k: 32, m: 64 }
const trafficPhase = 128

export function pickupBit(tile: string) {
  return pickups[tile as keyof typeof pickups] ?? 0
}

export function switchBit(tile: string) {
  return switches[tile.toLowerCase() as keyof typeof switches] ?? 0
}

function items(layout: string) {
  return (
    (layout.includes('c') ? pickups.c : 0) |
    (layout.includes('k') ? pickups.k : 0) |
    (layout.includes('m') ? pickups.m : 0)
  )
}

export function requiredItems(level: Level) {
  return items(level.rows.join(''))
}

// Compute once per search. Keeping this local avoids stale rules when a
// designer removes a tile and solves the modified layout.
function rules(level: Level) {
  const layout = level.rows.join('')
  return {
    items: items(layout),
    traffic: /[tuC]/.test(layout),
    first: layout.indexOf('o'),
    last: layout.lastIndexOf('o'),
  }
}

export function carAt(level: Level, x: number, y: number, bits: number) {
  return level.rows[y]?.[x - (bits & trafficPhase ? 1 : 0)] === 'C'
}

export function greenLight(tile: string, bits: number) {
  return tile === (bits & trafficPhase ? 'u' : 't')
}

export function initial(level: Level): State {
  for (const [y, row] of level.rows.entries()) {
    const x = row.indexOf('S')
    if (x >= 0) return { x, y, bits: 0, won: false }
  }
  throw new Error('Missing start')
}

/** The only movement rule used by gameplay, search, replay and hints. */
export function simulateMove(level: Level, state: State, dir: Dir): Move {
  return slide(level, state, dir, rules(level))
}

function slide(level: Level, state: State, dir: Dir, board: ReturnType<typeof rules>): Move {
  const reject = (stop: 'blocked' | 'cycle'): Move => ({ accepted: false, state, path: [], stop })
  if (state.won) return reject('blocked')
  let { x, y, bits } = state
  let delta = vectors[dir]
  let stop: Move['stop'] = 'wall'
  const path: Step[] = []
  const pressed = new Set<number>()
  const redirects = new Set<number>()
  const width = level.rows[0]!.length
  while (true) {
    const nx = x + delta.x
    const ny = y + delta.y
    const tile = level.rows[ny]?.[nx]
    if (!tile || tile === '#' || tile === '~' || (gate[tile] && !(bits & gate[tile]))) break
    if (tile === 'G' && (bits & board.items) !== board.items) break
    if ((tile === 'R' || level.rows[y][x] === 'R') && !!(bits & switches.r) !== !!delta.y) break
    if ((tile === 't' || tile === 'u') && !greenLight(tile, bits)) break
    if (board.traffic && carAt(level, nx, ny, bits)) break
    const allowed = oneWay[tile]
    if (allowed && delta !== vectors[allowed]) break
    x = nx
    y = ny
    const id = y * width + x
    const plate = switches[tile as keyof typeof switches]
    if (plate && !pressed.has(id)) {
      pressed.add(id)
      bits ^= plate
      redirects.clear()
    }
    const item = pickupBit(tile)
    if (item && !(bits & item)) {
      // Lower bits correspond to earlier errands. Missing errands are skipped.
      const earlier = board.items & (item - 1)
      if (!level.ordered || (bits & earlier) === earlier) {
        bits |= item
        redirects.clear()
      }
    }
    path.push({ x, y, bits, tile })
    if (tile === 'G' || tile === '*') {
      stop = tile === 'G' ? 'goal' : 'snow'
      break
    }
    const redirect = wind[tile]
    if (redirect) {
      delta = vectors[redirect]
    } else if (tile === 'o' && board.first !== board.last) {
      const exit = id === board.first ? board.last : board.first
      x = exit % width
      y = Math.floor(exit / width)
      path.push({ x, y, tile, bits, teleport: true })
    } else {
      continue
    }
    // Tunnels preserve their incoming direction, so a second visit from
    // another side need not be a loop. A plate or pickup can change the exit.
    const key = id * 9 + 3 * delta.y + delta.x
    if (redirects.has(key)) return reject('cycle')
    redirects.add(key)
  }
  if (x === state.x && y === state.y && bits === state.bits) return reject('blocked')
  if (board.traffic) {
    bits ^= trafficPhase
    if (carAt(level, x, y, bits)) return reject('blocked')
  }
  return { accepted: true, state: { x, y, bits, won: stop === 'goal' }, path, stop }
}

interface Node {
  state: State
  distance: number
  ways: number
  previous?: { from: Node; dir: Dir }
  incoming: Node[]
}

function routeTo(goal: Node): Dir[] {
  const path: Dir[] = []
  let node = goal
  while (node.previous) {
    path.push(node.previous.dir)
    node = node.previous.from
  }
  return path.reverse()
}

// In play, stop at the first solved depth. During authoring, traverse all
// branches, so even a loop off the optimal path disqualifies a puzzle.
function search(level: Level, start: State, exhaustive: boolean) {
  const board = rules(level)
  const width = level.rows[0]!.length
  const size = width * level.rows.length
  const key = (s: State) => s.bits * size + s.y * width + s.x
  const queue: Node[] = [{ state: start, distance: 0, ways: 1, incoming: [] }]
  const seen = new Map<number, Node>([[key(start), queue[0]!]])
  const goals: Node[] = []
  const used = new Set<number>()
  let cycles = 0
  let edges = 0
  let maxBranches = 0
  // Fixed work limits keep search deterministic independent of clock speed.
  let remainingSteps = 1_000_000
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i]!
    if (node.state.won) {
      goals.push(node)
      if (!exhaustive) break
      continue
    }
    let branches = 0
    for (const dir of directions) {
      const move = slide(level, node.state, dir, board)
      if (move.stop === 'cycle') cycles++
      if (!move.accepted) continue
      remainingSteps -= move.path.length
      if (remainingSteps < 0 || queue.length > 16_384) throw new Error('Search budget exceeded')
      if (exhaustive) {
        for (const step of move.path) used.add(step.y * width + step.x)
      }
      branches++
      const id = key(move.state)
      let next = seen.get(id)
      if (!next) {
        next = {
          state: move.state,
          distance: node.distance + 1,
          ways: 0,
          previous: { from: node, dir },
          incoming: [],
        }
        seen.set(id, next)
        queue.push(next)
      }
      if (exhaustive) {
        next.incoming.push(node)
        if (next.distance === node.distance + 1) {
          next.ways = Math.min(Number.MAX_SAFE_INTEGER, next.ways + node.ways)
        }
      }
    }
    edges += branches
    maxBranches = Math.max(maxBranches, branches)
  }
  const route = goals[0] ? routeTo(goals[0]) : null
  return { route, goals, used, cycles, edges, maxBranches, reachable: seen.size }
}

export function solve(level: Level, state: State = initial(level)): Dir[] | null {
  return search(level, state, false).route
}

/** A losing state can only be escaped with undo/restart. Count such states
 * by following the directed graph backwards from every possible goal. */
export function analyze(level: Level) {
  const { route, goals, used, cycles, edges, maxBranches, reachable } = search(level, initial(level), true)
  const winning = new Set(goals)
  for (const node of winning) {
    for (const prev of node.incoming) winning.add(prev)
  }
  const unused: Pos[] = []
  for (const [y, row] of level.rows.entries()) {
    for (let x = 0; x < row.length; x++) {
      if ('*^>v<abABopPrRckmtu1234'.includes(row[x]!) && !used.has(y * row.length + x)) unused.push({ x, y })
    }
  }
  const optimal = route?.length ?? null
  const optimalRoutes = goals
    .filter((node) => node.distance === optimal)
    .reduce((sum, node) => Math.min(Number.MAX_SAFE_INTEGER, sum + node.ways), 0)
  return {
    route,
    optimal,
    optimalRoutes,
    reachable,
    losing: reachable - winning.size,
    branches: edges / (reachable - goals.length),
    maxBranches,
    cycles,
    unused,
  }
}

function translated(value: unknown) {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((text) => typeof text === 'string' && text.trim().length > 0)
  )
}

/** Reject malformed authored data before play. Diagnostics about optional
 * routes and recoverability remain available separately through analyze(). */
export function validate(level: Level): void {
  const { rows, id, title, cue } = level
  if (!Number.isSafeInteger(id) || id < 1 || !translated(title) || (cue !== undefined && !translated(cue))) {
    throw new Error('Invalid level metadata')
  }
  if (
    !Array.isArray(rows) ||
    !rows.length ||
    rows.some(
      (row) =>
        typeof row !== 'string' ||
        row.length !== rows[0]?.length ||
        !/^[.#SG*^>v<abABo~pPrRckmtuC1234]+$/.test(row),
    )
  )
    throw new Error('Invalid board shape or tile')
  const board = rows.join('')
  if (board.split('S').length !== 2 || board.split('G').length !== 2) {
    throw new Error('Expected one start and one goal')
  }
  if (board.includes('o') && board.split('o').length !== 3) throw Error('Expected two tunnel mouths')
  if (rows.some((row) => /C(?!\.)/.test(row))) throw Error('Car requires a free cell to its right')
  if (['c', 'k', 'm'].some((tile) => board.split(tile).length > 2)) throw Error('Duplicate errand')
  for (const group of ['a', 'b', 'p', 'r']) {
    if (board.includes(group) !== board.includes(group.toUpperCase()))
      throw new Error('Unlinked gate or switch')
  }
  const { cycles, route } = analyze(level)
  if (cycles) throw new Error('Reachable wind cycle')
  if (!route) throw new Error('Unsolvable board')
  if (route.length !== level.optimal) throw new Error(`Expected optimal count ${route.length}`)
}
