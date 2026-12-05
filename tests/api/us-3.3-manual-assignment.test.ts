import { expect, test } from '@/fixtures/api.fixture';

import { baseAnswers, createDraft, seed, submit } from './support/ai-initiative';
import {
  addReviewSteps,
  assigneeCandidates,
  auditLogFor,
  delegateStep,
  escalateStep,
  eventually,
  historyOf,
  me,
  notifications,
  reassignStep,
  requestOf,
  reviewQueue,
  stepOf,
  submitConfidential,
  type SubmittedRequest,
} from './support/review';

/**
 * US 3.3 (API): an administrator changes who reviews a request without a code change. The hand-overs,
 * added review and escalation each carry a reason, an audit entry, and the notices the affected people
 * receive (AC1 to AC5). Local Reviewer reviews Legal and is its escalation contact; Local Reviewer 2 is a
 * second Legal reviewer, so delegate and reassign can be checked locally.
 */
test.describe('US 3.3 manual assignment (API)', () => {
  test('[test] add reviewer, reassign, delegate and escalate record the reason and notify the people affected', async ({
    api,
    as,
    random,
  }) => {
    const values = await seed(api);
    const draft = await createDraft(
      api,
      values,
      random.requestName('api-3.3-manual'),
      baseAnswers(values)
    );
    const response = await submit(api, draft.id, draft.version);
    expect(response.status()).toBe(200);
    const submitted = (await response.json()) as SubmittedRequest;

    const admin = await as('admin');
    const tech = await as('reviewerTech');
    const legal = await as('reviewerLegal');
    const techMe = await me(tech);
    const legalMe = await me(legal);
    const addReason = random.sentence();
    const reassignReason = random.sentence();
    const delegateReason = random.sentence();
    const escalateReason = random.sentence();

    const requestVersion = (await requestOf(admin, submitted.id)).version;
    const added = await addReviewSteps(admin, submitted.id, requestVersion, addReason, [
      { areaKey: 'legal', stage: 10, blocking: true, slaPolicyKey: 'standard' },
    ]);
    let legalStep = added.steps.find((step) => step.area.key === 'legal')!;

    await test.step('Assert: the added Legal review starts and the admin sees a reason in History', async () => {
      expect(legalStep.origin).toBe('MANUAL');
      expect(legalStep.status).toBe('RECEIVED');
      expect(legalStep.assignee ?? null).toBeNull();
      const history = await historyOf(admin, submitted.id);
      const entry = history.find((item) => item.action === 'REVIEW_STEP_ADDED');
      expect(entry?.reason).toBe(addReason);
      expect(entry?.actor?.id).toBeTruthy();
    });

    await test.step('Assert: the candidates are the Legal reviewers, without the requester', async () => {
      const candidates = await assigneeCandidates(admin, legalStep);
      const ids = candidates.map((candidate) => candidate.id);
      expect(ids).toContain(techMe.id);
      expect(ids).toContain(legalMe.id);
      expect(ids).not.toContain((await me(api)).id);
    });

    await test.step('Act: reassign the Legal review to Local Reviewer', async () => {
      const assigned = await reassignStep(admin, legalStep, techMe.id, reassignReason);
      legalStep = assigned.step;
      expect(legalStep.assignee?.id).toBe(techMe.id);
      expect(legalStep.status).toBe('UNDER_REVIEW');
      const notice = await eventually(async () =>
        (await notifications(tech)).find(
          (item) => item.request.id === submitted.id && item.type === 'STEP_ASSIGNED'
        )
      );
      expect(notice).toBeDefined();
    });

    await test.step('Act: delegate the review to Local Reviewer 2', async () => {
      const delegated = await delegateStep(admin, legalStep, legalMe.id, delegateReason);
      legalStep = delegated.step;
      expect(legalStep.assignee?.id).toBe(legalMe.id);
      expect(legalStep.delegatedFrom?.id).toBe(techMe.id);

      const to = await eventually(async () =>
        (await notifications(legal)).find(
          (item) => item.request.id === submitted.id && item.type === 'REVIEW_DELEGATED_TO'
        )
      );
      expect(to).toBeDefined();
      const from = await eventually(async () =>
        (await notifications(tech)).find(
          (item) => item.request.id === submitted.id && item.type === 'REVIEW_DELEGATED_FROM'
        )
      );
      expect(from).toBeDefined();
    });

    await test.step('Assert: the second Legal reviewer sees the delegated step and can act on it', async () => {
      const queue = await reviewQueue(legal, { requestType: 'ai-initiative' });
      const entry = queue.find(
        (item) => item.request.id === submitted.id && item.step.area.key === 'legal'
      );
      expect(entry, 'Local Reviewer 2 sees the delegated Legal step in their queue').toBeDefined();
      expect(entry?.step.assignee?.id).toBe(legalMe.id);

      const step = await stepOf(legal, submitted.id, 'legal');
      expect(step.availableActions).toEqual(
        expect.arrayContaining(['RECOMMEND', 'NOT_RECOMMEND', 'REQUEST_INFORMATION'])
      );
    });

    await test.step('Act: escalate the Legal review', async () => {
      const escalated = await escalateStep(admin, legalStep, escalateReason);
      legalStep = escalated.step;
      expect(legalStep.escalatedAt).toBeTruthy();
      const header = await requestOf(admin, submitted.id);
      expect(header.priority).toBe('HIGH');
      const notice = await eventually(async () =>
        (await notifications(tech)).find(
          (item) => item.request.id === submitted.id && item.type === 'REQUEST_ESCALATED'
        )
      );
      expect(notice).toBeDefined();
    });

    await test.step('Assert: History carries each action, its actor and its reason', async () => {
      const history = await historyOf(admin, submitted.id);
      const adminMe = await me(admin);
      const expected: [string, string][] = [
        ['REVIEW_STEP_ADDED', addReason],
        ['REVIEW_STEP_REASSIGNED', reassignReason],
        ['REVIEW_STEP_DELEGATED', delegateReason],
        ['REQUEST_ESCALATED', escalateReason],
      ];
      for (const [action, reason] of expected) {
        const entry = history.find((item) => item.action === action);
        expect(entry, action).toBeDefined();
        expect(entry?.reason).toBe(reason);
        expect(entry?.actor?.id).toBe(adminMe.id);
      }
    });

    await test.step('Assert: the Admin audit log has the same actions with reasons', async () => {
      const entries = await auditLogFor(admin, submitted.requestNo);
      for (const action of [
        'REVIEW_STEP_ADDED',
        'REVIEW_STEP_REASSIGNED',
        'REVIEW_STEP_DELEGATED',
        'REQUEST_ESCALATED',
      ]) {
        expect(
          entries.some((entry) => entry.action === action && entry.reason),
          action
        ).toBe(true);
      }
    });

    await test.step('Assert: a reviewer cannot perform the admin hand-over', async () => {
      const refused = await tech.raw('POST', `/api/review-steps/${legalStep.id}/reassign`, {
        data: { version: legalStep.version, assigneeId: techMe.id, reason: random.sentence() },
      });
      expect(refused.status()).toBe(403);
    });
  });

  test('[test] an escalation cannot be repeated and a second review for the same area is refused', async ({
    api,
    as,
    random,
  }) => {
    const submitted = await submitConfidential(api, random, 'api-3.3-refusals');
    const admin = await as('admin');
    const tech = await as('reviewerTech');
    const security = await stepOf(admin, submitted.id, 'security-architecture');

    const first = await escalateStep(admin, security, random.sentence());
    expect(first.request.status).toBe('UNDER_REVIEW');

    await test.step('Assert: escalating the same step again is a conflict', async () => {
      const again = await admin.raw('POST', `/api/review-steps/${first.step.id}/escalate`, {
        data: { version: first.step.version, reason: random.sentence() },
      });
      expect(again.status()).toBe(409);
    });

    await test.step('Assert: adding an area that already reviews is refused', async () => {
      const header = await requestOf(admin, submitted.id);
      const refused = await admin.raw('POST', `/api/requests/${submitted.id}/review-steps`, {
        data: {
          version: header.version,
          reason: random.sentence(),
          steps: [
            {
              areaKey: 'security-architecture',
              stage: 10,
              blocking: true,
              slaPolicyKey: 'standard',
            },
          ],
        },
      });
      expect(refused.status()).toBe(409);
    });

    await test.step('Assert: a reviewer cannot read the add-reviewer options', async () => {
      const refused = await tech.raw('GET', `/api/requests/${submitted.id}/review-step-options`);
      expect(refused.status()).toBe(403);
    });
  });
});
