import { expect, test } from '@/fixtures/ui.fixture';
import { baseSections, evaluation, plusSection, stepSet, withFields } from '@/mocks';

import { DRAFT_ID, mockAiInitiativeForm } from './ai-initiative.helpers';

/**
 * AI Initiative form rendering and client-side behaviour against a mocked backend. The server decides what
 * shows and what is outstanding (D4), so these tests drive the UI with evaluation answers; the server rules
 * themselves are in `tests/api/ai-initiative-completeness.test.ts`.
 */
test.describe('AI Initiative request form (UI, mocked)', () => {
  /** Waits until a stepper item is shown (the evaluation arrives after an answer) and returns its caption. */
  const shown = async (
    form: import('@/ui/pages').RequestFormPage,
    name: string
  ): Promise<string> => {
    await expect.poll(() => form.stepperText(name)).not.toBeNull();
    return (await form.stepperText(name)) as string;
  };
  test('[test] shows the configured sections, states and optional marks', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks);
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Assert: the new form and its sections', async () => {
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await shown(form, 'Problem Description');
      await shown(form, 'Risk Assessment');
      await shown(form, 'Funding Information');
      await shown(form, 'New AI solution');
      await shown(form, 'Review and submit');
    });

    await test.step('Assert: complete and optional wording, not colour alone', async () => {
      expect(await shown(form, 'Funding Information')).not.toContain('Incomplete');
      expect(await shown(form, 'Systems Involved')).toContain('Optional');
      expect(await shown(form, 'Data Dependencies')).toContain('Optional');
      await expect.poll(() => form.stepperText('Vendor Information')).toBeNull();
    });
  });

  test('[test] a required outstanding answer marks only its section Incomplete', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({
          outstanding: [
            { item: 'problem-description', path: 'business_problem', code: 'REQUIRED' },
          ],
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');

    expect(await shown(form, 'Problem Description')).toContain('Incomplete');
    expect(await shown(form, 'Funding Information')).not.toContain('Incomplete');
  });

  test('[test] an invalid answer marks its section as having errors', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () => evaluation({ fieldErrors: { business_problem: 'VALUE_INVALID' } }),
    });
    await app.open('/drafts/new?type=ai-initiative');

    expect(await shown(form, 'Problem Description')).toContain('Has errors');
    expect(await shown(form, 'Funding Information')).not.toContain('Incomplete');
  });

  test('[test] an Unknown answer does not mark the section Incomplete (Bug #3)', async ({
    app,
    form,
    mocks,
  }) => {
    test.fail(
      true,
      'Bug #3: Funding Information shows Incomplete for an Unknown cost even though the question is answered.'
    );
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({
          outstanding: [
            { item: 'funding-information', path: 'estimated_cost', code: 'UNKNOWN_ANSWER' },
          ],
          canAskStepOverride: true,
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Assert: the section is complete, the answer is still outstanding', async () => {
      expect(await shown(form, 'Funding Information')).not.toContain('Incomplete');
    });
  });

  test('[test] a required repeatable group shows a required mark (Bug #5)', async ({
    app,
    form,
    mocks,
    page,
  }) => {
    test.fail(true, 'Bug #5: KPI Definition shows the required KPI group without a required mark.');
    await mockAiInitiativeForm(mocks);
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('KPI Definition');

    const group = page.getByRole('group', { name: /KPIs/ });
    await expect(group).toBeVisible();
    const labelId = await group.getAttribute('aria-labelledby');
    if (!labelId) throw new Error('The KPI group has no label.');
    const label = page.locator(`[id="${labelId}"]`);
    await expect(label).toContainText(/(\*|required)/i);
    await expect(group).toHaveAccessibleName(/(\*|required)/i);
  });

  test('[test] server-driven fields from the evaluation are the only ones shown', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({
          sections: baseSections().filter((view) => view.key !== 'business-value'),
          stepSets: [],
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');

    await expect.poll(() => form.stepperText('Business Value')).toBeNull();
    await expect.poll(() => form.stepperText('New AI solution')).toBeNull();
    await shown(form, 'Problem Description');
  });

  test('[test] choosing a third party shows the vendor section and its questions', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) =>
        answers.third_party === true
          ? evaluation({
              sections: plusSection(baseSections(), 'vendor-information', [
                'vendor_name',
                'vendor_already_approved',
              ]),
              stepSets: [stepSet('new-ai-solution'), stepSet('new-vendor')],
            })
          : evaluation(),
    });
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Act: Third-Party Involvement = Yes', async () => {
      await form.openItem('Risk Assessment');
      await form.choose('Third-Party Involvement', 'Yes');
    });
    await test.step('Assert: Vendor Information appears', async () => {
      await shown(form, 'Vendor Information');
      await shown(form, 'New vendor');
      await form.openItem('Vendor Information');
      await expect(form.textbox('Vendor name')).toBeVisible();
      const approved = form.radioGroup(
        'Is this vendor already approved at DLR, and covered by an existing contract?'
      );
      await expect(approved.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
      await form.openItem('New vendor');
      await expect(
        app.currentPage.getByText(
          'Because you identified a new vendor, the following compliance questions are required.'
        )
      ).toBeVisible();
      await expect(form.textbox('Contract status')).toBeVisible();
      await expect(form.textbox('Procurement stage')).toBeVisible();
    });
  });

  test('[test] Confidential data shows the Sensitive data set; Internal removes it', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) =>
        ['CONFIDENTIAL', 'RESTRICTED'].includes(String(answers.data_sensitivity))
          ? evaluation({ stepSets: [stepSet('new-ai-solution'), stepSet('sensitive-data')] })
          : evaluation(),
    });
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Act: Confidential', async () => {
      await form.openItem('Risk Assessment');
      await form.choose('Data Sensitivity Classification', 'Confidential');
    });
    await test.step('Assert: the set appears', async () => {
      await shown(form, 'Sensitive data');
    });

    await test.step('Act: Internal', async () => {
      await form.choose('Data Sensitivity Classification', 'Internal');
    });
    await test.step('Assert: the set goes', async () => {
      await expect.poll(() => form.stepperText('Sensitive data')).toBeNull();
    });
  });

  test('[test] the Sensitive data set shows its reason and questions', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({ stepSets: [stepSet('new-ai-solution'), stepSet('sensitive-data')] }),
    });
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('Risk Assessment');
    await form.choose('Data Sensitivity Classification', 'Confidential');
    await shown(form, 'Sensitive data');
    await form.openItem('Sensitive data');

    await expect(
      app.currentPage.getByText(
        'Because this involves confidential or restricted data, the following questions are required.'
      )
    ).toBeVisible();
    const impact = form.radioGroup('Security Impact Assessment');
    for (const option of ['None', 'Low', 'Medium', 'High']) {
      await expect(impact.getByRole('radio', { name: option, exact: true })).toBeVisible();
    }
    await expect(form.textbox('Justification')).toBeVisible();
  });

  test('[test] external transfer brings its details and residency brings jurisdiction', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) => {
        if (answers.external_data_transfer !== true) return evaluation();
        const fields = ['transfer_countries', 'transfer_third_parties', 'transfer_data_residency'];
        const stepFields = ['geographic_scope', 'data_residency_required', 'compliance_frameworks'];
        if (answers.data_residency_required === true)
          stepFields.push('data_residency_jurisdiction');
        return evaluation({
          sections: withFields(baseSections(), 'risk-assessment', fields),
          stepSets: [stepSet('new-ai-solution'), stepSet('external-data-transfer', stepFields)],
        });
      },
    });
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Act: external transfer = Yes', async () => {
      await form.openItem('Risk Assessment');
      await form.choose(/Will this solution involve external, third-party/, 'Yes');
    });
    await test.step('Assert: details and the STEP set appear', async () => {
      await expect(form.textbox('Countries involved')).toBeVisible();
      await expect(form.textbox('Third parties involved')).toBeVisible();
      await expect(form.textbox('Data residency requirements')).toBeVisible();
      await shown(form, 'External data transfer');
      await form.openItem('External data transfer');
      await expect(
        app.currentPage.getByText(
          'Because this involves external, third-party or cross-border data transfer, the following questions are required.'
        )
      ).toBeVisible();
      await expect(form.textbox('Geographic Scope')).toBeVisible();
      await expect(form.checkboxGroup('Compliance Frameworks Applicable')).toBeVisible();
      await expect(form.textbox('Jurisdiction')).toHaveCount(0);
    });

    await test.step('Act: Data Residency Requirements = Yes', async () => {
      await form.choose('Data Residency Requirements', 'Yes');
    });
    await test.step('Assert: Jurisdiction appears', async () => {
      await expect(form.textbox('Jurisdiction')).toBeVisible();
    });
  });

  test('[test] the money range shows the server error and Unknown disables the amounts', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) => {
        const cost = answers.estimated_cost as { min?: number; max?: number } | undefined;
        if (cost?.min !== undefined && cost.max === undefined) {
          return evaluation({ fieldErrors: { estimated_cost: 'RANGE_INCOMPLETE' } });
        }
        return evaluation();
      },
    });
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Act: a minimum without a maximum', async () => {
      await form.openItem('Funding Information');
      await form.moneyRangeInput('Estimated annual cost', 'Minimum').fill('1000');
      await form.headerTitle.click();
    });
    await test.step('Assert: the server error text', async () => {
      await expect(
        app.currentPage.getByText('Enter both values, or leave both empty')
      ).toBeVisible();
    });

    await test.step('Act: mark Unknown', async () => {
      await form.markMoneyUnknown('Estimated annual cost');
    });
    await test.step('Assert: both amounts are disabled', async () => {
      await expect(form.moneyRangeInput('Estimated annual cost', 'Minimum')).toBeDisabled();
      await expect(form.moneyRangeInput('Estimated annual cost', 'Maximum')).toBeDisabled();
    });
  });

  test('[test] a new form saves nothing until Save draft, then creates the draft once', async ({
    app,
    form,
    mocks,
    random,
  }) => {
    const control = await mockAiInitiativeForm(mocks);
    await app.open('/drafts/new?type=ai-initiative');

    await test.step('Assert: nothing is saved by opening the form', async () => {
      await expect(form.saveState).toHaveText('Not saved yet');
      expect(control.calls.create).toBe(0);
    });

    await test.step('Act: fill and save', async () => {
      await form.fill('Request name', random.requestName('ui-save'));
      await form.openItem('Problem Description');
      await form.fill('Business Problem', random.sentence());
      await form.saveDraft();
    });
    await test.step('Assert: one create, the saved state and the draft URL', async () => {
      expect(control.calls.create).toBe(1);
      await expect(form.saveState).toContainText('Last saved');
      await expect(app.currentPage).toHaveURL(/\/drafts\/d0000000-/);
    });
  });

  test('[test] an edited draft is auto-saved after the interval', async ({
    app,
    form,
    mocks,
    page,
    random,
  }) => {
    await page.clock.install();
    const control = await mockAiInitiativeForm(mocks);
    await app.open('/drafts/new?type=ai-initiative');

    await form.fill('Request name', random.requestName('ui-autosave'));
    await expect(form.saveState).toHaveText('Not saved yet');
    expect(control.calls.create).toBe(0);

    await test.step('Act: let the auto-save interval pass', async () => {
      await page.clock.fastForward(30_000);
      await expect.poll(() => control.calls.create).toBe(1);
      await expect(form.saveState).toContainText('Last saved');
      await expect(app.currentPage).toHaveURL(/\/drafts\/d0000000-/);
    });
  });

  test('[test] a save conflict tells the requester to reload', async ({ app, form, mocks }) => {
    await mockAiInitiativeForm(mocks);
    await app.open('/drafts/new?type=ai-initiative');
    await form.fill('Request name', '[test] ui-conflict');
    await form.saveDraft();
    await expect(app.currentPage).toHaveURL(/\/drafts\/d0000000-/);

    await mocks.problem('PUT', '/api/drafts/:id', {
      status: 409,
      code: 'VERSION_CONFLICT',
      title: 'Conflict',
    });
    await form.openItem('Problem Description');
    await form.fill('Business Problem', 'Changed after another window saved.');
    await form.saveDraft();

    await expect(
      app.currentPage.getByText('This draft changed in another window. Reload to see the latest.')
    ).toBeVisible();
    await expect(app.currentPage.getByRole('button', { name: 'Reload' })).toBeVisible();
  });
});

