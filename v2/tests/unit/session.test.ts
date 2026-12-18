import { test, expect, vi } from 'vitest'
import { session, type Ports } from '../../src/app/session'
import { fresh } from '../../src/app/save'
import { lessons } from '../../src/app/classicLessons'
import { levels } from '../../src/levels/classic'
import { bells, totalMoves, type SceneView } from '../../src/contracts'
import { solve } from '../../src/core'

function harness(corrupt = false, firstVisit = false) {
  let finish = () => {}
  const view: SceneView = {
    show: vi.fn(),
    hint: vi.fn(),
    pause: vi.fn(),
    destroy: vi.fn(),
    victory: vi.fn(),
    bump: vi.fn(),
    slide: (move, _dir, step, done) => {
      finish = () => {
        move.path.forEach(step)
        done()
      }
    },
  }
  const ports: Ports = {
    view,
    render: vi.fn(),
    music: vi.fn(),
    sound: vi.fn(),
    save: vi.fn(() => true),
    fullscreen: vi.fn(),
    now: () => 25,
  }
  const run = fresh()
  if (!firstVisit) run.seen = Object.keys(lessons).map(Number)
  const game = session(levels, run, ports, corrupt)
  return { ...game, ports, run, finish: () => finish() }
}
test('complete all chapters using hints, win once, reload after the finale', () => {
  const { dispatch: d, model: m, finish, run, ports } = harness()
  d('start')
  for (const l of levels) {
    expect(m.level.id).toBe(l.id)
    for (const direction of [...solve(l)!, ...(l.next ? solve(l.next)! : [])]) {
      d('hint')
      expect(m.hintDir).toBe(direction)
      d(direction)
      d('hint')
      finish()
    }
    expect(m.screen).toBe('result')
    expect(run.best[l.id]).toEqual(totalMoves(l))
    expect(run.route).toEqual([])
    d('next')
  }
  expect(ports.view.victory).toHaveBeenCalledTimes(levels.length)
  expect(m.screen).toBe('ending')
  d('home')
  d('continue')
  expect(m.screen).toBe('map')
  d({ level: 1 })
  d('right')
  finish()
  d('up')
  finish()
  expect(run.best[1]).toBe(2)
  expect(m.unlocked).toBe(levels.length)
})
test('the bus saves a checkpoint, freezes time and ignores input until arrival', () => {
  const { ports, finish } = harness()
  const journey = levels.find((l) => l.next)!
  const run = { ...fresh(), started: true, id: journey.id, importedUnlock: journey.id, seen: [journey.id] }
  run.settings.reduced = false
  let now = 0
  let ready!: () => void
  ports.now = () => now
  ports.view.transfer = (_level, _state, _settings, done) => {
    ready = done
  }
  const { dispatch, tick, model } = session(levels, run, ports)
  dispatch('continue')
  const first = solve(journey)!
  const step = solve(journey.next!)![0]
  for (const dir of first) {
    now += 100
    dispatch(dir)
    finish()
  }
  expect(model).toMatchObject({ transferring: true, legMoves: 0, level: journey.next, unlocked: journey.id })
  expect(run.route).toEqual(first)
  expect(run.best).toEqual({})
  now += 2500
  tick()
  for (const command of [step, 'undo', 'restart', 'hint'] as const) dispatch(command)
  expect(model).toMatchObject({ elapsed: first.length * 100, moves: first.length, hint: 0 })
  ready()
  dispatch('undo')
  expect(run.route).toEqual(first)
  now += 500
  dispatch(step)
  finish()
  dispatch('restart')
  expect(model).toMatchObject({ elapsed: first.length * 100 + 500, legMoves: 0, level: journey.next })
  expect(run.route).toEqual(first)
  dispatch('pause')
  dispatch('restartTrip')
  expect(model).toMatchObject({ level: journey, moves: 0, elapsed: 0 })
})
test('reject locked levels and wall collisions, cancel stale slide and buffered commands', () => {
  const { dispatch: d, model: m, finish, ports } = harness()
  d('map')
  d({ level: 3 })
  expect(m.screen).toBe('map')
  d({ level: 1 })
  d('left')
  expect(ports.view.bump).toHaveBeenCalled()
  expect(m.moves).toBe(0)
  d('up')
  d('right')
  d('restart')
  finish()
  expect(m.moves).toBe(0)
  d('right')
  d('down')
  d('pause')
  d('settings')
  d({ settings: { lang: 'fr' } })
  expect(ports.save).toHaveBeenLastCalledWith(expect.objectContaining({ route: ['right'] }))
  d('back')
  d('back')
  d('undo')
  finish()
  expect(m.state.won).toBe(false)
  expect(m.screen).toBe('play')
  d('undo')
  d('right')
  finish()
  d('up')
  d('left')
  finish()
  expect(m.screen).toBe('result')
  expect(m.moves).toBe(2)
})
test('buffer last valid move, pause clears buffer, restore in-progress history', () => {
  const { dispatch: d, model: m, run, finish } = harness()
  d('start')
  d('right')
  d('up')
  d('back')
  d('pause')
  finish()
  expect(m.moves).toBe(1)
  d('pause')
  d('home')
  d('continue')
  expect(m.moves).toBe(1)
  d('undo')
  expect(run.route).toEqual([])
  d('right')
  d('left')
  d('up')
  d('right')
  finish()
  finish()
  expect(m.screen).toBe('result')
})
test('imported levels remain playable without old records until the player explicitly resets progress', () => {
  const { ports, finish } = harness()
  const best = Object.fromEntries(levels.slice(0, 9).map((l) => [l.id, 10]))
  const snow = Number(Object.keys(lessons)[1])
  const run = {
    ...fresh(),
    id: 1,
    started: true,
    importedUnlock: snow,
    legacyRecords: { best, times: {} },
    retiredRecords: { 'classic-4': { moves: 4 } },
  }
  const game = session(levels, run, ports)
  expect(game.model.unlocked).toBe(snow)
  game.dispatch('map')
  game.dispatch({ level: snow })
  expect(game.model.screen).toBe('tutorial')
  game.dispatch('back')
  for (const dir of solve(levels[snow - 1])!) {
    game.dispatch(dir)
    finish()
  }
  const reloaded = session(levels, run, ports)
  expect(reloaded.model.unlocked).toBe(snow + 1)
  reloaded.dispatch('reset')
  reloaded.dispatch('confirmReset')
  expect(session(levels, run, ports).model.unlocked).toBe(1)
  expect(run).not.toHaveProperty('importedUnlock')
  expect(run).not.toHaveProperty('retiredRecords')
  expect(run).not.toHaveProperty('legacyRecords')
})
test('preferences, recovery and progress reset are separate', () => {
  const { dispatch: d, model: m, ports } = harness(true)
  d('recover')
  d('fullscreen')
  expect(ports.fullscreen).toHaveBeenCalledOnce()
  d('credits')
  d('back')
  d('start')
  d('right')
  d('pause')
  d('settings')
  d('defaults')
  d({ settings: { mute: true } })
  d('reset')
  d('confirmReset')
  expect(m.screen).toBe('home')
  expect(m.started).toBe(false)
  expect(m.settings.mute).toBe(true)
  d('discard')
  expect(m.settings.mute).toBe(false)
})
test('leave from pause on the winning slide, then resume, undo and finish', () => {
  const { dispatch: d, model: m, run, finish } = harness()
  d('start')
  d('right')
  finish()
  d('up')
  d('pause')
  d('home')
  d('continue')
  finish()
  expect(m.moves).toBe(1)
  expect(m.state.won).toBe(false)
  expect(run.route).toEqual(['right'])
  d('up')
  d('undo')
  expect(run.route).toEqual(['right'])
  d('up')
  finish()
  expect(m.screen).toBe('result')
})
test('class starts once per attempt, with no penalty or time charged for pausing', () => {
  const { dispatch: d, ports, tick, run, model, finish } = harness()
  let now = 0
  ports.now = () => now
  const rings = () => vi.mocked(ports.sound).mock.calls.filter(([name]) => name === 'school').length
  d('start')
  now = 29000
  d('pause')
  now += 80000
  tick()
  expect(model.elapsed).toBe(29000)
  expect(rings()).toBe(0)
  d('home')
  d('continue')
  now += 1000
  tick()
  expect(rings()).toBe(1)
  expect(model.screen).toBe('play')
  expect(model.moves).toBe(0)
  d('pause')
  const resumed = session(levels, structuredClone(run), ports)
  resumed.dispatch('continue')
  now += 1500
  resumed.tick()
  expect(resumed.model.elapsed).toBe(31500)
  expect(rings()).toBe(1)
  resumed.dispatch('right')
  finish()
  resumed.dispatch('up')
  finish()
  expect(resumed.model.screen).toBe('result')
  expect(resumed.model.times[1]).toBe(31500)
  expect(resumed.model.best[1]).toBe(2)
  resumed.dispatch('restart')
  expect(resumed.model.elapsed).toBe(0)
  now += 1200
  resumed.dispatch('right')
  finish()
  resumed.dispatch('up')
  finish()
  expect(resumed.model.times[1]).toBe(1200)
  expect(resumed.model.faster).toBe(true)
  resumed.dispatch('restart')
  now += 35000
  resumed.tick()
  expect(rings()).toBe(2)
})
test('first visit freezes time and direction input, persists completion and supports reactivation', () => {
  const { dispatch: d, model, ports, run, tick } = harness(false, true)
  let now = 0
  ports.now = () => now
  d('start')
  for (let i = 0; i < 3; i++) {
    expect(model.screen).toBe('tutorial')
    expect(model.lesson).toBe(i)
    now += 35000
    tick()
    d('right')
    expect(model.moves).toBe(0)
    d('advance')
  }
  expect(model.screen).toBe('play')
  expect(run.seen).toEqual([1])
  now += 600
  tick()
  expect(model.elapsed).toBe(600)
  expect(ports.sound).not.toHaveBeenCalledWith('school')
  d('restart')
  expect(model.screen).toBe('play')
  d('pause')
  d('settings')
  d('resetLessons')
  d('back')
  d('restart')
  expect(model.screen).toBe('tutorial')
  d('back')
  expect(model.screen).toBe('play')
})
test('award thresholds', () => {
  expect([5, 6, 7, 8].map((m) => bells(m, 5))).toEqual([3, 2, 2, 1])
})
