import { auth } from '@/auth';
import { expect, test } from '@/fixtures/e2e.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';
import { AppShellPage, HomePage, UserMenuWidget } from '@/ui/pages';

/**
 * US 1.1 — Access intake portal. AC1: the portal provides a single, bookmarkable URL as the entry point for
 * all request types. AC3: unauthenticated visitors go to platform SSO. AC7: Home loads within three seconds.
 * Source: `requirements/mvp-requirements-2026-11-03.txt`.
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

  test('[test] requester sees the same Home when opening the portal URL in a new tab', async ({
    app,
    portalUrl,
    context,
  }) => {
    await app.open();
    const signedInName = await app.userMenu.signedInName();

    const second = await context.newPage();
    try {
      const secondApp = new AppShellPage(second);
      const secondHome = new HomePage(second);
      const secondMenu = new UserMenuWidget(second);

      await second.goto(portalUrl.href);

      await test.step('Assert: the new tab shows the same Home and request types', async () => {
        await expect(secondApp.heading).toHaveText('Home');
        await expect(secondHome.requestTypeCards.first()).toBeVisible();
      });

      await test.step('Assert: the same person is signed in', async () => {
        expect(await secondMenu.signedInName()).toBe(signedInName);
      });
    } finally {
      await second.close();
    }
  });

  test('[test] the portal entry URL carries no user- or session-specific parts', async ({
    app,
    portalUrl,
  }) => {
    await test.step('Assert: the configured entry URL is the clean portal URL', async () => {
      expect(portalUrl.search).toBe('');
      expect(portalUrl.hash).toBe('');
      expect(decodeURIComponent(portalUrl.href)).not.toContain('@');
    });

    await app.open();

    await test.step('Assert: opening the entry URL adds no user or session parameters', async () => {
      const opened = new URL(app.currentPage.url());
      expect(opened.origin).toBe(portalUrl.origin);
      expect(opened.pathname).toBe(portalUrl.pathname);
      expect(opened.search).toBe('');
      expect(opened.hash).toBe('');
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

test.describe('US 1.1 AC3 — Authenticated access only', () => {
  test('[test] a visitor without a session is redirected to the SSO sign-in', async ({
    browser,
    portalUrl,
  }) => {
    test.skip(
      auth.mode === 'local-users',
      'Local fake users sign in without SSO; this runs on Dev/UAT.'
    );

    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    try {
      await page.goto(portalUrl.href);

      await test.step('Assert: the portal Home is not shown', async () => {
        await expect(page.getByRole('heading', { level: 1, name: 'Home' })).toHaveCount(0);
      });

      await test.step('Assert: the browser left the portal for a sign-in address', async () => {
        const address = new URL(page.url());
        const sentToSignIn =
          address.origin !== portalUrl.origin ||
          /(login|sign-?in|sso|oauth|authorize|auth)/i.test(`${address.pathname}${address.search}`);
        expect(sentToSignIn, `The browser stayed at ${page.url()}`).toBe(true);
      });
    } finally {
      await context.close();
    }
  });
});

test.describe('US 1.1 AC7 — Portal load time', () => {
  test('[test] Home is usable within three seconds', async ({ app, home }) => {
    await app.open();

    const started = Date.now();
    await app.currentPage.reload({ waitUntil: 'domcontentloaded' });
    await expect(home.requestTypes).toBeVisible();
    const elapsed = Date.now() - started;

    expect(elapsed, `Home took ${elapsed} ms to become usable`).toBeLessThan(3_000);
  });
});

test.describe('US 1.1 WCAG 2.1 AA — Home', () => {
  test('[test] Home has no accessibility violations', async ({ app, home }) => {
    await app.open();
    await expect(home.requestTypes).toBeVisible();
    await expect(home.yourRequests).toBeVisible();

    await expectNoAxeViolations(app.currentPage);
  });
});
