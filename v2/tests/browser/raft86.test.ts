import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { board } from '../../src/art/landscape'
import { ink, rim, surface, tile } from '../../src/art/pixels'
import type { Level } from '../../src/contracts'
import { initial, simulateMove } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels } from '../../src/levels'

const river = levels[85].next!
const start = { ...initial(river), x: 6, y: 4 }
const move = simulateMove(river, start, 'left')

test('reflections follow each channel without spilling onto the ice or docks', () => {
  for (const day of levels) {
    for (let leg: Level | undefined = day; leg; leg = leg.next) {
      const level = leg.alternate ?? leg
      if (!level.ferry) continue
      const rink = board(level)
      const overlay = surface(rink.size)
      for (const ms of [0, 600, 1200, 1800]) rink.current!(overlay, ms)
      const pixels = overlay.getImageData(0, 0, rink.size, rink.size).data
      let glints = 0
      for (let i = 3; i < pixels.length; i += 4) {
        if (!pixels[i]) continue
        const pixel = (i - 3) / 4
        const x = Math.floor(((pixel % rink.size) - rim) / tile)
        const y = Math.floor((Math.floor(pixel / rink.size) - rim) / tile)
        if (level.rows[y]?.[x] !== '~') throw Error(`Stray reflection on day ${day.id} at ${x},${y}`)
        glints++
      }
      expect(glints).toBeGreaterThan(0)
      expect(overlay.globalAlpha).toBe(1)
    }
  }
})

test.each([false, true])('Mika and the raft stay together on the river (reduced motion %s)', (reduced) => {
  const ctx = surface(2 * rim + 8 * tile)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const done = vi.fn()
  const step = vi.fn()
  const colors = (column: number) => {
    const pixels = ctx.getImageData(rim + column * tile, rim + 4 * tile - 16, tile, tile + 16).data
    const set = new Set<string>()
    for (let i = 0; i < pixels.length; i += 4) {
      set.add('#' + [...pixels.slice(i, i + 3)].map((c) => c.toString(16).padStart(2, '0')).join(''))
    }
    return set
  }
  stage.show(river, start, { ...fresh().settings, reduced, effects: false })
  // Mika's cap and the red pennant cross the channel together.
  const rider = (x: number) => expect([...colors(x)]).toEqual(expect.arrayContaining([ink.sun, ink.coral]))
  rider(6)
  expect(colors(4).has(ink.coral)).toBe(false)
  stage.slide(move, 'left', step, done)
  const half = reduced ? 45 : 300
  stage.update(0, reduced ? half : 35 + half)
  rider(4)
  expect(colors(6).has(ink.coral)).toBe(false)
  expect(done).not.toHaveBeenCalled()
  stage.update(0, half)
  rider(2)
  expect(step.mock.calls.map(([s]) => s.x)).toEqual([5, 4, 3, 2])
  expect(done).toHaveBeenCalledOnce()
})
