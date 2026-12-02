<!-- suite
tags: us-3.2, review, architecture, decisions, regression
-->

# US 3.2 — Architecture Review Workflow

A reviewer must see the requests routed to their areas in a workable queue, read the full intake and STEP context with prior comments, take a structured action with a mandatory comment, pause for information, and have the reviewer, decision, comment and time recorded and notified.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 3.2 AC1–AC7. Behaviour: `../ai-intake/docs/app-behavior.md`, `../ai-intake/docs/specs/slice-5-review-screens.md`, `slice-6a-review-timers.md`; UI copy in `../ai-intake/frontend/src/i18n/en/review.json`.

Effective behaviour in this release (C3 and later agreements):

- AC3's **Approve** and **Reject** are **Recommend** and **Not recommend**. **Request Information** and **Add Recommendation** remain, and **Not Applicable** is also offered.
- The queue sorts by **priority first, then submission date** (High first), not by submission date alone; this is what makes US 3.3's escalation lift a request to the top.
- A reviewer action is recorded for the review area and needs a comment. A blank, whitespace-only or missing comment is refused.
- **Not recommend** rejects the request at once and puts other open reviews on hold; the requester sees the reason. **Recommend** and **Not Applicable** keep the request Under review until all blocking reviews close.
- **Request Information** sets the request to **Information Requested**, marks the step **Additional information needed**, pauses its SLA clocks, and notifies the requester. The reply resumes the step and moves its unmet due dates by the paused working time.
- Email notifications exist on deployed environments; local testing shows the in-portal notification unless an email capture is configured.

Automation:

- `tests/api/us-3.2-architecture-review.test.ts` — AC1 (queue order and reviewer areas), AC2 (intake sections, fired STEP set and prior comments), AC3/AC4 (Recommend, Add Recommendation, Not recommend, Not Applicable, and blank/missing comments refused), AC5 (Information Requested, step pause, requester notification and reply/resume), AC6 (reviewer, action, comment, area and time in Reviews and History) and the round/stage read. A lifecycle case drafts, submits into the parallel stage 10, passes **Architecture review** when only Enterprise Architecture is open, starts AI Council at stage 20, and ends **Approved** with every blocking step recommended, and proves an Approved request refuses withdrawal. Two more cases cover withdrawal (**Withdrawn**, every open review cancelled, reason in History, repeat/other-user refusals) and rejection recovery (Not recommend → **Rejected** → relaunch with updated answers: same Request ID, round 2, every area reviews again; guards for not-Rejected, stale version and another requester).
- `tests/ui/review-queue.test.ts` — AC1 on the mocked UI: the three views, the filters, Overdue only kept in the address, and Assign to me on a waiting step (web, tablet and phone).
- `tests/e2e/us-3.2-reviewer-action-journey.test.ts` — AC1–AC6 through the UI: assign to me, ask for information, requester reply, Recommend with comment, and the Reviews/notification result.
- `tests/e2e/us-3.2-request-lifecycle-journey.test.ts` — the requester's side of the lifecycle through the UI: Withdraw (dialog reason, **Withdrawn** status, no further action, reason in History) and rejection recovery (reviewer Not recommend, requester changes a Problem Description answer and resubmits, the same Request ID is Under review with a Round 2 and the old Round 1, History shows **Resubmitted**).
- `tests/e2e/us-3.2-reviewer-sees-submitted-request.test.ts` — AC1/AC2 through submit and queue lookup.
- `tests/api/review-queue-visibility.test.ts` — AC1 area visibility.
- AC7's email leg is environment configuration and manual; in-portal notifications are asserted by the API tests.

Preconditions (common to all cases):

- Signed in as `reviewerTech` for Security Architecture, Enterprise Architecture and AI Council; `reviewerLegal` for Legal; `requester1` owns the submitted requests; `admin` for overrides and queue checks.
- The request has at least one open blocking review in the reviewer's area.
- Use a request with a known STEP set, for example a Confidential AI Initiative with an AI usage description and Security Impact Assessment.
- `${portalUrl}` is the portal's canonical entry URL.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-3.2, ac1, queue, priority, smoke
-->

# The review queue shows the reviewer's requests, High priority first and then oldest submission

