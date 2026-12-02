import { readFile } from 'node:fs/promises';

import { expect, test } from '@/fixtures/e2e.fixture';
import { DashboardsPage } from '@/ui/pages';

/**
 * US 6.1 (e2e): an Administrator opens the intake figures on the real backend, narrows them and exports the CSV. The
 * exact counts are proven at the API level; here the journey and the file the browser really downloads.
 */
test.describe('Intake volume journey', () => {
  test('[test] an Administrator reads the figures, filters them and exports the CSV', async ({
    openAs,
  }) => {
    const admin = await openAs('admin');
    try {
      await admin.app.open('/dashboards/intake-volume');
      const dashboards = new DashboardsPage(admin.page);

      await test.step('Assert: the figures and their "Data as of" line show', async () => {
        await expect(dashboards.tab(/Intake volume/)).toHaveAttribute('aria-selected', 'true');
        await expect(dashboards.dataAsOf).toContainText('Data as of');
        await expect(dashboards.chart('Requests submitted per month')).toBeVisible();
        await expect(dashboards.chartTable('Requests submitted per month')).toBeVisible();
        await expect(dashboards.pieLegend('By request type')).toBeVisible();
        await expect(dashboards.pieLegend('Approval rate')).toBeVisible();
      });

      await test.step('Act: the request type narrows the figures', async () => {
        await dashboards.openFilters();
        await dashboards.choose(dashboards.typeFilter, 'AI Initiative');
        await dashboards.applyFilters();
        await expect(dashboards.chartTable('Requests submitted per month')).toBeVisible();
      });

      await test.step('Assert: the export downloads the figures CSV', async () => {
        const [download] = await Promise.all([
          admin.page.waitForEvent('download'),
          dashboards.exportButton.click(),
        ]);
        expect(download.suggestedFilename()).toMatch(/^intake-volume-\d{4}-\d{2}-\d{2}\.csv$/);
        const text = await readFile((await download.path())!, 'utf8');
        expect(text.replace(/^\uFEFF/, '').split(/\r?\n/)[0]).toBe('Chart,Category,Requests');
        expect(text).toContain('Submitted per month');
      });
    } finally {
      await admin.close();
    }
  });
});
