# AI Intake Portal — tests

Playwright test automation for the AI Intake Portal. Three levels: backend API, frontend with a mocked
backend, and real end-to-end journeys. Architecture and conventions: [`docs/test-architecture.md`](docs/test-architecture.md).

## Quick start

```bash
npm install
npx playwright install chromium
```

Run the app locally (frontend `http://127.0.0.1:5173`, backend `http://127.0.0.1:8080`), then:

```bash
npm run test:api                 # backend only, no browser
npm run test:ui                  # mocked backend, web + tablet + mobile
npm run test:e2e                 # real app + backend
npm run test:e2e:config          # upload → publish a release → Home (local only, run alone)
npm run test:ui:mobile           # one form factor

npm run seed                     # push demo requests into the running local app
npm run seed -- --extra=5        # more requests left Under review
```

`npm run seed` is non-destructive: it imports the sample business units when none exist, then creates a
draft and requests that end Approved, Rejected and Under review. Each run adds items titled with
`[test] Seed …`. For a full wipe and the app's richer demo data, use `ai-intake/scripts/demo-reset.sh`
instead (it stops the backend and empties the local database).

Other environments:

```bash
npm run test:dev
npm run test:uat
```

`ENV` selects `local` (default), `dev`, `uat` or `prod`; settings live in `envs/.env.<env>` (see
`envs/.env.example`).

### Resource caching

UI and e2e runs reuse static resources (stylesheets, scripts, images, fonts, manifests) instead of
downloading them for every test. This is on by default; disable it with:

```bash
CACHE_ENABLED=false npm run test:e2e
```

Entries live in `.playwright-cache/` and are shared by the workers of a run. The directory is cleared at the
start of each cached run, so an edited local app or a redeployed environment is never served stale. Only
non-static resource types are left untouched, so mocked API calls and real backend calls are unaffected.

## Users

Local uses the backend's fake users and the app's user switcher. UAT is `https://ai-intake-portal-dev.easydeploy.digitalrealty.com/`. Dev/UAT have no switcher, so to switch between users manually open a separate window with its own browser context (for example a private/incognito window) per user. The test users' password lives in `.env` (`TEST_USER_PASSWORD`).

Each persona is a saved SSO session captured once:

```bash
npm run auth:capture -- --env=uat --persona=reviewerTech
```

Sessions are stored in `.auth/<env>/<persona>.json` and are gitignored. In a test:
`test.use(asPersona('reviewerTech'))`.

## Quality

```bash
npm run typecheck
npm run lint
npm run format
```

Current coverage starts with US 1.1 AC1: manual cases in `test-cases/` and their e2e automation in
`tests/e2e/us-1.1-access-intake-portal.test.ts`.
