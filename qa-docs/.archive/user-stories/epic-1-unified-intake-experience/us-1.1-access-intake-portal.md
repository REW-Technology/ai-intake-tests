---
title: "User Story 1.1 — Access Intake Portal"
epic: "Epic 1 — Unified Intake Experience"
story_id: "1.1"
status: draft
last_updated: 2026-11-24
primary_source: "qa-docs/MVP Requirements for AI Intake Portal.md"
supersedes: "qa-docs/.archive/Epic 1 Unified Intake Experience.md (archived, do not use)"
supporting_sources:
  - "source-requirements/ai-governance-project-compendium.md"
  - "source-requirements/20261015 - AI Gov Project Compendium 4/*.jpg"
  - "qa-docs/teams-chat.md"
  - "qa-docs/4. Intake portal prototype (updated 10-19) 5.html"
  - "qa-docs/design/design-guideline.md"
---

# User Story 1.1 — Access Intake Portal

## 1. Story

**As a** Business User
**I want** a single portal where I can submit any technology or AI-related request
**So that** I no longer need to determine which intake process or team to contact.

### At a glance

| Item | Value |
| --- | --- |
| Epic | Epic 1 — Unified Intake Experience |
| Story | 1.1 — Access Intake Portal |
| Actor | Business User (Requestor) |
| Trigger | The user needs to submit a technology/AI request, or check progress on one already submitted |
| Outcome | The user reaches one bookmarkable portal, signs in through SSO, sees categorised request types, and sees their active requests with status, last-updated timestamp, workflow stage, and next required action |
| Phase | Phase I — Foundation & MVP |
| Priority | Must |
| Source ACs | MVP US 1.1: AC1–AC7 plus Non-Functional Requirements |
| Related stories | 1.2 Create Request; 1.3 Single Request ID; 1.4 Request Status Dashboard; 5.1 Identity Integration; 5.2 Role-Based Access Control |

---

## 2. Authoritative source and source conflicts

`qa-docs/MVP Requirements for AI Intake Portal.md` is the **authoritative** source for this story. The archived `qa-docs/.archive/Epic 1 Unified Intake Experience.md` has been replaced and must not be used for requirements.

Supporting sources explain intent and detail, but they do not override the MVP acceptance criteria:

- Compendium and slide images (single front door, one portal, request tracker).
- Teams notes (DIAM/SSO, roles, MVP scope).
- HTML prototype (home page, "Your requests", request status).
- Design guideline (status chips, DLR styling).

AC-by-AC alignment against the source materials: `us-1.1-ac-vs-source-requirements.md` (in this folder).

Two conflicts must remain visible:

| Conflict | MVP position (used here) | Supporting source | Handling |
| --- | --- | --- | --- |
| Request-type taxonomy | Homepage shows four example types: AI Initiative, System Integration, Data Access, Technology Procurement | Slides 23–24 define **five future-state paths**; Slides 21–22 list nine current-state types | **Decision:** use the five source paths. MVP AC2 must be amended; see `us-1.1-request-types-decision.md`. |
| Status vs workflow stage | Story 1.1 AC4–AC5 require both current status and current workflow stage/next action; Story 1.4 also owns a dashboard | Slides/prototype use type-specific stages and a request tracker | Show a home summary in 1.1; keep filters, history, notifications, and full detail in 1.4 (Q2) |

---

## 3. Scope

### In scope

1. One canonical, bookmarkable portal URL.
2. SSO-only access; unauthenticated users are redirected to the SSO login page.
3. Homepage presentation of categorised request types.
4. The signed-in user's active requests on the homepage.
5. Current status and last-updated timestamp for each active request.
6. Current workflow stage and next required action for each active request.
7. Desktop and corporate-managed device support with a responsive layout.
8. Load time no greater than 3 seconds under normal network conditions.
9. Non-functional requirements: 99.5% availability during business hours and WCAG 2.1 AA.

### Out of scope (owned elsewhere)

