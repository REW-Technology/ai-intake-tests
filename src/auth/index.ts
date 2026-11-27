import { authMode, type Persona } from '@/config';

import { LocalUserStrategy } from './local-user-strategy';
import { PlatformSessionStrategy } from './platform-session-strategy';
import type { AuthStrategy } from './types';

export type { ApiAuthOptions, AuthStrategy, BrowserStorageState } from './types';
export {
  LOCAL_USER_COOKIE,
  LOCAL_USER_HEADER,
  LOCAL_USER_STORAGE_KEY,
} from './local-user-strategy';

/** The strategy for the current ENV. One instance, so warnings are not repeated per test. */
export const auth: AuthStrategy =
  authMode === 'local-users' ? new LocalUserStrategy() : new PlatformSessionStrategy();

/**
 * Shorthand for a spec that acts as one persona in a deployed environment:
 *
 *   test.use(asPersona('reviewerTech'));
 *
 * Local specs can also do this, but usually switch with the UI user menu instead.
 */
export const asPersona = (
  persona: Persona
): { storageState: ReturnType<AuthStrategy['browserStorageState']> } => {
  auth.assertReady(persona);
  return { storageState: auth.browserStorageState(persona) };
};
