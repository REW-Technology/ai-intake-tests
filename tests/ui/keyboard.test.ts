import { expect, test } from '@/fixtures/ui.fixture';
import { focusByKeyboard, resetKeyboardFocus } from '@/ui/helpers/keyboard';

import { mockAiInitiativeForm } from './ai-initiative.helpers';
import { mockMyRequests, mockRequestDetail, type RequestDetail } from './my-requests.helpers';

/**
 * Keyboard-only operation of the flows a person uses every day: the menu and account menu, a request form, and a
 * reviewer's action dialog. Each step is a Tab/Enter/Escape press, never a click. The exhaustive keyboard and
 * screen-reader pass stays in `test-cases/nfr-wcag-2.1-aa.test.md`.
 */
test.describe('Keyboard operation (UI, mocked)', () => {
  test.describe('a Requester', () => {
    test.use({ persona: 'requester1' });

    test('[test] opens the menu, changes page and uses the account menu with the keyboard', async ({
      app,
      mocks,
      page,
      userMenu,
    }) => {
      await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
      await mocks.json('GET', '/api/notifications', {
        items: [],
        page: 0,
        size: 20,
        totalItems: 0,
      });
      await mockMyRequests(mocks, { requests: [] });

      await app.open('/notifications');

      await test.step('Act: open the drawer (on a phone) and choose My requests', async () => {
        const open = page.getByRole('button', { name: 'Open menu' });
        if (await open.isVisible().catch(() => false)) {
          await focusByKeyboard(page, open);
          await page.keyboard.press('Enter');
          await expect(app.mainMenu).toBeVisible();
        }

        await focusByKeyboard(
          page,
          app.mainMenu.getByRole('link', { name: 'My requests', exact: true })
        );
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/\/my-requests$/);
        await expect(app.heading).toHaveText('My requests');
      });

      await test.step('Act: open and close Your account without a pointer', async () => {
        await focusByKeyboard(page, userMenu.trigger);
        await page.keyboard.press('Enter');
        await expect(userMenu.panel).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(userMenu.panel).toBeHidden();
      });
    });

    test('[test] fills a request name and saves the draft with the keyboard', async ({
      app,
      form,
      mocks,
      page,
      random,
    }) => {
      const control = await mockAiInitiativeForm(mocks);
      const title = random.requestName('keyboard-form');
      await app.open('/drafts/new?type=ai-initiative');

      await test.step('Act: Tab to Request name and type', async () => {
        await focusByKeyboard(page, form.textbox('Request name'));
        await page.keyboard.type(title);
        await expect(form.textbox('Request name')).toHaveValue(title);
        await expect(form.saveDraftButton).toBeEnabled();
      });

      await test.step('Act: Tab to Save draft and press Enter', async () => {
        await resetKeyboardFocus(page);
        await focusByKeyboard(page, form.saveDraftButton);
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/\/drafts\/d0000000-/);
        expect(control.calls.create).toBe(1);
        await expect(form.saveState).toContainText('Last saved');
      });
    });
  });

  test.describe('a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] opens and saves a reviewer action dialog with the keyboard', async ({
      app,
      mocks,
      page,
      random,
    }) => {
      const id = 'a0000000-0000-4000-8000-0000000000f1';
      const stepId = 'b0000000-0000-4000-8000-0000000000f1';
      const comment = random.sentence();
      let posted: Record<string, unknown> | undefined;
      const reviewStep = {
        id: stepId,
        version: 1,
        status: 'RECEIVED',
        blocking: true,
        area: { key: 'security-architecture', name: 'Security Architecture' },
        assignee: null,
        availableActions: ['ASSIGN_TO_ME', 'RECOMMEND'],
      };
      const detail: RequestDetail = {
        id,
        requestNo: 'TSA-1126-00051',
        title: random.requestName('keyboard-review'),
        requestType: { key: 'ai-initiative', name: 'AI Initiative' },
        businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
        status: 'UNDER_REVIEW',
        priority: 'MEDIUM',
        round: 1,
        submittedAt: '2026-11-28T09:00:00Z',
        updatedAt: '2026-11-28T10:00:00Z',
        version: 2,
        requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
        assignedOwner: [
          {
            kind: 'AREA',
            area: { key: 'security-architecture', name: 'Security Architecture' },
          },
        ],
        waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
        availableActions: [],
        reviewActionsBlocked: false,
        canViewScopeReport: true,
      };

      await mockRequestDetail(mocks, detail);
      await mocks.json('GET', `/api/requests/${id}/reviews`, {
        rounds: [
          {
            round: 1,
            releaseNumber: 8,
            stages: [{ number: 10, name: 'Stage 10', steps: [reviewStep] }],
          },
        ],
      });
      await mocks.on('POST', `/api/review-steps/${stepId}/actions`, ({ request }) => {
        posted = request.postDataJSON() as Record<string, unknown>;
        return {
          body: {
            step: { ...reviewStep, status: 'RECOMMENDED', availableActions: [] },
            request: { status: 'UNDER_REVIEW', version: 3 },
          },
        };
      });

      await app.open(`/requests/${id}`);

      await test.step('Act: open Actions when it is a drawer, then Recommend', async () => {
        const actions = page.getByRole('button', { name: 'Actions', exact: true });
        if (await actions.isVisible().catch(() => false)) {
          await focusByKeyboard(page, actions);
          await page.keyboard.press('Enter');
        }
        await focusByKeyboard(page, page.getByRole('button', { name: 'Recommend', exact: true }));
        await page.keyboard.press('Enter');
      });

      const dialog = page.getByRole('dialog', { name: 'Recommend' });
      await expect(dialog).toBeVisible();

      await test.step('Act: fill the comment and save without a pointer', async () => {
        await focusByKeyboard(page, dialog.getByRole('textbox', { name: 'Comment' }));
        await page.keyboard.type(comment);
        await expect(dialog.getByRole('textbox', { name: 'Comment' })).toHaveValue(comment);
        await focusByKeyboard(page, dialog.getByRole('button', { name: 'Recommend', exact: true }));
        await page.keyboard.press('Enter');
      });

      await expect(page.getByText('Saved', { exact: true })).toBeVisible();
      expect(posted).toMatchObject({
        action: 'RECOMMEND',
        comment,
      });
    });
  });
});
