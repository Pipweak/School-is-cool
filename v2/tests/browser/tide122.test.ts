import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { board } from '../../src/art/landscape'
import { ink, rim, surface, tile } from '../../src/art/pixels'
import { BITS, initial, simulateMove, solve } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels, stages } from '../../src/levels'

const river = levels[121].next!
const bank = river.tidalBank!

const tides = levels.flatMap((day) => [...stages(day)]).filter((l) => l.tidalBank)

test.each([false, true])(
  'day 132 warns before a refusal and clears the sign on departure (reduced %s)',
  (reduced) => {
    const level = tides.find((l) => l.id === 132)!
    const state = { ...initial(level), x: 4, y: 5, bits: BITS.raft + 2 * BITS.tide }
    const ctx = surface(2 * rim + level.rows.length * tile)
    const stage = presentation(ctx, vi.fn(), vi.fn())
    const settings = { ...fresh().settings, effects: !reduced, reduced }
    const corner = () => {
      const at = rim + 4 * tile + 1
      const [r, g, b] = ctx.getImageData(at, at, 1, 1).data
      return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
    }
    stage.show(level, state, settings)
    expect(corner()).toBe(ink.saffron)
    const blocked = simulateMove(level, state, 'up')
    expect(blocked.unsafeStop).toEqual({ x: 4, y: 4 })
    expect(blocked.state).toBe(state)
    stage.bump('up')
    stage.update(0, 50)
    expect(corner()).toBe(ink.coral)
    stage.slide(simulateMove(level, state, 'left'), 'left', vi.fn(), vi.fn())
    stage.update(0, 50)
    expect([ink.saffron, ink.coral]).not.toContain(corner())
    stage.show(level, state, settings)
    expect(corner()).toBe(ink.saffron)
  },
)
test.each(tides)('tide $id animates on its bank and preserves both docks', (level) => {
  const { x, y, width, height } = level.tidalBank!
  const { left, right, row } = level.ferry!
  const rink = board(level)
  const ctx = surface(rink.size)
  const deck = (col: number) => ctx.getImageData(rim + col * tile + 2, rim + row * tile + 4, 20, 19).data
  ctx.drawImage(rink.background(0), 0, 0)
  const timber = [deck(left), deck(right)]
  const east = level.rows[y].indexOf('~') < x
  function draw(phase: number, progress: number) {
    const bits = phase * BITS.tide
    ctx.drawImage(rink.background(bits), 0, 0)
    rink.shore!(ctx, bits, 800, progress)
    expect([deck(left), deck(right)]).toEqual(timber)
    const pixels = ctx.getImageData(rim + x * tile, rim + y * tile, width * tile, height * tile).data
    return (depth: number, along: number) => {
      const col = Math.floor((east ? width - depth : depth) * tile)
      const i = (Math.floor(along * tile) * width * tile + col) * 4
      return pixels[i + 1] > pixels[i + 2]
    }
  }
  for (let phase = 0; phase < 6; phase++) {
    const green = draw(phase, 0)
    for (let i = 0; i < width; i++)
      for (let j = 0; j < height; j++) expect(green(i + 0.5, j + 0.5)).toBe(phase < 3)
  }
  for (const phase of [2, 5]) {
    const green = draw(phase, 0.5)
    expect(green(width / 4, height / 2)).toBe(true)
    expect(green((3 * width) / 4, height / 2)).toBe(false)
  }
})

function scene() {
  const ctx = surface(2 * rim + river.rows.length * tile)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const settings = { ...fresh().settings, reduced: false, effects: true }
  function ice() {
    return [0, 1].map((column) => {
      const x = rim + (bank.x + column + 0.5) * tile
      const y = rim + (bank.y + 1.5) * tile
      // Bright wave crests are blue, the exposed ice is mint green.
      const [, green, blue] = ctx.getImageData(x, y, 1, 1).data
      return green > 200 && green > blue
    })
  }
  return { stage, settings, ice }
}

test.each([3, 6])('slide %i releases input while the shoreline is still moving', (turn) => {
  const { stage, settings, ice } = scene()
  const route = solve(river)!
  const from = route.slice(0, turn - 1).reduce((s, d) => simulateMove(river, s, d).state, initial(river))
  const move = simulateMove(river, from, route[turn - 1])
  const next = simulateMove(river, move.state, route[turn])
  const done = vi.fn()
  stage.show(river, from, settings)
  stage.slide(move, route[turn - 1], vi.fn(), () => stage.slide(next, route[turn], vi.fn(), done))
  stage.update(0, move.sailing ? 535 : 305)
  const dry = turn === 6
  expect(ice()).toEqual([dry, dry])
  stage.update(0, 310)
  expect(done).toHaveBeenCalledOnce()
  expect(ice()).toEqual([true, false])
  stage.update(0, 310)
  expect(ice()).toEqual([!dry, !dry])
})

test('ice clears ahead of a direct departure from the dock and undo cancels the animation', () => {
  const { stage, settings, ice } = scene()
  const dock = { ...initial(river), x: 6, y: 6, bits: 5 * BITS.tide }
  const raft = simulateMove(river, dock, 'left')
  const up = simulateMove(river, raft.state, 'up')
  expect(up.path[0].tile).toBe('z')
  stage.show(river, dock, settings)
  stage.slide(raft, 'left', vi.fn(), vi.fn())
  stage.update(0, 535)
  stage.slide(up, 'up', vi.fn(), vi.fn())
  stage.update(0, 100)
  expect(ice()).toEqual([true, true])
  stage.show(river, dock, settings)
  stage.slide(raft, 'left', vi.fn(), vi.fn())
  stage.update(0, 535)
  stage.update(0, 310)
  expect(ice()).toEqual([true, false])
  stage.show(river, dock, settings)
  stage.update(0, 650)
  expect(ice()).toEqual([false, false])
})

test('the edge retreats and returns in three visible steps without covering the dock', () => {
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
