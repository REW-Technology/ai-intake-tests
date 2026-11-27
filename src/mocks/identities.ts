import type { Me, ReviewAreaRef, Role } from '@/api/types';
import type { Persona } from '@/config';

const area = (key: string, name: string): ReviewAreaRef => ({ key, name });

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

interface Identity {
  name: string;
  email: string;
  roles: Role[];
  reviewAreas: ReviewAreaRef[];
  observerScope: string[];
}

/**
 * The `/api/me` answer a persona gets on the local profile. Values mirror `ai-intake`'s `LocalUsers`: the
 * backend adds Requestor to every fake user, Admin is a bootstrap administrator, the Reviewer holds legal,
 * security architecture and AI council locally, and only `local-reviewer-2` is a second Legal reviewer.
 *
 * Frontend tests run against mocked API answers, so these shapes are what the UI renders; keep them in sync
 * with the backend when it changes.
 */
const IDENTITIES: Record<Persona, Identity> = {
  requester1: {
    name: 'Local Requester',
    email: 'local-requester@example.com',
    roles: ['REQUESTOR'],
    reviewAreas: [],
    observerScope: [],
  },
  requester2: {
    name: 'E2E Requester',
    email: 'local-e2e-requester@example.com',
    roles: ['REQUESTOR'],
    reviewAreas: [],
    observerScope: [],
  },
  reviewerTech: {
    name: 'Local Reviewer',
    email: 'local-reviewer@example.com',
    roles: ['REQUESTOR', 'REVIEWER'],
    reviewAreas: [
      area('legal', 'Legal'),
      area('security-architecture', 'Security Architecture'),
      area('ai-council', 'AI Council'),
    ],
    observerScope: [],
  },
  reviewerLegal: {
    name: 'Local Reviewer 2',
    email: 'local-reviewer-2@example.com',
    roles: ['REQUESTOR', 'REVIEWER'],
    reviewAreas: [area('legal', 'Legal')],
    observerScope: [],
  },
  reviewerFinance: {
    name: 'Local Reviewer',
    email: 'local-reviewer@example.com',
    roles: ['REQUESTOR', 'REVIEWER'],
    reviewAreas: [
      area('finance', 'Finance'),
      area('procurement', 'Procurement'),
      area('ai-council', 'AI Council'),
      area('cdo-ai', 'CDO/AI'),
    ],
    observerScope: [],
  },
  reviewerGovernance: {
    name: 'Local Reviewer',
    email: 'local-reviewer@example.com',
    roles: ['REQUESTOR', 'REVIEWER'],
    reviewAreas: [
      area('governance', 'Governance'),
      area('craas', 'CRaaS'),
      area('data-owner', 'Data Owner'),
      area('legal', 'Legal'),
    ],
    observerScope: [],
  },
  observer: {
    name: 'Local Observer',
    email: 'local-observer@example.com',
    roles: ['REQUESTOR', 'OBSERVER'],
    reviewAreas: [],
    observerScope: ['enterprise'],
  },
  noRole: {
    // The local profile makes every signed-in user a Requestor; the real no-role check runs on Dev.
    name: 'Local Requester',
    email: 'local-requester@example.com',
    roles: [],
    reviewAreas: [],
    observerScope: [],
  },
  admin: {
    name: 'Local Admin',
    email: 'local-admin@example.com',
    roles: ['REQUESTOR', 'ADMINISTRATOR'],
    reviewAreas: [],
    observerScope: [],
  },
};

/** The fake user ids the local profile knows, mapped to the persona that stands for them. */
const LOCAL_USER_PERSONA: Record<string, Persona> = {
  'local-requester': 'requester1',
  'local-e2e-requester': 'requester2',
  'local-reviewer': 'reviewerTech',
  'local-reviewer-2': 'reviewerLegal',
  'local-admin': 'admin',
  'local-observer': 'observer',
};

/**
 * The `/api/me` answer for a fake-user id, so a mocked UI follows the real user switcher: after a switch the
 * app sends the new id and the mock answers as the new user.
 */
export const mockIdentityForLocalUser = (localUserId: string): Me | undefined => {
  const persona = LOCAL_USER_PERSONA[localUserId];
  return persona ? mockIdentity(persona) : undefined;
};

/** A fresh `/api/me` body for a persona, with a stable but distinct UUID per persona. */
export const mockIdentity = (persona: Persona): Me => {
  const identity = IDENTITIES[persona];
  const index = Object.keys(IDENTITIES).indexOf(persona) + 1;
  return {
    id: id(index),
    name: identity.name,
    email: identity.email,
    roles: [...identity.roles],
    reviewAreas: identity.reviewAreas.map((reviewArea) => ({ ...reviewArea })),
    observerScope: [...identity.observerScope],
    environment: 'local',
  };
};
