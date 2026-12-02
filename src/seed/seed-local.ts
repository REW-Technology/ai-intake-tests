import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { request as playwrightRequest } from '@playwright/test';

import { ApiClient } from '../api/api-client';
import { ApiError } from '../api/problem';
import { isLocal } from '../config/environment';
import { getApiUrl, getAppUrl } from '../config/urls';
import { seedReviewAreas } from './review-areas';

/**
 * Pushes a small, realistic data set into the running local app through its real API. Unlike the app's
 * `scripts/demo-reset.sh`, it does not touch the database and does not need the dev container: it creates
 * drafts and requests, and drives two of them to Approved and Rejected as the local users.
 *
 *   npm run seed
 *   npm run seed -- --extra=5
 *   npm run seed -- --extra=0 --prefix="[test] My demo"
 *
 * Every run adds requests. Titles carry the prefix and a UTC timestamp, so a later cleanup knows what it
 * created. Local only: deployed environments are not for bulk writes.
 */

const LOCAL_USERS = {
  requester: 'local-requester',
  reviewer: 'local-reviewer',
  admin: 'local-admin',
} as const;

const REQUEST_TYPE = 'data-access';
const DEFAULT_PREFIX = '[test] Seed';
const DEFAULT_UNITS = resolve(process.cwd(), '../ai-intake/scripts/samples/business-units.csv');

interface Args {
  extra: number;
  prefix: string;
  units: string;
}

interface Me {
  id: string;
  reviewAreas: { key: string }[];
}

interface BusinessUnit {
  id: string;
  code: string;
  name: string;
}

interface RequestRef {
  id: string;
  requestNo: string;
  status: string;
  title: string;
  reviewAreas: { key: string; name: string }[];
}

interface Step {
  id: string;
  version: number;
  status: string;
  area: { key: string };
}

interface Reviews {
  rounds: { stages: { steps: Step[] }[] }[];
}

interface Draft {
  id: string;
  version: number;
}

const parseArgs = (argv: string[]): Args => {
  const args: Args = { extra: 2, prefix: DEFAULT_PREFIX, units: DEFAULT_UNITS };
  for (const entry of argv) {
    const [name, raw = ''] = entry.replace(/^--/, '').split('=', 2);
    if (name === 'help' || name === 'h') {
      console.log(
        [
          'Usage: npm run seed -- [--extra=N] [--prefix=text] [--units=path]',
          '  --extra   extra requests left Under review (default 2)',
          '  --prefix  title prefix for created requests (default "[test] Seed")',
          '  --units   business-units CSV to import when none exist',
        ].join('\n')
      );
      process.exit(0);
    }
    if (name === 'extra') args.extra = Number(raw);
    else if (name === 'prefix') args.prefix = raw || DEFAULT_PREFIX;
    else if (name === 'units') args.units = resolve(process.cwd(), raw);
    else throw new Error(`Unknown argument "${entry}". Try --help.`);
  }
  if (!Number.isInteger(args.extra) || args.extra < 0) {
    throw new Error(`--extra must be a whole number 0 or more, got "${args.extra}".`);
  }
  return args;
};

const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\..+$/, 'Z');
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

const answers = (unitId: string, ownerId: string, problem: string) => ({
  business_problem: problem,
  current_state: 'By hand, in spreadsheets and e-mail',
  desired_outcome: 'One shared, automatic view',
  business_unit: unitId,
  has_ai: false,
  user_reach: 'TEAM',
  user_count: 'UP_TO_25',
  value_drivers: ['COST_REDUCTION'],
  strategic_alignment: 'Improves reporting quality and reduces manual effort.',
  annual_savings: 25_000,
  annual_savings_description: 'About 500 hours a year of manual work',
  kpis: [
    {
      kpi_metric_name: 'Hours spent on the report',
      kpi_baseline: 40,
      kpi_target: 8,
      kpi_unit: 'hours',
      kpi_target_date: day(180),
      kpi_method: 'Time tracking',
      kpi_owner: ownerId,
    },
  ],
  own_hosting: false,
  central_engineering: 'PARTLY',
  systems_involved: 'The reporting database',
  new_integration_needed: 'NO',
  data_dependencies: 'Twelve months of history from the reporting database',
  reuse_none_identified: true,
  data_sensitivity: 'CONFIDENTIAL',
  security_impact: 'LOW',
  security_impact_justification: 'Aggregated business figures only, no personal data',
  external_data_transfer: false,
  third_party: false,
  compliance_concerns: ['GDPR'],
  informs_sensitive_decisions: false,
  funding_source: 'OPEX',
  funded_by: 'BU',
  cost_center: 'CC-2100',
  estimated_cost: { min: 15_000, max: 30_000, currency: 'USD' },
  cost_capped: 'CAPPED',
  delivery_timeline: { start: day(30), end: day(120) },
  vendor_name: 'None, built in-house',
  vendor_already_approved: 'YES',
});

