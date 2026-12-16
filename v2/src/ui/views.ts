import { bells, chapter, type Command, type Level, type Model, type Settings } from '../contracts'
import { bell, icon, logo, type Icon } from './art'
import { chapters, copy, type Key } from './text'

// Labels and authored level names are bundled with the game. Save data enters this
// markup only as validated numbers and booleans.
function button(command: Command, label: string, symbol?: Icon, style = '', shortcut = '', disabled = false) {
  return `<button data-action="${command}" class="btn ${style}" aria-label="${label}" title="${label}${shortcut ? ' (' + shortcut + ')' : ''}"
    ${shortcut ? `aria-keyshortcuts="${shortcut}"` : ''} ${disabled ? 'disabled' : ''}>
    ${symbol ? icon(symbol) : ''}<span>${label}</span></button>`
}

function medal(value: number, label: string) {
  return `<div class="medal" role="img" aria-label="${label} ${value}/3">${[1, 2, 3].map((i) => `<i class="${value < i ? 'unearned' : ''}">${bell}</i>`).join('')}</div>`
}

function settings(model: Model) {
  const prefs = model.settings
  const { t } = copy(prefs.lang)
  function toggle(setting: keyof Settings & Key) {
    return `<button class="option" data-setting="${setting}" aria-pressed="${prefs[setting]}">${t(setting)}<span class="slider">${icon('check')}</span></button>`
  }
  function volume(setting: 'master' | 'music' | 'fx') {
    return `<label class="option volume">${t(setting)}
      <input aria-label="${t(setting)}" data-setting="${setting}" type="range" min="0" max="100" value="${prefs[setting]}">
      <output>${prefs[setting]}</output></label>`
  }
  return `<div class="preferences">
    <div class="option">${t('language')}<div role="group" aria-label="${t('language')}">
        ${(['fr', 'en'] as const).map((lang) => `<button lang="${lang}" class="choice" data-setting="lang" data-value="${lang}" aria-pressed="${prefs.lang === lang}">${lang === 'fr' ? 'Français' : 'English'}</button>`).join('')}
    </div></div>
    ${volume('master')}${volume('music')}${volume('fx')}
    ${toggle('mute')}${toggle('timer')}${toggle('pad')}${toggle('reduced')}${toggle('effects')}
    ${'vibrate' in navigator ? toggle('vibration') : ''}
    ${document.fullscreenEnabled ? button('fullscreen', t(document.fullscreenElement ? 'exitFullscreen' : 'fullscreen'), 'full', 'text-link') : ''}
    <div class="keys"><h3>${t('controls')}</h3><p>${t('howTo')}</p>
      ${(
        [
          ['U', 'undo'],
          ['R', 'restart'],
          ['H', 'hint'],
          ['Esc', 'pause'],
        ] as const
      )
        .map(([key, msg]) => `<span><kbd>${key}</kbd> ${t(msg)}</span>`)
        .join('')}
    </div>
    ${button('resetLessons', t('resetLessons'), undefined, 'text-link')}
    ${model.lessonsReset ? `<p role="status">${t('lessonsReset')}</p>` : ''}
    ${button('defaults', t('defaults'), undefined, 'text-link')}
    ${button('reset', t('reset'), undefined, 'text-link danger')}
    </div>`
}

function map(model: Model, levels: readonly Level[], page: number) {
  const { t, local } = copy(model.settings.lang)
  const current = levels.filter((l) => chapter(l.id) === page)
  const numBells = (l: Level) => (model.best[l.id] ? bells(model.best[l.id], l.optimal) : 0)
  const all = current.reduce((sum, l) => sum + numBells(l), 0)
  const nav = (delta: number, side: 'next' | 'back') =>
    `<button class="btn compact" data-chapter="${page + delta}" aria-label="${t(delta === 1 ? 'nextChapter' : 'previousChapter')}" ${page + delta < 1 || page + delta > 4 ? 'disabled' : ''}>${icon(side)}</button>`
  return `<div class="map-head">
    ${nav(-1, 'back')}
    <div><small>${t('chapter')} ${page}</small><h3>${t(chapters[page - 1])}</h3></div>
    ${nav(1, 'next')}
    </div>
    <div class="map-grid">
    <svg class="trail" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">
      <path fill="none" stroke="#b4b8b2" stroke-width="5" stroke-dasharray="6 5" d="M50 50H250V150H50V250H250"/>
    </svg>
    ${current
      .map((level, index) => {
        const id = level.id
        const locked = id > model.unlocked
        const label = `${t('level')} ${id} · ${local(level.title)} · ${locked ? t('locked') : model.best[id] ? `${t('best')} ${model.best[id]}` : t('unlocked')}`
        const col = index >= 3 && index < 6 ? 3 - (index % 3) : 1 + (index % 3)
        return `<button data-level="${id}" title="${label}" aria-label="${label}" class="stage ${id === model.unlocked && !model.best[id] ? 'current' : ''}" style="grid-area:${Math.floor(index / 3) + 1}/${col}" ${locked ? 'disabled' : ''}>
        <span>${locked ? icon('lock') : ''}${id}</span>${!locked && model.best[id] ? medal(numBells(level), t('bells')) : ''}</button>`
      })
      .join('')}</div>
    <div class="chapter-total">${bell} ${all} / ${current.length * 3}</div>`
}

