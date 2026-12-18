// The dashboard is a frozen design reference. Apply the same editorial changes
// to both generators before selecting a stage by its index.
export function paceCampaign(days) {
  for (const [from, to, biome] of [
    [98, 99, 'forest'],
    [108, 109, 'village'],
    [116, 115, 'forest'],
    [150, 149, 'village'],
    [163, 157, 'river'],
    [171, 170, 'river'],
    [179, 178, 'river'],
  ]) {
    const source = days[from - 1].legs
    const index = source.findIndex((leg) => leg.biome === biome)
    if (index < 0) throw Error('Missing ' + biome + ' on day ' + from)
    const [leg] = source.splice(index, 1)
    const destination = days[to - 1].legs
    const order = ['village', 'forest', 'river', 'city']
    const before = destination.findIndex((other) => order.indexOf(other.biome) > order.indexOf(biome))
    destination.splice(before < 0 ? destination.length : before, 0, leg)
  }
  return days
}
