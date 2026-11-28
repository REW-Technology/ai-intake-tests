import { test as base, expect } from '@playwright/test';

import { DEFAULT_PERSONA, type Persona } from '@/config';
import { createRandom, type RandomSource } from '@/test-data';

/**
 * Shared test options. `persona` is the user an API/UI test acts as. Specs set it with
 * `test.use({ persona: 'admin' })`; the default is a requester.
 *
 * For deployed e2e tests, where a browser context must be created with a persona's saved SSO session, use
 * `test.use(asPersona('reviewerTech'))` from `@/auth` instead.
 */
export interface BaseOptions {
  persona: Persona;
  /** Seeded random values. The seed is recorded as a `test-seed` annotation and can be replayed with TEST_SEED. */
  random: RandomSource;
}

export const test = base.extend<BaseOptions>({
  persona: [DEFAULT_PERSONA, { option: true }],
  random: async ({}, use, testInfo) => {
    const seed = process.env.TEST_SEED?.trim() || `${testInfo.title}@${Date.now()}`;
    const random = createRandom(seed);
    testInfo.annotations.push({ type: 'test-seed', description: random.seed });
    await use(random);
  },
});

export { expect };
