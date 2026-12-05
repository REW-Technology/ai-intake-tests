# Profile and roles refresh within a minute, not 15 minutes

Feature: [Access and identity › Session, expiry and reload](../features/access-and-identity/session-lifecycle.md)

## Difference

A spec says the `/me` answer is cached for 15 minutes and a DXM attribute change shows within 15 minutes; the code asks
the platform about a session every 60 seconds and resolves roles from that answer.

- **Code:** A session's answer is kept for 60 seconds; a second call within the minute does not ask `/me`, a call after about a minute does.
- **Spec:** the profile is cached 15 minutes; an attribute change applies within 15 minutes.

## Impact

Medium. Testers and operators wait up to 15 minutes for a change that appears in about a minute, and misjudge gateway load.

## Solution

Correct the spec to 60 seconds for the `/me` answer and 15 minutes for the stored profile row.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | A session's answer is kept 60 seconds | `backend/src/main/java/com/dlr/intake/identity/internal/PlatformSessions.java:27` | 2026-11-18 |
| Test | `/me` is asked once a minute | `backend/src/test/java/com/dlr/intake/identity/SessionCacheIT.java:72-93` | 2026-11-18 |
| Spec | `/me` cached 15 minutes; attribute change within 15 minutes | `docs/specs/slice-1-sign-in-shell.md:14` and `docs/specs/slice-1-sign-in-shell.md:103` | 2026-11-04 |
