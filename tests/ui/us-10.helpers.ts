import { localUserIdFromRequest, mockIdentityForLocalUser, type MockBackend } from '@/mocks';

import { DATA_AS_OF, type Problem } from './us-6.helpers';

/**
 * Mocks and builders for the REVIEW AREAS dashboard (slice 10a): the areas a user may see and one area's four parts
 * (decisions for the session, the expected-value/feasibility matrix, the portfolio mix and the prioritized backlog).
 * Figures mirror `ai-intake/frontend/src/pages/DashboardsPage/__tests__/ReviewAreas.test.tsx`.
 */

export interface AreaOutput {
  key: string;
  label: string;
}

export interface ScoringArea {
  key: string;
  name: string;
  outputs: AreaOutput[];
  matrix?: { x: string; y: string };
  sessions: boolean;
  scaleMin: number;
  scaleMax: number;
  /** The delivery paths a reviewer picks from; empty leaves the backlog's Delivery path column out (choice 7). */
  deliveryPaths: string[];
}

export interface AreaRow {
  requestId: string;
  requestNo: string;
  title: string;
  requestType: string;
  businessUnitCode: string;
  businessUnitName: string;
  disposition: 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
  stepDisposition:
    | 'READY'
    | 'IN_REVIEW'
    | 'ON_HOLD'
    | 'WAITING'
    | 'RECOMMENDED'
    | 'NOT_RECOMMENDED'
    | 'NOT_APPLICABLE'
    | 'OVERRIDDEN'
    | 'CANCELLED';
  /** The AI draft's state (C39): READY/RUNNING shows an AI mark; NONE/FAILED shows "Not scored". */
  draftState: 'NONE' | 'RUNNING' | 'READY' | 'FAILED';
  /** The other areas still to confirm their scores on it (slice 9a, 5j); empty when none. */
  scoringBy: { key: string; name: string }[];
  outputs: Record<string, number>;
  raisedBy: string[];
  rank: number;
  ready: boolean;
  onHold: boolean;
  waiting: boolean;
  classKey?: string;
  classLabel?: string;
  decisionAsked?: string;
  deliveryPath?: string;
  expectedImpact?: string;
  synergy?: string;
}

export interface AreaClass {
  key: string;
  label: string;
  rank: number;
  inMix: boolean;
  description?: string;
  thresholds: { op: string; output: string; value: number }[];
}

export interface AreaMixBar {
  classKey: string;
  label: string;
  count: number;
  share: number;
  status: 'BELOW' | 'WITHIN' | 'ABOVE' | 'NO_TARGET';
  targetMin?: number;
  targetMax?: number;
  description?: string;
  advice?: string;
}

export interface AreaDashboard {
  area: ScoringArea;
  dataAsOf: string;
  matrixZones: { classKey?: string; xFrom: number; xTo: number; yFrom: number; yTo: number }[];
  notInMix: { classKey: string; label: string; count: number; description?: string }[];
  sessionDate?: string;
  posture?: string;
  classes: AreaClass[];
  decisions: AreaRow[];
  points: AreaRow[];
  mix: AreaMixBar[];
  backlog: AreaRow[];
}

export const councilArea = (overrides: Partial<ScoringArea> = {}): ScoringArea => ({
  key: 'ai-council',
  name: 'AI Council',
  outputs: [
    { key: 'value', label: 'Expected value' },
    { key: 'feasibility', label: 'Feasibility' },
  ],
  matrix: { x: 'feasibility', y: 'value' },
  sessions: true,
  scaleMin: 0,
  scaleMax: 4,
  deliveryPaths: [],
  ...overrides,
});

export const areaRow = (overrides: Partial<AreaRow> = {}): AreaRow => ({
  requestId: 'b5c0b0a8-1a2b-4c3d-8e9f-000000000001',
  requestNo: 'TSA-1126-00001',
  title: 'Forecast assistant',
  requestType: 'AI Initiative',
  businessUnitCode: 'TSA',
  businessUnitName: 'Test Unit Alpha',
  disposition: 'IN_REVIEW',
  stepDisposition: 'IN_REVIEW',
  draftState: 'NONE',
  scoringBy: [],
  outputs: {},
  raisedBy: [],
  rank: 1,
  ready: false,
  onHold: false,
  waiting: false,
  ...overrides,
});

export const quickWinRow = (overrides: Partial<AreaRow> = {}): AreaRow =>
  areaRow({
    requestId: 'b5c0b0a8-1a2b-4c3d-8e9f-000000000002',
    requestNo: 'TSA-1126-00002',
    title: 'Contract renewal radar',
    outputs: { value: 2.4, feasibility: 2.1 },
    classKey: 'quick_win',
    classLabel: 'Quick win',
    ready: true,
    stepDisposition: 'READY',
    decisionAsked: 'Fund a pilot',
    raisedBy: ['Legal'],
    deliveryPath: 'Buy',
    expectedImpact: 'Two weeks saved each quarter',
    rank: 1,
    ...overrides,
  });

export const heldRow = (overrides: Partial<AreaRow> = {}): AreaRow =>
  areaRow({
    requestId: 'b5c0b0a8-1a2b-4c3d-8e9f-000000000003',
    requestNo: 'TSA-1126-00003',
    title: 'Supplier risk digest',
    outputs: { value: 3.2, feasibility: 1.1 },
    classKey: 'moonshot',
    classLabel: 'Moonshot',
    onHold: true,
    stepDisposition: 'ON_HOLD',
    rank: 2,
    ...overrides,
  });

export const unscoredRow = (overrides: Partial<AreaRow> = {}): AreaRow =>
  areaRow({
    requestId: 'b5c0b0a8-1a2b-4c3d-8e9f-000000000004',
    requestNo: 'TSA-1126-00004',
    title: 'Invoice matcher',
    rank: 3,
    ...overrides,
  });

