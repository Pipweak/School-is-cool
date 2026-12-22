import { test, expect } from 'vitest'
import audioUrl from '../../src/audio/water-kiss.mp3'
import { expressiveSound } from '../../src/audio/expressive'

test('render every P4.2 cue at the default gain without clipping or silence', async () => {
  const sounds = [
    'snow',
    'switch',
    'crate',
    'spring',
    'tunnel',
    'turnstile',
    'sail',
    'board',
    'dock',
    'routeWater',
    'routeEbb',
    'sluice',
    'traffic',
    'green',
    'home',
    'bakery',
    'cafe',
    'grandma',
    'library',
    'locker',
    'chime',
    'blueDoor',
    'door',
    'select',
    'locked',
    'press',
    'hint',
    'undo',
    'retry',
    'pause',
    'win',
    'record',
    'ending',
  ]
  const rate = 24000
  const ctx = new OfflineAudioContext(1, rate * 2 * sounds.length, rate)
  const natural = await ctx.decodeAudioData(await (await fetch(audioUrl)).arrayBuffer())
  expect(natural.duration).toBeCloseTo(5, 1)
  const noise = ctx.createBuffer(1, rate, rate)
  let seed = 15
  const samples = noise.getChannelData(0)
  for (let i = 0; i < rate; i++) {
    seed = (seed * 16807) % 2147483647
    samples[i] = seed / 1073741824 - 1
  }
  sounds.forEach((key, i) => {
    const gain = ctx.createGain()
    gain.gain.value = 0.8 * 0.75
    const delay = ctx.createDelay(2 * sounds.length)
    delay.delayTime.value = i * 2
    gain.connect(delay).connect(ctx.destination)
    expect(expressiveSound(ctx, gain, noise, key, natural), key).toBe(true)
  })
  const pcm = (await ctx.startRendering()).getChannelData(0)
  sounds.forEach((key, i) => {
    const peak = pcm.subarray(i * 2 * rate, (i + 1) * 2 * rate).reduce((p, v) => Math.max(p, Math.abs(v)), 0)
    expect(peak, key).toBeGreaterThan(0.005)
    expect(peak, key).toBeLessThan(0.4)
  })
})
