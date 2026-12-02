import { expect, test } from '@/fixtures/api.fixture';
import { config } from '@/config';

/**
 * US 1.1 AC3: access is restricted to authenticated users. Deployed environments redirect a browser without
 * a session to platform SSO; the API refuses the call. Local uses fake users, so the local branch is an
 * unknown user, which the backend answers with 400 LOCAL_USER_UNKNOWN rather than signing anyone in.
 */
test.describe('US 1.1 AC3 — Authenticated access only', () => {
  test('[test] an unknown local user cannot open the portal', async ({ api }) => {
    const response = await api.raw('GET', '/api/me', {
      headers: { 'X-Local-User': 'unknown' },
    });

    expect(response.status()).toBe(400);
    expect((await response.json()) as { code?: string }).toMatchObject({
      code: 'LOCAL_USER_UNKNOWN',
    });
  });

  test('[test] a request without a session is refused by the API on deployed environments', async ({
    anonymous,
  }) => {
    test.skip(config.isLocal, 'Local fake users fall back to the default requester.');

    const noUser = await anonymous();
    const response = await noUser.raw('GET', '/api/me');
    expect(response.status()).toBe(401);
  });
});
