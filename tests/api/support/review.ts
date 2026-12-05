import type { ApiClient } from '@/api/api-client';
import type { Me } from '@/api/types';
import type { RandomSource } from '@/test-data';

import { type Answers, baseAnswers, createDraft, seed, submit } from './ai-initiative';

/** The area the confidential AI Initiative routes to; `reviewerTech` reviews it locally. */
export const SECURITY_AREA = 'security-architecture';

export interface SubmittedRequest {
  id: string;
  requestNo: string;
  title: string;
  status: string;
  priority?: string;
  version?: number;
  reviewAreas: { key: string; name: string }[];
}

export interface ReviewAction {
  id?: string;
  action: string;
  comment: string;
  actor?: { id: string; name: string };
  recordedForArea?: { key: string; name: string };
  at?: string;
}

export interface InformationRequest {
  id: string;
  question: string;
  askedBy?: { id: string; name: string };
  askedAt?: string;
  answer?: string | null;
  answeredBy?: { id: string; name: string } | null;
  answeredAt?: string | null;
}

export interface ReviewStep {
  id: string;
  version: number;
  round?: number;
  stage?: number;
  status: string;
  blocking?: boolean;
  origin?: string;
  area: { key: string; name: string };
  assignee?: { id: string; name: string } | null;
  delegatedFrom?: { id: string; name: string } | null;
  escalatedAt?: string | null;
  dueAt?: string | null;
  availableActions?: string[];
  actions?: ReviewAction[];
  informationRequests?: InformationRequest[];
}

export interface ReviewStage {
  number?: number;
  name?: string;
  steps: ReviewStep[];
}

export interface ReviewRound {
  round: number;
  releaseNumber?: number;
  stages: ReviewStage[];
}

export interface Reviews {
  rounds: ReviewRound[];
}

export interface RoutedRule {
  key: string;
  name: string;
}

export interface HistoryEntry {
  id: string;
  at: string;
  action: string;
  actor?: { id: string; name: string } | null;
  byPortal: boolean;
  onBehalfOf?: { id: string; name: string } | null;
  reason?: string | null;
  rules: RoutedRule[];
  area?: { key: string; name: string } | null;
}

export interface QueueItem {
  request: {
    id: string;
    requestNo: string;
    title: string;
    requestType: { key: string; name: string };
    priority: string;
    submittedAt: string;
  };
  step: ReviewStep & { area: { key: string; name: string } };
}

export interface AssigneeCandidate {
  id: string;
  name: string;
  email: string;
}

export interface StepResult {
  step: ReviewStep;
  request: { status: string; version: number };
}

export type ReviewerAction =
  'RECOMMEND' | 'NOT_RECOMMEND' | 'REQUEST_INFORMATION' | 'ADD_RECOMMENDATION' | 'NOT_APPLICABLE';

export interface Notification {
  id: string;
  type: string;
  request: { id: string; requestNo: string | null; title: string };
  status?: string;
  createdAt: string;
  readAt?: string | null;
}

export interface AuditEntry {
  id: string;
  at: string;
  action: string;
  entity: string;
  actor?: { id: string; name: string } | null;
  requestId?: string | null;
  requestNo?: string | null;
  reason?: string | null;
}

export interface EmailOutboxEntry {
  id: string;
  notificationType: string;
  requestNo: string | null;
  toUserId: string;
  status: string;
  createdAt: string;
}

interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
}

/** A complete AI Initiative with Confidential data, so it routes to Security Architecture. */
export const confidentialAnswers = (
  values: Awaited<ReturnType<typeof seed>>,
  random: RandomSource
): Answers => ({
  ...baseAnswers(values),
  data_sensitivity: 'CONFIDENTIAL',
  security_impact: 'LOW',
  security_impact_justification: random.sentence(),
});

/** Submits a confidential AI Initiative and returns the Request ID and status the server assigned. */
export const submitConfidential = async (
  api: ApiClient,
  random: RandomSource,
  label: string,
  businessUnit?: string
): Promise<SubmittedRequest> => {
  const seeded = await seed(api);
  const values = businessUnit ? { ...seeded, businessUnit } : seeded;
  const draft = await createDraft(
    api,
    values,
    random.requestName(label),
    confidentialAnswers(values, random)
  );
  const response = await submit(api, draft.id, draft.version);
  if (response.status() !== 200) {
    throw new Error(`Submit failed with ${response.status()}: ${await response.text()}`);
  }
  return (await response.json()) as SubmittedRequest;
};

