import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

function npm(...args) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

if (!existsSync('node_modules/vite/bin/vite.js')) npm('ci')

if (process.platform === 'win32' && !process.env.BROWSER) {
  const chrome = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
    .filter(Boolean)
    .map((base) => join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    .find(existsSync)
  if (chrome) process.env.BROWSER = chrome
}

const page = process.argv.includes('--debug-game') ? '/atlas.html' : '/'
npm('run', 'dev', '--', '--host', '127.0.0.1', '--port', '4173', '--open', page)