| Capability | Owner |
| --- | --- |
| Guided form, sections, mandatory fields, save as draft, review page | Story 1.2 |
| Request ID format and generation, immutability, search | Story 1.3 |
| Full dashboard: all requests, filters, approval history, request detail, in-portal/email notifications | Story 1.4 |
| STEP question logic and compliance fields | Epic 2 |
| Routing, architecture review, manual assignment | Epic 3 |
| Business value and KPI capture | Story 4.1 |
| Identity group mapping and role administration | Story 5.2 |
| Reporting dashboards | Epic 6 |
| Catalog, learning hub, AI intake agent | Tooling roadmap |

---

## 4. Actors and permissions

The primary actor is a Business User with the Requestor role. The MVP file defers role definitions to Story 5.2 and the DXM RBAC model.

| Actor | Can open portal | Can see request types | Can start a request | Can see own active requests | Can see other users' requests |
| --- | --- | --- | --- | --- | --- |
| Unauthenticated user | No — redirected to SSO | No | No | No | No |
| Requestor | Yes | Yes | Yes | Yes | No |
| Reviewer / Administrator / Observer | Yes | Yes | Per role | Per role | Only per role mapping (Story 5.2) |

**Rule:** authorisation must be enforced when data is read. Hiding data in the UI is not sufficient.

---

## 5. Requirements and acceptance criteria

Each requirement maps back to an MVP US 1.1 acceptance criterion. Priority: **M** = Must, **S** = Should, **C** = Could.

### R1 — Single bookmarkable entry point (MVP AC1) — M

The portal provides one bookmarkable URL as the entry point for all request types.

- **AC-1.1-01 (M):** A canonical portal URL exists and can be bookmarked. Opening the bookmark starts the portal entry flow.
- **AC-1.1-02 (M):** The same URL is the entry point for every supported request type. The user is not sent to a separate intake channel or form domain.
- **AC-1.1-03 (M):** After successful sign-in, the user lands on the portal homepage with a visible action to start a request.
- **AC-1.1-04 (S):** The portal does not present legacy forms (DigitalONE post-R3 intake, data request, AI intake form, STEP) as peer alternatives for the same request. STEP is triggered inside the form, not chosen as a separate entry point.
- **AC-1.1-05 (S):** Direct links to a request type may exist, but they resolve to the same portal and do not bypass SSO.

### R2 — Request types on the homepage (MVP AC2, amended by decision) — M

The homepage displays the five future-state request paths so the user can identify where to start.

- **AC-1.1-06 (M):** The homepage displays request paths as categories.
- **AC-1.1-07 (M):** The displayed categories are the five paths from Slides 23–24: **New AI solution / automation / tool**; **Seats, licenses or access to tools**; **New tool or vendor solution**; **Changes to an existing technology solution**; **Adds, changes, connections to data**.
- **AC-1.1-08 (M):** Each path has a visible label and a short description or examples. Selecting it starts the matching request path and carries the category into Story 1.2.
- **AC-1.1-09 (M):** The five paths are presented as visible options (cards/buttons) on the homepage, not hidden behind a dropdown. All five are visible without opening a menu.
- **AC-1.1-10 (M):** No supported current-state request type is left without a path. The crosswalk is maintained in Section 7; unmatched cases route via "Other / not sure".
- **AC-1.1-11 (S):** The category list is visible to every authenticated Requestor. Any category-level restriction must be an explicit, configured rule (Q5).
- **AC-1.1-12 (S):** "Other / not sure" is a secondary route, not a sixth primary option, and does not block the user.

### R3 — Authenticated access only (MVP AC3) — M

Access is restricted to authenticated users; unauthenticated users are redirected to the SSO login page.

- **AC-1.1-13 (M):** No request data, request counts, status values, user names, or BU data are displayed before authentication succeeds.
- **AC-1.1-14 (M):** An unauthenticated user who opens the portal URL is redirected to the SSO login page.
- **AC-1.1-15 (M):** Sign-in uses corporate SSO. The portal does not create or store a portal-local password.
- **AC-1.1-16 (M):** After successful sign-in, the user is returned to the portal and sees the homepage. The identity profile supplies display name and BU/function (Q5).
- **AC-1.1-17 (M):** If sign-in fails or is cancelled, the user sees an error or sign-in state and no request data.
- **AC-1.1-18 (M):** If the identity provider is unavailable, the user sees a blocking, non-technical error with a retry action; no infinite redirect loop and no stack trace.
- **AC-1.1-19 (M):** The user can sign out. After sign-out, a protected URL or the browser back button does not reveal request data.
- **AC-1.1-20 (M):** An authenticated user without an authorised role sees an access-denied state, not request data (role mapping in Story 5.2).
- **AC-1.1-21 (M):** A user cannot retrieve another user's request by changing an ID or URL. Authorisation is checked on data retrieval.

