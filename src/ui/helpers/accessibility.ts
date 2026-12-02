import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/**
 * Fails when axe finds a WCAG 2.1 A/AA violation on the page. MUI transitions end first: text caught halfway
 * through a colour fade can fail contrast. Looping animations, such as a spinner, are left alone.
 */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  await expect(page.locator('main')).toBeVisible();
  await page
    .waitForFunction(
      "document.getAnimations().every((animation) => !(animation instanceof CSSTransition) || animation.playState !== 'running')"
    )
    .catch(() => undefined);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations).toEqual([]);
}
