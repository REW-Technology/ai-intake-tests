import { expect, test } from '@/fixtures/api.fixture';
import type { ApiClient } from '@/api/api-client';
import type { Me } from '@/api/types';

/**
 * The AI Initiative's server-side completeness contract (release 8): which answers are outstanding, which
 * are invalid, and what submit refuses. Field/section rendering is covered by the mocked UI tests; this file
 * proves the evaluation rules the UI depends on, including the "Unknown cost" rule (B95).
 */

const REQUEST_TYPE = 'ai-initiative';

interface FormResponse {
  releaseNumber: number;
  sections: { key: string; fields: { key: string }[] }[];
  stepSets: { key: string; fields: { key: string }[] }[];
}

interface Outstanding {
  item: string;
  path: string;
  code: string;
}

interface Evaluation {
  sections: { key: string; fields: string[] }[];
  stepSets: { key: string; afterSection: string; reasonText: string; fields: string[] }[];
  fieldErrors: Record<string, string>;
  outstanding: Outstanding[];
  canAskStepOverride: boolean;
  droppedFiles: unknown[];
}

interface SavedDraft {
  id: string;
  version: number;
  evaluation: Evaluation;
}

interface BusinessUnitPage {
  items: { id: string; code: string; name: string }[];
}

type Answers = Record<string, unknown>;

interface Seed {
  releaseNumber: number;
  businessUnit: string;
  owner: string;
}

const paths = (evaluation: Evaluation): string[] =>
  evaluation.outstanding.map((item) => `${item.path}:${item.code}`).sort();

const seed = async (api: ApiClient): Promise<Seed> => {
  const form = await api.get<FormResponse>(`/api/forms/${REQUEST_TYPE}`);
  const units = await api.get<BusinessUnitPage>(
    '/api/business-units?q=Test%20Unit%20Alpha&size=20'
  );
  const me = await api.get<Me>('/api/me');
  const unit = units.items.find((item) => item.code === 'TSA') ?? units.items[0];
  if (!unit) throw new Error('No business units in the local backend.');
  return { releaseNumber: form.releaseNumber, businessUnit: unit.id, owner: me.id };
};

/**
 * A complete, submittable AI Initiative on the clean path: Internal data, no third party, no transfer, a
 * numeric cost under the funding threshold, and the mandatory New AI solution answers.
 */
const baseAnswers = ({ businessUnit, owner }: Seed): Answers => ({
  business_problem: 'Triage is manual.',
  current_state: 'Requests arrive by email and spreadsheet.',
  desired_outcome: 'One tracked intake queue.',
  business_unit: businessUnit,
  user_reach: 'TEAM',
  user_count: 'UP_TO_25',
  value_drivers: ['COST_REDUCTION'],
  annual_savings: 1000,
  annual_savings_description: 'Less manual triage.',
  kpis: [
    {
      kpi_metric_name: 'Requests handled in one flow',
      kpi_baseline: 10,
      kpi_target: 80,
      kpi_unit: '%',
      kpi_target_date: '2027-12-31',
      kpi_method: 'Monthly from the dashboard',
      kpi_owner: owner,
    },
  ],
  own_hosting: false,
  central_engineering: 'NO',
  reuse_none_identified: true,
  data_sensitivity: 'INTERNAL',
  external_data_transfer: false,
  third_party: false,
  compliance_concerns: ['GDPR'],
  informs_sensitive_decisions: false,
  funding_source: 'CAPEX',
  funded_by: 'TEAM',
  cost_center: 'CC-100',
  estimated_cost: { min: 1000, max: 2000, currency: 'USD' },
  cost_capped: 'CAPPED',
  delivery_timeline: { start: '2027-01-01', end: '2027-12-31' },
  ai_usage_description: 'Summarise incoming requests.',
  ai_type: 'GENERATIVE',
});

const createDraft = (
  api: ApiClient,
  seedValues: Seed,
  title: string,
  answers: Answers
): Promise<SavedDraft> =>
  api.post<SavedDraft>('/api/drafts', {
    data: {
      requestType: REQUEST_TYPE,
      releaseNumber: seedValues.releaseNumber,
      title,
      answers,
    },
  });

const evaluate = (api: ApiClient, id: string, title: string, answers: Answers) =>
  api.post<Evaluation>(`/api/drafts/${id}/evaluate`, { data: { title, answers } });

const submit = (api: ApiClient, id: string, version: number) =>
  api.raw('POST', `/api/drafts/${id}/submit`, { data: { version } });

