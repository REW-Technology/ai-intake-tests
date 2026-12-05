# Request inventory dashboard

[Features](../../README.md) › [Reporting](../README.md) › Request inventory dashboard

The Administrator's and Observer's view of the requests that match the filters. The tab counts them by status, request type, business unit and priority, shows how many were open and closed at each month end, and lists the requests the charts count with an EXPORT of their CSV. An Administrator reads All requests; an Observer reads the Request Summaries of their business units.

## Behaviors

- The Request inventory tab is at `/dashboards/request-inventory` and is open to an Administrator and an Observer.
- An Administrator sees All requests in the tab; an Observer sees the Request Summaries of their business units.
- An Observer sees only the requests of the business units in their scope; an Administrator sees every unit.
- The date range defaults to the 12 months ending with the current month, from the first day of the month eleven months ago through today.
- The date range is read as whole calendar days in UTC, with the last day included.
- A range whose start is after its end is refused as a bad request.
- A range covering more than 36 months up to now is refused with "Choose a range of 36 months or less." on the date field and is not shown as a failed load.
- The filters are "Status", "Request type", "Business unit", "Priority", "Date range" ("From", "To") and, for an Administrator, "Assigned reviewer".
- The "Status" filter offers "Submitted", "Under Review", "Architecture Review", "Information Requested", "Approved", "Rejected" and "Withdrawn", and takes more than one.
- The "Request type" filter offers "Any" and each active request type of the live release.
- The "Priority" filter offers "High", "Medium" and "Low", and takes more than one.
- The "Assigned reviewer" filter appears only to an Administrator and narrows the requests to those with an open step of their current round assigned to the person picked.
- With no status picked, drafts are left out of the figures and the list.
- "Clear filters" appears once a filter is set and returns the filters to the defaults the page opened with.
- The page shows one "Data as of <time>" line under the header on the right, the time the figures were read.
- The tab shows the charts "By status", "By request type", "By business unit", "By priority" and "Open and closed over time".
- "By status" is a pie of the matching requests by status now, in the status colours.
- "By request type" is a pie of the five largest request types by their live names, then the rest as "Other" in grey.
- "By business unit" is a pie of the five largest units by name and code, then the rest as "Other" in grey.
- "By priority" is a bar of the open matching requests as "High", "Medium" and "Low", with a zero for a priority that has none.
- "Open and closed over time" is two lines of how many requests were open and closed at each month end of the range, or now for the current month.
- A chart with nothing to count shows "No requests in this range" instead of the drawing.
- The "Requests" table lists the requests the charts count, paged on the server at 10 requests per page.
- An Administrator's "Requests" table shows "Request ID", "Request", "Type", "Business unit", "Status", "Priority", "Submitted" and "Assigned to".
- An Administrator's "Assigned to" cell reads the first owner, then "+N" for the others, and is blank once the request is Approved or Withdrawn.
- An Observer's "Requests" table shows "Request name", "Request ID", "Status", "Decision status", "Business unit" and "Value drivers".
- A request's name and Request ID open the request.
- A change to a filter returns the requests table to its first page.
- EXPORT in the page header downloads the requests matching the filters, not only the page shown.
- An Administrator's EXPORT downloads All requests' CSV; an Observer's EXPORT downloads the Request Summaries CSV without the assigned reviewer.
- EXPORT is disabled while the date range cannot be read or covers more than 36 months.
- A failed export says "The export could not be made. Try again." and is forgotten when a filter changes.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
