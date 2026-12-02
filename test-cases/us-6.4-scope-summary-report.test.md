<!-- suite
tags: us-6.4, scope-report, pdf, reviews, regression
-->

# US 6.4 — Project Scope Summary Report

Every request gets a structured Project Scope Summary Report: generated when it reaches **Under Review**, regenerated
when a key field changes, downloadable as a PDF, and readable by Reviewers and Administrators only.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 6.4 AC1–AC4 and the report's
contents table. Behavior: `../ai-intake/frontend/src/pages/RequestDetailPage/ScopeReportTab.tsx` and
`../ai-intake/backend/src/main/java/com/dlr/intake/reporting/internal` (`ScopeReportController`, the report model and
the PDF renderer).

Automation:

- `tests/api/us-6.4-scope-summary-report.test.ts` — AC1 (the first version at **Under Review**, with every report
  section), AC2 (a key-field edit adds a version with **Answers edited**; a non-key edit does not), AC3 (the PDF's name,
  header, `inline`/`attachment` dispositions) and AC4 (the access matrix: the reviewer of the request and an
  Administrator; the requester and an Observer are refused; Retry is an Administrator's).
- `tests/ui/us-6.4-scope-summary-report.test.ts` — the **Summary report** tab between Attachments and History, the
  latest and earlier versions with **View**/**Download**, the not-yet, preparing and failed states, **Retry** for an
  Administrator only, and the requester's missing tab, at web, tablet and phone widths with a mocked backend.
- `tests/e2e/us-6.4-scope-report-journey.test.ts` — a requester submits, the reviewer opens the generated PDF from the
  real backend, and the requester has no report tab.
- `test-cases/us-6.5-visualisation-standards.test.md` — not applicable (the report is a document, not a chart).

Preconditions (common to all cases):

- `requester1` owns a request that can reach **Under Review** (submit an **AI Initiative** with **Data Sensitivity
  Classification** = **Confidential**, routed to **Security Architecture**).
- `reviewerTech` reviews Security Architecture; `admin` is an Administrator; `observer` has the Observer role.
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-6.4, ac1, scope-report, smoke
-->

# The report is generated when the request reaches Under Review

Before review the tab explains that there is no report yet; on submission the application generates version 1 (US 6.4
AC1).

Requirement: `US 6.4 AC1`.

## Steps

- As `requester1`, submit a request that stops at **Submitted** (not yet **Under Review**), for example one whose data
  sensitivity keeps it out of the immediate review routing
  *Expected*: The status is **Submitted**.
- As `reviewerTech` (or `admin`), open that request, then **Summary report**
  *Expected*: The tab is offered and says **The report is generated when the request reaches Under Review.**; there is
  no **View** or **Download**.
- Let the request reach **Under Review** (use the Confidential AI Initiative from the preconditions, or route the
  submitted one)
  *Expected*: The status becomes **Under Review**.
- As `reviewerTech`, open the request, then **Summary report**
  *Expected*: The tab sits between **Attachments** and **History**.
  *Expected*: While generating, it says **The report is being prepared. This takes about a minute.** and asks again by
  itself.
  *Expected*: Within a few minutes it shows **Version 1, generated <date and time>** with the reason **Request reached
  Under Review**, and **View** and **Download**.
- Open the report with **View**
  *Expected*: The PDF opens in a new browser tab.
- Read the PDF's sections
  *Expected*: **Project Scope Summary Report**, **Request Identity** (ID, name, submission date, current status),
  **Requestor** (name, business unit), **Business Problem** (problem, current state, desired outcome), **Target
  Outcome** (expected value, strategic alignment), **Business Value**, **KPIs** (name, baseline, target, target date,
  method, owner), **Risk Assessment** (data sensitivity, compliance concerns, STEP responses summary), **Funding**
  (source, cost, timeline), **Required reviews** (routing, pending and completed), **Architecture Review Outcome**
  (reviewer, decision, comments, date) and **Current Status** (status, last updated, outstanding actions).
  *Expected*: Empty optional sections say so rather than disappearing silently.

Note: D-44 — the requirement lists **Contact Details** under Requestor; DXM does not provide a business unit/job title
and the report does not add a contact field. Record this as a documented gap, not a defect.

<!-- test
type: manual
priority: critical
tags: us-6.4, ac2, scope-report, regeneration
-->

# A key-field update adds a version with its reason; a non-key update does not

The application must regenerate the report when a key field changes, and keep the earlier versions (US 6.4 AC2).

Requirement: `US 6.4 AC2`.

## Steps

- As `reviewerTech`, note the request's report version and open **Summary report**
  *Expected*: Version 1 is shown.
- As `requester1`, edit the request's **Business Problem** (a key field) and save
  *Expected*: The request's history records the edit.
- As `reviewerTech`, reopen **Summary report**
  *Expected*: **A new version is being prepared after changes on <date and time>** appears.
  *Expected*: Soon **Version 2, generated <date and time>** replaces it with the reason **Answers edited**.
  *Expected*: **Earlier versions** lists **Version 1** with the reason **Request reached Under Review** and its own
  **Download**.
- Open **Version 2** and read the **Business Problem** section
  *Expected*: It shows the edited text.
- As `requester1`, edit a non-key field (for example the internal cost centre, if the form offers it) and save
  *Expected*: No new version is prepared; the latest version's date and number stay the same.
- As `requester1`, reply to a reviewer's information request, or as the reviewer change a review's decision
  *Expected*: A new version follows with the matching reason (**Review updated**, **Status changed** or **Request
  relaunched**) and the previous ones remain under **Earlier versions**.

<!-- test
type: manual
priority: critical
tags: us-6.4, ac3, scope-report, pdf
-->

# The report exports as a PDF, inline for reading and attached for saving

The report must be downloadable as a PDF, and the file must be a real PDF with the request's name (US 6.4 AC3).

Requirement: `US 6.4 AC3`.

## Steps

- On **Summary report**, select **View**
  *Expected*: A new browser tab shows the PDF, not a JSON or HTML page.
  *Expected*: The address ends `/api/requests/<id>/scope-report/versions/<n>/content?disposition=inline`.
- Select **Download**
  *Expected*: A file named `<Request ID>-scope-summary-<YYYY-MM-DD>.pdf` is saved.
  *Expected*: The address uses `disposition=attachment`.
- Open the saved file with a PDF reader
  *Expected*: It opens without errors; the pages are readable and the sections and values match the request.
  *Expected*: The header shows the request's ID and name and the generation date.
- Use **Earlier versions → Download** on version 1
  *Expected*: That earlier PDF downloads with its own version's content.

<!-- test
type: manual
priority: critical
tags: us-6.4, ac4, scope-report, access, rbac
-->

# Only Reviewers and Administrators read the report; a failure is retried by an Administrator

The report holds STEP, compliance, risk and funding data, so it is not for Requestors or Observers; a failed generation
is visible and an Administrator can try again (US 6.4 AC4).

Requirement: `US 6.4 AC4`.

## Steps

- As `reviewerTech` (a reviewer of the request) and as `admin`, open the request
  *Expected*: The **Summary report** tab is shown and the PDF opens.
- As a reviewer of a different area who cannot see the request
  *Expected*: The request answers "no access"; the report is not reachable.
- As `observer`, open the request (the Request Summary) and try `/requests/<id>?tab=scopeReport`
  *Expected*: No report tab; the summary view is shown, not the report.
- As `requester1` (the request's owner), open the request
  *Expected*: No **Summary report** tab (on a phone, no such option in the **Show** select).
  *Expected*: Calling `/api/requests/<id>/scope-report` directly answers 403.
- Force a failed generation (the environment owner can stop the renderer or use a request whose render fails)
  *Expected*: The tab says **The latest version could not be generated. Administrators have been told.**
  *Expected*: As `admin`, a **Try again** button is offered; selecting it shows **The report will be generated again in
  about a minute** and a new version follows.
  *Expected*: As `reviewerTech`, the message shows but there is no **Try again**.
  *Expected*: **Try again** on a report that is not failed answers a conflict (no new version), and an Observer cannot
  call the retry endpoint at all.

Note: a requester calling a report endpoint for a request they do not own gets the same "not found" as a missing
request, so its existence is not revealed.
