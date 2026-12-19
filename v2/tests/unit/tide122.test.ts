import { expect, it } from 'vitest'
import { lessonFor, lessonKey } from '../../src/app/lessons'
import { replayTrip } from '../../src/app/save'
import { analyze, initial, simulateMove, solve, tidePhase, validate } from '../../src/core'
import { levels } from '../../src/levels'
import { debugSave } from '../../tools/debug-game'
import { withTide122 } from '../../tools/tide122'

const preview = withTide122(levels)
const day = preview[121]
const river = day.next!

it('isolates the new river and keeps the same minimum from the forest', () => {
  expect(preview.filter((level, i) => level !== levels[i])).toEqual([day])
  expect(day.rows).toBe(levels[121].rows)
  expect(levels[121].next?.tidalBank).toBeUndefined()
  validate(river)
  expect(analyze(river)).toMatchObject({ optimal: 13, optimalRoutes: 1, losing: 0, unused: [] })
  expect(river.optimal).toBe(13)
  const save = debugSave(preview, new URLSearchParams('debug=122&board=tide-122'))
  expect(save.route).toHaveLength(14)
  expect(replayTrip(day, save.route)?.level).toBe(river)
  const route = [...save.route, ...solve(river)!.slice(0, 6)]
  expect(tidePhase(replayTrip(day, route)!.state.bits)).toBe(3)
  expect(tidePhase(replayTrip(day, route.slice(0, -1))!.state.bits)).toBe(2)
})

it('counts a crossing once, protects against flooding and keeps a single introduction', () => {
  let state = initial(river)
  expect(lessonFor(river, state)).toHaveLength(1)
  expect(lessonFor(river, state)![0].text[0]).toContain('lui disait Mamie')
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