test.describe('AI Initiative review and submit (UI, mocked)', () => {
  test('[test] an Unknown cost is listed as outstanding and Submit stays disabled (B95)', async ({
    app,
    review,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      answers: { estimated_cost: { unknown: true } },
      evaluate: () =>
        evaluation({
          outstanding: [
            { item: 'funding-information', path: 'estimated_cost', code: 'UNKNOWN_ANSWER' },
          ],
          canAskStepOverride: true,
        }),
    });
    await app.open(`/drafts/${DRAFT_ID}/review`);

    await test.step('Assert: the Unknown answer and the administrator path', async () => {
      await expect(review.outstanding).toContainText('Estimated annual cost');
      await expect(review.outstanding).toContainText(
        'Unknown. An administrator can submit with it.'
      );
      await expect(
        app.currentPage.getByRole('button', { name: 'Ask an administrator' })
      ).toBeVisible();
    });

    await test.step('Assert: the requester cannot submit it', async () => {
      await expect(review.submitButton).toBeDisabled();
    });
  });

  test('[test] a complete review enables Submit and shows the Request ID', async ({
    app,
    review,
    submitted,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks);
    await app.open(`/drafts/${DRAFT_ID}/review`);

    await expect(review.outstanding).toHaveCount(0);
    await review.expectSubmitEnabled();
    await review.submit();

    await expect(submitted.requestIdText).toHaveText('TSA-1126-00001');
    await expect(submitted.requestTitle('[test] mocked request')).toBeVisible();
  });

  test('[test] a SUBMIT_BLOCKED answer replaces the outstanding list and keeps Submit disabled', async ({
    app,
    review,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks);
    await mocks.on('POST', '/api/drafts/:id/submit', () => ({
      status: 422,
      body: {
        status: 422,
        code: 'SUBMIT_BLOCKED',
        title: 'Unprocessable Content',
        detail: 'Some answers are missing or invalid.',
        fieldErrors: {},
        outstanding: [{ item: 'problem-description', path: 'business_problem', code: 'REQUIRED' }],
      },
    }));
    await app.open(`/drafts/${DRAFT_ID}/review`);
    await review.expectSubmitEnabled();
    await review.submitButton.click();

    await expect(review.outstanding).toContainText('Business Problem');
    await expect(review.submitButton).toBeDisabled();
  });

  test('[test] a failed save keeps the answers on the page', async ({ app, form, mocks }) => {
    await mockAiInitiativeForm(mocks);
    await app.open('/drafts/new?type=ai-initiative');
    await form.fill('Request name', '[test] ui-save-failed');
    await form.saveDraft();
    await expect(app.currentPage).toHaveURL(/\/drafts\/d0000000-/);

    await mocks.problem('PUT', '/api/drafts/:id', {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      title: 'Service unavailable',
    });
    await form.openItem('Problem Description');
    await form.fill('Business Problem', 'This answer must survive a failed save.');
    await form.saveDraft();

    await expect(
      app.currentPage.getByText('Your changes could not be saved. They are still on this page.')
    ).toBeVisible();
    await expect(form.textbox('Business Problem')).toHaveValue(
      'This answer must survive a failed save.'
    );
  });
});
