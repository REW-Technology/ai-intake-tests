import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import {
  allRequest,
  allRequests,
  inventoryFigures,
  mockDashboards,
  pageOf,
  summary,
  UNIT_A,
} from './us-6.helpers';

/**
 * US 6.3 — Request Inventory Dashboard (UI). AC1: every request is listed, with the five charts. AC2: Status, Type,
 * Business unit, Priority, Date range and (for Administrators) Assigned reviewer narrow both the charts and the list.
 * AC3: EXPORT is in the header (the CSV and its audit are proven at the API level; PDF is the gap D-43). An Observer
 * gets the Request Summary columns and never the assigned reviewer (slice 7b).
 */
const isMobile = (width: number) => width < 900;

test.describe('US 6.3 request inventory dashboard', () => {
  test.describe('as an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] AC1: the five charts and the matching requests show', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/request-inventory');

      await expect(dashboards.tab(/Request inventory/)).toHaveAttribute('aria-selected', 'true');
      await expect(dashboards.dataAsOf).toContainText('Data as of');

      await test.step('Assert: the composition charts are pies with legends', async () => {
        const legends: [string, string][] = [
          ['By status', 'Under Review'],
          ['By request type', 'AI Initiative'],
          ['By business unit', UNIT_A.name],
        ];
        for (const [title, label] of legends) {
          await expect(dashboards.chart(title)).toBeVisible();
          await expect(dashboards.chartTable(title)).toHaveCount(0);
          await expect(
            dashboards.pieLegend(title).getByRole('listitem').filter({ hasText: label })
          ).toBeVisible();
        }
        await expect(
          dashboards.pieLegend('By status').getByRole('listitem').filter({ hasText: 'Approved' })
        ).toContainText('4');
      });

      await test.step('Assert: the comparison and trend charts say their figures in a table', async () => {
        const priority = dashboards.chartTable('By priority');
        await expect(priority.getByRole('columnheader', { name: 'Priority' })).toBeVisible();
        await expect(priority.getByRole('columnheader', { name: 'Open requests' })).toBeVisible();
        await expect(priority.getByRole('row').filter({ hasText: 'High' })).toContainText('1');

        const trend = dashboards.chartTable('Open and closed over time');
        await expect(trend.getByRole('columnheader', { name: 'Month' })).toBeVisible();
        await expect(trend.getByRole('columnheader', { name: 'Open' })).toBeVisible();
        await expect(trend.getByRole('columnheader', { name: 'Closed' })).toBeVisible();
      });

      await test.step('Assert: the list shows the requests the charts count', async () => {
        const request = allRequest();
        await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toBeVisible();
        await expect(page.getByText(request.requestNo).first()).toBeVisible();
        await expect(page.getByText(request.title).first()).toBeVisible();
        if (!isMobile(page.viewportSize()?.width ?? 0)) {
          const grid = page.getByRole('grid', { name: 'Requests' });
          for (const header of [
            'Request ID',
            'Request',
            'Type',
            'Business unit',
            'Status',
            'Priority',
            'Submitted',
            'Assigned to',
          ]) {
            await expect(
              grid.getByRole('columnheader', { name: header, exact: true })
            ).toBeVisible();
          }
        }
      });

      await expectNoAxeViolations(page);
    });

    test('[test] AC2: Status, Type, Business unit, Priority, range and Assigned reviewer filter the list', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const calls = await mockDashboards(mocks, {
        people: [
          {
            id: '00000000-0000-4000-8000-0000000000a1',
            name: 'Local Reviewer',
            email: 'local-reviewer@example.com',
          },
        ],
      });
      await app.open('/dashboards/request-inventory');
      await expect(dashboards.chart('By status')).toBeVisible();

      await test.step('Assert: Status and Priority are sent to the charts and the list', async () => {
        await dashboards.openFilters();
        await dashboards.chooseMany(dashboards.statusFilter, ['Under Review']);
        await expect
          .poll(() => calls.inventory.at(-1)?.searchParams.getAll('status'))
          .toEqual(['UNDER_REVIEW']);
        await expect
          .poll(() => calls.allRequests.at(-1)?.searchParams.getAll('status'))
          .toEqual(['UNDER_REVIEW']);

        await dashboards.openFilters();
        await dashboards.chooseMany(dashboards.priorityFilter, ['High']);
        await expect
          .poll(() => calls.inventory.at(-1)?.searchParams.getAll('priority'))
          .toEqual(['HIGH']);
        await expect
          .poll(() => calls.allRequests.at(-1)?.searchParams.getAll('priority'))
          .toEqual(['HIGH']);
      });

      await test.step('Assert: Type and Business unit are sent to the charts and the list', async () => {
        await dashboards.openFilters();
        await dashboards.choose(dashboards.typeFilter, 'AI Initiative');
        await expect
          .poll(() => calls.inventory.at(-1)?.searchParams.get('requestType'))
          .toBe('ai-initiative');
        expect(calls.allRequests.at(-1)?.searchParams.get('requestType')).toBe('ai-initiative');

        await dashboards.openFilters();
        await dashboards.choose(dashboards.unitFilter, `${UNIT_A.name} (${UNIT_A.code})`);
        await expect
          .poll(() => calls.inventory.at(-1)?.searchParams.get('businessUnit'))
          .toBe(UNIT_A.id);
        expect(calls.allRequests.at(-1)?.searchParams.get('businessUnit')).toBe(UNIT_A.id);
      });

      await test.step('Assert: the Assigned reviewer filter is available and sent', async () => {
        await dashboards.openFilters();
        await dashboards.assigneeFilter.click();
        await dashboards.assigneeFilter.fill('Loc');
        await page
          .getByRole('option', { name: 'Local Reviewer (local-reviewer@example.com)' })
          .click();
        await expect
          .poll(() => calls.inventory.at(-1)?.searchParams.get('assignee'))
          .toBe('00000000-0000-4000-8000-0000000000a1');
        expect(calls.allRequests.at(-1)?.searchParams.get('assignee')).toBe(
          '00000000-0000-4000-8000-0000000000a1'
        );
      });

      await test.step('Assert: the range goes as UTC days to the charts and as instants to the list', async () => {
        await dashboards.openFilters();
        await dashboards.setRange('2026-01-01', '2026-01-31');
        await expect
          .poll(() => calls.inventory.at(-1)?.searchParams.get('submittedFrom'))
          .toBe('2026-01-01');
        expect(calls.inventory.at(-1)?.searchParams.get('submittedTo')).toBe('2026-01-31');
        expect(calls.allRequests.at(-1)?.searchParams.get('submittedFrom')).toBe(
          '2026-01-01T00:00:00.000Z'
        );
        expect(calls.allRequests.at(-1)?.searchParams.get('submittedTo')).toBe(
          '2026-02-01T00:00:00.000Z'
        );
      });

      await test.step('Assert: clearing the filters drops them', async () => {
        await dashboards.applyFilters();
        await dashboards.clearFilters();
        await expect.poll(() => calls.inventory.at(-1)?.searchParams.get('status')).toBeNull();
        expect(calls.inventory.at(-1)?.searchParams.get('priority')).toBeNull();
        expect(calls.inventory.at(-1)?.searchParams.get('assignee')).toBeNull();
      });
    });

    test('[test] AC1: empty figures and an empty list show their empty states', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const empty = inventoryFigures();
      empty.byStatus = [];
      empty.byRequestType = [];
      empty.byBusinessUnit = [];
      empty.openByPriority = [
        { priority: 'HIGH', requests: 0 },
        { priority: 'MEDIUM', requests: 0 },
        { priority: 'LOW', requests: 0 },
      ];
      empty.openClosedPerMonth = [{ month: '2026-11', open: 0, closed: 0 }];
      await mockDashboards(mocks, { inventory: empty, requests: pageOf([]) });
      await app.open('/dashboards/request-inventory');

      for (const title of [
        'By status',
        'By request type',
        'By business unit',
        'By priority',
        'Open and closed over time',
      ]) {
        await expect(dashboards.emptyChart(title), title).toContainText(
          'No requests in this range'
        );
      }
      await expect(page.getByTestId('empty-state').last()).toContainText(
        'No requests in this range'
      );
    });

    test('[test] AC1: the list pages with more data, and a filter goes back to the first page', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const calls = await mockDashboards(mocks, { requestItems: allRequests(25) });
      await app.open('/dashboards/request-inventory');
      await expect(page.getByText('Inventory request 1', { exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Go to next page' }).click();
      await expect(page.getByText('Inventory request 11', { exact: true })).toBeVisible();
      await expect.poll(() => calls.allRequests.at(-1)?.searchParams.get('page')).toBe('1');
      expect(calls.allRequests.at(-1)?.searchParams.get('size')).toBe('10');

      await dashboards.openFilters();
      await dashboards.chooseMany(dashboards.statusFilter, ['Under Review']);
      await dashboards.applyFilters();
      await expect.poll(() => calls.allRequests.at(-1)?.searchParams.get('page')).toBe('0');
      expect(calls.allRequests.at(-1)?.searchParams.getAll('status')).toEqual(['UNDER_REVIEW']);
    });

    test('[test] AC1: Assigned to names the first owner +N, and is blank once approved', async ({
      app,
      mocks,
      page,
    }) => {
      const underReview = allRequest({
        id: 'a0000000-0000-4000-8000-000000000010',
        requestNo: 'TSA-1126-00010',
        title: 'Reviewed by two areas',
        status: 'UNDER_REVIEW',
        assignedOwner: [
          { kind: 'USER', user: { name: 'Local Reviewer' } },
          { kind: 'AREA', area: { key: 'legal', name: 'Legal' } },
          { kind: 'AREA', area: { key: 'finance', name: 'Finance' } },
        ],
      });
      const approved = allRequest({
        id: 'a0000000-0000-4000-8000-000000000011',
        requestNo: 'TSA-1126-00011',
        title: 'Already approved',
        status: 'APPROVED',
        assignedOwner: [{ kind: 'USER', user: { name: 'Local Reviewer' } }],
      });
      await mockDashboards(mocks, { requests: pageOf([underReview, approved]) });
      await app.open('/dashboards/request-inventory');
      await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toBeVisible();

      if (isMobile(page.viewportSize()?.width ?? 0)) {
        const list = page.getByRole('list', { name: 'Requests' });
        await expect(
          list.getByRole('listitem').filter({ hasText: underReview.title })
        ).toContainText('Assigned to: Local Reviewer +2');
        await expect(
          list.getByRole('listitem').filter({ hasText: approved.title })
        ).not.toContainText('Assigned to:');
      } else {
        const grid = page.getByRole('grid', { name: 'Requests' });
        await expect(grid.getByRole('row').filter({ hasText: underReview.title })).toContainText(
          'Local Reviewer +2'
        );
        await expect(
          grid.getByRole('row').filter({ hasText: approved.title }).getByRole('gridcell').last()
        ).toHaveText('');
      }
    });

    test('[test] AC1: a failed figures load offers Try again and retry shows the charts', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mocks.problem('GET', '/api/dashboards/request-inventory', {
        status: 500,
        code: 'INTERNAL',
      });
      await app.open('/dashboards/request-inventory');
      await expect(page.getByText('This part of the page could not be loaded.')).toBeVisible({
        timeout: 15_000,
      });

      await mocks.json('GET', '/api/dashboards/request-inventory', inventoryFigures());
      await page.getByRole('button', { name: 'Try again' }).click();
      await expect(dashboards.chart('By status')).toBeVisible();
    });

    test('[test] AC1: a failed list load offers Try again and retry shows the requests', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mocks.problem('GET', '/api/requests', { status: 500, code: 'INTERNAL' });
      await app.open('/dashboards/request-inventory');
      const list = page.getByRole('region', { name: 'Requests' });
      await expect(list.getByText('This part of the page could not be loaded.')).toBeVisible({
        timeout: 15_000,
      });

      await mocks.json('GET', '/api/requests', pageOf([allRequest()]));
      await list.getByRole('button', { name: 'Try again' }).click();
      await expect(list.getByText(allRequest().requestNo).first()).toBeVisible();
    });
  });

  test.describe('as an Observer', () => {
    test.use({ persona: 'observer' });

    test('[test] AC1/AC2: an Observer sees the Request Summary columns and no Assigned reviewer', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks, {
        summaries: pageOf([summary({ valueDrivers: ['Cost Reduction', 'Risk Mitigation'] })]),
      });
      await app.open('/dashboards/request-inventory');

      await expect(dashboards.chart('By status')).toBeVisible();
      await dashboards.openFilters();
      await expect(dashboards.assigneeFilter).toHaveCount(0);
      await dashboards.applyFilters();

      await expect(page.getByRole('heading', { name: 'Requests', exact: true })).toBeVisible();
      await expect(page.getByText('Cost Reduction; Risk Mitigation').first()).toBeVisible();
      if (!isMobile(page.viewportSize()?.width ?? 0)) {
        const grid = page.getByRole('grid', { name: 'Requests' });
        for (const header of [
          'Request name',
          'Request ID',
          'Status',
          'Decision status',
          'Business unit',
          'Value drivers',
        ]) {
          await expect(grid.getByRole('columnheader', { name: header, exact: true })).toBeVisible();
        }
      }
    });

    test('[test] AC3: an Observer exports the Request Summaries with the filters, not All requests', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const calls = await mockDashboards(mocks);
      await app.open('/dashboards/request-inventory');
      await expect(dashboards.chart('By status')).toBeVisible();

      await dashboards.openFilters();
      await dashboards.chooseMany(dashboards.statusFilter, ['Approved']);
      await dashboards.applyFilters();

      await dashboards.exportButton.click();
      await expect.poll(() => calls.exports.at(-1)?.pathname).toBe('/api/request-summaries/export');
      const exported = calls.exports.at(-1)!;
      expect(exported.searchParams.getAll('status')).toEqual(['APPROVED']);
      expect(exported.searchParams.get('assignee')).toBeNull();
      expect(calls.exports.some((url) => url.pathname === '/api/requests/export')).toBe(false);
    });
  });

  test.describe('access', () => {
    test.use({ persona: 'requester1' });

    test('[test] AC1: a Requestor has no inventory', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/request-inventory');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });

  test.describe('access as a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] AC1: a Reviewer has no inventory', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/request-inventory');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });
});
