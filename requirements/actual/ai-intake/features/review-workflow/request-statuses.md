# Request and review statuses

[Features](../../README.md) › [Review workflow](../README.md) › Request and review statuses

The status a request shows and the status each review step shows, and how the request's status follows its current round. The request is Draft, Submitted, Under Review, Architecture Review, Information Requested, Approved, Rejected or Withdrawn; each review step is Waiting, Received, Under Review, Additional Info Needed, Recommended, Not Recommended, Not Applicable, On Hold, Overridden or Cancelled. Pending Approval is not used in Phase I.

## Behaviors

- A request's status is one of Draft, Submitted, Under Review, Architecture Review, Information Requested, Approved, Rejected or Withdrawn.
- A request's status chip shows "Draft", "Submitted", "Under Review", "Architecture Review", "Information Requested", "Approved", "Rejected" or "Withdrawn".
- Pending Approval is never given to a request in Phase I.
- Approved and Withdrawn are final, and nothing moves a request on from them.
- A request becomes Withdrawn when its requester withdraws it.
- A blocking Not Recommended step in the current round makes the request Rejected.
- An advisory Not Recommended step leaves the request unrejected.
- An open question whose step is Additional Info Needed, while a blocking step is uncleared, makes the request Information Requested.
- A request that is not submitted is Draft.
- A submitted request with no blocking step, because none was planned or only advisory ones were, is Submitted.
- A request whose every blocking step is cleared is Approved.
- Otherwise the request shows its active stage's status.
- The active stage is the lowest stage with an uncleared blocking step.
- Configurable: the "Reviews" stage gives Under Review, and Architecture Review while Enterprise Architecture is the only uncleared blocking area in that stage.
- Configurable: the "AI Council" stage gives Under Review.
- A review step's status is one of Waiting, Received, Under Review, Additional Info Needed, Recommended, Not Recommended, Not Applicable, On Hold, Overridden or Cancelled.
- A review step's status chip shows "Waiting", "Received", "Under Review", "Additional Info Needed", "Recommended", "Not Recommended", "Not Applicable", "On Hold", "Overridden" or "Cancelled".
- Waiting, Received, Under Review, Additional Info Needed and On Hold are open step statuses.
- Recommended, Not Recommended, Not Applicable, Overridden and Cancelled are closed step statuses.
- Recommended, Not Applicable and Overridden clear a blocking step.
- Not Recommended and Cancelled are closed but do not clear a blocking step.
- On Hold remembers the status the step had, and the step returns to that status when the hold ends.
- A step's clock runs only while it is Received or Under Review.
- A step's clock stops while it is Additional Info Needed or On Hold.
- A step is overdue while it is open, not Waiting, and past an unmet target, or past a first response not yet given.
- Once a request is Approved, its still-open steps, which can only be advisory ones, are Cancelled.
- A request that waits on areas names those areas under Under Review and Architecture Review.
- An Approved or Withdrawn request offers no review actions on its steps.
- A Rejected request takes no new reviews and no escalation until a Not recommend is overridden or the requester relaunches it.
- A withdrawal cancels every open and held step of the current round.
- A relaunch cancels every held step of the old round and plans a new round in which every review area reviews again.
