<!-- suite
tags: us-1.4, dashboard, my-requests, regression
-->

# US 1.4 — Request Status Dashboard

The requester's dashboard (_My requests_) shows every request they own, with its stage, owner, dates and outstanding actions, lets them filter and open a request, and highlights what needs their input. Status changes reach them in the portal and by email.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 1.4 AC1–AC6. Behavior: `../ai-intake/docs/app-behavior.md` and `../ai-intake/docs/specs/slice-5-request-status.md`.

Automation:

- `tests/api/us-1.4-dashboard.test.ts` — AC1/AC2 (the user's requests, newest update first, with every row field), AC3 (status, request type, business unit and date-range filters), AC5 (the portal notification and the queued email within five minutes).
- `tests/ui/us-1.4-dashboard.test.ts` — AC2 (the table row and the phone card), AC3 (the filters wired to the list) and AC6 (Action needed and the Home banner).
- `tests/ui/us-1.4-detail.test.ts` — AC4 (a row opens the detail with its history and its outstanding reply).
- `tests/ui/my-requests-reply.test.ts` — AC6 (a waiting question is answered in place on My requests and its card leaves).
- `tests/ui/notifications-bell.test.ts` — AC5 (the bell's unread count including 99+, the panel, Mark all as read, See all and Unread only).
- `tests/ui/request-detail-tabs.test.ts` — AC4 (Details, Reviews, Information requests, Attachments and History by role, the Summary report only when allowed, and the question thread).

Preconditions (common to all cases):

- A signed-in user with the Requestor role (`requester1`) who owns at least three requests: one **AI Initiative** in **Under Review** with **Business Unit Alignment** `${buA}`, one **Data Access** **Draft** with `${buB}`, and one submitted request in another status (for example **Information Requested**). At least one of them is routed to **Security Architecture** (submit with **Data Sensitivity Classification** = **Confidential**) so `reviewerTech` can act on it.
- `${portalUrl}` is the portal's canonical entry URL.
- `${buA}` and `${buB}` are different selectable business units (for example Test Unit Alpha and Test Unit Beta).
- Dev data is disposable; do not use real or confidential data.
- Mailbox access on Dev follows `qa-docs/qa-access-and-testing.md` (corporate network/VPN, password from Tiago).

<!-- test
type: manual
priority: critical
tags: us-1.4, ac1, dashboard, smoke
-->

# My requests lists only my requests, newest update first

The dashboard must show all of the signed-in user's requests and no one else's, ordered by the last update by default (US 1.4 AC1).

Requirement: `US 1.4 AC1`.

## Steps

- Open _My requests_
  *Expected*: Every request listed belongs to `requester1`; no request of another user is shown.
  *Expected*: The order is newest **Last updated** first (compare the visible dates down the column or on the cards).
- As `reviewerTech`, request information on the oldest of the requests
  *Expected*: That request's last update becomes the current time.
- As `requester1`, reload _My requests_
  *Expected*: The request that just changed is now the first row (or first card).
- Open _Home_ and compare **Your requests**
  *Expected*: It shows only the user's active requests, also newest update first.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac2, dashboard, smoke
-->

# Each request row shows its ID, name, type, status, owner, submission date and last update

Every row must carry all seven fields, so the requester can read the request's state without opening it (US 1.4 AC2). Run this case at desktop or tablet width, where the dashboard is a table; the card shown on phones is covered by the note in the suite.

Requirement: `US 1.4 AC2`.

## Steps

- Open _My requests_ at desktop width
  *Expected*: The columns are **Request ID**, **Request name**, **Request type**, **Status**, **Assigned owner**, **Submitted** and **Last updated**.
- Read the submitted **AI Initiative** row
  *Expected*: **Request ID** is its ID link, **Request name** its name and **Request type** **AI Initiative**.
  *Expected*: **Status** is its current status chip, with the areas it waits on beside it when it is Under Review or Architecture Review.
  *Expected*: **Assigned owner** names the owner ("You" when the requester owns the next step, otherwise the area or person).
  *Expected*: **Submitted** is the submission date and **Last updated** is the last change date.
- Read the **Draft** row
  *Expected*: **Request ID** shows **No ID yet** (the name is the link).
  *Expected*: **Submitted** is empty; **Last updated** is filled.
- Repeat at tablet width
  *Expected*: The same seven columns are shown; none is dropped.

Note: below md (phones) each request is a card with the name, "ID · type", **Last updated** and the status chip. The card does not show **Assigned owner** or **Submitted**; confirm with the product owner whether AC2's row fields are required at phone width.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac3, dashboard, filters
-->

# Requests can be filtered by status, request type, business unit and date range

Filters must narrow the list by each dimension and combine, and clearing them must restore every own request (US 1.4 AC3).

Requirement: `US 1.4 AC3`.

## Steps

- Open _My requests_ (on a phone, select **Filters** to open the drawer)
  *Expected*: The filters offer **Status**, **Business unit**, **Submitted from** and **Submitted to**.
  *Expected*: A tab per request type and **All** are shown above the list.
- Select the **Data Access** tab
  *Expected*: Only Data Access requests are listed; the tab shows its count of all the user's requests.
- Select **All**, then choose **Status** = **Draft**
  *Expected*: Only drafts are listed; the list updates as the choice is made.
  *Expected*: A second status can be added to the filter.
- Clear the filters, then choose **Business unit** = `${buB}`
  *Expected*: Only requests whose Business Unit Alignment is `${buB}` are listed.
- Clear the filters, then set **Submitted from** and **Submitted to** around the known submission dates
  *Expected*: Only requests submitted in the range are listed; drafts (no submission date) are excluded.
- Combine a status with a business unit that has no matching request
  *Expected*: The list says **No requests match these filters** and offers **Clear filters**.
- Select **Clear filters** (on a phone, select **Show results** to close the drawer)
  *Expected*: Every own request is listed again.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac4, dashboard, detail, smoke
-->

# Opening a request shows its detail, approval history and outstanding actions

A row must open the full request view: header, content, approval history and what is still outstanding (US 1.4 AC4).

Requirement: `US 1.4 AC4`.

## Steps

- In _My requests_, select the Request ID link of the **AI Initiative** (on a phone, tap the request card)
  *Expected*: The request detail opens at `/requests/:id`.
- Read the header
  *Expected*: The Request ID, Request name, Request type, status chip, Business unit, Priority and Assigned owner (when it names a person or "You") are shown.
  *Expected*: **Submitted**, **Last updated** and **Next step** are shown.
- Open the **History** tab
  *Expected*: Entries are listed newest first with **When**, **Who**, **What** and **Reason**.
  *Expected*: The entries include **Submitted**, **Status changed** and any review actions.
- Open the **Reviews** tab
  *Expected*: The review areas are listed with their status and actions/comments.
- If the request is **Information Requested**, find the outstanding question
  *Expected*: On desktop it is in the right-hand **Actions** card; on a phone select **Actions** to open the drawer.
  *Expected*: The question, the area that asked it, the date and a **Your reply** box are shown.
- Go back to _My requests_ and open a different request
  *Expected*: The detail shows that request's own ID, header, history and outstanding actions.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac5, dashboard, notifications, email
-->

# A status change notifies the requester in the portal and by email within five minutes

Every status change must reach the requester both in the portal and by email, within five minutes (US 1.4 AC5).

Requirement: `US 1.4 AC5`.

## Steps

- Note the time, then as `reviewerTech` request information on `${requestId}`
  *Expected*: The request moves to **Information Requested**.
- As `requester1`, watch the portal for up to five minutes
  *Expected*: The bell's unread count increases.
  *Expected*: _Notifications_ shows a new item **Security Architecture needs more information on "<request name>"**.
  *Expected*: The item shows `${requestId}` and the time it was sent.
  *Expected*: Opening the item goes to the request and marks it read.
- Open `requester1`'s mailbox (Dev shared mailbox, per `qa-docs/qa-access-and-testing.md`)
  *Expected*: An email about the status change arrives within five minutes of the action.
  *Expected*: The email names `${requestId}` and links to the request.
- Optional: repeat with another status change (for example the reviewer asks a second question after the reply)
  *Expected*: A second in-portal notification and a second email arrive within five minutes.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac6, dashboard, highlight, smoke
-->

# Outstanding actions required from the requester are visually highlighted

When the requester must act, the dashboard must show it without opening the request, and the highlight must clear once they act (US 1.4 AC6).

Requirement: `US 1.4 AC6`.

## Steps

- As `reviewerTech`, request information on `${requestId}`
  *Expected*: The request becomes **Information Requested**.
- As `requester1`, open _My requests_
  *Expected*: An **Action needed** section appears above the list with a card **Security Architecture needs more information**.
  *Expected*: The card shows the question, **Asked <date>** and a **Your reply** box.
  *Expected*: The request's status is **Information Requested** in the list.
- Open _Home_
  *Expected*: A warning banner says **1 request needs your input** with a **Respond** link.
  *Expected*: In **Your requests**, the request's next action is **Reply to the reviewer's question**.
- Reply to the question from **Action needed** (or from the request's Actions) and select **Send reply**
  *Expected*: A **Reply sent** confirmation is shown.
  *Expected*: The **Action needed** card disappears and the Home banner clears.
  *Expected*: The notification and the request's status/next step reflect the reply.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac5, notifications, bell, smoke
-->

# The notifications bell and page carry unread state and open a request

Status changes and questions reach the user in the portal, and the bell says what is unread (US 1.4 AC5; Spec 4.10).

Requirement: `US 1.4 AC5`.

## Steps

- With at least one unread notification, open any signed-in page
  *Expected*: The bell's name is **Notifications, N unread** and its badge shows N.
  *Expected*: Above 99 the badge and name show **99+**.
- Select the bell
  *Expected*: The latest notifications show, newest first, each with its text, Request ID and time; unread ones say **New**.
  *Expected*: From md up the panel is a popover; on a phone it is a full-screen dialog.
- Select **Mark all as read**
  *Expected*: Every item loses **New**, the count clears, and the bell's name becomes **Notifications**.
- Select **See all**
  *Expected*: The Notifications page opens.
- Turn **Unread only** on, then off
  *Expected*: The page asks the server for unread notifications only, then for all; the list follows.
- Open a notification that links to a request
  *Expected*: It is marked read and its request opens; a STEP-override ask opens the administrator's view.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac6, reply, action-needed, smoke
-->

# A question waiting for the requester is answered in place

When a reviewer asks for information, the requester answers from My requests without opening the request (US 1.4 AC6; Spec 4.5).

Requirement: `US 1.4 AC6`.

## Steps

- As `reviewerTech`, request information on the requester's request
  *Expected*: The request becomes **Information Requested** and the requester is notified.
- As `requester1`, open _My requests_
  *Expected*: **Action needed** shows a card **Security Architecture needs more information** with the question, **Asked <date>** and a **Your reply** box.
- Type an answer and select **Send reply**
  *Expected*: **Reply sent** is shown; the card leaves as the open questions are read again.
- Reload _My requests_
  *Expected*: The answered card stays gone; the request shows its new status and next step.

<!-- test
type: manual
priority: critical
tags: us-1.4, ac4, request-detail, tabs, role, smoke
-->

# Request detail shows its tabs and only the tabs the role allows

Opening a request shows its content in tabs, with the role deciding which tabs and actions appear (US 1.4 AC4; Spec 4.6).

Requirement: `US 1.4 AC4`.

## Steps

- As `requester1`, open one of your submitted requests
  *Expected*: The tabs are **Details**, **Reviews**, **Information requests**, **Attachments** and **History**.
  *Expected*: **Summary report** is absent.
  *Expected*: The Actions panel offers only the actions you can take now (for example **Reply**, **Withdraw**, **Edit answers** or **Update and resubmit**), or says **Nothing to do here right now**.
- Open **Information requests**
  *Expected*: Each question shows its area, who asked, when, the question, and its reply or **Waiting for the requester's reply**.
- Open **Attachments** and **History**
  *Expected*: Attachments lists the files (or **No files**); History lists the audited actions with actor, action and reason.
- As `reviewerTech` on the same request, open the tabs
  *Expected*: **Reviews** shows the area, status, assignee, due date and comments; your step actions are offered.
  *Expected*: **Summary report** appears when the request is Under review and the reviewer may read it.
- As an Observer, open the same request
  *Expected*: Only the Request Summary is shown; the tabs above and the full answers are not offered.
- Below md, open the **Show** select
  *Expected*: The same tabs are offered one at a time.
