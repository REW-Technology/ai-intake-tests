---
title: "US 1.1 — Request types and homepage UI: decision record"
story: "User Story 1.1 — Access Intake Portal"
status: decided
decision_date: 2026-11-24
supersedes: "Q1 in us-1.1-access-intake-portal.md (taxonomy)"
sources_reviewed:
  - "source-requirements/ai-governance-project-compendium.md (all 84 slides, text transcription)"
  - "source-requirements/20261015 - AI Gov Project Compendium 4/Slide20–30, 40, 50, 76–81"
  - "qa-docs/4. Intake portal prototype (updated 10-19) 5.html"
  - "qa-docs/MVP Requirements for AI Intake Portal.md (US 1.1 AC2)"
---

# US 1.1 — Request types and homepage UI: decision record

## 1. Decision

1. **Canonical request types:** use the **five paths from Slides 23–24**, not the nine current-state types and not the four MVP examples.
2. **Nine types (Slides 21–22):** current-state inventory. They are the scope being consolidated, not the future portal taxonomy. Map them into the five paths for migration and coverage.
3. **Four MVP types:** not adopted as the front-door list. They are not source-backed, merge different paths, and would add a mapping layer. MVP US 1.1 AC2 must be amended.
4. **Homepage UI:** show the **five paths as five visible options (cards/buttons)**, each with a short description. **Do not use a single "Create Request" button with a dropdown.**
5. **"Other / not sure":** keep as a secondary link, not a sixth primary card. Route it to help/triage.
6. **In-form request type:** single-select. Slides 25–29 show checkboxes, but only one is selected; treat the control as single-select unless multi-path requests are explicitly confirmed.

---

## 2. Evidence reviewed

| Slide | What it establishes | Weight for this decision |
| --- | --- | --- |
| 21 — Intake today | Lists **nine current-state technology request types**. Shows four intake forms and six pain points, including "requesters submit the wrong intake form." | Defines the **current** inventory and the problem to solve. |
| 22 — Intake future state | "All nine request types enter one Technology intake portal." Key improvement: "Single entry point. Less confusion, less duplicate form completion." | The nine are shown as the **scope consolidated**, not as the future UI options. |
| 23 — One front door, five paths | "**One front door, five paths**." Five named paths with examples. | Primary evidence for the future-state taxonomy. |
| 24 — Form logic | "All five technology request paths within the single front door have been built out." "What do you need?" branches into five paths. | Primary evidence that the **front door has five choices**. |
| 25–29 — Path 1–5 forms | Each form shows the same request-type control: **five path names plus "Other"**. One is checked per form. | Confirms the canonical request-type vocabulary is the **five + Other**. |
| 30 — STEP review | STEP form; no new request type. | Confirms STEP is not a sixth path. |
| 40 — Checks | Request shown in the portal with status "In triage"; no new type. | Portal context, not taxonomy. |
| 50 — Catalog in the portal | Catalog is a separate portal area; no new request type. | Confirms catalog is not a path. |
| 76–78 — Tooling / portal | Request tracker, dynamic form, intake agent; "questions branch by request type." | No new taxonomy; supports dynamic branching. |
| 77 — Single portal | "One front door"; "single intake path across AI tool requests, AI use cases, data requests, STEP requests, and more." | Supports one entry, not nine buttons. |
| 81 — Tool status | Target: "One front door with a dynamic form that asks only what each request type needs." | Supports the five-path front door. |
| Slide index | "Intake model: … five request paths." | Confirms the deck's own summary. |
| HTML prototype | Homepage: "What do you need?" free text, then "Or choose it yourself" category links. | Supporting only; no dropdown; not authoritative. |

**Search check:** the compendium contains no other request-type list. The only explicit UI control mentioned is "checkboxes" for request type inside the forms (Slide 25). No dropdown, button, tile, or card is specified in the source requirements.

---

## 3. Why not the nine current-state types

The nine types are the **"today"** list. Slide 21 is titled "Intake today" and shows nine types going into four separate forms. Slide 22 reuses the same nine to show that they will all enter one portal — it is a consolidation diagram, not a homepage design.

Slides 23–24 then define the future-state front door as five paths, and Slides 25–29 use those same five as the in-form request-type options. If the homepage kept nine options, it would preserve the current complexity that the project exists to remove, and it would contradict "users answer only the questions relevant to their request."

**Use the nine for:** migration inventory, coverage checks, reporting crosswalks.
**Do not use the nine for:** homepage buttons, form branching labels, or user-facing taxonomy.

---

## 4. Why not the four MVP types

The MVP file names four examples: AI Initiative, System Integration, Data Access, Technology Procurement.

Problems:

- None of the four names appears in the slides.
- They merge paths that the source keeps separate for routing and form design:
  - **Technology Procurement** merges source paths 2 (seats/licenses) and 3 (new tool/vendor). These have different forms, owners, and routing.
  - **System Integration** overlaps source path 4 (change to existing solution) and path 5 (connections to data).
  - **Data Access** is close to path 5 but narrower ("access" vs "adds, changes, connections").
  - **AI Initiative** is close to path 1 but is a label, not a path.
- The four would require a mapping layer to five forms, adding ambiguity exactly where the project wants to remove it.

**Decision:** do not adopt the four as the front-door taxonomy. If leadership needs four reporting groups, use them as an aggregation layer above the five, not as a replacement.

---

## 5. Homepage UI decision: five visible options, not a dropdown

### Decision

Show **five visible option cards/buttons** on the homepage, each with:

- path name (for example "New AI solution / automation / tool"),
- one short line of examples or intent,
- one click to start.

