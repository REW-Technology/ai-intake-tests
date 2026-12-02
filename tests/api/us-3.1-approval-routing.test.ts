import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import { historyOf, reviewsOf, type SubmittedRequest } from './support/review';

/**
 * US 3.1 (API): submitting a request evaluates the release's routing rules and builds a review plan with
 * parallel stage-10 reviews and later stages waiting. The history records the plan with the rule keys that
 * produced it (AC1, AC3, AC5). AC2's admin-editable release and AC4's no-rule manual assignment have their
 * own screens and backend tests; this file proves the routing contract those screens read.
 */
test.describe('US 3.1 approval routing (API)', () => {
  test('[test] submission builds parallel stage-10 reviews and waits stage 20 on the rules that matched', async ({
    api,
    random,
  }) => {
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'LOW',
      security_impact_justification: random.sentence(),
      estimated_cost: { min: 150_000, max: 150_000, currency: 'USD' },
    };
    const draft = await createDraft(api, values, random.requestName('api-3.1-routing'), answers);
    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);
    const submitted = (await response.json()) as SubmittedRequest;

    await test.step('Assert: the plan starts every stage-10 area the rules name, in parallel', async () => {
      const areas = submitted.reviewAreas.map((area) => area.key).sort();
      expect(areas).toEqual([
        'cdo-ai',
        'enterprise-architecture',
        'finance',
        'governance',
        'security-architecture',
      ]);
      expect(submitted.status).toBe('UNDER_REVIEW');
    });

    await test.step('Assert: stage 20 waits until stage 10 closes', async () => {
      const reviews = await reviewsOf(api, submitted.id);
      expect(reviews.rounds).toHaveLength(1);
      const stages = reviews.rounds[0]!.stages;
      expect(stages.map((stage) => stage.number)).toEqual([10, 20]);

      const stage10 = stages.find((stage) => stage.number === 10)!;
      expect(stage10.steps).toHaveLength(5);
      expect(stage10.steps.every((step) => step.status === 'RECEIVED')).toBe(true);
      expect(stage10.steps.map((step) => step.area.key).sort()).toEqual([
        'cdo-ai',
        'enterprise-architecture',
        'finance',
        'governance',
        'security-architecture',
      ]);

      const stage20 = stages.find((stage) => stage.number === 20)!;
      expect(stage20.steps).toHaveLength(1);
      expect(stage20.steps[0]!.area.key).toBe('ai-council');
      expect(stage20.steps[0]!.status).toBe('WAITING');
    });

    await test.step('Assert: the audit trail names the rule applied for each area', async () => {
      const history = await historyOf(api, submitted.id);
      const plan = history.find((entry) => entry.action === 'REVIEW_PLAN_BUILT');
      expect(plan, 'A REVIEW_PLAN_BUILT history entry').toBeDefined();
      expect(plan?.byPortal).toBe(true);
      expect(plan?.actor?.name).toBeTruthy();
      expect(plan?.rules.map((rule) => rule.key).sort()).toEqual([
        'ai-council-high-cost',
        'architecture-by-type',
        'governance-all',
        'step-high-funding',
        'step-new-ai-solution',
        'step-sensitive-data',
      ]);
    });
  });

  test('[test] the routing rules are administrator-readable release content', async ({
    api,
    as,
    random,
  }) => {
    const values = await seed(api);
    const draft = await createDraft(
      api,
      values,
      random.requestName('api-3.1-config'),
      baseAnswers(values)
    );
    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);

    await test.step('Assert: an administrator downloads the live release with its routing rules', async () => {
      const zip = await (await as('admin')).raw('GET', '/api/admin/config/releases/live/content');
      expect(zip.status()).toBe(200);
      expect(zip.headers()['content-type']).toContain('zip');
      expect((await zip.body()).includes('routing-rules.json')).toBe(true);
    });

    await test.step('Assert: a requester cannot read the release', async () => {
      const denied = await api.raw('GET', '/api/admin/config/releases/live/content');
      expect(denied.status()).toBe(403);
    });
  });
});
