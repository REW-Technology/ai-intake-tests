<!-- suite
tags: us-6.2, dashboards, reporting, sla, regression
-->

# US 6.2 — Approval Aging Dashboard

The approval aging dashboard shows how long requests wait at each stage: the average approval duration per month, the
pending approvals' aging, and the average days by reviewer and by workflow step, with the steps past their SLA
highlighted and their CSV export.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 6.2 AC1–AC3. Behavior:
`../ai-intake/frontend/src/pages/DashboardsPage` and `../ai-intake/backend/src/main/java/com/dlr/intake/reporting`
(`DashboardsController`), plus the SLA timers in `../ai-intake/backend/src/main/java/com/dlr/intake/sla`.

Automation:

- `tests/api/us-6.2-approval-aging.test.ts` — AC1 (a routed step counted by reviewer and stage, the late-step page sorted
  by days overdue, its fields and area filter), the CSV export (the late steps, with its filename, columns and audit
  entry) and AC3 (Administrators only, for every other role a no-access state).
- `tests/ui/us-6.2-approval-aging.test.ts` — AC1 (the four charts as tables, the "Overdue · N working days" chip and the
  empty states), the area/business-unit filters, the "Admins only" chip and the role checks; the data volumes (a single
  month/reviewer, twelve months, many reviewers and stages); the late steps' server paging and a filter resetting it to
  page one; the **Export** request and its failure; and a failed load with **Try again**, at web, tablet and phone
  widths with a mocked backend. It also holds the known-defect regression for **Pending aging** breaking its line into
  scatter-like dots at months with no open requests (`test.fail`; remove the marker when the chart fix lands).
- `tests/e2e/us-6.2-approval-aging-journey.test.ts` — the Administrator journey on the real backend (read the figures,
  export the late steps) and the Observer refusal.
- `tests/ui/us-6.5-visualisation-standards.test.ts` — the chart types this page must use (US 6.5).
- `tests/api/us-3.2-architecture-review.test.ts` — the Request Information pause/resume moves the step's unmet due dates by the paused working time (AC5).

Preconditions (common to all cases):

