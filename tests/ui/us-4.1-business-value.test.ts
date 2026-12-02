import { expect, test } from '@/fixtures/ui.fixture';
import { baseSections, evaluation, type EvaluationSectionShape } from '@/mocks';

import { DRAFT_ID, mockAiInitiativeForm } from './ai-initiative.helpers';

type Field = { key: string; kind: 'radio' | 'number' | 'textbox'; name: string };

const DRIVERS: { label: string; code: string; fields: Field[] }[] = [
  {
    label: 'Revenue Growth',
    code: 'REVENUE_GROWTH',
    fields: [
      { key: 'revenue_impact', kind: 'radio', name: 'Revenue Impact' },
      { key: 'revenue_impact_value', kind: 'number', name: 'Estimated revenue value' },
    ],
  },
  {
    label: 'Productivity Impact',
    code: 'PRODUCTIVITY_IMPACT',
    fields: [
      { key: 'productivity_impact_level', kind: 'radio', name: 'Productivity Impact Level' },
      { key: 'fte_hours_saved', kind: 'number', name: 'FTE hours saved estimate' },
    ],
  },
  {
    label: 'Cost Reduction',
    code: 'COST_REDUCTION',
    fields: [
      { key: 'annual_savings', kind: 'number', name: 'Estimated annual savings' },
      { key: 'annual_savings_description', kind: 'textbox', name: 'Savings description' },
    ],
  },
  {
    label: 'Risk Mitigation',
    code: 'RISK_MITIGATION',
    fields: [
      { key: 'risk_mitigation_level', kind: 'radio', name: 'Risk Mitigation Level' },
      { key: 'risk_mitigation_description', kind: 'textbox', name: 'Risk mitigation description' },
    ],
  },
  {
    label: 'Customer Experience',
    code: 'CUSTOMER_EXPERIENCE',
    fields: [
      { key: 'customer_impact_direction', kind: 'radio', name: 'Customer Impact Direction' },
      { key: 'customer_impact_description', kind: 'textbox', name: 'Customer impact description' },
    ],
  },
  {
    label: 'Strategic Alignment',
    code: 'STRATEGIC_ALIGNMENT',
    fields: [{ key: 'strategic_alignment', kind: 'textbox', name: 'Strategic Alignment' }],
  },
];

const FIELDS_BY_DRIVER = new Map(DRIVERS.map((driver) => [driver.code, driver.fields]));
const KPI_FIELDS = [
  'kpi_metric_name',
  'kpi_baseline',
  'kpi_target',
  'kpi_unit',
  'kpi_target_date',
  'kpi_method',
  'kpi_owner',
];

const withBusinessValue = (drivers: string[]): EvaluationSectionShape[] =>
  baseSections().map((section) =>
    section.key === 'business-value'
      ? {
          ...section,
          fields: [
            'value_drivers',
            ...drivers
              .flatMap((driver) => FIELDS_BY_DRIVER.get(driver) ?? [])
              .map((field) => field.key),
          ],
        }
      : section
  );

const fieldLocator = (
  page: import('@playwright/test').Page,
  form: import('@/ui/pages').RequestFormPage,
  field: Field
) =>
  field.kind === 'radio'
    ? form.radioGroup(field.name)
    : field.kind === 'number'
      ? page.getByRole('spinbutton', { name: field.name })
      : form.textbox(field.name);

