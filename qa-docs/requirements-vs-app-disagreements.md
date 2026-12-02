# Requirements vs app behaviour — disagreements

Where the DLR requirement pages (`requirements/mvp-requirements-2026-11-03.txt`, `requirements/routing-rules-2026-11-03.txt`) disagree with the behaviour the portal is built to show (`../ai-intake/docs/app-behavior.md`, `../ai-intake/docs/architecture.md`, `../ai-intake/docs/specs/*`).

This is a QA traceability aid, not a change request. It follows the order of trust in `requirements/README.md`: decisions in the application repository (`C1`–`C9`, `D17`–`D26`, `P1`–`P12`) override the requirement pages. Rows marked **DEV** are deliberate overrides; they are still disagreements a tester must know about because the requirement text says otherwise.

## How to read

| Type | Meaning |
| --- | --- |
| **DEV** | Deliberate deviation. A recorded decision (C/D/P) overrides the requirement. |
| **GAP** | Not implemented, or not yet built against the requirement (some are on the architecture cut list). |
| **TERM** | Naming, control type or structure differs; behaviour may be equivalent. |
| **UNV** | Unverified / assumption; the app makes a stated assumption or nothing proves the requirement. |

App-side references: `§x.y` is a section of `app-behavior.md`; `C#`/`D#`/`P#` are the decision IDs; `slice-N` is a feature spec under `../ai-intake/docs/specs/`.

## Summary

Rows are counted once, by the first (primary) type label. Combined labels (e.g. DEV/GAP) count under the first.

| Epic | Rows | DEV | GAP | TERM | UNV |
| --- | --- | --- | --- | --- | --- |
| 1. Intake / form / ID / dashboard | D-01 … D-18 | 12 | 3 | 2 | 1 |
| 2. STEP questionnaire | D-19 … D-26 | 4 | 2 | 2 | 0 |
| 3. Governance workflow | D-27 … D-32 | 3 | 1 | 2 | 0 |
| 4. Business value | D-33 … D-35 | 2 | 0 | 1 | 0 |
| 5. User & access | D-36 … D-41 | 5 | 1 | 0 | 0 |
| 6. Reporting | D-42 … D-45 | 1 | 2 | 0 | 1 |
| **Total** | **45** | **27** | **9** | **7** | **2** |
| Requirements internal contradictions | IC-01 … IC-04 | — | — | — | — |

---

## Epic 1 — Unified intake, form, Request ID, dashboard

### US 1.1 — Access Intake Portal

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-01 | AC2: the homepage shows **categorised** request types (AI Initiative, System Integration, Data Access, Technology Procurement). | The four types are seeded with `category: null` and `description: null`, so Home renders one unnamed group with names only; no category headings or descriptions. | GAP | `slice-2` ("Category and description … both are `null`"); `slice-3` §2 Home |
| D-02 | AC4: upon login the portal shows the user's **active requests**. | Home "Your requests" lists at most **5** active (not Approved/Withdrawn) requests; the full list is only on My requests. | DEV | `slice-3` §2; `§4.1` |
| D-03 | AC5: shows the **current workflow stage** and next required action for each active request. | Home and My requests show status chip, assigned owner (who must act next) and next action; there is no "workflow stage" value on those lists. Stage is visible only inside request detail (Reviews tab, by stage). | GAP / TERM | `§4.1`, `§4.5`, `§4.6`; `P5` |
| D-04 | AC6: responsive layout on desktop and corporate-managed devices. | The requester/reviewer screens are responsive, but every **admin configuration screen** shows a "Use a laptop or tablet" notice on a phone instead of a responsive layout. | DEV | `P9`; `§4.11`, `§4.14` |
| D-05 | AC7: portal load ≤ 3 s. NFR availability 99.5%. | Not measured; availability depends on the DXM gateway, whose outage > 15 min makes the portal answer 503 (documented risk). | UNV | `architecture.md` risks; §4.15 |

