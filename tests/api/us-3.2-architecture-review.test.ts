import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import { requestAnswers } from './support/compliance';
import {
  actOnStep,
  actOnStepRaw,
  assignToMe,
  confidentialAnswers,
  eventually,
  historyOf,
  me,
  notifications,
  replyToInformation,
  requestInformation,
  requestOf,
  reviewQueue,
  reviewsOf,
  SECURITY_AREA,
  stepOf,
  stepsOf,
  submitConfidential,
  type SubmittedRequest,
} from './support/review';

/**
 * US 3.2 (API): a reviewer's queue, the context they read, the four reviewer actions with their mandatory
 * comment, Request Information's pause, and the reviewer, decision, comment and time the server records.
 *
 * The effective requirements use Recommend / Not recommend rather than the PDF's Approve / Reject (C3);
 * "Not Applicable" is the fifth action the screens offer.
 */
test.describe('US 3.2 architecture review (API)', () => {
  test('[test] the queue is ordered by priority then submission and lists the reviewer areas', async ({
    api,
    as,
    random,
  }) => {
    const older = await submitConfidential(api, random, 'api-3.2-queue-older');
    const newer = await submitConfidential(api, random, 'api-3.2-queue-newer');
    const reviewer = await as('reviewerTech');
    const queue = await reviewQueue(reviewer, { requestType: 'ai-initiative' });
    const olderIndex = queue.findIndex((item) => item.request.id === older.id);
    const newerIndex = queue.findIndex((item) => item.request.id === newer.id);

    await test.step('Assert: both requests are in the queue, oldest first at the same priority', async () => {
      expect(olderIndex, 'The older request is in the queue').toBeGreaterThanOrEqual(0);
      expect(newerIndex, 'The newer request is in the queue').toBeGreaterThanOrEqual(0);
      expect(olderIndex).toBeLessThan(newerIndex);
    });

    await test.step('Assert: each entry is the Security Architecture step with its request header', async () => {
      for (const request of [older, newer]) {
        const entry = queue.find((item) => item.request.id === request.id)!;
        expect(entry.step.area.key).toBe(SECURITY_AREA);
        expect(entry.step.status).toBe('RECEIVED');
        expect(entry.request.requestNo).toBe(request.requestNo);
        expect(entry.request.title).toBe(request.title);
        expect(entry.request.priority).toBe('MEDIUM');
      }
    });
  });

  test('[test] the reviewer reads the intake, STEP responses and prior comments, and every action needs a comment', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'api-3.2-context');
    const reviewer = await as('reviewerTech');
    const answers = await requestAnswers(reviewer, submitted.id);

    await test.step('Assert: the Details read carries every intake section and the fired STEP set', async () => {
      const sectionKeys = answers.evaluation.sections.map((section) => section.key);
      expect(sectionKeys).toContain('problem-description');
      expect(sectionKeys).toContain('risk-assessment');
      expect(answers.answers.ai_usage_description).toBeTruthy();
      const sensitive = answers.evaluation.stepSets.find((set) => set.key === 'sensitive-data');
      expect(sensitive, 'The Sensitive data STEP set').toBeDefined();
      expect(sensitive?.reasonText).toBeTruthy();
      expect(answers.answers.security_impact_justification).toBeTruthy();
    });

    let step = await stepOf(reviewer, submitted.id, SECURITY_AREA);
    await test.step('Act: the reviewer takes the waiting step', async () => {
      const assigned = await assignToMe(reviewer, step);
      expect(assigned.step.assignee?.id).toBeTruthy();
      expect(assigned.step.status).toBe('UNDER_REVIEW');
      step = assigned.step;
    });

    await test.step('Assert: a blank or missing comment is refused', async () => {
      for (const comment of ['', '   ']) {
        const response = await actOnStepRaw(reviewer, step, 'RECOMMEND', comment);
        expect(response.status()).toBe(400);
      }
      const missing = await reviewer.raw('POST', `/api/review-steps/${step.id}/actions`, {
        data: { version: step.version, action: 'RECOMMEND' },
      });
      expect(missing.status()).toBe(400);
    });

    const recommendation = random.sentence();
    const comment = random.sentence();
    await test.step('Act: Add Recommendation, then Recommend, each with its comment', async () => {
      await actOnStep(reviewer, submitted.id, SECURITY_AREA, 'ADD_RECOMMENDATION', recommendation);
      const saved = await actOnStep(reviewer, submitted.id, SECURITY_AREA, 'RECOMMEND', comment);
      expect(saved.status).toBe('UNDER_REVIEW');
    });

    await test.step('Assert: the step shows both actions with reviewer, comment, area and time', async () => {
      const decided = await stepOf(reviewer, submitted.id, SECURITY_AREA);
      expect(decided.status).toBe('RECOMMENDED');
      const actions = decided.actions ?? [];
      expect(actions.map((action) => action.action)).toEqual(['ADD_RECOMMENDATION', 'RECOMMEND']);
      expect(actions[0]!.comment).toBe(recommendation);
      expect(actions[1]!.comment).toBe(comment);
      for (const action of actions) {
        expect(action.actor?.name).toBeTruthy();
        expect(action.recordedForArea?.key).toBe(SECURITY_AREA);
        expect(Number.isNaN(Date.parse(action.at ?? ''))).toBe(false);
      }
    });

    await test.step('Assert: prior comments are also in the History read', async () => {
      const history = await historyOf(reviewer, submitted.id);
      const recorded = history.filter((entry) => entry.action === 'REVIEW_ACTION_RECORDED');
      expect(recorded.length).toBeGreaterThanOrEqual(2);
      expect(recorded.map((entry) => entry.reason)).toEqual(
        expect.arrayContaining([recommendation, comment])
      );
    });

    await test.step('Assert: the requester sees the added recommendation but not the reviewers’ Recommend', async () => {
      const reviews = await reviewsOf(api, submitted.id);
      const actions = reviews.rounds
        .flatMap((round) => round.stages)
        .flatMap((stage) => stage.steps)
        .flatMap((step) => step.actions ?? []);
      expect(actions.map((action) => action.action)).toContain('ADD_RECOMMENDATION');
      expect(actions.map((action) => action.comment)).toContain(recommendation);
      expect(actions.map((action) => action.comment)).not.toContain(comment);
    });
  });

  test('[test] Request Information pauses the review, notifies the requester and resumes after the reply', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'api-3.2-information');
    const reviewer = await as('reviewerTech');
    const question = random.sentence();

    await test.step('Act: the reviewer asks for information', async () => {
      const state = await requestInformation(reviewer, submitted.id, question);
      expect(state.status).toBe('INFORMATION_REQUESTED');
    });

    const openStep = await stepOf(reviewer, submitted.id, SECURITY_AREA);
    await test.step('Assert: the request and its step are paused with the open question', async () => {
      expect(openStep.status).toBe('ADDITIONAL_INFO_NEEDED');
      const information = openStep.informationRequests?.[0];
      expect(information?.question).toBe(question);
      expect(information?.answer ?? null).toBeNull();
    });

    await test.step('Assert: the requester sees the information request question', async () => {
      const view = await reviewsOf(api, submitted.id);
      const questions = view.rounds
        .flatMap((round) => round.stages)
        .flatMap((stage) => stage.steps)
        .flatMap((step) => step.informationRequests ?? []);
      expect(questions.map((item) => item.question)).toContain(question);
    });

    await test.step('Assert: the requester is notified in-portal', async () => {
      const notice = await eventually(async () =>
        (await notifications(api)).find(
          (item) => item.request.id === submitted.id && item.type === 'INFORMATION_REQUESTED'
        )
      );
      expect(notice).toBeDefined();
      expect(notice.request.requestNo).toBe(submitted.requestNo);
    });

    const informationId = openStep.informationRequests![0]!.id;
    const answer = random.sentence();
    await test.step('Act: the requester replies', async () => {
      const replied = await replyToInformation(api, informationId, answer);
      expect(replied.request.version).toBeGreaterThan(0);
    });

    await test.step('Assert: the review resumes with the answer recorded', async () => {
      const resumed = await stepOf(reviewer, submitted.id, SECURITY_AREA);
      expect(resumed.status).toBe('UNDER_REVIEW');
      const information = resumed.informationRequests?.[0];
      expect(information?.answer).toBe(answer);
      expect(information?.answeredBy?.id).toBeTruthy();
      expect(information?.answeredAt).toBeTruthy();

      const detail = await reviewer.get<{ status: string }>(`/api/requests/${submitted.id}`);
      expect(detail.status).toBe('UNDER_REVIEW');
    });

    await test.step('Assert: the reviewer is notified that the requester replied', async () => {
      const notice = await eventually(async () =>
        (await notifications(reviewer)).find(
          (item) => item.request.id === submitted.id && item.type === 'INFORMATION_PROVIDED'
        )
      );
      expect(notice).toBeDefined();
    });

    await test.step('Assert: all four action buttons are offered on the resumed step', async () => {
      const resumed = await stepOf(reviewer, submitted.id, SECURITY_AREA);
      expect(resumed.availableActions).toEqual(
        expect.arrayContaining([
          'RECOMMEND',
          'NOT_RECOMMEND',
          'REQUEST_INFORMATION',
          'ADD_RECOMMENDATION',
        ])
      );
    });
  });

  test('[test] Not recommend records the reason and rejects the request, and Not Applicable clears a review', async ({
    api,
    as,
    random,
  }) => {
    const rejected = await submitConfidential(api, random, 'api-3.2-not-recommend');
    const reviewer = await as('reviewerTech');
    const reason = random.sentence();
    await actOnStep(reviewer, rejected.id, SECURITY_AREA, 'NOT_RECOMMEND', reason);

    await test.step('Assert: Not recommend rejects the request and keeps the reason on the step', async () => {
      const detail = await reviewer.get<{ status: string }>(`/api/requests/${rejected.id}`);
      expect(detail.status).toBe('REJECTED');
      const step = await stepOf(reviewer, rejected.id, SECURITY_AREA);
      expect(step.status).toBe('NOT_RECOMMENDED');
      expect(step.actions?.at(-1)?.comment).toBe(reason);
    });

    await test.step('Assert: the requester sees the Not recommend reason', async () => {
      const step = await stepOf(api, rejected.id, SECURITY_AREA);
      expect(step.actions?.map((action) => action.comment)).toContain(reason);
    });

    const cleared = await submitConfidential(api, random, 'api-3.2-not-applicable');
    const note = random.sentence();
    await actOnStep(reviewer, cleared.id, SECURITY_AREA, 'NOT_APPLICABLE', note);

    await test.step('Assert: Not Applicable clears the step without rejecting the request', async () => {
      const step = await stepOf(reviewer, cleared.id, SECURITY_AREA);
      expect(step.status).toBe('NOT_APPLICABLE');
      expect(step.actions?.at(-1)?.comment).toBe(note);
      const detail = await reviewer.get<{ status: string }>(`/api/requests/${cleared.id}`);
      expect(detail.status).toBe('UNDER_REVIEW');
    });

    await test.step('Assert: the requester does not see the reviewers’ Not Applicable note', async () => {
      const step = await stepOf(api, cleared.id, SECURITY_AREA);
      expect(step.actions?.map((action) => action.comment) ?? []).not.toContain(note);
    });
  });

  test('[test] the Reviews read exposes every round and stage the reviewer can act on', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'api-3.2-rounds');
    const reviewer = await as('reviewerTech');
    const reviews = await reviewsOf(reviewer, submitted.id);

    await test.step('Assert: round 1 is grouped by stage and area', async () => {
      expect(reviews.rounds).toHaveLength(1);
      expect(reviews.rounds[0]!.round).toBe(1);
      expect(reviews.rounds[0]!.stages[0]!.number).toBe(10);
      const steps = await stepsOf(reviewer, submitted.id);
      expect(steps.map((step) => step.area.key)).toContain(SECURITY_AREA);
      for (const step of steps) expect(step.status).toBe('RECEIVED');
      const security = steps.find((step) => step.area.key === SECURITY_AREA)!;
      expect(security.availableActions).toContain('ASSIGN_TO_ME');
    });
  });

  test('[test] a created request walks every review stage and status to Approved', async ({
    api,
    as,
    random,
  }) => {
    const admin = await as('admin');
    const values = await seed(api);
    const answers = {
      ...baseAnswers(values),
      data_sensitivity: 'CONFIDENTIAL',
      security_impact: 'LOW',
      security_impact_justification: random.sentence(),
      estimated_cost: { min: 150_000, max: 150_000, currency: 'USD' },
    };
    const draft = await createDraft(api, values, random.requestName('api-3.2-lifecycle'), answers);

    const mineStatus = async (id: string): Promise<string | undefined> => {
      const mine = await api.get<{ items: { id: string; status: string }[] }>(
        '/api/requests/mine?active=true&size=100'
      );
      return mine.items.find((item) => item.id === id)?.status;
    };

    await test.step('Assert: the request starts as a Draft', async () => {
      expect(await mineStatus(draft.id)).toBe('DRAFT');
    });

    let submitted!: SubmittedRequest;
    await test.step('Act: submit, and the parallel stage-10 reviews start under review', async () => {
      const response = await submit(api, draft.id, draft.version);
      expect(response.status()).toBe(200);
      submitted = (await response.json()) as SubmittedRequest;
      expect(submitted.status).toBe('UNDER_REVIEW');

      const reviews = await reviewsOf(admin, submitted.id);
      expect(reviews.rounds[0]!.stages.map((stage) => stage.number)).toEqual([10, 20]);
      expect(reviews.rounds[0]!.stages[1]!.steps[0]!.status).toBe('WAITING');
    });

    await test.step('Act: clear every stage-10 review except Enterprise Architecture', async () => {
      for (const area of ['cdo-ai', 'finance', 'governance', SECURITY_AREA]) {
        await actOnStep(admin, submitted.id, area, 'RECOMMEND', random.sentence());
      }
    });

    await test.step('Assert: with only Architecture open, the status is Architecture review', async () => {
      expect((await requestOf(admin, submitted.id)).status).toBe('ARCHITECTURE_REVIEW');
    });

    await test.step('Act: clear Enterprise Architecture; AI Council (stage 20) starts', async () => {
      await actOnStep(
        admin,
        submitted.id,
        'enterprise-architecture',
        'RECOMMEND',
        random.sentence()
      );
      expect((await requestOf(admin, submitted.id)).status).toBe('UNDER_REVIEW');
      expect((await stepOf(admin, submitted.id, 'ai-council')).status).not.toBe('WAITING');
    });

    await test.step('Act: AI Council recommends; every blocking review is cleared', async () => {
      await actOnStep(admin, submitted.id, 'ai-council', 'RECOMMEND', random.sentence());
    });

    await test.step('Assert: the request is Approved with every blocking step recommended', async () => {
      expect((await requestOf(admin, submitted.id)).status).toBe('APPROVED');
      const steps = await stepsOf(admin, submitted.id);
      expect(
        steps.filter((step) => step.blocking).every((step) => step.status === 'RECOMMENDED')
      ).toBe(true);
    });

    await test.step('Assert: an Approved request is closed to withdrawal', async () => {
      const closed = await api.raw('POST', `/api/requests/${submitted.id}/withdraw`, { data: {} });
      expect(closed.status()).toBe(409);
      expect(((await closed.json()) as { code?: string }).code).toBe('REQUEST_CLOSED');
    });
  });

  test('[test] withdrawing an open request cancels its reviews, records why and closes it', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'api-3.2-withdraw');
    const admin = await as('admin');
    const reason = random.sentence();

    await test.step('Act: the requester withdraws with a reason', async () => {
      const withdrawn = await api.post<{ status: string }>(
        `/api/requests/${submitted.id}/withdraw`,
        { data: { reason } }
      );
      expect(withdrawn.status).toBe('WITHDRAWN');
    });

    await test.step('Assert: every open review is cancelled and none can be acted on', async () => {
      const steps = await stepsOf(admin, submitted.id);
      expect(steps.length).toBeGreaterThan(0);
      expect(steps.every((step) => step.status === 'CANCELLED')).toBe(true);
      const refused = await actOnStepRaw(admin, steps[0]!, 'RECOMMEND', random.sentence());
      expect(refused.status()).toBe(409);
      expect(((await refused.json()) as { code?: string }).code).toBe('STEP_NOT_ACTIONABLE');
    });

    await test.step('Assert: History records the withdrawing requester and the reason', async () => {
      const entry = (await historyOf(admin, submitted.id)).find(
        (item) => item.action === 'REQUEST_WITHDRAWN'
      );
      expect(entry?.reason).toBe(reason);
      expect(entry?.actor?.id).toBe((await me(api)).id);
    });

    await test.step('Assert: a Withdrawn request is closed to a second withdrawal', async () => {
      const again = await api.raw('POST', `/api/requests/${submitted.id}/withdraw`, {
        data: { reason: random.sentence() },
      });
      expect(again.status()).toBe(409);
      expect(((await again.json()) as { code?: string }).code).toBe('REQUEST_CLOSED');
    });

    await test.step('Assert: another requester gets Not found', async () => {
      const other = await as('requester2');
      const denied = await other.raw('POST', `/api/requests/${submitted.id}/withdraw`, {
        data: {},
      });
      expect(denied.status()).toBe(404);
    });
  });

  test('[test] a rejected request is updated and resubmitted with the same ID and a new round', async ({
    api,
    as,
    random,
  }) => {
    const admin = await as('admin');
    const reviewer = await as('reviewerTech');
    const values = await seed(api);
    const answers = confidentialAnswers(values, random);
    const draft = await createDraft(api, values, random.requestName('api-3.2-relaunch'), answers);
    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);
    const submitted = (await response.json()) as SubmittedRequest;

    await test.step('Assert: a request still under review is not relaunchable', async () => {
      const notRejected = await api.raw('POST', `/api/requests/${submitted.id}/relaunch`, {
        data: {
          version: (await requestOf(api, submitted.id)).version,
          title: submitted.title,
          answers,
          attachmentIds: [],
        },
      });
      expect(notRejected.status()).toBe(409);
      expect(((await notRejected.json()) as { code?: string }).code).toBe('REQUEST_NOT_REJECTED');
    });

    await test.step('Act: a reviewer rejects the request', async () => {
      await actOnStep(reviewer, submitted.id, SECURITY_AREA, 'NOT_RECOMMEND', random.sentence());
      expect((await requestOf(admin, submitted.id)).status).toBe('REJECTED');
    });

    const version = (await requestOf(api, submitted.id)).version;

    await test.step('Assert: a stale version is refused and changes nothing', async () => {
      const stale = await api.raw('POST', `/api/requests/${submitted.id}/relaunch`, {
        data: { version: 0, title: submitted.title, answers, attachmentIds: [] },
      });
      expect(stale.status()).toBe(409);
      expect(((await stale.json()) as { code?: string }).code).toBe('VERSION_CONFLICT');
      expect((await requestOf(admin, submitted.id)).status).toBe('REJECTED');
    });

    await test.step('Assert: another requester gets Not found', async () => {
      const other = await as('requester2');
      const denied = await other.raw('POST', `/api/requests/${submitted.id}/relaunch`, {
        data: { version, title: submitted.title, answers, attachmentIds: [] },
      });
      expect(denied.status()).toBe(404);
    });

    await test.step('Assert: a missing answer or an unknown field is refused and changes nothing', async () => {
      const missing = { ...answers };
      delete missing.desired_outcome;
      const missingResponse = await api.raw('POST', `/api/requests/${submitted.id}/relaunch`, {
        data: { version, title: submitted.title, answers: missing, attachmentIds: [] },
      });
      expect(missingResponse.status()).toBe(422);
      expect(((await missingResponse.json()) as { code?: string }).code).toBe('SUBMIT_BLOCKED');

      const unknownResponse = await api.raw('POST', `/api/requests/${submitted.id}/relaunch`, {
        data: {
          version,
          title: submitted.title,
          answers: { ...answers, no_such_field: 'x' },
          attachmentIds: [],
        },
      });
      expect(unknownResponse.status()).toBe(400);
      expect(((await unknownResponse.json()) as { code?: string }).code).toBe(
        'ANSWER_FIELD_UNKNOWN'
      );
      expect((await requestOf(admin, submitted.id)).status).toBe('REJECTED');
    });

    const updated = { ...answers, business_problem: random.sentence() };
    let relaunched!: {
      id: string;
      requestNo: string;
      status: string;
      round: number;
      reviewAreas: { key: string }[];
    };

    await test.step('Act: the requester changes an answer and resubmits', async () => {
      relaunched = await api.post(`/api/requests/${submitted.id}/relaunch`, {
        data: { version, title: submitted.title, answers: updated, attachmentIds: [] },
      });
    });

    await test.step('Assert: the same request starts a second round and every area reviews again', async () => {
      expect(relaunched.id).toBe(submitted.id);
      expect(relaunched.requestNo).toBe(submitted.requestNo);
      expect(relaunched.status).toBe('UNDER_REVIEW');
      expect(relaunched.round).toBe(2);
      expect(relaunched.reviewAreas.length).toBeGreaterThan(0);

      const reviews = await reviewsOf(admin, submitted.id);
      expect(reviews.rounds.map((round) => round.round)).toEqual([2, 1]);
      const oldSecurity = reviews.rounds
        .find((round) => round.round === 1)!
        .stages.flatMap((stage) => stage.steps)
        .find((step) => step.area.key === SECURITY_AREA);
      expect(oldSecurity?.status).toBe('NOT_RECOMMENDED');
      const newSteps = reviews.rounds
        .find((round) => round.round === 2)!
        .stages.flatMap((stage) => stage.steps);
      expect(newSteps.length).toBeGreaterThan(0);
      expect(newSteps.every((step) => step.status === 'RECEIVED')).toBe(true);
      expect(newSteps.map((step) => step.area.key).sort()).toEqual(
        relaunched.reviewAreas.map((area) => area.key).sort()
      );
    });

    await test.step('Assert: History records the relaunch and the second round is not relaunchable', async () => {
      const entry = (await historyOf(admin, submitted.id)).find(
        (item) => item.action === 'REQUEST_RELAUNCHED'
      );
      expect(entry?.actor?.id).toBe((await me(api)).id);

      const again = await api.raw('POST', `/api/requests/${submitted.id}/relaunch`, {
        data: {
          version: (await requestOf(api, submitted.id)).version,
          title: submitted.title,
          answers: updated,
          attachmentIds: [],
        },
      });
      expect(again.status()).toBe(409);
      expect(((await again.json()) as { code?: string }).code).toBe('REQUEST_NOT_REJECTED');
    });
  });
});
