# Reassign works on an open step of the current round only

Feature: [Review workflow › Manual assignment](../features/review-workflow/manual-assignment.md)

## Difference

The requirements let an Administrator change the assigned owner of any request at any workflow stage; the code
reassigns only an open step of the request's current round and refuses a closed step, an earlier round or a closed
request.

- **Code:** Reassign goes through the open-step rule and refuses a step of an earlier round or of a final request; only an open step can be reassigned.
- **Requirements:** "Administrators can change the assigned owner of any request at any workflow stage."

## Impact

Medium. An Administrator cannot reassign a step on an Approved or Withdrawn request, or one from an earlier round, as the criterion promises.

## Solution

Narrow the acceptance criterion to open steps of the current round, or extend the code.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Reassign uses the open-step rule | `backend/src/main/java/com/dlr/intake/workflow/internal/WorkflowService.java:300-317` | 2026-11-19 |
| Code | A step of an earlier round or a final request is refused | `backend/src/main/java/com/dlr/intake/workflow/internal/WorkflowService.java:708-718` | 2026-11-19 |
| Code | Reassign is allowed only for an open step | `backend/src/main/java/com/dlr/intake/workflow/internal/ReviewStepRules.java:77-86` | 2026-11-12 |
| Requirements | "change the assigned owner of any request at any workflow stage." | `docs/requirements/mvp-requirements-2026-11-03.txt:413-414` | 2026-11-05 |
