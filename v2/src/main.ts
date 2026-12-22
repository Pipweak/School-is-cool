import { actionFeedback } from './ui/feedback'
import { createUI } from './ui'
import { load, tabWriter } from './app/save'
import { session } from './app/session'
import { levels } from './levels'
import { soundtrack } from './audio'
import { firstMorning } from './app/lessons'
import type { Command, Dispatch, Model } from './contracts'

const root = document.getElementById('app')!
const french = navigator.language.startsWith('fr')
const audio = soundtrack()
let send: Dispatch = () => {}
const ui = createUI(root, levels, (action) => send(action), audio.sound)
const overlay = root.querySelector('.overlay')!
overlay.innerHTML = '<p class="loading">School is Cool</p>'

async function boot() {
  // Exhaustive validation runs at build time. Gameplay checks hints and dead ends on demand.
  const { createScene } = await import('./game')
  const view = await createScene(ui.host)
  const debug =
    import.meta.env.DEV &&
    import.meta.env.MODE === 'development' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) &&
    new URLSearchParams(location.search).has('debug')
      ? (await import('../tools/debug-game')).debugGame(levels)
      : undefined
  const { save, unavailable, corrupt } = debug ?? load(levels)
  const write = debug ? () => true : tabWriter(() => location.reload(), levels)
  const { model, dispatch, tick } = session(
    debug?.levels ?? levels,
    save,
    {
      view,
      render(model) {
        ui.render(model)
        debug?.update(model.level)
      },
      now: () => performance.now(),
      save: write,
      music: audio.update,
      sound(name, n) {
        audio.sound(name, n)
        if (save.settings.vibration && ['win', 'record', 'wall', 'switch'].includes(name))
          navigator.vibrate?.(name === 'win' || name === 'record' ? [35, 45, 40] : 12)
      },
      fullscreen() {
        const request = document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        void request.catch(() => {})
      },
    },
    corrupt,
    unavailable,
  )
  send = (action) => {
    const before = model.state
    dispatch(action)
    actionFeedback(root, model, action, before)
  }
  window.setInterval(() => {
    if (model.screen !== 'play' || document.hidden) return
    tick()
    ui.updateClock(model)
  }, 100)
  window.addEventListener('pagehide', () => {
    if (model.screen === 'play') dispatch('pause')
  })
  view.pause(true)
  bindInput(model)
  if (debug) dispatch('continue')
}
function bindInput(model: Model) {
  const guided = () => model.screen === 'tutorial' && firstMorning(model.level) && model.lesson === 3
  const keys: Record<string, Command> = {
    arrowleft: 'left',
    a: 'left',
    q: 'left',
    arrowup: 'up',
    w: 'up',
    z: 'up',
    arrowright: 'right',
    d: 'right',
    arrowdown: 'down',
    s: 'down',
    h: 'hint',
    u: 'undo',
    backspace: 'undo',
    r: 'restart',
  }
  const activate = () => audio.unlock()
  window.addEventListener('pointerdown', activate, true)
  window.addEventListener('keydown', activate, true)
  root.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse' && e.target instanceof HTMLButtonElement && !e.target.disabled)
      audio.sound('focus')
  })
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || e.isComposing) return
    const key = e.key.toLowerCase()
    const command =
      key === 'escape'
        ? 'back'
        : model.screen === 'play' || (guided() && keys[key] === 'right')
          ? keys[key]
          : undefined
    if (!command) return
    e.preventDefault()
    if (!e.repeat) send(command)
  })
  let swipe: PointerEvent | undefined
  let swipeLevel: Model['level']
  ui.host.style.touchAction = 'none'
  root.addEventListener('pointerdown', (e) => {
    const target = e.target as Element
    // The standard bubble can cover the middle of the rink on phones.
    // Keep OK clickable, but accept a guided swipe across the text too.
    const receiver = guided() && !target.closest('button') ? overlay : ui.host
    if (
      (model.screen !== 'play' && !guided()) ||
      !receiver.contains(target) ||
      !e.isPrimary ||
      e.button !== 0 ||
      model.transferring
    ) {
      swipe = undefined
      return
    }
    receiver.setPointerCapture(e.pointerId)
    swipeLevel = model.level
    swipe = e
  })
  root.addEventListener('lostpointercapture', () => {
    swipe = undefined
  })
  root.addEventListener('pointerup', (e) => {
    if (!swipe || swipe.pointerId !== e.pointerId) return
    const x = e.clientX - swipe.clientX,
      y = e.clientY - swipe.clientY
    swipe = undefined
    if (swipeLevel !== model.level) return
    const long = Math.max(Math.abs(x), Math.abs(y))
    if (long < 20 || long < 1.1 * Math.min(Math.abs(x), Math.abs(y))) return
    send(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down')
  })
  document.addEventListener('visibilitychange', () => {
    swipe = undefined
    if (document.hidden) {
      if (model.screen === 'play') send('pause')
      audio.update(model)
      audio.hide()
    } else {
      audio.update(model)
      if (navigator.userActivation?.hasBeenActive) audio.unlock()
    }
  })
}
boot().catch((error) => {
  console.error(error)
  const retry = document.createElement('button')
  retry.className = 'btn gold'
  retry.textContent = french ? 'Chargement interrompu · Réessayer' : 'Load interrupted · Retry'
  retry.onclick = () => location.reload()
  overlay.replaceChildren(retry)
})
