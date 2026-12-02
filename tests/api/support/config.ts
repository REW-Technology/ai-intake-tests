import { expect } from '@playwright/test';

import type { ApiClient } from '@/api/api-client';

/**
 * The admin configuration draft (Spec 4.11; slice 8a). There is one draft at a time, so these helpers create it,
 * change one setting, validate and dry-run it, and always discard it. Local and Dev data is disposable, so a
 * leftover draft from an interrupted run is discarded first instead of failing the case.
 */

export interface ConfigDraft {
  id: string;
  number: number;
  version: number;
  startedAs: string | null;
  startedFrom: number | null;
}

export interface ConfigSetting {
  key: string;
  name: string;
  type: string;
  value: number | null;
}

export interface SlaFirstResponse {
  workingDays: number;
  remindEveryWorkingDays: number;
  escalateAfterWorkingDays: number;
}

export interface SlaDecision {
  workingDays: number;
  remindEveryWorkingDays: number;
}

export interface ConfigSlaPolicy {
  key: string;
  name: string;
  firstResponse: SlaFirstResponse | null;
  decision: SlaDecision | null;
}

export interface ConfigReviewArea {
  key: string;
  name: string;
  active: boolean;
}

export interface ScoringWeight {
  key: string;
  label: string;
  output: string | null;
  weight: number | null;
}

export interface ScoringThreshold {
  output: string;
  op: string;
  value: number;
}

export interface ScoringClass {
  key: string;
  label: string;
  inMix: boolean;
  thresholds: ScoringThreshold[];
  targetMin: number | null;
  targetMax: number | null;
}

export interface ConfigScoringModel {
  key: string;
  name: string;
  outputs: { key: string; label: string }[];
  criteria: ScoringWeight[];
  combinations: ScoringWeight[];
  classes: ScoringClass[];
}

export interface ConfigDraftItems {
  draft: ConfigDraft;
  settings: ConfigSetting[];
  slaPolicies: ConfigSlaPolicy[];
  reviewAreas: ConfigReviewArea[];
  scoringModels: ConfigScoringModel[];
}

export interface ConfigRelease {
  number: number;
  status: string;
  source: string;
  publishedAt: string;
  publishedBy: { id: string; name: string } | null;
  note: string | null;
}

export interface ConfigReleasesPage {
  live: ConfigRelease | null;
  draft: ConfigDraft | null;
  past: { items: ConfigRelease[]; page: number; size: number; totalItems: number };
  onOlderReleases: { drafts: number; openRequests: number };
}

export interface SlaPolicyChange {
  name: string;
  firstResponse?: SlaFirstResponse;
  decision?: SlaDecision;
}

export interface ReviewAreaChange {
  name: string;
  active: boolean;
}

export interface ScoringClassChange {
  thresholds: number[];
  targetMin?: number;
  targetMax?: number;
}

export interface ScoringModelChange {
  criteria?: Record<string, number>;
  combinations?: Record<string, number>;
  classes?: Record<string, ScoringClassChange>;
}

export interface ConfigProblem {
  code: string;
  kind: string;
  key: string;
  path: string;
  message: string;
}

export interface ConfigValidation {
  problems: ConfigProblem[];
  manualAssignmentNeeded: string[];
}

export interface ConfigDryRun {
  total: number;
  changed: number;
  notEvaluated: { id: string; requestNo: string }[];
  areas: { key: string; name: string; gained: number; lost: number }[];
  requests: unknown[];
}

/** The draft that exists now, or null. */
export const currentDraft = async (api: ApiClient): Promise<ConfigDraftItems | null> => {
  const response = await api.raw('GET', '/api/admin/config/draft');
  if (response.status() === 404) return null;
  expect(response.status(), await response.text()).toBe(200);
  return (await response.json()) as ConfigDraftItems;
};

/** Creates a fresh draft from the live release, discarding a leftover one first. */
export const openDraft = async (api: ApiClient): Promise<ConfigDraft> => {
  const created = await api.raw('POST', '/api/admin/config/draft');
  if (created.status() === 201) return (await created.json()) as ConfigDraft;
  expect(created.status(), await created.text()).toBe(409);

  const leftover = (await currentDraft(api))!;
  const discarded = await api.raw(
    'DELETE',
    `/api/admin/config/draft?version=${leftover.draft.version}`
  );
  expect(discarded.status(), await discarded.text()).toBe(204);

  const retried = await api.raw('POST', '/api/admin/config/draft');
  expect(retried.status(), await retried.text()).toBe(201);
  return (await retried.json()) as ConfigDraft;
};

/** Discards the draft if there is one; safe to call in a cleanup step. */
export const discardDraft = async (api: ApiClient): Promise<void> => {
  const current = await api.raw('GET', '/api/admin/config/draft');
  if (current.status() === 404) return;
  expect(current.status()).toBe(200);
  const items = (await current.json()) as ConfigDraftItems;
  const response = await api.raw('DELETE', `/api/admin/config/draft?version=${items.draft.version}`);
  expect([204, 409], await response.text()).toContain(response.status());
};

/** Changes one draft setting and returns the draft at its new version. */
export const changeSetting = async (
  api: ApiClient,
  key: string,
  version: number,
  value: number
): Promise<ConfigDraft> =>
  api.put<ConfigDraft>(`/api/admin/config/draft/settings/${key}`, { data: { version, value } });

