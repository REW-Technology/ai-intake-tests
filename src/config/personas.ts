import { relative, resolve } from 'node:path';

import { environment, isLocal } from './environment';

/**
 * The people tests act as. The names are environment-neutral: each environment maps them to the users it
 * has.
 *
 * Local: the backend's fake users (see `ai-intake` `LocalUsers`). The local user switcher lists only five of
 * them; tests choose a persona directly, and the user-menu tests use the switcher itself.
 *
 * Dev/UAT/Prod: real test users from `qa-docs/qa-access-and-testing.md`, each with a saved Playwright
 * storage state under `.auth/<env>/<persona>.json`. There is no account switcher there.
 */
export const PERSONAS = [
  'requester1',
  'requester2',
  'reviewerTech',
  'reviewerLegal',
  'reviewerFinance',
  'reviewerGovernance',
  'observer',
  'noRole',
  'admin',
] as const;

export type Persona = (typeof PERSONAS)[number];

export const DEFAULT_PERSONA: Persona = 'requester1';

export const isPersona = (value: string | undefined): value is Persona =>
  value !== undefined && (PERSONAS as readonly string[]).includes(value);

/**
 * Local fake-user ids. The backend also has `local-e2e-requester` and `local-e2e-observer` (not in the
 * switcher) so a second requester/observer exists without polluting the default user's lists.
 *
 * Limitations of the local backend, documented rather than hidden:
 * - it has one Finance/Governance-capable reviewer (`local-reviewer` holds legal, security and AI council);
 * - every local user is a Requestor, so `noRole` behaves as a requester locally.
 */
const LOCAL_USER_BY_PERSONA: Record<Persona, string> = {
  requester1: 'local-requester',
  requester2: 'local-e2e-requester',
  reviewerTech: 'local-reviewer',
  reviewerLegal: 'local-reviewer-2',
  reviewerFinance: 'local-reviewer',
  reviewerGovernance: 'local-reviewer',
  observer: 'local-observer',
  noRole: 'local-requester',
  admin: 'local-admin',
};

export const localUserId = (persona: Persona): string => {
  if (!isLocal) {
    throw new Error(
      `localUserId("${persona}") is only valid with ENV=local (current ENV=${environment}).`
    );
  }
  return LOCAL_USER_BY_PERSONA[persona];
};

const authDir = resolve(process.cwd(), process.env.AUTH_DIR?.trim() || '.auth');

/** Where a persona's saved browser session lives, for deployed environments. */
export const storageStatePath = (persona: Persona): string =>
  resolve(authDir, environment, `${persona}.json`);

/** The same path relative to the working directory, for messages and docs. */
export const storageStateFile = (persona: Persona): string =>
  relative(process.cwd(), storageStatePath(persona));
