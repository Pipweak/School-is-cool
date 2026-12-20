import { expect, it, vi } from 'vitest'
import { lessonFor, lessonKey } from '../../src/app/lessons'
import { load, replayTrip, write } from '../../src/app/save'
import {
  BITS,
  analyze,
  initial,
  simulateMove,
  solve,
  tidePhase,
  tideWarnings,
  validate,
} from '../../src/core'
import { levels } from '../../src/levels'
import { review, stages } from '../../tools/adventure'
import { debugSave } from '../../tools/debug-game'

const rivers = levels.flatMap((day) => [...stages(day)]).filter((l) => l.biome === 'river')
const tides = rivers.filter((l) => l.rows.join('').includes('z'))

it('marks the unsafe landing on day 132 while leaving the way across the ice clear', () => {
  const river = tides.find((l) => l.id === 132)!
  const state = solve(river)!
    .slice(0, 5)
    .reduce((s, d) => simulateMove(river, s, d).state, initial(river))
  expect(tideWarnings(river, state)).toEqual([{ x: 4, y: 4, dir: 'right' }])
  const across = simulateMove(river, state, 'left')
  expect(across.path[0].tile).toBe('z')
  expect(across.accepted).toBe(true)
  expect(tideWarnings(river, across.state)).toEqual([])
})

it('marks the first unsafe tile in both blocked directions on the 3 × 3 bank', () => {
  const river = tides.find((l) => l.id === 167)!
  const state = { ...initial(river), x: 4, y: 7, bits: 2 * BITS.tide }
  expect(tideWarnings(river, state)).toEqual([
    { x: 4, y: 6, dir: 'up' },
    { x: 5, y: 7, dir: 'right' },
  ])
  expect(tideWarnings(river, { ...state, bits: BITS.tide })).toEqual([])
})

it('introduces the tide once and covers all tidal rivers including line B', () => {
  expect(tides.map((l) => l.id)).toEqual([
    122, 124, 125, 126, 128, 129, 131, 132, 134, 137, 139, 147, 151, 154, 156, 157, 160, 162, 165, 167, 169,
    172, 174, 176, 178,
  ])
  expect(rivers.filter((l) => l.tidalBank)).toEqual(tides)
  expect(tides.filter((l) => lessonFor(l)?.some((tip) => tip.target === 'z')).map((l) => l.id)).toEqual([122])
})

it('uses every bank length and depth from one to three tiles', () => {
  const sizes = new Set(tides.map(({ tidalBank: b }) => b!.height + 'x' + b!.width))
  expect([...sizes].sort()).toEqual(['1x1', '1x2', '1x3', '2x1', '2x2', '2x3', '3x1', '3x2', '3x3'])
})

it.each(tides)('tide $id starts high, affects the solution and leaves every stop recoverable', (river) => {
  validate(river)
  const day = levels[river.id - 1]
  const save = debugSave(levels, new URLSearchParams(`debug=${day.id}&board=tide-${day.id}`))
  const trip = replayTrip(day, save.route, save.branch)!
  expect(trip.level).toBe(river)
  expect(tidePhase(trip.state.bits)).toBe(3)
  const { stats, moves, removal } = review(river)
  expect(stats).toMatchObject({ optimal: river.optimal, optimalRoutes: 1, losing: 0, unused: [] })
  expect(removal.filter((item) => item.effect === 'none')).toEqual([])
  expect(removal.find((item) => item.tile === 'z')?.effect).toMatch(/^(required|distance|route)$/)
  let state = trip.state
  let crossesIce = false
  for (const dir of moves) {
    const move = simulateMove(river, state, dir)
    if (move.path.some((p) => p.tile === 'z')) {
      crossesIce = true
      expect(tidePhase(state.bits)).toBeLessThan(3)
    }
    state = move.state
    if (tidePhase(state.bits) >= 3) expect(river.rows[state.y][state.x]).not.toBe('z')
  }
  expect(crossesIce && state.won).toBe(true)
})

it('includes every river, including the alternative bus at 162', () => {
  expect(rivers).toHaveLength(71)
  expect(rivers).toContain(levels[161].alternate)
  expect(levels[161].next?.ferry).toBeUndefined()
})