### R4 — Own active requests with status and last-updated timestamp (MVP AC4) — M

Upon login, the portal displays the user's active requests with current status and last-updated timestamp.

- **AC-1.1-22 (M):** The homepage contains a visible area for the signed-in user's active requests.
- **AC-1.1-23 (M):** Only requests owned by the signed-in user are listed. Other users' requests, other BUs, and reviewer/admin queues are not shown here.
- **AC-1.1-24 (M):** Each listed request shows its current status.
- **AC-1.1-25 (M):** Each listed request shows its last-updated timestamp.
- **AC-1.1-26 (M):** Each listed request shows at least the request name and request type in addition to status and last-updated.
- **AC-1.1-27 (S):** Each listed request shows the Request ID when one has been assigned under Story 1.3. Drafts may show a draft reference (Q6).
- **AC-1.1-28 (M):** "Active" is defined by an approved rule. The MVP statuses Draft, Submitted, Under Review, Information Requested, Architecture Review, Pending Approval, Approved, Rejected, and Withdrawn each need an explicit active/terminal decision (Q3).
- **AC-1.1-29 (M):** If the user has no active requests, the area shows an empty state explaining that there are no active requests and offering the start-request action.
- **AC-1.1-30 (S):** The list defaults to last-updated descending, consistent with Story 1.4. The final order is confirmed with the dashboard story (Q4).
- **AC-1.1-31 (S):** The homepage summary is capped at an agreed number of rows and offers a link to the full dashboard (Story 1.4). The cap is confirmed under Q4.
- **AC-1.1-32 (S):** If the request list fails to load, the user sees an error with a retry action; the request-type categories and start action remain usable.
- **AC-1.1-33 (S):** If a status is missing or unmapped, the row keeps its identity and shows a defined fallback such as "Status unavailable" (Q8).

### R5 — Current workflow stage and next required action (MVP AC5) — M

The portal displays the current workflow stage and the next required action for each active request.

Status and workflow stage are different data. Status is the high-level state (Section 8). Workflow stage is the finer-grained step in the governance process. The next required action tells the user what happens next and who must act.

- **AC-1.1-34 (M):** Each active request shows its current workflow stage.
- **AC-1.1-35 (M):** Each active request shows its next required action.
- **AC-1.1-36 (M):** The next required action identifies who must act: the requestor, a named reviewer/team, or the system/governance process.
- **AC-1.1-37 (M):** When no user action is required, the request explicitly says no action is required rather than leaving the field blank.
- **AC-1.1-38 (M):** Workflow stage and next action are current as of the last page load or refresh. Real-time push is not required (Q7).
- **AC-1.1-39 (M):** If workflow stage or next action is unavailable, the row shows a defined fallback and remains identifiable. The whole page does not fail.
- **AC-1.1-40 (S):** When the next action belongs to the requestor, the request is visually highlighted (for example "Action required"). Colour is not the only cue.
- **AC-1.1-41 (S):** Stage, status, and next action shown on the homepage are consistent with the request detail in Story 1.4.

### R6 — Desktop, corporate-managed devices, responsive layout (MVP AC6) — M

- **AC-1.1-42 (M):** The portal is usable on desktop devices at the supported corporate resolution.
- **AC-1.1-43 (M):** The layout is responsive. Content reflows and remains operable when the viewport changes within the supported range.
- **AC-1.1-44 (M):** The portal is verified on corporate-managed devices and the supported browser set. The exact browser/device list is confirmed under Q9.
- **AC-1.1-45 (S):** At supported widths, the homepage does not require horizontal scrolling to reach the request categories, active requests, status, stage, or next action.

