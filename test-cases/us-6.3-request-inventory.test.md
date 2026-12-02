<!-- suite
tags: us-6.3, dashboards, reporting, inventory, regression
-->

# US 6.3 — Request Inventory Dashboard

The request inventory shows the whole portfolio: requests by status, type and business unit as pies, open requests by
priority and open vs closed over time as bars, and a filterable list of the requests themselves — with an export and a
summary view for Observers.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 6.3 AC1–AC2 and the Report split
(Request Summary for Observers). Behavior: `../ai-intake/frontend/src/pages/DashboardsPage`,
`../ai-intake/frontend/src/features/requests/components/summaryColumns.tsx` and
`../ai-intake/backend/src/main/java/com/dlr/intake/reporting` (`DashboardsController`, `RequestQueries`).

Automation:

- `tests/api/us-6.3-request-inventory.test.ts` — AC1 (all requests counted with the list's own filters), AC1 (status,
  type, priority and date filters narrow the figures and the list), the CSV export (filename, columns, audit entry) and
  AC1 for the Observer's summary list. It also records **Bug #6**: a filter that matches nothing with no date range
  answers 500 instead of an empty figure. It pins D-43: the inventory exports CSV only and there is no PDF route.
- `tests/ui/us-6.3-request-inventory.test.ts` — the five charts as pies and tables, the list's columns and phone cards,
  every filter (status, type, business unit, priority, range, assigned reviewer and clearing), the empty states and the
  role checks; the list's server paging and a filter resetting it to page one; **Assigned to**'s first owner with
  **+N** and blank once approved; the Observer's summary export; a failed figures and a failed list load with
  **Try again**, at web, tablet and phone widths with a mocked backend.
- `tests/e2e/us-6.3-request-inventory-journey.test.ts` — a requester submits, and an Administrator finds the request
  with the status filter and exports the list on the real backend.
- `tests/ui/us-6.5-visualisation-standards.test.ts` — the chart types this page must use (US 6.5).

Preconditions (common to all cases):

- A signed-in **Administrator** (and an **Observer** for the summary case). A Requestor or a Reviewer has no dashboards.
- Requests in several statuses (Draft, Under Review, Approved, Rejected, Withdrawn), two priorities, at least two
  request types and business units `${buA}` and `${buB}`, some assigned to `reviewerTech`.
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-6.3, ac1, dashboards, smoke
-->

# The five inventory figures and the matching requests show

The page must show the portfolio's five figures and the requests they count, with the fields a portfolio manager needs
(US 6.3 AC1).

Requirement: `US 6.3 AC1`.

## Steps

- As `admin`, open **Dashboards → Request inventory**
  *Expected*: The **Request inventory** tab is selected and one **Data as of** line is shown.
- Read the pies
  *Expected*: **By status**, **By request type** and **By business unit** are pies; each legend names the slice, its
  count and its share (an unknown key says **Other**).
- Read the bars
  *Expected*: **By priority** is a bar chart with **High**, **Medium** and **Low** (zero included) and an **Open
  requests** axis.
  *Expected*: **Open and closed over time** is a line or bar chart by month end, with both series in the legend.
  *Expected*: Both expose their figures as a screen-reader table.
- Read the **Requests** table
  *Expected*: The columns are **Request ID**, **Request**, **Type**, **Business unit**, **Status**, **Priority**,
  **Submitted** and **Assigned to**.
  *Expected*: The rows are the same requests the figures count; a draft shows **No ID yet**.
  *Expected*: On a phone the rows are cards with the same fields (the assigned reviewer only for Administrators).
- Compare the totals
  *Expected*: The **By status** pie's total equals the number of rows in the list (within the data's last refresh).

<!-- test
type: manual
priority: critical
tags: us-6.3, ac2, dashboards, filters
-->

# Every filter narrows the figures and the list

The inventory must filter by status, type, business unit, priority, date range and assigned reviewer, and combine them
(US 6.3 AC2).

Requirement: `US 6.3 AC2`.

## Steps

- Open the filters (on a phone behind **Filters**)
  *Expected*: **Status** (multiple), **Request type**, **Business unit**, **Priority** (multiple), the date range and
  **Assigned reviewer** are offered.
- Choose **Status** = **Under Review** and **Approved**
  *Expected*: The pies and the list show only those statuses.
- Add **Priority** = **High**
  *Expected*: Both the figures and the list narrow again.
- Choose **Request type** = **AI Initiative** and **Business unit** = `${buA}`
  *Expected*: Only that type and unit remain in every figure and row.
- Set a date range around the known submission dates
  *Expected*: The figures use the UTC days and the list the matching instants; only requests submitted in the range
  remain.
- Choose **Assigned reviewer** = `reviewerTech`
  *Expected*: Only the steps assigned to `reviewerTech` count and list.
