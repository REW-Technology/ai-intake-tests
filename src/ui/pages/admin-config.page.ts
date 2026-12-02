import type { Locator } from '@playwright/test';

import { BasePage } from './base.page';

/** Admin → Configuration (slice 8a): the live release, the draft and the past releases. */
export class AdminConfigPage extends BasePage {
  async open(path = '/admin/configuration'): Promise<void> {
    await this.goto(path);
    await this.page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
  }

  get liveSummary(): Locator {
    return this.page.getByText(/^Release \d+, published/);
  }

  get draftSummary(): Locator {
    return this.page.getByText(/^Draft release \d+, last changed/);
  }

  get downloadLive(): Locator {
    return this.page.getByRole('button', { name: 'Download live release' });
  }

  get newDraft(): Locator {
    return this.page.getByRole('button', { name: 'New draft' });
  }

  get uploadDraft(): Locator {
    return this.page.getByRole('button', { name: 'Upload release as draft' });
  }

  get openDraft(): Locator {
    return this.page.getByRole('link', { name: 'Open draft' });
  }

  get pastReleases(): Locator {
    return this.page.getByRole('grid', { name: 'Past releases' });
  }

  /** A release row on the table, or its card in the list form below md. */
  pastRelease(name: string | RegExp): Locator {
    return this.pastReleases
      .getByRole('row', { name })
      .or(
        this.page.getByRole('list', { name: 'Past releases' }).getByRole('listitem').filter({
          hasText: name,
        })
      );
  }

  get phoneNotice(): Locator {
    return this.page.getByText('Use a laptop or tablet');
  }
}

/** Admin → Configuration → Draft: Settings, SLA policies, Review areas and Scoring models, with its actions. */
export class AdminDraftPage extends BasePage {
  async open(path = '/admin/configuration/draft'): Promise<void> {
    await this.goto(path);
    await this.page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
  }

  get draftHeading(): Locator {
    return this.page.getByRole('heading', { name: /Draft release \d+/ });
  }

  tab(name: string | RegExp): Locator {
    return this.page.getByRole('tab', { name });
  }

  async openTab(name: string | RegExp): Promise<void> {
    await this.tab(name).click();
  }

  get validateButton(): Locator {
    return this.page.getByRole('button', { name: 'Validate' });
  }

  get dryRunButton(): Locator {
    return this.page.getByRole('button', { name: 'Dry run' });
  }

  get publishButton(): Locator {
    return this.page.getByRole('button', { name: 'Publish' });
  }

  get discardButton(): Locator {
    return this.page.getByRole('button', { name: 'Discard draft' });
  }

  get validationPanel(): Locator {
    return this.page.getByTestId('validation-panel');
  }

  get dryRunPanel(): Locator {
    return this.page.getByTestId('dry-run-panel');
  }

  get phoneNotice(): Locator {
    return this.page.getByText('Use a laptop or tablet');
  }

  dialog(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  grid(name: string): Locator {
    return this.page.getByRole('grid', { name });
  }

  /** An item row on the table, or its card in the list form below md. */
  row(gridName: string, rowName: string | RegExp): Locator {
    return this.grid(gridName)
      .getByRole('row', { name: rowName })
      .or(
        this.page.getByRole('list', { name: gridName }).getByRole('listitem').filter({
          hasText: rowName,
        })
      );
  }

  editButton(gridName: string, rowName: string | RegExp): Locator {
    return this.row(gridName, rowName).getByRole('button', { name: 'Edit' });
  }
}
