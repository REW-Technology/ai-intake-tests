import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * The review queue (`/review-queue`): the Waiting in my areas, Assigned to me and All in my areas tabs, the
 * filters, and one entry per review step. Entries are table rows from md up and cards (list items) below md.
 */
export class ReviewQueuePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** The three views: Waiting in my areas, Assigned to me and All in my areas. */
  tab(name: string | RegExp): Locator {
    return this.page.getByRole('tab', { name });
  }

  async openTab(name: string | RegExp): Promise<void> {
    await this.tab(name).click();
  }

  /** "Overdue only": only steps past their SLA. */
  get overdueOnly(): Locator {
    return this.page.getByRole('switch', { name: 'Overdue only' });
  }

  get filtersBar(): Locator {
    return this.page.getByTestId('filters-bar');
  }

  /** Below md the filters live in a bottom drawer; from md up they are already on the page. */
  async openFilters(): Promise<void> {
    const button = this.page.getByRole('button', { name: /^Filters( \(\d+\))?$/ });
    if (await button.isVisible().catch(() => false)) await button.click();
  }

  /**
   * The entry for a request, by its title (and Request ID when two runs share a title), whether it renders as
   * a table row or a card.
   */
  entry(title: string, requestId?: string): Locator {
    const row = this.page.getByRole('row').filter({ hasText: title });
    const card = this.page.getByRole('listitem').filter({ hasText: title });
    return (
      requestId
        ? row.filter({ hasText: requestId }).or(card.filter({ hasText: requestId }))
        : row.or(card)
    ).first();
  }

  /**
   * The request's entry, moving through the server-paged queue when needed: the queue is ordered High priority
   * first, then oldest submitted, so an older request may be on a later page.
   */
  async findEntry(title: string, requestId?: string): Promise<Locator> {
    const entry = this.entry(title, requestId);
    for (let pageNumber = 0; pageNumber < 50; pageNumber += 1) {
      const wait = pageNumber === 0 ? 5_000 : 1_000;
      if (
        await entry
          .waitFor({ timeout: wait })
          .then(() => true)
          .catch(() => false)
      ) {
        return entry;
      }
      const next = this.page.getByRole('button', { name: 'Go to next page' });
      if ((await next.count()) === 0 || !(await next.isEnabled())) break;
      await Promise.all([
        this.page.waitForResponse((answer) => answer.url().includes('/api/review-queue?')),
        next.click(),
      ]);
    }
    throw new Error(`"${title}" is not in the review queue.`);
  }

  /** Opens the request from its queue entry: the Request ID link from md up, the card's link below md. */
  async openEntry(title: string, requestId?: string): Promise<void> {
    const entry = await this.findEntry(title, requestId);
    await entry.getByRole('link').first().click();
  }
}