const openClient = async (localUserId: string) => {
  const context = await playwrightRequest.newContext({
    baseURL: getApiUrl(),
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: { 'X-Local-User': localUserId },
  });
  return { client: new ApiClient(context), close: () => context.dispose() };
};

const requireBackend = async () => {
  const health = await fetch(`${getApiUrl()}/actuator/health/readiness`).catch(() => undefined);
  if (!health?.ok) {
    throw new Error(
      `The backend does not answer at ${getApiUrl()}. Start scripts/dev.sh, then run this again.`
    );
  }
};

const importUnitsIfEmpty = async (admin: ApiClient, unitsPath: string) => {
  const units = await admin.get<{ items: BusinessUnit[] }>('/api/business-units?size=1');
  if (units.items.length > 0) return;

  if (!existsSync(unitsPath)) {
    throw new Error(
      `No business units exist and the sample CSV was not found at ${unitsPath}. ` +
        'Import a CSV as Admin, or pass --units=<path>.'
    );
  }
  try {
    await admin.post('/api/admin/business-units/import', {
      data: await readFile(unitsPath),
      headers: { 'Content-Type': 'text/csv' },
    });
    console.log(`Imported business units from ${unitsPath}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return;
    throw error;
  }
};

const pickUnit = async (requester: ApiClient): Promise<BusinessUnit> => {
  const units = await requester.get<{ items: BusinessUnit[] }>('/api/business-units?size=100');
  const unit = units.items.find((item) => item.code === 'TSA') ?? units.items[0];
  if (!unit)
    throw new Error('No business units are available; the seed cannot submit without one.');
  return unit;
};

const createDraft = async (
  requester: ApiClient,
  releaseNumber: number,
  unit: BusinessUnit,
  ownerId: string,
  title: string
): Promise<Draft> => {
  const draft = await requester.post<Draft>('/api/drafts', {
    data: {
      requestType: REQUEST_TYPE,
      releaseNumber,
      title,
      answers: answers(unit.id, ownerId, title),
    },
  });
  return draft;
};

const submitDraft = async (requester: ApiClient, draft: Draft): Promise<RequestRef> =>
  requester.post<RequestRef>(`/api/drafts/${draft.id}/submit`, {
    data: { version: draft.version },
  });

const createSubmitted = async (
  requester: ApiClient,
  releaseNumber: number,
  unit: BusinessUnit,
  ownerId: string,
  title: string
): Promise<RequestRef> =>
  submitDraft(requester, await createDraft(requester, releaseNumber, unit, ownerId, title));

const stepsOf = async (reader: ApiClient, requestId: string): Promise<Step[]> => {
  const reviews = await reader.get<Reviews>(`/api/requests/${requestId}/reviews`);
  return reviews.rounds[0]?.stages.flatMap((stage) => stage.steps) ?? [];
};

const act = async (
  reader: ApiClient,
  actor: ApiClient,
  requestId: string,
  areaKey: string,
  action: 'RECOMMEND' | 'NOT_RECOMMEND'
): Promise<RequestRef> => {
  const step = (await stepsOf(reader, requestId)).find((item) => item.area.key === areaKey);
  if (!step) throw new Error(`No "${areaKey}" step on request ${requestId}.`);

  let current = step;
  if (current.status === 'RECEIVED') {
    const assigned = await actor.post<{ step: Step }>(
      `/api/review-steps/${current.id}/assign-to-me`,
      { data: { version: current.version } }
    );
    current = assigned.step;
  }
  const result = await actor.post<{ request: RequestRef }>(
    `/api/review-steps/${current.id}/actions`,
    { data: { version: current.version, action, comment: 'Seeded test data' } }
  );
  return result.request;
};

const actorFor = (
  areaKey: string,
  reviewerAreas: Set<string>,
  reviewer: ApiClient,
  admin: ApiClient
) => (reviewerAreas.has(areaKey) ? reviewer : admin);

const main = async () => {
  const args = parseArgs(process.argv.slice(2));
  if (!isLocal) {
    throw new Error(
      'Seeding is local-only. Deployed environments should not receive bulk test writes.'
    );
  }
  await requireBackend();

  const requester = await openClient(LOCAL_USERS.requester);
  const reviewer = await openClient(LOCAL_USERS.reviewer);
  const admin = await openClient(LOCAL_USERS.admin);

  try {
    await importUnitsIfEmpty(admin.client, args.units);

    const [me, reviewerMe] = await Promise.all([
      requester.client.get<Me>('/api/me'),
      reviewer.client.get<Me>('/api/me'),
    ]);
    const reviewerAreas = new Set(reviewerMe.reviewAreas.map((area) => area.key));
    const unit = await pickUnit(requester.client);
    const form = await requester.client.get<{ releaseNumber: number }>(
      `/api/forms/${REQUEST_TYPE}`
    );

    const run = stamp();
    const title = (label: string) => `${args.prefix} ${label} — ${run}`;
    const created: { kind: string; request?: { id: string; requestNo: string }; draft?: Draft }[] =
      [];

    const draft = await createDraft(
      requester.client,
      form.releaseNumber,
      unit,
      me.id,
      title('Draft')
    );
    created.push({ kind: 'Draft', draft });

    const underReview = await createSubmitted(
      requester.client,
      form.releaseNumber,
      unit,
      me.id,
      title('Under review')
    );
    created.push({ kind: 'Under review', request: underReview });

    const approved = await createSubmitted(
      requester.client,
      form.releaseNumber,
      unit,
      me.id,
      title('Approved')
    );
    let approvedState = approved;
    for (const area of approved.reviewAreas) {
      approvedState = await act(
        admin.client,
        actorFor(area.key, reviewerAreas, reviewer.client, admin.client),
        approved.id,
        area.key,
        'RECOMMEND'
      );
    }
    created.push({ kind: `Approved (${approvedState.status})`, request: approved });

    const rejected = await createSubmitted(
      requester.client,
      form.releaseNumber,
      unit,
      me.id,
      title('Rejected')
    );
    const firstArea = rejected.reviewAreas[0];
    if (firstArea) {
      const rejectedState = await act(
        admin.client,
        actorFor(firstArea.key, reviewerAreas, reviewer.client, admin.client),
        rejected.id,
        firstArea.key,
        'NOT_RECOMMEND'
      );
      created.push({ kind: `Rejected (${rejectedState.status})`, request: rejected });
    }

    for (let index = 1; index <= args.extra; index++) {
      const extra = await createSubmitted(
        requester.client,
        form.releaseNumber,
        unit,
        me.id,
        title(`Under review ${index}`)
      );
      created.push({ kind: 'Under review', request: extra });
    }

    // REVIEW AREAS (slice 10a): a few scored AI Council requests so the area dashboard's four parts draw something.
    const areas = await admin.client.get<{ key: string }[]>('/api/scoring/areas');
    if (areas.some((area) => area.key === 'ai-council')) {
      const aiForm = await requester.client.get<{ releaseNumber: number }>(
        '/api/forms/ai-initiative'
      );
      const council = await seedReviewAreas({
        requester: requester.client,
        reviewer: reviewer.client,
        admin: admin.client,
        unit,
        releaseNumber: aiForm.releaseNumber,
        ownerId: me.id,
        title,
      });
      for (const item of council) created.push(item);
    } else {
      console.log('Skipped Review areas: the live release has no active AI Council scoring model.');
    }

    const appUrl = getAppUrl();
    console.log(`\nCreated ${created.length} items as ${LOCAL_USERS.requester}:\n`);
    for (const item of created) {
      if (item.draft) {
        console.log(`  ${item.kind.padEnd(20)} draft   ${appUrl}/drafts/${item.draft.id}`);
      } else if (item.request) {
        console.log(
          `  ${item.kind.padEnd(20)} ${item.request.requestNo.padEnd(14)} ${appUrl}/requests/${item.request.id}`
        );
      }
    }
    console.log(
      [
        '',
        'Open:',
        `  ${appUrl}/my-requests    (requester)`,
        `  ${appUrl}/review-queue   (switch to Local Reviewer / Local Admin)`,
        '',
        'Each run adds more items. Titles start with the prefix so they are easy to find.',
      ].join('\n')
    );
  } finally {
    await Promise.all([requester.close(), reviewer.close(), admin.close()]);
  }
};

main().catch((error: unknown) => {
  const problem = error instanceof ApiError ? error.problem : undefined;
  console.error(
    `\nSeed failed: ${error instanceof Error ? error.message : String(error)}${
      problem ? `\n${JSON.stringify(problem)}` : ''
    }`
  );
  process.exitCode = 1;
});
