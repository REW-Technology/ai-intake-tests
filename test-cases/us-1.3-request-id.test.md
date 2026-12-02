<!-- suite
tags: us-1.3, request-id, regression
-->

# US 1.3 — Single Request ID

Every submitted request gets one unique, human-readable Request ID that is generated at submission, never changes, is shown everywhere and can be searched. The ID convention is `<BU>-<MMYY>-<NNNNN>`: 2–3 letters from the Business Unit Alignment, the submission month and year as four digits, and five digits for the order of submission starting at `00001`.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 1.3 AC1–AC6. Behavior: `../ai-intake/docs/app-behavior.md` and `../ai-intake/docs/specs/slice-5-request-status.md`.

Automation:

- `tests/api/us-1.3-request-id.test.ts` — AC1 (no ID on a draft, unique and formatted on submit), AC2/AC3 (format, immutable through a status change, never reused), AC4 (notifications carry the Request ID), AC5 (search by full ID, lower case and prefix), AC6 (audit log, history and the review comment).
- `tests/ui/us-1.3-search-notifications.test.ts` — AC4 (the notification shows the ID) and AC5 (the top-bar search opens the request, or lists the matches).
- `ai-initiative-request-creation.test.md` — the submit case covers AC1/AC2 through the form.

Preconditions (common to all cases):

- A signed-in user with the Requestor role (`requester1`) and, where a review action is needed, `reviewerTech` who can act on the request (submit with **Data Sensitivity Classification** = **Confidential** so it routes to **Security Architecture**, or use a request already in that queue).
- `${portalUrl}` is the portal's canonical entry URL.
- `${buCode}` is the code of the **Business Unit Alignment** chosen in the form (2–3 letters, for example `TSA`).
- Dev data is disposable; do not use real or confidential data.
- Mailbox access on Dev follows `qa-docs/qa-access-and-testing.md` (corporate network/VPN, password from Tiago).

<!-- test
type: manual
priority: critical
tags: us-1.3, ac1, ac2, request-id, smoke
-->

# A draft has no Request ID and each submission gets a unique, standard ID

A Request ID must appear only at submission, not on a draft, and every submitted request must get its own ID in the standard format (US 1.3 AC1, AC2).

Requirement: `US 1.3 AC1`, `US 1.3 AC2`.

## Steps

- Start a new **AI Initiative**, enter a Request name and one answer, and select **Save draft**
  *Expected*: The draft is saved and the address shows `/drafts/:id`.
