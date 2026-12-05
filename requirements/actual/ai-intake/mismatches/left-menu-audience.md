# Reviewer and Observer left-menu audiences differ from the spec

Feature: [Platform shell › App shell and navigation](../features/platform-shell/app-shell-navigation.md)

## Difference

Spec 3's left-menu table lists audiences the running menu does not use: My requests for "everyone", and a Dashboards
item with a REVIEW AREAS tab for a Reviewer.

- **Code:** My requests is for Requestors. A Reviewer with a scoring area gets a review areas menu item named after the area (or "Review areas"), and `/dashboards` leads there; there is no Dashboards item for a Reviewer. Dashboards itself is for Administrators and Observers.
- **Spec:** My requests `/my-requests`: everyone. Dashboards `/dashboards`: a Reviewer of an area with a scoring model, who sees the REVIEW AREAS tab only.

## Impact

Medium. QA and developers reading Spec 3 expect My requests for every persona and a Dashboards item with a REVIEW AREAS tab for Reviewers; Prod personas without Requestor and Dev Reviewers see a different menu.

## Solution

Update the table: My requests for Requestors; Dashboards for Administrators and Observers; Reviewers with a scoring area get the review areas item and `/dashboards` leads there.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | My requests for Requestors; review areas item for Administrators and Reviewers | `frontend/src/app/navigation.ts:21,59-62,70-77` | 2026-12-01 |
| Code | A Reviewer's `/dashboards` leads to `/review-areas` | `frontend/src/pages/DashboardsPage/DashboardsPage.tsx:272-278` | 2026-12-01 |
| Test | A Reviewer without Requestor has no My requests | `frontend/src/app/__tests__/NoPortalAccess.test.tsx:63-68` |  |
| E2E | Local Reviewer menu shows the area, not Dashboards | `frontend/e2e/shell.spec.ts:30-36` |  |
| Spec | My requests: everyone; Reviewer sees the REVIEW AREAS tab on Dashboards | `docs/app-behavior.md:64` and `docs/app-behavior.md:67` | 2026-11-27 |
