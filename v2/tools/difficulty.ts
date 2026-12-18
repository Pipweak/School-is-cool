import type { Level } from '../src/contracts'
import { villageLength } from '../src/levels/classicChapters'
import { auditLevel } from './audit-levels'

// Designer-facing points only. A second copy of a tile never counts as a
// second lesson. A later chapter can revisit an already mastered rule.
const introductions = [
  { test: /\*/, weight: 2 },
  { test: /[<>v^]/, weight: 3 },
  { test: /a/, weight: 4 },
  { test: /b/, weight: 3 },
  { test: /\//, weight: 2 }, // bus connecting the two legs
  { test: /o/, weight: 3 },
  { test: /~/, weight: 2 },
  { test: /p/, weight: 3 },
  { test: /r/, weight: 3 },
  { test: /c/, weight: 2 },
  { test: /k/, weight: 1 },
  { test: /!/, weight: 2 }, // ordered pickups
  { test: /m/, weight: 2 },
  { test: /[tu]/, weight: 3 },
  { test: /t[^/]*u|u[^/]*t/, weight: 2 },
  { test: /C/, weight: 4 },
  { test: /[1234]/, weight: 3 },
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
  let previous = 0
  return levels.map((level) => {
    const boards = level.next ? [level, level.next] : [level]
    const legs = boards.map(auditLevel)
    const total = (value: (leg: (typeof legs)[number]) => number) =>
      legs.reduce((sum, leg) => sum + value(leg), 0)
    const optimal = total((leg) => leg.optimal!)
    const alternatives = total((leg) => leg.alternatives)
    let discovery = 0
    let introduction = false
    // Each journey counts at most once towards mastery, even when both
    // boards feature the same lesson.
    const grid = boards.map((b) => b.rows.join('') + (b.ordered ? '!' : '')).join('/')
    introductions.forEach(({ test, weight }, index) => {
      if (!test.test(grid)) return
      const seen = encounters[index]++
      introduction ||= seen === 0
      discovery += weight * (learning[seen] ?? 0)
    })
    const base = optimal + alternatives / 2
    const windToSnow = legs.some((leg) => leg.windToSnow)
    // Players already mastered this interaction before the first bus.
    const interaction = windToSnow && level.id <= villageLength ? 2 : 0
    const score = base + discovery + interaction
    const respite = level.id > villageLength ? score < previous : rests.has(level.key ?? '')
    const phase = introduction ? 'intro' : respite ? 'rest' : 'practice'
    previous = score
    return {
      id: level.id,
      legs,
      optimal,
      alternatives,
      decisions: total((leg) => leg.decisions),
      away: total((leg) => leg.away),
      losing: total((leg) => leg.losing),
      obstacles: legs.flatMap((leg) => leg.obstacles),
      windToSnow,
      chainedWind: legs.some((leg) => leg.chainedWind),
      base,
      discovery,
      interaction,
      score,
      phase,
    }
  })
}

export type Profile = ReturnType<typeof profileCampaign>[number]

export function checkProgression(previous: Profile, next: Profile) {
  const drop = 1 - next.score / previous.score
  const journey = next.id > villageLength
  // Practice permits a quarter point of rounding when discovery fades.
  // A journey can introduce a rule on one leg and revisit a harder puzzle
  // on the other, so its combined score has a wider recovery window.
  let valid = next.score >= previous.score - 0.25 && next.score <= previous.score * 1.25 + 0.5
  if (next.phase === 'intro') valid = journey ? drop > 0 && drop <= 0.35 : drop >= 0.15 && drop <= 0.3
  if (next.phase === 'rest') valid = journey ? drop > 0 && drop <= 0.25 : drop >= 0.05 && drop <= 0.15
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
  const signs = '1234'
  const flipped: Record<string, string> = { '>': '<', '<': '>', '2': '4', '4': '2' }
  // Frozen banks and regular blockers have identical collision rules.
  let board = rows.map((row) => row.replaceAll('~', '#'))
  for (let turn = 0; turn < 4; turn++) {
    const mirror = board.map((row) =>
      [...row]
        .reverse()
        .join('')
        .replace(/[<>24]/g, (c) => flipped[c]),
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
        .replace(/[<>^v]/g, (c) => arrows[(arrows.indexOf(c) + 1) % 4])
        .replace(/[1234]/g, (c) => signs[(signs.indexOf(c) + 1) % 4]),
    )
  }
  return variants.sort()[0]
}