A reviewer must see the requests assigned to their areas and be able to work the most urgent/oldest first (US 3.2 AC1). The release sorts by priority then submission date, an agreed change from submission date alone.

Requirement: `US 3.2 AC1`.

## Steps

- As `requester1`, submit two Security Architecture requests, one day apart if possible; name them uniquely
  *Expected*: Both are submitted and appear as waiting in the Security Architecture queue.
- As `reviewerTech`, open the **Review queue** → **Waiting in my areas**
  *Expected*: Both requests are listed with Request ID, name, type, business unit, priority, area, assignee, status, submitted and due.
  *Expected*: The older request is above the newer one when both have the same priority.
- As `admin`, escalate the newer request's Security Architecture review
  *Expected*: The newer request becomes **High** and moves above the older request in the reviewer's queue.
- Use the queue's filters: **Review area** = Security Architecture, **Status**, **Assignee** = Me/Nobody/A person, **Priority**, **Request type**, **Overdue only**
  *Expected*: Each filter narrows the list consistently; clearing it restores the rows.
- Switch to **Assigned to me** and **All in my areas**
  *Expected*: **Assigned to me** shows only steps the reviewer owns; **All in my areas** also shows waiting steps nobody owns.
- As `reviewerLegal`, open the queue
  *Expected*: Security Architecture requests are not shown in Legal's area; only Legal steps are visible.
- As `reviewerTech`, open a request from the queue
  *Expected*: The request detail opens on the reviewer's step and area.

<!-- test
type: manual
priority: critical
tags: us-3.2, ac2, context, step, comments, smoke
-->

# The reviewer sees every intake section, STEP answer and prior comment

The reviewer must be able to assess the request without asking for information already given (US 3.2 AC2).

Requirement: `US 3.2 AC2`.

## Steps

- Submit a request that triggers **New AI solution** and **Sensitive data**, with all required sections complete
- As `reviewerTech`, open the request from the queue
  *Expected*: The detail shows the requester, Request ID, status, priority and review step.
- Open **Details**
  *Expected*: Every intake section is present, including **Problem description**, **Risk assessment**, **Business value** and any other sections in the request's release.
  *Expected*: The **STEP responses** area lists each fired set with its reason and the submitted answers; nothing is shown as missing that the requester answered.
- Open **Attachments** and **Report**
  *Expected*: Submitted attachments are listed/downloadable; the Scope Summary Report is available and includes the intake and STEP answers.
- Open **Reviews**
  *Expected*: The reviewer sees their step, other areas' steps, stage, blocking/advisory, SLA, assignee, status and due date.
- After another reviewer in a different area records a comment, reopen this request
  *Expected*: The earlier reviewer's comment is visible in **Reviews** and **History**; the new reviewer's decision is not implied by it.
- As a reviewer outside the request's areas, call `GET /api/requests/{id}/answers` directly
  *Expected*: Access is refused; the full context is limited to request participants.

<!-- test
type: manual
priority: critical
tags: us-3.2, ac3, ac4, ac6, recommend, comment
-->

# Recommend and Add Recommendation require a comment and are recorded against the review

The reviewer must record a structured recommendation with a mandatory comment and reviewer/time details (US 3.2 AC3, AC4, AC6; C3).

Requirement: `US 3.2 AC3`, `US 3.2 AC4`, `US 3.2 AC6`.

## Steps

- As `reviewerTech`, open the Security Architecture request and select **Assign to me**
  *Expected*: The step becomes **Under review**, the reviewer is the assignee, and the action is recorded.
- Select **Recommend** without typing a comment and try to save
  *Expected*: Saving is refused; the comment field is required and the step stays open.
- Enter only spaces and try again; then call `POST /api/review-steps/{id}/actions` with a missing comment
  *Expected*: Both are refused with `400`; the step is unchanged.
- Enter a unique **Comment** and save **Recommend**
  *Expected*: The step becomes **Recommended**; the request stays **Under review** while other blocking reviews are open.
- Select **Add Recommendation**, enter a different comment and save
  *Expected*: The recommendation is added and visible to the requester; the Security Architecture review stays open until **Recommend** or **Not Applicable** closes it.
- Open **Reviews** and expand the step
  *Expected*: Both actions show the reviewer's name, the comment, **Recorded for Security Architecture** and the date/time.
