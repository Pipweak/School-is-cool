import { describe, expect, it } from 'vitest'
import type { Dir, Level } from '../../src/contracts'
import {
  analyze,
  carAt,
  greenLight,
  initial,
  pickupBit,
  requiredItems,
  simulateMove,
  solve,
  switchBit,
  validate,
} from '../../src/core'

function board(...rows: string[]): Level {
  return { id: 77, title: ['En route', 'On the way'], optimal: 1, rows }
}

function first(level: Level, dir: Dir = 'right') {
  return simulateMove(level, initial(level), dir)
}

describe('forest shortcuts and river crossings', () => {
  it('crosses either tunnel mouth and continues along the incoming heading', () => {
    const level = board('So.#', '#.oG')
    const move = first(level)
    expect(move.path).toEqual([
      { x: 1, y: 0, bits: 0, tile: 'o' },
      { x: 2, y: 1, bits: 0, tile: 'o', teleport: true },
      { x: 3, y: 1, bits: 0, tile: 'G' },
    ])
    expect(first(board('Go.#', '#.oS'), 'left').state.won).toBe(true)
    expect(() => validate(level)).not.toThrow()
  })

  it('continues into a gust and stops on snow in a single slide', () => {
    const move = first(board('So..', '#ov.', '..*G'))
    expect(move.path.map((step) => step.tile).join('')).toBe('oov*')
    expect(move.stop).toBe('snow')
  })

  it('rejects an endless trip around two mouths even with no wind', () => {
    const loop = board('oSoG')
    expect(first(loop)).toMatchObject({ accepted: false, stop: 'cycle', path: [] })
    expect(analyze(loop).cycles).toBe(2)
    expect(() => validate(loop)).toThrow(/cycle/)
  })

  it('blocks open water and raises or lowers linked spans at each plate', () => {
    const level = board('SpPPpPG')
    expect(switchBit('P')).toBe(switchBit('p'))
    expect(first(level).path.map((s) => s.bits)).toEqual([4, 4, 4, 0])
    expect(first(board('S~G')).accepted).toBe(false)
    expect(first(board('SpPPG')).state.won).toBe(true)
    const back = board('Sp<', 'P##', 'G##')
    expect(solve(back)).toEqual(['right', 'down'])
  })

  it('requires alignment to enter and leave the rotating bridge', () => {
    const horizontal = board('SRG', '.r.')
    expect(first(horizontal).state.won).toBe(true)
    const rotate = board('Sr', '#R', '#G')
    expect(solve(rotate)).toEqual(['right', 'down'])
    expect(first(rotate).state.bits).toBe(switchBit('R'))
    const closed = board('S', 'R', 'G')
    expect(first(closed, 'down').accepted).toBe(false)
    const stop = board('SR#', 'rG.')
    const onBridge = first(stop)
    expect(simulateMove(stop, onBridge.state, 'down').accepted).toBe(false)
  })
})

describe('errands', () => {
  it('marks each item at the instant it is crossed and unlocks the goal on the same slide', () => {
    const level = board('SmckG')
    const move = first(level)
    expect(requiredItems(level)).toBe(112)
    expect(move.path.map((step) => step.bits)).toEqual([64, 80, 112, 112])
    expect(move.state.won).toBe(true)
    expect(pickupBit('m')).toBe(64)
    expect(pickupBit('.')).toBe(0)
    expect(switchBit('.')).toBe(0)
  })

  it('keeps the destination closed until the required order is respected, skipping absent items', () => {
    const level = { ...board('SmkG'), ordered: true }
    expect(first(level).state).toEqual({ x: 2, y: 0, bits: 32, won: false })
    expect(solve(level)).toEqual(['right', 'left', 'right'])
    expect(solve(level, first(level).state)).toEqual(['left', 'right'])
    expect(first({ ...board('SckmG'), ordered: true }).state.won).toBe(true)
  })
})

describe('turn-based city traffic', () => {
  it('switches complementary lights only after accepted moves, including a snow stop', () => {
    const level = board('St*uG')
    const snow = first(level)
    expect(snow.path.map((s) => s.bits)).toEqual([0, 0])
    expect(snow.state.bits).toBe(128)
    expect(greenLight('t', 0)).toBe(true)
    expect(greenLight('u', 128)).toBe(true)
    expect(simulateMove(level, snow.state, 'left')).toMatchObject({ accepted: false, state: snow.state })
    expect(simulateMove(level, snow.state, 'right').state).toMatchObject({ won: true, bits: 0 })
    expect(first(board('SuG')).accepted).toBe(false)
    expect(first(board('S.<tG')).accepted).toBe(false)
  })

  it('can revisit the same stop in a different traffic phase to get through a red light', () => {
    const level = board('.4SuG', '..^##')
    expect(solve(level)).toEqual(['left', 'down', 'right', 'right'])
  })

  it('accounts for both the current and next position of every car', () => {
    const level = board('.S.', 'C..', '#G.')
    expect(carAt(level, 0, 1, 0)).toBe(true)
    expect(carAt(level, 1, 1, 128)).toBe(true)
    expect(first(level, 'down').state.won).toBe(true)
    expect(first(board('SC.G')).accepted).toBe(false)
    const blocked = board('C.SG')
    expect(first(blocked, 'left')).toEqual({
      accepted: false,
      state: initial(blocked),
      path: [],
      stop: 'blocked',
    })
    expect(simulateMove(level, { x: 0, y: 0, bits: 128, won: false }, 'down').accepted).toBe(false)
  })

  it.each<[Dir, string[]]>([
    ['up', ['G', '1', 'S']],
    ['right', ['S2G']],
    ['down', ['S', '3', 'G']],
    ['left', ['G4S']],
  ])('allows only the marked entry direction %s, even in a gust', (dir, rows) => {
    expect(first(board(...rows), dir).state.won).toBe(true)
    expect(
      first(board(...rows.map((row) => row.replace(/[1234]/, dir === 'up' ? '2' : '1'))), dir).accepted,
    ).toBe(false)
    expect(first(board('Sv', '#3', '#G')).state.won).toBe(true)
  })
})

it('rejects dangling tunnel mouths, bridge controls, duplicate errands and blocked car lanes', () => {
  for (const layout of ['SoG', 'SoooG', 'SpG', 'SPG', 'SrG', 'SRG', 'SkkG', 'SCG', 'SGC']) {
    expect(() => validate(board(layout))).toThrow()
  }
})
