import { auth } from '@/auth';
import { config, localUserId } from '@/config';
import {
  MockBackend,
  localUserIdFromRequest,
  mockIdentity,
  mockIdentityForLocalUser,
} from '@/mocks';
import {
  AppShellPage,
  DashboardsPage,
  HomePage,
  MyRequestsPage,
  NotificationsPage,
  RequestDetailPage,
  RequestFormPage,
  ReviewQueuePage,
  ReviewSubmitPage,
  SubmittedPage,
} from '@/ui/pages';
import type { UserMenuWidget } from '@/ui/pages';

import { expect, test as base } from './cache.fixture';

export interface UiFixtures {
  /** Auto fixture: applies the test's persona to the local browser context. */
  personaSession: void;
  /** The mocked backend. Every `/api/**` call is intercepted; unregistered routes answer 501. */
  mocks: MockBackend;
  /** The signed-in shell, with `userMenu`. */
  app: AppShellPage;
  home: HomePage;
  userMenu: UserMenuWidget;
  /** The request form (`/drafts/new`, `/drafts/:id`). */
  form: RequestFormPage;
  /** Review and submit (`/drafts/:id/review`). */
  review: ReviewSubmitPage;
  /** The Submitted page (`/requests/:id/submitted`). */
  submitted: SubmittedPage;
  /** My requests (`/my-requests`): the list, its tabs and its filters. */
  myRequests: MyRequestsPage;
  /** The dashboards (`/dashboards/*`): tabs, filters, charts and their tables. */
  dashboards: DashboardsPage;
  /** A submitted request's detail (`/requests/:id`). */
  requestDetail: RequestDetailPage;
  /** The review queue (`/review-queue`): its views, filters and entries. */
  reviewQueue: ReviewQueuePage;
  /** Notifications (`/notifications`). */
  notifications: NotificationsPage;
}

/**
 * Frontend tests with a mocked backend: stable, fast, no database. `test.use({ persona })` changes both the
 * browser's local user and the default `/api/me`, and the mocked `/api/me` follows the real user switcher
 * (it reads `X-Local-User`), so menu-switching tests exercise the app's own mechanism.
 *
 * The catch-all mock is `auto`, so a test that only touches `page` cannot reach a real backend.
 */
export const test = base.extend<UiFixtures>({
  // Local only: set the fake user the app will send. Deployed UI tests do not exist in practice (the UI
  // level runs against local); platform contexts get their state from test.use(asPersona(...)).
  personaSession: [
    async ({ context, persona }, use) => {
      if (auth.mode === 'local-users') {
        await auth.applyBrowserSession(context, persona);
      }
      await use();
    },
    { auto: true },
  ],

  mocks: [
    async ({ page, persona, cache }, use) => {
      if (!config.isLocal) {
        throw new Error(
          'UI (mocked) tests are local-only: they need the Vite dev server and a mocked API. ' +
            'For deployed environments use the e2e level (real backend).'
        );
      }
      // Register the static-resource cache before any mock route: mocks are matched last, so `/api/**`
      // still wins while stylesheets, scripts, images and fonts are served from the cache when enabled.
      await cache.enable(page);
      // Functional UI tests do not depend on motion; disabling transitions keeps MUI's jump menu stable while
      // an evaluation re-renders its items.
      await page
        .addStyleTag({
          content:
            '*, *::before, *::after { transition: none !important; animation: none !important; }',
        })
        .catch(() => undefined);
      const mocks = new MockBackend(page);
      const specLocalUser = localUserId(persona);
      mocks.on('GET', '/api/me', ({ request }) => {
        const requestedUser = localUserIdFromRequest(request) ?? specLocalUser;
        // The same local user as the test keeps the test identity (Finance/Governance personas share
        // `local-reviewer` locally); a different one means the user menu switched, so answer as that user.
        const identity =
          requestedUser === specLocalUser
            ? mockIdentity(persona)
            : (mockIdentityForLocalUser(requestedUser) ?? mockIdentity(persona));
        return { body: identity };
      });
      await mocks.install();
      await use(mocks);
    },
    { auto: true },
  ],

  app: async ({ page }, use) => {
    config.requireAppUrl();
    await use(new AppShellPage(page));
  },

  home: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  userMenu: async ({ app }, use) => {
    await use(app.userMenu);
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

  myRequests: async ({ page }, use) => {
    await use(new MyRequestsPage(page));
  },

  dashboards: async ({ page }, use) => {
    await use(new DashboardsPage(page));
  },

  requestDetail: async ({ page }, use) => {
    await use(new RequestDetailPage(page));
  },

  reviewQueue: async ({ page }, use) => {
    await use(new ReviewQueuePage(page));
  },

  notifications: async ({ page }, use) => {
    await use(new NotificationsPage(page));
  },
});

export { expect };
