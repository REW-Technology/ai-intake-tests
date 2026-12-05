# Observer request summary

[Features](../../README.md) › [Browse and search](../README.md) › Observer request summary

How an Observer browses requests. All requests shows the submitted requests of the Observer's business units as Request Summaries with six fields, filtered on the server and paged 20 at a time, without an export. Opening a request the Observer cannot see in full shows the read-only Request Summary page; a request outside the scope answers as if it did not exist.

## Behaviors

- An Observer opens All requests and sees the submitted requests of their business units as Request Summaries.
- An Observer with enterprise scope sees the submitted requests of every business unit.
- An Observer's list leaves out drafts.
- An Observer who is also an Administrator gets the Administrator's All requests list instead of the Request Summaries.
- The Request Summaries are ordered newest update first.
- The Request Summaries are paged on the server at 20 per page.
- The list has six columns: "Request name", "Request ID", "Status", "Decision status", "Business unit" and "Value drivers".
- The "Status" cell shows the status chip without the open areas.
- The "Decision status" cell shows "In review", "Approved", "Rejected" or "Withdrawn" from the request status.
- The "Business unit" cell shows the unit's name.
- The "Value drivers" cell shows the labels in the field's option order, joined with "; ".
- The "Value drivers" cell is blank when the request has none.
- A row's name and Request ID open the request.
- Below md each Summary is a card with its name, Request ID and business unit, value drivers, status and a labelled decision status.
- The Observer's filters are "Status", "Request type", "Business unit", "Priority", "Submitted from" and "Submitted to".
- The Observer's list has no "Assigned reviewer" filter and no "Show" filter.
- The Observer's "Status" filter offers "Submitted", "Under Review", "Architecture Review", "Information Requested", "Approved", "Rejected" and "Withdrawn", never "Draft".
- The Observer's "Business unit" filter offers "All business units" and only the units in the Observer's scope.
- An inactive unit appears in the "Business unit" filter only while a submitted request names it, marked "(inactive)".
- A filter applies on the server inside the Observer's scope and returns the list to its first page.
- A business unit outside the Observer's scope narrows the list to nothing.
- A "Draft" status, an empty repeated value, a bad id or instant, a reversed range, or a page size over 100 is refused as a bad request.
- An empty list says "No requests match these filters".
- A list that fails to load says "The requests could not be loaded." and offers "Try again".
- An Observer with no business unit sees "No business units to show" and "You have the Observer role but no business units. Contact an administrator." and no list.
- An Observer whose units the "Business unit" filter does not offer still sees their Request Summaries.
- An Observer's All requests offers no "Export" button.
- Opening a request the Observer may not see in full shows the Request Summary page.
- The Request Summary page is a card headed "Request Summary" with the request name, then "Request ID", "Status", "Decision status", "Business unit" and "Value drivers".
- A Request Summary's "Business unit" reads name (code).
- A Request Summary with no value drivers reads "None".
- The Request Summary page has no tabs and no actions.
- An Observer who may see the request in full gets the full request view instead of the Request Summary.
- A request outside the Observer's scope shows the No access page.
- A draft in the Observer's scope shows the No access page.
- A missing request shows the No access page.
- A user without the Observer role gets the No access page, not a Request Summary.
- The Request Summary carries the request name, Request ID, status, decision status, business unit and value drivers, and no other request content.
