const waterGain = 10 ** (-3 / 20)

// One-shot sounds. All timings are relative to contact on the board, in seconds.
// Use the same effects gain, mute and output as the other game sounds.
export function expressiveSound(
  ctx: BaseAudioContext,
  fx: GainNode,
  noise: AudioBuffer,
  name: string,
  natural?: AudioBuffer,
) {
  const start = ctx.currentTime + 0.005
  // Four isolated, gain-matched clips in a single mono file. The final
  // slice includes the lead-in to the kiss so it lands on the cheek.
  function recorded(offset: number, length: number, delay = 0) {
    if (!natural) return false
    const src = ctx.createBufferSource()
    src.buffer = natural
    if (name === 'grandma') src.connect(fx)
    else {
      const water = ctx.createGain()
      water.gain.value = waterGain
      src.connect(water).connect(fx)
    }
    src.start(start + delay, offset, length)
    return true
  }
  function sound(
    at: number,
    hz: number,
    end: number,
    duration: number,
    level: number,
    type: 'sine' | 'triangle' | 'noise',
    q = 1,
  ) {
    const time = start + at
    const gain = ctx.createGain()
    const src = type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
    let freq: AudioParam
    if ('buffer' in src) {
      src.buffer = noise
      src.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = q
      freq = filter.frequency
      src.connect(filter).connect(gain)
    } else {
      src.type = type === 'triangle' ? 'triangle' : 'sine'
      freq = src.frequency
      src.connect(gain)
    }
    freq.setValueAtTime(hz, time)
    freq.exponentialRampToValueAtTime(end, time + duration)
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(level * 0.78, time + Math.min(0.022, duration * 0.2))
    gain.gain.exponentialRampToValueAtTime(0.00005, time + duration)
    gain.connect(fx)
    src.start(time)
    src.stop(time + duration + 0.01)
  }
  const n = (at: number, hz: number, end: number, len: number, g: number, q = 1) =>
    sound(at, hz, end, len, g, 'noise', q)
  const t = (at: number, hz: number, end: number, len: number, g: number) =>
    sound(at, hz, end, len, g, 'triangle')
  function bell(at: number, hz: number, len = 0.31, g = 0.054) {
    sound(at, hz, hz, len, g, 'sine')
    sound(at + 0.014, hz * 2, hz * 2, len * 0.56, g * 0.18, 'sine')
  }
  function seq(at: number, notes: number[], rate = 0.095, len = 0.32) {
    notes.forEach((hz, i) => bell(at + i * rate, hz, len))
  }
  function tap(at: number, hz: number) {
    n(at, 1640, 620, 0.071, 0.16)
    t(at, hz, hz * 0.56, 0.088, 0.068)
  }
  switch (name) {
    case 'snow':
      n(0, 1950, 490, 0.31, 0.23)
      n(0.06, 4100, 1410, 0.17, 0.19)
      n(0.17, 2800, 950, 0.21, 0.13)
      break
    case 'switch':
      tap(0, 515)
      n(0.07, 850, 330, 0.28, 0.19)
      tap(0.28, 303)
      seq(0.1, [783, 1046], 0.17)
      break
    case 'crate':
      tap(0, 280)
      n(0, 1100, 450, 0.31, 0.2)
      n(0.04, 2950, 1450, 0.22, 0.09)
      for (let i = 0; i < 3; i++) t(0.02 + i * 0.056, 365 + i * 15, 280, 0.075, 0.026)
      tap(0.19, 220)
      break
    case 'spring':
      t(0, 340, 158, 0.14, 0.083)
      t(0.12, 158, 810, 0.23, 0.075)
      t(0.31, 810, 490, 0.17, 0.035)
      bell(0.34, 1046, 0.24, 0.025)
      break
    case 'tunnel':
      n(0, 2600, 390, 0.23, 0.21)
      n(0.18, 500, 3280, 0.35, 0.17)
      for (let i = 0; i < 3; i++) {
        t(i * 0.09, 553, 263, 0.28, 0.055 / (i + 1))
        t(0.16 + i * 0.09, 263, 658, 0.27, 0.05 / (i + 1))
      }
      break
    case 'turnstile':
      tap(0, 420)
      n(0.05, 620, 990, 0.28, 0.15)
      tap(0.13, 510)
      tap(0.24, 326)
      tap(0.32, 468)
      break
    case 'sail':
      n(0, 720, 1450, 0.84, 0.18)
      for (let i = 0; i < 4; i++) n(0.06 + i * 0.13, 1650, 850, 0.27, 0.11)
      break
    case 'board':
    case 'dock':
      tap(0, name === 'dock' ? 229 : 314)
      n(0.02, 2200, 680, 0.34, 0.21)
      t(0.04, 340, 620, 0.09, 0.036)
      t(0.13, 500, 900, 0.09, 0.03)
      tap(0.23, 412)
      break
    case 'routeEbb':
    case 'routeWater':
      if (recorded(name === 'routeEbb' ? 1.5 : 0, 1.5)) break
      n(0, 530, 1500, 0.83, 0.2 * waterGain)
      n(0.34, 2500, 640, 0.7, 0.18 * waterGain)
      for (let i = 0; i < 4; i++) t(i * 0.144, 295 + i * 70, 400 + i * 120, 0.085, 0.023 * waterGain)
      break
    case 'sluice':
      for (let i = 0; i < 5; i++) tap(i * 0.064, 320 + i * 26)
      if (!recorded(3, 1.2, 0.15)) {
        n(0.18, 420, 1520, 0.65, 0.24 * waterGain)
        n(0.46, 2200, 680, 0.34, 0.21 * waterGain)
      }
      tap(0.76, 210)
      break
    case 'traffic':
      n(0, 320, 1060, 0.68, 0.2)
      n(0.26, 1290, 440, 0.51, 0.14)
      t(0.06, 156, 87, 0.71, 0.05)
      break
    case 'green':
      tap(0, 840)
      seq(0.05, [783, 1047], 0.08, 0.17)
      break
    case 'home':
      n(0, 700, 3850, 0.34, 0.23, 2)
      for (let i = 0; i < 10; i++) n(i * 0.022, 920 + i * 165, 1100 + i * 156, 0.016, 0.11, 4)
      tap(0.29, 760)
      break
    case 'bakery':
      for (let i = 0; i < 5; i++) n(i * 0.073, 1800 + i * 350, 3500, 0.12, 0.13)
      seq(0.34, [1175, 1568])
      break
    case 'cafe':
      tap(0, 1190)
      bell(0.01, 1640, 0.29, 0.053)
      bell(0.014, 2370, 0.2, 0.021)
      tap(0.13, 867)
      break
    case 'grandma':
      if (recorded(4.25, 0.71)) break
      n(0, 3160, 760, 0.37, 0.13)
      seq(0.21, [659, 784, 988, 1319], 0.14, 0.46)
      break
    case 'library':
      n(0, 1250, 4150, 0.35, 0.17)
      n(0.21, 3980, 870, 0.38, 0.13)
      tap(0.5, 420)
      break
    case 'locker':
      for (const at of [0, 0.32]) {
        tap(at, 380)
        bell(at, 925, 0.11, 0.045)
        bell(at + 0.018, 1870, 0.12, 0.022)
        n(at, 740, 1150, 0.14, 0.18)
      }
      break
    case 'chime':
      seq(0, [1319, 1760], 0.105, 0.46)
      break
    case 'blueDoor':
      tap(0, 470)
      n(0.02, 560, 1760, 0.34, 0.15)
      seq(0.08, [880, 1175], 0.09)
      tap(0.56, 530)
      break
    case 'door':
      tap(0, 470)
      n(0.02, 560, 1160, 0.34, 0.14)
      tap(0.37, 530)
      break
    case 'select':
      seq(0, [784, 988])
      break
    case 'locked':
      tap(0, 380)
      tap(0.08, 420)
      break
    case 'press':
      tap(0, 484)
      tap(0.08, 718)
      bell(0.11, 1047, 0.15, 0.03)
      break
    case 'hint':
      seq(0, [884, 1175, 1568, 1760], 0.096, 0.39)
      break
    case 'undo':
      tap(0, 520)
      n(0, 850, 2400, 0.45, 0.14)
      t(0.02, 520, 960, 0.36, 0.05)
      break
    case 'retry':
      tap(0, 550)
      seq(0.09, [987, 784, 659, 523], 0.09)
      n(0.12, 1280, 300, 0.38, 0.12)
      break
    case 'pause':
      tap(0, 414)
      t(0.1, 655, 327, 0.35, 0.048)
      bell(0.34, 392, 0.39, 0.028)
      break
    case 'win':
    case 'record':
    case 'ending':
      seq(
        0,
        name === 'ending' ? [523, 659, 784, 988, 880, 1047, 1319, 1568] : [523, 659, 784, 1047, 1319],
        0.128,
        0.48,
      )
      bell(0.01, 1047, 0.66, 0.045)
      bell(0.04, 2099, 0.48, 0.016)
      seq(0.01, [262, 330, 392, 523], 0.26, 0.52)
      if (name !== 'win') seq(0.86, [1319, 1568, 2093], 0.116, 0.39)
      break
    default:
      return false
  }
  return true
}
