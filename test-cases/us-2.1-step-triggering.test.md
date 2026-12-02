<!-- suite
tags: us-2.1, step, compliance, triggering, regression
-->

# US 2.1 — Dynamic STEP Triggering

Compliance and security questions (STEP) must appear only when earlier intake answers make them relevant, be evaluated while the requestor moves through the form, state why they appeared, and be configurable by administrators without a code deployment.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 2.1 AC1–AC5 and the STEP Trigger Conditions table. Configuration: `../ai-intake/backend/src/main/resources/config/release-8/step-sets.json`; evaluation: `../ai-intake/docs/specs/slice-3-intake.md` and `../ai-intake/docs/app-behavior.md`. The live release used by the tests is release 8.

The STEP sets in this release are:

| Trigger | Condition | Form item |
| --- | --- | --- |
| New Vendor | Third-Party Involvement = Yes **and** vendor not already approved (No / Not sure) | **New vendor**: Contract status, Procurement stage |
| New Integration | Will it connect to other systems … = Yes or Not sure | none; adds the Enterprise Architecture review |
| Sensitive Data | Data Sensitivity Classification = Confidential or Restricted | **Sensitive data**: Security Impact Assessment, Justification |
| New AI Solution | Request Type includes AI (the AI Initiative type, or has_ai = Yes) | **New AI solution**: AI Usage Description, AI type |
| External Data Exchange | External, third-party or cross-border data transfer = Yes | **External data transfer**: Geographic Scope, Data Residency Requirements, Jurisdiction (when yes), Compliance Frameworks |
| High funding | Estimated annual cost above the funding threshold, or the cost grows with use | none; adds the Finance review |

Automation:

- `tests/api/us-2.1-step-triggering.test.ts` — AC1 (a clean request fires nothing), AC3 (each fired set carries its configured reason and section position), AC5 (the six trigger definitions are administrator-editable release content, not code; a requester cannot read them). The per-condition branches and the zero-question routing are in `tests/api/request-types-completeness.test.ts`.
- `tests/api/admin-config-draft.test.ts` — AC5: an Administrator copies the live release into a draft, changes a setting, validates and dry-runs it, and discards it without publishing; the draft carries `step-sets.json`. It also pins D-26 (there is no per-STEP-set editor endpoint; sets travel through the workbook upload) and that a requester is refused.
- `tests/ui/us-2.1-step-triggering.test.ts` — AC1/AC2 (no set before a trigger, Confidential/Restricted fires Sensitive data live and Internal clears it), AC3/AC4 (four sets at once, each with its reason and questions), AC1 (the approved-vendor branch of New Vendor).
- `tests/e2e/ai-initiative-request-creation.test.ts` — AC4 through the real app and backend (several sets at once, one trigger clearing).
- `tests/e2e/us-3.2-reviewer-sees-submitted-request.test.ts` — the Sensitive data set through submit and the reviewer view.

Preconditions (common to all cases):

- Signed in as `requester1` with the Requestor role; administrators use the `admin` persona.
- `${portalUrl}` is the portal's canonical entry URL.
- The live release is the one the form shows; the trigger definitions are those in the release's `step-sets.json`.
- A clean request means: Data Sensitivity Classification = **Internal**, External data transfer = **No**, Third-Party Involvement = **No**, has_ai = **No** (for a non-AI type), no new integration, and a capped cost under the funding threshold.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-2.1, ac1, step, smoke
-->

# STEP sets stay hidden until their trigger

Compliance questions must not be shown by default; only a matching answer brings them in. The AI Initiative is the one type whose **New AI solution** set fires from the type alone (US 2.1 AC1).

Requirement: `US 2.1 AC1`.

## Steps

- Start a **Data Access** request from _Home_
  *Expected*: The form shows its sections but no **Sensitive data**, **New vendor**, **External data transfer** or **New AI solution** item.
- Open **Risk Assessment** and set **Data Sensitivity Classification** = **Internal**; set the transfer and third-party questions to **No**
  *Expected*: No STEP item appears.
- Start an **AI Initiative** request
  *Expected*: **New AI solution** is present from the first load, before any answer, because the request type itself includes AI.
  *Expected*: No **Sensitive data**, **New vendor** or **External data transfer** item is shown.
- In the AI Initiative, choose **Third-Party Involvement** = **Yes**
  *Expected*: **Vendor Information** and **New vendor** appear (the vendor is not yet known to be approved).
- Set **Data Sensitivity Classification** = **Internal** and **External data transfer** = **No**
  *Expected*: **Sensitive data** and **External data transfer** remain absent.

<!-- test
type: manual
priority: critical
tags: us-2.1, ac2, step, smoke
-->

# Trigger conditions are evaluated in real time as the requestor answers

The form must react to each answer without a save, reload or navigation (US 2.1 AC2).

Requirement: `US 2.1 AC2`.

## Steps

