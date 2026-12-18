import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { ink, rim, surface, tile } from '../../src/art/pixels'
import { initial, simulateMove } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels } from '../../src/levels'
import { withRaft86 } from '../../tools/raft86'

const river = withRaft86(levels)[85].next!
const start = { ...initial(river), x: 6, y: 4 }
const move = simulateMove(river, start, 'left')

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
