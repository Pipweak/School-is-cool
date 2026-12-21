import { expect, it } from 'vitest'
import { replayTrip } from '../../src/app/save'
import type { Level, Mechanic } from '../../src/contracts'
import { levels, stages } from '../../src/levels'
import { floeDestination, initial, simulateMove, solve } from '../../src/core'
import { debugSave } from '../../tools/debug-game'

import { approaches, interacts, references } from '../../tools/preview'

const all = levels.flatMap((level) => [...stages(level)])

it('opens each preview immediately before the requested interaction', () => {
  const boards = all.filter((level) => level.mechanics && Object.keys(level.mechanics).length)
  expect(boards).toHaveLength(258)
  expect(new Set(boards.map((b) => b.id)).size).toBe(140)
  const counts: Record<string, number> = {}
  for (const level of boards)
    for (const piece of Object.keys(level.mechanics!) as Mechanic[]) {
      for (const [i, { dir, follow }] of approaches(level, piece).entries()) {
        counts[piece] = (counts[piece] ?? 0) + 1
        const save = debugSave(
          levels,
          new URLSearchParams({ debug: String(level.id), start: 'trial', piece, activation: String(i + 1) }),
        )
        const trip = replayTrip(levels[level.id - 1], save.route, save.branch)!
        expect(trip.level).toBe(level)
        const move = simulateMove(level, trip.state, dir)
        expect(interacts(piece, trip.state, move)).toBe(true)
        if (piece === 'ice') {
          const cell = initial(level).ice!
          expect(follow).toBeDefined()
          expect(floeDestination(level, cell)).not.toBe(cell)
          expect(simulateMove(level, move.state, follow!).state.ice).toBe(floeDestination(level, cell))
        }
        if (follow) expect(simulateMove(level, move.state, follow).accepted).toBe(true)
      }
    }
  expect(counts).toEqual({ bollards: 17, snowman: 91, lift: 39, log: 90, web: 32, ice: 55, fox: 23, duo: 7 })
})

it('never wraps a floe at the board edges or moves it onto a tree', () => {
  const board = { ...levels[0], rows: ['S..', '.#.', '...'] }
  for (const [drift, from, to] of [
    ['up', 0, 0],
    ['left', 3, 3],
    ['right', 5, 5],
    ['down', 8, 8],
    ['left', 5, 5],
    ['up', 3, 0],
    ['down', 2, 5],
    ['right', 6, 7],
    ['left', 8, 7],
  ] as const)
    expect(floeDestination({ ...board, drift }, from)).toBe(to)
})

it('preserves the seven original P2 links and replays legal approaches', () => {
  const boards = all.filter((level) => level.mechanics?.[references[level.id]])
  expect(boards.map((level) => [level.id, level.stage, references[level.id]])).toEqual([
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
