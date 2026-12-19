import { describe, expect, it } from 'vitest'
import type { Dir, Level } from '../../src/contracts'
import { trafficLight } from '../../src/contracts'
import {
  analyze,
  basinDepth,
  BITS,
  initial,
  pickupBit,
  simulateMove,
  solve,
  tidePhase,
  validate,
} from '../../src/core'

function board(...rows: string[]): Level {
  return { id: 1, title: ['Trajet', 'Journey'], rows, optimal: 1 }
}
const move = (level: Level, dir: Dir = 'right', start = initial(level)) => simulateMove(level, start, dir)

describe('village', () => {
  it('consumes a fragile stop once even when the first impact is adjacent', () => {
    const level = board('S!G')
    const state = initial(level)
    const impact = move(level)
    expect(impact).toMatchObject({ accepted: true, state: { x: 0, bits: BITS.broken }, path: [{ x: 0 }] })
    expect(move(level, 'right', impact.state).state.won).toBe(true)
    expect(solve(level)).toEqual(['right', 'right'])
    expect(initial(level)).toEqual(state)
    expect(move(board('S..!G')).state.x).toBe(2)
  })

  it('moves a single crate by one square, never through the edge, walls or unbroken barriers', () => {
    const level = board('S.X..G')
    const first = move(level)
    expect(first.state).toMatchObject({ crate: 3, x: 1 })
    expect(move(level, 'right', first.state).state).toMatchObject({ crate: 4, x: 2 })
    for (const layout of ['GSX', 'SX#G', 'SX!G']) expect(move(board(layout)).accepted).toBe(false)
    expect(move({ ...board('SX!G'), startBits: BITS.broken }).state.crate).toBe(2)
  })

  it('opens a door only while the crate is on the plate and records its use', () => {
    const level = board('SX=.', 'D###', 'G###')
    expect(move(level, 'down').accepted).toBe(false)
    const loaded = move(level).state
    expect(loaded).toMatchObject({ x: 0, crate: 2, bits: BITS.plate })
    expect(move(level, 'down', loaded).state.won).toBe(true)
    const unloaded = move(level, 'right', loaded).state
    expect(unloaded).toMatchObject({ x: 1, crate: 3, bits: 0 })
    expect(analyze(level)).toMatchObject({ route: ['right', 'down'], unused: [] })
  })

  it('rotates the turnstile on a crossing and rejects the wrong entry axis', () => {
    const level = board('.S.', '.|G', '...')
    const crossed = move(level, 'down')
    expect(crossed.state).toMatchObject({ bits: BITS.horizontal, y: 2 })
    expect(move(level, 'up', crossed.state).accepted).toBe(false)
    const side = { ...crossed.state, x: 0, y: 1 }
    expect(move(level, 'right', side).state).toMatchObject({ bits: 0, won: true })
    expect(move(board('S|G')).accepted).toBe(false)
  })

  it('uses the bakery side exit only for the first pickup, then resumes the original heading', () => {
    const level = board('Sk.#', 'E.KG')
    const slide = move(level)
    expect(slide.path.map((s) => s.tile).join('')).toBe('kE.KG')
    expect(slide.path[1]).toMatchObject({ x: 0, y: 1, teleport: true })
    expect(slide.state.won).toBe(true)
    expect(move(level, 'right', { ...initial(level), bits: pickupBit('k') }).state).toMatchObject({
      x: 2,
      y: 0,
    })
    validate(level)
  })
})

describe('forest', () => {
  it('reflects both ways, including after a tunnel and a second trunk', () => {
    expect(move(board('..G', 'S./')).state.won).toBe(true)
    expect(move(board('S.%', '..G')).state.won).toBe(true)
    const bent = board('So#.', 'o.%.', '..%G')
    expect(
      move(bent)
        .path.map((s) => s.tile)
        .join(''),
    ).toBe('oo.%%G')
    expect(move(board('S/G', '...')).state.x).toBe(1)
  })

  it('bounces twice, stopping early on snow or a second mushroom', () => {
    expect(move(board('S...hG')).state.x).toBe(2)
    expect(move(board('hShG')).state.x).toBe(0)
    const snow = board('*ShG')
    expect(move(snow)).toMatchObject({ state: { x: 0 }, stop: 'snow' })
    expect(move(board('ShG')).accepted).toBe(false)
  })

  it('holds the two-cell limit until the next accepted slide and measures through a turn', () => {
    const level = board('Sw%..', '#...G', '#....')
    const web = move(level)
    expect(web).toMatchObject({ state: { x: 1, bits: BITS.web }, stop: 'snow' })
    const blocked = move(level, 'up', web.state)
    expect(blocked.state).toEqual(web.state)
    const short = move(level, 'right', blocked.state)
    expect(short.state).toMatchObject({ x: 2, y: 1, bits: 0 })
    expect(move(level, 'right', short.state).state.won).toBe(true)
  })

  it('places the fox at the last origin and never tunnels through an occupied exit', () => {
    const level = board('S.fG', '....')
    const first = move(level).state
    expect(first).toMatchObject({ x: 1, fox: 0 })
    expect(move(level, 'left', first).accepted).toBe(false)
    expect(move(level, 'right', first).state).toMatchObject({ x: 3, fox: 1, won: true })
    expect(solve(level)).toEqual(['right', 'right'])
    const tunnel = board('So..', 'fo.G')
    expect(move(tunnel, 'right', { ...initial(tunnel), fox: 5 }).accepted).toBe(false)
  })
})

