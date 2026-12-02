import { readFile } from 'node:fs/promises';

import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { DashboardsPage } from '@/ui/pages';

/**
 * US 6.3 (e2e): a requester submits a request, and an Administrator finds it in the request inventory with the
 * status filter on the real backend, and exports the list. The figures' exactness is proven at the API level.
 */
test.describe('Request inventory journey', () => {
  test('[test] an Administrator finds a submitted request and exports the list', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`inventory-${test.info().project.name}`, random);

    await test.step('Act: a requester submits a Confidential AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { sensitiveData: true, random });
      await form.openReview();
      await review.submit();
    });
    const requestNo = await submitted.requestId();

    const admin = await openAs('admin');
    try {
      await admin.app.open('/dashboards/request-inventory');
      const dashboards = new DashboardsPage(admin.page);

      await test.step('Act: the status filter narrows the list to Under Review', async () => {
        await expect(dashboards.pieLegend('By status')).toBeVisible();
        await dashboards.openFilters();
        await dashboards.chooseMany(dashboards.statusFilter, ['Under Review']);
        await dashboards.applyFilters();
        await expect(admin.page.getByText(requestNo).first()).toBeVisible();
      });

      await test.step('Assert: the export downloads the filtered list', async () => {
        const [download] = await Promise.all([
          admin.page.waitForEvent('download'),
          dashboards.exportButton.click(),
        ]);
        expect(download.suggestedFilename()).toMatch(/^requests-\d{4}-\d{2}-\d{2}\.csv$/);
        const text = await readFile((await download.path())!, 'utf8');
        expect(text.replace(/^\uFEFF/, '').split(/\r?\n/)[0]).toBe(
          'Request ID,Request name,Request type,Business unit,Status,Waiting on,Priority,Assigned owner,Submitted (UTC),Last updated (UTC)'
        );
        expect(text).toContain(requestNo);
      });
    } finally {
      await admin.close();
    }
  });
});