### R7 — Load time no more than 3 seconds (MVP AC7) — M

- **AC-1.1-46 (M):** Under normal network conditions, the authenticated homepage reaches a usable state within 3 seconds.
- **AC-1.1-47 (M):** The measurement method is agreed before testing: cold or warm load, percentile (for example p95), number of active requests, and network profile (Q10).
- **AC-1.1-48 (S):** While loading, the user sees progress feedback and no blank page. A timeout shows a retry state rather than an indefinite spinner.

### R8 — Non-functional requirements (MVP NFR) — M

- **AC-1.1-49 (M):** Availability is 99.5% during business hours. The measurement window, business-hours definition, and exclusions are agreed before acceptance (Q10).
- **AC-1.1-50 (M):** The portal complies with WCAG 2.1 AA for the homepage and its states.
- **AC-1.1-51 (M):** Status, workflow stage, and action-required state are conveyed by text, not colour alone.
- **AC-1.1-52 (M):** The homepage is operable by keyboard, has visible focus, and exposes accessible names for navigation, categories, and request rows.
- **AC-1.1-53 (S):** The homepage follows the DLR portal style guide, including the status chip treatment and text-emphasis rules in `qa-docs/design/design-guideline.md`.

---

## 6. Data displayed on the homepage

| Data element | Required | Source | Notes |
| --- | --- | --- | --- |
| Signed-in user identity | Yes | SSO/identity profile | Display name and BU/function in the portal shell |
| Request name | Yes | Request record | Needed to identify the request |
| Request type / category | Yes | Request record | One of the homepage taxonomy values |
| Current status | Yes | Status source | MVP status vocabulary (Section 8) |
| Last-updated timestamp | Yes | Request record/audit | Required by MVP AC4 |
| Current workflow stage | Yes | Workflow/status source | Required by MVP AC5; distinct from status |
| Next required action | Yes | Workflow/status source | Required by MVP AC5 |
| Action owner (requestor/reviewer/system) | Yes | Workflow/status source | Part of the next-action meaning |
| Request ID | Should | Story 1.3 | Show when assigned |
| Submitted date | Should | Request record | Helps the user recognise the request |
| Assigned owner | No | Story 1.4 | Full dashboard/detail |
| Approval history | No | Story 1.4 | Full dashboard/detail |

---

## 7. Request-type taxonomy and crosswalk

### Source-requirements: current-state types vs future-state paths

The slides use two taxonomies; they are not the same list.

**Nine current-state technology request types (Slides 21–22):**

1. Seat or license on an approved tool
2. New AI solution, agent, or automation
3. New in-house application (no AI)
4. New vendor or 3P tool (AI capable)
5. New vendor or 3P tool (no AI)
6. Enhancement to existing solution (AI)
7. Enhancement to existing solution (no AI)
8. Data domain build or enhancements
9. Vendor contract renewal

Slide 22 reuses this list to show that all current request types consolidate into one portal. It is the scope of requests, not the portal category list.

**Five future-state paths (Slides 23–24):**

1. New AI solution / automation / tool
2. Seats, licenses or access to tools
3. New tool or vendor solution
4. Changes to an existing technology solution
5. Adds, changes, connections to data

Slides 23–24 define the future-state "one front door" as these five paths. The source does not explicitly map each of the nine current-state types to one path; the crosswalk below is a proposal, and the non-AI in-house build gap remains open.

### Decision (2026-11-24)

- **Canonical request types = the five future-state paths** above. Do not use the nine current-state types as the homepage taxonomy; use them only for migration and coverage.
- **Do not use the MVP four types** (AI Initiative, System Integration, Data Access, Technology Procurement) as the front-door taxonomy. They are not source-backed and merge paths with different forms and routing.
- **Homepage UI = five visible option cards/buttons**, each with a label and a short description. Do **not** use a single "Create Request" button with a dropdown.
- **"Other / not sure" = secondary link**, not a sixth primary option.
- **In-form request type = single-select.** Slides 25–29 show checkboxes but only one is checked; confirm whether multi-path requests exist before allowing multi-select.

