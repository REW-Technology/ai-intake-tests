import type { ApiClient } from '../api/api-client';
import {
  AI_COUNCIL,
  scoreSheet,
  setScoreReady,
  setSessionDate,
  type ScoreNotes,
  type ScoreValue,
} from '../api/scoring';

/**
 * The REVIEW AREAS demo data (`npm run seed`): a few high-cost AI Initiatives whose AI Council step is scored, so
 * every part of the area dashboard has something to draw — the decisions for the next session, the value/feasibility
 * matrix, the portfolio mix and the prioritized backlog. It mirrors `ai-intake/scripts/demo/council.py` with a
 * smaller set. Local only, like the rest of the seed.
 */

interface Unit {
  id: string;
  code: string;
  name: string;
}

interface RequestRef {
  id: string;
  requestNo: string;
  status: string;
}

interface Step {
  id: string;
  version: number;
  status: string;
  area: { key: string };
}

interface Reviews {
  rounds: { stages: { number?: number; steps: Step[] }[] }[];
}

export interface CouncilRequest {
  kind: string;
  request: RequestRef;
}

interface CouncilSpec {
  label: string;
  state: 'ready' | 'open' | 'hold' | 'unscored';
  scores?: Record<string, ScoreValue>;
  notes?: ScoreNotes;
  holdNote?: string;
}

/** Criteria scores that give a Lighthouse (value 3.60, feasibility 2.80) on the seeded AI Council model. */
const LIGHTHOUSE: Record<string, ScoreValue> = {
  strategic_alignment: 4,
  revenue: 3,
  productivity: 2,
  scale_reuse: 3,
  technical_viability: 3,
  data_availability: 3,
  resource_intensity: 3,
  timeline: 2,
};

/** A Quick win (value 2.00, feasibility 3.60). */
const QUICK_WIN: Record<string, ScoreValue> = {
  strategic_alignment: 2,
  revenue: 'na',
  productivity: 2,
  scale_reuse: 2,
  technical_viability: 4,
  data_availability: 4,
  resource_intensity: 3,
  timeline: 3,
};

/** A Moonshot (value 4.00, feasibility 1.20), left on hold. */
const MOONSHOT: Record<string, ScoreValue> = {
  strategic_alignment: 4,
  revenue: 4,
  productivity: 2,
  scale_reuse: 4,
  technical_viability: 1,
  data_availability: 1,
  resource_intensity: 1,
  timeline: 2,
};

const SPECS: CouncilSpec[] = [
  {
    label: 'AI Council ready',
    state: 'ready',
    scores: LIGHTHOUSE,
    notes: {
      decisionAsked: 'Fund a two-site pilot for six months',
      expectedImpact: 'About 10 fewer unplanned faults a year',
      synergy: 'Reuses the metering feed',
    },
  },
  {
    label: 'AI Council open',
    state: 'open',
    scores: QUICK_WIN,
    notes: {
      decisionAsked: 'Recommend, or route to the team’s own build',
      expectedImpact: 'About 700 analyst hours a year saved',
      synergy: 'Could reuse the triage assistant',
    },
  },
  {
    label: 'AI Council on hold',
    state: 'hold',
    scores: MOONSHOT,
    notes: {
      decisionAsked: 'Fund a feasibility study, not a build',
      expectedImpact: 'Up to 80% fewer manual adjustments, if confirmed',
      synergy: 'Depends on the sensor data',
    },
    holdNote: 'Please attach the control-system owner’s confirmation of the interface.',
  },
  { label: 'AI Council unscored', state: 'unscored' },
];

/** A complete AI Initiative over the AI Council threshold, submittable on the live release. */
const answers = (unitId: string, ownerId: string) => ({
  business_problem: 'Triage is manual and slow.',
  current_state: 'Requests arrive by email and spreadsheet.',
  desired_outcome: 'One tracked intake queue.',
  business_unit: unitId,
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
      kpi_owner: ownerId,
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
});

const nextSession = (): string => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);

/**
 * Adds the AI Council's scored requests through the API as the local users. The Administrator clears stage 10 so
 * the AI Council step starts, the reviewer scores the criteria and (for the ready one) marks it Ready for decision,
 * and the next session date is set. Returns each request for the seed's own summary.
 */
export const seedReviewAreas = async (options: {
  requester: ApiClient;
  reviewer: ApiClient;
  admin: ApiClient;
  unit: Unit;
  releaseNumber: number;
  ownerId: string;
  title: (label: string) => string;
}): Promise<CouncilRequest[]> => {
  const { requester, reviewer, admin, unit, releaseNumber, ownerId, title } = options;

  const stepsOf = async (requestId: string): Promise<Step[]> => {
    const reviews = await admin.get<Reviews>(`/api/requests/${requestId}/reviews`);
    return reviews.rounds[0]?.stages.flatMap((stage) => stage.steps) ?? [];
  };

  const act = async (
    requestId: string,
    areaKey: string,
    action: string,
    comment: string
  ): Promise<void> => {
    const step = (await stepsOf(requestId)).find((item) => item.area.key === areaKey);
    if (!step) throw new Error(`No "${areaKey}" step on request ${requestId}.`);
    let current = step;
    if (current.status === 'RECEIVED') {
      current = (
        await admin.post<{ step: Step }>(`/api/review-steps/${current.id}/assign-to-me`, {
          data: { version: current.version },
        })
      ).step;
    }
    await admin.post(`/api/review-steps/${current.id}/actions`, {
      data: { version: current.version, action, comment },
    });
  };

  const clearStageTen = async (requestId: string): Promise<void> => {
    for (const step of await stepsOf(requestId)) {
      if (step.area.key !== AI_COUNCIL && step.status === 'RECEIVED') {
        await act(requestId, step.area.key, 'RECOMMEND', 'Seeded stage-10 clearance.');
      }
    }
  };

  const created: CouncilRequest[] = [];
  for (const spec of SPECS) {
    const draft = await requester.post<{ id: string; version: number }>('/api/drafts', {
      data: {
        requestType: 'ai-initiative',
        releaseNumber,
        title: title(spec.label),
        answers: answers(unit.id, ownerId),
      },
    });
    const request = await requester.post<RequestRef>(`/api/drafts/${draft.id}/submit`, {
      data: { version: draft.version },
    });

    if (spec.scores) {
      await clearStageTen(request.id);
      const sheet = await scoreSheet(reviewer, request.id, spec.scores, AI_COUNCIL, spec.notes);
      if (spec.state === 'ready') {
        await setScoreReady(reviewer, request.id, AI_COUNCIL, true, sheet.version);
      } else if (spec.state === 'hold') {
        await act(
          request.id,
          AI_COUNCIL,
          'REQUEST_INFORMATION',
          spec.holdNote ?? 'Please confirm the interface owner.'
        );
      }
    }
    created.push({ kind: `AI Council (${spec.state})`, request });
  }

  await setSessionDate(admin, AI_COUNCIL, nextSession());
  return created;
};
