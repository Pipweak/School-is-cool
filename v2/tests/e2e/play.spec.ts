import { expect, test, type Page } from '@playwright/test'
import { levels } from '../../src/levels'
import { atRaft, lessonFor } from '../../src/app/lessons'
import { visitFor } from '../../src/app/save'
import { initial, simulateMove, solve } from '../../src/core'
import { totalMoves, type Level } from '../../src/contracts'
import { chapters, villageLength } from '../../src/levels/chapters'

const action = (p: Page, s: string) => p.locator('[data-action="' + s + '"]:visible:not([inert] *)').first()
const screen = (p: Page, s: string) =>
  expect(p.locator('#app')).toHaveAttribute('data-screen', s, { timeout: 15000 })
const shot = async (p: Page, name: string) =>
  p.screenshot({ scale: 'css', path: test.info().outputPath(name + '.png') })
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  // Silence only the test page, even before the first click, after reload
  // and when testing unmute. Keep real Web Audio nodes and player settings.
  await page.addInitScript(() => {
    if (!window.AudioContext) return
    window.AudioContext = class extends AudioContext {
      constructor(options?: AudioContextOptions) {
        super(options)
        const silent = this.createGain()
        silent.gain.value = 0
        silent.connect(this.destination)
        Object.defineProperty(this, 'destination', { value: silent })
      }
    }
  })
  const list: string[] = []
  errors.set(page, list)
  page.on('pageerror', (e) => list.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') list.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) list.push(r.url() + r.status())
  })
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1:4177/') && !/^(blob|data):/.test(r.url())) list.push(r.url())
  })
  await page.goto('/')
  await screen(page, 'home')
  await page.evaluate(() => document.fonts.ready.then(() => true))
})
test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([])
})
test('title controls respond directly above the portrait artwork', async ({ page: p }, info) => {
  const touch = info.project.use.hasTouch
  const press = async (selector: string) => {
    const button = p.locator('.quick-actions ' + selector)
    if (touch) await button.tap()
    else await button.click()
  }
  await p.setViewportSize({ width: 390, height: 844 })
  const background = () =>
    p.locator('#app').evaluate((el) => getComputedStyle(el, '::before').backgroundImage)
  await expect.poll(background).toContain('title-portrait.png')
  const lang = await p.locator('html').getAttribute('lang')
  await press('.lang')
  await expect(p.locator('html')).toHaveAttribute('lang', lang === 'fr' ? 'en' : 'fr')
  await press('[data-setting=mute]')
  await expect(p.locator('.quick-actions [data-setting=mute]')).toHaveAccessibleName(
    /Activer le son|Turn sound on/,
  )
  if (await p.evaluate(() => document.fullscreenEnabled)) {
    await press('[data-action=fullscreen]')
    await expect.poll(() => p.evaluate(() => !!document.fullscreenElement)).toBe(true)
    await press('[data-action=fullscreen]')
    await expect.poll(() => p.evaluate(() => !!document.fullscreenElement)).toBe(false)
  }
  await p.setViewportSize({ width: 844, height: 390 })
  await expect.poll(background).toContain('/title.png')
  await press('.lang')
  await expect(p.locator('html')).toHaveAttribute('lang', lang!)
})

