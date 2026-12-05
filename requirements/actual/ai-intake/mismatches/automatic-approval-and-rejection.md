# A reviewer's Not recommend rejects the request automatically

Feature: [Review workflow › Request and review statuses](../features/review-workflow/request-statuses.md)

## Difference

The requirements say a final approver decides manually and there is no auto-reject; the code rejects a request as soon
as a blocking step is Not Recommended and approves it as soon as every blocking step is cleared.

- **Code:** A blocking Not Recommended step makes the request Rejected and puts the other open steps On Hold; when no uncleared blocking step remains, the request becomes Approved. No final approval step exists.
- **Requirements:** All reviews are Recommended or Not recommended, then the final approver decides manually, and there is "No auto-reject."

## Impact

High. A single reviewer's Not recommend closes the request and notifies the requester; anyone following the requirements expects a separate manual final decision and does not expect an immediate rejection.

## Solution

Update the requirements text to the implemented model: a blocking Not recommend rejects at once, every blocking step cleared approves automatically, and an Administrator can override. If a manual final approver is still required, change the code instead.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Blocking Not Recommended → Rejected; every blocking step cleared → Approved | `backend/src/main/java/com/dlr/intake/intake/internal/RequestStatusDeriver.java:52-74` | 2026-11-12 |
| Code | A rejecting Not recommend holds the other open steps | `backend/src/main/java/com/dlr/intake/workflow/internal/WorkflowService.java:194-200` | 2026-11-19 |
| Requirements | "and decides manually. No auto-reject." | `docs/requirements/mvp-requirements-2026-11-03.txt:342-347` | 2026-11-05 |
