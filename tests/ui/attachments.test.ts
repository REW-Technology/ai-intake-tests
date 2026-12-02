import { expect, test } from '@/fixtures/ui.fixture';

import { DRAFT_ID, mockAiInitiativeForm } from './ai-initiative.helpers';
import {
  ATTACHMENT_RULES,
  mockAttachmentDelete,
  mockAttachmentRules,
  mockAttachmentUploads,
  openAttachments,
  storedFile,
} from './attachments.helpers';

/**
 * The Attachments item of the request form against a mocked backend: attaching, the pre-upload checks, the
 * server's refusals and removing a file. The files are proved on a real backend in
 * `tests/e2e/attachments-journey.test.ts`.
 */
test.describe('Request attachments (UI, mocked)', () => {
  test('[test] requester attaches a file to a new draft', async ({ app, form, mocks, random }) => {
    const control = await mockAiInitiativeForm(mocks);
    mockAttachmentRules(mocks);
    const uploads = mockAttachmentUploads(mocks);
    const fileName = `${random.word()}-${random.word()}.pdf`;
    const size = 2 * 1024;

    await openAttachments(app, form, '/drafts/new?type=ai-initiative');

    await test.step('Act: pick a PDF', async () => {
      await expect(form.attachmentInput).toHaveAttribute('accept', '.csv,.docx,.pdf,.png,.txt');
      await form.attachFiles({
        name: fileName,
        mimeType: 'application/pdf',
        buffer: Buffer.alloc(size, 1),
      });
    });

    await test.step('Assert: the draft is saved first and the file is listed', async () => {
      expect(control.calls.create).toBe(1);
      await expect(form.attachedFiles).toHaveCount(1);
      await expect(form.attachedFiles.first()).toContainText(fileName);
      await expect(form.attachedFiles.first()).toContainText('2 kB');
      await expect(form.attachmentDownload(fileName)).toHaveAttribute(
        'href',
        /^\/api\/attachments\/[0-9a-f-]+\/content$/
      );
      await expect(form.attachmentRemove(fileName)).toBeVisible();
      expect(uploads.uploads).toEqual([{ fileName, size, contentType: 'application/pdf' }]);
    });
  });

  test('[test] a file over the limit or of a refused type is not uploaded', async ({
    app,
    form,
    mocks,
    random,
  }) => {
    const control = await mockAiInitiativeForm(mocks);
    mockAttachmentRules(mocks);
    const uploads = mockAttachmentUploads(mocks);
    const tooLarge = `${random.word()}-large.pdf`;
    const refused = `${random.word()}-tool.exe`;

    await openAttachments(app, form, '/drafts/new?type=ai-initiative');

    await test.step('Act: pick a file over 25 MB and an .exe', async () => {
      await form.attachFiles([
        {
          name: tooLarge,
          mimeType: 'application/pdf',
          buffer: Buffer.alloc(ATTACHMENT_RULES.maxSize + 1),
        },
        { name: refused, mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') },
      ]);
    });

    await test.step('Assert: both are refused before any upload or save', async () => {
      await expect(form.attachmentUpload.getByRole('alert')).toHaveText([
        `${tooLarge} is larger than 25 MB`,
        `${refused} is not a file type the portal accepts`,
      ]);
      expect(uploads.uploads).toEqual([]);
      expect(control.calls.create).toBe(0);
      await expect(form.attachedFiles).toHaveCount(0);
    });
  });

  test('[test] the server refusal for a file is shown inline', async ({
    app,
    form,
    mocks,
    random,
  }) => {
    await mockAiInitiativeForm(mocks);
    mockAttachmentRules(mocks);
    const tooLarge = `${random.word()}-over.pdf`;
    const blocked = `${random.word()}-type.pdf`;
    const broken = `${random.word()}-store.pdf`;
    mockAttachmentUploads(mocks, ({ fileName }) => {
      if (fileName === tooLarge)
        return {
          status: 413,
          contentType: 'application/problem+json',
          body: { status: 413, code: 'ATTACHMENT_TOO_LARGE', title: 'Too large' },
        };
      if (fileName === blocked)
        return {
          status: 422,
          contentType: 'application/problem+json',
          body: { status: 422, code: 'ATTACHMENT_TYPE_NOT_ALLOWED', title: 'Not allowed' },
        };
      return {
        status: 500,
        contentType: 'application/problem+json',
        body: { status: 500, title: 'Failed' },
      };
    });

    await openAttachments(app, form, '/drafts/new?type=ai-initiative');

    await test.step('Act: pick the three files the server refuses', async () => {
      await form.attachFiles(
        [tooLarge, blocked, broken].map((name) => ({
          name,
          mimeType: 'application/pdf',
          buffer: Buffer.from('x'),
        }))
      );
    });

    await test.step('Assert: each refusal names the file and its reason', async () => {
      await expect(form.attachmentUpload.getByRole('alert')).toHaveText([
        `${tooLarge} is larger than 25 MB`,
        `${blocked} is not a file type the portal accepts`,
        `${broken} could not be uploaded. Try again.`,
      ]);
      await expect(form.attachedFiles).toHaveCount(0);
    });
  });

  test('[test] requester removes a file already attached to the draft', async ({
    app,
    form,
    mocks,
    random,
  }) => {
    const fileName = `${random.word()}-${random.word()}.pdf`;
    const attachment = storedFile(fileName, 2 * 1024);
    await mockAiInitiativeForm(mocks, { draftOverrides: { attachments: [attachment] } });
    mockAttachmentRules(mocks);
    const deletes = mockAttachmentDelete(mocks);

    await openAttachments(app, form, `/drafts/${DRAFT_ID}`);

    await test.step('Assert: the saved file is listed', async () => {
      await expect(form.attachedFiles).toHaveCount(1);
      await expect(form.attachedFiles.first()).toContainText(fileName);
    });

    await test.step('Act: Remove it', async () => {
      await form.attachmentRemove(fileName).click();
    });

    await test.step('Assert: the server removed it and the list is empty', async () => {
      await expect(form.attachedFiles).toHaveCount(0);
      expect(deletes.removed).toEqual([attachment.id]);
      await expect(form.attachmentUpload.getByRole('alert')).toHaveCount(0);
    });
  });

  test('[test] a file that could not be removed stays and says so', async ({
    app,
    form,
    mocks,
    random,
  }) => {
    const fileName = `${random.word()}-${random.word()}.pdf`;
    await mockAiInitiativeForm(mocks, {
      draftOverrides: { attachments: [storedFile(fileName, 2 * 1024)] },
    });
    mockAttachmentRules(mocks);
    mockAttachmentDelete(mocks, () => ({
      status: 500,
      contentType: 'application/problem+json',
      body: { status: 500, title: 'Failed' },
    }));

    await openAttachments(app, form, `/drafts/${DRAFT_ID}`);

    await test.step('Act: try to Remove it', async () => {
      await form.attachmentRemove(fileName).click();
    });

    await test.step('Assert: the file stays and the failure is shown', async () => {
      await expect(form.attachmentUpload.getByRole('alert')).toHaveText([
        `${fileName} could not be removed. Try again.`,
      ]);
      await expect(form.attachedFiles).toHaveCount(1);
      await expect(form.attachedFiles.first()).toContainText(fileName);
    });
  });
});