- Open **History**
  *Expected*: Each action appears as a review action with the same comment, reviewer and time.
- As `admin`, open **Audit log** for the Request ID
  *Expected*: The same actions are present with the actor and timestamp; the comment/reason is retained.

<!-- test
type: manual
priority: critical
tags: us-3.2, ac3, ac6, not-recommend, not-applicable, override
-->

# Not recommend rejects with a visible reason; Not Applicable clears only that area

The decision must be recorded and communicated, and an administrator must be able to recover a rejection (US 3.2 AC3, AC6; C3).

Requirement: `US 3.2 AC3`, `US 3.2 AC6`.

## Steps

- As `reviewerTech`, open an Under review request with another area still open and select **Not recommend**
- Enter the reason and save
  *Expected*: The request becomes **Rejected** at once; other open reviews go **On hold**.
  *Expected*: The Security Architecture step is **Not recommended**, and the reviewer, reason and time are recorded in **Reviews**, **History** and the audit log.
- As `requester1`, open the request and its notifications
  *Expected*: The rejection and the reviewer's reason are visible to the requester; the reviewer's internal comment is not shown when it was not the rejection reason.
- As `reviewerTech`, try to recommend another step on the rejected request
  *Expected*: The action is refused until an administrator overrides or the requester resubmits.
- As `admin`, override the Not recommend with a reason
  *Expected*: The override is recorded; the request returns to review and on-hold reviews resume.
- On a different request, as a reviewer select **Not Applicable**, enter a comment and save
  *Expected*: Only that area's review is cleared; the request is not rejected and other blocking reviews continue.
- Submit a request where an area is already **Not Applicable** and try to record another action on it
  *Expected*: No further review action is offered for the cleared area.

<!-- test
type: manual
priority: critical
tags: us-3.2, ac5, information-request, sla, smoke
-->

# Request Information pauses the review and resumes after the requester replies

The reviewer must be able to ask a question without losing time or context, and the requester must be able to answer (US 3.2 AC5).

Requirement: `US 3.2 AC5`.

## Steps

- As `reviewerTech`, open a step with an SLA and note its **Due** date and **First response due** date
- Select **Request Information**, enter a question and send
  *Expected*: The request becomes **Information Requested**; the step becomes **Additional information needed**.
  *Expected*: The question is shown on the step and in the requester's notifications/action card; the reviewer is shown as waiting for the requester's reply.
- Wait past the original first-response/decision time or inspect the step via `GET /api/requests/{id}/reviews`
  *Expected*: The clocks are paused; no overdue reminder fires and the due dates do not advance while the question is open.
- As `requester1`, reply with an answer
  *Expected*: The answer is stored on the information request with the responder and time; the reviewer is notified that the requester replied.
- As `reviewerTech`, reopen the step
  *Expected*: The step is **Under review** again; the question and answer are visible; the request returns to **Under review**.
- Compare the due dates with the pre-question values
  *Expected*: Unmet due dates moved later by the working time the step was paused; dates already passed do not move.
- Try to send a second information request without waiting for the first answer, or reply twice to the same request
  *Expected*: The duplicate is refused with a clear error; the original question/answer stays intact.

<!-- test
type: manual
priority: high
tags: us-3.2, ac7, notifications, permissions, negative
-->

# Assignment and updates notify the reviewer, and only participants can act

Reviewers must be told when work arrives or changes (US 3.2 AC7), and review actions must be limited to the right people.

Requirement: `US 3.2 AC7`.

## Steps

- As `admin`, reassign a Legal review to `reviewerLegal`
  *Expected*: `reviewerLegal` gets an in-portal notification and, on Dev, an email that the Legal review was assigned; the notification opens the request.
- As `requester1`, reply to an information request
  *Expected*: The assigned reviewer gets an **Information provided** notification and email on Dev.
- As `admin`, escalate the review
  *Expected*: The escalation contact (or administrators when none) is notified; the request priority becomes High.
- Open the notification bell as the reviewer
  *Expected*: Unread items are marked **New**; **Mark as read** and **Mark all as read** work; **Unread only** filters the list.
- As `requester1`, try to open the review queue or act on a review step through the API
  *Expected*: The queue is unavailable/empty for a non-reviewer and the action is refused with `403`.
