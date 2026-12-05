import { createRandom, dateParts, type RandomSource } from '@/test-data';
import type { RequestFormPage } from '@/ui/pages';

export type RequestTypeKey =
  'ai-initiative' | 'data-access' | 'system-integration' | 'technology-procurement';

export interface RequestTypeOptions {
  /** For the non-AI types: answer has_ai Yes and fill the New AI solution set. */
  hasAi?: boolean;
  /** Leave the New AI solution questions empty when the set is present. */
  skipAiSolution?: boolean;
  /** Text to search for the business unit; the first match is picked. Defaults to "Test". */
  businessUnitQuery?: string;
  /** Mark Estimated annual cost as Unknown instead of entering a range. */
  moneyUnknown?: boolean;
  /** Answer Confidential data and the Sensitive data STEP questions. */
  sensitiveData?: boolean;
  sensitiveDataJustification?: string;
  random?: RandomSource;
}

const USER_REACH = ['Only me', 'My team', 'My business unit', 'Across DLR'];
const USER_COUNT = ['1', '2 to 25', '26 to 100', 'More than 100'];
const KPI_UNITS = ['%', 'requests', 'days', 'users'];
const AI_TYPES = ['Generative', 'Predictive'];
const FUNDING_SOURCE = ['CapEx', 'OpEx'];

/**
 * Fills every field of any release-8 request type, including the optional sections, so the request is
 * submittable. Control-flow choices stay fixed: Internal data, no external transfer, no third party, a capped
 * cost under the funding threshold, and no new integration. Free text, numbers, dates and non-branching choices
 * are randomised; pass the `random` fixture to replay a seed.
 */
export async function fillRequiredRequest(
  form: RequestFormPage,
  type: RequestTypeKey,
  title: string,
  options: RequestTypeOptions = {}
): Promise<string> {
  const rng = options.random ?? createRandom();
  const aiSolution = type === 'ai-initiative' || options.hasAi === true;

  await form.openItem('Request name');
  await form.fill('Request name', title);

  await form.openItem('Problem Description');
  await form.fill('Business Problem', rng.sentence());
  await form.fill('Current State', rng.sentence());
  await form.fill('Desired Outcome', rng.sentence());
  await form.pickFirstOption('Business Unit Alignment', options.businessUnitQuery ?? 'Test');
  if (type !== 'ai-initiative') {
    await form.choose('Does this request include an AI capability?', options.hasAi ? 'Yes' : 'No');
  }
  await form.choose('Who will use it?', rng.pick(USER_REACH));
  await form.choose('How many people will use it?', rng.pick(USER_COUNT));

  await form.openItem('Business Value');
  await form.check('Primary Value Driver', 'Cost Reduction');
  await form.fillNumber('Estimated annual savings', rng.int(1, 500_000));
  await form.fill('Savings description', rng.sentence());
  await form.fill('Strategic Alignment', rng.sentence());

  await form.openItem('KPI Definition');
  await form.addKpi();
  const kpi = form.kpiGroup;
  await kpi.getByRole('textbox', { name: 'Metric Name' }).fill(rng.words(3));
  await kpi.getByRole('spinbutton', { name: 'Baseline Value' }).fill(String(rng.int(0, 1_000)));
  await kpi.getByRole('spinbutton', { name: 'Target Value' }).fill(String(rng.int(1, 10_000)));
  await kpi.getByRole('textbox', { name: 'Unit', exact: true }).fill(rng.pick(KPI_UNITS));
  const target = dateParts(rng.futureDate(30, 365));
  await form.fillDate('Target Date', target.month, target.day, target.year);
  await kpi.getByRole('textbox', { name: 'Measurement Method' }).fill(rng.sentence());
  await form.pickFirstOption('Metric Owner', 'Local');

  await form.openItem('Feasibility');
  await form.choose(/Will it use its own hosting/, 'No');
  await form.choose(/Will it need the central engineering team/, 'No');

  await form.openItem('Systems Involved');
  await form.fill('Systems Involved', rng.sentence());
  await form.choose(/Will it connect to other systems/, 'No');

  await form.openItem('Data Dependencies');
  await form.fill('Data Dependencies', rng.sentence());

  await form.openItem('Existing Reuse Check');
  await form.choose('None identified', 'Yes');

  await form.openItem('Risk Assessment');
  await form.choose(
    'Data Sensitivity Classification',
    options.sensitiveData ? 'Confidential' : 'Internal'
  );
  await form.choose(/Will this solution involve external, third-party/, 'No');
  await form.choose('Third-Party Involvement', 'No');
  await form.check('Compliance Concerns', 'GDPR');
  await form.choose(/Will it inform decisions about people/, 'No');

  if (options.sensitiveData) {
    await form.openItem('Sensitive data');
    await form.choose('Security Impact Assessment', 'Low');
    await form.fill('Justification', options.sensitiveDataJustification ?? rng.sentence());
  }

  await form.openItem('Funding Information');
  await form.choose('Funding Source', rng.pick(FUNDING_SOURCE));
  await form.choose('Who funds it?', 'Team budget');
  await form.fill('Cost center', `CC-${rng.int(100, 999)}`);
  if (options.moneyUnknown) {
    await form.markMoneyUnknown('Estimated annual cost');
  } else {
    const minCost = rng.int(100, 10_000);
    await form.fillMoneyRange('Estimated annual cost', minCost, minCost + rng.int(1, 10_000));
  }
  await form.choose(/Is the cost capped/, 'Capped');
  const start = rng.futureDate(1, 180);
  const end = rng.dateAfter(start, 30, 365);
  await form.fillDateRange('Requested Delivery Timeline', dateParts(start), dateParts(end));

  if (type === 'technology-procurement') {
    await form.openItem('Vendor Information');
    await form.fill('Vendor name', `Vendor ${rng.int(100, 999)}`);
    await form.choose(
      'Is this vendor already approved at DLR, and covered by an existing contract?',
      'Yes'
    );
  }

  if (aiSolution && !options.skipAiSolution) {
    await form.openItem('New AI solution');
    await form.fill('AI Usage Description', rng.sentence());
    await form.choose('AI type', rng.pick(AI_TYPES));
  }

  return form.saveDraft();
}
