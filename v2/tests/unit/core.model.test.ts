import { expect, it } from 'vitest'
import type { Dir, Level, State } from '../../src/contracts'
import { analyze, initial, simulateMove, solve, validate } from '../../src/core'
import { levels } from '../../src/levels/classic'

// Independent test oracle. Pack a position and its flags into
// one integer, walk one flattened row/column at a time, and solve the resulting
// directed graph by relaxing distances *backwards* from all terminal states.
const commands: Dir[] = ['left', 'up', 'right', 'down']

function reference(level: Level) {
  const map = level.rows.join('')
  const width = level.rows[0]!.length
  const offsets = [-1, -width, 1, width]
  const size = map.length
  const start = map.indexOf('S')
  const goal = map.indexOf('G')
  const flags = [...'abprckm!']
  const errands = [...'ckm'].filter((item) => map.includes(item))
  const traffic = /[Ctu]/.test(map)
  const carOrigins = [...map].flatMap((tile, pos) => (tile === 'C' ? [pos] : []))
  const cars = [carOrigins, carOrigins.map((pos) => pos + 1)]
  const tunnels = [...map].flatMap((tile, pos) => (tile === 'o' ? [pos] : []))
  const unpack = (key: number): State => ({
    x: (key % size) % width,
    y: Math.floor((key % size) / width),
    bits: Math.floor(key / size),
    won: key % size === goal,
  })
  let loops = 0
  function end(key: number, input: number) {
    let bearing = input
    let position = key % size
    const bits = Math.floor(key / size)
    const active = new Set(flags.filter((_, i) => Math.floor(bits / 2 ** i) % 2))
    const phase = Number(active.has('!'))
    function toggle(symbol: string) {
      if (!active.delete(symbol)) active.add(symbol)
    }
    const encode = () =>
      position + size * flags.reduce((v, symbol, i) => v + (active.has(symbol) ? 2 ** i : 0), 0)
    const fired: number[] = []
    const seen = new Set<string>()
    while (true) {
      const snapshot = [encode(), bearing, ...fired].join(',')
      if (seen.has(snapshot)) {
        loops++
        return key
      }
      seen.add(snapshot)
      if (bearing === 0 && position % width === 0) break
      if (bearing === 2 && (position + 1) % width === 0) break
      const next = position + offsets[bearing]!
      if (next < 0 || next >= size) break
      const terrain = map[next]!
      if ('#~'.includes(terrain) || cars[phase].includes(next)) break
      if (terrain === 'tu'[1 - phase]) break
      if ('ABP'.includes(terrain) && !active.has(terrain.toLowerCase())) break
      if ((terrain === 'R' || map[position] === 'R') && bearing % 2 !== Number(active.has('r'))) break
      if ('4123'.includes(terrain) && '4123'[bearing] !== terrain) break
      const remaining = errands.filter((item) => !active.has(item))
      if (remaining.length && terrain === 'G') break
      if (level.ordered ? terrain === remaining[0] : remaining.includes(terrain)) active.add(terrain)
      position = next
      if (terrain === 'o') position = tunnels.find((pos) => pos !== next)!
      if (terrain === '*' || terrain === 'G') break
      if ('<^>v'.includes(terrain)) bearing = '<^>v'.indexOf(terrain)
      if ('abpr'.includes(terrain) && !fired.includes(position)) {
        fired.push(position)
        toggle(terrain)
      }
    }
    if (encode() === key || cars[1 - phase].includes(position)) return key
    if (traffic) toggle('!')
    return encode()
  }
  const states = new Set([start])
  const graph = new Map<number, number[]>()
  const distance = new Map<number, number>()
  for (const key of states) {
    if (key % size === goal) {
      distance.set(key, 0)
      continue
    }
    const edges = commands.map((_, i) => end(key, i))
    graph.set(key, edges)
    for (const destination of edges) states.add(destination)
  }
  let improved = true
  while (improved) {
    improved = false
    for (const [state, next] of graph) {
      const best = 1 + Math.min(...next.map((id) => distance.get(id) ?? Infinity))
      if (best < (distance.get(state) ?? Infinity)) {
        distance.set(state, best)
        improved = true
      }
    }
  }
  return { graph, distance, loops, unpack, start, reached: states.size }
}

