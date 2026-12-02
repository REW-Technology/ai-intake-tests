<!-- suite
tags: us-3.1, routing, governance, review-plan, regression
-->

# US 3.1 — Automatic Approval Routing

Submitting a request must evaluate the live release's routing rules and build the review plan without manual intervention. Rules are administrator configuration, stage-10 reviews run in parallel, later stages wait, unmatched request types go to manual assignment, and the rules that matched are auditable.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 3.1 AC1–AC5. Behaviour: `../ai-intake/docs/app-behavior.md`, `../ai-intake/docs/specs/slice-3-intake.md`, `slice-5-review-screens.md`; live rules in `../ai-intake/backend/src/main/resources/config/release-8/routing-rules.json` and `stages.json`.

Effective behaviour in this release:

- Every request matches `governance-all`; AI Initiative and System Integration match `architecture-by-type`; Technology Procurement matches `procurement-by-type`.
- STEP facts add areas: new vendor → Procurement, new integration → Integration and Enterprise Architecture, sensitive data → Security Architecture, new AI solution → CDO/AI, external data transfer → Compliance, high funding → Finance.
- High funding (`estimated_cost` above the `funding_threshold`, 50,000 in Release 8) and AI Council (`estimated_cost` above `ai_council_threshold`, 100,000) are agreed additions (C8/D22). AI Council is stage 20 and waits for stage 10.
- Rules are release content: administrators change them through the configuration workbook and release publishing, not inline code.

Automation:

- `tests/api/us-3.1-approval-routing.test.ts` — AC1 and AC3 (submission builds all matching stage-10 areas in parallel and leaves AI Council stage 20 waiting) and AC5 (History/audit `REVIEW_PLAN_BUILT` names each matched rule key). The second case covers AC2 by checking the live release is administrator-readable release content with rule/stage keys.
- `tests/api/admin-config-draft.test.ts` — AC2: the draft lifecycle for routing configuration — the live release content includes `routing-rules.json`, an Administrator changes a threshold and validates/dry-runs it without publishing, and a per-rule editor endpoint does not exist (D-26).
- `tests/api/review-queue-visibility.test.ts` — AC1: a reviewer sees a submitted request in each area they cover and does not see it for areas they do not.
- `tests/e2e/us-3.2-reviewer-sees-submitted-request.test.ts` — AC1 through the UI: submit, then the expected reviewer finds the request and opens it.
- `tests/e2e/us-3.3-manual-assignment-journey.test.ts` — AC1/AC3 through the UI: the submitted request has the routed reviews an administrator can manage.
- AC2's release edit/publish screen and AC4's no-rule manual-assignment path are manual here; the draft lifecycle is automated in `tests/api/admin-config-draft.test.ts`, and the remaining backend contracts are covered by backend tests outside this repo.

Preconditions (common to all cases):

- Signed in as `requester1` for intake, `reviewerTech`/`reviewerLegal` for reviews, `admin` for configuration and manual assignment.
- `${portalUrl}` is the portal's canonical entry URL; local backend is `http://127.0.0.1:8080`.
- Unless a case says otherwise, the live release is Release 8 and its thresholds are Funding 50,000 and AI Council 100,000.
- Dev data is disposable; do not use real or confidential data.
- For configuration cases, use a local or Dev environment where publishing a draft release is safe. Do not publish test releases to UAT or Prod.

<!-- test
type: manual
priority: critical
tags: us-3.1, ac1, ac3, routing, smoke
-->

# A submitted request is routed to every matching review area without manual intervention

The portal must evaluate the routing rules at submit and build the full review plan itself (US 3.1 AC1). Stage-10 areas must start together, and later stages must wait (US 3.1 AC3).

Requirement: `US 3.1 AC1`, `US 3.1 AC3`.

## Steps

- As `requester1`, submit a complete AI Initiative with **Data Sensitivity Classification** = **Confidential**, **Security Impact Assessment** = **Low**, a justification, and **Estimated cost** between **100,000** and **150,000**
  *Expected*: The request is submitted; no administrator action is needed to create reviews.
- Open the request's **Reviews** tab
  *Expected*: Stage 10 contains **Governance**, **Enterprise Architecture**, **Security Architecture**, **CDO/AI** and **Finance**, all **Received** (or in progress) together.
  *Expected*: Stage 20 contains **AI Council** with status **Waiting**.
- Open the **History** tab
  *Expected*: **Review plan built** is recorded by the portal, and it names the rules that matched: `governance-all`, `architecture-by-type`, `step-sensitive-data`, `step-new-ai-solution`, `step-high-funding`.
- As `reviewerTech`, open the review queue
  *Expected*: The request is visible for its Security Architecture, Enterprise Architecture, Governance, CDO/AI and (if the persona covers it) Finance areas.
- As `reviewerTech`, open the request and complete only the Security Architecture recommendation
  *Expected*: Other stage-10 reviews remain open and AI Council stays **Waiting**.
- Have every stage-10 reviewer complete their review
  *Expected*: AI Council starts; the request status remains **Under review** while any review is open.
