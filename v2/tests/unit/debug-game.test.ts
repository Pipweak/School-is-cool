import { expect, it } from 'vitest'
import { replayTrip } from '../../src/app/save'
import type { Level } from '../../src/contracts'
import { levels } from '../../src/levels'
import { debugSave } from '../../tools/debug-game'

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
