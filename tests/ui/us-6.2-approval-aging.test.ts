import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import { agingFigures, mockDashboards, overdueStep, pageOf, UNIT_A } from './us-6.helpers';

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