async function tips(p: Page, count: number) {
  for (let i = 0; i < count; i++) {
    await screen(p, 'tutorial')
    await action(p, 'advance').click()
  }
}
async function guidedSlide(p: Page) {
  await tips(p, 4)
  await screen(p, 'play')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
  await p.keyboard.press('ArrowRight')
  await idle(p)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '1')
}
test('tutorial survives rotation and keeps the clock and movement paused', async ({ page: p }, info) => {
  await p.setViewportSize({ width: 390, height: 844 })
  await action(p, 'start').click()
  await screen(p, 'tutorial')
  await expect(p.locator('#lesson-title')).toContainText('Mika')
  await p.keyboard.press('ArrowRight')
  await p.setViewportSize({ width: 667, height: 320 })
  await p.waitForTimeout(1100)
  await expect(p.locator('[data-elapsed]')).toHaveText(/^0+:00$/)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
  for (let i = 0; i < 3; i++) {
    await expect
      .poll(() => p.locator('.lesson p').evaluate((n) => n.scrollHeight <= n.clientHeight))
      .toBe(true)
    if (info.project.use.hasTouch) await action(p, 'advance').tap()
    else await action(p, 'advance').click()
  }
  await screen(p, 'tutorial')
  await p.keyboard.press('ArrowUp')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
  await p.keyboard.press('ArrowRight')
  await screen(p, 'play')
  await idle(p)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '1')
})
test('first morning opens with Mika and resumes only the unfinished tutorial', async ({ page: p }) => {
  // Observe the first visible game frame, before any in-game direction.
  const firstFrame = p.evaluate(
    () =>
      new Promise<string[]>((resolve) => {
        function sample() {
          const board = document.querySelector('.board canvas')
          if (!board?.getBoundingClientRect().width) return requestAnimationFrame(sample)
          resolve([
            document.getElementById('app')!.dataset.screen!,
            document.querySelector('#lesson-title')?.textContent ?? '',
          ])
        }
        requestAnimationFrame(sample)
      }),
  )
  await action(p, 'start').click()
  const [opened, title] = await firstFrame
  expect(opened).toBe('tutorial')
  expect(title).toContain('Mika')
  await expect(p.locator('.stats')).toBeVisible()
  await expect(p.locator('.controls')).toBeVisible()
  await expect(p.locator('.lesson button')).toHaveText('OK')
  const board = await p.locator('.board canvas').boundingBox()
  await tips(p, 2)
  const obstacle = await p.locator('#lesson-title').innerText()
  await p.reload()
  await action(p, 'continue').click()
  await expect(p.locator('#lesson-title')).toHaveText(obstacle)
  await action(p, 'advance').click()
  await p.waitForTimeout(2700)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
  await expect(p.locator('[data-elapsed]')).toHaveText(/^0+:00$/)
  await action(p, 'advance').click()
  await screen(p, 'play')
  expect(await p.locator('.board canvas').boundingBox()).toEqual(board)
  await p.keyboard.press('ArrowRight')
  await idle(p)
  await p.reload()
  await action(p, 'continue').click()
  await screen(p, 'play')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '1')
  await p.keyboard.press('r')
  await screen(p, 'play')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
})
test('pause and victory keep the rink and controls in place', async ({ page: p }, info) => {
  if (info.project.name === 'chromium') await p.setViewportSize({ width: 2560, height: 1271 })
  await action(p, 'start').click()
  await guidedSlide(p)
  await screen(p, 'play')
  const geometry = () =>
    p.locator('.stats, .board canvas, .controls').evaluateAll((nodes) =>
      nodes.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect()
        return [x, y, width, height]
      }),
    )
  await expect(p.locator('canvas')).toBeVisible()
  await p.waitForTimeout(300)
  const before = await geometry()
  expect(before).toHaveLength(3)
  await shot(p, 'before')
  await p.keyboard.press('Escape')
  await screen(p, 'pause')
  expect(await geometry()).toEqual(before)
  await action(p, 'back').click()
  await p.keyboard.press('ArrowUp')
  await screen(p, 'result')
  await p.waitForTimeout(500)
  expect(await geometry()).toEqual(before)
  await expect(p.locator('.rink')).toHaveAttribute('inert', '')
  await shot(p, 'after')
  await action(p, 'restart').click()
  await screen(p, 'play')
  expect(await geometry()).toEqual(before)
})

test('options tabs stay in place and work from the menu and pause', async ({ page: p }, info) => {
  await p.setViewportSize({ width: 375, height: 667 })
  await action(p, 'settings').click()
  const tab = (name: string) => p.locator('[data-tab="' + name + '"]')
  const open = async (name: string) => {
    if (info.project.use.hasTouch) await tab(name).tap()
    else await tab(name).click()
    await expect(tab(name)).toHaveAttribute('aria-selected', 'true')
    await expect(p.getByRole('tabpanel')).toHaveAttribute('id', 'preferences-' + name)
  }
  const paper = p.locator('.paper')
  const first = await paper.boundingBox()
  await expect(p.getByRole('tab')).toHaveCount(4)
  await expect(tab('game')).toBeFocused()
  await p.keyboard.press('ArrowLeft')
  await expect(tab('other')).toBeFocused()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowRight')
  await expect(tab('video')).toBeFocused()
  await p.keyboard.press('End')
  await expect(tab('other')).toBeFocused()
  for (const name of ['game', 'video', 'audio', 'other']) {
    await open(name)
    expect(await paper.boundingBox()).toEqual(first)
  }
  await action(p, 'credits').click()
  await screen(p, 'credits')
  await action(p, 'back').click()
  await expect(tab('other')).toHaveAttribute('aria-selected', 'true')
  await action(p, 'reset').click()
  await screen(p, 'reset')
  await p.keyboard.press('Escape')
  await expect(tab('other')).toHaveAttribute('aria-selected', 'true')
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  await guidedSlide(p)
  await p.keyboard.press('Escape')
  await action(p, 'settings').click()
  await expect(tab('game')).toHaveAttribute('aria-selected', 'true')
  await p.setViewportSize({ width: 667, height: 320 })
  await action(p, 'resetLessons').click()
  await expect(tab('game')).toBeInViewport()
  await open('audio')
  await p.locator('[data-setting=mute]').click()
  await expect(tab('audio')).toHaveAttribute('aria-selected', 'true')
  await action(p, 'back').click()
  await screen(p, 'pause')
  await action(p, 'home').click()
  await screen(p, 'home')
})

