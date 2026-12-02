import { expect, test } from '@/fixtures/ui.fixture';

/**
 * Spec 4.15: a session that ended while a page was open. The first 401 reloads the page; when the 401 continues
 * after that reload, the app stops and shows "Your session has ended" without the menu, with "Sign in again".
 * Mocked backend, all three form factors.
 */
test.describe('Session ended while the page is open (UI, mocked)', () => {
  test('[test] a continued 401 shows Your session has ended without the menu', async ({
    app,
    mocks,
    page,
  }) => {
    const unauthorized = { status: 401, code: 'UNAUTHENTICATED', title: 'Unauthorized' };
    await mocks.problem('GET', '/api/me', unauthorized);
    await mocks.problem('GET', '/api/requests/mine', unauthorized);
    await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });

    await app.goto('/my-requests');

    await expect(
      page.getByRole('heading', { level: 1, name: 'Your session has ended' })
    ).toBeVisible();
    await expect(page.getByText('Sign in again to continue.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in again' })).toBeVisible();
    await expect(app.mainMenu).toHaveCount(0);
  });
});
