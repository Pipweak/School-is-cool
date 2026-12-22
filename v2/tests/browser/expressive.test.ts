import { expect, test } from 'vitest'
import { expressiveScene } from '../../src/art/expressive'
import { board } from '../../src/art/landscape'
import { rim, surface, tile } from '../../src/art/pixels'
import { BITS } from '../../src/core'
import { levels } from '../../src/levels'

const level = { ...levels[0], rows: ['S....', '.a.A.', '.h.|.', '.o.*.', 'o..#G'] }
const pixel = (n: number) => rim + (n + 0.5) * tile

function setup() {
  const rink = board(level)
  const ctx = surface(rink.size)
  const scene = expressiveScene(ctx, level, rink.underlay)
  const read = (x: number, y: number) =>
    Array.from(ctx.getImageData(pixel(x) - 12, pixel(y) - 12, tile, tile).data)
  return { ctx, scene, rink, read }
}

test('switch, barrier, turnstile, spring, tunnel and powder settle back onto the actual board', () => {
  const { ctx, scene, rink, read } = setup()
  const bits = BITS.horizontal | 1
  const tiles = [
    [1, 1],
    [3, 1],
    [1, 2],
    [3, 2],
    [1, 3],
    [3, 3],
  ]
  const snap = () => tiles.map(([x, y]) => read(x, y))
  const bg = rink.background(bits)
  ctx.drawImage(bg, 0, 0)
  const settled = snap()
  for (const [x, y] of tiles) {
    const symbol = level.rows[y][x]
    if (symbol !== 'A') scene.step({ x, y, bits, tile: symbol }, 100)
  }
  scene.draw(200)
  snap().forEach((frame, i) => expect(frame).not.toEqual(settled[i]))
  expect(scene.height(200, false, 'slide', 100)).toBeLessThan(0)
  ctx.drawImage(bg, 0, 0)
  scene.draw(800)
  expect(snap()).toEqual(settled)
  expect(scene.height(800, false, 'stop', 100)).toBe(0)
})

test('idle breath is staggered, hidden during movement and never changes a gameplay position', () => {
  const { ctx, scene, read } = setup()
  const x = pixel(1),
    y = pixel(1)
  const blank = read(1, 1)
  scene.skater(400, x, y, true, false, 'idle', 400, Infinity)
  scene.skater(400, x, y, false, true, 'slide', 400, Infinity)
  expect(read(1, 1)).toEqual(blank)
  scene.skater(400, x, y, false, false, 'idle', 400, Infinity)
  expect(read(1, 1)).not.toEqual(blank)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  scene.skater(180, x, y, false, false, 'win', 180, Infinity)
  expect(read(1, 1)).not.toEqual(blank)
  expect(scene.recoil(pixel(2), pixel(4), 'right', 95)).toBe(3)
  expect(scene.recoil(pixel(2), pixel(4), 'right', 230)).toBe(0)
  expect(scene.recoil(pixel(2), pixel(4), 'left', 95)).toBe(0)
})

test('second contact reverses the gate and the forest drops powder only along its outer edge', () => {
  const forest = { ...level, biome: 'forest' as const }
  const rink = board(forest)
  const ctx = surface(rink.size)
  const scene = expressiveScene(ctx, forest, rink.underlay)
  // Sample the moving bars, excluding the short-lived sparks near the posts.
  const gate = () => Array.from(ctx.getImageData(pixel(3) - 7, pixel(1) - 9, 14, 18).data)
  const draw = (clock: number, bits: number) => {
    ctx.drawImage(rink.background(bits), 0, 0)
    scene.draw(clock)
    return gate()
  }
  const initiallyClosed = draw(0, 0)
  scene.step({ x: 1, y: 1, tile: 'a', bits: 1 }, 10)
  const opened = draw(250, 1)
  expect(opened).not.toEqual(initiallyClosed)
  scene.step({ x: 1, y: 1, tile: 'a', bits: 0 }, 270)
  expect(draw(275, 0)).toEqual(opened)
  expect(draw(570, 0)).toEqual(initiallyClosed)
  const snow = () => Array.from(ctx.getImageData(rink.size - 16, 20, 16, 32).data)
  const before = snow()
  expect(draw(2420, 0)).toEqual(initiallyClosed)
  expect(snow()).not.toEqual(before)
})
