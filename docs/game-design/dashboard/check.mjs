import { chromium } from '../../../v2/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const browser = await chromium.launch({ args: ['--mute-audio'] })
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 950 }, acceptDownloads: true })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  p.on('request', (r) => {
    if (!r.url().startsWith('file:')) errors.push(r.url())
  })
  p.setDefaultTimeout(3500)
  await p.goto(new URL('./index.html', import.meta.url).href)
  const shot = async (name) => p.screenshot({ path: join(tmpdir(), 'sic-' + name + '.png') })
  const click = (s) => p.click(s)
  const set = async (s, v) => {
    await p.fill(s, String(v))
    await p.press(s, 'Enter')
  }
  await shot('desktop')
  const result = await p.evaluate(() => {
    const c = studio.base(),
      a = studio.actual(reference, c),
      rs = studio.diagnose(studio.plan(c), c)
    return {
      measured: [
        a.length,
        a.flatMap((r) => r.legs).length,
        a[75].moves,
        ...a[76].legs.map((l) => l.moves),
        a.filter((r) => r.warnings.some((w) => w.includes('Bus sans'))).length,
      ],
      sim: [rs.length, rs.flatMap((r) => r.legs).length, rs.filter((r) => r.legs.some((l) => l.room)).length],
      mixed: rs.flatMap((r) => r.legs).flatMap((l) => studio.issues(l.tags)),
      missing: rs.flatMap((r) => r.warnings).filter((w) => /absente|inaccessible/.test(w)),
      first: [2, 3, 4].map((n) => rs.find((r) => r.legs.length === n)?.id),
      grades: [
        studio.aggregate([40, 40], 60),
        studio.aggregate([80, 40], 60),
        studio.rating('twins', 'traffic'),
        studio.rating('twins', 'detour'),
      ],
      alerts: rs.filter((r) => r.warnings.length).map((r) => r.id),
      cities: rs.filter((r) => r.legs.some((l) => l.tags.includes('twins'))).map((r) => r.id),
      repeated: rs.filter((r) => r.legs.length !== new Set(r.legs.map((l) => l.biome)).size).length,
      dates: rs.filter((r) => r.events.length).map((r) => r.id),
    }
  })
  console.log(result)
  assert.deepEqual(result.measured, [150, 224, 20, 7, 7, 56])
  assert.deepEqual(result.first, [46, 102, 154])
  assert.equal(result.sim[0], 180)
  assert.deepEqual(result.mixed, [])
  assert.deepEqual(result.missing, [])
  assert.equal(result.repeated, 0)
  assert.deepEqual(result.grades, [40, 72, 'X', 'X'])
  assert.ok(result.cities.includes(169))
  const variants = await p.evaluate(() =>
    [studio.base(), studio.variant()].map((c) => {
      const rs = studio.diagnose(studio.plan(c), c)
      const legs = rs.flatMap((r) => r.legs)
      return [
        rs.length,
        legs.length,
        legs.filter((l) => l.room).length,
        rs.filter((r) => r.warnings.length).length,
        rs.slice(44, 47).map((r) => r.difficulty),
        legs.flatMap((l) => studio.issues(l.tags)),
        rs.every((r) =>
          r.legs.every(
            (l, i) => !i || studio.biomes.indexOf(l.biome) > studio.biomes.indexOf(r.legs[i - 1].biome),
          ),
        ),
      ]
    }),
  )
  assert.deepEqual(variants, [
    [180, 324, 40, 38, [54, 43, 31], [], true],
    [180, 348, 40, 4, [54, 48, 45], [], true],
  ])
  await click('[data-mode="B"]')
  await click('[data-page="calendar"]')
  await p.check('#only')
  assert.deepEqual(await p.locator('.timeline button').allTextContents(), ['46', '86', '126', '166'])
  await click('[data-page=curve]')
  await click('#jump')
  await p.locator('[data-step="0"]').press('End')
  await click('.board button')
  await p.selectOption('#filter', 'forest')
  await p.selectOption('#metric', 'richness')
  await click('#jump')
  await click('[data-mode="A"]')
  await set('#level', 169)
  await p.locator('#edit3 summary').click()
  await click('#edit3 [value=traffic]')
  assert.match(await p.innerText('#detail'), /Exclu/)
  await click('[data-clear="169-3"]')
  await click('[data-page=matrix]')
  await click('[data-pair="3,twins,traffic"]')
  await shot('matrix')
  await click('[data-page=calendar]')
  await click('#dates summary')
  await p.selectOption('[data-place=cafe]', '3')
  assert.match(await p.innerText('.timeline'), /Ville encore inaccessible/)
  await set('[data-date=cafe]', 145)
  assert.doesNotMatch(await p.innerText('.timeline'), /Ville encore inaccessible/)
  await click('nav [data-page=settings]')
  await p.locator('[data-setting=peak]').press('End')
  await p.reload()
  assert.equal(await p.evaluate(() => configs.A.peak), 100)
  assert.equal(await p.evaluate(() => configs.B.peak), 80)
  for (const [mode, name, count] of [['live', 'csv', 225], ['B', 'csv', 349], ['A', 'json', 0]]) {
    await click('[data-mode="' + mode + '"]')
    await click('#export')
    const [d] = await Promise.all([p.waitForEvent('download'), click('#' + name)])
    assert.equal(await d.failure(), null)
    const content = await readFile(await d.path(), 'utf8')
    if (name === 'csv') assert.equal(content.split('\r\n').length, count)
    else {
      assert.equal(JSON.parse(content).A.peak, 100)
      await p.evaluate(() => {
        configs.A.peak = 7
      })
      p.once('dialog', (dialog) => dialog.accept())
      await p.setInputFiles('#file', await d.path())
      await p.waitForFunction(() => configs.A.peak === 100)
    }
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.evaluate(() => window.scrollTo(0, 0))
  await shot('mobile')
  for (const page of ['curve', 'calendar', 'matrix', 'settings']) {
    await click('nav [data-page=' + page + ']')
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, page)
  }
  assert.deepEqual(errors, [])
  console.log('OK', tmpdir())
} finally {
  await browser.close()
}
