import { expect, test, vi } from 'vitest'
import { fresh } from '../../src/app/save'
import { rim, tile, surface } from '../../src/art/pixels'
import { BITS, initial, simulateMove } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { drawSluice } from '../../src/art/sluice'
import { levels, stages } from '../../src/levels'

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

test('sluice 146 keeps the river mouth open and ripples on both moving edges', () => {
  const level = levels[145].next!
  const ctx = surface(2 * rim + 9 * tile)
  const stage = presentation(ctx, vi.fn(), vi.fn())
  const start = { ...initial(level), x: 8, y: 2 }
  const settings = { ...fresh().settings, effects: true, reduced: false }
  const mouth = rim + 4 * tile
  const strip = (x: number, w: number) => ctx.getImageData(mouth + x, rim + 3 * tile + 5, w, 38).data
  const highlights = (x: number, w: number) =>
    Array.from(strip(x, w)).filter((c, i) => i % 4 === 0 && c > 135).length
  stage.show(level, start, settings)
  expect(highlights(-6, 7)).toBe(0)
  const move = simulateMove(level, start, 'left')
  stage.slide(move, 'left', vi.fn(), vi.fn())
  stage.update(0, 270)
  stage.update(0, 460)
  // At half-transfer both fronts have a bright wake inside the water.
  expect(highlights(36, 5)).toBeGreaterThan(0)
  expect(highlights(84, 5)).toBeGreaterThan(0)
  stage.update(0, 510)
  const edge = strip(0, 6)
  // The crest spills onto the first mint tile, leaving the rest playable.
  expect(edge.some((c, i) => i % 4 === 0 && c < 100)).toBe(true)
  expect(edge.some((c, i) => i % 4 === 0 && c > 220)).toBe(true)
  // Blue foam is visible, but no white ice cap separates the two surfaces.
  expect(strip(-8, 8).some((c, i) => i % 4 === 0 && c > 200)).toBe(false)
  stage.update(0, 350)
  expect(strip(0, 6)).not.toEqual(edge)
  const otherSide = { ...move.state, x: 5 }
  stage.show(level, otherSide, settings)
  stage.slide(simulateMove(level, otherSide, 'right'), 'right', vi.fn(), vi.fn())
  stage.update(0, 230)
  stage.update(0, 460)
  expect(highlights(25, 5)).toBeGreaterThan(0)
  expect(highlights(80, 5)).toBeGreaterThan(0)
  stage.update(0, 510)
  expect(highlights(-6, 7)).toBe(0)
})

const sluices = levels.flatMap((day) => [...stages(day)]).filter((l) => l.sluice)
test.each(sluices)('sluice $id draws the two arms on their playable cells only', (level) => {
  const gate = level.sluice!
  const ctx = surface(2 * rim + 9 * tile)
  for (const elapsed of [0, 460, 920]) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    drawSluice(ctx, gate, initial(level).bits ^ BITS.water, 1300, elapsed)
    for (let j = 1; j <= Math.max(gate.leftHeight, gate.rightHeight); j++) {
      for (let i = -gate.width; i <= gate.width; i++) {
        if (!i) continue
        const x = gate.x + i,
          y = gate.y + j
        const arm = level.rows[y][x]
        const data = ctx.getImageData(rim + x * tile, rim + y * tile, tile, tile).data
        if (!'QV'.includes(arm)) {
          expect(data.some((p) => p !== 0)).toBe(false)
        } else {
          const center = 4 * (tile + 1) * 12
          expect(data[center + 3]).toBe(255)
          if (elapsed !== 460) {
            const flooded = (arm === 'V') === gate.riverOnRight
            expect(data[center + 1] < 180).toBe(elapsed === 0 ? flooded : !flooded)
          }
        }
      }
    }
  }
})

test.each([141, 143, 146])(
  'sluice %i joins the deep current without an ice shelf over adjacent water or dock',
  (id) => {
    const level = sluices.find((l) => l.id === id)!
    const gate = level.sluice!
    const ctx = surface(2 * rim + 9 * tile)
    const stage = presentation(ctx, vi.fn(), vi.fn())
    stage.show(level, initial(level), fresh().settings)
    const sign = gate.riverOnRight ? -1 : 1
    const mouth = rim + (gate.x + 0.5 - sign * (gate.width + 0.5)) * tile
    const top = rim + (gate.y + 1) * tile
    const h = (gate.riverOnRight ? gate.rightHeight : gate.leftHeight) * tile
    const pixel = (dx: number, y: number) => ctx.getImageData(mouth + sign * dx, top + y, 1, 1).data
    for (let x = -10; x <= 8; x++) {
      const rgb = Array.from(pixel(x, h / 2).slice(0, 3)).join(',')
      // Deep water or a moving glint over it.
      expect(['23,83,144', '101,185,223']).toContain(rgb)
    }
    if (id !== 146) {
      // This part of the lower edge opens onto the bend (141) or dock (143).
      for (let x = 1; x <= 12; x++) expect(pixel(x, h - 1)[0]).toBeLessThan(120)
    }
  },
)