test('first six boards, pause, settings, hints and save', async ({ page: p }) => {
  await p.waitForTimeout(400)
  await shot(p, 'title')
  await action(p, 'settings').click()
  await shot(p, 'options')
  await p.locator('[data-value=en]').click()
  await expect(p.locator('html')).toHaveAttribute('lang', 'en')
  await p.locator('[data-tab=audio]').click()
  await p.locator('[data-setting=mute]').click()
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  await guidedSlide(p)
  await p.keyboard.press('u')
  await screen(p, 'play')
  await expect(p.locator('canvas')).toBeVisible()
  await p.waitForTimeout(320)
  await shot(p, 'first')
  await expect(p.locator('[data-bell]')).toHaveText('Bell 00:30')
  await expect(p.locator('[data-elapsed]')).toHaveText(/\d+:\d\d/)
  await p.keyboard.press('ArrowLeft')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
  for (let i = 0; i < 3; i++) await p.keyboard.press('h')
  await p.waitForTimeout(250)
  await shot(p, 'hint')
  await p.keyboard.press('r')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowUp')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '2')
  await p.keyboard.press('ArrowLeft')
  await screen(p, 'result')
  await p.waitForTimeout(550)
  await shot(p, 'result')
  await expect(p.locator('.finish-times')).toContainText('Best time')
  await action(p, 'next').click()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('u')
  await p.waitForTimeout(400)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '0')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Escape')
  await screen(p, 'pause')
  await action(p, 'back').click()
  await p.reload()
  await screen(p, 'home')
  await action(p, 'continue').click()
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '1')
  await p.keyboard.press('ArrowUp')
  await p.keyboard.press('ArrowLeft')
  await screen(p, 'result')
  for (const level of levels.slice(2, 6)) {
    await action(p, 'next').click()
    await skate(p, level)
    await screen(p, 'result')
  }
  await action(p, 'map').click()
  await shot(p, 'map')
  await expect(p.locator('[data-level="7"]')).toBeEnabled()
  await expect(p.locator('[data-level="8"]')).toBeDisabled()
  for (const [part, count] of [15, 15, 15, 20, 20, 16, 24, 20, 20, 15].entries()) {
    if (part) await p.locator(`[data-chapter="${part + 1}"]`).click()
    await expect(p.locator('.stage')).toHaveCount(count)
    await expect(p.locator('.chapter-total')).toContainText('/ ' + count * 3)
  }
  await expect(p.locator('[data-chapter="11"]')).toBeDisabled()
  await expect(p.locator('[data-level="180"]')).toBeDisabled()
})

test('school bell after resume leaves the board playable', async ({ page: p }) => {
  await action(p, 'start').click()
  await guidedSlide(p)
  await p.keyboard.press('Escape')
  await screen(p, 'pause')
  await p.evaluate(() => {
    const key = 'school-is-cool:v2'
    const data = JSON.parse(localStorage.getItem(key)!)
    data.save.elapsed = 29000
    localStorage.setItem(key, JSON.stringify(data))
  })
  await p.reload()
  await action(p, 'continue').click()
  await expect(p.locator('[data-bell]')).toHaveText(/Les cours commencent|Class has started/)
  await screen(p, 'play')
  await shot(p, 'bell')
  await p.keyboard.press('ArrowUp')
  await screen(p, 'result')
  await expect(p.locator('.finish-times')).toContainText('00:3')
  await expect(p.locator('.paper .medal')).toHaveAttribute('aria-label', /3\/3/)
  await action(p, 'restart').click()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowUp')
  await screen(p, 'result')
  await expect(p.locator('.new-time')).toBeVisible()
})

async function idle(p: Page) {
  const ready = await p.waitForFunction(() => document.getElementById('app')?.dataset.busy === 'false')
  await ready.dispose()
}