const problemCode = async (response: Awaited<ReturnType<typeof submit>>): Promise<string> => {
  const body = (await response.json()) as { code?: string };
  return body.code ?? '';
};

test.describe('AI Initiative completeness (API)', () => {
  test('[test] a complete AI Initiative has nothing outstanding and submits', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-complete'), answers);

    await test.step('Assert: no outstanding item and no field error', async () => {
      expect(draft.evaluation.outstanding).toEqual([]);
      expect(draft.evaluation.fieldErrors).toEqual({});
    });

    await test.step('Assert: submit returns a Request ID', async () => {
      const response = await submit(api, draft.id, draft.version);
      expect(response.status()).toBe(200);
      const body = (await response.json()) as { requestNo: string; status: string };
      expect(body.requestNo).toMatch(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
      expect(body.status).toBe('UNDER_REVIEW');
    });
  });

  test('[test] Unknown estimated cost is outstanding for submit but not a field error (B95)', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      estimated_cost: { unknown: true },
    };
    const draft = await createDraft(api, values, random.requestName('api-cost-unknown'), answers);

    await test.step('Assert: exactly one Unknown answer is outstanding, on the cost', async () => {
      expect(draft.evaluation.outstanding).toEqual([
        { item: 'funding-information', path: 'estimated_cost', code: 'UNKNOWN_ANSWER' },
      ]);
      expect(draft.evaluation.fieldErrors).toEqual({});
    });

    await test.step('Assert: an administrator may be asked', async () => {
      expect(draft.evaluation.canAskStepOverride).toBe(true);
    });

    await test.step('Assert: the requester cannot submit it themselves', async () => {
      const response = await submit(api, draft.id, draft.version);
      expect(response.status()).toBe(422);
      expect(await problemCode(response)).toBe('SUBMIT_BLOCKED');
    });
  });

  test('[test] hidden has_ai and empty optional sections are never outstanding', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(
      api,
      values,
      random.requestName('api-hidden-optional'),
      answers
    );

    await test.step('Assert: the hidden has_ai question is not shown or outstanding', async () => {
      const problem = draft.evaluation.sections.find((view) => view.key === 'problem-description');
      expect(problem?.fields).not.toContain('has_ai');
      expect(draft.evaluation.outstanding.some((item) => item.path === 'has_ai')).toBe(false);
    });

    await test.step('Assert: the empty optional sections are shown but not outstanding', async () => {
      expect(draft.evaluation.sections.map((view) => view.key)).toEqual(
        expect.arrayContaining(['systems-involved', 'data-dependencies'])
      );
      expect(draft.evaluation.outstanding).toEqual([]);
    });
  });

  test('[test] New AI solution questions are outstanding until answered', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    delete answers.ai_usage_description;
    delete answers.ai_type;
    const draft = await createDraft(api, values, random.requestName('api-step-missing'), answers);

    await test.step('Assert: both STEP questions are outstanding', async () => {
      expect(paths(draft.evaluation)).toEqual([
        'ai_type:REQUIRED',
        'ai_usage_description:REQUIRED',
      ]);
    });

    await test.step('Assert: answering them clears the set', async () => {
      const answered = await evaluate(api, draft.id, random.requestName('api-step-answered'), {
        ...answers,
        ai_usage_description: 'Summarise requests.',
        ai_type: 'PREDICTIVE',
      });
      expect(answered.outstanding).toEqual([]);
      expect(answered.fieldErrors).toEqual({});
    });
  });

  test('[test] an unapproved third party requires vendor and procurement answers', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      third_party: true,
      vendor_already_approved: 'NO',
    };
    const draft = await createDraft(api, values, random.requestName('api-vendor'), answers);

    await test.step('Assert: the vendor section and the New vendor set are shown', async () => {
      expect(draft.evaluation.sections.map((view) => view.key)).toContain('vendor-information');
      expect(draft.evaluation.stepSets.map((view) => view.key)).toContain('new-vendor');
    });

    await test.step('Assert: their required answers are outstanding', async () => {
      expect(paths(draft.evaluation)).toEqual([
        'vendor_contract_status:REQUIRED',
        'vendor_name:REQUIRED',
        'vendor_procurement_stage:REQUIRED',
      ]);
    });

    await test.step('Assert: answering them clears the set', async () => {
      const answered = await evaluate(api, draft.id, random.requestName('api-vendor-answered'), {
        ...answers,
        vendor_name: 'Example Vendor',
        vendor_contract_status: 'In negotiation',
        vendor_procurement_stage: 'Legal review',
      });
      expect(answered.outstanding).toEqual([]);
    });

    await test.step('Assert: an approved vendor does not need the New vendor set', async () => {
      const approved = await evaluate(api, draft.id, random.requestName('api-vendor-approved'), {
        ...answers,
        vendor_already_approved: 'YES',
        vendor_name: 'Example Vendor',
      });
      expect(approved.stepSets.map((view) => view.key)).not.toContain('new-vendor');
      expect(approved.outstanding).toEqual([]);
    });
  });

  test('[test] Confidential data requires the Sensitive data answers and Internal clears them', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), data_sensitivity: 'CONFIDENTIAL' };
    const draft = await createDraft(api, values, random.requestName('api-sensitive'), answers);

    await test.step('Assert: the set appears with both questions outstanding', async () => {
      expect(draft.evaluation.stepSets.map((view) => view.key)).toContain('sensitive-data');
      expect(paths(draft.evaluation)).toEqual([
        'security_impact:REQUIRED',
        'security_impact_justification:REQUIRED',
      ]);
    });

    await test.step('Assert: answering them clears the set', async () => {
      const answered = await evaluate(api, draft.id, random.requestName('api-sensitive-answered'), {
        ...answers,
        security_impact: 'LOW',
        security_impact_justification: 'Encrypted at rest and in transit.',
      });
      expect(answered.outstanding).toEqual([]);
    });

    await test.step('Assert: Internal hides the set and its outstanding items', async () => {
      const internal = await evaluate(api, draft.id, random.requestName('api-sensitive-internal'), {
        ...answers,
        data_sensitivity: 'INTERNAL',
      });
      expect(internal.stepSets.map((view) => view.key)).not.toContain('sensitive-data');
      expect(internal.outstanding).toEqual([]);
    });
  });

  test('[test] external transfer requires its details, and residency requires a jurisdiction', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), external_data_transfer: true };
    const draft = await createDraft(api, values, random.requestName('api-transfer'), answers);

    await test.step('Assert: the transfer details and the STEP set are outstanding', async () => {
      expect(draft.evaluation.sections.map((view) => view.key)).toContain('risk-assessment');
      expect(draft.evaluation.stepSets.map((view) => view.key)).toContain('external-data-transfer');
      expect(paths(draft.evaluation)).toEqual([
        'compliance_frameworks:REQUIRED',
        'data_residency_required:REQUIRED',
        'geographic_scope:REQUIRED',
        'transfer_countries:REQUIRED',
        'transfer_data_residency:REQUIRED',
        'transfer_third_parties:REQUIRED',
      ]);
    });

    await test.step('Assert: residency Yes adds the jurisdiction question', async () => {
      const residency = await evaluate(
        api,
        draft.id,
        random.requestName('api-transfer-residency'),
        {
          ...answers,
          transfer_countries: 'Germany, US',
          transfer_third_parties: 'Example Vendor',
          transfer_data_residency: 'EU only',
          geographic_scope: 'EU',
          data_residency_required: true,
          compliance_frameworks: ['GDPR'],
        }
      );
      expect(paths(residency)).toEqual(['data_residency_jurisdiction:REQUIRED']);
    });

    await test.step('Assert: answering everything, then residency No, clears the set', async () => {
      const answered = await evaluate(api, draft.id, random.requestName('api-transfer-answered'), {
        ...answers,
        transfer_countries: 'Germany, US',
        transfer_third_parties: 'Example Vendor',
        transfer_data_residency: 'EU only',
        geographic_scope: 'EU',
        data_residency_required: false,
        compliance_frameworks: ['GDPR'],
      });
      expect(answered.outstanding).toEqual([]);

      const off = await evaluate(api, draft.id, random.requestName('api-transfer-off'), {
        ...answers,
        external_data_transfer: false,
      });
      expect(off.stepSets.map((view) => view.key)).not.toContain('external-data-transfer');
      expect(off.outstanding).toEqual([]);
    });
  });

  test('[test] reuse opportunities are required only when None identified is No', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), reuse_none_identified: false };
    const draft = await createDraft(api, values, random.requestName('api-reuse'), answers);

    await test.step('Assert: the reuse text is outstanding', async () => {
      expect(paths(draft.evaluation)).toEqual(['reuse_opportunities:REQUIRED']);
    });

    await test.step('Assert: None identified Yes clears it', async () => {
      const none = await evaluate(api, draft.id, random.requestName('api-reuse-none'), {
        ...answers,
        reuse_none_identified: true,
      });
      expect(none.outstanding).toEqual([]);
    });
  });

  test('[test] money range validation: one side, inverted, negative, wrong currency, unknown with amounts', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-money'), answers);

    const cases: [string, Answers, string][] = [
      ['one side', { min: 1000, currency: 'USD' }, 'RANGE_INCOMPLETE'],
      ['inverted', { min: 2000, max: 1000, currency: 'USD' }, 'RANGE_INVALID'],
      ['negative', { min: -1, max: 100, currency: 'USD' }, 'VALUE_INVALID'],
      ['wrong currency', { min: 1, max: 2, currency: 'EUR' }, 'VALUE_INVALID'],
      ['no currency', { min: 1, max: 2 }, 'VALUE_INVALID'],
      ['unknown with amounts', { unknown: true, min: 1 }, 'VALUE_INVALID'],
    ];

    for (const [label, cost, code] of cases) {
      await test.step(`Assert: ${label} is ${code}`, async () => {
        const view = await evaluate(api, draft.id, random.requestName('api-money-case'), {
          ...answers,
          estimated_cost: cost,
        });
        expect(view.fieldErrors.estimated_cost, label).toBe(code);
        expect(view.outstanding.some((item) => item.path === 'estimated_cost')).toBe(false);
      });
    }
  });

  test('[test] delivery timeline: one side is required, a reversed range is invalid', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-dates'), answers);

    await test.step('Assert: start only is outstanding', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-dates-one'), {
        ...answers,
        delivery_timeline: { start: '2027-01-01' },
      });
      expect(paths(view)).toEqual(['delivery_timeline:REQUIRED']);
    });

    await test.step('Assert: end before start is invalid', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-dates-reversed'), {
        ...answers,
        delivery_timeline: { start: '2027-12-31', end: '2027-01-01' },
      });
      expect(view.fieldErrors.delivery_timeline).toBe('RANGE_INVALID');
    });

    await test.step('Assert: an unparseable date is invalid', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-dates-bad'), {
        ...answers,
        delivery_timeline: { start: 'not-a-date', end: '2027-01-01' },
      });
      expect(view.fieldErrors.delivery_timeline).toBe('VALUE_INVALID');
    });
  });

  test('[test] a blank required text and a blank title are outstanding, not invalid', async ({
    api,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), business_problem: '   ' };
    const draft = await createDraft(api, values, '   ', answers);

    expect(paths(draft.evaluation)).toEqual(
      expect.arrayContaining(['business_problem:REQUIRED', 'title:REQUIRED'])
    );
    expect(draft.evaluation.fieldErrors).toEqual({});
  });

  test('[test] saving a stale draft version is a VERSION_CONFLICT', async ({ api, random }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-version'), answers);

    const first = await api.put<SavedDraft>(`/api/drafts/${draft.id}`, {
      data: { version: draft.version, title: '[test] version', answers },
    });
    expect(first.version).toBe(draft.version + 1);

    const stale = await api.raw('PUT', `/api/drafts/${draft.id}`, {
      data: { version: draft.version, title: '[test] stale', answers },
    });
    expect(stale.status()).toBe(409);
    expect(await problemCode(stale)).toBe('VERSION_CONFLICT');
  });
});

