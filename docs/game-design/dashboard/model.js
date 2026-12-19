// Shared by the standalone page and its checks. No dependencies or storage.
const studio = (() => {
  const biomes = ['village', 'forest', 'river', 'city']
  const names = {
    village: 'Village',
    forest: 'Forêt',
    river: 'Rivière',
    city: 'Ville',
    snow: 'Neige',
    gate: 'Interrupteur',
    break: 'Barrière',
    crate: 'Caisse',
    plate: 'Plaque',
    turn: 'Portillon',
    tunnel: 'Tunnel',
    mirror: 'Tronc',
    bounce: 'Champignon',
    web: 'Toile',
    fox: 'Renard',
    raft: 'Radeau',
    floe: 'Banquise',
    tide: 'Marée',
    water: 'Bassins',
    one: 'Sens unique',
    traffic: 'Circulation',
    detour: 'Déviation',
    twins: 'Jumeaux',
    wind: 'Vent',
    bridge: 'Pont-levis',
    pivot: 'Pont pivotant',
    items: 'Courses',
    lights: 'Feux',
    car: 'Voiture',
    start: 'Glissade et butées',
    two: 'Premier bus',
    three: 'Troisième grille',
    four: 'Quatrième grille',
    bag: 'Cartable',
    double: 'Deux circuits',
    bakery: 'Boulangerie',
    multi: 'Collecte multiple',
    cafe: 'Café',
    key: 'Clé du portail',
    grandma: 'Chez mamie',
    remote: 'Commande des bassins',
    choice: 'Deux arrêts de bus',
    library: 'Bibliothèque',
    school: 'École',
    ordered: 'Courses ordonnées',
    exit: 'Sortie alternative',
  }
  const groups = [
    ['gate', 'break', 'crate', 'plate', 'turn'],
    ['tunnel', 'mirror', 'bounce', 'web', 'fox'],
    ['raft', 'floe', 'tide', 'water'],
    ['one', 'traffic', 'detour', 'twins'],
  ]
  // Upper triangle in catalogue order. 3 strong, 2 good, 1 uncertain, 0 avoid, X excluded.
  const ratings = ['3323322311', '3223332113', '332330', '3233XX']
  const snow = ['32323', '33113', '2232', '3323']
  const pairs = {}
  function key(a, b) {
    return [a, b].sort().join('+')
  }
  groups.forEach((g, i) => {
    let p = 0
    g.forEach((a, j) => {
      pairs[key(a, 'snow')] = snow[i][j]
      for (const b of g.slice(j + 1)) pairs[key(a, b)] = ratings[i][p++]
    })
  })
  const rating = (a, b) => pairs[key(a, b)]
  const dates = {
    start: 1,
    snow: 6,
    gate: 11,
    double: 17,
    break: 24,
    bag: 30,
    crate: 36,
    two: 46,
    tunnel: 50,
    plate: 55,
    mirror: 60,
    bakery: 65,
    bounce: 70,
    turn: 75,
    multi: 80,
    river: 86,
    raft: 90,
    web: 94,
    cafe: 98,
    three: 102,
    floe: 106,
    ordered: 110,
    key: 114,
    fox: 118,
    tide: 122,
    city: 126,
    one: 130,
    grandma: 134,
    traffic: 137,
    water: 141,
    remote: 146,
    library: 150,
    four: 154,
    detour: 157,
    choice: 162,
    school: 166,
    twins: 169,
    exit: 174,
  }
  const rooms = { bakery: 10, cafe: 9, grandma: 8, library: 5, school: 8 }
  // A biome arrival and its signature rule form one lesson. A third event still triggers review.
  const arrivals = [
    ['two', 'tunnel'],
    ['river', 'raft'],
    ['city', 'one'],
  ]
  const places = { bakery: 0, cafe: 0, grandma: 1, library: 3, school: 3 }
  const boss = [45, 85, 125, 165, 180]
  const milestones = {
    start: [0],
    double: [0],
    bag: [0],
    two: [0, 1],
    multi: [0],
    river: [1, 2],
    three: [0, 1, 2],
    key: [0, 1],
    city: [2, 3],
    remote: [1, 2],
    four: [0, 1, 2, 3],
    choice: [0, 1],
    ordered: [0],
    exit: [0],
  }
  const weights = ['Choix', 'Détours', 'Coût des erreurs', 'États', 'Glissades']
  const base = () => ({
    dates: { ...dates },
    places: { ...places },
    carry: 0,
    drop: 10,
    dip: 7,
    peak: 60,
    rise: 25,
    gap: 16,
    tempo: 12,
    training: 4,
    density: 0,
    visits: 100,
    weights: [35, 20, 15, 20, 10],
    bias: 0,
    overrides: {},
  })
  const range = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n))
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1)
  function values(l) {
    return [
      l.decisions / 12,
      l.penalties.length / 20,
      mean(l.penalties.map((p) => Math.min(6, p[2]))) / 6,
      l.changes / 6,
      l.moves / 20,
    ].map((v) => Math.round(range(v * 100)))
  }
  function difficulty(l, c) {
    const w = c.weights
    return Math.round(values(l).reduce((s, v, i) => s + v * w[i], 0) / w.reduce((a, b) => a + b))
  }
  function richness(l) {
    return Math.round(
      30 * Math.min(1, l.tags.length / 4) +
        35 * Math.min(1, l.links.length / 3) +
        20 * Math.min(1, Math.max(0, l.chain - 1) / 2) +
        (l.reused ? 15 : 0),
    )
  }
  function aggregate(points, peak) {
    return Math.round((Math.max(...points) * peak + mean(points) * (100 - peak)) / 100)
  }
  function summarize(legs, c) {
    return {
      difficulty: aggregate(
        legs.map((l) => l.difficulty),
        c.peak,
      ),
      richness: Math.round(mean(legs.map((l) => l.richness))),
      moves: legs.reduce((s, l) => s + l.moves, 0),
    }
  }
  function actual(data, c) {
    return data.map((r) => {
      const legs = r.legs.map((l) => ({ ...l, difficulty: difficulty(l, c), richness: richness(l) }))
      const warnings = []
      if (legs.length > 1 && legs[0].biome === legs[1].biome) warnings.push('Bus sans changement de biome')
      if (r.id === 83) warnings.push('Tutoriel sur une butée connue')
      return { ...r, legs, ...summarize(legs, c), warnings, events: [] }
    })
  }
  function home(k, c) {
    if (k in rooms) return [c.places[k]]
    const i = groups.findIndex((g) => g.includes(k))
    return i >= 0 ? [i] : milestones[k] || []
  }
  const bands = [
    [45, [100]],
    [65, [75, 25]],
    [85, [50, 50]],
    [101, [30, 70]],
    [125, [25, 50, 25]],
    [153, [20, 40, 40]],
    [165, [10, 30, 40, 20]],
    [180, [0, 20, 40, 40]],
  ]
  function volume(id, c) {
    const perc = bands.find(([end]) => id <= end)[1]
    let q = range(((id * 0.61803398875) % 1) * 100 + c.density, 0, 99.99)
    let count = 1
    for (const v of perc) {
      if (q < v) break
      q -= v
      count++
    }
    return Math.min(count, 1 + ['two', 'three', 'four'].filter((k) => id >= c.dates[k]).length)
  }
  function issues(tags) {
    const out = []
    for (const a of tags)
      for (const b of tags)
        if (a < b) {
          const r = rating(a, b)
          if (r === 'X' || r === '0')
            out.push((r === 'X' ? 'Exclu' : 'À éviter') + ' · ' + names[a] + ' + ' + names[b])
        }
    if (tags.includes('plate') && !tags.includes('crate')) out.push('Plaque sans caisse')
    if (tags.includes('detour') && !tags.includes('traffic')) out.push('Déviation sans circulation')
    return out
  }
  function proposals(i, n, c, seen, history) {
    const pool = [...groups[i], 'snow'].filter((k) => c.dates[k] <= n)
    const age = n - [1, c.dates.two, c.dates.river, c.dates.city][i]
    // Later biomes may immediately reuse snow. The village starts from scratch.
    const limit = Math.min(4, (i === 0 ? 1 : 2) + Math.floor(Math.max(age, 0) / 18))
    const rank = (k) =>
      (c.dates[k] === n ? 1000 : 0) +
      (!seen[k] ? 60 : 0) +
      (seen[k] < c.training ? 14 : 0) +
      Math.min(25, n - (history[k] || 0))
    const tags = []
    while (tags.length < limit) {
      const opts = pool
        .filter((k) => !tags.includes(k))
        .map((k) => {
          const need = k === 'plate' ? 'crate' : k === 'detour' ? 'traffic' : null
          const extra = need && !tags.includes(need) ? [k, need] : [k]
          const score = rank(k) + tags.reduce((s, v) => s + Number(rating(k, v) || 0) * 2, 0)
          return { extra, score }
        })
        .filter((o) => o.extra.every((v) => pool.includes(v)) && !issues([...tags, ...o.extra]).length)
      if (!opts.length) break
      opts.sort((a, b) => b.score - a.score)
      tags.push(...opts[0].extra)
    }
    return tags
  }
  function plan(c) {
    const d = c.dates,
      open = [1, d.two, d.river, d.city]
    const events = Array.from({ length: 181 }, () => [])
    for (const [k, t] of Object.entries(d)) events[t].push(k)
    const lessons = new Map()
    for (const [arrival, rule] of arrivals) {
      const day = d[arrival]
      if (day === d[rule] && events[day].length === 2) lessons.set(day, home(rule, c)[0])
    }
    // Reserve introductions first, then spread revisits without stacking interiors.
    const visits = new Map()
    if (d.exit > d.bakery) visits.set(d.exit, 'bakery')
    if (d.school < 180) visits.set(180, 'school')
    for (const k of Object.keys(rooms)) visits.set(d[k], k)
    for (const [k, count] of Object.entries(rooms).sort(([a], [b]) => d[b] - d[a])) {
      const goal = Math.max(1, Math.round((count * c.visits) / 100))
      const reserved = [...visits.values()].filter((v) => v === k).length
      for (let j = 1; j <= goal - reserved; j++) {
        const target = Math.round(d[k] + ((181 - d[k]) * j) / goal)
        for (let offset = 0; offset < 180; offset++) {
          const t = target + (offset % 2 ? -(offset + 1) / 2 : offset / 2)
          // Keep the first practice day free of automatic visits after a combined introduction.
          if (
            t > d[k] &&
            t <= 180 &&
            !events[t].length &&
            !lessons.has(t - 1) &&
            !visits.has(t) &&
            !boss.includes(t)
          ) {
            visits.set(t, k)
            break
          }
        }
      }
    }
    const last = [0, 0, 0, 0],
      seen = {},
      history = {},
      out = []
    for (let n = 1; n <= 180; n++) {
      const ev = events[n],
        room = visits.get(n),
        warnings = []
      const available = [0, 1, 2, 3].filter((i) => open[i] <= n)
      const max = Math.min(available.length, 1 + ['two', 'three', 'four'].filter((k) => d[k] <= n).length)
      const must = new Set([...ev, ...(room ? [room] : [])].flatMap((k) => home(k, c)))
      for (const i of must)
        if (!available.includes(i)) warnings.push(names[biomes[i]] + ' encore inaccessible')
      const lesson = lessons.get(n)
      if (ev.length > 1 && lesson === undefined) warnings.push('Plusieurs découvertes le même jour')
      if (must.size > max) warnings.push('Trop de lieux imposés')
      if (ev.includes('choice') && !available.includes(2)) warnings.push('Branche rivière inaccessible')
      if ((ev.includes('three') && n <= d.two) || (ev.includes('four') && n <= d.three))
        warnings.push('Ordre des grilles à revoir')
      if ((ev.includes('river') && n <= d.two) || (ev.includes('city') && n <= d.river))
        warnings.push('Ordre des biomes à revoir')
      if (ev.includes('double') && n <= d.gate) warnings.push('Deux circuits avant le premier')
      if (ev.includes('remote') && n <= d.water) warnings.push('Commande avant les bassins')
      if (ev.includes('ordered') && n <= d.multi) warnings.push('Ordre avant la collecte multiple')
      const final = boss.includes(n)
      const picks = available.filter((i) => must.has(i))
      const count = final ? max : Math.min(max, Math.max(picks.length, volume(n, c)))
      const candidates = available
        .filter((i) => !picks.includes(i))
        .sort((a, b) => last[a] - last[b] || b - a)
      while (picks.length < count) picks.push(candidates.shift())
      const rest = !final && !ev.length && n % c.tempo === 0
      if (ev.includes('exit') && room !== 'bakery') warnings.push('Sortie sans boulangerie')
      const legs = picks
        .sort((a, b) => a - b)
        .map((i) => {
          const biome = biomes[i]
          const override = c.overrides[n + '-' + i]
          const tags = override?.tags ?? proposals(i, n, c, seen, history)
          if (
            !override &&
            ((ev.includes('double') && i === 0 && d.gate < n) ||
              (ev.includes('remote') && i === 2 && d.water < n))
          ) {
            const required = i === 0 ? 'gate' : 'water'
            if (required === 'water' && tags.includes('tide')) tags.splice(tags.indexOf('tide'), 1)
            if (!tags.includes(required)) tags.push(required)
          }
          if (ev.includes('double') && i === 0 && !tags.includes('gate'))
            warnings.push('Double circuit sans interrupteur')
          if (ev.includes('remote') && i === 2 && !tags.includes('water'))
            warnings.push('Commande sans bassins')
          warnings.push(...issues(tags))
          for (const k of tags) {
            if (d[k] > n) warnings.push(names[k] + ' avant son introduction')
            if (k !== 'snow' && history[k] && n - history[k] - 1 > c.gap)
              warnings.push(names[k] + ' absent ' + (n - history[k] - 1) + ' niveaux')
            history[k] = n
            seen[k] = (seen[k] || 0) + 1
          }
          last[i] = n
          const anchor = [
            [1, 5],
            [45, 50],
            [90, 65],
            [135, 80],
            [165, 90],
            [180, 100],
          ]
          const j = anchor.findIndex(([at]) => at >= n)
          const [x, y] = anchor[Math.max(0, j - 1)],
            [x2, y2] = anchor[j]
          const progression = y + ((y2 - y) * (n - x)) / Math.max(1, x2 - x)
          const linear =
            progression -
            (1 - c.carry / 100) * (i ? Math.max(0, 1 - (n - open[i]) / 54) * [0, 20, 26, 30][i] : 0)
          const intro = ev.length > 0 && n !== 1 && (lesson === undefined || lesson === i)
          const target = range(
            Math.round((linear + c.bias) * (final ? 1.07 : intro ? 1 - c.dip / 100 : rest ? 0.94 : 1)),
            1,
          )
          const difficulty = override?.target ?? target
          const links = []
          for (const a of tags)
            for (const b of tags) if (a < b && rating(a, b) === '3') links.push(a + '+' + b)
          const rich = Math.round(40 * Math.min(1, tags.length / 4) + 60 * Math.min(1, links.length / 3))
          return {
            biome,
            tags,
            difficulty,
            links,
            richness: rich,
            moves: Math.max(2, Math.round(2 + difficulty * 0.16)),
            room: room && c.places[room] === i ? room : null,
          }
        })
      for (const k of ev)
        if ((groups.flat().includes(k) || k === 'snow') && !legs.some((l) => l.tags.includes(k)))
          warnings.push('Introduction absente · ' + names[k])
      const title =
        ev.map((k) => names[k]).join(' · ') ||
        (final ? 'Synthèse' : room ? names[room] : rest ? 'Respiration' : 'Entraînement')
      out.push({
        id: n,
        events: ev,
        lesson: biomes[lesson],
        legs,
        warnings,
        title,
        final,
        rest,
        ...summarize(legs, c),
      })
    }
    return out
  }
  function diagnose(rows, c) {
    for (const r of rows)
      if (r.legs.some((l) => l.difficulty >= 45 && l.tags.length < 2))
        r.warnings.push('Défi élevé avec moins de deux familles spéciales')
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1],
        b = rows[i]
      const delta = ((b.difficulty - a.difficulty) / Math.max(1, a.difficulty)) * 100
      if (delta < -c.drop || delta > c.rise) {
        const planned =
          b.id === 166 &&
          b.events.includes('school') &&
          a.difficulty === 96 &&
          b.difficulty === 86 &&
          b.legs.some((l) => l.room === 'school' && l.biome === 'city')
        const label = planned ? 'Respiration validée · École' : 'Défi global'
        b.warnings.push(label + ' ' + (delta > 0 ? '+' : '') + delta.toFixed(1) + ' %')
      }
      if (Math.max(...b.legs.map((l) => l.moves)) < Math.max(...a.legs.map((l) => l.moves)) * 0.7)
        b.warnings.push('Grille la plus longue en baisse de plus de 30 %')
    }
    return rows
  }
  const variant = () => {
    const c = base()
    for (const [arrival, rule] of arrivals) c.dates[rule] = c.dates[arrival]
    return { ...c, carry: 85, dip: 5, peak: 80, density: 10 }
  }
  return {
    variant,
    arrivals,
    base,
    names,
    groups,
    biomes,
    weights,
    dates,
    rooms,
    home,
    rating,
    issues,
    values,
    aggregate,
    plan,
    actual,
    diagnose,
  }
})()
