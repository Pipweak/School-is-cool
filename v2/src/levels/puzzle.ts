import type { Level } from '../contracts'

// Keys identify a specific layout. Reordering or renaming a board keeps its
// key. Replacing a board with a different puzzle requires a fresh key.
export function puzzle(
  key: string,
  optimal: number,
  fr: string,
  en: string,
  layout: string,
  cue?: [string, string],
): Omit<Level, 'id'> & { key: string } {
  return { key, optimal, title: [fr, en], rows: layout.split('/'), cue }
}
