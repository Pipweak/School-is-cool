import { expect, test, vi } from 'vitest'
import { session, type Ports } from '../../src/app/session'
import { fresh, load, replayTrip, write, type Save } from '../../src/app/save'
import { levels } from '../../src/levels'
import { levels as previous } from '../../src/levels/classic'
import { BITS, initial, pickupBit, simulateMove, solve } from '../../src/core'
import { totalMoves, type Dir, type Level } from '../../src/contracts'

function play(id: number, run: Save = { ...fresh(), started: true, id, seen: [id], importedUnlock: id }) {
  let now = 0
  const ports: Ports = {
    now: () => now,
    render: vi.fn(),
    music: vi.fn(),
    sound: vi.fn(),
    fullscreen: vi.fn(),
    save: () => true,
    view: {
      show: vi.fn(),
      hint: vi.fn(),
      bump: vi.fn(),
      pause: vi.fn(),
      destroy: vi.fn(),
      victory: vi.fn(),
      slide: (move, _dir, step, done) => {
        move.path.forEach(step)
        done()
      },
    },
  }
  const game = session(levels, run, ports)
  const { dispatch, model } = game
  dispatch('continue')
  function advanceUntil(stop: (l: Level) => boolean) {
    for (let i = 0; i < 95 && !stop(model.level); i++) {
      expect(model.screen).toBe('play')
      dispatch(solve(model.level, model.state)![0])
    }
    expect(stop(model.level)).toBe(true)
  }
  return {
    ...game,
    advanceUntil,
    run,
    ports,
    clock: (ms: number) => {
      now = ms
      game.tick()
    },
  }
}

test.each([65, 174])('a visit on day %i can be reloaded and returns to the same outdoor stop', (id) => {
  const game = play(id)
  const day = levels[id - 1]
  game.advanceUntil((l) => !!l.room)
  const { model, run, dispatch } = game
  const outside = replayTrip(day, run.route)!.outside!
  expect(outside.level).toBe(day)
  expect(outside.state.bits & pickupBit('k')).toBeTruthy()
  const checkpoint = run.route.slice()
  dispatch(solve(model.level)![0])
  const resumed = play(id, structuredClone(run))
  expect(resumed.model.level).toBe(day.interior)
  expect(resumed.model.state).toEqual(model.state)
  resumed.dispatch('restart')
  expect(resumed.run.route).toEqual(checkpoint)
  solve(day.interior!)!.forEach(resumed.dispatch)
  expect(resumed.model.level).toBe(day)
  expect(resumed.model.state).toEqual(outside.state)
  expect(resumed.model.legMoves).toBe(0)
  resumed.dispatch('undo')
  expect(resumed.model.state).toEqual(outside.state)
})

test('all 32 errands require a second leg after pickup, including the side door', () => {
  const exits: string[] = []
  for (const day of levels)
    for (let l: Level | undefined = day; l; l = l.next) {
      const room = l.interior
      if (!room || room.room === 'school') continue
      let state = initial(room)
      const path = solve(room)!
      const first = path.findIndex((dir) => {
        const m = simulateMove(room, state, dir)
        state = m.state
        return m.stop === 'pickup'
      })
      expect(first).toBeGreaterThanOrEqual(0)
      expect(room.rows[state.y][state.x]).toBe('G')
      expect(state.bits & BITS.visit).toBeTruthy()
      expect(state.won).toBe(false)
      const back = solve(room, state)!
      expect(back).toEqual(path.slice(first + 1))
      expect(back.length).toBeGreaterThanOrEqual(2)
      for (const dir of back) state = simulateMove(room, state, dir).state
      expect(state.won).toBe(true)
      const exit = room.rows[state.y][state.x]
      expect(exit).toBe(day.id === 174 ? 'E' : 'S')
      exits.push(exit)
    }
  expect(exits).toHaveLength(32)
})

test.each([65, 174])('pickup and opened door survive reload and can be undone on day %i', (id) => {
  const game = play(id)
  game.advanceUntil((l) => !!l.room)
  const room = game.model.level
  for (const dir of solve(room)!) {
    game.dispatch(dir)
    if (game.model.state.bits & BITS.visit) break
  }
  expect(game.model.level).toBe(room)
  expect(game.model.screen).toBe('play')
  const resumed = play(id, structuredClone(game.run))
  expect(resumed.model.state).toEqual(game.model.state)
  const left = solve(room, resumed.model.state)!
  resumed.dispatch('hint')
  expect(resumed.model.hintDir).toBe(left[0])
  resumed.dispatch('undo')
  expect(resumed.model.state.bits & BITS.visit).toBe(0)
  resumed.dispatch(solve(room, resumed.model.state)![0])
  expect(resumed.model.state).toEqual(game.model.state)
  left.forEach(resumed.dispatch)
  expect(resumed.model.level).toBe(levels[id - 1])
})

