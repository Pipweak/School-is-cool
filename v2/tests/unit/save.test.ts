import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defaults, fresh, load, write, tabWriter, type Save } from '../../src/app/save'
import { totalMoves, type Level } from '../../src/contracts'
import { levels as campaign } from '../../src/levels/classic'
import { levels as days } from '../../src/levels'
import { debugSave } from '../../tools/debug-game'
import { solve } from '../../src/core'

const levels: Level[] = [
  { id: 1, key: 'ice', rows: ['S.G'], optimal: 1, title: ['Glace', 'Ice'] },
  { id: 2, key: 'gate', rows: ['S.a<', 'A###', 'G###'], optimal: 2, title: ['Porte', 'Gate'] },
  { id: 3, key: 'snow', rows: ['S*G'], optimal: 2, title: ['Neige', 'Snow'] },
]
const keys = levels.map((l) => l.key)
const expanded = Array.from({ length: 76 }, (_, i) => ({ ...levels[1], key: 'new-' + (i + 1), id: i + 1 }))
expanded[0].key = 'classic-1'
expanded[1].key = 'classic-2'
expanded[19].key = 'classic-10'
expanded[65].rows = ['S.b<', 'B###', 'G###']
const key = 'school-is-cool:v2'
const backup = key + ':backup'
const records = new Map<string, string>()
const setItem = vi.fn((name: string, value: string) => {
  records.set(name, value)
})

beforeEach(() => {
  records.clear()
  setItem.mockClear()
  vi.stubGlobal('localStorage', {
    getItem: (name: string) => records.get(name) ?? null,
    removeItem: (name: string) => records.delete(name),
    setItem,
  })
  vi.stubGlobal('navigator', { language: 'fr-CA' })
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
})
afterEach(() => {
  vi.unstubAllGlobals()
})

function progress(): Save {
  return {
    id: 2,
    started: true,
    best: { 1: 3 },
    times: { 1: 7623 },
    route: ['right'],
    settings: { ...defaults(), lang: 'en', fx: 0, music: 100, master: 67, mute: true },
  }
}

describe('initial preferences', () => {
  it('loads device language and reduced motion only when no preference is stored', () => {
    expect(defaults()).toMatchObject({ lang: 'fr', reduced: true })
    expect(load(levels)).toEqual({ save: fresh(), corrupt: false, unavailable: false })
    expect(records.size).toBe(0)
    vi.stubGlobal('navigator', { language: 'pt' })
    expect(defaults().lang).toBe('en')
    vi.stubGlobal('navigator', undefined)
    vi.stubGlobal('matchMedia', undefined)
    expect(defaults()).toMatchObject({ lang: 'en', reduced: false })
  })

  it('returns fresh data on each reset', () => {
    const first = fresh()
    first.best[1] = 2
    first.route.push('left')
    first.settings.music = 7
    expect(fresh()).toEqual({ id: 1, started: false, best: {}, times: {}, route: [], settings: defaults() })
  })
})