test.describe('AI Initiative field shapes (API)', () => {
  test('[test] the KPI group requires one entry and every entry field', async ({ api, random }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    delete answers.kpis;
    const draft = await createDraft(api, values, random.requestName('api-kpi'), answers);

    await test.step('Assert: no KPI entry is outstanding as one item', async () => {
      expect(paths(draft.evaluation)).toEqual(['kpis:REQUIRED']);
    });

    await test.step('Assert: an empty entry reports all its required fields', async () => {
      const empty = await evaluate(api, draft.id, random.requestName('api-kpi-empty'), {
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

    await test.step('Assert: a valid entry clears the group', async () => {
      const answered = await evaluate(api, draft.id, random.requestName('api-kpi-valid'), {
        ...answers,
        kpis: baseAnswers(values).kpis,
      });
      expect(answered.outstanding).toEqual([]);
    });
  });

  test('[test] multi-selects reject empty, duplicate and unknown values', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-multi'), answers);

    await test.step('Assert: an empty required multi-select is outstanding', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-multi-empty'), {
        ...answers,
        value_drivers: [],
      });
      expect(paths(view)).toEqual(['value_drivers:REQUIRED']);
    });

    await test.step('Assert: a duplicate or unknown option is invalid', async () => {
      for (const valueDrivers of [['COST_REDUCTION', 'COST_REDUCTION'], ['NOT_A_DRIVER']]) {
        const view = await evaluate(api, draft.id, random.requestName('api-multi-bad'), {
          ...answers,
          value_drivers: valueDrivers,
        });
        expect(view.fieldErrors.value_drivers).toBe('VALUE_INVALID');
      }
    });
  });

  test('[test] wrong types and unknown references are field errors, not outstanding', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-types'), answers);

    await test.step('Assert: a string for a yes/no is invalid', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-types-yesno'), {
        ...answers,
        own_hosting: 'NO',
      });
      expect(view.fieldErrors.own_hosting).toBe('VALUE_INVALID');
      expect(paths(view)).not.toContain('own_hosting:REQUIRED');
    });

    await test.step('Assert: an option outside the list is invalid', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-types-select'), {
        ...answers,
        data_sensitivity: 'TOP_SECRET',
      });
      expect(view.fieldErrors.data_sensitivity).toBe('VALUE_INVALID');
    });

    await test.step('Assert: a business unit uuid that does not exist is invalid', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-types-unit'), {
        ...answers,
        business_unit: '00000000-0000-4000-8000-999999999999',
      });
      expect(view.fieldErrors.business_unit).toBe('REFERENCE_INVALID');
    });
  });

  test('[test] the title boundary is 200 characters', async ({ api }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);

    await test.step('Assert: 200 characters are accepted', async () => {
      const draft = await createDraft(api, values, 'x'.repeat(200), answers);
      expect(draft.evaluation.fieldErrors.title).toBeUndefined();
      expect(draft.evaluation.outstanding.some((item) => item.path === 'title')).toBe(false);
    });

    await test.step('Assert: 201 characters are too long', async () => {
      const draft = await createDraft(api, values, 'x'.repeat(201), answers);
      expect(draft.evaluation.fieldErrors.title).toBe('TOO_LONG');
    });
  });

  test('[test] unicode and punctuation survive the round trip', async ({ api, random }) => {
    const values = await seed(api);
    const text = 'Résumé — 中文 😀 & <b>not markup</b>';
    const answers = { ...baseAnswers(values), business_problem: text };
    const draft = await createDraft(api, values, random.requestName('api-unicode'), answers);

    const saved = await api.get<{ answers: Answers }>(`/api/drafts/${draft.id}`);
    expect(saved.answers.business_problem).toBe(text);
    expect(draft.evaluation.fieldErrors.business_problem).toBeUndefined();
  });

  test('[test] several STEP sets show at once and clearing one trigger leaves the rest', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      third_party: true,
      vendor_already_approved: 'NO',
      data_sensitivity: 'CONFIDENTIAL',
      external_data_transfer: true,
    };
    const draft = await createDraft(api, values, random.requestName('api-sets'), answers);

    await test.step('Assert: all four sets are present', async () => {
      expect(draft.evaluation.stepSets.map((view) => view.key).sort()).toEqual([
        'external-data-transfer',
        'new-ai-solution',
        'new-vendor',
        'sensitive-data',
      ]);
    });

    await test.step('Assert: Internal removes only Sensitive data', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-sets-internal'), {
        ...answers,
        data_sensitivity: 'INTERNAL',
      });
      expect(view.stepSets.map((set) => set.key).sort()).toEqual([
        'external-data-transfer',
        'new-ai-solution',
        'new-vendor',
      ]);
      expect(paths(view).some((path) => path.startsWith('security_impact'))).toBe(false);
    });
  });
});

test.describe('AI Initiative submit conflicts (API)', () => {
  test('[test] a submitted draft cannot be submitted again', async ({ api, random }) => {
    const values = await seed(api);
    const answers = baseAnswers(values);
    const draft = await createDraft(api, values, random.requestName('api-double-submit'), answers);

    const first = await submit(api, draft.id, draft.version);
    expect(first.status()).toBe(200);

    const second = await submit(api, draft.id, draft.version);
    expect(second.status()).toBe(409);
    expect(await problemCode(second)).toBe('REQUEST_NOT_DRAFT');
  });
});
