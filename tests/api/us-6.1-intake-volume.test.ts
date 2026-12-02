import { setTimeout as sleep } from 'node:timers/promises';

import type { ApiClient } from '@/api/api-client';
import { expect, test } from '@/fixtures/api.fixture';

import { submitConfidential } from './support/review';
import {
  auditDetail,
  auditEntries,
  dashboardDay,
  downloadDashboardCsv,
  freshBusinessUnit,
  intakeVolume,
  type IntakeVolume,
  type IntakeVolumeParams,
  query,
  sumRequests,
} from './support/reporting';

/**
 * US 6.1 — Intake Volume Dashboard (API). AC1: figures are read live, so "Data as of" is current (well inside the
 * 24-hour bound). AC2: date range, business unit and request type narrow every chart. AC3: the figures export to CSV,
 * audited.
 *
 * The chart maths (rolling months, "Other", the status-based approval rate) is pinned by the app's own integration
 * tests; here the contract, the filters and the export are proven against the real backend. A dashboard read makes
 * several queries, so a write landing between them can skew two charts by one: the exact checks filter by a business
 * unit no other test uses, and the global one retries a transient skew.
 */
test.describe.configure({ mode: 'serial' });

test.describe('US 6.1 intake volume dashboard (API)', () => {
  test.use({ persona: 'admin' });

  const consistent = async (
    api: ApiClient,
    params: IntakeVolumeParams = {}
  ): Promise<IntakeVolume> => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const figures = await intakeVolume(api, params);
      if (
        sumRequests(figures.byRequestType) === sumRequests(figures.submittedPerMonth) &&
        sumRequests(figures.byBusinessUnit) === sumRequests(figures.submittedPerMonth)
      ) {
        return figures;
      }
      await sleep(1_000);
    }
    throw new Error('The intake volume charts never agreed on a total.');
  };

  test('[test] AC1/AC2: the five charts are consistent and "Data as of" is current', async ({ api }) => {
    const figures = await consistent(api);
    const total = sumRequests(figures.submittedPerMonth);

    await test.step('Assert: Data as of is the live server clock (well inside 24 hours)', async () => {
      expect(Number.isNaN(Date.parse(figures.dataAsOf))).toBe(false);
      expect(Date.now() - Date.parse(figures.dataAsOf)).toBeLessThan(10 * 60_000);
    });

    await test.step('Assert: every chart counts the same requests', async () => {
      expect(sumRequests(figures.byRequestType)).toBe(total);
      expect(sumRequests(figures.byBusinessUnit)).toBe(total);
      const { approved, rejected, withdrawn } = figures.approvalRate;
      expect(approved + rejected + withdrawn).toBeLessThanOrEqual(total);
      expect([approved, rejected, withdrawn].every((count) => count >= 0)).toBe(true);
    });

    await test.step('Assert: months are ordered and the rolling 12 months end with the range', async () => {
      const months = figures.submittedPerMonth.map((month) => month.month);
      expect([...months].sort()).toEqual(months);
      expect(figures.last12Months).toHaveLength(12);
      expect(figures.last12Months.at(-1)?.month).toBe(months.at(-1));
      expect(figures.last12Months.at(-1)?.month).toBe(dashboardDay().slice(0, 7));
    });
  });

  test('[test] AC1/AC2: a submitted request is counted in its month, type and unit', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    const submitted = await submitConfidential(requester, random, 'api-6.1-counted', unit.id);

    const figures = await intakeVolume(api, { businessUnit: unit.id });

    await test.step('Assert: the new request is the unit’s only one, in every chart', async () => {
      expect(submitted.status).toBe('UNDER_REVIEW');
      expect(sumRequests(figures.submittedPerMonth)).toBe(1);
      expect(sumRequests(figures.last12Months)).toBe(1);
      expect(figures.submittedPerMonth.at(-1)?.month).toBe(dashboardDay().slice(0, 7));
      expect(sumRequests(figures.byRequestType)).toBe(1);
      expect(figures.byRequestType).toEqual([
        { key: 'ai-initiative', name: 'AI Initiative', requests: 1 },
      ]);
      expect(sumRequests(figures.byBusinessUnit)).toBe(1);
      expect(figures.byBusinessUnit[0]?.unit?.id).toBe(unit.id);
      expect(figures.approvalRate).toEqual({ approved: 0, rejected: 0, withdrawn: 0 });
    });

    await test.step('Assert: ranges outside the submission count nothing', async () => {
      const past = await intakeVolume(api, {
        businessUnit: unit.id,
        submittedFrom: '2000-01-01',
        submittedTo: '2000-01-31',
      });
      expect(sumRequests(past.submittedPerMonth)).toBe(0);
      expect(sumRequests(past.byRequestType)).toBe(0);

      const future = await intakeVolume(api, {
        businessUnit: unit.id,
        submittedFrom: dashboardDay(30),
        submittedTo: dashboardDay(60),
      });
      expect(sumRequests(future.submittedPerMonth)).toBe(0);
    });
  });

  test('[test] AC2: business unit and request type filters shape every chart', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    await submitConfidential(requester, random, 'api-6.1-filters', unit.id);

    await test.step('Assert: a unit filter keeps only that unit in every chart', async () => {
      const byUnit = await intakeVolume(api, { businessUnit: unit.id });
      expect(byUnit.byBusinessUnit.every((slice) => slice.unit?.id === unit.id)).toBe(true);
      expect(sumRequests(byUnit.byBusinessUnit)).toBe(sumRequests(byUnit.submittedPerMonth));
    });

    await test.step('Assert: adding the request-type filter keeps the same single request', async () => {
      const byBoth = await intakeVolume(api, {
        businessUnit: unit.id,
        requestType: 'ai-initiative',
      });
      expect(byBoth.byRequestType.every((slice) => slice.key === 'ai-initiative')).toBe(true);
      expect(sumRequests(byBoth.byRequestType)).toBe(1);
      expect(sumRequests(byBoth.submittedPerMonth)).toBe(1);
    });

    await test.step('Assert: a type the unit does not hold counts nothing', async () => {
      const otherType = await intakeVolume(api, {
        businessUnit: unit.id,
        requestType: 'data-access',
      });
      expect(sumRequests(otherType.submittedPerMonth)).toBe(0);
      expect(sumRequests(otherType.byRequestType)).toBe(0);
    });
  });

  test('[test] AC3: EXPORT gives the same figures as a CSV, with the byte order mark and an audit row', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const unit = await freshBusinessUnit(api, random);
    await submitConfidential(requester, random, 'api-6.1-export', unit.id);

    const params = { businessUnit: unit.id };
    const csv = await downloadDashboardCsv(api, '/api/dashboards/intake-volume/export', params);

    await test.step('Assert: the file is a CSV, named by its tab and the UTC date', async () => {
      expect(csv.status).toBe(200);
      expect(csv.contentType).toContain('text/csv');
      expect(csv.hasBom).toBe(true);
      expect(csv.fileName).toBe(`intake-volume-${dashboardDay()}.csv`);
      expect(csv.rows[0]).toEqual(['Chart', 'Category', 'Requests']);
    });

    await test.step('Assert: each chart’s rows sum to its one request', async () => {
      const charts = new Map<string, number>();
      for (const row of csv.rows.slice(1)) {
        charts.set(row[0]!, (charts.get(row[0]!) ?? 0) + Number(row[2]));
      }
      expect(charts.get('Submitted per month')).toBe(1);
      expect(charts.get('Requests per month (last 12 months)')).toBe(1);
      expect(charts.get('By request type')).toBe(1);
      expect(charts.get('By business unit')).toBe(1);
      expect(charts.get('Approval rate')).toBe(0);
      expect(
        csv.rows.filter((row) => row[0] === 'Requests per month (last 12 months)')
      ).toHaveLength(12);
    });

    await test.step('Assert: the export is audited with its tab, filters and row count', async () => {
      const entries = await auditEntries(api, 'DASHBOARD_EXPORTED');
      const recent = entries.filter((entry) => Date.now() - Date.parse(entry.at) < 120_000);
      let found: Awaited<ReturnType<typeof auditDetail>> | undefined;
      for (const entry of recent) {
        const detail = await auditDetail(api, entry.id);
        const filters = detail.after?.filters as Record<string, unknown> | undefined;
        if (detail.after?.tab === 'INTAKE_VOLUME' && filters?.businessUnit === unit.id) {
          found = detail;
          break;
        }
      }
      expect(found, 'A DASHBOARD_EXPORTED row for this export').toBeDefined();
      expect(found?.after?.rowCount).toBe(csv.rows.length - 1);
      expect(found?.entry.actor?.name).toBeTruthy();
    });
  });

  test('[test] AC1/AC2: access is enforced server-side and bad filters are refused', async ({
    api,
    as,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');

    await test.step('Assert: Requestors and Reviewers have no dashboard figures; Observers do', async () => {
      for (const client of [requester, reviewer]) {
        expect((await client.raw('GET', '/api/dashboards/intake-volume')).status()).toBe(403);
        expect((await client.raw('GET', '/api/dashboards/business-units')).status()).toBe(403);
      }
      expect((await observer.raw('GET', '/api/dashboards/intake-volume')).status()).toBe(200);
      expect((await observer.raw('GET', '/api/dashboards/business-units')).status()).toBe(200);
    });

    await test.step('Assert: a malformed or reversed range is a 400', async () => {
      const malformed = await api.raw('GET', '/api/dashboards/intake-volume?submittedFrom=not-a-day');
      expect(malformed.status()).toBe(400);

      const reversed = await api.raw(
        'GET',
        `/api/dashboards/intake-volume${query({
          submittedFrom: '2026-12-31',
          submittedTo: '2026-01-01',
        })}`
      );
      expect(reversed.status()).toBe(400);

      const badUnit = await api.raw(
        'GET',
        `/api/dashboards/intake-volume${query({ businessUnit: 'not-a-uuid' })}`
      );
      expect(badUnit.status()).toBe(400);
    });

    await test.step('Assert: a range over 36 months is RANGE_TOO_LONG on the start field', async () => {
      const response = await api.raw(
        'GET',
        `/api/dashboards/intake-volume${query({ submittedFrom: '2020-01-01' })}`
      );
      expect(response.status()).toBe(400);
      const problem = (await response.json()) as {
        code?: string;
        max?: number;
        fieldErrors?: Record<string, string>;
      };
      expect(problem.code).toBe('RANGE_TOO_LONG');
      expect(problem.max).toBe(36);
      expect(problem.fieldErrors?.submittedFrom).toBe('RANGE_TOO_LONG');
    });
  });
});
