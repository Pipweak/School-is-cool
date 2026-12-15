import { levels } from '../src/levels'
import { analyze, validate, solve } from '../src/core'
const start = performance.now()
if (levels.length !== 36) throw Error('Expected 36 levels')
for (const [index, l] of levels.entries()) {
  if (index + 1 !== l.id || l.rows.length !== l.rows[0].length) throw Error('Board format ' + l.id)
  const a = analyze(l)
  console.log(
    l.id,
    l.title[0],
    a.route?.map((d) => d[0]).join(''),
    a.optimal,
    'moves,',
    a.losing,
    'traps,',
    a.optimalRoutes,
    'paths',
  )
  validate(l)
  if (a.optimalRoutes !== 1) throw Error('Ambiguous solution ' + l.id)
  if (a.unused.length || a.losing) throw Error('Unused tile or trap ' + l.id)
}
console.log(levels.length, 'boards in', Math.round(performance.now() - start), 'ms')
const timings: number[] = []
for (let i = 0; i < 20; i++)
  for (const level of levels) {
    const t = performance.now()
    solve(level)
    timings.push(performance.now() - t)
  }
timings.sort((a, b) => a - b)
console.log('Hint p95 at spawn, ms:', timings[Math.floor(timings.length * 0.95)].toFixed(3))
