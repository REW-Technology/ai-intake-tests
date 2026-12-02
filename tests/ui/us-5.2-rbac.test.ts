import { expect, test } from '@/fixtures/ui.fixture';
import type { AppShellPage } from '@/ui/pages';

import { mockRequestDetail, uiRequest, type RequestDetail } from './my-requests.helpers';

interface RoleMapping {
  id: string;
  sourceType: 'ATTRIBUTE' | 'ENTRA_GROUP' | 'USER_EMAIL';
  sourceValue: string;
  role: 'REQUESTOR' | 'REVIEWER' | 'ADMINISTRATOR' | 'OBSERVER';
  reviewAreaKey: string | null;
  reviewAreaName: string | null;
  observerScope: string | null;
  version: number;
  standard: boolean;
  locked: boolean;
}

const ROLE_MAPPINGS_PATH = '/api/admin/role-mappings';

const STANDARD_MAPPING: RoleMapping = {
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
};

const mappingPage = (items: RoleMapping[]) => ({
  items,
  page: 0,
  size: 20,
  totalItems: items.length,
});

/** Below md the menu is a drawer behind "Open menu"; from md up it is a permanent rail. */
const showMenu = async (app: AppShellPage, page: import('@playwright/test').Page) => {
  const open = page.getByRole('button', { name: 'Open menu' });
  if (await open.isVisible().catch(() => false)) await open.click();
  await expect(app.mainMenu).toBeVisible();
};

/** A phone below `sm` shows the admin pages' "use a laptop or tablet" notice instead of the page. */
const isPhone = (page: import('@playwright/test').Page) => (page.viewportSize()?.width ?? 0) < 600;

