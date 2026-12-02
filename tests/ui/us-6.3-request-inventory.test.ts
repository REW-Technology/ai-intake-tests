import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import {
  allRequest,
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
