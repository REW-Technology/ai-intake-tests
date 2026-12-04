import { createHash } from 'node:crypto';

import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

import type { ApiClient } from './api-client';

/** A release as the configuration screens read and write it: the release-<n>/ folder and its JSON files. */
export interface ConfigRelease {
  folder: string;
  number: number;
  files: Record<string, Uint8Array>;
}

export interface ConfigDraft {
  id: string;
  number: number;
  version: number;
  startedAs: string | null;
  startedFrom: number | null;
}

export interface ConfigValidation {
  problems: { code: string }[];
  manualAssignmentNeeded: string[];
}

export interface RequestTypeBody {
  key: string;
  name: string;
  category: string | null;
  description: string | null;
  active: boolean;
  sections: { ref: string; order: number; mandatory: boolean }[];
}

/** The item kind of each release file, as the release fingerprint names it. */
const KIND_BY_FILE: Record<string, string> = {
  'request-types.json': 'request_type',
  'sections.json': 'section',
  'step-sets.json': 'step_set',
  'routing-rules.json': 'routing_rule',
  'review-areas.json': 'review_area',
  'sla-policies.json': 'sla_policy',
  'stages.json': 'stage',
  'settings.json': 'setting',
  'scoring-models.json': 'scoring_model',
};

const FOLDER = /^(release-\d+)\//;

const readRelease = (zip: Uint8Array): ConfigRelease => {
  const entries = unzipSync(zip);
  const first = Object.keys(entries).find((name) => FOLDER.test(name));
  if (!first) throw new Error('The live release zip has no release-<n>/ folder.');
  const folder = FOLDER.exec(first)![1]!;
  return { folder, number: Number(folder.slice('release-'.length)), files: entries };
};

/** Jackson's WRITE_PROPERTIES_SORTED: every object's properties in key order, at every depth. */
const sorted = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      result[key] = sorted((value as Record<string, unknown>)[key]);
    }
    return result;
  }
  return value;
};

/**
 * The release fingerprint the upload's base.json names: SHA-256 of the items by kind and key, properties sorted.
 * It is the same hash the backend's ReleaseFolderFiles.fingerprint builds, so the upload accepts the base.
 */
export const releaseFingerprint = (release: ConfigRelease): string => {
  const byId = new Map<string, unknown>();
  for (const [file, kind] of Object.entries(KIND_BY_FILE)) {
    const bytes = release.files[`${release.folder}/${file}`];
    if (!bytes) continue;
    for (const body of JSON.parse(strFromU8(bytes)) as Record<string, unknown>[]) {
      const key = kind === 'stage' ? String(body.number) : String(body.key);
      byId.set(`${kind}/${key}`, body);
    }
  }
  const items: Record<string, unknown> = {};
  for (const id of [...byId.keys()].sort()) items[id] = sorted(byId.get(id));
  return createHash('sha256').update(JSON.stringify(items)).digest('hex');
};

/** The release with a request type added, or with the same key's body replaced. */
export const upsertRequestType = (release: ConfigRelease, type: RequestTypeBody): ConfigRelease => {
  const path = `${release.folder}/request-types.json`;
  const bytes = release.files[path];
  if (!bytes) throw new Error('The live release has no request-types.json.');
  const types = JSON.parse(strFromU8(bytes)) as RequestTypeBody[];
  const next = types.some((existing) => existing.key === type.key)
    ? types.map((existing) => (existing.key === type.key ? type : existing))
    : [...types, type];
  return {
    ...release,
    files: { ...release.files, [path]: strToU8(`${JSON.stringify(next, null, 2)}\n`) },
  };
};

/** Admin configuration releases: download, upload, validate, publish and republish (slice 8a). */
export class ConfigReleasesApi {
  constructor(private readonly api: ApiClient) {}

  async live(): Promise<ConfigRelease> {
    const response = await this.api.raw('GET', '/api/admin/config/releases/live/content');
    if (response.status() !== 200) {
      throw new Error(`GET live release answered ${response.status()}: ${await response.text()}`);
    }
    return readRelease(new Uint8Array(await response.body()));
  }

  async currentDraft(): Promise<ConfigDraft | null> {
    const response = await this.api.raw('GET', '/api/admin/config/draft');
    if (response.status() === 404) return null;
    if (response.status() !== 200) {
      throw new Error(`GET config draft answered ${response.status()}: ${await response.text()}`);
    }
    return ((await response.json()) as { draft: ConfigDraft }).draft;
  }

  /** Discards a draft left by an interrupted run; safe when there is none. */
  async discardDraft(): Promise<void> {
    const draft = await this.currentDraft();
    if (!draft) return;
    const response = await this.api.raw(
      'DELETE',
      `/api/admin/config/draft?version=${draft.version}`
    );
    if (response.status() !== 204 && response.status() !== 409) {
      throw new Error(
        `DELETE config draft answered ${response.status()}: ${await response.text()}`
      );
    }
  }

  /** Uploads a release as the draft, naming `base` as the release it was made from. */
  async upload(release: ConfigRelease, base: ConfigRelease): Promise<ConfigDraft> {
    const zip = zipSync({
      'base.json': strToU8(
        JSON.stringify({
          baseNumber: base.number,
          baseFingerprint: releaseFingerprint(base),
        })
      ),
      ...release.files,
    });
    const response = await this.api.raw('POST', '/api/admin/config/draft/upload', {
      multipart: {
        file: {
          name: `${release.folder}.zip`,
          mimeType: 'application/zip',
          buffer: Buffer.from(zip),
        },
      },
    });
    if (response.status() !== 201) {
      throw new Error(
        `POST config draft upload answered ${response.status()}: ${await response.text()}`
      );
    }
    return ((await response.json()) as { draft: ConfigDraft }).draft;
  }

  async validate(version: number): Promise<ConfigValidation> {
    const response = await this.api.raw('POST', '/api/admin/config/draft/validate', {
      data: { version },
    });
    if (response.status() !== 200) {
      throw new Error(
        `POST config validate answered ${response.status()}: ${await response.text()}`
      );
    }
    return (await response.json()) as ConfigValidation;
  }

  async publish(
    version: number,
    note: string,
    manualAssignmentConfirmed: string[] = []
  ): Promise<void> {
    const response = await this.api.raw('POST', '/api/admin/config/draft/publish', {
      data: { version, note, manualAssignmentConfirmed },
    });
    if (response.status() !== 200 && response.status() !== 201) {
      throw new Error(
        `POST config publish answered ${response.status()}: ${await response.text()}`
      );
    }
  }

  /**
   * Leaves the live release with the request type `key` deactivated, or unchanged when it is absent: a published
   * request type cannot be removed (publish check 8), only deactivated.
   */
  async deactivateRequestType(key: string): Promise<void> {
    const live = await this.live();
    const path = `${live.folder}/request-types.json`;
    const types = JSON.parse(strFromU8(live.files[path]!)) as RequestTypeBody[];
    const type = types.find((candidate) => candidate.key === key);
    if (!type || !type.active) return;

    const changed = upsertRequestType(live, { ...type, active: false });
    const draft = await this.upload(changed, live);
    await this.publish(draft.version, `[test] restore the live release without ${key}`);
  }
}
