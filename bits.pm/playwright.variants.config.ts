import { defineConfig, devices } from '@playwright/test';

const port = 4323;

/**
 * Exercises states that the default build hides: draft review mode and a confirmed newsletter.
 * The output goes to dist-variant and is never deployed.
 */
export default defineConfig({
  testDir: 'tests/variants',
  fullyParallel: true,
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `SHOW_DRAFTS=true SUBSTACK_BASE_URL=https://notes.bits.pm npx astro build --outDir dist-variant && npx astro preview --outDir dist-variant --port ${port}`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
