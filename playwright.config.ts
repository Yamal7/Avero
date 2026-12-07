import { defineConfig, devices } from '@playwright/test';

const port = 3100;
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.mjs',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://127.0.0.1:${port}`, ...devices['Desktop Chrome'] },
  webServer: {
    command: `pnpm build && pnpm exec next start -p ${port}`,
    url: `http://127.0.0.1:${port}/ui-preview`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      ...process.env,
      UI_PREVIEW: '1',
      NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'ci-placeholder',
      APP_URL: `http://127.0.0.1:${port}`,
    },
  },
});
