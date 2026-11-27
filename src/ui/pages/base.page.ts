import type { Page } from '@playwright/test';

/**
 * Base for page objects. Page objects expose locators and user actions; a test keeps the assertions. The
 * app is same-origin, so paths are relative to the project's baseURL.
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  get currentPage(): Page {
    return this.page;
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
  }
}
