import { expect, test } from '@/fixtures/ui.fixture';

import { mockDashboards } from './us-6.helpers';

/**
 * US 6.5 — Visualisation type standards (UI). AC1: the chart follows the data's shape — a time series is a line, a
 * comparison is a bar, a composition is a pie — and each carries the same figures as text (a screen-reader table for a
 * line or bar, a legend with counts and shares for a pie). AC2: every chart is titled and described, and a page has
 * one "Data as of" line. The look (colours, legends) is a manual check; the type is proven without the SVG.
 */
type Kind = 'table' | 'legend';
const standard: { title: string; kind: Kind }[] = [
  { title: 'Requests submitted per month', kind: 'table' },
  { title: 'Requests per month', kind: 'table' },
  { title: 'By request type', kind: 'legend' },
  { title: 'By business unit', kind: 'legend' },
  { title: 'Approval rate', kind: 'legend' },
];

const aging: { title: string; kind: Kind }[] = [
  { title: 'Average approval duration', kind: 'table' },
  { title: 'Pending aging', kind: 'table' },
  { title: 'Aging by reviewer', kind: 'table' },
  { title: 'Aging by stage', kind: 'table' },
];

const inventory: { title: string; kind: Kind }[] = [
  { title: 'By status', kind: 'legend' },
  { title: 'By request type', kind: 'legend' },
  { title: 'By business unit', kind: 'legend' },
  { title: 'By priority', kind: 'table' },
  { title: 'Open and closed over time', kind: 'table' },
];

test.describe('US 6.5 visualisation type standards', () => {
  test.use({ persona: 'admin' });

  const pages: [string, { title: string; kind: Kind }[]][] = [
    ['/dashboards/intake-volume', standard],
    ['/dashboards/approval-aging', aging],
    ['/dashboards/request-inventory', inventory],
  ];

  for (const [url, charts] of pages) {
    test(`[test] AC1/AC2: ${url.split('/').at(-1)} draws each figure by its shape, titled and described`, async ({
      app,
      dashboards,
      mocks,
    }) => {
      await mockDashboards(mocks);
      await app.open(url);
      await expect(dashboards.chart(charts[0]!.title)).toBeVisible();

      await test.step('Assert: one "Data as of" line per page', async () => {
        await expect(dashboards.dataAsOf).toBeVisible();
        expect(await dashboards.dataAsOf.count()).toBe(1);
      });

      for (const { title, kind } of charts) {
        await test.step(`Assert: ${title} is a ${kind === 'table' ? 'line or bar' : 'pie'}`, async () => {
          const chart = dashboards.chart(title);
          await expect(chart).toBeVisible();
          await expect(chart.getByRole('heading', { level: 2, name: title })).toBeVisible();

          await test.step('shown as text, not only as the drawing', async () => {
            if (kind === 'table') {
              const table = dashboards.chartTable(title);
              await expect(table).toBeVisible();
              await expect(chart.getByRole('list')).toHaveCount(0);
            } else {
              const legend = dashboards.pieLegend(title);
              await expect(legend).toBeVisible();
              await expect(legend.getByRole('listitem').first()).toBeVisible();
              await expect(chart.getByRole('table')).toHaveCount(0);
            }
          });

          await test.step('titled and described', async () => {
            await expect(chart.locator('p').first()).toContainText(/\S/);
          });
        });
      }
    });
  }

  test('[test] AC2: the same chart keeps its title and description in every form factor', async ({
    app,
    dashboards,
    mocks,
    page,
  }) => {
    await mockDashboards(mocks);
    await app.open('/dashboards/intake-volume');
    const chart = dashboards.chart('By request type');
    await expect(chart).toBeVisible();
    expect(await page.getByRole('heading', { level: 2, name: 'By request type' }).count()).toBe(1);
    await expect(chart.getByText('Requests submitted in the range')).toBeVisible();
  });

  // As built: the chart type is fixed per metric in the dashboard code (a line for a trend, a bar for a comparison,
  // a pie for a composition). There is no chart-type configuration and no end-user control to change one (AC3).
  test('[test] AC3: chart types are fixed and end users cannot override them', async ({
    app,
    dashboards,
    mocks,
    page,
  }) => {
    await mockDashboards(mocks);
    for (const [url, charts] of pages) {
      await app.open(url);
      await expect(dashboards.chart(charts[0]!.title)).toBeVisible();

      await test.step(`${url}: no end-user chart-type control`, async () => {
        await expect(page.getByRole('combobox', { name: /chart type/i })).toHaveCount(0);
        await expect(page.getByRole('radiogroup', { name: /chart type/i })).toHaveCount(0);
        await expect(page.getByRole('switch', { name: /chart type/i })).toHaveCount(0);
        for (const { title } of charts) {
          const chart = dashboards.chart(title);
          await expect(chart.getByRole('combobox')).toHaveCount(0);
          await expect(chart.getByRole('radiogroup')).toHaveCount(0);
          await expect(chart.getByRole('button', { name: /chart type/i })).toHaveCount(0);
        }
      });

      await test.step(`${url}: each metric keeps its mandated type`, async () => {
        for (const { title, kind } of charts) {
          if (kind === 'table') {
            await expect(dashboards.chartTable(title)).toBeVisible();
            await expect(dashboards.chart(title).getByRole('list')).toHaveCount(0);
          } else {
            await expect(dashboards.pieLegend(title)).toBeVisible();
            await expect(dashboards.chart(title).getByRole('table')).toHaveCount(0);
          }
        }
      });
    }
  });

  test('[test] AC4: every chart has a legend or axis-labelled table and a data-as-of time', async ({
    app,
    dashboards,
    mocks,
  }) => {
    await mockDashboards(mocks);
    for (const [url, charts] of pages) {
      await app.open(url);

      await test.step(`${url}: one data-as-of line with a date and time`, async () => {
        await expect(dashboards.dataAsOf).toBeVisible();
        await expect(dashboards.dataAsOf).toContainText('Data as of');
        await expect(dashboards.dataAsOf).toContainText(/\d{1,2}:\d{2}/);
      });

      for (const { title, kind } of charts) {
        await test.step(`${title}: labelled axes or a legend with counts and shares`, async () => {
          if (kind === 'table') {
            const headers = dashboards.chartTable(title).getByRole('columnheader');
            expect(await headers.count()).toBeGreaterThanOrEqual(2);
            for (const header of await headers.all()) await expect(header).not.toBeEmpty();
          } else {
            const first = dashboards.pieLegend(title).getByRole('listitem').first();
            await expect(first).toContainText(/\d/);
            await expect(first).toContainText(/%/);
          }
        });
      }
    }
  });
});