describe('river', () => {
  it('leaves the raft on its new bank, where the return crossing starts', () => {
    const level = board('SF##', '#F.G')
    const crossing = move(level)
    expect(crossing.state).toMatchObject({ x: 3, y: 1, bits: BITS.raft, won: true })
    expect(crossing.path[1].teleport).toBe(true)
    expect(move(level, 'right', { ...initial(level), bits: BITS.raft }).accepted).toBe(false)
    const back = move(level, 'left', { ...crossing.state, won: false, x: 2 })
    expect(back.state).toMatchObject({ x: 0, y: 0, bits: 0 })
    validate(level)
  })
  it('moves the floe downstream on departure, leaving ice behind it and stopping at the bank', () => {
    const level = board('SI.G', '....')
    const landing = move(level)
    expect(landing.state).toMatchObject({ x: 1, ice: 1 })
    expect(move(level, 'up', landing.state).state.ice).toBe(1)
    const exit = move(level, 'left', landing.state)
    expect(exit.state.ice).toBe(2)
    const next = move(level, 'right', exit.state)
    expect(next.path.map((s) => s.tile)).toEqual(['.', 'I'])
    expect(move(level, 'down', next.state).state.ice).toBe(2)
    expect(solve(level)).toEqual(['right', 'right'])
  })

  it('advances the tide every accepted move, preserving other flags and preventing unsafe stops', () => {
    const level = board('SzG', '...')
    const start = { ...initial(level), bits: BITS.raft }
    expect(tidePhase(move(level, 'down', start).state.bits)).toBe(1)
    const high = { ...start, bits: BITS.raft + 3 * BITS.tide }
    expect(move(level, 'right', high)).toMatchObject({ accepted: false, state: high, refusal: 'tideClosed' })
    expect(move(level, 'down', { ...high, bits: BITS.raft + 5 * BITS.tide }).state.bits).toBe(BITS.raft)
    const bank = board('Sz#G')
    expect(move(bank, 'right', { ...start, bits: 2 * BITS.tide }).accepted).toBe(false)
  })

  it('stops before the entire flooding strip only when a safe crossing is impossible', () => {
    const bank = board('S..zzz#G')
    const start = { ...initial(bank), bits: BITS.raft + 2 * BITS.tide }
    const partial = move(bank, 'right', start)
    expect(partial).toMatchObject({
      accepted: true,
      state: { x: 2, y: 0, bits: BITS.raft + 3 * BITS.tide },
      unsafeStop: { x: 3, y: 0 },
    })
    expect(partial.path.map((s) => s.x)).toEqual([1, 2])
    const adjacent = move(bank, 'right', { ...start, x: 2 })
    expect(adjacent).toMatchObject({
      accepted: false,
      path: [],
      refusal: 'tideRising',
      unsafeStop: partial.unsafeStop,
    })
    expect(adjacent.state.bits).toBe(start.bits)
    const across = move(board('S..zzz.G'), 'right', start)
    expect(across.state.won).toBe(true)
    expect(across.unsafeStop).toBeUndefined()
    expect(move(bank, 'right', { ...start, bits: BITS.tide }).state.x).toBe(5)
  })

  it('cycles the connected basins, including the remote starting depth', () => {
    const level = { ...board('SqVG'), startBits: BITS.water }
    expect(move(level).state.won).toBe(true)
    expect(basinDepth(move(level).state.bits)).toBe(2)
    expect(move(board('SqVG')).state.x).toBe(1)
    expect(move(board('SqQG')).state.x).toBe(1)
    expect(move({ ...board('SqQG'), startBits: 2 * BITS.water }).state).toMatchObject({ bits: 0, won: true })
  })
})

