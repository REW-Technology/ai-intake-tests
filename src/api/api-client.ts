import type { APIRequestContext, APIResponse } from '@playwright/test';

import { ApiError, isProblemDetail } from './problem';

export interface MultipartFile {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

export interface RequestOptions {
  /** JSON body (or a string/Buffer for raw endpoints). */
  data?: unknown;
  /** One or more file parts, as multipart/form-data. */
  multipart?: Record<string, MultipartFile>;
  headers?: Record<string, string>;
}

const CSRF_COOKIE = 'XSRF-TOKEN';
const CSRF_HEADER = 'X-XSRF-TOKEN';
const READ_ONLY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'TRACE']);

/**
 * A thin, authenticated API client over Playwright's APIRequestContext.
 *
 * The backend protects writes with Spring Security's SPA CSRF cookie: the first `/api/me` sets
 * `XSRF-TOKEN`, and every write sends its value in `X-XSRF-TOKEN`. The client bootstraps the token on the
 * first write and retries once on a 403 (a stale token; a real access denial is answered the same way again).
 */
export class ApiClient {
  private csrfToken: string | null = null;

  constructor(private readonly request: APIRequestContext) {}

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.send<T>('GET', path, options);
  }

  post<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.send<T>('POST', path, options);
  }

  put<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.send<T>('PUT', path, options);
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.send<T>('DELETE', path, options);
  }

  /** The raw answer, for downloads and for asserting status/headers. */
  async raw(method: string, path: string, options: RequestOptions = {}): Promise<APIResponse> {
    return this.fetch(method, path, options);
  }

  private async send<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const response = await this.fetch(method, path, options);
    return this.parse<T>(response, method, path);
  }

  private async fetch(method: string, path: string, options: RequestOptions): Promise<APIResponse> {
    const upper = method.toUpperCase();
    const first = await this.dispatch(upper, path, options);
    if (READ_ONLY_METHODS.has(upper) || first.status() !== 403) {
      return first;
    }
    // A lost or stale token is the common 403 on a write: read /api/me for a fresh cookie and send once
    // more. A real access-denial 403 is answered the same way again and the caller gets that problem.
    this.csrfToken = null;
    await this.bootstrapCsrf();
    return this.dispatch(upper, path, options);
  }

  private async dispatch(
    method: string,
    path: string,
    options: RequestOptions
  ): Promise<APIResponse> {
    const headers: Record<string, string> = { ...options.headers };
    if (!READ_ONLY_METHODS.has(method)) {
      const token = await this.csrfTokenValue();
      if (token) headers[CSRF_HEADER] = token;
    }
    return this.request.fetch(path, {
      method,
      headers,
      failOnStatusCode: false,
      ...(options.multipart ? { multipart: options.multipart } : { data: options.data }),
    });
  }

  private async csrfTokenValue(): Promise<string | null> {
    if (this.csrfToken) return this.csrfToken;
    await this.bootstrapCsrf();
    return this.csrfToken;
  }

  private async bootstrapCsrf(): Promise<void> {
    await this.request.get('/api/me', { failOnStatusCode: false });
    const state = await this.request.storageState();
    this.csrfToken = state.cookies.find((cookie) => cookie.name === CSRF_COOKIE)?.value ?? null;
  }

  private async parse<T>(response: APIResponse, method: string, path: string): Promise<T> {
    if (response.status() === 204) return undefined as T;

    const contentType = response.headers()['content-type'] ?? '';
    const body = contentType.includes('json')
      ? await response.json().catch(() => undefined)
      : await response.text().catch(() => undefined);

    if (!response.ok()) {
      const problem = isProblemDetail(body) ? body : undefined;
      throw new ApiError(
        response.status(),
        `${method} ${path} failed with ${response.status()}`,
        problem
      );
    }
    return body as T;
  }
}