describe('local save and recovery', () => {
  it.each([false, true])(
    'discards retired touch settings (%s) and validates both legs after the old finale',
    (pad) => {
      const village = campaign.slice(0, 76)
      const best = Object.fromEntries(village.map((l) => [l.id, totalMoves(l)]))
      const settings = { ...defaults(), pad }
      write({ ...fresh(), id: 76, started: true, settings, best }, village)
      const { save } = load(campaign)
      expect(save).toMatchObject({ id: 77, best })
      expect(save.settings).toEqual(defaults())
      const first = campaign[76]
      const outbound = solve(first)!
      const arrival = solve(first.next!)!
      save.route = [...outbound, arrival[0]]
      write(save, campaign)
      expect(load(campaign)).toMatchObject({ save, corrupt: false })
      write({ ...save, route: [...outbound, ...arrival] }, campaign)
      expect(load(campaign)).toMatchObject({ corrupt: true, save: { route: [] } })
      write({ ...save, best: { ...best, 77: first.optimal } }, campaign)
      expect(load(campaign).corrupt).toBe(true)
    },
  )
  it('uses stable puzzle keys for records, time, tutorials and the active route across insertions', () => {
    const old = { ...progress(), elapsed: 4500, seen: [1, 2] }
    write(old, levels)
    const reordered = [
      { ...levels[2], id: 1 },
      { ...levels[0], id: 2 },
      { ...levels[2], id: 3, key: 'gust' },
      { ...levels[1], id: 4 },
    ]
    const moved = {
      ...old,
      id: 4,
      importedUnlock: 4,
      best: { 2: 3 },
      times: { 2: 7623 },
      seen: [2, 4],
    }
    expect(load(reordered)).toEqual({ save: moved, corrupt: false, unavailable: false })
    // Entering an earlier puzzle must not lock the previously reached board again.
    write({ ...moved, id: 1, route: [] }, reordered)
    expect(load(reordered).save.importedUnlock).toBe(4)
  })
  it('archives removed puzzles and restores the medals only when their own key comes back', () => {
    write(progress(), levels)
    const replacement = [{ ...levels[0], key: 'alternate' }, ...levels.slice(1)]
    const migrated = load(replacement)
    expect(migrated.save).toMatchObject({
      id: 2,
      importedUnlock: 2,
      best: {},
      times: {},
      retiredRecords: { ice: { moves: 3, time: 7623 } },
    })
    write(migrated.save, replacement)
    expect(load(levels)).toEqual({ save: progress(), corrupt: false, unavailable: false })
  })
  it('resumes an unchanged strategic puzzle after a move and keeps both older archives', () => {
    const legacyRecords = {
      best: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 1, 9])),
      times: { 4: 2222 },
    }
    const old = {
      ...progress(),
      id: 10,
      seen: [1, 10],
      legacyRecords,
      elapsed: 6543,
      best: { 1: 2, 3: 6 },
      times: { 1: 4343, 3: 7890 },
    }
    records.set(key, JSON.stringify({ version: 2, save: old }))
    const migrated = {
      ...old,
      id: 20,
      importedUnlock: 20,
      seen: [1, 17],
      best: { 1: 2 },
      times: { 1: 4343 },
      retiredRecords: { 'classic-3': { moves: 6, time: 7890 } },
    }
    expect(load(expanded)).toEqual({ save: migrated, corrupt: false, unavailable: false })
    write(migrated, expanded)
    expect(load(expanded).save).toEqual(migrated)
  })
  it('interpolates chapter progress and drops route and clock when the old puzzle was retired', () => {
    const old = {
      ...progress(),
      id: 32,
      seen: [1, 10, 19, 28, 32],
      elapsed: 12000,
      best: Object.fromEntries(Array.from({ length: 31 }, (_, i) => [i + 1, 20])),
    }
    records.set(key, JSON.stringify({ version: 2, save: old }))
    const { save, corrupt } = load(expanded)
    expect(corrupt).toBe(false)
    expect(save).toMatchObject({
      id: 66,
      importedUnlock: 66,
      route: [],
      seen: [1, 17, 35, 55, 66],
      best: { 1: 20, 2: 20, 20: 20 },
      times: old.times,
    })
    expect(save.elapsed).toBeUndefined()
    expect(Object.keys(save.retiredRecords!)).toHaveLength(28)
    write(save, expanded)
    expect(load(expanded).save).toEqual(save)
  })
  it('imports old unlocks and settings but starts fresh on redesigned boards, even with a replayable route', () => {
    const old = progress()
    records.set(
      key,
      JSON.stringify({
        version: 1,
        save: {
          ...old,
          best: { 1: 1 },
          seen: [1, 2],
          elapsed: 2300,
          settings: { ...old.settings, timer: undefined },
        },
      }),
    )
    const migrated = {
      ...fresh(),
      id: 3,
      importedUnlock: 3,
      started: true,
      settings: old.settings,
      legacyRecords: { best: { 1: 1 }, times: old.times },
    }
    expect(load(expanded)).toEqual({ save: migrated, corrupt: false, unavailable: false })
    expect(setItem).not.toHaveBeenCalled()
    const timed = { ...migrated, route: old.route, elapsed: 30001, seen: [2] }
    write(timed, expanded)
    expect(load(expanded).save).toEqual(timed)
  })
  it('migrates an old backup, keeps new scores inside old unlocks and still rejects gaps beyond them', () => {
    records.set(key, '{')
    records.set(backup, JSON.stringify({ version: 1, save: { ...progress(), id: 1, best: { 1: 1, 2: 2 } } }))
    const { save, corrupt } = load(expanded)
    expect(corrupt).toBe(true)
    expect(save).toMatchObject({
      id: 1,
      importedUnlock: 5,
      legacyRecords: { best: { 1: 1, 2: 2 }, times: progress().times },
      best: {},
      times: {},
    })
    const replayed = { ...save, best: { 2: 3, 3: 2, 5: 2 }, times: { 2: 100 } }
    write(replayed, expanded)
    expect(load(expanded).save).toEqual({ ...replayed, importedUnlock: 6 })
    write({ ...save, best: { 6: 2 } }, expanded)
    expect(load(expanded).corrupt).toBe(true)
  })
  it('imports unstarted and completed profiles without granting any medals', () => {
    const old = { ...fresh(), settings: progress().settings }
    records.set(key, JSON.stringify({ version: 1, save: old }))
    expect(load(expanded)).toEqual({ save: old, corrupt: false, unavailable: false })
    const completed = {
      ...old,
      started: true,
      id: 36,
      best: Object.fromEntries(Array.from({ length: 36 }, (_, i) => [i + 1, 20])),
    }
    records.set(key, JSON.stringify({ version: 1, save: completed }))
    const { save } = load(expanded)
    expect(save).toEqual({
      ...old,
      started: true,
      id: 76,
      importedUnlock: 76,
      legacyRecords: { best: completed.best, times: {} },
    })
    write(save, expanded)
    expect(load(expanded)).toEqual({ save, corrupt: false, unavailable: false })
  })
  it('checks both the historical thresholds and the imported progress range', () => {
    records.set(key, JSON.stringify({ version: 1, save: { ...progress(), best: { 1: 1, 2: 1 } } }))
    expect(load(levels).corrupt).toBe(true)
    for (const legacyRecords of [
      '3',
      { best: { 2: 2 }, times: {} },
      { best: { 1: 1 }, times: { 2: 100 } },
      { best: Object.fromEntries(Array.from({ length: 37 }, (_, i) => [i + 1, 20])), times: {} },
    ]) {
      records.set(key, JSON.stringify({ version: 2, save: { ...progress(), legacyRecords } }))
      expect(load(levels).corrupt).toBe(true)
    }
  })
  it('protects both copies against a stale tab and handles denied storage', () => {
    const reload = vi.fn()
    const first = tabWriter(reload, levels)
    const second = tabWriter(reload, levels)
    expect(first(fresh())).toBe(true)
    expect(first(progress())).toBe(true)
    expect(second(fresh())).toBe(false)
    expect(reload).toHaveBeenCalledOnce()
    expect(load(levels).save).toEqual(progress())
    expect(records.get(key)).toBe(records.get(backup))
    vi.stubGlobal('localStorage', undefined)
    expect(first(fresh())).toBe(false)
    expect(tabWriter(reload, levels)(fresh())).toBe(false)
  })
  it('round-trips a validated mid-puzzle route with a changed gate and the same position', () => {
    const save = progress()
    expect(write(save, levels)).toBe(true)
    expect(JSON.parse(records.get(key)!)).toEqual({ version: 3, keys, updatedAt: expect.any(String), save })
    expect(load(levels)).toEqual({ save, corrupt: false, unavailable: false })
    expect(load(levels).save.settings).not.toBe(save.settings)
  })

  it('recovers the latest valid copy without silently overwriting damaged data', () => {
    expect(write(fresh(), levels)).toBe(true)
    expect(write(progress(), levels)).toBe(true)
    records.set(key, '{bad-json')
    expect(load(levels)).toEqual({ save: progress(), corrupt: true, unavailable: false })
    expect(records.get(key)).toBe('{bad-json')
    records.delete(key)
    expect(load(levels)).toEqual({ save: progress(), corrupt: true, unavailable: false })
    records.set(backup, 'null')
    expect(load(levels)).toEqual({ save: fresh(), corrupt: true, unavailable: false })
  })

  it('never restores a deliberately erased profile', () => {
    write(progress(), levels)
    const reset = { ...fresh(), settings: progress().settings }
    expect(write(reset, levels)).toBe(true)
    records.set(key, 'corrupt')
    expect(load(levels).save).toEqual(reset)
    expect(load(levels).save.started).toBe(false)
  })

  it('handles disabled storage, quota failures and interruptions between writes', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(load(levels)).toEqual({ save: fresh(), corrupt: false, unavailable: true })
    expect(write(progress(), levels)).toBe(false)
    vi.stubGlobal('localStorage', {
      getItem: (name: string) => records.get(name) ?? null,
      removeItem: (name: string) => records.delete(name),
      setItem(name: string, value: string) {
        if (name === backup) throw new Error('quota')
        records.set(name, value)
      },
    })
    records.set(backup, JSON.stringify({ version: 1, save: progress() }))
    expect(write(fresh(), levels)).toBe(false)
    expect(records.has(backup)).toBe(false)
    expect(load(levels)).toEqual({ save: fresh(), corrupt: false, unavailable: false })
  })

  it('rejects unknown formats without mutating them', () => {
    for (const raw of [
      '',
      '[]',
      'false',
      '{}',
      '{"version":1}',
      JSON.stringify({ version: 3, save: progress() }),
      JSON.stringify({ version: 4, keys, save: progress() }),
      JSON.stringify({ version: 3, keys: ['ice', 'ice'], save: progress() }),
    ]) {
      records.set(key, raw)
      expect(load(levels)).toEqual({ save: fresh(), corrupt: true, unavailable: false })
      expect(records.get(key)).toBe(raw)
    }
  })

  it('rejects impossible scores, non-contiguous progress, locked levels and invalid settings', () => {
    for (const fields of [
      { best: null },
      { times: [] },
      { best: { 1: 0 } },
      { best: { 1: 2.5 } },
      { best: { 2: 3 } },
      { best: { 1: 1, 3: 3 } },
      { best: { 1: 1, 2: 2, 3: 2, 4: 1 } },
      { times: { 1: 'bad' } },
      { times: { 1: -2 } },
      { times: { 2: 22 } },
      { id: 0 },
      { id: 1.5 },
      { id: '2' },
      { id: 3 },
      { id: 4, best: { 1: 1, 2: 2, 3: 2 } },
      { importedUnlock: 4 },
      { importedUnlock: -1 },
      { retiredRecords: { missing: { moves: 0 } } },
      { retiredRecords: { missing: { moves: 2, time: -1 } } },
      { started: false },
      { started: 'no' },
      { settings: {} },
      { settings: { ...defaults(), lang: 'xx' } },
      { settings: { ...defaults(), master: 101 } },
      { settings: { ...defaults(), fx: -1 } },
      { settings: { ...defaults(), music: 'off' } },
      { settings: { ...defaults(), vibration: null } },
    ]) {
      records.set(key, JSON.stringify({ version: 3, keys, save: { ...progress(), ...fields } }))
      expect(load(levels)).toEqual({ save: fresh(), corrupt: true, unavailable: false })
    }
  })

  it('keeps trustworthy scores and settings when a route no longer replays', () => {
    for (const route of [null, {}, ['x'], ['left'], ['down'], ['right', 'down']]) {
      records.set(key, JSON.stringify({ version: 3, keys, save: { ...progress(), route } }))
      expect(load(levels)).toEqual({
        save: { ...progress(), route: [] },
        corrupt: true,
        unavailable: false,
      })
    }
    write(progress(), levels)
    // Same id and optimum, with a changed route. Right is now blocked.
    const changed = [...levels]
    changed[1] = { ...levels[1]!, rows: ['S', '*', 'G'] }
    expect(load(changed).save).toEqual({ ...progress(), route: [] })
    expect(load(changed).corrupt).toBe(true)
  })
})

