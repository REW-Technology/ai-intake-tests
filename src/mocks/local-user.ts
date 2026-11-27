import type { Request } from '@playwright/test';

import { LOCAL_USER_COOKIE, LOCAL_USER_HEADER } from '@/auth';

/**
 * The fake user an app request names, as the backend reads it: the `X-Local-User` header first, then the
 * `intake-local-user` cookie (the app's client sends the header; downloads and direct calls use the cookie).
 */
export const localUserIdFromRequest = (request: Request): string | undefined => {
  const headers = request.headers();
  const header = headers[LOCAL_USER_HEADER.toLowerCase()];
  if (header) return header;

  const cookie = headers['cookie'];
  if (!cookie) return undefined;

  for (const part of cookie.split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === LOCAL_USER_COOKIE) return decodeURIComponent(value.join('='));
  }
  return undefined;
};
