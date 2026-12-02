<!-- suite
tags: us-6.1, dashboards, reporting, regression
-->

# US 6.1 — Intake Volume Dashboard

The intake volume dashboard shows how much demand arrives over time: requests submitted per month, the rolling twelve
months, the split by request type and business unit, and the approval rate, with a date range, business unit and request
type filter and a CSV export.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 6.1 AC1–AC3. Behavior:
`../ai-intake/frontend/src/pages/DashboardsPage/DashboardsPage.tsx`,
`../ai-intake/frontend/src/features/dashboards` and `../ai-intake/backend/src/main/java/com/dlr/intake/reporting`.

Automation:

- `tests/api/us-6.1-intake-volume.test.ts` — AC1 (every figure and its totals), AC2 (the three filters and their
  validation, including a range over 36 months) and AC3 (the CSV's rows, filename and audit entry).
- `tests/ui/us-6.1-intake-volume.test.ts` — AC1 (the five charts, their tables/legends and the one "Data as of" line),
  AC2 (the filters sent to the server, the range error and **Export** disabled) and the empty states, at web, tablet and
  phone widths with a mocked backend.
- `tests/e2e/us-6.1-intake-volume-journey.test.ts` — the Administrator journey on the real backend: read the figures,
  filter by request type, and download the CSV.
- `tests/ui/us-6.5-visualisation-standards.test.ts` — the chart types this page must use (US 6.5).

Preconditions (common to all cases):

- A signed-in **Administrator** (or an **Observer** for the access case). A Requestor or a Reviewer has no dashboards.
- At least one submitted request per request type, and requests in **Under Review**, **Approved**, **Rejected** and
  **Withdrawn**, spread over the last twelve months and at least two business units (for example `${buA}` and `${buB}`).
  `npm run seed` creates such data locally.
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-6.1, ac1, dashboards, smoke
-->

# The five intake figures show with their titles and one "Data as of" line

The page must present the five required figures, each titled and read as a line or a pie, under one timestamp (US 6.1
AC1). The requirement asks the data to refresh at least daily.

Requirement: `US 6.1 AC1`.

## Steps

- Open **Dashboards → Intake volume**
  *Expected*: The **Intake volume** tab is selected.
  *Expected*: One **Data as of** line is shown above the charts, with a date and time.
- Read the first two charts
  *Expected*: **Requests submitted per month** is a line chart with **Month** on the x axis and **Requests** on the y axis;
  its description says "Requests submitted in each month of the range".
  *Expected*: **Requests per month** shows the rolling 12 months of the range, also as a line, with a readable month
  axis; its description says "The last 12 months of the range".
  *Expected*: Each chart's figures are also readable as text (a screen-reader table with the same months and counts).
- Read the split charts
  *Expected*: **By request type** is a pie with a legend naming every type and its count and share; a type whose key is
  unknown is shown as **Other**.
  *Expected*: **By business unit** is a pie with the units and their counts and shares, an unknown unit as **Other**.
  *Expected*: **Approval rate** is a pie of **Approved**, **Rejected** and **Withdrawn** with counts and shares.
- Compare a chart's total with the list of requests
  *Expected*: **Requests submitted per month** and **Requests per month** sum to the requests submitted in the range
  (the same as the request list's total, within the data's last refresh).
- Leave the page open and check **Data as of** later (for example the next day)
  *Expected*: The timestamp advances and the figures include requests submitted since the first load (at least daily
  refresh; the dev build may refresh sooner).

<!-- test
type: manual
priority: critical
tags: us-6.1, ac2, dashboards, filters
-->

# The date range, business unit and request type filters narrow the figures

The three filters must combine and reach every chart, and a range the server refuses must be explained on the field (US
6.1 AC2).

Requirement: `US 6.1 AC2`.

## Steps

- Open **Dashboards → Intake volume**
  *Expected*: The filters offer **Submitted from** and **Submitted to** (a date range) plus **Business unit** and
  **Request type**. On a phone they are behind **Filters**, in a bottom drawer.
- Set the range to the last month
  *Expected*: Every chart redraws for that range; the twelve-month chart still shows twelve months ending in the range.
- Choose **Business unit** = `${buA}`
  *Expected*: Only requests whose business unit is `${buA}` are counted in every chart, including the pies.
- Add **Request type** = **AI Initiative**
  *Expected*: The figures narrow again; the two filters and the range combine.
- Set **Submitted to** earlier than **Submitted from**
  *Expected*: The range field shows an error and **Export** is disabled; no chart shows a broken state.
- Set a range longer than 36 months
  *Expected*: The field shows "Choose a range of 36 months or less." and the charts keep their last valid figures.
- Clear the filters (on a phone, **Clear filters** then **Show results**)
  *Expected*: The default range (the last 12 months) and all units and types return.

<!-- test
type: manual
priority: critical
tags: us-6.1, ac3, dashboards, export
-->

# The intake figures export to CSV with the audited filters

The figures behind the charts must download as a CSV that matches what the screen shows (US 6.1 AC3).

Requirement: `US 6.1 AC3`.

## Steps

- Open **Dashboards → Intake volume** and select **Export**
  *Expected*: A file named `intake-volume-<YYYY-MM-DD>.csv` downloads; the browser does not open a print dialog.
- Set **Business unit** = `${buA}` and export again
  *Expected*: The new file reflects the filter.
- Open the CSV in a spreadsheet
  *Expected*: The first row is `Chart,Category,Requests`.
  *Expected*: The groups are **Submitted per month**, **Requests per month (last 12 months)** (twelve rows), **By request
  type**, **By business unit** and **Approval rate**.
  *Expected*: The row counts match the charts on screen; the text is readable (UTF-8, accented names intact).
- As an Administrator, open **Admin → Audit log**
  *Expected*: A **Dashboard exported** entry for **INTAKE_VOLUME** records the filters used and the row count.

Note: the requirement asks for CSV only; there is no PDF export of this dashboard (the request inventory's PDF is a
separate, documented gap, D-43).

<!-- test
type: manual
priority: critical
tags: us-6.1, access, dashboards
-->

# Only Administrators and Observers reach the intake figures

The dashboard is for the governance roles: an Administrator and an Observer see it, everyone else does not (US 6.1 AC2
"role-appropriate visibility"; RBAC).

Requirement: `US 6.1 AC2` (with US 5.2).

## Steps

- As `admin`, open **Dashboards**
  *Expected*: The menu and the tab bar offer **Intake volume**, **Approval aging** (Admins only), **Request inventory**
  and **Review areas**.
- As `observer`, open **Dashboards → Intake volume**
  *Expected*: The figures show; **Export** is available.
  *Expected*: There is no **Approval aging** tab.
- As `reviewerTech`, open `/dashboards/intake-volume`
  *Expected*: The page says **You don't have access to this page**; there is no dashboards entry in the menu.
- As `requester1`, open `/dashboards/intake-volume`
  *Expected*: The same no-access state; the menu has no dashboards entry.
