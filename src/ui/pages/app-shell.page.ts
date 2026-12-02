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

  /** The top bar's search: a field from md up, an icon that opens the field below md. */
  get searchInput(): Locator {
    return this.page.getByRole('searchbox', { name: 'Search requests' });
  }

  /** Types into the search and presses Enter: a full Request ID opens the request, other text the results. */
  async search(text: string): Promise<void> {
    const open = this.page.getByRole('button', { name: 'Search', exact: true });
    if (await open.isVisible().catch(() => false)) await open.click();
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  /**
   * Opens the app and waits for the shell, i.e. for `/api/me` and the first page to resolve. The top bar's title
   * is used, not the menu: below `md` the menu lives in a closed drawer, so it is not on the page until opened.
   */
  async open(path = '/'): Promise<void> {
    await this.goto(path);
    await this.heading.waitFor({ state: 'visible' });
  }

  /** Shows the main menu: below `md` it is a closed drawer until the top bar's menu button opens it. */
  async openMenu(): Promise<void> {
    if (await this.mainMenu.isVisible().catch(() => false)) return;
    const button = this.page.getByRole('button', { name: 'Open menu' });
    if (await button.isVisible().catch(() => false)) await button.click();
    await this.mainMenu.waitFor({ state: 'visible' });
  }
}
