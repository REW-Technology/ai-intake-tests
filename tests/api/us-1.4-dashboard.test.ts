import type { ApiClient } from '@/api/api-client';
import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import {
  seed as seedType,
  baseAnswers as typeAnswers,
  createDraft as createTypeDraft,
} from './support/request-types';
import {
  emailOutbox,
  eventually,
  me,
  notifications,
  requestInformation,
  resaveDraft,
  submitConfidential,
} from './support/review';

/**
 * US 1.4 — Request Status Dashboard. AC1: all the user's requests, newest update first. AC2: each row has the ID,
 * name, type, status, owner, submission date and last update. AC3: filter by status, type, business unit and date
 * range. AC5: a status change notifies the requester in-portal and by email within five minutes.
 *
 * Source: `requirements/mvp-requirements-2026-11-03.txt`.
 */

interface MyRequest {
  id: string;
  requestNo: string | null;
  title: string;
  requestType: { key: string; name: string };
  status: string;
  submittedAt: string | null;
  updatedAt: string;
  assignedOwner: { kind: string }[];
  waitingOn: { key: string; name: string }[];
}

interface MyRequestsPage {
  items: MyRequest[];
  totalItems: number;
}

interface BusinessUnit {
  id: string;
  code: string;
  name: string;
}

interface BusinessUnitPage {
  items: BusinessUnit[];
}

interface SubmittedRequest {
  id: string;
  requestNo: string;
  status: string;
}

const mine = (api: ApiClient, query = ''): Promise<MyRequestsPage> =>
  api.get<MyRequestsPage>(`/api/requests/mine?size=100${query ? `&${query}` : ''}`);

const ids = (page: MyRequestsPage): string[] => page.items.map((request) => request.id);

const submittedOf = (page: MyRequestsPage, id: string): MyRequest | undefined =>
  page.items.find((request) => request.id === id);

test.describe('US 1.4 AC1/AC2 — The dashboard list', () => {
  test('[test] the user’s requests are newest update first and carry every row field', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const first = await createDraft(api, values, random.requestName('us14-sort-a'), baseAnswers(values));
    const second = await createDraft(api, values, random.requestName('us14-sort-b'), baseAnswers(values));
    await new Promise((resolve) => setTimeout(resolve, 10));
    await resaveDraft(api, first, random.requestName('us14-sort-a-newer'), baseAnswers(values));

    const page = await mine(api);

    await test.step('Assert: the list is sorted by last update, newest first', async () => {
      const updated = page.items.map((request) => Date.parse(request.updatedAt));
      expect(updated).toEqual([...updated].sort((left, right) => right - left));
      expect(ids(page).indexOf(first.id)).toBeLessThan(ids(page).indexOf(second.id));
    });

    await test.step('Assert: every row has the dashboard fields', async () => {
      const saved = submittedOf(page, second.id);
      expect(saved).toBeDefined();
      expect(saved?.title).toBeTruthy();
      expect(saved?.requestType.key).toBe('ai-initiative');
      expect(saved?.requestType.name).toBe('AI Initiative');
      expect(saved?.status).toBe('DRAFT');
      expect(saved?.requestNo).toBeNull();
      expect(saved?.submittedAt).toBeNull();
      expect(saved?.updatedAt).toBeTruthy();
      expect(Array.isArray(saved?.assignedOwner)).toBe(true);
      expect(saved?.assignedOwner.length).toBeGreaterThan(0);
      expect(Array.isArray(saved?.waitingOn)).toBe(true);
    });

    await test.step('Assert: a submitted request carries its ID, submission date and status', async () => {
      const draft = await createDraft(api, values, random.requestName('us14-row'), baseAnswers(values));
      const response = await submit(api, draft.id, draft.version);
      expect(response.status()).toBe(200);
      const submitted = (await response.json()) as SubmittedRequest;

      const saved = submittedOf(await mine(api), submitted.id);
      expect(saved?.requestNo).toBe(submitted.requestNo);
      expect(saved?.submittedAt).toBeTruthy();
      expect(saved?.status).toBe(submitted.status);
      expect(saved?.assignedOwner.length).toBeGreaterThan(0);
    });
  });
});

