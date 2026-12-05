# Scope Summary Report

[Features](../../README.md) › [Reporting](../README.md) › Scope Summary Report

The PDF summary of one request, opened from the request's "Summary report" tab. The report is generated in the background once the request reaches review and again after changes that alter what it prints, and each generation is kept as a version that can be viewed or downloaded. Reviewers of the request and Administrators read it; the requester has no tab, and an Administrator can retry a failed generation.

## Behaviors

- A request's "Summary report" tab is shown only to a viewer the request allows to open its report: a reviewer of the request and an Administrator.
- The requester of a request has no "Summary report" tab.
- A requester who asks for the report is refused with 403; an Observer or anyone who may not see the request gets 404; a draft gets 404.
- The report is generated for a submitted request once it reaches review, and a new version is queued after its name or key answer changes, a relaunch, a review plan change and a status change.
- At startup the portal queues a first report for each submitted request that has reached review and has neither a report nor a job.
- The tab shows the latest version with "Version N, generated <time>" and the reason it was made.
- "View" opens the version's PDF in a new browser tab; "Download" saves it.
- The PDF is named `<Request ID>-scope-summary-<YYYY-MM-DD>.pdf` with the version's UTC generation date.
- Earlier versions are listed newest first under "Earlier versions", each with "Download"; below sm they are cards.
- The tab asks again every 10 seconds while a version is being prepared, only while the tab is shown and the page is visible.
- The tab stops asking after 15 minutes of preparing and shows "This is taking longer than usual. Try again later." with a "Reload" button.
- The tab shows "The report is being prepared. This takes about a minute." while the first version is made.
- The tab shows "A new version is being prepared after changes on <time>." while a newer version is made over an existing one, with the latest version still available.
- The tab shows "The report is generated when the request reaches Under Review." when no report exists and none is coming.
- A failed generation shows "The latest version could not be generated. Administrators have been told." and keeps the latest good version available.
- An Administrator sees "Try again" on a failed report; a reviewer does not.
- An Administrator's "Try again" queues the failed report and says "The report will be generated again in about a minute".
- A failed "Try again" stays in view with "The report could not be queued again. Try again later."
- A generation that fails is tried again after 1, 5 and 30 minutes before it is marked failed.
- A failed report is queued again only while it is still failed; a report already being prepared is not queued again.
- The PDF is on US Letter, tagged for PDF/UA, with the portal's fonts embedded, and loads no address but the brandmark.
- The PDF header shows the brandmark, "Project Scope Summary Report" and the Request ID.
- The PDF's sections are "Request Identity", "Requestor", "Business Problem", "Target Outcome", "Business Value" with "KPIs", "Risk Assessment" with "STEP responses", "Funding", "Required reviews", "Architecture Review Outcome" and "Current Status".
- "Request Identity" shows the Request ID, request name, request type, submission date and current status.
- "Requestor" shows the requester's name, business unit and contact details.
- Each section shows its fields that the request answers, and "Nothing recorded for this request" when it has none.
- "KPIs" shows each KPI with its metric name, baseline, target, unit, target date, measurement method and metric owner, or "Not answered" for a missing value.
- "Required reviews" lists every step of the current round by stage, then area name, with its kind, status, assignee and due date.
- "Pending reviews" lists the open steps with their area, status, assignee and due.
- "Completed reviews" lists the decided steps with their area, decision, reviewer and decision date.
- "Architecture Review Outcome" shows the architecture reviews' reviewer, decision, comments and decision date, or "No architecture review yet".
- "Current Status" shows the status, last updated and outstanding actions.
- A required STEP question submitted without an answer reads "Not answered (overridden by an Administrator)".
- The PDF footer reads "Generated <time> UTC, version <N>" and "Page X of Y".
- Views and downloads are not audited; a generation and an Administrator's retry are recorded in the audit log.
- A failed read of the report says "This part of the page could not be loaded." and offers "Try again".
