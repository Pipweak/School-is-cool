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
    boards: r.legs.length,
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
    unchangedLength: r.legs.reduce(
      (n, leg) => n + leg.obstacles.filter((o) => o.without.optimal === leg.optimal).length,
      0,
    ),
  })),
)
if (id)
  for (const [index, r] of reports[0].legs.entries()) {
    const level = index ? selected[0].next! : selected[0]
    console.log(
      `\n${level.title[0]} · ${level.key} · ${level.biome ?? 'village'} → ${level.next ? 'bus' : 'school'}`,
    )
    console.log(level.rows.join('\n'))
    console.log(
      `Board ${index + 1}: ${r.optimal} moves · ${r.decisions} decisions · ${r.alternatives} alternatives`,
    )
    if (r.anyOrder !== undefined) console.log(`Without the pickup order: ${r.anyOrder} moves`)
    console.log('Optimal path', r.route!.join(' → '))
    console.table(
      r.obstacles.map(({ x, y, tile, onRoute, turning, role, without }) => ({
        column: x + 1,
        row: y + 1,
        tile,
        onRoute,
        turning,
        role,
        legWithout: without.optimal ?? 'impossible',
        totalWithout:
          without.optimal === null ? 'impossible' : reports[0].optimal - r.optimal! + without.optimal,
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
