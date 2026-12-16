import { expect, test, type Page } from '@playwright/test'
import { levels } from '../../src/levels'
import { solve } from '../../src/core'

const action = (p: Page, s: string) => p.locator('[data-action="' + s + '"]:visible:not([inert] *)').first()
const screen = (p: Page, s: string) =>
  expect(p.locator('#app')).toHaveAttribute('data-screen', s, { timeout: 15000 })
const shot = async (p: Page, name: string) =>
  p.screenshot({ scale: 'css', path: test.info().outputPath(name + '.png') })
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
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
  await screen(p, 'play')
})
test('pause and victory keep the rink and controls in place', async ({ page: p }, info) => {
  if (info.project.name === 'chromium') await p.setViewportSize({ width: 2560, height: 1271 })
  await action(p, 'start').click()
  await tips(p, 3)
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
  await p.keyboard.press('ArrowRight')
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

test('first six boards, pause, settings, hints and save', async ({ page: p }) => {
  await p.waitForTimeout(400)
  await shot(p, 'title')
  await action(p, 'settings').click()
  await shot(p, 'options')
  await p.locator('[data-value=en]').click()
  await expect(p.locator('html')).toHaveAttribute('lang', 'en')
  await p.locator('[data-setting=mute]').click()
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  await tips(p, 3)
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
    for (const d of solve(level)!) {
      await p.keyboard.press('Arrow' + d[0].toUpperCase() + d.slice(1))
      await expect(p.locator('#app')).toHaveAttribute('data-busy', 'false')
    }
    await screen(p, 'result')
  }
  await action(p, 'map').click()
  await shot(p, 'map')
  await expect(p.locator('[data-level="7"]')).toBeEnabled()
  await expect(p.locator('[data-level="8"]')).toBeDisabled()
})

test('school bell after resume leaves the board playable', async ({ page: p }) => {
  await action(p, 'start').click()
  await tips(p, 3)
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
  await p.keyboard.press('ArrowRight')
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

test('complete campaign with optimal records', async ({ page: p }) => {
  test.setTimeout(300000)
  await action(p, 'settings').click()
  await p.locator('[data-setting=reduced]').click()
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  await tips(p, 3)
  for (const level of levels) {
    if ([10, 19, 28, 32].includes(level.id)) await tips(p, level.id >= 28 ? 2 : 1)
    await screen(p, 'play')
    await expect(p.locator('canvas')).toBeVisible()
    if ([3, 12, 19, 26, 28, 32, 36].includes(level.id)) {
      await p.waitForTimeout(250)
      await shot(p, 'stage' + level.id)
    }
    for (const d of solve(level)!) {
      await p.keyboard.press('Arrow' + d[0].toUpperCase() + d.slice(1))
      await expect(p.locator('#app')).toHaveAttribute('data-busy', 'false')
    }
    await screen(p, 'result')
    await expect(p.locator('.paper .medal')).toHaveAttribute('aria-label', /3\/3/)
    await action(p, 'next').click()
  }
  await screen(p, 'ending')
  await expect(p.locator('.end-title')).toContainText('108 / 108')
  await shot(p, 'ending')
  await action(p, 'home').click()
  await p.reload()
  await action(p, 'continue').click()
  await screen(p, 'map')
  await p.locator('[data-level="36"]').click()
  await screen(p, 'play')
})

test('recovery, swipe, rotation and directional pad', async ({ page: p }, info) => {
  await action(p, 'settings').click()
  await p.locator('[data-setting=pad]').click()
  await p.keyboard.press('Escape')
  await action(p, 'start').click()
  await tips(p, 3)
  await p.waitForTimeout(250)
  await expect(p.locator('canvas')).toBeVisible()
  await shot(p, 'pad')
  const box = (await p.locator('canvas').boundingBox())!
  const x = box.x + box.width / 3,
    y = box.y + box.height / 2
  if (info.project.name === 'phone') {
    const cdp = await p.context().newCDPSession(p)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 75, y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + 75, y)
    await p.mouse.up()
  }
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '1')
  await action(p, 'up').click()
  await screen(p, 'result')
  await action(p, 'next').click()
  await p.setViewportSize({ width: 740, height: 360 })
  await p.waitForTimeout(350)
  await shot(p, 'landscape')
  await action(p, 'right').click()
  await action(p, 'up').click()
  await expect(p.locator('[data-moves]')).toHaveAttribute('data-moves', '2')
  await action(p, 'left').click()
  await screen(p, 'result')
  await p.evaluate(() => localStorage.setItem('school-is-cool:v2', 'bad'))
  await p.reload()
  await screen(p, 'recovery')
  await action(p, 'recover').click()
  await action(p, 'continue').click()
  await expect(p.locator('.location h2')).toHaveText(/sapin|pine/)
})
