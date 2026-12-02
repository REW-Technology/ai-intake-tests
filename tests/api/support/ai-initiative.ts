import type { ApiClient } from '@/api/api-client';
import type { Me } from '@/api/types';

/** The live request type these builders save, evaluate and submit. */
export const REQUEST_TYPE = 'ai-initiative';

export interface FormResponse {
  releaseNumber: number;
  sections: { key: string; fields: { key: string }[] }[];
  stepSets: { key: string; fields: { key: string }[] }[];
}

export interface Outstanding {
  item: string;
  path: string;
  code: string;
}

export interface Evaluation {
  sections: { key: string; fields: string[] }[];
  stepSets: { key: string; afterSection: string; reasonText: string; fields: string[] }[];
  fieldErrors: Record<string, string>;
  outstanding: Outstanding[];
  canAskStepOverride: boolean;
  droppedFiles: unknown[];
}

export interface SavedDraft {
  id: string;
  version: number;
  evaluation: Evaluation;
}

interface BusinessUnitPage {
  items: { id: string; code: string; name: string }[];
}

export type Answers = Record<string, unknown>;

export interface Seed {
  releaseNumber: number;
  businessUnit: string;
  owner: string;
}

export const paths = (evaluation: Evaluation): string[] =>
  evaluation.outstanding.map((item) => `${item.path}:${item.code}`).sort();

export const seed = async (api: ApiClient): Promise<Seed> => {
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
export const baseAnswers = ({ businessUnit, owner }: Seed): Answers => ({
  business_problem: 'Triage is manual.',
  current_state: 'Requests arrive by email and spreadsheet.',
  desired_outcome: 'One tracked intake queue.',
  business_unit: businessUnit,
  user_reach: 'TEAM',
  user_count: 'UP_TO_25',
  value_drivers: ['COST_REDUCTION'],
  strategic_alignment: 'Improves service quality and reduces manual triage.',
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

export const createDraft = (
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

export const evaluate = (api: ApiClient, id: string, title: string, answers: Answers) =>
  api.post<Evaluation>(`/api/drafts/${id}/evaluate`, { data: { title, answers } });

export const submit = (api: ApiClient, id: string, version: number) =>
  api.raw('POST', `/api/drafts/${id}/submit`, { data: { version } });

export const problemCode = async (
  response: Awaited<ReturnType<typeof submit>>
): Promise<string> => {
  const body = (await response.json()) as { code?: string };
  return body.code ?? '';
};
