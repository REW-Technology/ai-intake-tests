import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import dotenv from 'dotenv';

/**
 * Supported environments. `local` runs the developer's app (Vite on :5173, backend on :8080) with the
 * backend's fake users. `dev`, `uat` and `prod` run a deployed app behind platform SSO, where the portal
 * has no user switcher.
 */
export const ENVIRONMENTS = ['local', 'dev', 'uat', 'prod'] as const;

export type Environment = (typeof ENVIRONMENTS)[number];

/** How a test acts as a user in the current environment. */
export type AuthMode = 'local-users' | 'platform-sso';

const isEnvironment = (value: string | undefined): value is Environment =>
  value !== undefined && (ENVIRONMENTS as readonly string[]).includes(value);

// The base .env holds ENV. The environment file then adds addresses and settings. dotenv never overrides
// variables already present, so values from the shell/CI win.
dotenv.config();
const detected: Environment = isEnvironment(process.env.ENV) ? process.env.ENV : 'local';
const environmentFile = resolve(process.cwd(), `envs/.env.${detected}`);
if (existsSync(environmentFile)) {
  dotenv.config({ path: environmentFile });
}

export const environment: Environment = detected;
export const isLocal = environment === 'local';

/**
 * Local has fake users chosen by a header/cookie (`X-Local-User`). Deployed environments authenticate
 * through the platform's SSO session, which cannot be switched inside the app: each persona is a saved
 * Playwright storage state instead.
 */
export const authMode: AuthMode = isLocal ? 'local-users' : 'platform-sso';
