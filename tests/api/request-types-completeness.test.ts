import { expect, test } from '@/fixtures/api.fixture';

import type { Answers } from './support/ai-initiative';
import {
  REQUEST_TYPES,
  baseAnswers,
  createDraft,
  evaluate,
  formOf,
  paths,
  problemCode,
  seed,
  submitDraft,
} from './support/request-types';

const drop = (answers: Answers, ...keys: string[]): Answers => {
  const copy = { ...answers };
  for (const key of keys) delete copy[key];
  return copy;
};

test.describe('All request types — complete creation (API)', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: every base field is complete and the request submits`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const form = await formOf(api, type.key);
      const answers = baseAnswers(type.key, values);
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-complete`),
        answers
      );

      await test.step('Assert: the form and evaluation expose the configured sections', async () => {
        const evaluated = new Set(draft.evaluation.sections.map((view) => view.key));
        for (const section of form.sections) {
          if (section.key === 'step-questionnaire') {
            expect(evaluated.has(section.key), section.key).toBe(false);
          } else if (section.key === 'vendor-information') {
            expect(evaluated.has(section.key), section.key).toBe(
              type.key === 'technology-procurement'
            );
          } else {
            expect(evaluated.has(section.key), section.key).toBe(true);
          }
        }
      });

      await test.step('Assert: no outstanding item or field error', async () => {
        expect(draft.evaluation.outstanding).toEqual([]);
        expect(draft.evaluation.fieldErrors).toEqual({});
      });

      await test.step('Assert: submit returns a Request ID', async () => {
        const response = await submitDraft(api, draft.id, draft.version);
        expect(response.status()).toBe(200);
        const body = (await response.json()) as { requestNo: string; status: string };
        expect(body.requestNo).toMatch(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
        expect(body.status).toBe('UNDER_REVIEW');
      });
    });
  }
});

test.describe('All request types — mandatory and optional sections (API)', () => {
  const removedFields = {
    feasibility: ['own_hosting', 'central_engineering'],
    'systems-involved': ['systems_involved', 'new_integration_needed'],
    'data-dependencies': ['data_dependencies'],
    'funding-information': [
      'funding_source',
      'funded_by',
      'cost_center',
      'estimated_cost',
      'cost_capped',
      'delivery_timeline',
    ],
  } as const;

  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: optional sections can be empty, mandatory ones cannot`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const form = await formOf(api, type.key);
      const answers = baseAnswers(type.key, values);
      const withoutOptionalSections = drop(answers, ...Object.values(removedFields).flat());
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-optional`),
        withoutOptionalSections
      );

      const expected = form.sections
        .filter((section) => section.mandatory && section.key in removedFields)
        .flatMap((section) => removedFields[section.key as keyof typeof removedFields])
        .map((field) => `${field}:REQUIRED`)
        .sort();
      expect(paths(draft.evaluation)).toEqual(expected);
    });
  }
});

