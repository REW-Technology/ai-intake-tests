<!-- suite
tags: us-2.2, step, compliance, review, regression
-->

# US 2.2 — Capture Compliance Information

Every STEP answer collected at intake must be stored on the request, visible to the reviewer with the reason it was asked, included in the Project Scope Summary Report, and must block submission when a required STEP question is skipped unless an administrator explicitly overrides.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 2.2 AC1–AC3 and the STEP Data Fields table. Behaviour: `../ai-intake/docs/app-behavior.md`, `../ai-intake/docs/specs/slice-3-intake.md` (evaluation and submit), `slice-6b2` (ask and override) and `slice-7c` (Project Scope Summary Report).

STEP data captured in this release:

| Field | Control |
| --- | --- |
| Data Classification | Dropdown (Public / Internal / Confidential / Restricted) |
| Vendor Involvement Detail | Vendor name, contract status, procurement stage |
| AI Usage Description | Free text + AI type (Generative / Predictive / Decision automation) |
| Security Impact Assessment | Dropdown (None / Low / Medium / High) + justification text |
| Compliance Frameworks Applicable | Multi-select (GDPR, PCI-DSS, HIPAA, SOX, Internal Policy, Other) |
| Geographic Scope | Free text (countries/regions) |
| Data Residency Requirements | Yes/No + jurisdiction when Yes |

Automation:

