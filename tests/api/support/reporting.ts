import type { ApiClient } from '@/api/api-client';
import type { RandomSource } from '@/test-data';

/**
 * Types and helpers for the reporting endpoints (Epic 6): the three dashboards, their CSV exports and the audit
 * rows they write. Shapes mirror `ai-intake/frontend/src/api/openapi.json` for slice 7a (dashboards).
 */

export type QueryValue = string | number | string[] | undefined;

/** A query string from the values a dashboard call takes: arrays repeat the name, empty values are left out. */
export const query = (params: Record<string, QueryValue>): string => {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    if (Array.isArray(value)) value.forEach((item) => search.append(name, String(item)));
    else search.append(name, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
};

/** A business unit as the dashboard charts name it. */
export interface DashboardBusinessUnit {
  id: string;
  code: string;
  name: string;
}

/** A business unit the dashboards' filters offer, with whether it is active (B159). */
export interface BusinessUnitOption extends DashboardBusinessUnit {
  active: boolean;
}

export interface MonthCount {
  /** `YYYY-MM`, a UTC month. */
  month: string;
  requests: number;
}

/** No key and no name for "Other", the types after the five largest (choice 8). */
export interface TypeCount {
  key: string | null;
  name: string | null;
  requests: number;
}

export interface UnitCount {
  unit: DashboardBusinessUnit | null;
  requests: number;
}

export interface ApprovalRate {
  approved: number;
  rejected: number;
  withdrawn: number;
}

/** GET /api/dashboards/intake-volume (Spec 4.9; PDF 6.1). */
export interface IntakeVolume {
  dataAsOf: string;
  submittedPerMonth: MonthCount[];
  last12Months: MonthCount[];
  byRequestType: TypeCount[];
  byBusinessUnit: UnitCount[];
  approvalRate: ApprovalRate;
}

export interface StatusCount {
  status: string;
  requests: number;
}

export interface PriorityCount {
  priority: string;
  requests: number;
}

export interface OpenClosed {
  month: string;
  open: number;
  closed: number;
}

/** GET /api/dashboards/request-inventory (Spec 4.9; PDF 6.3). */
export interface RequestInventory {
  dataAsOf: string;
  byStatus: StatusCount[];
  byRequestType: TypeCount[];
  byBusinessUnit: UnitCount[];
  openByPriority: PriorityCount[];
  openClosedPerMonth: OpenClosed[];
}

export interface MonthAge {
  month: string;
  workingDays: number | null;
  requests: number;
}

export interface ReviewerAge {
  reviewer: { id: string; name: string } | null;
  workingDays: number;
  steps: number;
}

export interface StageAge {
  stage: number;
  name: string | null;
  workingDays: number;
  steps: number;
}

/** GET /api/dashboards/approval-aging (Spec 4.9; PDF 6.2). */
export interface ApprovalAging {
  dataAsOf: string;
  averageApprovalPerMonth: MonthAge[];
  pendingAgePerMonth: MonthAge[];
  byReviewer: ReviewerAge[];
  byStage: StageAge[];
}

/** One step late now (Spec 4.9; PDF 6.2). */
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

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
}

export interface BusinessUnitRef {
  id: string;
  code: string;
  name: string;
}

/** A request the user may see, with whether the Scope Summary Report tab shows (slice 7c). */
export interface RequestHeaderWithReport {
  id: string;
  requestNo: string;
  title: string;
  status: string;
  priority: string;
  version: number;
  canViewScopeReport: boolean;
}

export type ScopeReportState = 'NOT_YET' | 'PREPARING' | 'READY' | 'FAILED';

export type ScopeReportReason =
  | 'UNDER_REVIEW'
  | 'ANSWERS_EDITED'
  | 'REVIEW_CHANGED'
  | 'STATUS_CHANGED'
  | 'RELAUNCHED'
  | 'FIRST_REPORT'
  | 'RETRY';

export interface ScopeReportVersion {
  version: number;
  generatedAt: string;
  reason: ScopeReportReason;
}

/** GET /api/requests/{id}/scope-report (slice 7c). */
export interface ScopeReport {
  state: ScopeReportState;
  changedAt: string | null;
  versions: ScopeReportVersion[];
}

/** A business unit the dashboards' filters offer (Spec 4.9; slice 7a, choice 6). */
export const dashboardBusinessUnits = (api: ApiClient): Promise<BusinessUnitOption[]> =>
  api.get<BusinessUnitOption[]>('/api/dashboards/business-units');

/**
 * Adds an empty business unit through the Administrator API, so a dashboard read filtered by it can be compared
 * exactly while the rest of the suite writes: no other test knows the code.
 */
export const freshBusinessUnit = async (
  admin: ApiClient,
  random: RandomSource
): Promise<DashboardBusinessUnit> => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = Array.from({ length: 3 }, () => random.pick(letters)).join('');
    const response = await admin.raw('POST', '/api/admin/business-units', {
      data: { code, name: `QA ${code} ${random.word()}` },
    });
    if (response.status() === 201) return (await response.json()) as DashboardBusinessUnit;
    if (response.status() !== 409) {
      throw new Error(`Creating a business unit answered ${response.status()}.`);
    }
  }
  throw new Error('Could not create a unique business unit.');
};

export interface IntakeVolumeParams {
  submittedFrom?: string;
  submittedTo?: string;
  businessUnit?: string;
  requestType?: string;
}

