import { atRaft, firstMorning, lessonFor } from '../app/lessons'
import { simulateMove } from '../core'
import { rim, tile } from '../art/pixels'
import type { Model } from '../contracts'
import { copy } from './text'

// Anchor the pointer to the actual canvas, including the decorative border.
// Phaser can snap to an integer zoom, so the board container alone is imprecise.
export function showTutorial(overlay: HTMLElement, host: HTMLElement, model: Model) {
  const steps = lessonFor(model.level, model.state)!
  const step = steps[model.lesson]
  const { local } = copy(model.settings.lang)
  overlay.innerHTML = `<div class="spot" aria-hidden="true"></div>
    <section class="lesson" role="dialog" aria-modal="true" aria-labelledby="lesson-title" aria-describedby="lesson-body">
      <h2 id="lesson-title">${local(step.title)}</h2>
      <p id="lesson-body">${local(step.text)}</p>
      <footer>
        <div class="dots" aria-label="${model.lesson + 1} / ${steps.length}">${steps.length > 1 ? steps.map((_, i) => `<i class="${i === model.lesson ? 'active' : ''}"></i>`).join('') : ''}</div>
        <button class="btn gold" data-action="advance">OK</button>
      </footer>
    </section>`
  const canvas = host.querySelector('canvas')
  // Biome greetings and longer journeys point at the current medallion.
  const stop = step.focusRoute
    ? host.parentElement?.querySelector<HTMLElement>('.itinerary [aria-current]')
    : null
  const bubble = overlay.querySelector<HTMLElement>('.lesson')!
  const spot = overlay.querySelector<HTMLElement>('.spot')!
  const dock = step.target === 'F' ? model.level.ferry : undefined
  const channel = atRaft(model.level, model.state) ? dock : undefined
  const bank = step.target === 'z' ? model.level.tidalBank : undefined
  if (bank) spot.classList.add('river-spot')
  if (channel) {
    spot.classList.add('river-spot')
    spot.innerHTML = '<span class="river-arrow"></span>'
  }
  bubble.querySelector('button')!.focus({ preventScroll: true })
  if (!canvas) return
  const rows = model.level.rows
  const row = rows.findIndex((line) => line.includes(step.target))
  const col = dock && !channel ? dock.right : rows[row].indexOf(step.target)
  // The circle gate is between the two crosses. Split the dimming layer
  // halfway between them to leave only the matching pair lit.
  const gateCol = step.target === 'b' ? rows[row].indexOf('B') : -1
  const gate = gateCol >= 0 ? (spot.cloneNode() as HTMLElement) : null
  if (gate) spot.after(gate)
  // In the first street, frame both lanes but keep the pointer on the button.
  const lanes =
    step.target === 'd' ? [...rows[row]].flatMap((symbol, i) => ('HJ'.includes(symbol) ? [i] : [])) : []
  const leftCells = col - Math.min(col, ...lanes)
  // In the fourth tip the highlighted target includes the ghost's path.
  const guided = firstMorning(model.level) && model.lesson === 3
  if (guided) overlay.style.touchAction = 'none'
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
    const badge = stop?.getBoundingClientRect()
    const x = badge
      ? badge.left - area.left + badge.width / 2
      : box.left - area.left + (rim + (col + 0.5) * tile) * scale + half
    const y = badge
      ? badge.top - area.top + badge.height / 2
      : box.top -
        area.top +
        (rim + (row + (bank?.height ?? 1) / 2) * tile - (hero || channel ? 5 : 0)) * scale
    const radius = badge ? stop!.offsetWidth / 2 + 2 : (road ? 29 : channel ? 19 : hero ? 17 : 13) * scale + 4
    const vertical = radius + (((bank?.height ?? 1) - 1) * tile * scale) / 2
    Object.assign(spot.style, {
      left: x - radius - half - leftCells * scale * tile + 'px',
      top: y - vertical + 'px',
      width: 2 * (radius + half) + (leftCells + rightCells) * scale * tile + 'px',
      height: 2 * vertical + 'px',
    })
    if (gate) {
      const dx = (gateCol - col) * tile * scale
      const gap = Math.abs(dx) / 2 - radius
      const right = `inset(-150vmax -150vmax -150vmax ${-gap}px)`
      const left = `inset(-150vmax ${-gap}px -150vmax -150vmax)`
      spot.style.clipPath = dx < 0 ? right : left
      Object.assign(gate.style, {
        left: x + dx - radius + 'px',
        top: spot.style.top,
        width: spot.style.width,
        height: spot.style.height,
        clipPath: dx < 0 ? left : right,
      })
    }
    const style = getComputedStyle(overlay)
    const beside = x + radius + half + 14
    const space = area.width - beside - parseFloat(style.paddingRight)
    const side = !!(bank || badge) && area.height < 540 && space >= 230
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
    const clearance = badge && area.height < 340 ? 11 : 16
    bubble.style.maxHeight = Math.max(above, below) - clearance + 'px'
    bubble.style.top = (under ? y + vertical + 14 : y - vertical - bubble.offsetHeight - 14) + 'px'
  }
  const observer = new ResizeObserver(layout)
  observer.observe(canvas)
  if (stop) observer.observe(stop)
  observer.observe(overlay)
  observer.observe(bubble)
  layout()
  return () => {
    observer.disconnect()
    if (guided) overlay.style.removeProperty('touch-action')
  }
}
