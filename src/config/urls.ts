import { environment, type Environment } from './environment';

interface EnvironmentUrls {
  app: string;
  /** Empty means the API is served from the app's origin. */
  api: string;
}

/**
 * Built-in addresses. UAT and Prod have no committed address: set APP_URL (and API_URL when it differs)
 * in envs/.env.uat / envs/.env.prod. Prod is not open for testing yet.
 */
const URLS: Record<Environment, EnvironmentUrls> = {
  local: {
    app: 'http://127.0.0.1:5173',
    api: 'http://127.0.0.1:8080',
  },
  dev: {
    app: 'https://ai-intake-portal-dev.dev.easydeploy.digitalrealty.com',
    api: '',
  },
  uat: {
    app: 'https://ai-intake-portal-dev.easydeploy.digitalrealty.com/',
    api: '',
  },
  prod: {
    app: 'https://ai-intake-portal-dev.easydeploy.digitalrealty.com',
    api: '',
  },
};

const trimTrailingSlash = (url: string) => url.replace(/\/+$/, '');

const resolveUrl = (value: string | undefined, fallback: string): string =>
  trimTrailingSlash(value?.trim() || fallback);

const app = resolveUrl(process.env.APP_URL, URLS[environment].app);
const api = resolveUrl(process.env.API_URL, URLS[environment].api) || app;

const describeMissing = (name: string) =>
  `${name} is not configured for ENV=${environment}. Set it in envs/.env.${environment} or the shell.`;

/** Whether the app has a known address. Local and Dev have one; UAT and Prod need it from the environment. */
export const hasAppUrl = app.length > 0;

/**
 * The app address. Throws a message naming the missing variable when the environment has no default, so a
 * typo in ENV fails at startup instead of testing the wrong host.
 */
export const getAppUrl = (): string => {
  if (!app) throw new Error(describeMissing('APP_URL'));
  return app;
};

export const getApiUrl = (): string => {
  if (!api)
    throw new Error(describeMissing('API_URL (or APP_URL when the API shares the app origin)'));
  return api;
};

/** Non-throwing values for reporters/global setup that must work even with an incomplete remote config. */
export const appUrl = app;
export const apiUrl = api;
