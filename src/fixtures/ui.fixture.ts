import { auth } from '@/auth';
import { config, localUserId } from '@/config';
import {
  MockBackend,
  localUserIdFromRequest,
  mockIdentity,
  mockIdentityForLocalUser,
} from '@/mocks';
import { AppShellPage } from '@/ui/pages';
import type { UserMenuWidget } from '@/ui/pages';

import { expect, test as base } from './base.fixture';

export interface UiFixtures {
  /** Auto fixture: applies the spec's persona to the local browser context. */
  personaSession: void;
  /** The mocked backend. Every `/api/**` call is intercepted; unregistered routes answer 501. */
  mocks: MockBackend;
  /** The signed-in shell, with `userMenu`. */
  app: AppShellPage;
  userMenu: UserMenuWidget;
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
    async ({ page, persona }, use) => {
      if (!config.isLocal) {
        throw new Error(
          'UI (mocked) tests are local-only: they need the Vite dev server and a mocked API. ' +
            'For deployed environments use the e2e level (real backend).'
        );
      }
      const mocks = new MockBackend(page);
      const specLocalUser = localUserId(persona);
      mocks.on('GET', '/api/me', ({ request }) => {
        const requestedUser = localUserIdFromRequest(request) ?? specLocalUser;
        // The same local user as the spec keeps the spec identity (Finance/Governance personas share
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

  userMenu: async ({ app }, use) => {
    await use(app.userMenu);
  },
});

export { expect };
