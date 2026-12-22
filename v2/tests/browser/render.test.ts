import { test, expect, vi } from 'vitest'
import { session } from '../../src/app/session'
import { fresh, visitMotion } from '../../src/app/save'
import { createUI } from '../../src/ui'
import { objectives } from '../../src/ui/objectives'
import { soundtrack } from '../../src/audio'
import { levels } from '../../src/levels'
import { bollardScene } from '../../src/art/bollards'
import { presentation } from '../../src/game/presentation'
import { BITS, initial, pickupBit, simulateMove, solve } from '../../src/core'
import type { Dispatch } from '../../src/contracts'
import { mikaAtlas } from '../../src/art/mika'
import { rim, surface, tile } from '../../src/art/pixels'

test('mission text follows the active room, the open exit and the water level', () => {
  const settings = fresh().settings
  settings.lang = 'fr'
  const el = document.createElement('div')
  function label(level: (typeof levels)[number], bits = initial(level).bits) {
    const state = { ...initial(level), bits }
    el.innerHTML = objectives({ level, state, settings })
    return el.querySelector('.goal-name')?.textContent
  }
  const home = levels[29].interiors!.c
  expect(label(levels[29])).toBe('Maison de Mika')
  expect(label(home)).toBe('Prends ton cartable')
  expect(label(home, BITS.visit)).toBe('Reviens à la porte verte')
  const cafe = levels[79].interiors!.c
  expect(label(cafe)).toBe('Prends la tasse')
  expect(label(cafe, BITS.visit)).toBe('Reviens à la porte verte')
  expect(label(levels[173].interiors!.k, BITS.visit)).toBe('Sors par la porte bleue')
  expect(label(levels[113].next!)).toBe('Portail ouvert')
  const river = levels[145].next!
  expect(label(river)).toBe('Passage à droite')
  expect(label(river, 0)).toBe('Passage à gauche')
  const city = levels[165].next!.next!.next!
  expect(label(city)).toBe('Range ton cartable')
  expect(label(city, pickupBit('k'))).toBeUndefined()
  expect(label(city.interiors!.k)).toBe('Va en classe')
  settings.lang = 'en'
  expect(label(city.interiors!.k)).toBe('Go to class')
})

test('Mika leaves home without her bag only on day 30 and stores it before every class', () => {
  const ctx = surface(308)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const settings = { ...fresh().settings, reduced: true, effects: false }
  function straps(level: (typeof levels)[number], item?: string) {
    const state = initial(level)
    if (item) state.bits |= item === 'G' ? BITS.visit : pickupBit(item)
    stage.show(level, state, settings)
    return Array.from(
      ctx.getImageData(rim + (state.x + 0.5) * tile - 5, rim + (state.y + 0.5) * tile, 10, 3).data,
    )
  }
  const wearing = straps(levels[0])
  const empty = straps(levels[29])
  expect(empty).not.toEqual(wearing)
  const bedroom = levels[29].interiors!.c
  expect(straps(bedroom)).toEqual(empty)
  expect(straps(bedroom, 'G')).toEqual(wearing)
  expect(straps(levels[29], 'c')).toEqual(wearing)
  for (const id of [166, 168, 170, 172, 173, 175, 177, 180]) {
    let city = levels[id - 1]
    while (city.next) city = city.next
    expect(straps(city)).toEqual(wearing)
    expect(straps(city, 'k')).toEqual(empty)
    expect(straps(city.interiors!.k)).toEqual(empty)
    expect(straps(city)).toEqual(wearing)
  }
})

test('the locker pauses a passing slide once and reduced motion skips the pause', () => {
  const city = levels[165].next!.next!.next!
  const level = { ...city, road: undefined, rows: ['S.k.', '....', '....', '...G'] }
  const start = initial(level)
  const move = simulateMove(level, start, 'right')
  const stage = presentation(surface(254), vi.fn(), vi.fn())
  const step = vi.fn()
  const done = vi.fn()
  stage.show(level, start, { ...fresh().settings, reduced: false })
  stage.slide(move, 'right', step, done)
  stage.update(0, 200)
  expect(step.mock.calls.map(([s]) => s.tile)).toEqual(['.', 'k'])
  stage.update(0, 100)
  expect(step).toHaveBeenCalledTimes(2)
  expect(done).not.toHaveBeenCalled()
  stage.update(0, 200)
  expect(done).toHaveBeenCalledOnce()
  stage.show(level, start, { ...fresh().settings, reduced: true })
  stage.slide(move, 'right', step, done)
  stage.update(0, 90)
  expect(done).toHaveBeenCalledTimes(2)
})

