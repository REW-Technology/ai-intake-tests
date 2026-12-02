import { config } from '@/config';
import { expect, test } from '@/fixtures/e2e.fixture';
import type { AppShellPage } from '@/ui/pages';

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

/**
 * US 5.1 — Identity integration (E2E): the real sign-in gives the portal the user's name, email and roles; the
 * account menu shows them; a reload keeps the same identity; and switching identity (local fake users) changes the
 * role-based menu. The portal asks for no separate password.
 */
test.describe('US 5.1 identity journey', () => {
  test('[test] the signed-in user sees their identity and keeps it across a reload', async ({
    app,
    userMenu,
    page,
  }) => {
    await app.open();
    const name = await userMenu.signedInName();

    await test.step('Assert: the account menu shows the sign-in name, email and roles', async () => {
      await userMenu.open();
      const panel = userMenu.panel;
      await expect(panel.getByRole('paragraph').filter({ hasText: name })).toBeVisible();
      await expect(panel.getByText(/@/).first()).toBeVisible();
      await expect(panel.getByText(/^Roles: /)).toBeVisible();
      await userMenu.close();
    });

    await test.step('Assert: the portal asks for no password of its own', async () => {
      await expect(page.locator('input[type="password"]')).toHaveCount(0);
    });

    await test.step('Act: reload, and the same identity remains', async () => {
      await page.reload();
      await expect(app.heading).toHaveText('Home');
      await userMenu.expectSignedInAs(name);
    });
  });

  test('[test] switching the user changes the identity and the role-based menu', async ({
    app,
    userMenu,
    page,
  }) => {
    test.skip(
      !config.isLocal,
      'Deployed environments sign in through SSO and have no account switcher.'
    );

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
});
