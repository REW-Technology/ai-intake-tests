# Agents

This repo contains test info and docs/requirements for testing the application – AI intake portal (web app to submit/review/approve AI requests).

`.sources` folder contains the source materials which mostly already have an alternative format (`.md` mostly) in the `.qa-docs` folder.

`../ai-intake` – application code lives here (for development)

`../ai-intake-portal` – application code for deployment and production

When creating test items, always put `test` or `[test]` (if available) into title/name/description.

## Requirements

Main source of requirements: `../ai-intake/docs/requirements`.
Basically, testing should be based on these requirements AND actual code (app). Thus, we need to prove that everything built is working as expected.

In requirements docs (`requirements/actual/...`), put every UI element in double quotes or markdown so it stands out
from prose: buttons and actions, titles, tabs, fields, status labels, and user-facing messages. For example "Not recommend",
"Under Review", "Rejected", "On Hold". This applies everywhere in the text — headings, bullets, paragraphs and tables.

`ai-intake-portal-tests/qa-docs/.sources/20261015 - AI Gov Project Compendium 4` is AI slop and is not relevant.

## Bug reports

Report application bugs at https://github.com/DLR-easydeploy/ai-intake-portal/issues (label `bug`). Search for an
existing issue first; include steps to reproduce and expected vs actual.

## Test project (Playwright)

### Levels

- **API** (`tests/api`, project `api`) — backend without UI: logic, auth, roles, validation, CSRF.
- **UI** (`tests/ui`, projects `ui-web`/`ui-tablet`/`ui-mobile`) — frontend with a **mocked backend** for
  stability. Paths, form factors and mocking are in `docs/test-architecture.md`. Most field, section,
  conditional-set and review-gating tests belong here (for example `tests/ui/ai-initiative-request-form.test.ts`).
- **E2E** (`tests/e2e`, projects `e2e-web`/`e2e-tablet`/`e2e-mobile`) — real app + real backend, **user
  journeys only**: start, save/reopen/delete, review, submit. Do not add field-level or conditional-set cases
  here when a UI or API test can prove them.

### Test cases (manual)

- **Always add the manual case with the automated test.** Every new or changed acceptance criterion gets a case in
  `test-cases/*.test.md` (or extends the matching suite), in the existing `<!-- suite -->` / `<!-- test -->` format.
  These files feed the TMS and the traceability matrix; keep each suite header's automated-test mapping current.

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

`npm run test:api`, `test:ui`, `test:e2e`, `test:e2e:config`, `test:ui:mobile`, `test:local`, `test:dev`,
`test:uat`, `seed`, `typecheck`, `lint`, `format`, `auth:capture`.

`npm run seed` (local only, non-destructive) creates demo requests through the API: a draft, requests
ending Approved, Rejected and Under review, and the AI Council's scored requests so the Review areas dashboard
draws. `ai-intake/scripts/demo-reset.sh` is the destructive full reset plus the app's richer demo data.

### Status

AI Initiative request creation is green at every level and form factor:

- API: `tests/api/ai-initiative-completeness.test.ts`, 19 cases.
- UI: `tests/ui/ai-initiative-request-form.test.ts`, 16 cases x web/tablet/mobile, mocked backend.
- E2E: `tests/e2e/ai-initiative-request-creation.test.ts`, 14 journeys x web/tablet/mobile, real backend.

All follow the randomised-data rule above. New tests must randomise inputs the same way.

Cross-cutting access, reason, audit and keyboard checks are green:

- API: `tests/api/reason-required.test.ts` (blank/missing reason or comment refused across reviewer actions, manual
  actions, Add reviewer, priority, role mappings, escalation users and override-submit); `tests/api/us-1.1-home.test.ts`
  also proves another user's request is absent from the list and `404` by address.
- UI: `tests/ui/us-5.2-rbac.test.ts` adds another user's **No access** and role-scoped request/button visibility;
  `tests/ui/history-audit.test.ts` shows History's actor/what/reason/**Portal** and the Admin audit log's
  actor/action/entity/Request ID/reason; `tests/ui/keyboard.test.ts` is the keyboard-only alternative for the menu,
  account menu, request save and reviewer action dialog, x web/tablet/mobile, mocked backend.
