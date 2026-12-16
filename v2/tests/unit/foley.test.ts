import { expect, test } from 'vitest'
import { effects, isEffect, soundBank, type Effect } from '../../src/audio/foley'

test('each movement sound cycles through three different takes without adjacent repeats', () => {
  const names = Object.keys(effects) as Effect[]
  expect(names.sort()).toEqual(['blocked', 'slide', 'snow', 'switch', 'wall', 'wind'])
  const random = [0, 0.33, 0.8, 0.98, 0.5, 0.06, 0.24]
  let index = 0
  const select = soundBank(() => random[index++ % random.length])
  const rounds = Array.from({ length: 18 }, () => names.map((name) => select(name, 4)))
  for (const [i, name] of names.entries()) {
    expect(isEffect(name)).toBe(true)
    const takes = rounds.map((row) => row[i].take)
    for (let n = 0; n < takes.length; n += 3) {
      expect(new Set(takes.slice(n, n + 3).map((t) => JSON.stringify(t))).size).toBe(3)
      if (n) expect(takes[n]).not.toBe(takes[n - 1])
    }
    for (const row of rounds) {
      expect(Math.abs(row[i].cents)).toBeLessThanOrEqual(18)
      expect(Math.abs(row[i].gain - 1)).toBeLessThan(0.041)
    }
  }
  expect(select('slide', 1).scale).toBeLessThan(select('slide', 7).scale)
  expect(select('slide', 50).scale).toBe(1)
  for (const name of ['tap', 'school', 'win', 'ending', 'hint', 'focus', 'back'])
    expect(isEffect(name)).toBe(false)
})
