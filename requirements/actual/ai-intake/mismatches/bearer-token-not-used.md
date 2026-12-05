# Sign-in uses the platform session cookie, not a bearer token

Feature: [Access and identity › Sign in and first visit](../features/access-and-identity/sign-in.md)

## Difference

The slice-1 spec says the backend validates a token passed by the auth middleware; the code signs a person in only from
the gateway's session cookie and `/me`, and ignores bearer tokens.

- **Code:** The gateway's session cookie, and nothing else, names the person; a bearer token is refused and never reaches `/me`.
- **Spec:** "the backend validates the token passed by the auth middleware."

## Impact

Medium. Someone following the old spec expects an Authorization token and may misconfigure or misdiagnose sign-in; the portal ignores bearer tokens.

## Solution

Correct the spec to the session cookie and platform `/me`, or implement token validation (a design change).

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Only the gateway session cookie names the person | `backend/src/main/java/com/dlr/intake/identity/internal/PlatformSessionFilter.java:18-23` | 2026-11-18 |
| Test | A bearer token gets 401 | `backend/src/test/java/com/dlr/intake/identity/SessionSignInIT.java:103-110` | 2026-11-18 |
| Spec | The backend validates an auth-middleware token | `docs/specs/slice-1-sign-in-shell.md:14` | 2026-11-04 |
