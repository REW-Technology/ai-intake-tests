import { expect, test } from '@/fixtures/ui.fixture';
import { aiInitiativeForm, baseSections, evaluation, stepSet } from '@/mocks';

import { DRAFT_ID, mockAiInitiativeForm } from './ai-initiative.helpers';
import { mockRequestDetail, type RequestDetail } from './my-requests.helpers';

/**
 * US 2.2 (UI, mocked): the compliance context a reviewer reads, the outstanding flag for a skipped STEP
 * question, the requester's ask and the administrator's Override and submit. The server decides what is
 * outstanding (D4); these tests prove how the screens present it.
 */
test.describe('US 2.2 capture compliance information (UI, mocked)', () => {
  const shown = async (
    form: import('@/ui/pages').RequestFormPage,
    name: string
  ): Promise<string> => {
    await expect.poll(() => form.stepperText(name)).not.toBeNull();
    return (await form.stepperText(name)) as string;
  };

  test.describe('reviewer view', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] a reviewer reads each STEP set, its reason and its answers on the request', async ({
      app,
      mocks,
      requestDetail,
    }) => {
      const aiUsage = '[test] Summarise and triage incoming requests.';
      const justification = '[test] Encrypted at rest and in transit.';
      const detail: RequestDetail = {
        id: 'b0000000-0000-4000-8000-000000000022',
        requestNo: 'TSA-1126-00022',
        title: '[test] Request with STEP answers',
        requestType: { key: 'ai-initiative', name: 'AI Initiative' },
        businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
        status: 'UNDER_REVIEW',
        priority: 'MEDIUM',
        round: 1,
        submittedAt: '2026-11-28T09:00:00Z',
        updatedAt: '2026-11-28T09:05:00Z',
        version: 1,
        requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
        assignedOwner: [
          { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
        ],
        waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
        availableActions: [],
        reviewActionsBlocked: false,
        canViewScopeReport: true,
      };

      await mockRequestDetail(mocks, detail);
      await mocks.json('GET', `/api/requests/${detail.id}/answers`, {
        releaseNumber: aiInitiativeForm.releaseNumber,
        revision: 1,
        title: detail.title,
        answers: {
          ai_usage_description: aiUsage,
          ai_type: 'GENERATIVE',
          security_impact: 'HIGH',
          security_impact_justification: justification,
        },
        references: { businessUnits: [], users: [] },
        evaluation: evaluation({
          sections: baseSections(),
          stepSets: [stepSet('new-ai-solution'), stepSet('sensitive-data')],
        }),
      });

      await app.open(`/requests/${detail.id}`);

      await test.step('Assert: both STEP sets and the answers are shown', async () => {
        await expect(requestDetail.answerSection('New AI solution')).toBeVisible();
        await expect(requestDetail.answerSection('Sensitive data')).toBeVisible();
        await expect(app.currentPage.getByText(aiUsage)).toBeVisible();
        await expect(app.currentPage.getByText('High', { exact: true })).toBeVisible();
        await expect(app.currentPage.getByText(justification)).toBeVisible();
      });

      await test.step('Assert: each set states why its questions were asked', async () => {
        for (const key of ['new-ai-solution', 'sensitive-data']) {
          const definition = aiInitiativeForm.stepSets.find((set) => set.key === key);
          if (!definition) throw new Error(`No ${key} in the captured form.`);
          await expect(app.currentPage.getByText(definition.reasonText)).toBeVisible();
        }
        expect(await app.currentPage.getByText('Why these questions').count()).toBe(2);
      });
    });
  });

  test('[test] skipped STEP questions are outstanding, block Submit and can be sent to an administrator', async ({
    app,
    review,
    mocks,
    random,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({
          stepSets: [stepSet('new-ai-solution'), stepSet('sensitive-data')],
          outstanding: [
            { item: 'sensitive-data', path: 'security_impact', code: 'REQUIRED' },
            { item: 'sensitive-data', path: 'security_impact_justification', code: 'REQUIRED' },
          ],
          canAskStepOverride: true,
        }),
    });
    await mocks.json('POST', '/api/drafts/:id/step-override-request', {
      overrideAskedAt: '2026-11-28T12:00:00Z',
    });
    await app.open(`/drafts/${DRAFT_ID}/review`);

    await test.step('Assert: the STEP questions are listed and Submit is disabled', async () => {
      await expect(review.outstanding).toContainText('Security Impact Assessment');
      await expect(review.outstanding).toContainText('Justification');
      await expect(review.submitButton).toBeDisabled();
      await expect(
        app.currentPage.getByRole('button', { name: 'Ask an administrator' })
      ).toBeVisible();
    });

    await test.step('Act: ask an administrator to submit', async () => {
      await app.currentPage.getByRole('button', { name: 'Ask an administrator' }).click();
      const dialog = app.currentPage.getByRole('dialog', { name: 'Ask an administrator' });
      await expect(dialog).toBeVisible();
      await dialog
        .getByRole('textbox', { name: 'Your note to the administrator' })
        .fill(random.sentence());
      await dialog.getByRole('button', { name: 'Send', exact: true }).click();
    });

    await test.step('Assert: the ask is recorded on the review', async () => {
      await expect(
        app.currentPage.getByText(/An administrator has been asked to help/)
      ).toBeVisible();
      await expect(
        app.currentPage.getByRole('button', { name: 'Ask an administrator' })
      ).toHaveCount(0);
    });
  });

  test.describe('administrator override', () => {
    test.use({ persona: 'admin' });

    test('[test] an administrator reads the ask and uses Override and submit', async ({
      app,
      mocks,
    }) => {
      const note = '[test] I cannot assess the security impact yet.';
      await mockAiInitiativeForm(mocks, {
        evaluate: () =>
          evaluation({
            stepSets: [stepSet('new-ai-solution'), stepSet('sensitive-data')],
            outstanding: [
              { item: 'sensitive-data', path: 'security_impact', code: 'REQUIRED' },
              { item: 'sensitive-data', path: 'security_impact_justification', code: 'REQUIRED' },
            ],
            canAskStepOverride: true,
          }),
        draftOverrides: {
          canOverrideAndSubmit: true,
          overrideAskedAt: '2026-11-28T12:00:00Z',
          overrideAskNote: note,
        },
      });
      await mocks.json('POST', '/api/drafts/:id/override-submit', {
        id: DRAFT_ID,
        requestNo: 'TSA-1126-00023',
        title: '[test] mocked request',
        status: 'UNDER_REVIEW',
        reviewAreas: [{ key: 'security-architecture', name: 'Security Architecture' }],
      });
      await app.open(`/drafts/${DRAFT_ID}/review`);

      await test.step('Assert: the requester ask and the administrator action are shown', async () => {
        await expect(
          app.currentPage.getByText("Local Requester's draft. You can read it, not change it.")
        ).toBeVisible();
        await expect(app.currentPage.getByText(note)).toBeVisible();
        await expect(
          app.currentPage.getByRole('button', { name: 'Override and submit' })
        ).toBeVisible();
      });

      await test.step('Act: override and submit with a reason', async () => {
        await app.currentPage.getByRole('button', { name: 'Override and submit' }).click();
        const dialog = app.currentPage.getByRole('dialog', { name: 'Override and submit' });
        await expect(dialog).toBeVisible();
        await dialog
          .getByRole('textbox', { name: 'Reason' })
          .fill('[test] Security review will follow.');
        await dialog.getByRole('button', { name: 'Submit', exact: true }).click();
      });

      await test.step('Assert: the draft became the submitted request', async () => {
        await expect(app.currentPage).toHaveURL(new RegExp(`/requests/${DRAFT_ID}$`));
      });
    });
  });

  test('[test] a STEP set with an outstanding question is marked Incomplete', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({
          stepSets: [stepSet('new-ai-solution'), stepSet('sensitive-data')],
          outstanding: [{ item: 'sensitive-data', path: 'security_impact', code: 'REQUIRED' }],
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Assert: only the set with the missing question is Incomplete', async () => {
      expect(await shown(form, 'Sensitive data')).toContain('Incomplete');
      expect(await shown(form, 'New AI solution')).not.toContain('Incomplete');
    });
  });
});
