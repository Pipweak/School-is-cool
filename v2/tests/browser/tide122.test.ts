import { expect, test } from 'vitest'
import { board } from '../../src/art/landscape'
import { rim, surface, tile } from '../../src/art/pixels'
import { BITS } from '../../src/core'
import { levels } from '../../src/levels'
import { withTide122 } from '../../tools/tide122'

test('the edge retreats and returns in three visible steps without covering the dock', () => {
  const river = withTide122(levels)[121].next!
  const bank = river.tidalBank!
  const rink = board(river)
  const ctx = surface(rink.size)
  const x = rim + bank.x * tile
  const y = rim + bank.y * tile
  const width = bank.width * tile
  const height = bank.height * tile
  function exposed(phase: number, progress = 0) {
    ctx.clearRect(0, 0, rink.size, rink.size)
    rink.shore!(ctx, phase * BITS.tide, 1100, progress)
    expect(ctx.getImageData(x, y + height, width, tile).data.some(Boolean)).toBe(false)
    const pixels = ctx.getImageData(x, y, width, height).data
    // Measure the bright ice up to the first dark water pixel on each scanline.
    let count = 0
    for (let row = 4; row < height - 4; row++) {
      for (let col = 0; col < width && pixels[(row * width + col) * 4] > 100; col++) count++
    }
    return count / (height - 8)
  }
  const widths = [3, 4, 5, 0, 1, 2, 3].map((phase) => exposed(phase))
  expect(widths[0]).toBeLessThan(3)
  expect(widths[3]).toBeGreaterThan(width - 4)
  for (let i = 0; i < 3; i++) {
    expect(widths[i]).toBeLessThan(widths[i + 1])
    expect(widths[i + 3]).toBeGreaterThan(widths[i + 4])
  }
  for (const phase of [5, 2]) {
    expect(exposed(phase, 0.5)).toBeGreaterThan(width / 3)
    expect(exposed(phase, 0.5)).toBeLessThan((2 * width) / 3)
  }
})