test('undoing an interrupted entrance does not erase the previous glide', () => {
  const { dispatch, model, ports, run } = play(65)
  const route = solve(model.level)!
  let finish = () => {}
  for (const dir of route) {
    const next = simulateMove(model.level, model.state, dir)
    if (!(next.state.bits & pickupBit('k'))) {
      dispatch(dir)
      continue
    }
    ports.view.slide = (_move, _dir, _step, done) => {
      finish = done
    }
    const before = run.route.slice()
    const state = model.state
    dispatch(dir)
    dispatch('undo')
    finish()
    expect(model.state).toEqual(state)
    expect(run.route).toEqual(before)
    expect(model.level).toBe(levels[64])
    return
  }
  throw Error('No entrance')
})

test.each([166, 180])('the classroom is the last stop of day %i', (id) => {
  const game = play(id)
  game.advanceUntil((l) => !!l.room)
  const { model, run, dispatch } = game
  expect(model.level.room).toBe('school')
  const outside = replayTrip(model.journey, run.route)!.outside!
  expect(outside.state.won).toBe(true)
  const route = solve(model.level)!
  const completed = [...run.route, ...route]
  expect(replayTrip(model.journey, completed)).toBeUndefined()
  route.forEach(dispatch)
  expect(model.screen).toBe('result')
  expect(run.best[id]).toBe(totalMoves(model.journey))
  expect(run.route).toEqual([])
})

test.each([114, 146])('the departure action is kept across the bus on day %i', (id) => {
  const { model, run, dispatch } = play(id)
  const day = model.level
  const route = solve(day)!
  const departure = route.reduce((state, d) => simulateMove(day, state, d).state, initial(day))
  expect(departure.bits & pickupBit('c')).toBeTruthy()
  route.forEach(dispatch)
  expect(model.level).toBe(day.next)
  expect(play(id, structuredClone(run)).model.state).toEqual(model.state)
  if (id === 146) expect(model.state.bits & BITS.water).toBeTruthy()
  else expect(model.level.rows.join('')).toContain('K')
})

test('the route choice survives a restart of the second board only', () => {
  const { dispatch, model, run } = play(162)
  solve(model.level)!.forEach(dispatch)
  expect(model.screen).toBe('route')
  dispatch('toRiver')
  dispatch('restart')
  expect(model.level).toBe(model.journey.alternate)
  expect(play(162, structuredClone(run)).model.level).toBe(model.level)
  dispatch('restartTrip')
  expect(run.branch).toBeUndefined()
  solve(model.level)!.forEach(dispatch)
  dispatch('toForest')
  expect(model.level).toBe(model.journey.next)
})

test('red blocks the crossing without spending a move, green clears the warning', () => {
  const game = play(137)
  game.advanceUntil((l) => l.biome === 'city')
  const { model, dispatch, clock } = game
  for (const dir of solve(model.level)!) {
    const move = simulateMove(model.level, model.state, dir)
    if (!move.path.some((s) => s.tile === 'L')) {
      dispatch(dir)
      continue
    }
    const count = model.moves
    clock(4500)
    dispatch(dir)
    expect(model.warning).toBe('redLight')
    expect(model.moves).toBe(count)
    clock(6000)
    expect(model.warning).toBeUndefined()
    dispatch(dir)
    expect(model.moves).toBe(count + 1)
    return
  }
  throw Error('No crossing')
})

test('a dead end is blocked before committing to a move', () => {
  const { model, dispatch, run } = play(45)
  dispatch('up')
  const stop = model.state
  const trap = simulateMove(model.level, stop, 'left')
  expect(trap.accepted).toBe(true)
  expect(solve(model.level, trap.state)).toBeNull()
  dispatch('left')
  expect(model.warning).toBe('deadEnd')
  expect(run.route).toEqual(['up'])
  expect(model.state).toBe(stop)
  dispatch('hint')
  expect(model.warning).toBeUndefined()
  dispatch(model.hintDir!)
  expect(model.moves).toBe(2)
})

test('undo restores both children and the city has no traffic on twin days', () => {
  const game = play(169)
  game.advanceUntil((l) => l.biome === 'city')
  const { dispatch, model } = game
  const start = model.state
  const dir = solve(model.level)![0]
  dispatch(dir)
  dispatch('undo')
  expect(model.state).toEqual(start)
  for (const day of levels)
    for (let l: Level | undefined = day; l; l = l.next) {
      const tiles = l.rows.join('')
      if (tiles.includes('T')) expect(tiles).not.toMatch(/[LdHJ]/)
    }
})

test('old records stay with their boards and the unlocked frontier is preserved', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  try {
    const run = fresh()
    run.started = true
    run.id = 87
    run.route = [solve(previous[86])![0] as Dir]
    run.best = Object.fromEntries(previous.slice(0, 86).map((l) => [l.id, totalMoves(l)]))
    expect(write(run, previous)).toBe(true)
    const { save, corrupt } = load(levels)
    expect(corrupt).toBe(false)
    expect(save.id).toBe(87)
    expect(save.importedUnlock).toBe(87)
    expect(Object.keys(save.best)).toHaveLength(5)
    expect(Object.keys(save.retiredRecords!)).toHaveLength(81)
    expect(save.route).toEqual([])
    expect(write(save, levels)).toBe(true)
    expect(load(levels).save).toEqual(save)
  } finally {
    vi.unstubAllGlobals()
  }
})
