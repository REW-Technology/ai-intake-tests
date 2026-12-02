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

export interface ConfigDraftItems {
  draft: ConfigDraft;
  settings: ConfigSetting[];
  slaPolicies: unknown[];
  reviewAreas: unknown[];
  scoringModels: unknown[];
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
