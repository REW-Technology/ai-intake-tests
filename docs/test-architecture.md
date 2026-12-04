# Test architecture

Three levels plus one release-changing project, one Playwright install, one set of personas and environments.

| Level  | Folder             | Project names                         | Backend | Purpose                                               |
| ------ | ------------------ | ------------------------------------- | ------- | ----------------------------------------------------- |
| API    | `tests/api`        | `api`                                 | Real    | Logic, auth, roles, validation, CSRF. No browser.     |
| UI     | `tests/ui`         | `ui-web`, `ui-tablet`, `ui-mobile`    | Mocked  | Screens, states, responsive layouts. Stable and fast. |
| E2E    | `tests/e2e`        | `e2e-web`, `e2e-tablet`, `e2e-mobile` | Real    | User journeys before release.                         |
| Config | `tests/config-e2e` | `config-e2e`                          | Real    | Release upload → publish → requester UI, local only.  |

`config-e2e` publishes a configuration release, which changes the live release for every other test. It therefore
depends on every other project (so a full run schedules it last) and is run alone with `npm run test:e2e:config`
(`--no-deps`). Its requests only publish on local disposable data; on Dev/UAT/Prod it skips.

A test file imports **only its level's fixture**. That is what keeps the levels apart:

```ts
// API
import { test, expect } from '@/fixtures/api.fixture';

// UI (mocked backend)
import { test, expect } from '@/fixtures/ui.fixture';

// E2E (real app + backend)
import { test, expect } from '@/fixtures/e2e.fixture';
```

## Application under test

|                            | Address                 |
| -------------------------- | ----------------------- |
| Frontend (Vite dev server) | `http://127.0.0.1:5173` |
| Backend (Spring Boot)      | `http://127.0.0.1:8080` |

The Vite server proxies `/api` and `/actuator` to `:8080`. The backend source is `../ai-intake`; deployment
is `../ai-intake-portal`.

Run both before local tests. `START_APP=1` lets Playwright start the Vite server itself if it is not up;
the default is to use the servers already running.

Deployed environments serve the API from the app's origin. If `API_URL` is ever a different host, the SSO
cookie is scoped to the app host: capture the session for the host the API tests call, or keep the API
same-origin.

## Environments

`ENV` selects the environment: `local` (default), `dev`, `uat`, `prod`.

- `envs/.env.<env>` holds addresses and settings; only `envs/.env.example` is committed.
- `src/config/urls.ts` has built-in addresses for local and Dev. UAT and Prod need `APP_URL` (and
  `API_URL` if it differs) because their hosts are not committed.
- Shell/CI variables win over files.
- Prod is not open for testing yet.

Commands:

```bash
npm run test:local
npm run test:dev
npm run test:uat
# or: ENV=uat npm run test:e2e:web
```

## Local test data

`npm run seed` pushes data into the running local app through the real API, without touching the database:

```bash
npm run seed
npm run seed -- --extra=5 --prefix="[test] Demo"
```

It imports `../ai-intake/scripts/samples/business-units.csv` when there are no business units, then creates a
draft and requests that end Approved, Rejected and Under review. Every run adds items titled with the prefix
and a timestamp; nothing is deleted. For a full wipe plus the app's richer demo set, use
`ai-intake/scripts/demo-reset.sh` (it stops the backend and empties the local database).

## Randomized test data

Randomise inputs by default — fixed values only exercise one value per field. The `random` fixture
(`src/test-data/random.ts`) provides a seeded source shared by API, UI and E2E specs:

```ts
test('saves a request', async ({ form, random }) => {
  const title = random.requestName('save'); // unique, within field limits
  const problem = random.sentence(); // free text
  const amount = random.int(100, 50_000); // numbers and boundaries
  const date = random.futureDate(1, 180); // valid dates
  const driver = random.pick(['Cost Reduction', 'Risk Mitigation']); // non-branching choice
});
```

Rules:

- Randomise free text, numbers, dates and choices that **do not change the expected branch**. Keep
  control-flow fields fixed when a test asserts a specific branch (for example `Data Sensitivity = Internal`
  to keep the Sensitive data set away).
- Use the fixture values in assertions too; never re-generate a value after filling it.
- Each run records the seed as a `test-seed` annotation. Replay with `TEST_SEED=<seed>`; leave it unset to
  get a fresh seed per run. Do not call `Math.random()`/`Date.now()` for field values.

## Users: local switcher vs UAT sessions

The app has two sign-in mechanisms, and the framework models both behind `AuthStrategy`.

### Local: fake users (switcher available)

The backend's `local` profile signs a user in by `X-Local-User` (API calls) or the `intake-local-user`
cookie (plain links). The frontend stores the choice in `localStorage` under `intake.localUser`, and its
user menu lists the fake users.

`persona` option → local user:

| Persona                | Local user                                                  |
| ---------------------- | ----------------------------------------------------------- |
| `requester1` (default) | `local-requester`                                           |
| `requester2`           | `local-e2e-requester`                                       |
| `reviewerTech`         | `local-reviewer` (Legal, Security Architecture, AI Council) |
| `reviewerLegal`        | `local-reviewer-2` (Legal)                                  |
| `reviewerFinance`      | `local-reviewer` (local backend limitation)                 |
| `reviewerGovernance`   | `local-reviewer` (local backend limitation)                 |
| `observer`             | `local-observer`                                            |
| `noRole`               | `local-requester` (every local user is a Requestor)         |
| `admin`                | `local-admin`                                               |

