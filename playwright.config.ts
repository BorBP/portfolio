import { defineConfig } from '@playwright/test'

// Astro admite un solo preview por proyecto: mismo puerto que .claude/launch.json.
const port = 4329

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${port}`, channel: process.env.CI ? undefined : 'chrome' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'small', use: { viewport: { width: 320, height: 640 }, hasTouch: true } },
  ],
  webServer: {
    command: `bun run preview --port ${port}`,
    port,
    reuseExistingServer: !process.env.CI,
  },
})
