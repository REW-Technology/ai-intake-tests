import { test as base, expect } from '@playwright/test';

import { DEFAULT_PERSONA, type Persona } from '@/config';

/**
 * Shared test options. `persona` is the user an API/UI test acts as. Specs set it with
 * `test.use({ persona: 'admin' })`; the default is a requester.
 *
 * For deployed e2e tests, where a browser context must be created with a persona's saved SSO session, use
 * `test.use(asPersona('reviewerTech'))` from `@/auth` instead.
 */
export interface BaseOptions {
  persona: Persona;
}

export const test = base.extend<BaseOptions>({
  persona: [DEFAULT_PERSONA, { option: true }],
});

export { expect };
