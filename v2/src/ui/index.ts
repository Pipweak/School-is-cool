import '@fontsource/press-start-2p/latin-400.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import './style.css'
import './itinerary.css'
import './feedback.css'
import { finishFeedback } from './feedback'
import {
  trafficLight,
  chapter,
  classTime,
  hasMedallions,
  type Command,
  type Dispatch,
  type Level,
  type Model,
  type Screen,
  type Settings,
} from '../contracts'
import { copy } from './text'
import { chapterOf } from '../levels/chapters'
import { backdrop } from './scenery'
import { duration, hud, menu } from './views'
import { showTutorial } from './tutorial'
import { celebrate, createItinerary } from './itinerary'
import { objectives } from './objectives'
import { nextTab, type OptionsTab } from './options'

export function createUI(
  root: HTMLElement,
  levels: readonly Level[],
  dispatch: Dispatch,
  sound?: (name: string) => void,
) {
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
  const itinerary = createItinerary(host)
  let tasks = ''
  let model: Model
  let page = 1
  let confirmDefaults = false
  let activeTab: OptionsTab = 'game'
  let previous: Screen | undefined
  let overGame = false
  let closeLesson: (() => void) | undefined
  const lastFocus: Partial<Record<Screen, string>> = {}
  let changingVolume = false
  let renderedHud = ''
  function updateClock(m: Model) {
    root.dataset.light = trafficLight(m.roadMs ?? m.elapsed)
    const timer = controls.querySelector('[data-elapsed]')
    const status = controls.querySelector('[data-bell]')
    if (!timer || !status) return
    const time = duration(m.elapsed)
    if (timer.textContent !== time) timer.textContent = time
    const { t } = copy(m.settings.lang)
    const target = classTime(m.journey)
    const late = m.elapsed >= target
    const label = late ? t('inClass') : t('schoolBell') + ' ' + duration(target)
    if (status.textContent !== label) status.textContent = label
    status.parentElement?.classList.toggle('rang', late)
  }
  const focus = (selector: string) =>
    root.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  function selector(element: HTMLElement) {
    if (element.dataset.tab) return `[data-tab="${element.dataset.tab}"]`
    const { action, level, setting, value, chapter } = element.dataset
    if (setting) return `[data-setting="${setting}"]${value ? `[data-value="${value}"]` : ''}`
    if (chapter) return `[data-chapter="${chapter}"]:not(:disabled)`
    if (level) return `[data-level="${level}"]`
    if (action) return `[data-action="${action}"]:not(:disabled)`
    return ''
  }
  // The next leg is saved as soon as Mika boards. Keep the old scenery and
  // itinerary until the bus has actually left its tile on the outgoing board.
  host.addEventListener('bus-departed', () => {
    if (model.transferring && model.screen === 'play') render(model)
  })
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
      if (screen === 'settings') {
        if (previous === 'reset' || previous === 'credits') lastFocus.settings = `[data-action="${previous}"]`
        else {
          activeTab = 'game'
          lastFocus.settings = '[data-tab=game]'
        }
      }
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
    if (
      playing &&
      next.transferring &&
      root.dataset.travel !== 'true' &&
      !root.dataset.room &&
      !level.room &&
      settings.effects &&
      !settings.reduced
    ) {
      root.dataset.travel = root.dataset.busy = 'true'
      rink.inert = false
      overlay.hidden = true
      if (changed) host.focus({ preventScroll: true })
      return
    }
    root.dataset.room = level.room ?? ''
    root.dataset.district = chapterOf(level.id).district
    const biome = level.biome ?? 'village'
    if (root.dataset.biome !== biome) {
      root.dataset.biome = biome
      root.style.setProperty('--scenery', backdrop(biome))
    }
    root.dataset.travel = String(next.transferring)
    root.dataset.busy = String(next.busy)
    root.classList.toggle('in-game', overGame)
    root.classList.toggle('min-motion', settings.reduced)
    root.classList.toggle('effects', settings.effects)
    rink.inert = !playing
    overlay.hidden = playing
    // Keep the grid tracks occupied under a modal. The inert rink cannot
    // intercept clicks or keyboard focus while the overlay is active.
    const withRoute = overGame && hasMedallions(model.journey)
    root.classList.toggle('with-itinerary', withRoute)
    // The session commits the next state before its slide. Wait for landing
    // before checking off an errand or a child at school.
    const previousTasks = tasks
    if (!withRoute) tasks = ''
    else if (!model.busy || model.transferring) tasks = objectives(model)
    const markup = overGame ? hud(model, withRoute ? tasks : undefined) : ''
    if (renderedHud !== markup) {
      const animate =
        tasks && previousTasks && tasks !== previousTasks && settings.effects && !settings.reduced
      const checked = animate
        ? [...controls.querySelectorAll<HTMLElement>('.errand:has(.route-check)')].map(
            (el) => el.dataset.task,
          )
        : []
      controls.innerHTML = markup
      renderedHud = markup
      const notice = controls.querySelector('.route-notice')
      if (notice && settings.reduced) window.setTimeout(() => notice.remove(), 1650)
      if (animate) {
        const errands = controls.querySelector('.errands')!
        const added = [...errands.querySelectorAll<HTMLElement>('.errand:has(.route-check)')].find(
          (el) => !checked.includes(el.dataset.task),
        )
        if (added) {
          celebrate(added, 10)
          errands.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
            { duration: 360 },
          )
        }
      }
    }
    if (withRoute) itinerary.update(model)
    else itinerary.clear()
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
    const scroller = screen === 'settings' ? '[role=tabpanel]:not([hidden])' : '.paper'
    const scrollY = changed ? 0 : (overlay.querySelector(scroller)?.scrollTop ?? 0)
    overlay.innerHTML = menu(model, levels, page, confirmDefaults, activeTab)
    if (changed && settings.effects && !settings.reduced && (screen === 'ending' || screen === 'result'))
      finishFeedback(root, model)
    const paper = overlay.querySelector(scroller)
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
    if (changed && screen === 'map')
      overlay.querySelector('[data-level]:focus')?.scrollIntoView({ block: 'nearest' })
  }
  function selectTab(tab: OptionsTab) {
    activeTab = tab
    for (const button of overlay.querySelectorAll<HTMLButtonElement>('[data-tab]')) {
      const selected = button.dataset.tab === tab
      button.setAttribute('aria-selected', String(selected))
      button.tabIndex = selected ? 0 : -1
      button.classList.toggle('gold', selected)
      const panel = overlay.querySelector<HTMLElement>('#' + button.getAttribute('aria-controls'))!
      panel.hidden = !selected
      panel.classList.toggle('tab-enter', selected)
      if (selected) button.focus({ preventScroll: true })
    }
  }
  function cancelDefaults() {
    confirmDefaults = false
    render(model)
    focus('.overlay [data-action="defaults"]')
  }
  root.addEventListener('keydown', (e) => {
    if (
      e.target instanceof HTMLButtonElement &&
      e.target.dataset.tab &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey
    ) {
      const tab = nextTab(activeTab, e.key)
      if (tab) {
        e.preventDefault()
        selectTab(tab)
      }
    }
    if (confirmDefaults && e.key === 'Escape') {
      e.stopPropagation()
      e.preventDefault()
      cancelDefaults()
    }
  })
  root.addEventListener('pointerdown', (e) => {
    const locked = e.target instanceof Element && e.target.closest<HTMLElement>('.stage:disabled')
    if (!locked || !e.isPrimary || e.button !== 0) return
    sound?.('locked')
    if (model.settings.effects && !model.settings.reduced)
      locked.animate(
        [0, -3, 3, -2, 2, 0].map((x) => ({ translate: x + 'px' })),
        { duration: 280 },
      )
  })
  root.addEventListener('click', (e) => {
    const button = e.target instanceof Element ? e.target.closest('button') : null
    if (!button || button.disabled) return
    if (button.dataset.tab) return selectTab(button.dataset.tab as OptionsTab)
    const { chapter, level, action, setting, value } = button.dataset
    if (chapter) {
      const direction = Number(chapter) - page
      page = Number(chapter)
      render(model)
      const paper = overlay.querySelector('.paper')
      if (paper) paper.scrollTop = 0
      focus(`[data-chapter="${page + direction}"]:not(:disabled)`)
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
      if (action === 'resetLessons')
        overlay.querySelector('.preferences [role=status]')?.scrollIntoView({ block: 'nearest' })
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
  root.addEventListener(
    'toggle',
    (e) => {
      if (e.target instanceof HTMLDetailsElement && e.target.open) {
        e.target.scrollIntoView({ block: 'nearest' })
      }
    },
    true,
  )
  document.addEventListener('fullscreenchange', () => {
    if (model) render(model)
  })
  return { host, render, updateClock }
}