- As a reviewer whose area is not on the request, try to act on its step through the API
  *Expected*: The action is refused with `403`/`404`; the step is unchanged.
- As the requester of a request that also has a reviewer role, try to review your own request
  *Expected*: The UI explains you submitted it and the API refuses the action; another reviewer or administrator must act.
- Open the same step in two sessions, act in one, then save the stale action in the other
  *Expected*: The stale save is refused with a conflict (`409`), and the UI offers **Reload** showing the latest state.

<!-- test
type: manual
priority: critical
tags: us-3.2, lifecycle, stages, statuses, routing, approval, smoke
-->

# A request walks every review stage and status to Approved

A created request must pass through the release's stages in order and the request status must follow the active stage, ending Approved when every blocking review is cleared (US 3.1 AC1/AC3, US 3.2 AC3/AC4, Architecture stage model).

Requirement: `US 3.1 AC1`, `US 3.1 AC3`, `US 3.2 AC3`, `US 3.2 AC4`.

## Steps

- As `requester1`, start an AI Initiative draft with Confidential data and an estimated cost above the AI Council threshold
  *Expected*: The request is a **Draft**; no Request ID yet.
- Submit
  *Expected*: The request is **Under Review**; stage 10 starts every matching area in parallel (Governance, Enterprise Architecture, CDO/AI, Finance, Security Architecture) and AI Council at stage 20 is **Waiting**.
- Clear every stage-10 review except Enterprise Architecture (Recommend, with a comment)
  *Expected*: The request status becomes **Architecture review** once Enterprise Architecture is the only open blocking review in the stage.
- Clear Enterprise Architecture
  *Expected*: Stage 10 closes; AI Council at stage 20 starts; the request returns to **Under Review**.
- Clear AI Council
  *Expected*: Every blocking review is cleared; the request becomes **Approved** with no pending reviews.
- Along the way, exercise the other statuses
  *Expected*: A reviewer's Request Information gives **Information Requested** until the requester replies; Not recommend gives **Rejected** at once; withdrawing an open request gives **Withdrawn**; a submitted request with no matching rule stays **Submitted** until an administrator assigns reviewers. Pending Approval is never used (C1).

