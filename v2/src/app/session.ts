import type { Action, Dir, Level, Model, Move, SceneView, Screen, Settings, Step, State } from '../contracts'
import { initial, pickupBit, simulateMove, solve } from '../core'
import { classTime, trafficLight } from '../contracts'
import { lessonFor } from './lessons'
import { fresh, defaults, replayTrip, startsVisit, type Save } from './save'

export interface Ports {
  view: SceneView
  render: (model: Model) => void
  sound: (effect: string, distance?: number) => void
  music: (model: Model) => void
  save: (data: Save) => boolean
  fullscreen: () => void
  now: () => number
}
export function session(levels: Level[], run: Save, ports: Ports, corrupt = false, unavailable = false) {
  const { view, sound } = ports
  const level = levels[run.id - 1]
  const model: Model = {
    lesson: 0,
    lessonsReset: false,
    screen: corrupt ? 'recovery' : 'home',
    level,
    journey: level,
    transferring: false,
    legMoves: 0,
    state: initial(level),
    moves: 0,
    best: run.best,
    times: run.times,
    elapsed: 0,
    faster: false,
    unlocked: Math.min(
      levels.length,
      Math.max(run.importedUnlock ?? 1, ...Object.keys(run.best).map((key) => Number(key) + 1)),
    ),
    settings: run.settings,
    hint: 0,
    busy: false,
    storageError: unavailable,
    started: run.started,
  }
  let history: State[] = []
  let pending: Dir | undefined
  let checkpoint = 0
  let boarding: Dir | undefined
  function needsTip() {
    return !history.length && !run.seen?.includes(model.level.id) && !!lessonFor(model.level)
  }
  let revision = 0
  let since = ports.now()
  let rang = false
  let stack: Screen[] = []
  const draw = () => {
    model.best = run.best
    model.times = run.times
    model.started = run.started
    model.settings = run.settings
    ports.render(model)
    ports.music(model)
  }
  function save() {
    model.storageError = !ports.save(run)
  }
  function tick() {
    if (model.screen !== 'play' || model.transferring) return
    const now = ports.now()
    model.elapsed += Math.max(0, now - since)
    since = now
    if (model.warning === 'redLight' && trafficLight(model.elapsed) !== 'red') {
      model.warning = undefined
      draw()
    }
    view.clock?.(model.elapsed)
    run.elapsed = Math.floor(model.elapsed)
    if (!rang && model.elapsed >= classTime(model.journey)) {
      rang = true
      sound('school')
      save()
    }
  }
  function navigate(screen: Screen, push = false) {
    const prev = model.screen
    if (prev === 'play' && screen === 'pause') {
      tick()
      save()
    }
    if (screen === 'play') since = ports.now()
    if (push) stack.push(prev)
    pending = undefined
    model.screen = screen
    view.pause(screen !== 'play' && screen !== 'result' && screen !== 'tutorial')
    draw()
  }
  function sync() {
    revision++
    pending = undefined
    model.warning = undefined
    model.hint = 0
    model.hintDir = undefined
    model.busy = false
    model.transferring = false
    model.moves = run.route.length
    model.legMoves = history.length
    view.clock?.(model.elapsed)
    view.show(model.level, model.state, run.settings)
    save()
  }
  function enter(id: number, resume = false) {
    if (!Number.isInteger(id) || id < 1 || id > model.unlocked) return
    stack = []
    model.journey = levels[id - 1]
    run.started = true
    run.id = id
    model.elapsed = resume ? (run.elapsed ?? 0) : 0
    run.elapsed = model.elapsed
    rang = model.elapsed >= classTime(model.journey)
    model.faster = false
    boarding = undefined
    if (!resume) {
      run.route = []
      delete run.branch
    }
    const replay = replayTrip(model.journey, run.route, run.branch)!
    checkpoint = replay.checkpoint
    model.level = replay.level
    model.state = replay.state
    history = replay.history
    // Legacy saves need no new interruptions on already completed levels.
    run.seen ??= Object.keys(run.best).map(Number)
    model.lesson = 0
    model.lessonsReset = false
    sync()
    navigate(needsTip() ? 'tutorial' : 'play')
  }
  function won() {
    const {
      level: { id },
      moves,
    } = model
    tick()
    const ms = Math.max(1, Math.floor(model.elapsed))
    model.elapsed = ms
    model.faster = run.times[id] !== undefined && ms < run.times[id]
    delete run.elapsed
    run.best[id] = Math.min(run.best[id] ?? Infinity, moves)
    run.times[id] = Math.min(run.times[id] ?? Infinity, ms)
    run.id = Math.min(levels.length, id + 1)
    run.route = []
    delete run.branch
    model.unlocked = Math.max(model.unlocked, run.id)
    pending = undefined
    save()
    view.victory()
    navigate('result')
    sound('win')
  }
  // Replay only at a boundary. Entering an interior and resuming the frozen
  // outdoor stop use exactly the same transition as reloading a saved trip.
  function transfer(dir: Dir) {
    tick()
    const next = replayTrip(model.journey, [...run.route, dir], run.branch, true)
    if (!next) {
      enter(model.journey.id, true)
      return
    }
    if (next.finished) {
      won()
      return
    }
    const visiting = !!(model.level.room || next.level.room)
    run.route.push(dir)
    pending = undefined
    history = next.history
    checkpoint = next.checkpoint
    model.legMoves = 0
    model.lesson = 0
    model.level = next.level
    model.state = next.state
    model.transferring = model.busy = true
    save()
    sound(visiting ? 'pickup' : 'bus')
    draw()
    const token = ++revision
    const ready = () => {
      if (token !== revision) return
      model.transferring = model.busy = false
      since = ports.now()
      if (needsTip()) {
        if (model.screen === 'pause') stack[stack.length - 1] = 'tutorial'
        else navigate('tutorial')
      }
      draw()
    }
    view.clock?.(model.elapsed)
    if (view.transfer && !run.settings.reduced) view.transfer(model.level, model.state, run.settings, ready)
    else {
      view.show(model.level, model.state, run.settings)
      ready()
    }
  }
  function step(s: Step) {
    if ('abpr|dq'.includes(s.tile)) sound('switch')
    if (s.teleport) sound('tunnel')
    if ('^v<>/%h'.includes(s.tile)) sound('wind')
  }
  function present(move: Move, dir: Dir) {
    tick()
    const token = ++revision
    model.busy = true
    history.push(model.state)
    model.state = move.state
    model.moves = run.route.length + 1
    model.legMoves = history.length
    model.hint = 0
    model.hintDir = undefined
    // A winning slide is provisional until the animation completes. The
    // resumable route must always end on a playable square, even in memory.
    const entering = startsVisit(model.level, history.at(-1)!, move.state)
    const boundary = move.state.won || entering
    if (!boundary) {
      run.route.push(dir)
      save()
    }
    draw()
    sound('slide', move.path.length)
    let previousBits = history[history.length - 1].bits
    view.slide(
      move,
      dir,
      (s) => {
        if (revision === token) {
          step(s)
          if ((s.bits ^ previousBits) & pickupBit(s.tile)) sound('pickup')
          previousBits = s.bits
        }
      },
      () => {
        if (token !== revision) return
        model.busy = false
        if (boundary) {
          if (model.level.alternate) {
            tick()
            boarding = dir
            navigate('route')
          } else if (model.level.next || entering || model.level.room) transfer(dir)
          else won()
          return
        }
        sound(move.stop)
        draw()
        const next = pending
        pending = undefined
        if (next && model.screen === 'play') direction(next)
      },
    )
  }
  function direction(dir: Dir) {
    if (model.screen !== 'play' || model.state.won) return
    const move = simulateMove(model.level, model.state, dir)
    if (model.busy) {
      if (move.accepted) pending = dir
    } else if (move.accepted) {
      if (move.path.some((s) => s.tile === 'L')) {
        tick()
        if (trafficLight(model.elapsed) === 'red') return warn(dir, 'redLight')
      }
      // Some irreversible pushes or tides can strand the skater. Only reject
      // moves that leave no possible continuation, never a recoverable detour.
      if (model.level.stage && !move.state.won && !solve(model.level, move.state)) return warn(dir, 'deadEnd')
      model.warning = undefined
      present(move, dir)
    } else {
      view.bump(dir)
      sound('blocked')
    }
  }
  function warn(dir: Dir, warning: Model['warning']) {
    model.warning = warning
    view.bump(dir)
    sound('blocked')
    draw()
  }
  function hint() {
    if (model.busy) return
    model.warning = undefined
    const dir = solve(model.level, model.state)?.[0]
    model.hint = Math.min(3, model.hint + 1)
    model.hintDir = dir
    view.hint(model.hint, dir, dir ? simulateMove(model.level, model.state, dir) : undefined)
    sound('hint')
    draw()
  }
  function configure(settings: Partial<Settings>) {
    Object.assign(run.settings, settings)
    save()
    draw()
  }
  function dispatch(action: Action) {
    const { screen } = model
    if (model.transferring && screen === 'play' && action !== 'pause' && action !== 'back') return
    if (screen === 'route') {
      if (boarding && (action === 'toForest' || action === 'toRiver')) {
        run.branch = action === 'toRiver' ? 'river' : 'forest'
        const dir = boarding
        boarding = undefined
        navigate('play')
        transfer(dir)
      }
      return
    }
    if (screen === 'tutorial') {
      if (action !== 'advance' && action !== 'back') return
      sound('tap')
      if (action === 'advance' && model.lesson + 1 < lessonFor(model.level)!.length) {
        model.lesson++
        draw()
      } else {
        run.seen!.push(model.level.id)
        save()
        navigate('play')
      }
      return
    }
    if (typeof action === 'object') {
      if ('settings' in action) configure(action.settings)
      else if (screen === 'map') enter(action.level)
      return
    }
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      direction(action)
      return
    }
    if (action !== 'hint') sound(action === 'back' ? 'back' : 'tap')
    switch (action) {
      case 'resetLessons':
        if (screen === 'settings') {
          run.seen = []
          model.lessonsReset = true
          save()
          draw()
        }
        break
      case 'continue':
        if (run.best[levels.length] && !run.route.length && run.id === levels.length) navigate('map', true)
        else enter(run.id, true)
        break
      case 'start':
        enter(1)
        break
      case 'restart':
        if ((screen === 'pause' || screen === 'play') && checkpoint > 0) {
          run.route.splice(checkpoint)
          enter(model.level.id, true)
          break
        }
        enter(model.level.id)
        break
      case 'restartTrip':
        enter(model.level.id)
        break
      case 'undo': {
        if (screen !== 'play' || !history.length) break
        if (!model.state.won && !(model.busy && startsVisit(model.level, history.at(-1)!, model.state)))
          run.route.pop()
        model.state = history.pop()!
        sync()
        draw()
        break
      }
      case 'hint':
        if (screen === 'play') hint()
        break
      case 'pause':
        if (screen === 'play') navigate('pause', true)
        else if (screen === 'pause') navigate(stack.pop() ?? 'play')
        break
      case 'back':
        if (screen === 'play') navigate('pause', true)
        else if (screen !== 'result' && screen !== 'recovery' && screen !== 'home')
          navigate(stack.pop() ?? 'home')
        break
      case 'next':
        if (screen === 'result') {
          if (model.level.id === levels.length) {
            navigate('ending')
            sound('ending')
          } else enter(model.level.id + 1)
        }
        break
      case 'map':
      case 'credits':
      case 'settings':
      case 'reset':
        navigate(action, true)
        break
      case 'defaults':
        configure(defaults())
        break
      case 'fullscreen':
        ports.fullscreen()
        break
      case 'discard':
      case 'confirmReset':
      case 'recover':
        if (action !== 'recover') {
          const settings = action === 'discard' ? defaults() : run.settings
          Object.assign(run, fresh(), { settings })
          delete run.branch
          delete run.elapsed
          delete run.seen
          delete run.legacyRecords
          delete run.retiredRecords
          delete run.importedUnlock
          model.lessonsReset = false
          model.level = levels[0]
          model.journey = model.level
          model.state = initial(levels[0])
          model.unlocked = 1
          history = []
          sync()
        } else save()
        stack = []
        navigate('home')
        break
      case 'home':
        stack = []
        navigate('home')
    }
  }
  draw()
  return { model, dispatch, tick }
}
