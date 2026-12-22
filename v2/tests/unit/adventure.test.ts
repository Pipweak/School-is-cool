import { review } from '../../tools/adventure'
import { debugSave } from '../../tools/debug-game'
import { expect, test, vi } from 'vitest'
import { session, type Ports } from '../../src/app/session'
import { fresh, load, replayTrip, write, type Save } from '../../src/app/save'
import { levels, stages } from '../../src/levels'
import { atRaft, lessonFor, lessonKey } from '../../src/app/lessons'
import { levels as previous } from '../../src/levels/classic'
import { BITS, initial, pickupBit, simulateMove, solve, tidePhase } from '../../src/core'
import { totalMoves, type Dir, type Level } from '../../src/contracts'

function play(
  id: number,
  run: Save = { ...fresh(), started: true, id, seen: [id], importedUnlock: id },
  campaign = levels,
) {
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
  const game = session(campaign, run, ports)
  const { dispatch, model } = game
  dispatch('continue')
  function optimalSlide() {
    if (model.roadMs !== undefined && model.roadMs % 6000 >= 4000) {
      now += 6000 - (model.roadMs % 6000)
      game.tick()
    }
    dispatch(solve(model.level, model.state)![0])
  }
  function advanceUntil(stop: (l: Level) => boolean) {
    for (let i = 0; i < 95 && !stop(model.level); i++) {
      expect(model.screen).toBe('play')
      optimalSlide()
    }
    expect(stop(model.level)).toBe(true)
  }
  return {
    ...game,
    advanceUntil,
    optimalSlide,
    run,
    ports,
    clock: (ms: number) => {
      now = ms
      game.tick()
    },
  }
}

test('no morning doubles the preceding minimum while adding at least fifteen slides', () => {
  const minima = levels.map(totalMoves)
  const spikes = minima.flatMap((moves, i) =>
    i && moves >= 2 * minima[i - 1] && moves - minima[i - 1] >= 15 ? [i + 1] : [],
  )
  expect(spikes).toEqual([])
})

const redesignedDays = [
  45, 57, 61, 69, 77, 90, 100, 118, 119, 121, 124, 126, 130, 138, 139, 142, 145, 147, 148, 152, 155, 160, 161,
  163, 165, 166, 168, 171, 173, 175, 177, 179,
]
const sluiceDays = levels.filter((day) => [...stages(day)].some((level) => level.sluice)).map((day) => day.id)
const roadDays = levels
  .filter((day) => [...stages(day)].some((l) => l.road !== undefined))
  .map((day) => day.id)
test.each([...new Set([22, 98, 99, 108, 109, 115, 116, 178, ...redesignedDays, ...sluiceDays, ...roadDays])])(
  'rebalanced day %i can still earn all three bells',
  (id) => {
    const { model, optimalSlide, run } = play(id)
    const minimum = totalMoves(model.journey)
    for (let i = 0; i < minimum; i++) {
      expect(model.screen).toBe('play')
      optimalSlide()
    }
    expect(model.screen).toBe('result')
    expect(run.best[id]).toBe(minimum)
  },
)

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
  expect(resumed.model.level).toBe(day.interiors!.k)
  expect(resumed.model.state).toEqual(model.state)
  resumed.dispatch('restart')
  expect(resumed.run.route).toEqual(checkpoint)
  solve(day.interiors!.k)!.forEach(resumed.dispatch)
  expect(resumed.model.level).toBe(day)
  expect(resumed.model.state).toEqual(outside.state)
  expect(resumed.model.legMoves).toBe(0)
  resumed.dispatch('undo')
  expect(resumed.model.state).toEqual(outside.state)
})

test.each([
  [71, 'left left down right', 'right', '.h..'],
  [102, 'up up up', 'up', '../.oo'],
] as const)('day %i plays a round trip without adding a turn or an undo entry', (id, prefix, dir, tiles) => {
  const game = play(id)
  game.advanceUntil((l) => l.biome === 'forest')
  const { model, dispatch, ports, run } = game
  for (const command of prefix.split(' ')) dispatch(command as Dir)
  const before = structuredClone(run)
  const state = model.state
  const count = model.moves
  let finish = () => {}
  ports.view.slide = (move, _dir, step, done) => {
    expect(move.accepted).toBe(false)
    expect(move.path.map((s) => s.tile).join('')).toBe(tiles)
    move.path.forEach(step)
    finish = done
  }
  dispatch(dir)
  expect(model.busy).toBe(true)
  finish()
  expect(model.busy).toBe(false)
  expect(ports.view.bump).not.toHaveBeenCalled()
  expect(model.state).toEqual(state)
  expect(model.moves).toBe(count)
  expect(run).toEqual(before)
  dispatch('undo')
  expect(run.route).toEqual(before.route.slice(0, -1))
})

