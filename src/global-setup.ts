import { existsSync, readdirSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';

import { config } from './config';
import { authMode, environment, isLocal } from './config/environment';
import { appUrl, apiUrl } from './config/urls';

/**
 * Prints what this run targets. It stays forgiving: UI tests use a mocked backend and need no server, while
 * API/e2e tests fail in their fixtures with an actionable message when a URL or a saved session is missing.
 */
export default async function globalSetup(): Promise<void> {
  // Clear the static-resource cache at the start of every run: a bundle cached earlier must never hide an
  // edited local app or a redeployed environment. Within the run, workers still share the entries.
  if (config.cacheEnabled) {
    await rm(resolve(process.cwd(), '.playwright-cache'), { recursive: true, force: true });
  }

  const lines = [
    `ENV=${environment}  auth=${authMode}`,
    `app=${appUrl || '(not configured)'}`,
    `api=${apiUrl || '(not configured)'}`,
    `cache=${config.cacheEnabled ? 'on (.playwright-cache)' : 'off'}`,
  ];

  if (!isLocal) {
    const dir = resolve(process.cwd(), process.env.AUTH_DIR?.trim() || '.auth', environment);
    const saved = existsSync(dir)
      ? readdirSync(dir)
          .filter((file) => file.endsWith('.json'))
          .sort()
      : [];
    lines.push(
      saved.length
        ? `Saved sessions: ${saved.map((file) => file.replace(/\.json$/, '')).join(', ')}`
        : `No saved sessions in .auth/${environment}. Capture one with: npm run auth:capture -- --env=${environment} --persona=<persona>`
    );
  }

  console.log(`\n[ai-intake-tests]\n${lines.join('\n')}\n`);
}