- Open _My requests_
  *Expected*: The draft is listed with **No ID yet** in its Request ID cell (or in the card's meta line below md).
  *Expected*: The draft has no Request ID anywhere.
- Complete every required field, including at least one KPI and the required STEP questions, and submit
  *Expected*: The _Submitted_ page shows a Request ID in the form `${buCode}-<MMYY>-<NNNNN>`.
  *Expected*: The prefix is `${buCode}`, the four digits are the submission month and year, and the last five digits are `00001` or the next free order.
- Record the ID as `${requestId1}`.
- Create and submit a second request
  *Expected*: Its ID `${requestId2}` has the same shape and a different five-digit order.
  *Expected*: `${requestId1}` and `${requestId2}` are not equal.
- Open both requests from _My requests_
  *Expected*: Each detail shows its own Request ID.

<!-- test
type: manual
priority: critical
tags: us-1.3, ac3, request-id
-->

# The Request ID never changes, is never reassigned and is never reused

Once generated, the ID is immutable: workflow changes do not alter it, and another request never receives it (US 1.3 AC3).

Requirement: `US 1.3 AC3`.

## Steps

- Use `${requestId1}` in **Under Review**
- As `reviewerTech`, open it from the review queue, select **Assign to me** when offered, choose **Request Information**, enter **Which systems hold the data?** and select **Send question**
  *Expected*: The request status becomes **Information Requested**.
  *Expected*: The detail's Request ID is still `${requestId1}`.
- As `requester1`, open the detail and send a reply
  *Expected*: The status changes and the reply is recorded.
  *Expected*: The header, the History tab and the notification all still show `${requestId1}`.
- As an administrator, select **Set priority** and choose another priority
  *Expected*: The priority changes and the Request ID is still `${requestId1}`.
- Create and submit a new request
  *Expected*: The new request gets a new ID; `${requestId1}` still belongs to the first request.
  *Expected*: No request other than the first shows `${requestId1}`.
- Look for any control that edits the Request ID on the detail page, _My requests_ and the Submitted page
  *Expected*: There is none; the ID is shown as read-only text or a link.
- Search for `${requestId1}` in the top-bar search
  *Expected*: The first request opens; the new request does not.

<!-- test
type: manual
priority: critical
tags: us-1.3, ac4, request-id, smoke
-->

# The Request ID is shown on the detail, the dashboard and every notification

The ID must be prominent wherever the request appears, including every system-generated notification about it (US 1.3 AC4).

Requirement: `US 1.3 AC4`.

## Steps

- Submit a request and record its Request ID as `${requestId}`
- Open its detail from _My requests_
  *Expected*: The header shows `${requestId}` prominently above the Request name.
- Open _My requests_
  *Expected*: The row shows `${requestId}` as the Request ID link; below md the card's meta line shows `${requestId}`.
- Open _Home_
  *Expected*: **Your requests** shows `${requestId}` for the request, linked to its detail.
- As `reviewerTech`, request information on the request
  *Expected*: The requester gets an in-portal notification.
- As `requester1`, open the notifications (the bell or _Notifications_)
  *Expected*: The item says **Security Architecture needs more information on "<request name>"**.
  *Expected*: Beneath the text, the item shows `${requestId}` and the time.
  *Expected*: Opening the item goes to the request, and the notification is marked read.

<!-- test
type: manual
priority: critical
tags: us-1.3, ac5, request-id, search, smoke
-->

# The Request ID is searchable from the top-bar search

The top-bar search must find a request by its full Request ID, its prefix and regardless of case (US 1.3 AC5).

Requirement: `US 1.3 AC5`.

## Steps

- In **Search requests**, type the full `${requestId}` and press Enter
  *Expected*: The request's detail opens directly at `/requests/:id`.
  *Expected*: The page shows the same `${requestId}`.
- Clear the search, type `${requestId}` in lower case and press Enter
  *Expected*: The same detail opens; the search ignores case.
- Clear the search, type the prefix `${buCode}-<MMYY>` and press Enter
  *Expected*: The _Search results_ page opens at `/search?q=...`.
  *Expected*: Every matching request is listed with its full Request ID; opening one opens its detail.
- Clear the search, type a full-looking ID that does not exist (for example `TSA-9999-99999`) and press Enter
  *Expected*: The _Search results_ page opens and says **No requests match**.
- Clear the search, type one character and press Enter
  *Expected*: The field says **Type at least 2 characters**; no page changes.

<!-- test
type: manual
priority: important
tags: us-1.3, ac6, request-id, audit
-->

# Audit entries, review actions and comments all reference the Request ID

The audit trail, approval actions and comments must all be tied to the Request ID (US 1.3 AC6).

Requirement: `US 1.3 AC6`.

## Steps

- Submit a request and record its Request ID as `${requestId}`
- As `reviewerTech`, request information with the comment **Which systems hold the data?**
  *Expected*: The request records the review action.
- As `requester1`, open the detail and the **History** tab
  *Expected*: The history lists **Submitted**, **Status changed** and **Review action recorded**, newest first.
  *Expected*: The review entry names the area and shows the reason/comment.
  *Expected*: The page header shows `${requestId}`.
- Open the **Reviews** tab
  *Expected*: The Security Architecture review is listed with the question **Which systems hold the data?**
  *Expected*: The action and its comment belong to the request whose header shows `${requestId}`.
- As an administrator, open **Admin** > **Audit log** and set the **Request ID** filter to `${requestId}`
  *Expected*: Only this request's entries are listed.
  *Expected*: Each row's **Request ID** column shows `${requestId}`.
  *Expected*: The list includes the submission, the status change and the review action, each with its **When**, **Who** and **What**.
- Optional: select **Export CSV**
  *Expected*: The exported rows carry the same Request ID.