Switching in UI tests and local e2e uses the real menu:

```ts
await app.open();
await userMenu.switchTo('Local Reviewer');
await userMenu.expectSignedInAs('Local Reviewer');
```

### Dev/UAT/Prod: platform SSO (no switcher on UAT)

Deployed environments sign in through EasyDeploy/DXM SSO. The portal cannot switch user while signed in,
and UAT has no switcher. Each persona is therefore a saved Playwright storage state:

```bash
npm run auth:capture -- --env=uat --persona=requester1
npm run auth:capture -- --env=uat --persona=reviewerTech
```

The command opens a browser, you sign in (MFA included), and the session is saved to
`.auth/<env>/<persona>.json` (gitignored). Sessions expire; the framework warns after 12 hours.

In a test, choose the persona for the whole browser context:

```ts
import { asPersona } from '@/auth';
import { test, expect } from '@/fixtures/e2e.fixture';

test.use(asPersona('reviewerTech'));

test('[test] reviewer sees the review queue', async ({ app }) => {
  /* ... */
});
```

A multi-user scenario opens an extra context with another persona:

```ts
const reviewer = await openAs('reviewerTech');
await reviewer.app.open('/review-queue');
```

## Mocked frontend

`tests/ui` never reaches a real backend. `MockBackend` owns every same-origin request whose path starts with
`/api/` (a URL predicate, not a glob: a glob would also match Vite's `/src/api/client.ts`):

- `GET /api/me` is registered from the test's persona, so the shell renders.
- Unregistered API calls answer `501` with code `UNMOCKED_API_ROUTE`, so a missing mock fails loudly.
- Responses can be JSON, problem details, delayed, or aborted.
- Path patterns support `:params` and a trailing `**`.

```ts
await app.open();
await mocks.json('GET', '/api/notifications', []);
await mocks.problem('POST', '/api/requests', {
  status: 400,
  code: 'VALIDATION_FAILED',
  detail: 'A required answer is missing',
});
await mocks.on('GET', '/api/requests/:id', ({ params }) => ({ body: { id: params.id } }));
```

Mocked UI tests are not a substitute for API contract tests: the real request/response shapes still need
backend or e2e coverage.

## API tests and CSRF

API tests use Playwright's `APIRequestContext` through `ApiClient`:

```ts
// Deployed environments only: locally the backend falls back to the default requester without a header.
test('[test] no session is rejected', async ({ anonymous }) => {
  const noUser = await anonymous();
  await expect(noUser.get('/api/me')).rejects.toMatchObject({ status: 401 });
});
```

- Local clients sign every call with `X-Local-User`.
- Deployed clients use the persona's storage state.
- The first write bootstraps the `XSRF-TOKEN` cookie via `GET /api/me`, sends `X-XSRF-TOKEN`, and retries
  once on a 403 (a stale token; access denial answers the same way again).
- `anonymous()` is a no-user client. On the local profile the backend deliberately falls back to the
  default requester when no header is sent, so 401 checks belong to deployed environments. To exercise the
  local unknown-user branch, send `X-Local-User: unknown` and expect `400 LOCAL_USER_UNKNOWN`.

## Form factors

| Project suffix | Device                          |
| -------------- | ------------------------------- |
| `web`          | Desktop Chrome, 1440×900        |
| `tablet`       | Desktop Chrome, 834×1112, touch |
| `mobile`       | Pixel 7 emulation (Chromium)    |

Add a WebKit project when Safari/iOS matters; the app's own e2e uses Chromium viewports for all three.

Page objects bridge the responsive markup: `RequestFormPage` handles the vertical stepper and the compact
jump menu (`stepperText()`, `stepperTexts()`, `openItem()`), `ReviewSubmitPage` handles summary regions and
compact accordions (`openSummary()`), and `MyRequestsPage` handles table rows and mobile cards.

## Writing tests

- API: `tests/api/**/*.test.ts`, import `@/fixtures/api.fixture`, pick a persona with
  `test.use({ persona: 'admin' })`. Use this for server rules: evaluation, outstanding items, submit
  gating, validation, conflicts.
- UI: `tests/ui/**/*.test.ts`, import `@/fixtures/ui.fixture`, register the mocks the screen needs. Put
  field, section, conditional-set, save-state and review-gating behaviour here; the backend is mocked so
  each case is fast and deterministic.
- E2E: `tests/e2e/**/*.test.ts`, import `@/fixtures/e2e.fixture`; local switches user through the menu,
  deployed environments use `test.use(asPersona(...))`. Keep these to user journeys (start, save, reopen,
  delete, review, submit). If a UI or API test can prove the case, it belongs there.
- Put `[test]` (or `test`) in titles, per `AGENTS.md`.

## Deliberate gaps

- AI Initiative request creation is covered at all three levels: API completeness/validation in
  `tests/api/ai-initiative-completeness.test.ts`, field/section/review behaviour in
  `tests/ui/ai-initiative-request-form.test.ts`, and the end-to-end journeys in
  `tests/e2e/ai-initiative-request-creation.test.ts`.
- `src/api/types.ts` mirrors only `/api/me` and problem details. Generate full types from the backend
  OpenAPI document (`ai-intake/frontend/src/api/openapi.json`) when API tests grow.
- localStorage-only flows other than the user switcher are not modelled; the app currently uses it only
  for the local user.
