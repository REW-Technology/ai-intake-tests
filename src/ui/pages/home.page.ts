import type { Locator } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * Home, the portal's entry page (`ai-intake/frontend/src/pages/HomePage`). Its "What do you need?" region lists
 * one card per active request type; each card starts that type's new request inside the portal.
 */
export class HomePage extends BasePage {
  get requestTypes(): Locator {
    return this.page.getByRole('region', { name: 'What do you need?' });
  }

  get requestTypeCards(): Locator {
    return this.requestTypes.getByRole('link');
  }

  requestTypeCard(name: string | RegExp): Locator {
    return this.requestTypes.getByRole('link', { name });
  }

  /** A category heading above its request-type cards. */
  requestTypeGroup(name: string): Locator {
    return this.requestTypes.getByText(name, { exact: true });
  }

  /** "Your requests": the requester's active requests, newest update first, with status and next action. */
  get yourRequests(): Locator {
    return this.page.getByRole('region', { name: 'Your requests' });
  }

  request(title: string): Locator {
    return this.yourRequests.getByRole('listitem').filter({ hasText: title }).first();
  }

  get viewAllRequests(): Locator {
    return this.yourRequests.getByRole('link', { name: 'View all' });
  }

  async requestTypeHref(name: string | RegExp): Promise<string> {
    const href = await this.requestTypeCard(name).getAttribute('href');
    if (!href) throw new Error(`The request-type card "${String(name)}" has no link.`);
    return href;
  }

  /** Every request-type card with its visible name and link target. */
  async requestTypeLinks(): Promise<{ name: string; href: string }[]> {
    return Promise.all(
      (await this.requestTypeCards.all()).map(async (card) => {
        const href = await card.getAttribute('href');
        if (!href) throw new Error('A request-type card has no link.');
        return { name: (await card.innerText()).split('\n')[0]?.trim() ?? '', href };
      })
    );
  }
}
