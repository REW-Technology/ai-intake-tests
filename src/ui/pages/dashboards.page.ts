import { expect, type Locator } from '@playwright/test';

import { BasePage } from './base.page';

/**
 * The dashboards (`/dashboards/intake-volume|approval-aging|request-inventory`): the one "Data as of" line, the tab
 * bar, the filters (a drawer below md) and each tab's charts and tables. Each chart card is a named region; a line or
 * bar chart carries its figures as a screen-reader table, a pie its legend, so the type is testable without the SVG.
 */
export class DashboardsPage extends BasePage {
  tab(name: string | RegExp): Locator {
    return this.page.getByRole('tab', { name });
  }

  get adminsOnlyChip(): Locator {
    return this.page.getByText('Admins only', { exact: true });
  }

  get dataAsOf(): Locator {
    return this.page.getByTestId('data-as-of');
  }

  /** A chart card by its title: a section named by its h2. */
  chart(title: string): Locator {
    return this.page.getByRole('region', { name: title, exact: true });
  }

  /** A line or bar chart's figures as the screen-reader table names them. */
  chartTable(title: string): Locator {
    return this.page.getByRole('table', { name: `${title}, as a table`, exact: true });
  }

  /**
   * A line chart's drawn series path. The drawing is decoration for screen readers, so this is only for the line's
   * shape (its continuity), never for its figures: those come from `chartTable`.
   */
  chartLine(title: string): Locator {
    return this.chart(title).locator('path.MuiLineChart-line');
  }

  /** A pie's legend: the list of slices with their counts and shares. */
  pieLegend(title: string): Locator {
    return this.chart(title).getByRole('list');
  }

  /** A chart card that has nothing to draw shows the shared empty state. */
  emptyChart(title: string): Locator {
    return this.chart(title).getByTestId('empty-state');
  }

  get filtersBar(): Locator {
    return this.page.getByTestId('filters-bar');
  }

  get statusFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Status', exact: true });
  }

  get typeFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Request type', exact: true });
  }

  get unitFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Business unit', exact: true });
  }

  get priorityFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Priority', exact: true });
  }

  get areaFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Review area', exact: true });
  }

  get assigneeFilter(): Locator {
    return this.page.getByRole('combobox', { name: 'Assigned reviewer', exact: true });
  }

  /** The range's start as its MUI segmented picker (Month/Day/Year spinbuttons), for setDate. */
  get fromField(): Locator {
    return this.page.getByTestId('date-range-field-start');
  }

  get toField(): Locator {
    return this.page.getByTestId('date-range-field-end');
  }

  /** Types an ISO day into a DateField: the locale's segment order, one spinbutton at a time. */
  async setDate(field: Locator, day: string): Promise<void> {
    const [year, month, date] = day.split('-');
    await field.getByRole('spinbutton', { name: 'Month' }).fill(month!);
    await field.getByRole('spinbutton', { name: 'Day' }).fill(date!);
    await field.getByRole('spinbutton', { name: 'Year' }).fill(year!);
  }

  /** Picks both ends of the range. */
  async setRange(from: string, to: string): Promise<void> {
    await this.setDate(this.fromField, from);
    await this.setDate(this.toField, to);
  }

  get exportButton(): Locator {
    return this.page.getByRole('button', { name: 'Export', exact: true });
  }

  /** Below md the filters live in a bottom drawer; from md up they are on the page. */
  async openFilters(): Promise<void> {
    if (await this.drawer.isVisible().catch(() => false)) return;
    const button = this.page.getByRole('button', { name: /^Filters( \(\d+\))?$/ });
    if (!(await button.isVisible().catch(() => false))) return;
    await button.click();
    await expect(this.drawer).toBeVisible();
    // The drawer slides up: wait for that transition, or the first click lands on the moving paper.
    await this.drawer
      .evaluate((element) =>
        Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => {})))
      )
      .catch(() => {});
  }

  /** The filters' bottom drawer (below md). */
  get drawer(): Locator {
    return this.page.getByRole('dialog');
  }

  /** Closes the drawer below md, showing the filtered figures. A no-op from md up. */
  async applyFilters(): Promise<void> {
    const apply = this.page.getByRole('button', { name: 'Show results' });
    if (!(await apply.isVisible().catch(() => false))) return;
    await apply.click();
    await expect(this.drawer).toBeHidden();
  }

  /** Picks one option in a single select; the menu closes on the pick. On a phone Escape would close the drawer. */
  async choose(combobox: Locator, option: string | RegExp): Promise<void> {
    await combobox.click();
    await this.page
      .getByRole('option', { name: option, exact: typeof option === 'string' })
      .click();
  }

  /** Picks several options in a multi-select, then closes its menu. */
  async chooseMany(combobox: Locator, options: (string | RegExp)[]): Promise<void> {
    await combobox.click();
    for (const option of options) {
      await this.page
        .getByRole('option', { name: option, exact: typeof option === 'string' })
        .click();
    }
    await this.page.keyboard.press('Escape');
  }

  async clearFilters(): Promise<void> {
    await this.openFilters();
    await this.page.getByRole('button', { name: 'Clear filters' }).click();
    await this.applyFilters();
  }

  /** A table under a tab's figures (the late steps, the inventory) by its accessible name. */
  table(title: string): Locator {
    return this.page.getByRole('grid', { name: title, exact: true });
  }
}
