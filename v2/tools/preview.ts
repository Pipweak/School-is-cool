import type { Dir, Level, Mechanic, Move, State } from '../src/contracts'
import { BITS, initial, simulateMove, solve } from '../src/core'
import { visitFor } from '../src/app/save'

export const references: Record<number, Mechanic> = {
  24: 'snowman',
  55: 'lift',
  60: 'log',
  94: 'web',
  106: 'ice',
  118: 'fox',
  169: 'duo',
}

// These three pieces influence alternative routes without being touched
// on the shortest one. Keep the previews reproducible with real inputs.
const detours: Record<string, Dir[]> = {
  '100-snowman': ['right'],
  '167-ice': ['left', 'right', 'left', 'up', 'right', 'down', 'left'],
  '178-ice': [
    'up',
    'down',
    'up',
    'down',
    'left',
    'down',
    'right',
    'up',
    'left',
    'down',
    'left',
    'up',
    'left',
    'left',
    'down',
  ],
}

export function interacts(piece: Mechanic, before: State, move: Move) {
  if (!move.accepted) return false
  switch (piece) {
    case 'snowman':
      return !!((move.state.bits ^ before.bits) & BITS.broken)
    case 'lift':
      return !!(move.state.bits & BITS.plate)
    case 'ice':
      return move.path.at(-1)?.tile === 'I'
    case 'web':
      return !!(move.state.bits & BITS.web)
    case 'log':
      return move.path.some((p) => '/%'.includes(p.tile))
    case 'fox':
      return move.state.fox !== before.fox
    case 'bollards':
      return !!((move.state.bits ^ before.bits) & BITS.diverted)
    case 'duo':
      return !!move.twinPath
  }
}

type Preview = { prefix: Dir[]; dir: Dir; follow?: Dir; shortExit?: boolean; slide: number }

export function approaches(level: Level, piece: Mechanic) {
  const previews: Preview[] = []
  const prefix: Dir[] = []
  let state = initial(level)
  const route = detours[level.id + '-' + piece] ?? solve(level) ?? []
  for (const [index, dir] of route.entries()) {
    const move = simulateMove(level, state, dir)
    if (piece === 'bollards') {
      // Keep every switch on the route, including the return from the library.
      if (interacts(piece, state, move)) previews.push({ prefix: prefix.slice(), dir, slide: index + 1 })
    } else if (interacts(piece, state, move)) {
      const next = move.state
      const dirs = ['up', 'right', 'down', 'left'] as const
      const follow = dirs.find((d) => {
        const action = simulateMove(level, next, d)
        if (!action.accepted) return false
        if (piece === 'ice') return action.state.ice !== next.ice
        if (piece === 'web') return action.path.filter((s) => !s.teleport).length === 2
        return false
      })
      const shortExit = piece === 'web' && !follow
      const exit =
        shortExit || piece === 'fox' ? dirs.find((d) => simulateMove(level, next, d).accepted) : follow
      return [{ prefix, dir, follow: exit, shortExit, slide: index + 1 }]
    }
    prefix.push(dir)
    const room = visitFor(level, state, move.state)
    if (room) prefix.push(...(solve(room) ?? []))
    state = move.state
  }
  if (previews.length) return previews
  throw Error('No approach for ' + piece + ' on ' + level.key)
}
