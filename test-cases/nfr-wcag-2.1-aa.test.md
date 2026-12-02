<!-- suite
tags: nfr, wcag, accessibility, regression
-->

# NFR — Accessibility (WCAG 2.1 AA)

The portal's main signed-in screens meet WCAG 2.1 AA: every control has an accessible name and role, headings and
landmarks are ordered, colour is never the only carrier of meaning, and the page is usable by keyboard and screen
reader. axe catches the structural violations; the keyboard and screen-reader passes below catch what axe cannot.

Source: `requirements/mvp-requirements-2026-11-03.txt` (NFR — accessibility, WCAG 2.1 AA).

Automation:

- `tests/e2e/us-1.1-access-intake-portal.test.ts` — the public Home page on the real backend and at web, tablet and
  phone widths.
- `tests/ui/wcag.test.ts` — the request form, My requests, a request detail, the notifications list, the review queue
  and the Administrator **Access** screen, each scanned with axe at web, tablet and phone widths (mocked backend).
- `tests/ui/keyboard.test.ts` — keyboard-only alternatives at web, tablet and phone widths: the menu and account menu,
  typing and saving a request name, and a reviewer's action dialog with its required comment.
- `tests/ui/us-6.1-intake-volume.test.ts`, `tests/ui/us-6.2-approval-aging.test.ts`,
  `tests/ui/us-6.3-request-inventory.test.ts`, `tests/ui/us-6.4-scope-summary-report.test.ts` — the dashboards and
  the Scope Summary Report tab.
- `tests/ui/us-6.5-visualisation-standards.test.ts` — each chart's title, description and accessible table/legend.
- The axe scans cover rules `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`. Contrast on custom brand colours, focus order
  and screen-reader announcements are the manual checks below.

Preconditions (common to all cases):

- A signed-in user for each screen (requester, reviewer, administrator), on a local or Dev environment.
- A browser with a screen reader or the browser's accessibility tree, and a keyboard.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: high
tags: nfr, wcag, accessibility, axe
-->

# The main signed-in screens have no WCAG 2.1 AA violations

Every main screen must pass an automated accessibility scan (NFR — WCAG 2.1 AA).

## Steps

- As `requester1`, open the AI Initiative request form, **My requests**, a request's detail and **Notifications**
  *Expected*: No axe-detectable WCAG 2.1 A/AA violation on any of them.
- As `reviewerTech`, open the review queue
  *Expected*: No axe-detectable WCAG 2.1 A/AA violation.
- As `admin`, open **Access**
  *Expected*: No axe-detectable WCAG 2.1 A/AA violation.
- As `admin`, open **Dashboards → Intake volume**, **Approval aging** and **Request inventory**, then a request's
  **Scope Summary Report** tab
  *Expected*: No axe-detectable WCAG 2.1 A/AA violation; each chart is named and its table/legend is announced.
- Repeat the main screens at tablet and phone widths
  *Expected*: The same result; the filters drawer and menus do not introduce a violation.

<!-- test
type: manual
priority: high
tags: nfr, wcag, accessibility, keyboard, screen-reader
-->

# The main flows are usable by keyboard and screen reader

Controls must be reachable and operable without a mouse, and state changes must be announced (NFR — WCAG 2.1 AA).

## Steps

- Tab through the AI Initiative form from the top
  *Expected*: Every control is reachable in reading order with a visible focus ring; each field is announced with its
  label, required state and help text.
- Choose **Confidential** in Data sensitivity so a STEP set appears
  *Expected*: The new set and its reason are announced and focus is not lost; the set's questions are reachable next.
- Open a section that is incomplete and submit
  *Expected*: The error summary announces the failure and links to each incomplete section; the field error is
  associated with its control.
- Add and remove a KPI, and add a value driver
  *Expected*: Each new control is announced; the remove button names the row it removes.
- Open **My requests**, filter, and open a request, then return
  *Expected*: The result count is announced; focus returns to a sensible place.
- As a reviewer, open the review queue and act on a request with a comment
  *Expected*: Dialogs trap focus, are named by their title, close with Escape, and their result is announced.
- With the keyboard alone, open **Open menu** (phone), choose **My requests**, then open and close **Your account** with
  Enter and Escape
  *Expected*: The drawer, page and account menu all operate without a pointer; focus is visible and returns sensibly.
- With the keyboard alone, start a new AI Initiative, type a **Request name**, Tab to **Save draft** and press Enter
  *Expected*: The field accepts the text and the draft saves; no pointer is needed for the field or the action.
- With the keyboard alone as a reviewer, open the request's **Actions** (phone drawer if present), start a review
  action, type the required comment and save
  *Expected*: The dialog is reachable, the comment is entered, and the saved result is announced.
- Check that no meaning is carried by colour alone (status chips, pie slices, required marks)
  *Expected*: Text or an icon accompanies every colour cue.

Note: the automated axe scans are the regression guard; this case is the manual confirmation that the larger flows
remain operable with assistive technology.
