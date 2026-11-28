import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The top bar's account menu (`frontend/src/features/auth/components/UserMenu.tsx`). On the local profile it
 * also lists the fake users; on deployed environments it shows only the signed-in person, because UAT has no
 * account switcher.
 *
 * The trigger and the local-user items use stable test ids/roles. User names are local development data and
 * are not translated.
 */
export class UserMenuWidget {
  constructor(private readonly page: Page) {}

  get root(): Locator {
    return this.page.getByTestId('user-menu');
  }

  get trigger(): Locator {
    return this.root.getByRole('button', { name: 'Your account' });
  }

  /** The popover, exposed as a dialog by the app. */
  get panel(): Locator {
    return this.page.getByRole('dialog', { name: 'Your account' });
  }

  get localUsersHeading(): Locator {
    return this.panel.getByText('Local user', { exact: true });
  }

  async open(): Promise<void> {
    await this.trigger.click();
    await expect(this.panel).toBeVisible();
  }

  async close(): Promise<void> {
    await this.page.keyboard.press('Escape');
    await expect(this.panel).toBeHidden();
  }

  /** Opens the menu, reads the signed-in name, and closes it. */
  async signedInName(): Promise<string> {
    await this.open();
    const name = (await this.panel.getByRole('paragraph').first().innerText()).trim();
    await this.close();
    return name;
  }

  /**
   * Opens the menu, checks the signed-in name, and closes it. The profile name is a paragraph; the local
   * switcher lists the same name on a menu item, so a plain text locator would match twice.
   */
  async expectSignedInAs(name: string): Promise<void> {
    await this.open();
    await expect(this.panel.getByRole('paragraph').filter({ hasText: name })).toBeVisible();
    await this.close();
  }

  /**
   * Switches fake user through the UI, as a person would. Local only. The app reloads the page on switch;
   * the helper waits for that navigation so the next step sees the new user.
   */
  async switchTo(name: string): Promise<void> {
    await this.open();
    const item = this.panel.getByRole('menuitemradio', { name, exact: true });
    await expect(item).toBeVisible();
    await Promise.all([this.page.waitForEvent('framenavigated'), item.click()]);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async expectSwitchableUsers(names: string[]): Promise<void> {
    await this.open();
    for (const name of names) {
      await expect(this.panel.getByRole('menuitemradio', { name, exact: true })).toBeVisible();
    }
    await this.close();
  }

  async signOut(): Promise<void> {
    await this.open();
    await this.panel.getByRole('button', { name: 'Sign out' }).click();
  }
}
