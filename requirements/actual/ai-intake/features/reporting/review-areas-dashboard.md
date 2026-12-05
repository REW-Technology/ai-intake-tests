# Review areas dashboard

[Features](../../README.md) › [Reporting](../README.md) › Review areas dashboard

The dashboard of one scoring review area, read by the area's reviewers and by Administrators. It shows the decisions for the next session, the scored requests on a matrix of the area's two outputs, the portfolio mix against its targets, and the prioritized backlog of every request in the area. A reviewer sees their area's own page; an Administrator sees it as the REVIEW AREAS tab on Dashboards and can set the area's session date.

## Behaviors

- A reviewer of a scoring area opens the area's dashboard at `/review-areas/:areaKey`, from a menu item named after the area.
- A reviewer of two or more scoring areas gets one "Review areas" menu item, a "Review area" select, and the area in the address.
- A reviewer with no scoring area gets no review area menu item and no Dashboards menu item.
- An Administrator sees the REVIEW AREAS tab on Dashboards at `/dashboards/review-areas/:areaKey` beside the area item.
- An Observer reaches Review areas only through a scoring area they review.
- An area the user may not see, or no area in the address, opens the first area the user may see.
- A reviewer who is neither Administrator nor Observer and opens `/dashboards` or an old REVIEW AREAS address is taken on to their area's page.
- The dashboard shows one "Data as of <time>" line, the time the area's figures were read.
- The dashboard lists a request only while its step of the area is in the request's current round, the request is not Withdrawn, and the step is not cancelled.
- A step On Hold or waiting for information shows as on hold: hollow in the matrix and left out of the mix.
- A Waiting step appears in the backlog only.
- The page is ordered with the decisions line first, then the matrix and portfolio mix side by side, then the prioritized backlog, then "Decisions for this session".
- The decisions line links down to the decisions and reads "<count> decision(s) for the session on <date>", or "<count> decision(s) ready, no session date set".
- A model without sessions has no decisions line and no "Decisions for this session" part.
- "Decisions for this session" shows "Next session: <date>" or "No session date set".
- An Administrator sees "Set session date" in "Decisions for this session"; a reviewer does not.
- "Set session date" opens "Set the session date" with a required "Session date" and saves a date that is today or later.
- A saved session date shows "Session date set" and the part and its requests name the new date.
- "Decisions for this session" shows a card for each request that is Ready for decision.
- A decision card's top line reads "<Request ID> · <business unit> · <class>", then the request's name as a link.
- A decision card shows "Decision", "Score", "Risk screen" and "Delivery path", with an empty "Decision" and "Delivery path" reading "Not stated".
- A decision card's "Score" reads the area's outputs with their two-decimal values; "Risk screen" reads "Cleared" or "Higher vigilance: <areas>".
- A decision card offers "OPEN BRIEF" to the request's council brief and "SCORECARD" to the request's Scores tab.
- "No requests are ready for decision" shows when no request is ready.
- The matrix chart is titled "<Y output> vs <X output>", each output named by the area's model.
- The matrix draws the scored, open, not-waiting requests as dots numbered by their backlog rank over the classes' zones.
- A dot is green for Ready for decision, dark for the rest, and hollow with a grey ring for on hold.
- Requests on the same spot share one larger ring with their count inside, green when any is ready and grey when all are on hold.
- A click on a single dot opens the request's Scores tab for the area; a click on a shared spot lists its requests to pick from.
- The matrix's zones are labelled with their class, the class ranked first tinted light green.
- The matrix's figures are also a table for screen readers, one row per request with rank, Request ID, name, both outputs, class and state.
- "Portfolio mix" shows the model's posture and a bar for each class in the mix, in rank order.
- A mix bar reads "<share>% (<count>) · target <min>–<max>% · <status>", with status "Below target", "Within target", "Above target" or "No target".
- A mix bar draws the target range shaded and the class's share as a bar, and shows the class's description under it.
- A class out of its target range shows a warning icon and carries its advice in a note under the bars.
- "Not in the mix:" lists each class outside the mix with its count and description.
- "No scored requests yet" shows when the mix counts nothing.
- "Prioritized backlog" lists every request of the area, ranked by class, then score, then oldest submitted first, with decided requests last and unranked.
- The backlog paging shows 10 requests per page; below md each request is a card.
- The backlog shows "Rank", "Request", "Class", each output of the area, "Expected impact", "Risk", "Synergy" and "Disposition", with "Delivery path" only while the model has delivery paths.
- A decided request's rank reads "—".
- A request's "Request" cell shows its name as a link and, under it, "<Request ID> · <business unit> · <request type>".
- A request with a class shows the class's label; a request without a class shows "AI draft ready", "AI drafting…" or "Not scored".
- A request still being scored by other areas reads "Scoring by <areas>".
- A request's "Disposition" reads "Ready for decision", "In review", "On hold" or "Waiting for earlier reviews" while open, and its outcome with the decision date once decided.
- A final Approved or Rejected request shows its request status under the decision.
- A backlog request's name opens the request, and its row opens the request's Scores tab for the area.
- "No requests have a step of this area yet" shows when the backlog is empty.
- "None of your review areas scores requests." shows when the user's areas have no active scoring model.
- A failed dashboard load says "The dashboard could not be loaded." and offers "Try again".
