import { expect, it } from 'vitest'
import { replayTrip } from '../../src/app/save'
import type { Level } from '../../src/contracts'
import { levels, stages } from '../../src/levels'
import { simulateMove, solve } from '../../src/core'
import { debugSave } from '../../tools/debug-game'

it('limits the seven P2 previews to their reference boards and replays legal approaches', () => {
  const boards = levels.flatMap((level) => [...stages(level)]).filter((level) => level.trial)
  expect(boards.map((level) => [level.id, level.stage, level.trial])).toEqual([
    [24, 1, 'snowman'],
    [55, 1, 'lift'],
    [60, 1, 'log'],
    [94, 1, 'web'],
    [106, 2, 'ice'],
    [118, 2, 'fox'],
    [169, 3, 'duo'],
  ])
  for (const level of boards) {
    const save = debugSave(levels, new URLSearchParams({ debug: String(level.id), start: 'trial' }))
    const trip = replayTrip(levels[level.id - 1], save.route)!
    expect(trip.level).toBe(level)
    let state = trip.state
    const solution = solve(level, state)!
    expect(trip.history.length + solution.length).toBe(level.optimal)
    for (const dir of solution) state = simulateMove(level, state, dir).state
    expect(state.won).toBe(true)
  }
})

function resume(target: Level) {
  const params = new URLSearchParams({ debug: String(target.id), board: target.key! })
  const save = debugSave(levels, params)
  const trip = replayTrip(levels[save.id - 1], save.route, save.branch)
  expect(trip?.level).toBe(target)
  expect(trip?.history).toHaveLength(0)
  expect(trip?.checkpoint).toBe(save.route.length)
  expect(save.best).toEqual({})
  return trip!
}

it('keeps the outdoor return point when jumping into a shop', () => {
  expect(resume(levels[64].interiors!.k).outside?.level).toBe(levels[64])
  for (const day of [levels[79], levels[109]]) {
    for (const room of Object.values(day.interiors!)) expect(resume(room).outside?.level).toBe(day)
  }
})

it('resumes both bus lines and the last classroom at their own checkpoints', () => {
  resume(levels[161].next!)
  resume(levels[161].alternate!)
  resume(levels[179].next!.next!.next!.interiors!.k)
})

it('falls back to a fresh day for stale atlas links', () => {
  const save = debugSave(levels, new URLSearchParams('debug=162&board=obsolete'))
  expect(save.id).toBe(162)
  expect(save.route).toEqual([])
  expect(save.branch).toBeUndefined()
})