### US 1.2 — Create Request (form & fields)

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-06 | AC4: **each section** displays inline help text and field-level guidance. | Help text is empty for almost every field; only two KPI fields have `help`. Most sections show no inline guidance. | GAP | `slice-2` ("`help` is empty elsewhere") |
| D-07 | Form has no requester-entered request name; sections start at Problem Description. | Every request starts with a fixed required **Request name** field before the configured sections. | DEV | `P4`; `§4.1`, `§4.2` |
| D-08 | Section 2 **Primary Value Driver** is a **dropdown** (Cost Reduction, Revenue Growth, Risk Mitigation, Customer Experience). | It is a **multi-select of 6**: adds Productivity Impact and Strategic Alignment. | DEV | `C7`; `slice-2` business-value |
| D-09 | Section 2 has separate **Baseline Metric** and **Target Metric** fields (numeric + unit; target + date). | There are no separate Baseline/Target Metric fields in Business Value; both live inside the **KPI repeatable group** (Baseline Value, Target Value, Unit, Target Date). | DEV / TERM | `slice-2` KPI Definition |
| D-10 | Section 3 **Feasibility** is a mandatory section holding Systems Involved, Data Dependencies, Existing Reuse. | Feasibility has **no fields and is never shown**; Systems Involved, Data Dependencies and Existing Reuse Check became separate sections. | DEV / GAP | `slice-2` feasibility |
| D-11 | **Systems Involved** is a multi-select over the system register. | Free text. | DEV | `D22`; `C7`; `slice-2` |
| D-12 | **Existing Reuse Opportunities** is **not required** ("Long text + checkbox, Required No"). | Existing Reuse Opportunities is required unless "None identified" is Yes; the whole section is mandatory for every type. | DEV | `slice-2` existing-reuse-check |
| D-13 | **Third-Party Involvement** is "Boolean + vendor name if Yes" inside Risks. | Risks holds only the Yes/No; the vendor name moved to a separate **Vendor Information** section, which adds "Is this vendor already approved for use at DLR?". | DEV / TERM | `slice-2` vendor-information; `Routing` |
| D-14 | The form has no Vendor Information section. | New conditional **Vendor Information** section (shown when a third party is involved; always for Technology Procurement). | DEV | `Routing`; `slice-2` |

### US 1.3 — Single Request ID

The ID forming convention (2–3 char BU code, MMYY, 5-digit order, dashes) matches the app (`^[A-Z]{2,3}-\d{4}-\d{5,}$`). No disagreement. The only nuance: the business-unit code comes from the form's **Business Unit Alignment**, not the requester profile, which is consistent with the requirement's "Business Unit Alignment".

### US 1.4 — Request Status Dashboard & statuses

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-15 | Status set includes **Pending Approval** ("Reviewed; awaiting final approval decision"). | **Pending Approval is not used in Phase I** (no final approval step). | DEV / GAP | `C1`; `§7` |
| D-16 | US 3.1 flow: a **final approver** receives all outcomes and "decides manually. No auto-reject." | No final approver. A request is **Approved automatically** once every blocking step is Recommended / Not Applicable / Overridden. A single "Not recommend" **rejects at once** (an auto-reject). | DEV | `C1`, `C2`, `D19`, `D20`; `§5.2`, `§5.4` |
| D-17 | **Architecture Review** is a workflow status ("assigned to architecture team"). | "Architecture Review" is a derived status shown only while **Enterprise Architecture is the sole open step** in stage 10; otherwise it stays Under Review. | TERM | `§7` |
| D-18 | **Submitted** = "Submitted; pending routing". | Submitted is used only before a plan exists or when no rule matched; when a plan is built at submit the request goes straight to **Under Review**. | TERM | `§7`; `§4.4` |

---