- In an AI Initiative, open **Risk Assessment** and choose **Data Sensitivity Classification** = **Confidential**
  *Expected*: **Sensitive data** appears in the section list immediately, without saving.
- Open **Sensitive data**, then return to **Risk Assessment** and choose **Internal**
  *Expected*: **Sensitive data** disappears from the section list immediately.
- Choose **Restricted**
  *Expected*: **Sensitive data** appears again.
- Choose **External data transfer** = **Yes**
  *Expected*: **External data transfer** appears; the Risk Assessment shows the transfer detail questions (countries, third parties, residency).
- With **Data Residency Requirements** = **Yes** in the set, change it to **No**
  *Expected*: the **Jurisdiction** question is hidden; with **Yes** it returns.
- Choose **Third-Party Involvement** = **Yes**, then in **Vendor Information** set the approved-vendor answer to **No**, **Not sure**, then **Yes**
  *Expected*: **New vendor** appears for **No** and **Not sure**, and disappears for **Yes**.
- Type an answer in another section and jump away and back
  *Expected*: the triggered sets and the typed answer are preserved.

<!-- test
type: manual
priority: critical
tags: us-2.1, ac3, step, usability
-->

# Each triggered set states why its questions are required

When a set appears, the requestor must be told the cause in plain language (US 2.1 AC3). The wording comes from the release configuration.

Requirement: `US 2.1 AC3`.

## Steps

- Open **New AI solution** in an AI Initiative
  *Expected*: It says **Because this includes an AI solution, the following questions are required.**
- Trigger **New vendor** and open it
  *Expected*: It says **Because you identified a new vendor, the following compliance questions are required.**
- Trigger **Sensitive data** and open it
  *Expected*: It says **Because this involves confidential or restricted data, the following questions are required.**
- Trigger **External data transfer** and open it
  *Expected*: It says **Because this involves external, third-party or cross-border data transfer, the following questions are required.**
- Submit a clean request with a new integration and with a cost over the threshold
  *Expected*: **New integration** and **High funding** add review areas (Enterprise Architecture, Finance) but show no form item or reason, because they have no questions. This is the app's interpretation of the trigger table; the reason text exists in configuration for when questions are added.

<!-- test
type: manual
priority: critical
tags: us-2.1, ac4, step, regression
-->

# Several STEP sets can be triggered at the same time

Independent triggers must not replace one another (US 2.1 AC4).

Requirement: `US 2.1 AC4`.

## Steps

- Start an AI Initiative and set **Data Sensitivity Classification** = **Confidential**, **External data transfer** = **Yes**, **Third-Party Involvement** = **Yes**, and in **Vendor Information** the approved-vendor answer = **No**
  *Expected*: **New AI solution**, **Sensitive data**, **External data transfer** and **New vendor** are all listed at the same time.
- Open each set
  *Expected*: Each shows its own reason and questions; answers in one do not clear another.
- Return to **Risk Assessment** and set **Data Sensitivity Classification** = **Internal**
  *Expected*: Only **Sensitive data** disappears; the other three remain.
- Set **External data transfer** = **No**
  *Expected*: Only **External data transfer** and its detail questions disappear.
- Answer every remaining required STEP question
  *Expected*: All sets remain visible with their answers until the triggers change.

<!-- test
type: manual
priority: important
tags: us-2.1, ac1, ac3, step, vendor
-->

# New Vendor fires only for an unapproved or unknown vendor

The New Vendor trigger is the combination of third-party involvement and a vendor that is not already approved (US 2.1 Trigger Conditions).

Requirement: `US 2.1 AC1`, `US 2.1 AC3`.

## Steps

- In an AI Initiative, set **Third-Party Involvement** = **No**
  *Expected*: **New vendor** is absent even if a vendor name is typed elsewhere.
- Set **Third-Party Involvement** = **Yes**
  *Expected*: **Vendor Information** appears, and **New vendor** is present until an approved-vendor answer is given.
- In **Vendor Information**, set **Is this vendor already approved at DLR, and covered by an existing contract?** = **No**
  *Expected*: **New vendor** asks for **Contract status** and **Procurement stage**; both are required.
- Change the answer to **Not sure**
  *Expected*: **New vendor** remains, with the same questions.
- Change the answer to **Yes**
  *Expected*: **New vendor** disappears; its former answers are no longer required or submitted.

<!-- test
type: manual
priority: critical
tags: us-2.1, ac1, ac3, step, sensitive-data
-->

# Sensitive Data fires for Confidential or Restricted and needs a security assessment

The Sensitive Data trigger is the classification, and the set captures the security impact and its justification (US 2.1 Trigger Conditions; US 2.2 STEP Data Fields).

Requirement: `US 2.1 AC1`, `US 2.1 AC3`.

## Steps

- For each of **Public**, **Internal**, **Confidential**, **Restricted**, set **Data Sensitivity Classification** and observe the section list
  *Expected*: **Sensitive data** is absent for Public and Internal, and present for Confidential and Restricted.
