import type { Move } from '../contracts'

export const webPullMs = 360
export const webReleaseMs = 148
export const foxTravel = (move: Move) => Math.max(260, Math.min(1000, move.path.length * 129))
export const webTravel = (move: Move) =>
  webPullMs +
  (move.path.length > 1 ? webReleaseMs : 0) +
  move.path.filter((step) => step.teleport).length * 170
