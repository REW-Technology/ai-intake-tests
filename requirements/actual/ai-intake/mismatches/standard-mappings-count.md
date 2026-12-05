# The portal creates 17 standard mappings, the setup guide says 16

Feature: [Access and identity › Roles resolved from mappings](../features/access-and-identity/roles-and-access.md)

## Difference

The DXM setup guide says the portal creates 16 standard mappings with no Requestor mapping; the code creates 17,
including `aiintake:requester:all`.

- **Code:** The fixed set includes the Requestor mapping beside the Administrator and enterprise Observer mappings; the standard set is one Reviewer mapping per active review area plus the three fixed ones.
- **Developer docs (DXM):** "The portal creates the 16 standard mappings (one per review area, the administrator and the enterprise observer)…"

## Impact

Medium. With the requestor setting on (Prod), people without a Requestor mapping or a listed email domain get no Requestor role and see No access; setting up DXM from this guide misses the mapping.

## Solution

Correct the guide to 17 and list `aiintake:requester:all`, or remove the standard Requestor mapping if the decision changed.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Fixed set includes `aiintake:requester:all` | `backend/src/main/java/com/dlr/intake/identity/internal/StandardMappings.java:64-72` | 2026-11-20 |
| Code | 17 standard mappings with the seeded areas | `backend/src/main/java/com/dlr/intake/identity/internal/StandardRoleMappings.java:30-35` | 2026-11-18 |
| Developer docs | 16 standard mappings, no Requestor | `docs/dxm-attributes.md:41` | 2026-11-16 |