test('a round trip visibly reaches the mushroom before playing the return path', () => {
  const level = { ...levels[70].next!, rows: ['S.h.', '....', '....', '...G'] }
  const start = initial(level)
  const move = simulateMove(level, start, 'right')
  const ctx = surface(254)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const done = vi.fn()
  const step = vi.fn()
  stage.show(level, start, { ...fresh().settings, reduced: false, effects: false })
  const pixels = () => Array.from(ctx.getImageData(rim + 2 * tile, rim, tile, tile).data)
  const empty = pixels()
  stage.slide(move, 'right', step, done)
  stage.update(0, 190)
  expect(step.mock.calls.map(([s]) => s.tile)).toEqual(['.', 'h'])
  expect(pixels()).not.toEqual(empty)
  stage.update(0, 40)
  expect(step).toHaveBeenCalledTimes(2)
  expect(done).not.toHaveBeenCalled()
  stage.update(0, 200)
  expect(step.mock.calls.map(([s]) => s.tile)).toEqual(['.', 'h', '.', 'S'])
  expect(pixels()).toEqual(empty)
  expect(done).toHaveBeenCalledOnce()
})

test('web tension ends on the first tile before the same glide accelerates to the second', () => {
  const level = levels[93]
  const caught = simulateMove(level, { ...initial(level), x: 0, y: 5 }, 'down').state
  expect(caught.bits & BITS.web).toBeTruthy()
  const move = simulateMove(level, caught, 'up')
  const stage = presentation(surface(254), vi.fn(), vi.fn())
  const step = vi.fn(),
    done = vi.fn()
  stage.show(level, caught, { ...fresh().settings, reduced: false, effects: true })
  stage.slide(move, 'up', step, done)
  stage.update(0, 359)
  expect(step).not.toHaveBeenCalled()
  stage.update(0, 1)
  expect(step).toHaveBeenCalledExactlyOnceWith(move.path[0])
  expect(done).not.toHaveBeenCalled()
  stage.update(0, 148)
  expect(step).toHaveBeenCalledTimes(2)
  expect(done).toHaveBeenCalledOnce()
  stage.show(level, caught, { ...fresh().settings, reduced: true })
  stage.slide(move, 'up', step, done)
  stage.update(0, 90)
  expect(done).toHaveBeenCalledTimes(2)
})

test('a blocked log turns Mika towards the edge and holds before releasing input', () => {
  const level = levels[59]
  const start = { ...initial(level), x: 0, y: 5 }
  const move = simulateMove(level, start, 'down')
  expect(move.blockedTurn).toBe('left')
  const ctx = surface(254)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  stage.show(level, start, { ...fresh().settings, reduced: false, effects: false })
  const done = vi.fn()
  stage.slide(move, 'down', vi.fn(), done)
  stage.update(0, 180)
  const pixels = () => Array.from(ctx.getImageData(rim - 6, rim + 6 * tile, tile + 6, tile).data)
  const contact = pixels()
  stage.update(0, 90)
  expect(pixels()).not.toEqual(contact)
  expect(done).not.toHaveBeenCalled()
  stage.update(0, 100)
  expect(done).toHaveBeenCalledOnce()
})

test('the street stays visible at the entrance until the transition starts', () => {
  const level = levels[64]
  const start = solve(level)!
    .slice(0, 8)
    .reduce((s, dir) => simulateMove(level, s, dir).state, initial(level))
  const { approach } = visitMotion(level, start, simulateMove(level, start, 'right'))!
  const stage = presentation(surface(254), vi.fn(), vi.fn())
  for (const reduced of [false, true]) {
    stage.show(level, start, { ...fresh().settings, reduced })
    const done = vi.fn()
    const step = vi.fn()
    stage.slide(approach, 'right', step, done)
    stage.update(0, reduced ? 89 : 200)
    if (!reduced) expect(step.mock.calls[0][0].tile).toBe('k')
    expect(done).not.toHaveBeenCalled()
    stage.update(0, reduced ? 1 : 180)
    expect(step).toHaveBeenCalledOnce()
    expect(done).toHaveBeenCalledOnce()
  }
})

