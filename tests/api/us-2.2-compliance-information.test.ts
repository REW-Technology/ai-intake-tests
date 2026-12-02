import { expect, test } from '@/fixtures/api.fixture';

import {
  baseAnswers,
  createDraft,
  evaluate,
  paths,
  problemCode,
  seed,
  submit,
} from './support/ai-initiative';
import {
  adminDraft,
  askOverride,
  askOverrideRaw,
  overrideSubmit,
  requestAnswers,
  scopeReportText,
  waitForScopeReport,
} from './support/compliance';

interface SubmittedRequest {
  id: string;
  requestNo: string;
  status: string;
  reviewAreas: { key: string }[];
}

test.describe('US 2.2 capture compliance information (API)', () => {
  test.describe.configure({ timeout: 120_000 });

  test('[test] STEP answers are stored and a reviewer reads them with their reasons', async ({
    api,
    as,
    random,
  }) => {
    const values = await seed(api);
    const aiUsage = random.sentence();
    const justification = random.sentence();
    const answers = {
      ...baseAnswers(values),
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'HIGH',
      security_impact_justification: justification,
      ai_usage_description: aiUsage,
    };
    const draft = await createDraft(api, values, random.requestName('api-2.2-stored'), answers);
    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);

    const reviewer = await as('reviewerTech');
    const stored = await requestAnswers(reviewer, draft.id);

    await test.step('Assert: the request keeps both fired STEP sets with their reasons', async () => {
      expect(stored.evaluation.stepSets.map((set) => set.key).sort()).toEqual([
        'new-ai-solution',
        'sensitive-data',
      ]);
      const sensitive = stored.evaluation.stepSets.find((set) => set.key === 'sensitive-data');
      expect(sensitive?.reasonText).toBe(
        'Because this involves confidential or restricted data, the following questions are required.'
      );
      expect(sensitive?.afterSection).toBe('step-questionnaire');
    });

    await test.step('Assert: the reviewer reads the stored STEP answers', async () => {
      expect(stored.answers.security_impact).toBe('HIGH');
      expect(stored.answers.security_impact_justification).toBe(justification);
      expect(stored.answers.ai_usage_description).toBe(aiUsage);
      expect(stored.answers.ai_type).toBe('GENERATIVE');
    });

    await test.step('Assert: the Scope Summary Report includes the STEP responses', async () => {
      const report = await waitForScopeReport(reviewer, draft.id);
      const text = await scopeReportText(reviewer, draft.id, report.versions[0]!.version);
      expect(text).toContain('STEP responses');
      expect(text).toContain('New AI solution');
      expect(text).toContain('Sensitive data');
      expect(text).toContain('Security Impact Assessment');
      expect(text).toContain(aiUsage);
      expect(text).toContain(justification);
    });
  });

  test('[test] unanswered STEP questions are outstanding, block submit and allow asking an administrator', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), data_sensitivity: 'CONFIDENTIAL' };
    const draft = await createDraft(
      api,
      values,
      random.requestName('api-2.2-outstanding'),
      answers
    );

    await test.step('Assert: only the STEP questions are outstanding', async () => {
      expect(paths(draft.evaluation)).toEqual([
        'security_impact:REQUIRED',
        'security_impact_justification:REQUIRED',
      ]);
      expect(draft.evaluation.canAskStepOverride).toBe(true);
    });

    await test.step('Assert: the requester cannot submit it', async () => {
      const response = await submit(api, draft.id, draft.version);
      expect(response.status()).toBe(422);
      expect(await problemCode(response)).toBe('SUBMIT_BLOCKED');
    });

    await test.step('Assert: asking is recorded and cannot repeat before another save', async () => {
      const note = random.sentence();
      const asked = await askOverride(api, draft.id, note);
      expect(Date.parse(asked.overrideAskedAt)).not.toBeNaN();

      const again = await askOverrideRaw(api, draft.id, random.sentence());
      expect(again.status()).toBe(409);
      expect(await problemCode(again)).toBe('STEP_OVERRIDE_ALREADY_ASKED');
    });
  });

  test('[test] a non-STEP outstanding answer cannot be overridden but a STEP one can be asked for', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      data_sensitivity: 'INTERNAL',
      business_problem: '   ',
    };
    const draft = await createDraft(
      api,
      values,
      random.requestName('api-2.2-not-allowed'),
      answers
    );

    await test.step('Assert: a blank required answer is not overridable', async () => {
      expect(paths(draft.evaluation)).toEqual(['business_problem:REQUIRED']);
      expect(draft.evaluation.canAskStepOverride).toBe(false);
    });

    await test.step('Assert: asking an administrator is refused', async () => {
      const response = await askOverrideRaw(api, draft.id, random.sentence());
      expect(response.status()).toBe(409);
      expect(await problemCode(response)).toBe('STEP_OVERRIDE_NOT_ALLOWED');
    });
  });

  test('[test] an administrator overrides and submits; the report marks the skipped answers as overridden', async ({
    api,
    as,
    random,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), data_sensitivity: 'CONFIDENTIAL' };
    const draft = await createDraft(api, values, random.requestName('api-2.2-override'), answers);
    const note = random.sentence();
    await askOverride(api, draft.id, note);

    const admin = await as('admin');
    const adminView = await adminDraft(admin, draft.id);

    await test.step('Assert: the administrator sees the ask and may submit', async () => {
      expect(adminView.overrideAskedAt).toBeDefined();
      expect(adminView.overrideAskNote).toBe(note);
      expect(adminView.canOverrideAndSubmit).toBe(true);
      expect(adminView.requester.id).not.toBe((await admin.get<{ id: string }>('/api/me')).id);
    });

    const reason = random.sentence();
    const response = await overrideSubmit(admin, draft.id, adminView.version, reason);
    expect(response.status()).toBe(200);
    const submitted = (await response.json()) as SubmittedRequest;

    await test.step('Assert: the request is submitted with the STEP review area', async () => {
      expect(submitted.requestNo).toMatch(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
      expect(submitted.status).toBe('UNDER_REVIEW');
      expect(submitted.reviewAreas.map((area) => area.key)).toContain('security-architecture');
    });

    const reviewer = await as('reviewerTech');
    const stored = await requestAnswers(reviewer, draft.id);

    await test.step('Assert: the STEP set is still recorded, with the questions unanswered', async () => {
      expect(stored.evaluation.stepSets.map((set) => set.key)).toContain('sensitive-data');
      expect(stored.answers.security_impact).toBeUndefined();
      expect(stored.answers.security_impact_justification).toBeUndefined();
    });

    await test.step('Assert: the Scope Summary Report marks the skipped STEP answers as overridden', async () => {
      const report = await waitForScopeReport(reviewer, draft.id);
      const text = await scopeReportText(reviewer, draft.id, report.versions[0]!.version);
      expect(text).toContain('STEP responses');
      expect(text).toContain('Sensitive data');
      expect(text).toContain('overridden by an Administrator');
    });
  });

  test('[test] an administrator cannot override before the requester asks', async ({
    api,
    as,
    random,
  }) => {
    const values = await seed(api);
    const answers = { ...baseAnswers(values), data_sensitivity: 'CONFIDENTIAL' };
    const draft = await createDraft(api, values, random.requestName('api-2.2-not-asked'), answers);
    const admin = await as('admin');
    const adminView = await adminDraft(admin, draft.id);

    const response = await overrideSubmit(admin, draft.id, adminView.version, random.sentence());
    expect(response.status()).toBe(409);
    expect(await problemCode(response)).toBe('STEP_OVERRIDE_NOT_ASKED');

    await test.step('Assert: the requester cannot override and the administrator cannot ask', async () => {
      const requesterOverride = await overrideSubmit(
        api,
        draft.id,
        draft.version,
        random.sentence()
      );
      expect(requesterOverride.status()).toBe(403);

      const adminAsk = await askOverrideRaw(admin, draft.id, random.sentence());
      expect(adminAsk.status()).toBe(404);
    });
  });

  test('[test] each STEP field keeps its configured shape and reports invalid or missing values', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'LOW',
      security_impact_justification: 'Encrypted at rest and in transit.',
      external_data_transfer: true,
      transfer_countries: 'Germany',
      transfer_third_parties: 'Example Vendor',
      transfer_data_residency: 'EU only',
      geographic_scope: 'EU',
      data_residency_required: false,
      compliance_frameworks: ['GDPR'],
      third_party: true,
      vendor_already_approved: 'NO',
      vendor_name: 'Example Vendor',
      vendor_contract_status: 'Signed',
      vendor_procurement_stage: 'Live',
    };
    const draft = await createDraft(api, values, random.requestName('api-2.2-shapes'), answers);
    expect(draft.evaluation.outstanding).toEqual([]);
    expect(draft.evaluation.fieldErrors).toEqual({});

    const invalid: [string, Record<string, unknown>, string][] = [
      ['security impact', { security_impact: 'SEVERE' }, 'security_impact'],
      ['AI type', { ai_type: 'OTHER' }, 'ai_type'],
      ['duplicate framework', { compliance_frameworks: ['GDPR', 'GDPR'] }, 'compliance_frameworks'],
      ['approved vendor', { vendor_already_approved: 'MAYBE' }, 'vendor_already_approved'],
    ];

    for (const [label, change, field] of invalid) {
      await test.step(`Assert: ${label} is a VALUE_INVALID field error`, async () => {
        const view = await evaluate(api, draft.id, random.requestName('api-2.2-shape'), {
          ...answers,
          ...change,
        });
        expect(view.fieldErrors[field], label).toBe('VALUE_INVALID');
      });
    }

    await test.step('Assert: a blank required STEP answer is outstanding, not invalid', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-2.2-shape-blank'), {
        ...answers,
        security_impact_justification: '   ',
      });
      expect(view.fieldErrors.security_impact_justification).toBeUndefined();
      expect(paths(view)).toContain('security_impact_justification:REQUIRED');
    });

    await test.step('Assert: residency Yes requires the jurisdiction', async () => {
      const view = await evaluate(api, draft.id, random.requestName('api-2.2-shape-jurisdiction'), {
        ...answers,
        data_residency_required: true,
      });
      expect(paths(view)).toEqual(['data_residency_jurisdiction:REQUIRED']);
    });
  });
});