Full rationale: `us-1.1-request-types-decision.md`.

### Crosswalk from current-state nine to five paths (proposal)

| Current-state type (Slides 21–22) | Proposed path (Slides 23–24) | Status |
| --- | --- | --- |
| Seat or license on an approved tool | 2 Seats, licenses or access to tools | Clear |
| New AI solution, agent, or automation | 1 New AI solution / automation / tool | Clear |
| New in-house application (no AI) | No clean path; possibly 3 New tool or vendor, or Other | **Gap** |
| New vendor or 3P tool (AI capable) | 3 New tool or vendor solution | Clear (AI-heavy cases may start at path 1) |
| New vendor or 3P tool (no AI) | 3 New tool or vendor solution | Clear |
| Enhancement to existing solution (AI) | 4 Changes to an existing technology solution | Clear |
| Enhancement to existing solution (no AI) | 4 Changes to an existing technology solution | Clear |
| Data domain build or enhancements | 5 Adds, changes, connections to data | Clear |
| Vendor contract renewal | 3 New tool or vendor solution | Likely; renewal vs new purchase to confirm |
| "Other" (Slide 25) | No path | Secondary route, not a primary path |

---

## 8. Status model

The MVP Story 1.4 defines the canonical status vocabulary:

| Status | Definition | Likely active for Story 1.1? |
| --- | --- | --- |
| Draft | Saved but not submitted | To confirm (Q3) |
| Submitted | Submitted; pending routing | Yes |
| Under Review | Assigned to a reviewer; review in progress | Yes |
| Information Requested | Reviewer has requested more information | Yes |
| Architecture Review | Assigned to architecture for technical assessment | Yes |
| Pending Approval | Reviewed; awaiting final approval | Yes |
| Approved | Fully approved; ready for delivery | Likely terminal for the "active" list (Q3) |
| Rejected | Declined; reason recorded | Terminal |
| Withdrawn | Requestor withdrew the request | Terminal |

Rules for Story 1.1:

- One canonical status per request, consistent across homepage, dashboard, and detail.
- Workflow stage is a separate, finer-grained value; do not use prototype type-specific stages (for example "BU endorsed", "CDO triage") as the status label unless they are mapped (Q2).
- The prototype and slides remain useful for the concept of a status timeline, but the MVP vocabulary wins.

---

## 9. Edge, empty, and degraded states

| State | Expected behaviour | AC |
| --- | --- | --- |
| User has no active requests | Empty state with explanation and start-request action | AC-1.1-29 |
| Request list fails to load | Error plus retry; categories and start action still usable | AC-1.1-32 |
| Status missing or unmapped | Keep the row; show "Status unavailable" fallback | AC-1.1-33 |
| Stage or next action missing | Keep the row; show a defined fallback | AC-1.1-39 |
| SSO unavailable | Blocking non-technical error with retry; no redirect loop | AC-1.1-18 |
| Sign-in cancelled | Return to sign-in state; no data | AC-1.1-17 |
| Session expires | Re-authenticate; no stale data from the previous session | AC-1.1-19 |
| User lacks an authorised role | Access-denied state; no request data | AC-1.1-20 |
| User requests another user's request | Generic not-found/no-access response; do not confirm existence | AC-1.1-21 |
| Load exceeds 3 seconds | Loading feedback; timeout shows retry, not an indefinite spinner | AC-1.1-48 |

---

## 10. Key acceptance scenarios

### Scenario 1 — Bookmark and SSO redirect

```gherkin
Given an unauthenticated user opens the bookmarked portal URL
Then the portal redirects them to the SSO login page
When they authenticate successfully
Then they land on the portal homepage
And the homepage shows the request-type categories
```

### Scenario 2 — Homepage request types

```gherkin
Given an authenticated Requestor on the homepage
Then they see five visible request-path options: New AI solution, Seats/licenses, New tool or vendor, Change to an existing solution, and Data connections
And each option shows a short description
When they select a path
Then the matching request path starts
And the selected category is carried into the request
```

### Scenario 3 — Active requests with status, timestamp, stage, and next action

