import { readFileSync } from 'node:fs';

/**
 * The live release-8 AI Initiative form, captured from `GET /api/forms/ai-initiative`. UI tests serve it from
 * the mock backend so they exercise the real rendering without a database.
 */
export interface FieldShape {
  key: string;
  type: string;
  label: string;
  required: boolean;
  options: { value: string; label: string }[];
}

export interface FormSectionShape {
  key: string;
  title: string;
  mandatory: boolean;
  fields: FieldShape[];
}

export interface FormStepSetShape {
  key: string;
  title: string;
  afterSection: string;
  reasonText: string;
  fields: FieldShape[];
}

export interface FormShape {
  releaseNumber: number;
  requestType: { key: string; name: string };
  sections: FormSectionShape[];
  stepSets: FormStepSetShape[];
}

export interface EvaluationSectionShape {
  key: string;
  fields: string[];
}

export interface EvaluationStepSetShape {
  key: string;
  afterSection: string;
  reasonText: string;
  fields: string[];
}

export interface OutstandingShape {
  item: string;
  path: string;
  code: string;
}

export interface EvaluationShape {
  sections: EvaluationSectionShape[];
  stepSets: EvaluationStepSetShape[];
  fieldErrors: Record<string, string>;
  outstanding: OutstandingShape[];
  canAskStepOverride: boolean;
  droppedFiles: unknown[];
}

const readForm = (file: string): FormShape =>
  JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), 'utf8')) as FormShape;

export const aiInitiativeForm = readForm('ai-initiative-form.json');
export const dataAccessForm = readForm('data-access-form.json');
export const systemIntegrationForm = readForm('system-integration-form.json');
export const technologyProcurementForm = readForm('technology-procurement-form.json');

export const requestTypeForms = {
  'ai-initiative': aiInitiativeForm,
  'data-access': dataAccessForm,
  'system-integration': systemIntegrationForm,
  'technology-procurement': technologyProcurementForm,
} as const;

export type RequestTypeKey = keyof typeof requestTypeForms;

/** The fields a normal AI Initiative shows before any conditional answer. */
const BASE_FIELDS: Record<string, string[]> = {
  'problem-description': [
    'business_problem',
    'current_state',
    'desired_outcome',
    'business_unit',
    'user_reach',
    'user_count',
  ],
  'business-value': ['value_drivers', 'annual_savings', 'annual_savings_description'],
  'kpi-definition': ['kpis'],
  feasibility: ['own_hosting', 'central_engineering'],
  'systems-involved': ['systems_involved', 'new_integration_needed'],
  'data-dependencies': ['data_dependencies'],
  'existing-reuse-check': ['reuse_none_identified'],
  'risk-assessment': [
    'data_sensitivity',
    'external_data_transfer',
    'third_party',
    'compliance_concerns',
    'informs_sensitive_decisions',
  ],
  'funding-information': [
    'funding_source',
    'funded_by',
    'cost_center',
    'estimated_cost',
    'cost_capped',
    'delivery_timeline',
  ],
};

const section = (
  key: string,
  fields: string[] = BASE_FIELDS[key] ?? []
): EvaluationSectionShape => ({
  key,
  fields,
});

/** A STEP set view from a captured definition, with all its fields unless given. */
export const stepSetFrom = (
  form: FormShape,
  key: string,
  fields?: string[]
): EvaluationStepSetShape => {
  const definition = form.stepSets.find((set) => set.key === key);
  if (!definition) throw new Error(`No STEP set "${key}" in the captured form.`);
  return {
    key,
    afterSection: definition.afterSection,
    reasonText: definition.reasonText,
    fields: fields ?? definition.fields.map((field) => field.key),
  };
};

export const stepSet = (key: string, fields?: string[]): EvaluationStepSetShape =>
  stepSetFrom(aiInitiativeForm, key, fields);

/** The base visible parts: the mandatory sections and the always-on New AI solution set. */
export const baseSections = (): EvaluationSectionShape[] =>
  Object.keys(BASE_FIELDS).map((key) => section(key));

export const evaluation = (overrides: Partial<EvaluationShape> = {}): EvaluationShape => ({
  sections: baseSections(),
  stepSets: [stepSet('new-ai-solution')],
  fieldErrors: {},
  outstanding: [],
  canAskStepOverride: false,
  droppedFiles: [],
  ...overrides,
});

/** A section shown with extra fields, such as the external-transfer details or the vendor questions. */
export const plusSection = (
  base: EvaluationSectionShape[],
  key: string,
  fields?: string[]
): EvaluationSectionShape[] => [...base, section(key, fields)];

/** A section with fields added to its base set (for example transfer details inside Risk Assessment). */
export const withFields = (
  base: EvaluationSectionShape[],
  key: string,
  extra: string[]
): EvaluationSectionShape[] =>
  base.map((view) => (view.key === key ? { ...view, fields: [...view.fields, ...extra] } : view));

export const withoutSections = (
  base: EvaluationSectionShape[],
  ...keys: string[]
): EvaluationSectionShape[] => base.filter((view) => !keys.includes(view.key));

export const withoutStepSets = (
  base: EvaluationStepSetShape[],
  ...keys: string[]
): EvaluationStepSetShape[] => base.filter((view) => !keys.includes(view.key));
