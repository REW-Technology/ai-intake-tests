<!-- suite
tags: us-1.1, ac1, regression
-->

# US 1.1 AC1 — Single, bookmarkable entry point

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 1.1 AC1: "The portal provides a single, bookmarkable URL as the entry point for all request types." Behavior: `../ai-intake/docs/app-behavior.md` sections 3, 4.1, 5.1, 5.9.

Automation — the suite now covers the whole user story:

- **AC1** — `tests/e2e/us-1.1-access-intake-portal.test.ts`
  - Case 1 -> `requester opens Home by direct navigation to the portal URL`
  - Case 2 -> `requester sees the same Home when opening the portal URL in a new tab`
  - Case 3 -> `the portal entry URL carries no user- or session-specific parts`
  - Cases 4-6 -> `requester starts every active request type from Home inside the portal`
  - Case 7 -> `requester opens a request-type URL inside the same portal`
- **AC2** — `tests/ui/us-1.1-home.test.ts`, request types grouped by category with descriptions.
- **AC3** — `tests/api/us-1.1-access.test.ts`; the deployed e2e case `a visitor without a session is redirected to the SSO sign-in` (skipped locally, where fake users sign in).
- **AC4/AC5** — `tests/ui/us-1.1-home.test.ts` for the Home rows, and `tests/api/us-1.1-home.test.ts` for the user's own data and the waiting-on areas.
- **AC6** — `tests/ui/us-1.1-home.test.ts`, at web, tablet and mobile widths (rail from md up, drawer below).
- **Home blocks by role** — `tests/ui/home-reviews.test.ts`: Your reviews counts and the no-area notice, Needs attention, the background-jobs warning, and their absence for a Requester.
- **AC7** — `tests/e2e/us-1.1-access-intake-portal.test.ts`, Home usable within three seconds.
- **WCAG 2.1 AA** — the e2e Home accessibility test (axe).
- **Availability (99.5%)** — operational; not asserted by the functional suite.

The manual cases below remain the AC1 detail; the other acceptance criteria are covered by the automated files above.

Bookmarking itself is a browser action. These cases test the app behavior that makes the URL bookmarkable: a stable, stateless address that can be opened directly and always lands on the portal Home.

Preconditions:

- A signed-in user with the Requestor role. Every signed-in user is a Requestor.
- `${portalUrl}` is the portal's canonical entry URL.
- `${configuredActiveTypes}` is the set of active request types of the live release. On the current seed release: AI Initiative, System Integration, Data Access, Technology Procurement.
- For one request type, `${requestType}` is its displayed name and `${requestTypeKey}` is its configured key.
- The user can open a new browser tab in the same signed-in session.

<!-- test
type: manual
priority: critical
tags: us-1.1, ac1, smoke
-->

# Requester opens Home by direct navigation to the portal URL

The canonical portal URL is the front door. Opening it directly, without an in-app link, must reach Home.

Requirement: `US 1.1 AC1`.

## Steps

- Navigate to `${portalUrl}`
  *Expected*: The _Home_ page opens.
  *Expected*: The top bar title is **Home**.
  *Expected*: The portal shell is visible with the page title and the account menu.
  *Expected*: The **What do you need?** section is visible.
- Read the browser address
  *Expected*: The address has the same origin as `${portalUrl}`.
  *Expected*: The path is `/`.
  *Expected*: The address stays on the portal host.

<!-- test
type: manual
priority: important
tags: us-1.1, ac1
-->

# Requester sees the same Home when opening the portal URL in a new tab

A reusable entry URL must work outside the tab that first opened the portal. This simulates opening a saved address.

Requirement: `US 1.1 AC1`.

## Steps

- Open a new browser tab in the same signed-in session
- Navigate to `${portalUrl}`
  *Expected*: The _Home_ page opens.
  *Expected*: The same signed-in user is shown as in the original tab.
  *Expected*: The request type cards are listed.
- Reload the tab
  *Expected*: The _Home_ page remains.
  *Expected*: The address does not change.

<!-- test
type: manual
priority: important
tags: us-1.1, ac1
-->

# Portal entry URL carries no user-specific or session-specific parts

A bookmarked entry URL must not depend on one browser session or one user. The address should stay clean.

Requirement: `US 1.1 AC1`.

## Steps

- Sign in and open the portal through `${portalUrl}`
- Read the browser address
  *Expected*: The path is `/`.
  *Expected*: There is no query string.
  *Expected*: There is no fragment.
  *Expected*: The address contains no user ID, email, or session token.

