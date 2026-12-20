import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import { defaults, visitFor } from '../src/app/save'
import { totalMoves, type Dir, type Level, type Settings } from '../src/contracts'
import { BITS, initial, roomExit, simulateMove, solve } from '../src/core'
import { presentation } from '../src/game/presentation'
import { levels } from '../src/levels'
import { chapterOf, chapters } from '../src/levels/chapters'
import { copy } from '../src/ui/text'

const localDebug = import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const { t, local } = copy('fr')
const still: Settings = {
  ...defaults(),
  lang: 'fr',
  mute: true,
  reduced: true,
  effects: false,
}
const moves: Record<Dir, [string, string]> = {
  left: ['←', 'Gauche'],
  up: ['↑', 'Haut'],
  right: ['→', 'Droite'],
  down: ['↓', 'Bas'],
}
const mechanics: [RegExp, string][] = [
  [/\*/, 'Neige'],
  [/!/, 'Barrière fragile'],
  [/X/, 'Caisse'],
  [/=/, 'Plaque'],
  [/\|/, 'Portillon'],
  [/E/, 'Sortie latérale'],
  [/o/, 'Tunnel'],
  [/[/%]/, 'Tronc incliné'],
  [/h/, 'Champignon'],
  [/w/, 'Toile'],
  [/f/, 'Renard'],
  [/K/, 'Portail déverrouillé'],
  [/F/, 'Radeau'],
  [/I/, 'Banquise'],
  [/z/, 'Marée'],
  [/q/, 'Bassins'],
  [/[1-4]/, 'Sens unique'],
  [/L/, 'Feu au vert'],
  [/d/, 'Déviation'],
  [/T/, 'Jumeaux'],
]

function note(level: Level) {
  if (level.room) {
    const task = {
      bakery: 'Attraper le croissant',
      cafe: 'Trouver la tasse',
      grandma: 'Rejoindre mamie',
      library: 'Rendre le livre',
      school: 'Trouver la classe',
    }[level.room]
    const door = roomExit(level)
    if (!door) return task
    return task + (door === 'E' ? ', puis sortir par la porte latérale E.' : ', puis revenir à l’entrée.')
  }
  const map = level.rows.join('')
  const labels = mechanics.filter(([pattern]) => pattern.test(map)).map(([, label]) => label)
  if (map.includes('a')) labels.push(map.includes('b') ? 'Double circuit' : 'Interrupteur')
  if (level.interiors) {
    const stops = Object.values(level.interiors).map((room) =>
      room.room === 'school' ? 'Déposer le cartable au casier' : local(room.title),
    )
    labels.push(stops.join(level.ordered ? ' → ' : ' et '))
    if (stops.length > 1 && !level.ordered) labels.push('Ordre libre')
  } else if (map.includes('c'))
    labels.push(
      level.id === 30
        ? 'Cartable à la maison'
        : level.id === 114
          ? 'Clé'
          : level.id === 146
            ? 'Écluse'
            : 'Courses',
    )
  return labels.join(' · ') || 'Glissade et obstacles fixes'
}

function find<T extends HTMLElement = HTMLElement>(selector: string, parent: ParentNode = document) {
  return parent.querySelector<T>(selector)!
}

const template = find<HTMLTemplateElement>('#panel')
const boards = find('#boards')
const field = find<HTMLInputElement>('#level')
const jump = find<HTMLSelectElement>('#jump')
const prev = find<HTMLButtonElement>('#prev')
const next = find<HTMLButtonElement>('#next')

