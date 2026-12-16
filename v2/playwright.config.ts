import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 150000,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4177',
    locale: 'fr-CA',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4177 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4177',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', viewport: { width: 1366, height: 768 } } },
    { name: 'webkit', use: { browserName: 'webkit', viewport: { width: 1280, height: 800 } } },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        viewport: { width: 1280, height: 720 },
        // Avoid continuously capturing the animated canvas on software-rendered
        // runners. Keep the action log, DOM snapshots and explicit screenshots.
        trace: { mode: 'retain-on-failure', screenshots: false },
      },
    },
    { name: 'phone', use: { ...devices['Pixel 5'], locale: 'fr-CA' } },
    { name: 'ios', use: { ...devices['iPhone 13'], locale: 'en-CA' } },
  ],
})
