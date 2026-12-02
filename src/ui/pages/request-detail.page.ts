import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * A submitted request's detail (`/requests/:id`): the header with its Request ID, name and status, the tabs (Details,
 * Reviews, Information requests, Attachments, History), and the read-only content. Reviewers open it from their
 * queue; a requester from My requests or Home.
 */
export class RequestDetailPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get requestIdText(): Locator {
    return this.page.getByText(/^[A-Z]{2,3}-\d{4}-\d{5,}$/).first();
  }

  get title(): Locator {
    return this.page.getByRole('heading', { level: 2 }).first();
  }

  /** A header fact's value, by its label: "Next step", "Assigned owner", "Submitted", "Last updated". */
  fact(label: string): Locator {
    return this.page
      .locator('dt')
      .filter({ hasText: label })
      .locator('xpath=following-sibling::dd[1]');
  }

  tab(name: string | RegExp): Locator {
    return this.page.getByRole('tab', { name });
  }

  /** Opens a tab: a tab from md up, the `Show` select below. */
  async openTab(name: string | RegExp): Promise<void> {
    const tab = this.tab(name);
    const show = this.page.getByRole('combobox', { name: 'Show' });
    await tab.first().or(show).first().waitFor({ state: 'visible' });
    if (await tab.first().isVisible()) {
      await tab.first().click();
      return;
    }
    await show.click();
    await this.page.getByRole('option', { name }).click();
  }

  /** Below md the actions live in a bottom drawer behind the "Actions" button; from md up they are in the aside. */
  get actionsButton(): Locator {
    return this.page.getByRole('button', { name: 'Actions', exact: true });
  }

  async openActions(): Promise<void> {
    if (await this.actionsButton.isVisible().catch(() => false)) await this.actionsButton.click();
  }

  /** Below md the actions drawer hides the page from the accessibility tree until it is closed. */
  async closeActions(): Promise<void> {
    if (!(await this.actionsButton.isVisible().catch(() => false))) {
      await this.page.keyboard.press('Escape');
    }
  }

  /** The history table from md up, its card list below. */
  get historyTable(): Locator {
    return this.page
      .getByRole('grid', { name: 'History' })
      .or(this.page.getByRole('list', { name: 'History' }))
      .first();
  }

  /** A file on the Attachments tab, by its name; its link downloads the file. */
  attachment(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true });
  }

  /** A section or STEP set by its exact title, as the Details tab lists it. */
  answerSection(name: string): Locator {
    return this.page.getByText(name, { exact: true }).first();
  }

  get stepReason(): Locator {
    return this.page.getByText('Why these questions').first();
  }
}
