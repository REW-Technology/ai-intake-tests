import { expect, type Locator, type Page } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * Review and submit (`/drafts/:id/review`): the outstanding list ("Finish these before you submit"), the read-only
 * summary with Edit links, the next-steps note, and Submit request.
 */
export class ReviewSubmitPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get outstanding(): Locator {
    return this.page.getByRole('region', { name: 'Finish these before you submit' });
  }

  get outstandingItems(): Locator {
    return this.outstanding.getByRole('listitem');
  }

  get nextNote(): Locator {
    return this.page.getByText("You'll get a Request ID, and the request goes to review.", {
      exact: true,
    });
  }

  get submitButton(): Locator {
    return this.page.getByRole('button', { name: 'Submit request', exact: true });
  }

  /** A summary item: a region from md up, an accordion (heading + details) below md. */
  summarySection(name: string): Locator {
    const region = this.page.getByRole('region', { name, exact: true });
    const accordion = this.page
      .getByRole('heading', { name, level: 2, exact: true })
      .locator(
        'xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " MuiAccordion-root ")][1]'
      );
    return region.or(accordion).first();
  }

  /** Opens a compact summary accordion; a no-op from md up, where the item is already a region. */
  async openSummary(name: string): Promise<void> {
    if ((await this.page.getByRole('region', { name, exact: true }).count()) > 0) return;
    const heading = this.page.getByRole('heading', { name, level: 2, exact: true });
    if ((await heading.count()) === 0) return;
    const button = heading.first().getByRole('button');
    if ((await button.count()) > 0) await button.first().click();
    else await heading.first().click();
  }

  editLink(item: string): Locator {
    return this.page.getByRole('link', { name: `Edit ${item}` });
  }

  async expectSubmitEnabled(): Promise<void> {
    await expect(this.submitButton).toBeEnabled();
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
    await expect(this.page).toHaveURL(/\/requests\/[^/]+\/submitted$/);
  }
}