function panel(level: Level, label: string) {
  const card = template.content.firstElementChild!.cloneNode(true) as HTMLElement
  const heading = level.room ? local(level.title) : t(level.biome!)
  card.className = level.room ? 'inside' : level.biome!
  find('.eyebrow', card).textContent = label
  find('h2', card).textContent = heading
  find('.size', card).textContent = `${level.rows[0].length} × ${level.rows.length}`
  find('.note', card).textContent = note(level)
  if (localDebug) {
    const play = document.createElement('a')
    play.className = 'play'
    const key = level.sluice ? 'sluice-' + level.id : level.tidalBank ? 'tide-' + level.id : level.key!
    play.href = `./?debug=${level.id}&board=${encodeURIComponent(key)}`
    play.textContent = level.sluice
      ? 'Jouer l’écluse'
      : level.tidalBank
        ? 'Jouer la marée'
        : level.ferry
          ? 'Jouer la traversée'
          : level.room
            ? 'Jouer dans ce bâtiment'
            : 'Jouer cette étape'
    find('.replay', card).prepend(play)
  }
  const canvas = find<HTMLCanvasElement>('canvas', card)
  canvas.setAttribute('aria-label', `Grille de jeu · ${heading}`)
  const ctx = canvas.getContext('2d')!
  const display = presentation(
    ctx,
    () => {},
    (size) => {
      canvas.width = canvas.height = size
      ctx.imageSmoothingEnabled = false
    },
  )

  // Cache each stopping point, including switches, moving props and both skaters.
  const route = solve(level) ?? []
  const states = [initial(level)]
  const path = find('.path', card)
  const arrows = route.map((dir, index) => {
    states.push(simulateMove(level, states[index], dir).state)
    const arrow = document.createElement('span')
    arrow.textContent = moves[dir][0]
    path.append(arrow)
    return arrow
  })
  const visits = states.map((state, i) => (i ? visitFor(level, states[i - 1], state) : undefined))
  const door = roomExit(level)
  const mission = door ? states.findIndex((s) => s.bits & BITS.visit) : -1
  const exit = door === 'E' ? 'Porte E' : 'Retour'
  if (mission > 0 && mission < route.length) {
    const outward = document.createElement('strong')
    outward.textContent = `Aller · ${mission}`
    const returnTrip = document.createElement('strong')
    returnTrip.textContent = `${exit} · ${route.length - mission}`
    arrows[0].before(outward)
    arrows[mission].before(returnTrip)
  }
  const slider = find<HTMLInputElement>('input', card)
  const back = find<HTMLButtonElement>('.back', card)
  const forward = find<HTMLButtonElement>('.forward', card)
  slider.setAttribute('aria-label', `Solution · ${heading}`)
  slider.max = String(route.length)
  function seek(index: number) {
    display.show(level, states[index], still)
    slider.value = String(index)
    back.disabled = index === 0
    forward.disabled = index === route.length
    let step = index === 0 ? 'Départ' : visits[index] ? 'Visite' : 'Glissade'
    if (mission > 0) step = index < mission ? 'Aller' : index === mission ? 'Mission ✓' : exit
    find('.step', card).textContent = `${step} · ${index} / ${route.length}`
    const dir = route[index]
    find('.direction', card).textContent = dir
      ? `Puis ${moves[dir][0]} ${moves[dir][1]}`
      : states[index].won
        ? 'Arrivée !'
        : 'Aucune solution'
    arrows.forEach((arrow, i) => {
      arrow.className = i < index ? 'done' : i === index ? 'next' : ''
    })
  }
  back.onclick = () => seek(slider.valueAsNumber - 1)
  forward.onclick = () => seek(slider.valueAsNumber + 1)
  slider.oninput = () => seek(slider.valueAsNumber)
  seek(0)
  boards.append(card)
  visits.forEach((room, i) => {
    if (room) panel(room, `Visite · glissade ${i} de l’étape ${level.stage}`)
  })
}

function show(id: number) {
  const first = levels[id - 1] ?? levels[0]
  const part = chapterOf(first.id)
  const title = local(first.title)
  document.title = `${first.id} · ${title} — Atlas des niveaux`
  find('h1').textContent = title
  find('#chapter').textContent =
    `Acte ${part.act} · Chapitre ${part.number} · Niveau ${first.id} / ${levels.length}`
  field.value = jump.value = String(first.id)
  prev.disabled = first.id === 1
  next.disabled = first.id === levels.length
  const url = new URL(location.href)
  url.searchParams.set('level', field.value)
  history.replaceState(null, '', url)

  boards.replaceChildren()
  const legs: Level[] = []
  for (let leg: Level | undefined = first; leg; leg = leg.next) legs.push(leg)
  const visits = legs.reduce((sum, leg) => sum + Object.keys(leg.interiors ?? {}).length, 0)
  for (const leg of legs) {
    const destination = leg.alternate ? 'Deux bus au choix' : leg.next ? 'Vers le bus' : 'Vers l’école'
    const line = first.alternate && leg === first.next ? 'Ligne A · ' : ''
    panel(leg, `Étape ${leg.stage} · ${line}${destination}`)
  }
  if (first.alternate) panel(first.alternate, 'Étape 2 · Ligne B · Vers l’école')
  boards.dataset.count = String(boards.childElementCount)
  const total = [legs.length === 1 ? '1 étape' : `${legs.length} étapes`]
  if (visits) total.push(`${visits} visite${visits > 1 ? 's' : ''}`)
  if (first.alternate) total.push('2 lignes au choix')
  total.push(`${totalMoves(first)} glissades minimum`)
  find('#total').textContent = total.join(' · ')
}

for (const chapter of chapters) {
  const group = document.createElement('optgroup')
  group.label = `${chapter.number} · ${t(chapter.title)}`
  for (const level of levels.slice(chapter.start - 1, chapter.end)) {
    group.append(new Option(`${level.id} · ${local(level.title)}`, String(level.id)))
  }
  jump.append(group)
}
field.max = String(levels.length)
field.onchange = () => {
  if (field.validity.valid) show(field.valueAsNumber)
}
find('form').onsubmit = (event) => {
  event.preventDefault()
  show(field.valueAsNumber)
}
prev.onclick = () => show(Number(jump.value) - 1)
next.onclick = () => show(Number(jump.value) + 1)
jump.onchange = () => show(Number(jump.value))
show(Number(new URLSearchParams(location.search).get('level')))
