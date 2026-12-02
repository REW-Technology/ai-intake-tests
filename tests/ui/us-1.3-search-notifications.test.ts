import { expect, test } from '@/fixtures/ui.fixture';

import { mockRequestDetail, uiRequest } from './my-requests.helpers';

/**
 * PDF 1.3 AC4 (its Request ID appears in every notification about it) and AC5 (the ID is searchable from the top
 * bar: a full ID opens the request, other text lists the matches). The API contract behind both is proven in
 * `tests/api/us-1.3-request-id.test.ts`.
 */
const request = uiRequest({
  id: 'a0000000-0000-4000-8000-000000000013',
  requestNo: 'TSA-1126-00013',
  title: '[test] Searchable request',
  status: 'UNDER_REVIEW',
  submittedAt: '2026-11-28T09:00:00Z',
  updatedAt: '2026-11-28T10:00:00Z',
});

test.describe('US 1.3 Request ID in notifications and search', () => {
  test('[test] AC4: a notification shows the request’s Request ID', async ({
    app,
    mocks,
    notifications,
  }) => {
    await mocks.json('GET', '/api/notifications/unread-count', { count: 1 });
    await mocks.json('GET', '/api/notifications', {
      items: [
        {
          id: 'f0000000-0000-4000-8000-000000000001',
          type: 'INFORMATION_REQUESTED',
          createdAt: '2026-11-28T10:00:00Z',
          linksToRequest: true,
          request: {
            id: request.id,
            requestNo: request.requestNo,
            title: request.title,
          },
          area: { key: 'security-architecture', name: 'Security Architecture' },
        },
      ],
      page: 0,
      size: 20,
      totalItems: 1,
    });

    await app.open('/notifications');
    const item = notifications.item('needs more information');
    await expect(item).toBeVisible();
    await expect(item).toContainText('Security Architecture needs more information');
    await expect(item).toContainText(request.requestNo!);
    await expect(item).toContainText('New');
  });

  test('[test] AC5: typing a full Request ID opens that request', async ({
    app,
    mocks,
    page,
    requestDetail,
  }) => {
    await mockRequestDetail(mocks, {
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
      assignedOwner: [
        { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
      ],
      waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
      availableActions: [],
      reviewActionsBlocked: false,
      canViewScopeReport: false,
    });
    await mocks.json('GET', '/api/notifications', {
      items: [],
      page: 0,
      size: 20,
      totalItems: 0,
    });
    await mocks.on('GET', '/api/search', ({ url }) => ({
      body:
        url.searchParams.get('q')?.toUpperCase() === request.requestNo
          ? { exactMatch: { id: request.id }, items: [] }
          : { items: [] },
    }));

    await app.open('/notifications');
    await app.search(request.requestNo!.toLowerCase());

    await expect(page).toHaveURL(new RegExp(`/requests/${request.id}$`));
    await expect(requestDetail.requestIdText).toHaveText(request.requestNo!);
    await expect(requestDetail.title).toHaveText(request.title);
  });

  test('[test] AC5: searching other text lists the matching requests', async ({ app, mocks, page }) => {
    await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
    await mocks.json('GET', '/api/notifications', {
      items: [],
      page: 0,
      size: 20,
      totalItems: 0,
    });
    await mocks.on('GET', '/api/search', () => ({
      body: {
        items: [
          {
            id: request.id,
            requestNo: request.requestNo,
            title: request.title,
            requestType: request.requestType,
            status: request.status,
            updatedAt: request.updatedAt,
            summaryOnly: false,
          },
        ],
      },
    }));

    await app.open('/notifications');
    await app.search('Searchable');

    await expect(page).toHaveURL(/\/search\?q=Searchable/);
    await expect(page.getByRole('heading', { name: /Results for "Searchable"/ })).toBeVisible();
    const results = page
      .getByRole('grid', { name: 'Search results' })
      .or(page.getByRole('list', { name: 'Search results' }))
      .first();
    await expect(results).toContainText(request.title);
    await expect(results).toContainText(request.requestNo!);
  });
});
