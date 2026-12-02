import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage, ReviewQueuePage } from '@/ui/pages';

/**
 * US 3.2 AC1/AC2 and US 2.2 AC1: a request a requester submits is routed to the reviewer's area and shows in
 * that reviewer's queue, with the intake and STEP answers visible from the queue's Request ID.
 *
 * The AI Initiative is submitted with Confidential data, which routes it to Security Architecture: the local
 * reviewerTech persona reviews that area.
 */
test.describe('Reviewer sees a request submitted by a requester', () => {
  test('[test] requester submits a Confidential AI Initiative and the reviewer finds it in the queue', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    // The project name keeps parallel form factors on distinct titles: locally they share one requester.
    const title = uniqueRequestName(`reviewer-visibility-${test.info().project.name}`, random);
    const securityJustification = random.sentence();

    await test.step('Act: requester submits a Confidential AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, {
        sensitiveData: true,
        sensitiveDataJustification: securityJustification,
        random,
      });
      await form.openReview();
      await review.submit();
    });

    const requestId = await submitted.requestId();

    const reviewer = await openAs('reviewerTech');
    try {
      const queue = new ReviewQueuePage(reviewer.page);

      await test.step('Act: reviewer opens the waiting queue', async () => {
        await reviewer.app.open('/review-queue');
        await expect(reviewer.app.heading).toHaveText('Review queue');
      });

      await test.step('Assert: the request is waiting in the Security Architecture area', async () => {
        const entry = await queue.findEntry(title, requestId);
        await expect(entry).toBeVisible();
        await expect(entry).toContainText(requestId);
        await expect(entry).toContainText('Security Architecture');
      });

      await test.step('Act: reviewer opens the request from its queue entry', async () => {
        await queue.openEntry(title, requestId);
        await expect(reviewer.page).toHaveURL(/\/requests\/[0-9a-f-]+$/);
      });

      await test.step('Assert: the reviewer sees the request and its STEP answers', async () => {
        const detail = new RequestDetailPage(reviewer.page);
        await expect(detail.requestIdText).toHaveText(requestId);
        await expect(detail.title).toHaveText(title);
        await expect(detail.answerSection('Sensitive data')).toBeVisible();
        await expect(detail.stepReason).toBeVisible();
        await expect(detail.answerSection(securityJustification)).toBeVisible();
      });
    } finally {
      await reviewer.close();
    }
  });
});
