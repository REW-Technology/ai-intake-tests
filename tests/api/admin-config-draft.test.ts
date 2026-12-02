import { expect, test } from '@/fixtures/api.fixture';

import {
  changeSetting,
  currentDraft,
  discardDraft,
  dryRunDraft,
  numericSetting,
  openDraft,
  validateDraft,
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
