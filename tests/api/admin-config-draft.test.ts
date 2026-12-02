import { expect, test } from '@/fixtures/api.fixture';

import { problemCode } from './support/ai-initiative';
import {
  changeReviewArea,
  changeScoringModel,
  changeSetting,
  changeSlaPolicy,
  configEndpointStatuses,
  configReleases,
  currentDraft,
  discardDraft,
  dryRunDraft,
  liveReleaseContent,
  numericSetting,
  olderReleaseDrafts,
  olderReleaseRequests,
  openDraft,
  publishDraft,
  republishRelease,
  validateDraft,
  type ConfigDraft,
} from './support/config';

/**
 * Admin configuration without a deployment — the evidence US 2.1 AC5 (STEP trigger logic) and US 3.1 AC2 (routing
 * rules) rely on. The rules and trigger sets ship as release content; an Administrator copies the live release into a
 * draft, changes it, validates and dry-runs it, and discards it. Nothing is published here (the manual cases do that),
 * so the live release and parallel tests are untouched.
 *
 * Also pins the deliberate gap D-26: there is no in-app editor endpoint for an individual routing rule or STEP set;
 * those travel through the workbook upload, so a direct PUT is refused.
 */

test.describe.configure({ mode: 'serial' });

test.describe('Admin configuration draft lifecycle (US 2.1 AC5, US 3.1 AC2)', () => {
  test.afterEach(async ({ as }) => {
    await discardDraft(await as('admin'));
  });

  test('[test] an Administrator changes a setting, validates and dry-runs a draft without publishing', async ({
    api,
    as,
    random,
  }) => {
    test.setTimeout(90_000);
    const admin = await as('admin');
    const draft = await openDraft(admin);

    try {
      const items = (await currentDraft(admin))!;
      await test.step('Assert: the draft is a copy of the live release with its editable settings', async () => {
        expect(items.draft.id).toBe(draft.id);
        expect(items.draft.number).toBeGreaterThan(0);
        expect(items.settings.length).toBeGreaterThan(0);
        expect(items.reviewAreas.length).toBeGreaterThan(0);
      });

      await test.step('Assert: routing rules and STEP trigger sets are release content, not compiled code', async () => {
        const zip = await admin.raw('GET', '/api/admin/config/releases/live/content');
        expect(zip.status()).toBe(200);
        const archive = await zip.body();
        expect(archive.includes('routing-rules.json')).toBe(true);
        expect(archive.includes('step-sets.json')).toBe(true);
      });

      const setting = numericSetting(items.settings);
      const nextValue = Number(setting.value ?? 0) + random.int(1, 500);
      let changed;
      await test.step('Act: change a routing setting in the draft (no deployment)', async () => {
        changed = await changeSetting(admin, setting.key, draft.version, nextValue);
        expect(changed.version).toBeGreaterThan(draft.version);
      });

      await test.step('Assert: the changed draft validates with no blocking problem', async () => {
        const validation = await validateDraft(admin, changed!.version);
        expect(Array.isArray(validation.problems)).toBe(true);
        expect(validation.manualAssignmentNeeded).toEqual([]);
      });

      await test.step('Assert: the dry run reports the draft against recent requests, changing nothing', async () => {
        const dryRun = await dryRunDraft(admin, changed!.version);
        expect(dryRun.total).toBeGreaterThanOrEqual(0);
        expect(dryRun.changed).toBeGreaterThanOrEqual(0);
        expect(Array.isArray(dryRun.notEvaluated)).toBe(true);
        expect(Array.isArray(dryRun.areas)).toBe(true);
        expect(Array.isArray(dryRun.requests)).toBe(true);
        // Still a draft, not live.
        const stillDraft = (await currentDraft(admin))!;
        expect(stillDraft.draft.version).toBe(changed!.version);
      });

      await test.step('Assert: D-26 — there is no per-rule or per-STEP-set editor endpoint', async () => {
        const rule = await admin.raw(
          'PUT',
          '/api/admin/config/draft/routing-rules/governance-all',
          { data: { version: changed!.version } }
        );
        expect([404, 405], 'No in-app routing-rule editor').toContain(rule.status());

        const stepSet = await admin.raw(
          'PUT',
          '/api/admin/config/draft/step-sets/sensitive-data',
          { data: { version: changed!.version } }
        );
        expect([404, 405], 'No in-app STEP-set editor').toContain(stepSet.status());
      });

      await test.step('Assert: a Requestor cannot read or change the configuration', async () => {
        expect((await api.raw('GET', '/api/admin/config/draft')).status()).toBe(403);
        expect((await api.raw('POST', '/api/admin/config/draft')).status()).toBe(403);
        expect((await api.raw('GET', '/api/admin/config/releases/live/content')).status()).toBe(403);
      });
    } finally {
      await discardDraft(admin);
    }
  });

  test('[test] discarding a draft leaves no draft, and a stale version is a conflict', async ({ as }) => {
    const admin = await as('admin');
    const draft = await openDraft(admin);

    await test.step('Assert: discarding removes the draft', async () => {
      const discarded = await admin.raw(
        'DELETE',
        `/api/admin/config/draft?version=${draft.version}`
      );
      expect(discarded.status()).toBe(204);
      expect(await currentDraft(admin)).toBeNull();
    });

    const second = await openDraft(admin);
    await test.step('Assert: validate and dry-run refuse a stale draft version', async () => {
      const validate = await admin.raw('POST', '/api/admin/config/draft/validate', {
        data: { version: second.version + 1 },
      });
      expect(validate.status()).toBe(409);
      expect(((await validate.json()) as { code?: string }).code).toBe('VERSION_CONFLICT');

      const dryRun = await admin.raw('POST', '/api/admin/config/draft/dry-run', {
        data: { version: second.version + 1 },
      });
      expect(dryRun.status()).toBe(409);
    });
  });
});

