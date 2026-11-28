# Agents

This repo contains test info and docs/requirements for testing the application – AI intake portal (web app to submit/review/approve AI requests).

`.sources` folder contains the source materials which mostly already have an alternative format (`.md` mostly) in the `.qa-docs` folder.

`../ai-intake` – application code lives here (for development)

`../ai-intake-portal` – application code for deployment and production

When creating test items, always put `test` or `[test]` (if available) into title/name/description.

## Requirements

Main source of requirements: `../ai-intake/docs/requirements`.
Basically, testing should be based on these requirements AND actual code (app). Thus, we need to prove that everything built is working as expected.

`ai-intake-portal-tests/qa-docs/.sources/20261015 - AI Gov Project Compendium 4` is AI slop and is not relevant.

## Test project (Playwright)

### Levels

- **API** (`tests/api`, project `api`) — backend without UI: logic, auth, roles, validation, CSRF.
- **UI** (`tests/ui`, projects `ui-web`/`ui-tablet`/`ui-mobile`) — frontend with a **mocked backend** for
  stability. Paths, form factors and mocking are in `docs/test-architecture.md`. Most field, section,
  conditional-set and review-gating tests belong here (for example `tests/ui/ai-initiative-request-form.test.ts`).
- **E2E** (`tests/e2e`, projects `e2e-web`/`e2e-tablet`/`e2e-mobile`) — real app + real backend, **user
  journeys only**: start, save/reopen/delete, review, submit. Do not add field-level or conditional-set cases
  here when a UI or API test can prove them.

### Code quality

- Follow best programming and automation practices: DRY, KISS, SOLID, YAGNI, etc.

### Test data

- **Randomise inputs by default.** Fixed values exercise one value per field; random text, numbers, dates and
  non-branching choices raise the chance of catching validation, encoding and boundary bugs. Use the `random`
  fixture (`src/test-data/random.ts`) instead of literals: `random.sentence()`, `random.text({ min, max })`,
  `random.int(min, max)`, `random.pick([...])`, `random.futureDate()`, `random.requestName(label)`.
- Keep **control-flow fields fixed** in tests that assert a specific branch (for example `Data Sensitivity =
Internal` to keep the Sensitive data set away), and only randomise fields that cannot change the expected path.
- Every run records a `test-seed` annotation. Replay a failing run with `TEST_SEED=<seed>`; leave `TEST_SEED`
  unset to fuzz with a new seed each run. Do not use `Math.random()`/`Date.now()` directly for field values.

### Local addresses

- UI: `http://127.0.0.1:5173` (Vite; proxies `/api` and `/actuator` to the backend)
- Backend: `http://127.0.0.1:8080`

### Environments

`ENV=local|dev|uat|prod` (default `local`). Settings in `envs/.env.<env>`; only `envs/.env.example` is
committed. Built-in URLs exist for local and Dev; UAT/Prod need `APP_URL` (and `API_URL` if different).
Prod is not open for testing.

### Users and auth (important)

- **Local** uses the backend's fake users: `X-Local-User` header, `intake-local-user` cookie,
  `intake.localUser` localStorage. The app's user menu (top right, test id `user-menu`, "Your account")
  switches them; use it through `UserMenuWidget` (`src/ui/components/user-menu.widget.ts`).
- **UAT has no account switcher.** Deployed environments use platform SSO, so each persona is a saved
  Playwright storage state in `.auth/<env>/<persona>.json` (gitignored). Capture with
  `npm run auth:capture -- --env=uat --persona=<persona>`. In specs use `test.use(asPersona('...'))`
  from `src/auth`.
- Personas: `requester1` (default), `requester2`, `reviewerTech`, `reviewerLegal`, `reviewerFinance`,
  `reviewerGovernance`, `observer`, `noRole`, `admin`. Local mapping is in `src/config/personas.ts`.
- Backend writes need CSRF: `XSRF-TOKEN` cookie + `X-XSRF-TOKEN` header. `ApiClient` handles it.

### Dev access and manual QA (from DLR)

`qa-docs/qa-access-and-testing.md` – how DLR QAs test Dev: corporate network/VPN only, DXM SSO sign-in,
9 shared-mailbox test users (`aiintake.test+<persona>@...`, passwords from Tiago), per-user browser
profile, roles/areas per persona, what's ready vs coming by 4 Dec, bug/severity rules. Dev data is
disposable; no real/confidential data. Prod is not open for testing.

### Commands

`npm run test:api`, `test:ui`, `test:e2e`, `test:ui:mobile`, `test:local`, `test:dev`, `test:uat`,
`seed`, `typecheck`, `lint`, `format`, `auth:capture`.

`npm run seed` (local only, non-destructive) creates demo requests through the API: a draft, and requests
ending Approved, Rejected and Under review. `ai-intake/scripts/demo-reset.sh` is the destructive full reset
plus the app's richer demo data.

### Status

AI Initiative request creation is green at every level and form factor:

- API: `tests/api/ai-initiative-completeness.test.ts`, 19 cases.
- UI: `tests/ui/ai-initiative-request-form.test.ts`, 16 cases x web/tablet/mobile, mocked backend.
- E2E: `tests/e2e/ai-initiative-request-creation.test.ts`, 14 journeys x web/tablet/mobile, real backend.

All follow the randomised-data rule above. New tests must randomise inputs the same way.
