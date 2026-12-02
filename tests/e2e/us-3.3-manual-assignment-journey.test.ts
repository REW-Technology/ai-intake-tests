import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 3.3 (e2e): an administrator adds a Legal review, reassigns it, delegates it and escalates it. Each action
 * needs its reason and lands in the request's History; the escalation makes the request High (AC1 to AC5).
 */
test.describe('Administrator manual assignment journey', () => {
  test('[test] add reviewer, reassign, delegate and escalate a review with reasons', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`manual-actions-${test.info().project.name}`, random);
    const addReason = random.sentence();
    const reassignReason = random.sentence();
    const delegateReason = random.sentence();
    const escalateReason = random.sentence();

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
      const reopenReviews = async () => {
        await admin.app.open(`/requests/${requestUuid}`);
        await expect(admin.page).toHaveURL(new RegExp(`/requests/${requestUuid}$`));
        await detail.openTab('Reviews');
      };
      await detail.openTab('Reviews');

      await test.step('Act: add a Legal review with a reason', async () => {
        await detail.openActions();
        await admin.page.getByRole('button', { name: 'Add reviewer', exact: true }).click();
        const dialog = admin.page.getByRole('dialog', { name: 'Add reviewer' });
        await dialog.getByRole('combobox', { name: 'Review area' }).click();
        await dialog.getByRole('option', { name: 'Legal', exact: true }).click();
        await dialog.getByRole('combobox', { name: 'SLA' }).click();
        await dialog.getByRole('option', { name: 'Standard', exact: true }).click();
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(addReason);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(admin.page.getByText('Reviews added')).toBeVisible();
        await expect(
          admin.page.getByRole('button', { name: 'Manage the Legal review' }).first()
        ).toBeVisible();
        await reopenReviews();
      });

      await test.step('Act: reassign the Legal review to Local Reviewer', async () => {
        await admin.page.getByRole('button', { name: 'Manage the Legal review' }).first().click();
        await admin.page.getByRole('menuitem', { name: 'Reassign' }).click();
        const dialog = admin.page.getByRole('dialog', { name: 'Reassign the Legal review' });
        await dialog.getByRole('combobox', { name: 'Reviewer' }).fill('Local Reviewer');
        await dialog.getByRole('option', { name: /Local Reviewer \(/ }).click();
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(reassignReason);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(admin.page.getByText('Review reassigned')).toBeVisible();
        await reopenReviews();
      });

      await test.step('Act: delegate the Legal review to Local Reviewer 2', async () => {
        await admin.page.getByRole('button', { name: 'Manage the Legal review' }).first().click();
        await admin.page.getByRole('menuitem', { name: 'Delegate' }).click();
        const dialog = admin.page.getByRole('dialog', { name: 'Delegate the Legal review' });
        await dialog.getByRole('combobox', { name: 'Reviewer' }).fill('Local Reviewer 2');
        await dialog.getByRole('option', { name: /Local Reviewer 2 \(/ }).click();
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(delegateReason);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(admin.page.getByText('Review delegated')).toBeVisible();
        await expect(admin.page.getByText('Delegated by Local Reviewer')).toBeVisible();
        await reopenReviews();
      });

      await test.step('Act: escalate the Legal review', async () => {
        await admin.page.getByRole('button', { name: 'Manage the Legal review' }).first().click();
        await admin.page.getByRole('menuitem', { name: 'Escalate' }).click();
        const dialog = admin.page.getByRole('dialog', { name: 'Escalate the Legal review' });
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(escalateReason);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(admin.page.getByText('Request escalated')).toBeVisible();
        await expect(admin.page.getByText('High', { exact: true }).first()).toBeVisible();
      });

      await test.step('Assert: History records each action with its reason', async () => {
        await reopenReviews();
        await detail.openTab('History');
        for (const reason of [addReason, reassignReason, delegateReason, escalateReason]) {
          await expect(admin.page.getByText(reason)).toBeVisible();
        }
      });
    } finally {
      await admin.close();
    }
  });
});
