import type { Dir, Level, Move, Pos, State, Step } from '../contracts'
import { BITS } from '../core'
import { silk, snowGuy, timber } from '../art/forestTrials'
import { lift } from '../art/counterweight'
import { cub, floe } from '../art/riverTrials'
import { ink as p, painter, rim, tile } from '../art/pixels'

const pixel = (n: number) => rim + (n + 0.5) * tile
const smooth = (k: number) => k * k * (3 - 2 * k)

// All transient state is local to the active board. A restored position (undo,
// settings or reload) immediately shows the settled version of each mechanism.
export function trialScene(ctx: CanvasRenderingContext2D, level: Level, initial: State, animated: boolean) {
  const width = level.rows[0].length
  const layout = level.rows.join('')
  const point = (id: number) => ({ x: id % width, y: Math.floor(id / width) })
  const cell = (id: number): [number, number] => [pixel(id % width), pixel(Math.floor(id / width))]
  const at = (symbol: string) => cell(layout.indexOf(symbol))
  const { trial } = level
  let hit = -Infinity,
    landing = -Infinity,
    turn = -Infinity,
    lower = -Infinity,
    snap = -Infinity,
    caught = -Infinity
  let impact = [1, 0],
    exit = [0, -1],
    blocked = false
  let paw = -Infinity,
    tail: Step[] = []
  let path: Step[] = []
  let elapsed = 0
  let direction: Dir = 'down'
  const { r } = painter(ctx)
  const log = at('/')
  const web = at('w')
  const gate = at('D')
  const plate = at('=')
  const snow = at('!')
  if (initial.fox !== undefined) {
    // The first step has no recorded trail. Round the corner on open ice;
    // after a reload never draw a line through trees or between tunnel mouths.
    const from = point(initial.fox)
    let x = from.x,
      y = from.y
    while (x !== initial.x || y !== initial.y) {
      if (x !== initial.x) x += Math.sign(initial.x - x)
      else y += Math.sign(initial.y - y)
      if (level.rows[y][x] === '#') {
        path = [{ ...initial, tile: 'f', teleport: true }]
        break
      }
      path.push({ x, y, tile: 'f', bits: 0 })
    }
  }
  function foxDraw(state: State, progress: number | undefined, hero: Pos) {
    const from = point(state.fox!)
    let [x, y] = cell(state.fox!)
    const running = progress !== undefined && animated && path.length > 0
    const trail = running ? path : tail
    const u = running ? smooth(progress) * trail.length : trail.length
    const age = elapsed - paw
    ctx.save()
    if (animated && (running || age < 620)) {
      for (let i = 0; i < u - 0.25; i++) {
        const step = trail[i]
        if (step.teleport) continue
        ctx.globalAlpha = Math.max(0, 0.58 - (u - i) * 0.08) * (running ? 1 : 1 - age / 620)
        r(p.indigo, pixel(step.x) + (i % 2 ? 2 : -2), pixel(step.y) + 5, 2, 2)
        r(p.foam, pixel(step.x), pixel(step.y) + 4, 2)
      }
      ctx.globalAlpha = 1
    }
    if (running) {
      const i = Math.min(trail.length - 1, Math.floor(u)),
        a = trail[i - 1] ?? from,
        b = trail[i],
        f = u - i
      if (b.teleport) {
        const pos = f < 0.5 ? a : b
        x = pixel(pos.x)
        y = pixel(pos.y)
        ctx.globalAlpha = Math.abs(2 * f - 1)
      } else {
        direction = b.x > a.x ? 'right' : b.x < a.x ? 'left' : b.y > a.y ? 'down' : 'up'
        x = pixel(a.x + (b.x - a.x) * f)
        y = pixel(a.y + (b.y - a.y) * f)
        const hop = Math.round(smooth(Math.max(0, 1 - Math.hypot(x - hero.x, y - hero.y) / 32)) * 16)
        if (a.x === b.x) x += from.x < width / 2 ? hop : -hop
        else y += from.y < width / 2 ? hop : -hop
      }
    } else if (age >= 270 && elapsed % 3600 > 950) {
      const dx = hero.x - x,
        dy = hero.y - y
      direction = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'
    }
    cub(
      ctx,
      x,
      y,
      elapsed,
      direction,
      running ? 'run' : age < 270 ? 'stop' : 'idle',
      running ? elapsed : Number.isFinite(age) ? age : 0,
    )
    ctx.restore()
  }
  return {
    update(time: number) {
      elapsed = animated ? time : 0
    },
    step(move: Move, index: number, step: Step) {
      if (!animated) return
      if (trial === 'log' && step.tile === '/') {
        const next = move.path[index + 1]
        blocked = !next
        exit = next
          ? [next.x - step.x, next.y - step.y]
          : move.blockedTurn === 'left'
            ? [-1, 0]
            : move.blockedTurn === 'right'
              ? [1, 0]
              : move.blockedTurn === 'up'
                ? [0, -1]
                : [0, 1]
        turn = elapsed
      }
    },
    finish(from: State, move: Move, vector: number[]) {
      if (!animated || !move.accepted) return
      const changed = from.bits ^ move.state.bits
      if (trial === 'snowman' && changed & BITS.broken) {
        hit = elapsed
        impact = vector
      }
      if (trial === 'lift' && changed & BITS.plate) lower = elapsed
      if (trial === 'ice' && move.path.at(-1)?.tile === 'I') landing = elapsed
      if (trial === 'web' && move.state.bits & BITS.web) caught = elapsed
      if (trial === 'fox') {
        tail = path
        path = move.path
        paw = elapsed
      }
    },
    release() {
      if (animated) snap = elapsed
    },
    crate(x: number, y: number, loaded: boolean) {
      lift(ctx, ...plate, Math.round(x), Math.round(y), ...gate, elapsed, loaded ? elapsed - lower : -1)
    },
    draw(state: State, hero: Pos, move: Move | undefined, progress: number, front: boolean) {
      if (trial === 'web') {
        const phase =
          state.bits & BITS.web
            ? move && animated
              ? snap >= 0 && elapsed - snap < 300
                ? 'snap'
                : 'pull'
              : 'catch'
            : elapsed - snap < 270
              ? 'snap'
              : 'idle'
        const age = phase === 'snap' ? elapsed - snap : phase === 'catch' ? elapsed - caught : 0
        silk(
          ctx,
          ...web,
          elapsed,
          phase,
          Math.round(hero.x),
          Math.round(hero.y) + 9,
          Number.isFinite(age) ? age : 500,
          front,
        )
      }
      if (front) return
      if (trial === 'snowman')
        snowGuy(ctx, ...snow, elapsed, state.bits & BITS.broken ? elapsed - hit : -1, impact[0], impact[1])
      if (trial === 'log') timber(ctx, ...log, elapsed, true, elapsed - turn, exit[0], exit[1], blocked)
      if (trial === 'fox') foxDraw(state, move?.accepted ? progress : undefined, hero)
      if (trial === 'ice') {
        const id = state.ice!,
          [x, y] = cell(id)
        const drifting = animated && move?.state.ice === id + 1
        const phase = drifting ? 'drift' : elapsed - landing < 410 ? 'land' : 'idle'
        const blocked = id % width === width - 1 || !'.S'.includes(layout[id + 1])
        floe(
          ctx,
          x + (drifting ? smooth(progress) * tile : 0),
          y,
          elapsed,
          phase,
          drifting ? 380 * progress : elapsed - landing,
          blocked,
        )
      }
    },
  }
}