it('recovers a former eastward detour at the river checkpoint without accepting new invalid saves', () => {
  const day = days[107]
  const start = debugSave(days, new URLSearchParams({ debug: '108', board: day.next!.key! }))
  const save: Save = {
    ...start,
    route: [...start.route, 'right', 'up', 'left', 'down', 'left', 'right', 'down'],
  }
  const envelope = { version: 3, keys: days.map((day) => day.key), save }
  records.set(key, JSON.stringify(envelope))
  expect(load(days)).toMatchObject({ corrupt: false, save: { id: 108, route: start.route } })
  records.set(key, JSON.stringify({ ...envelope, riverCurrent: 'down' }))
  expect(load(days).corrupt).toBe(true)
})

it('keeps later levels unlocked and archives the former score on day 172', () => {
  const old = 'morning-172-18amxq1'
  const keys = days.map((day) => (day.id === 172 ? old : day.key))
  const save = {
    ...fresh(),
    started: true,
    importedUnlock: 175,
    id: 175,
    best: { 172: 70 },
    times: { 172: 12345 },
  }
  records.set(key, JSON.stringify({ version: 3, keys, save }))
  const restored = load(days)
  expect(restored).toMatchObject({
    corrupt: false,
    save: { id: 175, importedUnlock: 175, retiredRecords: { [old]: { moves: 70, time: 12345 } } },
  })
  expect(restored.save.best[172]).toBeUndefined()
})
