import type { Level } from '../src/contracts'
import { BITS } from '../src/core'

// Same 14 + 13 moves as the published morning. The deep channel never drains.
export function withTide122(campaign: Level[]) {
  const day = campaign[121]
  const river: Level = {
    ...day.next!,
    key: 'tide-122',
    rows: [
      '..I.~~.#.',
      '....~~...',
      '.G...~..S',
      '...zz~~..',
      '..#zz~~..',
      '...zz~~.#',
      '...F~~F..',
      '....~~...',
      '....~~*..',
    ],
    ferry: { left: 3, right: 6, row: 6 },
    tidalBank: { x: 3, y: 3, width: 2, height: 3 },
    startBits: 3 * BITS.tide,
  }
  const preview = campaign.slice()
  preview[121] = { ...day, next: river }
  return preview
}
