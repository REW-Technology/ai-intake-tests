# Requestor comes from a mapping, not from every sign-in

Feature: [Access and identity › Roles resolved from mappings](../features/access-and-identity/roles-and-access.md)

## Difference

The behavior doc says every signed-in user is a Requestor and Observers stay Requestors; the code grants Requestor only
when the requestor setting is off, or from a Requestor mapping or a listed email domain when it is on.

- **Code:** Requestor is added to everyone only while the requestor-from-mapping setting is off. With the setting on (the Prod setting), a Requestor mapping or a listed email domain adds Requestor; a Reviewer or Observer mapping does not.
- **Developer docs:** "Every signed-in user is a Requestor (P1)" and "Observers are still Requestors through P1."
- **Developer docs (DXM):** "every signed-in user is a Requestor (P1)."

## Impact

Medium. In Prod, an Observer or Reviewer without the Requestor mapping or an allowed email domain cannot start a request and does not see My requests, contrary to the docs; QA and operators reading the docs misjudge who can submit.

## Solution

Correct the two docs to the conditional rule, or always add Requestor in code (which contradicts the requestor setting).

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Requestor added to everyone only when the setting is off | `backend/src/main/java/com/dlr/intake/identity/internal/RoleResolver.java:98-100` | 2026-11-19 |
| Code | A Requestor mapping counts only when the setting is on | `backend/src/main/java/com/dlr/intake/identity/internal/RoleResolver.java:107-108` | 2026-11-20 |
| Developer docs | Every signed-in user is a Requestor; Observers are Requestors | `docs/app-behavior.md:52` and `docs/app-behavior.md:55` | 2026-11-04 |
| Developer docs | Every signed-in user is a Requestor | `docs/dxm-attributes.md:37` | 2026-11-16 |
