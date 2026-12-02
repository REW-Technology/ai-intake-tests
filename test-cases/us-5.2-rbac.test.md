<!-- suite
tags: test, us-5.2, rbac, roles, security, audit, regression
-->

# US 5.2 — Role-Based Access Control

Portal access and features are controlled by roles that map to DXM RBAC: Requestor, Reviewer, Administrator and Read-Only/Observer. Role mappings are administrator-configurable without a deployment, a person may hold several roles at once, and every permission is enforced by the server, not by hiding menus.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 5.2 AC1–AC5 and Role Definitions. Behaviour: `../ai-intake/docs/architecture.md` (DXM RBAC), `../ai-intake/docs/app-behavior.md`; API `/api/admin/role-mappings`, `/api/admin/users`, `/api/admin/audit-log`; UI copy in `../ai-intake/frontend/src/i18n/en/admin.json` and `system.json`.

Effective behaviour and requirement gaps in this release (D-38, D-40):

- **D-38** — roles are resolved from DXM attributes and administrator email/attribute mappings, not from Entra ID groups. A mapping has a source (`DXM attribute`, `User email`), a value, one role and an optional review area. Only `User email` may be added; an Entra-group source is refused with `422 SOURCE_TYPE_NOT_ALLOWED`.
- Standard mappings (`aiintake:administrator:all`, `aiintake:reviewer:*`, `aiintake:observer:*`, `aiintake:requestor:all`) are locked; editing or removing one is refused with `409 STANDARD_MAPPING_LOCKED`.
- A user's roles are the union of all matching mappings; an Administrator also holds the Reviewer capabilities. AC3 is met as a multi-role union.
- **D-40** — the Observer role does not remove the Requestor role; an Observer can still create requests. Observer read-only scope is a separate entitlement.
- A mapping change applies on the person's next page load/session refresh; the requirement allows up to 15 minutes.
- All checks are server-side: an unauthorised call is refused even when the menu or page is reached directly. An unknown or disabled principal is refused without a portal account being created.
- Role mapping changes are audited with actor, time and reason; the History/audit log does not show internal reasons to requesters.

Automation:

- `tests/api/us-5.2-rbac.test.ts` — AC1/AC2 (mappings resolve multi-role users and the admin can add, edit and remove them with a reason), AC5 plus validation (change applies on the next call; stale version `409 VERSION_CONFLICT`; standard mapping locked `409`; invalid mapping `422 ROLE_MAPPING_INVALID`), and AC4 server-side refusals for requester/reviewer/observer/admin. It also pins D-40: an Observer still holds Requestor; proves an Observer's summaries span business units, carry only the seven summary fields (decision status and value drivers) while the full request and report stay closed; records that a no-role user can still submit on Dev; proves **Needs attention** counts and Show filters are Administrator-only; and has an Administrator override a Not recommend with a reason the requester sees and act in any area without being assigned. A Dev-only case checks the four reviewer personas together cover all 14 review areas and that Legal is held by two of them.
- `tests/api/admin-screens.test.ts` — the remaining Administrator screens: business-unit add/edit/deactivate/export with duplicate, invalid and stale refusals; the working-day calendar add/rename/remove with weekend, missing-name and duplicate refusals; escalation user set/remove with reasons and audit; the user list/detail and email outbox including one email's address; and every admin screen refused to a Requester, Reviewer and Observer.
- `tests/api/admin-audit-log-export.test.ts` — the Audit log's filtered CSV export, its named UTF-8 file, the `AUDIT_LOG_EXPORTED` audit row with the filters and row count, and the refusal to a non-Administrator.
- `tests/api/us-3.2-architecture-review.test.ts` — the requester sees the reviewer feedback the role allows: the information-request question, the Not recommend reason and an Add Recommendation, but not a Recommend comment or a Not Applicable note.
- `tests/api/review-queue-visibility.test.ts` — a reviewer's area visibility and the Waiting, Assigned and All views around Assign to me.
- `tests/ui/us-5.2-rbac.test.ts` — AC1/AC2/AC4 on the mocked UI: role-based routes and menus for requester, reviewer, admin, observer and no-role users; another user's request shows **No access**; request buttons and step actions follow the role (reviewer gets reviewer actions, administrator gets Add reviewer/Set priority/Manage); Home's **Needs attention** counts link to the matching All requests Show filter; the Access screen adds, edits and removes a mapping with a reason, refuses a locked standard mapping and shows a server field error; the phone notice branch.
- `tests/api/us-1.1-home.test.ts` — a request that is not the user's is absent from their active list and answers `404` when opened by its address.
- `tests/e2e/us-5.2-rbac-journey.test.ts` — AC1–AC5 end to end: each role reaches only its pages, a Requester never sees or opens another Requester's request, an Observer opens a request only as its Request Summary, and an Administrator grants and revokes a role that applies on the person's next page load.

