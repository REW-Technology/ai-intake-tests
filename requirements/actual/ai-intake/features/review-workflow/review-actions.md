# Reviewer step actions

[Features](../../README.md) › [Review workflow](../README.md) › Reviewer step actions

The five decisions a Reviewer records on a review step: Recommend, Not recommend, Request Information, Add Recommendation and Not Applicable. Each records a comment, names the area it is recorded for and moves the step by the step's state; a blocking Not recommend rejects the request, and an advisory Not recommend is advice only.

## Behaviors

- A Reviewer of the step's review area who is its assignee is offered the step's reviewer actions.
- A Reviewer who is not the step's assignee is refused the step's reviewer actions.
- An Administrator acts on any open step without becoming its assignee.
- The requester is refused every reviewer action on their own request, Administrator or not.
- "Recommend", "Not recommend", "Request Information", "Add Recommendation" and "Not Applicable" are offered for a step that is Under Review.
- An Administrator is also offered the five actions on a Received step with no assignee.
- While the step is Additional Info Needed, the only reviewer action offered is "Add Recommendation".
- A decided step — Recommended, Not Recommended, Not Applicable, Overridden or Cancelled — takes no reviewer decision.
- A step from an earlier round takes no reviewer action.
- Each action requires a comment of at most 4,000 characters: "Comment" for Recommend and Not Applicable, "Reason" for Not recommend, "Question for the requester" for Request Information and "Recommendation" for Add Recommendation.
- "Recorded for area" starts at the step's own area and offers the areas of the current round's steps.
- An action recorded for an area with no step in the current round is refused with "That area has no review on this request. Pick another."
- An action recorded for another area only labels the action.
- An action recorded for another area does not decide that area's review.
- "Recommend" makes the step Recommended and the review counts as cleared.
- The comment of a Recommend stays internal and is not shown to the requester.
- "Not Applicable" makes the step Not Applicable and the review counts as cleared.
- The comment of a Not Applicable stays internal and is not shown to the requester.
- A blocking "Not recommend" makes the step Not Recommended and the request Rejected at once.
- A blocking "Not recommend" puts every other open, not held step of the round On Hold, each remembering the status it had.
- The reason of a Not recommend is shown to the requester.
- An advisory "Not recommend" makes the step Not Recommended but rejects nothing and holds no other step.
- "Request Information" makes the step Additional Info Needed, pauses the review, and shows the question to the requester.
- "Add Recommendation" keeps the step in its current status and shows the recommendation to the requester.
- "Recommend" and "Not recommend" are refused with "Confirm your area's scores first: <confirmed> of <total> confirmed" while the area has scores to confirm for another area's sheet.
- Reviewer actions are not offered on a step of an Approved or Withdrawn request and are refused.
- An action at a stale step version is refused with "This request changed. Reload to see the latest", and the dialog offers "Reload".
- A successful reviewer action says "Saved".
- A completed reviewer action is recorded in the request's history.
- The dialog for a reviewer action says what the action does before the Reviewer saves it.
