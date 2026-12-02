import { expect, test } from '@/fixtures/api.fixture';

import { requestAnswers, scopeReportText, waitForScopeReport } from './support/compliance';
import {
  baseAnswers,
  createDraft,
  evaluate,
  formOf,
  type FormSection,
  paths,
  problemCode,
  REQUEST_TYPES,
  seed,
  submitDraft,
} from './support/request-types';

const BUSINESS_VALUE = 'business-value';
const KPI_DEFINITION = 'kpi-definition';

const fieldOf = (section: FormSection, key: string) => {
  const field = section.fields.find((candidate) => candidate.key === key);
  if (!field) throw new Error(`No field ${key}.`);
  return field;
};

test.describe('US 4.1 capture business value (API)', () => {
  test('[test] every request type makes Business Value and at least one KPI mandatory before submit', async ({
    api,
    random,
  }) => {
    for (const type of REQUEST_TYPES) {
      const values = await seed(api, type.key);
      const form = await formOf(api, type.key);
      const business = form.sections.find((section) => section.key === BUSINESS_VALUE);
      const kpi = form.sections.find((section) => section.key === KPI_DEFINITION);
      expect(business?.mandatory, `${type.key} Business Value`).toBe(true);
      expect(kpi?.mandatory, `${type.key} KPI Definition`).toBe(true);

      const drivers = fieldOf(business!, 'value_drivers');
      expect(drivers.type).toBe('MULTI_SELECT');
      expect(drivers.required).toBe(true);
      expect(drivers.options.map((option) => option.label).sort()).toEqual([
        'Cost Reduction',
        'Customer Experience',
        'Productivity Impact',
        'Revenue Growth',
        'Risk Mitigation',
        'Strategic Alignment',
      ]);

      const group = fieldOf(kpi!, 'kpis');
      expect(group.type).toBe('REPEATABLE_GROUP');
      expect(group.required).toBe(true);
      expect(group.fields?.map((field) => field.key).sort()).toEqual([
        'kpi_baseline',
        'kpi_method',
        'kpi_metric_name',
        'kpi_owner',
        'kpi_target',
        'kpi_target_date',
        'kpi_unit',
      ]);

      const answers = baseAnswers(type.key, values);
      const missingKpi = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-us4-no-kpi`),
        { ...answers, kpis: undefined }
      );
      expect(paths(missingKpi.evaluation)).toEqual(['kpis:REQUIRED']);
      const blocked = await submitDraft(api, missingKpi.id, missingKpi.version);
      expect(blocked.status(), `${type.key} no KPI`).toBe(422);
      expect(await problemCode(blocked)).toBe('SUBMIT_BLOCKED');

      const missingDriver = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-us4-no-driver`),
        { ...answers, value_drivers: [] }
      );
      expect(paths(missingDriver.evaluation)).toContain('value_drivers:REQUIRED');
      const noDriver = await submitDraft(api, missingDriver.id, missingDriver.version);
      expect(noDriver.status(), `${type.key} no driver`).toBe(422);
      expect(await problemCode(noDriver)).toBe('SUBMIT_BLOCKED');
    }
  });

  test('[test] the driver fields keep their quantitative and qualitative shapes and combine', async ({
    api,
    random,
  }) => {
    const values = await seed(api, 'ai-initiative');
    const form = await formOf(api, 'ai-initiative');
    const business = form.sections.find((section) => section.key === BUSINESS_VALUE);
    expect(business).toBeDefined();

    await test.step('Assert: the field types the release gives each driver and KPI', async () => {
      expect(fieldOf(business!, 'revenue_impact').type).toBe('SELECT');
      expect(fieldOf(business!, 'revenue_impact_value').type).toBe('NUMBER');
      expect(fieldOf(business!, 'revenue_impact_value').unit).toBe('$');
      expect(fieldOf(business!, 'fte_hours_saved').type).toBe('NUMBER');
      expect(fieldOf(business!, 'fte_hours_saved').unit).toBe('hours');
      expect(fieldOf(business!, 'annual_savings').type).toBe('NUMBER');
      expect(fieldOf(business!, 'annual_savings_description').type).toBe('LONG_TEXT');
      expect(fieldOf(business!, 'risk_mitigation_description').type).toBe('LONG_TEXT');
      expect(fieldOf(business!, 'customer_impact_direction').type).toBe('SELECT');
      expect(
        fieldOf(business!, 'customer_impact_direction').options.map((option) => option.value)
      ).toEqual(['POSITIVE', 'NEGATIVE']);
      expect(fieldOf(business!, 'strategic_alignment').type).toBe('LONG_TEXT');
    });

    const answers = baseAnswers('ai-initiative', values);
    const draft = await createDraft(
      api,
      'ai-initiative',
      values,
      random.requestName('api-us4-drivers'),
      answers
    );
    const revenue = { revenue_impact: 'INCREASE' as const, revenue_impact_value: 150_000 };
    const risk = {
      risk_mitigation_level: 'HIGH' as const,
      risk_mitigation_description: 'Lower audit risk.',
    };
    const twoDrivers = {
      ...answers,
      value_drivers: ['REVENUE_GROWTH', 'RISK_MITIGATION'],
      ...revenue,
    };

    await test.step('Assert: selecting two drivers requires the union of their fields', async () => {
      const partial = await evaluate(api, draft.id, random.requestName('us4-union'), twoDrivers);
      expect(paths(partial)).toEqual(
        ['risk_mitigation_level', 'risk_mitigation_description']
          .map((field) => `${field}:REQUIRED`)
          .sort()
      );

      const complete = await evaluate(api, draft.id, random.requestName('us4-union-ok'), {
        ...twoDrivers,
        ...risk,
      });
      expect(paths(complete)).toEqual([]);
      expect(complete.fieldErrors).toEqual({});
    });

    await test.step('Assert: clearing the drivers clears their field requirements', async () => {
      const none = await evaluate(api, draft.id, random.requestName('us4-no-driver'), {
        ...answers,
        value_drivers: [],
      });
      expect(paths(none)).toEqual(['value_drivers:REQUIRED']);
      const shown = none.sections.find((section) => section.key === BUSINESS_VALUE);
      expect(shown?.fields).toEqual(['value_drivers', 'strategic_alignment']);
    });
  });

  test('[test] the reviewer and the Scope Summary Report carry the Business Value answers and every KPI', async ({
    api,
    as,
    random,
  }) => {
    test.setTimeout(150_000);
    const values = await seed(api, 'ai-initiative');
    const revenue = random.int(20_000, 900_000);
    const risk = random.sentence();
    const customer = random.sentence();
    const strategic = random.sentence();
    const firstKpi = {
      kpi_metric_name: random.words(3),
      kpi_baseline: random.int(0, 100),
      kpi_target: random.int(101, 10_000),
      kpi_unit: random.pick(['%', 'requests', 'days']),
      kpi_target_date: random.futureDate(30, 500).toISOString().slice(0, 10),
      kpi_method: random.sentence(),
      kpi_owner: values.owner,
    };
    const secondKpi = {
      kpi_metric_name: random.words(3),
      kpi_baseline: random.int(0, 50),
      kpi_target: random.int(51, 5_000),
      kpi_unit: random.pick(['users', 'hours', 'cases']),
      kpi_target_date: random.futureDate(30, 500).toISOString().slice(0, 10),
      kpi_method: random.sentence(),
      kpi_owner: values.owner,
    };
    const answers = {
      ...baseAnswers('ai-initiative', values),
      value_drivers: [
        'REVENUE_GROWTH',
        'RISK_MITIGATION',
        'CUSTOMER_EXPERIENCE',
        'STRATEGIC_ALIGNMENT',
      ],
      revenue_impact: 'INCREASE',
      revenue_impact_value: revenue,
      risk_mitigation_level: 'HIGH',
      risk_mitigation_description: risk,
      customer_impact_direction: 'POSITIVE',
      customer_impact_description: customer,
      strategic_alignment: strategic,
      kpis: [firstKpi, secondKpi],
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'LOW',
      security_impact_justification: random.sentence(),
    };
    const draft = await createDraft(
      api,
      'ai-initiative',
      values,
      random.requestName('api-us4-report'),
      answers
    );
    expect(draft.evaluation.outstanding).toEqual([]);
    const response = await submitDraft(api, draft.id, draft.version);
    expect(response.status()).toBe(200);

    const reviewer = await as('reviewerTech');
    const stored = await requestAnswers(reviewer, draft.id);

    await test.step('Assert: the reviewer sees Business Value and KPI Definition with the answers', async () => {
      expect(stored.evaluation.sections.map((section) => section.key)).toEqual(
        expect.arrayContaining([BUSINESS_VALUE, KPI_DEFINITION])
      );
      expect(stored.answers.value_drivers).toEqual([
        'REVENUE_GROWTH',
        'RISK_MITIGATION',
        'CUSTOMER_EXPERIENCE',
        'STRATEGIC_ALIGNMENT',
      ]);
      expect(stored.answers.revenue_impact_value).toBe(revenue);
      expect(stored.answers.risk_mitigation_description).toBe(risk);
      expect(stored.answers.customer_impact_description).toBe(customer);
      expect(stored.answers.strategic_alignment).toBe(strategic);
      expect(stored.answers.kpis).toEqual([firstKpi, secondKpi]);
    });

    await test.step('Assert: the Scope Summary Report has the value answers and both KPIs', async () => {
      const report = await waitForScopeReport(reviewer, draft.id);
      const text = await scopeReportText(reviewer, draft.id, report.versions[0]!.version);
      for (const value of [risk, customer, strategic]) expect(text).toContain(value);
      expect(text).toContain('Business Value');
      expect(text).toContain('Estimated revenue value');
      expect(text).toContain('Risk mitigation description');
      expect(text).toContain('Customer impact description');
      expect(text).toContain('KPIs');
      expect(text).toContain('KPI 1');
      expect(text).toContain('KPI 2');
      for (const kpi of [firstKpi, secondKpi]) {
        expect(text).toContain(kpi.kpi_metric_name);
        expect(text).toContain(kpi.kpi_method);
        expect(text).toContain(kpi.kpi_unit);
      }
      expect(text).toContain('Metric owner');
    });
  });

  test('[test] quantitative and qualitative answers survive storage and the report intact', async ({
    api,
    as,
    random,
  }) => {
    test.setTimeout(150_000);
    const values = await seed(api, 'ai-initiative');
    const revenue = random.int(1_000_000, 9_000_000);
    const fteHours = random.int(100, 900);
    const savings = 'Résumé — café € and “quotes”.\nLine two: naïve façade and <b>not markup</b>.';
    const risk = 'Lower audit risk.\nSecond risk line.';
    const customer = 'Customers save time.\nRetention improves.';
    const strategic = 'Aligns with the €5M programme.\nSecond strategic line.';
    const firstKpi = {
      kpi_metric_name: random.words(3),
      kpi_baseline: random.int(0, 100),
      kpi_target: random.int(101, 10_000),
      kpi_unit: random.pick(['%', 'requests', 'days']),
      kpi_target_date: random.futureDate(30, 500).toISOString().slice(0, 10),
      kpi_method: random.sentence(),
      kpi_owner: values.owner,
    };
    const secondKpi = {
      kpi_metric_name: random.words(3),
      kpi_baseline: random.int(0, 50),
      kpi_target: random.int(51, 5_000),
      kpi_unit: random.pick(['users', 'hours', 'cases']),
      kpi_target_date: random.futureDate(30, 500).toISOString().slice(0, 10),
      kpi_method: random.sentence(),
      kpi_owner: values.owner,
    };
    const answers = {
      ...baseAnswers('ai-initiative', values),
      value_drivers: [
        'REVENUE_GROWTH',
        'PRODUCTIVITY_IMPACT',
        'COST_REDUCTION',
        'RISK_MITIGATION',
        'CUSTOMER_EXPERIENCE',
        'STRATEGIC_ALIGNMENT',
      ],
      revenue_impact: 'INCREASE',
      revenue_impact_value: revenue,
      productivity_impact_level: 'HIGH',
      fte_hours_saved: fteHours,
      annual_savings: 42_000,
      annual_savings_description: savings,
      risk_mitigation_level: 'HIGH',
      risk_mitigation_description: risk,
      customer_impact_direction: 'POSITIVE',
      customer_impact_description: customer,
      strategic_alignment: strategic,
      kpis: [firstKpi, secondKpi],
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'LOW',
      security_impact_justification: random.sentence(),
    };
    const draft = await createDraft(
      api,
      'ai-initiative',
      values,
      random.requestName('api-us4-integrity'),
      answers
    );
    expect(draft.evaluation.outstanding).toEqual([]);
    const response = await submitDraft(api, draft.id, draft.version);
    expect(response.status()).toBe(200);

    const reviewer = await as('reviewerTech');
    const stored = await requestAnswers(reviewer, draft.id);
    const requesterStored = await requestAnswers(api, draft.id);

    await test.step('Assert: every qualitative answer keeps its text, line breaks and unicode', async () => {
      for (const storedAnswers of [stored.answers, requesterStored.answers]) {
        expect(storedAnswers.annual_savings_description).toBe(savings);
        expect(storedAnswers.risk_mitigation_description).toBe(risk);
        expect(storedAnswers.customer_impact_description).toBe(customer);
        expect(storedAnswers.strategic_alignment).toBe(strategic);
      }
    });

    await test.step('Assert: numeric answers stay numbers, not formatted strings', async () => {
      expect(stored.answers.revenue_impact_value).toBe(revenue);
      expect(stored.answers.fte_hours_saved).toBe(fteHours);
      expect(stored.answers.annual_savings).toBe(42_000);
      expect(stored.answers.kpis).toEqual([firstKpi, secondKpi]);
    });

    await test.step('Assert: the report carries the same values without truncation or escaping', async () => {
      const report = await waitForScopeReport(reviewer, draft.id);
      const text = await scopeReportText(reviewer, draft.id, report.versions[0]!.version);
      for (const value of [savings, risk, customer, strategic]) {
        const collapsed = value.replace(/\s+/g, ' ');
        expect(text).toContain(collapsed);
      }
      expect(text).toContain(revenue.toLocaleString('en-US'));
      expect(text).toContain(String(fteHours));
      expect(text).not.toContain('&lt;b&gt;');
    });
  });
});