export function duration(ms: number, precise = false) {
  const seconds = Math.floor(ms / 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  return (
    two(Math.floor(seconds / 60)) +
    ':' +
    two(seconds % 60) +
    (precise ? '.' + String(Math.floor(ms % 1000)).padStart(3, '0') : '')
  )
}

export function hud(model: Model) {
  const { level, moves, best, settings, hint, hintDir, state } = model
  const { t, local } = copy(settings.lang)
  const number = chapter(level.id)
  const record = best[level.id]
  const cue = level.cue ? local(level.cue) : ''
  const clue =
    hint && hintDir
      ? `${icon(hintDir)} ${t(hint === 1 ? 'hintDir' : hint === 2 ? 'hintStop' : 'hintDemo')} · ${t(hintDir)}`
      : t('undoHint')
  const hintText = hint ? clue : cue
  const pad = settings.pad
    ? `<div class="pad" role="group" aria-label="${t('controls')}">
    ${(['up', 'left', 'down', 'right'] as const).map((dir) => button(dir, t(dir), dir, 'compact pad-' + dir)).join('')}
  </div>`
    : ''
  return `<div class="stats">
    <div class="location">
      <small>${t('chapter')} ${number} · ${t('level')} ${level.id}</small>
      <h2>${local(level.title)}</h2>
    </div>
    <div class="counts">
      <div><small>${t(moves === 1 ? 'move' : 'moves')}</small><strong data-moves="${moves}">${moves}</strong></div>
      <div><small>${t('best')}</small><strong data-best="${record ?? ''}">${record ?? '–'}</strong></div>
    </div>
    ${button('pause', t('pause'), 'pause', 'compact quick-pause', 'Escape')}
    ${
      settings.timer
        ? `<div class="class-clock">
      <span>${t('time')} <strong role="timer" data-elapsed></strong></span>
      <span class="bell-time">${bell}<span data-bell role="status"></span></span>
      </div>`
        : ''
    }
  </div>
  <div class="controls">
    <div class="hintbox ${hint ? 'clue' : ''}" role="status">${hintText}</div>
    <div class="tools">
      ${button('undo', t('undo'), 'undo', 'tool', 'U', moves === 0)}
      ${button('restart', t('restart'), 'restart', 'tool', 'R')}
      ${button('hint', t('hint'), 'hint', 'tool gold', 'H')}
      ${button('pause', t('pause'), 'pause', 'tool wide-pause', 'Escape')}
    </div>
    ${pad}
    <div class="visually-hidden" aria-live="polite">${t('row')} ${state.y + 1}, ${t('column')} ${state.x + 1}, ${moves} ${t(moves === 1 ? 'move' : 'moves')}</div>
  </div>`
}

export function menu(model: Model, levels: readonly Level[], page: number, confirmDefaults: boolean) {
  const { screen, level, moves, settings: prefs, best } = model
  const { t, local } = copy(prefs.lang)
  const final = level.id === levels.length
  const back = button('back', t('back'), 'back', 'compact return')
  const panel = (title: string, body: string, canGoBack = true) =>
    `<section class="paper" aria-labelledby="panel-heading"><header>${canGoBack ? back : ''}<h2 id="panel-heading">${title}</h2></header>${body}</section>`
  const stack = (body: string) => `<div class="stack">${body}</div>`
  const confirm = (defaults: boolean) =>
    panel(
      t(defaults ? 'defaults' : 'reset'),
      `<p>${t(defaults ? 'defaultWarning' : 'resetWarning')}</p>` +
        stack(
          button('back', t('cancel'), 'back', 'gold') +
            button(defaults ? 'defaults' : 'confirmReset', t('confirm'), 'check', 'danger'),
        ),
      false,
    )
  switch (screen) {
    case 'home': {
      const lang = prefs.lang === 'fr' ? 'en' : 'fr'
      const muteLabel = t(prefs.mute ? 'sound' : 'mute')
      return `<div class="quick-actions">
        <button class="btn compact lang" data-setting="lang" data-value="${lang}" aria-label="${lang === 'en' ? 'English' : 'Français'}">${lang.toUpperCase()}</button>
        <button class="btn compact" data-setting="mute" title="${muteLabel}" aria-label="${muteLabel}">${icon(prefs.mute ? 'mute' : 'sound')}</button>
        ${document.fullscreenEnabled ? button('fullscreen', t(document.fullscreenElement ? 'exitFullscreen' : 'fullscreen'), 'full', 'compact') : ''}
        </div>
        <div class="title-block">${logo}
          <nav class="title-actions" aria-label="${t('navigation')}">
            ${model.started ? button('continue', t('continue'), 'play', 'gold start') : button('start', t('start'), 'play', 'gold start')}
            ${button('map', t('map'), 'map', 'small')}${button('settings', t('settings'), 'settings', 'small')}
            <div class="title-links">${model.started ? button('start', t('replay'), undefined, 'text-link') : ''}${button('credits', t('credits'), undefined, 'text-link')}</div>
          </nav>
          ${model.storageError ? `<p class="save-warning" role="status">${t('storageError')}</p>` : ''}
        </div>`
    }
    case 'settings':
      return confirmDefaults ? confirm(true) : panel(t('settings'), settings(model))
    case 'credits':
      return panel(
        t('credits'),
        `<div class="credits-body">
      ${bell}<h3>School is Cool</h3><p>${t('original')}</p>
      <p>${t('soundtrack')} ${t('titleArt')}</p>
      <p>Phaser · Press Start 2P · Nunito</p>
      <a href="${import.meta.env.BASE_URL}licenses.txt" target="_blank" rel="noopener">${t('licenses')}</a></div>`,
      )
    case 'pause':
      return panel(
        t('pause'),
        `<p>${t('level')} ${level.id} · ${local(level.title)}</p>` +
          stack(
            button('back', t('resume'), 'play', 'gold') +
              button('restart', t('restart'), 'restart') +
              button('map', t('map'), 'map') +
              button('settings', t('settings'), 'settings') +
              button('home', t('home'), 'home', 'text-link'),
          ),
        false,
      )
    case 'reset':
      return confirm(false)
    case 'recovery':
      return panel(
        t('recovery'),
        `<p>${t('recoverHelp')}</p>` +
          stack(
            button('recover', t('recover'), 'restart', 'gold') +
              button('discard', t('discard'), undefined, 'danger'),
          ),
        false,
      )
    case 'map':
      return panel(t('map'), map(model, levels, page))
    case 'result': {
      const earned = bells(moves, level.optimal)
      return panel(
        t(level.id % 9 === 0 ? 'chapterWin' : earned === 3 ? 'perfect' : 'winner'),
        `<p>${t('level')} ${level.id} · ${local(level.title)}</p>
         ${medal(earned, t('bells'))}
         <div class="tally">
           <div>${t(moves === 1 ? 'move' : 'moves')}<strong>${moves}</strong></div>
           <div>${t('best')}<strong>${best[level.id] ?? moves}</strong></div>
           <div>${t('optimal')}<strong>${level.optimal}</strong></div>
         </div>
         <div class="finish-times">
           <span>${t('time')} <strong>${duration(model.elapsed, true)}</strong></span>
           <span>${t('fastest')} <strong>${duration(model.times[level.id], true)}</strong></span>
         </div>
         ${model.faster ? `<p class="new-time">${t('newTime')}</p>` : ''}
         ${level.id === 1 ? `<p class="explain">${t('rule')}</p>` : ''}
         ${stack(
           button('next', t(final ? 'finish' : 'next'), 'next', 'gold') +
             `<div class="duo">${button('restart', t('retry'), 'restart', 'small')}${button('map', t('map'), 'map', 'small')}</div>`,
         )}`,
        false,
      )
    }
    case 'ending': {
      const total = levels.reduce((n, l) => n + (best[l.id] ? bells(best[l.id], l.optimal) : 0), 0)
      return panel(
        t('ending'),
        `<div class="end-title">${bell} ${total} / ${levels.length * 3}</div><p>${t(total === levels.length * 3 ? 'allBells' : 'endNote')}</p>` +
          stack(
            button('home', t('home'), 'home', 'gold') +
              button('map', t('map'), 'map') +
              button('credits', t('credits'), undefined, 'text-link'),
          ),
        false,
      )
    }
    case 'tutorial':
    case 'play':
      return ''
  }
}
