import { roadLayout, validateRoad } from './roads'
import type { Dir, Level, Move, Pos, State, Step } from '../contracts'

// This order breaks ties between equally short solutions, including hints.
const directions: readonly Dir[] = ['up', 'right', 'down', 'left']
const vectors: Record<Dir, Pos> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
}
// Movement and the current shown on the ice must agree, including at the edges.
export function floeVector(level: Level) {
  return vectors[level.drift ?? 'right']
}
export function floeDestination(level: Level, cell: number) {
  const width = level.rows[0].length
  const delta = floeVector(level)
  const x = (cell % width) + delta.x,
    y = Math.floor(cell / width) + delta.y
  const floor = level.rows[y]?.[x]
  return floor === '.' || floor === 'S' ? y * width + x : cell
}
const wind: Partial<Record<string, Dir>> = { '^': 'up', '>': 'right', v: 'down', '<': 'left' }
const oneWay: Partial<Record<string, Dir>> = { 1: 'up', 2: 'right', 3: 'down', 4: 'left' }
const switches = { a: 1, b: 2, p: 4, r: 8 }
const gate: Partial<Record<string, number>> = { A: switches.a, B: switches.b, P: switches.p }
const pickups = { c: 16, k: 32, m: 64 }
const trafficPhase = 128

// The low byte is shared with saved Act I and Act II replays. Higher fields
// encode all local switches and clocks. Positions live separately in State.
export const BITS = {
  broken: 256,
  plate: 512,
  horizontal: 1024,
  web: 2048,
  raft: 4096,
  tide: 8192,
  water: 65536,
  diverted: 262144,
  visit: 524288,
} as const
export const tidePhase = (bits: number) => (bits >>> 13) & 7
export const basinDepth = (bits: number) => (bits >>> 16) & 3
const mirrors: Record<string, Record<Dir, Dir>> = {
  '/': { up: 'right', right: 'up', down: 'left', left: 'down' },
  '%': { up: 'left', left: 'up', down: 'right', right: 'down' },
}
const reverse: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' }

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

// School ends in class. Elsewhere a visit has two legs on the same board.
export function roomExit(level: Level) {
  if (!level.room || level.room === 'school') return
  return level.rows.some((row) => row.includes('E')) ? 'E' : 'S'
}

// Compute once per search. Keeping this local avoids stale rules when a
// designer removes a tile and solves the modified layout.
function rules(level: Level) {
  const layout = level.rows.join('')
  return {
    items: items(layout),
    street: roadLayout(level)?.axes,
    traffic: /[tuC]/.test(layout),
    first: layout.indexOf('o'),
    last: layout.lastIndexOf('o'),
    raftA: layout.indexOf('F'),
    raftB: layout.lastIndexOf('F'),
    tide: layout.includes('z'),
    exit: layout.indexOf('E'),
    goal: layout.indexOf('G'),
    door: roomExit(level),
  }
}

export function carAt(level: Level, x: number, y: number, bits: number) {
  return level.rows[y]?.[x - (bits & trafficPhase ? 1 : 0)] === 'C'
}

export function greenLight(tile: string, bits: number) {
  return tile === (bits & trafficPhase ? 'u' : 't')
}

export function initial(level: Level): State {
  const layout = level.rows.join('')
  const start = layout.indexOf('S')
  if (start < 0) throw new Error('Missing start')
  const width = level.rows[0].length
  const state: State = {
    x: start % width,
    y: Math.floor(start / width),
    bits: level.startBits ?? 0,
    won: false,
  }
  if (layout.includes('X')) state.crate = layout.indexOf('X')
  if (layout.includes('f')) state.fox = layout.indexOf('f')
  if (layout.includes('I')) state.ice = layout.indexOf('I')
  if (layout.includes('T')) state.twin = layout.indexOf('T')
  // The raft always waits on Mika's starting bank, independently of basin levels.
  if (level.ferry && state.x < level.rows[state.y].indexOf('~')) state.bits |= BITS.raft
  return state
}

function advanceTide(bits: number) {
  return bits + (tidePhase(bits) === 5 ? -5 : 1) * BITS.tide
}

/** The only movement rule used by gameplay, search, replay and hints. */
export function simulateMove(level: Level, state: State, dir: Dir): Move {
  return slide(level, state, dir, rules(level))
}

