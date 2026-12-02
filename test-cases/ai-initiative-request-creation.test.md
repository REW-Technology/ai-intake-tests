<!-- suite
tags: us-1.2, us-1.3, us-2.1, us-2.2, us-4.1, ai-initiative, regression
-->

# AI Initiative — request creation

Creation of a new **AI Initiative** request from the portal: starting the form, the sections and fields of this request type, the conditional STEP question sets that fire, validation, drafts, review, and submission to a Request ID.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot): US 1.2 AC1–AC5 (multi-section form, mandatory fields, save-as-draft, inline help, read-only summary), US 2.1 AC1–AC4 (conditional STEP sets, reasons, several at once), US 2.2 AC1/AC3 (STEP answers stored, incomplete STEP blocks submission), US 1.3 AC1–AC2 (Request ID at submit, standard format), US 4.1 AC2 (at least one KPI). Request-type configuration: `../ai-intake/docs/specs/slice-2-config-rules.md` (AI Initiative sections, fields, mandatory flags, STEP sets, reason texts, routing). Screen behavior and wording: `../ai-intake/docs/app-behavior.md` sections 4.2–4.4 and `../ai-intake/docs/specs/slice-3-intake.md`.

`ai-initiative` is the request-type key. Its form shows a fixed **Request name**, then the configured sections that have fields, then the triggered STEP sets, then **Attachments**, then **Review and submit**. Two configured sections never render as field screens: **Feasibility** (it has no fields) and **STEP Questionnaire** (its place is taken by the triggered STEP sets).

For this request type the **New AI solution** STEP set fires from the type alone, so it is present from the first load. The **has_ai** field ("Does this request include an AI capability?") is hidden for AI Initiative, which is why the set does not depend on it. **Vendor Information** is conditional on Third-Party Involvement = Yes. For AI Initiative, **Systems Involved** and **Data Dependencies** are optional sections; Problem Description, Business Value, KPI Definition, Existing Reuse Check, Risk Assessment and Funding Information are mandatory.

The STEP sets in this release: **New AI solution** (always for this type), **New vendor** (third party + vendor not approved), **Sensitive data** (Confidential or Restricted), **External data transfer** (external or cross-border transfer = Yes). These have questions and appear as stepper items. **New integration** and **High funding** have no questions, so they add a review area after submit without showing a form item; their routing effect is covered by workflow tests, not here.

Out of scope: SSO redirect (US 1.1 AC3), full dashboard statuses (US 1.4), Request ID search (US 1.3 AC5), reviewer and approval actions, load time and accessibility NFRs. These are covered separately.

Automation:

