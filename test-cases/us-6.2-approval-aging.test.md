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
  empty states), the area/business-unit filters, the "Admins only" chip and the role checks, at web, tablet and phone
  widths with a mocked backend.
- `tests/e2e/us-6.2-approval-aging-journey.test.ts` — the Administrator journey on the real backend (read the figures,
  export the late steps) and the Observer refusal.
- `tests/ui/us-6.5-visualisation-standards.test.ts` — the chart types this page must use (US 6.5).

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