test.describe('US 5.2 role-based access control (UI, mocked)', () => {
  test.describe('a Requester', () => {
    test.use({ persona: 'requester1' });

    test('[test] AC1/AC4: sees only the Requester menu and gets No access to Admin and the Review queue', async ({
      app,
      page,
    }) => {
      await app.open();
      await showMenu(app, page);
      await expect(app.mainMenu.getByRole('link', { name: 'My requests' })).toBeVisible();
      for (const name of ['Admin', 'Review queue', 'All requests', 'Dashboards']) {
        await expect(app.mainMenu.getByRole('link', { name })).toHaveCount(0);
      }

      for (const path of ['/admin', '/review-queue']) {
        await app.open(path);
        const noAccess = page.getByTestId('no-access-state');
        await expect(noAccess, path).toBeVisible();
        await expect(noAccess).toContainText(/don.t have access to this page/i);
        await expect(noAccess).toContainText('Your roles: Requestor');
      }
    });

    test('[test] AC1/AC4: another user’s request is No access, and no review or administrator action is offered', async ({
      app,
      mocks,
      page,
      random,
    }) => {
      const deniedId = 'a0000000-0000-4000-8000-0000000000d1';
      await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
      await mocks.problem('GET', `/api/requests/${deniedId}`, {
        status: 404,
        code: 'REQUEST_NOT_FOUND',
        title: 'Request not found',
      });

      await test.step('Assert: opening another user’s request by its address shows No access', async () => {
        await app.open(`/requests/${deniedId}`);
        const noAccess = page.getByTestId('no-access-state');
        await expect(noAccess).toBeVisible();
        await expect(noAccess).toContainText(/don.t have access to this page/i);
      });

      const own = uiRequest({
        id: 'a0000000-0000-4000-8000-0000000000d2',
        requestNo: 'TSA-1126-00032',
        title: random.requestName('rbac-own-request'),
        status: 'UNDER_REVIEW',
        submittedAt: '2026-11-28T09:00:00Z',
        updatedAt: '2026-11-28T10:00:00Z',
      });
      const detail: RequestDetail = {
        id: own.id,
        requestNo: own.requestNo!,
        title: own.title,
        requestType: own.requestType,
        businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
        status: own.status,
        priority: 'MEDIUM',
        round: 1,
        submittedAt: own.submittedAt!,
        updatedAt: own.updatedAt,
        version: 2,
        requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
        assignedOwner: [{ kind: 'REQUESTER' }],
        waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
        availableActions: ['WITHDRAW'],
        reviewActionsBlocked: false,
        canViewScopeReport: false,
      };
      await mockRequestDetail(mocks, detail);

      await test.step('Assert: their own request offers Withdraw, never a review or admin action', async () => {
        await app.open(`/requests/${own.id}`);
        if ((page.viewportSize()?.width ?? 0) < 900) {
          await page.getByRole('button', { name: 'Actions', exact: true }).click();
        }
        await expect(page.getByRole('button', { name: 'Withdraw', exact: true })).toBeVisible();
        for (const name of [
          'Add reviewer',
          'Set priority',
          'Recommend',
          'Assign to me',
          'Manage the Security Architecture review',
        ]) {
          await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
        }
      });
    });
  });

  test.describe('a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] AC1/AC4: reaches the Review queue but not Admin, and the server-side route guard says why', async ({
      app,
      mocks,
      page,
    }) => {
      await mocks.json('GET', '/api/scoring/areas', []);
      await mocks.json('GET', '/api/review-queue', {
        items: [],
        page: 0,
        size: 20,
        totalItems: 0,
      });
      await mocks.json('GET', '/api/review-queue/counts', { waiting: 0, assigned: 0, overdue: 0 });
      await mocks.json('GET', '/api/review-areas', { items: [] });

      await app.open();
      await showMenu(app, page);
      await expect(app.mainMenu.getByRole('link', { name: 'Review queue' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Admin' })).toHaveCount(0);

      await app.open('/review-queue');
      await expect(app.heading).toHaveText('Review queue');
      await expect(page.getByTestId('no-access-state')).toHaveCount(0);

      await app.open('/admin');
      const noAccess = page.getByTestId('no-access-state');
      await expect(noAccess).toBeVisible();
      await expect(noAccess).toContainText('Your roles: Requestor, Reviewer');
    });

    test('[test] AC4: a reviewer gets the step actions the server lists, but no administrator actions', async ({
      app,
      mocks,
      page,
      random,
    }) => {
      const id = 'a0000000-0000-4000-8000-0000000000d3';
      const detail: RequestDetail = {
        id,
        requestNo: 'TSA-1126-00033',
        title: random.requestName('rbac-reviewer-actions'),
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
          {
            kind: 'AREA',
            area: { key: 'security-architecture', name: 'Security Architecture' },
          },
        ],
        waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
        availableActions: [],
        reviewActionsBlocked: false,
        canViewScopeReport: true,
      };
      await mockRequestDetail(mocks, detail);
      await mocks.json('GET', `/api/requests/${id}/reviews`, {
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
                    id: 'b0000000-0000-4000-8000-0000000000d3',
                    version: 1,
                    status: 'RECEIVED',
                    blocking: true,
                    area: { key: 'security-architecture', name: 'Security Architecture' },
                    assignee: null,
                    availableActions: ['ASSIGN_TO_ME', 'RECOMMEND'],
                  },
                ],
              },
            ],
          },
        ],
      });

      await app.open(`/requests/${id}`);
      if ((page.viewportSize()?.width ?? 0) < 900) {
        await page.getByRole('button', { name: 'Actions', exact: true }).click();
      }

      await expect(page.getByRole('button', { name: 'Assign to me', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Recommend', exact: true })).toBeVisible();
      for (const name of [
        'Add reviewer',
        'Set priority',
        'Manage the Security Architecture review',
      ]) {
        await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
      }
    });
  });

  test.describe('an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] AC1/AC4: reaches Admin, the Review queue, All requests and Dashboards', async ({
      app,
      page,
    }) => {
      await app.open();
      await showMenu(app, page);
      for (const name of ['Admin', 'Review queue', 'All requests', 'Dashboards', 'My requests']) {
        await expect(app.mainMenu.getByRole('link', { name })).toBeVisible();
      }

      await app.open('/admin');
      await expect(app.heading).toHaveText('Admin');
      await expect(page.getByTestId('no-access-state')).toHaveCount(0);
      if (!isPhone(page)) {
        for (const name of [
          'Configuration',
          'Access',
          'Business units and calendar',
          'Audit log',
          'Email outbox',
        ]) {
          await expect(page.getByRole('link', { name })).toBeVisible();
        }
      }
    });

    test('[test] AC4: Home shows the Needs attention counts and each opens its Show filter', async ({
      app,
      home,
      mocks,
    }) => {
      await mocks.json('GET', '/api/requests/attention-counts', {
        manualAssignment: 2,
        overrideRequested: 3,
        rejected: 4,
        assigneeWithoutRole: 5,
        stepAreaNotInPlan: 6,
        rejectedWithinDays: 30,
      });
      await mocks.json('GET', '/api/admin/job-health', {
        lateJobs: [],
        heldEmails: 0,
        failedScopeReports: { count: 0, requests: [] },
      });
      await mocks.json('GET', '/api/request-types', { items: [] });
      await mocks.json('GET', '/api/requests/mine', {
        items: [],
        page: 0,
        size: 5,
        totalItems: 0,
      });
      await mocks.json('GET', '/api/information-requests/mine', { items: [] });
      await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
      await mocks.json('GET', '/api/review-queue/counts', { waiting: 0, assigned: 0, overdue: 0 });

      await app.open();
      const attention = home.needsAttention;
      await expect(attention).toBeVisible();

      await test.step('Assert: each count links to All requests with its Show filter', async () => {
        const links = [
          [2, 'MANUAL_ASSIGNMENT'],
          [3, 'OVERRIDE_REQUESTED'],
          [4, 'REJECTED_RECENTLY'],
          [5, 'ASSIGNEE_WITHOUT_ROLE'],
          [6, 'STEP_AREA_NOT_IN_PLAN'],
        ] as const;
        for (const [count, attentionFilter] of links) {
          const link = attention.getByRole('link', { name: new RegExp(`^${count}\\b`) });
          await expect(link).toHaveAttribute('href', `/requests?attention=${attentionFilter}`);
        }
      });
    });

    test('[test] AC4: an administrator gets the request and manual step actions', async ({
      app,
      mocks,
      page,
      random,
    }) => {
      const id = 'a0000000-0000-4000-8000-0000000000d4';
      const detail: RequestDetail = {
        id,
        requestNo: 'TSA-1126-00034',
        title: random.requestName('rbac-admin-actions'),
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
          {
            kind: 'AREA',
            area: { key: 'security-architecture', name: 'Security Architecture' },
          },
        ],
        waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
        availableActions: ['ADD_REVIEWERS', 'SET_PRIORITY'],
        reviewActionsBlocked: false,
        canViewScopeReport: true,
      };
      await mockRequestDetail(mocks, detail);
      await mocks.json('GET', `/api/requests/${id}/reviews`, {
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
                    id: 'b0000000-0000-4000-8000-0000000000d4',
                    version: 1,
                    status: 'UNDER_REVIEW',
                    blocking: true,
                    area: { key: 'security-architecture', name: 'Security Architecture' },
                    assignee: {
                      id: '00000000-0000-4000-8000-000000000002',
                      name: 'Local Reviewer',
                    },
                    availableActions: ['REASSIGN', 'DELEGATE', 'ESCALATE'],
                  },
                ],
              },
            ],
          },
        ],
      });

      await app.open(`/requests/${id}`);
      if ((page.viewportSize()?.width ?? 0) < 900) {
        await page.getByRole('button', { name: 'Actions', exact: true }).click();
      }

      await expect(page.getByRole('button', { name: 'Add reviewer', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Set priority', exact: true })).toBeVisible();

      const manage = page.getByRole('button', {
        name: 'Manage the Security Architecture review',
      });
      await expect(manage).toBeVisible();
      await manage.click();
      for (const name of ['Reassign', 'Delegate', 'Escalate']) {
        await expect(page.getByRole('menuitem', { name, exact: true })).toBeVisible();
      }
    });
  });

  test.describe('an Observer', () => {
    test.use({ persona: 'observer' });

    test('[test] AC1/AC4: gets summaries and dashboards, and no Review queue, Admin or Approval aging', async ({
      app,
      page,
    }) => {
      await app.open();
      await showMenu(app, page);
      await expect(app.mainMenu.getByRole('link', { name: 'All requests' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Dashboards' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Review queue' })).toHaveCount(0);
      await expect(app.mainMenu.getByRole('link', { name: 'Admin' })).toHaveCount(0);

      await app.open('/dashboards/approval-aging');
      const noAccess = page.getByTestId('no-access-state');
      await expect(noAccess).toBeVisible();
      await expect(noAccess).toContainText('Your roles: Requestor, Observer');
    });
  });

  test.describe('a user with no role', () => {
    test.use({ persona: 'noRole' });

    test('[test] AC1/AC4: sees No access to the portal, without the menu, and can sign out', async ({
      app,
      page,
      userMenu,
    }) => {
      await app.open();

      await expect(page.getByTestId('no-portal-access')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/don.t have access/i);
      await expect(app.mainMenu).toHaveCount(0);
      await expect(userMenu.root).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
      await expect(page.locator('input[type="password"]')).toHaveCount(0);
    });
  });

  test.describe('an Administrator configuring roles', () => {
    test.use({ persona: 'admin' });

    test('[test] AC2: adds a mapping with a reason, sees a locked standard mapping, and shows server field errors', async ({
      app,
      mocks,
      page,
      random,
    }) => {
      const sourceValue = `aiintake:reviewer:${random.word()}-${random.int(1000, 9999)}`;
      const reason = random.sentence();
      let posted: Record<string, unknown> | undefined;

      await mocks.json('GET', ROLE_MAPPINGS_PATH, mappingPage([STANDARD_MAPPING]));
      await mocks.json('GET', '/api/admin/escalation-users', {
        items: [
          { areaKey: 'legal', areaName: 'Legal', user: null, updatedAt: null, updatedBy: null },
        ],
      });
      await mocks.on('POST', ROLE_MAPPINGS_PATH, ({ request }) => {
        posted = request.postDataJSON() as Record<string, unknown>;
        return {
          status: 201,
          body: {
            id: '20000000-0000-4000-8000-000000000002',
            sourceType: 'ATTRIBUTE',
            sourceValue,
            role: 'REVIEWER',
            reviewAreaKey: 'legal',
            reviewAreaName: 'Legal',
            observerScope: null,
            version: 0,
            standard: false,
            locked: false,
          },
        };
      });

      await app.open('/admin/access');
      await expect(app.heading).toHaveText('Access');

      if (isPhone(page)) {
        await expect(page.getByText('Use a laptop or tablet')).toBeVisible();
        return;
      }

      await test.step('Assert: a standard mapping is marked Standard and offers no actions', async () => {
        await expect(page.getByText('aiintake:administrator:all', { exact: true })).toBeVisible();
        await expect(page.getByText('Standard', { exact: true })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Actions for this mapping' })).toHaveCount(0);
      });

      await test.step('Act: add a reviewer mapping with a reason', async () => {
        await page.getByRole('button', { name: 'Add mapping' }).click();
        const dialog = page.getByTestId('mapping-dialog');
        await expect(dialog).toBeVisible();
        await dialog.getByRole('textbox', { name: 'Value' }).fill(sourceValue);
        await dialog.getByRole('combobox', { name: 'Review area' }).click();
        await page.getByRole('option', { name: 'Legal', exact: true }).click();
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(reason);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();

        await expect(page.getByText('Mapping added')).toBeVisible();
        expect(posted).toMatchObject({
          sourceType: 'ATTRIBUTE',
          sourceValue,
          role: 'REVIEWER',
          reviewAreaKey: 'legal',
          reason,
        });
      });

      await test.step('Assert: the server’s field error shows on the mapping field', async () => {
        await mocks.on('POST', ROLE_MAPPINGS_PATH, () => ({
          status: 422,
          contentType: 'application/problem+json',
          body: {
            status: 422,
            code: 'ROLE_MAPPING_INVALID',
            fieldErrors: { reviewAreaKey: 'AREA_UNKNOWN' },
          },
        }));

        await page.getByRole('button', { name: 'Add mapping' }).click();
        const dialog = page.getByTestId('mapping-dialog');
        await dialog.getByRole('textbox', { name: 'Value' }).fill(`${sourceValue}-again`);
        await dialog.getByRole('combobox', { name: 'Review area' }).click();
        await page.getByRole('option', { name: 'Legal', exact: true }).click();
        await dialog.getByRole('textbox', { name: 'Reason' }).fill(random.sentence());
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();

        await expect(dialog).toBeVisible();
        await expect(dialog.getByText('Pick a review area')).toBeVisible();
      });
    });
  });
});
