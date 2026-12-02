import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 3.3 (e2e): an Administrator sets a request's priority with a reason; the header shows the new priority and
 * the reason lands in History. Real app and backend.
 */
test.describe('Administrator set priority journey', () => {
  test('[test] an Administrator sets the priority with a reason and History records it', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`set-priority-${test.info().project.name}`, random);
    const reason = random.sentence();

    await test.step('Act: requester submits an AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { random });
      await form.openReview();
      await review.submit();
    });
    const requestId = await submitted.requestId();
    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);

    const admin = await openAs('admin');
    try {
      const detail = new RequestDetailPage(admin.page);
      await admin.app.open(`/requests/${requestUuid}`);
      await expect(admin.page).toHaveURL(new RegExp(`/requests/${requestUuid}$`));
      await expect(detail.requestIdText).toHaveText(requestId);

      await test.step('Act: Set priority to High with a reason', async () => {
        await detail.openActions();
        await admin.page.getByRole('button', { name: 'Set priority', exact: true }).click();
        const dialog = admin.page.getByRole('dialog', { name: 'Set priority' });
        await dialog.getByRole('radio', { name: 'High', exact: true }).check();
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(reason);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(admin.page.getByText('Priority set')).toBeVisible();
        await detail.closeActions();
      });

      await test.step('Assert: the header shows High and History records the reason', async () => {
        await expect(detail.fact('Priority')).toHaveText('High');
        await detail.openTab('History');
        await expect(admin.page.getByText(reason)).toBeVisible();
      });
    } finally {
      await admin.close();
    }
  });
});
