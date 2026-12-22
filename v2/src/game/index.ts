import Phaser from 'phaser'
import type { Pos, SceneView } from '../contracts'
import { rim, tile } from '../art/pixels'
import { busTiming } from '../art/bus'
import { presentation } from './presentation'

// The two canvases can have different grid sizes and different CSS zooms.
// Anchor each half of the iris to Mika on its own canvas.
function doorIris(host: HTMLElement, old: HTMLCanvasElement, live: HTMLCanvasElement, from: Pos, to: Pos) {
  const shade = document.createElement('div')
  const side = Math.max(old.clientWidth, live.clientWidth) + 'px'
  Object.assign(shade.style, {
    position: 'absolute',
    width: side,
    height: side,
    background: '#182443',
    zIndex: '-1',
    pointerEvents: 'none',
  })
  host.prepend(shade)
  const timing = { duration: 940, fill: 'both' as const }
  const mask = (canvas: HTMLCanvasElement, pos: Pos, radius: number, offset: number) => {
    const at = (cell: number) => ((rim + (cell + 0.5) * tile) / canvas.width) * 100 + '%'
    return { clipPath: `circle(${radius}% at ${at(pos.x)} ${at(pos.y)})`, offset, easing: 'ease-in-out' }
  }
  const dark = shade.animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.24 }, { opacity: 1, offset: 0.76 }, { opacity: 0 }],
    timing,
  )
  const exit = old.animate([mask(old, from, 145, 0), mask(old, from, 0, 0.46), mask(old, from, 0, 1)], timing)
  const entry = live.animate([mask(live, to, 0, 0), mask(live, to, 0, 0.54), mask(live, to, 145, 1)], timing)
  return {
    entry,
    cleanup: () => {
      exit.cancel()
      dark.cancel()
      shade.remove()
    },
  }
}

/** One Phaser instance and one reusable canvas texture, even after a restart.
 * The playable surface changes size only when the next puzzle has a new grid.
 */
export function createScene(host: HTMLElement): Promise<SceneView> {
  return new Promise((resolve, reject) => {
    const extent = tile * 9 + 2 * rim
    class Rink extends Phaser.Scene {
      constructor() {
        super('rink')
      }
      create() {
        const page = this.textures.createCanvas('rink', extent, extent)
        if (!page) {
          reject(new Error('Rink texture unavailable'))
          return
        }
        this.add.image(0, 0, page).setOrigin(0)
        const game = this.game
        const fit = () => {
          const room = Math.min(host.clientWidth, host.clientHeight)
          if (!room) return
          const zoom = room / this.scale.width
          const integer = Math.floor(zoom)
          this.scale.setZoom(integer >= zoom * 0.92 ? integer : zoom)
        }
        const resize = new ResizeObserver(fit)
        resize.observe(host)
        const texture = page.getContext()
        const stage = presentation(
          texture,
          () => page.refresh(),
          (size) => {
            if (size !== this.scale.width) this.scale.resize(size, size)
            fit()
          },
        )
        this.events.on(Phaser.Scenes.Events.UPDATE, stage.update)
        let cancelTrip: (() => void) | undefined
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
          cancelTrip?.()
          this.events.off(Phaser.Scenes.Events.UPDATE, stage.update)
          resize.disconnect()
        })
        resolve({
          ...stage,
          show(level, state, settings) {
            cancelTrip?.()
            stage.show(level, state, settings)
          },
          transfer(level, state, settings, ready, irisFrom) {
            const coach = !irisFrom && settings.effects && !settings.reduced
            if (coach) {
              stage.coach.begin('departure')
              const timeout = window.setTimeout(change, busTiming.depart)
              cancelTrip = () => {
                window.clearTimeout(timeout)
                stage.coach.begin(undefined)
                cancelTrip = undefined
              }
            } else change()
            function change() {
              // Snapshot the painted texture, not the DOM at the end of the
              // frame (Phaser will already have presented the second rink).
              const live = game.canvas
              const old = document.createElement('canvas')
              old.width = old.height = live.width
              old.getContext('2d')!.drawImage(texture.canvas, 0, 0)
              old.style.width = live.clientWidth + 'px'
              old.style.position = 'absolute'
              old.setAttribute('aria-hidden', 'true')
              host.append(old)
              if (coach) {
                stage.coach.begin('arrival', busTiming.slide)
                host.dispatchEvent(new Event('bus-departed'))
              }
              stage.show(level, state, settings)
              const distance = host.clientWidth
              const timing = {
                duration: busTiming.slide,
                easing: 'cubic-bezier(.58,0,.22,1)',
                fill: 'both' as const,
              }
              const slide = (x: number) => ({ transform: 'translateX(' + x + 'px)' })
              const iris = irisFrom && doorIris(host, old, live, irisFrom, state)
              const exit = !iris && old.animate([slide(0), slide(-distance)], timing)
              const entry = iris?.entry ?? live.animate([slide(distance), slide(0)], timing)
              cancelTrip = () => {
                cancelTrip = undefined
                stage.coach.begin(undefined)
                entry.onfinish = null
                if (exit) exit.cancel()
                iris?.cleanup()
                entry.cancel()
                old.remove()
              }
              entry.onfinish = () => {
                if (!coach) {
                  cancelTrip?.()
                  ready()
                  return
                }
                old.remove()
                const cleanup = cancelTrip
                const timeout = window.setTimeout(() => {
                  cancelTrip?.()
                  ready()
                }, busTiming.arrive)
                cancelTrip = () => {
                  window.clearTimeout(timeout)
                  cleanup?.()
                }
              }
            }
          },
          pause(paused) {
            if (paused) game.pause()
            else game.resume()
          },
          destroy() {
            resize.disconnect()
            game.destroy(true)
          },
        })
      }
    }
    new Phaser.Game({
      // The scene is already painted on a 2D canvas. Present it directly,
      // avoiding per-frame texture uploads on software WebGL (WebKit CI).
      type: Phaser.CANVAS,
      scale: { parent: host, mode: Phaser.Scale.NONE, width: extent, height: extent, expandParent: false },
      pixelArt: true,
      transparent: true,
      banner: false,
      autoFocus: false,
      input: false,
      audio: { noAudio: true },
      scene: [Rink],
    })
  })
}