Do **not** use one "Create Request" button with a dropdown.

### Why

| Factor | Five visible options | Single dropdown |
| --- | --- | --- |
| Source support | Slides 23–24 show five visible paths/branches | No source support for a dropdown |
| Wrong-form pain | Users can compare descriptions and choose correctly | Users must know the category name before opening |
| Clicks | One click | Two clicks (open + select) |
| Recognition | Recognition over recall; descriptions visible | Recall; descriptions usually hidden |
| Accessibility | Native buttons/links, clear headings | Native select is accessible but less scannable |
| Scanability | Five options is within a comfortable choice set | Hides the choice set |
| Growth | Five is stable; adding a sixth is visible and deliberate | Scales better but hides the current five |

The source's core improvement is "less confusion, less duplicate form completion." Visible options with descriptions directly address that. A dropdown hides the very guidance the user needs.

### "Create Request" flow

The MVP user flow says: "Selects 'Create Request' → Selects Request Type." This can be satisfied in one of two ways:

1. Homepage shows the five options immediately (preferred), or
2. A primary "Create Request" action opens a panel/page with the same **five visible options**.

Both are acceptable. A dropdown is not: it hides the options and provides no descriptions.

### "Other / not sure"

Keep **"Other / not sure" as a secondary link**, visually below the five primary options. It should not be a sixth primary card, because it is not a request path and has no form of its own. It should route to help, triage, or the intake agent.

### Responsive behaviour

- Desktop: five cards in a row or a 3+2 grid.
- Narrow screens: stack the cards vertically or use full-width rows.
- Do **not** collapse the five options into a dropdown at smaller widths; preserve visibility and descriptions.

### In-form request-type control

Slides 25–29 show **checkboxes** with the five paths plus Other, with only one checked per form. This is ambiguous: checkboxes imply multi-select, but the form path is single-select.

**Decision:** use a single-select control in the form (radio cards or a segmented control). If the product owner confirms that a request may genuinely need multiple paths (for example a new AI solution that also adds a data connection), then allow multi-select and branch accordingly — but that is a scope change requiring explicit approval.

---

## 6. Proposed mapping: nine current-state types → five paths

| # | Current-state type (Slides 21–22) | Proposed path (Slides 23–24) | Status |
| --- | --- | --- | --- |
| 1 | Seat or license on an approved tool | 2 Seats, licenses or access to tools | Clear |
| 2 | New AI solution, agent, or automation | 1 New AI solution / automation / tool | Clear |
| 3 | New in-house application (no AI) | No clean path; possibly 3 New tool or vendor, or Other | **Gap** |
| 4 | New vendor or 3P tool (AI capable) | 3 New tool or vendor solution | Clear (AI-heavy cases may start at path 1) |
| 5 | New vendor or 3P tool (no AI) | 3 New tool or vendor solution | Clear |
| 6 | Enhancement to existing solution (AI) | 4 Changes to an existing technology solution | Clear (AI review still applies) |
| 7 | Enhancement to existing solution (no AI) | 4 Changes to an existing technology solution | Clear |
| 8 | Data domain build or enhancements | 5 Adds, changes, connections to data | Clear |
| 9 | Vendor contract renewal | 3 New tool or vendor solution | Likely; renewal vs new purchase needs confirmation |
| — | "Other" (Slide 25) | No path | Secondary route, not a primary path |

**Gap to resolve:** "New in-house application (no AI)" does not fit the five source paths cleanly. Until the product owner decides (add a path, extend path 3, or use Other), it should route through "Other / not sure" rather than being forced into a wrong path.

---

## 7. What must change

| Artifact | Change |
| --- | --- |
| MVP `MVP Requirements for AI Intake Portal.md` US 1.1 AC2 | Replace the four example types with the five source paths; add "Other" as a secondary route. |
| `us-1.1-access-intake-portal.md` AC-1.1-07/08 and Section 7 | Reflect the five paths; remove the four-type list as the front-door taxonomy. |
| `us-1.1-ac-vs-source-requirements.md` AC2 | Change from "MVP four vs source" conflict to "resolved by decision; MVP to be amended." |
| `us-1.1-access-intake-portal.md` Q1 | Close as decided; keep the non-AI in-house build gap as an open sub-question. |
| UI design / prototype | Replace free-text-first or four-type layout with five visible cards + secondary "Other / not sure". |

---

## 8. Residual risks

| Risk | Mitigation |
| --- | --- |
| Product owner insists on the four MVP types | Use them as a grouping layer above the five; do not replace the five forms. |
| Five options feel heavy on mobile | Stack cards; keep descriptions; do not use a dropdown. |
| "New in-house application (no AI)" has no clean path | Route via Other until a path is added or path 3 is extended. |
| In-form checkboxes imply multi-select | Change to single-select; confirm whether multi-path requests exist. |
| The nine types disappear from reporting | Keep the nine in the migration/reporting crosswalk, not in the user-facing picker. |
| Slides are a concept deck, not a UI spec | Validate the five-card layout with UX and accessibility before build. |

---

## 9. Sources

- `source-requirements/ai-governance-project-compendium.md` — full transcription, Slides 21–30, 40, 50, 76–81, slide index.
- `source-requirements/20261015 - AI Gov Project Compendium 4/` — slide images checked: 20–30, 40, 50, 76–81.
- `qa-docs/4. Intake portal prototype (updated 10-19) 5.html` — homepage and request tracker mock.
- `qa-docs/MVP Requirements for AI Intake Portal.md` — US 1.1 AC2 and user flow.
