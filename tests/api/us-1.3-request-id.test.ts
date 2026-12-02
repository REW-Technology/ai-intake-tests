import type { ApiClient } from '@/api/api-client';
import { expect, test } from '@/fixtures/api.fixture';
import type { RandomSource } from '@/test-data';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import {
  auditLogFor,
  notifications,
  requestInformation,
  SECURITY_AREA,
  stepsOf,
  submitConfidential,
  type Notification,
  type SubmittedRequest,
} from './support/review';

/**
 * US 1.3 — Single Request ID. AC1: an ID is generated at submission (not draft), unique across requests. AC2: the
 * standard, human-readable format. AC3: the ID is immutable and never reused. AC4: notifications carry it. AC5: it
 * is searchable. AC6: audit log entries, approval actions and their comments reference it.
 *
 * Source: `requirements/mvp-requirements-2026-11-03.txt`.
 */

interface MyRequest {
  id: string;
  requestNo: string | null;
  status: string;
}

interface MyRequestsPage {
  items: MyRequest[];
  totalItems: number;
}

interface SearchResults {
  exactMatch: { id: string } | null;
  items: { id: string; requestNo: string | null; title: string; status: string }[];
}

interface RequestDetail {
  id: string;
  requestNo: string;
  status: string;
}

interface HistoryPage {
  items: { action: string }[];
}

const REQUEST_ID = /^[A-Z]{2,3}-\d{4}-\d{5,}$/;

const numberPart = (requestNo: string): number => Number(requestNo.split('-')[2]);

const submitAndRead = async (
  api: ApiClient,
  random: RandomSource,
  label: string
): Promise<SubmittedRequest> => {
  const values = await seed(api);
  const draft = await createDraft(api, values, random.requestName(label), baseAnswers(values));
  const response = await submit(api, draft.id, draft.version);
  expect(response.status()).toBe(200);
  return (await response.json()) as SubmittedRequest;
};

test.describe('US 1.3 AC1 — Request ID generated at submission, unique', () => {
  test('[test] a draft has no ID and each submission gets its own', async ({ api, random }) => {
    const values = await seed(api);
    const label = random.requestName('us13-id');
    const draft = await createDraft(api, values, label, baseAnswers(values));

    await test.step('Assert: a saved draft has no Request ID', async () => {
      const page = await api.get<MyRequestsPage>('/api/requests/mine?active=false&size=100');
      const saved = page.items.find((request) => request.id === draft.id);
      expect(saved, 'The draft is in My requests').toBeDefined();
      expect(saved?.requestNo).toBeNull();
    });

    const first = await submit(api, draft.id, draft.version);
    expect(first.status()).toBe(200);
    const firstRequest = (await first.json()) as SubmittedRequest;
    const second = await submitAndRead(api, random, 'us13-id-second');

    await test.step('Assert: submission assigns the standard format', async () => {
      expect(firstRequest.requestNo).toMatch(REQUEST_ID);
      expect(second.requestNo).toMatch(REQUEST_ID);
    });

    await test.step('Assert: the two requests never share an ID or number', async () => {
      expect(firstRequest.requestNo).not.toBe(second.requestNo);
      expect(numberPart(second.requestNo)).toBeGreaterThan(numberPart(firstRequest.requestNo));
    });
  });
});

test.describe('US 1.3 AC2/AC3 — Standard, immutable ID', () => {
  test('[test] the ID keeps its format and value through a workflow change and is never reused', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'us13-immutable');
    expect(submitted.requestNo).toMatch(REQUEST_ID);

    const reviewer = await as('reviewerTech');
    const after = await requestInformation(reviewer, submitted.id, random.sentence());
    expect(after.status).toBe('INFORMATION_REQUESTED');

    await test.step('Assert: the ID is unchanged after the status changed', async () => {
      const detail = await api.get<RequestDetail>(`/api/requests/${submitted.id}`);
      expect(detail.requestNo).toBe(submitted.requestNo);
      expect(detail.status).toBe('INFORMATION_REQUESTED');
    });

    await test.step('Assert: the original ID still resolves to exactly one request', async () => {
      const results = await api.get<SearchResults>(
        `/api/search?q=${encodeURIComponent(submitted.requestNo)}`
      );
      expect(results.exactMatch?.id).toBe(submitted.id);
      const matches = results.items.filter((item) => item.requestNo === submitted.requestNo);
      expect(matches.map((item) => item.id)).toEqual([submitted.id]);
    });

    await test.step('Assert: the submission audit entry keeps the original ID', async () => {
      const admin = await as('admin');
      const entries = await auditLogFor(admin, submitted.requestNo);
      expect(entries.some((entry) => entry.action === 'REQUEST_SUBMITTED')).toBe(true);
      expect(entries.every((entry) => entry.requestNo === submitted.requestNo)).toBe(true);
    });
  });
});

