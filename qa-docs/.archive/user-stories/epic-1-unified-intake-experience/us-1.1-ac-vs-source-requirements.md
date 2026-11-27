---
title: "US 1.1 — MVP acceptance criteria vs source-requirements"
story: "User Story 1.1 — Access Intake Portal"
requirement_source: "qa-docs/MVP Requirements for AI Intake Portal.md"
comparison_baseline: "source-requirements/"
last_updated: 2026-11-24
status: analysis
---

# US 1.1 — MVP acceptance criteria vs source-requirements

## 1. Scope and method

**Requirements under review:** the seven acceptance criteria (AC1–AC7) and the two non-functional requirements in `qa-docs/MVP Requirements for AI Intake Portal.md`, User Story 1.1.

**Comparison baseline:** `source-requirements/`, meaning:

- `source-requirements/ai-governance-project-compendium.md`
- the slide images in `source-requirements/20261015 - AI Gov Project Compendium 4/`

**Method:** each MVP criterion was searched in the compendium and checked against the relevant slides. Only explicit source statements count as coverage; inference from a mock or an adjacent statement is recorded as inference, not coverage.

**Verdict scale:**

| Verdict | Meaning |
| --- | --- |
| Full | The source explicitly requires the same thing, with no material difference. |
| Partial | The source supports the intent, but a material detail is missing, unnamed, or weaker. |
| Conflict | The source requires something different, or uses a conflicting taxonomy/vocabulary. |
| None (new) | The source has no statement on this; the MVP adds it. |
| None (elsewhere) | The source has no statement, but a different MVP story or team source covers it. |

**Important boundary:** `source-requirements/` contains the compendium and slides only. It does **not** contain authentication, SSO, performance, availability, or accessibility requirements. Those are MVP additions or are covered by MVP Epics 5/6 and the teams notes. This is a source-coverage gap, not a defect in the MVP criterion.

---

## 2. Summary verdicts

| MVP criterion | Verdict | One-line reason |
| --- | --- | --- |
| AC1 Single bookmarkable URL | Partial | "One portal / one front door" is explicit; "bookmarkable URL" is not. |
| AC2 Categorised request types on homepage | Conflict → decided | Source future state has 5 paths; the 9 are current-state types. Decision: adopt the 5; amend MVP's 4. |
| AC3 Authenticated only / SSO redirect | None (elsewhere) | Not in the compendium/slides; covered by MVP Epic 5 and teams notes. |
| AC4 Active requests + status + last-updated | Partial | Status tracking is explicit; "last-updated timestamp" and "active" are not. |
| AC5 Workflow stage + next required action | Full | Slide 78 explicitly shows stages, status timeline, and a next step. |
| AC6 Desktop / corporate devices / responsive | None (new) | No device or responsive statement in the source. |
| AC7 Load time ≤ 3 seconds | None (new) | No performance statement in the source. |
| NFR Availability 99.5% | None (new) | No availability statement in the source. |
| NFR WCAG 2.1 AA | None (new) | No accessibility statement in the source. |

---

## 3. AC-by-AC comparison

### AC1 — Single, bookmarkable URL as the entry point for all request types

**MVP wording:** "The portal provides a single, bookmarkable URL as the entry point for all request types."

**Source evidence**

- Slide 6: previous state "4+ entry paths across Praxo, STEP, others"; improved process "**One portal, one request ID**."
- Slide 22: "A single intake pathway across CTO teams for all technology requests." "All nine request types enter one **Technology intake portal**." Key improvement 1: "Single entry point. Less confusion, less duplicate form completion."
- Slide 77: "Today — **one front door**." "Future state — **single intake portal**."
- Slide 81 (tool 3.1 target state): "**One front door** with a dynamic form that asks only what each request type needs."

**Verdict:** Partial.

**Gaps and notes**

- The single-entry intent is fully supported.
- "Bookmarkable URL" is not stated. It is a reasonable MVP refinement, but it is new.
- Slide 22 still displays the **nine current-state technology request types** as the scope entering the portal. They are the starting inventory, not the future-state category list; Slides 23–24 define the future-state front door as **five paths** (see AC2).
- The source also states "one request ID" alongside the portal. That belongs to Story 1.3, not AC1.

