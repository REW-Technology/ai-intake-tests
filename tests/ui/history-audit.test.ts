import { expect, test } from '@/fixtures/ui.fixture';

import {
  historyEntry,
  mockRequestDetail,
  uiRequest,
  type RequestDetail,
} from './my-requests.helpers';

/**
 * The audit trail the user reads: a request's History tab says who did what, and the Admin audit log says the same
 * for configuration changes. The API actors/reasons are covered by the US 3.3 and US 5.2 suites; these tests prove
 * the two screens display them, including on a phone where History is a card list.
 */
const request = uiRequest({
  id: 'a0000000-0000-4000-8000-0000000000e1',
  requestNo: 'TSA-1126-00041',
  title: '[test] audited request',
  status: 'UNDER_REVIEW',
  submittedAt: '2026-11-28T09:00:00Z',
  updatedAt: '2026-11-28T11:00:00Z',
});

const detail: RequestDetail = {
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
  version: 3,
  requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
  assignedOwner: [
    { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
  ],
  waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
  availableActions: [],
  reviewActionsBlocked: false,
  canViewScopeReport: true,
};

test.describe('History and audit display', () => {
  test.describe('a request’s History tab', () => {
    test.use({ persona: 'admin' });

    test('[test] shows who did what, the reason, and “Portal” for a system action', async ({
      app,
      mocks,
      page,
      requestDetail,
      random,
    }) => {
      const reassignReason = random.sentence();
      const delegateReason = random.sentence();
      await mockRequestDetail(mocks, detail, {
        history: [
          historyEntry('REVIEW_STEP_REASSIGNED', {
            at: '2026-11-28T11:00:00Z',
            actor: { id: '00000000-0000-4000-8000-000000000003', name: 'Local Admin' },
            byPortal: false,
            reason: reassignReason,
          }),
          historyEntry('REVIEW_STEP_DELEGATED', {
            at: '2026-11-28T10:30:00Z',
            actor: { id: '00000000-0000-4000-8000-000000000003', name: 'Local Admin' },
            byPortal: false,
            reason: delegateReason,
          }),
          historyEntry('REQUEST_STATUS_CHANGED', {
            at: '2026-11-28T10:00:00Z',
            actor: null,
            byPortal: true,
          }),
        ],
      });
      await mocks.json('GET', `/api/requests/${detail.id}/reviews`, { rounds: [] });

      await app.open(`/requests/${detail.id}`);
      await requestDetail.openTab('History');

      const table = requestDetail.historyTable;
      await expect(table).toBeVisible();
      await expect(table).toContainText('Local Admin');
      await expect(table).toContainText('Review reassigned');
      await expect(table).toContainText(reassignReason);
      await expect(table).toContainText('Review delegated');
      await expect(table).toContainText(delegateReason);
      await expect(table).toContainText('Status changed');
      await expect(table).toContainText('Portal');
      await expect(page.getByText('Review reassigned', { exact: true })).toBeVisible();
    });
  });

  test.describe('the Admin audit log', () => {
    test.use({ persona: 'admin' });

    test('[test] shows the actor, action, entity, Request ID and reason', async ({
      app,
      mocks,
      page,
      random,
    }) => {
      if ((page.viewportSize()?.width ?? 0) < 600) {
        test.skip(true, 'Admin pages ask for a laptop or tablet below the phone breakpoint.');
      }

      const reason = random.sentence();
      await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
      await mocks.json('GET', '/api/admin/audit-log', {
        items: [
          {
            id: 'c0000000-0000-4000-8000-0000000000e1',
            at: '2026-11-28T11:00:00Z',
            action: 'ROLE_MAPPING_CREATED',
            entity: 'role_mapping',
            actor: { id: '00000000-0000-4000-8000-000000000003', name: 'Local Admin' },
            requestId: detail.id,
            requestNo: detail.requestNo,
            reason,
          },
        ],
        page: 0,
        size: 20,
        totalItems: 1,
      });

      await app.open('/admin/audit-log');
      const table = page
        .getByRole('grid', { name: 'Audit log' })
        .or(page.getByRole('list', { name: 'Audit log' }))
        .first();
      await expect(table).toBeVisible();
      await expect(table).toContainText('Local Admin');
      await expect(table).toContainText('Role mapping added');
      await expect(table).toContainText('Role mapping');
      await expect(table).toContainText(detail.requestNo);
      await expect(table).toContainText(reason);
    });
  });
});