/** Saves a draft again, which moves its last-updated timestamp. */
export const resaveDraft = (
  api: ApiClient,
  draft: { id: string; version: number },
  title: string,
  answers: Answers
) =>
  api.put<{ id: string; version: number }>(`/api/drafts/${draft.id}`, {
    data: { version: draft.version, title, answers },
  });

export interface RequestHeader {
  id: string;
  requestNo: string;
  title: string;
  status: string;
  priority: string;
  version: number;
  reviewAreas: { key: string; name: string }[];
}

/** The request header as its detail page reads it. */
export const requestOf = (api: ApiClient, requestId: string): Promise<RequestHeader> =>
  api.get<RequestHeader>(`/api/requests/${requestId}`);

/** Every round of the request's review plan, newest first. */
export const reviewsOf = (reader: ApiClient, requestId: string): Promise<Reviews> =>
  reader.get<Reviews>(`/api/requests/${requestId}/reviews`);

/** Every step of the request's current round, as the given user sees it. */
export const stepsOf = async (reader: ApiClient, requestId: string): Promise<ReviewStep[]> => {
  const reviews = await reviewsOf(reader, requestId);
  return reviews.rounds[0]?.stages.flatMap((stage) => stage.steps) ?? [];
};

/** The step of one area in the current round. */
export const stepOf = async (
  reader: ApiClient,
  requestId: string,
  areaKey: string
): Promise<ReviewStep> => {
  const step = (await stepsOf(reader, requestId)).find((item) => item.area.key === areaKey);
  if (!step) throw new Error(`No "${areaKey}" step on request ${requestId}.`);
  return step;
};

/** Takes a Received step with no assignee, as its area's reviewer. */
export const assignToMe = (reviewer: ApiClient, step: ReviewStep): Promise<StepResult> =>
  reviewer.post<StepResult>(`/api/review-steps/${step.id}/assign-to-me`, {
    data: { version: step.version },
  });

/** Records one reviewer action, with the server's own validation. */
export const actOnStepRaw = (
  reviewer: ApiClient,
  step: ReviewStep,
  action: ReviewerAction,
  comment: string
) =>
  reviewer.raw('POST', `/api/review-steps/${step.id}/actions`, {
    data: { version: step.version, action, comment },
  });

/**
 * Takes the step in the area (when nobody has it yet) and records an action with a comment, as a reviewer.
 * Returns the request's status after the action.
 */
export const actOnStep = async (
  reviewer: ApiClient,
  requestId: string,
  areaKey: string,
  action: ReviewerAction,
  comment: string
): Promise<{ status: string; version: number }> => {
  let current = await stepOf(reviewer, requestId, areaKey);
  if (current.status === 'RECEIVED') {
    current = (await assignToMe(reviewer, current)).step;
  }
  const result = await reviewer.post<StepResult>(`/api/review-steps/${current.id}/actions`, {
    data: { version: current.version, action, comment },
  });
  return result.request;
};

/**
 * Records Recommend on every step of an earlier stage, as an Administrator, so the next stage starts. Used to
 * reach the AI Council step (stage 20) whose scores the Review Areas dashboard reads.
 */
export const clearStage = async (
  admin: ApiClient,
  requestId: string,
  stageNumber: number
): Promise<void> => {
  const reviews = await reviewsOf(admin, requestId);
  const stage = reviews.rounds[0]?.stages.find((candidate) => candidate.number === stageNumber);
  if (!stage) throw new Error(`No stage ${stageNumber} on request ${requestId}.`);
  for (const step of stage.steps) {
    await actOnStep(admin, requestId, step.area.key, 'RECOMMEND', `Cleared stage ${stageNumber}.`);
  }
};

/** Moves the request to Information Requested, which notifies the requester and queues their email. */
export const requestInformation = async (
  reviewer: ApiClient,
  requestId: string,
  comment: string
): Promise<{ status: string; version: number }> =>
  actOnStep(reviewer, requestId, SECURITY_AREA, 'REQUEST_INFORMATION', comment);

/** Replies to an open information request, as the requester. */
export const replyToInformation = (
  requester: ApiClient,
  informationRequestId: string,
  answer: string
) =>
  requester.post<{ request: { status: string; version: number } }>(
    `/api/information-requests/${informationRequestId}/reply`,
    { data: { answer } }
  );