- Open **Sensitive data**
  *Expected*: **Security Impact Assessment** offers **None**, **Low**, **Medium**, **High** and is required.
  *Expected*: **Justification** is a required free-text answer.
- Submit with **Security Impact Assessment** or **Justification** empty
  *Expected*: The missing question is listed as outstanding and submission is blocked (US 2.2 AC3).
- Answer both and submit
  *Expected*: The answers are stored on the request and visible to the reviewer.

<!-- test
type: manual
priority: important
tags: us-2.1, ac1, ac3, step, external-transfer
-->

# External Data Exchange fires on transfer and asks residency details

The External Data Exchange trigger is an external, third-party or cross-border transfer, and the set captures geographic scope, frameworks and residency (US 2.1 Trigger Conditions; US 2.2 STEP Data Fields).

Requirement: `US 2.1 AC1`, `US 2.1 AC3`.

## Steps

- Set **Will this solution involve external, third-party, or cross-border data transfer?** = **No**
  *Expected*: **External data transfer** is absent.
- Set it to **Yes**
  *Expected*: **External data transfer** appears, and **Risk Assessment** shows the transfer details.
- Open **External data transfer**
  *Expected*: **Geographic Scope**, **Data Residency Requirements** and **Compliance Frameworks Applicable** are required.
  *Expected*: **Compliance Frameworks Applicable** offers GDPR, PCI-DSS, HIPAA, SOX, Internal Policy and Other, and accepts several.
- Set **Data Residency Requirements** = **Yes**
  *Expected*: **Jurisdiction** appears and is required; setting **No** hides it again.
- Submit with one of these required STEP answers missing
  *Expected*: The missing question is outstanding and submission is blocked.

<!-- test
type: manual
priority: important
tags: us-2.1, ac1, ac4, step, routing
-->

# New Integration and High funding add reviewers without a form item

Two configured triggers have no questions in this release. They must still route the submitted request (US 2.1 Trigger Conditions; US 2.1 AC4).

Requirement: `US 2.1 AC1`, `US 2.1 AC4`.

## Steps

- In **Systems Involved**, set **Will it connect to other systems, or create or change records in them?** = **Yes** or **Not sure**
  *Expected*: No **New integration** form item appears (the set has no questions).
- Complete and submit the request
  *Expected*: **Enterprise Architecture** is a required review area; for a System Integration request, the integration area is also engaged.
- Repeat with **No**
  *Expected*: The new-integration trigger does not add Enterprise Architecture.
- Set **Estimated annual cost** above the funding threshold (for example 60,000–100,000 USD), or set the cost to grow with use
  *Expected*: No **High funding** form item appears; after submission **Finance** is a required review area.
- Set a capped cost under the threshold
  *Expected*: Finance is not engaged by the funding trigger.

<!-- test
type: manual
priority: important
tags: us-2.1, ac5, step, configuration, admin
-->

# Administrators change STEP trigger logic without a code deployment

Trigger conditions and reason texts must be configuration, editable by an administrator and published as a release (US 2.1 AC5).

Requirement: `US 2.1 AC5`.

## Steps

- As `admin`, open **Admin → Configuration → Releases**
  *Expected*: The live release is shown with the option to download it and to start a draft.
- Download the live release
  *Expected*: The archive contains `release-<n>/step-sets.json` with each set's trigger condition, reason text, review area and questions.
- As `requester1`, open the AI Initiative form
  *Expected*: The sets and reason texts shown are exactly those in the live release; no trigger is hard-coded in the client.
- As `admin`, create a draft from the live release, change the **Sensitive data** reason text and/or its trigger (for example, trigger only on Restricted), validate and publish it with a note
  *Expected*: Publishing raises the release number; the form and evaluation now use the changed definition without any deployment.
- As `requester1`, start a new request on the new release and choose **Confidential**
  *Expected*: The changed trigger/reason applies (for example, Sensitive data no longer fires, or shows the new reason).
- As a requestor (not an administrator), try to download the configuration release
  *Expected*: Access is refused; only administrators can read or change it.

<!-- test
type: manual
priority: normal
tags: us-2.1, ac3, step, accessibility
-->

# Triggered sets are announced, not conveyed by position or colour alone

A newly shown set and its reason must be usable with a keyboard and screen reader (US 2.1 AC3; NFR accessibility).

Requirement: `US 2.1 AC3`.

## Steps

- With a keyboard only, tab to the **Data Sensitivity Classification** control and choose **Confidential**
  *Expected*: Focus remains usable; the new **Sensitive data** item is reachable in the section list or jump menu.
- Open the set with the keyboard
  *Expected*: The reason is read as text before the questions, and each required question has an accessible label and required state.
- At mobile width, open the section jump menu and select **Sensitive data**
  *Expected*: The set opens and its reason and questions are visible at the same width.