Note: the lifecycle to Approved, withdrawal and relaunch/resubmit are automated in `tests/api/us-3.2-architecture-review.test.ts` (contract and guards) and `tests/e2e/us-3.2-request-lifecycle-journey.test.ts` (the requester's UI journey). Request Information and Rejected are automated there too. A Submitted request with no matching rule (AC4 no-rule manual assignment) stays manual and is covered by the backend tests outside this repo: locally `governance-all` matches every request, so a submitted request always has at least one review step.

<!-- test
type: manual
priority: critical
tags: us-3.2, withdraw, cancelled, audit, permissions, negative
-->

# A requester withdraws an open request and every review is cancelled

The requester may withdraw a submitted request at any status except Approved and Withdrawn, with an optional reason; every open and held review is cancelled and the request closes (US 4.6, Spec 5.5, Arch 7 step 9, P12).

Requirement: `Spec 4.6`, `Spec 5.5`, `Arch 7 step 9`, `P12`.

## Steps

- As `requester1`, submit a request with several blocking reviews; as a reviewer, put one step **On hold** (for example Not recommend from another area)
  *Expected*: The request is Under review (or Architecture review) with open and held steps.
- As `requester1`, withdraw with a reason
  *Expected*: The request becomes **Withdrawn**; its Request ID does not change.
- Open **Reviews** and **History**
  *Expected*: Every open and held step is **Cancelled**; a History entry **Request withdrawn** shows the requester, the time and the reason; the audit log has the same.
- Check the reviewers' notifications
  *Expected*: Each affected reviewer gets a **Request withdrawn** notification; no further reminders or overdue alerts fire.
- Try to act on any cancelled step, then withdraw again
  *Expected*: The step action is refused as not actionable (`409 STEP_NOT_ACTIONABLE`); the second withdrawal is refused with `409 REQUEST_CLOSED`.
- As `admin`, open an Approved request and try to withdraw it
  *Expected*: Refused with `409 REQUEST_CLOSED`.
- Withdraw another open request without a reason
  *Expected*: Accepted; History has no reason; the steps are cancelled.
- Paste a reason longer than 2000 characters
  *Expected*: Refused with `400`; the request is unchanged.
- As `requester2` call `POST /api/requests/{id}/withdraw` for `requester1`'s request; and as `requester1` on a draft
  *Expected*: Both return `404`; a draft is deleted, not withdrawn (P12).
- As a reviewer or administrator, call the withdraw endpoint for the requester's request
  *Expected*: `404`; only the owning requester withdraws.
- POST the withdraw endpoint without the CSRF token
  *Expected*: `403 CSRF_TOKEN_INVALID`; nothing changes.

<!-- test
type: manual
priority: critical
tags: us-3.2, relaunch, resubmit, round, rejected, audit, negative
-->

# A rejected request is updated and resubmitted with the same Request ID and a new round

After **Not recommend** the requester may update the answers the release allows in **Rejected** and resubmit; the request keeps its Request ID and opens a new round in which every area reviews again (US 4.6, Spec 5.4, Arch 7 step 8).

Requirement: `Spec 4.6`, `Spec 5.4`, `Arch 7 step 8`.

## Steps

- As `requester1`, submit a request; as a reviewer, **Not recommend** it with a reason
  *Expected*: The request is **Rejected**; other open reviews are held.
- As `requester1`, open the rejected request and update an answer in a section editable in Rejected (for example **Problem description**, **Business value**, **KPI definition** or **Funding information**)
  *Expected*: The edit is allowed; fields in sections not editable in Rejected are read-only.
- Resubmit
  *Expected*: The response keeps the same Request ID and Request number, the status is **Under Review**, the round is 2, and the review areas are listed.
- Open **Reviews**
  *Expected*: Round 1 keeps its decision (the Not recommended step stays Not recommended; held steps are cancelled); round 2 starts every routed area again as **Received**.
- Open **History** and the audit log
  *Expected*: A **Request relaunched** entry shows the requester and the new round; reviewers get the relaunch notification.
- Try to override the old round's Not recommended step
  *Expected*: Refused with `409 STEP_NOT_ACTIONABLE`; only the current round can be acted on.
- Resubmit again while the request is Under review
  *Expected*: Refused with `409 REQUEST_NOT_REJECTED`; nothing changes.
- Resubmit with a stale version
  *Expected*: Refused with `409 VERSION_CONFLICT`; the request stays Rejected.
- Remove a required answer, or add an answer to a field that does not exist
  *Expected*: Refused (`422 SUBMIT_BLOCKED` for the missing answer, `400 ANSWER_FIELD_UNKNOWN` for the unknown one); the request stays Rejected.
- Change an answer in a section not editable in Rejected
  *Expected*: Refused with `422 ANSWER_NOT_EDITABLE` and a field error; a locked answer that an editable answer hides does not block the relaunch.
- As `requester2` call the relaunch endpoint for `requester1`'s request
  *Expected*: `404`; only the owning requester resubmits.

<!-- test
type: manual
priority: critical
tags: us-3.2, ac1, review-queue, overdue, assign, smoke
-->

# The Review queue has three views, filters, Overdue only and Assign to me

A reviewer works from one queue with the views and filters they need, and can take a waiting step (US 3.2 AC1; Spec 4.7).

Requirement: `US 3.2 AC1`.

## Steps

- As `reviewerTech`, open _Review queue_
  *Expected*: The three views are **Waiting in my areas**, **Assigned to me** and **All in my areas**.
  *Expected*: The filters offer **Review area**, **Status**, **Assignee** (Anyone, Me, Nobody, A person), **Priority**, **Request type** and **Overdue only**.
- Open **Assigned to me**, then **All in my areas**
  *Expected*: Each view reads its own list from the server; the address keeps the chosen view.
- Turn **Overdue only** on
  *Expected*: Only steps past their SLA are listed; the address carries `overdue=true`, and reloading keeps the switch on.
- As `admin`, open **Your reviews → Overdue** on Home
  *Expected*: The queue opens on **All in my areas** with **Overdue only** on.
- On a waiting step, select **Assign to me**
  *Expected*: The step is assigned to the reviewer, leaves **Waiting in my areas**, and appears under **Assigned to me**.
  *Expected*: The page says **Assigned to you**.
- On a phone, open the row's **Actions** and select **Assign to me**
  *Expected*: The same assignment happens from the card layout.
