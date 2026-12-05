# Intake volume dashboard

[Features](../../README.md) › [Reporting](../README.md) › Intake volume dashboard

The Administrator's and Observer's view of how many requests were submitted, when, and of what kind. The tab counts requests per month for the chosen range, the rolling 12 months ending with the range, and the split by request type and business unit, then the share Approved, Rejected and Withdrawn now. A date range, a business unit and a request type narrow the figures within the user's scope, and EXPORT downloads the figures behind the charts as a CSV.

## Behaviors

- The Intake volume tab is at `/dashboards/intake-volume` and is open to an Administrator and an Observer.
- `/dashboards` opens Intake volume for an Administrator and an Observer, and a Reviewer who is neither is taken on to their review area's page.
- An Observer sees only the requests of the business units in their scope; an Administrator sees every unit.
- The date range defaults to the 12 months ending with the current month, from the first day of the month eleven months ago through today.
- The date range is read as whole calendar days in UTC, with the last day included.
- A range whose start is after its end is refused as a bad request.
- A range covering more than 36 months up to now is refused with "Choose a range of 36 months or less." on the date field and is not shown as a failed load.
- The filters are "Date range" ("From", "To"), "Business unit" and "Request type".
- The "Business unit" filter offers "All business units" and the units in the user's scope by code; an inactive unit that a submitted request names reads "<name> (<code>, inactive)".
- The "Request type" filter offers "Any" and each active request type of the live release.
- A change to a filter recomputes the figures for the new filters.
- Each tab keeps its own filters while the page is open; a different tab opens on the default range.
- "Clear filters" appears once a filter is set and returns the filters to the defaults the page opened with.
- The page shows one "Data as of <time>" line under the header on the right, the time the figures were read.
- An Observer with no business unit in scope sees "No business units to show" and "You have the Observer role but no business units. Contact an administrator." instead of the figures.
- The tab shows the charts "Requests submitted per month", "Requests per month", "By request type", "By business unit" and "Approval rate".
- "Requests submitted per month" is a line of the requests submitted in each month of the range, months with none included as zero.
- "Requests per month" is a bar of the 12 months ending with the range's last month, never past the current month.
- "By request type" is a pie of the five largest request types by their live names, then the rest as "Other" in grey.
- "By business unit" is a pie of the five largest units by name and code, then the rest as "Other" in grey.
- "Approval rate" is a pie of the requests submitted in the range that are Approved, Rejected or Withdrawn now, in the status colours.
- A chart with nothing to count shows "No requests in this range" instead of the drawing.
- EXPORT in the page header downloads the figures behind the charts as a CSV for the filters on screen.
- EXPORT is disabled while the date range cannot be read or covers more than 36 months.
- The Intake volume CSV is named `intake-volume-YYYY-MM-DD.csv` with the UTC date and starts with a byte order mark.
- The Intake volume CSV header is "Chart", "Category" and "Requests", with one row per chart point and "Other" for the rest of the types or units.
- A failed export says "The export could not be made. Try again." and is forgotten when a filter changes.
- Each Intake volume export is recorded in the audit log with the tab, the filters as sent and the row count, and no request content.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
