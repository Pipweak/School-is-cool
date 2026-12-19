'use strict'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const { names, biomes, groups, base, weights, dates, rooms, rating } = studio
const colors = ['#295fc0', '#00836d', '#187b9d', '#935299']
const titles = {
  curve: 'Progression des niveaux',
  matrix: 'Interactions par biome',
  calendar: 'Calendrier des découvertes',
  settings: 'Réglages du modèle',
}
const labels = { live: 'Archive', A: 'Scénario A', B: 'Scénario B' }
const storage = 'sic-studio-1'
const limits = {
  carry: [0, 100],
  drop: [5, 30],
  dip: [0, 20],
  peak: [0, 100],
  rise: [10, 70],
  gap: [5, 40],
  tempo: [5, 30],
  training: [1, 8],
  density: [-30, 30],
  visits: [0, 150],
  bias: [-15, 15],
}
const between = (n, min, max) => Number.isInteger(n) && min <= n && n <= max
function validate(c) {
  if (
    !c ||
    !Object.keys(limits).every((k) => between(c[k], ...limits[k])) ||
    !Array.isArray(c.weights) ||
    c.weights.length !== 5 ||
    !c.weights.every((v) => between(v, 1, 60))
  )
    throw Error()
  const clean = base()
  for (const k in limits) clean[k] = c[k]
  clean.weights = c.weights
  for (const k in dates) {
    if (!between(c.dates[k], 1, 180)) throw Error()
    clean.dates[k] = c.dates[k]
  }
  if (clean.dates.start !== 1) throw Error()
  for (const k in rooms) {
    if (!between(c.places[k], 0, 3)) throw Error()
    clean.places[k] = c.places[k]
  }
  for (const [k, v] of Object.entries(c.overrides)) {
    if (
      !/^\d{1,3}-[0-3]$/.test(k) ||
      !between(v.target, 1, 100) ||
      !Array.isArray(v.tags) ||
      !v.tags.every((t) => [...groups[+k.at(-1)], 'snow'].includes(t))
    )
      throw Error()
    clean.overrides[k] = { tags: [...new Set(v.tags)], target: v.target }
  }
  return clean
}
function parse(s, local = false) {
  const data = JSON.parse(s)
  const A = validate(data.A),
    B = validate(data.B)
  // Upgrade the old local preset once. Explicit JSON imports stay faithful to their file.
  if (local && !data.version) {
    const d = B.dates
    for (const [arrival, rule] of studio.arrivals) {
      const day = dates[arrival]
      if (d[arrival] === day && d[rule] === day + 1) d[rule] = day
    }
  }
  return { A, B }
}
let configs = { A: base(), B: studio.variant() },
  page = 'curve',
  mode = 'B',
  n = 46
let rows,
  other,
  config,
  comparison,
  plot,
  steps = {},
  selection = {},
  persist = true
