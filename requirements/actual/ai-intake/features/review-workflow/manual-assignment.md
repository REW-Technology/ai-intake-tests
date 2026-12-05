# Manual assignment

[Features](../../README.md) › [Review workflow](../README.md) › Manual assignment

The actions an Administrator takes on reviews beyond the routing rules: add one or more reviews, reassign or delegate a step to another Reviewer of its area, and escalate a late blocking step. Each action needs a reason, is recorded in the request's history, and is grouped under the step's "Manage" menu or the request's action panel.

## Behaviors

- An Administrator sees "Add reviewer" or "Assign reviewers" on an open request that is not Rejected.
- On a Submitted request whose round has no blocking step, the action is "Assign reviewers" and says "No routing rule gave this request a blocking review. Add at least one blocking review to start it."
- On every other open, not Rejected request, the action is "Add reviewer".
- "Add reviewer" adds one or more reviews, each with a "Review area", a "Stage", "Blocking or advisory" and an "SLA", and one reason of at most 2,000 characters.
- The "Review area" choices are the release's active review areas.
- An area with an open step in the round is shown "Already reviewing" and cannot be chosen.
- The "Stage" choices are the plan's current stage and every later stage.
- The "SLA" choices are the release's SLA policies.
- A new row's "SLA" starts at the area's default from the first routing rule that requires the area, or stays empty when no rule names one.
- A review is refused when its area is not in the request's release ("This review area isn't in the request's form version").
- A review is refused when its area is inactive ("This review area is inactive").
- A review is refused when its area is in the list twice ("This area is already in the list").
- A review is refused when its stage is before the current stage ("Pick this stage or a later one").
- A review is refused when its SLA is not in the release ("Pick an SLA").
- Adding a review to an area with an open step in the round is refused with "One of these areas is already reviewing. Reload to see the latest."
- A review added to a stage that has started goes to its area's queue at once.
- A review added to a later stage waits for that stage to start.
- An added step shows "Added by an administrator".
- An area whose step has closed may be added again.
- A relaunch carries one manual step per area into the new round, and a rule step for the same area wins over the copy.
- An Administrator sees "Reassign", "Delegate" and "Escalate" under the step's "Manage" menu when the step allows them.
- "Reassign" gives an open step of the current round to a Reviewer of its area, with a reason of at most 2,000 characters.
- A Reassign of a Received step makes it Under Review.
- A Reassign of a Waiting step keeps it Waiting, and it starts Under Review when its stage starts.
- A Reassign of an On Hold step keeps it On Hold.
- "Delegate" gives a step somebody has to another Reviewer of its area, with a reason of at most 2,000 characters.
- A Delegate tells both the person who had the step and the person who takes it.
- A delegated step shows "Delegated by <name>".
- A step nobody has cannot be delegated.
- A Reassign after a Delegate forgets the delegation.
- The person choices are the area's Reviewers who have signed in, except the requester and the current assignee, sorted by name.
- A person who is not a Reviewer of the area, the requester, or the current assignee is refused with "This person can't take the review now. Pick someone else."
- When nobody else reviews the area yet, the person field says "No one else reviews <area> yet. Reviewers appear here after they sign in."
- "Escalate" is offered on a started blocking step that is Received or Under Review and not escalated yet.
- An escalation makes the request's priority High, or records the area's escalation when the request is High already.
- An escalated step is escalated once and cannot be escalated again.
- "Escalate" is refused on a Rejected request with "The request is Rejected. Override the Not recommend, or wait for the requester to resubmit."
- "Escalate" is not offered or is refused on a step that is not blocking, not Received or Under Review, or escalated already.
- Every manual action needs its reason.
- A manual action's reason is recorded in the request's history and is not shown to the requester.
- A manual action at a stale version is refused with "This request changed. Reload to see the latest", and the dialog offers "Reload".
- A successful Add reviewer or Assign reviewers says "Reviews added".
- A successful Reassign says "Review reassigned".
- A successful Delegate says "Review delegated".
- A successful Escalate says "Request escalated".
- An Administrator who submitted the request cannot add, reassign, delegate or escalate reviews on it.
- Manual actions are grouped under a "Manage" menu named "Manage the <area> review".
