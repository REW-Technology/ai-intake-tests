import type { Locator, Page } from '@playwright/test';

/** Presses Tab until the control (or something inside it) has focus. */
export async function focusByKeyboard(page: Page, target: Locator, maxTabs = 300): Promise<void> {
  const resolved = target.first();
  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press('Tab');
    const focused = await resolved
      .evaluate(
        (element) => element === document.activeElement || element.contains(document.activeElement)
      )
      .catch(() => false);
    if (focused) return;
  }
  throw new Error(`Keyboard focus did not reach the control after ${maxTabs} Tab presses.`);
}

/** Clears focus so the next focusByKeyboard starts again at the top of the page. */
export async function resetKeyboardFocus(page: Page): Promise<void> {
  await page.evaluate(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
  });
}