Preconditions (common to all cases):

- Personas: `requester1`, `reviewerTech`, `reviewerLegal`, `observer`, `noRole`, `admin`; local users map to `local-requester`, `local-reviewer`, `local-admin`, `local-observer`.
- Use `local-e2e-observer@example.com` (local user `local-e2e-observer`) for mapping changes so the standard personas are not altered.
- Admin pages are available from a laptop or tablet; below the phone width the app shows **Use a laptop or tablet** instead of the admin tables.
- `${portalUrl}` is the portal's canonical entry URL; local app is `http://127.0.0.1:5173`, local API is `http://127.0.0.1:8080`.
- Dev data is disposable; do not use real or confidential data.

Role and page matrix (expected):

| Role | Main menu | Refused |
| --- | --- | --- |
| Requestor | Home, My requests, New request | Admin, Review queue, Approval aging |
| Reviewer | Home, My requests, Review queue | Admin, Approval aging |
| Administrator | Home, My requests, Review queue, Admin, Dashboards | — |
| Observer | Home, All requests, Dashboards | Review queue, Admin, Approval aging, Audit log, Routing rules |
| No role | Home (no access state) | Everything else |

<!-- test
type: manual
priority: critical
tags: test, us-5.2, ac1, ac2, roles, mapping, smoke
-->

# An administrator configures a role mapping without a deployment

A role must be assignable by mapping a DXM attribute or email to a role in the Access screen, and the change must apply without a code deployment (US 5.2 AC1, AC2).

Requirement: `US 5.2 AC1`, `US 5.2 AC2`.

## Steps

- Sign in as `admin` and open **Admin → Access → Role mappings**
  *Expected*: The mapping list shows the standard mappings and their roles/areas; standard entries are marked **Standard** and offer no edit or remove action.
- Select **Add mapping**
  *Expected*: A dialog asks for Source, Value, Role, Review area (for Reviewer), and Reason.
- Choose **User email**, enter `local-e2e-observer@example.com` (local) or the Dev test user's email, choose **Reviewer** and **Legal**, and enter a reason
  *Expected*: The mapping is saved, appears in the list, and is audited with the reason and the administrator's identity.
- Sign in as that user (or reload their session) and open the main menu
  *Expected*: **Review queue** appears and the queue opens; no deployment or restart was needed.
- Remove the mapping with a reason
  *Expected*: The mapping disappears; on the user's next page load the **Review queue** is gone.
- Try to add a mapping whose value is empty or whose review area is missing for a Reviewer
  *Expected*: The field is marked invalid and the server refuses with `422 ROLE_MAPPING_INVALID`; the list is unchanged.
- Try to add or remove an Entra ID group source
  *Expected*: The source is not offered or is refused with `422 SOURCE_TYPE_NOT_ALLOWED` (D-38).
- Try to edit or remove a **Standard** mapping
  *Expected*: The action is unavailable or refused with `409 STANDARD_MAPPING_LOCKED`.
- Save the same mapping twice or save an outdated version
  *Expected*: The second save is refused with `409 VERSION_CONFLICT`; the list refreshes to the current version.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, ac3, multi-role, union, smoke
-->

# A person can hold several roles at once and gets the union of their permissions

Multiple matching mappings must combine; a Requestor who is also a Reviewer must see both sets of features (US 5.2 AC3).

Requirement: `US 5.2 AC3`.

## Steps

- As `admin`, add a Reviewer mapping for a user who already has the Requestor role
  *Expected*: The user now has both roles; the admin user detail shows both.
- Reload as that user and open the main menu
  *Expected*: **New request**/intake features and **Review queue** are both available; nothing from the Requestor role is lost.
- Add a second area role (for example Governance) for the same user
  *Expected*: Both areas appear in the user's reviewer scope; a request in either area reaches their queue.
- Remove one mapping
  *Expected*: Only that role and its area disappear; the remaining Requestor and reviewer roles still work.
- Check the user detail and `/api/me`
  *Expected*: `roles` is the union of the remaining mappings; no duplicate or stale role remains.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, ac4, route-guard, menu, roles, smoke
-->