export interface RequestInventoryParams extends IntakeVolumeParams {
  status?: string[];
  priority?: string[];
  assignee?: string;
}

export interface ApprovalAgingParams {
  from?: string;
  to?: string;
  businessUnit?: string;
  area?: string;
}

export interface OverdueStepsParams {
  businessUnit?: string;
  area?: string;
  page?: number;
  size?: number;
}

export const intakeVolume = (api: ApiClient, params: IntakeVolumeParams = {}): Promise<IntakeVolume> =>
  api.get<IntakeVolume>(`/api/dashboards/intake-volume${query({ ...params })}`);

export const requestInventory = (
  api: ApiClient,
  params: RequestInventoryParams = {}
): Promise<RequestInventory> =>
  api.get<RequestInventory>(`/api/dashboards/request-inventory${query({ ...params })}`);

export const approvalAging = (
  api: ApiClient,
  params: ApprovalAgingParams = {}
): Promise<ApprovalAging> =>
  api.get<ApprovalAging>(`/api/dashboards/approval-aging${query({ ...params })}`);

export const overdueSteps = (
  api: ApiClient,
  params: OverdueStepsParams = {}
): Promise<Page<OverdueStep>> =>
  api.get<Page<OverdueStep>>(`/api/dashboards/approval-aging/overdue-steps${query({ ...params })}`);

export const requestHeader = (api: ApiClient, id: string): Promise<RequestHeaderWithReport> =>
  api.get<RequestHeaderWithReport>(`/api/requests/${id}`);

export const scopeReport = (api: ApiClient, id: string): Promise<ScopeReport> =>
  api.get<ScopeReport>(`/api/requests/${id}/scope-report`);

export const retryScopeReport = (api: ApiClient, id: string) =>
  api.raw('POST', `/api/requests/${id}/scope-report/retry`);

/** Today as a dashboard day (`YYYY-MM-DD`, UTC): the dashboards read their ranges as UTC calendar days (B158). */
export const dashboardDay = (offsetDays = 0): string =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const sumRequests = (counts: { requests: number }[]): number =>
  counts.reduce((total, count) => total + count.requests, 0);

/** A CSV file the server sent, with its name and headers. */
export interface DownloadedCsv {
  status: number;
  body: Buffer;
  text: string;
  fileName: string;
  contentType: string;
  /** UTF-8 byte order mark (EF BB BF), as `shared.Csv` writes every export. */
  hasBom: boolean;
  rows: string[][];
}

/** Reads a CSV body with the formula guard left as the server wrote it and the line endings stripped. */
export const parseCsv = (text: string): string[][] => {
  const clean = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index]!;
    if (quoted) {
      if (char === '"') {
        if (clean[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (char !== '\r') {
      cell += char;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};

/** POSTs a dashboard export and reads the CSV, its name and whether it carries the byte order mark. */
export const downloadDashboardCsv = async (
  api: ApiClient,
  path: string,
  params: Record<string, QueryValue> = {}
): Promise<DownloadedCsv> => {
  const response = await api.raw('POST', `${path}${query(params)}`);
  const body = Buffer.from(await response.body());
  const disposition = response.headers()['content-disposition'] ?? '';
  return {
    status: response.status(),
    body,
    text: body.toString('utf8'),
    fileName: /filename="([^"]+)"/.exec(disposition)?.[1] ?? '',
    contentType: response.headers()['content-type'] ?? '',
    hasBom: body.length >= 3 && body[0] === 0xef && body[1] === 0xbb && body[2] === 0xbf,
    rows: parseCsv(body.toString('utf8')),
  };
};

export interface AuditEntry {
  id: string;
  at: string;
  action: string;
  entity: string;
  actor: { id: string; name: string } | null;
  reason?: string | null;
}

export interface AuditLogPage {
  items: AuditEntry[];
  page: number;
  size: number;
  totalItems: number;
}

export interface AuditLogDetail {
  entry: AuditEntry;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  ruleKeys: string[];
}

/** The newest audit rows for one action, so an export's own row is easy to isolate. */
export const auditEntries = async (admin: ApiClient, action: string): Promise<AuditEntry[]> =>
  (await admin.get<AuditLogPage>(`/api/admin/audit-log?action=${action}&size=100`)).items;

export const auditDetail = (admin: ApiClient, id: string): Promise<AuditLogDetail> =>
  admin.get<AuditLogDetail>(`/api/admin/audit-log/${id}`);

/**
 * Waits until the report has a version generated for `reason` later than `afterVersion`, which is the proof that the
 * render job ran after the action. Local renders a changed request within a few seconds; deployed can take longer.
 */
export const waitForScopeReportReason = async (
  api: ApiClient,
  id: string,
  reason: ScopeReportReason,
  afterVersion = 0,
  timeoutMs = 100_000
): Promise<ScopeReport> => {
  const deadline = Date.now() + timeoutMs;
  let last: ScopeReport | undefined;
  while (Date.now() < deadline) {
    last = await scopeReport(api, id);
    if (last.state === 'FAILED') throw new Error(`Scope report ${id} failed to render.`);
    const version = last.versions.find(
      (each) => each.reason === reason && each.version > afterVersion
    );
    if (version) return last;
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
  throw new Error(
    `Scope report ${id} never showed a "${reason}" version after v${afterVersion}: ` +
      `${last?.versions.map((each) => `${each.version}:${each.reason}`).join(', ') ?? 'no answer'}.`
  );
};
