// Offsets and durations are seconds. Noises specify filter Hz, tones use MIDI pitches.
type Voice = [offset: number, length: number, pitch: number, gain: number]
interface Take {
  noise: Voice[]
  tones?: Voice[]
}
type Trio = [Take, Take, Take]

export const effects = {
  slide: [
    {
      noise: [
        [0, 1, 4700, 0.15],
        [0.12, 0.75, 2400, 0.042],
      ],
    },
    {
      noise: [[0, 1, 5800, 0.14]],
      tones: [
        [0.016, 0.13, 91, 0.018],
        [0.079, 0.09, 98, 0.011],
      ],
    },
    {
      noise: [
        [0, 1, 3500, 0.14],
        [0, 0.19, 6450, 0.07],
        [0.54, 0.33, 5100, 0.06],
      ],
    },
  ],
  wall: [
    { noise: [[0, 0.12, 2600, 0.17]], tones: [[0, 0.15, 54, 0.15]] },
    {
      noise: [
        [0, 0.08, 3200, 0.15],
        [0.084, 0.065, 2700, 0.09],
      ],
      tones: [
        [0, 0.105, 60, 0.12],
        [0.082, 0.1, 55, 0.07],
      ],
    },
    {
      noise: [[0, 0.065, 4600, 0.21]],
      tones: [
        [0, 0.095, 57, 0.14],
        [0.008, 0.06, 69, 0.052],
      ],
    },
  ],
  snow: [
    { noise: [[0, 0.19, 1080, 0.22]], tones: [[0, 0.12, 48, 0.085]] },
    {
      noise: [
        [0, 0.13, 1650, 0.17],
        [0.025, 0.035, 4700, 0.085],
        [0.061, 0.05, 3650, 0.07],
      ],
    },
    {
      noise: [
        [0, 0.1, 1950, 0.14],
        [0.036, 0.17, 850, 0.21],
      ],
      tones: [[0.022, 0.13, 51, 0.065]],
    },
  ],
  wind: [
    {
      noise: [
        [0, 0.34, 1450, 0.12],
        [0.06, 0.28, 2300, 0.065],
      ],
    },
    {
      noise: [
        [0, 0.14, 2650, 0.1],
        [0.076, 0.28, 1820, 0.15],
      ],
      tones: [[0.064, 0.18, 79, 0.018]],
    },
    {
      noise: [[0, 0.32, 2100, 0.11]],
      tones: [
        [0.022, 0.21, 83, 0.02],
        [0.091, 0.23, 86, 0.022],
      ],
    },
  ],
  switch: [
    {
      noise: [[0, 0.04, 3700, 0.13]],
      tones: [
        [0, 0.06, 67, 0.085],
        [0.042, 0.12, 79, 0.065],
      ],
    },
    {
      noise: [
        [0, 0.036, 2300, 0.16],
        [0.055, 0.04, 4200, 0.11],
      ],
      tones: [
        [0, 0.07, 62, 0.09],
        [0.055, 0.1, 74, 0.06],
      ],
    },
    {
      noise: [[0, 0.054, 3100, 0.13]],
      tones: [
        [0, 0.09, 71, 0.08],
        [0.025, 0.15, 83, 0.046],
        [0.026, 0.067, 90, 0.024],
      ],
    },
  ],
  blocked: [
    { noise: [[0, 0.061, 2150, 0.108]], tones: [[0, 0.085, 47, 0.088]] },
    {
      noise: [
        [0, 0.09, 1270, 0.14],
        [0.033, 0.052, 2600, 0.068],
      ],
    },
    { noise: [[0, 0.11, 3300, 0.11]], tones: [[0.03, 0.065, 50, 0.067]] },
  ],
} satisfies Record<string, Trio>

export type Effect = keyof typeof effects
export function isEffect(name: string): name is Effect {
  return Object.hasOwn(effects, name)
}

// Shuffle each family independently, including across successive bags of three.
export function soundBank(random = Math.random) {
  const bags = new Map<Effect, Take[]>()
  const last = new Map<Effect, Take>()
  return (name: Effect, distance: number) => {
    let bag = bags.get(name)
    if (!bag?.length) {
      bag = [...effects[name]]
      bags.set(name, bag)
    }
    const choices = bag.filter((item) => item !== last.get(name))
    const take = choices[Math.floor(random() * choices.length)]
    bag.splice(bag.indexOf(take), 1)
    last.set(name, take)
    const cents = (random() - 0.5) * 36
    const gain = 0.96 + random() * 0.08
    // Slide noise offsets and lengths are fractions of the actual glide.
    const scale = name === 'slide' ? Math.min(1, 0.102 + 0.042 * distance) : 1
    return { take, cents, gain, scale }
  }
}
