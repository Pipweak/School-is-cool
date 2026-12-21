import { atRaft, firstMorning, lessonFor } from '../app/lessons'
import { rim, tile, surface } from '../art/pixels'
import { mikaAtlas } from '../art/mika'
import { blocker, goal } from '../art/tiles'
import { simulateMove } from '../core'
import type { Model } from '../contracts'
import { copy } from './text'
import './morning.css'

const portraits: string[] = []
function portrait(step: number) {
  if (!portraits[step]) {
    const ctx = surface(36)
    if (step === 1) goal(ctx, 18, 18)
    else if (step === 2) blocker(ctx, 18, 19, 2)
    else mikaAtlas()(ctx, 18, 24, step === 0 ? 'down' : 'right', step === 0 ? 'salute' : 'slide', 1)
    portraits[step] = ctx.canvas.toDataURL()
  }
  return portraits[step]
}

// Anchor the pointer to the actual canvas, including the decorative border.
// Phaser can snap to an integer zoom, so the board container alone is imprecise.
export function showTutorial(overlay: HTMLElement, host: HTMLElement, model: Model) {
  const steps = lessonFor(model.level, model.state)!
  const step = steps[model.lesson]
  const { local, t } = copy(model.settings.lang)
  const morning = firstMorning(model.level)
  const guided = morning && model.lesson === 3
  const touch = guided && matchMedia('(pointer: coarse)').matches
  const label = guided
    ? local(touch ? ['Glisse à droite', 'Swipe right'] : ['Appuie sur', 'Press'])
    : t('continue')
  overlay.classList.toggle('guided', guided)
  overlay.parentElement!.classList.toggle('first-morning', morning)
  overlay.innerHTML = `<div class="spot" aria-hidden="true"></div>
    <section class="lesson${morning ? ' morning' : ''}" role="dialog" aria-modal="true" aria-labelledby="lesson-title" aria-describedby="lesson-body">
      ${morning ? '<img width="48" height="48" alt="" src="' + portrait(model.lesson) + '">' : ''}
      <h2 id="lesson-title">${local(step.title)}</h2>
      <p id="lesson-body">${local(step.text)}</p>
      <footer>
        <div class="dots" aria-label="${model.lesson + 1} / ${steps.length}">${steps.length > 1 ? steps.map((_, i) => `<i class="${i === model.lesson ? 'active' : ''}"></i>`).join('') : ''}</div>
        ${morning && model.lesson ? '<button class="btn previous" data-action="back" aria-label="' + t('back') + '">‹</button>' : ''}
        <button class="btn gold" data-action="${guided ? 'right' : 'advance'}">${morning ? label + ' →' : 'OK'}</button>
      </footer>
    </section>`
  const canvas = host.querySelector('canvas')
  const bubble = overlay.querySelector<HTMLElement>('.lesson')!
  const spot = overlay.querySelector<HTMLElement>('.spot')!
  const channel = step.target === 'F' && model.level.ferry
  const bank = step.target === 'z' ? model.level.tidalBank : undefined
  if (bank) spot.classList.add('river-spot')
  if (channel) {
    spot.classList.add('river-spot')
    if (atRaft(model.level, model.state)) {
      spot.innerHTML = '<span class="river-arrow"></span>'
    }
  }
  bubble.querySelector<HTMLButtonElement>('.gold')!.focus({ preventScroll: true })
  if (!canvas) return
  const rows = model.level.rows
  const row = rows.findIndex((line) => line.includes(step.target))
  const col = rows[row].indexOf(step.target)
  // In the first street, frame both lanes but keep the pointer on the button.
  const lanes =
    step.target === 'd' ? [...rows[row]].flatMap((symbol, i) => ('HJ'.includes(symbol) ? [i] : [])) : []
  const leftCells = col - Math.min(col, ...lanes)
  const rightCells = guided
    ? simulateMove(model.level, model.state, 'right').path.length
    : Math.max(col, ...lanes) - col
  if (lanes.length) spot.classList.add('river-spot')
  const road = row === model.level.road && step.target === 'L'
  const span = channel
    ? channel.right - channel.left
    : bank
      ? bank.width - 1
      : road
        ? rows[row].lastIndexOf('L') - col
        : 0
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
  function layout() {
    const box = canvas!.getBoundingClientRect()
    const area = overlay.getBoundingClientRect()
    const scale = box.width / (2 * rim + tile * rows.length)
    const hero = step.target === 'S'
    const half = (span * tile * scale) / 2
    const x = box.left - area.left + (rim + (col + 0.5) * tile) * scale + half
    const y =
      box.top - area.top + (rim + (row + (bank?.height ?? 1) / 2) * tile - (hero || channel ? 5 : 0)) * scale
    const radius = (road ? 29 : channel ? 19 : hero ? 17 : 13) * scale + 4
    const vertical = radius + (((bank?.height ?? 1) - 1) * tile * scale) / 2
    Object.assign(spot.style, {
      left: x - radius - half - leftCells * scale * tile + 'px',
      top: y - vertical + 'px',
      width: 2 * (radius + half) + (leftCells + rightCells) * scale * tile + 'px',
      height: 2 * vertical + 'px',
    })
    if (morning) {
      const rect = bubble.getBoundingClientRect()
      const beside = rect.left >= box.right - 1
      bubble.classList.toggle('bank-side', beside)
      bubble.classList.toggle('under', !beside)
      const pointer = beside ? y + area.top - rect.top : x + area.left - rect.left
      bubble.style.setProperty('--arrow', clamp(pointer, 23, (beside ? rect.height : rect.width) - 23) + 'px')
      return
    }
    const style = getComputedStyle(overlay)
    const beside = x + radius + half + 14
    const space = area.width - beside - parseFloat(style.paddingRight)
    const side = !!bank && area.height < 540 && space >= 230
    bubble.classList.toggle('bank-side', side)
    bubble.style.width = side ? Math.min(340, space) + 'px' : ''
    if (side) {
      bubble.classList.remove('under')
      bubble.style.maxHeight = area.height - 32 + 'px'
      bubble.style.left = beside + 'px'
      const top = clamp(y - bubble.offsetHeight / 2, 14, area.height - bubble.offsetHeight - 18)
      bubble.style.top = top + 'px'
      bubble.style.setProperty('--arrow', y - top + 'px')
      return
    }
    const left = clamp(
      x - bubble.offsetWidth / 2,
      parseFloat(style.paddingLeft),
      area.width - bubble.offsetWidth - parseFloat(style.paddingRight),
    )
    const above = y - vertical - parseFloat(style.paddingTop)
    const below = area.height - y - vertical - parseFloat(style.paddingBottom)
    const under = below >= above
    bubble.classList.toggle('under', under)
    bubble.style.setProperty('--arrow', clamp(x - left, 20, bubble.offsetWidth - 24) + 'px')
    bubble.style.left = left + 'px'
    bubble.style.maxHeight = Math.max(above, below) - 16 + 'px'
    bubble.style.top = (under ? y + vertical + 14 : y - vertical - bubble.offsetHeight - 14) + 'px'
  }
  const observer = new ResizeObserver(layout)
  observer.observe(canvas)
  observer.observe(overlay)
  observer.observe(bubble)
  layout()
  return () => {
    observer.disconnect()
    overlay.classList.remove('guided')
    overlay.parentElement!.classList.remove('first-morning')
  }
}
