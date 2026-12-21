import { fresh, replayTrip, visitFor, type Save } from '../src/app/save'
import { approach, references } from './preview'
import type { Level, Mechanic } from '../src/contracts'
import { initial, simulateMove, solve } from '../src/core'
import { stages } from '../src/levels'

// Build a real resume point so undo, visits and return trips use the normal session.
export function debugSave(levels: Level[], params: URLSearchParams): Save {
  const first = levels[Number(params.get('debug')) - 1] ?? levels[0]
  const board = params.get('board')
  // Keep the original shared preview link working after the campaign migration.
  let key = board === 'raft-86' && first.id === 86 ? first.next?.key : board
  if (board === 'road-' + first.id) key = [...stages(first)].find((level) => level.road !== undefined)?.key
  if (board === 'sluice-' + first.id) key = [...stages(first)].find((level) => level.sluice)?.key
  if (board === 'tide-' + first.id || (first.id === 122 && board === 'morning-122-1l1mjo8-1')) {
    key = [...stages(first)].find((level) => level.tidalBank)?.key
  }
  const save = fresh()
  save.settings.lang = 'fr'
  save.id = first.id
  save.started = true
  save.importedUnlock = levels.length
  const start = params.get('start')
  // Replay the optimal approach. Day 163 starts one slide earlier to show
  // the open lane, and day 175 also offers a shortcut after the locker.
  if (start === 'bollards') {
    const target = [...stages(first)].find((level) => level.bollards)
    if (target) {
      const resume = debugSave(levels, new URLSearchParams({ debug: String(first.id), board: target.key! }))
      const route = solve(target)!
      let remaining = target.id === 175 && params.get('activation') === '2' ? 2 : 1
      let state = initial(target)
      for (const dir of route) {
        const move = simulateMove(target, state, dir)
        if (target.id === 163 && move.path.some((s) => s.tile === 'J')) break
        if (move.path.some((s) => s.tile === 'd') && --remaining === 0) break
        resume.route.push(dir)
        state = move.state
      }
      resume.roadMs = 0
      return resume
    }
  }
  const preview = start === 'entry' || start === 'exit'
  let visit = Number(params.get('visit') ?? 1)
  if (start === 'trial') {
    const piece = (params.get('piece') as Mechanic | null) ?? references[first.id]
    const target = [...stages(first)].find((level) => piece && level.mechanics?.[piece] === true)
    if (target) {
      const resume = debugSave(levels, new URLSearchParams({ debug: String(first.id), board: target.key! }))
      resume.route.push(...approach(target, piece).prefix)
      return resume
    }
  }
  if (!preview && (!key || key === first.key)) return save

  if (first.alternate) save.branch = key === first.alternate.key ? 'river' : 'forest'
  for (let leg: Level | undefined = first; leg; leg = leg.next) {
    let state = initial(leg)
    for (const dir of solve(leg) ?? []) {
      const next = simulateMove(leg, state, dir).state
      const room = visitFor(leg, state, next)
      if (room && preview && --visit === 0) {
        save.seen = [first.id]
        if (start === 'entry' && leg.road !== undefined) save.roadMs = 0
        if (start === 'exit') save.route.push(dir, ...(solve(room) ?? []).slice(0, -1))
        return save
      }
      save.route.push(dir)
      if (room) {
        if (room.key === key) {
          save.seen = [first.id]
          return save
        }
        save.route.push(...(solve(room) ?? []))
      }
      state = next
    }
    const replay = replayTrip(first, save.route, save.branch)
    if (!replay) break
    if (replay.level.key === key) {
      // Follow the actual route up to the first crossing, including library visits.
      if (
        replay.level.road !== undefined &&
        (start === 'red' || (first.id === 137 && start === 'approach'))
      ) {
        let approach = replay.state
        for (const dir of solve(replay.level) ?? []) {
          const move = simulateMove(replay.level, approach, dir)
          if (move.path.some((step) => step.tile === 'L')) break
          save.route.push(dir)
          const room = visitFor(replay.level, approach, move.state)
          if (room) save.route.push(...(solve(room) ?? []))
          approach = move.state
        }
        if (start === 'approach') save.route.push('up')
      }
      return save
    }
  }
  // An old link may reference a board that has since been redesigned.
  save.route = []
  delete save.branch
  return save
}

export function debugGame(levels: Level[]) {
  const params = new URLSearchParams(location.search)
  const save = debugSave(levels, params)
  const bar = document.createElement('nav')
  bar.className = 'debug-bar'
  const atlas = document.createElement('a')
  atlas.style.color = '#ffdc67'
  atlas.textContent = '← Atlas'
  const info = document.createElement('span')
  const exit = document.createElement('a')
  exit.href = './'
  exit.style.color = 'white'
  exit.textContent = 'Jeu normal'
  bar.append(atlas, info, exit)
  const app = document.getElementById('app')!
  app.before(bar)
  let current: Level | undefined
  return {
    levels,
    save,
    unavailable: false,
    corrupt: false,
    update(level: Level) {
      if (level === current) return
      current = level
      atlas.href = `./atlas.html?level=${level.id}`
      info.textContent = `Debug · N${level.id} · Étape ${level.stage} · Min. ${level.optimal}`
    },
  }
}
