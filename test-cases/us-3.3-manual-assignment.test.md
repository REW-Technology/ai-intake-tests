<!-- suite
tags: us-3.3, manual-assignment, admin, escalation, audit, regression
-->

# US 3.3 — Manual Assignment

An administrator must be able to reassign, delegate, add reviewers and escalate an open review without the workflow failing, and every action must carry the administrator's identity, time and reason in the audit trail.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 3.3 AC1–AC5. Behaviour: `../ai-intake/docs/app-behavior.md`, `../ai-intake/docs/specs/slice-6b1-manual-actions.md`; UI copy in `../ai-intake/frontend/src/i18n/en/review.json`.

Effective behaviour in this release:

- Reassign and Delegate take a person from the step's review area who the server says is eligible; the requester is never a candidate.
- Reassigning a step nobody picked up makes it **Under review**. Delegating keeps the original assignee as **Delegated from** and notifies both people.
- Add reviewer adds a review row for an area that is not already reviewing, at the current or a later stage, blocking or advisory, with an SLA and a reason. A second review for the same area is refused; for a same-area second opinion, delegate or reassign the existing step.
- Escalate makes the request **High** and moves it to the top of the queue, notifies the area's escalation contact (or administrators when none), and cannot be repeated on the same step.
- Every manual action's reason is internal: it is in History and the admin audit log, not shown to the requester.
- Closed or decided steps are not manual-assignment targets; only open reviews can be handed over or escalated.

Automation:

- `tests/api/us-3.3-manual-assignment.test.ts` — AC1 (reassign to an eligible area reviewer, step becomes Under review and the new assignee is notified, with reason), AC2 (delegate to a second Legal reviewer, both people notified, `delegatedFrom` set, and the recipient sees the step in their queue with Recommend/Not recommend/Request Information available), AC3 (add a Legal review with reason and see it start; a second review for the same area refused), AC4 (escalate sets High and notifies the escalation contact; repeat refused), AC5 (History and Admin audit log carry each action, actor and reason).
- The same file's second case covers permission/refusal negatives: a reviewer cannot reassign, add-reviewer options, or read candidates; a conflicting repeat is `409`.
- `tests/e2e/us-3.3-manual-assignment-journey.test.ts` — AC1–AC5 through the UI: add reviewer, reassign, delegate, escalate with reasons, and History shows every reason.
- `tests/e2e/us-3.3-set-priority-journey.test.ts` — Set priority to High with a reason: the header shows High and History records the reason.
- `tests/api/reason-required.test.ts` — Set priority refuses a blank or missing reason.
- `tests/e2e/us-3.2-reviewer-action-journey.test.ts` — the reviewer's side of the hand-over: the new assignee can pick up and act on the step.
- `tests/api/reason-required.test.ts` — every reason- or comment-bearing action refuses a blank/missing text: reviewer actions and step override, reassign/delegate/escalate, Add reviewer, Set priority, role-mapping add/edit/remove, escalation-user set/remove and override-submit.
- `tests/ui/history-audit.test.ts` — History shows who, what and the reason (and **Portal** for a system action); the Admin audit log shows actor, action, entity, Request ID and reason.

Preconditions (common to all cases):

- Signed in as `admin`; `reviewerTech` reviews Legal/Security/Enterprise Architecture and is the Legal escalation contact; `reviewerLegal` is a second Legal reviewer; `requester1` owns the request.
- The request has an open review step; for the Legal cases, add a Legal review first with **Add reviewer**.
- On local, the Administration user is `local-admin`; on Dev use the shared administrator persona.
- `${portalUrl}` is the portal's canonical entry URL; local API is `http://127.0.0.1:8080`.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-3.3, ac1, reassign, admin, smoke
-->

# An administrator reassigns an open review to another eligible reviewer

The administrator must be able to change the owner of any open review, at any workflow stage, and the new owner must be told (US 3.3 AC1).

Requirement: `US 3.3 AC1`.

## Steps

- As `admin`, open a submitted request, add a **Legal** review through **Add reviewer**, and open **Reviews**
- Select **Manage the Legal review** → **Reassign**
  *Expected*: The dialog names the Legal review, explains that the chosen person is notified and that an unclaimed review becomes Under review, and requires a **Reason**.
- Open the **Reviewer** list
  *Expected*: Only eligible Legal reviewers are offered, including Local Reviewer and Local Reviewer 2; the requester is not offered.
- Leave **Reviewer** empty or **Reason** blank and save
  *Expected*: Saving is refused with the required field marked; the step is unchanged.
- Choose Local Reviewer, enter a unique reason and save
  *Expected*: The Legal step becomes **Under review** with Local Reviewer as assignee; the reason is not shown to the requester.
