import { readFile } from 'node:fs/promises';

import { expect, test } from '@/fixtures/e2e.fixture';
import { DashboardsPage } from '@/ui/pages';

/**
 * US 6.2 (e2e): an Administrator opens the approval aging figures on the real backend and exports the late steps'
 * CSV; an Observer is refused, as the requirement allows DLR to keep reviewer performance to Administrators (D-42).
 * The reminder emails (AC2) are SLA timers proven in the app's tests and walked by the manual case.
 */
test.describe('Approval aging journey', () => {
  test('[test] an Administrator reads the aging figures and exports the late steps', async ({
    openAs,
  }) => {
    const admin = await openAs('admin');
    try {
      await admin.app.open('/dashboards/approval-aging');
      const dashboards = new DashboardsPage(admin.page);

      await expect(dashboards.tab(/Approval aging/)).toHaveAttribute('aria-selected', 'true');
      await expect(dashboards.adminsOnlyChip).toBeVisible();
      await expect(dashboards.chartTable('Aging by reviewer')).toBeVisible();
      await expect(dashboards.chartTable('Aging by stage')).toBeVisible();

      const [download] = await Promise.all([
        admin.page.waitForEvent('download'),
        dashboards.exportButton.click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/^open-steps-past-sla-\d{4}-\d{2}-\d{2}\.csv$/);
      const text = await readFile((await download.path())!, 'utf8');
      expect(text.replace(/^\uFEFF/, '').split(/\r?\n/)[0]).toBe(
        'Request ID,Request name,Review area,Assigned to,Target,Due (UTC),Overdue (working days)'
      );
    } finally {
      await admin.close();
    }
  });

  test('[test] an Observer is refused the approval aging figures', async ({ openAs }) => {
    const observer = await openAs('observer');
    try {
      await observer.app.open('/dashboards/approval-aging');
      await expect(observer.page.getByTestId('no-access-state')).toBeVisible();
    } finally {
      await observer.close();
    }
  });
});
