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
  expect(new Set(roads.map((l) => l.road)).size).toBe(5)
})
test.each(roads)(
  'road $id preserves the minimum and requires both crossings, including curb stops',
  (level) => {
    validate(level)
    const { stats, removal, moves } = review(level)
    const minimum = minima[level.id]
    expect(stats).toMatchObject({ optimal: minimum, optimalRoutes: 1, losing: 0, unused: [], cycles: 0 })
    // Closing either crossing must still block the route even with extra stops at red.
    const crossings = removal.filter((r) => r.tile === 'L')
    expect(crossings).toHaveLength(2)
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
      expect(move.state.y).not.toBe(level.road)
      state = move.state
    }
    expect(state.won).toBe(true)
    if (flat.includes('d')) expect(path).toContain('d')
    if (level.interiors?.k) expect(path).toContain('k')
  },
)