test.describe('US 4.1 business value (UI, mocked)', () => {
  test('[test] each value driver shows only its own quantitative and qualitative fields', async ({
    app,
    form,
    mocks,
    page,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) =>
        evaluation({
          sections: withBusinessValue(
            Array.isArray(answers.value_drivers) ? answers.value_drivers.map(String) : []
          ),
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('Business Value');

    await test.step('Assert: no driver value fields show before a driver is picked', async () => {
      await expect(form.checkboxGroup('Primary Value Driver')).toBeVisible();
      await expect(page.getByRole('spinbutton', { name: 'Estimated annual savings' })).toHaveCount(
        0
      );
    });

    for (const driver of DRIVERS) {
      await test.step(`${driver.label}: shows its fields and hides them when cleared`, async () => {
        await form.check('Primary Value Driver', driver.label);
        for (const field of driver.fields) {
          await expect(fieldLocator(page, form, field).first()).toBeVisible();
        }

        await form.uncheck('Primary Value Driver', driver.label);
        for (const field of driver.fields) {
          await expect(fieldLocator(page, form, field).first()).toHaveCount(0);
        }
      });
    }

    await test.step('Assert: selecting two drivers shows both sets, and unchecking one keeps the other', async () => {
      await form.check('Primary Value Driver', 'Revenue Growth');
      await form.check('Primary Value Driver', 'Risk Mitigation');
      await expect(form.radioGroup('Revenue Impact')).toBeVisible();
      await expect(form.radioGroup('Risk Mitigation Level')).toBeVisible();

      await form.uncheck('Primary Value Driver', 'Revenue Growth');
      await expect(form.radioGroup('Revenue Impact')).toHaveCount(0);
      await expect(form.radioGroup('Risk Mitigation Level')).toBeVisible();
    });
  });

  test('[test] deselecting a driver clears the answer it held', async ({
    app,
    form,
    mocks,
    page,
  }) => {
    test.fail(
      true,
      'Known defect: deselecting a value driver keeps its hidden answer, so the old value reappears when the driver is reselected.'
    );
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) =>
        evaluation({
          sections: withBusinessValue(
            Array.isArray(answers.value_drivers) ? answers.value_drivers.map(String) : []
          ),
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('Business Value');

    await form.check('Primary Value Driver', 'Revenue Growth');
    const revenueValue = page.getByRole('spinbutton', { name: 'Estimated revenue value' });
    await revenueValue.fill('123456');

    await form.uncheck('Primary Value Driver', 'Revenue Growth');
    await form.check('Primary Value Driver', 'Revenue Growth');

    await expect(page.getByRole('spinbutton', { name: 'Estimated revenue value' })).toHaveValue('');
  });

  test('[test] the KPI group adds, labels and removes repeatable entries', async ({
    app,
    form,
    mocks,
    page,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: () =>
        evaluation({
          sections: baseSections().map((section) =>
            section.key === 'kpi-definition'
              ? { ...section, fields: ['kpis', ...KPI_FIELDS] }
              : section
          ),
        }),
    });
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('KPI Definition');

    await test.step('Assert: the empty group offers Add KPI', async () => {
      await expect(form.kpiGroup).toBeVisible();
      await expect(form.kpiGroup.getByRole('button', { name: 'Add KPI' })).toBeVisible();
    });

    await form.addKpi();
    await form.kpiGroup.getByRole('button', { name: 'Add KPI' }).click();
    await expect(page.getByText('Entry 2', { exact: true })).toBeVisible();

    await test.step('Assert: an entry has every KPI field', async () => {
      await expect(
        form.kpiGroup.getByRole('textbox', { name: 'Metric Name' }).first()
      ).toBeVisible();
      await expect(
        form.kpiGroup.getByRole('spinbutton', { name: 'Baseline Value' }).first()
      ).toBeVisible();
      await expect(
        form.kpiGroup.getByRole('spinbutton', { name: 'Target Value' }).first()
      ).toBeVisible();
      await expect(
        form.kpiGroup.getByRole('textbox', { name: 'Unit', exact: true }).first()
      ).toBeVisible();
      await expect(form.kpiGroup.getByRole('group', { name: 'Target Date' }).first()).toBeVisible();
      await expect(
        form.kpiGroup.getByRole('textbox', { name: 'Measurement Method' }).first()
      ).toBeVisible();
      await expect(
        form.kpiGroup.getByRole('combobox', { name: 'Metric Owner' }).first()
      ).toBeVisible();
    });

    await form.kpiGroup.getByRole('button', { name: 'Remove entry 2' }).click();
    await expect(page.getByText('Entry 1', { exact: true })).toBeVisible();
    await expect(page.getByText('Entry 2', { exact: true })).toHaveCount(0);
  });

  test('[test] a missing KPI marks the section Incomplete and blocks Submit', async ({
    app,
    form,
    mocks,
    review,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) =>
        Array.isArray(answers.kpis) && answers.kpis.length > 0
          ? evaluation()
          : evaluation({
              outstanding: [{ item: 'kpi-definition', path: 'kpis', code: 'REQUIRED' }],
            }),
    });
    await app.open(`/drafts/${DRAFT_ID}`);
    await expect.poll(() => form.stepperText('KPI Definition')).toContain('Incomplete');
    await form.openReview();

    await expect(review.submitButton).toBeDisabled();
    await expect(review.outstanding).toContainText(/KPI/i);
  });
});
