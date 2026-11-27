import type { BrowserContext, Page } from '@playwright/test';

import { auth } from '@/auth';
import { config, type Persona } from '@/config';
import { AppShellPage, UserMenuWidget } from '@/ui/pages';

import { expect, test as base } from './base.fixture';

export interface OpenedSession {
  context: BrowserContext;
  page: Page;
  app: AppShellPage;
  userMenu: UserMenuWidget;
  close: () => Promise<void>;
}

export interface E2EFixtures {
  /** Auto fixture: applies the spec's persona to the local browser context. */
  personaSession: void;
  app: AppShellPage;
  userMenu: UserMenuWidget;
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
 * - Dev/UAT: declare the persona at the top of the spec with `test.use(asPersona('reviewerTech'))`. There is
 *   no switcher on UAT.
 */
export const test = base.extend<E2EFixtures>({
  // Local only: `test.use({ persona })` changes the fake user of the primary page. Deployed specs choose a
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

  app: async ({ page }, use) => {
    config.requireAppUrl();
    await use(new AppShellPage(page));
  },

  openAs: async ({ browser }, use) => {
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
