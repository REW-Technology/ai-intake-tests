<!-- suite
tags: us-4.1, business-value, kpi, intake, regression
-->

# US 4.1 — Capture Business Value

The requester must record structured business value and at least one measurable KPI before submitting any request type. The answers must reach the reviewer and the Scope Summary Report, and the fields must support both quantitative and qualitative input.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 4.1 AC1–AC4 and the Business Value/KPI field tables. Behaviour: `../ai-intake/docs/app-behavior.md` (C7), `../ai-intake/docs/architecture.md` (business value, KPIs, report), release-8 `sections.json` and `request-types.json`.

Effective behaviour in this release (C7, Q19, Q24, Q29):

- All four request types (AI Initiative, Data Integration, Data Access, Technology Procurement) include **Business Value** and **KPI Definition** as mandatory sections.
- **Primary Value Driver** is one required multi-select with six options; the per-driver fields show only when that driver is selected.
- The original "Customer Impact" driver is called **Customer Experience**.
- **Strategic Alignment** is free text describing the business unit's mission or DLR goals; there is no list of strategic pillars in Phase I.
- The KPI group is repeatable: **Add KPI** adds an entry, **Remove entry N** removes it, and at least one entry is required. Each entry has Metric Name, Baseline Value, Target Value, Unit, Target Date, Measurement Method and Metric Owner.
- Business Value fields mix quantitative controls (money/number) and qualitative controls (long text and selects); the KPI baseline and target are numeric with a separate unit.
- Business Value and KPIs are editable by the requester in Draft, Information Requested and Rejected; a change queues a new Scope Summary Report version.

Driver fields shown when the driver is selected:

| Driver | Fields |
| --- | --- |
| Revenue Growth | Revenue Impact (Increase/Protect), Estimated revenue value (number, $) |
| Productivity Impact | Productivity Impact Level (High/Medium/Low), FTE hours saved estimate (number, hours) |
| Cost Reduction | Estimated annual savings (number, $), Savings description (long text) |
| Risk Mitigation | Risk Mitigation Level (High/Medium/Low), Risk mitigation description (long text) |
| Customer Experience | Customer Impact Direction (Positive/Negative), Customer impact description (long text) |
| Strategic Alignment | Strategic Alignment (long text) |

Automation:

- `tests/api/us-4.1-business-value.test.ts` — AC1 (all request types include the mandatory sections and refuse submission with no driver/KPI), AC4 (the configured numeric/text/select shapes, the multi-driver union, unicode and line breaks kept in the stored answers, numbers stored as numbers, and the same values in the report) and AC3 (reviewer answers plus Business Value and both KPIs in the Scope Summary Report).
- `tests/api/request-types-completeness.test.ts` covers every driver's conditional fields for every request type; it and `tests/api/ai-initiative-completeness.test.ts` also keep the KPI missing/empty-entry and submit-blocking checks.
- `tests/ui/us-4.1-business-value.test.ts` — AC1/AC2/AC4 on the mocked UI: every driver shows/hides its fields, the KPI group adds/removes entries, and a missing KPI marks the section Incomplete and disables Submit.
- `tests/e2e/us-4.1-business-value-journey.test.ts` — AC1–AC4 end to end: submit with three drivers and two KPIs, then the reviewer reads Business Value and both KPI entries.
- `tests/e2e/ai-initiative-request-creation.test.ts` already covers the Business Value driver rendering and KPI add/remove during creation.
- Repo tests do not assert the report PDF for every driver; the US 4.1 API case covers the report for Revenue Growth, Risk Mitigation, Customer Experience, Strategic Alignment and two KPIs, plus the stored unicode/line breaks and numeric types.
- **Known defect:** deselecting a value driver keeps its hidden answer, so the old value reappears when the driver is reselected. `tests/ui/us-4.1-business-value.test.ts` pins this as a `test.fail`; remove the marker when it is fixed.

Preconditions (common to all cases):

