import { expect, test } from '@/fixtures/api.fixture';
import type { ApiClient } from '@/api/api-client';

import { type Answers, baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import { submitConfidential } from './support/review';

/**
 * US 3.1 AC1 and US 3.2 AC1: the server routes a submitted request to the review areas its rules name, and
 * each reviewer's queue shows every request with a step in their areas and nothing from other areas.
 *
 * Locally `reviewerTech` reviews Security Architecture, Legal and AI Council. A Confidential AI Initiative
 * routes to Security Architecture; the clean one routes to Governance, Enterprise Architecture and CDO/AI,
 * which are outside this reviewer's areas.
 */

interface ReviewQueueItem {
  request: {
    id: string;
    requestNo: string;
    title: string;
    requestType: { key: string };
  };
  step: {
    id: string;
    version: number;
    status: string;
    area: { key: string; name: string };
  };
}

interface ReviewQueuePage {
  items: ReviewQueueItem[];
  page: number;
  size: number;
  totalItems: number;
}

interface SubmittedRequest {
  id: string;
  requestNo: string;
}

const CONFIDENTIAL: Answers = {
  data_sensitivity: 'CONFIDENTIAL',
  security_impact: 'LOW',
  security_impact_justification: 'Encrypted in transit and at rest.',
};

/** Every queue item of the filtered view, across the server's pages. */
const reviewerQueue = async (
  api: ApiClient,
  filters: Record<string, string>,
  view = 'all'
): Promise<ReviewQueueItem[]> => {
  const size = 100;
  const items: ReviewQueueItem[] = [];
  for (let page = 0; ; page += 1) {
    const query = new URLSearchParams({
      view,
      size: String(size),
      page: String(page),
      ...filters,
    });
    const response = await api.get<ReviewQueuePage>(`/api/review-queue?${query.toString()}`);
    items.push(...response.items);
    if (response.items.length < size || items.length >= response.totalItems) return items;
  }
};

const submitDraft = async (
  api: ApiClient,
  id: string,
  version: number
): Promise<SubmittedRequest> => {
  const response = await submit(api, id, version);
  expect(response.status()).toBe(200);
  return (await response.json()) as SubmittedRequest;
};

test.describe('Reviewer queue visibility (API)', () => {
  test('[test] a reviewer sees every request in their areas and no request outside them', async ({
    api,
    as,
    random,
  }) => {
    const values = await seed(api);
    const inArea = [
      await createDraft(api, values, random.requestName('api-review-in-area-1'), {
        ...baseAnswers(values),
        ...CONFIDENTIAL,
      }),
      await createDraft(api, values, random.requestName('api-review-in-area-2'), {
        ...baseAnswers(values),
        ...CONFIDENTIAL,
      }),
    ];
    const outside = await createDraft(
      api,
      values,
      random.requestName('api-review-outside'),
      baseAnswers(values)
    );

    const inAreaRequests = await Promise.all(
      inArea.map((draft) => submitDraft(api, draft.id, draft.version))
    );
    const outsideRequest = await submitDraft(api, outside.id, outside.version);

    const reviewer = await as('reviewerTech');
    const items = await reviewerQueue(reviewer, { requestType: 'ai-initiative' });
    const requestNos = items.map((item) => item.request.requestNo);

    await test.step('Assert: both requests in the reviewer areas are in the queue', async () => {
      for (const request of inAreaRequests) {
        expect(requestNos, `Request ${request.requestNo}`).toContain(request.requestNo);
      }
    });

    await test.step('Assert: their queue entries are the Security Architecture step', async () => {
      const inAreaNos = new Set(inAreaRequests.map((request) => request.requestNo));
      const entries = items.filter((item) => inAreaNos.has(item.request.requestNo));
      expect(entries).toHaveLength(inAreaRequests.length);
      for (const entry of entries) {
        expect(entry.step.area.key).toBe('security-architecture');
      }
    });

    await test.step('Assert: the request routed outside the reviewer areas is absent', async () => {
      expect(requestNos).not.toContain(outsideRequest.requestNo);
    });

    await test.step('Assert: request detail follows the same area scope', async () => {
      for (const request of inAreaRequests) {
        const detail = await reviewer.get<{ id: string }>(`/api/requests/${request.id}`);
        expect(detail.id).toBe(request.id);
      }

      const denied = await reviewer.raw('GET', `/api/requests/${outsideRequest.id}`);
      expect(denied.status()).toBe(404);
    });
  });

  test('[test] the waiting, assigned and all views follow the reviewer taking a step', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'api-review-queue-views');
    const reviewer = await as('reviewerTech');

    const waiting = await reviewerQueue(reviewer, { requestType: 'ai-initiative' }, 'waiting');
    const entry = waiting.find((item) => item.request.id === submitted.id);
    expect(entry, 'The unassigned step in the reviewer areas').toBeDefined();
    expect(entry?.step.status).toBe('RECEIVED');
    await test.step('Assert: before anyone takes it, the step is Waiting and not Assigned', async () => {
      const assigned = await reviewerQueue(reviewer, { requestType: 'ai-initiative' }, 'assigned');
      expect(waiting.map((item) => item.request.id)).toContain(submitted.id);
      expect(assigned.map((item) => item.request.id)).not.toContain(submitted.id);
    });

    await reviewer.post(`/api/review-steps/${entry!.step.id}/assign-to-me`, {
      data: { version: entry!.step.version },
    });

    await test.step('Assert: after Assign to me the step leaves Waiting and enters Assigned and All', async () => {
      const waitingAfter = await reviewerQueue(
        reviewer,
        { requestType: 'ai-initiative' },
        'waiting'
      );
      const assignedAfter = await reviewerQueue(
        reviewer,
        { requestType: 'ai-initiative' },
        'assigned'
      );
      const all = await reviewerQueue(reviewer, { requestType: 'ai-initiative' }, 'all');
      expect(waitingAfter.map((item) => item.request.id)).not.toContain(submitted.id);
      expect(assignedAfter.map((item) => item.request.id)).toContain(submitted.id);
      expect(all.map((item) => item.request.id)).toContain(submitted.id);
    });
  });
});
