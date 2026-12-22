import type { Dir, Level, Move, Pos, State, Step } from '../contracts'
import { BITS, floeDestination, floeVector } from '../core'
import { foxAside } from '../art/bus'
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
  const { mechanics } = level
  let hit = -Infinity,
    landing = -Infinity,
    turn = -Infinity,
    lower = -Infinity,
    snap = -Infinity,
    caught = -Infinity
  let impact = [1, 0],
    exit = [0, -1],
    blocked = false
  let aside: number[] | undefined
  let paw = -Infinity,
    tail: Step[] = []
  let path: Step[] = []
  let snapPoint: Pos | undefined
  let elapsed = 0
  let direction: Dir = 'down'
  const { r } = painter(ctx)
  const ascending = layout.includes('/')
  const log = at(ascending ? '/' : '%')
  const web = at('w')
  const gate = at('D')
  const plate = at('=')
  const snow = at('!')
  if (initial.fox !== undefined) {
    // A reload has no trail. Find a walk around trees to Mika's last stop.
    const start = initial.fox
    const end = initial.y * width + initial.x
    const queue = [start]
    const parent = new Map([[start, start]])
    for (const id of queue) {
      if (parent.has(end)) break
      const { x, y } = point(id)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const tile = level.rows[y + dy]?.[x + dx]
        const next = id + dx + dy * width
        if (!tile || tile === '#' || parent.has(next)) continue
        parent.set(next, id)
        queue.push(next)
      }
    }
    if (!parent.has(end)) path.push({ ...initial, tile: 'f', teleport: true })
    else
      for (let id = end; id !== start; id = parent.get(id)!)
        path.unshift({ ...point(id), tile: 'f', bits: 0 })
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
    if (aside) {
      const k = Math.min(1, age / 240)
      x += Math.round(aside[0] * tile * smooth(k))
      y += Math.round(aside[1] * tile * smooth(k) - 6 * Math.sin(Math.PI * k))
    }
    // A brief ear twitch and a little glint above the fox between runs.
    const twitch = (elapsed % 4810) - 4230
    if (animated && !running && age > 270 && twitch > 0 && twitch < 420) {
      const tilt = Math.sin((twitch * Math.PI * 2) / 420)
      r(p.glow, x - 10, y - 12, 3)
      if (Math.abs(tilt) > 0.5) r(p.glow, x - 9, y - 13, 1, 3)
      ctx.translate(x, y + 6)
      ctx.rotate(tilt * 0.08)
      ctx.translate(-x, -y - 6)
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
      if (mechanics?.log && '/%'.includes(step.tile)) {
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
      if (mechanics?.snowman && changed & BITS.broken) {
        hit = elapsed
        impact = vector
      }
      if (mechanics?.lift && changed & BITS.plate) lower = elapsed
      if (mechanics?.ice && move.path.at(-1)?.tile === 'I') landing = elapsed
      if (mechanics?.web && move.state.bits & BITS.web) caught = elapsed
      if (mechanics?.fox) {
        tail = path
        path = move.path
        aside = foxAside(level, move.state)
        paw = elapsed
      }
    },
    release(step: Step) {
      if (!animated) return
      snap = elapsed
      snapPoint = { x: pixel(step.x), y: pixel(step.y) }
    },
    crate(x: number, y: number, loaded: boolean) {
      lift(
        ctx,
        ...plate,
        Math.round(x),
        Math.round(y),
        ...gate,
        elapsed,
        loaded ? elapsed - lower : Math.max(-1, 530 - (elapsed - lower)),
      )
    },
    draw(state: State, hero: Pos, move: Move | undefined, progress: number, front: boolean) {
      if (mechanics?.web) {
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
        const end = phase === 'snap' && snapPoint ? snapPoint : hero
        silk(
          ctx,
          ...web,
          elapsed,
          phase,
          Math.round(end.x),
          Math.round(end.y) + 9,
          Number.isFinite(age) ? age : 500,
          front,
        )
      }
      if (front) return
      if (mechanics?.snowman)
        snowGuy(ctx, ...snow, elapsed, state.bits & BITS.broken ? elapsed - hit : -1, impact[0], impact[1])
      if (mechanics?.log) timber(ctx, ...log, elapsed, ascending, elapsed - turn, exit[0], exit[1], blocked)
      if (mechanics?.fox) foxDraw(state, move?.accepted ? progress : undefined, hero)
      if (mechanics?.ice) {
        const id = state.ice!,
          [x, y] = cell(id)
        const drifting = animated && move?.state.ice !== undefined && move.state.ice !== id
        const vector = floeVector(level)
        const distance = drifting ? smooth(progress) * tile : 0
        const phase = drifting ? 'drift' : elapsed - landing < 410 ? 'land' : 'idle'
        const blocked = floeDestination(level, id) === id
        floe(
          ctx,
          x + distance * vector.x,
          y + distance * vector.y,
          elapsed,
          phase,
          drifting ? 380 * progress : elapsed - landing,
          blocked,
          vector,
        )
      }
    },
  }
}
