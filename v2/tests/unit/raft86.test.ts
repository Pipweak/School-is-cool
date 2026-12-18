import { expect, it } from 'vitest'
import { lessonFor } from '../../src/app/lessons'
import { replayTrip } from '../../src/app/save'
import { totalMoves } from '../../src/contracts'
import { BITS, analyze, initial, simulateMove, solve, validate } from '../../src/core'
import { levels } from '../../src/levels'
import { debugSave } from '../../tools/debug-game'
import { withRaft86 } from '../../tools/raft86'

const debug = withRaft86(levels)
const day = debug[85]
const river = day.next!
const rightBank = { ...initial(river), x: 6, y: 4 }
const leftBank = { ...rightBank, x: 2, bits: BITS.raft }

it('isolates the prototype and keeps the 23-slide morning and original forest', () => {
  expect(levels[85].next!.ferry).toBeUndefined()
  expect(debug.filter((level, i) => level !== levels[i])).toEqual([day])
  expect(day.rows).toBe(levels[85].rows)
  expect(totalMoves(day)).toBe(23)
  validate(river)
  expect(analyze(river)).toMatchObject({ optimal: 11, optimalRoutes: 1, losing: 0, cycles: 0 })
})

it('stops on the dock, allows leaving on ice, and blocks a launch from the empty side', () => {
  const approach = { ...rightBank, y: 3 }
  expect(simulateMove(river, approach, 'down').state).toEqual(rightBank)
  expect(simulateMove(river, rightBank, 'right').state.x).toBe(7)
  const empty = { ...rightBank, bits: BITS.raft }
  expect(simulateMove(river, { ...empty, y: 3 }, 'down').state).toEqual(empty)
  expect(simulateMove(river, empty, 'left')).toMatchObject({ accepted: false, state: empty })
  expect(simulateMove(river, { ...rightBank, x: 5, y: 3 }, 'down').accepted).toBe(false)
})

it('crosses the three water tiles continuously in both directions and stops on arrival', () => {
  for (const [from, dir, to, columns] of [
    [rightBank, 'left', leftBank, [5, 4, 3, 2]],
    [leftBank, 'right', rightBank, [3, 4, 5, 6]],
  ] as const) {
    const move = simulateMove(river, from, dir)
    expect(move).toMatchObject({ accepted: true, sailing: true, state: to })
    expect(move.path.map((step) => step.x)).toEqual(columns)
    expect(move.path.map((step) => step.tile).join('')).toBe('~~~F')
    expect(move.path.some((step) => step.teleport)).toBe(false)
    expect(move.path.slice(0, -1).every((step) => step.bits === from.bits)).toBe(true)
  }
})

it('resumes from the Atlas, offers the crossing hint and replays a single command for the trip', () => {
  const save = debugSave(debug, new URLSearchParams('debug=86&board=raft-86'))
  expect(replayTrip(day, save.route)?.level).toBe(river)
  const path = solve(river)!
  const route = [...save.route, ...path.slice(0, 7)]
  const dock = replayTrip(day, route)!
  expect(dock.state).toEqual(rightBank)
  expect(lessonFor(river, dock.state)?.[0].title[0]).toBe('Tous à bord !')
  expect(solve(river, dock.state)![0]).toBe('left')
  const arrived = replayTrip(day, [...route, 'left'])!
  expect(arrived.state).toEqual(leftBank)
  expect(arrived.history.at(-1)).toEqual(rightBank)
  expect(replayTrip(day, [...save.route, ...path], undefined, true)?.finished).toBe(true)
})
