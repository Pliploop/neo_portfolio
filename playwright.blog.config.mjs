import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './blog-tests',
  use: { baseURL: 'http://localhost:3199' },
  webServer: {
    command: 'npm start -- --mode blog-demo --port 3199 --strictPort',
    port: 3199, reuseExistingServer: true,
  },
});
