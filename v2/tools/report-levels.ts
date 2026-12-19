import { levels } from '../src/levels'
import { totalMoves } from '../src/contracts'
import { stages, review } from './adventure'
const id = Number(process.argv[2] ?? 0)
if (process.argv[2] && !levels[id - 1]) throw Error('Specify a level from 1 to ' + levels.length)
for (const day of levels.filter((l) => !id || l.id === id)) {
  console.log(day.id, day.title[0], totalMoves(day), 'glissades')
  if (!id) continue
  for (const board of stages(day)) {
    const { stats, moves, removal } = review(board)
    console.log(
      board.room ?? board.biome,
      board === day.alternate ? '(alternative)' : '',
      moves.length,
      'glissades ·',
      stats.losing,
      'impasses',
    )
    console.log(board.rows.join('\n'))
    console.log(moves.join(' → '))
    console.table(removal)
  }
}
