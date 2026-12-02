import { expect, test } from '@/fixtures/ui.fixture';

import {
  BUSINESS_UNIT_ALPHA,
  BUSINESS_UNIT_BETA,
  informationRequestFor,
  mockMyRequests,
  uiRequest,
} from './my-requests.helpers';

/**
 * PDF 1.4: the requester's dashboard. AC2 (every request with its ID, name, type, status, owner and dates), AC3
 * (filter by status, business unit and submitted date, and by request type), AC6 (what needs the user's input is
 * highlighted). The data contract behind these fields is proven at the API level (`tests/api/us-1.4-dashboard`).
 */
const isMobile = (width: number) => width < 900;

test.describe('US 1.4 my requests dashboard', () => {
  test('[test] AC2: each request shows its ID, name, type, status, owner and dates', async ({
    app,
    myRequests,
    mocks,
    page,
    random,
  }) => {
    const submitted = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000001',
      requestNo: 'TSA-1126-00001',
      title: random.requestName('Dashboard'),
      requestType: { key: 'ai-initiative', name: 'AI Initiative' },
      status: 'UNDER_REVIEW',
      submittedAt: '2026-11-28T09:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
      assignedOwner: [
        { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
      ],
      waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
      businessUnitId: BUSINESS_UNIT_ALPHA.id,
    });
    await mockMyRequests(mocks, { requests: [submitted] });

    await app.open('/my-requests');
    await expect(myRequests.list).toBeVisible();

    if (isMobile(page.viewportSize()?.width ?? 0)) {
      const card = myRequests.request(submitted.title);
      await expect(card).toContainText(submitted.requestNo!);
      await expect(card).toContainText('AI Initiative');
      await expect(card).toContainText('Under Review');
      await expect(card).toContainText(/Last updated .*2026/);
      return;
    }

    for (const header of [
      'Request ID',
      'Request name',
      'Request type',
      'Status',
      'Assigned owner',
      'Submitted',
      'Last updated',
    ]) {
      await expect(page.getByRole('columnheader', { name: header, exact: true })).toBeVisible();
    }

    const row = page.getByRole('row').filter({ hasText: submitted.title });
    const cells = row.getByRole('gridcell');
    await expect(cells).toHaveCount(7);
    await expect(cells.nth(0)).toHaveText(submitted.requestNo!);
    await expect(cells.nth(1)).toHaveText(submitted.title);
    await expect(cells.nth(2)).toHaveText('AI Initiative');
    await expect(cells.nth(3)).toContainText('Under Review');
    await expect(cells.nth(4)).toHaveText('Security Architecture');
    await expect(cells.nth(5)).toContainText('2026');
    await expect(cells.nth(6)).toContainText('2026');
  });

  test('[test] AC3: filter by request type, status and business unit', async ({
    app,
    myRequests,
    mocks,
    page,
    random,
  }) => {
    const initiative = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000001',
      requestNo: 'TSA-1126-00001',
      title: random.requestName('Initiative'),
      status: 'UNDER_REVIEW',
      submittedAt: '2026-11-28T09:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
      businessUnitId: BUSINESS_UNIT_ALPHA.id,
    });
    const draft = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000002',
      title: random.requestName('Draft'),
      status: 'DRAFT',
      updatedAt: '2026-11-27T10:00:00Z',
      businessUnitId: BUSINESS_UNIT_ALPHA.id,
    });
    const access = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000003',
      requestNo: 'TSB-1126-00002',
      title: random.requestName('Access'),
      requestType: { key: 'data-access', name: 'Data Access' },
      status: 'DRAFT',
      submittedAt: '2026-11-26T09:00:00Z',
      updatedAt: '2026-11-26T10:00:00Z',
      businessUnitId: BUSINESS_UNIT_BETA.id,
    });
    const mock = await mockMyRequests(mocks, { requests: [initiative, draft, access] });

    await app.open('/my-requests');
    await expect(myRequests.list).toBeVisible();

    await myRequests.openFilters();
    await expect(myRequests.businessUnitFilter).toBeVisible();
    await expect(myRequests.submittedFrom).toBeVisible();
    await expect(myRequests.submittedTo).toBeVisible();
    await myRequests.applyFilters();

    await myRequests.tab(/Data Access/).click();
    await expect(myRequests.request(access.title)).toBeVisible();
    await expect(myRequests.request(initiative.title)).toHaveCount(0);
    expect(mock.calls.at(-1)?.searchParams.get('requestType')).toBe('data-access');

    await myRequests.tab(/^All/).click();
    await expect(myRequests.request(initiative.title)).toBeVisible();

    await myRequests.openFilters();
    await myRequests.chooseStatus('Draft');
    await myRequests.applyFilters();
    await expect(myRequests.request(draft.title)).toBeVisible();
    await expect(myRequests.request(access.title)).toBeVisible();
    await expect(myRequests.request(initiative.title)).toHaveCount(0);
    expect(mock.calls.at(-1)?.searchParams.getAll('status')).toEqual(['DRAFT']);

    await myRequests.clearFilters();
    await expect(myRequests.request(initiative.title)).toBeVisible();

    await myRequests.openFilters();
    await myRequests.businessUnitFilter.click();
    await myRequests.businessUnitFilter.fill(BUSINESS_UNIT_BETA.name);
    await page.getByRole('option', { name: `${BUSINESS_UNIT_BETA.name} (TSB)` }).click();
    await myRequests.applyFilters();
    await expect(myRequests.request(access.title)).toBeVisible();
    await expect(myRequests.request(initiative.title)).toHaveCount(0);
    expect(mock.calls.at(-1)?.searchParams.get('businessUnit')).toBe(BUSINESS_UNIT_BETA.id);
  });

  test('[test] AC6: requests that need the user’s input are highlighted', async ({
    app,
    myRequests,
    mocks,
    page,
    random,
  }) => {
    const request = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000001',
      requestNo: 'TSA-1126-00001',
      title: random.requestName('Needs input'),
      status: 'INFORMATION_REQUESTED',
      submittedAt: '2026-11-28T09:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
      assignedOwner: [{ kind: 'REQUESTER' }],
    });
    const question = informationRequestFor(request, 'Which systems hold the data?');
    await mocks.json('GET', '/api/request-types', {
      items: [{ key: 'ai-initiative', name: 'AI Initiative', description: null, category: null }],
    });
    await mockMyRequests(mocks, { requests: [request], informationRequests: [question] });

    await app.open('/my-requests');
    const actionNeeded = myRequests.actionNeeded;
    await expect(actionNeeded).toBeVisible();
    await expect(actionNeeded).toContainText('Security Architecture needs more information');
    await expect(actionNeeded).toContainText('Which systems hold the data?');
    await expect(myRequests.request(request.title)).toContainText('Information Requested');

    await app.open('/');
    await expect(page.getByRole('alert')).toContainText('1 request needs your input');
    await expect(page.getByRole('link', { name: 'Respond' })).toBeVisible();
  });
});
