import { strict as assert } from 'node:assert'
import { levels, stages } from '../src/levels'
import { analyze, initial, simulateMove, solve, validate } from '../src/core'
import type { Level, State } from '../src/contracts'
import { lessonFor } from '../src/app/lessons'

export { stages }

export function review(board: Level) {
  const stats = analyze(board)
  const moves = stats.route!
  const tiles = board.rows.join('')
  const visited = new Set<number>()
  let state = initial(board)
  for (const dir of moves) {
    const move = simulateMove(board, state, dir)
    for (const p of [...move.path, ...(move.twinPath ?? [])]) visited.add(p.y * board.rows.length + p.x)
    state = move.state
  }
  const removal = [...tiles].flatMap((tile, i) => {
    if ('.SG'.includes(tile)) return []
    // The continuous waterway is terrain, checked by validate. Test the two
    // docks as one crossing by leaving the river in place without the boat.
    if (board.ferry && (tile === '~' || (tile === 'F' && i !== tiles.indexOf('F')))) return []
    // Freeze both arms in their starting state, retaining the wheel stop.
    if (board.sluice && /[QV]/.test(tile) && i !== tiles.indexOf('Q')) return []
    // The entire bank floods together. Test permanent ice in its place.
    if (board.tidalBank && tile === 'z' && i !== tiles.indexOf('z')) return []
    const y = Math.floor(i / board.rows.length),
      x = i % board.rows.length
    const gate = board.sluice
    const wall =
      gate && x === gate.x && y > gate.y && y <= gate.y + Math.max(gate.leftHeight, gate.rightHeight)
    if (wall && y !== gate.y + 1) return []
    const rows = [...board.rows]
    rows[y] = rows[y].slice(0, x) + '.' + rows[y].slice(x + 1)
    let variant: Level = { ...board, rows }
    if (board.ferry && tile === 'F')
      variant = { ...board, ferry: undefined, rows: board.rows.map((line) => line.replaceAll('F', '~')) }
    if (board.tidalBank && tile === 'z')
      variant = {
        ...board,
        tidalBank: undefined,
        startBits: 0,
        rows: board.rows.map((line) => line.replaceAll('z', '.')),
      }
    if (wall) {
      // The planks are one continuous gate, not individual obstacles.
      for (let j = gate.y + 1; j <= gate.y + Math.max(gate.leftHeight, gate.rightHeight); j++)
        rows[j] = rows[j].slice(0, x) + '.' + rows[j].slice(x + 1)
    }
    if (gate && tile === 'Q') {
      const full = gate.riverOnRight ? 'V' : 'Q'
      variant.rows = board.rows.map((line) =>
        line.replace(/[QV]/g, (arm) => (arm === full ? '#' : '.')).replace('q', '*'),
      )
    }
    const alternate = solve(variant)
    let effect = 'none'
    if (!alternate) effect = 'required'
    else if (alternate.length !== moves.length) effect = 'distance'
    else if (alternate.some((d, j) => moves[j] !== d)) effect = 'route'
    else {
      const options = analyze(variant)
      if (options.optimalRoutes !== stats.optimalRoutes) effect = 'choice'
      // A curbside obstacle or one-way street can change the available
      // detours even when the shortest path through both crossings is unchanged.
      else if (
        board.road !== undefined &&
        (options.reachable !== stats.reachable || options.branches !== stats.branches)
      )
        effect = 'detour'
      else if (board.ferry && tile === '#' && options.reachable > stats.reachable) effect = 'detour'
      // A backstop can also make additional stops reachable at low tide.
      else if ((board.tidalBank || wall) && options.reachable !== stats.reachable) effect = 'reachability'
      // At the end of a bank snow can change the landing without changing the route.
      else if (board.tidalBank && tile === '*' && visited.has(i)) effect = 'snow-stop'
      else if ('KLE'.includes(tile) && visited.has(i)) effect = 'crossing'
    }
    return [{ tile, x: x + 1, y: y + 1, without: alternate?.length, effect }]
  })
  return { stats, removal, moves }
}

