import { defineConfig } from '@playwright/test';

const executablePath = process.env.PICKPROMPT_CHROMIUM;

export default defineConfig({
  testDir: 'test',
  timeout: 60_000,
  workers: 1,
  use: { browserName: 'chromium', launchOptions: executablePath ? { executablePath } : {} },
});