---

### AC2 — Categorised request types on the homepage

**MVP wording:** "The portal displays categorised request types on the homepage (e.g. AI Initiative, System Integration, Data Access, Technology Procurement)."

**Source evidence**

- Slide 21/22: nine **current-state** technology request types: seat/license; new AI solution; new in-house application (no AI); new vendor/3P (AI capable); new vendor/3P (no AI); enhancement (AI); enhancement (no AI); data domain build/enhancement; vendor contract renewal. Slide 22 reuses this list to show that all current types consolidate into one portal; it is not the future-state category list.
- Slide 23: "**One front door, five paths**": New AI solution/automation/tool; Seats/licenses/access; New tool/vendor; Changes to an existing solution; Adds/changes/connections to data.
- Slide 24: all five paths branch from "What do you need?" and each asks different questions.
- Slide 25: request-type checkboxes inside the form: build a new AI/automation solution; request a seat or license; data/reporting/system connection; request a vendor or tool; change an existing solution; **Other**.
- Prototype homepage: free-text "What do you need?" plus category choices and a "Browse what already exists" link.

**Verdict:** Conflict — resolved by decision.

**Decision (2026-11-24):** adopt the five source paths; use the nine as current-state mapping only; amend the MVP four. Homepage UI: five visible option cards/buttons, not a dropdown. See `us-1.1-request-types-decision.md`.

**Gaps and notes**

- The source requires categorised request types, so the concept is supported.
- The **names and count conflict**: source future state = 5 paths; the 9 types are current-state inputs that must map into those paths; MVP = 4 types ("e.g." suggests illustrative, but the names are specific).
- "AI Initiative" is not a source term. "System Integration" is not a source path name. "Data Access" is close to path 5. "Technology Procurement" spans source paths 2 and 3, and likely absorbs the legacy "vendor contract renewal" type.
- The source has an explicit **"Other"** request type (Slide 25). The MVP AC2 does not mention it.
- The five paths do not cleanly cover "New in-house application (no AI)"; route via Other or extend path 3 until decided.

---

### AC3 — Authenticated users only; unauthenticated users redirected to SSO

**MVP wording:** "Access is restricted to authenticated users only; unauthenticated users are redirected to the SSO login page."

**Source evidence**

- `source-requirements/` contains no portal SSO or authentication requirement. Search terms `SSO`, `single sign`, and `authenticat` return zero hits.
- The deck mentions Entra ID and "Entra sign-in" for the AI Router/tool gateway and for agent identity (Slides 49–50), but this is platform identity, not a requirement that the intake portal restrict access to authenticated users or redirect unauthenticated users to SSO.
- The slide deck shows an illustrative portal and user context, but never specifies how a user is authenticated.

**Verdict:** None in `source-requirements` (new relative to this baseline); covered elsewhere.

**Gaps and notes**

- Covered by `qa-docs/MVP Requirements for AI Intake Portal.md`, Epic 5 (SSO via SAML 2.0/OIDC, DXM RBAC) and by `qa-docs/teams-chat.md` (DIAM integration, corporate login).
- No conflict with the source; the source is simply silent.
- If `source-requirements/` is meant to be the complete requirement baseline, this AC needs to be added there.

---

### AC4 — Active requests with current status and last-updated timestamp

**MVP wording:** "Upon login, the portal displays the user's active requests with current status and last-updated timestamp."

**Source evidence**

- Slide 5: "Requester and BU see status at every step."
- Slide 66 (RACI): "Keep one record of every request" — Request tracker.
- Slide 76: tool 3.3 Request tracker — "Request tracking and updates in a single dashboard."
- Slide 77: "Visible tracking of request status across required steps."
- Slide 78: request tracker mock — "Status timeline for each request"; stages Submitted, Triage, Info needed, Council, Build; "Owner: CDO triage, waiting on you"; "Named owner and next step for each part of the process."
- Slide 81: tool 3.3 target state — "One portal tracker where requesters follow progress and get notified of changes."

**Verdict:** Partial.

