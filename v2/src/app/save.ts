import type { Dir, Level, Settings } from '../contracts'
import { initial, simulateMove } from '../core'

export type Save = {
  settings: Settings
  best: Record<number, number>
  id: number
  started: boolean
  route: Dir[]
  elapsed?: number
  seen?: number[]
  times: Record<number, number>
}

const KEY = 'school-is-cool:v2'
const BACKUP = KEY + ':backup'
const VERSION = 1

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
    pad: false,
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
    [value.mute, value.reduced, value.effects, value.vibration, value.pad].every(
      (v) => typeof v === 'boolean',
    )
  )
}

function validRecords(best: Record<string, unknown>, times: Record<string, unknown>, levels: Level[]) {
  // Numeric keys enumerate in order. Campaign records always form a prefix.
  const consecutive = Object.entries(best).every(([key, value], index) => {
    const level = levels[index]
    return (
      level &&
      String(level.id) === key &&
      typeof value === 'number' &&
      Number.isSafeInteger(value) &&
      value >= level.optimal
    )
  })
  return (
    consecutive &&
    Object.entries(times).every(
      ([key, value]) =>
        Object.hasOwn(best, key) && typeof value === 'number' && Number.isFinite(value) && value >= 0,
    )
  )
}

function replayable(route: unknown, level: Level): route is Dir[] {
  if (!Array.isArray(route)) return false
  let state = initial(level)
  for (const dir of route) {
    if (dir !== 'up' && dir !== 'right' && dir !== 'down' && dir !== 'left') return false
    const move = simulateMove(level, state, dir)
    if (!move.accepted || move.state.won) return false
    state = move.state
  }
  return true
}

// Decoding is the migration boundary. Version one is the first persistent
// format (the original HTML game did not store progress).
function decode(raw: string | null, levels: Level[]) {
  if (!raw) return
  let envelope: unknown
  try {
    envelope = JSON.parse(raw)
  } catch {
    return
  }
  if (!object(envelope) || envelope.version !== VERSION || !object(envelope.save)) return
  const { settings, best, id, started, route, times, seen } = envelope.save
  if (!validSettings(settings) || !object(best) || !object(times) || !validRecords(best, times, levels))
    return
  const completed = Object.keys(best).length
  if (
    typeof id !== 'number' ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > completed + 1 ||
    !levels[id - 1] ||
    typeof started !== 'boolean' ||
    (!started && completed)
  )
    return
  const valid = replayable(route, levels[id - 1]!) && (started || route.length === 0)
  // When a level layout changes, keep scores and preferences even if none of
  // the stored command sequences can be replayed against the new board.
  const save: Save = {
    id,
    settings: { ...settings, timer: settings.timer ?? true },
    started,
    route: valid ? route : [],
    ...(Array.isArray(seen) ? { seen: levels.map((l) => l.id).filter((id) => seen.includes(id)) } : {}),
    ...(valid &&
    started &&
    typeof envelope.save.elapsed === 'number' &&
    Number.isSafeInteger(envelope.save.elapsed) &&
    envelope.save.elapsed > 0
      ? { elapsed: envelope.save.elapsed }
      : {}),
    best: best as Save['best'],
    times: times as Save['times'],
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
export function tabWriter(onStale: () => void) {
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
      return write(save, (raw) => {
        expected = raw
      })
    } catch {
      return false
    }
  }
}
export function write(save: Save, committed?: (raw: string) => void): boolean {
  try {
    const raw = JSON.stringify({ version: VERSION, updatedAt: new Date().toISOString(), save })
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