// Mark the first unsafe square beyond the braking point. A complete crossing
// remains legal even on the last turn and needs no warning.
export function tideWarnings(level: Level, state: State) {
  if (!level.tidalBank || state.won || tidePhase(state.bits) !== 2) return []
  const board = rules(level)
  return directions.flatMap((dir) => {
    const { unsafeStop } = slide(level, state, dir, board)
    return unsafeStop ? [{ ...unsafeStop, dir }] : []
  })
}

function slide(level: Level, state: State, dir: Dir, board: ReturnType<typeof rules>): Move {
  const ferry = level.ferry
  if (ferry && !state.won && state.y === ferry.row) {
    const westbound = !(state.bits & BITS.raft)
    const start = westbound ? ferry.right : ferry.left
    if (state.x === start && dir === (westbound ? 'left' : 'right')) {
      const end = westbound ? ferry.left : ferry.right
      const path: Step[] = []
      const dx = vectors[dir].x
      for (let x = start + dx; x > ferry.left && x < ferry.right; x += dx)
        path.push({ x, y: ferry.row, bits: state.bits, tile: '~' })
      const next = { ...state, x: end, bits: state.bits ^ BITS.raft }
      if (board.tide) next.bits = advanceTide(next.bits)
      path.push({ x: end, y: ferry.row, bits: next.bits, tile: 'F' })
      return { accepted: true, sailing: true, path, state: next, stop: 'wall' }
    }
  }
  if (state.twin !== undefined && !state.won) return twins(level, state, state.twin, dir, board)
  return glide(level, state, dir, board)
}

// Both travel in the same direction on a twin board. Resolve the leading
// skater first, then the follower can use their final square as a backstop.
// School is shared, and a skater already there never blocks another.
function twins(level: Level, state: State, twin: number, dir: Dir, board: ReturnType<typeof rules>): Move {
  const width = level.rows[0].length
  const lead = vectors[dir]
  const mikaIndex = state.y * width + state.x
  const partner: State = {
    x: (twin < 0 ? board.goal : twin) % width,
    y: Math.floor((twin < 0 ? board.goal : twin) / width),
    bits: state.bits,
    won: twin < 0,
  }
  const first = { x: state.x, y: state.y, bits: state.bits, won: mikaIndex === board.goal }
  const partnerAhead = lead.x * (partner.x - first.x) + lead.y * (partner.y - first.y) > 0
  // Mika visits the building on behalf of both children. Her companion
  // only sees pickups from completed glides, regardless of who is ahead.
  const front = glide(level, partnerAhead ? partner : first, dir, board, undefined, !partnerAhead)
  const block = front.state.won ? undefined : front.state.y * width + front.state.x
  const back = glide(level, partnerAhead ? first : partner, dir, board, block, partnerAhead)
  if (!front.accepted && !back.accepted) return { accepted: false, path: [], state, stop: 'blocked' }
  const m = partnerAhead ? back : front
  const t = partnerAhead ? front : back
  const won = m.state.won && t.state.won
  const length = Math.max(m.path.length, t.path.length)
  for (const move of [m, t]) {
    const { x, y, bits } = move.state
    while (move.path.length < length) move.path.push({ x, y, bits, tile: level.rows[y][x] })
  }
  return {
    accepted: true,
    path: m.path,
    twinPath: t.path,
    state: { ...m.state, twin: t.state.won ? -1 : t.state.y * width + t.state.x, won },
    stop: won ? 'goal' : m.stop === 'snow' || t.stop === 'snow' ? 'snow' : 'wall',
  }
}

