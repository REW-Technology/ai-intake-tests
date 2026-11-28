import type { Locator } from '@playwright/test';

import { UserMenuWidget } from '../components/user-menu.widget';
import { BasePage } from './base.page';

/**
 * The signed-in shell: main menu, page heading and the account menu. Every signed-in page sits in it, so
 * waiting for it is the stable "the app is ready" check.
 */
export class AppShellPage extends BasePage {
  readonly userMenu: UserMenuWidget;

  constructor(page: ConstructorParameters<typeof BasePage>[0]) {
    super(page);
    this.userMenu = new UserMenuWidget(page);
  }

  get mainMenu(): Locator {
    return this.page.getByRole('navigation', { name: 'Main menu' });
  }

  get heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  /**
   * Opens the app and waits for the shell, i.e. for `/api/me` and the first page to resolve. The top bar's title
   * is used, not the menu: below `md` the menu lives in a closed drawer, so it is not on the page until opened.
   */
  async open(path = '/'): Promise<void> {
    await this.goto(path);
    await this.heading.waitFor({ state: 'visible' });
  }
}
