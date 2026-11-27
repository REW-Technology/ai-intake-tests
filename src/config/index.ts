import { authMode, environment, isLocal, type AuthMode, type Environment } from './environment';
import { appUrl, apiUrl, getApiUrl, getAppUrl } from './urls';

export { environment, isLocal, authMode };
export type { AuthMode, Environment };
export {
  DEFAULT_PERSONA,
  PERSONAS,
  isPersona,
  localUserId,
  storageStateFile,
  storageStatePath,
} from './personas';
export type { Persona } from './personas';

/**
 * Resolved runtime configuration. `appUrl`/`apiUrl` may be empty for an environment with no committed
 * address (UAT/Prod); the `require*` functions fail with an actionable message when a suite needs one.
 */
export const config = {
  environment,
  isLocal,
  authMode,
  isCI: Boolean(process.env.CI),
  appUrl,
  apiUrl,
  requireAppUrl: getAppUrl,
  requireApiUrl: getApiUrl,
} as const;