test.each([65, 98, 140, 150, 159, 174, 176])(
  'day %i stops at the door and resumes after reloading indoors',
  (id) => {
    const game = play(id)
    game.advanceUntil((l) => !!l.interiors)
    const { model, dispatch, ports } = game
    const street = model.level
    if (street.road !== undefined) game.clock(2000)
    for (const dir of solve(street)!) {
      const full = simulateMove(street, model.state, dir)
      const door = full.path.findIndex((s) => s.tile === 'k')
      if (door < 0) {
        dispatch(dir)
        continue
      }
      const path = full.path.slice(0, door + 1)
      dispatch('hint')
      expect(ports.view.hint).toHaveBeenCalledWith(1, dir, expect.objectContaining({ path }))
      const slide = vi.spyOn(ports.view, 'slide')
      dispatch(dir)
      expect(slide.mock.calls[0][0]).toMatchObject({ entrance: 'k', path })
      expect(model.level).toBe(street.interiors!.k)
      const resumed = play(id, structuredClone(game.run))
      const show = vi.mocked(resumed.ports.view.show).mockClear()
      const slides = vi.spyOn(resumed.ports.view, 'slide')
      const steps = solve(model.level)!
      const start = model.moves
      steps.forEach(resumed.dispatch)
      const exit = door + (id === 174 ? 1 : 0)
      const { x, y } = full.path[exit]
      expect(show.mock.calls[0][1]).toMatchObject({ x, y })
      expect(full.path).toHaveLength(exit + 1)
      expect(slides).toHaveBeenCalledTimes(steps.length)
      expect(full.path[exit].tile).toBe(id === 174 ? 'E' : 'k')
      expect(resumed.model.moves).toBe(start + steps.length)
      expect(resumed.model.level).toBe(full.state.won ? street.next : street)
      if (!full.state.won) expect(resumed.model.state).toEqual(full.state)
      expect(resumed.model.busy).toBe(false)
      return
    }
    throw Error('Missing visit')
  },
)

test('first morning teaches on entry, resumes unread steps and counts only the guided slide', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  try {
    const game = play(1, debugSave(levels, new URLSearchParams('debug=1')))
    expect(game.model.screen).toBe('tutorial')
    expect(game.model.lesson).toBe(0)
    expect(lessonFor(game.model.level)?.map((s) => s.target)).toEqual(['S', 'G', '#', 'S'])
    for (let i = 0; i < 2; i++) {
      game.dispatch('right')
      expect(game.model.moves).toBe(0)
      game.dispatch('advance')
    }
    expect(game.model.lesson).toBe(2)
    expect(write(game.run, levels)).toBe(true)
    const resumed = play(1, load(levels).save)
    expect(resumed.model.lesson).toBe(2)
    resumed.dispatch('advance')
    expect(resumed.ports.sound).toHaveBeenCalledWith('morning', 3)
    resumed.dispatch('up')
    resumed.clock(15000)
    expect(resumed.model).toMatchObject({ screen: 'tutorial', lesson: 3, moves: 0, elapsed: 0 })
    expect(resumed.run.route).toEqual([])
    expect(resumed.run.seen).toEqual([])
    const dismissed = play(1, structuredClone(resumed.run))
    dismissed.dispatch('advance')
    expect(dismissed.model).toMatchObject({ screen: 'play', moves: 0, state: { x: 0, y: 4 } })
    expect(dismissed.run.seen).toEqual([1])
    expect(dismissed.run.route).toEqual([])
    resumed.dispatch('right')
    expect(resumed.model).toMatchObject({ screen: 'play', moves: 1, state: { x: 2, y: 4 } })
    expect(resumed.run.route).toEqual(['right'])
    expect(resumed.run.seen).toEqual([1])
    expect(resumed.run.morningStep).toBeUndefined()
    resumed.dispatch('undo')
    expect(resumed.model).toMatchObject({ screen: 'play', moves: 0, state: { x: 0, y: 4 } })
    resumed.dispatch('restart')
    expect(resumed.model.screen).toBe('play')
    resumed.dispatch('pause')
    resumed.dispatch('settings')
    resumed.dispatch('resetLessons')
    resumed.dispatch('back')
    resumed.dispatch('restart')
    expect(resumed.model).toMatchObject({ screen: 'tutorial', lesson: 0 })
  } finally {
    vi.unstubAllGlobals()
  }
})

test.each([
  [30, 'c', 'G'],
  [46, 'G', 'So'],
  [65, 'k', 'G'],
  [114, 'c', 'K'],
  [146, 'c', 'q'],
  [150, 'k', 'G'],
  [166, 'k', 'G'],
] as const)('day %i remembers the two lessons separately after reloading', (id, first, second) => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  try {
    const game = play(id, { ...fresh(), started: true, id, importedUnlock: id, seen: [] })
    game.advanceUntil((l) => !!lessonFor(l))
    const departure = game.model.level
    expect(game.model.screen).toBe('tutorial')
    expect(lessonFor(departure)?.[0].target).toBe(first)
    game.dispatch('advance')
    game.advanceUntil((l) => l !== departure)
    expect(game.model.screen).toBe('tutorial')
    expect(write(game.run, levels)).toBe(true)
    const resumed = play(id, load(levels).save)
    expect(resumed.model.screen).toBe('tutorial')
    const arrival = resumed.model.level
    for (const target of second) {
      expect(lessonFor(arrival)?.[resumed.model.lesson].target).toBe(target)
      expect(arrival.rows.join('')).toContain(target)
      resumed.dispatch('advance')
    }
    expect(resumed.model.screen).toBe('play')
    expect(write(resumed.run, levels)).toBe(true)
    const saved = load(levels).save
    expect(saved.seen).toEqual([departure.key, arrival.key])
    expect(play(id, saved).model.screen).toBe('play')
  } finally {
    vi.unstubAllGlobals()
  }
})

