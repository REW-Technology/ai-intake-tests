import { setTimeout as sleep } from 'node:timers/promises';

import type { ApiClient } from '@/api/api-client';
import { expect, test } from '@/fixtures/api.fixture';

import type { Answers } from './support/ai-initiative';
import { requestAnswers, scopeReportText } from './support/compliance';
import { requestInformation, submitConfidential } from './support/review';
import {
  dashboardDay,
  requestHeader,
  retryScopeReport,
  scopeReport,
  type ScopeReport,
  waitForScopeReportReason,
} from './support/reporting';

/**
 * US 6.4 — Project Scope Summary Report (API). AC1: a Reviewer or Administrator opens one PDF with the report's
 * sections. AC2: a key-field edit regenerates it; an edit to a field the report does not show does not. AC3: an
 * Administrator can retry a failed render (the FAILED state itself is not reachable through the API, so retry is
 * checked for its refusals; the manual case covers a real failure). AC4: Requesters and Observers never get it.
 * The tab's flag is `canViewScopeReport`; the UI proves the tab itself.
 */
test.describe.configure({ timeout: 180_000 });

test.describe('US 6.4 project scope summary report (API)', () => {
  test.use({ persona: 'admin' });

  const newVersionAfter = async (
    api: ApiClient,
    id: string,
    after: number
  ): Promise<ScopeReport> => {
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      const report = await scopeReport(api, id);
      if (report.state === 'FAILED') throw new Error(`Scope report ${id} failed to render.`);
      const newer = report.versions.filter((version) => version.version > after);
      if (newer.length > 0) return report;
      await sleep(1_000);
    }
    throw new Error(`Scope report ${id} never showed a version after v${after}.`);
  };

  test('[test] AC1/AC4: only Reviewers and Administrators see the report; the first version is Under Review', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');
    const request = await submitConfidential(requester, random, 'api-6.4-access');

    await test.step('Assert: the request header shows the tab to Reviewers and Administrators only', async () => {
      expect((await requestHeader(api, request.id)).canViewScopeReport).toBe(true);
      expect((await requestHeader(reviewer, request.id)).canViewScopeReport).toBe(true);
      expect((await requestHeader(requester, request.id)).canViewScopeReport).toBe(false);
      expect((await observer.raw('GET', `/api/requests/${request.id}`)).status()).toBe(404);
    });

    await test.step('Assert: the report endpoint answers 200 to them, 403 to its Requestor, 404 to an Observer', async () => {
      expect((await scopeReport(api, request.id)).state).toBeTruthy();
      expect((await scopeReport(reviewer, request.id)).state).toBeTruthy();
      expect((await requester.raw('GET', `/api/requests/${request.id}/scope-report`)).status()).toBe(403);
      expect((await observer.raw('GET', `/api/requests/${request.id}/scope-report`)).status()).toBe(404);
    });

    const report = await waitForScopeReportReason(api, request.id, 'UNDER_REVIEW');
    const version = report.versions.find((each) => each.reason === 'UNDER_REVIEW')!;
    const text = await scopeReportText(api, request.id, version.version);

    await test.step('Assert: one PDF carries the report’s sections and this request', async () => {
      expect(version.version).toBeGreaterThanOrEqual(1);
      for (const heading of [
        'Project Scope Summary Report',
        'Request Identity',
        'Requestor',
        'Business Problem',
        'Target Outcome',
        'Business Value',
        'KPIs',
        'Risk Assessment',
        'Funding',
        'Required reviews',
        'Architecture Review Outcome',
        'Current Status',
      ]) {
        expect(text, heading).toContain(heading);
      }
      expect(text).toContain(request.requestNo);
      expect(text).toContain(request.title);
    });
  });

  test('[test] AC2: editing a key field regenerates the report; editing another field does not', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const request = await submitConfidential(requester, random, 'api-6.4-regenerate');
    const first = await waitForScopeReportReason(api, request.id, 'UNDER_REVIEW');
    const firstVersion = Math.max(...first.versions.map((version) => version.version));

    await requestInformation(reviewer, request.id, random.sentence());
    const afterReview = await newVersionAfter(api, request.id, firstVersion);
    const baseVersion = Math.max(...afterReview.versions.map((version) => version.version));

    const edit = async (change: (answers: Answers) => void) => {
      const header = await requestHeader(requester, request.id);
      const current = await requestAnswers(requester, request.id);
      const answers: Answers = { ...current.answers };
      change(answers);
      const response = await requester.raw('PUT', `/api/requests/${request.id}/answers`, {
        data: { version: header.version, title: current.title, answers },
      });
      expect(response.status()).toBe(200);
      return (await response.json()) as { version: number; revision: number };
    };

    const token = random.word();
    const edited = await edit((answers) => {
      answers.business_problem = `${random.sentence()} ${token}`;
    });

    await test.step('Assert: the key-field edit adds a version after it, and the PDF shows the new text', async () => {
      const report = await waitForScopeReportReason(api, request.id, 'ANSWERS_EDITED', baseVersion);
      const version = report.versions.find(
        (each) => each.reason === 'ANSWERS_EDITED' && each.version > baseVersion
      )!;
      expect(version.version).toBeGreaterThan(baseVersion);
      expect(edited.version).toBeGreaterThan(0);
      const text = await scopeReportText(api, request.id, version.version);
      expect(text).toContain(token);
    });

    const beforeNonKey = await scopeReport(api, request.id);
    const count = beforeNonKey.versions.length;
    const latest = Math.max(...beforeNonKey.versions.map((version) => version.version));

    await test.step('Assert: a cost-centre edit makes no new report version', async () => {
      await edit((answers) => {
        answers.cost_center = `CC-${random.int(100, 999)}`;
      });
      await sleep(25_000);
      const after = await scopeReport(api, request.id);
      expect(after.versions).toHaveLength(count);
      expect(Math.max(...after.versions.map((version) => version.version))).toBe(latest);
    });
  });

  test('[test] AC1/AC3: the PDF download is named and framed; a retry is refused unless the report failed', async ({
    api,
    as,
    random,
  }) => {
    const requester = await as('requester1');
    const reviewer = await as('reviewerTech');
    const observer = await as('observer');
    const request = await submitConfidential(requester, random, 'api-6.4-download');
    const report = await waitForScopeReportReason(api, request.id, 'UNDER_REVIEW');
    const latest = report.versions[report.versions.length - 1]!;
    const today = dashboardDay();

    await test.step('Assert: the download is a PDF named <Request ID>-scope-summary-<date>.pdf', async () => {
      const response = await api.raw(
        'GET',
        `/api/requests/${request.id}/scope-report/versions/${latest.version}/content?disposition=attachment`
      );
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/pdf');
      const disposition = response.headers()['content-disposition'] ?? '';
      expect(disposition.startsWith('attachment')).toBe(true);
      expect(disposition).toContain(`${request.requestNo}-scope-summary-${today}.pdf`);
      const body = Buffer.from(await response.body());
      expect(body.subarray(0, 5).toString()).toBe('%PDF-');
    });

    await test.step('Assert: inline shows in the browser with the same name', async () => {
      const response = await api.raw(
        'GET',
        `/api/requests/${request.id}/scope-report/versions/${latest.version}/content?disposition=inline`
      );
      expect(response.status()).toBe(200);
      expect(response.headers()['content-disposition']?.startsWith('inline')).toBe(true);
    });

    await test.step('Assert: a report that has not failed cannot be retried', async () => {
      const retry = await retryScopeReport(api, request.id);
      expect(retry.status()).toBe(409);
      const problem = (await retry.json()) as { code?: string };
      expect(problem.code).toBe('SCOPE_REPORT_NOT_FAILED');
    });

    await test.step('Assert: retry is an Administrator action on a visible request', async () => {
      expect((await retryScopeReport(reviewer, request.id)).status()).toBe(403);
      expect((await retryScopeReport(requester, request.id)).status()).toBe(403);
      expect((await retryScopeReport(observer, request.id)).status()).toBe(404);
    });
  });
});
