import type { Action, Dir, Level, Model, Move, SceneView, Screen, Settings, Step, State } from '../contracts'
import { initial, pickupBit, simulateMove, solve } from '../core'
import { classTime } from '../contracts'
import { lessons } from './lessons'
import { fresh, defaults, replayTrip, type Save } from './save'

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
    model.hint = 0
    model.hintDir = undefined
    model.busy = false
    model.transferring = false
    model.moves = run.route.length
    model.legMoves = history.length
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
    if (!resume) run.route = []
    const replay = replayTrip(model.journey, run.route)!
    model.level = replay.level
    model.state = replay.state
    history = replay.history
    // Legacy saves need no new interruptions on already completed levels.
    run.seen ??= Object.keys(run.best).map(Number)
    model.lesson = 0
    model.lessonsReset = false
    sync()
    navigate(lessons[id] && !run.seen.includes(id) && !run.route.length ? 'tutorial' : 'play')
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
    model.unlocked = Math.max(model.unlocked, run.id)
    pending = undefined
    save()
    view.victory()
    navigate('result')
    sound('win')
  }
  function boardBus(next: Level, dir: Dir) {
    tick()
    run.route.push(dir)
    pending = undefined
    history = []
    model.legMoves = 0
    model.level = next
    model.state = initial(next)
    model.transferring = model.busy = true
    save()
    sound('bus')
    draw()
    const token = ++revision
    const ready = () => {
      if (token !== revision) return
      model.transferring = model.busy = false
      since = ports.now()
      draw()
    }
    if (view.transfer && !run.settings.reduced) view.transfer(next, model.state, run.settings, ready)
    else {
      view.show(next, model.state, run.settings)
      ready()
    }
  }
  function step(s: Step) {
    if ('abpr'.includes(s.tile)) sound('switch')
    if (s.teleport) sound('tunnel')
    if ('^v<>'.includes(s.tile)) sound('wind')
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
    if (!move.state.won) {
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
        if (move.state.won) {
          if (model.level.next) boardBus(model.level.next, dir)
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
    } else if (move.accepted) present(move, dir)
    else {
      view.bump(dir)
      sound('blocked')
    }
  }
  function hint() {
    if (model.busy) return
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
    if (screen === 'tutorial') {
      if (action !== 'advance' && action !== 'back') return
      sound('tap')
      if (action === 'advance' && model.lesson + 1 < lessons[model.level.id]!.length) {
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
        if ((screen === 'pause' || screen === 'play') && model.level !== model.journey) {
          // The last move is provisional while the arrival animation runs.
          run.route.splice(run.route.length - history.length + Number(model.state.won))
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
        if (!model.state.won) run.route.pop()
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
