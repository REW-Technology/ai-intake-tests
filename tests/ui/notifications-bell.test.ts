import { expect, test } from '@/fixtures/ui.fixture';

/**
 * Notifications (PDF 4.10): the top bar's bell with its unread count ("99+" above 99), the panel with "Mark all
 * as read" and "See all", and the page's "Unread only" switch. Mocked backend, all three form factors.
 */
const request = {
  id: 'a0000000-0000-4000-8000-0000000000c1',
  requestNo: 'TSA-1126-00041',
  title: '[test] Notified request',
};

const unread = {
  id: 'c0000000-0000-4000-8000-000000000001',
  type: 'INFORMATION_REQUESTED',
  createdAt: '2026-11-28T10:00:00Z',
  linksToRequest: true,
  request,
  area: { key: 'security-architecture', name: 'Security Architecture' },
};

const read = {
  id: 'c0000000-0000-4000-8000-000000000002',
  type: 'STATUS_CHANGED',
  createdAt: '2026-11-28T09:00:00Z',
  linksToRequest: true,
  request,
  status: 'UNDER_REVIEW',
  readAt: '2026-11-28T09:30:00Z',
};

const pageOf = (items: unknown[]) => ({
  items,
  page: 0,
  size: 20,
  totalItems: items.length,
});

test.describe('Notifications bell and page (UI, mocked)', () => {
  test('[test] the bell carries the unread count and opens the panel', async ({
    app,
    mocks,
    notifications,
    page,
  }) => {
    let count = 1;
    let allRead = false;
    const shown = () => (allRead ? [{ ...unread, readAt: '2026-11-28T11:00:00Z' }] : [unread]);
    await mocks.on('GET', '/api/notifications/unread-count', () => ({ body: { count } }));
    await mocks.on('GET', '/api/notifications', ({ url }) => ({
      body: pageOf(url.searchParams.get('unread') === 'true' ? shown() : [...shown(), read]),
    }));
    await mocks.on('POST', '/api/notifications/read-all', () => {
      count = 0;
      allRead = true;
      return { status: 204 };
    });

    await app.open('/notifications');

    await test.step('Assert: the bell names the unread count', async () => {
      await expect(notifications.bell).toHaveAccessibleName('Notifications, 1 unread');
    });

    await test.step('Act: open the panel', async () => {
      await notifications.openBell();
      await expect(notifications.panel).toBeVisible();
      await expect(notifications.panel).toContainText(
        'Security Architecture needs more information'
      );
      await expect(notifications.panel).toContainText(request.requestNo);
      await expect(notifications.panel.getByText('New')).toBeVisible();
    });

    await test.step('Act: Mark all as read clears the unread mark', async () => {
      await notifications.markAllRead.click();
      await expect(notifications.panel.getByText('New')).toHaveCount(0);
      await expect(notifications.markAllRead).toHaveCount(0);
    });

    await test.step('Assert: See all opens the notifications page', async () => {
      await notifications.seeAll.click();
      await expect(page).toHaveURL(/\/notifications$/);
      await expect(notifications.list).toBeVisible();
    });
  });

  test('[test] the bell caps the count at 99+', async ({ app, mocks, notifications }) => {
    await mocks.json('GET', '/api/notifications/unread-count', { count: 120 });
    await mocks.json('GET', '/api/notifications', pageOf([unread]));

    await app.open('/notifications');

    await expect(notifications.bell).toHaveAccessibleName('Notifications, 99+ unread');
  });

  test('[test] Unread only asks the server for unread notifications', async ({
    app,
    mocks,
    notifications,
  }) => {
    const calls: URL[] = [];
    await mocks.json('GET', '/api/notifications/unread-count', { count: 1 });
    await mocks.on('GET', '/api/notifications', ({ url }) => {
      calls.push(url);
      return {
        body: pageOf(url.searchParams.get('unread') === 'true' ? [unread] : [unread, read]),
      };
    });

    await app.open('/notifications');
    await expect(notifications.item('needs more information')).toBeVisible();
    await expect(notifications.item('is now Under Review')).toBeVisible();

    await notifications.unreadOnly.click();
    await expect(notifications.unreadOnly).toBeChecked();
    await expect.poll(() => calls.at(-1)?.searchParams.get('unread')).toBe('true');
    await expect(notifications.item('is now Under Review')).toHaveCount(0);

    await notifications.unreadOnly.click();
    await expect(notifications.unreadOnly).not.toBeChecked();
    await expect.poll(() => calls.at(-1)?.searchParams.get('unread')).toBe('false');
    await expect(notifications.item('is now Under Review')).toBeVisible();
  });
});
