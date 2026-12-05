# UI tests (mocked backend)

```ts
import { test, expect } from '@/fixtures/ui.fixture';

test.use({ persona: 'reviewerTech' });

test('[test] ...', async ({ app, mocks, userMenu }) => {
  await mocks.json('GET', '/api/notifications', []);
  await app.open();
});
```

- The backend is always mocked. Unmocked `/api/**` calls fail with `UNMOCKED_API_ROUTE`.
- `GET /api/me` is mocked from `persona` automatically.
- Run one form factor with `--project ui-web`, `ui-tablet` or `ui-mobile`.
- Local only: the app is at `http://127.0.0.1:5173`.

## AI Initiative form suite

`tests/ui/ai-initiative-request-form.test.ts` proves the field, section, conditional-set and review-gating
behaviour against the mock backend. The captured release-8 form and evaluation builders are in
`src/mocks/forms.ts`; `tests/ui/ai-initiative.helpers.ts` serves the form, draft lifecycle and submit answers.

- Evaluation answers are the server's decision (D4): tests return the `sections`, `stepSets`, `outstanding`
  and `fieldErrors` they want, then assert how the UI renders them. Server rules are in
  `tests/api/ai-initiative-completeness.test.ts`.
- `RequestFormPage.stepperText()`, `stepperTexts()` and `openItem()` handle both the vertical stepper and
  the compact jump menu, so the same tests run on web, tablet and mobile.
- The UI fixture disables CSS transitions: the compact jump menu re-renders while it is open, and an
  animated item can detach between Playwright's stability checks.
- Bug #3 (Unknown cost marks Funding Information Incomplete) and Bug #5 (required KPI group missing its mark)
  are fixed (issues #3 and #5 closed), so their cases are now normal regression guards, not `test.fail`.