# Each role reaches only the pages, requests and actions its role allows

The shell and the route guard must show only the permitted pages and actions and explain a refusal; this proves the UI side before the server check (US 5.2 AC4).

Requirement: `US 5.2 AC4`.

## Steps

- Sign in as `requester1`; open **Admin** and then **Dashboards → Approval aging** by URL
  *Expected*: Both show **No access** with **Your roles: Requestor**; no admin table or approval-aging data is rendered.
- Sign in as `reviewerTech`; open **Review queue**, then **Admin**
  *Expected*: The queue opens; Admin shows **No access** and lists Reviewer.
- Sign in as `admin`; open **Admin**, **Admin → Access → Role mappings**, and **Admin → Audit log**
  *Expected*: All open; the menu shows **Admin** and **Review queue**; no **No access** state.
- Sign in as `observer`; open **All requests**, **Admin → Audit log**, and **Approval aging**
  *Expected*: **All requests** opens; the audit log and approval aging show **No access**; the menu has no **Review queue** or **Admin**.
- Sign in as `noRole`; open **Home** and **My requests**
  *Expected*: The shell shows **No access** with the user's roles; no intake or review features are offered.
- As `requester1`, open another requester's request by its `/requests/{id}` address
  *Expected*: The page shows **No access**; the request is not in **My requests**, and a direct API read answers `404`.
- As the owner, open their own request
  *Expected*: **Withdraw** is offered when allowed; **Add reviewer**, **Set priority** and review actions are absent.
- As `reviewerTech`, open a request in their review area
  *Expected*: The server-listed reviewer actions appear (**Assign to me**, **Recommend**); administrator actions (**Add reviewer**, **Set priority**, **Manage**) are absent.
- As `admin`, open a request under review
  *Expected*: **Add reviewer** and **Set priority** appear, and **Manage** opens **Reassign**, **Delegate** and **Escalate**.
- Repeat at phone width
  *Expected*: The drawer shows the same permitted items; opening a forbidden route still shows **No access**; request actions remain behind **Actions** but follow the same role rules.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, ac4, server-side, api, security, smoke
-->

# Permission checks are enforced by the server, not only by the UI

Reaching a page or calling an endpoint directly must not bypass a role check; every write and read is refused on the server (US 5.2 AC4).

Requirement: `US 5.2 AC4`.

## Steps

- As `requester1`, call `GET /api/admin/role-mappings`, `GET /api/admin/users`, `GET /api/admin/audit-log` and `GET /api/dashboards/approval-aging`
  *Expected*: All return `403` with `ACCESS_DENIED`; no admin data is returned.
- As `reviewerTech`, call the same admin endpoints and a request outside their review area
  *Expected*: Admin endpoints return `403`; an out-of-area review action is refused; an in-area review is allowed.
- As `requester1`, call `GET /api/requests/{id}/scope-report` for another user's request and for their own
  *Expected*: Both are refused for a Requester (`403`); the Scope Summary Report is not a Requester feature.
- As `observer`, call a full request (`GET /api/requests/{id}`) and its Scope Summary Report
  *Expected*: Both return `404`; only `GET /api/request-summaries` is available.
- As `observer`, call `GET /api/dashboards/approval-aging` and `GET /api/dashboards/intake-volume`
  *Expected*: Approval aging returns `403`; intake volume returns `200`.
- As `admin`, call the admin endpoints and a role-mapping write without the CSRF token
  *Expected*: Reads return `200`; the write without `X-XSRF-TOKEN` is refused with `403 CSRF_FAILED`.
- Sign in as an unknown or disabled principal and call `/api/me`
  *Expected*: The call is refused (`401`); no account is created.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, observer, summary, report, dashboards, smoke
-->

# An Observer sees request summaries only, never the full request or the Scope Summary Report

The Read-Only/Observer role must provide the summary and the permitted dashboards, without review actions, full detail or the Scope Summary Report (US 5.2 Role Definitions, D-40).

Requirement: `US 5.2 Role Definitions`; gap `D-40`.

## Steps

- Sign in as `observer` and open a submitted request from **All requests**
  *Expected*: **Request Summary** opens with Request ID, title, status, decision status, business unit and value drivers.
- Look for the request tabs and the **Summary report** action
  *Expected*: There are no request tabs (Summary, STEP, Business Value, History, Reviews) and no **Summary report**; the full request and STEP data are not shown.
- Open **Dashboards**
  *Expected*: Requests by status, requests by type, intake trends, request inventory and open-vs-closed trends are available when the scope allows.