test.describe('US 1.4 AC3 — Filters by status, type, business unit and date range', () => {
  test('[test] the status and request-type filters narrow the user’s requests', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const draft = await createDraft(api, values, random.requestName('us14-filter-draft'), baseAnswers(values));

    const dataAccess = await seedType(api, 'data-access');
    const otherType = await createTypeDraft(
      api,
      'data-access',
      dataAccess,
      random.requestName('us14-filter-type'),
      typeAnswers('data-access', dataAccess)
    );

    const submittedDraft = await createDraft(
      api,
      values,
      random.requestName('us14-filter-submitted'),
      baseAnswers(values)
    );
    const submitted = (await (
      await submit(api, submittedDraft.id, submittedDraft.version)
    ).json()) as SubmittedRequest;

    await test.step('Assert: Status filters to the matching requests only', async () => {
      const drafts = await mine(api, 'status=DRAFT');
      expect(ids(drafts)).toContain(draft.id);
      expect(ids(drafts)).not.toContain(submitted.id);
    });

    await test.step('Assert: Request type filters to the matching requests only', async () => {
      const dataAccessOnly = await mine(api, 'requestType=data-access');
      expect(ids(dataAccessOnly)).toContain(otherType.id);
      const aiOnly = await mine(api, 'requestType=ai-initiative');
      expect(ids(aiOnly)).toContain(draft.id);
      expect(ids(aiOnly)).not.toContain(otherType.id);
    });
  });

  test('[test] the business-unit and submitted-date filters narrow the user’s requests', async ({
    api,
    random,
  }) => {
    const units = await api.get<BusinessUnitPage>('/api/business-units?size=100');
    const tsa = units.items.find((unit) => unit.code === 'TSA');
    const tsb = units.items.find((unit) => unit.code === 'TSB');
    expect(tsa, 'Test Unit Alpha exists').toBeDefined();
    expect(tsb, 'Test Unit Beta exists').toBeDefined();

    const values = await seed(api);
    const tsbDraft = await createDraft(api, values, random.requestName('us14-bu-tsb'), {
      ...baseAnswers(values),
      business_unit: tsb!.id,
    });
    const submitted = (await (await submit(api, tsbDraft.id, tsbDraft.version)).json()) as SubmittedRequest;

    await test.step('Assert: Business unit keeps only that unit’s requests', async () => {
      const tsbOnly = await mine(api, `businessUnit=${tsb!.id}`);
      expect(ids(tsbOnly)).toContain(submitted.id);
      const tsaOnly = await mine(api, `businessUnit=${tsa!.id}`);
      expect(ids(tsaOnly)).not.toContain(submitted.id);
    });

    await test.step('Assert: the submitted date range includes and excludes by day', async () => {
      const day = 86_400_000;
      const around = await mine(
        api,
        `submittedFrom=${encodeURIComponent(new Date(Date.now() - day).toISOString())}` +
          `&submittedTo=${encodeURIComponent(new Date(Date.now() + day).toISOString())}`
      );
      expect(ids(around)).toContain(submitted.id);

      const future = await mine(
        api,
        `submittedFrom=${encodeURIComponent(new Date(Date.now() + day).toISOString())}`
      );
      expect(ids(future)).not.toContain(submitted.id);
    });
  });
});

test.describe('US 1.4 AC5 — Status changes notify in-portal and by email', () => {
  test('[test] a status change reaches the requester in the portal and queues an email within five minutes', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'us14-notify');
    const requester = await me(api);
    const reviewer = await as('reviewerTech');
    await requestInformation(reviewer, submitted.id, random.sentence());

    const withinFiveMinutes = (at: string): boolean => Date.now() - Date.parse(at) < 5 * 60_000;

    await test.step('Assert: the in-portal notification is there, with the ID', async () => {
      const notice = await eventually(async () =>
        (await notifications(api)).find(
          (item) =>
            item.request.id === submitted.id &&
            (item.type === 'INFORMATION_REQUESTED' || item.type === 'STATUS_CHANGED')
        )
      );
      expect(notice.request.requestNo).toBe(submitted.requestNo);
      expect(withinFiveMinutes(notice.createdAt)).toBe(true);
    });

    await test.step('Assert: an email to the requester is queued for the request', async () => {
      const admin = await as('admin');
      const email = await eventually(async () =>
        (await emailOutbox(admin)).find(
          (entry) => entry.requestNo === submitted.requestNo && entry.toUserId === requester.id
        )
      );
      expect(email.status).toBe('PENDING');
      expect(withinFiveMinutes(email.createdAt)).toBe(true);
    });
  });
});
