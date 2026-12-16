import type { Level } from '../src/contracts'
import { lessons } from '../src/app/lessons'
import { campaignLength, chapterOf, chapters } from '../src/levels/chapters'
import { validate } from '../src/core'
import type { auditLevel } from './audit-levels'
import { checkProgression, profileCampaign, signature } from './difficulty'

type Audit = ReturnType<typeof auditLevel>

export function checkStrategy(report: Audit) {
  const { id, optimal, optimalRoutes, unused, losing, obstacles, pairs } = report
  if (optimalRoutes !== 1) throw Error(`Ambiguous solution on level ${id}`)
  if (unused.length || losing) throw Error(`Unused tile or trap on level ${id}`)
  for (const { tile, x, y, role, turning, without } of obstacles) {
    const at = `Level ${id}, ${tile} at column ${x + 1}, row ${y + 1}`
    if (without.optimal === optimal) throw Error(`${at} has no effect on optimal length`)
    if ('*^>v<'.includes(tile) && (!turning || role === 'shortcut'))
      throw Error(`${at} must enable a useful right-angle turn`)
    if ('ab'.includes(tile) && role !== 'essential') throw Error(`${at} is a bypassable switch`)
    if ('AB'.includes(tile) && role !== 'shortcut') throw Error(`${at} must guard a shortcut`)
  }
  for (const pair of pairs) {
    if (!pair.activated || !pair.crossed || pair.role !== 'shortcut')
      throw Error(`Level ${id}, redundant switch and gate ${pair.group}`)
  }
}

export function auditCampaign(levels: readonly Level[]) {
  if (levels.length !== campaignLength) throw Error(`Expected ${campaignLength} levels`)
  const keys = new Set<string>()
  const boards = new Set<string>()
  const pairsStart = levels.find((l) => l.key === 'gates-symbols')?.id
  if (!pairsStart) throw Error('Missing double-switch lesson')
  for (const [i, level] of levels.entries()) {
    const { id, key, rows } = level
    validate(level)
    if (i + 1 !== id || rows.length !== rows[0].length || rows.length > 9) throw Error('Board format ' + id)
    if (!key || keys.has(key)) throw Error('Missing or duplicate key on level ' + id)
    keys.add(key)
    const shape = signature(rows)
    if (boards.has(shape)) throw Error('Repeated board on level ' + id)
    boards.add(shape)
    const layout = rows.join('')
    const part = chapterOf(id).key
    if (
      (part === 'ice' && layout.includes('*')) ||
      (part === 'snow' && !layout.includes('*')) ||
      ((part === 'ice' || part === 'snow') && /[<>^v]/.test(layout)) ||
      (part === 'wind' && !/[<>^v]/.test(layout)) ||
      (part === 'gates') !== layout.includes('a') ||
      id >= pairsStart !== layout.includes('b')
    )
      throw Error('Missing or unexpected chapter mechanic on level ' + id)
    for (const step of lessons[id] ?? []) {
      if (!layout.includes(step.target)) throw Error(`Missing tutorial target ${step.target} on level ${id}`)
    }
  }
  const reports = profileCampaign(levels)
  for (const [i, report] of reports.entries()) {
    checkStrategy(report)
    if (i) checkProgression(reports[i - 1], report)
    if (report.phase === 'intro' && !lessons[report.id]) throw Error('Missing lesson on level ' + report.id)
  }
  for (const { start, end } of chapters) {
    const finale = reports[end - 1]
    if (reports.slice(start - 1, end - 1).some((r) => r.score >= finale.score))
      throw Error('Chapter must peak at level ' + end)
  }
  return reports
}
