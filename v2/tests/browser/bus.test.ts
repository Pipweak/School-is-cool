import { expect, test, vi } from 'vitest'
import { busAnimation, busTiming, foxAside } from '../../src/art/bus'
import { rim, surface, tile } from '../../src/art/pixels'
import { initial, simulateMove, solve } from '../../src/core'
import { levels, stages } from '../../src/levels'

test('every bus drives right at both ends, even beside walls or the edge of the board', () => {
  const ctx = surface(256)
  const draw = vi.spyOn(ctx, 'drawImage')
  const now = vi.spyOn(performance, 'now').mockReturnValue(0)
  const stopAt = (x: number, y: number) => ({ x: rim + (x + 0.5) * tile, y: rim + (y + 0.5) * tile })
  try {
    for (const first of levels)
      for (const level of stages(first)) {
        if (level.room) continue
        const bus = busAnimation(ctx)
        let state = initial(level)
        function position(ms: number) {
          now.mockReturnValue(ms)
          const stop = stopAt(state.x, state.y)
          draw.mockClear()
          bus.draw(level, state, stop, ms, true)
          const last = draw.mock.calls.at(-1)!
          expect(last[2]).toBe(stop.y - tile / 2)
          return Number(last[1]) - stop.x + tile / 2
        }
        if (level.stage !== 1) {
          now.mockReturnValue(0)
          bus.begin('arrival')
          expect(position(0)).toBe(-tile)
          expect(position(busTiming.arrive * 0.45)).toBe(0)
          expect(position(busTiming.arrive)).toBe(tile)
        }
        if (level.next) {
          for (const d of solve(level)!) state = simulateMove(level, state, d).state
          now.mockReturnValue(0)
          bus.begin('departure')
          expect(position(0)).toBe(0)
          expect(position(busTiming.depart * 0.8)).toBeGreaterThan(0)
          expect(position(busTiming.depart)).toBe(tile)
          if (state.fox === state.y * level.rows[0].length + state.x + 1 && level.id === 126)
            expect(foxAside(level, state)).toBeDefined()
        }
      }
  } finally {
    now.mockRestore()
    draw.mockRestore()
  }
})

test('the first bus moves one tile and fades at each end of the trip', () => {
  const village = levels[45]
  const forest = village.next!
  const canvas = surface(230)
  const bus = busAnimation(canvas)
  const stop = { x: rim + 4.5 * tile, y: rim + 4.5 * tile }
  const spawn = { x: stop.x, y: rim + tile / 2 }
  const now = vi.spyOn(performance, 'now').mockReturnValue(0)
  function sample(ms: number, arrival = false) {
    now.mockReturnValue(ms)
    canvas.clearRect(0, 0, 230, 230)
    const level = arrival ? forest : village
    const hidden = bus.draw(level, initial(level), stop, ms, true)
    const center = arrival ? spawn : stop
    function alpha(offset: number) {
      const pixels = canvas.getImageData(center.x + (offset - 0.5) * tile, center.y - tile / 2, tile, tile)
      let max = 0
      for (let i = 3; i < pixels.data.length; i += 4) max = Math.max(max, pixels.data[i])
      return max
    }
    return { hidden, left: alpha(-1), middle: alpha(0), right: alpha(1) }
  }
  try {
    expect(sample(0)).toEqual({ hidden: false, left: 0, middle: 255, right: 0 })
    bus.begin('departure')
    const departure = sample(busTiming.depart * 0.8)
    expect(departure.hidden).toBe(true)
    expect(departure.right).toBeGreaterThan(0)
    expect(departure.right).toBeLessThan(255)
    expect(sample(busTiming.depart).middle).toBe(0)
    bus.begin('arrival', busTiming.slide)
    const start = busTiming.depart + busTiming.slide
    expect(sample(start, true).middle).toBe(0)
    const arrival = sample(start + busTiming.arrive * 0.1, true)
    expect(arrival.left).toBeGreaterThan(0)
    expect(arrival.left).toBeLessThan(255)
    expect(sample(start + busTiming.arrive * 0.45, true).middle).toBe(255)
    expect(sample(start + busTiming.arrive, true)).toEqual({ hidden: false, left: 0, middle: 0, right: 0 })
  } finally {
    now.mockRestore()
  }
})
