import { randomUUID } from 'node:crypto';

import type { ApiClient } from '@/api/api-client';
import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed } from './support/ai-initiative';
import { me, requestOf, SECURITY_AREA, stepOf, submitConfidential } from './support/review';

interface RoleMapping {
  id: string;
  sourceValue: string;
  version: number;
  standard: boolean;
}

interface RoleMappingPage {
  items: RoleMapping[];
}

const OWNED_PREFIX = 'test:reason:';
const blank = '   ';

const ownedMappings = (api: ApiClient): Promise<RoleMappingPage> =>
  api.get<RoleMappingPage>('/api/admin/role-mappings?size=100&page=0');

const removeMapping = (api: ApiClient, mapping: RoleMapping): Promise<unknown> =>
  api.raw('POST', `/api/admin/role-mappings/${mapping.id}/remove`, {
    data: { version: mapping.version, reason: 'test cleanup' },
  });

/**
 * Actions whose reason or comment is required. The UI's dialogs refuse to send a blank one, but the server must
 * refuse it too: an action reached directly must not save without the text its audit entry needs.
 *
 * The requests are disposable local data. Role mappings are created with a value this suite owns and removed
 * afterwards, so a failed assertion never leaves a mapping behind.
 */
test.describe('Reason-required actions (API)', () => {
  test.use({ persona: 'admin' });

  test.afterEach(async ({ api }) => {
    const mappings = await ownedMappings(api);
    for (const mapping of mappings.items) {
      if (!mapping.standard && mapping.sourceValue.startsWith(OWNED_PREFIX)) {
        await removeMapping(api, mapping);
      }
    }
  });

  test('[test] every action that needs a reason or comment refuses a blank or missing one', async ({
    api,
    as,
    random,
  }) => {
    const admin = api;
    const requester = await as('requester1');
    const adminMe = await me(admin);
    const submitted = await submitConfidential(requester, random, 'api-reason-required');
    const header = await requestOf(admin, submitted.id);
    const security = await stepOf(admin, submitted.id, SECURITY_AREA);

    const expectBadRequest = async (
      label: string,
      response: Awaited<ReturnType<ApiClient['raw']>>
    ) => {
      await test.step(`Assert: ${label} is refused`, async () => {
        expect(response.status(), label).toBe(400);
      });
    };

    await test.step('Act: a reviewer records every action with a blank comment', async () => {
      for (const action of [
        'RECOMMEND',
        'NOT_RECOMMEND',
        'REQUEST_INFORMATION',
        'ADD_RECOMMENDATION',
        'NOT_APPLICABLE',
      ]) {
        await expectBadRequest(
          `the ${action} comment`,
          await admin.raw('POST', `/api/review-steps/${security.id}/actions`, {
            data: { version: security.version, action, comment: blank },
          })
        );
      }

      await expectBadRequest(
        'the step override reason',
        await admin.raw('POST', `/api/review-steps/${security.id}/override`, {
          data: { version: security.version, reason: blank },
        })
      );
    });

    await test.step('Act: an administrator uses each manual step action with a blank reason', async () => {
      for (const [action, data] of [
        ['reassign', { version: security.version, assigneeId: adminMe.id, reason: blank }],
        ['delegate', { version: security.version, assigneeId: adminMe.id, reason: blank }],
        ['escalate', { version: security.version, reason: blank }],
      ] as const) {
        await expectBadRequest(
          `the ${action} reason`,
          await admin.raw('POST', `/api/review-steps/${security.id}/${action}`, { data })
        );
      }
    });

    await test.step('Act: the request-level actions carry blank or no reasons', async () => {
      await expectBadRequest(
        'the add reviewer reason',
        await admin.raw('POST', `/api/requests/${submitted.id}/review-steps`, {
          data: {
            version: header.version,
            reason: blank,
            steps: [
              {
                areaKey: 'legal',
                stage: 10,
                blocking: true,
                slaPolicyKey: 'standard',
              },
            ],
          },
        })
      );

      await expectBadRequest(
        'the set priority reason',
        await admin.raw('PUT', `/api/requests/${submitted.id}/priority`, {
          data: { version: header.version, priority: 'HIGH', reason: blank },
        })
      );

      await expectBadRequest(
        'set priority without a reason',
        await admin.raw('PUT', `/api/requests/${submitted.id}/priority`, {
          data: { version: header.version, priority: 'HIGH' },
        })
      );
    });

    await test.step('Act: the administrator actions that configure access carry blank or no reasons', async () => {
      const sourceValue = `${OWNED_PREFIX}${randomUUID()}`;
      const values = {
        sourceType: 'ATTRIBUTE' as const,
        sourceValue,
        role: 'REVIEWER' as const,
        reviewAreaKey: 'legal',
      };

      await expectBadRequest(
        'the new role mapping reason',
        await admin.raw('POST', '/api/admin/role-mappings', {
          data: { ...values, reason: blank },
        })
      );

      const createdResponse = await admin.raw('POST', '/api/admin/role-mappings', {
        data: { ...values, reason: random.sentence() },
      });
      expect(createdResponse.status()).toBe(201);
      const created = (await createdResponse.json()) as RoleMapping;

      await expectBadRequest(
        'the changed role mapping reason',
        await admin.raw('PUT', `/api/admin/role-mappings/${created.id}`, {
          data: { ...values, version: created.version, reason: blank },
        })
      );

      await expectBadRequest(
        'the removed role mapping reason',
        await admin.raw('POST', `/api/admin/role-mappings/${created.id}/remove`, {
          data: { version: created.version },
        })
      );

      await expectBadRequest(
        'the escalation user reason',
        await admin.raw('PUT', '/api/admin/escalation-users/legal', {
          data: { userId: adminMe.id, reason: blank },
        })
      );

      await expectBadRequest(
        'the removed escalation user reason',
        await admin.raw('POST', '/api/admin/escalation-users/legal/remove', {
          data: {},
        })
      );
    });

    await test.step('Act: an administrator override-submits a draft without a reason', async () => {
      const values = await seed(requester);
      const draft = await createDraft(
        requester,
        values,
        random.requestName('api-reason-override'),
        baseAnswers(values)
      );

      await expectBadRequest(
        'the override-submit reason',
        await admin.raw('POST', `/api/drafts/${draft.id}/override-submit`, {
          data: { version: draft.version },
        })
      );
    });
  });
});
