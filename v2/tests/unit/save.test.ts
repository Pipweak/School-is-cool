import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defaults, fresh, load, write, tabWriter, type Save } from '../../src/app/save'
import type { Level } from '../../src/contracts'

const levels: Level[] = [
  { id: 1, rows: ['S.G'], optimal: 1, title: ['Glace', 'Ice'] },
  { id: 2, rows: ['S.a<', 'A###', 'G###'], optimal: 2, title: ['Porte', 'Gate'] },
  { id: 3, rows: ['S*G'], optimal: 2, title: ['Neige', 'Snow'] },
]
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
    settings: { ...defaults(), lang: 'en', fx: 0, music: 100, pad: true, master: 67, mute: true },
  }
}

describe('initial preferences', () => {
  it('loads device language and reduced motion only when no preference is stored', () => {
    expect(defaults()).toMatchObject({ lang: 'fr', reduced: true, pad: false })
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
    const rebuilt = [{ ...levels[0], optimal: 2 }, ...levels.slice(1)]
    const migrated = {
      ...fresh(),
      id: 2,
      started: true,
      settings: old.settings,
      legacyRecords: { best: { 1: 1 }, times: old.times },
    }
    expect(load(rebuilt)).toEqual({ save: migrated, corrupt: false, unavailable: false })
    expect(setItem).not.toHaveBeenCalled()
    const timed = { ...migrated, route: old.route, elapsed: 30001, seen: [2] }
    write(timed)
    expect(load(rebuilt).save).toEqual(timed)
  })
  it('migrates an old backup, keeps new scores inside old unlocks and still rejects gaps beyond them', () => {
    records.set(key, '{')
    records.set(backup, JSON.stringify({ version: 1, save: { ...progress(), id: 1, best: { 1: 1, 2: 2 } } }))
    const { save, corrupt } = load(levels)
    expect(corrupt).toBe(true)
    expect(save).toMatchObject({
      id: 1,
      legacyRecords: { best: { 1: 1, 2: 2 }, times: progress().times },
      best: {},
      times: {},
    })
    const replayed = { ...save, best: { 2: 3, 3: 2 }, times: { 2: 100 } }
    write(replayed)
    expect(load(levels).save).toEqual(replayed)
    write({ ...save, legacyRecords: { best: { 1: 1 }, times: {} }, best: { 3: 2 } })
    expect(load(levels).corrupt).toBe(true)
  })
  it('imports unstarted and completed profiles without granting any medals', () => {
    const old = { ...fresh(), settings: progress().settings }
    records.set(key, JSON.stringify({ version: 1, save: old }))
    expect(load(levels)).toEqual({ save: old, corrupt: false, unavailable: false })
    const completed = { ...old, started: true, id: 3, best: { 1: 1, 2: 2, 3: 2 } }
    records.set(key, JSON.stringify({ version: 1, save: completed }))
    const { save } = load(levels)
    expect(save).toEqual({ ...old, started: true, id: 3, legacyRecords: { best: completed.best, times: {} } })
    write(save)
    expect(load(levels)).toEqual({ save, corrupt: false, unavailable: false })
  })
  it('checks both the historical thresholds and the imported progress range', () => {
    records.set(key, JSON.stringify({ version: 1, save: { ...progress(), best: { 1: 1, 2: 1 } } }))
    expect(load(levels).corrupt).toBe(true)
    for (const legacyRecords of [
      '3',
      { best: { 2: 2 }, times: {} },
      { best: { 1: 1 }, times: { 2: 100 } },
      { best: { 1: 1, 2: 2, 3: 2, 4: 3 }, times: {} },
    ]) {
      records.set(key, JSON.stringify({ version: 2, save: { ...progress(), legacyRecords } }))
      expect(load(levels).corrupt).toBe(true)
    }
  })
  it('protects both copies against a stale tab and handles denied storage', () => {
    const reload = vi.fn()
    const first = tabWriter(reload)
    const second = tabWriter(reload)
    expect(first(fresh())).toBe(true)
    expect(first(progress())).toBe(true)
    expect(second(fresh())).toBe(false)
    expect(reload).toHaveBeenCalledOnce()
    expect(load(levels).save).toEqual(progress())
    expect(records.get(key)).toBe(records.get(backup))
    vi.stubGlobal('localStorage', undefined)
    expect(first(fresh())).toBe(false)
    expect(tabWriter(reload)(fresh())).toBe(false)
  })
  it('round-trips a validated mid-puzzle route with a changed gate and the same position', () => {
    const save = progress()
    expect(write(save)).toBe(true)
    expect(JSON.parse(records.get(key)!)).toEqual({ version: 2, updatedAt: expect.any(String), save })
    expect(load(levels)).toEqual({ save, corrupt: false, unavailable: false })
    expect(load(levels).save.settings).not.toBe(save.settings)
  })

  it('recovers the latest valid copy without silently overwriting damaged data', () => {
    expect(write(fresh())).toBe(true)
    expect(write(progress())).toBe(true)
    records.set(key, '{bad-json')
    expect(load(levels)).toEqual({ save: progress(), corrupt: true, unavailable: false })
    expect(records.get(key)).toBe('{bad-json')
    records.delete(key)
    expect(load(levels)).toEqual({ save: progress(), corrupt: true, unavailable: false })
    records.set(backup, 'null')
    expect(load(levels)).toEqual({ save: fresh(), corrupt: true, unavailable: false })
  })

  it('never restores a deliberately erased profile', () => {
    write(progress())
    const reset = { ...fresh(), settings: progress().settings }
    expect(write(reset)).toBe(true)
    records.set(key, 'corrupt')
    expect(load(levels).save).toEqual(reset)
    expect(load(levels).save.started).toBe(false)
  })

  it('handles disabled storage, quota failures and interruptions between writes', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(load(levels)).toEqual({ save: fresh(), corrupt: false, unavailable: true })
    expect(write(progress())).toBe(false)
    vi.stubGlobal('localStorage', {
      getItem: (name: string) => records.get(name) ?? null,
      removeItem: (name: string) => records.delete(name),
      setItem(name: string, value: string) {
        if (name === backup) throw new Error('quota')
        records.set(name, value)
      },
    })
    records.set(backup, JSON.stringify({ version: 1, save: progress() }))
    expect(write(fresh())).toBe(false)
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
      { started: false },
      { started: 'no' },
      { settings: {} },
      { settings: { ...defaults(), lang: 'xx' } },
      { settings: { ...defaults(), master: 101 } },
      { settings: { ...defaults(), fx: -1 } },
      { settings: { ...defaults(), music: 'off' } },
      { settings: { ...defaults(), vibration: null } },
    ]) {
      records.set(key, JSON.stringify({ version: 2, save: { ...progress(), ...fields } }))
      expect(load(levels)).toEqual({ save: fresh(), corrupt: true, unavailable: false })
    }
  })

  it('keeps trustworthy scores and settings when a route no longer replays', () => {
    for (const route of [null, {}, ['x'], ['left'], ['down'], ['right', 'down']]) {
      records.set(key, JSON.stringify({ version: 2, save: { ...progress(), route } }))
      expect(load(levels)).toEqual({
        save: { ...progress(), route: [] },
        corrupt: true,
        unavailable: false,
      })
    }
    write(progress())
    // Same id and optimum, with a changed route. Right is now blocked.
    const changed = [...levels]
    changed[1] = { ...levels[1]!, rows: ['S', '*', 'G'] }
    expect(load(changed).save).toEqual({ ...progress(), route: [] })
    expect(load(changed).corrupt).toBe(true)
  })
})
