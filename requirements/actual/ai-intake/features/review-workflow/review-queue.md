# Review queue

[Features](../../README.md) › [Review workflow](../README.md) › Review queue

The list of review steps a Reviewer or an Administrator works. It has three views — the steps nobody has taken in the user's review areas, the steps assigned to the user, and every step in the user's areas — with server-side filters, counts and Assign to me. A Reviewer with no review area is told so and still sees what is assigned to them.

## Behaviors

- The review queue is open to a Reviewer and an Administrator; every other role is refused.
- The queue has three tabs: "Waiting in my areas", "Assigned to me" and "All in my areas".
- "Waiting in my areas" lists Received steps with no assignee in the Reviewer's review areas.
- "Assigned to me" lists the user's open steps, held steps included.
- "All in my areas" lists every step in the Reviewer's review areas in every status and every round.
- An Administrator's queue covers every review area, including areas the Administrator does not review.
- Steps are ordered High priority first, then Medium, then Low, then the oldest submitted time, then the step's own order.
- The queue is paged on the server at 20 steps per page.
- The queue filters are "Review area", "Status", "Assignee", "Priority", "Request type" and "Overdue only", applied on the server.
- The "Assignee" filter offers "Any", "Me", "Nobody" and "A person"; "A person" opens the user lookup and filters by the person picked.
- A Reviewer's "Review area" filter naming an area the Reviewer does not review is refused as a bad request.
- A value that is not a valid status, priority or step view is refused as a bad request.
- "Overdue only" narrows the current tab to steps that are open, not Waiting, and past an unmet target or a first response not yet given.
- Home's "Overdue" count opens "All in my areas" with "Overdue only" on.
- Turning "Overdue only" on changes the queue at the click and keeps the choice in the address.
- The queue counts are the sizes of "Waiting in my areas" and "Assigned to me" and how many of the user's "All in my areas" steps are overdue.
- A Reviewer with no review area counts no waiting steps and no overdue steps, and still counts the steps assigned to them.
- Each queue row shows "Request ID", "Request name", "Type", "Business unit", "Priority", "Review area", "Assignee", "Status", "Submitted", "Due" and "Days open".
- A waiting row's "Assignee" cell offers "Assign to me".
- An "Assign to me" on a waiting row gives the Received step to the user and makes it Under Review.
- An "Assign to me" on a step somebody took first is refused with "This request changed. Reload to see the latest" and a "Reload" action.
- A successful "Assign to me" says "Assigned to you".
- A queue row whose step is late shows an "Overdue" chip.
- A queue row whose step gives advice only shows an "Advisory" chip.
- The "Due" value is the first response's due date until that response is given, then the decision's due date, or "No SLA" for a step with no SLA policy.
- "Days open" counts calendar days in the user's time zone since the step started, and is blank for a Waiting step.
- A step from an earlier round appears without actions.
- A step's area, and "Advisory" under it when the step gives advice only, is shown in the "Review area" cell.
- An empty tab says "No reviews waiting in your areas", "No reviews assigned to you" or "No reviews in your areas yet".
- A filtered queue with no match says "No requests match these filters" and offers "Clear filters".
- A queue that fails to load says "The review queue could not be loaded" and offers "Try again".
- A Reviewer with no review area sees "You have the Reviewer role but no review area. Contact an administrator." and only the "Assigned to me" tab.
