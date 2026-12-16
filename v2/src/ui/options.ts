import type { Lang } from '../contracts'
import { icon } from './art'
import { copy } from './text'
import './options.css'

const tabs = [
  ['game', 'gameTab', 'game'],
  ['video', 'videoTab', 'video'],
  ['audio', 'audioTab', 'sound'],
  ['other', 'otherTab', 'settings'],
] as const
export type OptionsTab = (typeof tabs)[number][0]

export function options(lang: Lang, active: OptionsTab, bodies: Record<OptionsTab, string>) {
  const { t } = copy(lang)
  const buttons = tabs.map(
    ([name, label, glyph]) =>
      `<button role="tab" id="tab-${name}" data-tab="${name}" class="btn option-tab${name === active ? ' gold' : ''}"
        aria-selected="${name === active}" aria-controls="preferences-${name}" tabindex="${name === active ? 0 : -1}">
        ${icon(glyph)}${t(label)}</button>`,
  )
  const panels = tabs.map(
    ([name]) =>
      `<div role="tabpanel" id="preferences-${name}" aria-labelledby="tab-${name}" ${name === active ? '' : 'hidden'}>
        ${bodies[name]}</div>`,
  )
  return `<div class="preferences">
      <div role="tablist" aria-label="${t('settings')}">${buttons.join('')}</div>
      ${panels.join('')}
    </div>`
}

// Only the selected tab is in the tab order. Tab itself leads to that pane's controls.
export function nextTab(active: OptionsTab, key: string) {
  const index = tabs.findIndex(([name]) => name === active)
  switch (key) {
    case 'ArrowLeft':
      return tabs[(index + tabs.length - 1) % tabs.length][0]
    case 'ArrowRight':
      return tabs[(index + 1) % tabs.length][0]
    case 'Home':
      return tabs[0][0]
    case 'End':
      return tabs[tabs.length - 1][0]
  }
}
