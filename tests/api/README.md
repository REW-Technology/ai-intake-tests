# API tests

Real backend, no browser.

```ts
import { test, expect } from '@/fixtures/api.fixture';
import { asPersona } from '@/auth';

test.use({ persona: 'reviewerTech' }); // or use `as('admin')` inside the test for a second user

test('[test] ...', async ({ api, anonymous }) => {
  const me = await api.get('/api/me');
});
```

- `api` is signed in as the test's `persona`.
- `as(persona)` returns a client for another persona.
- `anonymous()` returns a client with no user, for 401/403 checks. Locally the backend falls back to the
  default requester, so use it for deployed environments; locally an unknown `X-Local-User` gives
  `400 LOCAL_USER_UNKNOWN`.
- Writes get the CSRF token automatically.
