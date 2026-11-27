import type { BrowserContext, BrowserContextOptions } from '@playwright/test';

import type { AuthMode, Persona } from '@/config';

/** A storage state Playwright accepts: an absolute path or an inline state object. */
export type BrowserStorageState = NonNullable<BrowserContextOptions['storageState']>;

export interface ApiAuthOptions {
  storageState?: BrowserStorageState;
  extraHTTPHeaders?: Record<string, string>;
}

/**
 * How tests become a user. Two implementations:
 * - `LocalUserStrategy`: the local backend's fake users, chosen by `X-Local-User`/cookie. Many users per
 *   worker, switchable at any time (including through the UI switcher).
 * - `PlatformSessionStrategy`: a deployed environment's SSO session, saved once per persona as a Playwright
 *   storage state. There is no switcher on UAT, so one persona is one browser context.
 */
export interface AuthStrategy {
  readonly mode: AuthMode;
  /** Options for `request.newContext` used by API tests. */
  apiContextOptions(persona: Persona): ApiAuthOptions;
  /** Storage state for `test.use({ storageState })` or `browser.newContext`. */
  browserStorageState(persona: Persona): BrowserStorageState;
  /**
   * Applies the persona to an existing browser context, before its first navigation. Used by UI/local e2e
   * so `test.use({ persona })` changes the browser as well as the mocked API. Deployed contexts get their
   * state at creation instead, from `test.use(asPersona(...))`.
   */
  applyBrowserSession(context: BrowserContext, persona: Persona): Promise<void>;
  /** Fails early, with instructions, when the persona cannot be used in this environment. */
  assertReady(persona: Persona): void;
}
