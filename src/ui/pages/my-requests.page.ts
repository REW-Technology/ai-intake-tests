import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * My requests (`/my-requests`): the requester's drafts and submitted requests. Rows from md up; cards are list
 * items below md.
 */
export class MyRequestsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** The request by its title, whether the list renders as a table (row) or as cards (list item). */
  request(title: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ hasText: title })
      .or(this.page.getByRole('listitem').filter({ hasText: title }))
      .first();
  }
}