- Open **Approval aging** and any reviewer-performance or routing view
  *Expected*: They show **No access** (or are absent); the observer cannot see reviewer performance, approval aging, audit logs, routing rules or enterprise totals outside their scope.
- Try to act on a request (approve, reject, request information, comment)
  *Expected*: No action is offered and a direct API call is refused.
- Create a new request as the same person
  *Expected*: Intake is still available because the Observer role does not remove Requestor (D-40); the user's requests are their own, not the observed scope.

<!-- test
type: manual
priority: major
tags: test, us-5.2, ac5, refresh, next-login, audit
-->

# A role change applies at the next login or session refresh

A granted or revoked role must take effect on the user's next page load/session refresh, not only after a redeploy (US 5.2 AC5).

Requirement: `US 5.2 AC5`.

## Steps

- With the user signed in, add a Reviewer mapping as `admin`
  *Expected*: The admin sees the mapping immediately; the signed-in user's current page does not change until refresh.
- Reload the user's page
  *Expected*: **Review queue** appears and opens; the user's `/api/me` roles include Reviewer.
- Remove the mapping while the user is on the queue
  *Expected*: The current view may stay until the next navigation; a protected call after refresh is refused.
- Reload the user's page
  *Expected*: **Review queue** is gone; a direct `/review-queue` visit shows **No access**.
- Repeat with a user who keeps another role
  *Expected*: Only the changed role is added or removed; the remaining roles still work.
- Note the timing
  *Expected*: The change applies on reload/refresh (well within the 15-minute allowance); no deployment or restart is needed.

<!-- test
type: manual
priority: major
tags: test, us-5.2, ac2, audit, history, security
-->

# Role mapping changes are audited and internal reasons stay internal

Every mapping add, edit and remove must record the actor, time and reason, and a requester must not see the internal reason (US 5.2 AC2, AC5).

Requirement: `US 5.2 AC2`, `US 5.2 AC5`.

## Steps

- As `admin`, add a mapping with reason **Temporary Legal cover**, then edit its area and remove it with reason **Cover ended**
  *Expected*: Each action is recorded in **Admin → Audit log** with the mapping value, the actor, the time and the reason.
- Open the audit log and filter by the role-mapping action or the target email
  *Expected*: Add, edit and remove entries are present and in order; each entry carries the administrator's identity.
- Sign in as the affected requester and open **History** on their request
  *Expected*: Role-mapping reasons are not shown; internal administrative reasons are not exposed to requesters.
- Attempt an edit with a stale version or a locked standard mapping
  *Expected*: The action is refused and the refusal is not recorded as a successful change.
- Check a non-admin's access to **Audit log**
  *Expected*: Requester, Reviewer and Observer see **No access**; only an Administrator reads it.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, personas, roles, review-areas, observer, provisioning, smoke
-->

# The shared test personas are provisioned with the documented roles and areas

Before using the Dev test users for role testing, each persona must carry the role and review areas the QA access guide promises, so a failed check is a product defect rather than a mis-provisioned account (`qa-docs/qa-access-and-testing.md`, section 4).

Requirement: `US 5.2 AC1`; QA access guide, test-user roles and review areas.

## Steps

- Sign in as `requester1`, then as `requester2`; open **My requests** in each
  *Expected*: Each sees only their own requests; neither sees the other's, and opening the other's `/requests/{id}` by its address shows **No access**.
- Sign in as each reviewer (`reviewerTech`, `reviewerLegal`, `reviewerFinance`, `reviewerGovernance`); open the user menu (top right)
  *Expected*: Each lists **Reviewer** and the documented areas — Tech: Enterprise Architecture, Security Architecture, Integration; Legal: Legal, Privacy, Data Protection, Compliance; Finance: Finance, Procurement, AI Council, CDO/AI; Governance: Governance, CRaaS, Data Owner, Legal — and together they cover all 14 areas.
- As `reviewerLegal` and `reviewerGovernance`, open **Review queue**
  *Expected*: Both see Legal reviews, so a Legal step can be reassigned or delegated between them.
- As an administrator, reassign a Legal review to one and delegate it to the other; then act as each recipient
  *Expected*: Both are eligible in the Reviewer list; the recipient sees the step in their queue and can Recommend or Not recommend.
- Sign in as `observer`; open **All requests** and a request summary
  *Expected*: The list spans all business units; the summary shows Request ID, status, decision status, business unit and value drivers, with no answers, files, comments, report or action.
