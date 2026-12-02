import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 3.2 lifecycle (e2e): the requester and the reviewers close a request's life. A requester withdraws an open
 * request, which cancels its reviews and records the reason; after Not recommend, the requester updates an answer
 * and resubmits, keeping the Request ID and starting a new round where every area reviews again.
 */
test.describe('Request lifecycle journey', () => {
  test('[test] the requester withdraws a submitted request and sees it closed in History', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
  }) => {
    const title = uniqueRequestName(`withdraw-${test.info().project.name}`, random);
    const reason = random.sentence();

    await test.step('Act: requester submits a Confidential AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { sensitiveData: true, random });
      await form.openReview();
      await review.submit();
    });
    const requestId = await submitted.requestId();
    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);
    const detail = new RequestDetailPage(app.currentPage);

    await test.step('Act: the requester withdraws with a reason', async () => {
      await app.open(`/requests/${requestUuid}`);
      await expect(detail.requestIdText).toHaveText(requestId);
      await detail.openActions();
      await app.currentPage.getByRole('button', { name: 'Withdraw', exact: true }).click();
      const dialog = app.currentPage.getByRole('dialog', { name: 'Withdraw this request?' });
      await dialog.getByRole('textbox', { name: 'Reason (optional)' }).fill(reason);
      await dialog.getByRole('button', { name: 'Withdraw request' }).click();
      await expect(app.currentPage.getByText('Request withdrawn')).toBeVisible();
    });

    await test.step('Assert: the request is Withdrawn and offers no further action', async () => {
      await expect(app.currentPage.getByText('Withdrawn', { exact: true }).first()).toBeVisible();
      await expect(
        app.currentPage.getByRole('button', { name: 'Withdraw', exact: true })
      ).toBeHidden();
    });

    await test.step('Assert: History records the requester and the reason', async () => {
      // Below md the actions live in a bottom drawer; opening the request again closes it.
      await app.open(`/requests/${requestUuid}`);
      await detail.openTab('History');
      await expect(app.currentPage.getByText(reason)).toBeVisible();
      await expect(app.currentPage.getByText('Local Requester').first()).toBeVisible();
    });
  });

  test('[test] a rejected request is updated and resubmitted with the same ID and a new round', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`relaunch-${test.info().project.name}`, random);
    const rejectReason = random.sentence();
    const updatedProblem = random.sentence();

    await test.step('Act: requester submits a Confidential AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { sensitiveData: true, random });
      await form.openReview();
      await review.submit();
    });
    const requestId = await submitted.requestId();
    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);

    const reviewer = await openAs('reviewerTech');
    try {
      const reviewerDetail = new RequestDetailPage(reviewer.page);
      await test.step('Act: the reviewer rejects the request with a reason', async () => {
        await reviewer.app.open(`/requests/${requestUuid}`);
        await expect(reviewerDetail.requestIdText).toHaveText(requestId);
        await reviewerDetail.openTab('Reviews');
        await reviewer.page.getByRole('button', { name: 'Assign to me' }).first().click();
        await expect(reviewer.page.getByText('Assigned to you')).toBeVisible();
        await reviewer.page
          .getByRole('button', { name: 'Not recommend', exact: true })
          .first()
          .click();
        const dialog = reviewer.page.getByRole('dialog', { name: 'Not recommend' });
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(rejectReason);
        await dialog.getByRole('button', { name: 'Not recommend' }).click();
        await expect(reviewer.page.getByText('Saved')).toBeVisible();
        await expect(reviewer.page.getByText('Rejected', { exact: true }).first()).toBeVisible();
      });
    } finally {
      await reviewer.close();
    }

    const detail = new RequestDetailPage(app.currentPage);

    await test.step('Act: the requester changes an answer and resubmits', async () => {
      await app.open(`/requests/${requestUuid}`);
      await expect(detail.requestIdText).toHaveText(requestId);
      await detail.openActions();
      await app.currentPage.getByRole('link', { name: /Update and resubmit/i }).click();
      await expect(app.currentPage).toHaveURL(new RegExp(`/requests/${requestUuid}/relaunch$`));

      await app.open(`/requests/${requestUuid}/relaunch?section=problem-description`);
      await app.currentPage.getByRole('textbox', { name: /Business Problem/ }).fill(updatedProblem);
      // The form keeps the edit in memory, so open Review through the stepper rather than reloading the address.
      const reviewItem = app.currentPage.getByRole('tab', { name: 'Review and submit' });
      if (await reviewItem.isVisible().catch(() => false)) {
        await reviewItem.click();
      } else {
        await app.currentPage.getByRole('button', { name: 'Go to section' }).click();
        await app.currentPage.getByRole('menuitem', { name: 'Review and submit' }).click();
      }
      await expect(app.currentPage.getByRole('button', { name: 'Resubmit request' })).toBeEnabled();
      await app.currentPage.getByRole('button', { name: 'Resubmit request' }).click();
      await expect(app.currentPage.getByText('Request resubmitted')).toBeVisible();
    });

    await test.step('Assert: it is Under review with a second round, and round 1 keeps the rejection', async () => {
      await expect(app.currentPage).toHaveURL(new RegExp(`/requests/${requestUuid}$`));
      await expect(
        app.currentPage.getByText('Under Review', { exact: true }).first()
      ).toBeVisible();
      await detail.openTab('Reviews');
      await expect(app.currentPage.getByRole('heading', { name: 'Round 2' })).toBeVisible();
      await expect(app.currentPage.getByRole('heading', { name: 'Round 1' })).toBeVisible();
      await expect(app.currentPage.getByText('Not Recommended').first()).toBeVisible();
    });

    await test.step('Assert: History records the relaunch', async () => {
      await detail.openTab('History');
      await expect(app.currentPage.getByText('Resubmitted', { exact: true }).first()).toBeVisible();
    });
  });
});
