# All requests CSV adds a "Waiting on" column

Feature: [Browse and search › All requests](../features/browse-and-search/all-requests.md)

## Difference

The CSV has ten columns including a separate "Waiting on", while the on-screen list has nine columns and shows the open
areas inside the Status cell; a comment says the CSV has "the list's columns".

- **Code:** The CSV header includes "Waiting on" between Status and Priority and formats the business unit as name (code); the on-screen list has nine columns and renders the open areas inside the Status cell.
- **Comment:** the CSV has "the list's columns".

## Impact

Low. A QA engineer or integration reading the comment expects the export to mirror the table and may treat the extra column as a defect; the slice-6b2 spec actually requires the extra column, so the code is right.

## Solution

Change the comment to say the CSV adds "Waiting on" and formats the business unit as name (code); no code change.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | CSV header has ten columns including "Waiting on" | `backend/src/main/java/com/dlr/intake/intake/internal/AllRequestsCsv.java:22-23` | 2026-11-19 |
| Code | The list has nine columns, no "Waiting on" | `frontend/src/pages/AllRequestsPage/AllRequestsList.tsx:36-74` | 2026-11-19 |
| Comment | "the list's columns" | `backend/src/main/java/com/dlr/intake/intake/internal/AllRequestsCsv.java:17-18` | 2026-11-19 |
| Spec | The CSV columns include "Waiting on" | `docs/specs/slice-6b2-admin-lists-override.md:130` | 2026-11-19 |
