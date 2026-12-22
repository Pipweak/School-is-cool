import type { Model } from '../contracts'
import { chapterOf } from '../levels/chapters'
import { isEffect, soundBank } from './foley'
import { expressiveSound } from './expressive'
import { trialSound } from './trials'
import { busAudio } from './bus'
import waterKiss from './water-kiss.mp3'

// A: morning bells, B: snowfall, C: a waltzing river, D: the walk to school.
// Quarter-tone-free MIDI pitches, zero denotes a breath between phrases.
const tunes = [
  [
    76, 0, 79, 81, 83, 0, 79, 0, 74, 0, 76, 79, 81, 0, 0, 0, 72, 0, 76, 79, 81, 0, 79, 76, 74, 0, 71, 0, 72,
    0, 0, 0,
  ],
  [
    72, 0, 76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 72, 0, 0, 0, 69, 0, 72, 74, 76, 0, 79, 0, 74, 0, 71, 72, 74, 0,
    0, 0,
  ],
  [
    79, 0, 0, 76, 0, 74, 0, 0, 72, 0, 0, 67, 0, 0, 69, 0, 71, 0, 74, 0, 76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 0,
    0,
  ],
  [
    76, 79, 0, 83, 0, 81, 0, 79, 74, 0, 71, 0, 74, 0, 0, 0, 76, 0, 79, 0, 81, 83, 0, 86, 84, 0, 83, 81, 79, 0,
    0, 0,
  ],
  [
    79, 0, 76, 79, 84, 0, 83, 81, 79, 0, 74, 76, 79, 0, 0, 0, 81, 0, 84, 0, 88, 0, 86, 84, 83, 0, 79, 0, 84,
    0, 0, 0,
  ],
  // Woodwinds in the pines, river arpeggios, a bakery waltz and city syncopation.
  [
    72, 0, 79, 0, 83, 81, 79, 0, 74, 0, 76, 0, 79, 76, 74, 0, 69, 72, 76, 0, 81, 0, 79, 0, 77, 76, 72, 0, 71,
    0, 74, 0,
  ],
  [
    76, 0, 79, 84, 0, 79, 76, 0, 71, 74, 79, 0, 83, 0, 79, 0, 72, 76, 81, 84, 0, 81, 76, 0, 77, 81, 84, 0, 79,
    0, 74, 0,
  ],
  [
    79, 0, 76, 0, 72, 76, 79, 0, 74, 0, 71, 74, 0, 79, 74, 0, 76, 0, 72, 0, 69, 72, 76, 0, 77, 0, 76, 72, 0,
    74, 71, 0,
  ],
  [
    72, 0, 0, 79, 76, 0, 84, 0, 83, 79, 0, 74, 0, 79, 0, 0, 81, 0, 76, 0, 0, 72, 76, 79, 77, 0, 0, 81, 79, 0,
    74, 0,
  ],
]
const chords = [
  [48, 55, 64],
  [43, 50, 59],
  [45, 52, 60],
  [41, 48, 57],
  [48, 55, 64],
  [40, 47, 55],
  [41, 48, 57],
  [43, 50, 59],
]
const accents: Record<string, number[]> = {
  routeStart: [76, 81, 83],
  routeTravel: [72, 79],
  routeArrival: [79, 84],
  routeCheck: [76, 83],
  tap: [76, 84],
  back: [76, 69],
  hint: [79, 83, 86],
  win: [72, 76, 79, 84, 88],
  ending: [72, 76, 79, 84, 83, 79, 84, 88, 91, 96],
  focus: [81],
  bus: [67, 72, 76, 79],
  tunnel: [72, 60, 67],
  pickup: [84, 88, 91],
}
export function soundtrack() {
  const coach = busAudio()
  let natural: AudioBuffer | undefined
  let loadingNatural = false
  function loadNatural(context: AudioContext) {
    if (natural || loadingNatural) return
    loadingNatural = true
    void fetch(waterKiss)
      .then((response) => response.arrayBuffer())
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => {
        natural = buffer
      })
      .catch(() => {
        /* Synthesized cues still work if the file is unavailable. */
      })
      .finally(() => {
        loadingNatural = false
      })
  }
  let busPlayed = false
  const select = soundBank()
  let ctx: AudioContext | undefined, master: GainNode, music: GainNode, fx: GainNode
  let model: Model | undefined,
    timer: number | undefined,
    beat = 0,
    track = -1,
    time = 0
  let noise: AudioBuffer
  function connect(to: AudioNode) {
    const node = ctx!.createGain()
    node.connect(to)
    return node
  }
  function ring(
    to: GainNode,
    note: number,
    start: number,
    volume: number,
    length: number,
    type: OscillatorType = 'sine',
  ) {
    const oscillator = ctx!.createOscillator()
    const amp = connect(to)
    oscillator.type = type
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)
    amp.gain.setValueAtTime(0, start)
    amp.gain.linearRampToValueAtTime(volume, start + 0.009)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(amp)
    oscillator.onended = () => {
      oscillator.disconnect()
      amp.disconnect()
    }
    oscillator.start(start)
    oscillator.stop(start + length + 0.01)
  }
  function brush(to: GainNode, start: number, length: number, cut: number, vol: number) {
    const source = ctx!.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = ctx!.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(cut, start)
    filter.frequency.exponentialRampToValueAtTime(cut * 0.35, start + length)
    const amp = connect(to)
    amp.gain.setValueAtTime(0, start)
    amp.gain.linearRampToValueAtTime(vol, start + length * 0.18)
    amp.gain.linearRampToValueAtTime(0, start + length)
    source.connect(filter).connect(amp)
    source.onended = () => {
      source.disconnect()
      filter.disconnect()
      amp.disconnect()
    }
    source.start(start)
    source.stop(start + length)
  }
  function tick() {
    if (!ctx || track < 0 || ctx.state !== 'running') return
    if (time < ctx.currentTime) time = ctx.currentTime + 0.015
    while (time < ctx.currentTime + 0.13) {
      const chord = chords[Math.floor(beat / 8) % 8]
      const offset = track === 2 ? 5 : track === 3 ? 2 : 0
      const pitch = tunes[track][beat % 32]
      if (pitch && beat % 64 < 32) {
        ring(music, pitch + offset, time, 0.09, 0.85, 'triangle')
        ring(music, pitch + offset + 12, time, 0.019, 0.36)
      }
      if (beat % 2 === 0) ring(music, chord[[0, 1, 2, 1][(beat / 2) % 4]] + offset, time, 0.072, 1.3)
      if (beat % 32 === 0) brush(music, time, 3.1, 780, 0.022)
      if (beat % 64 === 47 || beat % 64 === 48) ring(music, 96 + (beat % 2) * 4, time, 0.024, 0.18)
      beat = (beat + 1) % 128
      time += [0.24, 0.29, 0.325, 0.245, 0.232, 0.27, 0.235, 0.29, 0.21][track]
    }
  }
  function update(m: Model) {
    model = m
    if (!ctx) return
    const p = m.settings
    const play = m.screen === 'play' || m.screen === 'tutorial'
    if (play && !p.mute && (m.level.tidalBank || m.level.sluice || m.level.room === 'grandma'))
      loadNatural(ctx)
    if (play && m.level.next && !p.mute && p.effects && !p.reduced) coach.load(ctx)
    if (!play || p.mute || !m.transferring) coach.stop(ctx)
    const target =
      document.hidden || p.mute || m.screen === 'pause' || m.screen === 'result'
        ? -1
        : play
          ? chapterOf(m.level.id).track
          : 0
    master.gain.setTargetAtTime(p.mute || document.hidden ? 0 : p.master / 100, ctx.currentTime, 0.01)
    fx.gain.setTargetAtTime(p.fx / 100, ctx.currentTime, 0.01)
    music.gain.setTargetAtTime(target < 0 ? 0 : p.music / 100, ctx.currentTime, 0.04)
    if (target !== track) {
      track = target
      window.clearInterval(timer)
      if (track >= 0) {
        time = ctx.currentTime + 0.1
        beat = 0
        tick()
        timer = window.setInterval(tick, 80)
      }
    }
  }
  function unlock() {
    if (!window.AudioContext || document.hidden) return
    if (!ctx) {
      try {
        ctx = new AudioContext()
      } catch {
        return
      }
      master = connect(ctx.destination)
      fx = connect(master)
      music = connect(master)
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      if (model) update(model)
    }
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  }
  function sound(name: string, distance = 1) {
    if (!ctx || model?.settings.mute || document.hidden) return
    if (expressiveSound(ctx, fx, noise, name, natural)) return
    if (name.startsWith('trial:')) return trialSound(ctx, fx, noise, name.slice(6), distance)
    const now = ctx.currentTime + 0.005
    if (name.startsWith('route')) {
      if (name === 'routeTravel') {
        busPlayed = !!model?.settings.effects && !model.settings.reduced && coach.play(ctx, fx)
        if (busPlayed) return
      }
      if (name === 'routeArrival' && busPlayed) {
        busPlayed = false
        return
      }
      if (name === 'routeTravel') brush(fx, now, 0.6, 3600, 0.065)
      accents[name]?.forEach((note, i) => {
        ring(fx, note, now + i * 0.09, 0.075, 0.42)
        ring(fx, note + 12, now + i * 0.09, 0.016, 0.17)
      })
      return
    }
    if (name === 'morning') {
      if (distance === 0) {
        ring(fx, 79, now, 0.056, 0.32)
        ring(fx, 86, now + 0.1, 0.039, 0.45)
      } else if (distance === 1) {
        for (const [pitch, delay] of [
          [84, 0],
          [79, 0.22],
        ]) {
          ring(fx, pitch, now + delay, 0.056, 0.87)
          ring(fx, pitch + 12, now + delay, 0.013, 0.4)
          ring(fx, pitch + 19, now + delay, 0.006, 0.16)
        }
      } else if (distance === 2) {
        for (let i = 0; i < 4; i++) brush(fx, now + i * 0.075, 0.19, 2900 + i * 350, 0.046)
      } else {
        brush(fx, now, 0.45, 3500, 0.04)
        ring(fx, 79, now + 0.05, 0.008, 0.36)
      }
      return
    }
    if (name === 'school') {
      // Two short bursts of a mechanical school bell, with overlapping metal partials.
      for (const offset of [0, 0.76]) {
        for (let i = 0; i < 6; i++) {
          const at = now + offset + i * 0.078
          ring(fx, 87 + (i % 2) * 0.18, at, 0.095, 0.34)
          ring(fx, 99.6, at, 0.038, 0.25)
          ring(fx, 106.2, at, 0.015, 0.18)
        }
      }
      return
    }
    if (isEffect(name)) {
      const { take, cents, gain, scale } = select(name, distance)
      for (const [delay, duration, hz, volume] of take.noise)
        brush(fx, now + delay * scale, duration * scale, hz * 2 ** (cents / 1200), volume * gain)
      for (const [delay, duration, note, volume] of take.tones ?? [])
        ring(
          fx,
          note + cents / 100,
          now + delay,
          volume * gain,
          duration,
          name === 'wall' || name === 'blocked' ? 'triangle' : 'sine',
        )
    } else
      accents[name]?.forEach((note, i) => {
        const fanfare = name === 'win' || name === 'ending'
        const start = now + i * (fanfare ? 0.115 : 0.06)
        ring(fx, note, start, name === 'focus' ? 0.025 : 0.115, fanfare ? 0.85 : 0.24)
        if (fanfare) ring(fx, note + 12, start, 0.032, 0.42)
      })
  }
  return {
    unlock,
    update,
    sound,
    hide() {
      if (ctx) void ctx.suspend().catch(() => {})
    },
  }
}
