import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1366, height: 700 },
    baseURL: 'http://localhost:8123',
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
  },
  webServer: {
    command: 'node scripts/serve.js',
    env: { PORT: '8123' },
    url: 'http://localhost:8123',
    reuseExistingServer: false,
  },
});