- Manual: `test-cases/us-5.2-rbac.test.md` (role visibility), `test-cases/us-3.3-manual-assignment.test.md`
  (required reasons and History/audit display) and `test-cases/nfr-wcag-2.1-aa.test.md` (keyboard alternatives).

US 2.1 dynamic STEP triggering and US 2.2 compliance information (Release 8) are green:

- API: `tests/api/us-2.1-step-triggering.test.ts` (2 cases), `tests/api/us-2.2-compliance-information.test.ts`
  (6 cases: stored STEP answers, report PDF, outstanding/ask/override/refusals, STEP field shapes).
- UI: `tests/ui/us-2.1-step-triggering.test.ts` (3 cases), `tests/ui/us-2.2-compliance-information.test.ts`
  (4 cases), each x web/tablet/mobile, mocked backend.
- E2E: `tests/e2e/us-2.2-compliance-override-journey.test.ts` x web/tablet/mobile, real backend.
- Manual: `test-cases/us-2.1-step-triggering.test.md`, `test-cases/us-2.2-compliance-information.test.md`.

US 3 governance workflow contracts (Release 8) are green:

- API: `tests/api/us-3.1-approval-routing.test.ts` (2 cases: parallel stage 10, waiting stage 20, matched rule keys,
  administrator-readable release), `tests/api/us-3.2-architecture-review.test.ts` (5 cases: queue order/context,
  comment-gated actions, Request Information/reply, Not recommend/Not Applicable, rounds/stages) and
  `tests/api/us-3.3-manual-assignment.test.ts` (2 cases: add/reassign/delegate/escalate with reasons and notices;
  permission and conflict refusals). `tests/api/review-queue-visibility.test.ts` covers area visibility.
- E2E: `tests/e2e/us-3.2-reviewer-action-journey.test.ts` and `tests/e2e/us-3.3-manual-assignment-journey.test.ts`
  x web/tablet/mobile, real backend: reviewer assign/ask/reply/recommend, and administrator add/reassign/delegate/
  escalate with History reasons.
- Manual: `test-cases/us-3.1-approval-routing.test.md`, `test-cases/us-3.2-architecture-review.test.md`,
  `test-cases/us-3.3-manual-assignment.test.md`. AC2 release editing/publishing and AC4 no-rule manual assignment
  are covered there and by backend tests outside this repo.

US 4.1 business value and KPIs (Release 8) are green:

- API: `tests/api/us-4.1-business-value.test.ts` (3 cases: mandatory value driver + one KPI on every request type,
  driver field shapes and multi-driver union, reviewer view + Scope Summary Report with
  two KPIs). `tests/api/request-types-completeness.test.ts` keeps the all-type field and KPI validation checks.
- UI: `tests/ui/us-4.1-business-value.test.ts` (3 cases: every driver shows/hides its fields, KPI add/remove and
  entry fields, missing KPI marks the section Incomplete and blocks Submit) x web/tablet/mobile, mocked backend.
- E2E: `tests/e2e/us-4.1-business-value-journey.test.ts` x web/tablet/mobile, real backend: three value drivers and
  two KPIs submitted, then read in the reviewer's Business Value and KPI Definition sections.
- Manual: `test-cases/us-4.1-business-value.test.md` (C7: one six-option driver multi-select, conditional fields,
  free-text Strategic Alignment, repeatable mandatory KPI group).

US 5.1 identity integration and US 5.2 role-based access control (Release 8) are green:

- API: `tests/api/us-5.1-identity-integration.test.ts` (5 cases: stable identity/environment, admin-readable
  profile/grants, unknown-user refusal without account creation, sign-out, no local password endpoints) and
  `tests/api/us-5.2-rbac.test.ts` (4 cases: multi-role resolution, mapping add/edit/remove with reason and next-call
  effect, validation/stale-version/locked-standard refusals, server-side enforcement for all roles). The RBAC file is
  serial and cleans its `test:rbac:` / `local-e2e-observer@example.com` mappings around each case.
- UI: `tests/ui/us-5.1-identity-integration.test.ts` (2 cases) and `tests/ui/us-5.2-rbac.test.ts` (7 cases:
  requester/reviewer/admin/observer/no-role routes and menus, another user's request No access, role-scoped request
  and step buttons, admin mapping CRUD with reason, locked standard, server field error, phone notice) x
  web/tablet/mobile, mocked backend.
