import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { surface, rim } from '../../src/art/pixels'
import { streetLayout, streetTraffic } from '../../src/art/road'
import { initial } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels, stages } from '../../src/levels'

const roads = levels.flatMap((day) => [...stages(day)]).filter((l) => l.road !== undefined)
test.each(roads)('road $id aligns all signals against the road in both motion modes', (level) => {
  const ctx = surface(254)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const marks = streetLayout(level)!.tracks.flatMap((t) => t.marks)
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
      for (const { fx: x, fy: top, x: cx, y: cy, vertical } of marks) {
        expect(pixel(x, top + offset)).toEqual(color)
        expect(pixel(x, top)).toEqual([174, 196, 220])
        expect(pixel(x, top + 15)).toEqual([17, 26, 53])
        if (ms !== 4000)
          expect(pixel(vertical ? cx - 3 : cx, vertical ? cy : cy - 3)).toEqual([255, 246, 223])
      }
    }
  }
})

test.each(roads)(
  'road $id keeps cars in the frame and clear of all crossings during pedestrian priority',
  (level) => {
    const ctx = surface(254)
    const street = streetLayout(level)!
    const clear = (x: number, y: number, w: number, h: number) =>
      !ctx.getImageData(x, y, w, h).data.some((c) => c)
    // Watch a car enter each zebra during red. A static road without traffic
    // would otherwise pass all the pedestrian clearance assertions.
    const passed = new Set<number>()
    for (let ms = 4000; ms < 6000; ms += 100) {
      ctx.clearRect(0, 0, 254, 254)
      streetTraffic(ctx, street, ms, false)
      for (const { marks } of street.tracks)
        for (const { x, y } of marks) if (!clear(x - 3, y - 3, 6, 6)) passed.add(y * 254 + x)
    }
    expect(passed.size).toBe(street.tracks.length * 2)
    for (let group = 0; group < 17; group++) {
      for (const ms of [0, 3999, 5000]) {
        ctx.clearRect(0, 0, 254, 254)
        streetTraffic(ctx, street, group * 6000 + ms, false)
        expect(
          clear(0, 0, 254, rim) &&
            clear(0, 235, 254, rim) &&
            clear(0, 0, rim, 254) &&
            clear(235, 0, rim, 254),
        ).toBe(true)
        for (const track of street.tracks) {
          if (ms < 4000) for (const { x, y } of track.marks) expect(clear(x - 10, y - 10, 20, 20)).toBe(true)
        }
      }
    }
  },
)