- Repeat with an AI Initiative whose **Estimated cost** is **40,000** and **Data Sensitivity** = **Internal**
  *Expected*: No Finance or Security Architecture review is created; stage 10 has Governance, Enterprise Architecture and CDO/AI unless a STEP fact adds another area.

<!-- test
type: manual
priority: critical
tags: us-3.1, ac2, admin, release, configuration
-->

# Routing rules are administrator configuration, not hard-coded

An administrator must be able to change routing by publishing release configuration, without a code deployment (US 3.1 AC2).

Requirement: `US 3.1 AC2`.

## Steps

- As `admin`, open **Administration** → **Configuration** → **Releases**
  *Expected*: The live release and its routing rules, stages, areas and thresholds are visible as release content.
- Download the live release and open the workbook's routing-rules sheet; change one rule, for example make `step-high-funding` require stage 20 instead of stage 10, or change a rule's condition
- Upload the edited release as a draft, then validate and dry-run it
  *Expected*: Validation reports no errors for the changed rule; a dry run shows the changed review plan without publishing.
- Publish the draft as the next release
  *Expected*: The release becomes live; requests already submitted keep the release they started on.
- Submit a new request that matches the changed rule
  *Expected*: Its review plan uses the new configuration; no application deployment was needed.
- As a non-administrator, call `POST /api/admin/releases` or the publish endpoint directly
  *Expected*: The call is refused with `403`; configuration remains unchanged.
- Restore the original rule by publishing a corrected release (or use the demo reset in local)
  *Expected*: New requests route as before; existing requests are unaffected.

<!-- test
type: manual
priority: high
tags: us-3.1, ac3, stage, parallel, ai-council
-->

# Parallel stage-10 reviews finish before the AI Council stage starts

Stage 10 reviews run in parallel, while stage 20 must not start until all blocking stage-10 reviews are complete (US 3.1 AC3).

Requirement: `US 3.1 AC3`.

## Steps

- Submit an AI Initiative with **Estimated cost** above **100,000** and note its Request ID
- Open **Reviews**
  *Expected*: AI Council is stage 20 with status **Waiting**; every stage-10 step is **Received** at the same time.
- As one stage-10 reviewer, record **Recommend**
  *Expected*: Only that step completes; the other stage-10 steps stay open and AI Council stays **Waiting**.
- As another stage-10 reviewer, record **Not Applicable** or **Recommend**
  *Expected*: The step closes without blocking the others.
- Close the last open stage-10 step
  *Expected*: AI Council moves from **Waiting** to **Received** and its reviewer is notified.
- Submit the same cost as an Integration request with **New integration** = **Yes**
  *Expected*: Stage 10 also includes **Integration**; stage 20 still waits for all stage-10 steps.

<!-- test
type: manual
priority: high
tags: us-3.1, ac4, routing, manual-assignment
-->

# A request type with no matching rule needs manual assignment

If no routing rule matches, the request must not be lost or silently approved: it goes to an administrator for manual assignment (US 3.1 AC4).

Requirement: `US 3.1 AC4`.

## Steps

- On a safe local or Dev release, configure a request type with no matching routing rule and publish it; publishing warns **This request type has no routing rule. Confirm manual assignment when you publish.**
  *Expected*: The publish is allowed only after an administrator confirms manual assignment for that type.
- As `requester1`, submit a complete request of that type
  *Expected*: The request is submitted with status **Needs manual assignment**; no reviews are created and no reviewer is notified.
- As `admin`, open **Home**
  *Expected*: The request appears under **Waiting for manual assignment**.
- As an administrator, select **Assign reviewers** on the request and choose one or more review areas and reviewers
  *Expected*: The selected reviews are created, assignees are notified, and the request leaves the manual-assignment queue.
- Without assigning anyone, try to approve or reject the request
  *Expected*: The action is refused; an unassigned request cannot skip review.
- Restore the routing rule on the test release
  *Expected*: New requests of that type route automatically again.

<!-- test
type: manual
priority: high
tags: us-3.1, ac5, audit, history, compliance
-->

# History and audit record every routing rule that matched

The system must retain which rules produced the review plan, so routing can be explained and audited (US 3.1 AC5).

Requirement: `US 3.1 AC5`.

## Steps

- Submit a request that matches several rules (for example a Confidential AI Initiative with a new AI solution and cost above 100,000)
- Open **History**
  *Expected*: **Review plan built** names the triggering rules, for example `governance-all`, `architecture-by-type`, `step-sensitive-data`, `step-new-ai-solution`, `step-high-funding`, `ai-council-high-cost`.
- As `admin`, open **Audit log**, filter to the request's Request ID, and expand **Review plan built**
  *Expected*: The entry records the actor/time, release, request ID, resulting areas and the **Rule keys**.
- Change the live release and submit a second request
  *Expected*: The second request records the release and rules in force at its submission; the first request still shows its original rules.
- Export the audit log as CSV
  *Expected*: The export contains the rule keys and release for both requests.
- As `reviewerTech`, try to open **Audit log**
  *Expected*: Access is refused; audit detail is administrator-only.
