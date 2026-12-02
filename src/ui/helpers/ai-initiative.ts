import { createRandom, dateParts, type RandomSource } from '@/test-data';
import type { RequestFormPage } from '@/ui/pages';

export interface AiInitiativeOptions {
  /** Leave the mandatory New AI solution STEP questions empty (they are present from the start). */
  skipAiSolution?: boolean;
  /** Text to search for the business unit; the first match is picked. Defaults to "Test". */
  businessUnitQuery?: string;
  /** Mark Estimated annual cost as Unknown instead of entering a range. */
  moneyUnknown?: boolean;
  /**
   * Answer Confidential data and the Sensitive data STEP questions. The request then routes to the
   * Security Architecture review area, which the local reviewerTech persona reviews.
   */
  sensitiveData?: boolean;
  /** The Sensitive data justification, when `sensitiveData` is set. Defaults to a random sentence. */
  sensitiveDataJustification?: string;
  /** Choose Confidential but leave the Sensitive data STEP questions unanswered (for the administrator override). */
  skipSensitiveAnswers?: boolean;
  /** Seeded random values. Defaults to a fresh source; pass the `random` fixture to replay a seed. */
  random?: RandomSource;
}

const USER_REACH = ['Only me', 'My team', 'My business unit', 'Across DLR'];
const USER_COUNT = ['1', '2 to 25', '26 to 100', 'More than 100'];
const KPI_UNITS = ['%', 'requests', 'days', 'users'];
const AI_TYPES = ['Generative', 'Predictive'];
const FUNDING_SOURCE = ['CapEx', 'OpEx'];

/**
 * Fills every required field of an AI Initiative in the live local release (release 8) so the request is
 * submittable, then saves the draft. It follows the visible form order and the server-driven conditional fields:
 * choosing a value driver shows its value fields, "None identified" hides the reuse text, and Internal data with
 * no third party and no transfer keeps the vendor and STEP-detail fields away.
 *
 * Free text, numbers, dates and non-branching choices are randomised; control-flow fields stay fixed so the
 * request is always submittable. Pass the `random` fixture to make a failing run reproducible.
 */
export async function fillRequiredAiInitiative(
  form: RequestFormPage,
  title: string,
  options: AiInitiativeOptions = {}
): Promise<string> {
  const rng = options.random ?? createRandom();

  await form.openItem('Request name');
  await form.fill('Request name', title);

  await form.openItem('Problem Description');
  await form.fill('Business Problem', rng.sentence());
  await form.fill('Current State', rng.sentence());
  await form.fill('Desired Outcome', rng.sentence());
  await form.pickFirstOption('Business Unit Alignment', options.businessUnitQuery ?? 'Test');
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
  const targetDate = rng.futureDate(30, 365);
  const target = dateParts(targetDate);
  await form.fillDate('Target Date', target.month, target.day, target.year);
  await kpi.getByRole('textbox', { name: 'Measurement Method' }).fill(rng.sentence());
  await form.pickFirstOption('Metric Owner', 'Local');

  await form.openItem('Feasibility');
  await form.choose(/Will it use its own hosting/, 'No');
  await form.choose(/Will it need the central engineering team/, 'No');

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

  if (options.sensitiveData && !options.skipSensitiveAnswers) {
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
  const startDate = rng.futureDate(1, 180);
  const endDate = rng.dateAfter(startDate, 30, 365);
  await form.fillDateRange('Requested Delivery Timeline', dateParts(startDate), dateParts(endDate));

  if (!options.skipAiSolution) {
    await form.openItem('New AI solution');
    await form.fill('AI Usage Description', rng.sentence());
    await form.choose('AI type', rng.pick(AI_TYPES));
  }

  return form.saveDraft();
}

/** A unique, recognisable request name for a test run (seeded when `random` is passed). */
export function uniqueRequestName(label: string, random: RandomSource = createRandom()): string {
  return random.requestName(label);
}
