<!-- suite
tags: slice-10a, dashboards, review-areas, scoring, regression
-->

# Slice 10a — Dashboards, REVIEW AREAS

An area with a scoring model gets its own dashboard tab: the decisions for the next session, expected value against
feasibility, the portfolio mix and a prioritized backlog, all from live data under one **Data as of** line.
Administrators and the Reviewers of an area with a scoring model see it; an area's reviewer gets this tab alone (choice
18). Observers never see it (DLR open, spec section 9).

Source: `../ai-intake/docs/specs/slice-10-review-area-scoring.md` (section 2, choices 5, 16 and 18),
`../ai-intake/docs/specs/slice-10c-review-area-screens.md` and
`../ai-intake/frontend/src/pages/DashboardsPage/ReviewAreasTab.tsx` with `ReviewAreaDecisions`, `ReviewAreaMatrix`,
`ReviewAreaMix` and `ReviewAreaBacklog`.

Automation:

- `tests/ui/us-10-review-areas.test.ts` — the four parts and one **Data as of** line; the decisions, matrix, mix and
  backlog (risk in the table; a phone card leaves the notes to the opened Scores tab); the backlog's paging and empty
  state; the area select and an unknown area opening the first; an Administrator setting the session date; a one-output
  model without a matrix; the no-areas and failed-load states; and the role checks, at web, tablet and phone widths
  with a mocked backend.
- `tests/api/us-10-review-areas.test.ts` — a request scored in the AI Council area fills the decisions, matrix points,
  mix and backlog from live data on the real API, and the Requestor/Observer are refused the dashboard.
- `tests/e2e/us-10-review-areas-journey.test.ts` — an Administrator reads a freshly scored, ready request in all four
  parts on the real app and backend, at web, tablet and phone widths.
- `npm run seed` creates the AI Council demo data (a ready, an open, an on-hold and an unscored request plus the next
  session date) so every part draws something locally.
- The look, the SVG dots and the click on a dot are manual; the automated tests read the screen-reader table.

Preconditions (common to all cases):

- A signed-in **Administrator**, or a **Reviewer** mapped to a review area with an active scoring model (for example
  `ai-council`). A Reviewer with no scoring area has no Dashboards entry.
- The area's seed model has two outputs (Expected value, Feasibility), a matrix, sessions on and a seed release loaded.
- Requests with an AI Council step in the current round: one fully scored and marked **Ready for decision**, one scored
  and **On Hold**, one not scored, and one whose step **Waits** for an earlier stage.
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: slice-10a, access, dashboards, review-areas, rbac, smoke
-->

# The right roles reach REVIEW AREAS, and only the area's reviewer sees it alone

The tab follows the spec's roles: Administrators and the area's Reviewers; an area's reviewer gets this tab alone; a
Requestor or an Observer is refused (choice 18; Spec 4.9).

Requirement: slice 10a choice 18; Spec 4.9.

## Steps

- As `admin`, open **Dashboards**
  *Expected*: The tabs are **Intake volume**, **Approval aging** (Admins only), **Request inventory** and
  **Review areas**.
- Select **Review areas**
  *Expected*: The address becomes `/dashboards/review-areas/<area>` for the first area the Administrator may see.
- As a Reviewer of `ai-council`, open **Dashboards**
  *Expected*: **Review areas** is the only tab; the menu has a **Dashboards** entry.
  *Expected*: The area's dashboard loads with its four parts.
- As a Reviewer of no scoring area, open the menu and `/dashboards/review-areas`
  *Expected*: The menu has no **Dashboards** entry.
  *Expected*: The page says **None of your review areas scores requests.**
- As `requester1` and as `observer`, open `/dashboards/review-areas`
  *Expected*: The page says **You don't have access to this page**; no figures are shown.

<!-- test
type: manual
priority: critical
tags: slice-10a, dashboards, review-areas, data-as-of, smoke
-->

# The four parts and one "Data as of" line show for an area

The tab must present four parts from one read of live data under a single timestamp (spec section 2; Spec 4.9).

Requirement: slice 10a, section 2.

## Steps

- Open **Dashboards → Review areas**
  *Expected*: One **Data as of** line, with a date and time, under the page title.
- Read the four parts
  *Expected*: **Decisions for this session**, the expected-value/feasibility matrix (**Expected value vs
  Feasibility**), **Portfolio mix** and **Prioritized backlog** are shown in that order.
  *Expected*: Each part is reachable as a named region; a screen reader can read the matrix's points as a table.
- Repeat at tablet and phone width
  *Expected*: The same four parts and one **Data as of** line; the backlog becomes cards.

<!-- test
type: manual
priority: critical
tags: slice-10a, review-areas, decisions, session
-->

# Decisions for this session show the next date and each ready request

The decisions part lists the requests **Ready for decision** with their step still open, and names the next session
(choice 5).

Requirement: slice 10a choice 5; section 2, part 1.

## Steps

- With a next session date set, open the dashboard
  *Expected*: **Next session: <date>** is shown; an Administrator also gets **Set session date**, a reviewer does not.
  *Expected*: Each ready request is a card with its Request ID (the link), unit, name, outputs and class, decision asked,
  risk, delivery path when set, and **Scorecard** and **Brief** links.
- Decide the ready request (or mark it no longer ready) and reload
  *Expected*: The card leaves the decisions part.
- With no ready request, open the dashboard
  *Expected*: **No requests are ready for decision**, not an empty card.
