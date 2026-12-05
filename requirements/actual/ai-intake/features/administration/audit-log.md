# Audit log

[Features](../../README.md) › [Administration](../README.md) › Audit log

The Administrator's read-only record of every audited change in the portal, newest first. The list shows the time, actor, on-behalf-of, action, entity, Request ID and reason, filtered on the time range, actor, actions and Request ID. An entry opens in a side panel with its rule keys, release and before and after values, and EXPORT downloads the filtered entries as a CSV file and is itself audited.

## Behaviors

- The Audit log is at `/admin/audit-log` and is open to an Administrator only.
- The Audit log lists every audited change newest first, 20 rows a page.
- The table has the columns "Time", "Actor", "On behalf of", "Action", "Entity", "Request ID" and "Reason".
- An entry with no actor reads "System".
- An action shows its label, and an action without a label shows its code.
- An entity shows its label, and an entity without a label shows its code.
- A Request ID links to its request, and an entry about no request shows no link.
- The filters are "From" and "To" for the time range, "Actor", "Action" and "Request ID".
- "Action" offers every audit action by its label.
- "Clear filters" appears once a filter is set and returns the filters to empty.
- Filtering is done on the server, and a new filter starts again at the first page.
- A Request ID filter matches ignoring case and spaces.
- A range whose start is after its end is shown as an invalid date range.
- With no match the page shows "No audit entries match these filters".
- Selecting an action opens the "Audit entry" side panel with "Time", "Action", "Actor", "On behalf of", "Entity", "Request ID", "Rule keys", "Release" and "Reason".
- An empty field in an audit entry reads "None".
- A publish entry's "Release" reads "Release {{number}}".
- The side panel shows "Before" and "After" as their stored JSON, side by side from the large breakpoint and one under the other below it.
- EXPORT downloads the filtered entries as `audit-log-<UTC date>.csv`, UTF-8 with a byte order mark.
- The audit CSV header is "Time", "Actor", "Actor email", "On behalf of", "Action", "Entity", "Request ID", "Reason", "Rule keys", "Before" and "After".
- The audit CSV writes times in UTC ISO 8601, an action as its code, and the before and after as their stored JSON.
- EXPORT uses the filters as shown, including the Request ID typed, while the list waits for typing to pause.
- An export matching more than 50,000 entries is refused with "More than {{max}} entries match. Narrow the filters and export again."
- The 50,000-entry export limit is configurable.
- Every audit export is recorded as "Audit log exported" with the filters and the row count, and no request content.
- A failed export says "The export failed. Try again."
- Nothing on the Audit log changes an audit entry.
- Below the medium breakpoint an entry shows as a card with its action, time, actor, Request ID and reason.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