it.each(rivers)('river $id requires a manual crossing and replays from the Atlas', (river) => {
  const day = levels[river.id - 1]
  const save = debugSave(levels, new URLSearchParams({ debug: String(day.id), board: river.key! }))
  expect(replayTrip(day, save.route, save.branch)?.level).toBe(river)
  const { route, optimal, optimalRoutes, unused } = analyze(river)
  expect([optimal, optimalRoutes, unused]).toEqual([river.optimal, 1, []])
  const { left, right, row } = river.ferry!
  const layout = river.rows.join('')
  const stops = [left, right]
  let state = initial(river)
  let crossings = 0
  for (const dir of route!) {
    const move = simulateMove(river, state, dir)
    expect(move.path.some((step) => step.teleport)).toBe(false)
    if (layout.includes('z')) expect(tidePhase(move.state.bits)).toBe((tidePhase(state.bits) + 1) % 6)
    if (move.sailing) {
      crossings++
      expect([state.x, move.state.x].sort((a, b) => a - b)).toEqual(stops)
      expect([state.y, move.state.y]).toEqual([row, row])
      expect(move.path.map((step) => step.tile).join('')).toBe('~'.repeat(right - left - 1) + 'F')
      expect(move.state.bits & BITS.raft).toBe(state.bits & BITS.raft ? 0 : BITS.raft)
      const back = simulateMove(river, move.state, dir === 'left' ? 'right' : 'left')
      expect(back.sailing).toBe(true)
      expect(back.state.x).toBe(state.x)
      if (river.id !== 86) expect(lessonFor(river, state)?.[0]?.target).not.toBe('F')
    }
    save.route.push(dir)
    state = move.state
    if (move.sailing) expect(replayTrip(day, save.route, save.branch)?.state).toEqual(state)
  }
  expect(crossings).toBe(1)
  expect(state.won).toBe(true)
})

it('keeps the introduction and boarding lesson separate across a reload', () => {
  const river = levels[85].next!
  const save = debugSave(levels, new URLSearchParams('debug=86&board=raft-86'))
  save.route.push(...solve(river)!.slice(0, 7))
  const dock = replayTrip(levels[85], save.route)!.state
  save.seen = [lessonKey(river), lessonKey(river, dock)]
  expect(save.seen[0]).not.toBe(save.seen[1])
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  try {
    expect(write(save, levels)).toBe(true)
    expect(load(levels).save.seen).toEqual(save.seen)
  } finally {
    vi.unstubAllGlobals()
  }
})

const sluices = rivers.filter((level) => level.sluice)
it('covers all nine sluice profiles and preserves the original river minima', () => {
  expect(sluices.map((l) => l.id)).toEqual([
    141, 143, 145, 146, 149, 153, 155, 158, 161, 164, 166, 168, 170, 173, 175, 177, 180,
  ])
  expect(sluices.map((l) => l.optimal)).toEqual([
    15, 15, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 18, 18, 18,
  ])
  expect(new Set(sluices.map((l) => 10 * l.sluice!.leftHeight + l.sluice!.rightHeight)).size).toBe(9)
})
it.each(sluices)('sluice $id requires a transfer, crosses both arms and restores the new state', (level) => {
  validate(level)
  const { stats, removal, moves } = review(level)
  expect(stats).toMatchObject({ optimal: level.optimal, optimalRoutes: 1, losing: 0, unused: [], cycles: 0 })
  expect(removal.find((t) => t.tile === 'Q')?.effect).toBe('required')
  expect(removal.some((t) => t.effect === 'none')).toBe(false)
  const save = debugSave(
    levels,
    new URLSearchParams({ debug: String(level.id), board: 'sluice-' + level.id }),
  )
  const day = levels[level.id - 1]
  expect(replayTrip(day, save.route, save.branch)?.level).toBe(level)
  let state = initial(level)
  const arms = new Set<string>()
  for (const dir of moves) {
    const move = simulateMove(level, state, dir)
    for (const step of move.path) {
      if (step.tile === 'q') {
        expect(step).toBe(move.path.at(-1))
        expect(state.bits ^ move.state.bits).toBe(BITS.water)
        expect(replayTrip(day, [...save.route, dir], save.branch)?.state).toEqual(move.state)
      }
      if ('QV'.includes(step.tile)) {
        expect(step.tile).toBe(state.bits & BITS.water ? 'V' : 'Q')
        arms.add(step.tile)
      }
    }
    save.route.push(dir)
    state = move.state
  }
  expect(arms.size).toBe(2)
  expect(state.won).toBe(true)
})

it('sluice 146 reverses only when Mika returns to the wheel', () => {
  const level = levels[145].next!
  const start = { ...initial(level), x: 8, y: 2 }
  const first = simulateMove(level, start, 'left')
  expect(first.path.map((p) => p.tile)).toEqual(['.', 'q'])
  expect(first.state.bits & BITS.water).toBe(0)
  expect(simulateMove(level, first.state, 'down').accepted).toBe(false)
  const left = simulateMove(level, first.state, 'left').state
  expect(simulateMove(level, left, 'down').path[0].tile).toBe('Q')
  const back = simulateMove(level, left, 'right').state
  expect(back.bits & BITS.water).toBeTruthy()
  expect(simulateMove(level, { ...back, x: 5 }, 'down').accepted).toBe(false)
  expect(simulateMove(level, { ...back, x: 8 }, 'down').path[0].tile).toBe('V')
})
