import type { ApiClient } from './api-client';

/**
 * Review-area scoring (slice 10): the areas a user may see, one request's scores in an area, and the area's
 * dashboard figures (decisions, matrix points, portfolio mix and backlog). These mirror the backend contract in
 * `ai-intake/backend/src/main/java/com/dlr/intake/scoring/internal`.
 */

/** The seeded review area with an active scoring model. */
export const AI_COUNCIL = 'ai-council';

/** A number on the model's scale, or `na` for Not applicable (only where the criterion allows it). */
export type ScoreValue = number | 'na';

export interface ScoringOutput {
  key: string;
  label: string;
}

export interface ScoringThreshold {
  output: string;
  op: string;
  value: number;
}

export interface ScoringClass {
  key: string;
  label: string;
  rank?: number | null;
  description?: string | null;
  inMix?: boolean;
  thresholds?: ScoringThreshold[];
}

export interface ScoringArea {
  key: string;
  name: string;
  outputs: ScoringOutput[];
  matrix?: { x: string; y: string } | null;
  sessions: boolean;
  scaleMin: number;
  scaleMax: number;
}

export interface ScoringCriterion {
  key: string;
  label: string;
  output: string;
  weight?: number | null;
  notApplicableAllowed: boolean;
}

export interface ScoreNotes {
  decisionAsked?: string | null;
  expectedImpact?: string | null;
  deliveryPath?: string | null;
  synergy?: string | null;
}

export interface ScoreSheet {
  version: number;
  criteria: { key: string; score?: number | null; notApplicable: boolean }[];
  outputs: Record<string, number>;
  classKey?: string | null;
  classLabel?: string | null;
  notes: ScoreNotes;
  readyAt?: string | null;
}

export interface ScoreModel extends ScoringArea {
  releaseNumber: number;
  criteria: ScoringCriterion[];
  combinations: { key: string; label: string; criteria: string[]; weight: number }[];
  classes: ScoringClass[];
  deliveryPaths: string[];
}

/** GET / PUT /api/requests/{id}/scores/{area}: the model, the sheet and what the user may do. */
export interface ScoresView {
  area: { key: string; name: string };
  model: ScoreModel;
  sheet: ScoreSheet;
  stepStarted: boolean;
  stepOpen: boolean;
  canScore: boolean;
  sessionDate?: string | null;
}

/** A request as one dashboard part lists it. */
export interface DashboardRow {
  requestId: string;
  requestNo: string;
  title: string;
  requestType: string;
  businessUnitCode: string;
  businessUnitName: string;
  rank: number;
  disposition: string;
  stepStatus: string;
  waiting: boolean;
  onHold: boolean;
  ready: boolean;
  outputs: Record<string, number>;
  classKey?: string | null;
  classLabel?: string | null;
  decisionAsked?: string | null;
  expectedImpact?: string | null;
  deliveryPath?: string | null;
  synergy?: string | null;
  raisedBy: string[];
}

export interface MixBar {
  classKey: string;
  label: string;
  description?: string | null;
  count: number;
  /** 0 to 1. */
  share: number;
  targetMin?: number | null;
  targetMax?: number | null;
  status: 'BELOW' | 'WITHIN' | 'ABOVE' | 'NO_TARGET';
  advice?: string | null;
}

export interface OutOfMix {
  classKey: string;
  label: string;
  description?: string | null;
  count: number;
}

export interface MatrixZone {
  xFrom: number;
  xTo: number;
  yFrom: number;
  yTo: number;
  classKey?: string | null;
}

/** GET /api/scoring/areas/{area}/dashboard: the four parts from one read of live data. */
export interface AreaDashboard {
  dataAsOf: string;
  area: ScoringArea;
  posture?: string | null;
  classes: ScoringClass[];
  sessionDate?: string | null;
  decisions: DashboardRow[];
  points: DashboardRow[];
  mix: MixBar[];
  notInMix: OutOfMix[];
  backlog: DashboardRow[];
  matrixZones: MatrixZone[];
}

/**
 * The areas with an active scoring model the user may see (Administrators: all). Slice 10c, C5: the one place that
 * decides this is `/api/me` (`scoringAreas`); there is no separate areas list endpoint.
 */
export const scoringAreas = async (api: ApiClient): Promise<{ key: string; name: string }[]> => {
  const me = await api.get<{ scoringAreas?: { key: string; name: string }[] }>('/api/me');
  return me.scoringAreas ?? [];
};

export const scoresView = (
  api: ApiClient,
  requestId: string,
  area: string = AI_COUNCIL
): Promise<ScoresView> => api.get<ScoresView>(`/api/requests/${requestId}/scores/${area}`);

/** Confirms one criterion, or marks it Not applicable, carrying the sheet's current version. */
export const confirmCriterion = (
  api: ApiClient,
  requestId: string,
  area: string,
  criterion: string,
  value: ScoreValue,
  version: number
): Promise<ScoresView> =>
  api.put<ScoresView>(`/api/requests/${requestId}/scores/${area}/criteria/${criterion}`, {
    data:
      value === 'na'
        ? { version, notApplicable: true }
        : { version, score: value, notApplicable: false },
  });

export const saveScoreNotes = (
  api: ApiClient,
  requestId: string,
  area: string,
  notes: ScoreNotes,
  version: number
): Promise<ScoresView> =>
  api.put<ScoresView>(`/api/requests/${requestId}/scores/${area}/notes`, {
    data: { version, ...notes },
  });

export const setScoreReady = (
  api: ApiClient,
  requestId: string,
  area: string,
  ready: boolean,
  version: number
): Promise<ScoresView> =>
  api.put<ScoresView>(`/api/requests/${requestId}/scores/${area}/ready`, {
    data: { version, ready },
  });

/**
 * Scores every criterion of the area's model, using the given value per criterion key (in the model's own order,
 * so the version is bumped once per write), then saves the notes and returns the resulting sheet.
 */
export const scoreSheet = async (
  api: ApiClient,
  requestId: string,
  scores: Record<string, ScoreValue>,
  area: string = AI_COUNCIL,
  notes: ScoreNotes = {}
): Promise<ScoreSheet> => {
  const { model, sheet } = await scoresView(api, requestId, area);
  let version = sheet.version;
  for (const criterion of model.criteria) {
    const value = scores[criterion.key];
    if (value === undefined) {
      throw new Error(`No score for the "${criterion.key}" criterion of ${area}.`);
    }
    const confirmed = await confirmCriterion(api, requestId, area, criterion.key, value, version);
    version = confirmed.sheet.version;
  }
  const saved = await saveScoreNotes(api, requestId, area, notes, version);
  return saved.sheet;
};

export const areaDashboard = (api: ApiClient, area: string = AI_COUNCIL): Promise<AreaDashboard> =>
  api.get<AreaDashboard>(`/api/scoring/areas/${area}/dashboard`);

export const setSessionDate = (
  api: ApiClient,
  area: string,
  date: string
): Promise<{ date: string | null }> =>
  api.put<{ date: string | null }>(`/api/scoring/areas/${area}/session`, { data: { date } });