- As Local Reviewer, open notifications
  *Expected*: An **assigned you the Legal review** notification links to the request; on Dev the email is also received.
- Open **Reviews** and **History** as the administrator
  *Expected*: Reviews shows the new assignee; History records the reassignment with the reason, administrator and time.
- Reassign the same step to Local Reviewer 2 with another reason
  *Expected*: The owner changes again; the earlier action remains in History.
- Try to reassign a decided/closed step
  *Expected*: No Manage action is offered; the API refuses the change and the decided step keeps its owner/decision.

<!-- test
type: manual
priority: critical
tags: us-3.3, ac2, delegate, notification, admin
-->

# An administrator delegates an assigned review and both reviewers are notified

The original owner must stay informed while another eligible reviewer takes the review temporarily (US 3.3 AC2).

Requirement: `US 3.3 AC2`.

## Steps

- Open an assigned Legal review (for example reassign it to Local Reviewer first)
- Select **Manage the Legal review** → **Delegate**
  *Expected*: The dialog names the current assignee, says both people are notified, and requires a **Reason**.
- Open the **Reviewer** list
  *Expected*: Local Reviewer 2 is offered; Local Reviewer (the current owner) and the requester are not offered.
- Choose Local Reviewer 2, enter a unique reason and save
  *Expected*: The step's assignee becomes Local Reviewer 2 and **Delegated by Local Reviewer** is shown on the step.
- As Local Reviewer, open notifications
  *Expected*: A **delegated your Legal review ... to Local Reviewer 2** notification is received.
- As Local Reviewer 2, open notifications
  *Expected*: A **delegated the Legal review ... to you** notification links to the request.
- As Local Reviewer 2, open the request and take a review action
  *Expected*: The delegated reviewer can act on the step; the action records Local Reviewer 2 as the actor.
- Open **History** and the **Audit log**
  *Expected*: The delegation records the administrator, time, reason and the original/new reviewer.
- Try to delegate a step that has no assignee
  *Expected*: Delegate is unavailable or refused; assign or reassign the step first.

<!-- test
type: manual
priority: critical
tags: us-3.3, ac3, add-reviewer, blocking, advisory, admin
-->

# An administrator adds an additional reviewer or review area

The administrator must be able to add cross-functional or second-opinion review without restarting the request (US 3.3 AC3).

Requirement: `US 3.3 AC3`.

## Steps

- As `admin`, open a request that is under review and select **Add reviewer**
  *Expected*: A dialog opens with a review row: **Review area**, **Stage**, **Blocking or advisory**, **SLA**, plus **Add another area**.
- Add **Legal**, current stage, **Blocking**, **Standard** SLA, and a unique **Reason**; save
  *Expected*: A Legal review is created in the current stage and appears as **Received** (or in the Legal queue if the stage has started); Legal reviewers are notified.
  *Expected*: History records **Reviews added** with the reason and administrator.
- Add an **Advisory** review for another area and save
  *Expected*: The advisory review appears with **Advisory** and does not hold the request; its reviewers can comment.
- Try to add **Legal** again while the Legal review is open
  *Expected*: The row is marked **Already reviewing** (or the API refuses with `409`); the existing review is not duplicated.
- Try to add a review for an inactive/unknown area, a stage earlier than the current one, or an unknown SLA
  *Expected*: Validation refuses the row with the matching error; nothing is created.
- Close all blocking stage-10 reviews and add a new blocking review at stage 10
  *Expected*: The stage has already passed, so the new review starts at the current or a later stage; it does not silently reopen an earlier stage.
- For a same-area second opinion, use **Delegate** or **Reassign** on the existing step
  *Expected*: The same area is never duplicated; the hand-over keeps one Legal step and records both reviewers.

<!-- test
type: manual
priority: critical
tags: us-3.3, ac4, escalate, priority, notification, admin
-->

# An administrator escalates a review, which becomes High and notifies the escalation contact

Escalation must lift the request to the top of the queue and tell the right person (US 3.3 AC4).

Requirement: `US 3.3 AC4`.

## Steps

- As `admin`, open an open Legal review and select **Manage the Legal review** → **Escalate**
  *Expected*: The dialog says the priority becomes High and the Legal escalation contact (or administrators) is told, and requires a **Reason**.
- Leave the reason blank and save
  *Expected*: Saving is refused; the priority is unchanged.
- Enter a unique reason and save
  *Expected*: The request priority becomes **High**; the request moves to the top of the affected review queues.
- As Local Reviewer (the Legal escalation contact), open notifications
  *Expected*: An escalation notification names the Legal review and says the priority is High; on Dev the email is also received.
- As a reviewer, open the queue
  *Expected*: The escalated request is above normal-priority requests; with queue sorting by priority then submission this is visible.
- Escalate the same step again
  *Expected*: The repeat is refused with a conflict (`409`); the original escalation and timestamp remain.