- E2E: `tests/e2e/us-5.1-identity-journey.test.ts` (2 cases) and `tests/e2e/us-5.2-rbac-journey.test.ts` (3 cases:
  role page access, Observer summary-only, administrator grant/revoke with next-load effect) x web/tablet/mobile,
  real backend. The grant/revoke case is local-only, uses `local-e2e-observer`, skips mobile and cleans through the
  API.
- Manual: `test-cases/us-5.1-identity-integration.test.md` and `test-cases/us-5.2-rbac.test.md`, including the
  requirement gaps D-36 (platform SSO, no portal SAML/OIDC client), D-37 (no business unit/job title from DXM),
  D-38 (email/attribute mappings, no Entra groups), D-39 (sign-in failures stay in DXM) and D-40 (Observer keeps
  Requestor).

The visual update and the admin configuration screens are covered where the app has them (the rest is planned
for 4 December and is not logged as missing):

- UI: `tests/ui/visual-update.test.ts` (3 cases: buttons/chips/tabs in capitals, outlined status chip, overdue as a
  chip, links not underlined including hover, EXPORT) x web/tablet/mobile, mocked backend.
- API: `tests/api/admin-config-draft.test.ts` (10 cases: draft setting, SLA check-15 refusal, review area, scoring
  weights, past releases/republish refusals, non-Administrator 403).
- UI: `tests/ui/admin-configuration.test.ts` (12 cases: Releases and Draft screens, four item tabs, setting/SLA/review
  area saves, scoring dialog, Validate/Dry run, Publish/Discard, Requester No access) x web/tablet/mobile, mocked
  backend. Below md the item tables render as a list; `AdminDraftPage.row()` matches a grid row or a list card.
- E2E: `tests/config-e2e/config-upload-request-type.test.ts` (local only, project `config-e2e`): downloads the live
  release, adds a request type, uploads, validates and publishes it, then sees the type on Home and opens its form. It
  deactivates the type again, and runs after every other project (dependencies) or alone with `test:e2e:config`, so a
  publish never overlaps another test.
- Manual: `test-cases/visual-update.test.md`, `test-cases/admin-configuration.test.md`. Request types, sections, STEP
  questions, routing rules and stages are still to come (planned 4 December, scope being finalized).

Epic 6 reporting (US 6.1–6.5, Release 8) is green:

- API: `tests/api/us-6.1-intake-volume.test.ts` (3 cases: figures + unique-unit exactness with a `consistent()` retry,
  filters/validation incl. a 36-month cap, CSV export + audit), `tests/api/us-6.2-approval-aging.test.ts` (3 cases:
  reviewer/stage aging, late-step page order/fields/area filter, export + audit, Administrators only),
  `tests/api/us-6.3-request-inventory.test.ts` (3 cases: figures with the list's own filters, export + summaries,
  Observer summary list) and `tests/api/us-6.4-scope-summary-report.test.ts` (3 cases: access matrix, first version &
  sections, key-edit `ANSWERS_EDITED` vs non-key edit, PDF name/disposition, retry refusals). The inventory spec records
  **Bug #6** as `test.fail`: a no-match filter without a date range answers 500 instead of empty figures. Reporting is
  multi-query, so cases isolate writes with a fresh business unit (`freshBusinessUnit`). The UI specs also carry the
  data-volume cases (one month/slice, twelve months, many reviewers/stages/requests), the tables' server paging and the
  filter-resets-page check, an unknown type/unit as **Other**, `Assigned to`'s first owner +N and blank once approved,
  the Observer's summary export, and the failed-load/failed-export states with retry.
- UI: `tests/ui/us-6.1-intake-volume.test.ts` (11), `us-6.2-approval-aging.test.ts` (10),
  `us-6.3-request-inventory.test.ts` (11), `us-6.4-scope-summary-report.test.ts` (6) and
  `us-6.5-visualisation-standards.test.ts` (4) x web/tablet/mobile, mocked backend, through the `DashboardsPage` object
  (`src/ui/pages/dashboards.page.ts`). Charts are read by their accessible table (line/bar) or legend (pie), never by
  the SVG. The filters drawer (below md) is opened/closed through the page object, which waits for the drawer transition
  and `toBeHidden` so a click never lands on a moving paper.
