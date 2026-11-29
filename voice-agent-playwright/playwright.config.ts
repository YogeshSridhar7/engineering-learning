import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 400_000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'html',
  use: {
    headless: true,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'e2e',
      testMatch: '**/e2e/**/*.spec.ts',
      use: {
        browserName: 'chromium',
        storageState: 'playwright/.auth/user.json',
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