test.each([
  [1, 'village', 'G'],
  [46, 'forest', 'o'],
  [86, 'river', 'F'],
  [126, 'city', '4'],
] as const)('day %i introduces the biome before its first rule', (id, biome, target) => {
  let board = levels[id - 1]
  while (board.biome !== biome) board = board.next!
  const steps = lessonFor(board)!
  expect(steps[0].target).toBe('S')
  // The first morning names Mika in the title and the village in the story.
  const introduction = id === 1 ? steps[0].text : steps[0].title
  expect(introduction[1].toLowerCase()).toContain(biome)
  expect(steps[1].target).toBe(target)
})

test('Atlas opens each distinct lesson on the right board, including interiors and boarding', () => {
  const keys = new Set<string | number>()
  const medallions: number[] = []
  let count = 0
  for (const day of levels) {
    for (const board of stages(day)) {
      const steps = lessonFor(board)
      if (!steps) continue
      const run = debugSave(
        levels,
        new URLSearchParams({ debug: String(day.id), board: board.key!, lang: 'en' }),
      )
      const game = play(day.id, run)
      expect(game.model.level).toBe(board)
      expect(game.model.settings.lang).toBe('en')
      keys.add(lessonKey(board))
      for (const [i, step] of steps.entries()) {
        expect(game.model.screen).toBe('tutorial')
        expect(game.model.lesson).toBe(i)
        if (step.focusRoute) medallions.push(day.id)
        game.dispatch('advance')
        count++
      }
      expect(game.model.screen).toBe('play')
    }
  }
  expect(keys.size).toBe(42)
  expect(count).toBe(49)
  expect(medallions).toEqual([46, 86, 102, 126, 154])
  const run = debugSave(levels, new URLSearchParams('debug=86&start=aboard'))
  const boat = play(86, run)
  expect(atRaft(boat.model.level, boat.model.state)).toBe(true)
  expect(boat.model.screen).toBe('tutorial')
  boat.dispatch('advance')
  expect(play(86, structuredClone(run)).model.screen).toBe('play')
})

test('introductions follow the first encounters without repeating at later shops', () => {
  expect(lessonFor(levels[10])?.map((step) => step.target)).toEqual(['A', 'a'])
  expect(lessonFor(levels[16])?.[0].target).toBe('b')
  expect(lessonFor(levels[109])?.[0].target).toBe('m')
  for (const id of [98, 134])
    for (const board of stages(levels[id - 1])) expect(lessonFor(board)).toBeUndefined()
})

test('the side door lesson targets the bakery exit, not the outdoor street', () => {
  const game = play(174, { ...fresh(), id: 174, importedUnlock: 174, seen: [] })
  expect(game.model.screen).toBe('play')
  game.advanceUntil((l) => !!l.room)
  expect(game.model.screen).toBe('tutorial')
  expect(lessonFor(game.model.level)?.[0].target).toBe('E')
})

test('a legacy storefront dismissal only skips the greeting on an unfinished visit', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  })
  try {
    const run = debugSave(levels, new URLSearchParams('debug=65&start=entry'))
    expect(run.seen).toEqual([65])
    expect(write(run, levels)).toBe(true)
    const game = play(65, load(levels).save)
    expect(game.model.screen).toBe('play')
    game.dispatch('right')
    expect(game.model.level.room).toBe('bakery')
    expect(game.model.screen).toBe('tutorial')
    game.dispatch('advance')
    expect(write(game.run, levels)).toBe(true)
    expect(play(65, load(levels).save).model.screen).toBe('play')
    run.best[65] = totalMoves(levels[64])
    expect(write(run, levels)).toBe(true)
    expect(load(levels).save.seen).toEqual([65])
  } finally {
    vi.unstubAllGlobals()
  }
})

test.each([
  [80, '↑←↑←↑↓←↑→↓←', ['bakery', 'cafe'], 34],
  [80, '↑←↓←↓→↑←↓↓→↓', ['cafe', 'bakery'], 35],
  [110, '↑←↓→↓↓→↑←↑→↓↓', ['cafe', 'bakery', 'grandma'], 57],
] as const)('day %i plays each visit once along %s, even after reloading', (id, path, order, score) => {
  const arrows = { '↑': 'up', '←': 'left', '→': 'right', '↓': 'down' } as const
  let game = play(id, { ...fresh(), started: true, id, importedUnlock: id, seen: [] })
  expect(game.model.screen).toBe('tutorial')
  game.dispatch('advance')
  const visits = []
  for (const arrow of path) {
    game.dispatch(arrows[arrow as keyof typeof arrows])
    const room = game.model.level
    if (!room.room) continue
    visits.push(room.room)
    if (room.room === (id === 80 ? 'cafe' : 'grandma')) {
      expect(game.model.screen).toBe('tutorial')
      game.dispatch('advance')
    }
    expect(game.model.screen).toBe('play')
    const inside = solve(room)!
    game.dispatch(inside[0])
    game = play(id, structuredClone(game.run))
    expect(game.model.level).toBe(room)
    game.dispatch('restart')
    expect(game.model.state).toEqual(initial(room))
    inside.forEach(game.dispatch)
    expect(game.model.level.room).toBeUndefined()
  }
  expect(visits).toEqual(order)
  expect(game.model.level).toBe(levels[id - 1].next)
  for (let leg = game.model.level as Level | undefined; leg; leg = leg.next)
    solve(leg)!.forEach(game.dispatch)
  expect(game.model.screen).toBe('result')
  expect(game.run.best[id]).toBe(score)
  expect(totalMoves(levels[id - 1])).toBe(id === 80 ? 34 : 57)
})

