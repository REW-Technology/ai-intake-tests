import { expect, test } from '@/fixtures/ui.fixture';

/**
 * US 1.1 AC2, AC4, AC5 and AC6 on Home: the request types are grouped by category, and "Your requests" shows
 * the requester's active requests with status, last update and next action. The test runs at all three form
 * factors, where the menu is a rail from md up and a drawer below.
 */

const requestTypes = [
  {
    key: 'ai-initiative',
    name: 'AI Initiative',
    category: 'Data & AI',
    description: 'Propose an AI solution.',
  },
  {
    key: 'data-access',
    name: 'Data Access',
    category: 'Data & AI',
    description: 'Ask for access to data.',
  },
  {
    key: 'system-integration',
    name: 'System Integration',
    category: 'Integration',
    description: 'Connect two systems.',
  },
  {
    key: 'technology-procurement',
    name: 'Technology Procurement',
    category: null,
    description: 'Buy technology.',
  },
];

const myRequests = [
  {
    id: 'd0000000-0000-4000-8000-000000000001',
    title: 'Invoice matching assistant',
    requestType: { key: 'ai-initiative', name: 'AI Initiative' },
    status: 'DRAFT',
    updatedAt: '2026-06-15T12:00:00Z',
    assignedOwner: [{ kind: 'REQUESTER' }],
    waitingOn: [],
  },
  {
    id: 'd0000000-0000-4000-8000-000000000002',
    requestNo: 'TSA-1126-00001',
    title: 'Site energy forecast',
    requestType: { key: 'ai-initiative', name: 'AI Initiative' },
    status: 'UNDER_REVIEW',
    submittedAt: '2026-06-14T10:00:00Z',
    updatedAt: '2026-06-14T10:00:00Z',
    assignedOwner: [{ kind: 'AREA' }],
    waitingOn: [
      { key: 'security-architecture', name: 'Security Architecture' },
      { key: 'governance', name: 'Governance' },
    ],
  },
  {
    id: 'd0000000-0000-4000-8000-000000000003',
    requestNo: 'TSA-1126-00002',
    title: 'Badge access triage',
    requestType: { key: 'data-access', name: 'Data Access' },
    status: 'INFORMATION_REQUESTED',
    submittedAt: '2026-06-13T10:00:00Z',
    updatedAt: '2026-06-13T10:00:00Z',
    assignedOwner: [{ kind: 'REQUESTER' }],
    waitingOn: [],
  },
];

const emptyPage = { items: [], page: 0, size: 5, totalItems: 0 };

test.describe('US 1.1 — Home', () => {
  test('[test] request types are grouped by category with their descriptions', async ({
    app,
    home,
    mocks,
  }) => {
    await mocks.json('GET', '/api/request-types', { items: requestTypes });
    await mocks.json('GET', '/api/requests/mine', emptyPage);
    await mocks.json('GET', '/api/information-requests/mine', { items: [] });

    await app.open();
    await expect(home.requestTypes).toBeVisible();

    await test.step('Assert: the configured categories head their groups', async () => {
      await expect(home.requestTypeGroup('Data & AI')).toBeVisible();
      await expect(home.requestTypeGroup('Integration')).toBeVisible();
    });

    await test.step('Assert: every active type is a card with its name and description', async () => {
      for (const type of requestTypes) {
        const card = home.requestTypeCard(new RegExp(`^${type.name}`));
        await expect(card).toBeVisible();
        await expect(card).toContainText(type.name);
        await expect(card).toContainText(type.description);
        await expect(card).toHaveAttribute('href', `/drafts/new?type=${type.key}`);
      }
    });
  });

  test('[test] Your requests shows each active request with status, last update and next action', async ({
    app,
    home,
    mocks,
  }) => {
    let requestsUrl: URL | undefined;
    await mocks.json('GET', '/api/request-types', { items: requestTypes });
    await mocks.on('GET', '/api/requests/mine', ({ url }) => {
      requestsUrl = url;
      return {
        body: { items: myRequests, page: 0, size: 5, totalItems: myRequests.length },
      };
    });
    await mocks.json('GET', '/api/information-requests/mine', {
      items: [
        {
          id: 'f0000000-0000-4000-8000-000000000001',
          question: 'Which systems hold the data?',
          askedAt: '2026-06-14T11:00:00Z',
          area: { key: 'security-architecture', name: 'Security Architecture' },
          request: {
            id: myRequests[2]!.id,
            requestNo: myRequests[2]!.requestNo,
            title: myRequests[2]!.title,
            version: 2,
          },
          pendingAttachments: [],
        },
      ],
    });

    await app.open();
    await expect(home.yourRequests).toBeVisible();

    await test.step('Assert: Home asks for the active requests, five at most', async () => {
      expect(requestsUrl?.searchParams.get('active')).toBe('true');
      expect(requestsUrl?.searchParams.get('size')).toBe('5');
    });

    await test.step('Assert: the draft shows its status, last update and next action', async () => {
      const row = home.request('Invoice matching assistant');
      await expect(row).toContainText('No ID yet');
      await expect(row).toContainText('AI Initiative');
      await expect(row).toContainText('Draft');
      await expect(row).toContainText('Updated ');
      await expect(row).toContainText('Finish and submit');
    });

    await test.step('Assert: the under-review request shows its ID, stage and last update', async () => {
      const row = home.request('Site energy forecast');
      await expect(row).toContainText('TSA-1126-00001');
      await expect(row).toContainText('Under Review');
      await expect(row).toContainText('Waiting on Security Architecture, Governance');
      await expect(row).toContainText('Updated ');
    });

    await test.step('Assert: a request needing input is flagged and says how to act', async () => {
      await expect(home.yourRequests.getByText('1 request needs your input')).toBeVisible();
      const row = home.request('Badge access triage');
      await expect(row).toContainText('Information Requested');
      await expect(row).toContainText("Reply to the reviewer's question");
    });

    await test.step('Assert: View all opens the full list', async () => {
      await expect(home.viewAllRequests).toHaveAttribute('href', '/my-requests');
    });
  });

  test('[test] Home stays usable with the rail or the drawer at every form factor', async ({
    app,
    home,
    mocks,
  }) => {
    await mocks.json('GET', '/api/request-types', { items: requestTypes });
    await mocks.json('GET', '/api/requests/mine', emptyPage);
    await mocks.json('GET', '/api/information-requests/mine', { items: [] });

    await app.open();

    await test.step('Assert: both Home blocks are present', async () => {
      await expect(home.requestTypes).toBeVisible();
      await expect(home.yourRequests).toBeVisible();
    });

    await test.step('Assert: the menu matches the width', async () => {
      const width = app.currentPage.viewportSize()?.width ?? 0;
      if (width < 900) {
        const openMenu = app.currentPage.getByRole('button', { name: 'Open menu' });
        await expect(openMenu).toBeVisible();
        await expect(app.mainMenu).toBeHidden();
        await openMenu.click();
        await expect(app.mainMenu).toBeVisible();
      } else {
        await expect(app.currentPage.getByRole('button', { name: 'Open menu' })).toHaveCount(0);
        await expect(app.mainMenu).toBeVisible();
      }
    });
  });
});
