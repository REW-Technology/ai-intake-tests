<!-- suite
tags: us-1.1, ac1, regression
-->

# US 1.1 AC1 — Single, bookmarkable entry point

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 1.1 AC1: "The portal provides a single, bookmarkable URL as the entry point for all request types." Behavior: `../ai-intake/docs/app-behavior.md` sections 3, 4.1, 5.1, 5.9.

Automation: `tests/e2e/us-1.1-access-intake-portal.test.ts`

- Cases 1-3 -> `requester opens Home by direct navigation to the portal URL`
- Cases 4-6 -> `requester starts every active request type from Home inside the portal`
- Case 7 -> `requester opens a request-type URL inside the same portal`

Scope: AC1 only. AC2 (request-type presentation), AC3 (SSO redirect), AC4 and AC5 (own requests, stage, next action), AC6 (responsive), AC7 (load time) and the NFRs are out of scope and will be covered separately.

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