async function reloadStop(p: Page, expected: 'play' | 'tutorial' = 'play') {
  await screen(p, expected)
  const moves = await p.locator('[data-moves]').getAttribute('data-moves')
  await p.reload()
  await action(p, 'continue').click()
  await screen(p, expected)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', moves!)
}

async function waitLight(p: Page, phase: 'red' | 'green') {
  const signal = await p.waitForFunction(
    (light) => document.getElementById('app')?.dataset.light === light,
    phase,
    { timeout: 15000 },
  )
  await signal.dispose()
}

async function skate(p: Page, level: Level) {
  const lesson = lessonFor(level)
  if (level.id === 1) await guidedSlide(p)
  else if (lesson) await tips(p, lesson.length)
  await screen(p, 'play')
  await expect(p.locator('#app')).toHaveAttribute('data-biome', level.biome!)
  await expect(p.locator('#app')).toHaveAttribute('data-room', level.room ?? '')
  await expect(p.locator('canvas')).toBeVisible()
  if (lesson || (level.room && [65, 98, 134, 150, 166].includes(level.id))) {
    await shot(p, 'stage' + level.id + '-' + (level.room ?? level.biome))
  }
  let state = level.id === 1 ? simulateMove(level, initial(level), 'right').state : initial(level)
  let checkedRed = false
  for (const dir of solve(level, state)!) {
    const move = simulateMove(level, state, dir)
    const key = 'Arrow' + dir[0].toUpperCase() + dir.slice(1)
    if (move.path.some((s) => s.tile === 'L')) {
      if (level.id === 137 && !checkedRed) {
        // Observe a full phase change so this input lands at the start of red.
        await waitLight(p, 'green')
        await waitLight(p, 'red')
        const count = await p.locator('[data-moves]').getAttribute('data-moves')
        await p.keyboard.press(key)
        await waitLight(p, 'green')
        await expect(p.locator('#app')).toHaveAttribute('data-busy', 'false')
        await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', count!)
        checkedRed = true
      } else await waitLight(p, 'green')
    }
    await p.keyboard.press(key)
    await idle(p)
    if (atRaft(level, move.state)) await tips(p, 1)
    if (move.stop === 'pickup') {
      await expect(p.locator('#app')).toHaveAttribute('data-room', level.room!)
      const collectedGoal = p.locator(`.errands [data-task="${level.room}"] .route-check`)
      await expect(collectedGoal).toHaveCount(1)
      if (level.id === 65 || level.id === 174) {
        await reloadStop(p)
        await expect(collectedGoal).toHaveCount(1)
        await shot(p, 'open-door-' + level.id)
      }
    }
    // A visit is nested inside this board. Continue the exterior solution
    // from the very same stop, even if the entrance is on the final slide.
    const room = visitFor(level, state, move.state)
    if (room) {
      if (level.id === 65) await reloadStop(p, 'tutorial')
      await skate(p, room)
      if (!move.state.won) await expect(p.locator('#app')).toHaveAttribute('data-room', '')
    }
    state = move.state
  }
  if (level.id === 137 && level.biome === 'city') expect(checkedRed).toBe(true)
}

async function finishTrip(p: Page, level: Level) {
  const route: Level[] = []
  for (let leg: Level | undefined = level; leg; leg = leg.next) route.push(leg)
  for (const leg of route) {
    if (level.next || level.interiors) {
      await expect(p.locator('.itinerary > li')).toHaveCount(route.length + 1)
      await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', leg.biome!)
      await expect(p.locator('.hintbox')).toHaveCount(0)
    } else await expect(p.locator('.itinerary')).toHaveCount(0)
    await skate(p, leg)
    if (leg.alternate) {
      await screen(p, 'route')
      await action(p, 'toForest').click()
      await idle(p)
    }
  }
  await screen(p, 'result')
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', String(totalMoves(level)))
  await expect(p.locator('.paper .medal')).toHaveAttribute('aria-label', /3\/3/)
  await action(p, 'next').click()
}

test('complete Act I with optimal records and reach the bus', { tag: '@campaign' }, async ({ page: p }) => {
  test.setTimeout(480000)
  // Accelerated inputs otherwise schedule hundreds of overlapping Web Audio
  // effects. Exercise the real mute control to skip synthesis here too.
  await p.locator('.quick-actions [data-setting=mute]').click()
  await action(p, 'settings').click()
  await p.locator('[data-tab=video]').click()
  await p.locator('[data-setting=reduced]').click()
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  for (const level of levels.slice(0, villageLength)) await finishTrip(p, level)
  await tips(p, lessonFor(levels[villageLength])!.length)
  await screen(p, 'play')
  await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', 'village')
})

