import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
export default defineConfig({
  base: process.env.SITE_BASE || './',
  build: { chunkSizeWarningLimit: 1700 },
  test: {
    projects: [
      { test: { name: 'logic', include: ['tests/unit/**/*.test.ts'] } },
      {
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.test.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              launchOptions: { args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] },
            }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      thresholds: { branches: 85, statements: 85, 'src/core/**/*.ts': { branches: 95 } },
    },
  },
})
