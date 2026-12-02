import { request as playwrightRequest } from '@playwright/test';

import { ApiClient } from '@/api/api-client';
import { LOCAL_USER_COOKIE, LOCAL_USER_STORAGE_KEY } from '@/auth';
import { config } from '@/config';
import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { AppShellPage, MyRequestsPage } from '@/ui/pages';

const EFFECT_USER = 'local-e2e-observer';
const EFFECT_EMAIL = 'local-e2e-observer@example.com';

interface RoleMapping {
  id: string;
  sourceValue: string;
  version: number;
  standard: boolean;
}

interface RoleMappingPage {
  items: RoleMapping[];
}

/** Below md the menu is a drawer behind "Open menu"; from md up it is a permanent rail. */
const showMenu = async (app: AppShellPage, page: import('@playwright/test').Page) => {
  const open = page.getByRole('button', { name: 'Open menu' });
  if (await open.isVisible().catch(() => false)) await open.click();
  await expect(app.mainMenu).toBeVisible();
};

const isPhone = (page: import('@playwright/test').Page) => (page.viewportSize()?.width ?? 0) < 600;

/** Removes every owned mapping through the API, so a failed run cannot leave the test user with a role. */
const cleanMappings = async (client: ApiClient) => {
  const listed = await client.get<RoleMappingPage>('/api/admin/role-mappings?size=100&page=0');
  for (const mapping of listed.items) {
    if (!mapping.standard && mapping.sourceValue === EFFECT_EMAIL) {
      await client.raw('POST', `/api/admin/role-mappings/${mapping.id}/remove`, {
        data: { version: mapping.version, reason: 'e2e cleanup' },
      });
    }
  }
};

const mappingEntry = (page: import('@playwright/test').Page, email: string) =>
  page
    .getByRole('row')
    .filter({ hasText: email })
    .or(page.getByRole('listitem').filter({ hasText: email }))
    .first();

const addMappingViaUi = async (
  page: import('@playwright/test').Page,
  email: string,
  reason: string
) => {
  await page.getByRole('button', { name: 'Add mapping' }).click();
  const dialog = page.getByTestId('mapping-dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('combobox', { name: 'Source' }).click();
  await page.getByRole('option', { name: 'User email' }).click();
  await dialog.getByRole('textbox', { name: 'Value' }).fill(email);
  await dialog.getByRole('combobox', { name: 'Review area' }).click();
  await page.getByRole('option', { name: 'Legal', exact: true }).click();
  await dialog.getByRole('textbox', { name: 'Reason' }).fill(reason);
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Mapping added')).toBeVisible();
  await expect(mappingEntry(page, email)).toBeVisible();
};

const removeMappingViaUi = async (
  page: import('@playwright/test').Page,
  email: string,
  reason: string
) => {
  const entry = mappingEntry(page, email);
  await expect(entry).toBeVisible();
  await entry.getByRole('button', { name: 'Actions for this mapping' }).click();
  await page.getByRole('menuitem', { name: 'Remove' }).click();
  const dialog = page.getByTestId('remove-mapping-dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Reason' }).fill(reason);
  await dialog.getByRole('button', { name: 'Remove mapping' }).click();
  await expect(page.getByText('Mapping removed')).toBeVisible();
};

/**
 * US 5.2 — Role-based access control (E2E, real app and backend): each role reaches only its pages and the route
 * guard says why; an Observer opens a request only as its Request Summary; and an Administrator grants and revokes
 * a role through the Access screen, which applies to that person's next page load (AC1, AC2, AC3, AC4, AC5).
 */