**Gaps and notes**

- Active requests and current status are strongly supported.
- **"Last-updated timestamp" is not stated** anywhere in the source. The source shows a status timeline and stages, but not a last-updated value.
- **"Active" is not defined** in the source, and the source has no explicit active/terminal status model. It shows stages and a status timeline, not a lifecycle classification.
- The source goes further than AC4: it requires notifications on change (Slide 78, Slide 81). That belongs to Story 1.4, not 1.1.
- The source also requires a **named owner** (Slide 78). The MVP AC4 does not require it; Story 1.4 does.

---

### AC5 — Current workflow stage and next required action for each active request

**MVP wording:** "The portal displays the current workflow stage and next required action for each active request."

**Source evidence**

- Slide 78: request tracker mock shows stages (Submitted, Triage, Info needed, Council, Build), a status timeline, "Owner: CDO triage, waiting on you", and "Next: name the data owner".
- Slide 78 bullet: "Named owner and next step for each part of the process."
- Slide 77: "Visible tracking of request status across required steps."
- Slide 40: each check in the request view has a **"Next step"** line (reviewer-side, but the same next-step concept).
- Slide 68 (RACI): "Tell the requester the decision and the reason" — Request tracker.

**Verdict:** Full.

**Gaps and notes**

- The source uses "next step", not "next required action"; the meaning is the same.
- The source also requires a **named owner** for each step. The MVP AC5 does not name the owner explicitly, but Story 1.4 AC2 does. Keep that boundary explicit.
- "For each active request" is supported by the request tracker concept; the source mock shows one request, not a list. The list is an MVP interpretation.

---

### AC6 — Desktop and corporate-managed devices; responsive layout

**MVP wording:** "The portal is accessible on desktop and corporate-managed devices; responsive layout is supported."

**Source evidence**

- No explicit device, browser, responsive, or corporate-managed device statement in `source-requirements/`.
- The slides and the HTML prototype are desktop mockups. Desktop appearance is illustrative, not a requirement.
- Search terms `responsive` and `desktop` do not return a UI requirement; the one "responsive" hit is about customer satisfaction, and "accessible" hits are about data accessibility.

**Verdict:** None (new).

**Gaps and notes**

- New MVP requirement. No conflict.
- The exact device/browser/viewport matrix is not in any source; it is an open question (Q9 in the story spec).

---

### AC7 — Load time no more than 3 seconds

**MVP wording:** "Portal load time shall not exceed 3 seconds under normal network conditions."

**Source evidence**

- No load-time, performance, or "normal network conditions" statement in `source-requirements/`. Search terms `3 seconds` and `load time` return zero hits.

**Verdict:** None (new).

**Gaps and notes**

- New MVP requirement. No conflict.
- Measurement method (cold/warm, percentile, network profile, data volume) is not defined in any source; it is an open question (Q10 in the story spec).

---

### NFR — Availability 99.5% during business hours

**Source evidence:** none. No uptime, SLA, or availability statement in `source-requirements/`.

**Verdict:** None (new).

---

### NFR — WCAG 2.1 AA

**Source evidence:** none. No accessibility standard, WCAG, keyboard, contrast, or assistive-technology statement in `source-requirements/`. The prototype has no accessibility annotations.

**Verdict:** None (new).

---

## 4. Reverse gaps: source requirements not represented in MVP US 1.1

The source materials contain requirements that the MVP US 1.1 ACs do not include. Some are deliberately owned by other stories; some are genuine coverage gaps at the story boundary.

