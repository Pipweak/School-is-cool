export type Dir = 'up' | 'right' | 'down' | 'left'
export type Pos = { x: number; y: number }
// . ice # rock S spawn G goal * snow ^>v< wind a,b switches A,B gates. Bits set = open.
export interface Level {
  id: number
  // Stable across insertions. Only standalone solver fixtures may omit this.
  key?: string
  rows: readonly string[]
  optimal: number
  title: [string, string]
  cue?: [string, string]
}
export interface State extends Pos {
  bits: number
  won: boolean
}
export interface Step extends Pos {
  bits: number
  tile: string
}
export interface Move {
  accepted: boolean
  state: State
  path: Step[]
  stop: 'goal' | 'wall' | 'snow' | 'blocked' | 'cycle'
}
export type Lang = 'fr' | 'en'
export interface Settings {
  lang: Lang
  master: number
  music: number
  fx: number
  mute: boolean
  reduced: boolean
  effects: boolean
  vibration: boolean
  pad: boolean
  timer: boolean
}
export type Screen =
  | 'tutorial'
  | 'home'
  | 'map'
  | 'play'
  | 'pause'
  | 'settings'
  | 'credits'
  | 'result'
  | 'ending'
  | 'reset'
  | 'recovery'
export interface Model {
  lesson: number
  lessonsReset: boolean
  screen: Screen
  level: Level
  state: State
  moves: number
  best: Record<number, number>
  times: Record<number, number>
  elapsed: number
  faster: boolean
  unlocked: number
  settings: Settings
  hint: number
  hintDir?: Dir
  busy: boolean
  storageError: boolean
  started: boolean
}
export type Command =
  | 'advance'
  | 'resetLessons'
  | Dir
  | 'start'
  | 'continue'
  | 'home'
  | 'map'
  | 'pause'
  | 'back'
  | 'settings'
  | 'credits'
  | 'restart'
  | 'undo'
  | 'hint'
  | 'next'
  | 'reset'
  | 'confirmReset'
  | 'defaults'
  | 'fullscreen'
  | 'recover'
  | 'discard'
export type Action = Command | { level: number } | { settings: Partial<Settings> }
export type Dispatch = (action: Action) => void
export interface SceneView {
  show(level: Level, state: State, settings: Settings): void
  slide(move: Move, dir: Dir, onStep: (s: Step) => void, done: () => void): void
  hint(strength: number, dir?: Dir, move?: Move): void
  bump(dir: Dir): void
  pause(paused: boolean): void
  victory(): void
  destroy(): void
}
export { chapter } from './levels/chapters'
export const classTime = (level: Level) => Math.max(30, level.optimal * 10) * 1000
export const bells = (moves: number, optimal: number) =>
  moves === optimal ? 3 : moves <= optimal + 2 ? 2 : 1
