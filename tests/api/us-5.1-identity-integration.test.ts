import type { Me } from '@/api/types';
import { config } from '@/config';
import { expect, test } from '@/fixtures/api.fixture';

interface AdminUserGrant {
  role: string;
  source: string;
  reviewArea?: { key: string; name: string } | null;
  mapping?: { sourceValue: string } | null;
}

interface AdminUserDetail {
  user: { id: string; name: string; email: string; lastSeenAt: string; roles: string[] };
  grants: AdminUserGrant[];
  attributes: string[];
}

interface AdminUserPage {
  items: { id: string; name: string; email: string }[];
  totalItems: number;
}

/**
 * US 5.1 — Identity integration (API). Sign-in is owned by the platform's SSO and gateway session (D-36); the
 * portal never sees a password or a sign-in failure (D-39). The profile attributes it does use (name, email)
 * come from the signed-in session, and administrators can read the stored profile and where each role came from.
 */
test.describe('US 5.1 identity integration (API)', () => {
  test('[test] AC2/AC3: the signed-in identity carries name, email and environment and is stable per user', async ({
    api,
    as,
  }) => {
    const first = await api.get<Me>('/api/me');
    const again = await api.get<Me>('/api/me');
    const other = await (await as('requester2')).get<Me>('/api/me');

    await test.step('Assert: the profile has a name, an email and the environment', async () => {
      expect(first.name.trim()).not.toBe('');
      expect(first.email).toContain('@');
      expect(first.environment).toBeTruthy();
      if (config.isLocal) expect(first.environment).toBe('local');
      expect(first.roles).toContain('REQUESTOR');
    });

    await test.step('Assert: the same user keeps one id, and another user has another', async () => {
      expect(again.id).toBe(first.id);
      expect(other.id).not.toBe(first.id);
      expect(other.email).not.toBe(first.email);
    });

    await test.step('Assert: D-37 — no business unit or job title is disclosed by the platform', async () => {
      const profile = first as unknown as Record<string, unknown>;
      expect(profile.businessUnit).toBeUndefined();
      expect(profile.jobTitle).toBeUndefined();
    });
  });

  test('[test] AC3/AC4: administrators read the stored profile and the source of each role', async ({
    api,
    as,
  }) => {
    const me = await api.get<Me>('/api/me');
    const admin = await as('admin');
    const detail = await admin.get<AdminUserDetail>(`/api/admin/users/${me.id}`);

    await test.step('Assert: the stored profile matches the signed-in identity', async () => {
      expect(detail.user.id).toBe(me.id);
      expect(detail.user.name).toBe(me.name);
      expect(detail.user.email).toBe(me.email);
      expect(Number.isNaN(Date.parse(detail.user.lastSeenAt))).toBe(false);
      expect(detail.user.roles).toEqual(expect.arrayContaining(me.roles));
    });

    await test.step('Assert: the profile lists the DXM attributes last received and where roles come from', async () => {
      expect(Array.isArray(detail.attributes)).toBe(true);
      expect(detail.grants.length).toBeGreaterThan(0);
      for (const grant of detail.grants) {
        expect(['EVERY_USER', 'MAPPING', 'BOOTSTRAP_ADMIN', 'EMAIL_DOMAIN']).toContain(
          grant.source
        );
      }
    });
  });

  test('[test] AC1/AC2/AC6: only a valid sign-in is accepted, and a refused one creates no account', async ({
    api,
    as,
    anonymous,
    random,
  }) => {
    const unknown = `unknown-${random.word()}-${random.int(1000, 9999)}`;
    const response = await api.raw('GET', '/api/me', {
      headers: { 'X-Local-User': unknown },
    });

    await test.step('Assert: an unknown local user is refused with a problem code', async () => {
      expect(response.status()).toBe(400);
      expect((await response.json()) as { code?: string }).toMatchObject({
        code: 'LOCAL_USER_UNKNOWN',
      });
    });

    await test.step('Assert: the refused sign-in created no portal account', async () => {
      const admin = await as('admin');
      const found = await admin.get<AdminUserPage>(
        `/api/admin/users?q=${encodeURIComponent(unknown)}&size=20`
      );
      expect(found.totalItems).toBe(0);
    });

    if (!config.isLocal) {
      await test.step('Assert: without a platform session the API refuses the call, not a bearer token', async () => {
        const noUser = await anonymous();
        const anonymousResponse = await noUser.raw('GET', '/api/me');
        expect(anonymousResponse.status()).toBe(401);
        expect(anonymousResponse.headers()['www-authenticate']).toBeUndefined();
      });
    }
  });

  test('[test] AC5: sign out is a server call answered with the platform sign-out address', async ({
    api,
  }) => {
    const response = await api.raw('POST', '/api/session/sign-out');

    await test.step('Assert: the session sign-out is accepted and names where the browser goes next', async () => {
      expect(response.status()).toBe(200);
      const body = (await response.json()) as { signOutUrl?: string };
      expect(body.signOutUrl).toBeTruthy();
      if (config.isLocal) expect(body.signOutUrl).toContain('local-sign-out-stub');
    });
  });

  test('[test] AC5: the portal has no local password endpoint; identity comes from the session only', async ({
    api,
    as,
  }) => {
    const me = await api.get<Me>('/api/me');
    const admin = await as('admin');

    await test.step('Assert: no portal-local password creation or sign-in route exists', async () => {
      for (const path of ['/api/session/sign-in', '/api/auth/login', '/api/users/password']) {
        const response = await admin.raw('POST', path, {
          data: { email: me.email, password: 'not-a-portal-password' },
        });
        expect([404, 405], `${path} must not be a portal password endpoint`).toContain(
          response.status()
        );
      }
    });
  });
});
