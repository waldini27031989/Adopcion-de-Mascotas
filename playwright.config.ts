import { defineConfig } from '@playwright/test';

// Two-tab tests need real tabs: LocalStorage is shared, SessionStorage is not (RN-002).
// They run on the system Chrome, so no browser download is needed.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5199/',
    channel: 'chrome',
    headless: true,
  },
  webServer: {
    // --bypass-lock lets it run next to a dev server already open on the default port.
    command: 'npm run dev -- --port 5199 --strictPort --bypass-lock',
    url: 'http://localhost:5199/',
    reuseExistingServer: true,
  },
});
