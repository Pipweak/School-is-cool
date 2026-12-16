import type { Level } from '../src/contracts'
import { auditLevel } from './audit-levels'

// Designer-facing points only. A second copy of a tile never counts as a
// second lesson. A later chapter can revisit an already mastered rule.
const introductions = [
  { test: /\*/, weight: 2 },
  { test: /[<>v^]/, weight: 3 },
  { test: /a/, weight: 4 },
  { test: /b/, weight: 3 },
]
const learning = [1, 0.75, 0.5, 0.25]
const rests = new Set([
  'ice-recess',
  'snow-shortcut',
  'snow-retry',
  'wind-gusts',
  'wind-shelter',
  'wind-bend',
  'wind-tailwind',
  'gates-close',
])

export function profileCampaign(levels: readonly Level[]) {
  const encounters = introductions.map(() => 0)
  return levels.map((level) => {
    const audit = auditLevel(level)
    let discovery = 0
    let introduction = false
    const grid = level.rows.join('')
    introductions.forEach(({ test, weight }, index) => {
      if (!test.test(grid)) return
      const seen = encounters[index]++
      introduction ||= seen === 0
      discovery += weight * (learning[seen] ?? 0)
    })
    const base = audit.optimal! + audit.alternatives / 2
    const interaction = audit.windToSnow ? 2 : 0
    const score = base + discovery + interaction
    const phase = introduction ? 'intro' : rests.has(level.key ?? '') ? 'rest' : 'practice'
    return { ...audit, base, discovery, interaction, score, phase }
  })
}

export type Profile = ReturnType<typeof profileCampaign>[number]

export function checkProgression(previous: Profile, next: Profile) {
  const drop = 1 - next.score / previous.score
  // Allow a quarter point of rounding when the discovery bonus fades.
  const valid =
    next.phase === 'intro'
      ? drop >= 0.15 && drop <= 0.3
      : next.phase === 'rest'
        ? drop >= 0.05 && drop <= 0.15
        : next.score >= previous.score - 0.25 && next.score <= previous.score * 1.25 + 0.5
  if (!valid || next.id !== previous.id + 1 || !next.decisions) {
    throw Error(`Difficulty ${previous.id} → ${next.id} (${next.phase}): ${previous.score} → ${next.score}`)
  }
}

// Transform arrow headings with their cells. Swapping the two gate symbols
// should not let a copy pass the check either.
export function signature(rows: readonly string[]) {
  const variants: string[] = []
  const swap: Record<string, string> = { a: 'b', b: 'a', A: 'B', B: 'A' }
  const arrows = '^>v<'
  let board = [...rows]
  for (let turn = 0; turn < 4; turn++) {
    const mirror = board.map((row) =>
      [...row]
        .reverse()
        .join('')
        .replace(/[<>]/g, (c) => (c === '<' ? '>' : '<')),
    )
    for (const grid of [board, mirror]) {
      const layout = grid.join('/')
      variants.push(
        layout,
        layout.replace(/[abAB]/g, (c) => swap[c]),
      )
    }
    board = board.map((_, x) =>
      board
        .map((row) => row[x])
        .reverse()
        .join('')
        .replace(/[<>^v]/g, (c) => arrows[(arrows.indexOf(c) + 1) % 4]),
    )
  }
  return variants.sort()[0]
}
