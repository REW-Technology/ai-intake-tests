import type { MockBackend } from '@/mocks';

import { BUSINESS_UNIT_ALPHA, BUSINESS_UNIT_BETA, type RequestDetail } from './my-requests.helpers';

/**
 * Mocks and builders for Epic 6's UI tests (US 6.1–6.5): the three dashboards, their tables, the Scope Summary
 * Report tab and the chart data. Figures mirror `ai-intake/frontend/src/test/msw/dashboards.ts`; the mock applies
 * no filter itself, so each test asserts the query the app sent and renders the answer it was given.
 */

export interface Unit {
  id: string;
  code: string;
  name: string;
}

export const UNIT_A: Unit = { ...BUSINESS_UNIT_ALPHA };
export const UNIT_B: Unit = { ...BUSINESS_UNIT_BETA };
export const DATA_AS_OF = '2026-11-23T10:15:00Z';

export interface MonthCount {
  month: string;
  requests: number;
}

export interface TypeCount {
  key: string | null;
  name: string | null;
  requests: number;
}

export interface UnitCount {
  unit: Unit | null;
  requests: number;
}

export interface Intake {
  dataAsOf: string;
  submittedPerMonth: MonthCount[];
  last12Months: MonthCount[];
  byRequestType: TypeCount[];
  byBusinessUnit: UnitCount[];
  approvalRate: { approved: number; rejected: number; withdrawn: number };
}

export const intakeFigures = (): Intake => ({
  dataAsOf: DATA_AS_OF,
  submittedPerMonth: [
    { month: '2026-10', requests: 3 },
    { month: '2026-11', requests: 5 },
  ],
  last12Months: [
    { month: '2026-10', requests: 3 },
    { month: '2026-11', requests: 5 },
  ],
  byRequestType: [
    { key: 'ai-initiative', name: 'AI Initiative', requests: 6 },
    { key: null, name: null, requests: 2 },
  ],
  byBusinessUnit: [
    { unit: UNIT_A, requests: 6 },
    { unit: UNIT_B, requests: 2 },
  ],
  approvalRate: { approved: 4, rejected: 1, withdrawn: 1 },
});

export interface StatusCount {
  status: string;
  requests: number;
}

export interface Inventory {
  dataAsOf: string;
  byStatus: StatusCount[];
  byRequestType: TypeCount[];
  byBusinessUnit: UnitCount[];
  openByPriority: { priority: string; requests: number }[];
  openClosedPerMonth: { month: string; open: number; closed: number }[];
}

export const inventoryFigures = (): Inventory => ({
  dataAsOf: DATA_AS_OF,
  byStatus: [
    { status: 'UNDER_REVIEW', requests: 3 },
    { status: 'APPROVED', requests: 4 },
  ],
  byRequestType: [{ key: 'ai-initiative', name: 'AI Initiative', requests: 7 }],
  byBusinessUnit: [{ unit: UNIT_A, requests: 7 }],
  openByPriority: [
    { priority: 'HIGH', requests: 1 },
    { priority: 'MEDIUM', requests: 2 },
    { priority: 'LOW', requests: 0 },
  ],
  openClosedPerMonth: [
    { month: '2026-10', open: 2, closed: 3 },
    { month: '2026-11', open: 3, closed: 4 },
  ],
});

export interface Aging {
  dataAsOf: string;
  averageApprovalPerMonth: { month: string; workingDays: number | null; requests: number }[];
  pendingAgePerMonth: { month: string; workingDays: number | null; requests: number }[];
  byReviewer: { reviewer?: { id: string; name: string }; workingDays: number; steps: number }[];
  byStage: { stage: number; name?: string | null; workingDays: number; steps: number }[];
}

