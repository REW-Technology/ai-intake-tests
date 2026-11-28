import type { ApiClient } from './api-client';
import type { RequestTypeList, RequestTypeSummary } from './types';

/** The active request types of the live release, for tests that need the expected set. */
export class RequestTypesApi {
  constructor(private readonly api: ApiClient) {}

  async list(): Promise<RequestTypeSummary[]> {
    return (await this.api.get<RequestTypeList>('/api/request-types')).items;
  }

  async first(): Promise<RequestTypeSummary> {
    const [first] = await this.list();
    if (!first) throw new Error('The live release has no active request types.');
    return first;
  }
}
