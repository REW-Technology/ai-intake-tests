import type { ProblemDetail } from './types';

/** A failed API call, with the HTTP status and, when the server sent one, its problem detail. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly problem?: ProblemDetail
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** The stable backend code, e.g. `LOCAL_USER_UNKNOWN`. */
  get code(): string | undefined {
    return this.problem?.code;
  }
}

export const isProblemDetail = (value: unknown): value is ProblemDetail =>
  typeof value === 'object' && value !== null;
