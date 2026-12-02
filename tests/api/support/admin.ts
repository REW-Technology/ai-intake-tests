import type { ApiClient } from '@/api/api-client';
import type { ProblemDetail } from '@/api/types';
import type { RandomSource } from '@/test-data';

export interface ValidationProblem extends ProblemDetail {
  fieldErrors?: Record<string, string>;
}

export interface BusinessUnit {
  id: string;
  code: string;
  name: string;
  mission: string | null;
  active: boolean;
  version: number;
  usedInRequestIds: boolean;
}

export interface BusinessUnitPage {
  items: BusinessUnit[];
  page: number;
  size: number;
  totalItems: number;
}

export interface NonWorkingDay {
  day: string;
  name: string;
}

export interface NonWorkingDayList {
  year: number;
  items: NonWorkingDay[];
}

export interface EscalationUser {
  areaKey: string;
  areaName: string;
  user: { id: string; name: string; email: string } | null;
  updatedAt: string | null;
  updatedBy: { id: string; name: string } | null;
}

export interface EscalationUserList {
  items: EscalationUser[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  reviewAreas: { key: string; name: string }[];
  observerScope: string[];
}

export interface AdminUserPage {
  items: AdminUser[];
  page: number;
  size: number;
  totalItems: number;
}

export interface AdminUserDetail {
  user: AdminUser;
  grants: {
    role: string;
    reviewArea: { key: string; name: string } | null;
    observerScope: string | null;
    source: string;
  }[];
  attributes: string[];
}

export interface EmailOutboxEntry {
  id: string;
  notificationType: string;
  requestNo: string | null;
  toUserId: string;
  toUserName: string;
  status: string;
  held: boolean;
  attempts: number;
  createdAt: string;
}

export interface EmailOutboxPage {
  items: EmailOutboxEntry[];
  page: number;
  size: number;
  totalItems: number;
}

export interface EmailOutboxDetail {
  entry: EmailOutboxEntry;
  toAddress: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  action: string;
  entity: string;
  actor: { id: string; name: string } | null;
  reason: string | null;
}

export interface AuditPage {
  items: AuditEntry[];
  page: number;
  size: number;
  totalItems: number;
}

export const businessUnits = (api: ApiClient, page = 0, size = 100) =>
  api.get<BusinessUnitPage>(`/api/admin/business-units?page=${page}&size=${size}`);

export const createBusinessUnit = (
  api: ApiClient,
  body: { code: string; name: string; mission?: string }
) => api.raw('POST', '/api/admin/business-units', { data: body });

export const updateBusinessUnit = (
  api: ApiClient,
  id: string,
  body: { code: string; name: string; active: boolean; version: number; mission?: string }
) => api.raw('PUT', `/api/admin/business-units/${id}`, { data: body });

export const businessUnitCsv = (api: ApiClient) =>
  api.raw('GET', '/api/admin/business-units/export');

export const nonWorkingDays = (api: ApiClient, year: number) =>
  api.get<NonWorkingDayList>(`/api/admin/calendar/non-working-days?year=${year}`);

export const addNonWorkingDay = (api: ApiClient, body: NonWorkingDay) =>
  api.raw('POST', '/api/admin/calendar/non-working-days', { data: body });

export const renameNonWorkingDay = (api: ApiClient, day: string, name: string) =>
  api.raw('PUT', `/api/admin/calendar/non-working-days/${day}`, { data: { name } });

export const removeNonWorkingDay = (api: ApiClient, day: string) =>
  api.raw('DELETE', `/api/admin/calendar/non-working-days/${day}`);

export const escalationUsers = (api: ApiClient) =>
  api.get<EscalationUserList>('/api/admin/escalation-users');

export const setEscalationUser = (
  api: ApiClient,
  areaKey: string,
  userId: string,
  reason: string
) => api.raw('PUT', `/api/admin/escalation-users/${areaKey}`, { data: { userId, reason } });

export const removeEscalationUser = (api: ApiClient, areaKey: string, reason: string) =>
  api.raw('POST', `/api/admin/escalation-users/${areaKey}/remove`, { data: { reason } });

export const adminUsers = (api: ApiClient, query = '', size = 100) =>
  api.get<AdminUserPage>(`/api/admin/users?q=${encodeURIComponent(query)}&size=${size}&page=0`);

export const adminUser = (api: ApiClient, id: string) =>
  api.get<AdminUserDetail>(`/api/admin/users/${id}`);

export const emailOutbox = (api: ApiClient, status?: string) =>
  api.get<EmailOutboxPage>(
    `/api/admin/email-outbox?size=100&page=0${status ? `&status=${status}` : ''}`
  );

export const emailOutboxEntry = (api: ApiClient, id: string) =>
  api.get<EmailOutboxDetail>(`/api/admin/email-outbox/${id}`);

export const auditEntries = (api: ApiClient, action: string) =>
  api
    .get<AuditPage>(`/api/admin/audit-log?action=${encodeURIComponent(action)}&size=100`)
    .then((page) => page.items);

export const auditTotal = (api: ApiClient, action: string) =>
  api
    .get<AuditPage>(`/api/admin/audit-log?action=${encodeURIComponent(action)}&size=1`)
    .then((page) => page.totalItems);

/**
 * A weekday in the future for the calendar screen. The tests remove the day again, so a collision from a failed
 * earlier run is retried rather than trusted.
 */
export const futureWeekday = (random: RandomSource): string => {
  const date = random.futureDate(30, 330);
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return date.toISOString().slice(0, 10);
};

export const futureWeekend = (random: RandomSource): string => {
  const date = random.futureDate(30, 330);
  while (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return date.toISOString().slice(0, 10);
};
