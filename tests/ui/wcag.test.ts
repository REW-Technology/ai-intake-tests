import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import { mockAiInitiativeForm } from './ai-initiative.helpers';
import {
  historyEntry,
  mockMyRequests,
  mockRequestDetail,
  uiRequest,
  type RequestDetail,
} from './my-requests.helpers';

/**
 * NFR — WCAG 2.1 AA. axe scans the main signed-in screens beyond the ones already covered (Home in the e2e suite and
 * the dashboards/scope report in the Epic 6 suites): the request form, My requests, a request's detail, the
 * notifications list, the review queue and an Administrator screen. The mocked backend keeps each scan fast and
 * deterministic; the markup is the app's.
 */

const DETAIL: RequestDetail = {
  id: 'a0000000-0000-4000-8000-0000000000cc',
  requestNo: 'TSA-1126-00014',
  title: '[test] accessible request',
  requestType: { key: 'ai-initiative', name: 'AI Initiative' },
  businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
  status: 'UNDER_REVIEW',
  priority: 'MEDIUM',
  round: 1,
  submittedAt: '2026-11-28T09:00:00Z',
  updatedAt: '2026-11-28T10:00:00Z',
  version: 2,
  requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
  assignedOwner: [
    { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
  ],
  waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
  availableActions: [],
  reviewActionsBlocked: false,
  canViewScopeReport: false,
};

test.describe('NFR WCAG 2.1 AA — main signed-in screens', () => {
  test.describe('a Requester', () => {
    test.use({ persona: 'requester1' });

    test('[test] the request form has no accessibility violations', async ({ app, mocks }) => {
      await mockAiInitiativeForm(mocks);
      await app.open('/drafts/new?type=ai-initiative');
      await expectNoAxeViolations(app.currentPage);
    });

    test('[test] My requests has no accessibility violations', async ({ app, mocks, random }) => {
      const request = uiRequest({
        id: 'a0000000-0000-4000-8000-0000000000c1',
        requestNo: 'TSA-1126-00021',
        title: random.requestName('wcag-my-requests'),
        status: 'UNDER_REVIEW',
        submittedAt: '2026-11-28T09:00:00Z',
        updatedAt: '2026-11-28T10:00:00Z',
      });
      await mockMyRequests(mocks, { requests: [request] });
      await app.open('/my-requests');
      await expectNoAxeViolations(app.currentPage);
    });

    test('[test] a request detail has no accessibility violations', async ({ app, mocks }) => {
      await mockRequestDetail(mocks, DETAIL, {
        history: [historyEntry('REQUEST_SUBMITTED', { at: '2026-11-28T09:00:00Z' })],
      });
      await app.open(`/requests/${DETAIL.id}`);
      await expectNoAxeViolations(app.currentPage);
    });

    test('[test] the notifications list has no accessibility violations', async ({
      app,
      mocks,
    }) => {
      await mocks.json('GET', '/api/notifications/unread-count', { count: 1 });
      await mocks.json('GET', '/api/notifications', {
        items: [
          {
            id: 'f0000000-0000-4000-8000-000000000001',
            type: 'INFORMATION_REQUESTED',
            createdAt: '2026-11-28T10:00:00Z',
            linksToRequest: true,
            request: { id: DETAIL.id, requestNo: DETAIL.requestNo, title: DETAIL.title },
            area: { key: 'security-architecture', name: 'Security Architecture' },
          },
        ],
        page: 0,
        size: 20,
        totalItems: 1,
      });
      await app.open('/notifications');
      await expectNoAxeViolations(app.currentPage);
    });
  });

  test.describe('a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] the review queue has no accessibility violations', async ({ app, mocks }) => {
      await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
      await mocks.json('GET', '/api/scoring/areas', []);
      await mocks.json('GET', '/api/review-queue', {
        items: [],
        page: 0,
        size: 20,
        totalItems: 0,
      });
      await mocks.json('GET', '/api/review-queue/counts', { waiting: 0, assigned: 0, overdue: 0 });
      await mocks.json('GET', '/api/review-areas', { items: [] });

      await app.open('/review-queue');
      await expectNoAxeViolations(app.currentPage);
    });
  });

  test.describe('an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] the Access screen has no accessibility violations', async ({ app, mocks }) => {
      await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
      await mocks.json('GET', '/api/admin/role-mappings', {
        items: [
          {
            id: '10000000-0000-4000-8000-000000000001',
            sourceType: 'ATTRIBUTE',
            sourceValue: 'aiintake:administrator:all',
            role: 'ADMINISTRATOR',
            reviewAreaKey: null,
            reviewAreaName: null,
            observerScope: null,
            version: 0,
            standard: true,
            locked: true,
          },
        ],
        page: 0,
        size: 20,
        totalItems: 1,
      });
      await mocks.json('GET', '/api/admin/escalation-users', {
        items: [
          { areaKey: 'legal', areaName: 'Legal', user: null, updatedAt: null, updatedBy: null },
        ],
      });

      await app.open('/admin/access');
      await expect(app.heading).toHaveText('Access');
      await expectNoAxeViolations(app.currentPage);
    });
  });
});
