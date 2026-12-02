import { readFile } from 'node:fs/promises';

import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * A file attached while the request is a draft is on the submitted request and downloads with the same bytes.
 * Real app and real backend; the upload control's own behaviour is covered by `tests/ui/attachments.test.ts`.
 */
test.describe('Request attachments journey', () => {
  test('[test] an attached file is on the submitted request and downloads', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
  }) => {
    const title = uniqueRequestName('attachments', random);
    const fileName = `${random.word()}-${random.word()}.txt`;
    const content = `${random.sentence()}\n${random.sentence()}`;

    await test.step('Arrange: requester fills the request and attaches a file', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { random });

      await form.openItem('Attachments');
      await form.attachFiles({
        name: fileName,
        mimeType: 'text/plain',
        buffer: Buffer.from(content),
      });
      await expect(form.attachedFiles).toHaveCount(1);
      await expect(form.attachedFiles.first()).toContainText(fileName);
    });

    await test.step('Act: Submit the request', async () => {
      await form.openReview();
      await review.submit();
    });

    const requestId = await submitted.requestId();
    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);

    const detail = new RequestDetailPage(app.currentPage);

    await test.step('Assert: the Attachments tab lists the submitted file', async () => {
      await app.open(`/requests/${requestUuid}`);
      await expect(detail.requestIdText).toHaveText(requestId);
      await detail.openTab('Attachments');
      await expect(detail.attachment(fileName)).toBeVisible();
      await expect(detail.attachment(fileName)).toHaveAttribute(
        'href',
        /\/api\/attachments\/[0-9a-f-]+\/content$/
      );
    });

    await test.step('Assert: the file downloads with the bytes that were attached', async () => {
      const [download] = await Promise.all([
        app.currentPage.waitForEvent('download'),
        detail.attachment(fileName).click(),
      ]);
      expect(download.suggestedFilename()).toBe(fileName);
      const path = await download.path();
      if (!path) throw new Error('The attachment download has no path.');
      expect(await readFile(path, 'utf8')).toBe(content);
    });
  });
});
