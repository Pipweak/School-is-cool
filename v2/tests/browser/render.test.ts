import { test, expect, vi } from 'vitest'
import { session } from '../../src/app/session'
import { fresh } from '../../src/app/save'
import { createUI } from '../../src/ui'
import { soundtrack } from '../../src/audio'
import { levels } from '../../src/levels'
import { lessonFor } from '../../src/app/lessons'
import { presentation } from '../../src/game/presentation'
import { BITS, initial, simulateMove, solve } from '../../src/core'
import type { Dispatch } from '../../src/contracts'
import { mikaAtlas } from '../../src/art/mika'
import { rim, surface, tile } from '../../src/art/pixels'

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
  let dispatch: Dispatch = () => {}
  const ui = createUI(root, levels, (a) => dispatch(a))
  const app = session(
    levels,
    save,
    {
      now: () => 0,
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
  for (let i = 0; i < 3; i++) act('advance')
  dispatch('left')
  stage.update(0, 50)
  act('pause')
  act('back')
  for (const level of levels) {
    expect(app.model.level.id).toBe(level.id)
    stage.update(0, 4050)
    for (let n = 0; n < 130 && app.model.screen !== 'result'; n++) {
      if (app.model.screen === 'route') act('toForest')
      if (app.model.screen === 'tutorial') lessonFor(app.model.level)!.forEach(() => act('advance'))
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
    expect(root.querySelector('.medal')?.getAttribute('aria-label')).toContain('3/3')
    act('next')
    if (level.id === 29) dispatch({ settings: { reduced: true } })
  }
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
