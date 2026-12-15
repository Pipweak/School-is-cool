import type { Action, Dir, Level, Model, Move, SceneView, Screen, Settings, Step, State } from '../contracts'
import { initial, simulateMove, solve } from '../core'
import { fresh, defaults, type Save } from './save'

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
    screen: corrupt ? 'recovery' : 'home',
    level,
    state: initial(level),
    moves: 0,
    best: run.best,
    unlocked: Math.min(levels.length, Object.keys(run.best).length + 1),
    settings: run.settings,
    hint: 0,
    busy: false,
    storageError: unavailable,
    started: run.started,
  }
  let history: State[] = []
  let pending: Dir | undefined
  let revision = 0
  let elapsed = 0,
    since = ports.now()
  let stack: Screen[] = []
  const draw = () => {
    model.best = run.best
    model.started = run.started
    model.settings = run.settings
    ports.render(model)
    ports.music(model)
  }
  function save() {
    model.storageError = !ports.save(run)
  }
  function navigate(screen: Screen, push = false) {
    const prev = model.screen
    if (prev === 'play') elapsed += ports.now() - since
    if (screen === 'play') since = ports.now()
    if (push) stack.push(prev)
    pending = undefined
    model.screen = screen
    view.pause(screen !== 'play' && screen !== 'result')
    draw()
  }
  function sync() {
    revision++
    pending = undefined
    model.hint = 0
    model.hintDir = undefined
    model.busy = false
    model.moves = history.length
    view.show(model.level, model.state, run.settings)
    save()
  }
  function enter(id: number, resume = false) {
    if (!Number.isInteger(id) || id < 1 || id > model.unlocked) return
    stack = []
    model.level = levels[id - 1]
    model.state = initial(model.level)
    run.started = true
    run.id = id
    if (!resume) run.route = []
    history = []
    for (const dir of run.route) {
      history.push(model.state)
      model.state = simulateMove(model.level, model.state, dir).state
    }
    sync()
    navigate('play')
    elapsed = 0
  }
  function won() {
    const {
      level: { id },
      moves,
    } = model
    const ms = Math.max(1, Math.round(elapsed + ports.now() - since))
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
  function step(s: Step) {
    if ('ab'.includes(s.tile)) sound('switch')
    if ('^v<>'.includes(s.tile)) sound('wind')
  }
  function present(move: Move, dir: Dir) {
    const token = ++revision
    model.busy = true
    history.push(model.state)
    model.state = move.state
    model.moves = history.length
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
    view.slide(
      move,
      dir,
      (s) => {
        if (revision === token) step(s)
      },
      () => {
        if (token !== revision) return
        model.busy = false
        if (move.state.won) {
          won()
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
      case 'continue':
        if (run.best[levels.length] && !run.route.length && run.id === levels.length) navigate('map', true)
        else enter(run.id, true)
        break
      case 'start':
        enter(1)
        break
      case 'restart':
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
          model.level = levels[0]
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
  return { model, dispatch }
}
