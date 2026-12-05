# The local user switcher has six users, not five

Feature: [Access and identity › User menu and profile](../features/access-and-identity/user-menu.md)

## Difference

A test title says "the five local users"; the switcher list and the test's own expectation contain six.

- **Code:** The local profile lists six fake users, and the test expects six names.
- **Test title:** "lists the five local users…".

## Impact

Low. A misleading test name only; no user-visible effect.

## Solution

Correct the test title to six.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Six fake users | `frontend/src/features/auth/localUsers.ts:5-12` | 2026-11-04 |
| Test | Expects six users | `frontend/src/features/auth/components/__tests__/UserMenu.test.tsx:54-61` | 2026-12-02 |
| Test title | "the five local users" | `frontend/src/features/auth/components/__tests__/UserMenu.test.tsx:46` | 2026-11-17 |
