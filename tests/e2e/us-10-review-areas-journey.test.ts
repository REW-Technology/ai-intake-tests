import { ApiSessions } from '@/api/api-session';
import {
  AI_COUNCIL,
  scoreSheet,
  setScoreReady,
  setSessionDate,
  type ScoreValue,
} from '@/api/scoring';
import { config } from '@/config';
import { expect, test } from '@/fixtures/e2e.fixture';
import { DashboardsPage } from '@/ui/pages';

import { clearStage, type SubmittedRequest } from '../api/support/review';

/**
 * Slice 10a, REVIEW AREAS (E2E): an Administrator reads every part of the AI Council dashboard from live data. The
 * case creates a high-cost AI Initiative through the API, clears stage 10 so the AI Council step starts, scores it
 * as the area's reviewer and marks it Ready for decision, then reads the request in the decisions, the matrix, the
 * portfolio mix and the prioritized backlog. The screen's many states are proven by the mocked UI tests; here the
 * four parts render real backend data.
 */

/** The seeded AI Council model's criteria scores for a Lighthouse (value 3.60, feasibility 2.80). */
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

interface FormResponse {
  releaseNumber: number;
}

interface BusinessUnitPage {
  items: { id: string; code: string }[];
}

interface Me {
  id: string;
}

interface ScoredRequest {
  id: string;
  requestNo: string;
}

/**
 * Creates and scores one AI Council request on the real backend as the personas, returning its ID and Request ID.
 * Uses its own API sessions (local fake users by header; deployed personas by saved SSO state).
 */
const provisionScoredRequest = async (title: string): Promise<ScoredRequest> => {
  const sessions = new ApiSessions(config.requireApiUrl());
  try {
    const requester = await sessions.client('requester1');
    const admin = await sessions.client('admin');
    const reviewer = await sessions.client('reviewerFinance');

    const form = await requester.get<FormResponse>('/api/forms/ai-initiative');
    const units = await requester.get<BusinessUnitPage>('/api/business-units?size=100');
    const me = await requester.get<Me>('/api/me');
    const unit = units.items.find((candidate) => candidate.code === 'TSA') ?? units.items[0];
    if (!unit) throw new Error('No business units are available for the Review areas journey.');

    const draft = await requester.post<{ id: string; version: number }>('/api/drafts', {
      data: {
        requestType: 'ai-initiative',
        releaseNumber: form.releaseNumber,
        title,
        answers: {
          business_problem: 'Triage is manual.',
          current_state: 'Requests arrive by email and spreadsheet.',
          desired_outcome: 'One tracked intake queue.',
          business_unit: unit.id,
          user_reach: 'TEAM',
          user_count: 'UP_TO_25',
          value_drivers: ['COST_REDUCTION'],
          strategic_alignment: 'Improves service quality and reduces manual triage.',
          annual_savings: 1_000,
          annual_savings_description: 'Less manual triage.',
          kpis: [
            {
              kpi_metric_name: 'Requests handled in one flow',
              kpi_baseline: 10,
              kpi_target: 80,
              kpi_unit: '%',
              kpi_target_date: '2027-12-31',
              kpi_method: 'Monthly from the dashboard',
              kpi_owner: me.id,
            },
          ],
          own_hosting: false,
          central_engineering: 'NO',
          reuse_none_identified: true,
          data_sensitivity: 'INTERNAL',
          external_data_transfer: false,
          third_party: false,
          compliance_concerns: ['GDPR'],
          informs_sensitive_decisions: false,
          funding_source: 'CAPEX',
          funded_by: 'TEAM',
          cost_center: 'CC-100',
          // Above the AI Council threshold (100k): the request gets the AI Council step at stage 20.
          estimated_cost: { min: 150_000, max: 150_000, currency: 'USD' },
          cost_capped: 'CAPPED',
          delivery_timeline: { start: '2027-01-01', end: '2027-12-31' },
          ai_usage_description: 'Summarise incoming requests.',
          ai_type: 'GENERATIVE',
        },
      },
    });
    const submittedResponse = await requester.raw('POST', `/api/drafts/${draft.id}/submit`, {
      data: { version: draft.version },
    });
    if (submittedResponse.status() !== 200) {
      throw new Error(
        `Submitting the Review areas request failed: ${submittedResponse.status()} ${await submittedResponse.text()}`
      );
    }
    const submitted = (await submittedResponse.json()) as SubmittedRequest;

    await clearStage(admin, submitted.id, 10);
    const sheet = await scoreSheet(reviewer, submitted.id, LIGHTHOUSE_SCORES, AI_COUNCIL, {
      decisionAsked: 'Fund a pilot',
      expectedImpact: 'Cuts manual triage',
      synergy: 'Reuses the intake pipeline',
    });
    await setScoreReady(reviewer, submitted.id, AI_COUNCIL, true, sheet.version);
    await setSessionDate(
      admin,
      AI_COUNCIL,
      new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)
    );
    return { id: submitted.id, requestNo: submitted.requestNo };
  } finally {
    await sessions.dispose();
  }
};

