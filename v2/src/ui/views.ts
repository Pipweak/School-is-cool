import { bells, chapter, totalMoves, type Command, type Level, type Model, type Settings } from '../contracts'
import { tidePhase } from '../core'
import { bell, icon, logo, type Icon } from './art'
import { copy, type Key } from './text'
import { chapterOf, chapters, villageLength } from '../levels/chapters'
import { options, type OptionsTab } from './options'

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

function settings(model: Model, active: OptionsTab) {
  const prefs = model.settings
  const { t } = copy(prefs.lang)
  function toggle(setting: keyof Settings & Key, help?: Key) {
    return `<button class="option" data-setting="${setting}" aria-pressed="${prefs[setting]}" aria-label="${t(setting)}"
      ${help ? `aria-describedby="help-${setting}"` : ''}>
      <span>${t(setting)}${help ? `<span class="option-help" id="help-${setting}">${t(help)}</span>` : ''}</span>
      <span class="slider">${icon('check')}</span></button>`
  }
  function volume(setting: 'master' | 'music' | 'fx') {
    return `<label class="option volume">${t(setting)}
      <input aria-label="${t(setting)}" data-setting="${setting}" type="range" min="0" max="100" value="${prefs[setting]}">
      <output>${prefs[setting]}</output></label>`
  }
  const language = `<div class="option">${t('language')}<div role="group" aria-label="${t('language')}">
        ${(['fr', 'en'] as const).map((lang) => `<button lang="${lang}" class="choice" data-setting="lang" data-value="${lang}" aria-pressed="${prefs.lang === lang}">${lang === 'fr' ? 'Français' : 'English'}</button>`).join('')}
    </div></div>`
  const controls = `<details>
      <summary class="option">${t('controls')}${icon('down')}</summary>
      <div class="keys"><p>${t('howTo')}</p>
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
    </div></details>`
  return options(prefs.lang, active, {
    game: `${language}${toggle('timer')}${'vibrate' in navigator ? toggle('vibration') : ''}
      ${controls}
      ${button('resetLessons', t('resetLessons'), 'restart', 'text-link')}
      ${model.lessonsReset ? `<p role="status">${t('lessonsReset')}</p>` : ''}`,
    video: `${toggle('reduced', 'reducedHelp')}${toggle('effects', prefs.reduced ? 'effectsPaused' : 'effectsHelp')}
      ${document.fullscreenEnabled ? button('fullscreen', t(document.fullscreenElement ? 'exitFullscreen' : 'fullscreen'), 'full', 'text-link') : ''}`,
    audio: `${volume('master')}${volume('music')}${volume('fx')}${toggle('mute')}`,
    other: `<div class="stack">
      ${button('credits', t('credits'), 'credits')}
      ${button('defaults', t('defaults'), 'restart')}
      ${button('reset', t('reset'), undefined, 'text-link danger')}
    </div>`,
  })
}

