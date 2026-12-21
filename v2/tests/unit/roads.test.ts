import { roadLayout } from '../../src/core/roads'
import { expect, test } from 'vitest'
import { levels, stages } from '../../src/levels'
import { review, reviewRoad } from '../../tools/adventure'
import { validate, simulateMove, initial } from '../../src/core'

const roads = levels.flatMap((l) => [...stages(l)]).filter((l) => l.rows.join('').includes('L'))
// Original outdoor minima before the road layouts replaced single lights.
const minima: Record<number, number> = {
  '137': 14,
  '138': 14,
  '139': 14,
  '140': 14,
  '141': 14,
  '142': 15,
  '143': 15,
  '144': 14,
  '145': 15,
  '147': 15,
  '148': 15,
  '150': 14,
  '151': 15,
  '152': 15,
  '153': 15,
  '154': 15,
  '155': 16,
  '156': 15,
  '157': 15,
  '158': 17,
  '159': 16,
  '160': 16,
  '161': 16,
  '163': 16,
  '164': 16,
  '165': 17,
  '166': 16,
  '167': 16,
  '168': 16,
  '173': 17,
  '175': 17,
  '177': 18,
  '180': 18,
}

test('only the 33 city boards with lights have a boulevard', () => {
  expect(roads.map((l) => l.id)).toEqual(Object.keys(minima).map(Number))
  expect(levels.flatMap((l) => [...stages(l)]).filter((l) => l.road !== undefined)).toEqual(roads)
  const types = roads.map(({ road }) =>
    typeof road === 'number'
      ? 'horizontal'
      : road!.length === 2
        ? 'double'
        : ['', '', 'vertical', 'L', 'S'][road![0].length],
  )
  expect(types.filter((t) => t === 'horizontal')).toHaveLength(6)
  expect(types.filter((t) => t === 'double')).toHaveLength(6)
  for (const k of ['L', 'S', 'vertical']) expect(types.filter((t) => t === k)).toHaveLength(7)
})
test.each(roads)(
  'road $id preserves the minimum and requires all crossings, including curb stops',
  (level) => {
    validate(level)
    const { stats, removal, moves } = review(level)
    const minimum = minima[level.id]
    expect(stats).toMatchObject({ optimal: minimum, optimalRoutes: 1, losing: 0, unused: [], cycles: 0 })
    // Closing any crossing must still block the route even with extra stops at red.
    const crossings = removal.filter((r) => r.tile === 'L')
    const layout = roadLayout(level)!
    expect(crossings).toHaveLength(2 * layout.tracks.length)
    for (const { x, y } of crossings) {
      const rows = [...level.rows]
      rows[y - 1] = rows[y - 1].slice(0, x - 1) + '.' + rows[y - 1].slice(x)
      expect(reviewRoad({ ...level, rows }).minimum).toBe(Infinity)
    }
    expect(removal.some((r) => r.effect === 'none')).toBe(false)
    expect(reviewRoad(level)).toMatchObject({ minimum, routes: 1, losing: 0 })
    const flat = level.rows.join('')
    expect(flat).toMatch(/[1234]/)
    expect(flat.includes('*')).toBe(level.id >= 144 && (level.id < 157 || level.id > 160))
    expect(flat.includes('d')).toBe(level.id >= 157 && level.id !== 161)
    let state = initial(level)
    let path = ''
    for (const dir of moves) {
      const move = simulateMove(level, state, dir)
      path += move.path.map((s) => s.tile).join('')
      expect(layout.axes.has(move.state.y * 9 + move.state.x)).toBe(false)
      expect(move.path.filter((p) => p.tile === 'L').length).toBeLessThanOrEqual(1)
      state = move.state
    }
    expect(state.won).toBe(true)
    if (flat.includes('d')) expect(path).toContain('d')
    if (level.interiors?.k) expect(path).toContain('k')
  },
)

test.each([
  [165, 'LLdHG'],
  [168, 'LkdLHG'],
  [175, 'LLdHkdJG'],
] as const)('road %i requires the button and uses the intended sequence of lanes', (id, sequence) => {
  const level = roads.find((b) => b.id === id)!
  const inert = { ...level, rows: level.rows.map((row) => row.replace('d', '.')) }
  expect(reviewRoad(inert).minimum).toBe(Infinity)
  let state = initial(level)
  let path = ''
  for (const dir of review(level).moves) {
    const move = simulateMove(level, state, dir)
    path += move.path.map((step) => step.tile).join('')
    state = move.state
  }
  expect(path.replace(/[^LdHJkG]/g, '')).toBe(sequence)
})

test('on day 168 the first stop uses the same bollards that open after the locker', () => {
  const level = roads.find((b) => b.id === 168)!
  const first = simulateMove(level, initial(level), 'down').state
  expect(level.rows[first.y + 1][first.x]).toBe('H')
  expect(simulateMove(level, first, 'down').accepted).toBe(false)
})