test.describe('Review areas dashboard journey', () => {
  test('[test] an Administrator reads a scored request in the decisions, matrix, mix and backlog', async ({
    openAs,
    random,
  }) => {
    const title = random.requestName(`review-areas-${test.info().project.name}`);
    const request = await provisionScoredRequest(title);

    const admin = await openAs('admin');
    try {
      await admin.app.open(`/dashboards/review-areas/${AI_COUNCIL}`);
      const dashboards = new DashboardsPage(admin.page);

      await test.step('Assert: the four parts load with one "Data as of" line', async () => {
        await expect(dashboards.tab(/Review areas/)).toHaveAttribute('aria-selected', 'true');
        await expect(dashboards.dataAsOf).toContainText('Data as of');
        for (const name of [
          'Decisions for this session',
          'Expected value vs Feasibility',
          'Portfolio mix',
          'Prioritized backlog',
        ]) {
          await expect(admin.page.getByRole('region', { name })).toBeVisible();
        }
      });

      await test.step('Assert: the decisions list the ready request and its decision', async () => {
        const decisions = admin.page.getByRole('region', { name: 'Decisions for this session' });
        await expect(decisions.getByText(request.requestNo)).toBeVisible();
        await expect(decisions.getByText('Fund a pilot').first()).toBeVisible();
      });

      await test.step('Assert: the matrix lists the request as Ready for decision', async () => {
        const matrix = admin.page.getByRole('region', { name: 'Expected value vs Feasibility' });
        const table = matrix.getByRole('table', {
          name: 'Expected value vs Feasibility, as a table',
        });
        await expect(table.getByRole('row').filter({ hasText: request.requestNo })).toContainText(
          'Ready for decision'
        );
      });

      await test.step('Assert: the mix shows the Lighthouse with a share', async () => {
        const mix = admin.page.getByRole('region', { name: 'Portfolio mix' });
        const lighthouse = mix.getByTestId('mix-lighthouse');
        await expect(lighthouse).toContainText(/%/);
        await expect(lighthouse.getByRole('progressbar', { name: 'Lighthouse' })).toBeVisible();
      });

      await test.step('Assert: the backlog lists the request on its pages', async () => {
        const backlog = admin.page.getByRole('region', { name: 'Prioritized backlog' });
        let found = false;
        for (let page = 0; page < 20; page += 1) {
          if (
            await backlog
              .getByText(request.requestNo)
              .first()
              .isVisible()
              .catch(() => false)
          ) {
            found = true;
            break;
          }
          const next = admin.page.getByRole('button', { name: 'Go to next page' });
          if (!(await next.isEnabled().catch(() => false))) break;
          await next.click();
        }
        expect(found, `the request ${request.requestNo} is in the backlog`).toBe(true);
      });
    } finally {
      await admin.close();
    }
  });
});
