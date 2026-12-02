import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * My requests (`/my-requests`): the requester's drafts and submitted requests. Rows from md up; cards are list
 * items below md. The filters are a row from md up and a bottom drawer below.
 */
export class MyRequestsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** The table from md up, the card list below. */
  get list(): Locator {
    return this.page
      .getByRole('grid', { name: 'My requests' })
      .or(this.page.getByRole('list', { name: 'My requests' }))
      .first();
  }

  /** The request by its title, whether the list renders as a table (row) or as cards (list item). */
  request(title: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ hasText: title })
      .or(this.page.getByRole('listitem').filter({ hasText: title }))
      .first();
  }

  /** A submitted request's Request ID link, which opens its detail. */
  requestIdLink(requestNo: string): Locator {
    return this.list.getByRole('link', { name: requestNo, exact: true });
  }

  get actionNeeded(): Locator {
    return this.page.getByRole('region', { name: 'Action needed' });
  }

  get filtersBar(): Locator {
    return this.page.getByTestId('filters-bar');
  }

  get statusFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Status', exact: true });
  }

  get businessUnitFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Business unit', exact: true });
  }

  get submittedFrom(): Locator {
    return this.page.getByLabel('Submitted from').first();
  }

  get submittedTo(): Locator {
    return this.page.getByLabel('Submitted to').first();
  }

  tab(name: string | RegExp): Locator {
    return this.page.getByRole('tab', { name });
  }

  /** Below md the filters live in a bottom drawer; from md up they are already on the page. */
  async openFilters(): Promise<void> {
    const button = this.page.getByRole('button', { name: /^Filters( \(\d+\))?$/ });
    if (await button.isVisible().catch(() => false)) await button.click();
  }

  /** Closes the drawer below md, showing the filtered results. A no-op from md up. */
  async applyFilters(): Promise<void> {
    const apply = this.page.getByRole('button', { name: 'Show results' });
    if (await apply.isVisible().catch(() => false)) await apply.click();
  }

  async chooseStatus(label: string): Promise<void> {
    await this.statusFilter.click();
    await this.page.getByRole('option', { name: label, exact: true }).click();
    await this.page.keyboard.press('Escape');
  }

  async clearFilters(): Promise<void> {
    await this.openFilters();
    await this.page.getByRole('button', { name: 'Clear filters' }).click();
    await this.applyFilters();
  }

  /** Opens the request from the list: the ID link from md up, the card itself below. */
  async open(request: { title: string; requestNo: string }): Promise<void> {
    const link = this.requestIdLink(request.requestNo);
    if ((await link.count()) > 0) {
      await link.first().click();
      return;
    }
    await this.request(request.title).getByRole('link').first().click();
  }
}