test.describe('US 5.2 RBAC journey', () => {
  test('[test] each role reaches only the pages its role allows', async ({ app, page, openAs }) => {
    await test.step('Requester: No access to Admin and Approval aging', async () => {
      await app.open('/admin');
      const noAccess = page.getByTestId('no-access-state');
      await expect(noAccess).toBeVisible();
      await expect(noAccess).toContainText('Your roles: Requestor');

      await app.open('/dashboards/approval-aging');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });

    const admin = await openAs('admin');
    try {
      await test.step('Administrator: Admin, Access and the audit log open', async () => {
        await admin.app.open('/admin');
        await expect(admin.app.heading).toHaveText('Admin');
        await expect(admin.page.getByTestId('no-access-state')).toHaveCount(0);
        await showMenu(admin.app, admin.page);
        await expect(admin.app.mainMenu.getByRole('link', { name: 'Admin' })).toBeVisible();

        if (!isPhone(admin.page)) {
          await admin.app.open('/admin/access');
          await expect(admin.app.heading).toHaveText('Access');
          await expect(admin.page.getByRole('tab', { name: 'Role mappings' })).toBeVisible();

          await admin.app.open('/admin/audit-log');
          await expect(admin.app.heading).toHaveText('Audit log');
          await expect(admin.page.getByTestId('no-access-state')).toHaveCount(0);
        }
      });
    } finally {
      await admin.close();
    }

    const reviewer = await openAs('reviewerTech');
    try {
      await test.step('Reviewer: the Review queue opens and Admin is refused', async () => {
        await reviewer.app.open('/review-queue');
        await expect(reviewer.app.heading).toHaveText('Review queue');
        await expect(reviewer.page.getByTestId('no-access-state')).toHaveCount(0);

        await reviewer.app.open('/admin');
        const noAccess = reviewer.page.getByTestId('no-access-state');
        await expect(noAccess).toBeVisible();
        await expect(noAccess).toContainText(/Reviewer/);
      });
    } finally {
      await reviewer.close();
    }

    const observer = await openAs('observer');
    try {
      await test.step('Observer: summaries open, Admin and Approval aging are refused', async () => {
        await observer.app.open('/requests');
        await expect(observer.app.heading).toHaveText('All requests');
        await expect(observer.page.getByTestId('no-access-state')).toHaveCount(0);

        await observer.app.open('/admin/audit-log');
        await expect(observer.page.getByTestId('no-access-state')).toBeVisible();

        await observer.app.open('/dashboards/approval-aging');
        await expect(observer.page.getByTestId('no-access-state')).toBeVisible();
      });
    } finally {
      await observer.close();
    }
  });

  test('[test] an Observer opens a submitted request only as its Request Summary', async ({
    app,
    home,
    form,
    review,
    random,
    openAs,
  }) => {
    test.skip(
      !config.isLocal,
      'The local Observer has enterprise scope; deployed scopes vary per person.'
    );

    await app.open();
    await home.requestTypeCard('AI Initiative').click();
    await expect(form.headerTitle).toHaveText('AI Initiative');
    await fillRequiredAiInitiative(form, uniqueRequestName('rbac-observer-summary', random), {
      random,
    });
    await form.openReview();
    await review.submit();
    const requestId = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestId) throw new Error(`No request id in ${app.currentPage.url()}`);

    const observer = await openAs('observer');
    try {
      await observer.app.open(`/requests/${requestId}`);

      await test.step('Assert: the Summary view, not the full request, is shown', async () => {
        await expect(observer.page.getByText('Request Summary')).toBeVisible();
        for (const label of [
          'Request ID',
          'Status',
          'Decision status',
          'Business unit',
          'Value drivers',
        ]) {
          await expect(observer.page.getByText(label, { exact: true })).toBeVisible();
        }
      });

      await test.step('Assert: no tabs or report are offered', async () => {
        await expect(observer.page.getByRole('tab')).toHaveCount(0);
        await expect(observer.page.getByRole('combobox', { name: 'Show' })).toHaveCount(0);
        await expect(observer.page.getByText('Summary report')).toHaveCount(0);
        await expect(observer.page.getByText('Reviews', { exact: true })).toHaveCount(0);
      });
    } finally {
      await observer.close();
    }
  });

  test('[test] a Requester never sees another Requester’s request', async ({
    app,
    home,
    form,
    review,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`requester-isolation-${test.info().project.name}`, random);

    await test.step('Act: requester1 submits an AI Initiative', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { random });
      await form.openReview();
      await review.submit();
    });

    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);

    const second = await openAs('requester2');
    try {
      const secondRequests = new MyRequestsPage(second.page);

      await test.step('Assert: the request is absent from requester2’s My requests', async () => {
        await second.app.open('/my-requests');
        await expect(second.app.heading).toHaveText('My requests');
        await expect(secondRequests.request(title)).toHaveCount(0);
      });

      await test.step('Assert: opening it by its address shows No access', async () => {
        await second.app.open(`/requests/${requestUuid}`);
        await expect(second.page.getByTestId('no-access-state')).toBeVisible();
      });
    } finally {
      await second.close();
    }
  });

  test('[test] an administrator grants a role and it applies on the person’s next page load', async ({
    browser,
    openAs,
    random,
  }) => {
    test.skip(!config.isLocal, 'The role mapping targets a local fake user.');
    test.skip(
      test.info().project.name === 'e2e-mobile',
      'Admin pages ask for a laptop or tablet below the phone width.'
    );

    const adminApi = await playwrightRequest.newContext({
      baseURL: config.requireApiUrl(),
      ignoreHTTPSErrors: true,
      extraHTTPHeaders: { 'X-Local-User': 'local-admin' },
    });
    const adminClient = new ApiClient(adminApi);
    await cleanMappings(adminClient);

    const appUrl = config.requireAppUrl();
    const { origin, hostname } = new URL(appUrl);
    const projectUse = test.info().project.use;
    const observerContext = await browser.newContext({
      baseURL: appUrl,
      ignoreHTTPSErrors: true,
      ...(projectUse.viewport ? { viewport: projectUse.viewport } : {}),
      storageState: {
        cookies: [
          {
            name: LOCAL_USER_COOKIE,
            value: EFFECT_USER,
            domain: hostname,
            path: '/',
            expires: -1,
            httpOnly: false,
            secure: false,
            sameSite: 'Strict',
          },
        ],
        origins: [
          {
            origin,
            localStorage: [{ name: LOCAL_USER_STORAGE_KEY, value: EFFECT_USER }],
          },
        ],
      },
    });
    const observerPage = await observerContext.newPage();
    const observerApp = new AppShellPage(observerPage);
    const admin = await openAs('admin');

    try {
      await test.step('Assert: the user starts without the Review queue', async () => {
        await observerApp.open();
        await showMenu(observerApp, observerPage);
        await expect(observerApp.mainMenu.getByRole('link', { name: 'Review queue' })).toHaveCount(
          0
        );
      });

      await test.step('Act: the Administrator adds a Legal reviewer mapping', async () => {
        await admin.app.open('/admin/access');
        await expect(admin.app.heading).toHaveText('Access');
        await addMappingViaUi(admin.page, EFFECT_EMAIL, random.sentence());
      });

      await test.step('Assert: the role applies on the user’s next page load', async () => {
        await observerPage.reload();
        await expect(observerApp.heading).toHaveText('Home');
        await showMenu(observerApp, observerPage);
        await expect(
          observerApp.mainMenu.getByRole('link', { name: 'Review queue' })
        ).toBeVisible();
        await observerApp.mainMenu.getByRole('link', { name: 'Review queue' }).click();
        await expect(observerApp.heading).toHaveText('Review queue');
      });

      await test.step('Act: the Administrator removes the mapping again', async () => {
        await removeMappingViaUi(admin.page, EFFECT_EMAIL, random.sentence());
      });

      await test.step('Assert: the Review queue is gone on the next page load', async () => {
        await observerApp.open();
        await showMenu(observerApp, observerPage);
        await expect(observerApp.mainMenu.getByRole('link', { name: 'Review queue' })).toHaveCount(
          0
        );
      });
    } finally {
      await cleanMappings(adminClient);
      await adminApi.dispose();
      await admin.close();
      await observerContext.close();
    }
  });
});
