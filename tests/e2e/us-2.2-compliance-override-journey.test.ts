import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 2.2 AC3 (e2e): a requester who cannot answer a triggered STEP question asks an administrator; the
 * administrator reads the ask, overrides and submits; the reviewer then sees the STEP set and its unanswered
 * questions on the request. Real app, real backend.
 */
test.describe('Compliance information — administrator override journey', () => {
  test('[test] requester asks, administrator overrides and submits, reviewer sees the STEP set', async ({
    app,
    home,
    form,
    review,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`override-${test.info().project.name}`, random);
    const note = random.sentence();
    const reason = random.sentence();
    let draftId = '';

    await test.step('Act: requester fills a Confidential request but skips the STEP questions', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      draftId = await fillRequiredAiInitiative(form, title, {
        sensitiveData: true,
        skipSensitiveAnswers: true,
        random,
      });
      await form.openReview();
    });

    await test.step('Assert: the STEP questions are outstanding and Submit is disabled', async () => {
      await expect(review.outstanding).toContainText('Security Impact Assessment');
      await expect(review.outstanding).toContainText('Justification');
      await expect(review.submitButton).toBeDisabled();
    });

    await test.step('Act: the requester asks an administrator', async () => {
      await app.currentPage.getByRole('button', { name: 'Ask an administrator' }).click();
      const dialog = app.currentPage.getByRole('dialog', { name: 'Ask an administrator' });
      await dialog.getByRole('textbox', { name: 'Your note to the administrator' }).fill(note);
      await dialog.getByRole('button', { name: 'Send', exact: true }).click();
      await expect(
        app.currentPage.getByText(/An administrator has been asked to help/)
      ).toBeVisible();
    });

    if (!draftId) throw new Error('The draft was not saved.');

    const admin = await openAs('admin');
    try {
      await test.step('Act: the administrator overrides and submits the draft', async () => {
        await admin.app.open(`/drafts/${draftId}/review`);
        await expect(admin.page.getByText(note)).toBeVisible();
        await admin.page.getByRole('button', { name: 'Override and submit' }).click();
        const dialog = admin.page.getByRole('dialog', { name: 'Override and submit' });
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(reason);
        await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
        await expect(admin.page).toHaveURL(new RegExp(`/requests/${draftId}$`));
      });

      const requestUrl = admin.page.url();
      const reviewer = await openAs('reviewerTech');
      try {
        await test.step('Assert: the reviewer sees the STEP set, its reason and the unanswered questions', async () => {
          await reviewer.app.open(requestUrl);
          const detail = new RequestDetailPage(reviewer.page);
          await expect(detail.requestIdText).toHaveText(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
          await expect(detail.answerSection('Sensitive data')).toBeVisible();
          await expect(
            reviewer.page.getByText(
              'Because this involves confidential or restricted data, the following questions are required.'
            )
          ).toBeVisible();
          await expect(reviewer.page.getByText('Not answered').first()).toBeVisible();
        });
      } finally {
        await reviewer.close();
      }
    } finally {
      await admin.close();
    }
  });
});
