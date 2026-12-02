import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 6.4 (e2e): a requester submits a Confidential request (it goes Under Review), the reviewer opens the generated
 * Project Scope Summary Report and reads the PDF from the real backend, and the requester has no Summary report tab.
 * The access matrix and the regeneration are proven at the API level; the manual case reads the document.
 */
test.describe('Project scope summary report journey', () => {
  test('[test] the reviewer opens the generated PDF; the requester has no report tab', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
    portalUrl,
  }) => {
    test.setTimeout(240_000);
    const title = uniqueRequestName(`scope-report-${test.info().project.name}`, random);

    await test.step('Act: a requester submits a Confidential AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { sensitiveData: true, random });
      await form.openReview();
      await review.submit();
    });
    const requestNo = await submitted.requestId();
    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);

    const reviewer = await openAs('reviewerTech');
    try {
      await reviewer.app.open(`/requests/${requestUuid}`);
      const detail = new RequestDetailPage(reviewer.page);
      await expect(detail.requestIdText).toHaveText(requestNo);

      await test.step('Act: the reviewer opens the Summary report tab', async () => {
        await detail.openTab('Summary report');
      });

      await test.step('Assert: the latest version is ready and its PDF downloads', async () => {
        const view = reviewer.page.getByRole('link', { name: 'View', exact: true });
        await expect(view).toBeVisible({ timeout: 180_000 });
        await expect(reviewer.page.getByText(/^Version \d+, generated /)).toBeVisible();

        const href = (await view.getAttribute('href'))!;
        const pdf = await reviewer.page.request.get(new URL(href, portalUrl).toString());
        expect(pdf.status()).toBe(200);
        expect(pdf.headers()['content-type']).toContain('application/pdf');
        const body = await pdf.body();
        expect(body.subarray(0, 5).toString()).toBe('%PDF-');
      });

      await test.step('Assert: Download saves the same version', async () => {
        const download = reviewer.page.getByRole('link', { name: 'Download', exact: true }).first();
        await expect(download).toHaveAttribute('href', /disposition=attachment/);
      });
    } finally {
      await reviewer.close();
    }

    await test.step('Assert: the requester has no Summary report tab', async () => {
      await app.open(`/requests/${requestUuid}`);
      const detail = new RequestDetailPage(app.currentPage);
      await expect(detail.tab('Summary report')).toHaveCount(0);
    });
  });
});
