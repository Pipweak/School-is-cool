import type { Level, Model } from '../contracts'
import { ink } from '../art/pixels'
import { medallion, type Stop } from '../art/medallions'
import { check, image } from './objectives'
import { copy } from './text'

export function celebrate(stop: HTMLElement, count: number) {
  const radius = Math.min(stop.offsetWidth * 0.64, 52) + 12
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count
    const star = document.createElement('span')
    star.className = 'route-spark'
    star.style.color = [ink.snow, ink.sun, ink.glow, ink.jade][i % 4]
    stop.append(star)
    const x = radius * Math.cos(angle),
      y = radius * Math.sin(angle)
    star.animate(
      [
        { transform: 'translate(0,0)', opacity: 0 },
        { transform: `translate(${x * 0.85}px,${y * 0.85 + 4}px)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${x}px,${y + 32}px)`, opacity: 0 },
      ],
      { duration: 690 },
    ).onfinish = () => star.remove()
  }
}

// Live outside the frequently rebuilt HUD so a slide cannot replay the entrance animation.
export function createItinerary(host: HTMLElement) {
  const list = document.createElement('ol')
  list.className = 'itinerary'
  let previous: Level | undefined
  let index = -1
  let language = ''
  let finished = false
  const size = new ResizeObserver(([entry]) => {
    list.style.setProperty('--ice-half', entry.contentRect.width / 2 + 'px')
  })
  function clear() {
    if (!previous) return
    previous = undefined
    size.disconnect()
    list.remove()
  }
  function update({ journey, level, settings, screen, transferring, outside }: Model) {
    const { t } = copy(settings.lang)
    const route: Stop[] = []
    const duo = !!(level.mechanics?.duo || outside?.level.mechanics?.duo)
    for (let leg: Level | undefined = journey; leg; leg = leg.next) route.push(leg.biome!)
    // No branch is selected until the bus stop. Reloads already know the chosen biome.
    if (journey.alternate) route[1] = level.stage === 1 ? 'twoBuses' : level.biome!
    const result = screen === 'result'
    const stage = result || level.room === 'school' ? route.length : level.stage! - 1
    if (journey === previous && stage === index && language === settings.lang && finished === result) return
    const intro = previous !== journey
    const travel = !intro && stage === index + 1 && (transferring || screen === 'result')
    if (intro) {
      const canvas = host.querySelector('canvas')
      if (canvas) {
        size.observe(canvas)
        list.style.setProperty('--ice-half', canvas.clientWidth / 2 + 'px')
      }
      host.after(list)
    }
    list.setAttribute(
      'aria-label',
      stage === route.length ? t('school') : t('leg') + ' ' + (stage + 1) + '/' + route.length,
    )
    route.push('school')
    list.innerHTML = route
      .map((place, i) => {
        const current = i === stage,
          done = i < stage || screen === 'result'
        const face =
          current && place !== 'school'
            ? `<img alt="" class="blink" src="${medallion(place, true, true, duo)}">`
            : ''
        return `<li data-place="${place}" class="${current ? 'here' : done ? 'past' : 'future'}"${current ? ' aria-current="step"' : ''} aria-label="${t(place)}${done ? ' ✓' : ''}"><img alt="" src="${medallion(place, current, false, duo)}">${face}${done ? check : ''}</li>`
      })
      .join('')
    if (settings.effects && !settings.reduced) {
      if (intro)
        Array.from(list.children).forEach((li, i) =>
          li.animate(
            [
              { opacity: 0, transform: 'scale(.72)' },
              { transform: 'scale(1.1)', offset: 0.72 },
              { opacity: 1, transform: 'scale(1)' },
            ],
            { duration: 270, delay: i * 80, fill: 'backwards' },
          ),
        )
      if (travel) {
        const from = list.children[index] as HTMLElement,
          to = list.children[stage] as HTMLElement
        const ms = screen === 'result' ? 380 : 680
        const rider = document.createElement('span')
        rider.className = 'rider'
        rider.innerHTML = image('mika')
        from.append(rider)
        const dx = to.offsetLeft - from.offsetLeft,
          dy = to.offsetTop - from.offsetTop
        const move = rider.animate(
          [
            { transform: 'translate(0,0)' },
            { transform: `translate(${dx / 2 - 8}px,${dy / 2 - 8}px)` },
            { transform: `translate(${dx}px,${dy}px)` },
          ],
          { duration: ms * 0.65, easing: 'ease-in-out' },
        )
        // Keep the destination empty until Mika lands.
        const destination = to.querySelector('img')!
        destination.src = medallion(route[stage], false)
        move.onfinish = () => {
          rider.remove()
          destination.src = medallion(route[stage], true, false, duo)
          if (to.isConnected) celebrate(to, 18)
        }
        from
          .querySelector('.route-check')
          ?.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], {
            duration: ms * 0.45,
          })
        to.animate(
          [
            { filter: 'grayscale(1)', transform: 'scale(.87)' },
            { filter: 'none', transform: 'scale(1.12)' },
            { transform: 'scale(1)' },
          ],
          { delay: ms * 0.6, duration: ms * 0.4, fill: 'backwards' },
        )
      }
    }
    finished = result
    previous = journey
    index = stage
    language = settings.lang
  }
  return { update, clear }
}
