import type { Level } from '../src/contracts'

// Only the local Atlas and debug game use this copy. The shipped journey,
// record keys and the original forest are left intact.
export function withRaft86(levels: Level[]) {
  const day = levels[85]
  const river: Level = {
    ...day.next!,
    key: 'raft-86',
    ferry: { row: 4, left: 2, right: 6 },
    rows: ['..~~~~..', '...~~...', '...~~.#S', '...~~..#', '..F~~~F.', '#..~~~..', '.G~~~...', '...~~#..'],
    optimal: 11,
  }
  const preview = levels.slice()
  preview[85] = { ...day, next: river }
  return preview
}
