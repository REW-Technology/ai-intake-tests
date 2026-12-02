import { expect, test } from '@/fixtures/ui.fixture';

import {
  historyEntry,
  informationRequestFor,
  mockMyRequests,
  mockRequestDetail,
  uiRequest,
  type RequestDetail,
} from './my-requests.helpers';

/**
 * PDF 1.4 AC4: opening a listed request shows it in detail, with its approval history and the actions still
 * outstanding. The list, the header, the History tab and the reply card are the pieces a requester uses.
 */
test.describe('US 1.4 request detail', () => {
  test('[test] AC4: a row opens the request with its history and outstanding action', async ({
    app,
    myRequests,
    mocks,
    page,
    requestDetail,
  }) => {
    const listed = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000014',
      requestNo: 'TSA-1126-00014',
      title: '[test] Request with history',
      status: 'INFORMATION_REQUESTED',
      submittedAt: '2026-11-28T09:00:00Z',
      updatedAt: '2026-11-28T11:00:00Z',
      assignedOwner: [{ kind: 'REQUESTER' }],
      waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
    });
    const question = informationRequestFor(listed, 'Which systems hold the data?');
    const detail: RequestDetail = {
      id: listed.id,
      requestNo: listed.requestNo!,
      title: listed.title,
      requestType: listed.requestType,
      businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
      status: 'INFORMATION_REQUESTED',
      priority: 'MEDIUM',
      round: 1,
      submittedAt: listed.submittedAt!,
      updatedAt: listed.updatedAt,
      version: 2,
      requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
      assignedOwner: [{ kind: 'REQUESTER' }],
      waitingOn: listed.waitingOn,
      availableActions: ['REPLY'],
      reviewActionsBlocked: false,
      canViewScopeReport: false,
    };
    const history = [
      historyEntry('REVIEW_ACTION_RECORDED', {
        at: '2026-11-28T11:00:00Z',
        actor: { id: '00000000-0000-4000-8000-000000000002', name: 'Local Reviewer Tech' },
        byPortal: true,
        reason: 'Which systems hold the data?',
      }),
      historyEntry('REQUEST_STATUS_CHANGED', {
        at: '2026-11-28T10:30:00Z',
        byPortal: true,
      }),
      historyEntry('REQUEST_SUBMITTED', { at: '2026-11-28T09:00:00Z' }),
    ];

    await mockRequestDetail(mocks, detail, { history, informationRequests: [question] });
    await mockMyRequests(mocks, {
      requests: [listed],
      informationRequests: [question],
    });

    await app.open('/my-requests');
    await myRequests.open({ title: listed.title, requestNo: listed.requestNo! });

    await expect(page).toHaveURL(new RegExp(`/requests/${listed.id}$`));
    await expect(requestDetail.requestIdText).toHaveText(listed.requestNo!);
    await expect(requestDetail.title).toHaveText(listed.title);
    await expect(page.getByText('Information Requested').first()).toBeVisible();
    await expect(requestDetail.fact('Next step')).toHaveText("Reply to the reviewer's question");
    await expect(requestDetail.fact('Submitted')).not.toBeEmpty();

    const belowMd = (page.viewportSize()?.width ?? 0) < 900;
    if (belowMd) await requestDetail.openActions();
    const reply = page.getByTestId('reply-card');
    await expect(reply).toBeVisible();
    await expect(reply).toContainText('Which systems hold the data?');
    if (belowMd) await page.keyboard.press('Escape');

    await requestDetail.openTab('History');
    const table = requestDetail.historyTable;
    await expect(table).toBeVisible();
    await expect(table).toContainText('Review action recorded');
    await expect(table).toContainText('Status changed');
    await expect(table).toContainText('Submitted');
    await expect(table).toContainText('Which systems hold the data?');
  });
});
