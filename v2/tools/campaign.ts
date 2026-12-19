import type { Level } from '../src/contracts'
import { lessons } from '../src/app/classicLessons'
import { campaignLength, chapterOf, chapters, villageLength } from '../src/levels/classicChapters'
import { validate } from '../src/core'
import type { auditLevel } from './audit-levels'
import { checkProgression, profileCampaign, signature } from './difficulty'

type Audit = ReturnType<typeof auditLevel>

export function checkStrategy(report: Audit) {
  const { id, optimal, optimalRoutes, unused, losing, obstacles, pairs } = report
  if (optimalRoutes !== 1) throw Error(`Ambiguous solution on level ${id}`)
  if (unused.length || losing) throw Error(`Unused tile or trap on level ${id}`)
  if (report.anyOrder !== undefined && report.anyOrder >= optimal!)
    throw Error(`Order has no cost on level ${id}`)
  for (const { tile, x, y, role, turning, without, onRoute } of obstacles) {
    const at = `Level ${id}, ${tile} at column ${x + 1}, row ${y + 1}`
    if (without.optimal === optimal) throw Error(`${at} has no effect on optimal length`)
    if ('*^>v<'.includes(tile) && (!turning || role === 'shortcut'))
      throw Error(`${at} must enable a useful right-angle turn`)
    if ('abp'.includes(tile) && role !== 'essential') throw Error(`${at} is a bypassable switch`)
    if ('ABPckm'.includes(tile) && role !== 'shortcut') throw Error(`${at} must guard a shortcut`)
    if ('pPrR'.includes(tile) && !onRoute) throw Error(`${at} must be visited on the best route`)
    if (tile === 'o' && !report.throughTunnel) throw Error(`${at} must lead out of the tunnel`)
    if (tile === 'R' && !report.verticalBridge) throw Error(`${at} must be crossed after rotation`)
  }
  for (const pair of pairs) {
    const useful = pair.group === 'r' ? pair.without.optimal !== optimal : pair.role === 'shortcut'
    if (!pair.activated || !pair.crossed || !useful)
      throw Error(`Level ${id}, redundant switch and gate ${pair.group}`)
  }
}

export function auditCampaign(levels: readonly Level[]) {
  if (levels.length !== campaignLength) throw Error(`Expected ${campaignLength} levels`)
  const keys = new Set<string>()
  const boards = new Set<string>()
  const pairsStart = levels.find((l) => l.key === 'gates-symbols')?.id
  if (!pairsStart) throw Error('Missing double-switch lesson')
  function register(level: Level, expected: number) {
    const { id, key, rows } = level
    validate(level)
    if (expected !== id || rows.length !== rows[0].length || rows.length > 9)
      throw Error('Board format ' + id)
    if (!key || keys.has(key)) throw Error('Missing or duplicate key on level ' + id)
    keys.add(key)
    const shape = signature(rows)
    if (boards.has(shape)) throw Error('Repeated board on level ' + id)
    boards.add(shape)
  }
  for (const [i, level] of levels.entries()) {
    const { id, rows, next } = level
    register(level, i + 1)
    const layout = rows.join('')
    const { act, key: part } = chapterOf(id)
    if (act === 2) {
      if (!next || next.next) throw Error('Expected two boards on journey ' + id)
      register(next, id)
    } else if (
      next ||
      /[o~pPrRckmtuC1234]/.test(layout) ||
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
    for (const leg of report.legs) {
      checkStrategy(leg)
      if (report.id > villageLength && (leg.decisions < 2 || leg.alternatives < 3))
        throw Error('Not enough choices on journey ' + report.id)
    }
    if (i) checkProgression(reports[i - 1], report)
    if (report.phase === 'intro' && !lessons[report.id]) throw Error('Missing lesson on level ' + report.id)
  }
  for (const { start, end, act, count } of chapters) {
    const finale = reports[end - 1]
    if (reports.slice(start - 1, end - 1).some((r) => r.score >= finale.score))
      throw Error('Chapter must peak at level ' + end)
    // Compare equally sized sections so a lone hard finale can't hide a
    // plateau across the chapter's practice levels.
    if (act === 2) {
      const span = Math.floor(count / 4)
      const section = (offset: number) =>
        reports.slice(offset, offset + span).reduce((total, report) => total + report.score, 0)
      if (section(end - span - 1) <= section(start - 1))
        throw Error('Practice must build toward the finale at level ' + end)
    }
  }
  return reports
}
