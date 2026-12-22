import { totalMoves, type Dir, type Level, type Move, type Settings, type State } from '../contracts'
import { initial, pickupBit, simulateMove } from '../core'
import { chapters } from '../levels/classicChapters'

export const curbCommands = { up: 'curbUp', down: 'curbDown', left: 'curbLeft', right: 'curbRight' } as const

export type Save = {
  settings: Settings
  best: Record<number, number>
  id: number
  started: boolean
  // A red light can end a slide at the curb. Replay must reproduce
  // that stop without consulting the current phase of the signal.
  route: (Dir | (typeof curbCommands)[Dir])[]
  // The command waiting at a crossing is not part of the completed route yet.
  waiting?: Dir
  roadMs?: number
  branch?: 'forest' | 'river'
  elapsed?: number
  seen?: (number | string)[]
  morningStep?: number
  legacyRecords?: { best: Record<number, number>; times: Record<number, number> }
  retiredRecords?: Record<string, { moves: number; time?: number }>
  importedUnlock?: number
  times: Record<number, number>
}

const KEY = 'school-is-cool:v2'
const BACKUP = KEY + ':backup'
const VERSION = 3
// Only used to validate old unlocks. Scores from different layouts are not comparable.
// prettier-ignore
const LEGACY_OPTIMAL = [
  1, 2, 2, 3, 4, 5, 5, 6, 7,
  2, 4, 5, 5, 6, 6, 7, 8, 9,
  3, 4, 5, 6, 6, 7, 8, 8, 9,
  2, 4, 5, 6, 7, 8, 9, 10, 12,
]
// Version 2 was the first edition of the campaign with strategic obstacles.
// prettier-ignore
const CLASSIC_OPTIMAL = [
  2, 3, 3, 4, 4, 5, 5, 6, 6,
  6, 7, 7, 8, 8, 8, 9, 9, 9,
  9, 10, 10, 10, 11, 11, 11, 12, 12,
  12, 13, 14, 15, 16, 17, 18, 19, 20,
]

function levelKey(level: Level) {
  return level.key ?? `classic-${level.id}`
}

// Keep the first and last board of each former nine-board chapter at its edges.
function expandedId(id: number) {
  const { start, count } = chapters[Math.floor((id - 1) / 9)]
  return start + Math.round((((id - 1) % 9) * (count - 1)) / 8)
}

export function defaults(): Settings {
  return {
    lang: /^fr(?:-|$)/i.test(globalThis.navigator?.language ?? '') ? 'fr' : 'en',
    master: 80,
    music: 50,
    fx: 75,
    mute: false,
    reduced: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    effects: true,
    vibration: false,
    timer: true,
  }
}

