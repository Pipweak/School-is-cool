import { expect, it, vi } from 'vitest'
import { lessonFor, lessonKey } from '../../src/app/lessons'
import { load, replayTrip, write } from '../../src/app/save'
import { BITS, analyze, initial, simulateMove, solve, tidePhase } from '../../src/core'
import { levels } from '../../src/levels'
import { stages } from '../../tools/adventure'
import { debugSave } from '../../tools/debug-game'

const rivers = levels.flatMap((day) => [...stages(day)]).filter((l) => l.biome === 'river')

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
