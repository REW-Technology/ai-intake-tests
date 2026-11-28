# Saved sign-ins

This folder holds Playwright storage states for deployed environments (Dev/UAT). They are **gitignored**:
a storage state carries a live session.

One file per environment and persona:

```
.auth/
  dev/
    requester1.json
    reviewerTech.json
  uat/
    requester1.json
```

Capture a file once with an interactive SSO sign-in:

```bash
npm run auth:capture -- --env=dev --persona=requester1
npm run auth:capture -- --env=uat --persona=reviewerTech
```

Why per persona: UAT has no account switcher. A test that runs as a reviewer opens a browser context with
that persona's storage state; it cannot switch users inside the app. Local runs do not need any file — the
backend's fake users are chosen by the `X-Local-User` header.

Sessions expire. If tests start landing on the sign-in page, capture the file again. The framework warns
when a file is older than 12 hours.
