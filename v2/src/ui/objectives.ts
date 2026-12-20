import { basinDepth, BITS, pickupBit, requiredItems, roomExit } from '../core'
import type { Level, Model, Room } from '../contracts'
import { surface } from '../art/pixels'
import { locker, insideGoal, mission, roomDoor } from '../art/interiors'
import { bus } from '../art/transit'
import { icon } from './art'
import { copy, type Key } from './text'

const sprites = new Map<string, string>()
function badge(name: Room | 'bus' | 'S' | 'E' | 'locker' | number, label: string, done: boolean) {
  const k = String(name)
  if (!sprites.has(k)) {
    const ctx = surface(28)
    if (typeof name === 'number') mission(ctx, 14, 14, name)
    else if (name === 'locker') locker(ctx, 14, 14, false)
    else if (name === 'bus') bus(ctx, 14, 14)
    else if (name === 'S' || name === 'E') roomDoor(ctx, 14, 14, true, name === 'E')
    else insideGoal(ctx, 14, 14, name)
    sprites.set(k, ctx.canvas.toDataURL())
  }
  return `<span class="token${done ? ' collected' : ''}" title="${label}" aria-label="${label}${done ? ' ✓' : ''}" role="img"><img src="${sprites.get(k)}" alt="">${done ? icon('check') : ''}</span>`
}

export function objectives(
  m: Pick<Model, 'level' | 'state' | 'journey' | 'settings' | 'transferring'> & { busy?: boolean },
) {
  const { level, state, journey } = m
  const { t, local } = copy(m.settings.lang)
  const items = requiredItems(level)
  const places: Level[] = []
  for (let stop: Level | undefined = journey; stop; stop = stop.next) places.push(stop)
  const stage = level.stage ?? 1
  const route =
    places.length > 1
      ? `<span class="leg" aria-label="${t('leg')} ${stage}/${places.length}">${stage}/${places.length}</span>`
      : ''
  const roomNames: Record<Room, Key> = {
    home: 'schoolbag',
    bakery: 'croissant',
    cafe: 'coffee',
    grandma: 'grandma',
    school: 'classroom',
    library: 'book',
  }
  const destination = level.next ? (level.alternate ? t('twoBuses') : t(level.next.biome!)) : t('school')
  const destinationIcon = level.next ? 'bus' : 'home'
  const active = level.room
  const objectives: string[] = []
  let label = ''
  if (active) {
    label = t(roomNames[active])
    const done = !!(state.bits & BITS.visit)
    objectives.push(badge(active, label, done))
    if (done) label = ''
    const door = roomExit(level)
    if (done && door) {
      label = t(door === 'E' ? 'sideExit' : 'entrance')
      objectives.push('→', badge(door, label, false))
    }
  } else {
    const goals: Room[] = ['cafe', 'bakery', 'grandma']
    for (const [i, item] of [...'ckm'].entries()) {
      const bit = pickupBit(item)
      if (!(items & bit)) continue
      const special = level.id === 114 ? 'key' : level.id === 146 ? 'lockControl' : null
      const interior = level.interiors?.[item]
      const bag = interior?.room === 'school'
      const text =
        interior?.room === 'home'
          ? t('mikaHome')
          : bag
            ? t('locker')
            : interior
              ? local(interior.title)
              : t(special ?? roomNames[goals[i]])
      const done = !!(state.bits & bit)
      objectives.push(badge(bag ? 'locker' : special ? level.id : (interior?.room ?? goals[i]), text, done))
      if (!label && !done) label = text
    }
    if (level.interiors && !level.ordered && objectives.length > 1 && !(state.bits & items))
      label = t('anyOrder')
  }
  if (level.id === 114 && level.biome === 'forest') {
    label = t('gateOpen')
    objectives.push(badge(114, label, true))
  }
  if (level.sluice) {
    const depth = basinDepth(state.bits)
    label = t(depth === 1 ? 'rightBank' : 'leftBank')
    objectives.push(badge(146, label, true))
  }
  if (state.twin !== undefined) {
    const arrived = Number(state.twin < 0) + Number(level.rows[state.y][state.x] === 'G')
    objectives.push(
      `<span class="twins">${t(level.trial === 'duo' ? 'friends' : 'twins')} ${arrived}/2</span>`,
    )
  }
  const tile = level.rows[state.y][state.x]
  const outsideDoor = level.stopAtDoor && (tile === 'E' || !!(state.bits & pickupBit(tile)))
  if (m.transferring) return route + ' ' + t(level.room ? 'indoors' : outsideDoor ? 'backOutside' : 'ride')
  if (outsideDoor && !m.busy && !label) label = t('nextGlide')
  if (!route && !objectives.length) return ''
  const target = level.room ? '' : icon(destinationIcon) + ' ' + destination
  const path = objectives.join(level.ordered ? ' → ' : '')
  const progress = places
    .map((stop, i) => {
      const current = i + 1 === stage
      const place =
        journey.alternate && stage === 1 && i === 1 ? '?' : t((current ? level.biome : stop.biome)!)
      const destination = places[i + 1]?.biome
      return `<span class="waypoint ${current ? 'here' : i + 1 < stage ? 'past' : ''}">${destination ? badge('bus', t('bus'), i + 1 < stage) : icon('home')}${place}${i + 1 < stage ? ' ✓' : ''}</span>`
    })
    .join('')
  const rail = places.length > 1 ? `<span class="waypoints" aria-hidden="true">${progress}</span>` : ''
  return (
    route +
    path +
    (label ? `<span class="goal-name">${label}</span>` : '') +
    (label && target ? ' → ' : '') +
    target +
    rail
  )
}
