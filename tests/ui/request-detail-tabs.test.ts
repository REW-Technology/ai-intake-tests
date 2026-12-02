import { expect, test } from '@/fixtures/ui.fixture';

import {
  informationRequestFor,
  mockRequestDetail,
  uiRequest,
  type RequestDetail,
  type UiRequest,
} from './my-requests.helpers';

/**
 * Request detail (Spec 4.6): the tabs every user has (Details, Reviews, Information requests, Attachments,
 * History), the Summary report tab only when the request allows it, and the information-request thread.
 * Mocked backend, all three form factors.
 */
const AREA = { key: 'security-architecture', name: 'Security Architecture' };

const detailFor = (request: UiRequest, overrides: Partial<RequestDetail> = {}): RequestDetail => ({
  id: request.id,
  requestNo: request.requestNo!,
  title: request.title,
  requestType: request.requestType,
  businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
  status: request.status,
  priority: 'MEDIUM',
  round: 1,
  submittedAt: request.submittedAt!,
  updatedAt: request.updatedAt,
  version: 2,
  requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
  assignedOwner: request.assignedOwner as RequestDetail['assignedOwner'],
  waitingOn: request.waitingOn,
  availableActions: [],
  reviewActionsBlocked: false,
  canViewScopeReport: false,
  ...overrides,
});

/** The tab names the request offers: the tabs from md up, the Show select's options below. */
const tabNames = async (page: import('@playwright/test').Page): Promise<string[]> => {
  const show = page.getByRole('combobox', { name: 'Show' });
  if (await show.isVisible().catch(() => false)) {
    await show.click();
    const names = await page.getByRole('option').allInnerTexts();
    await page.keyboard.press('Escape');
    return names.map((name) => name.trim().toLowerCase());
  }
  return (await page.getByRole('tab').allInnerTexts()).map((name) => name.trim().toLowerCase());
};

const reviews = (question: string) => ({
  rounds: [
    {
      round: 1,
      releaseNumber: 8,
      stages: [
        {
          number: 10,
          name: 'Stage 10',
          steps: [
            {
              id: 'b0000000-0000-4000-8000-0000000000e1',
              version: 1,
              status: 'ADDITIONAL_INFO_NEEDED',
              blocking: true,
              area: AREA,
              assignee: null,
              availableActions: [],
              actions: [],
              informationRequests: [
                {
                  id: 'f0000000-0000-4000-8000-0000000000e1',
                  question,
                  askedAt: '2026-11-28T11:00:00Z',
                  askedBy: {
                    id: '00000000-0000-4000-8000-000000000002',
                    name: 'Local Reviewer',
                  },
                  attachments: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
});

test.describe('Request detail tabs (UI, mocked)', () => {
  test('[test] a requester sees the tabs and reads the information-request thread', async ({
    app,
    mocks,
    page,
    requestDetail,
  }) => {
    const request = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000031',
      requestNo: 'TSA-1126-00031',
      title: '[test] Detail tabs',
      status: 'INFORMATION_REQUESTED',
      submittedAt: '2026-11-28T09:00:00Z',
      assignedOwner: [{ kind: 'REQUESTER' }],
      waitingOn: [AREA],
    });
    const question = informationRequestFor(request, 'Which systems hold the data?');
    await mockRequestDetail(mocks, detailFor(request), {
      informationRequests: [question],
    });
    await mocks.json('GET', `/api/requests/${request.id}/reviews`, reviews(question.question));

    await app.open(`/requests/${request.id}`);

    await test.step('Assert: the requester has every tab but Summary report', async () => {
      const names = await tabNames(page);
      expect(names).toEqual(
        expect.arrayContaining([
          'details',
          'reviews',
          'information requests',
          'attachments',
          'history',
        ])
      );
      expect(names).not.toContain('summary report');
    });

    await test.step('Assert: Information requests shows the question and waits for the reply', async () => {
      await requestDetail.openTab('Information requests');
      await expect(page.getByText('Question from Security Architecture')).toBeVisible();
      await expect(page.getByText(question.question)).toBeVisible();
      await expect(page.getByText("Waiting for the requester's reply")).toBeVisible();
    });

    await test.step('Assert: Reviews lists the area and Attachments its empty state', async () => {
      await requestDetail.openTab('Reviews');
      await expect(page.getByText('Security Architecture').first()).toBeVisible();
      await requestDetail.openTab('Attachments');
      await expect(page.getByText('No files')).toBeVisible();
    });
  });

  test.describe('a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] a reviewer also has the Summary report tab when the request allows it', async ({
      app,
      mocks,
      page,
    }) => {
      const request = uiRequest({
        id: 'a0000000-0000-4000-8000-000000000032',
        requestNo: 'TSA-1126-00032',
        title: '[test] Reviewer tabs',
        status: 'UNDER_REVIEW',
        submittedAt: '2026-11-28T09:00:00Z',
      });
      await mockRequestDetail(mocks, detailFor(request, { canViewScopeReport: true }), {});
      await mocks.json('GET', `/api/requests/${request.id}/reviews`, reviews('A question?'));
      await mocks.json('GET', '/api/scoring/areas', []);

      await app.open(`/requests/${request.id}`);

      const names = await tabNames(page);
      expect(names).toEqual(expect.arrayContaining(['reviews', 'summary report']));
    });
  });
});
