import { chapters } from './classicChapters'

import type { Level } from '../contracts'

export const levels: Level[] = chapters.flatMap((part) =>
  part.boards.map(({ next, ...board }, index) => {
    const id = part.start + index
    return { ...board, id, next: next && { ...next, id } }
  }),
)