test('visiting Grandma early on day 110 leaves the house and the bus locked', () => {
  const { model, dispatch } = play(110)
  dispatch('up')
  dispatch('right')
  dispatch('down')
  expect(model.level).toBe(levels[109])
  expect(model.state).toMatchObject({ x: 7, y: 1, won: false })
  expect(model.state.bits & pickupBit('m')).toBe(0)
  dispatch('down')
  expect(model.moves).toBe(3)
})

test('only the replaced errands lose their active records and unfinished commands', () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  try {
    const old = levels.slice()
    old[79] = { ...levels[79], key: 'morning-80-z19tlc' }
    old[109] = { ...levels[109], key: 'morning-110-1y2bkeu' }
    const run: Save = {
      ...fresh(),
      started: true,
      id: 110,
      importedUnlock: 111,
      route: ['up'],
      best: { 65: 30, 80: 22, 110: 39 },
      seen: [65, 80, 110],
    }
    expect(write(run, old)).toBe(true)
    const { save, corrupt } = load(levels)
    expect(corrupt).toBe(false)
    expect(save).toMatchObject({ id: 110, importedUnlock: 111, route: [], seen: [65] })
    expect(save.best).toEqual({ 65: 30 })
    expect(save.retiredRecords).toMatchObject({
      'morning-80-z19tlc': { moves: 22 },
      'morning-110-1y2bkeu': { moves: 39 },
    })
  } finally {
    vi.unstubAllGlobals()
  }
})

