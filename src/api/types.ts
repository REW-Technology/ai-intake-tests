/**
 * API types used by the framework. They mirror the backend contract in
 * `ai-intake/frontend/src/api/openapi.json`; `npm run gen:api` can later replace them with generated types
 * when the contract grows in the tests.
 */

export type Role = 'REQUESTOR' | 'REVIEWER' | 'ADMINISTRATOR' | 'OBSERVER';

export interface ReviewAreaRef {
  key: string;
  name: string;
}

/** GET /api/me - the signed-in user and what the portal has mapped for them. */
export interface Me {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  reviewAreas: ReviewAreaRef[];
  observerScope: string[];
  environment: string;
}

/** GET /api/request-types - an active request type of the live release. */
export interface RequestTypeSummary {
  key: string;
  name: string;
}

/** GET /api/request-types */
export interface RequestTypeList {
  items: RequestTypeSummary[];
}

/** RFC 9457 problem detail, as the backend returns it (`application/problem+json`). */
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  /** The stable application code, e.g. `LOCAL_USER_UNKNOWN`, `CSRF_TOKEN_INVALID`. */
  code?: string;
}
