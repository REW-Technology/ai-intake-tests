# Five reviewer decisions, not four

Feature: [Review workflow › Reviewer step actions](../features/review-workflow/review-actions.md)

## Difference

The requirements list four reviewer actions "Approve, Reject, Request Information, Add Recommendation"; the code offers
five decisions: Recommend, Not recommend, Request Information, Add Recommendation and Not Applicable.

- **Code:** The step actions are Recommend, Not recommend, Request Information, Add Recommendation and Not Applicable.
- **Requirements:** "four actions: Approve, Reject, Request Information, or Add Recommendation."

## Impact

Medium. Tests written from the acceptance criterion use non-existent Approve/Reject labels and omit Not Applicable, while the UI uses different labels.

## Solution

Update the acceptance criterion to the five decisions and their exact labels.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Recommend, Not recommend, Request Information, Add Recommendation, Not Applicable | `backend/src/main/java/com/dlr/intake/workflow/internal/ActionType.java:7-13` | 2026-11-10 |
| Role rules | The five actions map to their step outcomes | `backend/src/main/java/com/dlr/intake/workflow/internal/ReviewStepRules.java:35-45` | 2026-11-12 |
| Requirements | "four actions: Approve, Reject, Request Information, or Add Recommendation." | `docs/requirements/mvp-requirements-2026-11-03.txt:394-396` | 2026-11-05 |