- Escalate a second open step on an already-High request
  *Expected*: The dialog says the priority is already High, still notifies the escalation contact, and records the reason; the priority stays High.
- Open **History** and the **Audit log**
  *Expected*: Each escalation records the administrator, time, reason and area.

<!-- test
type: manual
priority: high
tags: us-3.3, ac5, audit, permissions, negative
-->

# Every manual action is auditable, and only administrators can perform it

Manual assignment must be accountable and restricted (US 3.3 AC5).

Requirement: `US 3.3 AC5`.

## Steps

- Perform one of each manual action on a request: add reviewer, reassign, delegate, escalate, each with a distinct reason
- Open **History**
  *Expected*: Each action is listed with the administrator's name, timestamp and its reason; actions are in chronological order.
- As `admin`, open **Audit log**, filter by the Request ID and expand each entry
  *Expected*: The entries have action, entity, actor, time, reason and the affected area; rule keys are shown where applicable.
- Export the audit log as CSV
  *Expected*: The export contains the same actions, reasons and administrator identity.
- As `reviewerTech`, call `POST /api/review-steps/{id}/reassign`, `/delegate`, `/escalate` or `POST /api/requests/{id}/review-steps` directly
  *Expected*: Every call is refused with `403`; the request is unchanged.
- As `reviewerTech`, call `GET /api/requests/{id}/review-step-options`
  *Expected*: The call is refused with `403`; only administrators can read the add-reviewer options.
- As `admin`, send a manual action with a stale step or request version
  *Expected*: The call is refused with a conflict (`409`); the UI offers **Reload**, and the latest state is not overwritten.
- Check the requester's view and notifications after a manual action
  *Expected*: The requester sees the effect (for example a new review or High priority) but not the administrator's internal reason.

- Open the same request's **History** at phone width
  *Expected*: The card list shows each action, the actor, the time and the reason; **Portal** is shown for system actions.

<!-- test
type: manual
priority: critical
tags: test, us-3.3, reason, validation, negative, admin, reviewer
-->

# Every action that needs a reason refuses to save without one

A reason or comment is part of the audit record, so neither the dialog nor the API may save the action without it (US 3.3 AC1–AC5; US 5.2 AC2).

Requirement: `US 3.3 AC1–AC5`, `US 5.2 AC2`.

## Steps

- As `reviewerTech`, open an assigned review step and open each review action: **Recommend**, **Not recommend**, **Request Information**, **Add Recommendation**, **Not Applicable**
  *Expected*: Each dialog has a required comment/question/reason; **Save** is disabled or refuses while it is blank, and the step is unchanged.
- As `admin`, open **Manage** on a step and try **Reassign**, **Delegate** and **Escalate** with an empty reason
  *Expected*: Each dialog marks **Reason** required; no hand-over or priority change is saved.
- As `admin`, open **Add reviewer** and **Set priority** and leave the reason empty
  *Expected*: Each dialog marks **Reason** required; no review or priority change is saved.
- As `admin`, open **Admin → Access → Role mappings**, add a mapping, edit it, and remove it with a blank reason each time
  *Expected*: **Reason** is required; the mapping is not added, changed or removed.
- As `admin`, set and remove an escalation user with a blank reason
  *Expected*: **Reason** is required; the escalation contact is unchanged.
- As `admin`, override-submit a draft whose requester asked for help with a blank reason
  *Expected*: **Reason** is required; the draft stays a draft.
- Repeat one of the dialogs with only spaces in the reason, and call one endpoint directly without the reason field
  *Expected*: Whitespace and a missing reason are refused (`400`); nothing is saved or audited as a successful change.

<!-- test
type: manual
priority: critical
tags: us-3.3, admin, priority, audit, smoke
-->

# An administrator sets a request's priority with a reason

Priority drives the queue order, so only an administrator changes it, and the change is reasoned and audited (Arch Q30; Spec 5.8).

Requirement: `US 3.3 AC5`, `Arch Q30`.

## Steps

- As `admin`, open a submitted request and its **Actions**
  *Expected*: **Set priority** is offered; the current priority is not offered again.
- Choose **High**, leave **Reason** empty and select **Save**
  *Expected*: **Reason** is required; nothing is saved.
- Enter a reason and select **Save**
  *Expected*: **Priority set** is shown; the header's **Priority** becomes **High**.
- Open the _Review queue_
  *Expected*: The request sorts above Medium and Low steps.
- Open **History** and the Admin audit log
  *Expected*: The priority change shows the administrator, the new value and the reason.
- As `reviewerTech`, open the same request
  *Expected*: No **Set priority** action is offered.
- Try the priority endpoint directly as a Reviewer with a reason
  *Expected*: Refused (`403`); the priority is unchanged.
