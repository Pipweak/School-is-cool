import type { Move } from '../contracts'

export const webPullMs = 360
export const webReleaseMs = 148
export const foxTravel = (move: Move) => Math.max(260, Math.min(1000, move.path.length * 129))
