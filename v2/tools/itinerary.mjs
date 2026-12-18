// Freeze the approved dashboard variant for offline play. Never read a player's browser storage.
import { readFileSync, writeFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { URL } from 'node:url'
import process from 'node:process'
import { analyze, solve, simulateMove, initial } from '../src/core/index.ts'
import { paceCampaign } from './pace-b.mjs'
const source = readFileSync(new URL('../../docs/game-design/dashboard/model.js', import.meta.url), 'utf8')
const studio = runInNewContext(source + ';studio')
const plan = paceCampaign(studio.plan(studio.variant()))
const output = (file, data) =>
  writeFileSync(
    new URL('../src/levels/' + file + '.json', import.meta.url),
    '[\n' + data.map((day) => '  ' + JSON.stringify(day)).join(',\n') + '\n]\n',
  )
function random(seed) {
  return (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * n)
  }
}
// Independent stream preserves the river branch when any interior changes.
function riverFork(size, target) {
  const pick = random(3894128486)
  for (let attempt = 0; attempt < 240000; attempt++) {
    const board = Array(size * size).fill('.')
    for (const c of 'SGFF*z' + '#'.repeat(2 + pick(8))) {
      let i = pick(board.length)
      while (board[i] !== '.') i = pick(board.length)
      board[i] = c
    }
    const rows = Array.from({ length: size }, (_, i) => board.slice(i * size, i * size + size).join(''))
    const level = { rows }
    const route = solve(level)
    if (route?.length !== target) continue
    const { cycles, optimalRoutes } = analyze(level)
    if (cycles || optimalRoutes !== 1) continue
    let state = initial(level),
      trail = ''
    for (const dir of route) {
      const mv = simulateMove(level, state, dir)
      state = mv.state
      trail += mv.path.map((s) => s.tile).join('')
    }
    if (!trail.includes('F') || !trail.includes('*')) continue
    for (let i = 0; i < board.length; i++)
      if (board[i] === '#') {
        const y = Math.floor(i / size),
          x = i % size,
          row = rows[y]
        rows[y] = row.slice(0, x) + '.' + row.slice(x + 1)
        if (solve(level)?.length !== target) rows[y] = row
      }
    // A later pruning pass may leave an earlier obstacle redundant.
    if (
      [...rows.join('')].some((tile, i) => {
        if ('.SG'.includes(tile)) return false
        const changed = rows.slice(),
          y = Math.floor(i / size),
          x = i % size
        changed[y] = changed[y].slice(0, x) + '.' + changed[y].slice(x + 1)
        const alternative = solve({ rows: changed })
        return alternative?.join() === route.join() && analyze({ rows: changed }).optimalRoutes === 1
      })
    )
      continue
    const result = analyze(level)
    if (result.optimalRoutes === 1 && !result.cycles && rows.join('').includes('#'))
      return { rows, optimal: target }
  }
  throw Error('Cannot build layout of ' + target)
}
// Keep each interior short and recoverable. Each piece of furniture must
// affect the minimum itself, even if a different path of equal length exists.
const occupied = new Set()
const solutions = new Set()
function room(id, index, kind) {
  const pick = random(9867 + id * 137)
  const target = id === 65 || id === 166 ? 5 : 5 + Math.floor(index / 14) + (index % 2)
  const school = kind === 'school'
  const size = index < 12 || id === 166 ? 5 : 6
  const count = id === 65 ? 5 : id === 166 ? 4 : Math.min(6, target - 1 + Number(index % 3 === 0))
  const x = (i) => i % size
  const y = (i) => Math.floor(i / size)
  let best
  for (let attempt = 0, candidates = 0; attempt < (id === 65 ? 1 : 80000) && candidates < 5; attempt++) {
    const cells = Array(size * size).fill('.')
    cells[size * (size - 1) + 1 + pick(size - 2)] = 'S'
    cells[pick(2) * size + 1 + pick(size - 2)] = 'G'
    if (id === 174) cells[(2 + pick(size - 3)) * size + size - 1] = 'E'
    for (let i = 0; i < count; i++) {
      let at = pick(cells.length)
      while (cells[at] !== '.') at = pick(cells.length)
      cells[at] = '#'
    }
    // The first bakery has two facing displays framing a central aisle.
    // Offsetting the entrance one square gives the return a unique solution.
    const rows =
      id === 65
        ? ['.#G..', '...#.', '#...#', '..#..', '...S.']
        : Array.from({ length: size }, (_, j) => cells.slice(j * size, j * size + size).join(''))
    const shape = rows.join('')
    if (occupied.has(shape)) continue
    const objects = [...shape].flatMap((tile, i) => (tile === '#' ? [i] : []))
    const central = objects.filter((i) => x(i) > 0 && x(i) < size - 1 && y(i) > 0 && y(i) < size - 1).length
    if (central < 2 || new Set(objects.map(x)).size < 3 || new Set(objects.map(y)).size < 3) continue
    const level = { rows, room: kind, id }
    const route = solve(level)
    if (!route || solutions.has(route.join())) continue
    if (school) {
      if (route.length !== target) continue
    } else {
      if (route.length < 7 || route.length > 12) continue
      let state = initial(level)
      const pickup =
        route.findIndex((dir) => {
          const move = simulateMove(level, state, dir)
          state = move.state
          return move.stop === 'pickup'
        }) + 1
      const exit = route.length - pickup
      if (pickup < 5 || pickup > 7 || exit < 2 || exit > 5) continue
    }
    const { losing, optimalRoutes, cycles, reachable } = analyze(level)
    if (losing || cycles || optimalRoutes !== 1) continue
    if (
      objects.some((i) => {
        const changed = rows.slice()
        changed[y(i)] = changed[y(i)].slice(0, x(i)) + '.' + changed[y(i)].slice(x(i) + 1)
        return solve({ ...level, rows: changed })?.length === route.length
      })
    )
      continue
    const adjacent = objects.flatMap((a, i) =>
      objects.slice(i + 1).filter((b) => Math.abs(x(a) - x(b)) + Math.abs(y(a) - y(b)) === 1),
    ).length
    const difference = school ? 0 : Math.abs(route.length - (target + 3))
    const score = reachable + 2 * central - 3 * adjacent - 4 * difference
    if (!best || score > best.score) best = { rows, route, score }
    candidates++
    if (id === 65) break
  }
  if (!best) throw Error('Cannot furnish interior ' + id)
  occupied.add(best.rows.join(''))
  occupied.add(best.rows.map((row) => [...row].reverse().join('')).join(''))
  solutions.add(best.route.join())
  return { id, rows: best.rows, optimal: best.route.length }
}
const interiors = []
for (const day of plan) {
  const kind = day.legs.find((l) => l.room)?.room
  if (kind) interiors.push(room(day.id, interiors.length, kind))
}
output('rooms', interiors)
if (!process.argv.includes('--rooms')) {
  output(
    'itinerary',
    plan.map((day) =>
      day.legs.map(({ biome, room, moves }) => ({ biome, ...(room ? { room } : {}), moves })),
    ),
  )
  const boards = JSON.parse(readFileSync(new URL('../src/levels/boards-b.json', import.meta.url), 'utf8'))
  output('fork', [riverFork(9, boards[161][1].optimal)])
}
