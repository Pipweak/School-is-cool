import { roomEffects, roomPickup, kissMs, kissSide } from '../art/roomEffects'
import { busAnimation } from '../art/bus'
import { expressiveScene } from '../art/expressive'
import { streetTraffic, waitingArrow } from '../art/road'
import type { Dir, Level, Move, Pos, SceneView, Settings, State, Step } from '../contracts'
import { board } from '../art/landscape'
import { hearth } from '../art/bakery'
import { mikaAtlas } from '../art/mika'
import { timberRaft } from '../art/ferry'
import { drawSluice } from '../art/sluice'
import { tideSign } from '../art/tidalBank'
import { car, crossing } from '../art/transit'
import { fox } from '../art/landmarks'
import { crate, floe } from '../art/terrain'
import { BITS, carAt, pickupBit, tidePhase, tideWarnings } from '../core'
import { ink as p, painter, rim, tile, surface } from '../art/pixels'
import { goal } from '../art/tiles'
import { trialScene } from './trialScene'
import { bollardScene } from '../art/bollards'
import { webPullMs, webTravel, foxTravel, bollardMs, quickBollardMs } from './trialTiming'

const px = (tileCoord: number) => rim + (tileCoord + 0.5) * tile
const sign = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
const face = (start: Pos, end: Pos): Dir =>
  end.x > start.x ? 'right' : end.x < start.x ? 'left' : end.y < start.y ? 'up' : 'down'

function interpolate(start: Pos, move: Pick<Move, 'path'>, distance: number) {
  const i = Math.min(Math.floor(distance), move.path.length - 1)
  const a = i === 0 ? start : move.path[i - 1]
  const b = move.path[i]
  const t = distance - i
  // A tunnel has two mouths, never a line across the intervening cells.
  // The ghost hint and the trail sample the very same discontinuous path.
  if (b.teleport) {
    const point = t < 0.5 ? a : b
    const dir = face(move.path[i - 2] ?? start, a)
    return { x: px(point.x), y: px(point.y), dir, alpha: Math.abs(2 * t - 1) }
  }
  return { x: px(a.x + (b.x - a.x) * t), y: px(a.y + (b.y - a.y) * t), dir: face(a, b), alpha: 1 }
}

const impactMs = 60
const shoveMs = 150
const turnMs = 180
const entranceMs = 180
const shoreMs = 620

interface Slide {
  pulling: boolean
  input: Dir
  impactAt?: number
  move: Move
  from: State
  travel: number
  delay: number
  passed: number
  tunnels: number[]
  pauseAt: number
  pauseLength: number
  onStep: (step: Step) => void
  done: () => void
}
type Display = Omit<SceneView, 'pause' | 'destroy'> & {
  coach: ReturnType<typeof busAnimation>
  update: (time: number, delta: number) => void
}