test.describe('All request types — every visible base field (API)', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: required fields are outstanding and optional fields are not`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const form = await formOf(api, type.key);
      const sections = new Map(form.sections.map((section) => [section.key, section]));
      const kpiKeys = new Set(
        form.sections
          .flatMap((section) => section.fields)
          .find((field) => field.key === 'kpis')
          ?.fields?.map((field) => field.key) ?? []
      );
      const answers = baseAnswers(type.key, values);
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-fields`),
        answers
      );

      for (const view of draft.evaluation.sections) {
        const definition = sections.get(view.key);
        if (!definition) throw new Error(`No form section "${view.key}" for ${type.key}.`);

        for (const field of view.fields) {
          if (field === 'kpis' || kpiKeys.has(field)) continue;
          const withoutField = drop(answers, field);
          const result = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-${field}`),
            withoutField
          );
          const fieldDefinition = definition.fields.find((candidate) => candidate.key === field);
          const required = `${field}:REQUIRED`;
          if (definition.mandatory && fieldDefinition?.required) {
            expect(paths(result), `${type.key}.${view.key}.${field}`).toContain(required);
          } else {
            expect(paths(result), `${type.key}.${view.key}.${field}`).not.toContain(required);
          }
        }
      }
    });
  }
});

test.describe('All request types — Business Value branches (API)', () => {
  const driverFields: Record<string, { visible: string[]; answers: Answers }> = {
    REVENUE_GROWTH: {
      visible: ['revenue_impact', 'revenue_impact_value'],
      answers: { revenue_impact: 'INCREASE', revenue_impact_value: 5000 },
    },
    PRODUCTIVITY_IMPACT: {
      visible: ['productivity_impact_level', 'fte_hours_saved'],
      answers: { productivity_impact_level: 'HIGH', fte_hours_saved: 100 },
    },
    COST_REDUCTION: {
      visible: ['annual_savings', 'annual_savings_description'],
      answers: { annual_savings: 2500, annual_savings_description: 'Less manual handling.' },
    },
    RISK_MITIGATION: {
      visible: ['risk_mitigation_level', 'risk_mitigation_description'],
      answers: { risk_mitigation_level: 'HIGH', risk_mitigation_description: 'Less manual error.' },
    },
    CUSTOMER_EXPERIENCE: {
      visible: ['customer_impact_direction', 'customer_impact_description'],
      answers: { customer_impact_direction: 'POSITIVE', customer_impact_description: 'Faster.' },
    },
    // Strategic Alignment is mandatory on every request, so it is a base answer, not a driver-only field.
    STRATEGIC_ALIGNMENT: {
      visible: [],
      answers: {},
    },
  };
  const conditional = Object.values(driverFields).flatMap((entry) => entry.visible);

  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: every value driver shows and requires its own fields`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-drivers`),
        baseAnswers(type.key, values)
      );

      for (const [driver, entry] of Object.entries(driverFields)) {
        await test.step(`Assert: ${driver}`, async () => {
          const answers = drop(
            { ...baseAnswers(type.key, values), value_drivers: [driver] },
            ...conditional
          );
          const view = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-${driver}`),
            answers
          );

          for (const field of entry.visible) {
            const section = view.sections.find((candidate) => candidate.fields.includes(field));
            expect(section, `${driver}.${field}`).toBeDefined();
          }
          expect(paths(view)).toEqual(entry.visible.map((field) => `${field}:REQUIRED`).sort());

          const answered = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-${driver}-answered`),
            { ...answers, ...entry.answers }
          );
          expect(answered.outstanding).toEqual([]);
          expect(answered.fieldErrors).toEqual({});
        });
      }
    });
  }
});

test.describe('All request types — conditional STEP sets (API)', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: has_ai, sensitive, external, vendor, integration and high-funding branches`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const answers = baseAnswers(type.key, values);
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-conditions`),
        answers
      );

      await test.step('Assert: has_ai and New AI solution', async () => {
        if (!type.hasAiQuestion) {
          const view = await evaluate(api, draft.id, random.requestName(`${type.key}-has-ai`), {
            ...answers,
            has_ai: true,
          });
          expect(
            view.sections.find((section) => section.key === 'problem-description')?.fields
          ).not.toContain('has_ai');
          expect(view.outstanding).toEqual([]);
          return;
        }

        const withoutAi = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-has-ai-no`),
          { ...answers, has_ai: false }
        );
        expect(withoutAi.stepSets.map((set) => set.key)).not.toContain('new-ai-solution');
        expect(withoutAi.outstanding).toEqual([]);

        const withAi = await evaluate(api, draft.id, random.requestName(`${type.key}-has-ai-yes`), {
          ...answers,
          has_ai: true,
        });
        expect(withAi.stepSets.map((set) => set.key)).toContain('new-ai-solution');
        expect(paths(withAi)).toEqual(['ai_type:REQUIRED', 'ai_usage_description:REQUIRED']);

        const answered = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-has-ai-answered`),
          {
            ...answers,
            has_ai: true,
            ai_usage_description: 'Summarise requests.',
            ai_type: 'PREDICTIVE',
          }
        );
        expect(answered.outstanding).toEqual([]);
      });

      await test.step('Assert: reuse and data sensitivity', async () => {
        const reuse = await evaluate(api, draft.id, random.requestName(`${type.key}-reuse`), {
          ...answers,
          reuse_none_identified: false,
        });
        expect(paths(reuse)).toEqual(['reuse_opportunities:REQUIRED']);

        for (const sensitivity of ['PUBLIC', 'INTERNAL']) {
          const view = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-${sensitivity}`),
            { ...answers, data_sensitivity: sensitivity }
          );
          expect(view.stepSets.map((set) => set.key)).not.toContain('sensitive-data');
          expect(view.outstanding).toEqual([]);
        }

        for (const sensitivity of ['CONFIDENTIAL', 'RESTRICTED']) {
          const view = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-${sensitivity}`),
            { ...answers, data_sensitivity: sensitivity }
          );
          expect(view.stepSets.map((set) => set.key)).toContain('sensitive-data');
          expect(paths(view)).toEqual([
            'security_impact:REQUIRED',
            'security_impact_justification:REQUIRED',
          ]);

          const answered = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-${sensitivity}-answered`),
            {
              ...answers,
              data_sensitivity: sensitivity,
              security_impact: 'LOW',
              security_impact_justification: 'Encrypted at rest and in transit.',
            }
          );
          expect(answered.outstanding).toEqual([]);
        }
      });

      await test.step('Assert: external transfer and residency', async () => {
        const transfer = {
          ...answers,
          external_data_transfer: true,
          transfer_countries: 'Germany, US',
          transfer_third_parties: 'Example Vendor',
          transfer_data_residency: 'EU only',
          geographic_scope: 'EU',
          compliance_frameworks: ['GDPR'],
        };
        const withoutDetails = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-transfer`),
          { ...answers, external_data_transfer: true }
        );
        expect(withoutDetails.stepSets.map((set) => set.key)).toContain('external-data-transfer');
        expect(paths(withoutDetails)).toEqual([
          'compliance_frameworks:REQUIRED',
          'data_residency_required:REQUIRED',
          'geographic_scope:REQUIRED',
          'transfer_countries:REQUIRED',
          'transfer_data_residency:REQUIRED',
          'transfer_third_parties:REQUIRED',
        ]);

        const residency = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-transfer-residency`),
          { ...transfer, data_residency_required: true }
        );
        expect(paths(residency)).toEqual(['data_residency_jurisdiction:REQUIRED']);

        for (const residencyRequired of [false, true]) {
          const answered = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-transfer-answered`),
            {
              ...transfer,
              data_residency_required: residencyRequired,
              ...(residencyRequired ? { data_residency_jurisdiction: 'Germany' } : {}),
            }
          );
          expect(answered.outstanding).toEqual([]);
        }

        const off = await evaluate(api, draft.id, random.requestName(`${type.key}-transfer-off`), {
          ...answers,
          external_data_transfer: false,
        });
        expect(off.stepSets.map((set) => set.key)).not.toContain('external-data-transfer');
        expect(off.outstanding).toEqual([]);
      });

      await test.step('Assert: third party vendor branches', async () => {
        const withoutVendor = drop(answers, 'vendor_name', 'vendor_already_approved');
        for (const approved of ['NO', 'NOT_SURE']) {
          const view = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-vendor-${approved}`),
            { ...withoutVendor, third_party: true, vendor_already_approved: approved }
          );
          expect(view.sections.map((section) => section.key)).toContain('vendor-information');
          expect(view.stepSets.map((set) => set.key)).toContain('new-vendor');
          expect(paths(view)).toEqual([
            'vendor_contract_status:REQUIRED',
            'vendor_name:REQUIRED',
            'vendor_procurement_stage:REQUIRED',
          ]);

          const answered = await evaluate(
            api,
            draft.id,
            random.requestName(`${type.key}-vendor-${approved}-answered`),
            {
              ...withoutVendor,
              third_party: true,
              vendor_already_approved: approved,
              vendor_name: 'Example Vendor',
              vendor_contract_status: 'In negotiation',
              vendor_procurement_stage: 'Legal review',
            }
          );
          expect(answered.outstanding).toEqual([]);
        }

        const approved = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-vendor-approved`),
          {
            ...answers,
            third_party: true,
            vendor_already_approved: 'YES',
            vendor_name: 'Example Vendor',
          }
        );
        expect(approved.stepSets.map((set) => set.key)).not.toContain('new-vendor');
        expect(approved.outstanding).toEqual([]);
      });

      await test.step('Assert: zero-question new integration still routes', async () => {
        const view = await evaluate(api, draft.id, random.requestName(`${type.key}-integration`), {
          ...answers,
          new_integration_needed: 'YES',
        });
        expect(view.stepSets.map((set) => set.key)).not.toContain('new-integration');
        expect(view.outstanding).toEqual([]);

        for (const value of ['YES', 'NOT_SURE']) {
          const triggered = await createDraft(
            api,
            type.key,
            values,
            random.requestName(`${type.key}-integration-${value}`),
            { ...answers, new_integration_needed: value }
          );
          const response = await submitDraft(api, triggered.id, triggered.version);
          expect(response.status()).toBe(200);
          const body = (await response.json()) as { reviewAreas: { key: string }[] };
          const areas = body.reviewAreas.map((area) => area.key);
          expect(areas, value).toContain('enterprise-architecture');
          if (type.key === 'system-integration') expect(areas, value).toContain('integration');
        }
      });

      await test.step('Assert: zero-question high funding still routes', async () => {
        const high = await createDraft(
          api,
          type.key,
          values,
          random.requestName(`${type.key}-high-funding`),
          { ...answers, estimated_cost: { min: 60_000, max: 100_000, currency: 'USD' } }
        );
        const response = await submitDraft(api, high.id, high.version);
        expect(response.status()).toBe(200);
        const body = (await response.json()) as { reviewAreas: { key: string }[] };
        expect(body.reviewAreas.map((area) => area.key)).toContain('finance');

        const grows = await createDraft(
          api,
          type.key,
          values,
          random.requestName(`${type.key}-grows`),
          { ...answers, cost_capped: 'GROWS' }
        );
        const growsResponse = await submitDraft(api, grows.id, grows.version);
        const growsBody = (await growsResponse.json()) as { reviewAreas: { key: string }[] };
        expect(growsBody.reviewAreas.map((area) => area.key)).toContain('finance');

        const low = await createDraft(
          api,
          type.key,
          values,
          random.requestName(`${type.key}-low-funding`),
          answers
        );
        const lowResponse = await submitDraft(api, low.id, low.version);
        expect(lowResponse.status()).toBe(200);
        const lowBody = (await lowResponse.json()) as { reviewAreas: { key: string }[] };
        expect(lowBody.reviewAreas.map((area) => area.key)).not.toContain('finance');
      });
    });
  }
});

test.describe('All request types — configured options (API)', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: every configured option value is accepted`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const form = await formOf(api, type.key);
      const answers = baseAnswers(type.key, values);
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-options`),
        answers
      );

      for (const section of form.sections) {
        for (const field of section.fields) {
          if (field.options.length === 0) continue;
          for (const option of field.options) {
            const value = field.type === 'MULTI_SELECT' ? [option.value] : option.value;
            const view = await evaluate(
              api,
              draft.id,
              random.requestName(`${type.key}-${field.key}-${option.value}`),
              { ...answers, [field.key]: value }
            );
            expect(view.fieldErrors[field.key], `${field.key}=${option.value}`).toBeUndefined();
          }
        }
      }
    });
  }
});

test.describe('All request types — field validation (API)', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: KPI, money, dates, multi-select and reference rules`, async ({
      api,
      random,
    }) => {
      const values = await seed(api, type.key);
      const answers = baseAnswers(type.key, values);
      const draft = await createDraft(
        api,
        type.key,
        values,
        random.requestName(`${type.key}-validation`),
        answers
      );

      await test.step('Assert: the KPI group and its entry fields', async () => {
        const missing = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-kpi-missing`),
          drop(answers, 'kpis')
        );
        expect(paths(missing)).toEqual(['kpis:REQUIRED']);

        const empty = await evaluate(api, draft.id, random.requestName(`${type.key}-kpi-empty`), {
          ...answers,
          kpis: [{}],
        });
        expect(paths(empty)).toEqual(
          [
            'kpis[0].kpi_baseline',
            'kpis[0].kpi_metric_name',
            'kpis[0].kpi_method',
            'kpis[0].kpi_owner',
            'kpis[0].kpi_target',
            'kpis[0].kpi_target_date',
            'kpis[0].kpi_unit',
          ]
            .map((path) => `${path}:REQUIRED`)
            .sort()
        );
      });

      await test.step('Assert: money range errors', async () => {
        const cases: [string, Answers, string][] = [
          ['one side', { min: 1000, currency: 'USD' }, 'RANGE_INCOMPLETE'],
          ['inverted', { min: 2000, max: 1000, currency: 'USD' }, 'RANGE_INVALID'],
          ['negative', { min: -1, max: 100, currency: 'USD' }, 'VALUE_INVALID'],
          ['wrong currency', { min: 1, max: 2, currency: 'EUR' }, 'VALUE_INVALID'],
          ['no currency', { min: 1, max: 2 }, 'VALUE_INVALID'],
          ['unknown with amounts', { unknown: true, min: 1 }, 'VALUE_INVALID'],
        ];
        for (const [label, cost, code] of cases) {
          const view = await evaluate(api, draft.id, random.requestName(`${type.key}-money`), {
            ...answers,
            estimated_cost: cost,
          });
          expect(view.fieldErrors.estimated_cost, label).toBe(code);
        }
      });

      await test.step('Assert: delivery timeline errors', async () => {
        const startOnly = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-date-one`),
          { ...answers, delivery_timeline: { start: '2027-01-01' } }
        );
        const fundingRequired = ['ai-initiative', 'technology-procurement'].includes(type.key);
        expect(paths(startOnly)).toEqual(fundingRequired ? ['delivery_timeline:REQUIRED'] : []);

        const reversed = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-date-reversed`),
          { ...answers, delivery_timeline: { start: '2027-12-31', end: '2027-01-01' } }
        );
        expect(reversed.fieldErrors.delivery_timeline).toBe('RANGE_INVALID');

        const invalid = await evaluate(
          api,
          draft.id,
          random.requestName(`${type.key}-date-invalid`),
          { ...answers, delivery_timeline: { start: 'not-a-date', end: '2027-01-01' } }
        );
        expect(invalid.fieldErrors.delivery_timeline).toBe('VALUE_INVALID');
      });

      await test.step('Assert: multi-select, option and reference errors', async () => {
        const empty = await evaluate(api, draft.id, random.requestName(`${type.key}-multi-empty`), {
          ...answers,
          value_drivers: [],
        });
        expect(paths(empty)).toEqual(['value_drivers:REQUIRED']);

        for (const valueDrivers of [['COST_REDUCTION', 'COST_REDUCTION'], ['NOT_A_DRIVER']]) {
          const view = await evaluate(api, draft.id, random.requestName(`${type.key}-multi-bad`), {
            ...answers,
            value_drivers: valueDrivers,
          });
          expect(view.fieldErrors.value_drivers).toBe('VALUE_INVALID');
        }

        const wrongType = await evaluate(api, draft.id, random.requestName(`${type.key}-type`), {
          ...answers,
          own_hosting: 'NO',
        });
        expect(wrongType.fieldErrors.own_hosting).toBe('VALUE_INVALID');

        const badOption = await evaluate(api, draft.id, random.requestName(`${type.key}-option`), {
          ...answers,
          data_sensitivity: 'TOP_SECRET',
        });
        expect(badOption.fieldErrors.data_sensitivity).toBe('VALUE_INVALID');

        const badUnit = await evaluate(api, draft.id, random.requestName(`${type.key}-unit`), {
          ...answers,
          business_unit: '00000000-0000-4000-8000-999999999999',
        });
        expect(badUnit.fieldErrors.business_unit).toBe('REFERENCE_INVALID');
      });

      await test.step('Assert: unicode survives the round trip', async () => {
        const text = 'Résumé — 中文 😀 & <b>not markup</b>';
        const unicodeDraft = await createDraft(
          api,
          type.key,
          values,
          random.requestName(`${type.key}-unicode`),
          { ...answers, business_problem: text }
        );
        expect(unicodeDraft.evaluation.fieldErrors.business_problem).toBeUndefined();

        const stored = await api.get<{ answers: Answers }>(`/api/drafts/${unicodeDraft.id}`);
        expect(stored.answers.business_problem).toBe(text);
      });

      await test.step('Assert: submit is blocked while a required field is missing', async () => {
        const incomplete = await createDraft(
          api,
          type.key,
          values,
          random.requestName(`${type.key}-incomplete`),
          drop(answers, 'business_problem')
        );
        const response = await submitDraft(api, incomplete.id, incomplete.version);
        expect(response.status()).toBe(422);
        expect(await problemCode(response)).toBe('SUBMIT_BLOCKED');
      });
    });
  }
});
