import { fresh, replayTrip, visitFor } from '../src/app/save'
import type { Level } from '../src/contracts'
import { initial, simulateMove, solve } from '../src/core'
import { withRaft86 } from './raft86'

// Build a real resume point so undo, visits and return trips use the normal session.
export function debugSave(levels: Level[], params: URLSearchParams) {
  const first = levels[Number(params.get('debug')) - 1] ?? levels[0]
  const key = params.get('board')
  const save = fresh()
  save.settings.lang = 'fr'
  save.id = first.id
  save.started = true
  save.importedUnlock = levels.length
  if (!key || key === first.key) return save

  if (first.alternate) save.branch = key === first.alternate.key ? 'river' : 'forest'
  for (let leg: Level | undefined = first; leg; leg = leg.next) {
    let state = initial(leg)
    for (const dir of solve(leg) ?? []) {
      const next = simulateMove(leg, state, dir).state
      save.route.push(dir)
      const room = visitFor(leg, state, next)
      if (room) {
        if (room.key === key) break
        save.route.push(...(solve(room) ?? []))
      }
      state = next
    }
    const replay = replayTrip(first, save.route, save.branch)
    if (replay?.level.key === key) return save
    if (!replay) break
  }
  // An old link may reference a board that has since been redesigned.
  save.route = []
  delete save.branch
  return save
}

export function debugGame(campaign: Level[]) {
  const params = new URLSearchParams(location.search)
  const levels = params.get('debug') === '86' ? withRaft86(campaign) : campaign
  if (levels !== campaign && params.get('board') === campaign[85].next?.key)
    params.set('board', levels[85].next!.key!)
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
