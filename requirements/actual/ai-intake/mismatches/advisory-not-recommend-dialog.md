# Advisory "Not recommend" shows the rejection message

Feature: [Review workflow › Reviewer step actions](../features/review-workflow/review-actions.md)

## Difference

The "Not recommend" dialog says the request becomes "Rejected" at once and other open reviews go "On Hold"; a
"Not recommend" on an advisory step rejects nothing and holds nothing.

- **Code:** "Not recommend" is offered on any "Under Review" step, advisory included; only a rejecting (blocking) "Not Recommended" step holds others and rejects.
- **UI text:** "The request becomes Rejected at once. Other open reviews go on hold."

## Impact

Medium. A Reviewer acting on an advisory step is told the request will be rejected and other reviews held, so they may believe a rejection happened when only advice was recorded.

## Solution

Show a different effect text for an advisory "Not recommend", or do not offer "Not recommend" on advisory steps.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | "Not recommend" offered on any "Under Review" step, advisory included | `backend/src/main/java/com/dlr/intake/workflow/internal/AvailableActions.java:112-123` | 2026-11-15 |
| Code | Only a rejecting "Not recommend" holds others and rejects | `backend/src/main/java/com/dlr/intake/workflow/internal/WorkflowService.java:194-200` | 2026-11-19 |
| Code | Rejection requires blocking and "Not Recommended" | `backend/src/main/java/com/dlr/intake/intake/ReviewState.java:38-41` | 2026-11-15 |
| UI text | "The request becomes Rejected at once. Other open reviews go on hold." | `frontend/src/i18n/en/review.json:56` | 2026-11-10 |
