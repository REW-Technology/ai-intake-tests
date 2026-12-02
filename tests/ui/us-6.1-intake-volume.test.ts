import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import { intakeFigures, mockDashboards, UNIT_A, UNIT_B } from './us-6.helpers';

/**
 * US 6.1 — Intake Volume Dashboard (UI). AC1: the figures show with their five charts and one "Data as of" line.
 * AC2: date range, business unit and request type filters are sent to the server. AC3 is proven at the API level
 * (the CSV and its audit row); the button's wiring is here. US 6.5's chart rules are proven with US 6.5.
 */
const timeSeries = 'Requests submitted per month';
const rollingMonths = 'Requests per month';

test.describe('US 6.1 intake volume dashboard', () => {
  test.describe('as an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] AC1: the five charts, their figures and one "Data as of" line show', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');

      await expect(dashboards.tab(/Intake volume/)).toHaveAttribute('aria-selected', 'true');
      await expect(dashboards.dataAsOf).toBeVisible();
      await expect(dashboards.dataAsOf).toContainText('Data as of');

      await test.step('Assert: every chart has its title and description', async () => {
        const descriptions: Record<string, string> = {
          [timeSeries]: 'Requests submitted in each month of the range',
          [rollingMonths]: 'The last 12 months of the range',
          'By request type': 'Requests submitted in the range',
          'By business unit': 'Requests submitted in the range',
          'Approval rate':
            'Requests submitted in the range that are Approved, Rejected or Withdrawn now',
        };
        for (const [title, description] of Object.entries(descriptions)) {
          const chart = dashboards.chart(title);
          await expect(chart, title).toBeVisible();
          await expect(chart.getByRole('heading', { level: 2, name: title })).toBeVisible();
          await expect(chart.getByText(description)).toBeVisible();
        }
      });

      await test.step('Assert: the time-series charts say their figures in a table', async () => {
        const submitted = dashboards.chartTable(timeSeries);
        await expect(submitted).toBeVisible();
        await expect(submitted.getByRole('columnheader', { name: 'Month' })).toBeVisible();
        await expect(submitted.getByRole('columnheader', { name: 'Requests' })).toBeVisible();
        await expect(submitted.getByRole('row').filter({ hasText: '5' })).toBeVisible();

        await expect(dashboards.chartTable(rollingMonths)).toBeVisible();
      });

      await test.step('Assert: the pies say their slices, counts and shares in a legend', async () => {
        const types = dashboards.pieLegend('By request type');
        await expect(
          types.getByRole('listitem').filter({ hasText: 'AI Initiative' })
        ).toContainText('6');
        await expect(types.getByRole('listitem').filter({ hasText: 'Other' })).toContainText('2');
        await expect(types).toContainText('75%');
        await expect(types).toContainText('25%');

        const rate = dashboards.pieLegend('Approval rate');
        await expect(rate.getByRole('listitem').filter({ hasText: 'Approved' })).toContainText('4');
        await expect(rate.getByRole('listitem').filter({ hasText: 'Rejected' })).toContainText('1');
        await expect(rate.getByRole('listitem').filter({ hasText: 'Withdrawn' })).toContainText(
          '1'
        );
      });

      await expectNoAxeViolations(page);
    });

    test('[test] AC2: date range, business unit and request type are sent to the figures', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const calls = await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');
      await expect(dashboards.chart(timeSeries)).toBeVisible();

      await test.step('Assert: the default range is the last 12 months', async () => {
        const first = calls.intake.at(-1)!;
        expect(first.searchParams.get('submittedFrom')).toBeTruthy();
        expect(first.searchParams.get('submittedTo')).toBeTruthy();
        expect(first.searchParams.get('businessUnit')).toBeNull();
        expect(first.searchParams.get('requestType')).toBeNull();
      });

      await test.step('Assert: a request type and a business unit narrow the figures', async () => {
        await dashboards.openFilters();
        await dashboards.choose(dashboards.typeFilter, 'Data Access');
        await expect
          .poll(() => calls.intake.at(-1)?.searchParams.get('requestType'))
          .toBe('data-access');

        await dashboards.openFilters();
        await dashboards.choose(dashboards.unitFilter, `${UNIT_B.name} (${UNIT_B.code})`);
        await expect
          .poll(() => calls.intake.at(-1)?.searchParams.get('businessUnit'))
          .toBe(UNIT_B.id);
      });

      await test.step('Assert: the date range is sent as the picked UTC days', async () => {
        await dashboards.openFilters();
        await dashboards.setRange('2026-01-01', '2026-01-31');
        await expect
          .poll(() => calls.intake.at(-1)?.searchParams.get('submittedFrom'))
          .toBe('2026-01-01');
        expect(calls.intake.at(-1)?.searchParams.get('submittedTo')).toBe('2026-01-31');
      });

      await test.step('Assert: clearing the filters goes back to the 12-month default', async () => {
        await dashboards.clearFilters();
        await expect.poll(() => calls.intake.at(-1)?.searchParams.get('requestType')).toBeNull();
        expect(calls.intake.at(-1)?.searchParams.get('businessUnit')).toBeNull();
      });
    });

    test('[test] AC1: a range the server refuses shows on the field and blocks EXPORT', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks, {
        intakeProblem: {
          status: 400,
          code: 'RANGE_TOO_LONG',
          title: 'Range too long',
          fieldErrors: { submittedFrom: 'RANGE_TOO_LONG' },
        },
      });
      await app.open('/dashboards/intake-volume');
      await dashboards.openFilters();

      await expect(page.getByText('Choose a range of 36 months or less.')).toBeVisible();
      await dashboards.applyFilters();
      await expect(dashboards.exportButton).toBeDisabled();
      await expect(page.getByText('The dashboard could not be loaded.')).toHaveCount(0);
    });

    test('[test] AC1: empty figures show the empty state in every chart, not an error', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const empty = intakeFigures();
      empty.submittedPerMonth = [];
      empty.last12Months = [];
      empty.byRequestType = [];
      empty.byBusinessUnit = [];
      empty.approvalRate = { approved: 0, rejected: 0, withdrawn: 0 };
      await mockDashboards(mocks, { intake: empty });
      await app.open('/dashboards/intake-volume');

      for (const title of [
        timeSeries,
        rollingMonths,
        'By request type',
        'By business unit',
        'Approval rate',
      ]) {
        await expect(dashboards.emptyChart(title), title).toContainText(
          'No requests in this range'
        );
        await expect(dashboards.chartTable(title)).toHaveCount(0);
      }
    });

    test('[test] AC1: twelve months and an unknown type or unit are all counted, Other last', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const figures = intakeFigures();
      const months = Array.from({ length: 12 }, (_, index) => ({
        month: `2026-${String(index + 1).padStart(2, '0')}`,
        requests: index + 1,
      }));
      figures.submittedPerMonth = months;
      figures.last12Months = months;
      figures.byRequestType = [
        { key: 'ai-initiative', name: 'AI Initiative', requests: 6 },
        { key: null, name: null, requests: 2 },
      ];
      figures.byBusinessUnit = [
        { unit: UNIT_A, requests: 6 },
        { unit: null, requests: 2 },
      ];
      await mockDashboards(mocks, { intake: figures });
      await app.open('/dashboards/intake-volume');

      await test.step('Assert: every month is a row in both time charts', async () => {
        const submitted = dashboards.chartTable(timeSeries);
        await expect(submitted.getByRole('row')).toHaveCount(13);
        await expect(submitted.getByRole('row').filter({ hasText: 'Dec 2026' })).toContainText(
          '12'
        );
        await expect(dashboards.chartTable(rollingMonths).getByRole('row')).toHaveCount(13);
      });

      await test.step('Assert: an unknown type and an unknown unit are Other, last, with its share', async () => {
        const types = dashboards.pieLegend('By request type');
        await expect(types.getByRole('listitem').last()).toContainText('Other');
        await expect(types.getByRole('listitem').last()).toContainText('25%');
        const units = dashboards.pieLegend('By business unit');
        await expect(units.getByRole('listitem').last()).toContainText('Other');
        await expect(units.getByRole('listitem').last()).toContainText('25%');
      });
    });

    test('[test] AC1: a single month and a single slice still draw their figures', async ({
      app,
      dashboards,
      mocks,
    }) => {
      const figures = intakeFigures();
      figures.submittedPerMonth = [{ month: '2026-11', requests: 1 }];
      figures.last12Months = [{ month: '2026-11', requests: 1 }];
      figures.byRequestType = [{ key: 'ai-initiative', name: 'AI Initiative', requests: 1 }];
      figures.byBusinessUnit = [{ unit: UNIT_A, requests: 1 }];
      figures.approvalRate = { approved: 1, rejected: 0, withdrawn: 0 };
      await mockDashboards(mocks, { intake: figures });
      await app.open('/dashboards/intake-volume');

      await expect(dashboards.emptyChart(timeSeries)).toHaveCount(0);
      await expect(dashboards.chartTable(timeSeries).getByRole('row')).toHaveCount(2);

      const types = dashboards.pieLegend('By request type');
      await expect(types.getByRole('listitem')).toHaveCount(1);
      await expect(types).toContainText('100%');

      const rate = dashboards.pieLegend('Approval rate');
      await expect(rate.getByRole('listitem').filter({ hasText: 'Approved' })).toContainText(
        '100%'
      );
    });

    test('[test] AC3: Export sends the filters and a failed export is shown, then forgotten', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      const calls = await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');
      await expect(dashboards.chart(timeSeries)).toBeVisible();

      await dashboards.openFilters();
      await dashboards.choose(dashboards.typeFilter, 'Data Access');
      await dashboards.applyFilters();

      await dashboards.exportButton.click();
      await expect
        .poll(() => calls.exports.at(-1)?.pathname)
        .toBe('/api/dashboards/intake-volume/export');
      const exported = calls.exports.at(-1)!;
      expect(exported.searchParams.get('requestType')).toBe('data-access');
      expect(exported.searchParams.get('submittedFrom')).toBeTruthy();

      await mocks.problem('POST', '/api/dashboards/intake-volume/export', {
        status: 500,
        code: 'INTERNAL',
      });
      await dashboards.exportButton.click();
      await expect(page.getByText('The export could not be made. Try again.')).toBeVisible();

      await dashboards.openFilters();
      await dashboards.choose(dashboards.typeFilter, 'AI Initiative');
      await dashboards.applyFilters();
      await expect(page.getByText('The export could not be made. Try again.')).toHaveCount(0);
    });

    test('[test] AC1: a failed load offers Try again and retry shows the figures', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks, { intakeProblem: { status: 500, code: 'INTERNAL' } });
      await app.open('/dashboards/intake-volume');
      await expect(page.getByText('This part of the page could not be loaded.')).toBeVisible({
        timeout: 15_000,
      });

      await mocks.json('GET', '/api/dashboards/intake-volume', intakeFigures());
      await page.getByRole('button', { name: 'Try again' }).click();
      await expect(dashboards.chart(timeSeries)).toBeVisible();
    });
  });

  test.describe('access', () => {
    test.use({ persona: 'requester1' });

    test('[test] AC2: a Requestor has no dashboards and no menu entry', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
      await expect(
        page.getByRole('heading', { name: "You don't have access to this page" })
      ).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Dashboards' })).toHaveCount(0);
    });
  });

  test.describe('access as a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] AC2: a Reviewer has no intake figures', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });

  test.describe('access as an Observer', () => {
    test.use({ persona: 'observer' });

    test('[test] AC2: an Observer sees intake volume, not approval aging', async ({
      app,
      dashboards,
      mocks,
    }) => {
      await mockDashboards(mocks);
      await app.open('/dashboards/intake-volume');

      await expect(dashboards.chart('By request type')).toBeVisible();
      await expect(dashboards.tab(/Intake volume/)).toBeVisible();
      await expect(dashboards.tab(/Request inventory/)).toBeVisible();
      await expect(dashboards.tab(/Approval aging/)).toHaveCount(0);
    });
  });
});
