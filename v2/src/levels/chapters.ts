// One map page per short section. The acts open at 1, 46, 86, 126 and 166.
const pages = [
  [1, 1, 'homes', 1, 'first'],
  [16, 1, 'snowfall', 2, 'second'],
  [31, 1, 'square', 4, 'third'],
  [46, 2, 'woods', 5, 'fifth'],
  [66, 2, 'hills', 3, 'grove'],
  [86, 3, 'banks', 6, 'sixth'],
  [102, 3, 'banks', 3, 'crossing'],
  [126, 4, 'streets', 8, 'eighth'],
  [146, 4, 'bakery', 7, 'boulevard'],
  [166, 5, 'streets', 4, 'fourth'],
] as const
export const campaignLength = 180
export const chapters = pages.map(([start, act, district, track, title], i) => {
  const end = (pages[i + 1]?.[0] ?? campaignLength + 1) - 1
  return { start, act, district, track, title, key: title, end, count: end - start + 1, number: i + 1 }
})
export const villageLength = 45
export function chapterOf(id: number) {
  const part = chapters.find((c) => id >= c.start && id <= c.end)
  if (!part) throw Error('Unknown campaign position ' + id)
  return part
}
export const chapter = (id: number) => chapterOf(id).number
