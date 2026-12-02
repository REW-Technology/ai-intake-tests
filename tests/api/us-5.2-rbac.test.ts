import { randomUUID } from 'node:crypto';

import type { ApiClient } from '@/api/api-client';
import type { Me, ProblemDetail, Role } from '@/api/types';
import { config, type Persona } from '@/config';
import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed } from './support/ai-initiative';
import { askOverride } from './support/compliance';
import { freshBusinessUnit } from './support/reporting';
import { actOnStep, SECURITY_AREA, stepOf, submitConfidential } from './support/review';

interface RoleMapping {
  id: string;
  sourceType: 'ATTRIBUTE' | 'ENTRA_GROUP' | 'USER_EMAIL';
  sourceValue: string;
  role: Role;
  reviewAreaKey: string | null;
  reviewAreaName: string | null;
  observerScope: string | null;
  version: number;
  standard: boolean;
  locked: boolean;
}

interface RoleMappingPage {
  items: RoleMapping[];
  page: number;
  size: number;
  totalItems: number;
}

interface AdminUserPage {
  items: {
    id: string;
    email: string;
    roles: Role[];
    reviewAreas: { key: string }[];
    observerScope: string[];
  }[];
  totalItems: number;
}

interface AuditEntry {
  id: string;
  action: string;
  reason?: string | null;
}

interface AuditPage {
  items: AuditEntry[];
}

type MappingBody = {
  sourceType: RoleMapping['sourceType'];
  sourceValue: string;
  role: Role;
  reviewAreaKey?: string;
  observerScope?: string;
  reason: string;
};

/** A fake user no other Playwright suite acts as, so changing its roles cannot disturb a parallel test. */
const EFFECT_USER = 'local-e2e-observer';
const EFFECT_EMAIL = 'local-e2e-observer@example.com';
/** Attribute mappings this suite owns, so cleanup never touches the standard ones. */
const OWNED_PREFIX = 'test:rbac:';

const pageOfMappings = (api: ApiClient): Promise<RoleMappingPage> =>
  api.get<RoleMappingPage>('/api/admin/role-mappings?size=100&page=0');

const createMapping = async (api: ApiClient, body: MappingBody): Promise<RoleMapping> => {
  const response = await api.raw('POST', '/api/admin/role-mappings', { data: body });
  expect(response.status(), await response.text()).toBe(201);
  return (await response.json()) as RoleMapping;
};

const removeMapping = (api: ApiClient, id: string, version: number, reason = 'test cleanup') =>
  api.raw('POST', `/api/admin/role-mappings/${id}/remove`, { data: { version, reason } });

const meAs = async (api: ApiClient, localUser: string): Promise<Me> => {
  const response = await api.raw('GET', '/api/me', {
    headers: { 'X-Local-User': localUser },
  });
  expect(response.status(), `GET /api/me as ${localUser}`).toBe(200);
  return (await response.json()) as Me;
};

const problemOf = async (response: Awaited<ReturnType<ApiClient['raw']>>) =>
  (await response.json()) as ProblemDetail & { fieldErrors?: Record<string, string> };

const auditAction = async (api: ApiClient, action: string): Promise<AuditEntry[]> =>
  (await api.get<AuditPage>(`/api/admin/audit-log?action=${action}&size=100`)).items;

/**
 * US 5.2 — Role-based access control (API). Roles come from DXM attributes and user-email mappings, resolved
 * automatically on every call (D-38); administrators configure the mappings without a deployment, with a reason
 * and an audit row; every endpoint checks the policy server-side (Spec 2).
 *
 * Serial: the two cases that change a user's roles share the dedicated `local-e2e-observer` fake user, so they
 * must not overlap. The other cases only create mappings with values this suite owns and removes them after.
 */
test.describe.configure({ mode: 'serial' });

