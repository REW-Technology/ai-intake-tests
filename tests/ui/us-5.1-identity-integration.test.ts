import { expect, test } from '@/fixtures/ui.fixture';
import type { AppShellPage } from '@/ui/pages';

/**
 * US 5.1 — Identity integration (UI, mocked). The account menu shows the identity the portal received from
 * sign-in (name, email, roles and review areas); the environment's own sign-in is used, so there is no portal
 * password anywhere. Switching the signed-in identity reloads the shell with that user's roles.
 */

/** Below md the menu is a drawer behind "Open menu"; from md up it is a permanent rail. */
const showMenu = async (app: AppShellPage, page: import('@playwright/test').Page) => {
  const open = page.getByRole('button', { name: 'Open menu' });
  if (await open.isVisible().catch(() => false)) await open.click();
  await expect(app.mainMenu).toBeVisible();
};

/** Closes the drawer so the account menu is not behind its overlay; the rail has no drawer. */
const hideMenu = async (page: import('@playwright/test').Page) => {
  const drawer = page.getByRole('dialog', { name: 'Main menu' });
  if (await drawer.isVisible().catch(() => false)) {
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  }
};

test.describe('US 5.1 identity integration (UI, mocked)', () => {
  test('[test] AC2/AC3: the account menu shows the signed-in identity and asks for no portal password', async ({
    app,
    userMenu,
    page,
  }) => {
    await app.open();
    await userMenu.open();

    await test.step('Assert: name, email, roles and the local user list are shown', async () => {
      const panel = userMenu.panel;
      await expect(
        panel.getByRole('paragraph').filter({ hasText: 'Local Requester' })
      ).toBeVisible();
      await expect(panel.getByText('local-requester@example.com')).toBeVisible();
      await expect(panel.getByText('Roles: Requestor')).toBeVisible();
      await expect(panel.getByText('Local user', { exact: true })).toBeVisible();
    });

    await test.step('Assert: the portal never asks for a password', async () => {
      await expect(page.locator('input[type="password"]')).toHaveCount(0);
      await expect(page.getByText(/password/i)).toHaveCount(0);
    });

    await test.step('Assert: the profile is read-only and adds no provider attributes', async () => {
      const panel = userMenu.panel;
      await expect(panel.getByRole('textbox')).toHaveCount(0);
      await expect(panel.getByRole('combobox')).toHaveCount(0);
      await expect(panel.getByText(/business unit|job title|edit profile/i)).toHaveCount(0);
    });
  });

  test('[test] AC4: switching the signed-in identity reloads the shell with that user’s roles', async ({
    app,
    userMenu,
    mocks,
    page,
  }) => {
    // A Reviewer who is neither Administrator nor Observer asks for their scoring areas; none here.
    await mocks.json('GET', '/api/scoring/areas', []);
    await app.open();

    await test.step('Act: switch to the Administrator', async () => {
      await userMenu.switchTo('Local Admin');
      await expect(app.heading).toHaveText('Home');
      await userMenu.expectSignedInAs('Local Admin');
      await showMenu(app, page);
      await expect(app.mainMenu.getByRole('link', { name: 'Admin' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Review queue' })).toBeVisible();
      await hideMenu(page);
    });

    await test.step('Act: switch to the Reviewer', async () => {
      await userMenu.switchTo('Local Reviewer');
      await userMenu.expectSignedInAs('Local Reviewer');
      await showMenu(app, page);
      await expect(app.mainMenu.getByRole('link', { name: 'Review queue' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Admin' })).toHaveCount(0);
      await hideMenu(page);
    });

    await test.step('Act: switch to the Observer', async () => {
      await userMenu.switchTo('Local Observer');
      await userMenu.expectSignedInAs('Local Observer');
      await showMenu(app, page);
      await expect(app.mainMenu.getByRole('link', { name: 'All requests' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Dashboards' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Review queue' })).toHaveCount(0);
      await expect(app.mainMenu.getByRole('link', { name: 'Admin' })).toHaveCount(0);
    });
  });

  test('[test] AC5: Sign out asks the server, then leaves for the platform sign-out address', async ({
    app,
    userMenu,
    mocks,
    page,
  }) => {
    await app.open();
    const leave = new URL('/local-sign-out-stub', page.url()).toString();
    let signOuts = 0;
    await mocks.on('POST', '/api/session/sign-out', () => {
      signOuts += 1;
      return { body: { signOutUrl: leave } };
    });

    await userMenu.signOut();

    await expect.poll(() => signOuts).toBe(1);
    await expect(page).toHaveURL(/local-sign-out-stub$/);
  });

  test('[test] AC5: a failed sign-out says so and keeps the user in place', async ({
    app,
    userMenu,
    mocks,
    page,
  }) => {
    await mocks.problem('POST', '/api/session/sign-out', {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      title: 'Unavailable',
    });
    await app.open();

    await userMenu.signOut();

    await expect(userMenu.panel.getByText("Sign-out didn't work. Try again.")).toBeVisible();
    await expect(page).toHaveURL(/\/(#.*)?$/);
  });
});
