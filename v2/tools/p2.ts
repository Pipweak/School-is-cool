import type { Mechanic } from '../src/contracts'
import { levels, stages } from '../src/levels'
import { approaches } from './preview'

const names = {
  snowman: 'Bonhomme',
  lift: 'Monte-charge',
  log: 'Rondin',
  web: 'Toile',
  ice: 'Banquise',
  fox: 'Renard',
  duo: 'Miko',
  bollards: 'Bornes',
}
const directions = { left: 'gauche', right: 'droite', up: 'haut', down: 'bas' }
const arrow = { left: '←', right: '→', up: '↑', down: '↓' }
const pieces = Object.keys(names) as Mechanic[]
const table = document.querySelector('table')!
const body = table.tBodies[0]
const num = document.querySelector<HTMLInputElement>('#num')!
const filter = document.querySelector<HTMLSelectElement>('#piece')!
const drift = document.querySelector<HTMLSelectElement>('#drift')!
const params = new URLSearchParams(location.search)
for (const piece of pieces) {
  filter.add(new Option(names[piece], piece))
  const heading = document.createElement('th')
  heading.scope = 'col'
  heading.textContent = names[piece]
  table.tHead!.rows[0].append(heading)
}
for (const [value, label] of Object.entries(directions)) drift.add(new Option('Dérive · ' + label, value))
filter.value = params.get('piece') ?? ''
drift.value = params.get('drift') ?? ''
num.value = params.get('level') ?? ''
const rows = levels.flatMap((day) => {
  const boards = [...stages(day)].filter((board) => board.mechanics)
  if (!boards.length) return []
  const row = body.insertRow()
  const th = document.createElement('th')
  th.scope = 'row'
  th.innerHTML = `<a target="_blank" rel="noopener" href="./?debug=${day.id}">${day.id}</a>`
  row.append(th)
  const cells = pieces.map((piece) => {
    const cell = row.insertCell()
    const board = boards.find((b) => b.mechanics?.[piece])
    if (!board) {
      cell.textContent = '·'
      return { cell, piece }
    }
    const options = approaches(board, piece)
    for (const [i, { dir, follow, shortExit, slide }] of options.entries()) {
      const keys = follow ? [dir, follow] : [dir]
      const link = document.createElement('a')
      link.href = `./?debug=${day.id}&start=trial&piece=${piece}`
      if (i) link.href += '&activation=' + (i + 1)
      link.target = '_blank'
      link.rel = 'noopener'
      const note =
        piece === 'bollards'
          ? 'Coup ' + slide
          : piece === 'ice'
            ? 'Dérive · ' + directions[board.drift!]
            : shortExit
              ? 'Sortie · 1 case'
              : 'Étape ' + board.stage
      link.title = [
        names[piece],
        'Niveau ' + day.id,
        'Étape ' + board.stage,
        'Coup ' + slide,
        keys.map((d) => directions[d]).join(' puis '),
      ].join(' · ')
      link.setAttribute('aria-label', link.title)
      link.innerHTML = `<b>${keys.map((d) => arrow[d]).join(' ')}</b><small>${note}</small>`
      cell.append(link)
    }
    return { cell, piece, board }
  })
  return [{ row, id: String(day.id), cells }]
})
function update() {
  let days = 0,
    links = 0
  const selected = drift.value ? 'ice' : filter.value
  if (drift.value) filter.value = 'ice'
  pieces.forEach((p, i) => (table.tHead!.rows[0].cells[i + 1].hidden = !!selected && p !== selected))
  for (const { row, id, cells } of rows) {
    let matches = 0
    for (const { cell, piece, board } of cells) {
      cell.hidden = !!selected && piece !== selected
      if (
        !board ||
        cell.hidden ||
        !id.startsWith(num.value.trim()) ||
        (drift.value && board.drift !== drift.value)
      )
        continue
      matches += cell.childElementCount
    }
    row.hidden = !matches
    if (matches) days++
    links += matches
  }
  document.querySelector('output')!.textContent =
    days + (days === 1 ? ' niveau' : ' niveaux') + ' · ' + links + (links === 1 ? ' essai' : ' essais')
  document.querySelector('section')!.scrollTop = 0
  const query = new URLSearchParams()
  if (filter.value) query.set('piece', filter.value)
  if (drift.value) query.set('drift', drift.value)
  if (num.value) query.set('level', num.value)
  history.replaceState(null, '', location.pathname + (query.size ? '?' + query : ''))
}
num.oninput = drift.onchange = update
filter.onchange = () => {
  drift.value = ''
  update()
}
update()