test.describe('US 1.3 AC4 — Request ID on notifications', () => {
  test('[test] a notification about a status change names the request by its Request ID', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'us13-notification');
    const reviewer = await as('reviewerTech');
    await requestInformation(reviewer, submitted.id, random.sentence());

    const items = await notifications(api);
    const notice = items.find(
      (item: Notification) =>
        item.request.id === submitted.id &&
        (item.type === 'INFORMATION_REQUESTED' || item.type === 'STATUS_CHANGED')
    );

    expect(notice, 'The requester was notified of the change').toBeDefined();
    expect(notice?.request.requestNo).toBe(submitted.requestNo);
  });
});

test.describe('US 1.3 AC5 — Searchable Request ID', () => {
  test('[test] the search finds the request by its full ID and by a prefix, ignoring case', async ({
    api,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'us13-search');

    await test.step('Assert: the full ID is an exact match', async () => {
      const results = await api.get<SearchResults>(
        `/api/search?q=${encodeURIComponent(submitted.requestNo)}`
      );
      expect(results.exactMatch?.id).toBe(submitted.id);
      expect(results.items.map((item) => item.id)).toContain(submitted.id);
    });

    await test.step('Assert: the ID matches ignoring case', async () => {
      const results = await api.get<SearchResults>(
        `/api/search?q=${encodeURIComponent(submitted.requestNo.toLowerCase())}`
      );
      expect(results.exactMatch?.id).toBe(submitted.id);
    });

    await test.step('Assert: a prefix of the ID finds the request', async () => {
      const prefix = submitted.requestNo.slice(0, -1);
      const results = await api.get<SearchResults>(`/api/search?q=${encodeURIComponent(prefix)}`);
      expect(results.items.map((item) => item.id)).toContain(submitted.id);
    });
  });
});

test.describe('US 1.3 AC6 — Audit log, approvals and comments reference the ID', () => {
  test('[test] the audit log, the history and the review comment all belong to the Request ID', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'us13-audit');
    const comment = random.sentence();
    const reviewer = await as('reviewerTech');
    await requestInformation(reviewer, submitted.id, comment);

    await test.step('Assert: the audit log is filtered by the ID and every entry carries it', async () => {
      const admin = await as('admin');
      const entries = await auditLogFor(admin, submitted.requestNo);
      expect(entries.length).toBeGreaterThan(0);
      expect(entries.every((entry) => entry.requestNo === submitted.requestNo)).toBe(true);
      const actions = entries.map((entry) => entry.action);
      expect(actions).toContain('REQUEST_SUBMITTED');
      expect(actions).toContain('REVIEW_ACTION_RECORDED');
    });

    await test.step('Assert: the request history names the submission and the review action', async () => {
      const history = await api.get<HistoryPage>(`/api/requests/${submitted.id}/history?size=100`);
      const actions = history.items.map((entry) => entry.action);
      expect(actions).toContain('REQUEST_SUBMITTED');
      expect(actions.some((action) => action === 'REVIEW_ACTION_RECORDED' || action === 'REQUEST_STATUS_CHANGED')).toBe(
        true
      );
    });

    await test.step('Assert: the approval comment is recorded on the request', async () => {
      const steps = await stepsOf(reviewer, submitted.id);
      const step = steps.find((item) => item.area.key === SECURITY_AREA);
      const comments = step?.actions?.map((action) => action.comment) ?? [];
      expect(comments).toContain(comment);
    });
  });
});