## Epic 2 — STEP dynamic questionnaire

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-19 | US 2.1 AC1: STEP questions are **not shown by default**; they trigger from prior responses. | For an **AI Initiative** the "New AI solution" set is shown from the first load, driven by the **request type alone** (no prior response). The `has_ai` field that would carry an answer is hidden for this type. | DEV | `C8`; `slice-2` (`requestTypeIn ["ai-initiative"]`); `slice-3` |
| D-20 | New Vendor trigger: third party = Yes **AND vendor not in the approved vendor register**. | No vendor register (D22). Uses a direct question "Is this vendor already approved for use at DLR?" — trigger fires for **No or Not sure** (Not sure counts as Yes). | DEV | `C8`, `D22`; `slice-2` |
| D-21 | New Integration trigger: one or more systems are **not in the existing integration catalogue**. | No integration catalogue (D22). Uses a direct question "Does this need a new integration between systems?" — Yes/No/Not sure (Not sure counts as Yes). | DEV | `C8`, `D22`; `slice-2` |
| D-22 | External Data Exchange trigger reads **Data Dependencies** ("include external or cross-border transfer"). | Trigger reads a dedicated **Risk Assessment** question: "Will this solution involve external, third-party, or cross-border data transfer?". | TERM | `slice-2` risk-assessment; `Q24` |
| D-23 | STEP Data Fields include **Data Classification** (Public/Internal/Confidential/Restricted). | Not seeded as a STEP field. The same data is captured by Risk Assessment's **Data Sensitivity Classification**, and the Sensitive Data trigger reads that field. | GAP / DEV | `slice-2` ("PDF 2.2's 'Data Classification' is not seeded") |
| D-24 | **Geographic Scope** is a multi-select over a country/region list. | Free text. | DEV | `D22`; `slice-2` |
| D-25 | **Vendor Involvement Detail** = vendor name, contract status, procurement stage (one STEP field). | Split: vendor name in the Vendor Information section; contract status and procurement stage in the **New vendor** STEP set. | TERM | `slice-2` |
| D-26 | US 2.1 AC5: STEP trigger logic is configurable by admins **without a code deployment**. | Trigger/routing/SECTION editors are slice 8b (not built yet). The in-app **admin configuration screens** (request types, form sections, STEP questions, routing rules, stages, review areas, SLA policies) are scheduled for 4 December and scope is being finalized — do **not** log them as missing. Until then, slice 8a's admin editor covers only Settings, SLA policies and Review areas; triggers change by uploading a workbook-built release zip. | GAP (partial, planned 4 Dec) | `§4.11`; `slice-8a` |

---

## Epic 3 — Governance workflow

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-27 | US 3.1 AC4: when no rule matches, the **Governance Administrator** is notified. | All **Administrators** are notified (there is no separate Governance Administrator role). | TERM | `§5.6`, `§6` |
| D-28 | Routing dimension **Business Unit** (Finance, Operations, Customer, Technology). | No business-unit routing rule is seeded or observable; business unit is used for the Request ID, the report, and Observer scope, not routing. | GAP | `slice-2` routing rules; `§4.8` |
| D-29 | STEP Outcome "AI flagged → **AI Ethics Review**". | The review area is **CDO/AI** (`cdo-ai`), not "AI Ethics Review". | TERM | `C5`; `slice-2` review areas |
| D-30 | US 3.2 AC1: the reviewer queue is sorted **by submission date**. | Sorted **priority (High first), then submission date, oldest first**. The doc states this differs from PDF 3.2 AC1. | DEV | `§4.7` ("differs from PDF 3.2 AC1") |
| D-31 | US 3.2 AC3: reviewer has **four actions — Approve, Reject, Request Information, Add Recommendation**. | Five actions: **Recommend, Not recommend, Request Information, Add Recommendation, Not Applicable**. No Approve/Reject labels. | DEV / TERM | `C3`; `§4.6` |
| D-32 | Routing "Final Approval Matrix" (Governance Lead + owners, Steering Committee escalation). | Dropped. No final approval; automatic approval on all-recommend. | DEV | `C1`; `D19`; `slice-2` |

---

## Epic 4 — Business value

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-33 | **Strategic Alignment** is a multi-select of active strategic pillars/themes. | Free text. | DEV | `D22`; `slice-2` |
| D-34 | KPI **Baseline Value** and **Target Value** are each "Numeric + unit". | Both share a single **Unit** field per KPI (one unit for the whole KPI). | TERM | `slice-2` KPI group |
| D-35 | Primary Value Driver is a single dropdown (4 options). | Multi-select of 6 (duplicate of D-08; listed here because it also changes US 4.1 field behaviour). | DEV | `C7`; `slice-2` |

---

## Epic 5 — User & access management

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-36 | US 5.1 AC1: the **portal** integrates with the IdP using **SAML 2.0 or OIDC**. | The portal does not integrate SAML/OIDC itself; EasyDeploy auth middleware performs sign-in and DXM SSO returns the user. | DEV | `§5.9`; `architecture.md` §8 |
| D-37 | US 5.1 AC3: **business unit and job title** are synced from the IdP at login. | `/me` returns neither. Business unit comes from the form's Business Unit Alignment (D18); job title is not used and is left out of the report. | DEV / GAP | `D18`; `F3`; `§9` |
| D-38 | US 5.1 AC4 / US 5.2 AC1: **group memberships** are synced and used to assign roles automatically. | Roles come from **DXM attributes** (review areas, admin, observer) plus a user-email mapping; `/me` sends no Entra groups and no new group mappings are allowed. | DEV | `D17`, `D25`; `§4.13` |
| D-39 | US 5.1 AC6: failed authentication events are logged and surfaced to the Security Administrator. | The portal never sees sign-in events (they happen in the platform/middleware); no failed-auth logging exists in the portal. | GAP | `§4.13` Users tab ("the portal never sees sign-in events") |
| D-40 | US 5.2 Role Definitions: **Observer** has "no create or action permissions". | Observers are **still Requestors** (P1): they can create requests and act on their own, in addition to summary-only reads of their scope. | DEV | `P1`; `§2`, `§4.6` |
| D-41 | US 5.2 Role Definitions: **Reviewer** can "Approve, Reject, or Request Information". | Reviewer can Recommend, Not recommend, Request Information, Add Recommendation, Not Applicable (duplicate of D-31 for the role table). | DEV / TERM | `C3`; `§2` |

