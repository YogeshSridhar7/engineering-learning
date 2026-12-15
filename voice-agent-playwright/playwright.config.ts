import { defineConfig } from '@playwright/test';
import { authStatePath } from './utils/auth-state';

export default defineConfig({
  testDir: '.',
  timeout: 80_000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'html',
  use: {
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      slowMo: Number(process.env.PLAYWRIGHT_SLOW_MO_MS ?? 0),
    },
  },
  projects: [
    {
      name: 'e2e',
      testMatch: '**/e2e/**/*.spec.ts',
      use: {
        browserName: 'chromium',
        storageState: authStatePath,
      },
    },
    {
      name: 'api-testing',
      testMatch: '**/api-testing/**/*.spec.ts',
      use: {
        storageState: undefined,
        trace: 'off',
      },
    },
  ],
});
