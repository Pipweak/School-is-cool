import { describe, expect, it } from 'vitest'
import { auditLevel } from '../../tools/audit-levels'
import { auditCampaign, checkStrategy } from '../../tools/campaign'
import { checkProgression, signature } from '../../tools/difficulty'
import { levels } from '../../src/levels'
import { initial, simulateMove, solve } from '../../src/core'

const audit = (...rows: string[]) =>
  auditLevel({ id: 1, title: ['Test', 'Test'], optimal: 1, rows: Object.freeze(rows) })

describe('strategic obstacle audit', () => {
  it('teaches a return stop against a gate that Mika just crossed and closed', () => {
    const board = levels[60]
    expect(board.key).toBe('gates-close')
    let state = initial(board)
    const moves = solve(board)!.map((direction) => {
      const move = simulateMove(board, state, direction)
      state = move.state
      return move
    })
    const crossing = moves.findIndex((m) => m.path.some((step) => step.tile === 'A'))
    expect(crossing).toBeGreaterThan(0)
    expect(moves[crossing - 1].state.bits).toBe(1)
    expect(moves[crossing].state.bits).toBe(0)
    const stop = moves[crossing + 1]
    expect(stop.stop).toBe('wall')
    expect(stop.path.at(-1)!.bits).toBe(0)
    expect(board.rows[stop.state.y + 1][stop.state.x]).toBe('A')
  })

  it('checks the entire published curve and detects regressions even across chapter boundaries', () => {
    const reports = auditCampaign(levels)
    expect(reports).toHaveLength(76)
    const [end, start] = reports.slice(15, 17)
    expect(reports.slice(16, 21).map((r) => r.discovery)).toEqual([2, 1.5, 1, 0.5, 0])
    expect(reports.slice(34, 39).map((r) => r.discovery)).toEqual([3, 2.25, 1.5, 0.75, 0])
    expect(reports.slice(54, 59).map((r) => r.discovery)).toEqual([4, 3, 2, 1, 0])
    expect(reports.slice(65, 70).map((r) => r.discovery)).toEqual([3, 2.25, 1.5, 0.75, 0])
    expect(reports.find((x) => x.chainedWind)?.id).toBe(41)
    expect(reports.find((x) => x.windToSnow)).toMatchObject({ id: 47, interaction: 2 })
    expect(reports.filter((x) => x.phase === 'rest').map((x) => x.id)).toEqual([
      12, 21, 28, 41, 46, 49, 52, 61,
    ])
    expect(() => checkProgression(end, end)).toThrow(/Difficulty/)
    expect(() => checkProgression(start, end)).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, decisions: 0 })).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, score: 1 })).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, score: end.score })).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, phase: 'practice' })).toThrow(/Difficulty/)
  })

  it('rejects rotations and reflections even after exchanging the gate symbols', () => {
    const original = signature(['Sa>', '..A', '..G'])
    expect(signature(['<bS', 'B..', 'G..'])).toEqual(original)
    expect(signature(['..S', '..a', 'GAv'])).toEqual(original)
    expect(signature(['..S', '..a', 'GA^'])).not.toEqual(original)
    const duplicate = levels.map((l) => ({ ...l }))
    duplicate[1] = { ...duplicate[1], rows: levels[0].rows, optimal: levels[0].optimal }
    expect(() => auditCampaign(duplicate)).toThrow(/Repeated board/)
  })

  it('rejects redundant stops, straight snow, automatic gates and equal-length reroutes', () => {
    expect(() => checkStrategy(audit('S.#', '..G', '..*'))).toThrow(/optimal length/)
    expect(() => checkStrategy(audit('S*G'))).toThrow(/right-angle/)
    expect(() => checkStrategy(audit('SaAG'))).toThrow(/optimal length/)
    expect(() => checkStrategy(audit('S#..', '*...', '...G', '....'))).toThrow(/optimal length/)
  })

  it('rejects an unsolvable starting puzzle but accepts a necessary stop', () => {
    expect(() => audit('S#G')).toThrow(/unsolvable/)
    expect(audit('S.#', '.G.', '...').obstacles).toMatchObject([
      {
        x: 2,
        y: 0,
        tile: '#',
        onRoute: true,
        role: 'essential',
        strategic: true,
        without: { optimal: null },
      },
    ])
  })

  it('spots a shortcut even when its blocker is never touched', () => {
    expect(audit('S#G', '...', '...')).toMatchObject({
      optimal: 3,
      away: 1,
      decisions: 0,
      alternatives: 0,
      obstacles: [{ onRoute: false, role: 'shortcut', without: { optimal: 1 } }],
    })
  })

  it('recognizes a second optimal route even when the solver still prefers the first', () => {
    const a = audit('S..', '...', '#.G')
    expect(a.optimalRoutes).toBe(1)
    expect(a.obstacles[0]).toMatchObject({
      role: 'alternative',
      without: { route: a.route, optimalRoutes: 2 },
    })
  })

  it('separates a useful snow landing, a different route of the same length, and redundant corner snow', () => {
    expect(audit('S#G.', '....', '....', '..*.').obstacles[1]).toMatchObject({
      role: 'stop',
      turning: true,
      without: { optimal: 4 },
    })
    expect(audit('S#..', '*...', '...G', '....').obstacles[1]).toMatchObject({
      role: 'reroute',
      without: { optimal: 3, optimalRoutes: 1 },
    })
    expect(audit('S.#', '..G', '..*').obstacles[1]).toMatchObject({
      onRoute: true,
      role: 'unchanged',
      strategic: false,
    })
  })

  it('requires perpendicular movement across snow or within the same wind slide', () => {
    expect(audit('S*G').obstacles[0]).toMatchObject({ onRoute: true, turning: false })
    expect(audit('S>G').obstacles[0]).toMatchObject({ onRoute: true, turning: false })
    expect(audit('S^', '#G').obstacles[0]).toMatchObject({ onRoute: true, turning: false })
    expect(audit('S.v.', '.G..', '..#.', '....').obstacles).toMatchObject([
      { tile: 'v', onRoute: true, turning: true, role: 'essential' },
      { tile: '#', onRoute: true, role: 'essential' },
    ])
  })

  it('tests each switch and gate separately as well as removing the pair together', () => {
    const automatic = audit('SaAG')
    expect(automatic.obstacles.map((o) => o.role)).toEqual(['essential', 'unchanged'])
    expect(automatic.pairs).toMatchObject([{ activated: true, crossed: true, strategic: false }])
    expect(audit('S.B.G', '.....', 'b....').pairs).toMatchObject([
      { group: 'b', activated: true, crossed: true, role: 'shortcut', without: { optimal: 1 } },
    ])
  })

  it('counts recoverable choices, excluding rewinds, ties and traps', () => {
    expect(audit('S*.', '.G.', '...')).toMatchObject({
      decisions: 2,
      alternatives: 2,
      falseStarts: 1,
      choices: [
        { step: 1, dir: 'down', penalty: 2 },
        { step: 2, dir: 'right', penalty: 2 },
      ],
    })
    expect(audit('S..', '...', '..G').alternatives).toBe(0)
    expect(audit('....', 'S.G.', '....')).toMatchObject({ alternatives: 0, losing: 4 })
  })
})
