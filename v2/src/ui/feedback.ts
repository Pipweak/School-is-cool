import type { Action, Model, State } from '../contracts'
import { ink, rim, surface, tile } from '../art/pixels'
import { mikaAtlas } from '../art/mika'
import { celebrate } from './itinerary'

// Keep decorations separate from the measured HUD and the focusable controls.
function burst(root: HTMLElement, x: number, y: number, fall = false) {
  const group = document.createElement('div')
  group.className = 'ui-burst'
  group.ariaHidden = 'true'
  root.append(group)
  const count = fall ? 38 : 10
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('i')
    dot.style.background = [ink.sun, ink.coral, ink.mint, ink.snow][i % 4]
    const angle = (i * 2 * Math.PI) / count
    const reach = fall ? Math.min(180, root.clientWidth * 0.4) : 30
    const dx = Math.cos(angle) * reach
    const dy = Math.sin(angle) * reach
    group.append(dot)
    dot.style.left = x + 'px'
    dot.style.top = y + 'px'
    dot.animate(
      fall
        ? [
            { transform: 'translate(0,0)' },
            { transform: 'translate(' + dx + 'px,' + (-60 + dy * 0.3) + 'px) rotate(140deg)', offset: 0.35 },
            { transform: 'translate(' + dx * 0.8 + 'px,180px) rotate(340deg)', opacity: 0 },
          ]
        : [
            { transform: 'scale(.5)' },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.3)', opacity: 0 },
          ],
      { duration: fall ? 1250 : 440, delay: fall ? i * 16 : 0, fill: 'both', easing: 'ease-out' },
    )
  }
  window.setTimeout(() => group.remove(), fall ? 2000 : 460)
}
function center(root: HTMLElement, target: Element) {
  const box = target.getBoundingClientRect(),
    bounds = root.getBoundingClientRect()
  return { x: box.x + box.width / 2 - bounds.x, y: box.y + box.height / 2 - bounds.y }
}
export function finishFeedback(root: HTMLElement, model: Model) {
  const ending = model.screen === 'ending'
  const target = root.querySelector<HTMLElement>(ending ? '.end-title' : '.medal')
  if (!target) return
  if (ending) {
    for (const friend of [false, true]) {
      const ctx = surface(34, 34)
      mikaAtlas(friend, true, friend)(ctx, 17, 22, 'down', 'win', 3)
      ctx.canvas.ariaHidden = 'true'
      if (friend) target.append(ctx.canvas)
      else target.prepend(ctx.canvas)
      ctx.canvas.animate([{ translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], {
        delay: friend ? 160 : 60,
        duration: 430,
        iterations: 2,
      })
    }
  }
  const { x, y } = center(root, target)
  if (ending || model.faster) burst(root, x, y, true)
  else celebrate(target, 14)
}

export function actionFeedback(root: HTMLElement, model: Model, action: Action, before: State) {
  if (!model.settings.effects || model.settings.reduced || model.screen !== 'play') return
  if (action === 'hint') {
    const anchor = root.querySelector<HTMLElement>('[data-action=hint]')
    if (!anchor) return
    const { x, y } = center(root, anchor)
    burst(root, x, y)
    anchor
      .querySelector('svg')
      ?.animate([{ scale: 1 }, { scale: 1.38, rotate: '-13deg' }, { scale: 1 }], { duration: 390 })
    return
  }
  if (action !== 'restart' && action !== 'restartTrip' && action !== 'undo') return
  if (before === model.state) return
  const canvas = root.querySelector('canvas')
  if (!canvas) return
  const bounds = canvas.getBoundingClientRect(),
    frame = root.getBoundingClientRect()
  const scale = bounds.width / canvas.width
  const x = bounds.x - frame.x + (rim + (model.state.x + 0.5) * tile) * scale
  const y = bounds.y - frame.y + (rim + (model.state.y + 0.5) * tile) * scale
  burst(root, x, y)
  const glyph = root.querySelector('[data-action=' + (action === 'undo' ? 'undo' : 'restart') + '] svg')
  glyph?.animate(
    action === 'undo'
      ? [{ translate: '6px' }, { translate: '-4px' }, { translate: '0' }]
      : [{ rotate: '-270deg' }, { rotate: '0deg' }],
    { duration: 330, easing: 'ease-out' },
  )
}
