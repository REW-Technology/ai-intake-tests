# Request detail

[Features](../../README.md) › [Review workflow](../README.md) › Request detail

The page for one submitted request. Its header shows the request's identity and status, its tabs show the answers, the reviews, the scores, the information requests, the files, the Summary report and the history, and its action panel offers only what the signed-in user may do now. A user who may not see the request, or a draft, gets "You don't have access to this page".

## Behaviors

- A user who may not see a request, and every user on a draft, sees "You don't have access to this page".
- An Observer whose scope covers the request but who may not see it in full sees the Request Summary instead.
- The header shows the Request ID, the request name, the status chip and the request type.
- The header shows "Business unit", "Priority", "Submitted", "Last updated" and, when there is one, "Next step".
- The header shows "Assigned owner" when it names a person or the requester, as "You" to the requester and "Requester" to everyone else.
- "Next step" says "Waiting for an administrator to assign reviewers" for a Submitted request.
- "Next step" names the areas the request waits on for an Under Review or Architecture Review request.
- "Next step" says "Reply to the reviewer's question" for an Information Requested request.
- "Next step" says "Not recommended. Update and resubmit, or withdraw" for a Rejected request.
- "Next step" is absent for an Approved or Withdrawn request.
- The tabs are "Details", "Reviews", "Scores", "Information requests", "Attachments", "Summary report" and "History".
- "Summary report" appears only when the user may open the request's report, between "Attachments" and "History".
- "Scores" appears only when the request names an area whose scores the user may see, after "Reviews".
- Below the md breakpoint the tabs become a "Show" select.
- The open tab is kept in the address, and "Details" is the default or the fallback for a tab the user does not have.
- The action panel is a right-hand "Actions" card from md up and a bottom drawer opened by "Actions" below md.
- The action panel offers only the actions the signed-in user may take on the request now.
- The action panel says "Nothing to do here right now" when the user may take no request action and no step action.
- A requester's own request shows "You submitted this request, so you can't review it. Another reviewer or administrator acts on it." in place of the review actions.
- The "Reviews" tab lists the rounds newest first as "Round N", then the stages, then one block per review area.
- A review block shows the area name, its status chip, the assignee or "Not assigned", and its due date.
- A review block marked as added by an administrator shows "Added by an administrator".
- A review block with a later assignee shows "Delegated by <name>".
- A review block shows each recorded action with its name, actor, time and comment, and "Recorded for <area>" when the action was recorded for another area.
- A step with a late target shows "Overdue", and a step that gives advice only shows "Advisory".
- A step's due value is "First response due <date>" until the first response is given, then "Decision due <date>", or "No SLA" without an SLA policy.
- The "Reviews" tab shows the review actions the user may take on each block.
- An empty "Reviews" tab says "No reviews yet".
- The "Information requests" tab lists every question and its reply newest first, with the asking area, asker and time.
- A replied question shows the answerer, the time, the answer text and the reply's files.
- A question without a reply says "Waiting for the requester's reply".
- An empty "Information requests" tab says "No information requests".
- A request that fails to load says "This request could not be loaded" and offers "Try again".
- A tab that fails to load says "This part of the request could not be loaded" and offers "Try again".
- The action panel keeps the actions it already shows when a later read of the reviews fails.
- Below md the action drawer's form is opened by "Actions".
