import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { rim, tile, surface } from '../../src/art/pixels'
import { initial, simulateMove } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels } from '../../src/levels'

test.each([false, true])('sluice 146 transfers and resets on undo (reduced %s)', (reduced) => {
  const level = levels[145].next!
  const state = { ...initial(level), x: 8, y: 2 }
  const ctx = surface(2 * rim + 9 * tile)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const settings = { ...fresh().settings, effects: true, reduced }
  const banks = () =>
    [5, 7].map((x) => ctx.getImageData(rim + x * tile + 12, rim + 3 * tile + 12, 1, 1).data[0] > 110)
  stage.show(level, state, settings)
  expect(banks()).toEqual([false, true])
  stage.slide(simulateMove(level, state, 'left'), 'left', vi.fn(), vi.fn())
  stage.update(0, 270)
  if (!reduced) expect(banks()).toEqual([false, true])
  stage.update(0, 470)
  stage.update(0, 510)
  expect(banks()).toEqual([true, false])
  stage.show(level, state, settings)
  expect(banks()).toEqual([false, true])
})