// Use the real save reader to start each chapter. This bounds the size of
// browser traces and allows CI to report the particular chapter that failed.
async function resumeAt(p: Page, id: number, reduced = true) {
  await p.locator('.quick-actions [data-setting=mute]').click()
  const completed = levels.slice(0, id - 1)
  const best = Object.fromEntries(completed.map((l) => [l.id, totalMoves(l)]))
  await p.evaluate(
    ({ best, id, reduced, previousKeys }) => {
      const key = 'school-is-cool:v2'
      const data = JSON.parse(localStorage.getItem(key)!)
      Object.assign(data.save, { best, started: true, id, seen: [] })
      data.save.settings.reduced = reduced
      if (previousKeys) {
        data.keys = previousKeys
        data.save.id = previousKeys.length
      }
      localStorage.setItem(key, JSON.stringify(data))
    },
    { id, best, reduced, previousKeys: id === villageLength + 1 ? completed.map((l) => l.key) : undefined },
  )
  await p.reload()
  await action(p, 'continue').click()
}

for (const chapter of chapters.filter((c) => c.act > 1)) {
  test(
    'Act ' + chapter.act + ' · ' + chapter.key + ' with optimal records',
    { tag: '@campaign' },
    async ({ page: p }) => {
      test.setTimeout(480000)
      await resumeAt(p, chapter.start)
      for (const level of levels.slice(chapter.start - 1, chapter.end)) await finishTrip(p, level)
      if (chapter.end !== levels.length) {
        await screen(p, lessonFor(levels[chapter.end]) ? 'tutorial' : 'play')
        return
      }
      await screen(p, 'ending')
      await expect(p.locator('.end-title')).toContainText('540 / 540')
      await shot(p, 'ending')
      await action(p, 'home').click()
      await p.reload()
      await action(p, 'continue').click()
      await screen(p, 'map')
      await p.locator('[data-level="180"]').click()
      await screen(p, 'play')
    },
  )
}

test('enter, collect, reload, find the front door and finish the school run', async ({ page: p }) => {
  await resumeAt(p, 65, false)
  await finishTrip(p, levels[64])
})

test('collect the library objective after the bus ride', async ({ page: p }) => {
  await resumeAt(p, 150)
  await finishTrip(p, levels[149])
})

test('the route never overlaps the clock, controls or playfield', async ({ page: p }) => {
  await resumeAt(p, 166)
  for (const [width, height] of [
    [1366, 768],
    [1080, 600],
    [1920, 1080],
    [390, 844],
    [320, 568],
  ]) {
    await p.setViewportSize({ width, height })
    await screen(p, 'play')
    const rail = p.locator('.itinerary')
    await expect(rail.locator('li')).toHaveCount(5)
    await expect(rail).toBeVisible()
    await expect
      .poll(async () => {
        const a = (await rail.boundingBox())!,
          b = (await p.locator('canvas').boundingBox())!
        return width > height ? a.x - b.x - b.width : a.y - b.y - b.height
      })
      .toBeGreaterThanOrEqual(-0.5)
    const rect = (await rail.boundingBox())!
    expect(rect.y + rect.height).toBeLessThanOrEqual(height)
    expect(rect.x + rect.width).toBeLessThanOrEqual(width)
    for (const area of ['.stats', '.tools', 'canvas']) {
      const b = (await p.locator(area).boundingBox())!
      expect(
        rect.y >= b.y + b.height ||
          rect.x >= b.x + b.width ||
          rect.y + rect.height <= b.y ||
          rect.x + rect.width <= b.x,
        area,
      ).toBe(true)
    }
    if (width === 1366) await shot(p, 'compact-route')
  }
})

for (const id of [30, 46, 80, 110, 122, 169, 170]) {
  test('itinerary follows the journey and resets after level ' + id, async ({ page: p }) => {
    await resumeAt(p, id)
    await finishTrip(p, levels[id - 1])
    const next = levels[id]
    if (next.next || next.interiors) {
      await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', next.biome!)
      await expect(p.locator('.itinerary .past')).toHaveCount(0)
    } else {
      await expect(p.locator('.itinerary')).toHaveCount(0)
      await expect(p.locator('.hintbox')).toHaveCount(1)
    }
  })
}