```gherkin
Given an authenticated Requestor who owns two active requests
When the homepage loads
Then both requests are listed
And each row shows the request name, type, current status, last-updated timestamp, workflow stage, and next required action
And no request owned by another user is listed
```

### Scenario 4 — Empty state

```gherkin
Given an authenticated Requestor with no active requests
When the homepage loads
Then the active-requests area shows an empty state
And the start-request action is available
```

### Scenario 5 — Degraded status or workflow data

```gherkin
Given an authenticated Requestor with active requests
And the status or workflow source is unavailable
When the homepage loads
Then each request remains identifiable by name and type
And the unavailable fields show defined fallbacks
And the categories and start-request action remain usable
```

### Scenario 6 — Data isolation

```gherkin
Given an authenticated Requestor
When they request a request ID owned by a different user
Then the portal does not return that request's data
And the response does not confirm whether the request exists
```

---

## 11. Traceability

| MVP US 1.1 criterion | Detailed ACs | Supporting source |
| --- | --- | --- |
| AC1 Single bookmarkable URL | AC-1.1-01 to AC-1.1-05 | Slides 22, 77; compendium "one front door" |
| AC2 Request types on homepage | AC-1.1-06 to AC-1.1-12 | Slides 23–24; decision record `us-1.1-request-types-decision.md` |
| AC3 Authenticated access / SSO redirect | AC-1.1-13 to AC-1.1-21 | Teams notes (DIAM/SSO); Phase I |
| AC4 Active requests, status, last-updated | AC-1.1-22 to AC-1.1-33 | Slides 76–78; prototype `pageHome`/`pageMine` |
| AC5 Workflow stage and next action | AC-1.1-34 to AC-1.1-41 | Slide 78 request tracker; prototype `pageRec` |
| AC6 Desktop, corporate devices, responsive | AC-1.1-42 to AC-1.1-45 | MVP only; prototype desktop-first |
| AC7 Load time ≤ 3 s | AC-1.1-46 to AC-1.1-48 | MVP only |
| NFR availability + WCAG 2.1 AA | AC-1.1-49 to AC-1.1-53 | MVP only; design guideline |

---

## 12. Assumptions

| ID | Assumption | Impact if wrong |
| --- | --- | --- |
| A1 | `MVP Requirements for AI Intake Portal.md` is authoritative; the archived Epic file is not a source. | Requirements must be re-baselined. |
| A2 | "Business User" equals the Requestor role in the DXM RBAC model. | Actor and permission rules change; Story 5.2 scope moves. |
| A3 | Authentication is corporate SSO (DIAM per teams notes); no portal-local account store. | Security and Story 5.1 design change. |
| A4 | The identity profile provides display name and BU/function, and role can be resolved at sign-in. | Homepage context and scoping need another source. |
| A5 | Story 1.1 shows a homepage summary; filters, history, notifications, and full detail belong to Story 1.4. | Overlap and duplicate build. |
| A6 | The MVP status list is canonical, and the "active" rule is defined from it. | The homepage may include or hide the wrong requests. |
| A7 | The workflow source can provide a stage and a next action that identifies the actor. | AC-1.1-36/37 cannot be met; additional workflow design is needed. |
| A8 | A Request ID is shown when assigned; drafts may use a draft reference or no ID. | A draft-ID rule and display design are needed. |
| A9 | Page-load/refresh is sufficient; no real-time push is required by Story 1.1. | Polling or push must be added. |
| A10 | Desktop and corporate-managed devices are the primary targets; "responsive" is verified within an agreed width range. | Mobile support and test matrix change. |
| A11 | The prototype and slides are illustrative where they conflict with the MVP. | A UI detail may be mistaken for a requirement. |

---

## 13. Open questions

