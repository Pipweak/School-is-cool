import Phaser from 'phaser'
import type { SceneView } from '../contracts'
import { rim, tile } from '../art/pixels'
import { presentation } from './presentation'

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
        const stage = presentation(
          page.getContext(),
          () => page.refresh(),
          (size) => {
            if (size !== this.scale.width) this.scale.resize(size, size)
            fit()
          },
        )
        this.events.on(Phaser.Scenes.Events.UPDATE, stage.update)
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
          this.events.off(Phaser.Scenes.Events.UPDATE, stage.update)
          resize.disconnect()
        })
        resolve({
          ...stage,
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