- Sign in as `noRole`; open **Home**
  *Expected*: On default Dev the user can submit like a Requester; the **No access to the portal** state appears only after Tiago changes the Dev setting.
- Sign in as the QA `admin`; open **Admin**, **Access**, **Audit log**, **Dashboards** and **Review queue**
  *Expected*: Every screen opens and the menu offers all role areas; nothing shows **No access**.

Notes:
- The four-reviewer coverage and Legal-pair checks are also asserted against `/api/me` by the Dev-only `tests/api/us-5.2-rbac.test.ts` case; local fake reviewers intentionally hold a smaller set.
- Never write a password, real personal data or confidential DLR data in the record.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, administrator, needs-attention, override, smoke
-->

# An Administrator works Needs attention and overrides a Not recommend

An Administrator must see what needs attention on Home, open the matching filtered list, and be able to overturn a Not recommend with a reason the requester sees; no other role may do either (US 5.2 Role Definitions, Administrator).

Requirement: `US 5.2 Role Definitions` (Administrator).

## Steps

- Sign in as `admin` and open **Home**
  *Expected*: **Needs attention** lists Waiting for manual assignment, Asked an administrator to submit, Rejected in the last 30 days, Reviews assigned to someone without the role and STEP areas with no review, each with a count; when all counts are zero it says **Nothing needs your attention**.
- As a requester, save a Confidential draft whose STEP questions are outstanding and choose **Ask an administrator**; as a reviewer, Not recommend another request
  *Expected*: Both actions succeed; the requester sees the ask confirmation and the reviewer sees the request Rejected.
- Reload Home as `admin`
  *Expected*: **Asked an administrator to submit** and **Rejected in the last 30 days** counts include the new items.
- Open **Asked an administrator to submit**
  *Expected*: **All requests** opens with `?attention=OVERRIDE_REQUESTED`; the draft is listed and the other list filters stay available.
- Open the rejected request as `admin` and override the Not recommend with a reason
  *Expected*: The step becomes Overridden and the request leaves Rejected; the reason is recorded in History and is visible to the requester.
- Try the override as `requester1`, `reviewerTech` and `observer`; call `/api/requests/attention-counts` as each
  *Expected*: A Requester and a Reviewer get `403` on the override and the counts; an Observer gets `404` for the request and `403` for the counts.
- Submit the override without a reason
  *Expected*: It is refused with `400`; the step stays Not Recommended.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, administrator, admin-screens, access, calendar, outbox, smoke
-->

# An Administrator manages every Admin screen

The Administrator's screens must be usable and closed to the other roles: Access, Business units and the working-day calendar, Audit log, Email outbox and Configuration (US 5.2 Role Definitions, Administrator).

Requirement: `US 5.2 Role Definitions` (Administrator).

## Steps

- Sign in as `admin`; open **Admin**
  *Expected*: **Configuration**, **Access**, **Business units**, **Audit log** and **Email outbox** cards each open their screen; below the phone width the notice asks for a laptop or tablet.
- **Business units:** add a unit with a unique 3-letter code and a name
  *Expected*: It is listed as active and unused; the CSV export carries `code,name,active,mission`.
- Edit its name and mission, then deactivate it
  *Expected*: The edit saves at the next version and is audited; a deactivated unit leaves the request forms' pick list. A duplicate code, a code used in a Request ID, an invalid code/name and a stale version are refused (`409 CODE_DUPLICATE`, `409 CODE_IN_USE`, `422 BUSINESS_UNIT_INVALID`, `409 VERSION_CONFLICT`).
- **Business units → Calendar:** add a future weekday as a non-working day, rename it and remove it
  *Expected*: Each change is listed and audited. A weekend, a past day, a missing name and a duplicate day are refused (`422 NON_WORKING_DAY_INVALID`, `409 DAY_EXISTS`).
- **Access → Escalation users:** set an escalation user for an area with a reason, then remove it with a reason
  *Expected*: The area names the chosen person and the administrator who set it; removing it falls back to every Administrator. Both changes appear in the audit log with their reasons. Setting without a reason and an unknown area/user are refused.
- **Access → Users:** open the user list and one user's detail
  *Expected*: The detail shows the user's resolved roles, where each comes from, and the DXM attributes last received.
- **Email outbox:** open the list and one email
  *Expected*: The list is newest first, filters by status, names the recipient and marks a held email; one email's detail adds its address and never shows the subject or body.
- **Audit log:** open the list and one entry
  *Expected*: The entry shows the actor, action, entity, Request ID and reason where present; the filtered CSV exports.
