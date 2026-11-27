import { existsSync, readFileSync, statSync } from 'node:fs';

import type { BrowserContext } from '@playwright/test';

import { environment, storageStateFile, storageStatePath, type Persona } from '@/config';

import type { ApiAuthOptions, AuthStrategy, BrowserStorageState } from './types';

/** Warn once when a saved session has not been refreshed for a while: SSO sessions expire. */
const STALE_AFTER_MS = 12 * 60 * 60 * 1000;

interface StorageFile {
  cookies?: Parameters<BrowserContext['addCookies']>[0];
  origins?: { origin: string; localStorage: { name: string; value: string }[] }[];
}

const staleWarned = new Set<Persona>();

/**
 * A deployed environment's SSO session. Because UAT has no account switcher, each persona is a browser
 * profile captured once with `npm run auth:capture -- --env=uat --persona=requester1` and stored in
 * `.auth/<env>/<persona>.json` (gitignored). Tests only read these files; they never contain passwords.
 */
export class PlatformSessionStrategy implements AuthStrategy {
  readonly mode = 'platform-sso' as const;

  apiContextOptions(persona: Persona): ApiAuthOptions {
    this.assertReady(persona);
    return { storageState: storageStatePath(persona) };
  }

  browserStorageState(persona: Persona): BrowserStorageState {
    this.assertReady(persona);
    return storageStatePath(persona);
  }

  async applyBrowserSession(context: BrowserContext, persona: Persona): Promise<void> {
    this.assertReady(persona);
    const state = this.read(persona);
    if (state.cookies?.length) {
      await context.addCookies(state.cookies);
    }
    for (const origin of state.origins ?? []) {
      if (!origin.localStorage.length) continue;
      await context.addInitScript(
        ({ target, entries }) => {
          if (location.origin !== target) return;
          for (const entry of entries) {
            try {
              localStorage.setItem(entry.name, entry.value);
            } catch {
              // Storage can be blocked; cookies remain the session.
            }
          }
        },
        { target: origin.origin, entries: origin.localStorage }
      );
    }
  }

  assertReady(persona: Persona): void {
    const path = storageStatePath(persona);
    if (!existsSync(path)) {
      throw new Error(
        [
          `No saved sign-in for persona "${persona}" on ENV=${environment}.`,
          `Expected: ${storageStateFile(persona)}`,
          `Capture it once (opens a browser; sign in through SSO):`,
          `  npm run auth:capture -- --env=${environment} --persona=${persona}`,
        ].join('\n')
      );
    }
    this.warnWhenStale(persona, path);
  }

  private read(persona: Persona): StorageFile {
    return JSON.parse(readFileSync(storageStatePath(persona), 'utf8')) as StorageFile;
  }

  private warnWhenStale(persona: Persona, path: string): void {
    if (staleWarned.has(persona)) return;
    const age = Date.now() - statSync(path).mtimeMs;
    if (age > STALE_AFTER_MS) {
      staleWarned.add(persona);
      console.warn(
        `[auth] ${storageStateFile(persona)} was captured over ${Math.round(age / 3_600_000)}h ago. ` +
          `If tests land on the sign-in page, capture it again:\n` +
          `  npm run auth:capture -- --env=${environment} --persona=${persona}`
      );
    }
  }
}
