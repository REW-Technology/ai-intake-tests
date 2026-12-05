# Service unavailable "Try again" retries in place on a profile failure

Feature: [Platform shell › System pages](../features/platform-shell/system-pages.md)

## Difference

The behavior doc says "Try again" reloads when `/api/me` fails; on a profile failure it repeats the profile request
without reloading, and only a page that cannot load or render reloads.

- **Code:** The profile-error page's "Try again" repeats the profile call; the page-error page's "Try again" reloads the page.
- **Developer docs:** "Service unavailable … when `/api/me` fails, and when a page cannot load or render … 'Try again' reloads."
- **Spec:** already separates the two — the page error reloads the page, the profile error repeats the call.

## Impact

Low. On the profile-error page the network shows a repeated `/api/me` call with no reload; a QA or test expecting a reload is misled.

## Solution

Update the doc to separate the two: the profile-error "Try again" repeats the profile call; the page-error "Try again" reloads.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | A profile failure refetches the profile | `frontend/src/app/AppLayout.tsx:52` | 2026-11-04 |
| Code | A page failure reloads the page | `frontend/src/pages/RouteErrorPage/RouteErrorPage.tsx:19` | 2026-11-04 |
| Developer docs | "Try again" reloads for both | `docs/app-behavior.md:469` | 2026-11-04 |
| Spec | Profile failure repeats the call; page error reloads | `docs/specs/slice-1-sign-in-shell.md:42-43` | 2026-11-04 |
