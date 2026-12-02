import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/** Notifications (`/notifications`): every notification, newest first, with its text, Request ID and time. */
export class NotificationsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get list(): Locator {
    return this.page.getByRole('list', { name: 'Notifications' });
  }

  /** The notification item whose text contains the given text. */
  item(text: string | RegExp): Locator {
    return this.list.getByRole('listitem').filter({ hasText: text }).first();
  }
}
