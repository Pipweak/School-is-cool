import { chapters } from './chapters'

// Only the playable act is registered here. Later journeys will combine
// boards under a single objective and will need a different search state.
export const levels = chapters.flatMap((part) =>
  part.boards.map((board, index) => ({ ...board, id: part.start + index })),
)
