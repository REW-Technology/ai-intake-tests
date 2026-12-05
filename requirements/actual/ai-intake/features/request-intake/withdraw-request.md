# Withdraw a request

[Features](../../README.md) › [Request intake](../README.md) › Withdraw a request

How the requester closes a submitted request that has not reached a final status. "Withdraw" asks for confirmation and an optional reason, cancels the reviews that are still open or on hold, and sets the request to Withdrawn.

## Behaviors

- "Withdraw" is offered on the requester's request while the request is not Approved or Withdrawn.
- "Withdraw" opens "Withdraw this request?" with "Open and on-hold reviews are cancelled. This cannot be undone." and an optional "Reason (optional)" of at most 2,000 characters.
- "Withdraw request" sets the request to Withdrawn, cancels every open and held step of its current round, and shows "Request withdrawn".
- Withdrawing closes the open questions on the cancelled steps.
- An Approved or Withdrawn request is refused with "This request is closed."
- A draft is not withdrawn: the withdraw path answers Not found for a draft.
- Only the requester withdraws a request; anyone else gets Not found.
- A given reason is recorded in the request's history.