try {
  const saved = localStorage.getItem(storage)
  if (saved) configs = parse(saved, true)
} catch {
  persist = false
}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify({ version: 2, ...configs }))
    persist = true
  } catch {
    persist = false
  }
}
const chip = (msg, cl = 'chip') => `<span class="${cl}">${msg}</span>`
const fmt = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
const avg = (a) => fmt(a.reduce((sum, v) => sum + v, 0) / a.length)
const options = (names, selected) =>
  names.map((t, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${t}</option>`).join('')
const toggle = (selector, test) =>
  all(selector).forEach((b) => {
    b.classList.toggle('on', test(b))
    b.setAttribute('aria-pressed', test(b))
  })
$('#filter').innerHTML += biomes.map((b) => `<option value="${b}">${names[b]}</option>`).join('')
function change(newPage = page, newMode = mode) {
  if (page !== newPage) window.scrollTo(0, 0)
  page = newPage
  mode = newMode
  $('#files').hidden = true
  if (mode === 'live' && page === 'settings') mode = 'A'
  render()
}
function render() {
  const live = mode === 'live'
  comparison = mode === 'B' ? 'A' : mode === 'A' ? 'B' : 'A'
  config = configs[live ? 'A' : mode]
  rows = studio.diagnose(live ? studio.actual(reference, config) : studio.plan(config), config)
  other = studio.diagnose(studio.plan(configs[comparison]), configs[comparison])
  n = Math.min(n, rows.length)
  toggle('[data-mode]', (b) => b.dataset.mode === mode)
  toggle('[data-page]', (b) => b.dataset.page === page)
  for (const id in titles) $('#' + id).hidden = id !== page
  $('#heading').textContent = titles[page]
  $('#note').textContent =
    page === 'matrix'
      ? 'Hypothèses de conception pour les 4 biomes. Les associations restent à tester sur des grilles.'
      : live
        ? 'Archive de 150 niveaux · Référence 85c8148. Glissades mesurées par le solveur, indices estimés avec les poids A.'
        : '180 journées simulées · Les réglages modifient la projection. L’atlas local montre les tracés du jeu.'
  $('#status').textContent = persist
    ? 'Données locales · Export JSON conseillé pour conserver tes variantes.'
    : 'Stockage indisponible ou invalide · Exporte tes scénarios avant de fermer.'
  if (page === 'curve') overview()
  if (page === 'calendar') calendar()
  if (page === 'matrix') matrix()
  if (page === 'settings') settings()
}
function overview() {
  const legs = rows.flatMap((r) => r.legs),
    live = mode === 'live'
  const cards = [
    [
      'Grilles principales',
      legs.length,
      live ? 'dont 148 dans l’acte II' : legs.filter((l) => l.room).length + ' intérieurs en plus',
    ],
    ['Défi moyen', avg(rows.map((r) => r.difficulty)), live ? 'indice estimé sur 100' : 'cible sur 100'],
    [
      live ? 'Glissades optimales' : 'Glissades visées',
      rows.reduce((s, r) => s + r.moves, 0).toLocaleString('fr-FR'),
      'hors intérieurs',
    ],
    ['Niveaux signalés', rows.filter((r) => r.warnings.length).length, 'rythme et cohérence'],
  ]
  $('#stats').innerHTML = cards
    .map(
      ([title, count, sub], i) =>
        `<div class="stat" style="--tone:${[...colors.slice(0, 3), '#cc6125'][i]}"><div class="kicker">${title}</div><b>${count}</b><small>${sub}</small></div>`,
    )
    .join('')
  const alerts = rows.filter((r) => r.warnings.length)
  $('#alert').disabled = !alerts.length
  $('#diagnostic').textContent = 'Niveaux signalés · ' + alerts.length
  $('#warnings').innerHTML = alerts
    .map(
      (r) =>
        `<div><button data-go="${r.id}">N° ${r.id}</button> ${r.warnings.map((m) => chip(m, 'warn')).join('')}</div>`,
    )
    .join('')
  $('#cursor').max = $('#level').max = rows.length
  focusLevel()
}
function metric(r, m, b) {
  if (!r) return null
  const legs = r.legs.filter((l) => !b || l.biome === b)
  if (!legs.length) return null
  if (m === 'boards') return legs.length
  if (!b) return r[m]
  if (m === 'moves') return legs.reduce((s, l) => s + l.moves, 0)
  return Math.round(legs.reduce((s, l) => s + l[m], 0) / legs.length)
}
function chart() {
  const m = $('#metric').value,
    b = $('#filter').value
  const comparing = $('#compare').checked && !(mode === 'live' && m === 'richness')
  const small = innerWidth < 700,
    w = Math.max(250, $('#graph').clientWidth),
    h = small ? 208 : 248
  const L = 30,
    R = w - 12,
    T = 25,
    H = h - 52,
    N = comparing ? 180 : rows.length
  const series = (rs) => rs.map((r) => metric(r, m, b))
  const a = series(rows),
    z = comparing ? series(other) : []
  const cap =
    m === 'boards' ? 4 : m === 'moves' ? Math.max(30, Math.ceil(Math.max(...a, ...z) / 10) * 10) : 100
  const x = (i) => L + ((i - 1) * (R - L)) / (N - 1),
    y = (v) => T + H - (v * H) / cap
  plot = { L, R, N, a, z }
  const tag = (tx, ty, str, anchor = 'middle', color = '#526882') =>
    `<text x="${tx}" y="${ty}" fill="${color}" font-size="11" text-anchor="${anchor}">${str}</text>`
  let svg = ''
  const zones =
    mode === 'live'
      ? [1, 17, 35, 55, 77, 93, 111, 131].map((t, i) => [t, 'Ch. ' + (i + 1)])
      : [
          [1, 'Village'],
          [config.dates.two, 'Forêt'],
          [config.dates.river, 'Rivière'],
          [config.dates.city, 'Ville'],
          [166, 'Finale'],
        ].sort((a, b) => a[0] - b[0])
  const starts = zones.map((z) => z[0])
  starts.forEach((t, i) => {
    const end = x(starts[i + 1] || rows.length)
    svg += `<rect fill="${i % 2 ? '#f1f6fb' : '#fafcfe'}" x="${x(t)}" y="${T}" width="${end - x(t)}" height="${H}"/>`
    if (!small && end - x(t) > 42) svg += tag((end + x(t)) / 2, 14, zones[i][1])
  })
  const ticks = m === 'boards' ? 4 : 5
  for (let i = 0; i <= ticks; i++) {
    const v = (cap * i) / ticks
    svg +=
      `<path d="M${L} ${y(v)}H${R}" stroke="#dce6f0" stroke-dasharray="3 3"/>` +
      tag(L - 6, y(v) + 4, v, 'end')
  }
  for (let i = 0; i <= (small ? 4 : 9); i++) {
    const v = Math.max(1, Math.round((i * N) / (small ? 4 : 9)))
    svg += tag(x(v), h - 5, v)
  }
  function line(arr, color, dash) {
    let path = '',
      dots = ''
    arr.forEach((v, i) => {
      if (v === null) return
      path += (arr[i - 1] == null ? 'M' : 'L') + x(i + 1) + ' ' + y(v)
      if (b || (arr[i - 1] == null && arr[i + 1] == null))
        dots += `<circle cx="${x(i + 1)}" cy="${y(v)}" r="2.1" fill="${color}"/>`
    })
    return (
      `<path d="${path}" fill="none" stroke="${color}" stroke-width="${small ? 1.6 : 2.3}" stroke-linejoin="round" ${dash ? 'stroke-dasharray="5 3"' : ''}/>` +
      dots
    )
  }
  svg += line(z, '#bf602a', true) + line(a, '#245fc3', false)
  svg += `<path d="M${x(n)} ${T - 3}V${T + H}" stroke="#213853" stroke-width="1.5"/>`
  for (const [arr, color] of [
    [z, '#bf602a'],
    [a, '#245fc3'],
  ])
    if (arr[n - 1] != null)
      svg += `<circle cx="${x(n)}" cy="${y(arr[n - 1])}" r="5" stroke="white" stroke-width="2" fill="${color}"/>`
  $('#graph').innerHTML =
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Évolution par niveau. Valeurs disponibles avec le curseur.">${svg}</svg>`
  const legend = (label, v, col, dash) =>
    `<span><i style="color:${col};border-top-style:${dash ? 'dashed' : 'solid'}"></i>${label} · <b>${v ?? 'absent'}</b></span>`
  $('#legend').innerHTML =
    `<b>N° ${n}</b>` +
    legend(labels[mode], a[n - 1], '#245fc3') +
    (comparing ? legend(labels[comparison], z[n - 1], '#bf602a', 1) : '') +
    (m === 'richness'
      ? `<small>${mode === 'live' ? 'Indices de la solution · non comparables au potentiel simulé' : 'Potentiel théorique des associations'}</small>`
      : '') +
    (b ? '<small>Un vide indique un biome absent.</small>' : '')
  $('#compare').disabled = mode === 'live' && m === 'richness'
}
function focusLevel() {
  $('#tip').hidden = true
  const r = rows[n - 1],
    prev = rows[n - 2],
    live = mode === 'live'
  const cf = other[n - 1]
  $('#prev').disabled = n === 1
  $('#next').disabled = n === rows.length
  $('#cursor').value = $('#level').value = n
  $('#alert').textContent = 'Alerte suivante'
  chart()
  const description = r.lesson
    ? 'Une seule leçon en ' +
      names[r.lesson].toLowerCase() +
      ' · La baisse de découverte s’applique uniquement à la nouvelle grille.'
    : r.events.includes('choice')
      ? 'Deux destinations · la projection suit le bus vers la forêt. L’atlas montre les deux branches.'
      : r.events.some((k) => ['key', 'remote'].includes(k))
        ? 'Dépendance entre grilles · optimum du trajet à vérifier.'
        : r.events.includes('exit')
          ? 'La porte latérale de la boulangerie donne sur une autre rue du village.'
          : ''
  $('#detail').innerHTML =
    `<div class="line"><h2>${r.title}</h2><div>${chip((live ? 'Défi ' : 'Cible ') + r.difficulty + '/100')}${chip((live ? 'Richesse ' : 'Potentiel ') + r.richness + '/100')}${chip(r.moves + ' glissades')}</div></div>
 <p>${prev ? 'N° ' + (n - 1) + ' → ' + n + ' · Défi ' + prev.difficulty + ' → ' + r.difficulty + ' · Glissades par grille ' + prev.legs.map((l) => l.moves).join(' + ') + ' → ' + r.legs.map((l) => l.moves).join(' + ') : 'Début de campagne'}${live ? ' · Ancien indice ' + r.legacy : ''}</p>
 <p><b>${labels[comparison]}</b> · cible ${cf.difficulty}/100 · ${cf.legs.map((l) => names[l.biome] + ' (' + l.difficulty + ')').join(' → ')} · ${cf.moves} glissades visées</p>
 ${description ? '<p>' + description + '</p>' : ''}
 <div style="margin-bottom:10px">${r.warnings.map((t) => chip(t, 'warn')).join('')}</div>
 <div class="grid">${r.legs
   .map((l, i) => {
     const idx = biomes.indexOf(l.biome)
     return `<article class="leg" style="--tone:${colors[idx]}"><div class="line"><h3>${i + 1}. ${names[l.biome]}</h3><span class="tag">${live ? (i === 0 && r.legs.length > 1 ? 'Bus' : 'École') : l.room ? 'Visite · ' + names[l.room] : 'Grille prévue'}</span></div>
  <p>Défi <b>${l.difficulty}</b> · ${live ? 'Richesse' : 'Potentiel'} <b>${l.richness}</b> · <b>${l.moves}</b> glissades ${live ? '' : 'visées'}</p>
  ${live ? inspect(l, i) : design(l, idx)}</article>`
   })
   .join('')}</div>` +
    (live
      ? ''
      : `<small>Plan indicatif. Les modifications manuelles sont liées au niveau et au biome. <a href="http://127.0.0.1:4173/atlas.html?level=${r.id}" target="_blank" rel="noopener">Voir le niveau ${r.id} dans l’atlas local</a> (npm start).</small>`)
}
const symbols = {
  '#': '■',
  '*': '❄',
  S: 'S',
  G: 'É',
  '<': '←',
  '>': '→',
  '^': '↑',
  v: '↓',
  '~': '≈',
  o: '◉',
  a: 'a',
  A: 'A',
  b: 'b',
  B: 'B',
  p: 'p',
  P: 'P',
  r: 'r',
  R: 'R',
  c: '☕',
  k: '🥐',
  m: 'M',
  t: '●',
  u: '●',
  C: '🚗',
  1: '↑',
  2: '→',
  3: '↓',
  4: '←',
  '.': '',
}
const dirs = { l: '←', r: '→', u: '↑', d: '↓' }
function inspect(l, i) {
  const k = n + '-' + i,
    t = steps[k] || 0,
    [x, y, bits] = l.stops[t],
    size = l.rows.length
  const used = l.track
    .slice(0, t)
    .flat()
    .map(([a, b]) => a + size * b)
  const cells = l.rows
    .join('')
    .split('')
    .map((c, pos) => {
      const a = pos % size,
        b = Math.floor(pos / size),
        me = a === x && b === y
      const e = l.effects.findIndex(([u, v]) => u === a && v === b)
      const open =
        bits & ({ A: 1, B: 2, P: 4, c: 16, k: 32, m: 64 }[c] || 0) || c === (bits & 128 ? 'u' : 't')
      const style = [
        me ? 'mika' : '',
        used.includes(pos) ? 'used' : '',
        selection[k] === e ? 'selected' : '',
        c === '#' ? 'block' : '',
        c === 'G' ? 'goal' : '',
        open ? 'open' : '',
      ].join(' ')
      const s = me
        ? '●'
        : c === 'G' && rows[n - 1].legs.length === 2 && !i
          ? '🚌'
          : c === 'R'
            ? bits & 8
              ? '│'
              : '─'
            : c === 'C' && bits & 128
              ? ''
              : bits & 128 && a && l.rows[b][a - 1] === 'C'
                ? '🚗'
                : open && 'ckm'.includes(c)
                  ? '✓'
                  : symbols[c]
      return e >= 0
        ? `<button title="Retirer la case ${a + 1}, ${b + 1}" data-cell="${i},${e}" class="${style}">${s}</button>`
        : `<span class="${style}">${s}</span>`
    })
    .join('')
  const item = l.effects[selection[k]]
  const message = item
    ? `Sans la case (${item[0] + 1}, ${item[1] + 1}) · ${item[2] === null ? 'arrivée impossible' : item[2] + ' coups au lieu de ' + l.moves}`
    : 'Choisis un obstacle pour simuler son retrait.'
  return `<div class="split"><div><div class="board" style="--n:${size}">${cells}</div>
 <div class="scrub"><input aria-label="Solution grille ${i + 1}" type="range" min="0" value="${t}" max="${l.moves}" data-step="${i}"><b>${t}/${l.moves}</b></div></div>
 <div>${l.tags.map((k) => chip(names[k])).join('') || chip('Butées seules')}
 <p>${l.decisions} choix stratégiques<br>${l.penalties.length} fausses pistes<br>${l.changes} changements d’état</p>
 <div class="warn">${message}</div>
 <details><summary>Solution et détours</summary><div class="route">${[...l.route].map((c) => dirs[c]).join(' ')}</div>
 <small>Erreurs par coup, avec surcoût<br>${l.penalties.map(([j, c, p]) => j + dirs[c] + ' +' + p).join(' · ') || 'Aucune'}</small></details></div></div>
 <details><summary>Lecture des indices</summary><small>${weights.map((w, j) => w + ' ' + studio.values(l)[j]).join(' · ')}<br>Relations observées · ${
   l.links
     .map((link) =>
       link
         .split('+')
         .map((k) => names[k] || k)
         .join(' + '),
     )
     .join(', ') || 'aucune détectée'
 }<br>Case spéciale revisitée · ${l.reused ? 'oui' : 'non'}</small></details>`
}
function design(l, i) {
  const k = n + '-' + i
  const caution = l.tags.flatMap((a, j) =>
    l.tags
      .slice(j + 1)
      .filter((b) => rating(a, b) === '1')
      .map((b) => names[a] + ' + ' + names[b]),
  )
  return `<div>${l.tags.map((k) => chip(names[k])).join('') || chip('Butées seules')}</div>
 <p>${
   l.links.length
     ? 'Synergies à construire · ' +
       l.links
         .map((x) =>
           x
             .split('+')
             .map((t) => names[t])
             .join(' + '),
         )
         .join(', ')
     : 'Pas de synergie forte prévue.'
 }</p>
 ${caution.length ? chip('À surveiller · ' + caution.join(', '), 'warn') : ''}
 <details id="edit${i}"><summary>Ajuster cette grille</summary>
 <label>Défi cible <input type="number" min="1" max="100" data-target="${i}" value="${l.difficulty}"></label>
 <p>${['snow', ...groups[i]].map((t) => `<label><input data-tag="${i}" value="${t}" type="checkbox" ${l.tags.includes(t) ? 'checked' : ''}> ${names[t]}</label>`).join(' ')}</p>
 <button data-clear="${k}">Revenir à la proposition</button></details>`
}

const notes = [
  [
    'Ouvrir avant de détruire la butée.',
    'Positionner une caisse avec la porte.',
    'Distinguer le circuit permanent de la plaque occupée.',
    'Préparer le bon axe et la bonne ouverture.',
    'Utiliser la barrière pour aligner la poussée.',
    'Préparer la plaque avant de perdre une butée.',
    'Prévoir le retour après la disparition du mur.',
    'Réserver une caisse au maintien de la porte.',
    'Définir le passage de la caisse dans le portillon.',
    'Limiter les configurations simultanées.',
  ],
  [
    'Préparer une sortie suivie d’un virage.',
    'Rebondir après le tunnel.',
    'Contrôler la distance après le passage.',
    'Laisser un appui à l’entrée du tunnel.',
    'Atteindre une case par un rebond après déviation.',
    'Planifier une courte glissade vers le tronc.',
    'Dévier Mika en laissant un appui.',
    'Définir la priorité entre arrêt et rebond.',
    'Vérifier les collisions au retour.',
    'Positionner le renard grâce au déplacement court.',
  ],
  [
    'Préparer le prochain accès au radeau.',
    'Positionner le radeau avant la montée des eaux.',
    'Garantir un accès après le transfert.',
    'Anticiper le déplacement de la plateforme et la marée.',
    'Aligner la position et la hauteur de la plateforme.',
    'Deux commandes du niveau d’eau. Séparer les deux systèmes.',
  ],
  [
    'Attendre une ouverture avant de s’engager.',
    'Anticiper le sens de la voie libérée.',
    'Désynchroniser les deux personnages.',
    'Dégager une route en reportant le trafic.',
    'Aucune voiture avec les jumeaux.',
    'La déviation exige la circulation.',
  ],
]
const grades = { 3: 'Forte', 2: 'Bonne', 1: 'À surveiller', 0: 'À éviter', X: 'Exclue' }
function matrix() {
  const rs = mode === 'live' ? other : rows
  $('#matrix').innerHTML =
    `<p>Choisis une paire pour voir son intérêt et le nombre de grilles qui la réunissent dans ${mode === 'live' ? 'le scénario A' : labels[mode].toLowerCase()}. La présence des deux règles ne garantit pas leur interdépendance.</p>
 <div class="tools">${Object.entries(grades)
   .reverse()
   .map(([k, v]) => `<span class="chip" data-grade="${k}">${k} · ${v}</span>`)
   .join('')}</div><br>
 <div class="pairgrid">${groups
   .map((g, i) => {
     const list = [...g, 'snow']
     return (
       `<section class="paper"><h2 style="color:${colors[i]}">${names[biomes[i]]}</h2><div class="scroll"><table class="pair"><tr><th></th>${list.map((t, j) => `<th title="${names[t]}">${j + 1}</th>`).join('')}</tr>` +
       list
         .map(
           (a, j) =>
             `<tr><th>${j + 1}. ${names[a]}</th>` +
             list
               .map((b) =>
                 a === b
                   ? '<td>·</td>'
                   : `<td><button aria-label="${names[a]} et ${names[b]}" data-pair="${i},${a},${b}" data-grade="${rating(a, b)}">${rating(a, b)}</button></td>`,
               )
               .join('') +
             '</tr>',
         )
         .join('') +
       `</table></div><div class="pairInfo" id="pair${i}"></div></section>`
     )
   })
   .join('')}</div>`
  for (const b of all('[data-pair]'))
    b.onclick = () => {
      const [i, a, t] = b.dataset.pair.split(','),
        g = groups[i]
      const combos = g.flatMap((a, k) => g.slice(k + 1).map((b) => [a, b]))
      const j = combos.findIndex((pair) => pair.includes(a) && pair.includes(t))
      const levels = rs.filter((r) =>
        r.legs.some((l) => l.biome === biomes[i] && l.tags.includes(a) && l.tags.includes(t)),
      )
      const extra = {
        bounce: 'Clarifier la priorité du rebond.',
        web: 'Distinguer les deux types d’arrêt.',
        twins: 'Décaler les deux arrivées.',
        tide: 'Préparer la phase suivante.',
        fox: 'Préparer la position suivante du renard.',
      }
      $('#pair' + i).innerHTML =
        `<b>${names[a]} + ${names[t]} · ${grades[rating(a, t)]}</b><br>${notes[i][j] || extra[a] || extra[t] || 'Utiliser la neige pour préparer un alignement.'}<br><small>${levels.length} grilles prévues${
          levels.length
            ? ' · N° ' +
              levels
                .slice(0, 6)
                .map((r) => r.id)
                .join(', ')
            : ''
        }</small>`
    }
  groups.forEach((_, i) => $('[data-pair^="' + i + ',"]').click())
}
function eventList() {
  return `<div id="events">${Object.keys(dates)
    .sort((a, b) => config.dates[a] - config.dates[b])
    .map(
      (k) =>
        `<div class="event"><button data-go="${config.dates[k]}">${names[k]}</button><input type="number" min="1" max="180" aria-label="${names[k]}" data-date="${k}" value="${config.dates[k]}" ${k === 'start' ? 'disabled' : ''}></div>`,
    )
    .join('')}</div>`
}
function calendar() {
  const planned = mode !== 'live'
  $('#calendar').innerHTML =
    (planned
      ? `<details class="paper" id="dates"><summary>Déplacer les introductions et les visites</summary><p>Modifie un numéro puis valide avec Entrée. Clique sur un nom pour examiner la journée.</p>${eventList()}<div class="tools">${Object.keys(
          rooms,
        )
          .map(
            (k) =>
              `<label>${names[k]} <select data-place="${k}">${options(
                biomes.map((b) => names[b]),
                config.places[k],
              )}</select></label>`,
          )
          .join('')}</div></details>`
      : '') +
    `<section class="paper"><div class="line"><h2>Progression parallèle</h2><div class="tools"><select id="rule" aria-label="Filtrer une règle"><option value="">Toutes les règles</option>${Object.keys(
      names,
    )
      .filter((k) => rows.some((r) => r.legs.some((l) => l.tags.includes(k))))
      .map((k) => `<option value="${k}">${names[k]}</option>`)
      .join('')}</select><label><input id="only" type="checkbox"> Alertes</label></div></div>
 <p>Le nombre indique le défi de la grille. ${planned ? 'Les nouveautés apparaissent en vert.' : 'Les étapes d’un même lieu sont numérotées.'} Clique sur un numéro pour voir le détail.</p><div class="scroll timeline"></div></section>`
  function table() {
    const rule = $('#rule').value
    const visible = rows.filter(
      (r) =>
        (!$('#only').checked || r.warnings.length) && (!rule || r.legs.some((l) => l.tags.includes(rule))),
    )
    $('.timeline').innerHTML =
      `<table><thead><tr><th>Niveau</th>${biomes.map((b) => `<th>${names[b]}</th>`).join('')}<th>Repères</th></tr></thead><tbody>` +
      visible
        .map(
          (r) =>
            `<tr class="${r.id === n ? 'active' : ''}"><td><button data-go="${r.id}">${r.id}</button></td>` +
            biomes
              .map(
                (b, j) =>
                  `<td>${r.legs.map((l, i) => (l.biome === b ? `<div><b style="color:${colors[j]}">${i + 1} · ${l.difficulty}/100</b><br>${l.tags.map((t) => (r.events.includes(t) ? chip(names[t], 'ok') : names[t])).join(', ') || 'Butées'}${l.room ? '<br>' + chip(names[l.room]) : ''}</div>` : '')).join('')}</td>`,
              )
              .join('') +
            `<td>${planned ? r.events.map((k) => chip(names[k], 'ok')).join('') || r.title : r.title}${r.warnings.map((w) => chip(w, 'warn')).join('')}</td></tr>`,
        )
        .join('') +
      '</tbody></table>' +
      (!visible.length ? '<p>Aucun niveau pour ce filtre.</p>' : '')
  }
  $('#rule').onchange = $('#only').onchange = table
  table()
}
function settings() {
  const fields = {
    carry: 'Acquis transférés (%)',
    drop: 'Alerte baisse (%)',
    dip: 'Baisse aux découvertes (%)',
    peak: 'Poids du pic (%)',
    rise: 'Alerte hausse (%)',
    gap: 'Absence tolérée (niveaux)',
    tempo: 'Respiration tous les…',
    training: 'Utilisations prioritaires',
    density: 'Fréquence multigrille (points)',
    visits: 'Quota de visites (%)',
    bias: 'Ajustement du défi (points)',
  }
  const slider = (k, label, v, [min, max]) =>
    `<label class="settingsRow">${label}<input type="range" data-setting="${k}" value="${v}" min="${min}" max="${max}"><b>${v}</b></label>`
  $('#settings').innerHTML = `<div class="grid"><section class="paper"><h2>Rythme · ${labels[mode]}</h2>
 ${Object.entries(fields)
   .map(([k, t]) => slider(k, t, config[k], limits[k]))
   .join('')}
 <p>Transférer davantage d’acquis réduit la baisse de difficulté au changement de biome. Augmenter la fréquence favorise les trajets longs. Les premières visites et les réservations narratives restent prioritaires, même à 0 %. Les jours d’apprentissage sont prioritaires sur les respirations.</p>
 <button data-page="calendar">Modifier les dates</button></section>
 <section class="paper"><h2>Indices du jeu actuel</h2><p>Les cinq poids du scénario A servent à la référence. Les valeurs sont normalisées par leur somme. B enregistre un autre jeu de poids pour comparaison.</p>
 ${weights.map((t, i) => slider('w' + i, t, config.weights[i], [1, 60])).join('')}
 <div id="benchmark"></div>
 <div class="tools"><button id="copy">Copier ${comparison} vers ${mode}</button><button id="reset">Réinitialiser ${mode}</button><button class="primary" data-page="curve">Voir la courbe</button></div></section></div>
 <div class="paper" id="formula"><h2>Comment lire les chiffres</h2>
 <p><b>Défi du jeu actuel.</b> Chaque composante est ramenée sur 100 avec un plafond de 12 choix, 20 détours, 6 coups de pénalité moyenne plafonnée, 6 changements d’état et 20 glissades. L’indice est une estimation algorithmique. L’anticipation humaine reste à mesurer.</p>
 <p><b>Défi du trajet.</b> Le poids du pic combine la grille la plus difficile avec la moyenne des principales. À 60 %, deux grilles à 40 valent 40. Une grille à 80 et une à 40 donnent 72. Les intérieurs restent séparés.</p>
 <p><b>Scénarios.</b> Chaque biome suit une cible progressive. Quand le biome et sa première règle arrivent ensemble, seule la nouvelle grille bénéficie de la baisse de découverte. Les glissades visées sont un budget indicatif de 2 + 0,16 × défi par grille. Les combinaisons proposées ne sont pas des tracés résolus.</p>
 <p><b>Richesse actuelle.</b> Diversité (30), relations observées (35), chaîne au sein d’une glissade (20) et réutilisation (15). <b>Potentiel futur.</b> Diversité (40) et paires fortes (60). Les deux mesures ne sont pas directement comparables.</p>
 <p>Les réglages de rythme se répercutent sur la projection. Les curseurs de poids recalculent seulement les indices des puzzles existants. <a href="../03-DIFFICULTE.md">Consulter le modèle détaillé</a></p></div>`
  function benchmark() {
    const r = studio.actual(reference, config)
    const p = studio.diagnose(studio.plan(config), config)
    $('#benchmark').innerHTML =
      `<p class="ok">Référence 76 → 77 · ${r[75].difficulty} → ${r[76].difficulty} / 100</p><p>Projection · ${p.flatMap((r) => r.legs).length} grilles · Niveaux signalés · ${p.filter((r) => r.warnings.length).length}</p>`
  }
  benchmark()
  all('[data-setting]').forEach(
    (el) =>
      (el.oninput = () => {
        const k = el.dataset.setting
        if (k.startsWith('w')) config.weights[+k[1]] = +el.value
        else config[k] = +el.value
        el.nextElementSibling.textContent = el.value
        save()
        benchmark()
      }),
  )
  $('#copy').onclick = () => {
    if (
      confirm(
        'Remplacer les réglages et les grilles personnalisées de ' +
          mode +
          ' par ceux de ' +
          comparison +
          ' ?',
      )
    ) {
      configs[mode] = structuredClone(configs[comparison])
      save()
      render()
    }
  }
  $('#reset').onclick = () => {
    if (confirm('Réinitialiser ce scénario et ses modifications manuelles ?')) {
      configs[mode] = mode === 'B' ? studio.variant() : base()
      save()
      render()
    }
  }
}
function pick(v) {
  n = Math.min(rows.length, Math.max(1, Math.round(v) || 1))
  focusLevel()
}
function at(e) {
  const x = e.clientX - $('#graph').getBoundingClientRect().left
  return Math.max(1, Math.min(plot.N, Math.round(1 + ((plot.N - 1) * (x - plot.L)) / (plot.R - plot.L))))
}
$('#graph').onclick = (e) => {
  const i = at(e)
  if (i > rows.length) {
    n = i
    change('curve', comparison)
  } else pick(i)
}
$('#graph').onpointermove = (e) => {
  const i = at(e),
    tip = $('#tip')
  tip.hidden = false
  tip.style.left = Math.max(0, Math.min(innerWidth - 245, e.clientX + 12)) + 'px'
  tip.style.top = Math.max(5, e.clientY - 58) + 'px'
  tip.textContent =
    'N° ' +
    i +
    ' · ' +
    labels[mode] +
    ' ' +
    (plot.a[i - 1] ?? '—') +
    (plot.z.length ? ' · ' + labels[comparison] + ' ' + (plot.z[i - 1] ?? '—') : '')
}
$('#graph').onpointerleave = () => ($('#tip').hidden = true)
$('#metric').onchange = $('#filter').onchange = $('#compare').onchange = chart
window.onresize = () => {
  if (page === 'curve') chart()
}
$('#level').onchange = (e) => pick(+e.target.value)
$('#cursor').oninput = (e) => pick(+e.target.value)
$('#prev').onclick = () => pick(n - 1)
$('#next').onclick = () => pick(n + 1)
$('#jump').onclick = () => {
  n = 77
  $('#filter').value = ''
  $('#metric').value = 'difficulty'
  change('curve', 'live')
}
$('#alert').onclick = () =>
  pick((rows.find((r) => r.id > n && r.warnings.length) || rows.find((r) => r.warnings.length)).id)
$('#method').onclick = () => {
  change('settings')
  $('#formula').scrollIntoView()
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (!e.target.closest('#files,#export')) $('#files').hidden = true
  if (!el) return
  const d = el.dataset
  if (d.page) change(d.page)
  if (d.mode) change(page === 'settings' && d.mode === 'live' ? 'curve' : page, d.mode)
  if (d.go) {
    n = +d.go
    change('curve')
    $('#detail').parentElement.scrollIntoView({ block: 'start' })
  }
  if (d.cell) {
    const [i, t] = d.cell.split(',')
    selection[n + '-' + i] = +t
    focusLevel()
  }
  if (d.clear) {
    delete config.overrides[d.clear]
    save()
    render()
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('#files').hidden = true
  if (e.key === 'Enter' && e.target.matches('input[type=number]')) e.target.blur()
})
document.addEventListener('input', (e) => {
  const i = e.target.dataset.step
  if (i === undefined) return
  steps[n + '-' + i] = +e.target.value
  const part = e.target.closest('.split')
  const tmp = document.createElement('div')
  tmp.innerHTML = inspect(rows[n - 1].legs[i], +i)
  part.querySelector('.board').replaceWith(tmp.querySelector('.board'))
  e.target.nextElementSibling.textContent = tmp.querySelector('.scrub b').textContent
})
document.addEventListener('change', (e) => {
  const el = e.target,
    d = el.dataset
  if (d.date || d.place) {
    if (d.date) config.dates[d.date] = Math.max(1, Math.min(180, Math.round(+el.value)))
    else config.places[d.place] = +el.value
    save()
    render()
    $('#dates').open = true
  }
  const i = d.target ?? d.tag
  if (i !== undefined) {
    const tags = all('#edit' + i + ' input:checked').map((node) => node.value)
    config.overrides[n + '-' + i] = {
      tags,
      target: Math.max(1, Math.min(100, Math.round(+$('#edit' + i + ' input[type=number]').value))),
    }
    save()
    render()
    $('#edit' + i).open = true
  }
})
function download(text, name, type) {
  $('#files').hidden = true
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
$('#export').onclick = () => ($('#files').hidden = !$('#files').hidden)
$('#json').onclick = () =>
  download(JSON.stringify(configs, null, 2), 'Mika-scenarios.json', 'application/json')
$('#load').onclick = () => $('#file').click()
$('#file').onchange = async (e) => {
  try {
    const input = parse(await e.target.files[0].text())
    if (confirm('Remplacer les scénarios A et B par cette sauvegarde ?')) {
      configs = input
      save()
      render()
      $('#files').hidden = true
    }
  } catch {
    alert('Fichier invalide. Les scénarios restent inchangés.')
  }
  e.target.value = ''
}
$('#csv').onclick = () => {
  const records = [
    [
      'Source',
      'Niveau',
      'Intitulé',
      'Étape',
      'Lieu',
      'Intérieur',
      'Mécaniques',
      'Défi grille',
      'Défi trajet',
      mode === 'live' ? 'Richesse' : 'Potentiel',
      mode === 'live' ? 'Minimum' : 'Cible',
      'Alertes',
    ],
  ]
  for (const r of rows)
    r.legs.forEach((l, i) =>
      records.push([
        labels[mode],
        r.id,
        r.title,
        i + 1,
        names[l.biome],
        names[l.room] || '',
        l.tags.map((k) => names[k]).join(', '),
        l.difficulty,
        r.difficulty,
        l.richness,
        l.moves,
        r.warnings.join(' / '),
      ]),
    )
  download(
    '\uFEFF' +
      records
        .map((row) => row.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(';'))
        .join('\r\n'),
    'Mika-' + mode + '.csv',
    'text/csv',
  )
}
render()
