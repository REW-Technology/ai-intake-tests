import { expect, test } from '@/fixtures/e2e.fixture';

/**
 * US 1.1 AC1: the portal provides a single, bookmarkable URL as the entry point for all request types.
 * Source: `requirements/mvp-requirements-2026-11-03.txt`. Cases: `test-cases/us-1.1-access-intake-portal.test.md`.
 */
test.describe('US 1.1 AC1 — Single, bookmarkable entry point', () => {
  test('[test] requester opens Home by direct navigation to the portal URL', async ({
    app,
    home,
    portalUrl,
  }) => {
    await app.open();
    const signedInName = await app.userMenu.signedInName();

    await test.step('Assert: Home opens at the exact, clean portal URL', async () => {
      await expect(home.requestTypes).toBeVisible();
      await expect(app.heading).toHaveText('Home');
      await expect(app.currentPage).toHaveURL(portalUrl.href);
    });

    await test.step('Act: reload the page', async () => {
      await app.currentPage.reload();
    });

    await test.step('Assert: the same Home and user remain', async () => {
      await expect(home.requestTypes).toBeVisible();
      await expect(app.heading).toHaveText('Home');
      await expect(app.currentPage).toHaveURL(portalUrl.href);
      expect(await app.userMenu.signedInName()).toBe(signedInName);
    });
  });

  test('[test] requester starts every active request type from Home inside the portal', async ({
    app,
    home,
    portalUrl,
    requestTypes,
  }) => {
    await app.open();
    await expect(home.requestTypeCards.first()).toBeVisible();
    const types = await requestTypes.list();

    await test.step('Assert: Home lists exactly the active request types', async () => {
      const names = (await home.requestTypeLinks()).map((link) => link.name);
      expect(names.sort()).toEqual(types.map((type) => type.name).sort());
    });

    await test.step('Assert: every card points at the portal form', async () => {
      for (const link of await home.requestTypeLinks()) {
        const target = new URL(link.href, portalUrl);
        expect(target.origin).toBe(portalUrl.origin);
        expect(target.pathname).toBe('/drafts/new');
      }
    });

    await test.step('Assert: STEP is not a separate entry', async () => {
      await expect(home.requestTypes.getByRole('link', { name: /^step$/i })).toHaveCount(0);
    });

    for (const type of types) {
      await test.step(`${type.name} starts inside the portal`, async () => {
        await home.requestTypeCard(type.name).click();
        await expect(app.currentPage).toHaveURL(`${portalUrl.origin}/drafts/new?type=${type.key}`);
        await expect(app.currentPage.getByRole('textbox', { name: 'Request name' })).toBeVisible();
      });

      await test.step('Return to Home', async () => {
        await app.open();
        await expect(home.requestTypeCards.first()).toBeVisible();
      });
    }
  });

  test('[test] requester opens a request-type URL inside the same portal', async ({
    app,
    home,
    portalUrl,
    requestTypes,
  }) => {
    await app.open();
    const type = await requestTypes.first();
    const href = await home.requestTypeHref(type.name);

    await test.step('Act: open the request-type URL directly', async () => {
      await app.currentPage.goto(new URL(href, portalUrl).href);
    });

    await test.step('Assert: the form opens in the same portal', async () => {
      await expect(app.currentPage).toHaveURL(`${portalUrl.origin}/drafts/new?type=${type.key}`);
      await expect(app.currentPage.getByRole('textbox', { name: 'Request name' })).toBeVisible();
      await expect(app.userMenu.trigger).toBeVisible();
    });
  });
});
