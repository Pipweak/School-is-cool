export type Dir = 'up' | 'right' | 'down' | 'left'
export type Pos = { x: number; y: number }
export type Biome = 'village' | 'forest' | 'river' | 'city'
export const hasMedallions = (journey: Level) => !!(journey.next || journey.interiors)
export type Room = 'home' | 'bakery' | 'cafe' | 'grandma' | 'library' | 'school'
export function trafficLight(elapsedMs: number) {
  const phase = elapsedMs % 6000
  return phase < 3000 ? 'green' : phase < 4000 ? 'flash' : 'red'
}
// . ice # rock S spawn G goal * snow ^>v< wind a,b switches A,B gates. Bits set = open.
export type Mechanic = 'snowman' | 'lift' | 'log' | 'web' | 'ice' | 'fox' | 'duo' | 'bollards'
export interface Level {
  drift?: Dir
  mechanics?: Partial<Record<Mechanic, boolean>>
  // Legacy horizontal row, or ordered paths of cell indices (ends and bends).
  road?: number | readonly (readonly number[])[]
  sluice?: {
    x: number
    y: number
    width: number
    leftHeight: number
    rightHeight: number
    riverOnRight: boolean
  }
  id: number
  // Stable across insertions. Only standalone solver fixtures may omit this.
  key?: string
  rows: readonly string[]
  optimal: number
  title: [string, string]
  cue?: [string, string]
  biome?: Biome
  // Opt-in horizontal crossing. Ordinary F tiles keep their original behaviour.
  ferry?: { row: number; left: number; right: number }
  // Contiguous shallows adjoining the permanent channel and one dock.
  tidalBank?: Pos & { width: number; height: number }
  ordered?: boolean
  // Each board carries its own optimum. Reaching the bus starts the next board.
  next?: Level
  startBits?: number
  // Outdoor mission tile → playable interior. School opens at G after the bag pickup.
  interiors?: Record<string, Level & { room: Room }>
  // Visiting a shop ends the outdoor glide on its own square.
  stopAtDoor?: boolean
  room?: Room
  stage?: number
  alternate?: Level
  target?: number
}
export interface State extends Pos {
  crate?: number
  fox?: number
  ice?: number
  twin?: number
  bits: number
  won: boolean
}
export interface Step extends Pos {
  teleport?: boolean
  bits: number
  tile: string
}
export interface Move {
  sailing?: boolean
  twinPath?: Step[]
  // A reflected round trip can have a visible path without consuming a turn.
  accepted: boolean
  state: State
  path: Step[]
  refusal?: 'useCrosswalk' | 'lightStop' | 'tideRising' | 'tideClosed'
  // First flooded square ahead, whether Mika can advance to the edge or not.
  unsafeStop?: Pos
  blockedTurn?: Dir
  entrance?: string
  stop: 'goal' | 'pickup' | 'wall' | 'snow' | 'blocked' | 'cycle'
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
  timer: boolean
}
export type Screen =
  | 'route'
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
  journey: Level
  outside?: { level: Level; state: State }
  transferring: boolean
  legMoves: number
  lesson: number
  lessonsReset: boolean
  screen: Screen
  level: Level
  state: State
  moves: number
  best: Record<number, number>
  times: Record<number, number>
  elapsed: number
  roadMs?: number
  faster: boolean
  unlocked: number
  settings: Settings
  warning?: 'deadEnd' | 'redLight' | 'waitingGreen' | Move['refusal']
  exits?: Dir[]
  hint: number
  hintDir?: Dir
  busy: boolean
  storageError: boolean
  started: boolean
}
export type Command =
  | 'toForest'
  | 'toRiver'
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
  | 'restartTrip'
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
  firstMorning?(step: number, preview: Move): void
  greet?(): void
  clock?(elapsedMs: number, waiting?: Dir): void
  transfer?(level: Level, state: State, settings: Settings, done: () => void, irisFrom?: Pos): void
  show(level: Level, state: State, settings: Settings): void
  slide(move: Move, dir: Dir, onStep: (s: Step) => void, done: () => void): void
  hint(strength: number, dir?: Dir, move?: Move): void
  bump(dir: Dir): void
  pause(paused: boolean): void
  victory(): void
  destroy(): void
}
export { chapter } from './levels/chapters'
export function totalMoves(level: Level): number {
  const onward = level.next ? totalMoves(level.next) : 0
  return (
    level.optimal +
    Object.values(level.interiors ?? {}).reduce((sum, room) => sum + room.optimal, 0) +
    (level.alternate ? Math.min(onward, totalMoves(level.alternate)) : onward)
  )
}
export const classTime = (level: Level) => Math.max(30, totalMoves(level) * 10) * 1000
export const bells = (moves: number, optimal: number) =>
  moves === optimal ? 3 : moves <= optimal + 2 ? 2 : 1
