import type { Request } from '@playwright/test';

import {
  aiInitiativeForm,
  evaluation,
  type EvaluationShape,
  type FormShape,
  type MockBackend,
} from '@/mocks';

export const DRAFT_ID = 'd0000000-0000-4000-8000-0000000000dd';
export const BUSINESS_UNIT = {
  id: '79405981-4cda-47a3-98d5-871d6eb68130',
  code: 'TSA',
  name: 'Test Unit Alpha',
};
export const USER = {
  // The `requester1` mock identity from `src/mocks/identities.ts`: the review page compares ids to decide ownership.
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Local Requester',
  email: 'local-requester@example.com',
};

type Answers = Record<string, unknown>;
export type EvaluateWith = (answers: Answers) => EvaluationShape;

export interface MockFormOptions {
  /** What the server answers for these answers. Defaults to a complete, nothing-outstanding evaluation. */
  evaluate?: EvaluateWith;
  /** The draft title; defaults to a request name. */
  title?: string;
  /** The draft answers; defaults to none. */
  answers?: Answers;
  /** Override the submit answer (status defaults to 200 with a Request ID). */
  submit?: () => { status: number; body: unknown };
  /** Extra fields on the served draft, such as the override flags an administrator sees. */
  draftOverrides?: Record<string, unknown>;
}

export interface MockFormControl {
  calls: { evaluate: number; create: number; save: number; submit: number };
}

const bodyOf = (request: Request): { title?: string; answers?: Answers } => {
  try {
    return (request.postDataJSON() ?? {}) as { title?: string; answers?: Answers };
  } catch {
    return {};
  }
};

const draftOf = (
  title: string,
  answers: Answers,
  view: EvaluationShape,
  form: FormShape,
  requestType: { key: string; name: string },
  overrides: Record<string, unknown> = {}
) => ({
  id: DRAFT_ID,
  requestType,
  releaseNumber: form.releaseNumber,
  status: 'DRAFT',
  title,
  answers,
  version: 0,
  createdAt: '2026-11-28T10:00:00Z',
  updatedAt: '2026-11-28T10:05:00Z',
  attachments: [],
  references: { businessUnits: [BUSINESS_UNIT], users: [USER] },
  requester: USER,
  canAskStepOverrideAgain: false,
  canOverrideAndSubmit: false,
  evaluation: view,
  ...overrides,
});

export interface MockAnyFormOptions {
  evaluate: EvaluateWith;
  title?: string;
  answers?: Answers;
  submit?: () => { status: number; body: unknown };
  draftOverrides?: Record<string, unknown>;
}

/** Serves any captured request-type form and the draft lifecycle from the mock backend. */
export const mockRequestForm = async (
  mocks: MockBackend,
  form: FormShape,
  requestType: { key: string; name: string },
  options: MockAnyFormOptions
): Promise<MockFormControl> => {
  const control: MockFormControl = { calls: { evaluate: 0, create: 0, save: 0, submit: 0 } };
  const evaluate = options.evaluate;
  const title = options.title ?? '[test] mocked request';
  const answers = options.answers ?? {};
  const view = evaluate(answers);

  await mocks.json('GET', `/api/forms/${requestType.key}`, form);
  await mocks.json('GET', '/api/notifications/unread-count', { count: 0 });
  await mocks.json('GET', '/api/business-units', {
    items: [BUSINESS_UNIT],
    page: 0,
    size: 20,
    totalItems: 1,
  });
  await mocks.json('GET', '/api/users', { items: [USER] });

  await mocks.on('POST', `/api/forms/${requestType.key}/evaluate`, ({ request }) => {
    control.calls.evaluate += 1;
    return { body: evaluate(bodyOf(request).answers ?? {}) };
  });
  await mocks.on('POST', '/api/drafts/:id/evaluate', ({ request }) => {
    control.calls.evaluate += 1;
    return { body: evaluate(bodyOf(request).answers ?? {}) };
  });

  await mocks.on('POST', '/api/drafts', ({ request }) => {
    control.calls.create += 1;
    const body = bodyOf(request);
    return {
      status: 201,
      body: {
        id: DRAFT_ID,
        version: 0,
        updatedAt: '2026-11-28T10:05:00Z',
        evaluation: evaluate(body.answers ?? {}),
      },
    };
  });

  await mocks.on('PUT', '/api/drafts/:id', ({ request }) => {
    control.calls.save += 1;
    const body = bodyOf(request);
    return {
      body: {
        id: DRAFT_ID,
        version: 1,
        updatedAt: '2026-11-28T10:06:00Z',
        evaluation: evaluate(body.answers ?? {}),
      },
    };
  });

  await mocks.on('GET', '/api/drafts/:id', () => ({
    body: draftOf(title, answers, view, form, requestType, options.draftOverrides),
  }));

  await mocks.json('DELETE', '/api/drafts/:id', undefined, { status: 204 });

  await mocks.on('POST', '/api/drafts/:id/submit', () => {
    control.calls.submit += 1;
    if (options.submit) return options.submit();
    return {
      body: {
        id: DRAFT_ID,
        requestNo: 'TSA-1126-00001',
        title,
        status: 'UNDER_REVIEW',
        reviewAreas: [],
      },
    };
  });

  return control;
};

/**
 * Serves the captured AI Initiative form and the draft lifecycle from the mock backend. The default
 * evaluate answer is a complete request with nothing outstanding; tests override it per scenario.
 */
export const mockAiInitiativeForm = async (
  mocks: MockBackend,
  options: MockFormOptions = {}
): Promise<MockFormControl> =>
  mockRequestForm(
    mocks,
    aiInitiativeForm,
    { key: 'ai-initiative', name: 'AI Initiative' },
    {
      evaluate: options.evaluate ?? (() => evaluation()),
      ...(options.title !== undefined ? { title: options.title } : {}),
      ...(options.answers !== undefined ? { answers: options.answers } : {}),
      ...(options.submit !== undefined ? { submit: options.submit } : {}),
      ...(options.draftOverrides !== undefined ? { draftOverrides: options.draftOverrides } : {}),
    }
  );