export const waitingRow = (overrides: Partial<AreaRow> = {}): AreaRow =>
  areaRow({
    requestId: 'b5c0b0a8-1a2b-4c3d-8e9f-000000000005',
    requestNo: 'TSA-1126-00005',
    title: 'Ticket triage',
    waiting: true,
    stepDisposition: 'WAITING',
    rank: 4,
    ...overrides,
  });

/** A page-sized set of backlog rows, to exercise the table's client paging. */
export const backlogRows = (count: number): AreaRow[] =>
  Array.from({ length: count }, (_, index) =>
    areaRow({
      requestId: `b5c0b0a8-1a2b-4c3d-8e9f-${String(index + 1).padStart(12, '0')}`,
      requestNo: `TSA-1126-${String(index + 1).padStart(5, '0')}`,
      title: `Backlog request ${index + 1}`,
      outputs: { value: 3.5, feasibility: 3 },
      classKey: 'lighthouse',
      classLabel: 'Lighthouse',
      rank: index + 1,
    })
  );

export const areaDashboard = (overrides: Partial<AreaDashboard> = {}): AreaDashboard => {
  const quickWin = quickWinRow();
  const held = heldRow();
  return {
    area: councilArea(),
    dataAsOf: DATA_AS_OF,
    matrixZones: [
      { classKey: 'lighthouse', xFrom: 2.5, xTo: 4, yFrom: 2.5, yTo: 4 },
      { xFrom: 0, xTo: 2.5, yFrom: 0, yTo: 2.5 },
    ],
    notInMix: [
      { classKey: 'low_value', label: 'Low value', description: 'Park or stop', count: 0 },
    ],
    sessionDate: '2026-12-10',
    posture: 'Recommended posture: business game-changer, leading with Lighthouses.',
    classes: [
      {
        key: 'lighthouse',
        label: 'Lighthouse',
        rank: 1,
        inMix: true,
        thresholds: [
          { output: 'value', op: 'gte', value: 2.5 },
          { output: 'feasibility', op: 'gte', value: 2.5 },
        ],
      },
      { key: 'quick_win', label: 'Quick win', rank: 2, inMix: true, thresholds: [] },
      { key: 'moonshot', label: 'Moonshot', rank: 3, inMix: true, thresholds: [] },
      {
        key: 'low',
        label: 'Low value',
        rank: 4,
        inMix: false,
        description: 'Park or stop',
        thresholds: [],
      },
    ],
    decisions: [quickWin],
    points: [quickWin, held],
    mix: [
      {
        classKey: 'lighthouse',
        label: 'Lighthouse',
        count: 0,
        share: 0,
        targetMin: 30,
        targetMax: 50,
        status: 'BELOW',
      },
      {
        classKey: 'quick_win',
        label: 'Quick win',
        description: 'Easy to implement; drives near-term value',
        count: 1,
        share: 1,
        targetMin: 20,
        targetMax: 40,
        status: 'ABOVE',
        advice: 'Too many quick wins: look for bigger bets.',
      },
      { classKey: 'moonshot', label: 'Moonshot', count: 0, share: 0, status: 'NO_TARGET' },
    ],
    backlog: [quickWin, held, unscoredRow(), waitingRow()],
    ...overrides,
  };
};

export interface ReviewAreaCalls {
  dashboard: URL[];
  sessions: unknown[];
}

export interface ReviewAreaMockOptions {
  areas?: ScoringArea[];
  /** A dashboard per area key; the first area's is the fallback. */
  dashboards?: Record<string, AreaDashboard>;
  /** A problem instead of the dashboard, e.g. a failed load. */
  dashboardProblem?: Problem;
}

/**
 * Serves the REVIEW AREAS endpoints (called after `mockDashboards`, so it wins over its empty areas list): the areas
 * the user may see, each area's dashboard, and setting a session date. Records the queries and the PUT bodies.
 */
export const mockReviewAreas = async (
  mocks: MockBackend,
  options: ReviewAreaMockOptions = {}
): Promise<ReviewAreaCalls> => {
  const calls: ReviewAreaCalls = { dashboard: [], sessions: [] };
  const areas = options.areas ?? [councilArea()];
  const fallback = options.dashboards?.[areas[0]?.key ?? ''] ?? areaDashboard();

  // Slice 10c, C5: the visible scoring areas come from `/api/me`, not a separate list endpoint. Keep the signed-in
  // identity (roles, name, scope) and replace only the scoring feature flag and the areas the test offers.
  const scoringAreas = areas.map(({ key, name }) => ({ key, name }));
  await mocks.on('GET', '/api/me', ({ request }) => {
    const base = mockIdentityForLocalUser(localUserIdFromRequest(request) ?? '');
    if (!base) throw new Error('No mocked identity for the current local user.');
    return { body: { ...base, features: { scoring: true }, scoringAreas } };
  });

  await mocks.json('GET', '/api/scoring/areas', areas);
  await mocks.on('GET', '/api/scoring/areas/:area/dashboard', ({ url, params }) => {
    calls.dashboard.push(url);
    if (options.dashboardProblem) {
      const problem = options.dashboardProblem;
      return { status: problem.status, body: problem, contentType: 'application/problem+json' };
    }
    const areaKey = params.area ?? '';
    const board = options.dashboards?.[areaKey] ?? fallback;
    const area = areas.find((one) => one.key === areaKey) ?? board.area;
    return { body: { ...board, area } };
  });
  await mocks.on('PUT', '/api/scoring/areas/:area/session', async ({ request }) => {
    calls.sessions.push(await request.postDataJSON());
    return { body: { date: '2027-01-14' } };
  });

  return calls;
};
