import type { MockBackend } from '@/mocks';

export const ADMIN = {
  id: '00000000-0000-4000-8000-000000000003',
  name: 'Local Admin',
};

export interface ConfigDraft {
  id: string;
  number: number;
  version: number;
  startedAs: string | null;
  startedFrom: number | null;
  createdBy: { id: string; name: string } | null;
  createdAt: string;
  updatedBy: { id: string; name: string } | null;
  updatedAt: string | null;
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

export interface ConfigDraftItems {
  draft: ConfigDraft;
  settings: { key: string; name: string; type: string; value: number | null }[];
  slaPolicies: {
    key: string;
    name: string;
    firstResponse: {
      workingDays: number;
      remindEveryWorkingDays: number;
      escalateAfterWorkingDays: number;
    } | null;
    decision: { workingDays: number; remindEveryWorkingDays: number } | null;
  }[];
  reviewAreas: { key: string; name: string; active: boolean }[];
  scoringModels: {
    key: string;
    name: string;
    outputs: { key: string; label: string }[];
    criteria: { key: string; label: string; output: string | null; weight: number | null }[];
    combinations: { key: string; label: string; output: string | null; weight: number | null }[];
    classes: {
      key: string;
      label: string;
      inMix: boolean;
      thresholds: { output: string; op: string; value: number }[];
      targetMin: number | null;
      targetMax: number | null;
    }[];
  }[];
}

export const LIVE: ConfigRelease = {
  number: 8,
  status: 'PUBLISHED',
  source: 'SEED',
  publishedAt: '2026-11-25T10:00:00Z',
  publishedBy: null,
  note: 'Seed release 8',
};

const PAST: ConfigRelease = {
  number: 7,
  status: 'RETIRED',
  source: 'SEED',
  publishedAt: '2026-11-24T10:00:00Z',
  publishedBy: null,
  note: 'Seed release 7',
};

export const DRAFT: ConfigDraft = {
  id: 'd0000000-0000-4000-8000-000000000001',
  number: 9,
  version: 2,
  startedAs: 'COPY',
  startedFrom: 8,
  createdBy: ADMIN,
  createdAt: '2026-11-25T11:00:00Z',
  updatedBy: ADMIN,
  updatedAt: '2026-11-25T12:00:00Z',
};

export const releasesPage = (
  overrides: Partial<ConfigReleasesPage> = {}
): ConfigReleasesPage => ({
  live: LIVE,
  draft: null,
  past: { items: [LIVE, PAST], page: 0, size: 20, totalItems: 2 },
  onOlderReleases: { drafts: 0, openRequests: 0 },
  ...overrides,
});

export const draftItems = (overrides: Partial<ConfigDraftItems> = {}): ConfigDraftItems => ({
  draft: DRAFT,
  settings: [
    { key: 'funding_threshold', name: 'Funding threshold', type: 'NUMBER', value: 50000 },
    { key: 'unset', name: 'Not set yet', type: 'NUMBER', value: null },
  ],
  slaPolicies: [
    {
      key: 'standard',
      name: 'Standard',
      firstResponse: { workingDays: 5, remindEveryWorkingDays: 1, escalateAfterWorkingDays: 1 },
      decision: { workingDays: 22, remindEveryWorkingDays: 1 },
    },
    { key: 'no-sla', name: 'No SLA', firstResponse: null, decision: null },
  ],
  reviewAreas: [
    { key: 'legal', name: 'Legal', active: true },
    { key: 'privacy', name: 'Privacy', active: false },
  ],
  scoringModels: [
    {
      key: 'ai-council',
      name: 'AI Council',
      outputs: [
        { key: 'value', label: 'Value' },
        { key: 'feasibility', label: 'Feasibility' },
      ],
      criteria: [
        { key: 'strategic_alignment', label: 'Strategic alignment', output: 'value', weight: 40 },
        { key: 'scale_reuse', label: 'Scale and reuse', output: 'value', weight: 20 },
        { key: 'revenue', label: 'Revenue', output: 'value', weight: null },
        { key: 'technical_viability', label: 'Technical viability', output: 'feasibility', weight: 40 },
        { key: 'data_availability', label: 'Data availability', output: 'feasibility', weight: 30 },
        { key: 'resource_intensity', label: 'Resource intensity', output: 'feasibility', weight: 20 },
        { key: 'timeline', label: 'Implementation timeline', output: 'feasibility', weight: 10 },
      ],
      combinations: [
        {
          key: 'revenue_productivity',
          label: 'Revenue potential and productivity combined',
          output: 'value',
          weight: 40,
        },
      ],
      classes: [
        {
          key: 'low_value',
          label: 'Low value',
          inMix: false,
          thresholds: [{ output: 'value', op: 'lt', value: 1.5 }],
          targetMin: null,
          targetMax: null,
        },
        {
          key: 'lighthouse',
          label: 'Lighthouse',
          inMix: true,
          thresholds: [
            { output: 'value', op: 'gte', value: 2.5 },
            { output: 'feasibility', op: 'gte', value: 2 },
          ],
          targetMin: 30,
          targetMax: 40,
        },
      ],
    },
  ],
  ...overrides,
});

export const mockShell = (mocks: MockBackend): void => {
  mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
};

export const mockReleases = (
  mocks: MockBackend,
  page: ConfigReleasesPage = releasesPage()
): ConfigReleasesPage => {
  mockShell(mocks);
  mocks.json('GET', '/api/admin/config/releases', page);
  return page;
};

export const mockDraft = (
  mocks: MockBackend,
  items: ConfigDraftItems = draftItems()
): ConfigDraftItems => {
  mockShell(mocks);
  mocks.json('GET', '/api/admin/config/draft', items);
  return items;
};
