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
  legacyRecords?: { best: Record<number, number>; times: Record<number, number> }
  times: Record<number, number>
}

const KEY = 'school-is-cool:v2'
const BACKUP = KEY + ':backup'
const VERSION = 2
// Only used to validate old unlocks. Scores from different layouts are not comparable.
// prettier-ignore
const LEGACY_OPTIMAL = [
  1, 2, 2, 3, 4, 5, 5, 6, 7,
  2, 4, 5, 5, 6, 6, 7, 8, 9,
  3, 4, 5, 6, 6, 7, 8, 8, 9,
  2, 4, 5, 6, 7, 8, 9, 10, 12,
]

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

function validatedProgress(
  best: Record<string, unknown>,
  times: Record<string, unknown>,
  levels: Level[],
  legacy: boolean,
  legacyCompleted: number,
) {
  // Integer keys enumerate in order. Only imported levels may have gaps in the new scores.
  let completed = legacyCompleted
  for (const [key, value] of Object.entries(best)) {
    const id = Number(key)
    const level = levels[id - 1]
    if (!level || String(level.id) !== key || id > completed + 1) return
    const minimum = legacy ? LEGACY_OPTIMAL[id - 1] : level.optimal
    if (!minimum || typeof value !== 'number' || !Number.isSafeInteger(value) || value < minimum) return
    completed = Math.max(completed, id)
  }
  for (const [key, value] of Object.entries(times)) {
    if (!Object.hasOwn(best, key) || typeof value !== 'number' || !Number.isFinite(value) || value < 0) return
  }
  return completed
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
  if (!object(envelope) || !object(envelope.save)) return
  const legacy = envelope.version === 1
  if (!legacy && envelope.version !== VERSION) return
  const { settings, best, id, started, route, times, seen } = envelope.save
  if (!validSettings(settings) || !object(best) || !object(times)) return
  const archive = legacy ? undefined : envelope.save.legacyRecords
  let legacyRecords: Save['legacyRecords']
  if (archive !== undefined) {
    if (!object(archive) || !object(archive.best) || !object(archive.times)) return
    if (validatedProgress(archive.best, archive.times, levels, true, 0) === undefined) return
    legacyRecords = { best: archive.best, times: archive.times } as Save['legacyRecords']
  }
  const completed = validatedProgress(
    best,
    times,
    levels,
    legacy,
    Object.keys(legacyRecords?.best ?? {}).length,
  )
  if (
    completed === undefined ||
    typeof id !== 'number' ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > completed + 1 ||
    !levels[id - 1] ||
    typeof started !== 'boolean' ||
    (!started && completed)
  )
    return
  const prefs = { ...settings, timer: settings.timer ?? true }
  if (legacy) {
    // Never replay old inputs or inherit medals, times or tutorial flags on rebuilt boards.
    const save: Save = { id, started, settings: prefs, route: [], best: {}, times: {} }
    if (completed) save.legacyRecords = { best, times } as Save['legacyRecords']
    return { valid: true, save }
  }
  const valid = replayable(route, levels[id - 1]!) && (started || route.length === 0)
  // When a level layout changes, keep scores and preferences even if none of
  // the stored command sequences can be replayed against the new board.
  const save: Save = {
    id,
    settings: prefs,
    ...(legacyRecords ? { legacyRecords } : {}),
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
