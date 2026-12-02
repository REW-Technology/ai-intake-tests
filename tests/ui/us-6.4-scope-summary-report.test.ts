import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import { mockRequestDetail } from './my-requests.helpers';
import { mockScopeReport, requestWithReport, scopeReport } from './us-6.helpers';

/**
 * US 6.4 — Project Scope Summary Report (UI). The Summary report tab (PDF 6.4 AC4): the latest version with View and
 * Download, the earlier versions, and the preparing/failed states (an Administrator may retry a failure). Requesters
 * and Observers never get the tab. The PDF's sections, the access matrix and the regeneration are proven at the API
 * level; the manual case checks the document's contents.
 */
test.describe('US 6.4 project scope summary report', () => {
  test.describe('as an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] AC1/AC2/AC3: the latest and earlier versions show, between Attachments and History', async ({
      app,
      mocks,
      page,
      requestDetail,
    }) => {
      const request = requestWithReport();
      await mockRequestDetail(mocks, request);
      await mockScopeReport(mocks, request.id, scopeReport());
      await app.open(`/requests/${request.id}`);

      await test.step('Assert: the tab sits between Attachments and History', async () => {
        if ((await page.getByRole('tab').count()) > 0) {
          expect(await page.getByRole('tab').allTextContents()).toEqual([
            'Details',
            'Reviews',
            'Information requests',
            'Attachments',
            'Summary report',
            'History',
          ]);
        }
      });

      await requestDetail.openTab('Summary report');

      await test.step('Assert: the latest version says when and why it was made', async () => {
        await expect(page.getByText(/^Version 2, generated /)).toBeVisible();
        await expect(page.getByText('Answers edited')).toBeVisible();
      });

      await test.step('Assert: View opens inline and Download saves the named PDF', async () => {
        const view = page.getByRole('link', { name: 'View', exact: true });
        await expect(view).toHaveAttribute(
          'href',
          `/api/requests/${request.id}/scope-report/versions/2/content?disposition=inline`
        );
        await expect(view).toHaveAttribute('target', '_blank');

        const download = page.getByRole('link', { name: 'Download', exact: true }).first();
        await expect(download).toHaveAttribute(
          'href',
          `/api/requests/${request.id}/scope-report/versions/2/content?disposition=attachment`
        );
      });

      await test.step('Assert: the earlier versions are listed with their own Download', async () => {
        await expect(
          page.getByRole('heading', { level: 3, name: 'Earlier versions' })
        ).toBeVisible();
        await expect(page.getByText(/^Version 1, generated /)).toBeVisible();
        await expect(page.getByText('Request reached Under Review')).toBeVisible();
      });

      await expectNoAxeViolations(page);
    });

    test('[test] AC1: before Under Review the tab says when the report is made', async ({
      app,
      mocks,
      page,
      requestDetail,
    }) => {
      const request = requestWithReport({ status: 'SUBMITTED' });
      await mockRequestDetail(mocks, request);
      await mockScopeReport(
        mocks,
        request.id,
        scopeReport({ state: 'NOT_YET', versions: [], changedAt: null })
      );
      await app.open(`/requests/${request.id}`);
      await requestDetail.openTab('Summary report');

      await expect(
        page.getByText('The report is generated when the request reaches Under Review.')
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'View', exact: true })).toHaveCount(0);
    });

    test('[test] AC1: preparing says so', async ({ app, mocks, page, requestDetail }) => {
      const request = requestWithReport();
      await mockRequestDetail(mocks, request);
      await mockScopeReport(
        mocks,
        request.id,
        scopeReport({ state: 'PREPARING', versions: [], changedAt: null })
      );
      await app.open(`/requests/${request.id}`);
      await requestDetail.openTab('Summary report');

      await expect(
        page.getByText('The report is being prepared. This takes about a minute.')
      ).toBeVisible();
    });

    test('[test] AC3: a failed report offers Retry to an Administrator and queues it again', async ({
      app,
      mocks,
      page,
      requestDetail,
    }) => {
      const request = requestWithReport();
      await mockRequestDetail(mocks, request);
      const report = await mockScopeReport(
        mocks,
        request.id,
        scopeReport({ state: 'FAILED', versions: [], changedAt: null })
      );
      await app.open(`/requests/${request.id}`);
      await requestDetail.openTab('Summary report');

      await expect(
        page.getByText('The latest version could not be generated. Administrators have been told.')
      ).toBeVisible();
      await page.getByRole('alert').getByRole('button', { name: 'Try again', exact: true }).click();
      await expect(
        page.getByText('The report will be generated again in about a minute')
      ).toBeVisible();
      expect(report.retries).toHaveLength(1);
    });
  });

  test.describe('as a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] AC3: a failed report says so but only an Administrator retries', async ({
      app,
      mocks,
      page,
      requestDetail,
    }) => {
      const request = requestWithReport();
      await mockRequestDetail(mocks, request);
      await mockScopeReport(
        mocks,
        request.id,
        scopeReport({ state: 'FAILED', versions: [], changedAt: null })
      );
      await app.open(`/requests/${request.id}`);
      await requestDetail.openTab('Summary report');

      await expect(
        page.getByText('The latest version could not be generated. Administrators have been told.')
      ).toBeVisible();
      await expect(
        page.getByRole('alert').getByRole('button', { name: 'Try again', exact: true })
      ).toHaveCount(0);
    });
  });

  test.describe('as a Requestor', () => {
    test.use({ persona: 'requester1' });

    test('[test] AC4: a Requestor has no Summary report tab', async ({
      app,
      mocks,
      page,
      requestDetail,
    }) => {
      const request = requestWithReport({ canViewScopeReport: false });
      await mockRequestDetail(mocks, request);
      await app.open(`/requests/${request.id}`);

      await expect(requestDetail.tab('Summary report')).toHaveCount(0);
      const show = page.getByRole('combobox', { name: 'Show' });
      if (await show.isVisible().catch(() => false)) {
        await show.click();
        await expect(page.getByRole('option', { name: 'Summary report' })).toHaveCount(0);
      }
    });
  });
});
