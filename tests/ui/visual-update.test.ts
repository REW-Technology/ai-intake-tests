import { expect, test } from '@/fixtures/ui.fixture';

import { mockDashboards, overdueStep, pageOf } from './us-6.helpers';

/**
 * The visual update (UI rules; UX feedback G1/G3/G8): buttons, chips and tabs in capitals, a colored chip with
 * an outline, an overdue step as a chip, links never underlined, and EXPORT buttons. The approval-aging page has all
 * of them: tabs, EXPORT, the "Admins only" and overdue chips, and Request ID links in the late-steps table.
 */
test.describe('Visual update', () => {
  test.use({ persona: 'admin' });

  test('[test] buttons, chips and tabs are in capitals, and EXPORT is a button', async ({
    app,
    dashboards,
    mocks,
    page,
  }) => {
    await mockDashboards(mocks, { overdue: pageOf([overdueStep()]) });
    await app.open('/dashboards/approval-aging');

    await test.step('Assert: the tab is in capitals', async () => {
      await expect(dashboards.tab('Approval aging')).toHaveCSS('text-transform', 'uppercase');
    });

    await test.step('Assert: EXPORT is a button in capitals', async () => {
      await expect(dashboards.exportButton).toBeVisible();
      await expect(dashboards.exportButton).toHaveCSS('text-transform', 'uppercase');
      await expect(dashboards.exportButton).toHaveText(/export/i);
    });

    await test.step('Assert: the status chip is in capitals with an outline', async () => {
      const chip = page.getByTestId('status-chip').filter({ hasText: 'Overdue' }).first();
      await expect(chip).toBeVisible();
      await expect(chip).toHaveCSS('text-transform', 'uppercase');
      await expect(chip).toHaveCSS('border-top-style', 'solid');
      await expect(chip).toHaveCSS('border-top-width', '1px');
    });
  });

  test('[test] an overdue step is shown as a chip', async ({ app, mocks, page }) => {
    await mockDashboards(mocks, { overdue: pageOf([overdueStep()]) });
    await app.open('/dashboards/approval-aging');

    const chip = page.getByTestId('status-chip').filter({ hasText: 'Overdue · 4 working days' });
    await expect(chip).toBeVisible();
    await expect(chip).toHaveCSS('border-top-style', 'solid');
    await expect(chip).toHaveCSS('text-transform', 'uppercase');
  });

  test('[test] links are never underlined, not even on hover', async ({ app, mocks, page }) => {
    const late = overdueStep();
    await mockDashboards(mocks, { overdue: pageOf([late]) });
    await app.open('/dashboards/approval-aging');

    const link = page.getByRole('link', { name: late.requestNo }).first();
    await expect(link).toBeVisible();
    await expect(link).toHaveCSS('text-decoration-line', 'none');

    await link.hover();
    await expect(link).toHaveCSS('text-decoration-line', 'none');
  });
});
