import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

import { authMode, environment, isLocal } from './config/environment';
import { appUrl, apiUrl } from './config/urls';

/**
 * Prints what this run targets. It stays forgiving: UI tests use a mocked backend and need no server, while
 * API/e2e tests fail in their fixtures with an actionable message when a URL or a saved session is missing.
 */
export default async function globalSetup(): Promise<void> {
  const lines = [
    `ENV=${environment}  auth=${authMode}`,
    `app=${appUrl || '(not configured)'}`,
    `api=${apiUrl || '(not configured)'}`,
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
