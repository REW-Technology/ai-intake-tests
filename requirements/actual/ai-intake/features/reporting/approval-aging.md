# Approval aging dashboard

[Features](../../README.md) › [Reporting](../README.md) › Approval aging dashboard

The Administrator's view of how long approval takes and what is late. The tab shows the average working days from submit to Approved by month, the average age of the requests open at each month end, and the working days a review step stays open by the reviewer assigned now and by stage. Under the charts, "Open steps past their SLA" lists the steps late now, and EXPORT downloads those rows. Approval aging is Administrators only.

## Behaviors

- The Approval aging tab is at `/dashboards/approval-aging` and appears only to an Administrator, labelled "Approval aging" with an "Admins only" chip.
- An Observer who opens `/dashboards/approval-aging` gets the No access page.
- The server refuses Approval aging's figures, late steps and export to anyone who is not an Administrator.
- The date range defaults to the 12 months ending with the current month, from the first day of the month eleven months ago through today.
- The date range is read as whole calendar days in UTC, with the last day included.
- A range whose start is after its end is refused as a bad request.
- A range covering more than 36 months up to now is refused with "Choose a range of 36 months or less." on the date field and is not shown as a failed load.
- The filters are "Date range" ("From", "To"), "Business unit" and "Review area".
- The "Review area" filter offers "All areas" and each review area of the live release.
- "Clear filters" appears once a filter is set and returns the filters to the defaults the page opened with.
- The page shows one "Data as of <time>" line under the header on the right, the time the figures were read.
- The tab shows the charts "Average approval duration", "Pending aging", "Aging by reviewer" and "Aging by stage".
- "Average approval duration" is a line of the average working days from first submit to Approved of the requests approved in each month, including time waiting for the requester.
- "Pending aging" shows the average working days since submit of the requests open at each month end as a line, over light bars of how many were open.
- A month with no open request shows a "0" where its bar would stand and no average.
- A point in "Pending aging" names the month, the number open and the average in working days; a month with none reads "<month>: 0 open".
- "Aging by reviewer" is a bar of the average working days a review step stays open, by the reviewer assigned now, longest first; steps with nobody assigned count as "Unassigned".
- Two reviewers with the same name stay two bars.
- "Aging by stage" is a bar of the same average per review stage, by stage number; a stage with no name in the live release reads "Stage <number>".
- Every working-day figure reads to one decimal in the user's locale, and a month with no figure reads "–".
- "Open steps past their SLA" lists the open review steps late on their first response or decision due date, late now whatever the date range.
- The late-steps table orders the most late first and is paged at 10 steps per page.
- The late-steps table shows "Request ID", "Request", "Area", "Assigned to", "Due" and "Status".
- A late step's "Status" cell is a red chip reading "Overdue · N working days", or "Overdue" alone when less than one working day late.
- A late step's "Assigned to" cell reads "Unassigned" when nobody holds the step.
- A late step's request name and Request ID open the request.
- A late step's "Due" cell shows the current target's due date.
- The late-steps table filters by business unit and review area only, never by the date range.
- A change to the business unit or review area returns the late-steps table to its first page.
- "No review steps are past their due date" shows when no step is late.
- EXPORT in the page header downloads every late step as a CSV for the business unit and review area on screen, not only the page shown.
- The Approval aging CSV is named `open-steps-past-sla-YYYY-MM-DD.csv` with the UTC date and starts with a byte order mark.
- The Approval aging CSV header is "Request ID", "Request name", "Review area", "Assigned to", "Target", "Due (UTC)" and "Overdue (working days)".
- Each Approval aging export is recorded in the audit log with the tab, the filters as sent and the row count, and no request content.
- A failed export says "The export could not be made. Try again." and is forgotten when a filter changes.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
