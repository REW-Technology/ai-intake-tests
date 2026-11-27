import { config, type Persona } from '@/config';
import type { ApiClient } from '@/api/api-client';
import { ApiSessions } from '@/api/api-session';

import { expect, test as base } from './base.fixture';

export interface ApiFixtures {
  /** The API client for the spec's `persona` option. */
  api: ApiClient;
  /** A client for another persona, cached per worker. */
  as: (persona: Persona) => Promise<ApiClient>;
  /** A client with no user, for 401/403 checks. */
  anonymous: () => Promise<ApiClient>;
}

export interface ApiWorkerFixtures {
  apiSessions: ApiSessions;
}

/**
 * Backend tests: no browser, no UI. Run against `API_URL` for the current ENV. Local uses fake users by
 * header; deployed environments use the persona's saved SSO storage state.
 */
export const test = base.extend<ApiFixtures, ApiWorkerFixtures>({
  apiSessions: [
    async ({}, use) => {
      const sessions = new ApiSessions(config.requireApiUrl());
      await use(sessions);
      await sessions.dispose();
    },
    { scope: 'worker' },
  ],

  api: async ({ apiSessions, persona }, use) => {
    await use(await apiSessions.client(persona));
  },

  as: async ({ apiSessions }, use) => {
    await use((persona) => apiSessions.client(persona));
  },

  anonymous: async ({ apiSessions }, use) => {
    await use(() => apiSessions.anonymous());
  },
});

export { expect };
