import { setTimeout as sleep } from 'node:timers/promises';

import { PDFParse } from 'pdf-parse';

import type { ApiClient } from '@/api/api-client';

import type { Answers } from './ai-initiative';

/** A STEP set as the evaluation and the request's answers expose it. */
export interface StepSetView {
  key: string;
  afterSection: string;
  reasonText: string;
  fields: string[];
}

/** GET /api/requests/{id}/answers: the stored answers and what the pinned release shows of them. */
export interface RequestAnswers {
  releaseNumber: number;
  revision: number;
  title: string;
  answers: Answers;
  evaluation: {
    sections: { key: string; fields: string[] }[];
    stepSets: StepSetView[];
    fieldErrors: Record<string, string>;
    outstanding: { item: string; path: string; code: string }[];
    canAskStepOverride: boolean;
  };
}

/** GET /api/drafts/{id} as an administrator reads a draft whose requester asked for an override. */
export interface AdminDraft {
  id: string;
  version: number;
  title: string;
  evaluation: {
    outstanding: { item: string; path: string; code: string }[];
    canAskStepOverride: boolean;
  };
  overrideAskedAt?: string;
  overrideAskNote?: string;
  canOverrideAndSubmit: boolean;
  requester: { id: string; name: string };
}

export interface ScopeReportState {
  state: 'NOT_YET' | 'PREPARING' | 'READY' | 'FAILED';
  versions: { version: number; generatedAt: string; reason: string }[];
}

export const askOverride = (api: ApiClient, id: string, note: string) =>
  api.post<{ overrideAskedAt: string }>(`/api/drafts/${id}/step-override-request`, {
    data: { note },
  });

/** The ask without throwing, for the refusal codes. */
export const askOverrideRaw = (api: ApiClient, id: string, note: string) =>
  api.raw('POST', `/api/drafts/${id}/step-override-request`, { data: { note } });

export const overrideSubmit = (api: ApiClient, id: string, version: number, reason: string) =>
  api.raw('POST', `/api/drafts/${id}/override-submit`, { data: { version, reason } });

export const adminDraft = (api: ApiClient, id: string) => api.get<AdminDraft>(`/api/drafts/${id}`);

export const requestAnswers = (api: ApiClient, id: string) =>
  api.get<RequestAnswers>(`/api/requests/${id}/answers`);

export const scopeReport = (api: ApiClient, id: string) =>
  api.get<ScopeReportState>(`/api/requests/${id}/scope-report`);

/**
 * Waits for the report job: local renders a changed request's report a few seconds after the change, while
 * deployed environments can take longer. Returns the ready state with its newest version first.
 */
export const waitForScopeReport = async (
  api: ApiClient,
  id: string,
  timeoutMs = 100_000
): Promise<ScopeReportState> => {
  const deadline = Date.now() + timeoutMs;
  let last: ScopeReportState | undefined;
  while (Date.now() < deadline) {
    last = await scopeReport(api, id);
    if (last.state === 'READY' && last.versions.length > 0) return last;
    if (last.state === 'FAILED') throw new Error(`Scope report ${id} failed to render.`);
    await sleep(1_000);
  }
  throw new Error(`Scope report ${id} is not ready: ${last?.state ?? 'no answer'}.`);
};

/** A version's PDF, as text. The report marks STEP responses and the answers under them. */
export const scopeReportText = async (
  api: ApiClient,
  id: string,
  version: number
): Promise<string> => {
  const response = await api.raw(
    'GET',
    `/api/requests/${id}/scope-report/versions/${version}/content?disposition=attachment`
  );
  if (response.status() !== 200) {
    throw new Error(`Scope report PDF ${id} v${version} answered ${response.status()}.`);
  }
  const parser = new PDFParse({ data: await response.body() });
  try {
    const result = await parser.getText();
    // PDF line wraps break long answers; assertions compare words, not layout.
    return result.text.replace(/\s+/g, ' ').trim();
  } finally {
    await parser.destroy();
  }
};
