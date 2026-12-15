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
const gate: Partial<Record<string, number>> = { A: 1, B: 2 }

export function initial(level: Level): State {
  for (const [y, row] of level.rows.entries()) {
    const x = row.indexOf('S')
    if (x >= 0) return { x, y, bits: 0, won: false }
  }
  throw new Error('Missing start')
}

/** The only movement rule used by gameplay, search, replay and hints. */
export function simulateMove(level: Level, state: State, dir: Dir): Move {
  const reject = (stop: 'blocked' | 'cycle'): Move => ({ accepted: false, state, path: [], stop })
  if (state.won) return reject('blocked')
  let { x, y, bits } = state
  let delta = vectors[dir]
  let stop: Move['stop'] = 'wall'
  const path: Step[] = []
  const switches = new Set<number>()
  const arrows = new Set<number>()
  const width = level.rows[0]!.length
  while (true) {
    const nx = x + delta.x
    const ny = y + delta.y
    const tile = level.rows[ny]?.[nx]
    if (!tile || tile === '#' || (gate[tile] && !(bits & gate[tile]))) break
    x = nx
    y = ny
    const id = y * width + x
    if ((tile === 'a' || tile === 'b') && !switches.has(id)) {
      switches.add(id)
      bits ^= tile === 'a' ? 1 : 2
      // After a new plate fires, a previously visited arrow may now lead elsewhere.
      arrows.clear()
    }
    path.push({ x, y, bits, tile })
    if (tile === 'G' || tile === '*') {
      stop = tile === 'G' ? 'goal' : 'snow'
      break
    }
    const redirect = wind[tile]
    if (redirect) {
      // A repeated arrow fixes both position and outgoing direction. Without
      // a new plate in between, every subsequent step would repeat forever.
      if (arrows.has(id)) return reject('cycle')
      arrows.add(id)
      delta = vectors[redirect]
    }
  }
  if (x === state.x && y === state.y && bits === state.bits) return reject('blocked')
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
      const move = simulateMove(level, node.state, dir)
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
      if ('*^>v<abAB'.includes(row[x]!) && !used.has(y * row.length + x)) unused.push({ x, y })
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
      (row) => typeof row !== 'string' || row.length !== rows[0]?.length || !/^[.#SG*^>v<abAB]+$/.test(row),
    )
  )
    throw new Error('Invalid board shape or tile')
  const board = rows.join('')
  if (board.split('S').length !== 2 || board.split('G').length !== 2) {
    throw new Error('Expected one start and one goal')
  }
  for (const group of ['a', 'b']) {
    if (board.includes(group) !== board.includes(group.toUpperCase()))
      throw new Error('Unlinked gate or switch')
  }
  const { cycles, route } = analyze(level)
  if (cycles) throw new Error('Reachable wind cycle')
  if (!route) throw new Error('Unsolvable board')
  if (route.length !== level.optimal) throw new Error(`Expected optimal count ${route.length}`)
}
