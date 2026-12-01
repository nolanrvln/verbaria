import { defineConfig, devices } from '@playwright/test'

const PORT = 4175
const CI = Boolean(process.env.CI)

export default defineConfig({
  testDir: 'tests/e2e',
  retries: CI ? 1 : 0,
  reporter: CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/verbaria/`,
    trace: 'retain-on-failure'
  },
  // Chromium en émulation mobile (Android).
  projects: [{ name: 'android-chromium', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/verbaria/`,
    reuseExistingServer: !CI,
    timeout: 120_000
  }
})
