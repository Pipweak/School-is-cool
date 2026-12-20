import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { surface } from '../../src/art/pixels'
import { streetTraffic } from '../../src/art/road'
import { initial } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels } from '../../src/levels'

test.each([false, true])('road 137 aligns both signals on the curb (reduced %s)', (reduced) => {
  const level = levels[136].next!.next!
  const ctx = surface(254)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  stage.show(level, initial(level), { ...fresh().settings, reduced })
  const pixel = (x: number, y: number) => Array.from(ctx.getImageData(x, y, 1, 1).data).slice(0, 3)
  for (const [ms, offset, color] of [
    [4000, 3, [255, 68, 61]],
    [6000, 13, [34, 237, 141]],
    [9000, 8, [255, 174, 23]],
  ] as const) {
    stage.clock!(ms)
    stage.update(0, 60)
    for (const [x, y] of [
      [96, 163],
      [216, 123],
    ]) {
      expect(pixel(x, y + offset)).toEqual(color)
      expect(pixel(x, y)).toEqual([174, 196, 220])
      expect(pixel(x, y + 15)).toEqual([17, 26, 53])
    }
  }
})

test('road 137 keeps cars inside the frame and off both crossings throughout pedestrian priority', () => {
  const ctx = surface(254)
  const clear = (x: number, w: number) => !ctx.getImageData(x, 140, w, 22).data.some((c) => c)
  for (let group = 0; group < 17; group++) {
    for (const ms of [0, 3000, 3999, 5000]) {
      ctx.clearRect(0, 0, 254, 254)
      streetTraffic(ctx, group * 6000 + ms, false)
      expect(clear(0, 19) && clear(235, 19)).toBe(true)
      expect(clear(19, 216)).toBe(false)
      if (ms < 4000) expect(clear(69, 20) && clear(189, 20)).toBe(true)
    }
  }
})
