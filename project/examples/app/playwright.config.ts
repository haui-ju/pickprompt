import { defineConfig } from '@playwright/test';

const executablePath = process.env.PICKPROMPT_CHROMIUM;

export default defineConfig({
  testDir: 'test',
  testMatch: '**/*.spec.ts',
  timeout: 30_000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:3100',
    browserName: 'chromium',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: 'pnpm --dir ../.. dev',
    url: 'http://localhost:3100',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
