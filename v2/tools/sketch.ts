/** Offline composition aid. Print candidates, never package them automatically. */
import { analyze, initial, simulateMove } from '../src/core'
import type { Level } from '../src/contracts'
const [width, depth, symbols = '', seed = '123', amount = '4'] = process.argv.slice(2)
const n = Number(width)
let s = Number(seed) >>> 0
function pick(bound: number) {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0
  return Math.floor((s / 4294967296) * bound)
}
let matches = 0
const deadline = performance.now() + 12000
for (let i = 0; i < 40000 && performance.now() < deadline && matches < Number(amount); i++) {
  const cells = Array(n * n).fill('.')
  const start = pick(n) * n + pick(2),
    goal = pick(n) * n + n - 1 - pick(2)
  cells[start] = 'S'
  cells[goal] = 'G'
  const free = cells.map((_, j) => j).filter((j) => cells[j] === '.')
  for (const tile of symbols + '#'.repeat(Math.round(n * n * 0.15) + pick(4))) {
    cells[free.splice(pick(free.length), 1)[0]] = tile
  }
  const rows = Array.from({ length: n }, (_, y) => cells.slice(y * n, (y + 1) * n).join(''))
  const l: Level = { id: 1, title: ['fr', 'en'], rows, optimal: Number(depth) }
  const a = analyze(l)
  if (a.optimal !== l.optimal || a.losing || a.cycles || a.unused.length || a.optimalRoutes !== 1) continue
  let state = initial(l),
    used = '',
    bends = 0
  const dirs = { up: '^', down: 'v', left: '<', right: '>' }
  for (const dir of a.route!) {
    let d = dirs[dir]
    const m = simulateMove(l, state, dir)
    for (const step of m.path) {
      if ('^v<>'.includes(step.tile) && step.tile !== d) {
        d = step.tile
        bends++
      }
      used += step.tile
    }
    state = m.state
  }
  if ([...symbols].some((c) => !used.includes(c)) || bends < symbols.replace(/[^<>^v]/g, '').length) continue
  console.log(rows.join('/'), a.route!.map((d) => d[0]).join(''), a.reachable)
  matches++
}
