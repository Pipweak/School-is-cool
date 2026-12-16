import type { Level } from '../src/contracts'
import { lessons } from '../src/app/lessons'
import { validate } from '../src/core'
import { auditLevel } from './audit-levels'

type Audit = ReturnType<typeof auditLevel>

// A longer route must not compensate for fewer choices, or vice versa.
// The two measures of branching distinguish a single crossroads from several forks.
export function checkProgression(previous: Audit, next: Audit) {
  if (
    next.optimal! < previous.optimal! ||
    next.decisions < previous.decisions ||
    next.alternatives < previous.alternatives ||
    (next.optimal === previous.optimal && next.alternatives === previous.alternatives)
  ) {
    throw Error(`Difficulty must increase from level ${previous.id} to ${next.id}`)
  }
}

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
  if (levels.length !== 36) throw Error('Expected 36 levels')
  const reports: Audit[] = []
  for (const [i, level] of levels.entries()) {
    const { id, rows } = level
    validate(level)
    if (i + 1 !== id || rows.length !== rows[0].length) throw Error('Board format ' + id)
    const layout = rows.join('')
    if (
      (id < 10 && layout.includes('*')) ||
      (id >= 10 && id < 19 && !layout.includes('*')) ||
      (id < 19 && /[<>^v]/.test(layout)) ||
      (id >= 19 && id < 28 && !/[<>^v]/.test(layout)) ||
      id >= 28 !== layout.includes('a') ||
      id >= 32 !== layout.includes('b')
    )
      throw Error('Missing or unexpected chapter mechanic on level ' + id)
    for (const step of lessons[id] ?? []) {
      if (!layout.includes(step.target)) throw Error(`Missing tutorial target ${step.target} on level ${id}`)
    }
    const report = auditLevel(level)
    checkStrategy(report)
    if (i) checkProgression(reports[i - 1], report)
    reports.push(report)
  }
  return reports
}
