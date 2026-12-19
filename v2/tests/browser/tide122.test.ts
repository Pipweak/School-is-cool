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
  const deck = () => ctx.getImageData(x + 2, y + height + 4, 20, 19).data
  ctx.drawImage(rink.background(0), 0, 0)
  const wood = deck()
  function exposed(phase: number, progress = 0) {
    ctx.drawImage(rink.background(phase * BITS.tide), 0, 0)
    rink.shore!(ctx, phase * BITS.tide, 1100, progress)
    expect(deck()).toEqual(wood)
    // At high tide the water connects straight across the tile boundary.
    // At low tide the ice bends below it, between the dock and the channel.
    if (!progress) {
      const join = ctx.getImageData(x + tile + 6, y + height - 4, 1, 9).data
      const bright = (row: number) => join[row * 4] > 100
      if (phase >= 3) expect([2, 3, 4, 5].some(bright)).toBe(false)
      else expect([3, 4, 5].some(bright)).toBe(true)
    }
    // Include the bevel extending into the permanent channel at low tide.
    const stride = width + 8
    const pixels = ctx.getImageData(x, y, stride, height).data
    // Measure the bright ice up to the first dark water pixel on each scanline.
    let count = 0
    for (let row = 4; row < height - 4; row++) {
      for (let col = 0; col < stride && pixels[(row * stride + col) * 4] > 100; col++) count++
    }
    return count / (height - 8)
  }
  const widths = [3, 4, 5, 0, 1, 2, 3].map((phase) => exposed(phase))
  expect(widths[0]).toBeLessThan(5)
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