| ID | Question | Affected ACs | Decision owner |
| --- | --- | --- | --- |
| Q1 | **Resolved:** five source paths; five visible homepage options; "Other" secondary. **Remaining:** how to route "New in-house application (no AI)" and whether a request can span multiple paths. | AC-1.1-06 to AC-1.1-12; Section 7 | Product owner + UX |
| Q2 | Where is the line between Story 1.1 (homepage status/stage/next action) and Story 1.4 (dashboard, filters, history, notifications)? | AC-1.1-24/25/30/31/34/35/41 | Product owner |
| Q3 | Which statuses count as "active"? Are Draft, Approved, and Withdrawn shown on the Story 1.1 homepage? | AC-1.1-28 | Product owner + Story 1.4 |
| Q4 | How many rows does the homepage show, and what is the default order? | AC-1.1-30/31 | UX + product owner |
| Q5 | What are the SSO details: IdP, session timeout, auto-provisioning, users without a role, missing BU, and deep-link return? | AC-1.1-14 to AC-1.1-21 | Platform/security + Story 5.1/5.2 |
| Q6 | Is the Request ID required on the Story 1.1 homepage, or only after Story 1.3 is delivered? What is shown for drafts? | AC-1.1-27 | Product owner |
| Q7 | What does "last updated" mean: any change, status change only, or stage change? What format and timezone are used? | AC-1.1-25/38 | Product owner + UX |
| Q8 | What is the fallback label for an unknown status, stage, or next action, and should it raise an operational alert? | AC-1.1-33/39 | Product owner + support |
| Q9 | Which browsers, devices, and viewport widths must be supported? Does "responsive" include mobile? | AC-1.1-42 to AC-1.1-45 | Product owner + platform |
| Q10 | How are load time and 99.5% availability measured (method, percentile, sample, business hours, exclusions)? | AC-1.1-46 to AC-1.1-49 | Platform + product owner |

---

## 14. Sources

### Primary

- `qa-docs/MVP Requirements for AI Intake Portal.md`
  - Epic 1, User Story 1.1 — source statement and AC1–AC7.
  - Epic 1 NFR — 99.5% availability during business hours; WCAG 2.1 AA.
  - Epic 1, User Story 1.4 — canonical status definitions (used for Section 8).
  - Epic 5 — SSO and DXM RBAC context.

### Archived and not used

- `qa-docs/.archive/Epic 1 Unified Intake Experience.md` — replaced by the MVP file; retained for history only.

### Supporting

- `source-requirements/ai-governance-project-compendium.md` — single front door, one portal, request tracker, portal functionality.
- Slide images in `source-requirements/20261015 - AI Gov Project Compendium 4/`:
  - Slide6 — one portal, one request ID.
  - Slide20–22 — tiered intake, current pain, future single portal.
  - Slide23–25 — five paths, form logic, new AI solution form.
  - Slide40 — request in the portal with status.
  - Slide76–78 — request tracker and portal functionality.
  - Slide81 — request tracker target state.
- `qa-docs/teams-chat.md` — DIAM/SSO, Requestor/Reviewer/Administrator/Observer roles, MVP scope.
- `qa-docs/4. Intake portal prototype (updated 10-19) 5.html` — homepage, "Your requests", request status/stage mock.
- `qa-docs/design/design-guideline.md` — status chips and text emphasis.

### Source notes

- The MVP file uses "e.g." for the four request types. This document treats them as the minimum set, not a final exhaustive list.
- The MVP file does not define "active". This document requires the definition and records it as Q3.
- The MVP file gives Story 1.1 and Story 1.4 overlapping visibility requirements. This document keeps 1.1 to the homepage summary and records the boundary as Q2.

---

## 15. Definition of done

- MVP US 1.1 AC1–AC7 and the NFRs pass on the MVP environment using the agreed measurement methods.
- All **M** detailed ACs pass; every **S** AC is passed, deferred, or dropped with a recorded decision; every **C** AC is accepted or dropped.
- The five-path taxonomy is approved, implemented as five visible homepage options, and the crosswalk in Section 7 covers every supported type with no unresolved Must-level gap (or the non-AI in-house build route is explicitly decided).
- The active/terminal status decision and the stage/next-action source are approved and consistent with Story 1.4.
- SSO redirect, sign-out, role denial, and own-request authorisation are verified with at least two users and two BUs.
- Load time, availability, responsive layout, and WCAG 2.1 AA checks are executed and evidenced.
- Each AC is linked to a test case in the test management tool.