function check(level: Level, tag: string, detailed: boolean) {
  const expected = reference(level)
  const route = solve(level)
  const required = expected.distance.get(expected.start) ?? null
  const failure = (description: string): never => {
    throw new Error(`${description} in ${tag} \n${level.rows.join('\n')}`)
  }
  if ((route?.length ?? null) !== required) failure('Wrong optimal count')
  if (route) {
    let player = initial(level)
    let position = expected.start
    for (const dir of route) {
      const step = simulateMove(level, player, dir)
      position = expected.graph.get(position)![commands.indexOf(dir)]!
      const oracle = expected.unpack(position)
      player = step.state
      if (!step.accepted || player.x !== oracle.x || player.y !== oracle.y || player.bits !== oracle.bits) {
        failure('Invalid solution')
      }
    }
    if (!player.won) failure('Unfinished route')
  }
  if (detailed) {
    const report = analyze(level)
    if (
      report.optimal !== required ||
      report.cycles !== expected.loops ||
      report.reachable !== expected.reached ||
      report.losing !== expected.reached - expected.distance.size
    ) {
      failure('Incorrect decision graph')
    }
    // Cross-check all legal and rejected commands, not only the winning path.
    for (const [key, neighbors] of expected.graph) {
      const state = Object.freeze(expected.unpack(key))
      for (const [index, next] of neighbors.entries()) {
        const action = commands[index]!
        const result = simulateMove(level, state, action)
        const model = expected.unpack(next)
        const actual = result.state
        if (
          result.accepted !== (next !== key) ||
          actual.x !== model.x ||
          actual.y !== model.y ||
          actual.bits !== model.bits ||
          actual.won !== model.won
        )
          failure('State transition mismatch')
      }
    }
    if (required && !expected.loops) validate({ ...level, optimal: required })
  }
  return { expected, solvable: !!route, loops: expected.loops }
}

const legs = levels.flatMap((level) => (level.next ? [level, level.next] : [level]))
it.each(legs)('checks the optimum and every hint from every reachable stop on $key', (level) => {
  const { expected } = check(level, `level ${level.id} (${level.key})`, true)
  expect(expected.loops).toBe(0)
  expect(expected.distance.get(expected.start)).toBe(level.optimal)
  for (const key of expected.graph.keys()) {
    const solution = solve(level, expected.unpack(key))
    expect(solution?.length).toBe(expected.distance.get(key))
    if (!solution) continue
    let pos = key
    for (const dir of solution) pos = expected.graph.get(pos)![commands.indexOf(dir)]!
    expect(expected.unpack(pos).won).toBe(true)
  }
})

function puzzle(width: number, cells: string[]): Level {
  const rows = []
  for (let i = 0; i < cells.length; i += width) rows.push(cells.slice(i, i + width).join(''))
  return { id: 1, title: ['Essai', 'Test'], optimal: 0, rows }
}

it('agrees with an independent oracle on all 9,216 labelled 3×3 ice/rock boards', () => {
  let count = 0
  for (let spawn = 0; spawn < 9; spawn++) {
    for (let exit = 0; exit < 9; exit++) {
      if (spawn === exit) continue
      for (let pattern = 0; pattern < 128; pattern++) {
        let bit = 1
        const cells = Array.from({ length: 9 }, (_, index) => {
          if (index === spawn) return 'S'
          if (index === exit) return 'G'
          const cell = bit & pattern ? '#' : '.'
          bit *= 2
          return cell
        })
        check(puzzle(3, cells), `pattern ${pattern}`, false)
        count++
      }
    }
  }
  expect(count).toBe(9216)
}, 15_000)

function seeded(seed: number, mechanics = ['*', '^>v<', 'aA*>', 'aAbB**', 'aAbB<>^']) {
  let value = seed
  function pick(n: number) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return Math.floor((value / 2 ** 32) * n)
  }
  const width = 3 + pick(4)
  const height = 3 + pick(4)
  const cells = Array.from('SG' + mechanics[seed % mechanics.length])
  while (cells.length < width * height) cells.push(pick(5) ? '.' : '#')
  for (let i = cells.length - 1; i > 0; i--) {
    const j = pick(i + 1)
    const saved = cells[j]!
    cells[j] = cells[i]!
    cells[i] = saved
  }
  return puzzle(width, cells)
}

it('cross-checks 500 reproducible transit layouts including bad turns and dead ends', () => {
  const mechanics = ['oo>^*', '~pPPrR', 'rRoo<v', 'ckm*>', 'aAckm*', 'tu^*', '1234ut', 'ootu<^']
  for (let seed = 1; seed <= 500; seed++) {
    const level = seeded(seed, mechanics)
    // Keep a car's two-cell lane together when shuffling the rest of town.
    const layout = level.rows.join('\n')
    if (layout.includes('t')) level.rows = layout.replace('..', 'C.').split('\n')
    level.ordered = seed % 3 === 0
    check(level, `transit seed ${seed}`, true)
  }
}, 15_000)

it('checks every reachable stop on 2,500 reproducible boards with snow, wind and gates', () => {
  let solved = 0
  let cyclic = 0
  for (let seed = 1; seed <= 2500; seed++) {
    const level = seeded(seed)
    const report = check(level, `seed ${seed}`, true)
    if (report.solvable) solved++
    if (report.loops > 0) cyclic++
  }
  expect(solved).toBeGreaterThan(500)
  expect(solved).toBeLessThan(2500)
  expect(cyclic).toBeGreaterThan(0)
  console.info(
    `2,500 mixed seeds: ${solved} solvable, ${2500 - solved} unsolvable, ${cyclic} with reachable loops`,
  )
}, 30_000)
