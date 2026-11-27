import { request as playwrightRequest, type APIRequestContext } from '@playwright/test';

import { auth, type ApiAuthOptions } from '@/auth';
import type { Persona } from '@/config';

import { ApiClient } from './api-client';

/** A key for the anonymous client, distinct from every persona. */
const ANONYMOUS = '__anonymous__';
type SessionKey = Persona | typeof ANONYMOUS;

/**
 * Creates and reuses one authenticated APIRequestContext per persona for a worker. Reuse keeps tokens and
 * CSRF cookies warm, so a suite of API tests signs in once per worker instead of once per test.
 */
export class ApiSessions {
  private readonly contexts = new Map<SessionKey, APIRequestContext>();
  private readonly clients = new Map<SessionKey, ApiClient>();

  constructor(private readonly apiUrl: string) {}

  async client(persona: Persona): Promise<ApiClient> {
    return this.get(persona, () => {
      auth.assertReady(persona);
      return auth.apiContextOptions(persona);
    });
  }

  /** A client with no user, for 401/403 checks. */
  async anonymous(): Promise<ApiClient> {
    return this.get(ANONYMOUS, () => ({}));
  }

  async dispose(): Promise<void> {
    await Promise.all([...this.contexts.values()].map((context) => context.dispose()));
    this.contexts.clear();
    this.clients.clear();
  }

  private async get(key: SessionKey, options: () => ApiAuthOptions): Promise<ApiClient> {
    const cached = this.clients.get(key);
    if (cached) return cached;

    const context = await playwrightRequest.newContext({
      baseURL: this.apiUrl,
      ignoreHTTPSErrors: true,
      ...options(),
    });
    const client = new ApiClient(context);
    this.contexts.set(key, context);
    this.clients.set(key, client);
    return client;
  }
}
