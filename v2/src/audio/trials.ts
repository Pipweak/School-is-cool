export function trialSound(
  ac: AudioContext,
  master: GainNode,
  noiseBuf: AudioBuffer,
  name: string,
  dur: number,
) {
  const now = ac.currentTime,
    pitch = 0.974 + Math.random() * 0.052
  function env(
    typ: 'sine' | 'triangle' | 'noise',
    f: number,
    b: number,
    ms: number,
    amp: number,
    after = 0,
    attack = 6,
  ) {
    const t = now + 0.008 + after * 0.001,
      len = ms * 0.001
    let src: AudioScheduledSourceNode, node: OscillatorNode | BiquadFilterNode
    if (typ === 'noise') {
      const sample = ac.createBufferSource()
      sample.buffer = noiseBuf
      sample.loop = true
      src = sample
      node = ac.createBiquadFilter()
      node.type = 'bandpass'
      node.Q.value = 0.72
      src.connect(node)
    } else {
      node = ac.createOscillator()
      node.type = typ
      src = node
    }
    const mod = name === 'hi' || name === 'end' ? 1 : pitch
    node.frequency.setValueAtTime(f * mod, t)
    node.frequency.exponentialRampToValueAtTime(b * mod, t + len)
    const vol = ac.createGain()
    vol.gain.setValueAtTime(0.0001, t)
    vol.gain.linearRampToValueAtTime(amp, t + attack * 0.001)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + len)
    node.connect(vol)
    vol.connect(master)
    if (typ === 'noise') (src as AudioBufferSourceNode).start(t, Math.random())
    else src.start(t)
    src.stop(t + len + 0.01)
  }
  const n = (...args: [number, number, number, number, number?, number?]) => env('noise', ...args),
    o = (...args: [number, number, number, number, number?, number?]) => env('sine', ...args),
    k = (...args: [number, number, number, number, number?, number?]) => env('triangle', ...args)
  switch (name) {
    case 'bollards':
      n(4600, 1700, 60, 0.142)
      o(1590, 1000, 49, 0.047, 1)
      k(495, 413, 86, 0.067, 14)
      n(3550, 1380, 86, 0.092)
      o(1330, 1050, 69, 0.037, 4)
      n(3400, 650, dur * 1.1, 0.13, 15, dur * 0.24)
      n(1060, 2460, dur, 0.08, 0, dur * 0.36)
      o(250, 138, dur, 0.038, 10, 50)
      for (const t of [dur - 38, dur]) {
        n(1750, 595, 100, 0.119, t, 9)
        k(385, 190, 122, 0.069, t)
        o(948, 842, 154, 0.026, t + 8)
      }
      break
    case 'snow':
      o(164, 58, 220, 0.26)
      n(820, 200, 360, 0.59)
      n(3750, 870, 510, 0.32, 55, 52)
      for (let i = 0; i < 5; i++) n(3350, 1700, 100, 0.095, 150 + i * 48)
      break
    case 'crate':
      k(235, 117, 150, 0.16)
      n(820, 235, 200, 0.25)
      break
    case 'lift':
      k(1170, 800, 56, 0.083, 35)
      o(620, 325, 80, 0.13, 42)
      n(690, 170, 615, 0.27, 78, 90)
      k(265, 117, 540, 0.103, 85, 112)
      for (let i = 0; i < 7; i++) n(1500, 650, 70, 0.086, 100 + i * 52)
      o(170, 66, 205, 0.27, 495)
      n(886, 220, 160, 0.37, 498)
      ;[16, 39, 103, 164, 219, 269, 319, 372, 435, 514, 541].forEach((at, i) => {
        const f = [2080, 2630, 1820, 2350, 1980, 2210, 1910, 2450, 1890, 2310, 2830][i]
        const g = i < 2 ? 0.95 : i === 10 ? 0.85 : i % 2 ? 0.52 : 0.65
        n(6700, 2170, 48, 0.155 * g, at, 1)
        o(f, f * 0.993, i === 10 ? 305 : 110, 0.072 * g, at, 1)
        o(f * 1.557, f * 1.55, 92, 0.049 * g, at + 2, 1)
        o(f * 2.32, f * 2.31, 57, 0.025 * g, at + 4, 1)
      })
      break
    case 'wood':
    case 'block':
      k(name === 'wood' ? 486 : 270, 205, 142, 0.2)
      o(812, 700, 75, 0.09)
      n(1900, 580, 94, 0.23)
      n(5200, 1600, 210, 0.123, 36)
      break
    case 'catch':
      o(710, 231, 156, 0.14)
      n(3400, 700, 132, 0.115)
      break
    case 'pull': {
      const rise = dur
      k(280, 745, rise + 26, 0.065, 0, rise - 12)
      n(1200, 3300, rise + 42, 0.049, 0, rise - 22)
      break
    }
    case 'snap':
      n(5500, 1850, 55, 0.32, 0, 1)
      k(1430, 420, 71, 0.175, 0, 1)
      o(2180, 890, 44, 0.08, 1, 1)
      if (dur > 1) {
        n(1800, 5100, 175, 0.12, 20, 35)
        n(4350, 1960, 141, 0.088, 109, 15)
      }
      break
    case 'land':
      n(4600, 1250, 130, 0.2)
      o(240, 440, 164, 0.15, 54)
      n(870, 1640, 310, 0.18, 43)
      break
    case 'drift':
      n(1560, 470, 494, 0.245, 0, 58)
      o(297, 520, 109, 0.085, 140)
      o(401, 640, 94, 0.068, 240)
      n(2450, 1330, 170, 0.18, 331)
      break
    case 'paws':
      for (let a = 10, i = 0; a < dur - 24; a += 106, i++) {
        const f = 0.89 + Math.random() * 0.22,
          g = i % 2 ? 0.86 : 1
        n(3650 * f, 1580 * f, 158, 0.12 * g, a, 18)
        n(6100 * f, 3300 * f, 108, 0.056 * g, a + 12, 12)
        n(2600 * f, 4500 * f, 85, 0.037 * g, a + 33, 15)
      }
      n(4750, 2150, 209, 0.077, dur - 32, 31)
      break
    case 'hi':
    case 'end':
      ;(name === 'hi' ? [523.25, 659.26] : [659.26, 783.99, 1046.5]).forEach((f, i) => {
        o(f, f, 530, 0.137, i * 119)
        o(2 * f, 2 * f, 280, 0.043, i * 119)
        k(f / 2, f / 2, 322, 0.042, i * 119)
      })
      break
  }
}