- Signed in as `requester1` for intake and `reviewerTech` for review; use a request routed to Security Architecture (Confidential data) or an administrator if the reviewer has no area on it.
- `${portalUrl}` is the portal's canonical entry URL; local backend is `http://127.0.0.1:8080`.
- The live release is Release 8 with the field definitions above.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-4.1, ac1, ac2, mandatory, all-types, smoke
-->

# Business Value and at least one KPI are mandatory for every request type

No request may be submitted without a value driver and one complete KPI, whatever its type (US 4.1 AC1, AC2).

Requirement: `US 4.1 AC1`, `US 4.1 AC2`.

## Steps

- For each of **AI Initiative**, **System Integration**, **Data Access** and **Technology Procurement**, start a new request
  *Expected*: The stepper includes **Business Value** and **KPI Definition**, both mandatory.
- Leave **Primary Value Driver** empty and try to submit an otherwise complete request
  *Expected*: **Business Value** is Incomplete; the review lists **Primary Value Driver** and Submit is disabled.
- Select one driver but leave its fields empty
  *Expected*: Only that driver's fields are listed as outstanding; the other drivers' fields are not.
- Fill the driver fields but leave **KPI Definition** with no entry
  *Expected*: **KPI Definition** is Incomplete; Submit remains disabled and the API refuses with `422 SUBMIT_BLOCKED`.
- Add a KPI and leave **Metric Name** empty
  *Expected*: The entry's missing fields are listed as outstanding; Submit remains disabled.
- Fill every required Business Value and KPI field for each type and submit through the UI and the API
  *Expected*: Each type submits and returns a Request ID; the KPI order is the order the requester entered.
- Try to bypass the UI by calling `POST /api/drafts/{id}/submit` with the driver or KPI group omitted
  *Expected*: The API refuses with `422 SUBMIT_BLOCKED`; no request is created.

<!-- test
type: manual
priority: critical
tags: us-4.1, ac2, ac4, value-driver, conditional, smoke
-->

# Each value driver shows only its own quantitative and qualitative fields

The value driver must drive the visible fields, and each field must keep its numeric or text shape (US 4.1 AC2, AC4; C7).

Requirement: `US 4.1 AC2`, `US 4.1 AC4`.

## Steps

- Open **Business Value** before choosing a driver
  *Expected*: Only **Primary Value Driver** is shown; no Revenue, Productivity, Cost, Risk, Customer or Strategic fields are shown.
- Select **Revenue Growth**
  *Expected*: **Revenue Impact** (Increase/Protect) and **Estimated revenue value** (number with `$`) appear.
- Clear Revenue Growth, then select each remaining driver in turn
  *Expected*: **Productivity Impact Level** + **FTE hours saved estimate** (hours), **Estimated annual savings** (`$`) + **Savings description**, **Risk Mitigation Level** + **Risk mitigation description**, **Customer Impact Direction** (Positive/Negative) + **Customer impact description**, and **Strategic Alignment** appear only for their own driver.
- Select **Revenue Growth** and **Risk Mitigation** together
  *Expected*: Both sets show at once; clearing Revenue Growth hides only its fields and leaves Risk Mitigation's fields.
- Enter text in a long-text field and a number in a numeric field
  *Expected*: The number accepts only a number; the text retains the full qualitative answer, including line breaks and unicode.
- Remove a driver after filling its fields
  *Expected*: Its fields hide and its answers do not block submission; the remaining drivers' requirements stay.

<!-- test
type: manual
priority: critical
tags: us-4.1, ac2, ac4, kpi, repeatable, smoke
-->

# The KPI group repeats and records every KPI before submission

At least one KPI is required, and each KPI must capture its metric, baseline, target, unit, date, method and owner (US 4.1 AC2, AC4).

Requirement: `US 4.1 AC2`, `US 4.1 AC4`.

## Steps

- Open **KPI Definition**
  *Expected*: The empty group shows **Add KPI** and no entries.
- Select **Add KPI**
  *Expected*: **Entry 1** appears with Metric Name, Baseline Value, Target Value, Unit, Target Date, Measurement Method and Metric Owner.
