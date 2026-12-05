# Home

[Features](../../README.md) › [Request intake](../README.md) › Home

The first page a signed-in person sees. A requester starts a request from "What do you need?", sees their own recent requests in "Your requests", and is told when a request needs their input. Reviewers and Administrators see their review counts, and Administrators see the requests that need attention and a warning when background jobs have stopped.

## Behaviors

- A requester on Home sees "What do you need?" with one card per active request type of the live release, grouped by category and ordered by category then name.
- Each card on Home shows the request type's name and, when the type has one, its description.
- Opening a request type card opens a new request form for that type, and creates no draft.
- A requester on Home sees "Your requests" with at most five of their active requests, the most recently updated first; Approved and Withdrawn requests are left out.
- A row in "Your requests" shows the request name, its Request ID or "No ID yet", its request type, its status, its next step and the date it was last updated.
- A draft with no Request name shows "Untitled draft" in "Your requests", and its name opens its form.
- A submitted request's name and its Request ID in "Your requests" open its request detail.
- When a request of the requester has an open question, Home shows "1 request needs your input" or "N requests need your input" with "Respond", which opens My requests.
- "View all" beside "Your requests" opens My requests.
- A reviewer or an Administrator on Home sees "Your reviews" with the counts of steps waiting in their areas, assigned to them and overdue, each opening the review queue with that view.
- A reviewer with no review area on Home sees the queue's notice and only the count of steps assigned to them.
- An Administrator on Home sees "Needs attention" with a count for manual assignment, asks to an administrator, recently rejected requests, reviews assigned to someone without the role and STEP areas with no review, each opening All requests with that filter.
- An Administrator on Home sees "Background jobs have stopped" when a background job is late, naming the late jobs and since when.
- A signed-in person without the Requestor role does not see "What do you need?" or "Your requests" on Home.
