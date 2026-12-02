import { expect, test } from '@/fixtures/api.fixture';

import { submitConfidential } from './support/review';
import {
  approvalAging,
  auditDetail,
  auditEntries,
  dashboardDay,
  downloadDashboardCsv,
  overdueSteps,
  query,
  sumRequests,
} from './support/reporting';

/**
 * US 6.2 — Approval Aging Dashboard (API). AC1: steps past their SLA are returned with their working days late, so
 * the table can mark them in red (the UI proves the chip). AC2 (overdue reviewers get configured reminders) is a
 * timer feature proven by the app's `SlaTimersIT`; the manual case checks it end to end. AC3: Administrators only
 * (the requirement names the Governance Manager too, but DLR's newer Observer list excludes reviewer performance —
 * D-42).
 */
test.describe('US 6.2 approval aging dashboard (API)', () => {
  test.use({ persona: 'admin' });

  test('[test] AC1/AC3: an Administrator reads live aging figures and a routed step is counted', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    await submitConfidential(requester, random, 'api-6.2-aging');
    const figures = await approvalAging(api, {
      from: dashboardDay(-365),
      to: dashboardDay(0),
    });

    await test.step('Assert: Data as of is the live server clock', async () => {
      expect(Date.now() - Date.parse(figures.dataAsOf)).toBeLessThan(10 * 60_000);
    });

    await test.step('Assert: each month is ordered and a month without requests has no average', async () => {
      for (const series of [figures.averageApprovalPerMonth, figures.pendingAgePerMonth]) {
        const months = series.map((month) => month.month);
        expect([...months].sort()).toEqual(months);
        for (const month of series) {
          expect(month.requests).toBeGreaterThanOrEqual(0);
          if (month.requests === 0) expect(month.workingDays).toBeNull();
          else if (month.workingDays !== null) expect(month.workingDays).toBeGreaterThanOrEqual(0);
        }
      }
    });

    await test.step('Assert: the routed step appears in the reviewer and stage charts', async () => {
      expect(sumRequests(figures.byReviewer.map((age) => ({ requests: age.steps })))).toBeGreaterThanOrEqual(1);
      expect(sumRequests(figures.byStage.map((age) => ({ requests: age.steps })))).toBeGreaterThanOrEqual(1);
      expect(figures.byStage.every((age) => age.workingDays >= 0 && age.steps >= 0)).toBe(true);
      expect(figures.byReviewer.every((age) => age.workingDays >= 0 && age.steps >= 0)).toBe(true);
    });
  });

  test('[test] AC1: the late-steps table is ordered most overdue first and pages', async ({ api }) => {
    const page = await overdueSteps(api, { page: 0, size: 10 });
    const all = await overdueSteps(api, { page: 0, size: 100 });

    await test.step('Assert: every late step has the table fields and a non-negative late count', async () => {
      expect(page.page).toBe(0);
      expect(page.size).toBe(10);
      expect(page.totalItems).toBeGreaterThanOrEqual(page.items.length);
      for (const step of all.items) {
        expect(step.stepId).toBeTruthy();
        expect(step.requestId).toBeTruthy();
        expect(step.requestNo).toMatch(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
        expect(step.area.key).toBeTruthy();
        expect(['FIRST_RESPONSE', 'DECISION']).toContain(step.target);
        expect(Number.isNaN(Date.parse(step.dueAt))).toBe(false);
        expect(Number.isInteger(step.overdueWorkingDays)).toBe(true);
        expect(step.overdueWorkingDays).toBeGreaterThanOrEqual(0);
      }
    });

    await test.step('Assert: the rows are sorted most overdue first', async () => {
      const days = all.items.map((step) => step.overdueWorkingDays);
      expect(days).toEqual([...days].sort((left, right) => right - left));
    });

    await test.step('Assert: the area filter keeps only that area’s steps', async () => {
      const filtered = await overdueSteps(api, { area: 'security-architecture', size: 100 });
      expect(filtered.items.every((step) => step.area.key === 'security-architecture')).toBe(true);
    });

    await test.step('Assert: page and size are validated (1 to 100)', async () => {
      expect((await api.raw('GET', '/api/dashboards/approval-aging/overdue-steps?size=0')).status()).toBe(400);
      expect((await api.raw('GET', '/api/dashboards/approval-aging/overdue-steps?size=101')).status()).toBe(400);
      expect((await api.raw('GET', '/api/dashboards/approval-aging/overdue-steps?page=-1')).status()).toBe(400);
    });
  });

  test('[test] AC3: approval aging, its late steps and its export are Administrators only', async ({
    as,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');

    await test.step('Assert: Observers (the Governance Manager included) are refused', async () => {
      for (const path of [
        '/api/dashboards/approval-aging',
        '/api/dashboards/approval-aging/overdue-steps',
      ]) {
        expect((await observer.raw('GET', path)).status(), path).toBe(403);
      }
      expect((await observer.raw('POST', '/api/dashboards/approval-aging/export')).status()).toBe(403);
    });

    await test.step('Assert: Requestors and Reviewers are refused too', async () => {
      for (const client of [requester, reviewer]) {
        expect((await client.raw('GET', '/api/dashboards/approval-aging')).status()).toBe(403);
      }
    });
  });

  test('[test] AC1/AC3: bad ranges are refused; EXPORT matches the late-step rows and is audited', async ({
    api,
  }) => {
    await test.step('Assert: a reversed range and one over 36 months are 400', async () => {
      const reversed = await api.raw(
        'GET',
        `/api/dashboards/approval-aging${query({ from: '2026-12-31', to: '2026-01-01' })}`
      );
      expect(reversed.status()).toBe(400);

      const tooLong = await api.raw(
        'GET',
        `/api/dashboards/approval-aging${query({ from: '2020-01-01' })}`
      );
      expect(tooLong.status()).toBe(400);
      const problem = (await tooLong.json()) as {
        code?: string;
        fieldErrors?: Record<string, string>;
      };
      expect(problem.code).toBe('RANGE_TOO_LONG');
      expect(problem.fieldErrors?.from).toBe('RANGE_TOO_LONG');
    });

    const all = await overdueSteps(api, { size: 100 });
    const csv = await downloadDashboardCsv(api, '/api/dashboards/approval-aging/export', {
      area: 'security-architecture',
    });
    await test.step('Assert: the file is a CSV with the late-step columns', async () => {
      expect(csv.status).toBe(200);
      expect(csv.contentType).toContain('text/csv');
      expect(csv.hasBom).toBe(true);
      expect(csv.fileName).toMatch(/^open-steps-past-sla-\d{4}-\d{2}-\d{2}\.csv$/);
      expect(csv.rows[0]).toEqual([
        'Request ID',
        'Request name',
        'Review area',
        'Assigned to',
        'Target',
        'Due (UTC)',
        'Overdue (working days)',
      ]);
    });

    await test.step('Assert: every late step appears once (the export takes no range)', async () => {
      const ids = csv.rows.slice(1).filter((row) => row.length > 1).map((row) => row[0]);
      for (const step of all.items) expect(ids).toContain(step.requestNo);
    });

    await test.step('Assert: the export is audited with its tab and filters', async () => {
      const entries = await auditEntries(api, 'DASHBOARD_EXPORTED');
      const recent = entries.filter((entry) => Date.now() - Date.parse(entry.at) < 120_000);
      let found: Awaited<ReturnType<typeof auditDetail>> | undefined;
      for (const entry of recent) {
        const detail = await auditDetail(api, entry.id);
        const filters = detail.after?.filters as Record<string, unknown> | undefined;
        if (detail.after?.tab === 'APPROVAL_AGING' && filters?.area === 'security-architecture') {
          found = detail;
          break;
        }
      }
      expect(found, 'A DASHBOARD_EXPORTED row for the aging export').toBeDefined();
      expect(typeof found?.after?.rowCount).toBe('number');
    });
  });
});
