import { expect, test } from '@/fixtures/ui.fixture';

import { informationRequestFor, mockMyRequests, uiRequest } from './my-requests.helpers';

/**
 * PDF 1.4 AC6 / Spec 4.5: a question waiting for the requester is answered in place on My requests, and its card
 * leaves once the reply is sent. Mocked backend, all three form factors.
 */
test.describe('My requests answer in place (UI, mocked)', () => {
  test('[test] a waiting question is answered in place and its card leaves', async ({
    app,
    mocks,
    myRequests,
    page,
  }) => {
    const request = uiRequest({
      id: 'a0000000-0000-4000-8000-000000000021',
      requestNo: 'TSA-1126-00021',
      title: '[test] Reply in place',
      status: 'INFORMATION_REQUESTED',
      submittedAt: '2026-11-28T09:00:00Z',
      assignedOwner: [{ kind: 'REQUESTER' }],
      waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
    });
    const question = informationRequestFor(request, 'Which systems hold the data?');
    let replied = false;
    await mockMyRequests(mocks, { requests: [request], informationRequests: [question] });
    await mocks.on('GET', '/api/information-requests/mine', () => ({
      body: { items: replied ? [] : [question] },
    }));
    await mocks.on('POST', '/api/information-requests/:id/reply', () => {
      replied = true;
      return { body: {} };
    });

    await app.open('/my-requests');

    await test.step('Assert: the question shows under Action needed', async () => {
      await expect(myRequests.actionNeeded).toBeVisible();
      await expect(myRequests.actionNeeded).toContainText(
        'Security Architecture needs more information'
      );
      await expect(myRequests.actionNeeded).toContainText('Which systems hold the data?');
      await expect(myRequests.request(request.title)).toContainText('Information Requested');
    });

    await test.step('Act: answer in place and send', async () => {
      const card = page.getByTestId('reply-card');
      await card.getByRole('textbox', { name: 'Your reply' }).fill('The billing system.');
      await card.getByRole('button', { name: 'Send reply' }).click();
      await expect(page.getByText('Reply sent')).toBeVisible();
    });

    await test.step('Assert: the answered card leaves', async () => {
      await expect(page.getByTestId('reply-card')).toHaveCount(0);
      await expect(myRequests.actionNeeded).toHaveCount(0);
    });
  });
});
