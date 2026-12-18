import { ice } from './ice'
import { snow } from './snow'
import { wind } from './wind'
import { gates } from './gates'
import { bus, bridges, errands, traffic } from './act2'

// A chapter is an ordered part of the campaign. Its setting and music can
// return later, independently of chapter number or number of puzzles.
const village = [
  { key: 'ice', boards: ice, district: 'homes', track: 1, title: 'first' },
  { key: 'snow', boards: snow, district: 'snowfall', track: 2, title: 'second' },
  { key: 'wind', boards: wind, district: 'hills', track: 3, title: 'third' },
  { key: 'gates', boards: gates, district: 'square', track: 4, title: 'fourth' },
] as const
const catalog = [
  ...village.map((part) => ({ ...part, act: 1 })),
  { act: 2, key: 'bus', boards: bus, district: 'woods', track: 5, title: 'fifth' },
  { act: 2, key: 'bridges', boards: bridges, district: 'banks', track: 6, title: 'sixth' },
  { act: 2, key: 'errands', boards: errands, district: 'bakery', track: 7, title: 'seventh' },
  { act: 2, key: 'traffic', boards: traffic, district: 'streets', track: 8, title: 'eighth' },
] as const

export const chapters = catalog.map((item, index) => {
  const count = item.boards.length
  const start = 1 + catalog.slice(0, index).reduce((sum, c) => sum + c.boards.length, 0)
  return { ...item, count, number: index + 1, start, end: start + count - 1 }
})
export const villageLength = chapters[village.length - 1].end
export const campaignLength = chapters.at(-1)!.end
export function chapterOf(id: number) {
  const part = chapters.find((c) => id >= c.start && id <= c.end)
  if (!part) throw Error('Unknown campaign position ' + id)
  return part
}
export const chapter = (id: number) => chapterOf(id).number
