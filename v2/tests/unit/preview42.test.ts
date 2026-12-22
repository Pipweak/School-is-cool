import { test, expect } from 'vitest'
import { debugSave, approachTile } from '../../tools/debug-game'
import { replayTrip } from '../../src/app/save'
import { levels, stages } from '../../src/levels'
import { simulateMove } from '../../src/core'

test.each([
  [46, 'village', 'G', 'up'],
  [70, 'forest', 'h', 'right'],
  [110, 'grandma', 'G', 'up'],
  [141, 'river', 'q', 'left'],
  [166, 'city', 'k', 'down'],
  [174, 'bakery', 'E', 'right'],
] as const)('preview %i reaches the named tile in one real move', (id, place, tile, direction) => {
  const first = levels[id - 1]
  const board = [...stages(first)].find((b) => (b.room ?? b.biome) === place)!
  const save = debugSave(levels, new URLSearchParams({ debug: String(id), board: board.key! }))
  expect(approachTile(first, save, tile)).toBe(direction)
  const resumed = replayTrip(first, save.route, save.branch)!
  expect(resumed.level).toBe(board)
  expect(simulateMove(board, resumed.state, direction).path.map((p) => p.tile)).toContain(tile)
})