| Source requirement | Source | Where it belongs | Gap? |
| --- | --- | --- | --- |
| One portal, one request ID | Slide 6; Slide 5 | Portal part = AC1; ID = Story 1.3 | Split across stories; not a gap if Story 1.3 is in scope |
| Nine current-state request types (Slides 21–22) → five future-state paths (Slides 23–24) | Slides 21–24 | AC2 should use the five paths or map to them | **Yes — AC2 conflict** |
| Single intake path across AI tool requests, AI use cases, data requests, STEP requests, and more | Slide 77 | AC1/AC2 scope; STEP = Epic 2 | Partial; "and more" is broader than the MVP four |
| STEP questions folded into each form, not a separate form | Slide 24 | Story 1.2 / Epic 2 | Correctly out of 1.1 |
| BU-owned backlog and promote-to-central | Slides 20, 77, 78 | Not in Epic 1.1 as re-baselined | Out of scope; confirm product decision |
| Conversational intake agent; save and resume; pre-filled from prior requests | Slide 78 | Story 1.2 / tooling roadmap | Out of scope for 1.1 |
| Pre-intake checks: duplication, reuse, BU sign-off | Slide 79 | Epic 3 / tooling | Out of scope for 1.1 |
| Teams and email alerts on status change | Slide 78; Slide 81 | Story 1.4 | Out of scope for 1.1; **not in MVP 1.1 ACs** |
| Named owner for each part of the process | Slide 78 | Story 1.4 AC2 | Out of scope for 1.1 |
| Reply to information requests in one place | Slide 78 | Story 1.4 | Out of scope for 1.1 |
| "Requester and BU see status at every step" | Slide 5 | AC4/AC5 (requester) + 1.4 (BU view) | Partial: BU-level visibility is not in 1.1 |
| Auto-resolution and defined thresholds | Slide 22 | Epic 3 | Out of scope for 1.1 |
| Procurement, legal, and data review routed centrally, no separate forms | Slide 22 | Epic 3 | Out of scope for 1.1 |
| One source of truth for reporting on AI investments | Slide 22 | Epic 6 | Out of scope for 1.1 |
| Catalog, learning hub, value dashboard | Slides 78–80 | Tooling roadmap | Out of scope for 1.1 |

**Conclusion:** the deliberate out-of-scope items are fine. The real gaps are (a) the taxonomy mismatch and (b) the missing notification/owner requirements, which the source places in the request tracker but MVP splits between 1.1 and 1.4.

---

## 5. Conflicts and decisions needed

| # | Conflict | MVP says | Source says | Decision |
| --- | --- | --- | --- | --- |
| C1 | Request-type taxonomy | Four examples: AI Initiative, System Integration, Data Access, Technology Procurement | Five future-state paths; nine current-state types | **Decided:** use the five paths; MVP AC2 to be amended. See decision record. |
| C2 | Status vocabulary | AC4 says "current status"; MVP Story 1.4 defines nine statuses | Slides use type-specific stages (Submitted, Triage, Info needed, Council, Build) | Use MVP statuses; map stages separately (Q2/Q3) |
| C3 | Notifications | Not in 1.1 ACs; Story 1.4 AC5 | Slide 78/81 require alerts/notifications on change | Keep in 1.4; confirm boundary (Q2) |
| C4 | Named owner | Not in 1.1 AC4/AC5; Story 1.4 AC2 requires it | Slide 78 requires a named owner for each step | Keep owner in 1.4; 1.1 shows next action only |
| C5 | "All request types" | Four examples, "e.g." | Nine types in Slide 22; five future-state paths | Nine = current-state scope; five = future taxonomy. Decided. |
| C6 | Authentication | SSO redirect required | Silent | Treat as MVP addition; add to source baseline if baseline must be complete |
| C7 | Performance / device / accessibility | AC6, AC7, NFRs | Silent | Treat as MVP additions; add to source baseline or mark as MVP-only |
| C8 | "Bookmarkable" | Explicit | Not stated | Treat as MVP refinement of "single entry point" |
| C9 | "Last updated" | Explicit | Not stated | Treat as MVP addition; define semantics (Q7) |
| C10 | "Active" | Used but undefined | Not defined | Define active/terminal statuses (Q3) |

---

## 6. Coverage counts

| Result | Count | Criteria |
| --- | --- | --- |
| Full | 1 | AC5 |
| Partial | 2 | AC1, AC4 |
| Conflict | 1 | AC2 |
| None (covered by another MVP source) | 1 | AC3 |
| None (new MVP requirement) | 2 | AC6, AC7 |
| None (new NFR) | 2 | Availability 99.5%, WCAG 2.1 AA |

