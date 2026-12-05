import type { BrowserContext, Page } from '@playwright/test';

import { ApiClient } from '@/api/api-client';
import { ConfigReleasesApi } from '@/api/config-releases';
import { RequestTypesApi } from '@/api/request-types';
import { auth } from '@/auth';
import { config, type Persona } from '@/config';
import {
  AppShellPage,
  DashboardsPage,
  HomePage,
  MyRequestsPage,
  RequestFormPage,
  ReviewSubmitPage,
  SubmittedPage,
  UserMenuWidget,
} from '@/ui/pages';

import { expect, test as base } from './cache.fixture';

export interface OpenedSession {
  context: BrowserContext;
  page: Page;
  app: AppShellPage;
  userMenu: UserMenuWidget;
  close: () => Promise<void>;
}

export interface E2EFixtures {
  /** Auto fixture: applies the test's persona to the local browser context. */
  personaSession: void;
  app: AppShellPage;
  home: HomePage;
  myRequests: MyRequestsPage;
  /** The dashboards (`/dashboards/*`): tabs, filters, charts and their tables. */
  dashboards: DashboardsPage;
  userMenu: UserMenuWidget;
  /** The request form (`/drafts/new`, `/drafts/:id`). */
  form: RequestFormPage;
  /** Review and submit (`/drafts/:id/review`). */
  review: ReviewSubmitPage;
  /** The Submitted page (`/requests/:id/submitted`). */
  submitted: SubmittedPage;
  /** The portal's canonical entry URL. */
  portalUrl: URL;
  /** Reads the active request types from the API, for expected test data. */
  requestTypes: RequestTypesApi;
  /** Admin configuration releases: download, upload, validate, publish and restore the live release. */
  configReleases: ConfigReleasesApi;
  /**
   * A second (or third) signed-in browser for a multi-user scenario, e.g. a requester and a reviewer at the
   * same time. Local switches fake users per context; a deployed environment loads the persona's saved SSO
   * session. Contexts close automatically at the end of the test.
   */
  openAs: (persona: Persona) => Promise<OpenedSession>;
}

/**
 * End-to-end tests: the real app and the real backend, user journeys only. One persona per browser context.
 *
 * - Local: the project starts as a requester; switch with the UI user menu (`userMenu.switchTo`), or use
 *   `openAs` for a second user.
 * - Dev/UAT: declare the persona at the top of the test with `test.use(asPersona('reviewerTech'))`. There is
 *   no switcher on UAT.
 */
export const test = base.extend<E2EFixtures>({
  // Local only: `test.use({ persona })` changes the fake user of the primary page. Deployed tests choose a
  // persona with `test.use(asPersona(...))`, which sets the context's saved session at creation.
  personaSession: [
    async ({ context, persona }, use) => {
      if (auth.mode === 'local-users') {
        await auth.applyBrowserSession(context, persona);
      }
      await use();
    },
    { auto: true },
  ],

  userMenu: async ({ page }, use) => {
    await use(new UserMenuWidget(page));
  },

  app: async ({ page, cache }, use) => {
    config.requireAppUrl();
    await cache.enable(page);
    await use(new AppShellPage(page));
  },

  home: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  myRequests: async ({ page }, use) => {
    await use(new MyRequestsPage(page));
  },

  dashboards: async ({ page }, use) => {
    await use(new DashboardsPage(page));
  },

  form: async ({ page }, use) => {
    await use(new RequestFormPage(page));
  },

  review: async ({ page }, use) => {
    await use(new ReviewSubmitPage(page));
  },

  submitted: async ({ page }, use) => {
    await use(new SubmittedPage(page));
  },

  portalUrl: async ({}, use) => {
    await use(new URL(config.requireAppUrl()));
  },

  requestTypes: async ({ page }, use) => {
    await use(new RequestTypesApi(new ApiClient(page.request)));
  },

  configReleases: async ({ page }, use) => {
    await use(new ConfigReleasesApi(new ApiClient(page.request)));
  },

  openAs: async ({ browser, cache }, use) => {
    const contexts: BrowserContext[] = [];
    const projectUse = test.info().project.use;

    await use(async (persona) => {
      auth.assertReady(persona);
      const context = await browser.newContext({
        baseURL: config.requireAppUrl(),
        storageState: auth.browserStorageState(persona),
        ignoreHTTPSErrors: true,
        ...(projectUse.viewport ? { viewport: projectUse.viewport } : {}),
        ...(projectUse.deviceScaleFactor
          ? { deviceScaleFactor: projectUse.deviceScaleFactor }
          : {}),
        ...(projectUse.isMobile !== undefined ? { isMobile: projectUse.isMobile } : {}),
        ...(projectUse.hasTouch !== undefined ? { hasTouch: projectUse.hasTouch } : {}),
        ...(projectUse.userAgent ? { userAgent: projectUse.userAgent } : {}),
      });
      contexts.push(context);
      const page = await context.newPage();
      await cache.enable(page);
      const userMenu = new UserMenuWidget(page);
      return {
        context,
        page,
        userMenu,
        app: new AppShellPage(page),
        close: () => context.close(),
      };
    });

    await Promise.all(contexts.map((context) => context.close().catch(() => undefined)));
  },
});

export { expect };