test('crate waits for Mika, slides after contact and only then releases input', () => {
  const level = levels[40]
  const state = initial(level)
  const move = simulateMove(level, state, 'down')
  const ctx = surface(254)
  const stage = presentation(
    ctx,
    () => {},
    () => {},
  )
  const done = vi.fn()
  const settings = { ...fresh().settings, reduced: false, effects: true }
  stage.show(level, state, settings)
  const x = rim + state.x * tile + 4
  const y = rim + 6 * tile + 4
  const pixel = (offset: number) => Array.from(ctx.getImageData(x, y + offset, 1, 1).data)
  const wood = pixel(0)
  stage.slide(move, 'down', vi.fn(), done)
  stage.update(0, 150)
  expect(pixel(0)).toEqual(wood)
  stage.update(0, 60)
  expect(pixel(0)).toEqual(wood)
  stage.update(0, 104)
  expect(pixel(0)).not.toEqual(wood)
  expect(pixel(tile / 2)).toEqual(wood)
  expect(done).not.toHaveBeenCalled()
  stage.update(0, 75)
  expect(pixel(tile)).toEqual(wood)
  expect(done).toHaveBeenCalledOnce()
})

test('adjacent crate triggers its plate at arrival and respects reduced motion', () => {
  const level = { ...levels[40], rows: ['SX=.', 'D###', 'G###', '....'] }
  const state = initial(level)
  const move = simulateMove(level, state, 'right')
  expect(move.state.bits & BITS.plate).toBeTruthy()
  const stage = presentation(
    surface(254),
    () => {},
    () => {},
  )
  for (const reduced of [false, true]) {
    const step = vi.fn()
    const done = vi.fn()
    stage.show(level, state, { ...fresh().settings, reduced })
    stage.slide(move, 'right', step, done)
    stage.update(0, reduced ? 89 : 244)
    expect(step).not.toHaveBeenCalled()
    expect(done).not.toHaveBeenCalled()
    stage.update(0, 1)
    expect(step).toHaveBeenCalledOnce()
    expect(done).toHaveBeenCalledOnce()
  }
})

test('the full pompom stays above the boots throughout the victory jump', () => {
  const draw = mikaAtlas()
  const ctx = surface(64)
  for (const dir of ['down', 'right', 'up', 'left'] as const) {
    for (const [frame, jump] of [1, 2, -1, -4, -5, -3, -1, 0].entries()) {
      ctx.clearRect(0, 0, 64, 64)
      draw(ctx, 32, 32, dir, 'win', frame)
      const pixels = ctx.getImageData(0, 0, 64, 64).data
      const rows = Array.from({ length: 64 }, (_, y) => y).filter((y) =>
        pixels.subarray(y * 256, (y + 1) * 256).some(Boolean),
      )
      expect([rows[0], rows.at(-1)]).toEqual([12 + jump + (frame === 1 ? 1 : 0), 40 + jump])
    }
  }
})

