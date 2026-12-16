import { analyze, initial, simulateMove, solve } from '../src/core'
import type { Dir, Level, Pos, State } from '../src/contracts'

type Analysis = ReturnType<typeof analyze>

// A blocker can matter even if the player never touches it. Compare the
// shortest commands, not just the number of tiles visited or states reached.
function roleOf(original: Analysis, without: Analysis) {
  if (without.optimal === null) return 'essential'
  if (without.optimal > original.optimal!) return 'stop'
  if (without.optimal < original.optimal!) return 'shortcut'
  if (without.optimalRoutes !== original.optimalRoutes) return 'alternative'
  if (without.route!.some((dir, i) => dir !== original.route![i])) return 'reroute'
  return 'unchanged'
}

function neutralize(level: Level, original: Analysis, cells: Pos[]) {
  const rows = [...level.rows]
  for (const { x, y } of cells) rows[y] = rows[y].slice(0, x) + '.' + rows[y].slice(x + 1)
  const variant = { ...level, rows }
  // Bypass authoring checks. A gate without a switch stays closed, and a
  // tunnel mouth without its partner behaves like ice. The remaining errand
  // list and traffic cycle are derived afresh from the modified board.
  const without = analyze(variant)
  const role = roleOf(original, without)
  return { variant, effect: { without, role, strategic: role !== 'unchanged' } }
}

function stateKey({ x, y, bits }: State) {
  return `${x},${y},${bits}`
}

function trace(level: Level, route: Dir[]) {
  let state = initial(level)
  const steps = route.map((dir) => {
    const start = state
    const move = simulateMove(level, start, dir)
    state = move.state
    return { start, dir, move }
  })
  const distance = ({ x, y }: Pos) => Math.abs(x - state.x) + Math.abs(y - state.y)
  const away = steps.filter(({ start, move }) => distance(move.state) > distance(start)).length

  // Ignore rewind moves, duplicate landings and other optimal solutions.
  // Keep the cost to recover from each distinct, solvable wrong turn.
  const seen = new Set<string>()
  const choices: { step: number; dir: Dir; penalty: number }[] = []
  let decisions = 0
  for (const [i, { start, move }] of steps.entries()) {
    seen.add(stateKey(start))
    const excluded = new Set(seen)
    excluded.add(stateKey(move.state))
    const before = choices.length
    for (const dir of ['up', 'right', 'down', 'left'] as const) {
      const other = simulateMove(level, start, dir)
      const key = stateKey(other.state)
      if (!other.accepted || excluded.has(key)) continue
      excluded.add(key)
      const recovery = solve(level, other.state)
      if (!recovery) continue
      const penalty = i + 1 + recovery.length - route.length
      if (penalty > 0) choices.push({ step: i + 1, dir, penalty })
    }
    if (choices.length > before) decisions++
  }
  const falseStarts = choices.filter((choice) => choice.step === 1).length
  return { steps, decisions, alternatives: choices.length, falseStarts, choices, away }
}

/** Audit a solvable board. Coordinates are zero-based and move numbers start at one. */
export function auditLevel(level: Level) {
  const original = analyze(level)
  if (!original.route) throw new Error(`Cannot audit unsolvable board ${level.id}`)
  const { steps, ...metrics } = trace(level, original.route)
  const path = steps.flatMap(({ move }) => move.path)
  const turns = steps.flatMap(({ start, move }, i) =>
    move.path.filter(({ tile }, j) => {
      if (!'*^>v<'.includes(tile)) return false
      const before = move.path[j - 1] ?? start
      // Snow requires another command. A wind turn must have an exit step
      // within this slide, even if the next command turns at a blocked arrow.
      const after = tile === '*' ? steps[i + 1]?.move.path[0] : move.path[j + 1]
      // Two adjacent cardinal steps turn 90° iff their ends are diagonal.
      return !!after && before.x !== after.x && before.y !== after.y
    }),
  )
  const obstacles = []
  for (const [y, row] of level.rows.entries()) {
    for (const [x, tile] of [...row].entries()) {
      if ('.SG'.includes(tile)) continue
      const { variant, effect } = neutralize(level, original, [{ x, y }])
      // A wall is never entered. Replaying from the same origin reveals even
      // contacts at the end of a wind turn without duplicating movement rules.
      const onRoute =
        path.some((p) => p.x === x && p.y === y) ||
        ('#~Ctu1234'.includes(tile) &&
          steps.some(
            ({ start, dir, move }) => simulateMove(variant, start, dir).path.length !== move.path.length,
          ))
      const turning = turns.some((p) => p.x === x && p.y === y)
      obstacles.push({ x, y, tile, onRoute, turning, ...effect })
    }
  }
  const pairs = []
  for (const group of ['a', 'b', 'p', 'r'] as const) {
    const cells = obstacles.filter(({ tile }) => tile === group || tile === group.toUpperCase())
    if (!cells.length) continue
    const activated = path.some(({ tile }) => tile === group)
    const crossed = path.some(({ tile }) => tile === group.toUpperCase())
    const { effect } = neutralize(level, original, cells)
    pairs.push({ group, activated, crossed, ...effect })
  }
  const windTurns = steps.map(
    ({ move }) => move.path.filter((p) => '^>v<'.includes(p.tile) && turns.includes(p)).length,
  )
  const windToSnow = steps.some(({ move }, i) => windTurns[i] > 0 && move.stop === 'snow')
  const chainedWind = windTurns.some((count) => count >= 2)
  const throughTunnel = steps.some(({ move }) =>
    move.path.some((p, i) => p.teleport && i + 1 < move.path.length),
  )
  const verticalBridge = path.some((p) => p.tile === 'R' && p.bits & 8)
  const anyOrder = level.ordered ? solve({ ...level, ordered: false })?.length : undefined
  return {
    id: level.id,
    ...original,
    ...metrics,
    obstacles,
    pairs,
    windToSnow,
    chainedWind,
    throughTunnel,
    verticalBridge,
    anyOrder,
  }
}
