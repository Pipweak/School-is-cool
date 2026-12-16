import { levels } from '../src/levels'
import { solve } from '../src/core'
import { auditCampaign } from './campaign'
const start = performance.now()
const reports = auditCampaign(levels)
for (const a of reports) {
  console.log(
    a.id,
    levels[a.id - 1].title[0],
    a.legs.map((leg) => leg.route!.map((d) => d[0]).join('')).join(' → '),
    a.optimal,
    'moves,',
    a.decisions,
    'decisions,',
    a.alternatives,
    'alternatives,',
    a.obstacles.length,
    'strategic tiles, score',
    a.score,
  )
}
const boards = levels.flatMap((level) => (level.next ? [level, level.next] : [level]))
console.log(levels.length, 'levels,', boards.length, 'boards in', Math.round(performance.now() - start), 'ms')
const timings: number[] = []
for (let i = 0; i < 20; i++)
  for (const level of boards) {
    const t = performance.now()
    solve(level)
    timings.push(performance.now() - t)
  }
timings.sort((a, b) => a - b)
console.log('Hint p95 at spawn, ms:', timings[Math.floor(timings.length * 0.95)].toFixed(3))
