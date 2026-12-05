# Email outbox

[Features](../../README.md) › [Administration](../README.md) › Email outbox

The Administrator's read-only view of the portal's outgoing email, newest first. Each row names the notification, its Request ID, its recipient and status, with its attempts, last error, sent time and DXM id, and a status filter narrows the list. A waiting email that DXM refused the portal's setup shows as "Held" and is retried every 5 minutes; one email's detail adds the recipient's address and never its subject or body.

## Behaviors

- The Email outbox is at `/admin/email-outbox` and is open to an Administrator only.
- The outbox lists emails newest first, 20 rows a page.
- The "Status" filter offers "All", "Waiting", "Sent", "Failed", "Expired" and "Suppressed", and the chosen status is kept in the address as `?status=`.
- The table has the columns "Created", "Email", "Request ID", "To", "Status", "Attempts", "Last error", "Sent" and "DXM id".
- The "Email" column names the notification type, such as "Request submitted", "New in queue", "Review assigned" or "Status changed".
- The list shows the recipient's name, "(no name)" when it is blank, and never the recipient's address, the subject or the body.
- A waiting email shows "Waiting".
- A waiting email that DXM refused the portal's setup shows "Held" with "DXM refused the portal's setup. The portal tries again every 5 minutes."
- A sent email shows "Sent", a failed one "Failed", an expired one "Expired" and a stopped one "Suppressed".
- "Last error" reads "Email is off", "Recipient not allowed", "Timed out", "HTTP {{code}}" or the stored code.
- Selecting the notification type opens the "Email" side panel with its type, status, "To", "Address", Request ID, "Created", "Attempts", "Last error", "Sent" and "DXM id".
- The email's detail shows the recipient's address and never the subject or the body.
- With no email the page shows "No emails".
- With a status filter and no match the page shows "No emails with this status".
- Nothing on the Email outbox changes an email.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
