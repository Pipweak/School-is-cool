import { levels } from '../src/levels'
import { profileCampaign } from './difficulty'

// Report even the rejected variants so a designer can locate redundant tiles.
const id = process.argv[2]
const selected = levels.filter((level) => !id || String(level.id) === id)
if (!selected.length) throw Error(`Specify a level from 1 to ${levels.length}`)
const reports = profileCampaign(levels).filter((r) => !id || String(r.id) === id)
console.table(
  reports.map((r) => ({
    level: r.id,
    phase: r.phase,
    score: r.score,
    discovery: r.discovery,
    interaction: r.interaction,
    moves: r.optimal,
    decisions: r.decisions,
    alternatives: r.alternatives,
    away: r.away,
    traps: r.losing,
    tiles: r.obstacles.length,
    unchangedLength: r.obstacles.filter((o) => o.without.optimal === r.optimal).length,
  })),
)
if (id) {
  const r = reports[0]
  console.log(selected[0].rows.join('\n'))
  console.log('Optimal path', r.route!.join(' → '))
  console.table(
    r.obstacles.map(({ x, y, tile, onRoute, turning, role, without }) => ({
      column: x + 1,
      row: y + 1,
      tile,
      onRoute,
      turning,
      role,
      movesWithout: without.optimal ?? 'impossible',
    })),
  )
  if (r.pairs.length)
    console.table(
      r.pairs.map(({ group, activated, crossed, without }) => ({
        group,
        activated,
        crossed,
        movesWithoutPair: without.optimal ?? 'impossible',
      })),
    )
  console.table(r.choices)
}
