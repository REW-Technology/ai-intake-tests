import { expect, test } from '@/fixtures/api.fixture';

import { submitConfidential } from './support/review';
import { freshBusinessUnit } from './support/reporting';
import {
  addNonWorkingDay,
  adminUser,
  adminUsers,
  auditEntries,
  auditTotal,
  businessUnitCsv,
  businessUnits,
  createBusinessUnit,
  emailOutbox,
  emailOutboxEntry,
  escalationUsers,
  futureWeekday,
  futureWeekend,
  nonWorkingDays,
  removeEscalationUser,
  removeNonWorkingDay,
  renameNonWorkingDay,
  setEscalationUser,
  updateBusinessUnit,
  type ValidationProblem,
} from './support/admin';

/**
 * US 5.2 Role Definitions — Administrator: every admin screen is reachable and usable by an Administrator and
 * refused to the other roles. The role tests in `us-5.2-rbac.test.ts` cover Access, Audit log and Dashboards; this
 * file adds Business units (and the working-day calendar), escalation users, users and the email outbox.
 */
test.describe('US 5.2 Administrator admin screens (API)', () => {
  test.use({ persona: 'admin' });

  test('[test] AC4: an Administrator adds, edits, deactivates and exports business units', async ({
    api,
    random,
  }) => {
    const createdBefore = await auditTotal(api, 'BUSINESS_UNIT_CREATED');
    const changedBefore = await auditTotal(api, 'BUSINESS_UNIT_CHANGED');
    const unit = await freshBusinessUnit(api, random);

    await test.step('Assert: the new unit is listed, active and unused', async () => {
      const page = await businessUnits(api);
      const saved = page.items.find((item) => item.id === unit.id);
      expect(saved, `Business unit ${unit.code}`).toBeDefined();
      expect(saved?.code).toBe(unit.code);
      expect(saved?.active).toBe(true);
      expect(saved?.usedInRequestIds).toBe(false);
    });

    const renamed = `${unit.name} ${random.word()}`;
    const mission = random.sentence();
    const response = await updateBusinessUnit(api, unit.id, {
      code: unit.code,
      name: renamed,
      mission,
      active: true,
      version: 0,
    });
    expect(response.status()).toBe(200);
    const updated = (await response.json()) as {
      name: string;
      mission: string;
      active: boolean;
      version: number;
    };

    await test.step('Assert: the edit saves the name and mission at the next version', async () => {
      expect(updated.name).toBe(renamed);
      expect(updated.mission).toBe(mission);
      expect(updated.active).toBe(true);
      expect(updated.version).toBe(1);
    });

    await test.step('Assert: the CSV export carries the unit', async () => {
      const csv = await businessUnitCsv(api);
      expect(csv.status()).toBe(200);
      expect(await csv.text()).toContain(`${unit.code},${renamed},true,`);
    });

    await test.step('Assert: a duplicate code, an invalid unit and a stale version are refused', async () => {
      const duplicate = await createBusinessUnit(api, {
        code: unit.code.toLowerCase(),
        name: random.sentence(),
      });
      expect(duplicate.status()).toBe(409);
      expect(((await duplicate.json()) as ValidationProblem).code).toBe('CODE_DUPLICATE');

      const invalid = await createBusinessUnit(api, { code: 'T5', name: ' ' });
      expect(invalid.status()).toBe(422);
      expect(((await invalid.json()) as ValidationProblem).fieldErrors).toMatchObject({
        code: 'CODE_INVALID',
        name: 'NAME_MISSING',
      });

      const stale = await updateBusinessUnit(api, unit.id, {
        code: unit.code,
        name: renamed,
        active: true,
        version: 0,
      });
      expect(stale.status()).toBe(409);
      expect(((await stale.json()) as ValidationProblem).code).toBe('VERSION_CONFLICT');
    });

    const deactivated = await updateBusinessUnit(api, unit.id, {
      code: unit.code,
      name: renamed,
      active: false,
      version: updated.version,
    });
    await test.step('Assert: deactivating removes the unit from the form pick list', async () => {
      expect(deactivated.status()).toBe(200);
      expect(((await deactivated.json()) as { active: boolean }).active).toBe(false);
      const options = await api.get<{ items: { code: string }[] }>('/api/business-units?size=100');
      expect(options.items.map((item) => item.code)).not.toContain(unit.code);
    });

    await test.step('Assert: the add and the edits are audited', async () => {
      expect(await auditTotal(api, 'BUSINESS_UNIT_CREATED')).toBeGreaterThan(createdBefore);
      expect(await auditTotal(api, 'BUSINESS_UNIT_CHANGED')).toBeGreaterThan(changedBefore);
    });
  });

  test('[test] AC4: an Administrator manages the working-day calendar', async ({ api, random }) => {
    const addedBefore = await auditTotal(api, 'NON_WORKING_DAY_ADDED');
    const changedBefore = await auditTotal(api, 'NON_WORKING_DAY_CHANGED');
    const removedBefore = await auditTotal(api, 'NON_WORKING_DAY_REMOVED');

    let day: string | undefined;
    const name = `[test] ${random.word()} holiday`;
    for (let attempt = 0; attempt < 5 && !day; attempt += 1) {
      const candidate = futureWeekday(random);
      const response = await addNonWorkingDay(api, { day: candidate, name });
      if (response.status() === 201) day = candidate;
      else expect(response.status(), await response.text()).toBe(409);
    }
    if (!day) throw new Error('Could not add a unique non-working day.');
    const addedDay = day;

    try {
      await test.step('Assert: the day is listed under its year', async () => {
        const list = await nonWorkingDays(api, Number(addedDay.slice(0, 4)));
        expect(list.items).toContainEqual({ day: addedDay, name });
      });

      const renamed = `${name} renamed`;
      const changed = await renameNonWorkingDay(api, addedDay, renamed);
      expect(changed.status()).toBe(200);
      await test.step('Assert: the rename shows in the list', async () => {
        const list = await nonWorkingDays(api, Number(addedDay.slice(0, 4)));
        expect(list.items).toContainEqual({ day: addedDay, name: renamed });
      });

      await test.step('Assert: a weekend, a missing name and a duplicate day are refused', async () => {
        const weekend = await addNonWorkingDay(api, {
          day: futureWeekend(random),
          name: random.sentence(),
        });
        expect(weekend.status()).toBe(422);
        expect(((await weekend.json()) as ValidationProblem).fieldErrors).toMatchObject({
          day: 'DAY_WEEKEND',
        });

        const nameless = await addNonWorkingDay(api, { day: futureWeekday(random), name: ' ' });
        expect(nameless.status()).toBe(422);
        expect(((await nameless.json()) as ValidationProblem).fieldErrors).toMatchObject({
          name: 'NAME_MISSING',
        });

        const duplicate = await addNonWorkingDay(api, { day: addedDay, name: random.sentence() });
        expect(duplicate.status()).toBe(409);
        expect(((await duplicate.json()) as ValidationProblem).code).toBe('DAY_EXISTS');
      });

      const removed = await removeNonWorkingDay(api, addedDay);
      expect(removed.status()).toBe(204);
      day = undefined;

      await test.step('Assert: the day is gone and every change is audited', async () => {
        const list = await nonWorkingDays(api, Number(addedDay.slice(0, 4)));
        expect(list.items.map((item) => item.day)).not.toContain(addedDay);
        expect(await auditTotal(api, 'NON_WORKING_DAY_ADDED')).toBeGreaterThan(addedBefore);
        expect(await auditTotal(api, 'NON_WORKING_DAY_CHANGED')).toBeGreaterThan(changedBefore);
        expect(await auditTotal(api, 'NON_WORKING_DAY_REMOVED')).toBeGreaterThan(removedBefore);
      });
    } finally {
      if (day) await removeNonWorkingDay(api, day);
    }
  });

  test('[test] AC4: an Administrator sets and removes an area escalation user with a reason', async ({
    api,
    random,
  }) => {
    const areaKey = 'enterprise-architecture';
    const users = await adminUsers(api, 'local-reviewer-2@example.com');
    const escalationUser = users.items.find(
      (user) => user.email === 'local-reviewer-2@example.com'
    );
    expect(escalationUser, 'The second Legal reviewer').toBeDefined();

    const setReason = random.sentence();
    const removeReason = random.sentence();
    try {
      const set = await setEscalationUser(api, areaKey, escalationUser!.id, setReason);
      expect(set.status()).toBe(200);

      await test.step('Assert: the area names the chosen person and the administrator who set it', async () => {
        const list = await escalationUsers(api);
        const area = list.items.find((item) => item.areaKey === areaKey);
        expect(area?.user?.id).toBe(escalationUser!.id);
        expect(area?.updatedBy?.name).toBe('Local Admin');
      });

      const removed = await removeEscalationUser(api, areaKey, removeReason);
      expect(removed.status()).toBe(204);

      await test.step('Assert: removing it falls back to every Administrator', async () => {
        const list = await escalationUsers(api);
        expect(list.items.find((item) => item.areaKey === areaKey)?.user).toBeNull();
      });

      await test.step('Assert: both changes are audited with their reasons', async () => {
        const set = await auditEntries(api, 'ESCALATION_USER_SET');
        const remove = await auditEntries(api, 'ESCALATION_USER_REMOVED');
        expect(set.some((entry) => entry.reason === setReason)).toBe(true);
        expect(remove.some((entry) => entry.reason === removeReason)).toBe(true);
      });
    } finally {
      await removeEscalationUser(api, areaKey, 'test cleanup');
    }
  });

  test('[test] AC4: an Administrator reads the users and the email outbox, including one email’s address', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    const submitted = await submitConfidential(requester, random, 'api-5.2-admin-outbox', unit.id);

    await test.step('Assert: the user list and one user’s grants are readable', async () => {
      const users = await adminUsers(api, 'local-reviewer-2@example.com');
      const reviewer = users.items.find((user) => user.email === 'local-reviewer-2@example.com');
      expect(reviewer).toBeDefined();
      expect(reviewer?.roles).toEqual(expect.arrayContaining(['REQUESTOR', 'REVIEWER']));

      const detail = await adminUser(api, reviewer!.id);
      expect(detail.user.email).toBe('local-reviewer-2@example.com');
      expect(detail.grants.map((grant) => grant.role)).toEqual(
        expect.arrayContaining(['REQUESTOR', 'REVIEWER'])
      );
      expect(detail.attributes.length).toBeGreaterThan(0);
    });

    await test.step('Assert: the outbox lists the request’s queued email, newest first', async () => {
      const outbox = await emailOutbox(api);
      const entry = outbox.items.find((item) => item.requestNo === submitted.requestNo);
      expect(entry, `An email for ${submitted.requestNo}`).toBeDefined();
      expect(entry?.toUserName).toBeTruthy();
      expect(['PENDING', 'SENT', 'FAILED', 'EXPIRED', 'SUPPRESSED']).toContain(entry?.status);
    });

    await test.step('Assert: one email’s detail adds its address and no subject or body', async () => {
      const outbox = await emailOutbox(api);
      const entry = outbox.items.find((item) => item.requestNo === submitted.requestNo)!;
      const detail = await emailOutboxEntry(api, entry.id);
      expect(Object.keys(detail).sort()).toEqual(['entry', 'toAddress']);
      expect(detail.toAddress).toMatch(/@example\.com$/);
      expect(detail).not.toHaveProperty('subject');
      expect(detail).not.toHaveProperty('body');
    });
  });

  test('[test] AC4: every admin screen keeps out a Requester, a Reviewer and an Observer', async ({
    api,
    as,
  }) => {
    const paths = [
      '/api/admin/business-units',
      '/api/admin/calendar/non-working-days?year=2027',
      '/api/admin/escalation-users',
      '/api/admin/users',
      '/api/admin/email-outbox',
      '/api/admin/audit-log',
      '/api/admin/role-mappings',
    ];

    await test.step('Assert: each screen answers an Administrator', async () => {
      for (const path of paths) {
        expect((await api.raw('GET', path)).status(), path).toBe(200);
      }
    });

    for (const persona of ['requester1', 'reviewerTech', 'observer'] as const) {
      const client = await as(persona);
      await test.step(`Assert: ${persona} is refused every admin screen`, async () => {
        for (const path of paths) {
          expect((await client.raw('GET', path)).status(), `${persona}: ${path}`).toBe(403);
        }
      });
    }
  });
});
