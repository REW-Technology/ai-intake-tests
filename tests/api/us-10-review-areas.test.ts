import {
  AI_COUNCIL,
  areaDashboard,
  scoreSheet,
  scoringAreas,
  setScoreReady,
  setSessionDate,
  type ScoreValue,
} from '@/api/scoring';
import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import { clearStage, stepOf, type SubmittedRequest } from './support/review';

/**
 * Slice 10a, REVIEW AREAS (API): a request scored in an area fills the four parts of that area's dashboard — the
 * decisions for the next session, the expected-value/feasibility points, the portfolio mix and the prioritized
 * backlog — and the roles are enforced at the endpoint. The screen rendering is proven by the mocked UI tests; here
 * the server's live figures are proven with a request this case creates and scores.
 */

/** Scores that give a Lighthouse (value 3.60, feasibility 2.80) on the seeded AI Council model. */
const LIGHTHOUSE_SCORES: Record<string, ScoreValue> = {
  strategic_alignment: 4,
  revenue: 3,
  productivity: 2,
  scale_reuse: 3,
  technical_viability: 3,
  data_availability: 3,
  resource_intensity: 3,
  timeline: 2,
};

test.describe('Review areas dashboard (API)', () => {
  test('[test] a scored, ready request fills the decisions, matrix, mix and backlog with live data', async ({
    api,
    as,
    random,
  }) => {
    const admin = await as('admin');
    // Finance reviews the AI Council on Dev; locally the same reviewer also holds it.
    const reviewer = await as('reviewerFinance');

    const values = await seed(api);
    const draft = await createDraft(api, values, random.requestName('api-review-areas'), {
      ...baseAnswers(values),
      estimated_cost: { min: 150_000, max: 150_000, currency: 'USD' },
    });
    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);
    const submitted = (await response.json()) as SubmittedRequest;

    await test.step('Act: clear stage 10 so the AI Council step (stage 20) starts', async () => {
      await clearStage(admin, submitted.id, 10);
      expect((await stepOf(admin, submitted.id, AI_COUNCIL)).status).not.toBe('WAITING');
    });

    await test.step('Act: the reviewer scores every criterion and marks the request Ready for decision', async () => {
      const sheet = await scoreSheet(reviewer, submitted.id, LIGHTHOUSE_SCORES, AI_COUNCIL, {
        decisionAsked: 'Fund a pilot',
        expectedImpact: 'Cuts manual triage',
        synergy: 'Reuses the intake pipeline',
      });
      expect(sheet.classKey).toBe('lighthouse');
      expect(sheet.outputs.value).toBeCloseTo(3.6, 1);
      expect(sheet.outputs.feasibility).toBeCloseTo(2.8, 1);

      const ready = await setScoreReady(reviewer, submitted.id, AI_COUNCIL, true, sheet.version);
      expect(ready.sheet.readyAt, 'the sheet is ready for decision').toBeTruthy();
    });

    const session = random.futureDate(1, 60).toISOString().slice(0, 10);
    await setSessionDate(admin, AI_COUNCIL, session);

    await test.step('Assert: the areas list offers the AI Council to an Administrator and its reviewer', async () => {
      expect((await scoringAreas(admin)).map((area) => area.key)).toContain(AI_COUNCIL);
      expect((await scoringAreas(reviewer)).map((area) => area.key)).toContain(AI_COUNCIL);
    });

    const dashboard = await areaDashboard(admin, AI_COUNCIL);
    const row = dashboard.backlog.find((candidate) => candidate.requestId === submitted.id);

    await test.step('Assert: the backlog ranks the request on the Lighthouse class', async () => {
      expect(row, 'the request is in the backlog').toBeDefined();
      expect(row!.classKey).toBe('lighthouse');
      expect(row!.ready).toBe(true);
      expect(row!.rank).toBeGreaterThanOrEqual(1);
      expect(row!.decisionAsked).toBe('Fund a pilot');
    });

    await test.step('Assert: the decisions list the next session and the ready request', async () => {
      expect(dashboard.sessionDate).toBe(session);
      expect(dashboard.decisions.map((decision) => decision.requestId)).toContain(submitted.id);
    });

    await test.step('Assert: the matrix has the request as a point and its class zones', async () => {
      expect(dashboard.points.map((point) => point.requestId)).toContain(submitted.id);
      expect(dashboard.area.matrix).toEqual({ x: 'feasibility', y: 'value' });
      expect(dashboard.matrixZones.length).toBeGreaterThan(0);
      expect(dashboard.matrixZones.some((zone) => zone.classKey === 'lighthouse')).toBe(true);
    });

    await test.step('Assert: the mix counts the Lighthouse and lists the classes out of the mix', async () => {
      const lighthouse = dashboard.mix.find((bar) => bar.classKey === 'lighthouse');
      expect(lighthouse, 'a Lighthouse mix bar').toBeDefined();
      expect(lighthouse!.count).toBeGreaterThanOrEqual(1);
      expect(lighthouse!.share).toBeGreaterThan(0);
      expect(['BELOW', 'WITHIN', 'ABOVE']).toContain(lighthouse!.status);
      expect(dashboard.notInMix.map((entry) => entry.classKey)).toContain('low_value');
    });
  });

  test('[test] a Requestor and an Observer cannot read the area dashboard', async ({ api, as }) => {
    const admin = await as('admin');
    const path = `/api/scoring/areas/${AI_COUNCIL}/dashboard`;
    await test.step('Assert: the Requestor is refused', async () => {
      expect((await api.raw('GET', path)).status()).toBe(403);
    });

    await test.step('Assert: the Observer is refused, the Administrator is allowed', async () => {
      expect((await (await as('observer')).raw('GET', path)).status()).toBe(403);
      expect((await admin.raw('GET', path)).status()).toBe(200);
    });
  });
});
