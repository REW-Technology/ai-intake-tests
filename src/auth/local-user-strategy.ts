import type { BrowserContext } from '@playwright/test';

import { config, localUserId, type Persona } from '@/config';

import type { ApiAuthOptions, AuthStrategy, BrowserStorageState } from './types';

/** The inline (non-file) form of a storage state. */
type StorageStateObject = Exclude<BrowserStorageState, string>;

export const LOCAL_USER_HEADER = 'X-Local-User';
export const LOCAL_USER_STORAGE_KEY = 'intake.localUser';
export const LOCAL_USER_COOKIE = 'intake-local-user';

/**
 * The local backend's fake users. The header signs in API calls; the cookie also signs in plain links
 * (downloads) and the browser context; the localStorage key is what the app's client reads and what the
 * user menu updates when someone switches user.
 */
export class LocalUserStrategy implements AuthStrategy {
  readonly mode = 'local-users' as const;

  apiContextOptions(persona: Persona): ApiAuthOptions {
    const id = localUserId(persona);
    return {
      extraHTTPHeaders: { [LOCAL_USER_HEADER]: id },
      storageState: this.storageStateFor(id, config.requireAppUrl()),
    };
  }

  browserStorageState(persona: Persona): BrowserStorageState {
    return this.storageStateFor(localUserId(persona), config.requireAppUrl());
  }

  async applyBrowserSession(context: BrowserContext, persona: Persona): Promise<void> {
    const id = localUserId(persona);
    const { cookies } = this.storageStateFor(id, config.requireAppUrl());
    await context.addCookies(cookies);
    // Only if nothing is stored yet: a test that switches user through the menu keeps the new pick on the
    // reload the switcher triggers.
    await context.addInitScript(
      ({ key, value }) => {
        try {
          if (!localStorage.getItem(key)) localStorage.setItem(key, value);
        } catch {
          // Storage can be blocked; the backend's cookie still signs the request in.
        }
      },
      { key: LOCAL_USER_STORAGE_KEY, value: id }
    );
  }

  assertReady(_persona: Persona): void {
    // Local fake users always exist; nothing to prepare.
  }

  /**
   * A complete state: the cookie for the backend and the localStorage entry for the client. The app's
   * `getLocalUser()` reads localStorage, and the user menu highlights the selected user from it.
   */
  private storageStateFor(id: string, appUrl: string): StorageStateObject {
    const origin = new URL(appUrl).origin;
    const domain = new URL(appUrl).hostname;
    return {
      cookies: [
        {
          name: LOCAL_USER_COOKIE,
          value: id,
          domain,
          path: '/',
          expires: -1,
          httpOnly: false,
          secure: false,
          sameSite: 'Strict',
        },
      ],
      origins: [
        {
          origin,
          localStorage: [{ name: LOCAL_USER_STORAGE_KEY, value: id }],
        },
      ],
    };
  }
}
