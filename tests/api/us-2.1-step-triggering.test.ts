import { expect, test } from '@/fixtures/api.fixture';

import {
  baseAnswers as aiAnswers,
  createDraft as createAiDraft,
  seed as seedAi,
} from './support/ai-initiative';
import { baseAnswers, createDraft, seed } from './support/request-types';

interface ConfiguredStepSet {
  key: string;
  title: string;
  afterSection: string;
  reasonText: string;
  fields: { key: string }[];
}

interface ConfiguredForm {
  releaseNumber: number;
  stepSets: ConfiguredStepSet[];
}

/**
 * US 2.1 (API): the trigger contract the screens rely on. The per-condition branches (vendor, sensitivity,
 * transfer, has_ai, integration and funding routing) are in `request-types-completeness.test.ts`; this file
 * proves the "no trigger yet" state, the reason each fired set carries, and that the trigger definitions ship
 * as administrator-editable release configuration, not compiled code.
 */
test.describe('US 2.1 dynamic STEP triggering (API)', () => {
  test('[test] a clean request fires no optional STEP set', async ({ api, random }) => {
    const values = await seed(api, 'data-access');
    const answers = baseAnswers('data-access', values);
    const draft = await createDraft(
      api,
      'data-access',
      values,
      random.requestName('api-step-clean'),
      answers
    );

    await test.step('Assert: Internal data, no vendor, no transfer and no AI fire nothing', async () => {
      expect(draft.evaluation.stepSets).toEqual([]);
      expect(draft.evaluation.outstanding).toEqual([]);
      expect(draft.evaluation.fieldErrors).toEqual({});
    });
  });

  test('[test] every fired set carries its configured reason and section position', async ({
    api,
    as,
    random,
  }) => {
    const values = await seedAi(api);
    const answers = {
      ...aiAnswers(values),
      third_party: true,
      vendor_already_approved: 'NO',
      data_sensitivity: 'CONFIDENTIAL',
      external_data_transfer: true,
    };
    const draft = await createAiDraft(api, values, random.requestName('api-step-reasons'), answers);
    const form = await api.get<ConfiguredForm>('/api/forms/ai-initiative');
    const configured = new Map(form.stepSets.map((set) => [set.key, set]));

    await test.step('Assert: four conditions fire together', async () => {
      expect(draft.evaluation.stepSets.map((set) => set.key).sort()).toEqual([
        'external-data-transfer',
        'new-ai-solution',
        'new-vendor',
        'sensitive-data',
      ]);
    });

    await test.step('Assert: each fired set states the configured reason and position', async () => {
      for (const fired of draft.evaluation.stepSets) {
        const definition = configured.get(fired.key);
        expect(definition, fired.key).toBeDefined();
        expect(fired.reasonText, fired.key).toBe(definition?.reasonText);
        expect(fired.afterSection, fired.key).toBe(definition?.afterSection);
        expect(fired.reasonText, fired.key).not.toBe('');
      }
    });

    await test.step('Assert: all six trigger definitions, zero-question ones included, ship in the release', async () => {
      expect([...configured.keys()].sort()).toEqual([
        'external-data-transfer',
        'high-funding',
        'new-ai-solution',
        'new-integration',
        'new-vendor',
        'sensitive-data',
      ]);
      for (const set of form.stepSets) expect(set.reasonText, set.key).not.toBe('');
    });

    await test.step('Assert: the trigger definitions are administrator-editable release content', async () => {
      const zip = await (await as('admin')).raw('GET', '/api/admin/config/releases/live/content');
      expect(zip.status()).toBe(200);
      expect(zip.headers()['content-type']).toContain('zip');
      const archive = await zip.body();
      expect(archive.includes(`release-${form.releaseNumber}/step-sets.json`)).toBe(true);
    });

    await test.step('Assert: a requester cannot read the configuration release', async () => {
      const denied = await api.raw('GET', '/api/admin/config/releases/live/content');
      expect(denied.status()).toBe(403);
    });
  });
});