test('bus transition, checkpoint and both restart actions', async ({ page: p }) => {
  const bus = levels[villageLength]
  await resumeAt(p, bus.id, false)
  await expect(p.locator('.pad')).toHaveCount(0)
  await skate(p, bus)
  await tips(p, lessonFor(bus.next!)!.length)
  await expect(p.locator('canvas')).toHaveCount(1)
  await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', 'forest')
  await p.reload()
  await action(p, 'continue').click()
  await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', 'forest')
  await expect(action(p, 'undo')).toBeDisabled()
  await p.keyboard.press('Escape')
  await action(p, 'restart').click()
  await expect(p.locator('[data-moves]')).toHaveText(String(bus.optimal))
  await p.keyboard.press('Escape')
  await action(p, 'restartTrip').click()
  await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', 'village')
  await expect(p.locator('[data-moves]')).toHaveText('0')
})

test('the first river teaches boarding and awards three bells after the crossing', async ({ page: p }) => {
  await resumeAt(p, 86)
  await finishTrip(p, levels[85])
})

test('the second bus line stays on the river after reloading', async ({ page: p }) => {
  const trip = levels[161]
  await resumeAt(p, trip.id)
  await expect(p.locator('.itinerary .future').first()).toHaveAttribute('data-place', 'twoBuses')
  await skate(p, trip)
  await screen(p, 'route')
  await action(p, 'toRiver').click()
  await idle(p)
  await reloadStop(p)
  await expect(p.locator('.itinerary [aria-current]')).toHaveAttribute('data-place', 'river')
  await skate(p, trip.alternate!)
  await screen(p, 'result')
  await expect(p.locator('[data-moves]')).toHaveAttribute(
    'data-moves',
    String(trip.optimal + trip.alternate!.optimal),
  )
})

test('swipe-only controls keep the playfield full-sized on a phone', async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 568 })
  await resumeAt(p, 126)
  await screen(p, 'play')
  const width = () => p.locator('canvas').evaluate((el) => el.clientWidth)
  await expect.poll(width).toBeGreaterThanOrEqual(306)
  await expect(
    p.locator('.pad, [data-action=up], [data-action=down], [data-action=left], [data-action=right]'),
  ).toHaveCount(0)
  for (const [w, h, min] of [
    [320, 568, 306],
    [390, 844, 376],
    [667, 320, 308],
  ]) {
    await p.setViewportSize({ width: w, height: h })
    await expect.poll(width).toBeGreaterThanOrEqual(min)
    const controls = p.locator('.tool')
    await expect(controls).toHaveCount(4)
    for (const button of await controls.all()) await expect(button).toBeInViewport({ ratio: 0.99 })
    const edges = await p.evaluate(() => {
      const board = document.querySelector('canvas')!.getBoundingClientRect()
      return [...document.querySelectorAll('.tool')].every((el) => {
        const r = el.getBoundingClientRect()
        return r.width >= 44 && r.height >= 44 && (r.top >= board.bottom || r.left >= board.right)
      })
    })
    expect(edges).toBe(true)
  }
})

test('swipe through two levels, rotate and recover progress', async ({ page: p }, info) => {
  await action(p, 'settings').click()
  await expect(p.locator('[data-setting=pad]')).toHaveCount(0)
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  await tips(p, 3)
  await screen(p, 'tutorial')
  await p.waitForTimeout(250)
  await expect(p.locator('canvas')).toBeVisible()
  await shot(p, 'swipe')
  const touch = info.project.name === 'phone' ? await p.context().newCDPSession(p) : undefined
  async function swipe(dx: number, dy: number) {
    await expect(p.locator('#app')).toHaveAttribute('data-busy', 'false')
    const box = (await p.locator('canvas').boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    if (touch) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + dx, y: y + dy }],
      })
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    } else {
      await p.mouse.move(x, y)
      await p.mouse.down()
      await p.mouse.move(x + dx, y + dy)
      await p.mouse.up()
    }
  }
  await swipe(75, 0)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '1')
  await swipe(0, -75)
  await screen(p, 'result')
  await action(p, 'next').click()
  await p.setViewportSize({ width: 740, height: 360 })
  await p.waitForTimeout(350)
  await shot(p, 'landscape')
  await swipe(75, 0)
  await swipe(0, -75)
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '2')
  await swipe(-75, 0)
  await screen(p, 'result')
  await p.evaluate(() => localStorage.setItem('school-is-cool:v2', 'bad'))
  await p.reload()
  await screen(p, 'recovery')
  await action(p, 'recover').click()
  await action(p, 'continue').click()
  await expect(p.locator('.location h2')).toHaveText(/sapin|pine/)
})
