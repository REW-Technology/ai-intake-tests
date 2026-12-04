import { defineConfig, devices } from '@playwright/test';

import { config } from './src/config';

const isCI = config.isCI;

/**
 * Web: a laptop. Tablet: a portrait tablet with touch, no phone layout. Mobile: Playwright's Pixel 7
 * emulation (Chromium), so one browser engine is installed. Add a WebKit project when Safari matters.
 */
const web = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };
const tablet = {
  ...devices['Desktop Chrome'],
  viewport: { width: 834, height: 1112 },
  hasTouch: true,
  isMobile: false,
};
const mobile = { ...devices['Pixel 7'] };

/**
 * Local: persona state is applied per test by the fixture (`test.use({ persona })`), so the default is a
 * requester and specs may switch through the UI menu. Deployed environments have no switcher: specs declare
 * a persona with `test.use(asPersona('reviewerTech'))`, or PW_STORAGE_STATE supplies a fallback session.
 */
const storageState = config.isLocal ? undefined : process.env.PW_STORAGE_STATE?.trim() || undefined;

const appBaseUrl = config.appUrl || undefined;
const apiBaseUrl = config.apiUrl || undefined;

/** `exactOptionalPropertyTypes` forbids `baseURL: undefined`; add the key only when there is a URL. */
const baseUrl = (url: string | undefined) => (url ? { baseURL: url } : {});

const sharedUse = {
  testIdAttribute: 'data-testid',
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'off',
  ignoreHTTPSErrors: true,
  actionTimeout: 15_000,
  navigationTimeout: 30_000,
  ...(storageState ? { storageState } : {}),
} as const;

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  globalSetup: './src/global-setup.ts',

  timeout: 60_000,
  expect: { timeout: 7_000 },

  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  ...(isCI ? {} : { workers: 2 }),

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'results.json' }],
  ],

  use: sharedUse,

  // Local only, opt-in: run the Vite dev server if it is not already up. The app normally runs separately.
  ...(config.isLocal && process.env.START_APP === '1'
    ? {
        webServer: {
          command:
            process.env.APP_DEV_COMMAND?.trim() || 'npm run dev --prefix ../ai-intake/frontend',
          url: config.requireAppUrl(),
          reuseExistingServer: true,
          timeout: 180_000,
        },
      }
    : {}),

  projects: [
    // (a) Backend: API only, no browser.
    {
      name: 'api',
      testDir: './tests/api',
      timeout: 30_000,
      use: { ignoreHTTPSErrors: true, ...baseUrl(apiBaseUrl) },
      metadata: { level: 'api' },
    },

    // (b) Frontend: mocked backend, three form factors.
    {
      name: 'ui-web',
      testDir: './tests/ui',
      use: { ...sharedUse, ...web, ...baseUrl(appBaseUrl) },
      metadata: { level: 'ui', formFactor: 'web', backend: 'mocked' },
    },
    {
      name: 'ui-tablet',
      testDir: './tests/ui',
      use: { ...sharedUse, ...tablet, ...baseUrl(appBaseUrl) },
      metadata: { level: 'ui', formFactor: 'tablet', backend: 'mocked' },
    },
    {
      name: 'ui-mobile',
      testDir: './tests/ui',
      use: { ...sharedUse, ...mobile, ...baseUrl(appBaseUrl) },
      metadata: { level: 'ui', formFactor: 'mobile', backend: 'mocked' },
    },

    // (c) End-to-end: real app + real backend. Slower timeout for SSO/gateway and real jobs.
    {
      name: 'e2e-web',
      testDir: './tests/e2e',
      timeout: 120_000,
      use: { ...sharedUse, ...web, ...baseUrl(appBaseUrl) },
      metadata: { level: 'e2e', formFactor: 'web', backend: 'real' },
    },
    {
      name: 'e2e-tablet',
      testDir: './tests/e2e',
      timeout: 120_000,
      use: { ...sharedUse, ...tablet, ...baseUrl(appBaseUrl) },
      metadata: { level: 'e2e', formFactor: 'tablet', backend: 'real' },
    },
    {
      name: 'e2e-mobile',
      testDir: './tests/e2e',
      timeout: 120_000,
      use: { ...sharedUse, ...mobile, ...baseUrl(appBaseUrl) },
      metadata: { level: 'e2e', formFactor: 'mobile', backend: 'real' },
    },

    // (d) Release changes: uploads and publishes a configuration release, so its live-release writes must not
    // overlap another project's reads. Dependencies order it after every other project in a full run; the
    // `test:e2e:config` command runs it alone with --no-deps. Local only (data is disposable).
    {
      name: 'config-e2e',
      testDir: './tests/config-e2e',
      timeout: 180_000,
      dependencies: [
        'api',
        'ui-web',
        'ui-tablet',
        'ui-mobile',
        'e2e-web',
        'e2e-tablet',
        'e2e-mobile',
      ],
      use: { ...sharedUse, ...web, ...baseUrl(appBaseUrl) },
      metadata: { level: 'e2e', formFactor: 'web', backend: 'real', mutatesLiveRelease: true },
    },
  ],
});
