# All requests

[Features](../../README.md) › [Browse and search](../README.md) › All requests

The Administrator's list of every request. Filters narrow it on the server by Show, status, request type, business unit, priority, assigned reviewer and submitted dates; the list shows the Request ID, name, type, business unit, status with the open areas, priority, assigned owner, submitted time and last update, newest update first and paged 20 at a time. EXPORT downloads the filtered list as a CSV and every export is audited. A Show choice names the requests that need an administrator.

## Behaviors

- The All requests page is open to an Administrator and an Observer; a Requestor and a Reviewer who open its address get the No access page.
- An Administrator who is also an Observer gets the Administrator's list.
- An Observer who is not an Administrator gets the Request Summaries of their business units from All requests instead of this list.
- The All requests list and its export answer only an Administrator; a Reviewer, a Requestor or an Observer who calls them is refused.
- An Administrator's All requests lists every request the filters allow, newest update first.
- The list leaves out drafts unless the Status filter includes Draft or the Show choice is "Asked an administrator to submit".
- The list is paged on the server at 20 requests per page.
- The list shows the columns "Request ID", "Request name", "Request type", "Business unit", "Status", "Priority", "Assigned owner", "Submitted" and "Last updated".
- A draft's "Request ID" cell reads "No ID yet".
- A submitted request's name opens its request detail.
- A draft's name opens the administrator's read-only view of the draft.
- A row's "Status" cell shows the status chip.
- Under "Under Review" and "Architecture Review", the "Status" cell also names the first two areas the request waits on, then "+n".
- A row's "Assigned owner" cell reads "Requester" when the next step is the requester's, "Administrators" when it is an administrator's, a person's name for a named reviewer and an area's name for an area.
- Below md each request is a card with its name, Request ID and type, priority, last update and status.
- The filters are "Show", "Status", "Request type", "Business unit", "Priority", "Assigned reviewer", "Submitted from" and "Submitted to".
- A change to a filter applies on the server and returns the list to its first page.
- Below md the filters sit behind a "Filters" button, which reads "Filters (n)" when n filters are set, and "Show results" closes the panel.
- When a filter is set, "Clear filters" clears the filters and the Show choice.
- The "Status" filter offers "Draft", "Submitted", "Under Review", "Architecture Review", "Information Requested", "Approved", "Rejected" and "Withdrawn".
- The "Request type" filter offers "Any" and each active request type of the live release.
- The "Priority" filter offers "High", "Medium" and "Low".
- The "Assigned reviewer" filter narrows the list to requests with an open step of their current round assigned to the person picked.
- The "Submitted from" and "Submitted to" dates narrow by the user's local days, from the start of the first day to the start of the day after the last.
- A date range the date field cannot read shows "Enter a valid date" and is not sent.
- The "Show" filter offers "All requests", "Needs manual assignment", "Asked an administrator to submit", "Rejected in the last n days", "Assigned to someone without the role" and "STEP area with no review".
- The Show choice stays in the address as "?attention=", so a link from Home opens that choice and a reload keeps it.
- The "Rejected in the last n days" label reads n from the server setting app.attention.rejected-within, 30 days by default (configurable).
- "Needs manual assignment" lists Submitted requests.
- "Asked an administrator to submit" lists drafts whose requester asked and that have not been saved since the ask.
- "Rejected in the last n days" lists requests Rejected now whose latest rejection is within the window.
- "Assigned to someone without the role" lists requests with an open step of the current round held by a person who is not an Administrator and no longer reviews the step's area.
- "STEP area with no review" lists requests whose latest edit fired a STEP set whose area has no step in the current round.
- A Status filter chosen beside a Show choice narrows the list to the statuses both allow.
- An "Export" button in the page header downloads the filtered list as a CSV file with every row, not only the page shown.
- The CSV file is named requests-YYYY-MM-DD.csv with the UTC date.
- The CSV file starts with a byte order mark.
- The CSV header is "Request ID", "Request name", "Request type", "Business unit", "Status", "Waiting on", "Priority", "Assigned owner", "Submitted (UTC)" and "Last updated (UTC)".
- A CSV row's times are ISO 8601 in UTC to the second.
- A CSV row's business unit reads name (code).
- Every export is recorded in the audit log with the Administrator, the filters and the row count, and no request content.
- An export that fails says "The list could not be exported. Try again." and leaves the list in place.
- An empty list says "No requests match these filters".
- A list that fails to load says "The requests could not be loaded." and offers "Try again".
- An unknown status, priority or Show choice, a bad id or date, or a start after the end is refused as a bad request.