- Sign in as `requester1`, `reviewerTech` and `observer`; open each admin route by URL and call its `/api/admin/...` endpoint directly
  *Expected*: Every screen shows **No access** (or is absent) and every endpoint answers `403`; only the Administrator reaches them.

<!-- test
type: manual
priority: critical
tags: test, us-5.2, requester, reviewer-comments, visibility, smoke
-->

# A Requester sees only the reviewer feedback their role allows

A Requester sees a reviewer's information request, Not recommend reason and added recommendation, but not the reviewers' Recommend or Not Applicable notes (US 5.2 Role Definitions, Requester; P2).

Requirement: `US 5.2 Role Definitions` (Requester).

## Steps

- As `requester1`, submit a Confidential AI Initiative; as `reviewerTech`, Assign to me and add a recommendation, then Recommend
  *Expected*: The reviewer's Reviews tab shows both actions with their comments.
- Open the request as `requester1` and open **Reviews**
  *Expected*: The Add Recommendation comment is shown; the Recommend comment is absent.
- On another request, the reviewer asks for information
  *Expected*: The requester sees the question and can reply, with files; the reviewer's action is visible.
- Reply, then have the reviewer Not recommend with a reason
  *Expected*: The requester sees the Not recommend reason; the request is Rejected.
- On another request, have the reviewer choose Not Applicable with a note
  *Expected*: The requester does not see the Not Applicable note; the request stays Under review.
- Try to post a reviewer action or read another user's Reviews as the requester
  *Expected*: The write is refused (`403`) and the other user's request answers `404`.

<!-- test
type: manual
priority: major
tags: test, us-5.2, reviewer, review-queue, views, smoke
-->

# A Reviewer finds work in Waiting, Assigned and All

The Reviewer's queue must separate steps waiting in their areas, steps assigned to them, and all steps in their areas, so they can take one and follow it (US 5.2 Role Definitions, Reviewer).

Requirement: `US 5.2 Role Definitions` (Reviewer).

## Steps

- As `requester1`, submit a Confidential AI Initiative; sign in as `reviewerTech` and open **Review queue**
  *Expected*: The request's Security Architecture step is in **Waiting** and not in **Assigned**.
- Choose **Assign to me**
  *Expected*: The step leaves **Waiting**, appears in **Assigned** and remains in **All in my areas**; the request shows it is assigned to the reviewer.
- Open the step
  *Expected*: The reviewer sees the answers, the STEP answers, files, other reviews and History, and the action buttons the server lists.
- Act with a required comment: **Recommend**, **Not recommend**, **Request Information**, **Add Recommendation** or **Not Applicable**
  *Expected*: Each action is recorded with reviewer, area, comment and time; a blank or missing comment is refused (`400`).
- Filter the queue by area, status, priority and request type; try an area outside the reviewer's scope
  *Expected*: Each filter narrows within the reviewer's areas; an outside area is refused (`400`).
- Sign in as `requester1`; call `/api/review-queue` and `/api/review-queue/counts`
  *Expected*: Both are refused (`403`); the queue is a Reviewer and Administrator feature.

<!-- test
type: manual
priority: critical
tags: us-5.2, admin, audit, export, smoke
-->

# An administrator reads and exports the Audit log

Every audited change is readable with its actor, action, entity and reason, and the filtered list exports as CSV (Spec 4.14; US 5.2 Administrator).

Requirement: `US 5.2 AC4`.

## Steps

- As `admin`, open **Admin → Audit log**
  *Expected*: Entries show newest first with **Time**, **Actor**, **On behalf of**, **Action**, **Entity**, **Request ID** and **Reason**.
  *Expected*: Filters offer **From**, **To**, **Actor**, **Action** and **Request ID**; a Request ID link opens its request.
- Filter by an action and select an entry
  *Expected*: A side panel shows the entry's **Before** and **After** (and rule keys/release where present).
- Select **EXPORT**
  *Expected*: A `audit-log-<date>.csv` file downloads, UTF-8 with a byte order mark, with the same columns and only the filtered rows.
- Open the Audit log again
  *Expected*: A new **Audit log exported** entry records the administrator, the filters and the row count.
- As `reviewerTech`, `requester1` or `observer`, open **Admin → Audit log** or call the export endpoint
  *Expected*: **No access** in the UI and `403` from the server.
- Request more rows than the export maximum
  *Expected*: The export is refused with **More than N entries match. Narrow the filters and export again.**; nothing is downloaded or audited as a success.