function map(model: Model, levels: readonly Level[], page: number) {
  const { t, local } = copy(model.settings.lang)
  const current = levels.filter((l) => chapter(l.id) === page)
  const stops = (columns: number) =>
    current.map((_, i) => {
      const row = Math.floor(i / columns)
      return { row, col: row % 2 ? columns - 1 - (i % columns) : i % columns }
    })
  const portrait = stops(4)
  const landscape = stops(8)
  const trail = (points: typeof portrait, columns: number, style: string) =>
    `<svg class="trail ${style}" viewBox="0 0 ${columns * 100} ${Math.ceil(points.length / columns) * 100}" preserveAspectRatio="none" aria-hidden="true">
      <polyline fill="none" stroke="#b4b8b2" stroke-width="5" stroke-dasharray="6 5" points="${points.map(({ row, col }) => `${50 + col * 100},${50 + row * 100}`).join(' ')}"/>
    </svg>`
  const numBells = (l: Level) => (model.best[l.id] ? bells(model.best[l.id], totalMoves(l)) : 0)
  const all = current.reduce((sum, l) => sum + numBells(l), 0)
  const nav = (delta: number, side: 'next' | 'back') =>
    `<button class="btn compact" data-chapter="${page + delta}" aria-label="${t(delta === 1 ? 'nextChapter' : 'previousChapter')}" ${page + delta < 1 || page + delta > chapters.length ? 'disabled' : ''}>${icon(side)}</button>`
  return `<div class="map-head">
    ${nav(-1, 'back')}
    <div><small>${t('act') + ' ' + ['I', 'II', 'III', 'IV', 'V'][chapters[page - 1].act - 1]} · ${t('chapter')}&nbsp;${page}</small><h3>${t(chapters[page - 1].title)}</h3></div>
    ${nav(1, 'next')}
    </div>
    <div class="map-grid">
    ${trail(portrait, 4, 'normal')}${trail(landscape, 8, 'wide')}
    ${current
      .map((level, index) => {
        const id = level.id
        const locked = id > model.unlocked
        const label = `${t('level')} ${id} · ${local(level.title)} · ${locked ? t('locked') : model.best[id] ? `${t('best')} ${model.best[id]}` : t('unlocked')}`
        const { row, col } = portrait[index]
        const wide = landscape[index]
        return `<button data-level="${id}" title="${label}" aria-label="${label}" class="stage ${id === model.unlocked && !model.best[id] ? 'current' : ''}" style="--spot:${row + 1}/${col + 1};--wide-spot:${wide.row + 1}/${wide.col + 1}" ${locked ? 'disabled' : ''}>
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

export function hud(model: Model, tasks?: string) {
  const { level, moves, best, settings, hint, hintDir, state } = model
  const { t, local } = copy(settings.lang)
  const number = chapter(level.id)
  const trip = !!model.journey.next
  const withRoute = tasks !== undefined
  const record = best[level.id]
  const cue = level.cue ? local(level.cue) : ''
  const clue =
    hint && hintDir
      ? `${icon(hintDir)} ${t(hint === 1 ? 'hintDir' : hint === 2 ? 'hintStop' : 'hintDemo')} · ${t(hintDir)}`
      : t('undoHint')
  let notice = ''
  if (model.warning) {
    const exits = model.exits
      ?.map((dir) => `<span class="exit">${icon(dir)} ${t(dir)}</span>`)
      .join(` ${t('or')} `)
    notice = `<span class="feedback">${t(model.warning)}${exits ? ' ' + t('tryExit') + ' ' + exits : ''}</span>`
  }
  let tide = ''
  if (level.rows.some((row) => row.includes('z'))) {
    const phase = tidePhase(state.bits)
    const left = 3 - (phase % 3)
    const label = level.tidalBank
      ? t(phase < 3 ? 'floodIn' : 'ebbIn')
      : t(phase < 3 ? 'tideCloses' : 'tideOpens')
    const dots = level.tidalBank
      ? ` <span aria-hidden="true" class="tide-pips">${'●'.repeat(left)}${'○'.repeat(3 - left)}</span>`
      : ''
    tide = `<span class="tide-count">${label} ${left} ${t(left === 1 ? 'turn' : 'turns')}${dots}</span>`
  }
  const hintText = hint ? clue : notice + cue + tide
  const feedback = model.warning && !model.warning.startsWith('tide') ? notice : hint && !hintDir ? clue : ''
  const message = withRoute
    ? feedback
      ? `<div class="route-notice" role="status">${feedback}</div>`
      : ''
    : `<div class="hintbox ${hint ? 'clue' : tide || notice ? 'mission' : ''}" role="status">${hintText}</div>`
  return `<div class="stats">
    <div class="location">
      <small>${trip && level.biome ? t(level.biome) : t('chapter') + ' ' + number} · ${t('level')} ${level.id}</small>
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
      ${tasks ?? ''}
      <span class="bell-time">${bell}<span data-bell role="status"></span></span>
      </div>`
        : (tasks ?? '')
    }
  </div>
  <div class="controls">
    ${message}
    <div class="tools">
      ${button('undo', t('undo'), 'undo', 'tool', 'U', model.legMoves === 0)}
      ${button('restart', t('restart'), 'restart', 'tool', 'R')}
      ${button('hint', t('hint'), 'hint', 'tool gold', 'H')}
      ${button('pause', t('pause'), 'pause', 'tool wide-pause', 'Escape')}
    </div>
    <div class="visually-hidden" aria-live="polite">${t('row')} ${state.y + 1}, ${t('column')} ${state.x + 1}, ${moves} ${t(moves === 1 ? 'move' : 'moves')}${withRoute && !feedback ? ' ' + hintText : ''}</div>
  </div>`
}

export function menu(
  model: Model,
  levels: readonly Level[],
  page: number,
  confirmDefaults: boolean,
  activeTab: OptionsTab,
) {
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
    case 'route':
      return panel(
        t('whichBus'),
        '<p>' +
          t('chooseBus') +
          '</p>' +
          stack(button('toForest', t('forest'), 'bus', 'gold') + button('toRiver', t('river'), 'bus')),
        false,
      )
    case 'settings':
      return confirmDefaults ? confirm(true) : panel(t('settings'), settings(model, activeTab))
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
              button('restart', t(model.level !== model.journey ? 'restartLeg' : 'restart'), 'restart') +
              (model.level !== model.journey ? button('restartTrip', t('restartTrip'), 'bus') : '') +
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
      const minimum = totalMoves(model.journey)
      const earned = bells(moves, minimum)
      const actEnd = level.id === villageLength && !final
      return panel(
        t(
          actEnd
            ? 'actOne'
            : level.id === chapterOf(level.id).end
              ? 'chapterWin'
              : earned === 3
                ? 'perfect'
                : 'winner',
        ),
        `<p>${t('level')} ${level.id} · ${local(model.journey.title)}</p>
         ${medal(earned, t('bells'))}
         <div class="tally">
           <div>${t(moves === 1 ? 'move' : 'moves')}<strong>${moves}</strong></div>
           <div>${t('best')}<strong>${best[level.id] ?? moves}</strong></div>
           <div>${t('optimal')}<strong>${minimum}</strong></div>
         </div>
         <div class="finish-times">
           <span>${t('time')} <strong>${duration(model.elapsed, true)}</strong></span>
           <span>${t('fastest')} <strong>${duration(model.times[level.id], true)}</strong></span>
         </div>
         ${model.faster ? `<p class="new-time">${t('newTime')}</p>` : ''}
         ${level.id === 1 ? `<p class="explain">${t('rule')}</p>` : ''}
         ${stack(
           button(
             'next',
             t(final ? 'finish' : actEnd ? 'nextAct' : 'next'),
             actEnd ? 'bus' : 'next',
             'gold',
           ) +
             `<div class="duo">${button('restart', t('retry'), 'restart', 'small')}${button('map', t('map'), 'map', 'small')}</div>`,
         )}`,
        false,
      )
    }
    case 'ending': {
      const total = levels.reduce((n, l) => n + (best[l.id] ? bells(best[l.id], totalMoves(l)) : 0), 0)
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
