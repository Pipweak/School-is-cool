import { expect, it } from 'vitest'
import { lessonFor, lessonKey } from '../../src/app/lessons'
import { replayTrip } from '../../src/app/save'
import { analyze, initial, simulateMove, solve, tidePhase, validate } from '../../src/core'
import { levels } from '../../src/levels'
import { debugSave } from '../../tools/debug-game'

const day = levels[121]
const river = day.next!

it('keeps the validated river and the same minimum from the forest', () => {
  expect(river.tidalBank).toEqual({ x: 3, y: 3, width: 2, height: 3 })
  validate(river)
  expect(analyze(river)).toMatchObject({ optimal: 13, optimalRoutes: 1, losing: 0, unused: [] })
  expect(river.optimal).toBe(13)
  const save = debugSave(levels, new URLSearchParams('debug=122&board=tide-122'))
  expect(save.route).toHaveLength(14)
  expect(replayTrip(day, save.route)?.level).toBe(river)
  const route = [...save.route, ...solve(river)!.slice(0, 6)]
  expect(tidePhase(replayTrip(day, route)!.state.bits)).toBe(3)
  expect(tidePhase(replayTrip(day, route.slice(0, -1))!.state.bits)).toBe(2)
})

it('counts a crossing once, protects against flooding and keeps a single introduction', () => {
  let state = initial(river)
  expect(lessonFor(river, state)).toHaveLength(1)
  expect(lessonFor(river, state)![0].title[0]).toContain('Mamie')
  expect(lessonFor(river, state)![0].text[0]).toContain('trois glissades')
  expect(lessonFor(river, state)![0].text[1]).toContain('three slides')
  const tips = new Set<string | number>()
  const route = solve(river)!
  for (const [i, dir] of route.entries()) {
    expect(tidePhase(state.bits)).toBe((3 + i) % 6)
    if (lessonFor(river, state)) tips.add(lessonKey(river, state))
    if (i === 6 || i === 11) {
      const refused = simulateMove(river, state, i === 6 ? 'up' : 'down')
      expect(refused.refusal).toBe(i === 6 ? 'tideClosed' : 'tideRising')
      expect(refused.accepted).toBe(false)
      expect(refused.state).toEqual(state)
    }
    const move = simulateMove(river, state, dir)
    if (i === 5) expect(move.sailing).toBe(true)
    state = move.state
  }
  expect(tips.size).toBe(1)
  expect(state.won).toBe(true)
})
