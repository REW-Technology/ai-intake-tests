import { expect, type Request } from '@playwright/test';

import type { MockBackend, MockReply } from '@/mocks';
import type { AppShellPage, RequestFormPage } from '@/ui/pages';

/** Opens a form's Attachments item and waits for the upload rules, so a pick is checked before it is sent. */
export const openAttachments = async (
  app: AppShellPage,
  form: RequestFormPage,
  url = '/drafts/new?type=ai-initiative'
): Promise<void> => {
  await app.open(url);
  await form.openItem('Attachments');
  await expect(app.currentPage.getByText('Up to 25 MB per file')).toBeVisible();
};

/** The upload rules the app reads for the help text, the picker filter and the pre-upload size check. */
export const ATTACHMENT_RULES = {
  extensions: ['csv', 'docx', 'pdf', 'png', 'txt'],
  maxSize: 25 * 1024 * 1024,
};

const ATTACHMENT_ID = 'a0000000-0000-4000-8000-000000000001';

export interface UploadedFile {
  fileName: string;
  size: number;
  contentType: string;
}

/** The file part of a multipart upload, as the server receives it. */
const filePart = (request: Request): UploadedFile => {
  const body = request.postDataBuffer();
  if (!body) throw new Error('The upload request had no body.');
  const contentType = request.headers()['content-type'] ?? '';
  const boundary = /boundary=(?:"([^"]+)"|([^;]+))/.exec(contentType);
  if (!boundary) throw new Error(`No multipart boundary in "${contentType}".`);

  // latin1 maps one character per byte, so string offsets are byte offsets.
  const raw = body.toString('latin1');
  const name = /filename="([^"]*)"/.exec(raw);
  if (!name) throw new Error('The multipart body has no file part.');
  const partStart = name.index;
  const headersEnd = raw.indexOf('\r\n\r\n', partStart);
  const partEnd = raw.indexOf(`\r\n--${boundary[1] ?? boundary[2]}`, partStart);
  if (headersEnd < 0 || partEnd < 0) throw new Error('The file part is malformed.');

  const headers = raw.slice(partStart, headersEnd);
  const type = /content-type:\s*([^;\r\n]+)/i.exec(headers);

  return {
    fileName: name[1] ?? '',
    size: partEnd - (headersEnd + 4),
    contentType: type?.[1]?.trim().toLowerCase() ?? 'application/octet-stream',
  };
};

export const mockAttachmentRules = (
  mocks: MockBackend,
  rules: typeof ATTACHMENT_RULES = ATTACHMENT_RULES
): MockBackend => mocks.json('GET', '/api/attachment-rules', rules);

const storedAttachment = ({ fileName, size, contentType }: UploadedFile): MockReply => ({
  status: 201,
  body: {
    id: ATTACHMENT_ID,
    fileName,
    size,
    contentType,
    uploadedAt: '2026-12-01T10:00:00Z',
  },
});

export interface UploadControl {
  uploads: UploadedFile[];
}

/** Answers each upload with a stored file, unless `respond` says otherwise. */
export const mockAttachmentUploads = (
  mocks: MockBackend,
  respond: (file: UploadedFile) => MockReply = storedAttachment
): UploadControl => {
  const uploads: UploadedFile[] = [];
  mocks.on('POST', '/api/drafts/:id/attachments', ({ request }) => {
    const file = filePart(request);
    uploads.push(file);
    return respond(file);
  });
  return { uploads };
};

export interface DeleteControl {
  removed: string[];
}

export const mockAttachmentDelete = (
  mocks: MockBackend,
  respond: () => MockReply = () => ({ body: { version: 1, answers: {} } })
): DeleteControl => {
  const removed: string[] = [];
  mocks.on('DELETE', '/api/drafts/:id/attachments/:attachmentId', ({ params }) => {
    removed.push(params.attachmentId ?? '');
    return respond();
  });
  return { removed };
};

export const storedFile = (fileName: string, size: number, contentType = 'application/pdf') => ({
  id: ATTACHMENT_ID,
  fileName,
  size,
  contentType,
  uploadedAt: '2026-12-01T10:00:00Z',
});
