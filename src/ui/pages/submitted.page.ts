import { expect, type Locator, type Page } from '@playwright/test';

import { BasePage } from './base.page';

/** The Submitted page (`/requests/:id/submitted`): the Request ID, the request name and the status chip. */
export class SubmittedPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get requestIdText(): Locator {
    return this.page.getByText(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
  }

  get statusChip(): Locator {
    return this.page.getByText(/^(Submitted|Under Review)$/).first();
  }

  requestTitle(name: string): Locator {
    return this.page.getByRole('heading', { level: 2, name });
  }

  async requestId(): Promise<string> {
    await expect(this.requestIdText).toBeVisible();
    return (await this.requestIdText.innerText()).trim();
  }
}
