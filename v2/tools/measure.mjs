import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const base = '/School-is-cool/'
const origin = 'http://127.0.0.1:4180'
const server = await preview({ base, preview: { host: '127.0.0.1', port: 4180, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ args: ['--mute-audio'] })
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, locale: 'fr-CA' })
  const issues = []
  p.on('pageerror', (e) => issues.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400 || !r.url().startsWith(origin + base)) issues.push(r.url())
  })
  const cdp = await p.context().newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 40,
    downloadThroughput: 1250000,
    uploadThroughput: 625000,
  })
  await p.goto(origin + base, { waitUntil: 'commit' })
  await p.waitForSelector('button[data-action=start]')
  const playable = await p.evaluate(() => performance.now())
  const transfer = await p.evaluate(async () => {
    await document.fonts.ready
    const art = new Image()
    art.src = './title.png'
    await art.decode()
    const entries = performance.getEntries().filter((e) => ['resource', 'navigation'].includes(e.entryType))
    return {
      paintedMs: Math.round(performance.now()),
      bytes: entries.reduce((sum, e) => sum + e.transferSize, 0),
    }
  })
  console.log({ chromium: browser.version(), playableMs: Math.round(playable), ...transfer })
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  })
  const shot = async (name) => {
    await p.waitForTimeout(500)
    await p.screenshot({ path: '.review/' + name + '.png' })
  }
  const click = (a) =>
    p
      .locator('[data-action="' + a + '"]:visible:not([inert] *)')
      .first()
      .click()
  await shot('home')
  await click('credits')
  await shot('credits')
  await click('back')
  await click('settings')
  await shot('settings')
  await click('back')
  await click('start')
  for (let i = 0; i < 3; i++) await click('advance')
  await shot('board')
  const frames = p.evaluate(
    () =>
      new Promise((done) => {
        const times = []
        function next(t) {
          times.push(t)
          if (times.length < 181) requestAnimationFrame(next)
          else done(times)
        }
        requestAnimationFrame(next)
      }),
  )
  for (const key of ['ArrowUp', 'ArrowDown', 'ArrowUp', 'ArrowDown', 'ArrowUp', 'ArrowDown']) {
    await p.keyboard.press(key)
    await p.waitForTimeout(350)
  }
  const stamps = await frames
  const dt = stamps
    .slice(1)
    .map((t, i) => t - stamps[i])
    .sort((a, b) => a - b)
  console.log({
    fps: (180000 / (stamps[180] - stamps[0])).toFixed(2),
    frameP95: dt[Math.floor(dt.length * 0.95)].toFixed(2),
  })
  const cycle = async () => {
    await p.keyboard.press('r')
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('ArrowUp')
    await p.waitForSelector('#app[data-screen=result]')
    await click('restart')
    await p.keyboard.press('Escape')
    await click('map')
    await p.locator('[data-level="1"]').click()
  }
  const heap = async () => {
    await cdp.send('HeapProfiler.collectGarbage')
    return (await cdp.send('Runtime.getHeapUsage')).usedSize
  }
  await cycle()
  const before = await heap()
  for (let i = 0; i < 10; i++) await cycle()
  const after = await heap()
  console.log({ before, after, heapDelta: after - before, cycles: 10 })
  assert.equal(await p.locator('canvas').count(), 1)
  await p.setViewportSize({ width: 390, height: 844 })
  await shot('phone')
  await p.goto(origin + base + 'v1/')
  await p.waitForSelector('#grid td')
  assert.deepEqual(issues, [])
  console.log('Project base path and V1 OK')
} finally {
  await browser?.close()
  await server.close()
}