**Interpretation:** the source-requirements baseline strongly supports the *concept* of US 1.1 (one portal, categories, request tracking, stage, next step). It does **not** define the MVP's exact taxonomy, authentication, device support, performance, availability, or accessibility. Those are MVP decisions and need their own approval trail.

---

## 7. Recommendations

1. **Keep the MVP file authoritative**, as already recorded in the story spec. Use `source-requirements/` as intent evidence, not as the test oracle for AC3, AC6, AC7, or the NFRs.
2. **Resolve the taxonomy before AC2 is testable.** The source's future-state portal has five paths (Slides 23–24); the nine types are the current-state inventory that must be mapped into them. The four MVP names match neither. Either adopt the five source paths, justify and map the four MVP types, or define an explicit crosswalk and show only one taxonomy in the UI.
3. **Mark source coverage per AC in the test cases**: `compendium explicit`, `compendium inference`, `MVP only`, or `MVP + Epic 5`. This prevents a reviewer from assuming the compendium approved SSO or WCAG.
4. **Define "active" and the terminal statuses** before writing tests. Draft, Approved, Rejected, and Withdrawn are the contentious cases.
5. **Define "last updated"**: any change, status change only, or stage change. The source has no timestamp, so this is a product decision.
6. **Confirm the 1.1/1.4 boundary**: notifications, named owner, reply to information requests, filters, and full history stay in 1.4. The source puts them together in the request tracker; the MVP splits them.
7. **If `source-requirements/` is meant to be a complete baseline**, add a portal-access section covering AC3, AC6, AC7, availability, and WCAG. Otherwise, keep them explicitly labelled as MVP additions.
8. **Do not treat the prototype or slide mock as a visual specification.** It is useful for the request-tracker concept but conflicts with the MVP taxonomy and status vocabulary.

---

## 8. Appendix — sources checked

### Files

- `source-requirements/ai-governance-project-compendium.md`
- `source-requirements/20261015 - AI Gov Project Compendium 4/Slide*.jpg`

### Slides used

| Slide | Relevance to US 1.1 |
| --- | --- |
| 5 | "Requester and BU see status at every step"; one request ID |
| 6 | "One portal, one request ID" |
| 20–22 | Tiered intake, current pain, single Technology intake portal, nine request types |
| 23–25 | One front door / five paths; form logic; request-type checkboxes |
| 40 | Request in the portal with status "In triage" and "Next step" per check |
| 66, 68 | Request tracker keeps one record; tells the requester the decision and reason |
| 76–78 | Request tracker; single portal; status timeline, stages, next step, alerts |
| 81 | Request tracker target state: one portal tracker, follow progress, notify changes |

### Search checks for missing requirements

| Term searched in the compendium | Hits | Conclusion |
| --- | --- | --- |
| `SSO` | 0 | No authentication requirement |
| `single sign` | 0 | No authentication requirement |
| `authenticat` | 0 | No authentication requirement |
| `sign-in` | 1 | Only the AI Router/tool gateway (Slide 49), not portal access |
| `WCAG` | 0 | No accessibility standard |
| `accessib` | 2 | Both uses are about data accessibility, not WCAG |
| `3 seconds` | 0 | No load-time requirement |
| `load time` | 0 | No performance requirement |
| `uptime` | 0 | No availability requirement |
| `responsive` | 1 | Use is about customer responsiveness, not UI |
| `desktop` | 0 | No device requirement |
| `bookmark` | 0 | No bookmarkable-URL requirement |
| `last updated` / `last-updated` / `timestamp` | 0 | No last-updated requirement |
| `workflow stage` | 0 | Uses "stage" in process prose, not as a UI field |
| `next step` | 11 | Strong support for AC5; includes reviewer-side next steps |

### Notes

- The source material moved from `qa-docs/.sources/` to `source-requirements/`; this comparison uses the current path. The story spec's source paths were updated to match.
- The compendium is a transcription of the slides. Where the transcript and slide mock differ, the slide mock was used for UI intent and the transcription for requirement text.
- The MVP file's "e.g." makes the four request types illustrative. That is why AC2 is marked **Conflict**, not simply **None**: the source does require categorisation, but the taxonomy is unresolved, not absent.