- `tests/api/us-2.2-compliance-information.test.ts` — AC1 (STEP answers stored and read by a reviewer with their reasons), AC2 (the Scope Summary Report's PDF contains the STEP responses, and marks skipped ones as overridden), AC3 (outstanding STEP questions block submit, asking is recorded and not repeatable, an administrator override submits and records the reason, refusals for a non-STEP outstanding answer, no ask, a requester override or an administrator ask), and the STEP data-field shapes (invalid option, duplicate multi-select, wrong Yes/No, blank required answer, residency jurisdiction).
- `tests/ui/us-2.2-compliance-information.test.ts` — AC1 (the reviewer's Details tab shows each STEP set, reason and answers), AC3 (outstanding list, disabled Submit, Ask an administrator, administrator Override and submit, Incomplete marker).
- `tests/e2e/us-2.2-compliance-override-journey.test.ts` — AC3 end to end: requester asks, administrator overrides and submits, reviewer sees the STEP set and unanswered questions.
- `tests/e2e/us-3.2-reviewer-sees-submitted-request.test.ts` — AC1 through submit: the reviewer finds the request and reads its STEP answer and reason.

Preconditions (common to all cases):

- Signed in as `requester1` for intake; `reviewerTech` can view Security Architecture requests; `admin` is an Administrator and is never the requester of the draft being overridden.
- `${portalUrl}` is the portal's canonical entry URL.
- The request uses the live release; STEP triggers are described in `us-2.1-step-triggering.test.md`.
- Local Scope Summary Reports are generated a few seconds after the request reaches review; Dev/Prod take longer.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-2.2, ac1, step, review, smoke
-->

# STEP answers are stored and visible to the reviewer with their reason

Every answer collected by a triggered set must be saved against the request and readable by the reviewer, including why the set was asked (US 2.2 AC1).

Requirement: `US 2.2 AC1`.

## Steps

- Submit a complete AI Initiative with **Data Sensitivity Classification** = **Confidential**, **Security Impact Assessment** = **High**, a justification, an AI usage description and an AI type
  *Expected*: The request is submitted and gets a Request ID.
- As `reviewerTech`, open the request from the review queue
  *Expected*: The request detail shows the intake answers and a **STEP responses** area.
- Open the **Details** tab
  *Expected*: **New AI solution** and **Sensitive data** are listed with the same reason text shown to the requester.
  *Expected*: The stored AI usage description, AI type, Security Impact Assessment and justification are shown exactly as submitted.
- As `requester1`, open the same request
  *Expected*: The request is visible; STEP answers are read-only and match what was submitted.
- As a reviewer, open the request's answers through the API (`GET /api/requests/{id}/answers`)
  *Expected*: The response contains the triggered `stepSets` with `reasonText` and the answer values; no STEP question is silently dropped.

<!-- test
type: manual
priority: critical
tags: us-2.2, ac2, step, report, smoke
-->

# STEP responses appear in the Project Scope Summary Report

The auto-generated report must carry the STEP responses, so reviewers do not run a second data-gathering cycle (US 2.2 AC2; also US 6.4).

Requirement: `US 2.2 AC2`.

## Steps

- Submit a request that triggers **New AI solution** and **Sensitive data** and answer every required STEP question
- As `reviewerTech` or `admin`, open the request and its **Report** tab
  *Expected*: A Scope Summary Report version is prepared and then available to view or download as a PDF.
- Open the PDF
  *Expected*: It contains a **STEP responses** section, the name of each fired set and the reason it was asked.
  *Expected*: Each STEP question's label and the submitted answer are printed; the report does not show them as "Not answered".
- Change a displayed STEP answer through the app's edit rules (for example, during Information Requested) or wait for the request to change
  *Expected*: A new report version is generated with the new STEP answers.

<!-- test
type: manual
priority: critical
tags: us-2.2, ac3, step, submit, smoke
-->

# A skipped required STEP question is outstanding and blocks submission

If a required STEP question is missing, the system must flag it and prevent submission until it is answered or explicitly overridden (US 2.2 AC3).

Requirement: `US 2.2 AC3`.

## Steps

- Start an AI Initiative and set **Data Sensitivity Classification** = **Confidential**
- Fill every other required answer but leave **Security Impact Assessment** and **Justification** empty
- Save the draft and open **Review and submit**
  *Expected*: **Finish these before you submit** lists **Security Impact Assessment** and **Justification**.
  *Expected*: **Submit request** is disabled.
- Open the item from the outstanding list
  *Expected*: The Sensitive data set opens ready to answer.
- Answer both STEP questions and return to review
  *Expected*: The outstanding list is empty and **Submit request** is enabled.
- Remove one STEP answer, save and try to submit through the API
  *Expected*: The submit answers `422 SUBMIT_BLOCKED` with the missing STEP path and code `REQUIRED`; nothing is submitted.

<!-- test
type: manual
priority: critical
tags: us-2.2, ac3, step, override, admin
-->

# An administrator explicitly overrides and submits skipped STEP questions

The only way past a skipped STEP question is an explicit administrator override, recorded with a reason (US 2.2 AC3; P6/B95).

Requirement: `US 2.2 AC3`.

## Steps

- As `requester1`, leave the Confidential **Sensitive data** questions unanswered on an otherwise complete draft and open review
  *Expected*: **Ask an administrator** is shown next to the disabled **Submit request**.
- Select **Ask an administrator**, write what cannot be answered, and send
  *Expected*: The ask is recorded and shown on the review; a second ask before another save is refused.
- As `admin`, open the same draft review
  *Expected*: The requester's note is shown in read-only mode, and **Override and submit** is available.
- Select **Override and submit**, enter a reason and confirm
  *Expected*: The draft is submitted as the requester, gets a Request ID, and its fired review areas are engaged.
  *Expected*: The reason and the overridden items are recorded in the request history/audit; the requester does not see the administrator's reason in the notification.
- As `reviewerTech`, open the request
  *Expected*: The Sensitive data set is still shown, with the unanswered questions.
- Open the Scope Summary Report
  *Expected*: The skipped STEP answers read **Not answered (overridden by an Administrator)**.

<!-- test
type: manual
priority: important
tags: us-2.2, ac3, step, override, negative
-->

# Override is refused when it is not allowed

Override is a narrow exception: it cannot bypass non-STEP answers, cannot run without the requester's ask, and cannot be used by the requester (US 2.2 AC3).

Requirement: `US 2.2 AC3`.

## Steps

- Create a draft with a blank required non-STEP answer (for example **Business Problem**) and no STEP questions outstanding
  *Expected*: **Ask an administrator** is not offered; an API ask answers `409 STEP_OVERRIDE_NOT_ALLOWED`.
- Create a draft with a skipped STEP question but do not ask for help
  *Expected*: An administrator's override answers `409 STEP_OVERRIDE_NOT_ASKED`.
- As the requester, try to call the override on your own draft
  *Expected*: The action is refused; the requester cannot override their own request.
- As an administrator, complete the draft normally and submit
  *Expected*: Normal submit works; override is not needed and leaves no override audit entry.

<!-- test
type: manual
priority: important
tags: us-2.2, step, fields, validation
-->

# Every STEP data field is captured with the required shape

The STEP data table must be respected: the right controls, required flags and dependent fields (US 2.2 STEP Data Fields).

Requirement: `US 2.2 STEP Data Fields`.

## Steps

- Trigger **Sensitive data** and inspect the controls
  *Expected*: **Security Impact Assessment** is a single choice of None, Low, Medium, High; **Justification** is free text. Both are required.
- Trigger **External data transfer** and inspect the controls
  *Expected*: **Geographic Scope** is text; **Compliance Frameworks Applicable** is a multi-select of GDPR, PCI-DSS, HIPAA, SOX, Internal Policy, Other; **Data Residency Requirements** is Yes/No.
  *Expected*: selecting **Yes** shows a required **Jurisdiction** text; selecting **No** hides and does not require it.
- Trigger **New vendor** and inspect the controls
  *Expected*: **Vendor name** is captured in Vendor Information; **Contract status** and **Procurement stage** are captured in the set and required.
- Trigger **New AI solution** and inspect the controls
  *Expected*: **AI Usage Description** is free text; **AI type** offers Generative, Predictive and Decision automation; both are required.
- Submit invalid values through the API for the STEP questions (for example an option outside the list, a duplicate multi-select value, or a wrongly typed Yes/No)
  *Expected*: The evaluation reports a field error such as `VALUE_INVALID` for the STEP path; the answer is not silently accepted.
- Leave each required STEP field empty in turn
  *Expected*: Each is reported as outstanding on its STEP set, with the set's key as the item, and blocks submit.

<!-- test
type: manual
priority: important
tags: us-2.2, ac1, report, access
-->

# STEP responses are only shown to those allowed to see the request and its report

Compliance context is sensitive; the reviewer view and the report must follow the request's access rules (US 2.2 AC1/AC2).

Requirement: `US 2.2 AC1`, `US 2.2 AC2`.

## Steps

- As a reviewer of the request's area, open the request and its **Report** tab
  *Expected*: The STEP answers and the report are visible.
- As an administrator, open the request and its report
  *Expected*: Both are visible.
- As `requester1`, open your own submitted request
  *Expected*: The request's details show the answers; the Scope Summary Report tab is not offered (a requester cannot read the report).
- As a reviewer from an unrelated area, try to open the request by URL
  *Expected*: The request is not found or is refused, as with any request outside the reviewer's scope.
- As an Observer, try to open the request's answers or report
  *Expected*: Only the limited Request Summary is available; the STEP answers and the report are not.
