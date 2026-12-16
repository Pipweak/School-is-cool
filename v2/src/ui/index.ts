import '@fontsource/press-start-2p/latin-400.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import './style.css'
import {
  chapter,
  classTime,
  type Command,
  type Dispatch,
  type Level,
  type Model,
  type Screen,
  type Settings,
} from '../contracts'
import { copy } from './text'
import { duration, hud, menu } from './views'
import { showTutorial } from './tutorial'

export function createUI(root: HTMLElement, levels: readonly Level[], dispatch: Dispatch) {
  root.classList.add('school')
  root.style.setProperty(
    '--winter',
    `url("${new URL(import.meta.env.BASE_URL + 'title.png', document.baseURI).href}")`,
  )
  root.style.setProperty(
    '--portrait',
    `url("${new URL(import.meta.env.BASE_URL + 'title-portrait.png', document.baseURI).href}")`,
  )
  root.innerHTML = `<div class="snowfall" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--left:${(i * 47) % 100}%;--speed:${9 + (i % 11)}s;--offset:-${(i * 13) % 19}s;--size:${2 + (i % 3)}px"></i>`).join('')}</div>
    <section class="rink"><div class="rink-space"><div class="board" tabindex="-1"></div></div><div class="hud"></div></section>
    <div class="overlay"></div>`
  const host = root.querySelector<HTMLElement>('.board')!
  const rink = root.querySelector<HTMLElement>('.rink')!
  const overlay = root.querySelector<HTMLElement>('.overlay')!
  const controls = root.querySelector<HTMLElement>('.hud')!
  let model: Model
  let page = 1
  let confirmDefaults = false
  let previous: Screen | undefined
  let overGame = false
  let closeLesson: (() => void) | undefined
  const lastFocus: Partial<Record<Screen, string>> = {}
  let changingVolume = false
  let renderedHud = ''
  function updateClock(m: Model) {
    const timer = controls.querySelector('[data-elapsed]')
    const status = controls.querySelector('[data-bell]')
    if (!timer || !status) return
    const time = duration(m.elapsed)
    if (timer.textContent !== time) timer.textContent = time
    const { t } = copy(m.settings.lang)
    const target = classTime(m.level)
    const late = m.elapsed >= target
    const label = late ? t('inClass') : t('schoolBell') + ' ' + duration(target)
    if (status.textContent !== label) status.textContent = label
    status.parentElement?.classList.toggle('rang', late)
  }
  const focus = (selector: string) =>
    root.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  function selector(element: HTMLElement) {
    const { action, level, setting, value, chapter } = element.dataset
    if (setting) return `[data-setting="${setting}"]${value ? `[data-value="${value}"]` : ''}`
    if (chapter) return `[data-chapter="${chapter}"]:not(:disabled)`
    if (level) return `[data-level="${level}"]`
    if (action) return `[data-action="${action}"]:not(:disabled)`
    return ''
  }
  function render(next: Model) {
    const { screen, settings, level } = next
    const playing = screen === 'play'
    const changed = previous !== screen
    const focused =
      document.activeElement instanceof HTMLElement && root.contains(document.activeElement)
        ? selector(document.activeElement)
        : ''
    if (changed) {
      if (previous && focused) lastFocus[previous] = focused
      if (screen === 'map') page = chapter(level.id)
      if (playing || screen === 'tutorial' || screen === 'pause' || screen === 'result') overGame = true
      if (screen === 'home' || screen === 'map' || screen === 'ending') overGame = false
      confirmDefaults = false
    }
    model = next
    previous = screen
    if (changingVolume && !changed) return
    document.documentElement.lang = settings.lang
    root.dataset.screen = screen
    root.dataset.busy = String(next.busy)
    root.classList.toggle('in-game', overGame)
    root.classList.toggle('min-motion', settings.reduced)
    root.classList.toggle('effects', settings.effects)
    root.classList.toggle('with-pad', settings.pad)
    rink.inert = !playing
    overlay.hidden = playing
    // Keep the grid tracks occupied under a modal. The inert rink cannot
    // intercept clicks or keyboard focus while the overlay is active.
    const markup = overGame ? hud(model) : ''
    if (renderedHud !== markup) {
      controls.innerHTML = markup
      renderedHud = markup
    }
    if (overGame) updateClock(model)
    closeLesson?.()
    closeLesson = undefined
    if (screen === 'tutorial') {
      closeLesson = showTutorial(overlay, host, model)
      return
    }
    if (playing) {
      overlay.replaceChildren()
      host.setAttribute('role', 'group')
      host.setAttribute('aria-label', copy(settings.lang).t('gameArea'))
      if (changed) host.focus({ preventScroll: true })
      else if (focused && !host.contains(document.activeElement)) focus('.hud ' + focused)
      return
    }
    const scrollY = changed ? 0 : (overlay.querySelector('.paper')?.scrollTop ?? 0)
    overlay.innerHTML = menu(model, levels, page, confirmDefaults)
    const paper = overlay.querySelector('.paper')
    if (paper) paper.scrollTop = scrollY
    let target = !changed && focused ? focused : ''
    if (changed && (screen === 'home' || screen === 'settings')) target = lastFocus[screen] ?? ''
    if (target) focus('.overlay ' + target)
    if (!overlay.contains(document.activeElement)) {
      if (screen === 'map') focus(`[data-level="${level.id}"]`)
      if (!overlay.contains(document.activeElement))
        focus('.overlay .gold:not(:disabled),.map-head button:not(:disabled)')
      if (!overlay.contains(document.activeElement)) focus('.overlay button:not(:disabled)')
    }
  }
  function cancelDefaults() {
    confirmDefaults = false
    render(model)
    focus('.overlay [data-action="defaults"]')
  }
  root.addEventListener('keydown', (e) => {
    if (confirmDefaults && e.key === 'Escape') {
      e.stopPropagation()
      e.preventDefault()
      cancelDefaults()
    }
  })
  root.addEventListener('click', (e) => {
    const button = e.target instanceof Element ? e.target.closest('button') : null
    if (!button || button.disabled) return
    const { chapter, level, action, setting, value } = button.dataset
    if (chapter) {
      page = Number(chapter)
      render(model)
    } else if (level) dispatch({ level: Number(level) })
    else if (setting)
      dispatch({ settings: { [setting]: value ?? !model.settings[setting as keyof Settings] } })
    else if (action === 'defaults' && !confirmDefaults) {
      confirmDefaults = true
      render(model)
      focus('.overlay [data-action="back"]')
    } else if (action === 'back' && confirmDefaults) cancelDefaults()
    else if (action) {
      confirmDefaults = false
      dispatch(action as Command)
    }
  })
  root.addEventListener('input', (e) => {
    const input = e.target
    if (!(input instanceof HTMLInputElement) || !input.dataset.setting) return
    input.nextElementSibling!.textContent = input.value
    // Keep the range input mounted under the pointer until the gesture ends.
    changingVolume = true
    try {
      dispatch({ settings: { [input.dataset.setting]: input.valueAsNumber } })
    } finally {
      changingVolume = false
    }
  })
  document.addEventListener('fullscreenchange', () => {
    if (model) render(model)
  })
  return { host, render, updateClock }
}