export function presentation(
  ctx: CanvasRenderingContext2D,
  upload: () => void,
  resize: (size: number) => void,
): Display {
  const { r, box, sprite } = painter(ctx)
  const mika = mikaAtlas()
  const coach = busAnimation(ctx)
  let expressive: ReturnType<typeof expressiveScene> | undefined
  let withoutBag: ReturnType<typeof mikaAtlas> | undefined
  let partner: ReturnType<typeof mikaAtlas> | undefined
  let miko: ReturnType<typeof mikaAtlas> | undefined
  let bollards: ReturnType<typeof bollardScene> | undefined
  let trial: ReturnType<typeof trialScene> | undefined
  let greeting = -Infinity
  let morning: { step: number; start: number; preview: Move } | undefined
  let ghost: CanvasRenderingContext2D | undefined
  let schoolReminder = Infinity
  let trafficMs = 0
  let waitingDir: Dir | undefined
  let signalStamp = 0
  let level: Level
  let rink: ReturnType<typeof board>
  let player: State
  let settings: Settings
  let motion: Slide | undefined
  let shore: { bits: number; progress: number } | undefined
  let warnings: ReturnType<typeof tideWarnings> = []
  let hint: { strength: number; dir: Dir; move: Move } | undefined
  let dir: Dir = 'down'
  let action: 'idle' | 'bump' | 'stop' | 'win' | 'hint' | 'slide' = 'idle'
  let transferStart = -Infinity
  let clock = 0
  let elapsed = 0
  let sincePaint = 0
  let carStart = -Infinity
  const pickups: { step: Step; start: number }[] = []
  const effects = () => settings.effects && !settings.reduced
  // Only the drawing keeps the previous tide. Input uses the new state on landing.
  function changesShore(run: Slide) {
    return !!rink.shore && effects() && run.move.accepted && tidePhase(run.from.bits) % 3 === 2
  }
  function advanceShore(delta: number) {
    if (!shore) return
    shore.progress += delta / shoreMs
    if (motion?.move.accepted) {
      // If Mika heads straight onto the newly exposed ice, uncover it before
      // her skates reach the first shallow tile, without slowing the slide.
      const first = motion.move.path.findIndex((step) => step.tile === 'z')
      if (first >= 0) shore.progress = Math.max(shore.progress, distance(motion) / (first + 0.5))
    }
    if (shore.progress >= 1 || !effects()) shore = undefined
  }
  function begin(next: typeof action) {
    action = next
    elapsed = 0
    sincePaint = Infinity
  }
  function advance() {
    if (!motion) return
    const run = motion
    const progress = distance(run)
    const pushing = run.impactAt !== undefined
    // Keep the last step (including a possible pressure plate change) pending
    // while Mika is stopped and the crate is still crossing its tile.
    if (
      run.impactAt !== undefined &&
      progress === run.move.path.length &&
      elapsed < run.impactAt + impactMs + shoveMs
    )
      return
    while (run.passed < Math.floor(progress)) {
      const before = run.passed ? run.move.path[run.passed - 1].bits : run.from.bits
      const step = run.move.path[run.passed++]
      if (run.pulling && run.passed === 1) trial?.release(step)
      expressive?.step(step, clock)
      trial?.step(run.move, run.passed - 1, step)
      if (effects()) bollards?.step(run.move, step, clock)
      if (effects() && !run.move.entrance && (before ^ step.bits) & (pickupBit(step.tile) | BITS.visit))
        pickups.push({ step, start: clock })
      run.onStep(step)
      if (motion !== run) return
    }
    if (progress >= run.move.path.length) {
      // Leave enough time to see the door or the attempted turn against a wall.
      const hold = run.move.entrance ? entranceMs : run.move.blockedTurn ? turnMs : 0
      if (!settings.reduced && elapsed < run.delay + run.travel + hold) return
      if (!run.move.twinPath && !pushing)
        dir = run.move.blockedTurn ?? interpolate(run.from, run.move, progress).dir
      if (run.move.entrance && !settings.reduced) paint()
      if (changesShore(run)) shore = { bits: run.from.bits, progress: 0 }
      if (level.sluice && run.move.path.at(-1)?.tile === 'q') transferStart = clock
      trial?.finish(run.from, run.move, sign[run.input])
      player = run.move.state
      if (rink.shore) warnings = tideWarnings(level, player)
      carStart = clock
      motion = undefined
      begin(pushing ? 'idle' : 'stop')
      // The bus transition captures this texture synchronously in done().
      if (player.won && (level.next || level.room || level.interiors) && !settings.reduced) paint()
      run.done()
    }
  }
  function distance(run: Slide) {
    if (run.pulling) {
      const ms = Math.max(0, elapsed - run.delay)
      if (ms < webPullMs) return Math.min(0.999, 1 - (1 - Math.min(1, ms / (webPullMs - 35))) ** 2.25)
      // A tunnel adds a visual step, not a third tile of travel.
      if (ms >= run.travel) return run.move.path.length
      const k = (ms - webPullMs) / (run.travel - webPullMs)
      return 1 + (run.move.path.length - 1) * k * k * (3 - 2 * k)
    }
    if (run.impactAt !== undefined && elapsed >= run.impactAt) return run.move.path.length
    const t = Math.max(0, Math.min(1, (elapsed - run.delay) / run.travel))
    if (run.move.sailing) return run.move.path.length * t * t * (3 - 2 * t)
    // Short push-off, constant-speed middle, quick braking.
    const eased = t < 0.12 ? (t * t) / 0.24 : t > 0.88 ? 0.88 - ((1 - t) * (1 - t)) / 0.24 : t - 0.06
    if (t === 1) return run.move.path.length
    // Leave four ordinary tile intervals for each fade-out and reappearance.
    let d = ((run.move.path.length + 3 * run.tunnels.length + run.pauseLength) * eased) / 0.88
    if (d > run.pauseAt) d -= Math.min(run.pauseLength, d - run.pauseAt)
    for (const i of run.tunnels) {
      if (d <= i) break
      d -= Math.min(3, (d - i) * 0.75)
    }
    return d
  }
  function sparkle(x: number, y: number, t: number) {
    const size = Math.floor(Math.sin(t) * 1.5 + 1)
    if (size < 0) return
    r(p.snow, x - size, y, 1 + size * 2)
    r(p.snow, x, y - size, 1, 1 + size * 2)
  }
  function collected() {
    const duration = level.room === 'grandma' ? kissMs : 540
    while (pickups.length && clock - pickups[0].start >= duration) pickups.shift()
    for (const { step, start } of pickups) {
      const t = (clock - start) / duration
      if (roomPickup(ctx, level, step, t, mika)) continue
      const x = px(step.x)
      const y = px(step.y) - 6 - 18 * t
      ctx.globalAlpha = Math.min(1, (1 - t) * 3)
      if (step.tile === 'm' || level.room === 'grandma') {
        sprite(
          ['.rr..rr.', 'rwwrrccr', 'rwcccccr', 'rccccccr', '.rccccr.', '..rccr..', '...rr...'],
          { r: p.wine, w: p.pink, c: p.coral },
          x - 4,
          y - 4,
        )
      } else {
        box(p.sienna, x - 3, y - 3, 7, 7, 3)
        box(p.sun, x - 2, y - 2, 5, 5, 2)
      }
      sparkle(x - 7, y + 3, 2 + 5 * t)
      sparkle(x + 7, y - 3, 6 * t)
    }
    ctx.globalAlpha = 1
  }
  function drawAir(bits: number) {
    const { size } = rink
    const school = bits & BITS.visit ? rink.threshold : rink.school
    if (!level.room)
      for (let i = 0; i < Math.ceil(size / 7); i++) {
        const d = clock * (0.008 + (i % 4) * 0.004)
        const x = (i * 83 + d * 0.36 + Math.sin(d * 0.11 + i) * 4 + size) % size
        const y = (i * 31 + d) % size
        if (Math.abs(x - px(player.x)) < 10 && Math.abs(y - px(player.y)) < 10) continue
        r(p.snow, x, y, 1 + (i % 7 === 0 ? 1 : 0))
        if (i % 7 === 0) r(p.pearl, x + 1, y + 1)
      }
    for (let i = 0; i < 4; i++) {
      sparkle(school.x + (i % 2 === 0 ? -10 : 9), school.y + (i < 2 ? -11 : 7), clock / 380 + i * 2)
    }
  }
  function drawTrail(run: Slide, d: number) {
    for (let j = 1; j <= 16; j++) {
      if (d < j * 0.08) break
      const { x, y, dir, alpha } = interpolate(run.from, run.move, d - j * 0.08)
      const [dx, dy] = sign[dir]
      const s = j % 2 ? 1 : -1
      ctx.globalAlpha = (17 - j) * 0.045 * alpha
      r(p.snow, x + dy * s * 3, y + 8 + dx * s * 3, 2, 2)
      r(p.foam, x + dy * s * (3 + j * 0.25), y + 6 + dx * s * (3 + j * 0.25) - (j % 3), 1)
    }
    ctx.globalAlpha = 1
  }
  function drawHint(start: Pos, twin: boolean) {
    if (!hint) return
    const x = px(start.x),
      y = px(start.y)
    const path = twin ? hint.move.twinPath! : hint.move.path
    // The stationary twin is being used as an anchor. Only show the
    // movement arrow over the skater that can actually take this hint.
    if (hint.move.twinPath && path.every((s) => s.x === start.x && s.y === start.y)) return
    const accent = twin ? p.violet : p.sun
    const [dx, dy] = sign[hint.dir]
    const pulse = settings.reduced ? 0 : Math.round(Math.sin(elapsed / 160))
    const cx = x + dx * (17 + pulse),
      cy = y + dy * (17 + pulse)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(Math.atan2(dy, dx))
    for (const size of [5, 3]) {
      for (let i = -size; i <= size; i++) {
        const shift = Math.abs(i)
        r(size === 5 ? p.wine : accent, 1 - shift, i, size)
      }
    }
    ctx.restore()
    if (hint.strength < 2) return
    const end = path[path.length - 1]
    if (hint.move.sailing) {
      for (const point of path.slice(0, -1)) {
        box(p.navy, px(point.x) - 2, px(point.y) - 2, 5, 5)
        box(p.glow, px(point.x) - 1, px(point.y) - 1, 3, 3)
      }
    }
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const cornerX = px(end.x) + sx * 10,
          cornerY = px(end.y) + sy * 10
        const markX = cornerX - (sx > 0 ? 4 : 0),
          markY = cornerY - (sy > 0 ? 4 : 0)
        r(p.wine, markX - 1, cornerY - 1, 7, 4)
        r(p.wine, cornerX - 1, markY - 1, 4, 7)
        r(accent, markX, cornerY, 5, 2)
        r(accent, cornerX, markY, 2, 5)
      }
    if (hint.strength < 3) return
    const duration = hint.move.path.length * 125 + 250
    const t = settings.reduced ? 1 : Math.min(1, (elapsed % (duration + 600)) / duration)
    const ghost = interpolate(start, { path }, t * path.length)
    ctx.globalAlpha = 0.48 * ghost.alpha
    const draw = skaterSprite(twin, player.bits)
    if (hint.move.sailing) timberRaft(ctx, ghost.x, ghost.y, 0)
    draw(
      ctx,
      ghost.x,
      ghost.y - (hint.move.sailing ? 4 : 0),
      ghost.dir,
      hint.move.sailing ? 'idle' : 'slide',
      Math.floor(elapsed / 95),
    )
    ctx.globalAlpha = 1
  }
  function spray(x: number, y: number, c: typeof p.snow | typeof p.gold) {
    const win = action === 'win'
    const t = elapsed / (win ? 650 : 200)
    if (t >= 1) return
    for (let i = 0; i < (win ? 24 : 10); i++) {
      const theta = i * 2.4
      const dx = Math.cos(theta) * (win ? 36 : 16)
      const dy = (Math.sin(theta) * 0.5 + 1) * (win ? 50 : 16)
      r(i % 2 ? c : p.snow, x + dx * t, y + 6 - dy * t * (1 - t) * 3.2, i % 3 === 0 ? 2 : 1, 2)
    }
  }
  function position(id: number) {
    const width = level.rows[0].length
    return { x: id % width, y: Math.floor(id / width) }
  }
  function movingProps(bits: number, d: number) {
    const target = motion?.move.state
    if (player.crate !== undefined) {
      const old = position(player.crate)
      const next = position(target?.crate ?? player.crate)
      const t =
        motion?.impactAt === undefined ? 0 : Math.max(0, (elapsed - motion.impactAt - impactMs) / shoveMs)
      const x = px(old.x + (next.x - old.x) * t),
        y = px(old.y + (next.y - old.y) * t)
      if (level.mechanics?.lift) trial?.crate(x, y, !!(bits & BITS.plate))
      else if (expressive) expressive.crate(x, y, !!(bits & BITS.plate), t)
      else crate(ctx, x, y, !!(bits & BITS.plate))
    }
    if (player.ice !== undefined && !level.mechanics?.ice) {
      const pos = position(player.ice)
      const canDrift = '.S'.includes(level.rows[pos.y][pos.x + 1] ?? '#')
      const t = target?.ice === player.ice + 1 && effects() ? Math.min(1, d) : 0
      floe(ctx, px(pos.x + t), px(pos.y), canDrift)
    }
    if (player.fox !== undefined && !level.mechanics?.fox) {
      const pos = position(player.fox)
      const t = motion && effects() && target?.fox !== player.fox ? d / motion.move.path.length : 0
      // The fox takes over the previous stop. Swap with a short dip
      // rather than drawing a straight leap through solid trees.
      const at = t < 0.5 ? pos : player
      const x = px(at.x),
        y = px(at.y)
      ctx.globalAlpha = Math.abs(1 - 2 * t)
      box(p.pine, x - 10, y + 3, 21, 6, 3)
      fox(ctx, x, y + 5 - Math.round(Math.abs(Math.sin(t * Math.PI * 2)) * 4))
      ctx.globalAlpha = 1
    }
  }
  function skaterSprite(twin: boolean, bits: number) {
    if (twin) return level.mechanics?.duo ? miko! : partner!
    const missing =
      level.room === 'home'
        ? !(bits & BITS.visit)
        : level.interiors?.c?.room === 'home' && (motion?.move.entrance || !(bits & pickupBit('c')))
    const stored = level.room === 'school' || (level.interiors?.k?.room === 'school' && bits & pickupBit('k'))
    return missing || stored ? (withoutBag ??= mikaAtlas(false, false)) : mika
  }
  function skater(start: Pos, twin: boolean, d: number) {
    const draw = skaterSprite(twin, motion?.passed ? motion.move.path[motion.passed - 1].bits : player.bits)
    const path = twin ? motion?.move.twinPath : motion?.move.path
    const location = path ? interpolate(start, { path }, d) : undefined
    const waiting = player.twin !== undefined && level.rows[start.y][start.x] === 'G' && !player.won
    if (waiting) return
    let alpha = location?.alpha ?? 1
    let x = location?.x ?? px(start.x)
    let y = location?.y ?? px(start.y)
    if (level.room === 'grandma' && effects()) {
      // Ease into the shared pose during the last tile, without pausing input.
      const goal = path?.at(-1)
      if (goal?.tile === 'G' && !(player.bits & BITS.visit))
        x += kissSide(level, goal.x) * 14 * Math.max(0, 1 + d - path!.length) ** 2
      if (!motion && pickups.length && clock - pickups[0].start < kissMs) return
    }
    if (!twin && level.stopAtDoor && level.interiors?.[level.rows[start.y][start.x]]) {
      y += Math.round(5 * Math.max(0, 1 - d))
    }
    if (!twin && motion?.move.entrance && d === path?.length && !settings.reduced) {
      // Leave the lit storefront visible in the frame that the iris closes on.
      const entering = Math.min(1, Math.max(0, (elapsed - motion.delay - motion.travel) / entranceMs))
      box(p.glow, x - 2, y + 1, 5, 7)
      y -= Math.round(entering * 4)
      alpha *= 1 - entering
    }
    if (level.ferry) {
      const { row, left, right } = level.ferry
      const sailing = motion?.move.sailing
      const dock = player.bits & BITS.raft ? left : right
      const afloat = sailing || (!motion && start.x === dock && start.y === row)
      const time = effects() ? clock : 0
      const sink =
        afloat && action === 'stop' && effects() && elapsed < 320
          ? 2.6 * Math.sin((Math.PI * elapsed) / 200) * (1 - elapsed / 400)
          : 0
      const bob = Math.round(Math.sin(time / 365) + sink)
      timberRaft(
        ctx,
        sailing ? x : px(dock),
        px(row) + bob,
        time,
        sailing && effects() ? sign[dir][0] : 0,
        afloat && action === 'stop' && effects() ? elapsed : Infinity,
      )
      if (afloat) {
        draw(ctx, x, y + bob - 4, dir, 'idle', Math.floor(time / 430))
        drawHint(start, twin)
        return
      }
    }
    if (expressive) y += expressive.height(clock, twin, action, elapsed)
    if (expressive && action === 'stop' && !motion) {
      const back = expressive.recoil(x, y, dir, elapsed)
      x -= sign[dir][0] * back
      y -= sign[dir][1] * back
    }
    const turn = motion && !twin && d === path?.length && motion.move.blockedTurn
    if (turn && motion && !settings.reduced) {
      const offset = Math.round(5 * Math.sin((Math.PI * (elapsed - motion.delay - motion.travel)) / turnMs))
      x += sign[turn][0] * offset
      y += sign[turn][1] * offset
    }
    const impact = motion?.impactAt === undefined ? -1 : elapsed - motion.impactAt
    if (motion && location && path && !motion.move.twinPath && effects() && impact < 0) drawTrail(motion, d)
    ctx.globalAlpha = 0.76 * alpha
    box(level.room ? '#ad7977' : p.deep, x - 8, y + 5, 17, 6, 3)
    ctx.globalAlpha = alpha
    const wave = morning?.step === 0 ? (clock - morning.start) % 3800 : clock - greeting - (twin ? 60 : 510)
    expressive?.skater(clock, x, y, twin, !!motion, action, elapsed, wave)
    if (!motion && wave >= 0 && wave < 580 && effects())
      draw(ctx, x, y, 'down', 'salute', Math.floor(wave / 73))
    else if (motion && location && path) {
      const i = Math.min(path.length - 1, Math.floor(d))
      const prev = path[i - 1] ?? start
      const still = prev.x === path[i].x && prev.y === path[i].y
      if (!still && !twin) dir = turn || location.dir
      if (turn) draw(ctx, x, y, turn, 'bump', 1)
      else if (!twin && motion.move.entrance && d === path.length) draw(ctx, x, y, 'up', 'stop', 0)
      else if (impact >= 0) draw(ctx, x, y, dir, 'bump', Math.min(3, Math.floor(impact / 40)))
      else if (still) draw(ctx, x, y, dir, 'idle', 0)
      else if (elapsed < motion.delay) draw(ctx, x, y, dir, 'lean', Math.floor(elapsed / 20))
      else if (path.length > 5 && d > 3 && d < 5 && effects())
        draw(ctx, x, y, dir, 'wobble', Math.floor(elapsed / 35))
      else draw(ctx, x, y, dir, 'slide', Math.floor(elapsed / 50))
    } else if (!settings.reduced && action === 'bump' && elapsed < 160)
      draw(ctx, x, y, dir, 'bump', Math.floor(elapsed / 40))
    else if (!settings.reduced && action === 'stop' && elapsed < 135)
      draw(ctx, x, y, dir, 'stop', Math.floor(elapsed / 45))
    else if (action === 'win') draw(ctx, x, y, 'down', 'win', settings.reduced ? 6 : Math.floor(elapsed / 80))
    else if (action === 'hint')
      draw(ctx, x, y, dir, 'hint', settings.reduced ? 0 : Math.min(3, Math.floor(elapsed / 110)))
    else if ((clock + (twin ? 1200 : 0)) % 4100 > 3960 && !settings.reduced) draw(ctx, x, y, dir, 'blink', 0)
    else draw(ctx, x, y, dir, 'idle', settings.reduced ? 0 : Math.floor(clock / 430) + (twin ? 2 : 0))
    ctx.globalAlpha = 1
    if (effects()) {
      if (action === 'win') spray(x, y, p.gold)
      if (action === 'stop' || action === 'bump') spray(x, y, p.snow)
    }
    if (player.bits & BITS.web && !motion && !level.mechanics?.web) {
      box(p.grape, x + 4, y + 2, 8, 10, 2)
      sprite(['.www.', 'ww.ww', '...ww', '..ww.', '.ww..', 'ww...', 'wwwww'], { w: p.snow }, x + 5, y + 3)
    }
    drawHint(start, twin)
  }
  function morningEffects() {
    const { x, y } = rink.school
    if (!morning) {
      if (clock >= schoolReminder && effects()) {
        sparkle(x - 15, y - 12, clock / 210)
        sparkle(x + 15, y + 6, clock / 210 + 2)
      }
      return
    }
    const { step, start, preview } = morning
    const t = clock - start
    if (step === 1 && effects()) {
      const lift = Math.round(3 * Math.sin(Math.PI * Math.min(1, t / 480)))
      if (lift) goal(ctx, x, y - lift)
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t / 170)
      for (const dx of [-8, 6]) r(p.glow, x + dx, y + 1 - lift, 3, 2)
      ctx.globalAlpha = 1
    }
    if (step < 2 || !preview.accepted) return
    const end = preview.state
    const X = px(end.x),
      Y = px(end.y)
    if (step === 2) {
      ctx.globalAlpha = effects() ? 0.55 + 0.15 * Math.sin(t / 210) : 0.5
      box(p.glow, X - 11, Y - 11, 22, 22, 2)
      if (effects())
        for (let i = 0; i < 10; i++) {
          const f = (t + 1800 - i * 51) % 1800
          if (f > 700) continue
          ctx.globalAlpha = Math.min(1, (700 - f) / 280)
          r(p.snow, X + tile + (i % 2 ? 1 : -1) * (7 + f * 0.014), Y - 10 + f * f * 0.000048 + (i % 3), 2, 2)
        }
      ctx.globalAlpha = 1
      return
    }
    // The preview samples the actual path and never commits a move.
    const age = effects() ? t % 2500 : 1000
    if (age > 1570) return
    const f = Math.min(1, Math.max(0, (age - 130) / 840))
    const point = interpolate(player, preview, (preview.path.length * (1 - Math.cos(Math.PI * f))) / 2)
    const layer = (ghost ??= surface(40))
    layer.clearRect(0, 0, 40, 40)
    mika(
      layer,
      20,
      26,
      'right',
      f < 1 ? 'slide' : 'stop',
      f < 1 ? Math.floor(age / 105) : Math.min(2, Math.floor((age - 970) / 70)),
    )
    layer.globalCompositeOperation = 'source-atop'
    layer.fillStyle = '#22a7ec70'
    layer.fillRect(0, 0, 40, 40)
    layer.globalCompositeOperation = 'source-over'
    if (effects()) {
      for (let j = 1; j < Math.min(10, (point.x - px(player.x)) / 2); j++) {
        ctx.globalAlpha = (10 - j) * 0.09
        r(p.snow, point.x - 2 * j, point.y + 7 + (j % 2), 2)
      }
      const u = (age - 970) / 420
      if (u >= 0 && u < 1)
        for (let i = 0; i < 10; i++) {
          ctx.globalAlpha = 1 - u
          r(
            i % 3 ? p.snow : p.water,
            X + (i % 2 ? 1 : -1) * (3 + u * (5 + i)),
            Y + 7 - Math.sin(u * Math.PI) * ((i % 5) + 2),
            2,
          )
        }
    }
    ctx.globalAlpha = 0.43 * Math.min(1, age / 210, (1570 - age) / 440)
    ctx.drawImage(layer.canvas, Math.round(point.x) - 20, Math.round(point.y) - 26)
    ctx.globalAlpha = 1
  }
  function paint() {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    const bits = motion?.passed ? motion.move.path[motion.passed - 1].bits : player.bits
    const entrance = motion?.move.entrance
    ctx.drawImage(rink.background(entrance ? bits & ~pickupBit(entrance) : bits), 0, 0)
    bollards?.draw(bits, effects() ? clock : 0)
    rink.current?.(ctx, effects() ? clock : 0)
    if (level.sluice) {
      // Catch up with rapid inputs before Mika enters the newly exposed ice.
      if (motion?.move.accepted && motion.move.path.some((step) => 'QV'.includes(step.tile)))
        transferStart = -Infinity
      drawSluice(
        ctx,
        level.sluice,
        player.bits,
        effects() ? clock : 0,
        effects() ? clock - transferStart : Infinity,
        rink.junction,
      )
    }
    if (rink.shore) {
      let progress = shore?.progress ?? 0
      if (!shore && motion?.move.accepted && effects() && !changesShore(motion)) {
        progress = (elapsed - motion.delay) / motion.travel
      }
      rink.shore(
        ctx,
        shore?.bits ?? player.bits,
        effects() ? clock : 1100,
        Math.max(0, Math.min(1, progress)),
      )
    }
    if (effects()) for (const { x, y } of rink.ovens) hearth(ctx, x, y, clock)
    if (effects() && (level.room || level.interiors))
      roomEffects(ctx, level, bits, clock, player, action === 'idle' ? elapsed : Infinity)
    for (const { x, y, col, row } of rink.cars) {
      const right = !carAt(level, col, row, bits)
      const t = effects() ? Math.min(1, (clock - carStart) / 130) : 1
      car(ctx, x, y, right, right ? t : 1 - t)
    }
    if (rink.street) {
      // Interpolate car positions between clock ticks, never the change of light.
      const phase = trafficMs % 6000
      const between = phase >= 4000 ? Math.min(clock - signalStamp, 100, 5999 - phase) : 0
      streetTraffic(ctx, rink.street, trafficMs + Math.max(0, between), settings.reduced, effects())
      if (waitingDir && !motion) waitingArrow(ctx, player, waitingDir, effects() ? clock : 0)
    } else for (const { x, y } of rink.crossings) crossing(ctx, x, y, trafficMs, settings.reduced)
    const d = motion ? distance(motion) : 0
    expressive?.draw(clock)
    movingProps(bits, d)
    const hero =
      trial && (motion ? interpolate(player, motion.move, d) : { x: px(player.x), y: px(player.y) })
    const progress = motion ? Math.max(0, Math.min(1, (elapsed - motion.delay) / motion.travel)) : 0
    if (hero) trial?.draw(player, hero, motion?.move, progress, false)
    // The school pennant and its sparkles stay behind the players.
    if (effects()) drawAir(bits)
    if (morning || schoolReminder !== Infinity) morningEffects()
    if (motion?.move.unsafeStop) {
      const stop = motion.move.unsafeStop
      tideSign(ctx, px(stop.x), px(stop.y), false)
    } else if (!motion) {
      for (const stop of warnings) {
        const refused = action === 'bump' && dir === stop.dir && (settings.reduced || elapsed < 520)
        tideSign(ctx, px(stop.x), px(stop.y), refused)
      }
    }
    if (coach.draw(level, player, rink.school, clock, effects())) {
      upload()
      sincePaint = 0
      return
    }
    if (player.twin === undefined) skater(player, false, d)
    else if (player.won) {
      skater({ x: player.x - 0.42, y: player.y }, false, d)
      skater({ x: player.x + 0.42, y: player.y }, true, d)
    } else {
      const companion = player.twin < 0 ? undefined : position(player.twin)
      const waiting = level.rows[player.y][player.x] === 'G' || !companion
      if (waiting) {
        const { x, y } = rink.school
        box(p.night, x + 2, y + 1, 10, 10, 2)
        box(companion ? p.gold : p.iris, x + 3, y + 2, 8, 8)
        sprite(['.....ww', '....ww.', 'ww.ww..', '.www...', '..w....'], { w: p.snow }, x + 4, y + 3)
      }
      if (companion && companion.y < player.y) skater(companion, true, d)
      skater(player, false, d)
      if (companion && companion.y >= player.y) skater(companion, true, d)
    }
    if (hero && level.mechanics?.web) trial?.draw(player, hero, motion?.move, progress, true)
    if (effects() && pickups.length) collected()
    upload()
    sincePaint = 0
  }
  return {
    coach,
    clock(ms, waiting) {
      signalStamp = clock
      waitingDir = waiting
      trafficMs = ms
      if (waiting && level?.road !== undefined) dir = waiting
      if (rink?.crossings.length && settings.reduced) paint()
    },
    firstMorning(step, preview) {
      morning = { step, start: clock, preview }
      dir = step === 3 ? 'right' : 'down'
      paint()
    },
    greet() {
      if (level.mechanics?.duo) greeting = clock
    },
    show(next, state, options) {
      morning = undefined
      schoolReminder = Infinity
      greeting = -Infinity
      if (next.mechanics?.duo) miko ??= mikaAtlas(true, true, true)
      else if (state.twin !== undefined) partner ??= mikaAtlas(true)
      carStart = -Infinity
      pickups.length = 0
      motion = undefined
      shore = undefined
      transferStart = -Infinity
      hint = undefined
      if (level !== next) {
        level = next
        rink = board(level)
        resize(rink.size)
      }
      player = state
      warnings = tideWarnings(level, state)
      settings = options
      expressive = effects() ? expressiveScene(ctx, level, rink.underlay) : undefined
      bollards = level.mechanics?.bollards ? bollardScene(ctx, level) : undefined
      trial = level.mechanics ? trialScene(ctx, level, state, effects()) : undefined
      trial?.update(clock)
      dir = level.road !== undefined && waitingDir ? waitingDir : 'down'
      begin('idle')
      paint()
    },
    slide(move, d, onStep, done) {
      if (level.room === 'grandma') pickups.length = 0
      schoolReminder = morning?.step === 3 ? clock + 5000 : Infinity
      morning = undefined
      greeting = -Infinity
      hint = undefined
      dir = d
      const tunnels = move.path.flatMap((step, index) => (step.teleport ? [index] : []))
      const bagTile = level.interiors?.k?.room === 'school' ? 'k' : undefined
      const contact = move.path.findIndex(
        (step) =>
          step.tile === 'h' || (step.tile === bagTile && (step.bits ^ player.bits) & pickupBit(step.tile)),
      )
      const pauseAt =
        !settings.reduced && contact >= 0 && contact < move.path.length - 1
          ? contact + 1 + 3 * tunnels.filter((i) => i < contact).length
          : 0
      // A brief bounce, or a longer stop while Mika takes or stores her bag.
      const pauseLength = pauseAt ? (move.path[contact].tile === 'h' ? 2 : 5) : 0
      const pulling = !!level.mechanics?.web && !!(player.bits & BITS.web) && !settings.reduced
      // Keep sliding over the switch. Allow time for the adjacent posts
      // to retract without adding a stop or delaying any traffic lights.
      const immediate = bollards && effects() && bollardMs(move) === quickBollardMs
      const travel = settings.reduced
        ? 90
        : immediate
          ? 116 + 108 * move.path.length
          : pulling
            ? webTravel(move)
            : level.mechanics?.fox
              ? foxTravel(move)
              : level.mechanics?.ice && player.ice !== move.state.ice
                ? 380
                : move.sailing
                  ? Math.min(900, 200 + move.path.length * 100)
                  : Math.min(1000, 102 + (move.path.length + 3 * tunnels.length + pauseLength) * 42)
      const delay = settings.reduced || pulling ? 0 : 35
      const pushing = !settings.reduced && move.state.crate !== player.crate
      const adjacent = move.path.length === 1 && move.state.x === player.x && move.state.y === player.y
      motion = {
        pulling,
        input: d,
        move,
        from: player,
        onStep,
        done,
        passed: 0,
        tunnels,
        pauseAt,
        pauseLength,
        travel,
        delay,
        impactAt: pushing ? delay + (adjacent ? 0 : travel) : undefined,
      }
      begin('slide')
    },
    hint(strength, d, move) {
      hint = undefined
      if (d && move?.accepted && strength > 0) {
        dir = d
        hint = { strength, dir: d, move }
      }
      begin(hint ? 'hint' : 'idle')
    },
    bump(d) {
      dir = d
      begin('bump')
    },
    victory() {
      hint = undefined
      begin('win')
    },
    update(_time, delta) {
      if (!level) return
      elapsed += delta
      sincePaint += delta
      clock += delta
      trial?.update(clock)
      advanceShore(delta)
      advance()
      if (
        motion ||
        shore ||
        elapsed < 220 ||
        hint ||
        action === 'win' ||
        (!settings.reduced && (sincePaint >= 50 || (level.road !== undefined && trafficMs % 6000 >= 4000)))
      )
        paint()
    },
  }
}