function glide(
  level: Level,
  state: State,
  dir: Dir,
  board: ReturnType<typeof rules>,
  companion?: number,
  collect = true,
): Move {
  const reject = (stop: 'blocked' | 'cycle'): Move => ({ accepted: false, state, path: [], stop })
  if (state.won) return reject('blocked')
  let { x, y, bits, crate } = state
  let delta = vectors[dir]
  let limit = bits & BITS.web ? 2 : Infinity
  let rebounding = false
  let visiting = false
  let stop: Move['stop'] = 'wall'
  const path: Step[] = []
  const pressed = new Set<number>()
  const redirects = new Set<number>()
  const width = level.rows[0]!.length
  while (limit > 0) {
    const nx = x + delta.x
    const ny = y + delta.y
    let tile = level.rows[ny]?.[nx]
    const axis = tile && board.street?.get(ny * width + nx)
    if (axis && (tile !== 'L' || axis !== (delta.x ? 'vertical' : 'horizontal'))) {
      if (!path.length) return { ...reject('blocked'), refusal: 'useCrosswalk' }
      break
    }
    if (!tile || tile === '#' || tile === '~') break
    const required = gate[tile]
    if (required && !(bits & required)) break
    const id = ny * width + nx
    if (id === state.fox || id === companion) break
    if (tile === '!' && !(bits & BITS.broken)) {
      bits |= BITS.broken
      break
    }
    if (id === crate) {
      const floor = level.rows[ny + delta.y]?.[nx + delta.x]
      if (floor && ('.SX='.includes(floor) || (floor === '!' && bits & BITS.broken))) {
        crate += delta.x + width * delta.y
        bits = floor === '=' ? bits | BITS.plate : bits & ~BITS.plate
      }
      break
    }
    if (tile === 'D' && !(bits & BITS.plate)) break
    if (tile === '|' && !!(bits & BITS.horizontal) !== !!delta.x) break
    if (tile === 'F' && !level.ferry && id !== (bits & BITS.raft ? board.raftB : board.raftA)) break
    if (tile === 'z' && tidePhase(bits) >= 3) {
      if (!path.length) return { ...reject('blocked'), refusal: 'tideClosed' }
      break
    }
    if (tile === 'Q' && basinDepth(bits) !== 0) break
    if (tile === 'V' && basinDepth(bits) !== (level.sluice ? 1 : 2)) break
    if (tile === (bits & BITS.diverted ? 'J' : 'H')) break
    if (tile === 'o' && state.fox === (id === board.first ? board.last : board.first)) break
    if (tile === 'I' || tile === 'f' || tile === 'X' || tile === '!') tile = '.'
    if (id === state.ice) tile = 'I'
    if (tile === 'G' && (bits & board.items) !== board.items) break
    if ((tile === 'R' || level.rows[y][x] === 'R') && !!(bits & switches.r) !== !!delta.y) break
    if ((tile === 't' || tile === 'u') && !greenLight(tile, bits)) break
    if (board.traffic && carAt(level, nx, ny, bits)) break
    const allowed = oneWay[tile]
    if (allowed && delta !== vectors[allowed]) break
    x = nx
    y = ny
    limit--
    bits &= ~BITS.web
    if (tile === '|') bits ^= BITS.horizontal
    if (tile === 'd') bits ^= BITS.diverted
    if (tile === 'q' && level.sluice) {
      bits ^= BITS.water
      limit = 0
    } else if (tile === 'q') bits += (basinDepth(bits) === 2 ? -2 : 1) * BITS.water
    if (tile === 'w') bits |= BITS.web
    const plate = switches[tile as keyof typeof switches]
    if (plate && !pressed.has(id)) {
      pressed.add(id)
      bits ^= plate
      redirects.clear()
    }
    const item = collect ? pickupBit(tile) : 0
    let leaveShop = false
    if (item && !(bits & item) && !visiting) {
      // Lower bits correspond to earlier errands. Missing errands are skipped.
      const earlier = board.items & (item - 1)
      if (!level.ordered || (bits & earlier) === earlier) {
        bits |= item
        // One command can open only one room, even on a route crossing two doors.
        visiting = !!level.interiors?.[tile]
        leaveShop = tile === 'k' && board.exit >= 0
        if (visiting && level.stopAtDoor && !leaveShop) {
          path.push({ x, y, bits, tile })
          break
        }
        redirects.clear()
      }
    }
    if (board.door && tile === 'G' && !(bits & BITS.visit)) {
      bits |= BITS.visit
      path.push({ x, y, bits, tile })
      stop = 'pickup'
      break
    }
    path.push({ x, y, bits, tile })
    if (tile === 'F' && level.ferry) break
    const arrived = board.door ? tile === board.door && !!(bits & BITS.visit) : tile === 'G'
    if (arrived || tile === '*' || tile === 'w' || tile === 'I') {
      stop = arrived ? 'goal' : 'snow'
      break
    }
    const redirect = wind[tile] ?? mirrors[tile]?.[dir]
    if (redirect) {
      dir = redirect
      delta = vectors[redirect]
    } else if (tile === 'h') {
      if (rebounding) break
      dir = reverse[dir]
      delta = vectors[dir]
      rebounding = true
      limit = 2
    } else if (
      (tile === 'o' && board.first !== board.last) ||
      (tile === 'F' && board.raftA !== board.raftB) ||
      leaveShop
    ) {
      let exit = id === board.first ? board.last : board.first
      if (tile === 'F') {
        bits ^= BITS.raft
        exit = id === board.raftA ? board.raftB : board.raftA
      }
      if (leaveShop) exit = board.exit
      x = exit % width
      y = Math.floor(exit / width)
      path.push({ x, y, tile: leaveShop ? 'E' : tile, bits, teleport: true })
      if (leaveShop && level.stopAtDoor) break
    } else {
      continue
    }
    // Tunnels preserve their incoming direction, so a second visit from
    // another side need not be a loop. A plate or pickup can change the exit.
    const key = (bits * width * level.rows.length + id) * 9 + 3 * delta.y + delta.x
    if (redirects.has(key)) return reject('cycle')
    redirects.add(key)
  }
  // A mushroom or log can send Mika back to the exact starting state.
  // Keep the trajectory for playback, but never add a self-loop to the solver.
  const blockedTurn = mirrors[path.at(-1)?.tile ?? ''] ? dir : undefined
  if (x === state.x && y === state.y && bits === state.bits && crate === state.crate) {
    if (rebounding || path.some((step) => mirrors[step.tile]))
      return { accepted: false, state, path, stop: 'blocked', blockedTurn }
    return reject('blocked')
  }
  let unsafeStop: Pos | undefined
  // Decide after the full glide: only a flooded suffix needs to be cut off.
  // Keep the traversed part in the path for animation, hints and replay.
  if (board.tide && tidePhase(bits) === 2 && path.at(-1)?.tile === 'z') {
    let cut = path.length - 1
    while (cut > 0 && path[cut - 1].tile === 'z') cut--
    unsafeStop = { x: path[cut].x, y: path[cut].y }
    path.length = cut
    const safe = path.at(-1)
    if (!safe) return { ...reject('blocked'), refusal: 'tideRising', unsafeStop }
    x = safe.x
    y = safe.y
    bits = safe.bits
  }
  if (level.rows[y][x] === 'L') return { ...reject('blocked'), refusal: 'lightStop' }
  if (board.tide) bits = advanceTide(bits)
  if (board.traffic) {
    bits ^= trafficPhase
    if (carAt(level, x, y, bits)) return reject('blocked')
  }
  const next: State = { x, y, bits, won: stop === 'goal' }
  if (crate !== undefined) next.crate = crate
  if (state.fox !== undefined) next.fox = state.y * width + state.x
  if (state.ice !== undefined)
    next.ice = state.ice === state.y * width + state.x ? floeDestination(level, state.ice) : state.ice
  // Pushing or breaking a neighbouring wall still yields an animation frame.
  if (!path.length) path.push({ x, y, bits, tile: level.rows[y][x] })
  return { accepted: true, state: next, path, stop, blockedTurn, unsafeStop }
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
  const key = (s: State) => {
    let id = s.bits * size + s.y * width + s.x
    if (s.crate !== undefined) id = id * size + s.crate
    if (s.fox !== undefined) id = id * size + s.fox
    if (s.ice !== undefined) id = id * size + s.ice
    if (s.twin !== undefined) id = id * (size + 1) + s.twin + 1
    return id
  }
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
        if (move.twinPath) for (const step of move.twinPath) used.add(step.y * width + step.x)
        // A loaded pressure plate may never be visited on foot.
        if (move.state.crate !== undefined && move.state.bits & BITS.plate) used.add(move.state.crate)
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

// Only called after a refusal. Offer every recoverable exit, not just the optimum.
export function safeExits(level: Level, state: State, refused: Dir) {
  return directions.filter((dir) => {
    if (dir === refused) return false
    const move = simulateMove(level, state, dir)
    return move.accepted && (move.state.won || !!solve(level, move.state))
  })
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
      if ('*^>v<abABopPrRckmtu1234=DKE|/%hwFIzqQVLdHJ'.includes(row[x]!) && !used.has(y * row.length + x))
        unused.push({ x, y })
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
        !/^[.#SG*^>v<abABo~pPrRckmtuC1234!X=D|/%hwfFIzqQVLdHJTEK]+$/.test(row),
    )
  )
    throw new Error('Invalid board shape or tile')
  const board = rows.join('')
  if (level.drift !== undefined && (!directions.includes(level.drift) || !board.includes('I')))
    throw Error('Invalid floe direction')
  if (board.split('S').length !== 2 || board.split('G').length !== 2) {
    throw new Error('Expected one start and one goal')
  }
  if (board.includes('o') && board.split('o').length !== 3) throw Error('Expected two tunnel mouths')
  if (board.includes('F') && board.split('F').length !== 3) throw Error('Expected two raft landings')
  validateRoad(level)
  if (level.ferry) {
    const { row, left, right } = level.ferry
    if (!/^F~+F$/.test(rows[row]?.slice(left, right + 1) ?? '')) throw Error('Invalid ferry channel')
    // A continuous waterway keeps the two banks separate, even at bends.
    let previous = rows[0]
    for (const line of rows) {
      const start = line.indexOf('~')
      const end = line.lastIndexOf('~')
      if (
        start < 0 ||
        !/^~+$/.test(line.slice(start, end + 1)) ||
        previous.indexOf('~') > end ||
        previous.lastIndexOf('~') < start
      )
        throw Error('Disconnected ferry channel')
      previous = line
    }
    const onLeft = (tile: string) => {
      const line = rows.find((line) => line.includes(tile))!
      return line.indexOf(tile) < line.indexOf('~')
    }
    if (onLeft('S') === onLeft('G')) throw Error('Expected a crossing between opposite banks')
    if (level.sluice) {
      const { x, y, width, leftHeight, rightHeight, riverOnRight } = level.sluice
      const height = Math.max(leftHeight, rightHeight)
      if (
        ![width, leftHeight, rightHeight].every((n) => Number.isInteger(n) && n >= 1 && n <= 3) ||
        x - width < 0 ||
        x + width >= rows.length ||
        rows[y]?.[x] !== 'q' ||
        y + height >= rows.length ||
        level.tidalBank ||
        level.startBits !== (riverOnRight ? 0 : BITS.water)
      )
        throw Error('Invalid sluice')
      for (const [j, line] of rows.entries()) {
        const n = j - y
        const left = n > 0 && n <= leftHeight
        const right = n > 0 && n <= rightHeight
        if (n > 0 && n <= height && line[x] !== '#') throw Error('Missing sluice wall')
        if ((riverOnRight ? right : left) && line[x + (riverOnRight ? width + 1 : -width - 1)] !== '~')
          throw Error('Detached sluice arm')
        for (const [i, tile] of [...line].entries()) {
          const expected =
            n === 0 && i === x
              ? 'q'
              : left && i < x && i >= x - width
                ? 'Q'
                : right && i > x && i <= x + width
                  ? 'V'
                  : undefined
          if (expected ? tile !== expected : 'qQV'.includes(tile)) throw Error('Invalid sluice arm')
        }
      }
    }
    if (level.tidalBank) {
      const { x, y, width, height } = level.tidalBank
      const validSize = [width, height].every((n) => Number.isInteger(n) && n >= 1 && n <= 3)
      if (!validSize || y < 1 || y + height >= rows.length || !board.includes('z'))
        throw Error('Invalid tidal bank dimensions')
      const west = onLeft('z')
      const strip = 'z'.repeat(width)
      const adjacent = row === y - 1 || row === y + height
      if (!adjacent || (west ? x !== left : x + width - 1 !== right))
        throw Error('Tidal bank must meet a dock')
      for (const [j, line] of rows.entries()) {
        if (j < y || j >= y + height) {
          if (line.includes('z')) throw Error('Detached tidal tile')
          continue
        }
        const edge = west ? line.indexOf('~') : line.lastIndexOf('~') + 1
        if (
          edge !== (west ? x + width : x) ||
          line.slice(x, x + width) !== strip ||
          line.indexOf('z') !== x ||
          line.lastIndexOf('z') !== x + width - 1
        )
          throw Error('Tidal bank must follow the channel')
      }
    }
  }
  for (const tile of '!X=fIT|E') {
    if (board.indexOf(tile) !== board.lastIndexOf(tile)) throw Error('Duplicate stateful tile ' + tile)
  }
  if (board.includes('E') && !board.includes('k') && roomExit(level) !== 'E')
    throw Error('Side exit requires an entrance')
  if (board.includes('=') !== board.includes('D') || (board.includes('=') && !board.includes('X')))
    throw Error('Pressure plate requires a crate and a door')
  if (/[qQV]/.test(board) && ![...'qQV'].every((tile) => board.includes(tile)))
    throw Error('Expected both basins and a control')
  if (/[dHJ]/.test(board) && ![...'dHJL'].every((tile) => board.includes(tile)))
    throw Error('Diversion requires a crossing and two lanes')
  // Lead-first collision resolution assumes parallel, straight slides.
  if (board.includes('T') && /[^.#SGT*1234ckm]/.test(board)) throw Error('Incompatible twin board')
  const bits = level.startBits ?? 0
  if (
    !Number.isSafeInteger(bits) ||
    bits < 0 ||
    bits >= 2 * BITS.diverted ||
    tidePhase(bits) > 5 ||
    basinDepth(bits) > 2
  )
    throw Error('Invalid initial state')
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
