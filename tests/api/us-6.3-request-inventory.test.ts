import { expect, test } from '@/fixtures/api.fixture';

import { submitConfidential } from './support/review';
import {
  auditDetail,
  auditEntries,
  downloadDashboardCsv,
  freshBusinessUnit,
  type Page,
  requestInventory,
  sumRequests,
} from './support/reporting';

/**
 * US 6.3 — Request Inventory Dashboard (API). AC1: every request is in scope (subject to the role's permissions).
 * AC2: Status, Type, Business unit, Priority, Date range and Assigned reviewer narrow the figures exactly as All
 * requests does. AC3: CSV export (the requirement also names PDF; PDF is a built-out gap, D-43, noted in the manual
 * case). A fresh business unit keeps each case’s figures exact while the rest of the suite writes.
 */
test.describe('US 6.3 request inventory dashboard (API)', () => {
  test.use({ persona: 'admin' });

  test('[test] AC1/AC2: the charts count the same requests as All requests', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    const submitted = await submitConfidential(requester, random, 'api-6.3-counts', unit.id);

    const inventory = await requestInventory(api, { businessUnit: unit.id });
    const all = await api.get<Page<unknown>>(`/api/requests?businessUnit=${unit.id}&size=1`);

    await test.step('Assert: Data as of is the live server clock', async () => {
      expect(Date.now() - Date.parse(inventory.dataAsOf)).toBeLessThan(10 * 60_000);
    });

    await test.step('Assert: every chart counts the unit’s one request', async () => {
      expect(all.totalItems).toBe(1);
      expect(sumRequests(inventory.byStatus)).toBe(1);
      expect(inventory.byStatus).toEqual([{ status: 'UNDER_REVIEW', requests: 1 }]);
      expect(sumRequests(inventory.byRequestType)).toBe(1);
      expect(sumRequests(inventory.byBusinessUnit)).toBe(1);
      expect(inventory.byBusinessUnit[0]?.unit?.id).toBe(unit.id);
      expect(sumRequests(inventory.openByPriority)).toBe(1);
      expect(submitted.status).toBe('UNDER_REVIEW');
    });

    await test.step('Assert: the priority chart always offers High, Medium and Low', async () => {
      expect(inventory.openByPriority.map((count) => count.priority)).toEqual([
        'HIGH',
        'MEDIUM',
        'LOW',
      ]);
    });

    await test.step('Assert: the open/closed line is ordered by month', async () => {
      const months = inventory.openClosedPerMonth.map((month) => month.month);
      expect([...months].sort()).toEqual(months);
      expect(
        inventory.openClosedPerMonth.every((month) => month.open >= 0 && month.closed >= 0)
      ).toBe(true);
      expect(inventory.openClosedPerMonth.at(-1)?.open).toBe(1);
    });
  });

  test('[test] AC2: Status, Type, Business unit, Priority and Date range narrow the figures', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    await submitConfidential(requester, random, 'api-6.3-filters', unit.id);
    const all = await requestInventory(api, { businessUnit: unit.id });
    const openPriority = all.openByPriority.find((count) => count.requests > 0)!.priority;

    await test.step('Assert: Status and Type narrow to the same request as All requests', async () => {
      const filtered = await requestInventory(api, {
        businessUnit: unit.id,
        status: ['UNDER_REVIEW'],
        requestType: 'ai-initiative',
      });
      expect(sumRequests(filtered.byStatus)).toBe(1);
      expect(filtered.byStatus.every((count) => count.status === 'UNDER_REVIEW')).toBe(true);
      expect(
        filtered.byRequestType.every((count) => count.key === 'ai-initiative' && count.requests === 1)
      ).toBe(true);
    });

    await test.step('Assert: the request’s priority counts it; another priority does not', async () => {
      const matching = await requestInventory(api, {
        businessUnit: unit.id,
        priority: [openPriority],
      });
      expect(matching.openByPriority.find((count) => count.priority === openPriority)?.requests).toBe(
        1
      );
      // A filter that matches nothing and has no date range is a 500 (Bug #6); the dedicated case covers it.
    });

    await test.step('Assert: a date range outside the data counts nothing', async () => {
      const inventory = await requestInventory(api, {
        businessUnit: unit.id,
        submittedFrom: '2000-01-01',
        submittedTo: '2000-01-31',
      });
      expect(sumRequests(inventory.byStatus)).toBe(0);
      expect(sumRequests(inventory.byRequestType)).toBe(0);
      expect(sumRequests(inventory.byBusinessUnit)).toBe(0);
      expect(
        inventory.openClosedPerMonth.every((month) => month.open === 0 && month.closed === 0)
      ).toBe(true);
    });
  });

  test('[test] AC2: a filter with no matches shows empty figures (Bug #6)', async ({
    api,
    as,
    random,
  }) => {
    test.fail(
      true,
      'GitHub #10: request inventory answers 500 when a filter matches no requests and no date range is given.'
    );
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    await submitConfidential(requester, random, 'api-6.3-empty', unit.id);

    const empty = await requestInventory(api, {
      businessUnit: unit.id,
      status: ['APPROVED'],
    });
    expect(sumRequests(empty.byStatus)).toBe(0);
    expect(sumRequests(empty.byRequestType)).toBe(0);
    expect(sumRequests(empty.byBusinessUnit)).toBe(0);
    expect(sumRequests(empty.openByPriority)).toBe(0);
  });

  test('[test] AC1/AC2: the Assigned reviewer filter is Administrators only, and access is enforced', async ({
    api,
    as,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');
    const reviewerMe = await reviewer.get<{ id: string }>('/api/me');

    await test.step('Assert: Requestors and Reviewers have no inventory figures; Observers do', async () => {
      for (const client of [requester, reviewer]) {
        expect((await client.raw('GET', '/api/dashboards/request-inventory')).status()).toBe(403);
      }
      expect((await observer.raw('GET', '/api/dashboards/request-inventory')).status()).toBe(200);
    });

    await test.step('Assert: only an Administrator may filter by the assigned reviewer', async () => {
      const filtered = await api.raw(
        'GET',
        `/api/dashboards/request-inventory?assignee=${reviewerMe.id}`
      );
      expect(filtered.status()).toBe(200);

      const refused = await observer.raw(
        'GET',
        `/api/dashboards/request-inventory?assignee=${reviewerMe.id}`
      );
      expect(refused.status()).toBe(403);
    });
  });

  test('[test] AC3: EXPORT gives the matching requests as a CSV (All requests for an Administrator)', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    const submitted = await submitConfidential(requester, random, 'api-6.3-export', unit.id);
    const csv = await downloadDashboardCsv(api, '/api/requests/export', { businessUnit: unit.id });

    await test.step('Assert: the Administrator gets All requests’ CSV with its columns', async () => {
      expect(csv.status).toBe(200);
      expect(csv.contentType).toContain('text/csv');
      expect(csv.hasBom).toBe(true);
      expect(csv.fileName).toMatch(/^requests-\d{4}-\d{2}-\d{2}\.csv$/);
      expect(csv.rows[0]).toEqual([
        'Request ID',
        'Request name',
        'Request type',
        'Business unit',
        'Status',
        'Waiting on',
        'Priority',
        'Assigned owner',
        'Submitted (UTC)',
        'Last updated (UTC)',
      ]);
    });

    await test.step('Assert: the one row is the unit’s request', async () => {
      expect(csv.rows).toHaveLength(2);
      expect(csv.rows[1]?.[0]).toBe(submitted.requestNo);
      expect(csv.rows[1]?.[4]).toBe('Under Review');
      expect(csv.rows[1]?.[3]).toContain(unit.code);
    });

    await test.step('Assert: the export is audited with its filter and row count', async () => {
      const entries = await auditEntries(api, 'REQUESTS_EXPORTED');
      const recent = entries.filter((entry) => Date.now() - Date.parse(entry.at) < 120_000);
      let found: Awaited<ReturnType<typeof auditDetail>> | undefined;
      for (const entry of recent) {
        const detail = await auditDetail(api, entry.id);
        const filters = detail.after?.filters as Record<string, unknown> | undefined;
        if (filters?.businessUnit === unit.id) {
          found = detail;
          break;
        }
      }
      expect(found, 'A REQUESTS_EXPORTED row for this export').toBeDefined();
      expect(found?.after?.rowCount).toBe(1);
    });

    await test.step('Assert: an Observer gets the Request Summary columns instead', async () => {
      const observer = await as('observer');
      const summaries = await downloadDashboardCsv(observer, '/api/request-summaries/export');
      expect(summaries.status).toBe(200);
      expect(summaries.fileName).toMatch(/^request-summaries-\d{4}-\d{2}-\d{2}\.csv$/);
      expect(summaries.rows[0]).toEqual([
        'Request ID',
        'Request name',
        'Status',
        'Decision status',
        'Business unit',
        'Value drivers',
      ]);
    });
  });

  test('[test] AC3: the inventory exports CSV only; there is no PDF export (D-43)', async ({
    api,
  }) => {
    const pdf = await api.raw('POST', '/api/requests/export.pdf');
    expect([404, 405], 'D-43: only the CSV export is built').toContain(pdf.status());
  });
});
