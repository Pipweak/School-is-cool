import { atRaft, lessonFor } from '../app/lessons'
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
  const bubble = overlay.querySelector<HTMLElement>('.lesson')!
  const spot = overlay.querySelector<HTMLElement>('.spot')!
  const channel = step.target === 'F' && model.level.ferry
  if (channel) {
    spot.classList.add('river-spot')
    if (atRaft(model.level, model.state)) {
      spot.innerHTML = '<span class="river-arrow"></span>'
    }
  }
  bubble.querySelector('button')!.focus({ preventScroll: true })
  if (!canvas) return
  const rows = model.level.rows
  const row = rows.findIndex((line) => line.includes(step.target))
  const col = rows[row].indexOf(step.target)
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
  function layout() {
    const box = canvas!.getBoundingClientRect()
    const area = overlay.getBoundingClientRect()
    const scale = box.width / (2 * rim + tile * rows.length)
    const hero = step.target === 'S'
    const half = channel ? ((channel.right - channel.left) * tile * scale) / 2 : 0
    const x = box.left - area.left + (rim + (col + 0.5) * tile) * scale + half
    const y = box.top - area.top + (rim + (row + 0.5) * tile - (hero || channel ? 5 : 0)) * scale
    const radius = (channel ? 19 : hero ? 17 : 13) * scale + 4
    Object.assign(spot.style, {
      left: x - radius - half + 'px',
      top: y - radius + 'px',
      width: 2 * (radius + half) + 'px',
      height: 2 * radius + 'px',
    })
    const style = getComputedStyle(overlay)
    const left = clamp(
      x - bubble.offsetWidth / 2,
      parseFloat(style.paddingLeft),
      area.width - bubble.offsetWidth - parseFloat(style.paddingRight),
    )
    const above = y - radius - parseFloat(style.paddingTop)
    const below = area.height - y - radius - parseFloat(style.paddingBottom)
    const under = below >= above
    bubble.classList.toggle('under', under)
    bubble.style.setProperty('--arrow', clamp(x - left, 20, bubble.offsetWidth - 24) + 'px')
    bubble.style.left = left + 'px'
    bubble.style.maxHeight = Math.max(above, below) - 16 + 'px'
    bubble.style.top = (under ? y + radius + 14 : y - radius - bubble.offsetHeight - 14) + 'px'
  }
  const observer = new ResizeObserver(layout)
  observer.observe(canvas)
  observer.observe(overlay)
  observer.observe(bubble)
  layout()
  return () => observer.disconnect()
}