- A signed-in **Administrator**. A Reviewer, Requestor or Observer cannot open this dashboard (AC3; D-42: the DLR
  Observer list excludes reviewer performance, so the requirement's "Governance Manager" maps to Administrator).
- At least two requests **Under Review**, one routed to **Security Architecture** and one to **Legal**, with steps whose
  first response or decision is past its SLA, so **Open steps past their SLA** is not empty. `npm run seed` plus a request
  submitted with **Data Sensitivity Classification** = **Confidential** gives this locally.
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.
- Reminder emails (AC2) need the Dev shared mailbox per `qa-docs/qa-access-and-testing.md`.

<!-- test
type: manual
priority: critical
tags: us-6.2, ac1, dashboards, smoke
-->

# The four aging charts and the late steps show, each late step in red with its working days

The page must show the four required figures as lines and bars, and mark every step past its SLA in red with the number
of working days as text, not colour alone (US 6.2 AC1).

Requirement: `US 6.2 AC1`.

## Steps

- As `admin`, open **Dashboards → Approval aging**
  *Expected*: The **Approval aging** tab is selected and the **Admins only** chip is shown beside it.
  *Expected*: One **Data as of** line is shown.
- Read the trend charts
  *Expected*: **Average approval duration** is a line chart with **Month** and **Working days**; its figures are also a
  screen-reader table.
  *Expected*: **Pending aging** is a line chart of the days outstanding over time.
- Read the snapshot charts
  *Expected*: **Aging by reviewer** is a bar chart whose rows name each reviewer (an unassigned step says
  **Unassigned**) and the average **Working days**.
  *Expected*: **Aging by stage** is a bar chart naming each stage (a numbered stage as **Stage 20**) and the average.
- Read **Open steps past their SLA**
  *Expected*: Every late step shows its **Request ID**, request name, review area, assignee, target
  (**First response** or **Decision**), due date and overdue working days.
  *Expected*: Each late row's chip is red and says **Overdue · N working days**; the number is text, so the row is
  understandable without colour.
  *Expected*: Rows are ordered with the most overdue first.
- Choose **Review area** = **Security Architecture**
  *Expected*: The charts and the late steps narrow to that area; choosing a **Business unit** narrows them too.
  *Expected*: Changing the date range changes the charts but not the late-step list (it is a snapshot of today's SLA).
- Choose a review area with no late steps
  *Expected*: **No review steps are past their due date** is shown, not an error.

<!-- test
type: manual
priority: high
tags: us-6.2, ac1, dashboards, visual, regression
-->

# Pending aging stays one line when some month ends have no open requests

**Pending aging** is a line over time. At a month end with no open requests the value is empty, but that gap must not
split the line into isolated dots that read as a scatter chart (US 6.2 AC1; US 6.5 AC1: a time series is a line).

Requirement: `US 6.2 AC1`, `US 6.5 AC1`.

## Steps

- As `admin`, open **Dashboards → Approval aging** over a range where some month ends have open requests and others none
  *Expected*: **Pending aging** draws one continuous line from the first month with a value to the last.
  *Expected*: A month with a value never shows as a lone dot separated from the line.
  *Expected*: The screen-reader table still lists every month, with **–** for the months with no open requests.
- Read **Average approval duration** over the same range
  *Expected*: The same single-line rule holds.

Note: this is a known defect; `tests/ui/us-6.2-approval-aging.test.ts` records it as a `test.fail` regression until the
chart fix lands.

<!-- test
type: manual
priority: critical
tags: us-6.2, ac1, dashboards, export
-->

# The late steps export to CSV with the columns on screen

The late steps must download as the CSV the governance team works from (US 6.2 AC1; the export itself is an
application capability beyond the story's ACs).

Requirement: `US 6.2 AC1` (the late steps), export as built.

## Steps

- Open **Dashboards → Approval aging** and select **Export**
  *Expected*: A file named `open-steps-past-sla-<YYYY-MM-DD>.csv` downloads.
- Filter **Review area** = **Security Architecture** and export again
  *Expected*: The file contains only that area's late steps.
- Open the CSV
  *Expected*: The first row is `Request ID,Request name,Review area,Assigned to,Target,Due (UTC),Overdue (working days)`.
  *Expected*: Every row on screen appears once, with the same due date and working days.
- As an Administrator, open **Admin → Audit log**
  *Expected*: A **Dashboard exported** entry for **APPROVAL_AGING** records the area and business-unit filters and the
  row count.

Note: the story asks for no export; the application adds the CSV of the late steps. There is no PDF export of this
dashboard.

<!-- test
type: manual
priority: critical
tags: us-6.2, ac2, dashboards, email, sla
-->

# A reviewer with an overdue step receives the configured reminder email

The application must remind reviewers whose steps are past their SLA, at the configured frequency (US 6.2 AC2).

Requirement: `US 6.2 AC2`.

## Steps

- As `reviewerTech`, confirm a routed **Security Architecture** step whose first response or decision is past its SLA
  *Expected*: The step is in **Open steps past their SLA** on the Approval aging dashboard.
- Wait for the next reminder run (the local runner fires on the configured interval; the Dev environment has its own
  schedule)
  *Expected*: `reviewerTech`'s shared mailbox receives a reminder naming the request and the overdue working days.
  *Expected*: The email links to the request.
- Reply or decide on the step
  *Expected*: The step leaves **Open steps past their SLA**, and no further reminder is sent for it.
- Change the reminder frequency in the configuration and restart the runner
  *Expected*: Reminders follow the new frequency.

Note: this is a timer feature; it is proven in the app's SLA tests and walked here. Do not wait in a single test run
longer than the configured interval; ask the environment owner for the schedule.

<!-- test
type: manual
priority: critical
tags: us-6.2, ac3, dashboards, access
-->

# Only Administrators reach the approval aging dashboard

The requirement allows the governance roles only; DLR's mapping is an Administrator (US 6.2 AC3).

Requirement: `US 6.2 AC3`.

## Steps

- As `admin`, open **Dashboards**
  *Expected*: **Approval aging** is offered, with the **Admins only** chip.
- As `observer`, open **Dashboards → Intake volume**
  *Expected*: There is no **Approval aging** tab.
- As `observer`, open `/dashboards/approval-aging`
  *Expected*: The page says **You don't have access to this page**; no figures are shown.
- As `reviewerTech`, open `/dashboards/approval-aging`
  *Expected*: The same no-access state.
- As `requester1`, open `/dashboards/approval-aging`
  *Expected*: The same no-access state; no dashboards entry in the menu.

<!-- test
type: manual
priority: critical
tags: us-6.2, ac2, sla, pause, escalation, working-days
-->

# The SLA clock pauses for information and escalation follows the configured targets

Due dates are working days, the clock stops while the requester answers, and a late step escalates per its policy (US 6.2 AC2; Spec 5.7/5.8).

Requirement: `US 6.2 AC2`, SLA policies.

## Steps

- Submit a request whose step has an SLA policy and note its **First response due** and **Decision due** dates
  *Expected*: Both dates are working days after the step starts; non-working days from **Admin → Business units and calendar** are skipped.
- As the reviewer, **Request Information** and leave the question open for at least one working day
  *Expected*: The step becomes **Additional information needed**; its SLA clock pauses and the request is **Information Requested**.
- As the requester, reply
  *Expected*: The step resumes; its unmet due dates move later by the paused working time, and the pause is not counted as overdue.
- Leave a step past its first-response target
  *Expected*: It shows **Overdue** in the queue and in **Open steps past their SLA** with its overdue working days.
- Let the policy's escalation target pass
  *Expected*: The request's priority becomes **High** and the area's escalation contact (or the Administrators when none) is notified once; a second escalation is refused.
- Add a non-working day to the calendar that falls before an open step's due date
  *Expected*: The existing due date does not move; a newly started or resumed step uses the new calendar.

<!-- test
type: manual
priority: high
tags: us-6.2, ac1, dashboards, data-volume, pagination
-->

# The charts and late steps hold with little or a lot of data

The figures must read correctly for a single reviewer or stage and for a full year with many of each, and the late steps
must page when there are more than a screenful (US 6.2 AC1).

Requirement: `US 6.2 AC1`.

## Steps

- In a period with one approval and one open step, open **Dashboards → Approval aging**
  *Expected*: A month with no approvals shows **–** in the table (not zero); a month with a real zero shows **0**.
  *Expected*: A step with no reviewer says **Unassigned**; a stage with no name says **Stage N**.
- Widen the range to twelve months with many reviewers and stages
  *Expected*: **Average approval duration** and **Pending aging** list every month; the values are one decimal.
  *Expected*: **Aging by reviewer** and **Aging by stage** list every reviewer and stage, two reviewers with the same
  name kept apart.
- With more than ten late steps, open **Open steps past their SLA**
  *Expected*: The table shows ten rows and a **Next page** control; **Next page** asks the server for the next page and
  shows the next steps. **Previous page** returns.
  *Expected*: The order is most overdue first; a one-day step says **Overdue · 1 working day** (singular).
- Go to a later page, then choose **Review area** or **Business unit**
  *Expected*: The list goes back to its first page for the new filter.
  *Expected*: Changing the date range changes the charts but not the late-step list.
- Repeat at phone width
  *Expected*: The late steps are cards with the same fields; paging works under the cards.

<!-- test
type: manual
priority: high
tags: us-6.2, ac1, dashboards, export, error
-->

# Export failures and load failures are reported

The late-step export must follow the filters on screen and report a failure; a failed figures load must offer a retry
(US 6.2 AC1, export as built).

Requirement: `US 6.2 AC1`.

## Steps

- Choose **Review area** = **Security Architecture** and **Business unit** = `${buA}`, set a range, then select **Export**
  *Expected*: The CSV is asked for with the area and unit and without the date range (the late steps are "late now").
- Make the export fail and select **Export** again
  *Expected*: **The export could not be made. Try again.** is shown and the table stays as it was.
- Make the aging figures' request fail and reload the page
  *Expected*: **This part of the page could not be loaded.** with **Try again**; the late steps still load from their
  own request.
- Let the figures answer and select **Try again**
  *Expected*: The four charts load with the one **Data as of** line.