- Turn sessions off for the area and reload
  *Expected*: The decisions part is not shown at all; the other three parts remain.

<!-- test
type: manual
priority: critical
tags: slice-10a, review-areas, matrix, on-hold
-->

# The matrix draws each scored, open request by its rank and state

Expected value against feasibility must show the scored requests whose step is open, on hold included and drawn hollow,
with the same points as text for screen readers (section 2, part 2; C1).

Requirement: slice 10a section 2, part 2; C1.

## Steps

- Open the dashboard for a two-output model
  *Expected*: The **Expected value vs Feasibility** chart draws a dot per scored, open request, numbered by its backlog
  rank; the axes are the model's scale with its labels.
  *Expected*: A **Ready for decision** request is green; an **On Hold** request is hollow; the zones name their class.
- Read the screen-reader table behind the chart
  *Expected*: Each row has rank, Request ID, request name, the two output values, class and state (**Ready for decision**
  or **On hold**).
- Click a dot (manual)
  *Expected*: The request's **Scores** tab opens for this area.
- Open an area whose model has one output
  *Expected*: There is no matrix; the mix and the backlog still show.

<!-- test
type: manual
priority: critical
tags: slice-10a, review-areas, mix, target
-->

# The portfolio mix compares each class with its target

The mix must show the model's posture and, per class in the mix, its share of scored open requests not on hold against
its target, with advice for a class out of range and the classes out of the mix (section 2, part 3; C2, C40).

Requirement: slice 10a section 2, part 3; C2, C40.

## Steps

- Open the dashboard for a model with a target mix
  *Expected*: The **Portfolio mix** card shows the **posture** line when set.
  *Expected*: A bar per class in rank order: **<share>% (<count>) · target <min>–<max>% · <status>**, where the status is
  **Below target**, **Within target**, **Above target** or **No target**.
  *Expected*: The class's description is under its bar; a class out of its range is flagged (icon plus full-contrast
  text, not colour alone) and its advice is in a note under the bars.
  *Expected*: The classes out of the mix are listed with their count and description.
- With no scored, open, not-on-hold request
  *Expected*: **No scored requests yet**, not a broken bar.
- Repeat at phone width
  *Expected*: The same bars, statuses and advice.

<!-- test
type: manual
priority: critical
tags: slice-10a, review-areas, backlog, data-volume, pagination
-->

# The prioritized backlog ranks every request and pages with more data

The backlog must list every request of the tab ranked by class, then score, with unscored requests after the scored ones
and a Waiting step last (choice 16; section 2, part 4; C3).

Requirement: slice-10a choice 16; section 2, part 4.

## Steps

- Open the dashboard
  *Expected*: **Prioritized backlog** lists each request with rank, Request (name, then ID · business unit · type, the
  Request ID the link), class, the model's outputs, expected impact, risk, delivery path, synergy and disposition.
  *Expected*: A scored request shows its class; an unscored one says **Not scored**; a Waiting step says **Waiting for
  earlier reviews** and is last.
  *Expected*: Risk says **Cleared** or **Higher vigilance: <areas>** in the same words everywhere it shows (the table
  and the request's Scores tab).
- With more than ten requests in the backlog
  *Expected*: Ten rows show; **Next page** and **Previous page** move through the ranked list without losing the order.
- With no request of the area
  *Expected*: **No requests have a step of this area yet**, not an empty table.
- Repeat at phone width
  *Expected*: Each request is a card with rank, ID and name, unit and type, class and scores, and disposition; the
  card leaves expected impact, risk, delivery path and synergy off the card. These are read on the request's Scores
  tab, which the card opens (`/requests/<id>?tab=scores&area=<area>`), where the scorecard shows Risk and the notes.

<!-- test
type: manual
priority: high
tags: slice-10a, review-areas, area-select, session, admin
-->

# The area select switches area, an unknown area opens the first, and an Administrator sets the session date

The filters card names the area, with a select when the user may see more than one; an address the user may not see
opens the first area; an Administrator sets the next session (section 2; choice 5, 18).

Requirement: slice 10a section 2; choices 5 and 18.

## Steps

- As a user who may see two areas, open **Review areas**
  *Expected*: The address names the first area; a **Review area** select lists both.
- Choose the second area
  *Expected*: The address and the dashboard switch to that area.
- Open an old link to an area the user may not see (`/dashboards/review-areas/<other>`)
  *Expected*: The first area opens; the server is not asked for the other area's dashboard.
- As `admin`, select **Set session date**
  *Expected*: A dialog asks for the **Session date**; saving shows **Session date set** and the decisions part shows the
  new date. A reviewer sees no **Set session date** button.

<!-- test
type: manual
priority: high
tags: slice-10a, review-areas, empty, error
-->

# No scoring area and a failed dashboard show clear states

An Administrator with no scoring area, and a dashboard that fails to load, must say so rather than show a broken page
(section 2; Spec 3).

Requirement: slice 10a section 2; Spec 3.

## Steps

- As an Administrator with no scoring area, open **Review areas**
  *Expected*: **None of your review areas scores requests.**
- Make the area's dashboard request fail and open the area
  *Expected*: **The dashboard could not be loaded.** with **Try again**; the tabs and the **Data as of** line stay.
- Let it answer again and select **Try again**
  *Expected*: The four parts load.
- Check the page with a screen reader and keyboard only
  *Expected*: The tabs, the area select, the session dialog and the links are reachable; the matrix and the mix have
  their text alternatives; axe reports no violations on the dashboard tab.
