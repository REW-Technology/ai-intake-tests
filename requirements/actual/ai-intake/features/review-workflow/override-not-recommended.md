# Override a Not recommended

[Features](../../README.md) › [Review workflow](../README.md) › Override a Not recommended

An Administrator overturns a blocking Not recommend on a review step with a reason the requester sees. The step becomes Overridden; when no Not Recommended step is left in the round, every On Hold step returns to the status it had and its clock runs again, and the request may become Approved.

## Behaviors

- An Administrator sees "Override Not recommended" on a blocking step that is Not Recommended in the current round.
- Override requires a reason of at most 2,000 characters.
- The requester sees the override and its reason.
- Override makes the step Overridden.
- When no Not Recommended step is left in the round, every On Hold step returns to the status it had and its clock runs again.
- When every blocking step is cleared after the override, the request becomes Approved automatically.
- When other blocking steps are still uncleared after the override, the request returns to its active stage's status.
- An advisory Not Recommended step has nothing to override, and no Override is offered for it.
- Override is refused for a step that is not Not Recommended, or for a step that is not in the current round.
- Override is refused on an Approved or Withdrawn request.
- Only an Administrator may override; a Reviewer who can see the step, and the requester, are refused.
- An Administrator who submitted the request cannot override its steps.
- An override at a stale step version is refused with "This request changed. Reload to see the latest", and the dialog offers "Reload".
- The override dialog says "The requester sees this override and its reason. Reviews on hold resume."
- A successful override says "Saved".
- The request's history records "Not recommend overridden".