---

## Epic 6 — Reporting

| ID | Requirement | Actual app behaviour | Type | App source |
| --- | --- | --- | --- | --- |
| D-42 | US 6.2: the Approval Aging dashboard is accessible to the **Governance Manager and Administrator**. | Accessible to **Administrators only**; the Governance Manager (an Observer) is excluded because DLR's newer Observer list excludes reviewer performance and aging. | DEV | `C6`; `P8`; `§4.9` |
| D-43 | US 6.3: exportable to **CSV and PDF**. | CSV only. PDF export is first on the architecture cut list (not built). | GAP | `§4.8`, `§4.9`; `architecture.md` §18 |
| D-44 | US 6.4 report "Requestor" section: Name, Business Unit, **Contact Details** (job title from IdP). | Job title is left out of the report (no IdP value); business unit is the form value. The report shows no "contact details". | GAP | `F3`; `§9`; `§4.6` |
| D-45 | US 6.5: all charts include a **data-as-of timestamp**. | One "Data as of" line per **page** covers every chart on the tab; the doc states this is an assumption that DLR accepts. If not, per-chart captions are needed. | UNV | `§4.9` |

---

## Requirements internal contradictions (not app disagreements)

These are conflicts **inside** the requirement pages themselves. They matter when writing expected results, because the app cannot satisfy both readings.

| ID | Conflict | App's resolution | App source |
| --- | --- | --- | --- |
| IC-01 | US 3 preamble: reviews are "Recommended/Not recommended". US 3.2 AC3: reviewer actions are "Approve, Reject, Request Information, Add Recommendation". | Follows the preamble: Recommend / Not recommend / Request Information / Add Recommendation / Not Applicable. | `C3`; `§4.6` |
| IC-02 | US 1.2 Section 3 table: Existing Reuse "Required: **No**". Routing page: Existing Reuse Check is **Mandatory** for all four types. | Makes the section mandatory and the opportunities text required unless "None identified". | `slice-2` |
| IC-03 | US 3 preamble: a final approver "decides manually. **No auto-reject**". Status definitions and routing "Final Approval Matrix" also imply a final manual decision. | Removes final approval; auto-approves on all-recommend; a Not recommend rejects immediately (an automatic rejection). | `C1`, `C2`, `D19`, `D20` |
| IC-04 | US 1.1 AC4: "upon login … displays the user's active requests". US 1.4 AC1: the dashboard displays "all requests belonging to the logged-in user". | Home shows 5; My requests shows all. | `slice-3`; `§4.1`, `§4.5` |

---

## Method and sources

- Requirements: `requirements/mvp-requirements-2026-11-03.txt`, `requirements/routing-rules-2026-11-03.txt` (snapshot, source commit `5932f22f`).
- App behaviour: `../ai-intake/docs/app-behavior.md` (draft 16), decisions `C1`–`C9` (§1b) and `P1`–`P12` (§1).
- Architecture decisions: `../ai-intake/docs/architecture.md` (`D17`–`D26`, cut list §18).
- Configuration and built behaviour: `../ai-intake/docs/specs/slice-2-config-rules.md`, `slice-3-intake.md`, `slice-4`–`slice-10`.
- Order of trust per `requirements/README.md`: repository decisions override the requirement pages.

Notes:

- Rows marked **DEV** are the intended product behaviour. A test that asserts the requirement text verbatim would be a false failure; assert the app behaviour and cite the decision.
- App features with no requirement source (for example AI Council scoring, `slice-10a`) are additions, not disagreements, and are not listed here.
- Wording differences in message text (for example "these" vs "the following compliance questions") are not listed unless they change meaning.
