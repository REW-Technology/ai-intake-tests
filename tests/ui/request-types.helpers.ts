import { requestTypeForms, stepSetFrom, type EvaluationShape, type RequestTypeKey } from '@/mocks';

const CONDITIONAL_FIELDS = new Set([
  'revenue_impact',
  'revenue_impact_value',
  'productivity_impact_level',
  'fte_hours_saved',
  'annual_savings',
  'annual_savings_description',
  'risk_mitigation_level',
  'risk_mitigation_description',
  'customer_impact_direction',
  'customer_impact_description',
  'transfer_countries',
  'transfer_third_parties',
  'transfer_data_residency',
  'reuse_opportunities',
]);

/** A base form view: every unconditional field of a request type, with no conditional answers. */
export const baseEvaluationFor = (type: RequestTypeKey): EvaluationShape => {
  const form = requestTypeForms[type];
  const sections = form.sections
    .filter((section) => section.key !== 'step-questionnaire')
    .filter((section) => section.key !== 'vendor-information' || type === 'technology-procurement')
    .map((section) => ({
      key: section.key,
      fields: section.fields
        .filter((field) => !CONDITIONAL_FIELDS.has(field.key))
        .filter((field) => type !== 'ai-initiative' || field.key !== 'has_ai')
        .map((field) => field.key),
    }))
    .filter((section) => section.fields.length > 0);

  return {
    sections,
    stepSets: type === 'ai-initiative' ? [stepSetFrom(form, 'new-ai-solution')] : [],
    fieldErrors: {},
    outstanding: [],
    canAskStepOverride: false,
    droppedFiles: [],
  };
};

/** The same base view, with New AI solution added when a non-AI request answers has_ai Yes. */
export const evaluationFor = (
  type: RequestTypeKey,
  answers: Record<string, unknown>
): EvaluationShape => {
  const view = baseEvaluationFor(type);
  if (type !== 'ai-initiative' && answers.has_ai === true) {
    view.stepSets = [stepSetFrom(requestTypeForms[type], 'new-ai-solution')];
  }
  return view;
};