<!-- test
type: manual
priority: critical
tags: us-1.1, ac1, smoke
-->

# Requester sees every active request type on Home

A single entry point must present all supported request types. A missing type would force the user back to another intake channel.

Requirement: `US 1.1 AC1`.

## Steps

- Open the _Home_ page
- Locate the **What do you need?** section
  *Expected*: One request-type card is shown for each type in `${configuredActiveTypes}`.
  *Expected*: The card names match `${configuredActiveTypes}`.
  *Expected*: No inactive request type is shown.
  *Expected*: All cards are visible without opening a menu or dropdown.

<!-- test
type: manual
priority: critical
tags: us-1.1, ac1, smoke
-->

# Requester starts each request type from Home inside the portal

Selecting any request type must start its form in the same portal, not in a separate intake channel.

Requirement: `US 1.1 AC1`.

## Steps

- Open the _Home_ page
- Select the **${requestType}** card for a type in `${configuredActiveTypes}`
  *Expected*: The request form for `${requestType}` opens.
  *Expected*: The address path is `/drafts/new`.
  *Expected*: The address query has `type=${requestTypeKey}` for the selected type.
  *Expected*: The address has the same origin as `${portalUrl}`.
  *Expected*: The portal shell remains visible.
- Return to the _Home_ page
  *Expected*: The request type cards are shown again.
- Repeat the card selection and return steps for every type in `${configuredActiveTypes}`

<!-- test
type: manual
priority: important
tags: us-1.1, ac1
-->

# Requester uses only the portal to enter any request type

The portal replaces fragmented intake channels. STEP questions are part of a request form, not a separate front door.

Requirement: `US 1.1 AC1`.

## Steps

- Open the _Home_ page
- Review the request-type cards and the navigation for request entry points
  *Expected*: Every request entry point opens a form inside the portal.
  *Expected*: No entry point sends the user to another intake application or host.
  *Expected*: STEP is not offered as a standalone intake channel.

<!-- test
type: manual
priority: normal
tags: us-1.1, ac1
-->

# Requester opens a request-type URL inside the same portal

A request-type address can be copied or shared. It must still resolve to the portal and not to another intake host.

Requirement: `US 1.1 AC1`.

## Steps

- Open the _Home_ page
- Read the link target of the **${requestType}** card
- Open a new browser tab and navigate to that link target
  *Expected*: The request form for `${requestType}` opens.
  *Expected*: The address has the same origin as `${portalUrl}`.
  *Expected*: The address is not redirected to another host.
  *Expected*: The portal shell is visible.

<!-- test
type: manual
priority: critical
tags: us-1.1, home, roles, reviews, needs-attention, smoke
-->

# Home shows Your reviews, Needs attention and background-job warnings by role

Home adds role-specific blocks without changing the entry point (US 1.1 AC2; Spec 4.1): a Reviewer sees their queue counts, an Administrator also sees Needs attention and job warnings, and a Requester sees neither.

Requirement: `US 1.1 AC2`, role definitions.

## Steps

- As `requester1`, open _Home_
  *Expected*: **What do you need?** and **Your requests** show.
  *Expected*: No **Your reviews**, no **Needs attention** and no background-jobs warning.
- As `reviewerTech`, open _Home_
  *Expected*: **Your reviews** shows **Waiting in your areas**, **Assigned to you** and **Overdue** counts.
  *Expected*: Each count opens its queue view: `/review-queue?view=waiting`, `?view=assigned` and `?view=all&overdue=true`.
- As a Reviewer with no review area, open _Home_
  *Expected*: **Your reviews** shows **You have the Reviewer role but no review area. Contact an administrator.**
  *Expected*: Only **Assigned to you** is counted; **Waiting in your areas** and **Overdue** are absent.
- As `admin`, open _Home_
  *Expected*: **Needs attention** shows **Waiting for manual assignment**, **Asked an administrator to submit**, **Rejected in the last N days**, **Reviews assigned to someone without the role** and **STEP areas with no review** counts.
  *Expected*: Each count opens All requests with its Show filter.
  *Expected*: A late background job shows **Background jobs have stopped** with the job names and the longest late time; held emails show **Emails are not being sent**.
- Stop or fail a background job, or hold an email, and reload _Home_
  *Expected*: The matching warning appears; once the job is healthy again it disappears.