test.describe('Admin configuration items and releases (US 2.1 AC5, US 3.1 AC2, US 5.2)', () => {
  test.afterEach(async ({ as }) => {
    await discardDraft(await as('admin'));
  });

  test('[test] the draft lists settings, SLA policies, review areas and the AI Council scoring model', async ({
    as,
  }) => {
    const admin = await as('admin');
    await openDraft(admin);

    const items = (await currentDraft(admin))!;
    expect(items.settings.length).toBeGreaterThan(0);
    expect(items.slaPolicies.length).toBeGreaterThan(0);
    expect(items.reviewAreas.length).toBeGreaterThan(0);

    const policy = items.slaPolicies.find((candidate) => candidate.firstResponse !== null);
    expect(policy, 'an SLA policy with a first-response target').toBeDefined();
    expect(policy!.name).not.toBe('');
    expect(policy!.firstResponse!.workingDays).toBeGreaterThan(0);
    expect(items.reviewAreas.every((area) => typeof area.active === 'boolean')).toBe(true);

    const model = items.scoringModels.find((candidate) => candidate.key === 'ai-council');
    expect(model, 'the AI Council scoring model').toBeDefined();
    expect(model!.outputs.length).toBeGreaterThan(0);
    expect(model!.criteria.length).toBeGreaterThan(0);
    expect(model!.combinations.length).toBeGreaterThan(0);
    expect(model!.classes.length).toBeGreaterThan(0);
    expect(model!.criteria.every((criterion) => criterion.output !== null)).toBe(true);
    expect(model!.criteria.some((criterion) => (criterion.weight ?? 0) > 0)).toBe(true);
    expect(model!.combinations.some((combination) => (combination.weight ?? 0) > 0)).toBe(true);
    expect(model!.classes.some((scoreClass) => scoreClass.thresholds.length > 0)).toBe(true);
    expect(model!.classes.some((scoreClass) => scoreClass.inMix)).toBe(true);
  });

  test('[test] an SLA policy saves, check 15 refuses an impossible target, and an unknown policy is not found', async ({
    as,
  }) => {
    const admin = await as('admin');
    const draft = await openDraft(admin);

    const items = (await currentDraft(admin))!;
    const policy = items.slaPolicies.find((candidate) => candidate.firstResponse !== null)!;
    const nextDays = policy.firstResponse!.workingDays + 1;

    const savedResponse = await changeSlaPolicy(admin, policy.key, draft.version, {
      name: policy.name,
      firstResponse: { ...policy.firstResponse!, workingDays: nextDays },
      ...(policy.decision ? { decision: policy.decision } : {}),
    });
    expect(savedResponse.status(), await savedResponse.text()).toBe(200);
    const saved = (await savedResponse.json()) as ConfigDraft;
    expect(saved.version).toBe(draft.version + 1);

    const reread = (await currentDraft(admin))!;
    const changed = reread.slaPolicies.find((candidate) => candidate.key === policy.key)!;
    expect(changed.firstResponse!.workingDays).toBe(nextDays);

    const refused = await changeSlaPolicy(admin, policy.key, saved.version, {
      name: policy.name,
      firstResponse: { workingDays: 0, remindEveryWorkingDays: 1, escalateAfterWorkingDays: 1 },
      ...(policy.decision ? { decision: policy.decision } : {}),
    });
    expect(refused.status()).toBe(422);
    const problem = (await refused.json()) as {
      code?: string;
      fieldErrors?: Record<string, string>;
    };
    expect(problem.code).toBe('ITEM_INVALID');
    expect(problem.fieldErrors?.['firstResponse.workingDays']).toBe('SLA_POLICY_INVALID');

    const missing = await changeSlaPolicy(admin, 'no-such-policy', saved.version, { name: 'X' });
    expect(missing.status()).toBe(404);
    expect(await problemCode(missing)).toBe('ITEM_NOT_FOUND');
  });

  test('[test] a review area saves its name and Active, and an unknown area is not found', async ({ as }) => {
    const admin = await as('admin');
    const draft = await openDraft(admin);

    const items = (await currentDraft(admin))!;
    const area = items.reviewAreas[0]!;
    const nextName = `${area.name} (test ${draft.version})`;
    const savedResponse = await changeReviewArea(admin, area.key, draft.version, {
      name: nextName,
      active: !area.active,
    });
    expect(savedResponse.status(), await savedResponse.text()).toBe(200);
    const saved = (await savedResponse.json()) as ConfigDraft;
    expect(saved.version).toBe(draft.version + 1);

    const reread = (await currentDraft(admin))!;
    const changed = reread.reviewAreas.find((candidate) => candidate.key === area.key)!;
    expect(changed.name).toBe(nextName);
    expect(changed.active).toBe(!area.active);

    const missing = await changeReviewArea(admin, 'no-such-area', saved.version, {
      name: 'X',
      active: true,
    });
    expect(missing.status()).toBe(404);
    expect(await problemCode(missing)).toBe('ITEM_NOT_FOUND');
  });

  test('[test] the scoring model saves a class target and refuses weights that do not add up to 100', async ({
    as,
  }) => {
    const admin = await as('admin');
    const draft = await openDraft(admin);

    const items = (await currentDraft(admin))!;
    const model = items.scoringModels.find((candidate) => candidate.key === 'ai-council')!;
    const scoreClass = model.classes.find((candidate) => candidate.targetMax !== null) ?? model.classes[0]!;

    const savedResponse = await changeScoringModel(admin, model.key, draft.version, {
      classes: {
        [scoreClass.key]: {
          thresholds: scoreClass.thresholds.map((threshold, index) =>
            index === 0 ? threshold.value + 0.1 : threshold.value
          ),
          targetMin: 30,
          targetMax: 45,
        },
      },
    });
    expect(savedResponse.status(), await savedResponse.text()).toBe(200);
    const saved = (await savedResponse.json()) as ConfigDraft;
    expect(saved.version).toBe(draft.version + 1);

    const reread = (await currentDraft(admin))!;
    const changed = reread.scoringModels
      .find((candidate) => candidate.key === model.key)!
      .classes.find((candidate) => candidate.key === scoreClass.key)!;
    expect(changed.targetMin).toBe(30);
    expect(changed.targetMax).toBe(45);

    const refused = await changeScoringModel(admin, model.key, saved.version, {
      criteria: { [model.criteria[0]!.key]: 1 },
    });
    expect(refused.status()).toBe(422);
    const problem = (await refused.json()) as {
      code?: string;
      fieldErrors?: Record<string, string>;
    };
    expect(problem.code).toBe('ITEM_INVALID');
    expect(Object.values(problem.fieldErrors ?? {})).toContain('SCORING_MODEL_INVALID');

    const missing = await changeScoringModel(admin, 'no-such-model', saved.version, {});
    expect(missing.status()).toBe(404);
    expect(await problemCode(missing)).toBe('ITEM_NOT_FOUND');
  });

  test('[test] the Releases page names the live release, its zip downloads, and the older lists answer', async ({
    as,
  }) => {
    const admin = await as('admin');
    await discardDraft(admin);

    const releases = await configReleases(admin);
    expect(releases.live, 'a live release').not.toBeNull();
    expect(releases.draft).toBeNull();
    expect(releases.past.items.length).toBeGreaterThan(0);
    expect(releases.past.items[0]!.number).toBe(releases.live!.number);

    const zip = await liveReleaseContent(admin);
    expect(zip.status()).toBe(200);
    const headers = zip.headers();
    expect(headers['content-type']).toContain('application/zip');
    expect(headers['content-disposition']).toContain(
      `attachment; filename="release-${releases.live!.number}.zip"`
    );
    expect(headers['x-content-type-options']).toBe('nosniff');

    expect(Array.isArray((await olderReleaseDrafts(admin)).items)).toBe(true);
    expect(Array.isArray((await olderReleaseRequests(admin)).items)).toBe(true);
  });

  test('[test] republish refuses the live release and an unknown release', async ({ as }) => {
    const admin = await as('admin');
    await discardDraft(admin);
    const live = (await configReleases(admin)).live!;

    const liveAttempt = await republishRelease(admin, live.number);
    expect(liveAttempt.status()).toBe(409);
    expect(await problemCode(liveAttempt)).toBe('RELEASE_IS_LIVE');

    const unknown = await republishRelease(admin, 99999);
    expect(unknown.status()).toBe(404);
    expect(await problemCode(unknown)).toBe('RELEASE_NOT_FOUND');
  });

  test('[test] a publish without a note or at a stale version changes nothing', async ({ as }) => {
    const admin = await as('admin');
    const draft = await openDraft(admin);

    const noNote = await publishDraft(admin, { version: draft.version, note: ' ' });
    expect(noNote.status()).toBe(400);

    const stale = await publishDraft(admin, { version: draft.version + 1, note: 'x' });
    expect(stale.status()).toBe(409);
    expect(await problemCode(stale)).toBe('VERSION_CONFLICT');

    const still = (await currentDraft(admin))!;
    expect(still.draft.version).toBe(draft.version);
  });

  test('[test] a non-Administrator is refused every configuration endpoint', async ({ as }) => {
    const admin = await as('admin');
    await discardDraft(admin);
    const requester = await as('requester1');

    const statuses = await configEndpointStatuses(requester);
    const refused = Object.fromEntries(Object.keys(statuses).map((key) => [key, 403]));
    expect(statuses).toEqual(refused);
    expect(await currentDraft(admin)).toBeNull();
  });
});
