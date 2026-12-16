import type { Dir, Level, Move, Pos, SceneView, Settings, State, Step } from '../contracts'
import { board } from '../art/landscape'
import { mikaAtlas } from '../art/mika'
import { car } from '../art/transit'
import { carAt, pickupBit } from '../core'
import { ink as p, painter, rim, tile } from '../art/pixels'

const px = (tileCoord: number) => rim + (tileCoord + 0.5) * tile
const sign = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
const face = (start: Pos, end: Pos): Dir =>
  end.x > start.x ? 'right' : end.x < start.x ? 'left' : end.y < start.y ? 'up' : 'down'

function interpolate(start: Pos, move: Move, distance: number) {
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

interface Slide {
  move: Move
  from: State
  travel: number
  delay: number
  passed: number
  tunnels: number[]
  onStep: (step: Step) => void
  done: () => void
}
type Display = Omit<SceneView, 'pause' | 'destroy'> & { update: (time: number, delta: number) => void }

export function presentation(
  ctx: CanvasRenderingContext2D,
  upload: () => void,
  resize: (size: number) => void,
): Display {
  const { r, box, sprite } = painter(ctx)
  const mika = mikaAtlas()
  let level: Level
  let rink: ReturnType<typeof board>
  let player: State
  let settings: Settings
  let motion: Slide | undefined
  let hint: { strength: number; dir: Dir; move: Move } | undefined
  let dir: Dir = 'down'
  let action: 'idle' | 'bump' | 'stop' | 'win' | 'hint' | 'slide' = 'idle'
  let clock = 0
  let elapsed = 0
  let sincePaint = 0
  let carStart = -Infinity
  const pickups: { step: Step; start: number }[] = []
  const effects = () => settings.effects && !settings.reduced
  function begin(next: typeof action) {
    action = next
    elapsed = 0
    sincePaint = Infinity
  }
  function advance() {
    if (!motion) return
    const run = motion
    const progress = distance(run)
    while (run.passed < Math.floor(progress)) {
      const before = run.passed ? run.move.path[run.passed - 1].bits : run.from.bits
      const step = run.move.path[run.passed++]
      if (effects() && (before ^ step.bits) & pickupBit(step.tile)) pickups.push({ step, start: clock })
      run.onStep(step)
      if (motion !== run) return
    }
    if (progress >= run.move.path.length) {
      dir = interpolate(run.from, run.move, progress).dir
      player = run.move.state
      carStart = clock
      motion = undefined
      begin('stop')
      // The bus transition captures this texture synchronously in done().
      if (player.won && level.next && !settings.reduced) paint()
      run.done()
    }
  }
  function distance(run: Slide) {
    const t = Math.max(0, Math.min(1, (elapsed - run.delay) / run.travel))
    // Short push-off, constant-speed middle, quick braking.
    const eased = t < 0.12 ? (t * t) / 0.24 : t > 0.88 ? 0.88 - ((1 - t) * (1 - t)) / 0.24 : t - 0.06
    if (t === 1) return run.move.path.length
    // Leave four ordinary tile intervals for each fade-out and reappearance.
    let d = ((run.move.path.length + 3 * run.tunnels.length) * eased) / 0.88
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
    while (pickups.length && clock - pickups[0].start >= 540) pickups.shift()
    for (const { step, start } of pickups) {
      const t = (clock - start) / 540
      const x = px(step.x)
      const y = px(step.y) - 6 - 18 * t
      ctx.globalAlpha = Math.min(1, (1 - t) * 3)
      if (step.tile === 'm') {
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
  function drawAir() {
    const { size, school } = rink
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
    // Pennant on the school roof.
    if (level.next) return
    r(p.brick, school.x + 5, school.y - 11, 3)
    r(p.coral, school.x + 6, school.y - (Math.floor(clock / 320) % 2 ? 10 : 12), 2)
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
  function drawHint(x: number, y: number) {
    if (!hint) return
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
        r(size === 5 ? p.wine : p.sun, 1 - shift, i, size)
      }
    }
    ctx.restore()
    if (hint.strength < 2) return
    const end = hint.move.state
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const cornerX = px(end.x) + sx * 10,
          cornerY = px(end.y) + sy * 10
        const markX = cornerX - (sx > 0 ? 4 : 0),
          markY = cornerY - (sy > 0 ? 4 : 0)
        r(p.wine, markX - 1, cornerY - 1, 7, 4)
        r(p.wine, cornerX - 1, markY - 1, 4, 7)
        r(p.sun, markX, cornerY, 5, 2)
        r(p.sun, cornerX, markY, 2, 5)
      }
    if (hint.strength < 3) return
    const duration = hint.move.path.length * 125 + 250
    const t = settings.reduced ? 1 : Math.min(1, (elapsed % (duration + 600)) / duration)
    const ghost = interpolate(player, hint.move, t * hint.move.path.length)
    ctx.globalAlpha = 0.48 * ghost.alpha
    mika(ctx, ghost.x, ghost.y, ghost.dir, 'slide', Math.floor(elapsed / 95))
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
  function paint() {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    const bits = motion?.passed ? motion.move.path[motion.passed - 1].bits : player.bits
    ctx.drawImage(rink.background(bits), 0, 0)
    for (const { x, y, col, row } of rink.cars) {
      const right = !carAt(level, col, row, bits)
      const t = effects() ? Math.min(1, (clock - carStart) / 130) : 1
      car(ctx, x, y, right, right ? t : 1 - t)
    }
    // The school pennant and its sparkles stay behind Mika on arrival.
    if (effects()) drawAir()
    const d = motion ? distance(motion) : 0
    const location = motion ? interpolate(motion.from, motion.move, d) : undefined
    const { x, y, alpha } = location ?? { x: px(player.x), y: px(player.y), alpha: 1 }
    if (motion && effects()) drawTrail(motion, d)
    ctx.globalAlpha = 0.76 * alpha
    box(p.deep, x - 8, y + 5, 17, 6, 3)
    ctx.globalAlpha = alpha
    if (motion && location) {
      dir = location.dir
      if (elapsed < motion.delay) mika(ctx, x, y, dir, 'lean', Math.floor(elapsed / 20))
      else if (motion.move.path.length > 5 && d > 3 && d < 5 && effects())
        mika(ctx, x, y, dir, 'wobble', Math.floor(elapsed / 35))
      else mika(ctx, x, y, dir, 'slide', Math.floor(elapsed / 50))
    } else if (!settings.reduced && action === 'bump' && elapsed < 160)
      mika(ctx, x, y, dir, 'bump', Math.floor(elapsed / 40))
    else if (!settings.reduced && action === 'stop' && elapsed < 135)
      mika(ctx, x, y, dir, 'stop', Math.floor(elapsed / 45))
    else if (action === 'win') mika(ctx, x, y, 'down', 'win', settings.reduced ? 6 : Math.floor(elapsed / 80))
    else if (action === 'hint')
      mika(ctx, x, y, dir, 'hint', settings.reduced ? 0 : Math.min(3, Math.floor(elapsed / 110)))
    else if (clock % 4100 > 3960 && !settings.reduced) mika(ctx, x, y, dir, 'blink', 0)
    else mika(ctx, x, y, dir, 'idle', settings.reduced ? 0 : Math.floor(clock / 430))
    ctx.globalAlpha = 1
    if (effects()) {
      if (pickups.length) collected()
      if (action === 'win') spray(x, y, p.gold)
      if (action === 'stop' || action === 'bump') spray(x, y, p.snow)
    }
    drawHint(x, y)
    upload()
    sincePaint = 0
  }
  return {
    show(next, state, options) {
      carStart = -Infinity
      pickups.length = 0
      motion = undefined
      hint = undefined
      if (level !== next) {
        level = next
        rink = board(level)
        resize(rink.size)
      }
      player = state
      settings = options
      dir = 'down'
      begin('idle')
      paint()
    },
    slide(move, d, onStep, done) {
      hint = undefined
      dir = d
      const tunnels = move.path.flatMap((step, index) => (step.teleport ? [index] : []))
      const travel = settings.reduced
        ? 90
        : Math.min(1000, 102 + (move.path.length + 3 * tunnels.length) * 42)
      motion = {
        move,
        from: player,
        onStep,
        done,
        passed: 0,
        tunnels,
        travel,
        delay: settings.reduced ? 0 : 35,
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
      advance()
      if (motion || elapsed < 220 || hint || action === 'win' || (!settings.reduced && sincePaint >= 50))
        paint()
    },
  }
}