export const agingFigures = (): Aging => ({
  dataAsOf: DATA_AS_OF,
  averageApprovalPerMonth: [
    { month: '2026-10', workingDays: 12.5, requests: 2 },
    { month: '2026-11', workingDays: null, requests: 0 },
  ],
  pendingAgePerMonth: [
    { month: '2026-10', workingDays: 4, requests: 3 },
    { month: '2026-11', workingDays: 6.5, requests: 3 },
  ],
  byReviewer: [
    {
      reviewer: { id: '00000000-0000-4000-8000-0000000000a1', name: 'Local Reviewer' },
      workingDays: 3.2,
      steps: 4,
    },
    { workingDays: 1, steps: 1 },
  ],
  byStage: [
    { stage: 10, name: 'Prepare', workingDays: 2.8, steps: 5 },
    { stage: 20, name: null, workingDays: 1.2, steps: 2 },
  ],
});

export interface OverdueStep {
  stepId: string;
  requestId: string;
  requestNo: string;
  title: string;
  area: { key: string; name: string };
  assignee: { id: string; name: string } | null;
  target: 'FIRST_RESPONSE' | 'DECISION';
  dueAt: string;
  overdueWorkingDays: number;
}

export const overdueStep = (overrides: Partial<OverdueStep> = {}): OverdueStep => ({
  stepId: 'c0000000-0000-4000-8000-000000000001',
  requestId: 'a0000000-0000-4000-8000-000000000001',
  requestNo: 'TSA-1126-00001',
  title: 'Late request',
  area: { key: 'security-architecture', name: 'Security Architecture' },
  assignee: { id: '00000000-0000-4000-8000-0000000000a1', name: 'Local Reviewer' },
  target: 'FIRST_RESPONSE',
  dueAt: '2026-11-20T00:00:00Z',
  overdueWorkingDays: 4,
  ...overrides,
});

/** A page-sized set of late steps: enough to exercise the table's server paging. */
export const overdueSteps = (count: number): OverdueStep[] =>
  Array.from({ length: count }, (_, index) =>
    overdueStep({
      stepId: `c0000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
      requestId: `a0000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
      requestNo: `TSA-1126-${String(index + 1).padStart(5, '0')}`,
      title: `Late request ${index + 1}`,
      overdueWorkingDays: count - index,
    })
  );

export interface AllRequest {
  id: string;
  requestNo: string;
  title: string;
  requestType: { key: string; name: string };
  businessUnit: Unit | null;
  status: string;
  priority: string;
  submittedAt: string | null;
  updatedAt: string;
  assignedOwner: { kind: string; area?: { key: string; name: string }; user?: { name: string } }[];
  waitingOn: { key: string; name: string }[];
}