test.describe('US 5.2 role-based access control (API)', () => {
  test.use({ persona: 'admin' });

  test.afterEach(async ({ api }) => {
    const page = await pageOfMappings(api);
    for (const mapping of page.items) {
      const owned =
        mapping.sourceValue.startsWith(OWNED_PREFIX) || mapping.sourceValue === EFFECT_EMAIL;
      if (owned && !mapping.standard) {
        await removeMapping(api, mapping.id, mapping.version);
      }
    }
  });

  test('[test] AC1/AC3: roles and areas resolve from mappings, and a user can hold several roles at once', async ({
    api,
  }) => {
    test.skip(!config.isLocal, 'The fake user used here exists only on the local profile.');

    const baseline = await meAs(api, EFFECT_USER);
    expect(baseline.roles).toEqual(['REQUESTOR']);

    const legal = await createMapping(api, {
      sourceType: 'USER_EMAIL',
      sourceValue: EFFECT_EMAIL,
      role: 'REVIEWER',
      reviewAreaKey: 'legal',
      reason: 'Legal reviewer',
    });
    const council = await createMapping(api, {
      sourceType: 'USER_EMAIL',
      sourceValue: EFFECT_EMAIL,
      role: 'REVIEWER',
      reviewAreaKey: 'ai-council',
      reason: 'AI Council reviewer',
    });
    const observer = await createMapping(api, {
      sourceType: 'USER_EMAIL',
      sourceValue: EFFECT_EMAIL,
      role: 'OBSERVER',
      observerScope: 'enterprise',
      reason: 'Enterprise observer',
    });
    expect([legal.version, council.version, observer.version]).toEqual([0, 0, 0]);

    await test.step('Assert: the next call resolves every mapped role, area and scope', async () => {
      const me = await meAs(api, EFFECT_USER);
      expect(me.roles).toEqual(['REQUESTOR', 'REVIEWER', 'OBSERVER']);
      expect(me.reviewAreas.map((area) => area.key)).toEqual(['ai-council', 'legal']);
      expect(me.observerScope).toEqual(['enterprise']);
    });

    await test.step('Assert: the administrator user list shows the same resolved roles', async () => {
      const users = await api.get<AdminUserPage>(
        `/api/admin/users?q=${encodeURIComponent(EFFECT_EMAIL)}&size=20`
      );
      const user = users.items.find((item) => item.email === EFFECT_EMAIL);
      expect(user, `No user ${EFFECT_EMAIL}`).toBeDefined();
      expect(user?.roles).toEqual(['REQUESTOR', 'REVIEWER', 'OBSERVER']);
      expect(user?.reviewAreas.map((area) => area.key)).toEqual(['ai-council', 'legal']);
      expect(user?.observerScope).toEqual(['enterprise']);
    });
  });

  test('[test] AC2/AC5: an administrator adds, edits and removes a mapping; it applies on the next call and is audited', async ({
    api,
    random,
  }) => {
    test.skip(!config.isLocal, 'The fake user used here exists only on the local profile.');

    const createReason = random.sentence();
    const created = await createMapping(api, {
      sourceType: 'USER_EMAIL',
      sourceValue: EFFECT_EMAIL,
      role: 'REVIEWER',
      reviewAreaKey: 'legal',
      reason: createReason,
    });

    await test.step('Assert: the role applies on the user’s next call (no re-login, no deployment)', async () => {
      const me = await meAs(api, EFFECT_USER);
      expect(me.roles).toContain('REVIEWER');
      expect(me.reviewAreas.map((area) => area.key)).toContain('legal');
    });

    await test.step('Assert: the add is in the audit log with its reason', async () => {
      const audit = await auditAction(api, 'ROLE_MAPPING_CREATED');
      expect(audit.some((entry) => entry.reason === createReason)).toBe(true);
    });

    const changeReason = random.sentence();
    const changed = await api.put<RoleMapping>(`/api/admin/role-mappings/${created.id}`, {
      data: {
        sourceType: 'USER_EMAIL',
        sourceValue: EFFECT_EMAIL,
        role: 'OBSERVER',
        observerScope: 'enterprise',
        version: created.version,
        reason: changeReason,
      },
    });
    expect(changed.version).toBe(1);

    await test.step('Assert: editing the mapping replaces the role on the next call', async () => {
      const me = await meAs(api, EFFECT_USER);
      expect(me.roles).toEqual(['REQUESTOR', 'OBSERVER']);
      expect(me.reviewAreas).toHaveLength(0);
      expect(me.observerScope).toEqual(['enterprise']);
    });

    const removeReason = random.sentence();
    await test.step('Assert: removing the mapping takes the role away on the next call', async () => {
      const removed = await removeMapping(api, created.id, changed.version, removeReason);
      expect(removed.status()).toBe(204);

      const me = await meAs(api, EFFECT_USER);
      expect(me.roles).toEqual(['REQUESTOR']);
      expect(me.reviewAreas).toHaveLength(0);
      expect(me.observerScope).toHaveLength(0);

      const gone = await api.raw('GET', `/api/admin/role-mappings/${created.id}`);
      expect(gone.status()).toBe(404);
    });

    await test.step('Assert: the change and removal are audited with their reasons', async () => {
      const changes = await auditAction(api, 'ROLE_MAPPING_CHANGED');
      expect(changes.some((entry) => entry.reason === changeReason)).toBe(true);
      const removals = await auditAction(api, 'ROLE_MAPPING_REMOVED');
      expect(removals.some((entry) => entry.reason === removeReason)).toBe(true);
    });
  });

  test('[test] AC2: invalid values, stale versions and locked standard mappings are refused', async ({
    api,
    random,
  }) => {
    await test.step('Assert: bad values answer 422 with the fields at fault', async () => {
      const response = await api.raw('POST', '/api/admin/role-mappings', {
        data: {
          sourceType: 'USER_EMAIL',
          sourceValue: 'not-an-email',
          role: 'OBSERVER',
          observerScope: 'ZZZ',
          reason: random.sentence(),
        },
      });
      expect(response.status()).toBe(422);
      const problem = await problemOf(response);
      expect(problem.code).toBe('ROLE_MAPPING_INVALID');
      expect(problem.fieldErrors).toMatchObject({
        sourceValue: 'EMAIL_INVALID',
        observerScope: 'OBSERVER_SCOPE_UNKNOWN',
      });
    });

    await test.step('Assert: an Entra-group mapping cannot be added', async () => {
      const response = await api.raw('POST', '/api/admin/role-mappings', {
        data: {
          sourceType: 'ENTRA_GROUP',
          sourceValue: 'group-reviewers',
          role: 'REVIEWER',
          reviewAreaKey: 'legal',
          reason: random.sentence(),
        },
      });
      expect(response.status()).toBe(422);
      expect((await problemOf(response)).fieldErrors).toMatchObject({
        sourceType: 'SOURCE_TYPE_NOT_ALLOWED',
      });
    });

    await test.step('Assert: the reason is required', async () => {
      const response = await api.raw('POST', '/api/admin/role-mappings', {
        data: {
          sourceType: 'ATTRIBUTE',
          sourceValue: `${OWNED_PREFIX}${random.word()}-${random.int(1000, 9999)}`,
          role: 'REVIEWER',
          reviewAreaKey: 'legal',
        },
      });
      expect(response.status()).toBe(400);
    });

    const owned = await createMapping(api, {
      sourceType: 'ATTRIBUTE',
      sourceValue: `${OWNED_PREFIX}${random.word()}-${random.int(1000, 9999)}`,
      role: 'REVIEWER',
      reviewAreaKey: 'legal',
      reason: random.sentence(),
    });

    await test.step('Assert: a stale version is a conflict on edit and on remove', async () => {
      await api.put<RoleMapping>(`/api/admin/role-mappings/${owned.id}`, {
        data: {
          sourceType: 'ATTRIBUTE',
          sourceValue: owned.sourceValue,
          role: 'OBSERVER',
          observerScope: 'enterprise',
          version: 0,
          reason: random.sentence(),
        },
      });

      const staleUpdate = await api.raw('PUT', `/api/admin/role-mappings/${owned.id}`, {
        data: {
          sourceType: 'ATTRIBUTE',
          sourceValue: owned.sourceValue,
          role: 'REVIEWER',
          reviewAreaKey: 'legal',
          version: 0,
          reason: random.sentence(),
        },
      });
      expect(staleUpdate.status()).toBe(409);
      expect((await problemOf(staleUpdate)).code).toBe('VERSION_CONFLICT');

      const staleRemove = await removeMapping(api, owned.id, 0);
      expect(staleRemove.status()).toBe(409);
      expect((await problemOf(staleRemove)).code).toBe('VERSION_CONFLICT');
    });

    await test.step('Assert: a standard mapping stays locked while its area is active', async () => {
      const mappings = await pageOfMappings(api);
      const administrator = mappings.items.find(
        (mapping) => mapping.sourceValue === 'aiintake:administrator:all'
      );
      expect(administrator, 'The standard Administrator mapping').toBeDefined();
      expect(administrator?.locked).toBe(true);

      const refusedRemove = await removeMapping(
        api,
        administrator!.id,
        administrator!.version,
        random.sentence()
      );
      expect(refusedRemove.status()).toBe(409);
      expect((await problemOf(refusedRemove)).code).toBe('STANDARD_MAPPING_LOCKED');
    });

    await test.step('Assert: an unknown mapping is 404', async () => {
      const unknown = await removeMapping(api, randomUUID(), 0);
      expect(unknown.status()).toBe(404);
    });
  });

  test('[test] AC4: permissions are enforced server-side for every role, not by hiding the UI', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');
    const submitted = await submitConfidential(requester, random, 'api-5.2-rbac-enforcement');

    await test.step('Assert: a Requester cannot reach administrator functions or dashboards', async () => {
      for (const path of [
        '/api/admin/role-mappings',
        '/api/admin/users',
        '/api/admin/audit-log',
        '/api/dashboards/approval-aging',
      ]) {
        expect((await requester.raw('GET', path)).status(), path).toBe(403);
      }

      expect((await requester.raw('GET', `/api/requests/${submitted.id}`)).status()).toBe(200);
      expect(
        (await requester.raw('GET', `/api/requests/${submitted.id}/scope-report`)).status()
      ).toBe(403);
    });

    await test.step('Assert: a Reviewer has the queue and their areas, not administration', async () => {
      expect((await reviewer.raw('GET', '/api/review-queue?view=all')).status()).toBe(200);
      for (const path of [
        '/api/admin/role-mappings',
        '/api/admin/users',
        '/api/dashboards/approval-aging',
        '/api/request-summaries',
      ]) {
        expect((await reviewer.raw('GET', path)).status(), path).toBe(403);
      }
      expect((await reviewer.raw('GET', `/api/requests/${submitted.id}`)).status()).toBe(200);
      expect(
        (await reviewer.raw('GET', `/api/requests/${submitted.id}/scope-report`)).status()
      ).toBe(200);
    });

    await test.step('Assert: an Observer gets summaries only, never the full request or its report', async () => {
      expect((await observer.raw('GET', '/api/dashboards/intake-volume')).status()).toBe(200);
      expect((await observer.raw('GET', '/api/dashboards/approval-aging')).status()).toBe(403);
      expect((await observer.raw('GET', '/api/admin/audit-log')).status()).toBe(403);

      const summaries = await observer.get<{ items: { id: string; requestNo: string }[] }>(
        '/api/request-summaries?size=100'
      );
      expect(summaries.items.map((item) => item.id)).toContain(submitted.id);

      const summary = await observer.get<{ id: string; requestNo: string }>(
        `/api/request-summaries/${submitted.id}`
      );
      expect(summary.requestNo).toBe(submitted.requestNo);

      expect((await observer.raw('GET', `/api/requests/${submitted.id}`)).status()).toBe(404);
      expect(
        (await observer.raw('GET', `/api/requests/${submitted.id}/scope-report`)).status()
      ).toBe(404);
    });

    await test.step('Assert: D-40 — an Observer still holds Requestor, so intake is not removed', async () => {
      const observerMe = await observer.get<Me>('/api/me');
      expect(observerMe.roles).toContain('REQUESTOR');
      expect(observerMe.roles).toContain('OBSERVER');
    });

    await test.step('Assert: an Administrator reaches every one of those endpoints', async () => {
      for (const path of [
        '/api/admin/role-mappings',
        '/api/admin/users',
        '/api/admin/audit-log',
        '/api/dashboards/approval-aging',
      ]) {
        expect((await api.raw('GET', path)).status(), path).toBe(200);
      }
      expect((await api.raw('GET', `/api/requests/${submitted.id}`)).status()).toBe(200);
      expect((await api.raw('GET', `/api/requests/${submitted.id}/scope-report`)).status()).toBe(
        200
      );
    });
  });

  test('[test] AC4: Needs attention counts and Show filters answer an Administrator only', async ({
    api,
    as,
    random,
  }) => {
    interface AttentionCounts {
      manualAssignment: number;
      overrideRequested: number;
      rejected: number;
      assigneeWithoutRole: number;
      stepAreaNotInPlan: number;
      rejectedWithinDays: number;
    }
    interface AllRequests {
      items: { id: string }[];
      totalItems: number;
    }

    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');
    const unit = await freshBusinessUnit(api, random);
    const before = await api.get<AttentionCounts>('/api/requests/attention-counts');

    const values = { ...(await seed(requester)), businessUnit: unit.id };
    const asked = await createDraft(
      requester,
      values,
      random.requestName('api-5.2-attention-ask'),
      { ...baseAnswers(values), data_sensitivity: 'CONFIDENTIAL' }
    );
    await askOverride(requester, asked.id, random.sentence());

    const rejected = await submitConfidential(
      requester,
      random,
      'api-5.2-attention-rejected',
      unit.id
    );
    await actOnStep(reviewer, rejected.id, SECURITY_AREA, 'NOT_RECOMMEND', random.sentence());

    const after = await api.get<AttentionCounts>('/api/requests/attention-counts');
    await test.step('Assert: the override ask and the recent rejection raise their counts', async () => {
      expect(after.overrideRequested).toBeGreaterThan(before.overrideRequested);
      expect(after.rejected).toBeGreaterThan(before.rejected);
      expect(after.rejectedWithinDays).toBeGreaterThan(0);
      expect(after.manualAssignment).toBeGreaterThanOrEqual(0);
      expect(after.assigneeWithoutRole).toBeGreaterThanOrEqual(0);
      expect(after.stepAreaNotInPlan).toBeGreaterThanOrEqual(0);
    });

    await test.step('Assert: each count opens All requests with its Show filter and the request', async () => {
      const overrides = await api.get<AllRequests>(
        `/api/requests?attention=OVERRIDE_REQUESTED&businessUnit=${unit.id}&size=100`
      );
      expect(overrides.items.map((item) => item.id)).toContain(asked.id);

      const rejections = await api.get<AllRequests>(
        `/api/requests?attention=REJECTED_RECENTLY&businessUnit=${unit.id}&size=100`
      );
      expect(rejections.items.map((item) => item.id)).toContain(rejected.id);
    });

    await test.step('Assert: Needs attention is an Administrator screen, not a Requester, Reviewer or Observer one', async () => {
      for (const [name, client] of [
        ['requester', requester],
        ['reviewer', reviewer],
        ['observer', observer],
      ] as const) {
        expect((await client.raw('GET', '/api/requests/attention-counts')).status(), name).toBe(
          403
        );
        expect(
          (await client.raw('GET', '/api/requests?attention=OVERRIDE_REQUESTED')).status(),
          name
        ).toBe(403);
      }
    });
  });

  test('[test] AC4: an Administrator overrides a Not recommend with a reason the requester sees', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');
    const submitted = await submitConfidential(requester, random, 'api-5.2-override');
    await actOnStep(reviewer, submitted.id, SECURITY_AREA, 'NOT_RECOMMEND', random.sentence());

    const step = await stepOf(reviewer, submitted.id, SECURITY_AREA);
    expect(step.status).toBe('NOT_RECOMMENDED');
    const reason = random.sentence();
    const overridePath = `/api/review-steps/${step.id}/override`;

    await test.step('Assert: only an Administrator may override the Not recommend', async () => {
      expect(
        (
          await requester.raw('POST', overridePath, { data: { version: step.version, reason } })
        ).status()
      ).toBe(403);
      expect(
        (
          await reviewer.raw('POST', overridePath, { data: { version: step.version, reason } })
        ).status()
      ).toBe(403);
      expect(
        (
          await observer.raw('POST', overridePath, { data: { version: step.version, reason } })
        ).status()
      ).toBe(404);
      expect(
        (await api.raw('POST', overridePath, { data: { version: step.version } })).status()
      ).toBe(400);
    });

    const overridden = await api.post<{ step: { status: string } }>(overridePath, {
      data: { version: step.version, reason },
    });
    expect(overridden.step.status).toBe('OVERRIDDEN');

    await test.step('Assert: the requester sees the Not recommend and the override reason', async () => {
      const requesterStep = await stepOf(requester, submitted.id, SECURITY_AREA);
      const actions = requesterStep.actions ?? [];
      expect(actions.map((action) => action.action)).toEqual(
        expect.arrayContaining(['NOT_RECOMMEND', 'OVERRIDE'])
      );
      expect(actions.find((action) => action.action === 'OVERRIDE')?.comment).toBe(reason);
    });
  });

  test('[test] AC4: an Administrator acts in any area without being assigned the step', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const submitted = await submitConfidential(requester, random, 'api-5.2-admin-unassigned');
    const step = await stepOf(api, submitted.id, SECURITY_AREA);
    expect(step.status).toBe('RECEIVED');
    expect(step.assignee ?? null).toBeNull();

    const comment = random.sentence();
    const response = await api.raw('POST', `/api/review-steps/${step.id}/actions`, {
      data: { version: step.version, action: 'RECOMMEND', comment },
    });
    expect(response.status()).toBe(200);

    const decided = await stepOf(api, submitted.id, SECURITY_AREA);
    expect(decided.status).toBe('RECOMMENDED');
    expect(decided.assignee ?? null).toBeNull();
    expect(decided.actions?.at(-1)?.comment).toBe(comment);
  });

  test('[test] AC1: the four reviewer personas cover all 14 areas, and two hold Legal', async ({
    as,
  }) => {
    test.skip(
      config.environment !== 'dev',
      'Checks the Dev DXM grants in qa-docs/qa-access-and-testing.md; local fake reviewers hold a smaller set.'
    );

    const expected: Record<string, string[]> = {
      reviewerTech: ['Enterprise Architecture', 'Security Architecture', 'Integration'],
      reviewerLegal: ['Legal', 'Privacy', 'Data Protection', 'Compliance'],
      reviewerFinance: ['Finance', 'Procurement', 'AI Council', 'CDO/AI'],
      reviewerGovernance: ['Governance', 'CRaaS', 'Data Owner', 'Legal'],
    };
    const normalise = (areas: string[]) => areas.map((name) => name.trim().toLowerCase()).sort();
    const areasByPersona = new Map<string, string[]>();

    for (const [persona, documented] of Object.entries(expected)) {
      const me = await (await as(persona as Persona)).get<Me>('/api/me');
      const areas = me.reviewAreas.map((area) => area.name);
      expect(normalise(areas), persona).toEqual(normalise(documented));
      areasByPersona.set(persona, normalise(areas));
    }

    await test.step('Assert: together the four reviewers cover 14 distinct areas', async () => {
      const union = new Set([...areasByPersona.values()].flat());
      expect(union.size).toBe(14);
    });

    await test.step('Assert: Legal is held by two reviewers, so hand-over can be tested', async () => {
      const legal = [...areasByPersona]
        .filter(([, areas]) => areas.includes('legal'))
        .map(([persona]) => persona);
      expect(legal.sort()).toEqual(['reviewerGovernance', 'reviewerLegal']);
    });
  });

  test('[test] AC4: an Observer sees request summaries across every business unit, read-only', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const observer = await as('observer');
    const firstUnit = await freshBusinessUnit(api, random);
    const secondUnit = await freshBusinessUnit(api, random);
    const inFirst = await submitConfidential(requester, random, 'api-5.2-observer-a', firstUnit.id);
    const inSecond = await submitConfidential(
      requester,
      random,
      'api-5.2-observer-b',
      secondUnit.id
    );

    await test.step('Assert: the summary list spans both business units', async () => {
      const summaries = await observer.get<{
        items: {
          id: string;
          requestNo: string;
          title: string;
          status: string;
          decisionStatus: string;
          businessUnit: { id: string; code: string; name: string };
          valueDrivers: string[];
        }[];
      }>('/api/request-summaries?size=100');
      const byId = new Map(summaries.items.map((item) => [item.id, item]));

      expect(byId.get(inFirst.id)?.businessUnit.id).toBe(firstUnit.id);
      expect(byId.get(inSecond.id)?.businessUnit.id).toBe(secondUnit.id);
    });

    await test.step('Assert: a summary has only the seven fields, with decision status and value drivers', async () => {
      const summary = await observer.get<
        Record<string, unknown> & {
          requestNo: string;
          decisionStatus: string;
          valueDrivers: string[];
        }
      >(`/api/request-summaries/${inFirst.id}`);

      expect(Object.keys(summary).sort()).toEqual(
        [
          'id',
          'requestNo',
          'title',
          'status',
          'decisionStatus',
          'businessUnit',
          'valueDrivers',
        ].sort()
      );
      expect(summary.requestNo).toBe(inFirst.requestNo);
      expect(summary.decisionStatus).toBe('IN_REVIEW');
      expect(summary.valueDrivers).toContain('Cost Reduction');
      expect(summary).not.toHaveProperty('answers');
      expect(summary).not.toHaveProperty('attachments');
      expect(summary).not.toHaveProperty('comments');
    });

    await test.step('Assert: the full request and the Scope Summary Report stay closed', async () => {
      for (const request of [inFirst, inSecond]) {
        expect((await observer.raw('GET', `/api/requests/${request.id}`)).status()).toBe(404);
        expect(
          (await observer.raw('GET', `/api/requests/${request.id}/scope-report`)).status()
        ).toBe(404);
      }
    });
  });

  test('[test] AC4: a user with no role can still submit, as on Dev, and has no administrator access', async ({
    as,
    random,
  }) => {
    test.skip(
      !config.isLocal && config.environment !== 'dev',
      'The QA access guide documents this Dev behaviour; local maps noRole to a requester.'
    );

    const noRole = await as('noRole');
    const values = await seed(noRole);
    const draft = await createDraft(
      noRole,
      values,
      random.requestName('no-role-intake'),
      baseAnswers(values)
    );

    await test.step('Assert: the no-role user creates a draft like a Requester', async () => {
      expect(draft.id).toBeTruthy();
      const mine = await noRole.get<{ items: { id: string }[] }>('/api/requests/mine?size=100');
      expect(mine.items.map((item) => item.id)).toContain(draft.id);
    });

    await test.step('Assert: the no-role user is still refused administrator functions', async () => {
      expect((await noRole.raw('GET', '/api/admin/role-mappings')).status()).toBe(403);
      expect((await noRole.raw('GET', '/api/admin/audit-log')).status()).toBe(403);
    });
  });
});