describe('city', () => {
  it('keeps the crossing clear and switches between the two routes', () => {
    expect([0, 2999, 3000, 3999, 4000, 5999, 6000].map(trafficLight)).toEqual([
      'green',
      'green',
      'flash',
      'flash',
      'red',
      'red',
      'green',
    ])
    expect(move(board('SL#G')).accepted).toBe(false)
    expect(move(board('SHG')).accepted).toBe(false)
    expect(move(board('SdJG')).state.x).toBe(1)
    const level = board('SJLdHG')
    expect(move(level).state).toMatchObject({ won: true, bits: BITS.diverted })
    validate(level)
  })

  it('lets the leader backstop the other twin and pads unequal paths for animation', () => {
    const level = board('S..T*G')
    const first = move(level)
    expect(first).toMatchObject({ state: { x: 3, twin: 4 }, stop: 'snow' })
    expect(first.path).toHaveLength(3)
    expect(first.twinPath?.map((s) => s.x)).toEqual([4, 4, 4])
    expect(move(level, 'right', first.state).state).toMatchObject({ x: 4, twin: -1, won: false })
    expect(solve(level)).toEqual(['right', 'right', 'right'])
    expect(analyze(level).optimal).toBe(3)
  })

  it('finishes together or in either order without moving the first arrival again', () => {
    const both = board('TS.G')
    const arrival = move(both)
    expect(arrival).toMatchObject({ stop: 'goal', state: { x: 3, twin: -1, won: true } })
    expect(move(both, 'left', arrival.state).accepted).toBe(false)
    for (const level of [board('S.G', 'T..'), board('T.G', 'S..')]) {
      const first = move(level)
      expect(first.state.won).toBe(false)
      expect(move(level, 'right', first.state).accepted).toBe(false)
      expect(move(level, 'up', first.state).state.won).toBe(true)
      expect(solve(level)).toEqual(['right', 'up'])
    }
  })

  it('only lets Mika trigger a visit, then keeps the shared pickup when only the partner moves', () => {
    const level = board('S.G', 'Tk.')
    const first = move(level)
    expect(first.state.bits).toBe(0)
    expect(first.state.won).toBe(false)
    const shared = board('SkG', 'T.#')
    const visited = move(shared)
    expect(visited.state).toMatchObject({ x: 2, y: 0, bits: pickupBit('k'), twin: 4, won: false })
    const returning = move(shared, 'up', visited.state)
    expect(returning.state).toMatchObject({ x: 2, y: 0, bits: pickupBit('k'), twin: 1 })
    expect(move(shared, 'right', returning.state).state.won).toBe(true)
    expect(solve(shared)).toEqual(['right', 'up', 'right'])
  })
})

// Independent oracle: move both skaters one cell per tick, simultaneously.
// Compare against the engine's front-first, whole-slide collision resolution.
it('checks every arrangement of two skaters, the school and two obstacles in a five-cell lane', () => {
  const cells = ['.', '*', '#', '1', '2', 'k']
  const directions = ['up', 'right', 'down', 'left'] as const
  let checks = 0
  for (let m = 0; m < 5; m++)
    for (let t = 0; t < 5; t++)
      for (let g = 0; g < 5; g++) {
        if (m === t || m === g || t === g) continue
        for (const a of cells)
          for (const b of cells) {
            if (a === 'k' && b === 'k') continue
            const extra = [a, b]
            const tiles = Array.from({ length: 5 }, (_, i) =>
              i === m ? 'S' : i === t ? 'T' : i === g ? 'G' : extra.shift()!,
            )
            for (const [index, dir] of directions.entries()) {
              const level = index % 2 ? board(tiles.join('')) : board(...tiles)
              const delta = index === 0 || index === 3 ? -1 : 1
              const pos = [m, t]
              const moving = [true, true]
              let collected = false
              while (moving.some(Boolean)) {
                const next = pos.map((at, actor) => {
                  const to = at + delta
                  const tile = tiles[to]
                  if (!moving[actor] || !tile || tile === '#') return at
                  if (Number(tile) && Number(tile) !== index + 1) return at
                  if (tile === 'G' && tiles.includes('k') && (actor === 1 || !collected)) return at
                  return to
                })
                if (next[0] === next[1] && next[0] !== g) {
                  // One is stationary, so the follower must stop immediately behind.
                  next.splice(0, 2, ...pos)
                }
                for (const i of [0, 1]) {
                  moving[i] = next[i] !== pos[i] && next[i] !== g && tiles[next[i]] !== '*'
                  pos[i] = next[i]
                }
                if (tiles[pos[0]] === 'k') collected = true
              }
              const { state, accepted } = move(level, dir)
              if (
                (index % 2 ? state.x : state.y) !== pos[0] ||
                state.twin !== (pos[1] === g ? -1 : pos[1]) ||
                state.won !== pos.every((i) => i === g) ||
                !!(state.bits & pickupBit('k')) !== collected ||
                accepted !== (pos[0] !== m || pos[1] !== t)
              )
                throw Error('Twin collision mismatch for ' + tiles.join('') + ' ' + dir)
              checks++
            }
          }
      }
  expect(checks).toBe(8400)
})

it('rejects malformed or unsupported combinations before play', () => {
  for (const layout of [
    'SGF',
    'SGFFF',
    'SG!!',
    'SGXX',
    'SGff',
    'SGII',
    'SGTT',
    'SG||',
    'SGE',
    'SG=D',
    'SGXD',
    'SGX=',
    'SGqQ',
    'SGV',
    'SGdHJ',
    'SGLHJ',
    'SGTL',
    'SGTtu',
  ]) {
    expect(() => validate(board(layout)), layout).toThrow()
  }
  for (const startBits of [-1, 0.5, 6 * BITS.tide, 3 * BITS.water, 2 * BITS.diverted]) {
    expect(() => validate({ ...board('SG'), startBits })).toThrow()
  }
})
