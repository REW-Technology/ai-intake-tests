import { expect, type Locator, type Page } from '@playwright/test';

import { BasePage } from './base.page';

/** A file picked in the browser, as Playwright sets it on the hidden input. */
export interface UploadFile {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

/**
 * The request form (`/drafts/new?type=<key>` and `/drafts/:id`). Exposes the stepper, the field controls by their
 * accessible names, and the page actions Save draft / Delete draft / Go to review. Assertions stay in the tests.
 *
 * Field labels come from the live configuration, so callers pass the label as shown. Choice fields:
 * - up to 5 options render as a radio group (`choose`),
 * - multi-selects render as checkboxes (`check`),
 * - money ranges expose `<label>, Minimum` / `<label>, Maximum` number inputs,
 * - dates are MUI section-list groups with Month / Day / Year spinbuttons.
 */
export class RequestFormPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get headerTitle(): Locator {
    return this.page.getByRole('heading', { level: 2 }).first();
  }

  get draftChip(): Locator {
    return this.page.getByText('Draft', { exact: true }).first();
  }

  get saveState(): Locator {
    return this.page.getByText(/^(Last saved |Not saved yet$)/);
  }

  get saveDraftButton(): Locator {
    return this.page.getByRole('button', { name: 'Save draft', exact: true });
  }

  get deleteDraftButton(): Locator {
    return this.page.getByRole('button', { name: 'Delete draft', exact: true });
  }

  get stepper(): Locator {
    return this.page.getByRole('navigation', { name: 'Sections' });
  }

  /** A stepper item by its visible title. MUI renders vertical steps as tabs (a phone's jump menu uses menuitems). */
  stepperItem(name: string | RegExp): Locator {
    return this.stepper.locator('[role="tab"], [role="menuitem"]').filter({ hasText: name });
  }

  /**
   * The item's caption (state and Optional) whether the stepper is vertical or, below md, a jump menu. Null when
   * the item is not shown. Opens the jump menu when the item is not on screen, then closes it again.
   */
  async stepperText(name: string | RegExp): Promise<string | null> {
    const item = this.stepperItem(name);
    if ((await item.count()) > 0 && (await item.first().isVisible())) {
      return item.first().innerText();
    }
    const jump = this.page.getByRole('button', { name: 'Go to section' });
    if ((await jump.count()) === 0) return null;
    await jump.click();
    await item
      .first()
      .waitFor({ state: 'visible', timeout: 3_000 })
      .catch(() => undefined);
    const text = (await item.count()) > 0 ? await item.first().innerText() : null;
    await this.page.keyboard.press('Escape');
    await this.stepper
      .locator('[role="menuitem"]')
      .first()
      .waitFor({ state: 'detached' })
      .catch(() => undefined);
    return text;
  }

  /** All stepper items' visible text, opening and closing the compact jump menu when needed. */
  async stepperTexts(): Promise<string[]> {
    const items = this.stepper.locator('[role="tab"], [role="menuitem"]');
    if (
      await items
        .first()
        .isVisible()
        .catch(() => false)
    )
      return items.allInnerTexts();
    const jump = this.page.getByRole('button', { name: 'Go to section' });
    if ((await jump.count()) === 0) return [];
    await jump.click();
    await items
      .first()
      .waitFor({ state: 'visible', timeout: 3_000 })
      .catch(() => undefined);
    const texts = await items.allInnerTexts();
    await this.page.keyboard.press('Escape');
    await items
      .first()
      .waitFor({ state: 'detached' })
      .catch(() => undefined);
    return texts;
  }