export function fresh(): Save {
  return { settings: defaults(), best: {}, id: 1, started: false, route: [], times: {} }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validSettings(value: unknown): value is Settings {
  if (!object(value) || (value.lang !== 'fr' && value.lang !== 'en')) return false
  const volume = (v: unknown) => typeof v === 'number' && v >= 0 && v <= 100
  return (
    [value.master, value.music, value.fx].every(volume) &&
    (value.timer === undefined || typeof value.timer === 'boolean') &&
    [value.mute, value.reduced, value.effects, value.vibration].every((v) => typeof v === 'boolean')
  )
}

function validatedProgress(
  best: Record<string, unknown>,
  times: Record<string, unknown>,
  optimal: number[],
  imported: number,
) {
  // Integer keys enumerate in order. Only imported levels may have gaps in the new scores.
  let completed = imported
  for (const [key, value] of Object.entries(best)) {
    const id = Number(key)
    if (String(id) !== key || id > completed + 1) return
    const minimum = optimal[id - 1]
    if (!minimum || typeof value !== 'number' || !Number.isSafeInteger(value) || value < minimum) return
    completed = Math.max(completed, id)
  }
  for (const [key, value] of Object.entries(times)) {
    if (!Object.hasOwn(best, key) || typeof value !== 'number' || !Number.isFinite(value) || value < 0) return
  }
  return completed
}

// Classroom visits finish the trip. Other shops return to the street.
export function visitFor(level: Level, before: State, after: State) {
  if (!level.interiors) return
  const gained = after.bits & ~before.bits
  for (const [tile, room] of Object.entries(level.interiors)) {
    if (room.room === 'school' ? after.won : gained & pickupBit(tile)) return room
  }
}

// Show the entrance even when the saved outdoor stop is a side exit.
export function visitMotion(level: Level, before: State, move: Move) {
  const room = visitFor(level, before, move.state)
  if (!room || room.room === 'school') return
  const side = move.path.at(-1)?.tile === 'E'
  const path = side ? move.path.slice(0, -1) : move.path
  const door = path.at(-1)!
  const approach: Move = {
    ...move,
    entrance: door.tile,
    stop: 'pickup',
    state: { ...move.state, x: door.x, y: door.y },
    path,
  }
  return { approach }
}

// The bus is a checkpoint in the same sequence of inputs. Derive its
// position, inventory and move count from the replay instead of trusting a
// saved leg number or a copy of the game state.
export function replayTrip(level: Level, route: Save['route'], branch?: Save['branch'], allowFinish = false) {
  const history: State[] = []
  let state = initial(level)
  let checkpoint = 0
  let outside: { level: Level; state: State; checkpoint: number } | undefined
  for (const [index, command] of route.entries()) {
    if (command === 'curbUp' || command === 'curbDown' || command === 'curbLeft' || command === 'curbRight') {
      if (level.road === undefined) return
      const dir = (Object.keys(curbCommands) as Dir[]).find((d) => curbCommands[d] === command)!
      const move = simulateMove(level, state, dir)
      const light = move.path.findIndex((step) => step.tile === 'L')
      if (!move.accepted || light <= 0) return
      const { x, y, bits } = move.path[light - 1]
      history.push(state)
      state = { ...state, x, y, bits }
      continue
    }
    const dir = command
    if (dir !== 'up' && dir !== 'right' && dir !== 'down' && dir !== 'left') return
    const move = simulateMove(level, state, dir)
    if (!move.accepted) return
    const entered = visitFor(level, state, move.state)
    if (!entered && !move.state.won) {
      history.push(state)
      state = move.state
      continue
    }
    history.length = 0
    if (entered) {
      outside = { level, state: move.state, checkpoint }
      checkpoint = index + 1
      level = entered
      state = initial(level)
      continue
    }
    const departure = outside?.state ?? move.state
    if (outside) {
      level = outside.level
      state = outside.state
      checkpoint = outside.checkpoint
      outside = undefined
      // Only the classroom ends the journey instead of returning to the street.
      if (!state.won) continue
    }
    if (!level.next) {
      if (allowFinish && index === route.length - 1)
        return { level, state: departure, history, checkpoint, outside, finished: true }
      return
    }
    // These two journeys have a compulsory action before boarding. Never
    // let a replay grant the key or the lock change without its pickup.
    if (
      (level.next.rows.some((row) => row.includes('K')) || (level.id === 146 && level.next.sluice)) &&
      level.stage &&
      !(departure.bits & pickupBit('c'))
    )
      return
    if (level.alternate && !branch) return
    level = level.alternate && branch === 'river' ? level.alternate : level.next
    state = initial(level)
    checkpoint = index + 1
  }
  return { level, state, history, checkpoint, outside, finished: false }
}

// The catalogue records the exact assignment of keys to ordinals at save time.
// Numbers in gameplay, undo and the UI are always current campaign ordinals.
function catalogue(keys: unknown): keys is string[] {
  return (
    Array.isArray(keys) &&
    keys.length > 0 &&
    keys.every((k) => typeof k === 'string' && k.length > 0) &&
    new Set(keys).size === keys.length
  )
}

// Retired boards keep their own records. If a designer brings one back under
// its original key, its score follows it to its new position in the campaign.
function restoreScores(
  save: Save,
  keys: string[],
  current: Map<string, Level>,
  best: Record<string, unknown>,
  times: Record<string, unknown>,
  retired: unknown,
) {
  if (!object(retired)) return false
  const scores = new Map(Object.entries(retired))
  if (scores.size && (!save.started || keys.some((k) => scores.has(k)))) return false
  for (const [ordinal, moves] of Object.entries(best)) {
    scores.set(keys[Number(ordinal) - 1], { moves, time: times[ordinal] })
  }
  const inactive = new Map<string, { moves: number; time?: number }>()
  for (const [key, score] of scores) {
    if (!object(score)) return false
    const { moves, time } = score
    const match = current.get(key)
    if (typeof moves !== 'number' || !Number.isSafeInteger(moves) || moves < (match ? totalMoves(match) : 1))
      return false
    if (time !== undefined && (typeof time !== 'number' || !Number.isFinite(time) || time < 0)) return false
    if (match) {
      save.best[match.id] = moves
      if (time !== undefined) save.times[match.id] = time
    } else {
      inactive.set(key, { moves, time })
    }
  }
  if (inactive.size) save.retiredRecords = Object.fromEntries(inactive)
  return true
}

function classicLessons(levels: Level[], seen: unknown[]) {
  const ids = [1, 10, 19, 28].filter((id) => seen.includes(id)).map(expandedId)
  const pair = levels.find((l) => l.rows.some((row) => row.includes('b')))
  if (pair && seen.includes(32)) ids.push(pair.id)
  return ids
}

function riverCurrent(day: Level | undefined): Dir | undefined {
  for (let level = day; level; level = level.next) if (level.drift) return level.drift
}

function formerCurrent(level: Level, drift: Dir): Level {
  return {
    ...level,
    drift: level.drift ? drift : undefined,
    next: level.next && formerCurrent(level.next, drift),
  }
}

function decode(raw: string | null, levels: Level[]) {
  if (!raw) return
  let envelope: unknown
  try {
    envelope = JSON.parse(raw)
  } catch {
    return
  }
  if (!object(envelope) || !object(envelope.save)) return
  const { version } = envelope
  if (version !== 1 && version !== 2 && version !== VERSION) return
  const { settings, best, id, started, route, times, seen } = envelope.save
  if (!validSettings(settings) || !object(best) || !object(times)) return
  const current = new Map(levels.map((level) => [levelKey(level), level]))
  const keys = version === VERSION ? envelope.keys : CLASSIC_OPTIMAL.map((_, i) => `classic-${i + 1}`)
  if (!catalogue(keys)) return
  const archive = version === 1 ? undefined : envelope.save.legacyRecords
  let legacyRecords: Save['legacyRecords']
  if (archive !== undefined) {
    if (!object(archive) || !object(archive.best) || !object(archive.times)) return
    if (validatedProgress(archive.best, archive.times, LEGACY_OPTIMAL, 0) === undefined) return
    legacyRecords = { best: archive.best, times: archive.times } as Save['legacyRecords']
  }
  const granted =
    version === VERSION
      ? (envelope.save.importedUnlock ?? 1)
      : Object.keys(legacyRecords?.best ?? {}).length + 1
  if (
    typeof granted !== 'number' ||
    !Number.isSafeInteger(granted) ||
    granted < 1 ||
    (version === VERSION && granted > keys.length)
  )
    return
  const minima =
    version === 1
      ? LEGACY_OPTIMAL
      : version === 2
        ? CLASSIC_OPTIMAL
        : keys.map((k) => {
            const level = current.get(k)
            return level ? totalMoves(level) : 1
          })
  const completed = validatedProgress(best, times, minima, granted - 1)
  if (
    completed === undefined ||
    typeof id !== 'number' ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > completed + 1 ||
    !keys[id - 1] ||
    typeof started !== 'boolean' ||
    (!started && completed)
  )
    return
  const active = version === 1 ? undefined : current.get(keys[id - 1])
  const remap = (i: number) =>
    Math.min(levels.length, version === VERSION ? (current.get(keys[i - 1])?.id ?? i) : expandedId(i))
  const save: Save = {
    ...fresh(),
    started,
    settings: { ...settings, timer: settings.timer ?? true },
    id: started ? (active?.id ?? remap(id)) : 1,
  }
  // Drop the retired touch control on import, including from the backup.
  if ('pad' in save.settings) delete save.settings.pad
  if (legacyRecords) save.legacyRecords = legacyRecords
  if (version === 1 && completed) save.legacyRecords = { best, times } as Save['legacyRecords']
  if (version !== 1) {
    const step = envelope.save.morningStep
    if (
      version === VERSION &&
      active?.id === 1 &&
      typeof step === 'number' &&
      Number.isInteger(step) &&
      step > 0 &&
      step <= 3
    )
      save.morningStep = step
    const retired = version === VERSION ? (envelope.save.retiredRecords ?? {}) : {}
    if (!restoreScores(save, keys, current, best, times, retired)) return
    if (Array.isArray(seen)) {
      const viewed = new Set(keys.filter((_, index) => seen.includes(index + 1)))
      save.seen =
        version === VERSION
          ? levels.filter((l) => viewed.has(levelKey(l))).map((l) => l.id)
          : classicLessons(levels, seen)
      // A day can teach different things before and after a ride or a visit.
      if (version === VERSION && seen.some((key) => typeof key === 'string')) {
        const boards = new Set(seen)
        for (const day of levels) {
          for (let leg: Level | undefined = day; leg; leg = leg.next) {
            for (const board of [leg, leg.alternate, ...Object.values(leg.interiors ?? {})]) {
              if (board?.key && boards.has(board.key)) save.seen.push(board.key)
              if (board?.ferry && board.key && boards.has(board.key + '-aboard'))
                save.seen.push(board.key + '-aboard')
            }
          }
        }
      }
    }
  }
  // No inserted puzzle receives another puzzle's medals. The imported
  // frontier also survives replaying an earlier level before closing the tab.
  const next = remap(Math.min(completed + 1, keys.length))
  const unlocked = Math.min(
    levels.length,
    Math.max(next, save.id, ...Object.keys(save.best).map((k) => Number(k) + 1)),
  )
  if (started && levels.slice(0, unlocked - 1).some((l) => !save.best[l.id])) save.importedUnlock = unlocked
  if (!active) return { valid: true, save }
  // Before the indoor lessons, an unfinished day could already be marked
  // read at the storefront. Keep that greeting read without hiding the visit.
  if (
    started &&
    !save.best[active.id] &&
    save.seen?.includes(active.id) &&
    [30, 65, 80, 110, 150].includes(active.id)
  ) {
    const street = active.id === 150 ? active.next : active
    if (street?.key) save.seen[save.seen.indexOf(active.id)] = street.key
  }
  const branch = envelope.save.branch
  if (active.alternate && (branch === 'forest' || branch === 'river')) save.branch = branch
  const valid =
    Array.isArray(route) && !!replayTrip(active, route, save.branch) && (started || route.length === 0)
  // Before directional ice, all rivers flowed right. An old detour may
  // no longer replay. Verify it under the original rules before restoring
  // the last checkpoint, so a genuine corrupt route still uses the backup.
  const drift = riverCurrent(active)
  if (
    !valid &&
    started &&
    Array.isArray(route) &&
    drift &&
    drift !== 'right' &&
    envelope.riverCurrent === undefined
  ) {
    const old = replayTrip(formerCurrent(active, 'right'), route, save.branch)
    if (old) {
      const prefix = route.slice(0, old.checkpoint)
      const checkpoint = replayTrip(active, prefix, save.branch)
      if (checkpoint?.level.key === old.level.key) {
        save.route = prefix
        return { valid: true, save }
      }
    }
  }
  if (valid) {
    save.route = route
    const waiting = envelope.save.waiting
    if (started && (waiting === 'up' || waiting === 'right' || waiting === 'down' || waiting === 'left'))
      save.waiting = waiting
    if (
      version === VERSION &&
      id === keys.length &&
      active.id < levels.length &&
      save.best[active.id] &&
      !route.length &&
      !envelope.save.elapsed &&
      levels.length > keys.length
    )
      save.id = active.id + 1
    const roadMs = envelope.save.roadMs
    if (started && typeof roadMs === 'number' && Number.isSafeInteger(roadMs) && roadMs >= 0)
      save.roadMs = roadMs
    const elapsed = envelope.save.elapsed
    if (started && typeof elapsed === 'number' && Number.isSafeInteger(elapsed) && elapsed > 0)
      save.elapsed = elapsed
  }
  return { valid, save }
}

export function load(levels: Level[]) {
  try {
    const raw = globalThis.localStorage.getItem(KEY)
    const current = decode(raw, levels)
    if (current?.valid) return { save: current.save, corrupt: false, unavailable: false }
    const copy = globalThis.localStorage.getItem(BACKUP)
    const backup = decode(copy, levels)
    return {
      save: backup?.valid ? backup.save : (current?.save ?? backup?.save ?? fresh()),
      corrupt: raw !== null || copy !== null,
      unavailable: false,
    }
  } catch {
    return { save: fresh(), corrupt: false, unavailable: true }
  }
}

// A tab that has fallen behind must not overwrite either copy, even if it
// missed the storage event while it was in the background.
export function tabWriter(onStale: () => void, levels: Level[]) {
  let expected: string | null
  try {
    expected = globalThis.localStorage.getItem(KEY)
  } catch {
    return () => false
  }
  return (save: Save) => {
    try {
      if (globalThis.localStorage.getItem(KEY) !== expected) {
        onStale()
        return false
      }
      return write(save, levels, (raw) => {
        expected = raw
      })
    } catch {
      return false
    }
  }
}
export function write(save: Save, levels: Level[], committed?: (raw: string) => void): boolean {
  try {
    const raw = JSON.stringify({
      version: VERSION,
      keys: levels.map(levelKey),
      riverCurrent: riverCurrent(levels[save.id - 1]),
      updatedAt: new Date().toISOString(),
      save,
    })
    // Clear an old copy before committing a reset, so recovery cannot restore
    // intentionally erased progress if the second write is interrupted.
    if (!save.started) globalThis.localStorage.removeItem(BACKUP)
    globalThis.localStorage.setItem(KEY, raw)
    committed?.(raw)
    globalThis.localStorage.setItem(BACKUP, raw)
    return true
  } catch {
    return false
  }
}