/** The request's audit trail as the History tab reads it, newest first. */
export const historyOf = async (
  reader: ApiClient,
  requestId: string,
  size = 100
): Promise<HistoryEntry[]> => {
  const response = await reader.get<Page<HistoryEntry>>(
    `/api/requests/${requestId}/history?size=${size}`
  );
  return response.items;
};

/** One page of the review queue, with any filters. */
export const reviewQueue = async (
  reviewer: ApiClient,
  filters: Record<string, string> = {},
  view = 'all'
): Promise<QueueItem[]> => {
  const items: QueueItem[] = [];
  const size = 100;
  for (let page = 0; ; page += 1) {
    const query = new URLSearchParams({
      view,
      size: String(size),
      page: String(page),
      ...filters,
    });
    const response = await reviewer.get<Page<QueueItem>>(`/api/review-queue?${query.toString()}`);
    items.push(...response.items);
    if (response.items.length < size || items.length >= response.totalItems) return items;
  }
};

/** Who may take a step: its area's Reviewers, not the requester or its current assignee. */
export const assigneeCandidates = (
  admin: ApiClient,
  step: ReviewStep
): Promise<AssigneeCandidate[]> =>
  admin.get<AssigneeCandidate[]>(`/api/review-steps/${step.id}/assignee-candidates`);

export const addReviewSteps = (
  admin: ApiClient,
  requestId: string,
  requestVersion: number,
  reason: string,
  steps: { areaKey: string; stage: number; blocking: boolean; slaPolicyKey: string }[]
) =>
  admin.post<{ request: { status: string; version: number }; steps: ReviewStep[] }>(
    `/api/requests/${requestId}/review-steps`,
    { data: { version: requestVersion, reason, steps } }
  );

export const reassignStep = (
  admin: ApiClient,
  step: ReviewStep,
  assigneeId: string,
  reason: string
): Promise<StepResult> =>
  admin.post<StepResult>(`/api/review-steps/${step.id}/reassign`, {
    data: { version: step.version, assigneeId, reason },
  });

export const delegateStep = (
  admin: ApiClient,
  step: ReviewStep,
  assigneeId: string,
  reason: string
): Promise<StepResult> =>
  admin.post<StepResult>(`/api/review-steps/${step.id}/delegate`, {
    data: { version: step.version, assigneeId, reason },
  });

export const escalateStep = (
  admin: ApiClient,
  step: ReviewStep,
  reason: string
): Promise<StepResult> =>
  admin.post<StepResult>(`/api/review-steps/${step.id}/escalate`, {
    data: { version: step.version, reason },
  });

/** Every item of a server-paged list, newest first. */
export const allPages = async <T>(api: ApiClient, path: string, size = 100): Promise<T[]> => {
  const items: T[] = [];
  for (let page = 0; ; page += 1) {
    const separator = path.includes('?') ? '&' : '?';
    const response = await api.get<Page<T>>(`${path}${separator}page=${page}&size=${size}`);
    items.push(...response.items);
    if (response.items.length < size || items.length >= response.totalItems) return items;
  }
};

/**
 * Repeats `find` until it returns a value. In-portal notifications and queued emails are produced off the write, so
 * a single read right after the triggering call races them (flaky under a loaded parallel run). The requirement is
 * "within five minutes"; this waits a bounded moment instead of reading once.
 */
export const eventually = async <T>(
  find: () => Promise<T | undefined>,
  timeoutMs = 15_000,
  intervalMs = 250
): Promise<T> => {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await find();
    if (value !== undefined) return value;
    if (Date.now() >= deadline) throw new Error('Timed out waiting for the expected result.');
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
};

export const notifications = (api: ApiClient): Promise<Notification[]> =>
  allPages<Notification>(api, '/api/notifications');

export const auditLogFor = async (admin: ApiClient, requestNo: string): Promise<AuditEntry[]> => {
  const response = await admin.get<Page<AuditEntry>>(
    `/api/admin/audit-log?requestNo=${encodeURIComponent(requestNo)}&size=100`
  );
  return response.items;
};

export const emailOutbox = (admin: ApiClient): Promise<EmailOutboxEntry[]> =>
  allPages<EmailOutboxEntry>(admin, '/api/admin/email-outbox');

export const me = (api: ApiClient): Promise<Me> => api.get<Me>('/api/me');
