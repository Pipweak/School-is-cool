import { describe, expect, it } from 'vitest'
import { analyze, initial, simulateMove, solve, validate } from '../../src/core'
import type { Dir, Level, State } from '../../src/contracts'

function board(...rows: string[]): Level {
  return { id: 1, title: ['Test', 'Test'], optimal: 1, rows }
}

describe('one command, one slide', () => {
  const lake = board('G....', '.....', '..S..', '.....', '.....')
  const start = Object.freeze(initial(lake))
  it.each<[Dir, number, number]>([
    ['up', 2, 0],
    ['right', 4, 2],
    ['down', 2, 4],
    ['left', 0, 2],
  ])('stops at the %s edge', (dir, x, y) => {
    const move = simulateMove(lake, start, dir)
    expect(move.state).toEqual({ x, y, bits: 0, won: false })
    expect(move.stop).toBe('wall')
    expect(move.path).toHaveLength(2)
    expect(simulateMove(lake, move.state, dir)).toEqual({
      accepted: false,
      path: [],
      stop: 'blocked',
      state: move.state,
    })
  })

  it('stops before obstacles and rejects blocked starts and empty round trips', () => {
    const level = board('#S..<.G', '..#....')
    const s = initial(level)
    expect(simulateMove(level, s, 'left').accepted).toBe(false)
    expect(simulateMove(level, s, 'right')).toEqual({
      accepted: false,
      path: [],
      stop: 'blocked',
      state: s,
    })
    const line = board('S.#G')
    expect(simulateMove(line, initial(line), 'right').path).toEqual([{ x: 1, y: 0, tile: '.', bits: 0 }])
  })

  it('stops at snow and the first crossing of a goal, ignoring buffered input after winning', () => {
    const level = board('S.*..G..')
    const snow = simulateMove(level, initial(level), 'right')
    expect(snow.stop).toBe('snow')
    expect(snow.state.x).toBe(2)
    expect(solve(level, snow.state)).toEqual(['right'])
    const won = simulateMove(level, snow.state, 'right')
    expect(won).toMatchObject({ stop: 'goal', state: { x: 5, won: true } })
    expect(simulateMove(level, won.state, 'left').accepted).toBe(false)
    expect(solve(level, won.state)).toEqual([])
  })

  it('turns in the wind without a second command, and reports every crossed tile', () => {
    const level = board('S.v', '...', 'G.<')
    const move = simulateMove(level, initial(level), 'right')
    expect(move.path.map(({ tile }) => tile).join('')).toBe('.v.<.G')
    expect(solve(level)).toEqual(['right'])
  })

  it('applies both gates in traversal order, before checking the next step', () => {
    const level = board('S.aAbB.G.')
    const move = simulateMove(level, initial(level), 'right')
    expect(move.path.map((s) => s.bits)).toEqual([0, 1, 1, 3, 3, 3, 3])
    expect(move.state).toEqual({ x: 7, y: 0, bits: 3, won: true })
    const closed = board('S.aA.aA.bBG')
    const first = simulateMove(closed, initial(closed), 'right')
    expect(first.state).toEqual({ x: 5, y: 0, bits: 0, won: false })
    expect(first.stop).toBe('wall')
  })

  it('toggles a plate once even on a return trip, and stores gate bits in the solver key', () => {
    const level = board('S.a<', 'A###', 'G###')
    const start = initial(level)
    const move = simulateMove(level, start, 'right')
    expect(move.path.map((s) => s.bits)).toEqual([0, 1, 1, 1, 1, 1])
    expect(move.accepted).toBe(true)
    expect(move.state).toEqual({ ...start, bits: 1 })
    expect(simulateMove(level, move.state, 'right').state).toEqual(start)
    expect(solve(level)).toEqual(['right', 'down'])
    expect(solve(level, move.state)).toEqual(['down'])
  })

  it('revisits a wind arrow safely after a switch closes the gate ahead', () => {
    const level = board('S>A.vG', '.^a.<.')
    const open: State = { ...initial(level), bits: 1 }
    const move = simulateMove(level, open, 'right')
    expect(move.stop).toBe('wall')
    expect(move.state).toEqual({ x: 1, y: 0, bits: 0, won: false })
    expect(move.path.map((p) => p.tile).join('')).toBe('>A.v<.a^>')
  })

  it('rejects reachable wind loops even if another move is a win', () => {
    const loop = board('G.S>v', '...^<')
    const start = initial(loop)
    expect(simulateMove(loop, start, 'right')).toEqual({
      accepted: false,
      path: [],
      stop: 'cycle',
      state: start,
    })
    expect(solve(loop)).toEqual(['left'])
    expect(analyze(loop).cycles).toBeGreaterThan(0)
    expect(() => validate(loop)).toThrow(/cycle/)
    const isolated = board('SG#>v', '..#^<')
    expect(analyze(isolated).unused).toHaveLength(4)
    expect(() => validate(isolated)).not.toThrow()
  })
})

describe('authoring and validation', () => {
  it('counts tied optimal solutions and produces stable branch statistics', () => {
    const level = board('S..', '...', '..G')
    expect(analyze(level)).toEqual({
      optimal: 2,
      route: ['right', 'down'],
      optimalRoutes: 2,
      reachable: 4,
      losing: 0,
      branches: 2,
      maxBranches: 2,
      cycles: 0,
      unused: [],
    })
  })

  it('distinguishes solvability at spawn from being trapped after a turn', () => {
    const level = board('....', 'S.G.', '....')
    expect(analyze(level)).toMatchObject({ optimal: 1, reachable: 6, losing: 4 })
    expect(solve(level, simulateMove(level, initial(level), 'down').state)).toBeNull()
    expect(analyze(board('S#G'))).toMatchObject({ optimal: null, optimalRoutes: 0, losing: 1 })
  })

  it('fails closed on invalid boards or stale metadata', () => {
    const good = board('SG')
    expect(() => initial(board('G'))).toThrow(/start/)
    for (const level of [
      { ...good, id: 0 },
      { ...good, title: [' ', 'en'] as [string, string] },
      { ...good, cue: ['', ''] as [string, string] },
      board(),
      board(''),
      board('SxG'),
      board('S', '..G'),
      board('S.GS'),
      board('SGG'),
      board('G.'),
      board('S.'),
      board('SaG'),
      board('SAG'),
      board('SbG'),
      board('SBG'),
    ])
      expect(() => validate(level)).toThrow()
    expect(() => validate(board('S#G'))).toThrow(/Unsolvable/)
    expect(() => validate(board('S*G'))).toThrow(/optimal count 2/)
    expect(() => validate({ ...good, cue: ['Jouer', 'Play'] })).not.toThrow()
  })

  it('explicitly reports oversized state spaces instead of returning a partial answer', () => {
    const field = '*'.repeat(130)
    const huge = board('SG' + field.slice(2), ...Array<string>(129).fill(field))
    expect(() => analyze(huge)).toThrow(/budget/)
  })
})
