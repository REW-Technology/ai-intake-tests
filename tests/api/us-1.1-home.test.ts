import { expect, test } from '@/fixtures/api.fixture';
import type { ApiClient } from '@/api/api-client';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';

/**
 * US 1.1 AC4 and AC5: Home's "Your requests" data belongs to the signed-in user only, and a submitted request
 * carries its current status and the areas the next action waits on. The display of these fields is covered
 * by `tests/ui/us-1.1-home.test.ts`.
 */

interface MyRequest {
  id: string;
  requestNo: string | null;
  title: string;
  status: string;
  waitingOn: { key: string; name: string }[];
}

interface MyRequestsPage {
  items: MyRequest[];
  page: number;
  size: number;
  totalItems: number;
}

interface SubmittedRequest {
  id: string;
  requestNo: string;
}

/** Every active request of the user, across the server's pages. */
const activeRequests = async (api: ApiClient): Promise<MyRequest[]> => {
  const size = 100;
  const items: MyRequest[] = [];
  for (let page = 0; ; page += 1) {
    const response = await api.get<MyRequestsPage>(
      `/api/requests/mine?active=true&page=${page}&size=${size}`
    );
    items.push(...response.items);
    if (response.items.length < size || items.length >= response.totalItems) return items;
  }
};

test.describe('US 1.1 AC4/AC5 — Home data', () => {
  test("[test] Home's active requests contain only the signed-in user's requests", async ({
    api,
    as,
    random,
  }) => {
    const other = await as('requester2');
    const otherSeed = await seed(other);
    const title = random.requestName('api-home-other');
    const draft = await createDraft(other, otherSeed, title, baseAnswers(otherSeed));

    await test.step('Assert: the other user sees their own draft', async () => {
      const mine = await activeRequests(other);
      expect(mine.map((request) => request.id)).toContain(draft.id);
    });

    await test.step("Assert: the draft is absent from this user's active requests", async () => {
      const mine = await activeRequests(api);
      expect(mine.map((request) => request.id)).not.toContain(draft.id);
    });

    await test.step('Assert: the other user cannot open the draft by its address', async () => {
      const denied = await api.raw('GET', `/api/requests/${draft.id}`);
      expect(denied.status()).toBe(404);
    });
  });

  test('[test] a submitted request exposes the current stage and waiting-on areas', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const draft = await createDraft(api, values, random.requestName('api-home-stage'), {
      ...baseAnswers(values),
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'LOW',
      security_impact_justification: 'Encrypted in transit and at rest.',
    });

    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);
    const submitted = (await response.json()) as SubmittedRequest;

    const request = (await activeRequests(api)).find((item) => item.id === submitted.id);
    expect(request, `Request ${submitted.requestNo} is in Your requests`).toBeDefined();
    expect(request?.status).toBe('UNDER_REVIEW');
    expect(request?.waitingOn.map((area) => area.name)).toEqual(
      expect.arrayContaining(['Governance', 'Security Architecture'])
    );
  });
});