test('animate every board on a real canvas and render the matching menus', async () => {
  const root = document.createElement('main')
  document.body.append(root)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 254
  const context = canvas.getContext('2d')!
  const paint = vi.fn()
  const stage = presentation(context, paint, () => {})
  const save = fresh()
  Object.assign(save.settings, { lang: 'fr', reduced: false })
  const audio = soundtrack()
  let now = 0
  let dispatch: Dispatch = () => {}
  const ui = createUI(root, levels, (a) => dispatch(a))
  const app = session(
    levels,
    save,
    {
      now: () => now,
      sound: audio.sound,
      music: audio.update,
      render: ui.render,
      view: { ...stage, pause: vi.fn(), destroy: vi.fn() },
      save: () => true,
      fullscreen: vi.fn(),
    },
    true,
  )
  dispatch = app.dispatch
  const click = (s: string) => root.querySelector<HTMLButtonElement>(s)!.click()
  const act = (a: string) => click('[data-action="' + a + '"]')
  act('recover')
  audio.unlock()
  act('credits')
  expect(root.querySelector('a')?.href).toContain('licenses.txt')
  act('back')
  act('settings')
  click('[data-value=en]')
  click('[data-tab=audio]')
  const slider = root.querySelector<HTMLInputElement>('[data-setting=music]')!
  slider.value = '23'
  slider.dispatchEvent(new Event('input', { bubbles: true }))
  expect(save.settings.music).toBe(23)
  click('[data-tab=other]')
  act('defaults')
  root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  expect(save.settings.music).toBe(23)
  act('defaults')
  act('back')
  act('defaults')
  act('defaults')
  expect(save.settings.music).toBe(50)
  act('reset')
  act('back')
  expect(root.querySelector('[role=tab][aria-selected=true]')?.id).toBe('tab-other')
  click('[data-tab=game]')
  expect(root.querySelector('[data-setting=pad]')).toBeNull()
  click('[data-tab=audio]')
  click('[data-setting=mute]')
  click('[data-setting=mute]')
  act('back')
  act('map')
  click('[data-chapter="2"]')
  expect(root.querySelector('[data-level="17"]:disabled')).toBeTruthy()
  click('[data-chapter="1"]')
  click('[data-level="1"]')
  for (let i = 0; i < 3; i++) {
    stage.update(0, 150)
    act('advance')
  }
  stage.update(0, 620)
  expect(app.model.moves).toBe(0)
  act('advance')
  expect(app.model.moves).toBe(0)
  dispatch('right')
  stage.update(0, 650)
  expect(app.model.moves).toBe(1)
  act('undo')
  dispatch('left')
  stage.update(0, 50)
  act('pause')
  act('back')
  const visited = new Set<string>()
  for (const level of levels) {
    expect(app.model.level.id).toBe(level.id)
    stage.update(0, 4050)
    for (let n = 0; n < 130 && app.model.screen !== 'result'; n++) {
      if (app.model.screen === 'route') act('toForest')
      for (let i = 0; i < 10 && app.model.screen === 'tutorial'; i++) act('advance')
      const board = app.model.level
      if (!visited.has(board.key!)) {
        visited.add(board.key!)
        const current = root.querySelector('.itinerary [aria-current]')
        if (level.next || level.interiors) {
          expect(current?.getAttribute('data-place'), board.key).toBe(
            board.room === 'school' ? 'school' : board.biome,
          )
          expect(root.querySelector('.hintbox')).toBeNull()
          if (board.room) expect(root.querySelector(`[data-task="${board.room}"]`), board.key).toBeTruthy()
          if (board.mechanics?.duo) expect(root.querySelector('.friends')?.textContent).toContain('0/2')
        } else expect(current, board.key).toBeNull()
      }
      // Rendering frames alone doesn't advance the session's traffic clock.
      const road = app.model.roadMs
      if (road !== undefined && road % 6000 >= 4000) {
        now += 6000 - (road % 6000)
        app.tick()
      }
      const dir = solve(app.model.level, app.model.state)![0]
      if (level.id % 4 === 0) {
        for (let count = 1; count <= 3; count++) {
          act('hint')
          stage.update(0, 120)
        }
        expect(app.model.hintDir).toBe(dir)
      }
      dispatch(dir)
      for (let i = 0; i < 50 && app.model.busy; i++) stage.update(0, 25)
      stage.update(0, 90)
      expect(app.model.busy).toBe(false)
    }
    expect(app.model.screen).toBe('result')
    if (level.next || level.interiors)
      expect(root.querySelector('.itinerary [data-place=school] .route-check')).toBeTruthy()
    expect(root.querySelector('.medal')?.getAttribute('aria-label')).toContain('3/3')
    act('next')
    if (level.id === 29) dispatch({ settings: { reduced: true } })
  }
  // The other branch at 162 is covered by the river reload test.
  expect(visited.size).toBe(394)
  expect(root.textContent).toContain('540 / 540')
  expect(paint.mock.calls.length).toBeGreaterThan(1000)
  expect(context.getImageData(40, 40, 1, 1).data[3]).toBe(255)
  act('home')
  act('continue')
  click('[data-level="180"]')
  expect(app.model.level.id).toBe(180)
  act('pause')
  audio.hide()
  root.remove()
}, 90000)

