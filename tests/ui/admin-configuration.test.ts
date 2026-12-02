import type { Page } from '@playwright/test';

import { expect, test } from '@/fixtures/ui.fixture';
import { AdminConfigPage, AdminDraftPage } from '@/ui/pages/admin-config.page';

import {
  DRAFT,
  LIVE,
  mockDraft,
  mockReleases,
  releasesPage,
} from './admin-config.helpers';

const isPhone = (page: Page): boolean => (page.viewportSize()?.width ?? 0) < 600;

const draftPage = (page: Page): AdminDraftPage => new AdminDraftPage(page);
const configPage = (page: Page): AdminConfigPage => new AdminConfigPage(page);

const adminOnly = async (page: Page): Promise<boolean> => {
  if (!isPhone(page)) return false;
  await expect(page.getByText('Use a laptop or tablet')).toBeVisible();
  return true;
};

test.describe('Admin configuration screens', () => {
  test.use({ persona: 'admin' });

  test('[test] Admin reaches Configuration and sees the live release with its download', async ({
    app,
    mocks,
    page,
  }) => {
    mockReleases(mocks);
    await app.open('/admin/configuration');
    if (await adminOnly(page)) return;

    const config = configPage(page);
    await expect(config.liveSummary).toContainText('Release 8');
    await expect(config.downloadLive).toBeVisible();
  });

  test('[test] with no draft it offers New draft and Upload, and Republish only on an earlier release', async ({
    app,
    mocks,
    page,
  }) => {
    mockReleases(mocks);
    await app.open('/admin/configuration');
    if (await adminOnly(page)) return;

    const config = configPage(page);
    await expect(config.newDraft).toBeVisible();
    await expect(config.uploadDraft).toBeVisible();
    await expect(config.openDraft).toHaveCount(0);

    const liveRow = config.pastRelease(/Seed release 8/);
    const earlierRow = config.pastRelease(/Seed release 7/);
    await expect(liveRow).toContainText('Live');
    await expect(liveRow.getByRole('button', { name: 'Republish' })).toHaveCount(0);
    await expect(earlierRow.getByRole('button', { name: 'Republish' })).toBeVisible();
  });

  test('[test] with a draft it shows how it started and opens it', async ({ app, mocks, page }) => {
    mockReleases(mocks, releasesPage({ draft: DRAFT }));
    await app.open('/admin/configuration');
    if (await adminOnly(page)) return;

    const config = configPage(page);
    await expect(config.draftSummary).toContainText('Draft release 9');
    await expect(page.getByText('Copy of release 8')).toBeVisible();
    await expect(config.openDraft).toHaveAttribute('href', '/admin/configuration/draft');
    await expect(config.newDraft).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Republish' })).toHaveCount(0);
  });

  test('[test] the draft lists its four item tabs and each table', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await expect(draft.draftHeading).toContainText('Draft release 9');
    for (const tab of ['Settings', 'SLA policies', 'Review areas', 'Scoring models']) {
      await expect(draft.tab(tab)).toBeVisible();
    }

    await expect(draft.row('Settings', /Funding threshold/)).toContainText('50000');
    await draft.openTab('SLA policies');
    await expect(draft.row('SLA policies', /Standard/)).toContainText('5 working days');
    await draft.openTab('Review areas');
    await expect(draft.row('Review areas', /Privacy/)).toContainText('Inactive');
    await draft.openTab('Scoring models');
    await expect(page.getByTestId('scoring-model-ai-council')).toContainText('AI Council');
  });

  test('[test] a setting saves at the draft version', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    let sent: unknown;
    mocks.on('PUT', '/api/admin/config/draft/settings/funding_threshold', ({ request }) => {
      sent = request.postDataJSON();
      return { body: DRAFT };
    });

    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.editButton('Settings', /Funding threshold/).click();
    const dialog = draft.dialog('setting-dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('textbox', { name: 'Value' }).fill('40000');
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Saved', { exact: true })).toBeVisible();
    expect(sent).toEqual({ version: DRAFT.version, value: 40000 });
  });

  test('[test] check 15 shows its SLA refusal on the field', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    mocks.on('PUT', '/api/admin/config/draft/sla-policies/standard', () => ({
      status: 422,
      contentType: 'application/problem+json',
      body: {
        status: 422,
        code: 'ITEM_INVALID',
        title: 'This item has a problem',
        detail: 'The SLA policy is invalid',
        fieldErrors: { 'firstResponse.workingDays': 'SLA_POLICY_INVALID' },
      },
    }));

    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.openTab('SLA policies');
    await draft.editButton('SLA policies', /Standard/).click();
    const dialog = draft.dialog('sla-policy-dialog');
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog.getByText(/Use whole working days from 1 to 260/)).toBeVisible();
  });

  test('[test] a review area saves its name and Active state', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    let sent: unknown;
    mocks.on('PUT', '/api/admin/config/draft/review-areas/legal', ({ request }) => {
      sent = request.postDataJSON();
      return { body: DRAFT };
    });

    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.openTab('Review areas');
    await draft.editButton('Review areas', /Legal/).click();
    const dialog = draft.dialog('review-area-dialog');
    await dialog.getByRole('switch', { name: 'Active' }).uncheck();
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Saved', { exact: true })).toBeVisible();
    expect(sent).toEqual({ version: DRAFT.version, name: 'Legal', active: false });
  });

  test('[test] the scoring model opens its edit dialog', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.openTab('Scoring models');
    await expect(page.getByTestId('scoring-model-ai-council')).toBeVisible();
    await page.getByRole('button', { name: 'Edit AI Council' }).click();

    const dialog = draft.dialog('scoring-model-dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Weights', { exact: true })).toBeVisible();
    await expect(dialog.getByText('Thresholds', { exact: true })).toBeVisible();
    await expect(dialog.getByText('Target mix', { exact: true })).toBeVisible();
  });

  test('[test] Validate and Dry run show their results', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    mocks.json('POST', '/api/admin/config/draft/validate', {
      problems: [],
      manualAssignmentNeeded: [],
    });
    mocks.json('POST', '/api/admin/config/draft/dry-run', {
      total: 50,
      changed: 12,
      notEvaluated: [{ id: 'r-9', requestNo: 'FIN-1126-00009' }],
      areas: [{ key: 'legal', name: 'Legal', gained: 12, lost: 0 }],
      requests: [
        {
          id: 'r-1',
          requestNo: 'FIN-1126-00001',
          name: 'Vendor portal',
          stepSetsNow: [],
          stepSetsDraft: [],
          areasNow: ['governance'],
          areasDraft: ['governance', 'legal'],
        },
      ],
    });

    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.validateButton.click();
    await expect(draft.validationPanel).toContainText(
      'No problems found. You can publish this draft.'
    );

    await draft.dryRunButton.click();
    await expect(draft.dryRunPanel).toContainText(
      '12 of 50 requests would get different STEP sets or review areas'
    );
    await expect(draft.dryRunPanel).toContainText('12 would gain a Legal step');
    await expect(draft.dryRunPanel.getByRole('link', { name: 'FIN-1126-00001' })).toHaveAttribute(
      'href',
      '/requests/r-1'
    );
  });

  test('[test] Publish needs a note and confirms manual assignment', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    mockReleases(mocks, releasesPage({ draft: DRAFT }));
    mocks.json('POST', '/api/admin/config/draft/validate', {
      problems: [],
      manualAssignmentNeeded: ['data-access'],
    });
    let sent: unknown;
    mocks.on('POST', '/api/admin/config/draft/publish', ({ request }) => {
      sent = request.postDataJSON();
      return { body: { ...LIVE, number: 9, note: 'Shorter first response' } };
    });

    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.publishButton.click();
    const dialog = draft.dialog('publish-dialog');
    await dialog.getByRole('button', { name: 'Publish' }).click();
    await expect(dialog.getByText('Enter a note.')).toBeVisible();

    await dialog.getByRole('textbox', { name: /Note/ }).fill('Shorter first response');
    await dialog.getByRole('checkbox', { name: 'Confirm manual assignment for data-access' }).check();
    await dialog.getByRole('button', { name: 'Publish' }).click();

    await expect(page.getByText('Release 9 published')).toBeVisible();
    expect(sent).toEqual({
      version: DRAFT.version,
      note: 'Shorter first response',
      manualAssignmentConfirmed: ['data-access'],
    });
    await expect(page).toHaveURL(/\/admin\/configuration$/);
  });

  test('[test] Discard asks and removes the draft', async ({ app, mocks, page }) => {
    mockDraft(mocks);
    mockReleases(mocks);
    let deletedVersion: string | null = null;
    mocks.on('DELETE', '/api/admin/config/draft', ({ url }) => {
      deletedVersion = url.searchParams.get('version');
      return { status: 204 };
    });

    await app.open('/admin/configuration/draft');
    if (await adminOnly(page)) return;

    const draft = draftPage(page);
    await draft.discardButton.click();
    const dialog = draft.dialog('discard-dialog');
    await expect(dialog).toContainText('Discard draft release 9?');
    await dialog.getByRole('button', { name: 'Discard', exact: true }).click();

    await expect(page.getByText('Draft discarded')).toBeVisible();
    expect(deletedVersion).toBe(String(DRAFT.version));
    await expect(page).toHaveURL(/\/admin\/configuration$/);
  });
});

test.describe('Admin configuration access', () => {
  test.use({ persona: 'requester1' });

  test('[test] a Requester has No access to the Configuration screens', async ({ app, page }) => {
    await app.open('/admin/configuration');
    await expect(page.getByTestId('no-access-state')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: "You don't have access to this page" })
    ).toBeVisible();

    await app.open('/admin/configuration/draft');
    await expect(page.getByTestId('no-access-state')).toBeVisible();
  });
});
