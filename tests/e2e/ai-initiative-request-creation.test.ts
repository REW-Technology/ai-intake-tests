import { expect, test } from '@/fixtures/e2e.fixture';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import type { AppShellPage, HomePage, RequestFormPage } from '@/ui/pages';

/**
 * AI Initiative request creation — automation of `test-cases/ai-initiative-request-creation.test.md`.
 * Real app and real backend (live local release, release 8). Expectations follow the app's behaviour, which
 * has drifted from the older release the manual cases describe; where that matters the step says so.
 */
test.describe('AI Initiative — request creation', () => {
  const openAiInitiative = async (
    app: AppShellPage,
    home: HomePage,
    form: RequestFormPage
  ): Promise<void> => {
    await app.open();
    await home.requestTypeCard('AI Initiative').click();
    await expect(form.headerTitle).toHaveText('AI Initiative');
  };

  test('[test] requester starts an AI Initiative from the Home card', async ({
    app,
    home,
    form,
  }) => {
    await openAiInitiative(app, home, form);

    await test.step('Assert: a new, unsaved AI Initiative form opened', async () => {
      await expect(app.currentPage).toHaveURL(/\/drafts\/new\?type=ai-initiative$/);
      await form.expectNewForm('AI Initiative');
      expect(await form.stepperText('Review and submit')).not.toBeNull();
    });
  });

  test('[test] requester opens the AI Initiative form by direct URL', async ({ app, form }) => {
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Assert: the same new AI Initiative form opens', async () => {
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await expect(app.currentPage).toHaveURL(/\/drafts\/new\?type=ai-initiative$/);
      await form.expectNewForm('AI Initiative');
    });
  });

  test('[test] requester sees the AI Initiative sections in order with mandatory marks', async ({
    app,
    home,
    form,
  }) => {
    await openAiInitiative(app, home, form);

    await test.step('Assert: the visible items are in configuration order', async () => {
      const expected = [
        'Request name',
        'Problem Description',
        'Business Value',
        'KPI Definition',
        'Feasibility',
        'Systems Involved',
        'Data Dependencies',
        'Existing Reuse Check',
        'Risk Assessment',
        'Funding Information',
        'New AI solution',
        'Attachments',
        'Review and submit',
      ];
      const texts = await form.stepperTexts();
      let last = -1;
      for (const name of expected) {
        const index = texts.findIndex((text, at) => at > last && text.includes(name));
        expect(
          index,
          `Expected "${name}" after the previous item. Items: ${texts.join(' | ')}`
        ).toBeGreaterThan(last);
        last = index;
      }
      await expect.poll(() => form.stepperText('Systems Involved')).toContain('Optional');
      await expect.poll(() => form.stepperText('Data Dependencies')).toContain('Optional');
      await expect.poll(() => form.stepperText('Vendor Information')).toBeNull();
    });

    await test.step('Assert: has_ai is hidden for this request type', async () => {
      await form.openItem('Problem Description');
      await expect(form.textbox('Business Problem')).toBeVisible();
      await expect(
        app.currentPage.getByText('Does this request include an AI capability?')
      ).toHaveCount(0);
    });
  });

  test('[test] New AI solution questions show from the start for an AI Initiative', async ({
    app,
    home,
    form,
  }) => {
    await openAiInitiative(app, home, form);

    await test.step('Assert: the set is present before any answer', async () => {
      expect(await form.stepperText('New AI solution')).not.toBeNull();
    });

    await test.step('Act: open the set', async () => {
      await form.openItem('New AI solution');
    });

    await test.step('Assert: the reason and questions', async () => {
      await expect(
        app.currentPage.getByText(
          'Because this includes an AI solution, the following questions are required.'
        )
      ).toBeVisible();
      await expect(form.textbox('AI Usage Description')).toBeVisible();
      const aiType = form.radioGroup('AI type');
      await expect(aiType.getByRole('radio', { name: 'Generative' })).toBeVisible();
      await expect(aiType.getByRole('radio', { name: 'Predictive' })).toBeVisible();
      await expect(aiType.getByRole('radio', { name: /Decision automation/ })).toBeVisible();
    });
  });

  test('[test] requester moves between AI Initiative sections without losing answers', async ({
    app,
    home,
    form,
    random,
  }) => {
    const businessProblem = random.sentence();
    await openAiInitiative(app, home, form);
    await form.openItem('Problem Description');
    await form.fill('Business Problem', businessProblem);

    await test.step('Act: Next then Back', async () => {
      await app.currentPage.getByRole('button', { name: 'Next', exact: true }).click();
      await app.currentPage.getByRole('button', { name: 'Back', exact: true }).click();
    });

    await test.step('Assert: the answer survived', async () => {
      await expect(form.textbox('Business Problem')).toHaveValue(businessProblem);
    });

    await test.step('Act: jump to Risk Assessment and back', async () => {
      await form.openItem('Risk Assessment');
      await form.openItem('Problem Description');
    });

    await test.step('Assert: the answer is still there', async () => {
      await expect(form.textbox('Business Problem')).toHaveValue(businessProblem);
    });
  });

  test('[test] requester sees Business Value fields per driver and manages KPIs', async ({
    app,
    home,
    form,
  }) => {
    await openAiInitiative(app, home, form);
    await form.openItem('Business Value');

    await test.step('Assert: only the driver is shown before one is picked', async () => {
      await expect(form.checkboxGroup('Primary Value Driver')).toBeVisible();
      await expect(
        app.currentPage.getByRole('spinbutton', { name: 'Estimated annual savings' })
      ).toHaveCount(0);
    });

    await test.step('Act: pick Cost Reduction', async () => {
      await form.check('Primary Value Driver', 'Cost Reduction');
    });
    await test.step('Assert: its value fields appear', async () => {
      await expect(
        app.currentPage.getByRole('spinbutton', { name: 'Estimated annual savings' })
      ).toBeVisible();
      await expect(form.textbox('Savings description')).toBeVisible();
    });

    await test.step('Act: also pick Risk Mitigation', async () => {
      await form.check('Primary Value Driver', 'Risk Mitigation');
    });
    await test.step('Assert: its fields appear too', async () => {
      await expect(form.radioGroup('Risk Mitigation Level')).toBeVisible();
      await expect(form.textbox('Risk mitigation description')).toBeVisible();
    });

    await test.step('Act: clear Cost Reduction', async () => {
      await form.uncheck('Primary Value Driver', 'Cost Reduction');
    });
    await test.step('Assert: its fields hide', async () => {
      await expect(
        app.currentPage.getByRole('spinbutton', { name: 'Estimated annual savings' })
      ).toHaveCount(0);
    });

    await test.step('Act: add and remove a KPI', async () => {
      await form.openItem('KPI Definition');
      await form.addKpi();
      await expect(app.currentPage.getByText('Entry 1', { exact: true })).toBeVisible();
      await form.kpiGroup.getByRole('button', { name: 'Add KPI' }).click();
      await expect(app.currentPage.getByText('Entry 2', { exact: true })).toBeVisible();
      await form.kpiGroup.getByRole('button', { name: 'Remove entry 2' }).click();
    });
    await test.step('Assert: one KPI entry remains', async () => {
      await expect(app.currentPage.getByText('Entry 1', { exact: true })).toBeVisible();
      await expect(app.currentPage.getByText('Entry 2', { exact: true })).toHaveCount(0);
    });
  });

  test('[test] requester sees several STEP sets at once and a set drops when its trigger clears', async ({
    app,
    home,
    form,
  }) => {
    await openAiInitiative(app, home, form);
    await form.openItem('Risk Assessment');
    await form.choose('Third-Party Involvement', 'Yes');
    await form.openItem('Vendor Information');
    await form.choose(
      'Is this vendor already approved at DLR, and covered by an existing contract?',
      'No'
    );
    await form.openItem('Risk Assessment');
    await form.choose('Data Sensitivity Classification', 'Confidential');
    await form.choose(/Will this solution involve external, third-party/, 'Yes');

    await test.step('Assert: four sets show at the same time', async () => {
      await expect
        .poll(async () => {
          const texts = (await form.stepperTexts()).join(' | ');
          return [
            'New AI solution',
            'New vendor',
            'Sensitive data',
            'External data transfer',
          ].every((name) => texts.includes(name));
        })
        .toBe(true);
    });

    await test.step('Act: lower the sensitivity to Internal', async () => {
      await form.choose('Data Sensitivity Classification', 'Internal');
    });
    await test.step('Assert: only Sensitive data disappears', async () => {
      await expect
        .poll(async () => {
          const texts = (await form.stepperTexts()).join(' | ');
          return (
            !texts.includes('Sensitive data') &&
            ['New AI solution', 'New vendor', 'External data transfer'].every((name) =>
              texts.includes(name)
            )
          );
        })
        .toBe(true);
    });
  });

  test('[test] requester cannot submit while required answers are missing', async ({
    app,
    home,
    form,
    review,
    random,
  }) => {
    await openAiInitiative(app, home, form);
    await form.fill('Request name', uniqueRequestName('missing-required', random));
    await form.saveDraft();
    await form.openReview();

    await test.step('Assert: the outstanding list and a disabled Submit', async () => {
      await expect(review.outstanding).toBeVisible();
      await expect(review.outstandingItems.first()).toBeVisible();
      await expect(review.outstanding).toContainText('Business Problem');
      await expect(review.outstanding).toContainText('AI Usage Description');
      await expect(review.submitButton).toBeDisabled();
    });

    await test.step('Assert: an outstanding link opens its item', async () => {
      await review.outstanding.getByRole('link').first().click();
      await expect(app.currentPage).toHaveURL(/\/drafts\/[^/]+(\?|$)/);
    });
  });

  test('[test] requester cannot submit while required STEP questions are unanswered', async ({
    app,
    home,
    form,
    review,
    random,
  }) => {
    await openAiInitiative(app, home, form);
    await fillRequiredAiInitiative(form, uniqueRequestName('missing-step', random), {
      skipAiSolution: true,
      random,
    });
    await form.openReview();

    await test.step('Assert: the STEP questions are outstanding and Submit is disabled', async () => {
      await expect(review.outstanding).toContainText('AI Usage Description');
      await expect(review.outstanding).toContainText('AI type');
      await expect(review.submitButton).toBeDisabled();
    });
  });

  test('[test] requester saves an AI Initiative draft', async ({
    app,
    home,
    form,
    myRequests,
    random,
  }) => {
    const title = uniqueRequestName('save-draft', random);
    const businessProblem = random.sentence();
    await openAiInitiative(app, home, form);
    await form.fill('Request name', title);
    await form.openItem('Problem Description');
    await form.fill('Business Problem', businessProblem);

    await test.step('Act: Save draft', async () => {
      await form.saveDraft();
    });
    await test.step('Assert: saved state and controls', async () => {
      await expect(app.currentPage).toHaveURL(/\/drafts\/(?!new)[^/?]+/);
      await expect(form.saveState).toContainText('Last saved');
      await expect(form.deleteDraftButton).toBeVisible();
    });

    await test.step('Assert: the draft is in My requests with no ID', async () => {
      await app.open('/my-requests');
      const row = myRequests.request(title);
      await expect(row).toBeVisible();
      await expect(row).toContainText('Draft');
      await expect(row).toContainText('No ID yet');
    });
  });

  test('[test] requester reopens a saved draft without data loss', async ({
    app,
    home,
    form,
    random,
  }) => {
    const title = uniqueRequestName('reopen-draft', random);
    const businessProblem = random.sentence();
    await openAiInitiative(app, home, form);
    await form.fill('Request name', title);
    await form.openItem('Problem Description');
    await form.fill('Business Problem', businessProblem);
    await form.saveDraft();

    await test.step('Act: reload the saved draft', async () => {
      await app.currentPage.reload();
      await expect(form.headerTitle).toHaveText('AI Initiative');
    });
    await test.step('Assert: the saved answer is shown and Save is disabled', async () => {
      await form.openItem('Problem Description');
      await expect(form.textbox('Business Problem')).toHaveValue(businessProblem);
      await expect(form.saveDraftButton).toBeDisabled();
    });

    await test.step('Assert: looking at a new form saves nothing', async () => {
      await app.open('/drafts/new?type=ai-initiative');
      await expect(form.saveState).toHaveText('Not saved yet');
      await expect(form.saveDraftButton).toBeDisabled();
      await expect(app.currentPage).toHaveURL(/\/drafts\/new\?type=ai-initiative$/);
    });
  });

  test('[test] requester deletes an AI Initiative draft after confirmation', async ({
    app,
    home,
    form,
    myRequests,
    random,
  }) => {
    const title = uniqueRequestName('delete-draft', random);
    await openAiInitiative(app, home, form);
    await form.fill('Request name', title);
    await form.saveDraft();

    await test.step('Act: Delete draft', async () => {
      await form.deleteDraftButton.click();
    });
    await test.step('Assert: confirmation is required', async () => {
      const dialog = app.currentPage.getByRole('dialog', { name: 'Delete this draft?' });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: 'Delete draft', exact: true }).click();
    });
    await test.step('Assert: the draft is gone', async () => {
      await expect(app.currentPage).toHaveURL(/\/my-requests$/);
      await expect(app.currentPage.getByText('Draft deleted')).toBeVisible();
      await expect(myRequests.request(title)).toHaveCount(0);
    });
  });

  test('[test] requester sees a read-only summary before submitting', async ({
    app,
    home,
    form,
    review,
    random,
  }) => {
    await openAiInitiative(app, home, form);
    await fillRequiredAiInitiative(form, uniqueRequestName('review-summary', random), {
      random,
    });
    await form.openReview();

    await test.step('Assert: the next-steps note and the read-only summary', async () => {
      await expect(review.nextNote).toBeVisible();
      await review.openSummary('Problem Description');
      await expect(review.summarySection('Problem Description')).toBeVisible();
      await expect(review.editLink('Problem Description')).toBeVisible();
      await review.openSummary('New AI solution');
      await expect(review.summarySection('New AI solution')).toContainText(
        'Because this includes an AI solution, the following questions are required.'
      );
      await expect(app.currentPage.getByRole('textbox')).toHaveCount(0);
    });
  });

  test('[test] requester submits an AI Initiative and receives a Request ID', async ({
    app,
    home,
    form,
    myRequests,
    review,
    submitted,
    random,
  }) => {
    const title = uniqueRequestName('submit', random);
    await openAiInitiative(app, home, form);
    await fillRequiredAiInitiative(form, title, { businessUnitQuery: 'Test Unit Alpha', random });
    await form.openReview();

    await test.step('Assert: nothing is outstanding and Submit is enabled', async () => {
      await expect(review.outstanding).toHaveCount(0);
      await review.expectSubmitEnabled();
    });

    await test.step('Act: Submit request', async () => {
      await review.submit();
    });

    let requestId = '';
    await test.step('Assert: the Request ID and the Submitted page', async () => {
      requestId = await submitted.requestId();
      expect(requestId).toMatch(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
      expect(requestId.startsWith('TSA-')).toBeTruthy();
      await expect(submitted.requestTitle(title)).toBeVisible();
      await expect(submitted.statusChip).toBeVisible();
    });

    await test.step('Assert: it is in My requests with the same ID', async () => {
      await app.open('/my-requests');
      const row = myRequests.request(title);
      await expect(row).toBeVisible();
      await expect(row).toContainText(requestId);
      await expect(row).toContainText('AI Initiative');
    });
  });
});
