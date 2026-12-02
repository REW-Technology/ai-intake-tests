import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import {
  agingFigures,
  mockDashboards,
  overdueStep,
  overdueSteps,
  pageOf,
  UNIT_A,
} from './us-6.helpers';

/**
 * US 6.2 — Approval Aging Dashboard (UI). AC1: the four aging charts and the late steps, each late step marked in red
 * with its working days as text, not colour alone. AC2 (configured reminder emails) is a timer feature proven in the
 * app's SLA tests; the manual case walks it. AC3: Administrators only (the requirement also names the Governance
 * Manager; DLR's Observer list excludes reviewer performance — D-42), enforced at the route and shown by the chip.
 */
test.describe('US 6.2 approval aging dashboard', () => {
  test.describe('as an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] AC1/AC3: the four charts, the late steps and the "Admins only" chip show', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks, { overdue: pageOf([overdueStep()]) });
      await app.open('/dashboards/approval-aging');

      await expect(dashboards.tab(/Approval aging/)).toHaveAttribute('aria-selected', 'true');
      await expect(dashboards.adminsOnlyChip).toBeVisible();
      await expect(dashboards.dataAsOf).toContainText('Data as of');

      await test.step('Assert: every aging chart has its figures as a table', async () => {
        const charts: [string, string, string][] = [
          ['Average approval duration', 'Month', 'Working days'],
          ['Pending aging', 'Month', 'Working days'],
          ['Aging by reviewer', 'Assigned to', 'Working days'],
          ['Aging by stage', 'Stage', 'Working days'],
        ];
        for (const [title, first, second] of charts) {
          const chart = dashboards.chart(title);
          await expect(chart).toBeVisible();
          await expect(chart.getByRole('heading', { level: 2, name: title })).toBeVisible();
          const table = dashboards.chartTable(title);
          await expect(table.getByRole('columnheader', { name: first })).toBeVisible();
          await expect(table.getByRole('columnheader', { name: second })).toBeVisible();
        }
      });

      await test.step('Assert: a step with no reviewer says Unassigned; a numbered stage is named', async () => {
        const reviewers = dashboards.chartTable('Aging by reviewer');
        await expect(
          reviewers.getByRole('row').filter({ hasText: 'Local Reviewer' })
        ).toContainText('3.2');
        await expect(reviewers.getByRole('row').filter({ hasText: 'Unassigned' })).toContainText(
          '1'
        );

        const stages = dashboards.chartTable('Aging by stage');
        await expect(stages.getByRole('row').filter({ hasText: 'Prepare' })).toContainText('2.8');
        await expect(stages.getByRole('row').filter({ hasText: 'Stage 20' })).toContainText('1.2');
      });

      await test.step('Assert: the late step is marked "Overdue · N working days"', async () => {
        await expect(
          page.getByRole('heading', { name: 'Open steps past their SLA' })
        ).toBeVisible();
        await expect(page.getByText(overdueStep().requestNo)).toBeVisible();
        await expect(page.getByText('Overdue · 4 working days')).toBeVisible();
      });

      await expectNoAxeViolations(page);
    });

    test('[test] AC1: the review area and business unit narrow the figures and the late steps', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const calls = await mockDashboards(mocks);
      await app.open('/dashboards/approval-aging');
      await expect(dashboards.chart('Aging by stage')).toBeVisible();

      await test.step('Assert: a review area and a unit reach the charts and the late steps', async () => {
        await dashboards.openFilters();
        await dashboards.choose(dashboards.areaFilter, 'Security Architecture');
        await expect
          .poll(() => calls.aging.at(-1)?.searchParams.get('area'))
          .toBe('security-architecture');
        await expect
          .poll(() => calls.overdue.at(-1)?.searchParams.get('area'))
          .toBe('security-architecture');

        await dashboards.openFilters();
        await dashboards.choose(dashboards.unitFilter, `${UNIT_A.name} (${UNIT_A.code})`);
        await expect
          .poll(() => calls.aging.at(-1)?.searchParams.get('businessUnit'))
          .toBe(UNIT_A.id);
        await expect
          .poll(() => calls.overdue.at(-1)?.searchParams.get('businessUnit'))
          .toBe(UNIT_A.id);
      });

      await test.step('Assert: the date range reaches the charts, not the “late now” table', async () => {
        await dashboards.openFilters();
        await dashboards.setRange('2026-01-01', '2026-01-31');
        await expect.poll(() => calls.aging.at(-1)?.searchParams.get('from')).toBe('2026-01-01');
        expect(calls.aging.at(-1)?.searchParams.get('to')).toBe('2026-01-31');
        const late = calls.overdue.at(-1)!;
        expect(late.searchParams.get('from')).toBeNull();
        expect(late.searchParams.get('to')).toBeNull();
      });
    });

    test('[test] AC1: no figures and no late steps show their empty states', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const empty = agingFigures();
      empty.averageApprovalPerMonth = [{ month: '2026-11', workingDays: null, requests: 0 }];
      empty.pendingAgePerMonth = [{ month: '2026-11', workingDays: null, requests: 0 }];
      empty.byReviewer = [];
      empty.byStage = [];
      await mockDashboards(mocks, { aging: empty, overdue: pageOf([]) });
      await app.open('/dashboards/approval-aging');

      for (const title of [
        'Average approval duration',
        'Pending aging',
        'Aging by reviewer',
        'Aging by stage',
      ]) {
        await expect(dashboards.emptyChart(title), title).toContainText(
          'No requests in this range'
        );
      }
      await expect(page.getByText('No review steps are past their due date')).toBeVisible();
    });

    test('[test] AC1: twelve months, many reviewers and many stages are all counted', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const aging = agingFigures();
      aging.averageApprovalPerMonth = Array.from({ length: 12 }, (_, index) => ({
        month: `2026-${String(index + 1).padStart(2, '0')}`,
        workingDays: index + 0.5,
        requests: index + 1,
      }));
      aging.pendingAgePerMonth = aging.averageApprovalPerMonth;
      aging.byReviewer = Array.from({ length: 6 }, (_, index) => ({
        reviewer: { id: `r-${index}`, name: `Reviewer ${index}` },
        workingDays: index + 1,
        steps: 1,
      }));
      aging.byStage = Array.from({ length: 6 }, (_, index) => ({
        stage: (index + 1) * 10,
        name: null,
        workingDays: index + 1,
        steps: 1,
      }));
      await mockDashboards(mocks, { aging });
      await app.open('/dashboards/approval-aging');

      await expect(dashboards.chartTable('Average approval duration').getByRole('row')).toHaveCount(
        13
      );
      await expect(dashboards.chartTable('Pending aging').getByRole('row')).toHaveCount(13);

      const reviewers = dashboards.chartTable('Aging by reviewer');
      await expect(reviewers.getByRole('row')).toHaveCount(7);
      await expect(reviewers.getByRole('row').filter({ hasText: 'Reviewer 5' })).toContainText('6');
      const stages = dashboards.chartTable('Aging by stage');
      await expect(stages.getByRole('row')).toHaveCount(7);
      await expect(stages.getByRole('row').filter({ hasText: 'Stage 60' })).toContainText('6');
    });

    test('[test] AC1: Pending aging is a single line, not dots for months with no open requests', async ({
      app,
      dashboards,
      mocks,
    }) => {
      test.fail(
        true,
        'Known defect: months without open requests break the Pending aging line, so single months read as scatter dots.'
      );
      const pending = [
        { month: '2026-01', workingDays: 5, requests: 2 },
        { month: '2026-02', workingDays: null, requests: 0 },
        { month: '2026-03', workingDays: null, requests: 0 },
        { month: '2026-04', workingDays: 3, requests: 1 },
        { month: '2026-05', workingDays: null, requests: 0 },
        { month: '2026-06', workingDays: null, requests: 0 },
        { month: '2026-07', workingDays: null, requests: 0 },
        { month: '2026-08', workingDays: 6, requests: 1 },
        { month: '2026-09', workingDays: 15, requests: 2 },
        { month: '2026-10', workingDays: 21, requests: 2 },
        { month: '2026-11', workingDays: 12, requests: 1 },
        { month: '2026-12', workingDays: null, requests: 0 },
      ];
      await mockDashboards(mocks, {
        aging: { ...agingFigures(), pendingAgePerMonth: pending },
      });
      await app.open('/dashboards/approval-aging');

      const line = dashboards.chartLine('Pending aging');
      await expect(line).toBeVisible();

      await test.step('Assert: one continuous line through every month with a value', async () => {
        const d = (await line.getAttribute('d')) ?? '';
        const commands = d.match(/[A-Za-z]/g) ?? [];
        expect(commands.filter((command) => command === 'M').length).toBe(1);
        expect(commands.filter((command) => command === 'M' || command === 'L').length).toBe(
          pending.filter((month) => month.workingDays != null).length
        );
      });
    });

    test('[test] AC1: late steps page with more data, and a filter goes back to the first page', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const calls = await mockDashboards(mocks, { overdueItems: overdueSteps(25) });
      await app.open('/dashboards/approval-aging');
      await expect(page.getByText('Late request 1', { exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Go to next page' }).click();
      await expect(page.getByText('Late request 11', { exact: true })).toBeVisible();
      await expect.poll(() => calls.overdue.at(-1)?.searchParams.get('page')).toBe('1');
      expect(calls.overdue.at(-1)?.searchParams.get('size')).toBe('10');

      await dashboards.openFilters();
      await dashboards.choose(dashboards.areaFilter, 'Security Architecture');
      await dashboards.applyFilters();
      await expect.poll(() => calls.overdue.at(-1)?.searchParams.get('page')).toBe('0');
      expect(calls.overdue.at(-1)?.searchParams.get('area')).toBe('security-architecture');
      await expect(page.getByText('Late request 1', { exact: true })).toBeVisible();
    });

    test('[test] AC1: Export sends the area and unit, never the range, and a failure says so', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const calls = await mockDashboards(mocks);
      await app.open('/dashboards/approval-aging');
      await expect(dashboards.chart('Aging by stage')).toBeVisible();

      await dashboards.openFilters();
      await dashboards.choose(dashboards.areaFilter, 'Security Architecture');
      await dashboards.applyFilters();
      await dashboards.openFilters();
      await dashboards.choose(dashboards.unitFilter, `${UNIT_A.name} (${UNIT_A.code})`);
      await dashboards.applyFilters();
      await dashboards.openFilters();
      await dashboards.setRange('2026-01-01', '2026-01-31');
      await dashboards.applyFilters();

      await dashboards.exportButton.click();
      await expect
        .poll(() => calls.exports.at(-1)?.pathname)
        .toBe('/api/dashboards/approval-aging/export');
      const exported = calls.exports.at(-1)!;
      expect(exported.searchParams.get('area')).toBe('security-architecture');
      expect(exported.searchParams.get('businessUnit')).toBe(UNIT_A.id);
      expect(exported.searchParams.get('from')).toBeNull();
      expect(exported.searchParams.get('to')).toBeNull();

      await mocks.problem('POST', '/api/dashboards/approval-aging/export', {
        status: 500,
        code: 'INTERNAL',
      });
      await dashboards.exportButton.click();
      await expect(page.getByText('The export could not be made. Try again.')).toBeVisible();
    });

    test('[test] AC1: a failed charts load offers Try again and retry shows the charts', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mocks.problem('GET', '/api/dashboards/approval-aging', {
        status: 500,
        code: 'INTERNAL',
      });
      await app.open('/dashboards/approval-aging');
      await expect(page.getByText('This part of the page could not be loaded.')).toBeVisible({
        timeout: 15_000,
      });

      await mocks.json('GET', '/api/dashboards/approval-aging', agingFigures());
      await page.getByRole('button', { name: 'Try again' }).click();
      await expect(dashboards.chart('Average approval duration')).toBeVisible();
    });
  });

  test.describe('access as an Observer', () => {
    test.use({ persona: 'observer' });

    test('[test] AC3: an Observer has no approval aging tab or page', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');
      await expect(dashboards.tab(/Approval aging/)).toHaveCount(0);

      await app.open('/dashboards/approval-aging');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });

  test.describe('access as a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] AC3: a Reviewer has no approval aging', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/approval-aging');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });

  test.describe('access as a Requestor', () => {
    test.use({ persona: 'requester1' });

    test('[test] AC3: a Requestor has no approval aging', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/approval-aging');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });
});