- Add a second KPI
  *Expected*: **Entry 2** appears below Entry 1; both can be edited independently.
- Fill both entries with different metric names, baselines, targets, units, target dates, methods and owners
  *Expected*: Values stay on their own entry; **Baseline Value** and **Target Value** are numeric; **Target Date** accepts a date; **Metric Owner** offers people from the lookup.
- Remove Entry 2
  *Expected*: Entry 2 and its answers disappear; Entry 1 remains.
- Submit with Entry 1 only
  *Expected*: The request submits with one KPI; the reviewer and report show that KPI as KPI 1.
- Submit another request with two KPIs in a known order
  *Expected*: The reviewer sees both in that order; the Scope Summary Report labels them **KPI 1** and **KPI 2** and prints each field.
- Enter a non-numeric baseline or target, leave the unit empty, use an invalid owner or omit the target date
  *Expected*: The field is marked invalid or required; Submit is blocked until corrected.

<!-- test
type: manual
priority: critical
tags: us-4.1, ac3, review, report, smoke
-->

# The reviewer and the Scope Summary Report carry Business Value and every KPI

The governance reader must see the value case and the measurable KPIs without asking again (US 4.1 AC3).

Requirement: `US 4.1 AC3`.

## Steps

- Submit a request with Revenue Growth, Risk Mitigation, Customer Experience and Strategic Alignment, and two complete KPIs
- As `reviewerTech`, open the request's **Details**
  *Expected*: **Business Value** shows Primary Value Driver with all selected drivers, Revenue Impact and value, Risk Mitigation Level and description, Customer Impact Direction and description, and Strategic Alignment.
  *Expected*: **KPI Definition** lists Entry 1 and Entry 2 with Metric Name, Baseline Value, Target Value, Unit, Target Date, Measurement Method and Metric Owner.
- Open the request's **Summary report** and download the PDF
  *Expected*: The report has **Business Value**, **Target Outcome** and **KPIs** sections.
  *Expected*: The report prints the value answers and **KPI 1**/**KPI 2** with metric name, baseline, target, unit, target date, measurement method and metric owner.
- Change one Business Value answer and one KPI as the requester (for example during Information Requested), then save or resubmit
  *Expected*: The reviewer's Details shows the updated values; a new report version is prepared and includes the change.
- Clear a selected driver's required description and try to resubmit
  *Expected*: The request is blocked with the missing field; the previous report version remains available but is not replaced by an incomplete one.
- Open the report as an Observer without report permission
  *Expected*: The Observer sees the request summary but cannot open the Scope Summary Report (US 5.2).

<!-- test
type: manual
priority: high
tags: us-4.1, ac4, data-integrity, optional, boundaries
-->

# Business Value keeps quantitative and qualitative answers intact

The stored answers must preserve numbers, text, dates, references and unicode so later review and reporting are correct (US 4.1 AC4).

Requirement: `US 4.1 AC4`.

## Steps

- Submit a request with a large revenue value, an FTE-hours number, a savings description containing unicode and line breaks, a customer description, and a strategic alignment paragraph
- Reopen the request as the requester and as the reviewer
  *Expected*: Numbers are unchanged, descriptions retain their wording and line breaks, and the strategic alignment is the full text.
- Open the Scope Summary Report
  *Expected*: The same values are printed; numeric fields are formatted consistently and text is not truncated or escaped as markup.
- Reopen the draft and change only one driver's answer, then save
  *Expected*: The other drivers' answers and both KPIs remain unchanged; the changed field is the only difference.
- Deselect a driver, save, select it again and save
  *Expected*: The driver's previously entered values are cleared when deselected, and no stale value reappears for the newly selected driver.
  *Known defect*: The current build keeps the hidden value and shows it again on reselect; recorded as a `test.fail` in `tests/ui/us-4.1-business-value.test.ts`.
- Inspect the stored request through `GET /api/requests/{id}/answers` and the KPIs through the report data
  *Expected*: The answers contain the selected driver values and the `kpis` list in entry order; no numeric value is stored as a formatted string.
