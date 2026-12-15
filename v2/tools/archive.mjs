import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
const dev = process.argv.includes('--notices-only')
if (!dev) {
  await mkdir('dist/v1', { recursive: true })
  await copyFile('../v1/index.html', 'dist/v1/index.html')
}
const notices = await Promise.all(
  ['phaser', '@fontsource/press-start-2p', '@fontsource/nunito'].map(
    async (name) =>
      name +
      '\n' +
      (await readFile('node_modules/' + name + '/LICENSE' + (name === 'phaser' ? '.md' : ''), 'utf8')),
  ),
)
await writeFile((dev ? 'public' : 'dist') + '/licenses.txt', notices.join('\n\n'))
