import type { Action, Dir, Level, Model, Move, SceneView, Screen, Settings, Step, State } from '../contracts'
import { BITS, initial, pickupBit, roomExit, safeExits, simulateMove, solve, tidePhase } from '../core'
import { webPullMs, webTravel, foxTravel, bollardMs } from '../game/trialTiming'
import { classTime, hasMedallions, trafficLight } from '../contracts'
import { atRaft, firstMorning, lessonFor, lessonKey } from './lessons'
import { curbCommands, fresh, defaults, replayTrip, visitFor, visitMotion, type Save } from './save'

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
  let crossing: { before: State; dir: Dir; remaining: Move; stopped: boolean } | undefined
  let onRoad = false
  const signalTime = () => model.roadMs ?? model.elapsed
  let stoppedDir: Dir | undefined
  function updateSignal() {
    const road = model.level.road
    const arrow = road !== undefined && model.warning === 'redLight' ? stoppedDir : undefined
    view.clock?.(signalTime(), arrow)
  }
  let checkpoint = 0
  let boarding: Dir | undefined
  function needsTip() {
    return (
      (!history.length || atRaft(model.level, model.state)) &&
      !run.seen?.includes(model.level.id) &&
      !run.seen?.includes(lessonKey(model.level, model.state)) &&
      !!lessonFor(model.level, model.state)
    )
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
    const delta = Math.max(0, now - since)
    model.elapsed += delta
    // Hold amber for a committed crossing without delaying the school bell.
    if (model.roadMs !== undefined) {
      const untilRed = 4000 - (model.roadMs % 6000)
      model.roadMs += onRoad && delta >= untilRed ? Math.max(0, untilRed - 1) : delta
      run.roadMs = Math.floor(model.roadMs)
    }
    since = now
    if (model.warning === 'redLight' && trafficLight(signalTime()) !== 'red') {
      model.warning = undefined
      sound('green')
      draw()
    }
    updateSignal()
    run.elapsed = Math.floor(model.elapsed)
    if (!rang && model.elapsed >= classTime(model.journey)) {
      rang = true
      sound('school')
      save()
    }
    if (model.level.road === undefined && crossing?.stopped && trafficLight(signalTime()) !== 'red')
      continueCrossing()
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
  function sync(restoreCrossing = false) {
    revision++
    pending = undefined
    crossing = undefined
    onRoad = false
    const waiting = restoreCrossing && run.waiting
    delete run.waiting
    model.warning = undefined
    model.exits = undefined
    model.hint = 0
    model.hintDir = undefined
    model.busy = false
    model.transferring = false
    model.moves = run.route.length
    model.legMoves = history.length
    if (waiting) {
      const move = simulateMove(model.level, model.state, waiting)
      if (move.accepted && (move.state.won || solve(model.level, move.state)))
        approachLight(move, waiting, true)
    }
    updateSignal()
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
    model.outside = replay.outside
    model.roadMs = model.level.road === undefined ? undefined : ((resume ? run.roadMs : undefined) ?? 4000)
    run.roadMs = model.roadMs
    model.state = replay.state
    history = replay.history
    // Legacy saves need no new interruptions on already completed levels.
    run.seen ??= Object.keys(run.best).map(Number)
    model.lesson = firstMorning(model.level) ? (run.morningStep ?? 0) : 0
    model.lessonsReset = false
    sync(resume)
    const teaching = needsTip()
    navigate(teaching ? 'tutorial' : 'play')
    if (hasMedallions(model.journey)) sound('routeStart')
    if (teaching && firstMorning(model.level)) morningCue()
  }
  function morningCue() {
    view.firstMorning?.(model.lesson, simulateMove(model.level, model.state, 'right'))
    sound('morning', model.lesson)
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
    delete run.roadMs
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
    sound(model.faster ? 'record' : model.level.mechanics?.duo ? 'trial:end' : 'win')
  }
  function changeBoard(ready: () => void, irisFrom?: State) {
    updateSignal()
    if (view.transfer && !run.settings.reduced)
      view.transfer(model.level, model.state, run.settings, ready, irisFrom)
    else {
      view.show(model.level, model.state, run.settings)
      ready()
    }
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
    const visiting = !!(model.level.room || next.level.room)
    const doorSound =
      roomExit(model.level) === 'E' ? 'blueDoor' : next.level.room === 'bakery' ? 'chime' : 'door'
    if (next.finished) {
      won()
      return
    }
    run.route.push(dir)
    pending = undefined
    const irisFrom = visiting ? model.state : undefined
    history = next.history
    checkpoint = next.checkpoint
    model.legMoves = 0
    model.lesson = 0
    model.level = next.level
    model.outside = next.outside
    model.roadMs = run.roadMs = model.level.road === undefined ? undefined : 4000
    model.state = next.state
    model.transferring = model.busy = true
    save()
    sound(visiting ? doorSound : hasMedallions(model.journey) ? 'routeTravel' : 'bus')
    draw()
    const token = ++revision
    const ready = () => {
      if (token !== revision) return
      model.transferring = model.busy = false
      if (!visiting && hasMedallions(model.journey)) sound('routeArrival')
      since = ports.now()
      if (needsTip()) {
        if (model.screen === 'pause') stack[stack.length - 1] = 'tutorial'
        else navigate('tutorial')
      }
      draw()
    }
    changeBoard(ready, irisFrom)
  }
  function step(s: Step, move: Move) {
    if (s.tile === 'd') sound('trial:bollards', bollardMs(move))
    else if (s.tile === 'q') sound('sluice')
    else if (s.tile === '|') sound('turnstile')
    else if (s.tile === 'h') sound('spring')
    else if (s.tile === 'L') sound('traffic')
    else if ('abpr'.includes(s.tile)) sound('switch')
    if (s.teleport) sound('tunnel')
    if ('^v<>'.includes(s.tile) || ('/%'.includes(s.tile) && !model.level.mechanics?.log)) sound('wind')
  }
  function continueCrossing() {
    if (!crossing) return
    const { before, dir, remaining } = crossing
    crossing = undefined
    delete run.waiting
    // A continuous crossing has only one undo point.
    model.state = before
    present(remaining, dir)
  }
  function stopAtCurb() {
    if (!crossing) return
    const { before, dir } = crossing
    crossing = undefined
    delete run.waiting
    history.push(before)
    run.route.push(curbCommands[dir])
    stoppedDir = dir
    model.busy = false
    model.warning = trafficLight(signalTime()) === 'red' ? 'redLight' : undefined
  }
  function approachLight(move: Move, dir: Dir, restoring = false) {
    const index = move.path.findIndex((s) => s.tile === 'L')
    if (index <= 0) return false
    const before = model.state
    const { x, y, bits } = move.path[index - 1]
    const state = { ...before, x, y, bits }
    const remaining = { ...move, path: move.path.slice(index) }
    crossing = { before, dir, remaining, stopped: restoring }
    run.waiting = dir
    model.state = state
    const road = model.level.road !== undefined
    model.warning = road ? undefined : 'waitingGreen'
    model.exits = undefined
    model.hint = 0
    model.hintDir = undefined
    model.busy = true
    model.moves = run.route.length + 1
    model.legMoves = history.length + 1
    if (restoring) {
      if (road) stopAtCurb()
      return true
    }
    const token = ++revision
    save()
    draw()
    sound('slide', index)
    view.slide(
      { accepted: true, path: move.path.slice(0, index), state, stop: 'wall' },
      dir,
      (s) => step(s, move),
      () => {
        if (token !== revision || !crossing) return
        crossing.stopped = true
        tick()
        if (!road) return
        // Only a slide still in motion can continue through an open crossing.
        if (trafficLight(signalTime()) !== 'red') return continueCrossing()
        stopAtCurb()
        updateSignal()
        save()
        draw()
      },
    )
    return true
  }
  function present(move: Move, dir: Dir) {
    const token = ++revision
    model.busy = true
    model.warning = undefined
    model.exits = undefined
    const before = model.state
    onRoad = model.roadMs !== undefined && move.path[0]?.tile === 'L'
    const visible = visitMotion(model.level, before, move)?.approach ?? move
    if (move.accepted) {
      history.push(before)
      model.state = visible.state
      model.moves = run.route.length + 1
      model.legMoves = history.length
    }
    model.hint = 0
    model.hintDir = undefined
    // A winning slide is provisional until the animation completes. The
    // resumable route must always end on a playable square, even in memory.
    const entering = visitFor(model.level, before, move.state)
    const boundary = move.state.won || entering
    if (move.accepted && !boundary) {
      run.route.push(dir)
      save()
    }
    draw()
    sound(visible.sailing ? 'sail' : 'slide', visible.path.length)
    const { mechanics } = model.level
    const pulled = mechanics?.web && !!(before.bits & BITS.web)
    const broken = mechanics?.snowman && !!((before.bits ^ visible.state.bits) & BITS.broken)
    const lifted = mechanics?.lift && !!((before.bits ^ visible.state.bits) & BITS.plate)
    const pushed = move.accepted && before.crate !== visible.state.crate
    if (lifted) sound('trial:crate')
    else if (pushed && !visible.path.length) sound('crate')
    if (pulled && !model.settings.reduced) sound('trial:pull', webPullMs)
    if (mechanics?.fox && move.accepted)
      sound('trial:paws', model.settings.reduced ? 90 : pulled ? webTravel(visible) : foxTravel(visible))
    if (mechanics?.ice && before.ice !== visible.state.ice) sound('trial:drift')
    let previousBits = before.bits
    let firstStep = true
    view.slide(
      visible,
      dir,
      (s) => {
        if (revision === token) {
          step(s, visible)
          if (pushed && !lifted && s === visible.path.at(-1)) sound('crate')
          if (firstStep && pulled) sound('trial:snap', visible.path.length)
          firstStep = false
          if (mechanics?.log && '/%'.includes(s.tile))
            sound(s === visible.path.at(-1) && visible.blockedTurn ? 'trial:block' : 'trial:wood')
          if (!visible.entrance && (s.bits ^ previousBits) & pickupBit(s.tile))
            sound(model.level.interiors?.[s.tile]?.room === 'school' ? 'locker' : 'pickup')
          previousBits = s.bits
        }
      },
      () => {
        if (token !== revision) return
        if (onRoad) {
          tick()
          onRoad = false
        }
        model.busy = false
        if (hasMedallions(model.journey) && move.accepted) {
          if (model.level.tidalBank && tidePhase(before.bits) % 3 === 2)
            sound(tidePhase(before.bits) === 2 ? 'routeWater' : 'routeEbb')
          if (
            mechanics?.duo &&
            !move.state.won &&
            ((before.twin! >= 0 && move.state.twin! < 0) ||
              (model.level.rows[before.y][before.x] !== 'G' &&
                model.level.rows[move.state.y][move.state.x] === 'G'))
          )
            sound('routeCheck')
        }
        if (boundary) {
          if (model.level.alternate) {
            tick()
            boarding = dir
            navigate('route')
          } else if (model.level.next || entering || model.level.room) transfer(dir)
          else won()
          return
        }
        const docked = model.level.ferry && move.path.at(-1)?.tile === 'F'
        if (move.accepted) {
          if (broken) sound('trial:snow')
          else if (lifted) sound('trial:lift')
          else if (mechanics?.web && visible.state.bits & BITS.web) sound('trial:catch')
          else if (mechanics?.ice && visible.path.at(-1)?.tile === 'I') sound('trial:land')
          else if (move.stop === 'pickup' && model.level.room) sound(model.level.room)
          else if (
            !pushed &&
            !pulled &&
            visible.path.at(-1)?.tile !== 'q' &&
            !(mechanics?.log && move.blockedTurn)
          )
            sound(move.sailing ? 'dock' : docked ? 'board' : move.stop)
        }
        if (docked && atRaft(model.level, model.state) && needsTip()) {
          model.lesson = 0
          navigate('tutorial')
          return
        }
        draw()
        const next = pending
        pending = undefined
        if (next && model.screen === 'play') direction(next)
      },
    )
  }
  function direction(dir: Dir) {
    if (model.screen !== 'play' || model.state.won || crossing) return
    const move = simulateMove(model.level, model.state, dir)
    if (model.busy) {
      if (model.level.ferry && model.level.rows[model.state.y][model.state.x] === 'F') return
      if (move.accepted || move.path.length) pending = dir
    } else if (move.accepted) {
      // Some irreversible pushes or tides can strand the skater. Only reject
      // moves that leave no possible continuation, never a recoverable detour.
      if (model.level.stage && !move.state.won && !solve(model.level, move.state)) return warn(dir, 'deadEnd')
      tick()
      // On the boulevard the signal is checked on arrival at the curb.
      const light = move.path.findIndex((s) => s.tile === 'L')
      if (light >= 0 && (trafficLight(signalTime()) === 'red' || (model.roadMs !== undefined && light > 0))) {
        if (!approachLight(move, dir)) warn(dir, 'redLight')
        return
      }
      present(move, dir)
    } else if (move.refusal) {
      warn(dir, move.refusal)
    } else if (move.path.length) {
      tick()
      present(move, dir)
    } else {
      view.bump(dir)
      sound('blocked')
    }
  }
  function warn(dir: Dir, warning: NonNullable<Model['warning']>) {
    model.warning = warning
    if (warning === 'redLight') stoppedDir = dir
    model.exits =
      warning === 'redLight' || warning === 'useCrosswalk'
        ? undefined
        : safeExits(model.level, model.state, dir)
    model.hint = 0
    model.hintDir = undefined
    view.bump(dir)
    if (model.level.road !== undefined) updateSignal()
    sound('blocked')
    draw()
  }
  function hint() {
    if (model.busy) return
    model.warning = undefined
    model.exits = undefined
    const dir = solve(model.level, model.state)?.[0]
    model.hint = Math.min(3, model.hint + 1)
    model.hintDir = dir
    const move = dir && simulateMove(model.level, model.state, dir)
    view.hint(model.hint, dir, move && (visitMotion(model.level, model.state, move)?.approach ?? move))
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
      const morning = firstMorning(model.level)
      const slide = morning && model.lesson === 3 && action === 'right'
      if (action !== 'advance' && action !== 'back' && !slide) return
      if (!morning) sound('tap')
      if (action === 'advance' && model.lesson + 1 < lessonFor(model.level, model.state)!.length) {
        model.lesson++
        if (morning) {
          run.morningStep = model.lesson
          save()
          morningCue()
        }
        draw()
      } else {
        if (morning) {
          delete run.morningStep
          if (!slide) view.show(model.level, model.state, run.settings)
        }
        run.seen!.push(lessonKey(model.level, model.state))
        if (!slide) save()
        navigate('play')
        if (slide) direction('right')
        if (model.level.mechanics?.duo) {
          view.greet?.()
          sound('trial:hi')
        }
      }
      return
    }
    if (typeof action === 'object') {
      if ('settings' in action) configure(action.settings)
      else if (screen === 'map') {
        sound('select')
        enter(action.level)
      }
      return
    }
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      direction(action)
      return
    }
    if (action === 'restart' || action === 'restartTrip') sound('retry')
    else if (action === 'undo' && screen === 'play' && (history.length || crossing)) sound('undo')
    else if ((action === 'pause' || action === 'back') && screen === 'play') sound('pause')
    else if (action !== 'hint') sound(action === 'back' ? 'back' : screen === 'home' ? 'tap' : 'press')
    switch (action) {
      case 'resetLessons':
        if (screen === 'settings') {
          run.seen = []
          delete run.morningStep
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
          delete run.waiting
          delete run.roadMs
          enter(model.level.id, true)
          break
        }
        enter(model.level.id)
        break
      case 'restartTrip':
        enter(model.level.id)
        break
      case 'undo': {
        if (screen !== 'play') break
        if (crossing) {
          model.state = crossing.before
          sync()
          draw()
          break
        }
        if (!history.length) break
        if (!model.state.won && !(model.busy && visitFor(model.level, history.at(-1)!, model.state)))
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
          delete run.morningStep
          delete run.legacyRecords
          delete run.retiredRecords
          delete run.importedUnlock
          model.lessonsReset = false
          model.level = levels[0]
          model.journey = model.level
          model.outside = undefined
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
