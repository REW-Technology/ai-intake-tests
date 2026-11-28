# End-to-end tests

Real app and real backend. User journeys only.

```ts
import { asPersona } from '@/auth';
import { test, expect } from '@/fixtures/e2e.fixture';

// Deployed environments (no switcher on UAT): one persona per browser context.
test.use(asPersona('reviewerTech'));

test('[test] ...', async ({ app, userMenu, openAs }) => {
  await app.open();
  const requester = await openAs('requester1'); // second signed-in user
});
```

- Local: the browser starts as `requester1`; switch through the real user menu
  (`userMenu.switchTo('Local Reviewer')`) or use `openAs`.
- Dev/UAT: capture sessions first with
  `npm run auth:capture -- --env=uat --persona=<persona>`; then `test.use(asPersona(...))`.
- No mocks: every request reaches the backend.