- `tests/e2e/ai-initiative-request-creation.test.ts` — cases 1-6, 12, 13, 15-19 and 21 through the real app and backend at web, tablet and phone widths.
- `tests/ui/ai-initiative-request-form.test.ts` — cases 3, 7-11 and 13-14 on the mocked UI (section states, vendor/external/Sensitive fields, money-range validation and the Unknown answer).
- `tests/api/ai-initiative-completeness.test.ts` — cases 9-15 and 21 server-side (outstanding answers, STEP blocking, money/timeline validation, submit).
- `tests/ui/us-1.2-help.test.ts` — case 20 (each field's configured help and section guidance).
- `tests/ui/ai-initiative-request-form.test.ts` — draft auto-save: an edited new form saves once after the 30-second interval without **Save draft**.
- `tests/api/us-2.1-step-triggering.test.ts` and `tests/api/request-types-completeness.test.ts` — case 12 and the zero-question New integration / High funding routing.

Preconditions (common to all cases):

- A signed-in user with the Requestor role, opened through the user menu: persona `requester1`. Every signed-in user is a Requestor.
- `${portalUrl}` is the portal's canonical entry URL.
- `${aiInitiativeType}` is **AI Initiative**; its type key is `ai-initiative`.
- `${businessUnit}` is a selectable business unit whose code is `${buCode}` (for example Global Portal as `GP`).
- A draft of this requester can be created, saved and deleted without affecting other requests.
- The release used by the form is the live release; the values in the cases come from it.

<!-- test
type: manual
priority: critical
tags: us-1.2, ac1, smoke, ai-initiative
-->

# Requester starts an AI Initiative from the Home card

The Home request-type cards are the intended entry point. Selecting the AI Initiative card must open a new, unsaved form of that type, before anything is stored.

Requirement: `US 1.1 AC2`, `US 1.2 AC1`.

## Steps

- Sign in as `requester1`
- Open the _Home_ page at `${portalUrl}`
- Select the **${aiInitiativeType}** card in the **What do you need?** section
  *Expected*: The _AI Initiative_ request form opens.
  *Expected*: The header shows the request type name **AI Initiative** and the **Draft** status chip.
  *Expected*: The header shows **Not saved yet** as the last-saved state.
  *Expected*: The address path is `/drafts/new` and the query has `type=ai-initiative`.
  *Expected*: **Save draft** is disabled and **Delete draft** is not shown.
  *Expected*: The stepper shows the form sections and a **Review and submit** item.

<!-- test
type: manual
priority: important
tags: us-1.2, ac1, ai-initiative
-->

# Requester opens the AI Initiative form by direct URL

A request-type address can be bookmarked or shared. Opening it directly must show the same new AI Initiative form without going through Home.

Requirement: `US 1.2 AC1`.

## Steps

- Sign in as `requester1`
- Navigate to `${portalUrl}/drafts/new?type=ai-initiative`
  *Expected*: The _AI Initiative_ request form opens.
  *Expected*: The header shows the request type name **AI Initiative** and the **Draft** status chip.
  *Expected*: The address path is `/drafts/new` and the query is `type=ai-initiative`.
  *Expected*: **Save draft** is disabled until an answer is changed.

<!-- test
type: manual
priority: critical
tags: us-1.2, us-4.1, ac1, ac2, ai-initiative
-->

# Requester sees the AI Initiative sections in order with mandatory marks

A guided form must collect the AI Initiative data in labelled sections and show which sections and fields are required (US 1.2 AC1, AC2; US 4.1 AC2).

Requirement: `US 1.2 AC1`, `US 1.2 AC2`, `US 4.1 AC2`.

## Steps

- Start a new `${aiInitiativeType}` form
- Read the stepper items from top to bottom
  *Expected*: The items are **Request name**, **Problem Description**, **Business Value**, **KPI Definition**, **Systems Involved**, **Data Dependencies**, **Existing Reuse Check**, **Risk Assessment**, **Funding Information**, **New AI solution**, **Attachments**, **Review and submit**.
  *Expected*: **Systems Involved** and **Data Dependencies** are marked **Optional**.
  *Expected*: No **Feasibility** field screen is shown.
  *Expected*: **Vendor Information** is not shown because Third-Party Involvement is not answered Yes.
- Open the **Problem Description** item
  *Expected*: **Business Problem**, **Current State**, **Desired Outcome** and **Business Unit Alignment** are marked required.
  *Expected*: No **Does this request include an AI capability?** field is shown.
- Open the **KPI Definition** item
  *Expected*: The **KPIs** group is visibly marked required (for example `KPIs *` or "KPIs (required)"), because at least one KPI must be added.
  *Expected*: The required cue is not colour alone and is exposed to assistive technology.

<!-- test
type: manual
priority: critical
tags: us-2.1, ac1, ac3, us-2.2, ai-initiative
-->

# New AI solution questions show from the start for an AI Initiative

For this request type the STEP set fires on the type alone, so the requester must see it, with the reason it was triggered, before answering anything (US 2.1 AC1, AC3).

Requirement: `US 2.1 AC1`, `US 2.1 AC3`, `US 2.2 AC1`.

## Steps

- Start a new `${aiInitiativeType}` form without changing any answer
- Locate the **New AI solution** item in the stepper
  *Expected*: The **New AI solution** STEP item is present before any answer is entered.
- Open the **New AI solution** item
  *Expected*: An information message reads **Because this includes an AI solution, the following questions are required.**
  *Expected*: The questions **AI Usage Description** and **AI type** are shown.
  *Expected*: **AI type** offers **Generative**, **Predictive** and **Decision Automation**.

<!-- test
type: manual
priority: important
tags: us-1.2, ac1, ai-initiative
-->

# Requester moves between AI Initiative sections without losing answers

Users may jump between sections before submission; answers must survive navigation (US 1.2 AC1).

Requirement: `US 1.2 AC1`.

## Steps

- Start a new `${aiInitiativeType}` form
- In **Problem Description** enter text in **Business Problem**
- Select **Next**
  *Expected*: The next visible section opens.
- Select **Back**
  *Expected*: **Problem Description** opens again.
  *Expected*: **Business Problem** still shows the entered text.
- Open **Risk Assessment** from the stepper
  *Expected*: **Risk Assessment** opens directly.
- Return to **Problem Description**
  *Expected*: **Business Problem** still shows the entered text.

<!-- test
type: manual
priority: important
tags: us-4.1, ac2, us-1.2, ai-initiative
-->

# Requester sees Business Value fields per driver and manages KPIs

Business Value fields appear only for the selected value drivers, and the KPI group must accept at least one entry and allow more (US 4.1, US 1.2).

Requirement: `US 4.1 AC2`, `US 1.2 AC1`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Business Value**
  *Expected*: Only **Primary Value Driver** is shown before a driver is picked.
- Select **Cost Reduction** in **Primary Value Driver**
  *Expected*: **Estimated annual savings** and **Savings description** are shown.
- Also select **Risk Mitigation**
  *Expected*: **Risk Mitigation Level** and **Risk mitigation description** are shown.
- Clear **Cost Reduction** from **Primary Value Driver**
  *Expected*: **Estimated annual savings** and **Savings description** are hidden.
- Open **KPI Definition**
  *Expected*: At least one KPI entry is shown with **Metric Name**, **Baseline Value**, **Target Value**, **Unit**, **Target Date**, **Measurement Method** and **Metric Owner**.
- Select **Add KPI**
  *Expected*: A second KPI entry is added.
- Select **Remove** on the second KPI entry
  *Expected*: The second KPI entry is removed.

<!-- test
type: manual
priority: important
tags: us-1.2, ac2, ai-initiative
-->

# Vendor Information appears only when a third party is involved

Vendor Information is a conditional section for AI Initiative. It must appear when Third-Party Involvement is Yes and disappear when it is No (US 1.2 AC1).

Requirement: `US 1.2 AC1`, `US 1.2 AC2`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Risk Assessment**
- Set **Third-Party Involvement** to **Yes**
  *Expected*: **Vendor Information** appears in the stepper.
- Open **Vendor Information**
  *Expected*: **Vendor name** and **Is this vendor already approved for use at DLR?** are shown.
  *Expected*: **Is this vendor already approved for use at DLR?** offers **Yes**, **No** and **Not sure**.
- Return to **Risk Assessment** and set **Third-Party Involvement** to **No**
  *Expected*: **Vendor Information** is no longer in the stepper.

<!-- test
type: manual
priority: important
tags: us-1.2, ac2, ai-initiative
-->

# Requester sees external-transfer detail fields when transfer is Yes

The risk section must reveal the transfer details only when external, third-party or cross-border transfer is Yes (US 1.2, Section 4).

Requirement: `US 1.2 AC1`, `US 1.2 AC2`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Risk Assessment**
- Set **Will this solution involve external, third-party, or cross-border data transfer?** to **Yes**
  *Expected*: **Countries involved**, **Third parties involved** and **Data residency requirements** are shown.
- Set **Will this solution involve external, third-party, or cross-border data transfer?** to **No**
  *Expected*: **Countries involved**, **Third parties involved** and **Data residency requirements** are hidden.

<!-- test
type: manual
priority: important
tags: us-2.1, ac3, us-2.2, ai-initiative
-->

# Sensitive data questions appear for Confidential or Restricted data

The Sensitive data STEP set must fire only for Confidential or Restricted classification, with its reason, and collect the security assessment (US 2.1 AC1, AC3).

Requirement: `US 2.1 AC1`, `US 2.1 AC3`, `US 2.2 AC1`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Risk Assessment**
- Set **Data Sensitivity Classification** to **Internal**
  *Expected*: No **Sensitive data** item is in the stepper.
- Set **Data Sensitivity Classification** to **Confidential**
  *Expected*: A **Sensitive data** item appears in the stepper.
- Open **Sensitive data**
  *Expected*: An information message reads **Because this involves confidential or restricted data, the following questions are required.**
  *Expected*: **Security Impact Assessment** offers **None**, **Low**, **Medium** and **High**.
  *Expected*: **Justification** is shown.
- Set **Data Sensitivity Classification** to **Restricted**
  *Expected*: The **Sensitive data** item remains in the stepper.

<!-- test
type: manual
priority: important
tags: us-2.1, ac2, ac3, ai-initiative
-->

# New vendor questions appear for a third party that is not approved

The New vendor STEP set must fire for Third-Party Involvement = Yes combined with a vendor that is not already approved, and not otherwise (US 2.1).

Requirement: `US 2.1 AC1`, `US 2.1 AC2`, `US 2.1 AC3`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Risk Assessment**
- Set **Third-Party Involvement** to **Yes**
- Open **Vendor Information** and set **Is this vendor already approved for use at DLR?** to **Yes**
  *Expected*: No **New vendor** item is in the stepper.
- Set **Is this vendor already approved for use at DLR?** to **No**
  *Expected*: A **New vendor** item appears in the stepper.
- Open **New vendor**
  *Expected*: An information message reads **Because you identified a new vendor, the following compliance questions are required.**
  *Expected*: **Contract status** and **Procurement stage** are shown.
- Set **Is this vendor already approved for use at DLR?** to **Not sure**
  *Expected*: The **New vendor** item remains in the stepper.

<!-- test
type: manual
priority: important
tags: us-2.1, ac3, ac4, us-2.2, ai-initiative
-->

# External data transfer questions appear and reveal jurisdiction on Yes

The External data transfer STEP set must fire when external transfer is Yes, with its reason, and show jurisdiction only when data residency is required (US 2.1 AC3, AC4).

Requirement: `US 2.1 AC3`, `US 2.1 AC4`, `US 2.2 AC1`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Risk Assessment**
- Set **Will this solution involve external, third-party, or cross-border data transfer?** to **Yes**
  *Expected*: An **External data transfer** item appears in the stepper.
- Open **External data transfer**
  *Expected*: An information message reads **Because this involves external, third-party or cross-border data transfer, the following questions are required.**
  *Expected*: **Geographic Scope**, **Data Residency Requirements** and **Compliance Frameworks Applicable** are shown.
  *Expected*: **Compliance Frameworks Applicable** offers **GDPR**, **PCI-DSS**, **HIPAA**, **SOX**, **Internal Policy** and **Other**.
  *Expected*: No **Jurisdiction** field is shown.
- Set **Data Residency Requirements** to **Yes**
  *Expected*: A **Jurisdiction** field is shown.
- Set **Data Residency Requirements** to **No**
  *Expected*: The **Jurisdiction** field is hidden.

<!-- test
type: manual
priority: important
tags: us-2.1, ac4, ai-initiative
-->

# Requester sees several STEP sets at once and a set drops when its trigger clears

Several triggers can fire together, and a set whose condition no longer holds must disappear (US 2.1 AC4).

Requirement: `US 2.1 AC1`, `US 2.1 AC4`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Risk Assessment**
- Set **Third-Party Involvement** to **Yes**
- Open **Vendor Information** and set **Is this vendor already approved for use at DLR?** to **No**
- Set **Data Sensitivity Classification** to **Confidential**
- Set **Will this solution involve external, third-party, or cross-border data transfer?** to **Yes**
  *Expected*: The stepper shows **New AI solution**, **New vendor**, **Sensitive data** and **External data transfer** at the same time.
- Return to **Risk Assessment** and set **Data Sensitivity Classification** to **Internal**
  *Expected*: The **Sensitive data** item is no longer in the stepper.
  *Expected*: **New AI solution**, **New vendor** and **External data transfer** remain in the stepper.

<!-- test
type: manual
priority: critical
tags: us-1.2, ac2, us-2.2, ac3, ai-initiative
-->

# Requester cannot submit while required answers are missing

Mandatory fields and unanswered STEP questions must block submission, and the outstanding list must link to each one (US 1.2 AC2, US 2.2 AC3).

Requirement: `US 1.2 AC2`, `US 2.2 AC3`.

## Steps

- Start a new `${aiInitiativeType}` form
- Open **Review and submit** without answering any field
  *Expected*: A **Finish these before you submit** list is shown.
  *Expected*: The list includes missing **Problem Description** answers and the **New AI solution** questions.
  *Expected*: Each list item is a link to its field.
  *Expected*: **Submit request** is disabled.
- Select a **Problem Description** link in the list
  *Expected*: The **Problem Description** section opens at the linked field.
- Return to **Review and submit**
  *Expected*: **Submit request** is still disabled.

<!-- test
type: manual
priority: important
tags: us-1.2, ac2, ai-initiative
-->

# Requester gets a money-range error and can mark cost as Unknown

The estimated cost is a min–max range with a currency. One-sided amounts are invalid, and Unknown is allowed instead of amounts (US 1.2 AC2).

Requirement: `US 1.2 AC2`.

## Steps

- Start a new `${aiInitiativeType}` form and open **Funding Information**
- In **Estimated Cost** enter a minimum amount only
- Move focus away from **Estimated Cost**
  *Expected*: An error reads **Enter both values, or leave both empty**.
- Enter both a minimum and a maximum amount
  *Expected*: The error is gone.
- Select **Unknown** for **Estimated Cost**
  *Expected*: **Unknown** is selected.
  *Expected*: No amount inputs and no money-range error are shown.
  *Expected*: **Funding Information** is marked **Complete** (not **Incomplete**).
  *Expected*: **Estimated annual cost** is still listed as outstanding with **Unknown**, so **Submit** stays disabled and **Ask an administrator** is offered (B95).

<!-- test
type: manual
priority: critical
tags: us-2.2, ac3, us-1.2, ac2, ai-initiative
-->

# Requester cannot submit while required STEP questions are unanswered

Unanswered STEP questions must be flagged as outstanding and keep Submit disabled until they are answered (US 2.2 AC3).

Requirement: `US 2.2 AC3`, `US 1.2 AC2`.

## Steps

- Start a new `${aiInitiativeType}` form
- Open **New AI solution** and leave **AI Usage Description** and **AI type** empty
- Open **Review and submit**
  *Expected*: The **Finish these before you submit** list includes **AI Usage Description** and **AI type**.
  *Expected*: **Submit request** is disabled.
- Select the **AI Usage Description** link
  *Expected*: The **New AI solution** item opens at **AI Usage Description**.

<!-- test
type: manual
priority: critical
tags: us-1.2, ac3, smoke, ai-initiative
-->

# Requester saves an AI Initiative draft

Save-as-draft must store the answers on the server, create the draft, and keep the user able to continue later (US 1.2 AC3).

Requirement: `US 1.2 AC3`.

## Steps

- Start a new `${aiInitiativeType}` form
- In **Problem Description** enter text in **Business Problem**
- Select **Save draft**
  *Expected*: The draft is saved.
  *Expected*: The address path becomes `/drafts/:id` with an id.
  *Expected*: The header shows a **Last saved** time instead of **Not saved yet**.
  *Expected*: **Delete draft** is now shown.
- Open _My requests_
  *Expected*: A row for the draft is listed.
  *Expected*: The row shows the **Draft** status chip and **No ID yet**.

<!-- test
type: manual
priority: important
tags: us-1.2, ac3, ai-initiative
-->

# Requester reopens a saved draft without data loss

A saved draft must reopen with every answer as saved, and a new empty form must leave no draft behind (US 1.2 AC3).

Requirement: `US 1.2 AC3`.

## Steps

- Start a new `${aiInitiativeType}` form and leave it without typing anything
- Open _My requests_
  *Expected*: No new draft row was created for this visit.
- Start a new `${aiInitiativeType}` form
- In **Problem Description** enter text in **Business Problem**
- Select **Save draft**
  *Expected*: The draft is saved and the address shows `/drafts/:id`.
- Reload the page
  *Expected*: The form reopens on the saved draft.
  *Expected*: **Business Problem** still shows the saved text.
  *Expected*: **Save draft** is disabled until an answer changes.

<!-- test
type: manual
priority: normal
tags: us-1.2, ac3, ai-initiative
-->

# Requester deletes an AI Initiative draft after confirmation

A draft can be removed, and deletion must ask for confirmation first (US 1.2 AC3, P12).

Requirement: `US 1.2 AC3`.

## Steps

- Open a saved `${aiInitiativeType}` draft
- Select **Delete draft**
  *Expected*: A confirmation dialog is shown.
- Confirm the deletion
  *Expected*: The portal goes to _My requests_.
  *Expected*: A **Draft deleted** message is shown.
  *Expected*: The deleted draft is no longer listed.

<!-- test
type: manual
priority: important
tags: us-1.2, ac5, us-2.2, ai-initiative
-->

# Requester sees a read-only summary before submitting

The review page must show a read-only summary of every visible section and STEP set, with edit links, before submission (US 1.2 AC5).

Requirement: `US 1.2 AC5`, `US 2.1 AC3`.

## Steps

- Open a saved `${aiInitiativeType}` draft with several answers filled
- Open **Review and submit**
  *Expected*: The page shows a note that the requester will get a Request ID and the request goes to review.
  *Expected*: Every visible section and STEP set is listed with its answers in read-only form.
  *Expected*: Each listed item has an **Edit** link back to its section.
  *Expected*: Empty answers are shown as **Not answered**.
  *Expected*: The **New AI solution** set is listed with its reason.

<!-- test
type: manual
priority: important
tags: us-1.2, ac4, ai-initiative
-->

# Requester sees inline help and field-level guidance on the form

Fields must explain how to answer them, so the requester does not have to guess (US 1.2 AC4). The live release-8 form configures guidance for the Request name and for two KPI fields. Section-level guidance renders when the form configuration carries it; `tests/ui/us-1.2-help.test.ts` proves that with a configured section.

Requirement: `US 1.2 AC4`.

## Steps

- Start a new `${aiInitiativeType}` request and stay on the **Request name** item
  *Expected*: Under the input, the guidance reads **A short name that you and the reviewers will recognize**.
  *Expected*: The guidance stays visible while the requester types.
- Open **KPI Definition** and select **Add KPI**
  *Expected*: The **Measurement Method** field shows **How, how often, and from which data source** under it.
  *Expected*: The **Metric Owner** field shows **The person responsible for measurement** under it.
- Leave the **Request name** empty and leave the item (or open **Review and submit**)
  *Expected*: The required error appears above the guidance.
  *Expected*: The guidance remains visible below the error.

<!-- test
type: manual
priority: critical
tags: us-1.3, ac1, ac2, us-1.2, smoke, ai-initiative
-->

# Requester submits an AI Initiative and receives a Request ID

On submit, the portal must create a unique human-readable Request ID and show the Submitted confirmation, then list the request in the requester's views (US 1.3 AC1/AC2, US 1.2 AC5).

Requirement: `US 1.3 AC1`, `US 1.3 AC2`, `US 1.2 AC5`.

## Steps

- Open a saved `${aiInitiativeType}` draft and complete every required field, including all required STEP questions
- Open **Review and submit**
  *Expected*: The **Finish these before you submit** list is hidden.
  *Expected*: **Submit request** is enabled.
- Select **Submit request**
  *Expected*: The _Submitted_ page opens at `/requests/:id/submitted`.
  *Expected*: The page shows a Request ID in the format `XX-XXXX-XXXXX` or `XXX-XXXX-XXXXX`.
  *Expected*: The Request ID starts with `${buCode}` from the selected **Business Unit Alignment**.
  *Expected*: The page shows the request name and the **Submitted** status chip.
- Open _My requests_
  *Expected*: The submitted request is listed with the same Request ID.
  *Expected*: The request type is **AI Initiative** and no **Draft** chip is shown.
- Open the _Home_ page
  *Expected*: The submitted request appears in **Your requests** with the same Request ID.

<!-- test
type: manual
priority: critical
tags: us-1.2, draft, auto-save, smoke
-->

# An edited draft saves automatically

Drafts save automatically while the requester works, so closing the tab loses nothing (US 1.2 AC3; Spec 4.2).

Requirement: `US 1.2 AC3`.

## Steps

- Start a new AI Initiative
  *Expected*: The save state says **Not saved yet** and no draft exists until an answer changes.
- Type a **Request name** and make no other change
  *Expected*: Nothing is sent at once.
- Wait 30 seconds without selecting **Save draft**
  *Expected*: The draft is created automatically, the address becomes `/drafts/:id`, and the save state shows **Last saved <time>**.
- Add another answer and wait another 30 seconds
  *Expected*: The same draft is updated, not created again.
- Reload the draft address
  *Expected*: Both answers are present.
- Make an edit and leave before the interval
  *Expected*: The app warns that changes are not saved and offers **Stay** or **Leave without saving**.
