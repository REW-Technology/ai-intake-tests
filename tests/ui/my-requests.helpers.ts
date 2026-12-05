import type { MockBackend } from '@/mocks';
import { aiInitiativeForm } from '@/mocks';

/** A request as My requests, Home and search list it. `businessUnitId` lets the mock apply the filter. */
export interface UiRequest {
  id: string;
  requestNo: string | null;
  title: string;
  requestType: { key: string; name: string };
  status: string;
  submittedAt: string | null;
  updatedAt: string;
  assignedOwner: { kind: string; area?: { key: string; name: string }; user?: { name: string } }[];
  waitingOn: { key: string; name: string }[];
  businessUnitId?: string;
}

export interface BusinessUnit {
  id: string;
  code: string;
  name: string;
}

export const BUSINESS_UNIT_ALPHA: BusinessUnit = {
  id: '79405981-4cda-47a3-98d5-871d6eb68130',
  code: 'TSA',
  name: 'Test Unit Alpha',
};

export const BUSINESS_UNIT_BETA: BusinessUnit = {
  id: '10b3c4ec-5df3-4eaf-af8a-9dd85839959d',
  code: 'TSB',
  name: 'Test Unit Beta',
};

/** A complete request with sensible defaults; override only what the test asserts. */
export const uiRequest = (
  overrides: Partial<UiRequest> & Pick<UiRequest, 'id' | 'title'>
): UiRequest => ({
  requestNo: null,
  requestType: { key: 'ai-initiative', name: 'AI Initiative' },
  status: 'DRAFT',
  submittedAt: null,
  updatedAt: '2026-11-28T10:00:00Z',
  assignedOwner: [{ kind: 'REQUESTER' }],
  waitingOn: [],
  ...overrides,
});

export interface MyInformationRequest {
  id: string;
  question: string;
  askedAt: string;
  area: { key: string; name: string };
  request: { id: string; requestNo: string; title: string; version: number };
  pendingAttachments: unknown[];
}

export const informationRequestFor = (
  request: Pick<UiRequest, 'id' | 'requestNo' | 'title'>,
  question: string
): MyInformationRequest => ({
  id: 'f0000000-0000-4000-8000-000000000001',
  question,
  askedAt: '2026-11-28T11:00:00Z',
  area: { key: 'security-architecture', name: 'Security Architecture' },
  request: {
    id: request.id,
    requestNo: request.requestNo ?? '',
    title: request.title,
    version: 2,
  },
  pendingAttachments: [],
});

const matches = (request: UiRequest, url: URL): boolean => {
  const statuses = url.searchParams.getAll('status');
  if (statuses.length > 0 && !statuses.includes(request.status)) return false;

  const type = url.searchParams.get('requestType');
  if (type && request.requestType.key !== type) return false;

  const unit = url.searchParams.get('businessUnit');
  if (unit && request.businessUnitId !== unit) return false;

  const from = url.searchParams.get('submittedFrom');
  const to = url.searchParams.get('submittedTo');
  if (from || to) {
    if (!request.submittedAt) return false;
    const at = Date.parse(request.submittedAt);
    if (from && at < Date.parse(from)) return false;
    if (to && at >= Date.parse(to)) return false;
  }
  return true;
};

export interface MockMyRequestsOptions {
  requests: UiRequest[];
  informationRequests?: MyInformationRequest[];
}

export interface MockMyRequests {
  /** Every `/api/requests/mine` call's URL, so a test can assert the filters it sent. */
  calls: URL[];
}

/**
 * Serves My requests: the type counts, the open information requests, the business units and the filtered list.
 * The list applies the query the app sends, so choosing a filter and seeing the rows prove the wiring end to end.
 */