test('all 38 errands require a second leg after pickup, including the side door', () => {
  const exits: string[] = []
  for (const day of levels)
    for (let l: Level | undefined = day; l; l = l.next)
      for (const room of Object.values(l.interiors ?? {})) {
        if (room.room === 'school') continue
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
  expect(exits).toHaveLength(38)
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

const buildingDays = levels.filter((day) => [...stages(day)].some((leg) => leg.interiors))

test.each(buildingDays)(
  'day $id completes every visit at the original minimum with an iris only at doors',
  (day) => {
    const game = play(day.id)
    const { model, ports, run } = game
    const rooms = [...stages(day)].filter((leg) => leg.room)
    const visits: Level[] = []
    const minimum = totalMoves(day)
    let returns = 0
    for (const leg of stages(day)) if (leg.interiors) expect(leg.optimal).toBe(leg.target)
    ports.view.transfer = (next, state, _settings, done, from) => {
      if (next.room) {
        const outside = replayTrip(day, run.route)!.outside!
        const tile = outside.level.rows[from!.y][from!.x]
        if (next.room === 'school') expect(tile).toBe('G')
        else expect(outside.level.interiors![tile]).toBe(next)
        expect(state).toEqual(initial(next))
        visits.push(next)
      } else if (from) {
        returns++
        const room = visits.at(-1)!
        const side = day.id === 174
        expect(room.rows[from.y][from.x]).toBe(side ? 'E' : 'S')
        const tile = next.rows[state.y][state.x]
        if (side) expect(tile).toBe('E')
        else expect(next.interiors![tile]).toBe(room)
        expect(play(day.id, structuredClone(run)).model.state).toEqual(state)
      }
      done()
    }
    for (let i = 0; i < minimum; i++) {
      const before = model.level
      game.optimalSlide()
      expect(model.moves).toBe(i + 1)
      if (before.room && before !== model.level) expect(model.level.stopAtDoor).toBe(true)
    }
    expect(model.screen).toBe('result')
    expect(run.best[day.id]).toBe(minimum)
    expect(returns).toBe(rooms.filter((room) => room.room !== 'school').length)
    expect(visits).toHaveLength(rooms.length)
    for (const room of rooms) expect(visits).toContain(room)
  },
)

test('day 30 retrieves the bag by the bed and resumes outside on a fresh command', () => {
  const day = levels[29]
  const bedroom = day.interiors!.c
  for (const level of [day, bedroom]) {
    const { stats, removal } = review(level)
    expect(stats).toMatchObject({ optimalRoutes: 1, losing: 0, unused: [] })
    expect(removal.filter((r) => r.effect === 'none')).toEqual([])
  }
  expect(totalMoves(day)).toBe(11)
  const game = play(30)
  const { model, dispatch, run } = game
  const street = solve(day)!
  expect(street).toHaveLength(7)
  street.slice(0, 5).forEach(dispatch)
  expect(model.level).toBe(bedroom)
  expect(model.state.bits & BITS.visit).toBe(0)
  expect(solve(bedroom)).toEqual(['up', 'right', 'left', 'down'])
  dispatch('up')
  dispatch('right')
  expect(model.state.bits & BITS.visit).toBeTruthy()
  const resumed = play(30, structuredClone(run))
  expect(resumed.model.state).toEqual(model.state)
  resumed.dispatch('undo')
  expect(resumed.model.state.bits & BITS.visit).toBe(0)
  resumed.dispatch('right')
  resumed.dispatch('left')
  resumed.dispatch('down')
  resumed.clock(3000)
  expect(resumed.model.level).toBe(day)
  expect(resumed.model.state).toMatchObject({ x: 6, y: 0 })
  expect(resumed.model.state.bits & pickupBit('c')).toBeTruthy()
  expect(resumed.model.moves).toBe(9)
  street.slice(5).forEach(resumed.dispatch)
  expect(resumed.run.best[30]).toBe(11)
})

test('day 65 stops at the bakery in both directions and waits for a new command', () => {
  const level = levels[64]
  expect(level.stopAtDoor).toBe(true)
  const { stats, removal } = review(level)
  expect(stats).toMatchObject({ optimal: 13, optimalRoutes: 1, losing: 0, unused: [] })
  expect(removal.filter((r) => r.effect === 'none')).toEqual([])
  expect(totalMoves(level)).toBe(21)
  const run = debugSave(levels, new URLSearchParams('debug=65&start=entry'))
  const game = play(65, run)
  const { model, dispatch, ports } = game
  let finish = () => {}
  const door = { x: 6, y: 3 }
  const mat = { x: 3, y: 4 }
  ports.view.transfer = (next, state, _settings, done, from) => {
    expect(from).toMatchObject(next.room ? door : mat)
    expect(state).toMatchObject(next.room ? mat : door)
    finish = done
  }
  expect(model.moves).toBe(8)
  dispatch('right')
  expect(model.transferring).toBe(true)
  dispatch('up')
  finish()
  expect(model.moves).toBe(9)
  expect(model.level.room).toBe('bakery')
  const indoors = solve(model.level)!
  indoors.slice(0, -1).forEach(dispatch)
  expect(run.route).toEqual(debugSave(levels, new URLSearchParams('debug=65&start=exit')).route)
  dispatch('down')
  expect(model.transferring).toBe(true)
  dispatch('right')
  finish()
  game.clock(3000)
  expect(model.state).toMatchObject(door)
  expect(model.moves).toBe(17)
  const resumed = play(65, structuredClone(run))
  expect(resumed.model.state).toEqual(model.state)
  resumed.dispatch('hint')
  expect(resumed.model.hintDir).toBe('right')
  resumed.dispatch('right')
  expect(resumed.model.moves).toBe(18)
  resumed.dispatch('undo')
  expect(resumed.model.state).toEqual(model.state)
  solve(level, model.state)!.forEach(resumed.dispatch)
  expect(resumed.model.screen).toBe('result')
  expect(resumed.run.best[65]).toBe(21)
})

test('day 65 keeps the same doorway with reduced motion', () => {
  const run = debugSave(levels, new URLSearchParams('debug=65&start=exit'))
  run.settings.reduced = true
  const game = play(65, run)
  const transfer = vi.fn()
  game.ports.view.transfer = transfer
  game.dispatch('down')
  expect(transfer).not.toHaveBeenCalled()
  expect(game.model.state).toMatchObject({ x: 6, y: 3 })
  expect(game.model.busy).toBe(false)
  expect(game.model.moves).toBe(17)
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

test('day 137 uses the road, with two required crossings and one shortest path', () => {
  const city = levels[136].next!.next!
  expect(city.road).toBe(5)
  const { stats, removal } = review(city)
  expect(stats).toMatchObject({ optimal: 14, optimalRoutes: 1, losing: 0 })
  expect(removal.some((item) => item.effect === 'none')).toBe(false)
  expect(removal.filter((item) => item.tile === 'L').map((item) => item.effect)).toEqual([
    'required',
    'required',
  ])
  const save = debugSave(levels, new URLSearchParams('debug=137&board=road-137'))
  const game = play(137, save)
  expect(game.model.level).toBe(city)
  expect(game.model.screen).toBe('tutorial')
  game.dispatch('advance')
  expect(game.model.screen).toBe('play')
  expect(game.model.moves).toBe(28)
  const red = play(137, debugSave(levels, new URLSearchParams('debug=137&board=road-137&start=red')))
  expect(red.model.state).toMatchObject({ x: 7, y: 4 })
  red.dispatch('down')
  expect(red.model.warning).toBe('redLight')
  expect(red.run.waiting).toBeUndefined()
  // A waiting direction saved by the earlier prototype cannot start a slide.
  const restored = play(137, { ...structuredClone(red.run), waiting: 'down' })
  restored.clock(2000)
  expect(restored.model.moves).toBe(33)
  expect(restored.model.state).toMatchObject({ x: 7, y: 4 })
  restored.dispatch('down')
  expect(restored.model.moves).toBe(34)
  expect(restored.model.state).toMatchObject({ x: 7, y: 8 })
})

function atCrosswalk() {
  const game = play(137)
  game.advanceUntil((l) => l.biome === 'city')
  solve(game.model.level)!.slice(0, 5).forEach(game.dispatch)
  expect(game.model.state).toMatchObject({ x: 7, y: 4 })
  return game
}

test('day 137 requires another input at both lights and still finishes in 42 moves', () => {
  const { model, dispatch, clock, run } = atCrosswalk()
  const count = model.moves
  const before = model.state
  dispatch('hint')
  expect(model.hintDir).toBe('down')
  dispatch('down')
  dispatch('down')
  expect(model.warning).toBe('redLight')
  expect(model.busy).toBe(false)
  expect(model.moves).toBe(count)
  expect(run.waiting).toBeUndefined()
  dispatch('right')
  expect(model.moves).toBe(count + 1)
  dispatch('down')
  expect(model.warning).toBe('useCrosswalk')
  expect(model.moves).toBe(count + 1)
  dispatch('undo')
  dispatch('down')
  clock(1999)
  clock(2000)
  expect(model.state).toEqual(before)
  expect(model.moves).toBe(count)
  expect(model.warning).toBeUndefined()
  dispatch('down')
  expect(model.moves).toBe(count + 1)
  expect(model.state).toMatchObject({ x: 7, y: 8 })
  const rest = solve(model.level, model.state)!
  rest.slice(0, -1).forEach(dispatch)
  clock(6000)
  dispatch('up')
  expect(model.warning).toBe('redLight')
  clock(8000)
  expect(model.screen).toBe('play')
  expect(model.moves).toBe(41)
  dispatch('up')
  expect(model.screen).toBe('result')
  expect(run.best[137]).toBe(42)
})

test('day 137 checks the signal on arrival and protects an active crossing through amber', () => {
  const { model, dispatch, clock, ports } = atCrosswalk()
  dispatch('up')
  clock(5900)
  let finish: () => void
  ports.view.slide = (_move, _dir, _step, done) => {
    finish = done
  }
  dispatch('down')
  clock(6100)
  finish!()
  expect(model.warning).toBe('redLight')
  clock(8000)
  expect(model.busy).toBe(false)
  expect(model.state).toMatchObject({ x: 7, y: 4 })
  clock(11900)
  dispatch('down')
  clock(12100)
  expect(model.roadMs).toBe(15999)
  expect(model.elapsed).toBe(12100)
  finish!()
  clock(12200)
  expect(model.roadMs).toBe(16099)
  expect(model.busy).toBe(false)
})

test('day 137 saves a real curb stop and undoes crossing and approach separately', () => {
  const { model, dispatch, clock, run } = play(
    137,
    debugSave(levels, new URLSearchParams('debug=137&board=road-137&start=approach')),
  )
  const before = model.state
  expect(before).toMatchObject({ x: 7, y: 0 })
  const expected = simulateMove(model.level, before, 'down')
  const count = model.moves
  clock(500)
  dispatch('down')
  const curb = model.state
  expect(curb).toMatchObject({ x: 7, y: 4 })
  expect(model.warning).toBe('redLight')
  expect(model.moves).toBe(count + 1)
  expect(run.waiting).toBeUndefined()
  dispatch('pause')
  clock(10000)
  expect(model.elapsed).toBe(500)
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  })
  try {
    expect(write(run, levels)).toBe(true)
    const restored = play(137, load(levels).save)
    expect(restored.model.state).toEqual(curb)
    restored.clock(1500)
    restored.clock(7500)
    expect(restored.model.state).toEqual(curb)
    expect(restored.model.moves).toBe(count + 1)
    restored.dispatch('down')
    expect(restored.model.state).toEqual(expected.state)
    expect(restored.model.moves).toBe(count + 2)
    expect(replayTrip(model.journey, restored.run.route)?.state).toEqual(expected.state)
    restored.dispatch('undo')
    expect(restored.model.state).toEqual(curb)
    restored.dispatch('undo')
    expect(restored.model.state).toEqual(before)
  } finally {
    vi.unstubAllGlobals()
  }
  dispatch('pause')
  dispatch('right')
  expect(model.state).toMatchObject({ x: 8, y: 4 })
  dispatch('undo')
  dispatch('undo')
  clock(11500)
  dispatch('down')
  expect(model.state).toEqual(expected.state)
  expect(model.moves).toBe(count + 1)
})

test('day 137 replays a northbound stop only when the crossing is ahead', () => {
  const { model, dispatch, clock, run } = atCrosswalk()
  clock(2000)
  dispatch('down')
  clock(6000)
  dispatch('up')
  expect(model.state).toMatchObject({ x: 7, y: 6 })
  expect(replayTrip(model.journey, run.route)?.state).toEqual(model.state)
  expect(replayTrip(model.journey, [...run.route, 'curbUp'])).toBeUndefined()
  expect(replayTrip(model.journey, ['curbDown'])).toBeUndefined()
  clock(8000)
  expect(model.state).toMatchObject({ x: 7, y: 6 })
  dispatch('up')
  expect(model.state).toMatchObject({ x: 7, y: 0 })
})

test.each(roadDays)('road day %i waits for a fresh input after red, including after reload', (id) => {
  const run = debugSave(levels, new URLSearchParams('debug=' + id + '&board=road-' + id + '&start=red'))
  const game = play(id, run)
  const { model, dispatch } = game
  if (model.screen === 'tutorial') dispatch('advance')
  expect(model.level.road).toBeDefined()
  const dir = solve(model.level, model.state)![0]
  const move = simulateMove(model.level, model.state, dir)
  const light = move.path.findIndex((step) => step.tile === 'L')
  expect(light).toBeGreaterThanOrEqual(0)
  const count = model.moves
  const signal = vi.fn()
  game.ports.view.clock = signal
  dispatch(dir)
  expect(model.warning).toBe('redLight')
  expect(signal).toHaveBeenCalledWith(expect.any(Number), dir)
  expect(model.busy).toBe(false)
  expect(model.moves).toBe(count + Number(light > 0))
  const stopped = model.state
  dispatch(dir)
  expect(model.state).toEqual(stopped)
  expect(run.waiting).toBeUndefined()
  const resumed = play(id, structuredClone(run))
  resumed.clock(2000)
  expect(resumed.model.state).toEqual(stopped)
  expect(resumed.model.moves).toBe(model.moves)
  resumed.dispatch(dir)
  expect(resumed.model.moves).toBe(model.moves + 1)
  if (!move.state.won) expect(resumed.model.state).toEqual(move.state)
})

test('day 141 stops at the curb outside the stripes even on green', () => {
  const game = play(141)
  game.advanceUntil((l) => l.biome === 'city')
  game.clock(2000)
  game.dispatch('down')
  const before = game.model.state
  game.dispatch('down')
  expect(game.model.warning).toBe('useCrosswalk')
  expect(game.model.state).toEqual(before)
  expect(game.model.legMoves).toBe(1)
})

test('day 154 advances to the edge before a three-tile flood and undo restores the tide', () => {
  const game = play(154)
  game.advanceUntil((l) => l.biome === 'river')
  for (const dir of ['up', 'left', 'down', 'right', 'up'] as const) game.dispatch(dir)
  const state = game.model.state
  game.dispatch('right')
  expect(game.model.state).toMatchObject({ x: 3, y: 4 })
  expect(tidePhase(game.model.state.bits)).toBe(3)
  expect(game.model.warning).toBeUndefined()
  expect(game.model.legMoves).toBe(6)
  game.dispatch('undo')
  expect(game.model.state).toEqual(state)
  expect(game.model.legMoves).toBe(5)
})

test('day 132 slides three safe tiles and replays the shortened path as one command', () => {
  const game = play(132)
  game.advanceUntil((l) => l.biome === 'river')
  for (const dir of ['left', 'down', 'down', 'down', 'right'] as const) game.dispatch(dir)
  const state = game.model.state
  expect(state).toMatchObject({ x: 3, y: 8 })
  const move = simulateMove(game.model.level, state, 'up')
  expect(move.path.map((p) => p.y)).toEqual([7, 6, 5])
  expect(move.unsafeStop).toEqual({ x: 3, y: 4 })
  game.dispatch('up')
  expect(game.model.state).toMatchObject({ x: 3, y: 5 })
  expect(game.model.legMoves).toBe(6)
  expect(tidePhase(game.model.state.bits)).toBe(3)
  expect(replayTrip(game.model.journey, game.run.route)?.state).toEqual(game.model.state)
  game.dispatch('undo')
  expect(game.model.state).toEqual(state)
})

test('day 132 refuses an adjacent unsafe tidal stop without advancing the phase', () => {
  const game = play(132)
  game.advanceUntil((l) => l.biome === 'river')
  for (const dir of ['left', 'down', 'down', 'right', 'up'] as const) game.dispatch(dir)
  const state = game.model.state
  game.dispatch('right')
  expect(game.model.warning).toBe('tideRising')
  expect(game.model.state).toBe(state)
  expect(game.model.legMoves).toBe(5)
  expect(game.model.exits?.length).toBeGreaterThan(0)
  game.dispatch(game.model.exits![0])
  expect(game.model.warning).toBeUndefined()
  expect(game.model.legMoves).toBe(6)
})

test('day 75 has no dead ends even without the session guard', () => {
  const { stats, removal } = review(levels[74])
  expect(stats).toMatchObject({ optimal: 11, optimalRoutes: 1, losing: 0, cycles: 0, unused: [] })
  expect(removal.filter((item) => item.effect === 'none')).toEqual([])
})

test.each([
  ['left', 14],
  ['right', 13],
  ['up', 11],
] as const)('day 75 can be finished after starting %s', (dir, total) => {
  const { model, dispatch, run } = play(75)
  dispatch(dir)
  expect(model.warning).toBeUndefined()
  expect(run.route).toEqual([dir])
  expect(model.moves).toBe(1)
  solve(model.level, model.state)!.forEach(dispatch)
  expect(model.screen).toBe('result')
  expect(run.best[75]).toBe(total)
})

test.each([
  [45, ['up', 'left']],
  [45, ['up', 'right']],
  [100, ['right', 'right', 'left', 'up']],
  [100, ['right', 'right', 'left', 'down']],
  [119, ['left']],
  [124, ['up']],
  [124, ['down']],
  [147, ['right', 'up']],
  [163, ['left']],
  [175, ['down', 'right', 'left', 'left']],
] as const)('day %i accepts the detour %j and remains solvable after reload', (id, path) => {
  const { model, dispatch, run } = play(id)
  path.forEach(dispatch)
  expect(model.warning).toBeUndefined()
  expect(run.route).toEqual(path)
  expect(model.moves).toBe(path.length)
  const resumed = play(id, structuredClone(run))
  expect(resumed.model.state).toEqual(model.state)
  resumed.dispatch('hint')
  const route = solve(model.level, model.state)!
  expect(resumed.model.hintDir).toBe(route[0])
  resumed.dispatch('undo')
  expect(resumed.model.moves).toBe(path.length - 1)
  resumed.dispatch(path.at(-1)!)
  expect(resumed.model.state).toEqual(model.state)
})

test('day 100 can go north after leaving the bakery and then finish', () => {
  const { model, dispatch, run, optimalSlide } = play(100)
  dispatch('up')
  dispatch('right')
  dispatch('down')
  expect(model.level.room).toBe('bakery')
  solve(model.level)!.forEach(dispatch)
  const moves = model.moves
  dispatch('up')
  expect(model.moves).toBe(moves + 1)
  expect(model.warning).toBeUndefined()
  for (let i = 0; i < 50 && model.screen === 'play'; i++) optimalSlide()
  expect(run.best[100]).toBe(model.moves)
})

test('the safety guard still rejects a dead end on the old day 45 layout', () => {
  const campaign = levels.slice()
  campaign[44] = {
    ...levels[44],
    rows: ['........', 'A.......', '..#.X...', '....*...', '#.G.#...', '...#....', '........', '#S..a#..'],
  }
  const { model, dispatch, run } = play(45, undefined, campaign)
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

test('all fourteen diversion boards use bollards and introduce them only on day 157', () => {
  const boards = levels.flatMap((day) => [...stages(day)])
  const streets = boards.filter((b) => b.mechanics?.bollards)
  expect(streets).toEqual(boards.filter((b) => b.rows.join('').includes('d')))
  expect(streets).toHaveLength(14)
  expect(streets.every((b) => b.road !== undefined && b.biome === 'city')).toBe(true)
  expect(lessonFor(streets[0])?.[0]).toMatchObject({
    target: 'd',
    title: ['Les bornes jaunes', 'Yellow bollards'],
  })
  for (const other of streets.slice(1))
    expect(lessonFor(other)?.some((step) => step.target === 'd')).not.toBe(true)
})

test.each([
  { id: 157, prefix: 3, approach: [] as Dir[], speed: 136 },
  { id: 158, prefix: 13, approach: [] as Dir[], speed: 460 },
  { id: 159, prefix: 10, approach: [] as Dir[], speed: 460 },
  { id: 160, prefix: 6, approach: [] as Dir[], speed: 460 },
  { id: 163, prefix: 5, approach: ['up'] as Dir[], speed: 460 },
  { id: 164, prefix: 5, approach: [] as Dir[], speed: 460 },
  { id: 165, prefix: 11, approach: [] as Dir[], speed: 460 },
  { id: 166, prefix: 5, approach: [] as Dir[], speed: 460 },
  { id: 167, prefix: 2, approach: [] as Dir[], speed: 460 },
  { id: 168, prefix: 6, approach: [] as Dir[], speed: 460 },
  { id: 173, prefix: 5, approach: [] as Dir[], speed: 460 },
  { id: 175, prefix: 4, approach: [] as Dir[], speed: 460 },
  { id: 177, prefix: 9, approach: [] as Dir[], speed: 460 },
  { id: 180, prefix: 8, approach: [] as Dir[], speed: 460 },
])('bollards on day $id flip once and undo restores the previous lane', ({ id, prefix, approach, speed }) => {
  const save = debugSave(levels, new URLSearchParams({ debug: String(id), start: 'bollards' }))
  const { model, dispatch, ports } = play(id, save)
  expect(model.legMoves).toBe(prefix)
  for (const dir of approach) dispatch(dir)
  const before = model.state
  const dir = solve(model.level, model.state)![0]
  const route = save.route.slice()
  dispatch(dir)
  expect(model.state.bits & BITS.diverted).toBeTruthy()
  expect(ports.sound).toHaveBeenCalledWith('trial:bollards', speed)
  expect(ports.sound).not.toHaveBeenCalledWith('switch')
  expect(replayTrip(levels[id - 1], save.route)?.state).toEqual(model.state)
  dispatch('undo')
  expect(model.state).toEqual(before)
  expect(save.route).toEqual(route)
})

test.each([0, 4000])('day 159 sounds only once per toggle including a crossing at %i ms', (roadMs) => {
  const save = debugSave(levels, new URLSearchParams('debug=159&start=bollards'))
  save.roadMs = roadMs
  const { model, dispatch, ports } = play(159, save)
  dispatch('down')
  dispatch('left')
  expect(model.state.bits & BITS.diverted).toBeTruthy()
  dispatch('right')
  expect(model.state.bits & BITS.diverted).toBe(0)
  expect(model.state.x).toBe(roadMs === 0 ? 8 : 4)
  expect(replayTrip(levels[158], save.route)?.state).toEqual(model.state)
  expect(vi.mocked(ports.sound).mock.calls.filter(([name]) => name === 'trial:bollards')).toHaveLength(2)
  dispatch('undo')
  expect(model.state.bits & BITS.diverted).toBeTruthy()
})

test('day 175 shortcut resumes at the second switch, with the bag stored and the first lane open', () => {
  const save = debugSave(levels, new URLSearchParams('debug=175&start=bollards&activation=2'))
  const { model, dispatch } = play(175, save)
  expect(model.legMoves).toBe(14)
  const before = model.state
  expect(before.bits).toBe(BITS.diverted | pickupBit('k'))
  expect(solve(model.level, before)).toEqual(['up', 'down', 'left'])
  dispatch('up')
  expect(model.state.bits).toBe(pickupBit('k'))
  expect(replayTrip(levels[174], save.route)?.state).toEqual(model.state)
  dispatch('undo')
  expect(model.state).toEqual(before)
})

test('the second day 167 switch resumes after the library and undo retains the visit', () => {
  const save = debugSave(levels, new URLSearchParams('debug=167&start=bollards&activation=2'))
  const { model, dispatch, ports } = play(167, save)
  const before = model.state
  expect(model.level.biome).toBe('city')
  expect(before.bits).toBe(BITS.diverted | pickupBit('k'))
  expect(solve(model.level, before)).toEqual(['right', 'down'])
  dispatch('right')
  expect(model.state.bits).toBe(pickupBit('k'))
  expect(ports.sound).toHaveBeenCalledWith('trial:bollards', 460)
  dispatch('undo')
  expect(model.state).toEqual(before)
  expect(replayTrip(levels[166], save.route)?.state).toEqual(before)
})