export const allRequest = (overrides: Partial<AllRequest> = {}): AllRequest => ({
  id: 'a0000000-0000-4000-8000-000000000001',
  requestNo: 'TSA-1126-00001',
  title: 'A request',
  requestType: { key: 'ai-initiative', name: 'AI Initiative' },
  businessUnit: UNIT_A,
  status: 'UNDER_REVIEW',
  priority: 'HIGH',
  submittedAt: '2026-11-20T09:00:00Z',
  updatedAt: '2026-11-21T09:00:00Z',
  assignedOwner: [
    { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
  ],
  waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
  ...overrides,
});

/** A page-sized set of requests: enough to exercise the table's server paging. */
export const allRequests = (count: number): AllRequest[] =>
  Array.from({ length: count }, (_, index) =>
    allRequest({
      id: `a0000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
      requestNo: `TSA-1126-${String(index + 1).padStart(5, '0')}`,
      title: `Inventory request ${index + 1}`,
    })
  );

export interface Summary {
  id: string;
  requestNo: string;
  title: string;
  status: string;
  decisionStatus: string;
  businessUnit: Unit;
  valueDrivers: string[];
}

export const summary = (overrides: Partial<Summary> = {}): Summary => ({
  id: 'a0000000-0000-4000-8000-000000000001',
  requestNo: 'TSA-1126-00001',
  title: 'A request',
  status: 'UNDER_REVIEW',
  decisionStatus: 'IN_REVIEW',
  businessUnit: UNIT_A,
  valueDrivers: ['Cost Reduction'],
  ...overrides,
});

export interface PageOf<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
}

export const pageOf = <T>(items: T[], size = 10): PageOf<T> => ({
  items,
  page: 0,
  size,
  totalItems: items.length,
});

/** Slices a full list by the page the app asked for, so a test can exercise server paging with more data. */
const pageFrom = <T>(url: URL, items: T[], defaultSize = 10): PageOf<T> => {
  const page = Number(url.searchParams.get('page') ?? '0');
  const size = Number(url.searchParams.get('size') ?? defaultSize);
  return {
    items: items.slice(page * size, (page + 1) * size),
    page,
    size,
    totalItems: items.length,
  };
};

export interface Problem {
  status: number;
  code: string;
  title?: string;
  detail?: string;
  fieldErrors?: Record<string, string>;
}

export interface DashboardMockOptions {
  units?: Unit[];
  intake?: Intake;
  inventory?: Inventory;
  aging?: Aging;
  overdue?: PageOf<OverdueStep>;
  requests?: PageOf<AllRequest>;
  summaries?: PageOf<Summary>;
  /** A full list the mock pages by the query, so a test can prove the table's server paging. */
  overdueItems?: OverdueStep[];
  requestItems?: AllRequest[];
  summaryItems?: Summary[];
  requestTypes?: { key: string; name: string }[];
  reviewAreas?: { key: string; name: string }[];
  people?: { id: string; name: string; email: string }[];
  /** A problem instead of the tab's figures, e.g. RANGE_TOO_LONG. */
  intakeProblem?: Problem;
  /** A problem instead of the late steps, e.g. a failed load. */
  overdueProblem?: Problem;
}

export interface DashboardCalls {
  intake: URL[];
  inventory: URL[];
  aging: URL[];
  overdue: URL[];
  allRequests: URL[];
  summaries: URL[];
  exports: URL[];
}

/**
 * Serves the shell and one dashboard tab's endpoints. The inventory's table reads `/api/requests` for an
 * Administrator and `/api/request-summaries` for an Observer; both are registered, so the persona picks.
 */
export const mockDashboards = async (
  mocks: MockBackend,
  options: DashboardMockOptions = {}
): Promise<DashboardCalls> => {
  const calls: DashboardCalls = {
    intake: [],
    inventory: [],
    aging: [],
    overdue: [],
    allRequests: [],
    summaries: [],
    exports: [],
  };
  const units = options.units ?? [UNIT_A, UNIT_B];

  await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
  await mocks.json(
    'GET',
    '/api/dashboards/business-units',
    units.map((unit) => ({ ...unit, active: true }))
  );
  await mocks.json('GET', '/api/request-types', {
    items: options.requestTypes ?? [
      { key: 'ai-initiative', name: 'AI Initiative', category: null, description: null },
      { key: 'data-access', name: 'Data Access', category: null, description: null },
    ],
  });
  await mocks.json('GET', '/api/review-areas', {
    items: options.reviewAreas ?? [
      { key: 'security-architecture', name: 'Security Architecture' },
      { key: 'legal', name: 'Legal' },
    ],
  });
  await mocks.json('GET', '/api/scoring/areas', []);
  await mocks.json('GET', '/api/users', { items: options.people ?? [] });

  if (options.intakeProblem) {
    const problem = options.intakeProblem;
    await mocks.on('GET', '/api/dashboards/intake-volume', ({ url }) => {
      calls.intake.push(url);
      return { status: problem.status, body: problem, contentType: 'application/problem+json' };
    });
  } else {
    const intake = options.intake ?? intakeFigures();
    await mocks.on('GET', '/api/dashboards/intake-volume', ({ url }) => {
      calls.intake.push(url);
      return { body: intake };
    });
  }

  const inventory = options.inventory ?? inventoryFigures();
  await mocks.on('GET', '/api/dashboards/request-inventory', ({ url }) => {
    calls.inventory.push(url);
    return { body: inventory };
  });

  const aging = options.aging ?? agingFigures();
  await mocks.on('GET', '/api/dashboards/approval-aging', ({ url }) => {
    calls.aging.push(url);
    return { body: aging };
  });

  if (options.overdueProblem) {
    const problem = options.overdueProblem;
    await mocks.on('GET', '/api/dashboards/approval-aging/overdue-steps', ({ url }) => {
      calls.overdue.push(url);
      return { status: problem.status, body: problem, contentType: 'application/problem+json' };
    });
  } else {
    const overdue = options.overdue ?? pageOf([overdueStep()]);
    const overdueItems = options.overdueItems;
    await mocks.on('GET', '/api/dashboards/approval-aging/overdue-steps', ({ url }) => {
      calls.overdue.push(url);
      return { body: overdueItems ? pageFrom(url, overdueItems) : overdue };
    });
  }

  const requests = options.requests ?? pageOf([allRequest()]);
  const requestItems = options.requestItems;
  await mocks.on('GET', '/api/requests', ({ url }) => {
    calls.allRequests.push(url);
    return { body: requestItems ? pageFrom(url, requestItems) : requests };
  });

  const summaries = options.summaries ?? pageOf([summary()]);
  const summaryItems = options.summaryItems;
  await mocks.on('GET', '/api/request-summaries', ({ url }) => {
    calls.summaries.push(url);
    return { body: summaryItems ? pageFrom(url, summaryItems) : summaries };
  });

  for (const path of [
    '/api/dashboards/intake-volume/export',
    '/api/dashboards/approval-aging/export',
    '/api/requests/export',
    '/api/request-summaries/export',
  ]) {
    await mocks.on('POST', path, ({ url }) => {
      calls.exports.push(url);
      return {
        contentType: 'text/csv;charset=UTF-8',
        body: '\uFEFFChart,Category,Requests\n',
        headers: { 'content-disposition': 'attachment; filename="export.csv"' },
      };
    });
  }

  return calls;
};

/** Serves a request's Scope Summary Report and records each Retry an Administrator asks for. */
export const mockScopeReport = async (
  mocks: MockBackend,
  requestId: string,
  report: ScopeReport
): Promise<{ retries: URL[] }> => {
  const retries: URL[] = [];
  await mocks.json('GET', `/api/requests/${requestId}/scope-report`, report);
  await mocks.json('GET', `/api/requests/${requestId}/scores`, { areas: [] });
  await mocks.on('POST', `/api/requests/${requestId}/scope-report/retry`, ({ url }) => {
    retries.push(url);
    return { status: 202 };
  });
  return { retries };
};

/** The Scope Summary Report as the tab reads it (slice 7c). */
export interface ScopeReport {
  state: 'NOT_YET' | 'PREPARING' | 'READY' | 'FAILED';
  changedAt: string | null;
  versions: { version: number; generatedAt: string; reason: string }[];
}

export const scopeReport = (overrides: Partial<ScopeReport> = {}): ScopeReport => ({
  state: 'READY',
  changedAt: '2026-11-24T10:00:00Z',
  // The tab takes the first version as the latest (the API lists them newest first).
  versions: [
    { version: 2, generatedAt: '2026-11-24T10:00:00Z', reason: 'ANSWERS_EDITED' },
    { version: 1, generatedAt: '2026-11-23T10:00:00Z', reason: 'UNDER_REVIEW' },
  ],
  ...overrides,
});

export const requestWithReport = (overrides: Partial<RequestDetail> = {}): RequestDetail => ({
  id: 'a0000000-0000-4000-8000-000000000001',
  requestNo: 'TSA-1126-00001',
  title: 'A request with a report',
  requestType: { key: 'ai-initiative', name: 'AI Initiative' },
  businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
  status: 'UNDER_REVIEW',
  priority: 'MEDIUM',
  round: 1,
  submittedAt: '2026-11-20T09:00:00Z',
  updatedAt: '2026-11-24T10:00:00Z',
  version: 3,
  requester: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
  assignedOwner: [
    { kind: 'AREA', area: { key: 'security-architecture', name: 'Security Architecture' } },
  ],
  waitingOn: [{ key: 'security-architecture', name: 'Security Architecture' }],
  availableActions: [],
  reviewActionsBlocked: false,
  canViewScopeReport: true,
  ...overrides,
});
