# Set priority

[Features](../../README.md) › [Review workflow](../README.md) › Set priority

An Administrator sets a request's priority to High, Medium or Low with a reason. The priority sets the request's place in the review queues, the source becomes the Administrator, and the reason is recorded in the request's history without being shown to the requester.

## Behaviors

- An Administrator sees "Set priority" on a request that is not Approved or Withdrawn.
- "Set priority" offers "High", "Medium" and "Low", and does not offer the request's current priority.
- Set priority requires a reason of at most 2,000 characters.
- The reason is recorded in the request's history and is not shown to the requester.
- The chosen priority is set on the request with the source Administrator.
- Setting the priority the request already has is refused with "The request already has this priority."
- A Rejected request takes a new priority.
- An Approved or Withdrawn request is refused a new priority.
- Set priority sends no notification.
- A later escalation still makes the request High.
- An Administrator who submitted the request cannot set its priority.
- Set priority at a stale request version is refused with "This request changed. Reload to see the latest", and the dialog offers "Reload".
- A successful set priority says "Priority set".
- The review queues sort by priority, High first.
