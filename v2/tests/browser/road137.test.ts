import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { surface, rim, tile } from '../../src/art/pixels'
import { streetLayout, streetTraffic } from '../../src/art/road'
import { initial } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels, stages } from '../../src/levels'

const roads = levels.flatMap((day) => [...stages(day)]).filter((l) => l.road !== undefined)
test.each(roads)('road $id aligns both signals against the road in both motion modes', (level) => {
  const ctx = surface(254)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const y = rim + tile * level.road!
  const line = level.rows[level.road!]
  const pixel = (x: number, y: number) => Array.from(ctx.getImageData(x, y, 1, 1).data).slice(0, 3)
  for (const reduced of [false, true]) {
    stage.show(level, initial(level), { ...fresh().settings, reduced })
    for (const [ms, offset, color] of [
      [4000, 3, [255, 68, 61]],
      [6000, 13, [34, 237, 141]],
      [9000, 8, [255, 174, 23]],
    ] as const) {
      stage.clock!(ms)
      stage.update(0, 60)
      for (const [col, top] of [
        [line.indexOf('L'), y + tile],
        [line.lastIndexOf('L'), y - 16],
      ]) {
        const x = rim + tile * (col + 1) + 5
        expect(pixel(x, top + offset)).toEqual(color)
        expect(pixel(x, top)).toEqual([174, 196, 220])
        expect(pixel(x, top + 15)).toEqual([17, 26, 53])
        if (ms !== 4000) expect(pixel(x - 17, y + 9)).toEqual([255, 246, 223])
      }
    }
  }
})

test.each(roads)(
  'road $id keeps cars in the frame and clear of both crossings during pedestrian priority',
  (level) => {
    const ctx = surface(254)
    const street = streetLayout(level)!
    const clear = (x: number, w: number) =>
      !ctx.getImageData(x, street.middle - 11, w, 22).data.some((c) => c)
    for (let group = 0; group < 17; group++) {
      for (const ms of [0, 3999, 5000]) {
        ctx.clearRect(0, 0, 254, 254)
        streetTraffic(ctx, street, group * 6000 + ms, false)
        expect(clear(0, rim) && clear(254 - rim, rim)).toBe(true)
        expect(clear(rim, 216)).toBe(false)
        if (ms < 4000) for (const x of street.stripes) expect(clear(x - 10, 20)).toBe(true)
      }
    }
  },
)
