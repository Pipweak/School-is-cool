import { describe, expect, it } from 'vitest'
import { auditLevel } from '../../tools/audit-levels'
import { auditCampaign, checkProgression, checkStrategy } from '../../tools/campaign'
import { levels } from '../../src/levels'

const audit = (...rows: string[]) =>
  auditLevel({ id: 1, title: ['Test', 'Test'], optimal: 1, rows: Object.freeze(rows) })

describe('strategic obstacle audit', () => {
  it('checks the entire published curve and detects regressions even across chapter boundaries', () => {
    const reports = auditCampaign(levels)
    expect(reports).toHaveLength(36)
    const [end, start] = reports.slice(8, 10)
    expect(() => checkProgression(end, end)).toThrow(/Difficulty/)
    expect(() => checkProgression(start, end)).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, decisions: 0 })).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, optimal: 1 })).toThrow(/Difficulty/)
    expect(() => checkProgression(end, { ...start, optimal: 20, alternatives: 0 })).toThrow(/Difficulty/)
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
