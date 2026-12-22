import { basinDepth, BITS, pickupBit, requiredItems, roomExit } from '../core'
import type { Model, Room } from '../contracts'
import { surface } from '../art/pixels'
import { locker, insideGoal, mission, roomDoor } from '../art/interiors'
import { portrait } from '../art/mika'
import { schoolhouse } from '../art/tiles'
import { icon } from './art'
import { copy, type Key } from './text'

type SymbolName = Room | 'mika' | 'miko' | 'destination' | 'locker' | 'E' | 'S' | 114 | 146
const symbols = new Map<SymbolName, string>()
export function image(name: SymbolName) {
  let src = symbols.get(name)
  if (!src) {
    const head = name === 'mika' || name === 'miko'
    const ctx = surface(head ? 22 : 28)
    if (head) portrait(ctx, 11, 10, name === 'miko')
    else if (name === 'destination') schoolhouse(ctx, 14, 15)
    else if (name === 'locker') locker(ctx, 14, 14, false)
    else if (typeof name === 'number') mission(ctx, 14, 14, name)
    else if (name === 'S' || name === 'E') roomDoor(ctx, 14, 14, true, name === 'E')
    else insideGoal(ctx, 14, 14, name)
    src = ctx.canvas.toDataURL()
    symbols.set(name, src)
  }
  return '<img alt="" src="' + src + '">'
}
export const check = '<i class="route-check">' + icon('check') + '</i>'
function badge(name: SymbolName, label: string, done: boolean, later = false) {
  return `<span data-task="${name}" role="img" aria-label="${label}${done ? ' ✓' : ''}" class="errand${later ? ' later' : ''}">${image(name)}${done ? check : ''}</span>`
}

const roomNames: Record<Room, Key> = {
  home: 'schoolbag',
  bakery: 'croissant',
  cafe: 'coffee',
  grandma: 'grandma',
  school: 'classroom',
  library: 'book',
}

export function objectives(m: Pick<Model, 'level' | 'state' | 'settings' | 'outside'>) {
  const { level, state, outside } = m
  const { t, local } = copy(m.settings.lang)
  const tasks: string[] = []
  let label = ''
  // The street records a visit on entry. Check its icon only once the item
  // is collected inside. Retain previous visits even when the order is free.
  const street = outside?.level ?? level
  const progress = outside?.state ?? state
  const items = requiredItems(street)
  if (level.room === 'school' || (level.room && !outside)) {
    label = t(roomNames[level.room])
    tasks.push(badge(level.room, label, !!(state.bits & BITS.visit) || state.won))
  } else {
    for (const item of 'ckm') {
      const bit = pickupBit(item)
      if (!(items & bit)) continue
      const destination = street.interiors?.[item]
      const room = destination?.room
      const visiting = room && room === level.room
      const done = visiting ? !!(state.bits & BITS.visit) : !!(progress.bits & bit)
      const name = room === 'school' ? 'locker' : (room ?? (street.id === 114 ? 114 : 146))
      const text = visiting
        ? t(roomNames[room])
        : room === 'home'
          ? t('mikaHome')
          : room === 'school'
            ? t('locker')
            : destination
              ? local(destination.title)
              : t(name === 114 ? 'key' : 'lockControl')
      tasks.push(badge(name, text, done, street.ordered && !!label && !done))
      if (!done && (!label || visiting)) label = text
    }
    if (!level.room && !street.ordered && tasks.length > 1 && !(progress.bits & items)) label = t('anyOrder')
  }
  if (level.room && state.bits & BITS.visit) {
    const door = roomExit(level)
    if (door) {
      label = t(door === 'E' ? 'sideExit' : 'entrance')
      if (tasks.length === 1) tasks.push(icon('right'), badge(door, label, false))
    }
  }
  if (level.id === 114 && level.biome === 'forest') {
    label = t('gateOpen')
    tasks.push(badge(114, label, true))
  }
  if (level.sluice) {
    const right = basinDepth(state.bits) === 1
    label = t(right ? 'rightBank' : 'leftBank')
    tasks.push(badge(146, label, true), icon(right ? 'right' : 'left'))
  }
  const friends = street.mechanics?.duo && progress.twin !== undefined && level.room !== 'school'
  let path = tasks.join(street.ordered ? icon('right') : '')
  if (friends) {
    const mika = street.rows[progress.y][progress.x] === 'G'
    const miko = progress.twin! < 0
    path +=
      badge('mika', 'Mika', mika) +
      badge('miko', 'Miko', miko) +
      icon('right') +
      image('destination') +
      `<span class="visually-hidden">${t('school')}</span>${Number(mika) + Number(miko)}/2`
  }
  if (!path) return ''
  return `<div class="errands${friends ? ' friends' : ''}" role="status">${path}${label ? `<span class="visually-hidden goal-name">${label}</span>` : ''}</div>`
}
