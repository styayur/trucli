import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './extension/e2e',
  workers: 1,
  timeout: 30000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { trace: 'retain-on-failure' },
});
