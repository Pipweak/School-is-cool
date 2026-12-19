// Offline, deterministic authoring tool. Run from v2:
// node --import tsx tools/generate-b.mjs [--jobs=6] [--rounds=6] [--ids=1,2,...]
// The game imports only the checked-in layouts. No runtime randomness or search for content.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import process from 'node:process'
import console from 'node:console'
import { fork } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import { analyze, initial, simulateMove, solve } from '../src/core/index.ts'
import { ice } from '../src/levels/ice.ts'
import { paceCampaign } from './pace-b.mjs'

const studio = runInNewContext(
  readFileSync(new URL('../../docs/game-design/dashboard/model.js', import.meta.url), 'utf8') + ';studio',
)
const days = paceCampaign(studio.plan(studio.variant()))
const output = new URL('../src/levels/boards-b.json', import.meta.url)
const opt = (key, fallback) =>
  process.argv.find((s) => s.startsWith('--' + key + '='))?.split('=')[1] ?? fallback
const rounds = Number(opt('rounds', 5))
const seed = Number(opt('seed', 4317))
const jobs = Number(opt('jobs', 6))
const tags = {
  snow: '*',
  gate: 'aA',
  break: '!',
  crate: 'X',
  plate: '=D',
  turn: '|',
  tunnel: 'oo',
  mirror: '/',
  bounce: 'h',
  web: 'w',
  fox: 'f',
  raft: 'FF',
  floe: 'I',
  tide: 'z',
  water: 'qQV',
  one: '1',
  traffic: 'L',
  detour: 'dHJ',
  twins: 'T',
}
const dirs = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
let random
function init(s) {
  random = () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 4294967296
  }
}
const pick = (a) => a[Math.floor(random() * a.length)]
function coordinates(n, cells) {
  const rows = []
  for (let i = 0; i < cells.length; i += n) rows.push(cells.slice(i, i + n).join(''))
  return rows
}
function step(i, d, n) {
  const [dx, dy] = dirs[d]
  if ((i % n) + dx < 0 || (i % n) + dx >= n) return -1
  const j = i + dx + dy * n
  return j >= 0 && j < n * n ? j : -1
}
function task(id, j) {
  const l = days[id - 1].legs[j]
  const { biome, room, moves } = l
  const village = biome === 'village'
  const extra =
    (room ? 'k' : '') +
    (id === 174 && village ? 'E' : '') +
    (id === 114 && !village ? 'K' : '') +
    (id === 146 && biome === 'forest' ? 'c' : '') +
    (id === 17 || id === 22 ? 'bB' : '') +
    (village ? { 30: 'c', 80: 'ck', 110: 'ckm', 114: 'c' }[id] || '' : '')
  const pieces = 'SG' + l.tags.map((t) => tags[t]).join('') + extra
  const n = id <= 16 ? 6 : id <= 29 ? 7 : id <= 55 ? 8 : id < 112 && id % 2 === 0 ? 8 : 9
  const opts = {
    id,
    biome,
    ordered: id === 110 && village,
    startBits: id === 146 && biome === 'river' ? 65536 : 0,
  }
  return { id, j, biome, n, pieces, l, opts, moves }
}
// If a tile is technically in play but strategically dispensable, move it
// onto the existing solution, or replace a fixed wall by its closed face.
function focus(t, p) {
  const cells = p.cells.slice()
  const bad = pick(p.bad)
  const a = cells.indexOf(bad)
  if (a < 0 || '=X'.includes(bad)) return mutate(t, p)
  const dir = '1234'.includes(bad)
  if (dir) cells[a] = pick('1234')
  if ('/%'.includes(bad)) cells[a] = pick('/%')
  const walls = cells.flatMap((v, i) => (v === '#' ? [i] : []))
  const b = pick(walls.length && random() < 0.45 ? walls : p.trail)
  if (b !== undefined && '.#'.includes(cells[b])) [cells[a], cells[b]] = [cells[b], cells[a]]
  return cells
}
function allocate({ n, pieces, moves }) {
  const cells = Array(n * n).fill('.')
  const add = (tile, test) => {
    for (let a = 0; a < 120; a++) {
      const i = Math.floor(random() * cells.length)
      if (cells[i] === '.' && (!test || test(i))) {
        cells[i] = tile
        return i
      }
    }
  }
  if (pieces.includes('=')) {
    // A crate facing the edge only has to travel one or two squares.
    const d = Math.floor(random() * 4)
    const i = add('=', (i) => step(i, d, n) < 0)
    if (i === undefined) return allocate({ n, pieces, moves })
    const back = (d + 2) % 4
    const pos = step(i, back, n)
    const x = random() < 0.8 ? pos : step(pos, back, n)
    cells[x] = 'X'
    cells[step(x, back, n)] = random() < 0.28 ? 'S' : '.'
  }
  for (let tile of pieces) {
    if ('X=S'.includes(tile) && cells.includes(tile)) continue
    if (tile === '1') tile = pick('1234')
    if (tile === '/') tile = pick('/%')
    const i = add(
      tile,
      tile === 'I'
        ? (i) => cells[step(i, 1, n)] === '.'
        : tile === 'L'
          ? (i) => i % n > 0 && i % n < n - 1 && i >= n && i < n * n - n
          : undefined,
    )
    if (i === undefined) return allocate({ n, pieces, moves })
  }
  for (let a = 0; a < Math.floor(1 + random() * 4 + moves * 0.55); a++) add('#')
  return cells
}
function mutate({ n, pieces }, p) {
  const cells = p.cells.slice()
  // Prefer relocating an unused special onto the existing solution or just ahead of an actual stop.
  const r = random()
  if (r < 0.23 && p.missing.length) {
    const tile = pick(p.missing)
    const i = cells.indexOf(tile)
    const at = pick(p.trail)
    if (i >= 0 && at !== undefined && cells[at] === '.' && !('X='.includes(tile) && pieces.includes('='))) {
      cells[at] = tile
      cells[i] = '.'
      return cells
    }
  }
  if (r < 0.39) {
    const j = Math.floor(random() * cells.length)
    if (cells[j] === '.' || cells[j] === '#') {
      cells[j] = cells[j] === '.' ? '#' : '.'
      return cells
    }
  }
  for (let k = random() < 0.75 ? 1 : 2; k > 0; k--) {
    let a = Math.floor(random() * cells.length),
      b = Math.floor(random() * cells.length)
    for (let trial = 0; cells[a] === '.' && trial < 30; trial++) a = Math.floor(random() * cells.length)
    if (random() < 0.5) {
      const c = step(a, Math.floor(random() * 4), n)
      if (c >= 0) b = c
    }
    if (pieces.includes('=') && ('X='.includes(cells[a]) || 'X='.includes(cells[b]))) continue
    if ('1234'.includes(cells[a]) && random() < 0.4) cells[a] = pick('1234')
    else if ('/%'.includes(cells[a]) && random() < 0.4) cells[a] = pick('/%')
    else [cells[a], cells[b]] = [cells[b], cells[a]]
  }
  return cells
}
function trace(level, route) {
  let s = initial(level),
    touched = '',
    pushed = false,
    floated = false
  const trail = []
  const n = level.rows.length
  let turns = 0
  let last = ''
  for (const d of route) {
    const m = simulateMove(level, s, d)
    if (s.crate !== m.state.crate) pushed = true
    if (s.ice !== m.state.ice) floated = true
    for (const p of m.path) {
      touched += p.tile
      if (p.tile === '.') trail.push(p.y * n + p.x)
    }
    for (const p of m.twinPath ?? []) touched += p.tile
    if (last && 'left right'.includes(last) !== 'left right'.includes(d)) turns++
    last = d
    s = m.state
  }
  if (pushed) touched += 'X'
  if (floated) touched += 'I'
  if (s.bits & 256) touched += '!'
  return { trail, touched, turns }
}
function evaluate(t, cells, quick = false) {
  const { moves, opts, n } = t
  if (cells.includes('I') && cells[step(cells.indexOf('I'), 1, n)] !== '.') return
  const level = { ...opts, rows: coordinates(n, cells) }
  let metrics
  try {
    if (quick) {
      const route = solve(level)
      if (!route) return
      metrics = { route, optimal: route.length, optimalRoutes: 1, losing: 0, reachable: 1, cycles: 0 }
    } else metrics = analyze(level)
  } catch (e) {
    if (e.message.includes('budget')) return
    throw e
  }
  const { route, optimalRoutes, losing, reachable, cycles } = metrics
  if (!route || cycles) return
  const { trail, touched, turns } = trace(level, route)
  const missing = cells.filter((v) => !'.#SG=fT'.includes(v) && !touched.includes(v))
  const count = route.length
  const err = Math.abs(moves - count)
  let score = 10000 - err * 375 - (count < moves ? err * 60 : 0) - missing.length * 5000
  score -= optimalRoutes > 1 ? 6000 + Math.min(100, optimalRoutes * 10) : 0
  score -= losing ? 470 + (300 * losing) / reachable : 0
  score += turns * 4 + Math.min(60, reachable)
  return { cells, trail, missing, metrics, level, score }
}
// When deleting a tile, the optimum must change in length, route or multiplicity.
// A light, gateway or narrative exit crossed on the route is a semantic constraint.
function refine(t, p) {
  const { cells, metrics } = p
  let { level } = p
  const b = cells.slice()
  const n = t.n
  const bad = []
  const removable = (tile) => !'GSKLE.'.includes(tile)
  const passes = (i) => {
    const tile = b[i]
    b[i] = '.'
    const v = { ...level, rows: coordinates(n, b) }
    b[i] = tile
    try {
      const route = solve(v)
      return (
        !route ||
        route.length !== metrics.optimal ||
        route.some((d, i) => metrics.route[i] !== d) ||
        analyze(v).optimalRoutes !== metrics.optimalRoutes
      )
    } catch {
      return false
    }
  }
  // Removing dispensable walls frequently reveals better layouts.
  for (let i = 0; i < b.length; i++)
    if (b[i] === '#' && !passes(i)) {
      b[i] = '.'
      const trial = evaluate(t, b)
      if (
        trial &&
        trial.metrics.optimal === metrics.optimal &&
        trial.metrics.optimalRoutes <= metrics.optimalRoutes &&
        trial.missing.length <= p.missing.length
      ) {
        level = trial.level
      } else b[i] = '#'
    }
  const result = evaluate(t, b)
  for (let i = 0; i < b.length; i++) if (removable(b[i]) && !passes(i)) bad.push(b[i])
  if (level.ordered && (solve({ ...level, ordered: false })?.length ?? 999) >= metrics.optimal)
    bad.push('order')
  result.bad = bad
  result.grade = result.score - bad.length * 2100
  return result
}
function build(t, previous) {
  init(seed * 0x1f123bb5 + t.id * 3501 + t.j * 23)
  if (t.id <= 5) {
    const { rows, optimal } = ice[t.id - 1]
    return { board: { rows, optimal }, stats: { classic: true } }
  }
  let best,
    attempts = 0
  if (previous) {
    const first = evaluate(t, previous.rows.join('').split(''))
    if (first) best = refine(t, first)
  }
  const limit = Number(opt('steps', 240))
  for (let round = 0; round < rounds; round++) {
    let current = round % 2 === 0 ? best : undefined
    if (best?.grade >= 10000) break
    const seen = new Set()
    let fails = 0
    for (let attempt = 0; attempt < limit; attempt++) {
      const cells =
        best?.bad.length && random() < 0.27
          ? focus(t, best)
          : current && fails < 90
            ? mutate(t, current)
            : allocate(t)
      const key = cells.join('')
      if (seen.has(key)) continue
      seen.add(key)
      attempts++
      const candidate = evaluate(t, cells, true)
      if (!candidate) continue
      const accept = !current || candidate.score >= current.score || random() < 0.018 || fails >= 90
      if (!accept) {
        fails++
        continue
      }
      if (!current || candidate.score > current.score || fails >= 90) fails = 0
      else fails++
      current = candidate
      if (
        (best && current.score + 60 < best.grade) ||
        (best && current.missing.length && !best.missing.length)
      )
        continue
      const detailed = evaluate(t, cells)
      if (!detailed || (best && detailed.score < best.grade)) continue
      const r = refine(t, detailed)
      if (!best || r.grade > best.grade) best = r
      if (best.grade >= 10000) break
    }
    if (best?.grade >= 10000) break
  }
  if (!best) throw Error('No solution at ' + t.id + ':' + t.j)
  const { optimal, optimalRoutes, losing, reachable } = best.metrics
  return {
    board: { rows: best.level.rows, optimal },
    stats: {
      optimal,
      delta: optimal - t.moves,
      optimalRoutes,
      losing,
      reachable,
      bad: best.bad,
      missing: best.missing,
      grade: best.grade,
      attempts,
    },
  }
}
function worker() {
  process.on('message', ({ id, j, previous }) => {
    try {
      process.send({ id, j, ...build(task(id, j), previous) })
    } catch (e) {
      process.send({ id, j, error: e.stack })
    }
  })
}
function main() {
  const ids = opt('ids', '').split(',').map(Number)
  const specific = opt('legs', '').split(',')
  const boards = existsSync(output) ? JSON.parse(readFileSync(output, 'utf-8')) : days.map(() => [])
  const picks = days
    .flatMap((r) => r.legs.map((_, j) => ({ id: r.id, j })))
    // Preserve continuous channels. The generic generator scatters two independent F tiles.
    .filter(({ id, j }) => !boards[id - 1][j]?.ferry)
    .filter(({ id, j }) => (!ids[0] || ids.includes(id)) && (!specific[0] || specific.includes(id + '.' + j)))
  if (specific[0])
    picks.sort((a, b) => specific.indexOf(a.id + '.' + a.j) - specific.indexOf(b.id + '.' + b.j))
  for (const t of picks) t.previous = boards[t.id - 1][t.j]
  let finished = 0
  const start = Date.now()
  for (let i = 0; i < Math.min(jobs, picks.length); i++) {
    const child = fork(fileURLToPath(import.meta.url), [...process.argv.slice(2), '--worker'], {
      execArgv: ['--import', 'tsx'],
    })
    const next = () => (picks.length ? child.send(picks.shift()) : child.disconnect())
    child.on('message', ({ id, j, board, stats, error }) => {
      finished++
      console.log(
        [id, j, Date.now() - start, JSON.stringify(stats ?? error)].join(' '),
        opt('print', false) && board ? board.rows.join(' ') : '',
      )
      if (board) boards[id - 1][j] = board
      if (!process.argv.includes('--dry') && (finished % 25 === 0 || picks.length === 0))
        writeFileSync(output, '[\n' + boards.map((day) => '  ' + JSON.stringify(day)).join(',\n') + '\n]\n')
      next()
    })
    next()
  }
}
if (process.argv.includes('--worker')) worker()
else main()