export const mockMyRequests = async (
  mocks: MockBackend,
  options: MockMyRequestsOptions
): Promise<MockMyRequests> => {
  const calls: URL[] = [];
  const businessUnits = [BUSINESS_UNIT_ALPHA, BUSINESS_UNIT_BETA];
  const items = options.requests;
  const counts = new Map<string, { name: string; count: number }>();
  for (const request of items) {
    const known = counts.get(request.requestType.key);
    counts.set(request.requestType.key, {
      name: request.requestType.name,
      count: (known?.count ?? 0) + 1,
    });
  }

  await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
  await mocks.json('GET', '/api/requests/mine/type-counts', {
    total: items.length,
    items: [...counts.entries()].map(([key, value]) => ({
      requestType: { key, name: value.name },
      count: value.count,
    })),
  });
  await mocks.json('GET', '/api/information-requests/mine', {
    items: options.informationRequests ?? [],
  });
  await mocks.json('GET', '/api/attachment-rules', { extensions: ['pdf'], maxSize: 10485760 });
  await mocks.json('GET', '/api/business-units', {
    items: businessUnits,
    page: 0,
    size: 20,
    totalItems: businessUnits.length,
  });

  await mocks.on('GET', '/api/requests/mine', ({ url }) => {
    calls.push(url);
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');
    const filtered = items.filter((request) => matches(request, url));
    return {
      body: {
        items: filtered.slice(page * size, (page + 1) * size),
        page,
        size,
        totalItems: filtered.length,
      },
    };
  });

  return { calls };
};

export interface UiHistoryEntry {
  id: string;
  at: string;
  action: string;
  actor: { id: string; name: string } | null;
  byPortal: boolean;
  reason?: string;
  rules: unknown[];
}

let historySequence = 0;

export const historyEntry = (
  action: string,
  overrides: Partial<UiHistoryEntry> = {}
): UiHistoryEntry => ({
  id: `a-${action}-${(historySequence += 1)}`,
  at: '2026-11-28T09:00:00Z',
  action,
  actor: { id: '00000000-0000-4000-8000-000000000001', name: 'Local Requester' },
  byPortal: false,
  rules: [],
  ...overrides,
});

export interface RequestDetail {
  id: string;
  requestNo: string;
  title: string;
  requestType: { key: string; name: string };
  businessUnit: { code: string; name: string };
  status: string;
  priority: string;
  round: number;
  submittedAt: string;
  updatedAt: string;
  version: number;
  requester: { id: string; name: string };
  assignedOwner: { kind: string; area?: { key: string; name: string } }[];
  waitingOn: { key: string; name: string }[];
  availableActions: string[];
  reviewActionsBlocked: boolean;
  canViewScopeReport: boolean;
  /** Scored areas the request names (slice 10c): empty keeps the Scores tab away. */
  scoringAreas?: { key: string; name: string }[];
}

export const mockRequestDetail = async (
  mocks: MockBackend,
  request: RequestDetail,
  options: { history?: UiHistoryEntry[]; informationRequests?: MyInformationRequest[] } = {}
): Promise<void> => {
  const history = options.history ?? [];
  await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
  await mocks.json('GET', `/api/requests/${request.id}`, { scoringAreas: [], ...request });
  await mocks.json('GET', `/api/requests/${request.id}/history`, {
    items: history,
    page: 0,
    size: 20,
    totalItems: history.length,
  });
  await mocks.json('GET', `/api/requests/${request.id}/attachments`, { items: [] });
  await mocks.json('GET', `/api/requests/${request.id}/answers`, {
    releaseNumber: aiInitiativeForm.releaseNumber,
    revision: 1,
    title: request.title,
    answers: {},
    references: { businessUnits: [], users: [] },
    evaluation: {
      sections: [],
      stepSets: [],
      fieldErrors: {},
      outstanding: [],
      canAskStepOverride: false,
    },
  });
  await mocks.json('GET', '/api/forms/:type', aiInitiativeForm);
  await mocks.json('GET', '/api/information-requests/mine', {
    items: options.informationRequests ?? [],
  });
  await mocks.json('GET', '/api/attachment-rules', { extensions: ['pdf'], maxSize: 10485760 });
};