test('boot Phaser and route keyboard and visibility events', async () => {
  const root = document.createElement('div')
  root.id = 'app'
  document.body.append(root)
  localStorage.removeItem('school-is-cool:v2')
  localStorage.removeItem('school-is-cool:v2:backup')
  await import('../../src/main')
  await vi.waitFor(() => expect(root.dataset.screen).toBe('home'), { timeout: 10000 })
  root.querySelector<HTMLButtonElement>('[data-action=start]')!.click()
  for (let i = 0; i < 3; i++) root.querySelector<HTMLButtonElement>('[data-action=advance]')!.click()
  const key = (key: string, repeat = false) =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key, repeat }))
  expect(root.dataset.screen).toBe('tutorial')
  key('ArrowRight')
  expect(root.dataset.screen).toBe('play')
  key('u')
  key('a')
  key('z', true)
  key('q')
  key('w')
  key('u')
  key('h')
  key('Escape')
  expect(root.dataset.screen).toBe('pause')
  key('Escape')
  expect(root.dataset.screen).toBe('play')
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  document.dispatchEvent(new Event('visibilitychange'))
  expect(root.dataset.screen).toBe('pause')
  hidden.mockRestore()
  document.dispatchEvent(new Event('visibilitychange'))
  key('Escape')
  key('d')
  key('w')
  await vi.waitFor(() => expect(root.dataset.screen).toBe('result'), { timeout: 6000 })
  expect(root.querySelectorAll('canvas')).toHaveLength(1)
}, 20000)

test('a web release into a tunnel completes both physical steps and the teleport', () => {
  const level = levels[117].next!
  const state = { ...initial(level), x: 0, y: 1, bits: BITS.web }
  const move = simulateMove(level, state, 'down')
  expect(move.path.map((step) => step.tile)).toEqual(['o', 'o', '.'])
  const stage = presentation(surface(308), vi.fn(), vi.fn())
  const done = vi.fn()
  const step = vi.fn()
  stage.show(level, state, { ...fresh().settings, reduced: false })
  stage.slide(move, 'down', step, done)
  stage.update(0, 350)
  expect(step).not.toHaveBeenCalled()
  for (let i = 0; i < 20; i++) stage.update(0, 25)
  expect(step).toHaveBeenCalledTimes(3)
  expect(done).toHaveBeenCalledOnce()
})

test('the two sets of bollards move in opposite directions and settle immediately on restore', () => {
  const level = levels[156].next!.next!
  const ctx = surface(254)
  const scene = bollardScene(ctx, level)
  const first = initial(level)
  const move = simulateMove(level, { ...first, x: 0, y: 3 }, 'right')
  const heights = (time: number, bits: number) => {
    ctx.clearRect(0, 0, 254, 254)
    scene.draw(bits, time)
    return [3, 6].map((x) => {
      const pixels = ctx.getImageData(rim + x * tile + 7, rim + 3 * tile - 2, 1, 16).data
      return Array.from(pixels).filter((v, i) => i % 4 === 3 && v === 255).length
    })
  }
  const before = heights(0, first.bits)
  expect(before[0]).toBeLessThan(before[1])
  scene.step(
    move,
    move.path.find((step) => step.tile === 'd')!,
    0,
  )
  const mid = heights(80, move.state.bits)
  expect(mid[0]).toBeGreaterThan(before[0])
  expect(mid[1]).toBeLessThan(before[1])
  expect(heights(850, move.state.bits)).toEqual([...before].reverse())
  expect(heights(850, first.bits)).toEqual(before)
})

test('the school approach through the open bollards is a single slide with or without effects', () => {
  const level = levels[156].next!.next!
  const state = { ...initial(level), x: 0, y: 3 }
  const move = simulateMove(level, state, 'right')
  const stage = presentation(surface(254), vi.fn(), vi.fn())
  for (const reduced of [false, true]) {
    stage.show(level, state, { ...fresh().settings, reduced, effects: true })
    const step = vi.fn(),
      done = vi.fn()
    stage.slide(move, 'right', step, done)
    for (let n = 0; n < 50; n++) stage.update(0, 25)
    expect(step.mock.calls.map(([s]) => s.tile).join('')).toBe('..J.dH..')
    expect(done).toHaveBeenCalledOnce()
  }
})