- Choose a combination that matches nothing (for example `${buB}` with **Status** = **Approved**)
  *Expected*: Every chart shows its empty state ("No requests in this range" style) and the list says no requests match
  — not an error page. **Known defect:** with filters but no date range the server currently answers 500
  (**Bug #6**); with a range it shows the empty states.
- Select **Clear filters** (on a phone, then **Show results**)
  *Expected*: Every request returns.

<!-- test
type: manual
priority: critical
tags: us-6.3, ac3, dashboards, export
-->

# The inventory exports to CSV (PDF is not built)

The requirement asks for a CSV, and a PDF only if not hard; the application delivers the CSV (US 6.3 AC3; D-43).

Requirement: `US 6.3 AC3` (D-43).

## Steps

- Open **Dashboards → Request inventory** and select **Export**
  *Expected*: A file named `requests-<YYYY-MM-DD>.csv` downloads; no PDF is offered.
- Filter **Status** = **Approved** and export again
  *Expected*: The file contains the approved requests only.
- Open the CSV
  *Expected*: The first row is
  `Request ID,Request name,Request type,Business unit,Status,Waiting on,Priority,Assigned owner,Submitted (UTC),Last updated (UTC)`.
  *Expected*: Every list row appears once with the same values; the text is readable (UTF-8).
- As an Administrator, open **Admin → Audit log**
  *Expected*: A **Requests exported** entry records the filters and the row count.
- As an Observer, open **Dashboards → Request inventory** and export
  *Expected*: The summary CSV downloads instead, with
  `Request ID,Request name,Status,Decision status,Business unit,Value drivers`.
  *Expected*: It has no assigned reviewer, priority or contact data.

Note: D-43 — the PDF export is not built (the story marks it optional). Say so in the report rather than failing the
build.

<!-- test
type: manual
priority: critical
tags: us-6.3, access, dashboards, observer, rbac
-->

# Observers see the Request Summary, never the full inventory

AC1 says all requests "subject to role permissions"; the Report split lets an Observer see a summary only (US 6.3 AC1;
D-45).

Requirement: `US 6.3 AC1`, Report split.

## Steps

- As `observer`, open **Dashboards → Request inventory**
  *Expected*: The five figures show.
  *Expected*: The list shows **Request name**, **Request ID**, **Status**, **Decision status**, **Business unit** and
  **Value drivers** only.
  *Expected*: There is no **Assigned to**, priority, contact detail, STEP answer, compliance or funding data, and no
  **Assigned reviewer** filter.
- Open a request from the list
  *Expected*: The request's **Request Summary** opens, not the full detail; the **Summary report** tab is absent.
- As `reviewerTech`, open `/dashboards/request-inventory`
  *Expected*: The no-access state; no dashboards entry in the menu.
- As `requester1`, open `/dashboards/request-inventory`
  *Expected*: The same no-access state.

Note: D-45 — the requirement asks for a single "Data as of" per page; the implementation shows one per dashboard.

<!-- test
type: manual
priority: high
tags: us-6.3, ac1, dashboards, data-volume, pagination
-->

# The list holds with many requests, and Assigned to shows the first owner

The inventory must page when there are more requests than a screenful, return to page one when a filter changes, and
name the first owner with the count of the others (US 6.3 AC1).

Requirement: `US 6.3 AC1`.

## Steps

- With more than ten matching requests, open **Dashboards → Request inventory** at desktop width
  *Expected*: **Requests** shows ten rows and a **Next page** control; **Next page** asks the server for the next page
  and shows the next requests; **Previous page** returns.
- Go to a later page, then choose a **Status** or **Business unit**
  *Expected*: The list goes back to its first page for the new filter.
- Read a request with several owners (for example a reviewer and two areas)
  *Expected*: **Assigned to** names the first owner and adds **+N** for the others.
- Read an **Approved** or **Withdrawn** request
  *Expected*: **Assigned to** is empty (nothing is left to do).
- Repeat at phone width
  *Expected*: The rows are cards with the same fields; paging works under the cards and the owner line follows the same
  rules.

<!-- test
type: manual
priority: high
tags: us-6.3, ac1, ac3, dashboards, export, observer, error
-->

# Observer exports, export failures and load failures are handled

An Observer must export the Request Summaries (never All requests), and a failed export or load must be reported
(US 6.3 AC1/AC3; the Report split).

Requirement: `US 6.3 AC3`, Report split.

## Steps

- As `observer`, choose **Status** = **Approved** and select **Export**
  *Expected*: The file is the Request Summaries' CSV, with the status filter and no assigned reviewer; the All requests'
  CSV is never asked for.
- As `admin`, make the export fail and select **Export**
  *Expected*: **The export could not be made. Try again.**; the list stays as it was; changing a filter clears it.
- Make the inventory figures' request fail and open the page
  *Expected*: **This part of the page could not be loaded.** with **Try again**; the list still loads from its own
  request (and the reverse when only the list fails).
- Let the request answer and select **Try again**
  *Expected*: The charts (or the list) load without a reload.
