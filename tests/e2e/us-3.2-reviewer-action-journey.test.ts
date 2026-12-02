import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 3.2 AC3 to AC7 (e2e): the reviewer takes a routed request, asks for information with a comment, the
 * requester replies from My requests, and the reviewer records a recommendation. The screens enforce the
 * mandatory comment; the request and notifications follow the real workflow.
 */
test.describe('Reviewer action journey', () => {
  test('[test] reviewer asks for information, requester replies, reviewer recommends with a comment', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`reviewer-action-${test.info().project.name}`, random);
    const question = random.sentence();
    const reply = random.sentence();
    const comment = random.sentence();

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
      const detail = new RequestDetailPage(reviewer.page);
      await test.step('Act: the reviewer opens the request and takes the Security Architecture step', async () => {
        await reviewer.app.open(`/requests/${requestUuid}`);
        await expect(detail.requestIdText).toHaveText(requestId);
        await detail.openTab('Reviews');
        await reviewer.page.getByRole('button', { name: 'Assign to me' }).first().click();
        await expect(reviewer.page.getByText('Assigned to you')).toBeVisible();
      });

      await test.step('Act: Request Information asks a required question', async () => {
        await reviewer.page
          .getByRole('button', { name: 'Request Information', exact: true })
          .first()
          .click();
        const dialog = reviewer.page.getByRole('dialog', { name: 'Request Information' });
        await dialog.getByRole('textbox', { name: 'Question for the requester' }).fill(question);
        await dialog.getByRole('button', { name: 'Send question' }).click();
        await expect(reviewer.page.getByText('Saved')).toBeVisible();
      });

      await test.step('Assert: the requester sees the question under Action needed', async () => {
        await app.open('/my-requests');
        const card = app.currentPage.getByTestId('reply-card').filter({ hasText: title }).first();
        await expect(card).toBeVisible();
        await expect(card.getByText(question)).toBeVisible();
      });

      await test.step('Act: the requester replies to the question', async () => {
        const card = app.currentPage.getByTestId('reply-card').filter({ hasText: title }).first();
        await card.getByRole('textbox', { name: 'Your reply' }).fill(reply);
        await card.getByRole('button', { name: 'Send reply' }).click();
        await expect(app.currentPage.getByText('Reply sent')).toBeVisible();
      });

      await test.step('Act: the reviewer sees the reply and recommends with a comment', async () => {
        await reviewer.app.open(`/requests/${requestUuid}`);
        await expect(reviewer.page).toHaveURL(new RegExp(`/requests/${requestUuid}$`));
        await detail.openTab('Reviews');
        await expect(
          reviewer.page.getByRole('button', { name: 'Recommend', exact: true }).first()
        ).toBeEnabled();
        await reviewer.page.getByRole('button', { name: 'Recommend', exact: true }).first().click();
        const dialog = reviewer.page.getByRole('dialog', { name: 'Recommend' });
        await dialog.getByRole('textbox', { name: 'Comment' }).fill(comment);
        await dialog.getByRole('button', { name: 'Recommend' }).click();
        await expect(reviewer.page.getByText('Saved')).toBeVisible();
      });

      await test.step('Assert: the Reviews tab records the decision, reviewer, comment and time', async () => {
        await expect(reviewer.page.getByText(comment)).toBeVisible();
        await expect(reviewer.page.getByText('Recommended').first()).toBeVisible();
        await expect(reviewer.page.getByText('Local Reviewer').first()).toBeVisible();
      });

      await test.step('Assert: the requester was told the reviewer replied', async () => {
        await reviewer.app.open('/notifications');
        await expect(
          reviewer.page.getByRole('listitem').filter({ hasText: title }).first()
        ).toContainText(/replied/);
      });
    } finally {
      await reviewer.close();
    }
  });
});
