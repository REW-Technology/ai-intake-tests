import { expect, test } from '@/fixtures/ui.fixture';
import { aiInitiativeForm, evaluation, type FormShape, withFields } from '@/mocks';

import { mockAiInitiativeForm, mockRequestForm } from './ai-initiative.helpers';

/**
 * PDF 1.2 AC4: every field and section shows the guidance configured for it ("Request name" is the form's own
 * text; the KPI helps are the live release-8 configuration). The last test injects a section's and a field's help
 * into a clone of that form, proving the renderer shows whatever the configuration carries.
 */
type WithHelp = { help?: string | null };

test.describe('US 1.2 form guidance', () => {
  test('[test] AC4: each field shows its configured help', async ({ app, form, mocks, page }) => {
    const kpiFields = [
      'kpi_metric_name',
      'kpi_baseline',
      'kpi_target',
      'kpi_unit',
      'kpi_target_date',
      'kpi_method',
      'kpi_owner',
    ];
    const sections = withFields(evaluation().sections, 'kpi-definition', kpiFields);
    await mockAiInitiativeForm(mocks, { evaluate: () => evaluation({ sections }) });
    await app.open('/drafts/new?type=ai-initiative');

    await expect(
      page.getByText('A short name that you and the reviewers will recognize')
    ).toBeVisible();

    await form.openItem('KPI Definition');
    await page.getByRole('button', { name: 'Add KPI' }).click();
    await expect(page.getByText('How, how often, and from which data source')).toBeVisible();
    await expect(page.getByText('The person responsible for measurement')).toBeVisible();
  });

  test('[test] AC4: section and field guidance come from the form configuration', async ({
    app,
    form,
    mocks,
    page,
    random,
  }) => {
    const sectionHelp = random.sentence();
    const fieldHelp = random.sentence();
    const configured = structuredClone(aiInitiativeForm) as FormShape;
    (configured.sections[0] as FormShape['sections'][number] & WithHelp).help = sectionHelp;
    (
      configured.sections[0]!.fields[0] as FormShape['sections'][number]['fields'][number] &
        WithHelp
    ).help = fieldHelp;

    await mockRequestForm(
      mocks,
      configured,
      { key: 'ai-initiative', name: 'AI Initiative' },
      { evaluate: () => evaluation() }
    );
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('Problem Description');

    await expect(page.getByText(sectionHelp, { exact: true })).toBeVisible();
    await expect(page.getByText(fieldHelp, { exact: true })).toBeVisible();
  });
});
