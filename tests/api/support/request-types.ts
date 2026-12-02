import type { ApiClient } from '@/api/api-client';
import type { Me } from '@/api/types';

import type { Answers, Evaluation, SavedDraft, Seed } from './ai-initiative';
import { paths, problemCode, submit } from './ai-initiative';

export const REQUEST_TYPES = [
  { key: 'ai-initiative', name: 'AI Initiative', hasAiQuestion: false },
  { key: 'data-access', name: 'Data Access', hasAiQuestion: true },
  { key: 'system-integration', name: 'System Integration', hasAiQuestion: true },
  { key: 'technology-procurement', name: 'Technology Procurement', hasAiQuestion: true },
] as const;

export type RequestType = (typeof REQUEST_TYPES)[number];
export type RequestTypeKey = RequestType['key'];

export interface FormField {
  key: string;
  type: string;
  label: string;
  required: boolean;
  unit?: string | null;
  options: { value: string; label: string }[];
  fields?: { key: string }[];
}

export interface FormSection {
  key: string;
  title: string;
  mandatory: boolean;
  fields: FormField[];
}

export interface FormResponse {
  releaseNumber: number;
  requestType: { key: string; name: string; category?: string | null };
  sections: FormSection[];
  stepSets: { key: string; title: string; afterSection: string; fields: FormField[] }[];
}

interface BusinessUnitPage {
  items: { id: string; code: string; name: string }[];
}

export const seed = async (api: ApiClient, requestType: RequestTypeKey): Promise<Seed> => {
  const form = await api.get<FormResponse>(`/api/forms/${requestType}`);
  const units = await api.get<BusinessUnitPage>(
    '/api/business-units?q=Test%20Unit%20Alpha&size=20'
  );
  const me = await api.get<Me>('/api/me');
  const unit = units.items.find((item) => item.code === 'TSA') ?? units.items[0];
  if (!unit) throw new Error('No business units in the local backend.');
  return { releaseNumber: form.releaseNumber, businessUnit: unit.id, owner: me.id };
};

const COMMON_ANSWERS = ({ businessUnit, owner }: Seed): Answers => ({
  business_problem: 'Triage is manual.',
  current_state: 'Requests arrive by email and spreadsheet.',
  desired_outcome: 'One tracked intake queue.',
  business_unit: businessUnit,
  user_reach: 'TEAM',
  user_count: 'UP_TO_25',
  value_drivers: ['COST_REDUCTION'],
  annual_savings: 1000,
  annual_savings_description: 'Less manual triage.',
  strategic_alignment: 'Supports the intake strategy.',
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
  systems_involved: 'Request portal and email.',
  new_integration_needed: 'NO',
  data_dependencies: 'Request records and business unit reference data.',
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
});

/** A complete path for every request type: all shared fields, plus its own AI answers or has_ai answer. */
export const baseAnswers = (requestType: RequestTypeKey, values: Seed): Answers => ({
  ...COMMON_ANSWERS(values),
  ...(requestType === 'ai-initiative'
    ? { ai_usage_description: 'Summarise incoming requests.', ai_type: 'GENERATIVE' }
    : { has_ai: false }),
  ...(requestType === 'technology-procurement'
    ? { vendor_name: 'Example Vendor', vendor_already_approved: 'YES' }
    : {}),
});

export const createDraft = (
  api: ApiClient,
  requestType: RequestTypeKey,
  values: Seed,
  title: string,
  answers: Answers
): Promise<SavedDraft> =>
  api.post<SavedDraft>('/api/drafts', {
    data: {
      requestType,
      releaseNumber: values.releaseNumber,
      title,
      answers,
    },
  });

export const evaluate = (
  api: ApiClient,
  id: string,
  title: string,
  answers: Answers
): Promise<Evaluation> =>
  api.post<Evaluation>(`/api/drafts/${id}/evaluate`, { data: { title, answers } });

export const submitDraft = (api: ApiClient, id: string, version: number) =>
  submit(api, id, version);

export const formOf = (api: ApiClient, requestType: RequestTypeKey): Promise<FormResponse> =>
  api.get<FormResponse>(`/api/forms/${requestType}`);

export { paths, problemCode };
