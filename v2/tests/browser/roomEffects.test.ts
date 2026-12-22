import { expect, test, vi } from 'vitest'
import { defaults } from '../../src/app/save'
import { timberRaft } from '../../src/art/ferry'
import { roomDoor, sideDoor } from '../../src/art/interiors'
import { rim, surface, tile } from '../../src/art/pixels'
import { roomEffects, roomPickup } from '../../src/art/roomEffects'
import { BITS, initial, pickupBit } from '../../src/core'
import { presentation } from '../../src/game/presentation'
import { levels, stages } from '../../src/levels'

test('the bakery side door matches the blue street door and closes after reappearing', () => {
  const street = levels[173]
  const y = street.rows.findIndex((line) => line.includes('E'))
  const x = street.rows[y].indexOf('E')
  const ctx = surface(254)
  const frame = () => ctx.canvas.toDataURL()
  const blank = frame()
  sideDoor(ctx, 20, 20)
  const streetDoor = frame()
  ctx.clearRect(0, 0, 254, 254)
  roomDoor(ctx, 20, 20, false, true)
  expect(frame()).toEqual(streetDoor)
  ctx.clearRect(0, 0, 254, 254)
  roomEffects(ctx, street, pickupBit('k'), 820, { x, y }, 820)
  expect(frame()).not.toEqual(blank)
  ctx.clearRect(0, 0, 254, 254)
  roomEffects(ctx, street, pickupBit('k'), 1400, { x, y }, 1400)
  expect(frame()).toEqual(blank)
})

test('coffee steam animates before pickup only, respecting both effects settings', () => {
  const cafe = levels[79].interiors!.c
  const ctx = surface(254)
  const game = presentation(ctx, vi.fn(), vi.fn())
  const state = initial(cafe)
  const y = cafe.rows.findIndex((row) => row.includes('G'))
  const x = cafe.rows[y].indexOf('G')
  const steam = () => ctx.getImageData(rim + x * tile, rim + y * tile - 8, tile, 14).data
  for (const [reduced, effects, bits] of [
    [false, true, 0],
    [true, true, 0],
    [false, false, 0],
    [false, true, BITS.visit],
  ] as const) {
    game.show(cafe, { ...state, bits }, { ...defaults(), effects, reduced })
    const before = steam()
    game.update(0, 180)
    if (!reduced && effects && !bits) expect(steam()).not.toEqual(before)
    else expect(steam()).toEqual(before)
  }
})

test('each collected item has a transient local reaction and restores the canvas', () => {
  const rooms = ['bakery', 'cafe', 'home', 'library', 'grandma']
  const all = levels.flatMap((first) => [...stages(first)])
  const targets = rooms.map((room) => all.find((l) => l.room === room)!)
  targets.push(all.find((l) => l.interiors?.k?.room === 'school')!)
  for (const level of targets) {
    const ctx = surface(90)
    const blank = ctx.canvas.toDataURL()
    const step = { x: 1, y: 1, bits: BITS.visit, tile: level.room ? 'G' : 'k' }
    expect(roomPickup(ctx, level, step, 0.5)).toBe(true)
    expect(ctx.canvas.toDataURL()).not.toEqual(blank)
    expect(ctx.globalAlpha).toBe(1)
    expect(ctx.getTransform().isIdentity).toBe(true)
  }
})

test('the wake follows the raft and the landing splash settles', () => {
  const raft = (age: number, wake = 0) => {
    const ctx = surface(64)
    timberRaft(ctx, 32, 32, 150, wake, age)
    return ctx.canvas.toDataURL()
  }
  expect(raft(140)).not.toEqual(raft(Infinity))
  expect(raft(440)).toEqual(raft(Infinity))
  expect(raft(Infinity, 1)).not.toEqual(raft(Infinity, -1))
})
