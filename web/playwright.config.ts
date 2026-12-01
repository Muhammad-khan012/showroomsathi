import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    channel: 'chrome', // Fallback to 'msedge' if chrome not found
    headless: true,
  },
});