// A red light adds a possible stop, never a command that the player must time
// precisely to finish. Explore both endpoints and check all resulting positions.
export function reviewRoad(level: Level) {
  const start = initial(level)
  const queue = [{ state: start, depth: 0, ways: 1 }]
  const key = (state: State) => state.bits * 81 + state.y * 9 + state.x
  const seen = new Map([[key(start), queue[0]]])
  let minimum = Infinity,
    routes = 0,
    losing = 0
  for (const node of queue) {
    if (node.state.won) {
      minimum = Math.min(minimum, node.depth)
      if (node.depth === minimum) routes += node.ways
      continue
    }
    if (!solve(level, node.state)) losing++
    const add = (state: State) => {
      const prev = seen.get(key(state))
      if (prev) {
        if (prev.depth === node.depth + 1) prev.ways += node.ways
        return
      }
      const child = { state, depth: node.depth + 1, ways: node.ways }
      seen.set(key(state), child)
      queue.push(child)
    }
    for (const dir of ['up', 'right', 'down', 'left'] as const) {
      const move = simulateMove(level, node.state, dir)
      if (!move.accepted) continue
      add(move.state)
      const light = move.path.findIndex((step) => step.tile === 'L')
      if (light > 0) {
        const { x, y, bits } = move.path[light - 1]
        add({ ...node.state, x, y, bits })
      }
    }
  }
  return { minimum, routes, losing, positions: seen.size }
}

export function audit() {
  assert.equal(levels.length, 180)
  const keys = new Set<string>()
  const shapes = new Set<string>()
  const roomRoutes = new Set<string>()
  let primary = 0,
    visits = 0,
    branches = 0,
    checked = 0,
    crossings = 0
  const concerns: string[] = []
  const traps: string[] = []
  const order = ['village', 'forest', 'river', 'city']
  const firstVisit = new Map<string, number>()
  const lengths = [0, 0, 0, 0]
  for (const [i, day] of levels.entries()) {
    assert.equal(day.id, i + 1)
    let prev = -1
    let length = 0
    for (const board of stages(day)) {
      assert(board.key && !keys.has(board.key), 'Duplicate key ' + board.key)
      keys.add(board.key)
      const where = board.key + ' ' + board.biome
      const shape = board.rows.join(' ')
      assert(!shapes.has(shape), 'Duplicate layout ' + where)
      shapes.add(shape)
      assert(board.rows.length <= 9 && board.rows.length === board.rows[0].length, where)
      if (board.room) visits++
      else if (board === day.alternate) branches++
      else {
        assert(order.indexOf(board.biome!) > prev, where)
        prev = order.indexOf(board.biome!)
        assert.equal(board.stage, ++length)
        if (!firstVisit.has(board.biome!)) firstVisit.set(board.biome!, day.id)
        assert(board.target && Math.abs(board.optimal - board.target) <= 1, 'Outside B target ' + where)
        primary++
      }
      for (const tile of Object.keys(board.interiors ?? {})) assert(shape.includes(tile), where)
      for (const tile of 'ckm') {
        if (!shape.includes(tile) || (tile === 'c' && [114, 146].includes(board.id))) continue
        assert(board.interiors?.[tile], 'Missing interior ' + where + ' ' + tile)
      }
      if (board.alternate) assert.equal(board.alternate.optimal, board.next?.optimal)
      for (const step of lessonFor(board) ?? [])
        assert(shape.includes(step.target), where + ' tutorial ' + step.target)
      validate(board)
      const { stats, removal } = review(board)
      assert.equal(stats.optimalRoutes, 1, where)
      if (stats.losing) traps.push(where + ' (' + stats.losing + ')')
      if (board.room) {
        const route = stats.route!.join()
        assert(!roomRoutes.has(route), 'Repeated interior solution ' + where)
        roomRoutes.add(route)
        const furniture = removal.filter((item) => item.tile === '#')
        const bedroom = board.room === 'home'
        assert(
          bedroom ? furniture.length === 3 : furniture.length >= 4 && furniture.length <= 6,
          'Furniture count ' + where,
        )
        assert.equal(shape.includes('E'), board.id === 174, where)
        assert(
          // The bed changes the route while keeping the same distance.
          furniture.every((item) => item.without !== board.optimal || (bedroom && item.effect === 'route')),
          'Superfluous furniture ' + where,
        )
      }
      for (const item of removal) {
        checked++
        if (item.effect === 'none') concerns.push(where + ' ' + item.tile + ' ' + item.x + ',' + item.y)
        if (item.effect === 'crossing') crossings++
      }
      if (board.ordered) assert(solve({ ...board, ordered: false })!.length < board.optimal, where)
    }
    lengths[length - 1]++
  }
  assert.deepEqual([...firstVisit.values()], [1, 46, 86, 126])
  assert.deepEqual(lengths, [70, 62, 38, 10])
  assert.deepEqual([primary, visits, branches], [348, 46, 1])
  console.log({ primary, visits, branches, checked, crossings, boardsWithDeadEnds: traps.length, concerns })
  assert.deepEqual(traps, [], 'Boards with unrecoverable states: ' + traps.join(', '))
  assert.deepEqual(concerns, [])
}