  async openItem(name: string | RegExp): Promise<void> {
    const item = this.stepperItem(name);
    const jump = this.page.getByRole('button', { name: 'Go to section' });

    if (
      (await jump.count()) > 0 ||
      (await item.count()) === 0 ||
      !(await item.first().isVisible())
    ) {
      // Compact stepper: the items live in a jump menu. A save or an evaluation can re-render its items while
      // it is open, detaching the one we are about to click, so reopen and retry rather than click a stale node.
      for (let attempt = 0; attempt < 4; attempt += 1) {
        await this.page.waitForLoadState('networkidle').catch(() => undefined);
        if (
          (await jump.count()) > 0 &&
          !(await item
            .first()
            .isVisible()
            .catch(() => false))
        ) {
          await this.page
            .getByRole('menu')
            .waitFor({ state: 'detached' })
            .catch(() => undefined);
          await jump.click().catch(() => undefined);
        }
        try {
          // A DOM click bypasses the menu's closing/opening animation: the item can be detached and replaced
          // by the evaluation's re-render between Playwright's stability checks.
          await item.first().evaluate((element) => (element as HTMLElement).click());
          await expect(this.page.getByRole('heading', { level: 2 }).first()).toBeVisible();
          return;
        } catch {
          await this.page.keyboard.press('Escape').catch(() => undefined);
        }
      }
    }

    await item.first().click();
    await expect(this.page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  }

  async expectNewForm(typeName: string): Promise<void> {
    await expect(this.headerTitle).toHaveText(typeName);
    await expect(this.draftChip).toBeVisible();
    await expect(this.saveState).toHaveText('Not saved yet');
    await expect(this.saveDraftButton).toBeDisabled();
    await expect(this.deleteDraftButton).toHaveCount(0);
  }

  // --- fields -----------------------------------------------------------------------------------------------

  textbox(label: string | RegExp): Locator {
    return this.page.getByRole('textbox', { name: label });
  }

  async fill(label: string | RegExp, value: string): Promise<void> {
    await this.textbox(label).fill(value);
  }

  async fillNumber(label: string | RegExp, value: number): Promise<void> {
    await this.page.getByRole('spinbutton', { name: label }).fill(String(value));
  }

  radioGroup(label: string | RegExp): Locator {
    return this.page.getByRole('radiogroup', { name: label });
  }

  async choose(label: string | RegExp, option: string): Promise<void> {
    await this.radioGroup(label).getByRole('radio', { name: option, exact: true }).check();
  }

  async isChosen(label: string | RegExp, option: string): Promise<boolean> {
    return this.radioGroup(label).getByRole('radio', { name: option, exact: true }).isChecked();
  }

  checkboxGroup(label: string | RegExp): Locator {
    return this.page.getByRole('group', { name: label });
  }

  async check(label: string | RegExp, option: string): Promise<void> {
    await this.checkboxGroup(label).getByRole('checkbox', { name: option, exact: true }).check();
  }

  async uncheck(label: string | RegExp, option: string): Promise<void> {
    await this.checkboxGroup(label).getByRole('checkbox', { name: option, exact: true }).uncheck();
  }

  /** A min–max money range; the two number inputs are named "<label>, Minimum" and "<label>, Maximum". */
  async fillMoneyRange(label: string, min: number, max: number): Promise<void> {
    await this.page.getByRole('spinbutton', { name: `${label}, Minimum` }).fill(String(min));
    await this.page.getByRole('spinbutton', { name: `${label}, Maximum` }).fill(String(max));
  }

  moneyRangeInput(label: string, part: 'Minimum' | 'Maximum'): Locator {
    return this.page.getByRole('spinbutton', { name: `${label}, ${part}` });
  }

  async markMoneyUnknown(label: string): Promise<void> {
    await this.checkboxGroup(label).getByRole('checkbox', { name: 'Unknown' }).check();
  }

  /** A date group (`DATE`), typed as month, day and year into its section list. */
  async fillDate(label: string | RegExp, month: string, day: string, year: string): Promise<void> {
    await this.fillDateGroup(this.page.getByRole('group', { name: label }), month, day, year);
  }

  /** A date range (`DATE_RANGE`): its outer group, with "Start date" and "End date" groups inside. */
  async fillDateRange(
    label: string,
    start: { month: string; day: string; year: string },
    end: { month: string; day: string; year: string }
  ): Promise<void> {
    const range = this.page.getByRole('group', { name: label, exact: true });
    await this.fillDateGroup(
      range.getByRole('group', { name: 'Start date' }),
      start.month,
      start.day,
      start.year
    );
    await this.fillDateGroup(
      range.getByRole('group', { name: 'End date' }),
      end.month,
      end.day,
      end.year
    );
  }

  private async fillDateGroup(
    group: Locator,
    month: string,
    day: string,
    year: string
  ): Promise<void> {
    await group.getByRole('spinbutton', { name: 'Month' }).click();
    await this.page.keyboard.type(`${month}${day}${year}`);
  }

  /** A lookup (business unit or person): type a query and pick the first option that matches it. */
  async pickFirstOption(label: string | RegExp, query: string): Promise<void> {
    const combo = this.page.getByRole('combobox', { name: label });
    await combo.click();
    await combo.fill(query);
    // The lookup is server-driven and debounced: the list still shows the unfiltered first page right after
    // typing. Wait for an option that matches the query instead of clicking whatever happens to be first.
    const option = this.page.getByRole('option').filter({ hasText: query }).first();
    await expect(option).toBeVisible();
    await option.click();
  }

  // --- attachments ------------------------------------------------------------------------------------------

  get attachmentUpload(): Locator {
    return this.page.getByTestId('attachment-upload');
  }

  /** The hidden file picker behind "Attach a file". */
  get attachmentInput(): Locator {
    return this.page.getByTestId('attachment-upload-input');
  }

  /** The file chips already attached, each with its download link, size and Remove button. */
  get attachedFiles(): Locator {
    return this.attachmentUpload.getByRole('listitem');
  }

  attachmentDownload(fileName: string): Locator {
    return this.page.getByRole('link', { name: `Download ${fileName}`, exact: true });
  }

  attachmentRemove(fileName: string): Locator {
    return this.page.getByRole('button', { name: `Remove ${fileName}`, exact: true });
  }

  async attachFiles(files: UploadFile | UploadFile[]): Promise<void> {
    await this.attachmentInput.setInputFiles(files);
  }

  // --- repeatable group (KPIs) ------------------------------------------------------------------------------

  get kpiGroup(): Locator {
    return this.page.getByRole('group', { name: 'KPIs' });
  }

  async addKpi(): Promise<Locator> {
    await this.kpiGroup.getByRole('button', { name: 'Add KPI' }).click();
    const entry = this.kpiGroup.getByText(/^Entry \d+$/).last();
    await expect(entry).toBeVisible();
    return entry;
  }

  // --- page actions -----------------------------------------------------------------------------------------

  get goToReviewButton(): Locator {
    return this.page.getByRole('button', { name: 'Go to review', exact: true });
  }

  async saveDraft(): Promise<string> {
    await this.saveDraftButton.click();
    await expect(this.page).toHaveURL(/\/drafts\/(?!new)[^/?]+/);
    await expect(this.saveState).toContainText('Last saved');
    const id = new URL(this.currentPage.url()).pathname.split('/').pop();
    if (!id) throw new Error('The draft URL has no id.');
    return id;
  }

  async openReview(): Promise<void> {
    if (!/\/drafts\/(?!new)[^/?]+$/.test(new URL(this.currentPage.url()).pathname)) {
      await this.saveDraft();
    }
    await this.openItem('Review and submit');
    await expect(this.page).toHaveURL(/\/drafts\/[^/]+\/review$/);
  }
}
