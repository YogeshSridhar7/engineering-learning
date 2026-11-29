import { defineConfig } from '@playwright/test'

const port = 3012
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './api-testing',
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev:server',
    url: `${baseURL}/api/health`,
    env: { PORT: String(port), HOST: '127.0.0.1' },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