/** Runs the publish checks on the draft; changes nothing. */
export const validateDraft = async (
  api: ApiClient,
  version: number
): Promise<ConfigValidation> => {
  const response = await api.raw('POST', '/api/admin/config/draft/validate', {
    data: { version },
  });
  expect(response.status(), await response.text()).toBe(200);
  return (await response.json()) as ConfigValidation;
};

/** Runs the draft against the last 50 requests; changes nothing. */
export const dryRunDraft = async (api: ApiClient, version: number): Promise<ConfigDryRun> => {
  const response = await api.raw('POST', '/api/admin/config/draft/dry-run', {
    data: { version },
  });
  expect(response.status(), await response.text()).toBe(200);
  return (await response.json()) as ConfigDryRun;
};

/** The first setting with a numeric value, preferring the funding threshold the routing rules read. */
export const numericSetting = (settings: ConfigSetting[]): ConfigSetting => {
  const preferred = settings.find(
    (setting) => setting.key === 'funding_threshold' && setting.value !== null
  );
  const found = preferred ?? settings.find((setting) => setting.value !== null);
  expect(found, 'A numeric configuration setting').toBeDefined();
  return found!;
};

/** The Releases page: the live release, the draft, the past releases and the requests on older releases. */
export const configReleases = (api: ApiClient): Promise<ConfigReleasesPage> =>
  api.get<ConfigReleasesPage>('/api/admin/config/releases?page=0&size=20');

/** The live release's zip, as the Download live release button asks for it. */
export const liveReleaseContent = (api: ApiClient) =>
  api.raw('GET', '/api/admin/config/releases/live/content');

export const olderReleaseDrafts = (api: ApiClient) =>
  api.get<{ items: unknown[] }>('/api/admin/config/older-releases/drafts?page=0&size=20');

export const olderReleaseRequests = (api: ApiClient) =>
  api.get<{ items: unknown[] }>('/api/admin/config/older-releases/requests?page=0&size=20');

/** Saves an SLA policy; returns the raw answer so a refusal keeps its status and field errors. */
export const changeSlaPolicy = (
  api: ApiClient,
  key: string,
  version: number,
  body: SlaPolicyChange
) =>
  api.raw('PUT', `/api/admin/config/draft/sla-policies/${key}`, {
    data: { version, ...body },
  });

/** Saves a review area's name and Active; raw for the same reason. */
export const changeReviewArea = (
  api: ApiClient,
  key: string,
  version: number,
  body: ReviewAreaChange
) =>
  api.raw('PUT', `/api/admin/config/draft/review-areas/${key}`, {
    data: { version, ...body },
  });

/** Saves a scoring model's weights, class thresholds and targets; raw for the same reason. */
export const changeScoringModel = (
  api: ApiClient,
  key: string,
  version: number,
  body: ScoringModelChange
) =>
  api.raw('PUT', `/api/admin/config/draft/scoring-models/${key}`, {
    data: { version, ...body },
  });

/** Publish is asserted only through its refusals: a real publish changes the live release for every other test. */
export const publishDraft = (
  api: ApiClient,
  body: { version: number; note: string; manualAssignmentConfirmed?: string[] }
) => api.raw('POST', '/api/admin/config/draft/publish', { data: body });

/** Republish an earlier release; the live one and an unknown one are refused. */
export const republishRelease = (api: ApiClient, number: number) =>
  api.raw('POST', `/api/admin/config/releases/${number}/republish`);

/** Every configuration endpoint an Administrator has, with the status a caller gets. */
export const configEndpointStatuses = async (
  api: ApiClient
): Promise<Record<string, number>> => {
  const calls: { key: string; method: string; path: string; data?: unknown }[] = [
    { key: 'releases', method: 'GET', path: '/api/admin/config/releases' },
    { key: 'live content', method: 'GET', path: '/api/admin/config/releases/live/content' },
    { key: 'draft', method: 'GET', path: '/api/admin/config/draft' },
    { key: 'older drafts', method: 'GET', path: '/api/admin/config/older-releases/drafts' },
    { key: 'older requests', method: 'GET', path: '/api/admin/config/older-releases/requests' },
    { key: 'create draft', method: 'POST', path: '/api/admin/config/draft' },
    { key: 'validate', method: 'POST', path: '/api/admin/config/draft/validate', data: { version: 0 } },
    { key: 'dry run', method: 'POST', path: '/api/admin/config/draft/dry-run', data: { version: 0 } },
    {
      key: 'publish',
      method: 'POST',
      path: '/api/admin/config/draft/publish',
      data: { version: 0, note: 'x' },
    },
    {
      key: 'settings',
      method: 'PUT',
      path: '/api/admin/config/draft/settings/x',
      data: { version: 0 },
    },
    {
      key: 'sla policies',
      method: 'PUT',
      path: '/api/admin/config/draft/sla-policies/x',
      data: { version: 0, name: 'x' },
    },
    {
      key: 'review areas',
      method: 'PUT',
      path: '/api/admin/config/draft/review-areas/x',
      data: { version: 0, name: 'x', active: true },
    },
    {
      key: 'scoring models',
      method: 'PUT',
      path: '/api/admin/config/draft/scoring-models/x',
      data: { version: 0 },
    },
    { key: 'republish', method: 'POST', path: '/api/admin/config/releases/1/republish' },
    { key: 'discard', method: 'DELETE', path: '/api/admin/config/draft?version=0' },
  ];
  const statuses: Record<string, number> = {};
  for (const call of calls) {
    const response = await api.raw(call.method, call.path, { data: call.data });
    statuses[call.key] = response.status();
  }
  return statuses;
};
