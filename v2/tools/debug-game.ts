import { fresh, replayTrip, visitFor, type Save } from '../src/app/save'
import { approaches, references } from './preview'
import type { Level, Mechanic } from '../src/contracts'
import { initial, simulateMove, solve, tidePhase } from '../src/core'
import { stages } from '../src/levels'
import { atRaft, lessonKey } from '../src/app/lessons'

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
  save.settings.lang = params.get('lang') === 'en' ? 'en' : 'fr'
  save.id = first.id
  save.started = true
  save.importedUnlock = levels.length
  const start = params.get('start')
  if (start === 'aboard' && first.id === 86) key = first.next!.key
  const preview = start === 'entry' || start === 'exit'
  let visit = Number(params.get('visit') ?? 1)
  if (start === 'trial' || start === 'bollards') {
    const piece =
      start === 'bollards' ? 'bollards' : ((params.get('piece') as Mechanic | null) ?? references[first.id])
    const target = [...stages(first)].find((level) => piece && level.mechanics?.[piece] === true)
    if (target) {
      const resume = debugSave(
        levels,
        new URLSearchParams({ debug: String(first.id), board: target.key!, lang: save.settings.lang }),
      )
      const options = approaches(target, piece)
      const selected = options[Number(params.get('activation')) - 1] ?? options[0]
      resume.route.push(...selected.prefix)
      if (piece === 'bollards') {
        // The original 163 link shows the open lane one move before the switch.
        if (start === 'bollards' && first.id === 163) resume.route.pop()
        resume.roadMs = 0
      }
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
          // A direct visit should teach the interior, not mark the entire day as read.
          save.seen = leg.key ? [leg.key] : []
          return save
        }
        save.route.push(...(solve(room) ?? []))
      }
      state = next
    }
    const replay = replayTrip(first, save.route, save.branch)
    if (!replay) break
    if (replay.level.key === key) {
      if (start === 'aboard' && replay.level.id === 86 && replay.level.ferry) {
        save.seen = [lessonKey(replay.level)]
        let state = replay.state
        for (const dir of solve(replay.level, state) ?? []) {
          state = simulateMove(replay.level, state, dir).state
          save.route.push(dir)
          if (atRaft(replay.level, state)) break
        }
      }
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

export function approachTile(first: Level, save: Save, tile: string) {
  const resume = replayTrip(first, save.route, save.branch)
  if (!resume) return
  const { level } = resume
  let { state } = resume
  const route = [...save.route]
  for (const dir of solve(level, state) ?? []) {
    const move = simulateMove(level, state, dir)
    if (
      move.path.some((point) => point.tile === tile) ||
      (tile === 'crate' && move.state.crate !== state.crate) ||
      (level.tidalBank && tile === 'flood' && tidePhase(state.bits) === 2) ||
      (level.tidalBank && tile === 'ebb' && tidePhase(state.bits) === 5) ||
      (tile === 'finish' && move.state.won)
    ) {
      save.route = route
      save.seen = [...(save.seen ?? []), lessonKey(level, state)]
      return dir
    }
    route.push(dir)
    const room = visitFor(level, state, move.state)
    if (room) route.push(...(solve(room) ?? []))
    state = move.state
  }
}
export function debugGame(levels: Level[]) {
  const params = new URLSearchParams(location.search)
  const save = debugSave(levels, params)
  // A testing link can stop immediately before one contact on the optimal
  // route. Keep the real moves so undo and the following lesson still work.
  const before = params.get('before')
  if (before) approachTile(levels[save.id - 1], save, before)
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
