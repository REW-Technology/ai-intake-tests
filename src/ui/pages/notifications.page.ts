import type { Locator, Page } from '@playwright/test';

import { BasePage } from './base.page';

/** Notifications (`/notifications`): every notification, newest first, with its text, Request ID and time. */
export class NotificationsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** The top bar's bell; its accessible name carries the unread count ("Notifications, 4 unread"). */
  get bell(): Locator {
    return this.page.getByRole('button', { name: /^Notifications/ });
  }

  /** The bell's panel: a popover from md up, a full-screen dialog below. */
  get panel(): Locator {
    return this.page.getByRole('dialog', { name: 'Notifications' });
  }

  get markAllRead(): Locator {
    return this.panel.getByRole('button', { name: 'Mark all as read' });
  }

  get seeAll(): Locator {
    return this.panel.getByRole('link', { name: 'See all' });
  }

  get unreadOnly(): Locator {
    return this.page.getByRole('switch', { name: 'Unread only' });
  }

  async openBell(): Promise<void> {
    await this.bell.click();
    await this.panel.waitFor({ state: 'visible' });
  }

  get list(): Locator {
    return this.page.getByRole('list', { name: 'Notifications' });
  }

  /** The notification item whose text contains the given text. */
  item(text: string | RegExp): Locator {
    return this.list.getByRole('listitem').filter({ hasText: text }).first();
  }
}