- E2E: `tests/e2e/us-6.1-intake-volume-journey.test.ts`, `us-6.2-approval-aging-journey.test.ts` (Administrator figures +
  CSV download, Observer refusal), `us-6.3-request-inventory-journey.test.ts` (submit → status filter finds it → CSV) and
  `us-6.4-scope-report-journey.test.ts` (submit → reviewer reads the real PDF; the requester has no tab) x
  web/tablet/mobile, real backend. Dashboard CSVs use CRLF; normalise with `/\r?\n/` before comparing a header.
- Manual: `test-cases/us-6.1-intake-volume.test.md`, `us-6.2-approval-aging.test.md`,
  `us-6.3-request-inventory.test.md`, `us-6.4-scope-summary-report.test.md` and
  `us-6.5-visualisation-standards.test.md`, including gaps D-42 (aging is Administrators only), D-43 (inventory has CSV,
  no PDF), D-44 (report has no Contact Details) and D-45 (one "Data as of" per page). The aging late-step CSV is named
  `open-steps-past-sla-<date>.csv`.

Review area scoring (slice 10a), the REVIEW AREAS dashboard, is covered:

- UI: `tests/ui/us-10-review-areas.test.ts` (15 cases: the four parts and one "Data as of"; decisions with Scorecard/
  Brief; no-decisions and no-sessions; the matrix's screen-reader table; the mix's shares, targets, advice and
  not-in-mix; the backlog's ranking, risk in the table and card links to the opened item, and paging; the area select
  and unknown-area redirect; setting the session date; the one-output model; no-areas and failed-load states; and the
  Administrator/Reviewer/Requestor/Observer access) x web/tablet/mobile, mocked backend, through `mockReviewAreas`
  (`tests/ui/us-10.helpers.ts`) and `AppShellPage.openMenu()` for the below-md drawer.
- API: `tests/api/us-10-review-areas.test.ts` (2 cases: a scored, ready AI Council request fills the decisions, matrix
  points, mix and backlog from live data; Requestor/Observer are refused the dashboard) and `src/api/scoring.ts`
  (shared score-sheet and dashboard helpers). `seedReviewAreas` (`src/seed/review-areas.ts`) is run by `npm run seed`
  and creates a ready, an open, an on-hold and an unscored AI Council request plus the next session date.
- E2E: `tests/e2e/us-10-review-areas-journey.test.ts` (a freshly scored, ready request read in all four parts) x
  web/tablet/mobile, real backend.
- Manual: `test-cases/us-10-review-areas.test.md` (access and tabs, the four parts, decisions, matrix, mix, backlog
  data volume, area select/session date, empty/error). Observers are excluded pending DLR (spec section 9).

"Ready to test on Dev" remaining screens are green:

- UI: `tests/ui/home-reviews.test.ts` (Your reviews counts and links, no-area notice, requester absence, admin Needs
  attention and job/held-email warnings), `tests/ui/review-queue.test.ts` (three views, Overdue only in the address,
  Assign to me), `tests/ui/notifications-bell.test.ts` (unread count/99+, panel, Mark all, See all, Unread only),
  `tests/ui/request-detail-tabs.test.ts` (tabs by role, Summary report only when allowed, information-request thread),
  `tests/ui/session-expired.test.ts` (continued 401 → `Your session has ended` without the menu) and
  `tests/ui/my-requests-reply.test.ts` (reply in place). Sign-out is in `tests/ui/us-5.1-identity-integration.test.ts`
  (server call + platform address; a failed sign-out keeps the user in place). Auto-save is in
  `tests/ui/ai-initiative-request-form.test.ts`.
- API: `tests/api/admin-audit-log-export.test.ts` (CSV name/type/BOM/header, filtered rows, `AUDIT_LOG_EXPORTED`,
  Observer 403).
- E2E: `tests/e2e/us-3.3-set-priority-journey.test.ts` (administrator sets High with a reason; header + History).
- Manual: `us-1.1`, `us-1.4`, `us-3.2`, `us-3.3`, `us-5.1`, `us-5.2`, `us-6.2` and `ai-initiative-request-creation`
  suites updated. Below md the request-detail Actions drawer hides the page from the accessibility tree; close it with
  `RequestDetailPage.closeActions()` before reading tabs.
