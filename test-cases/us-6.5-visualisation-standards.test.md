<!-- suite
tags: us-6.5, dashboards, visualisation, regression
-->

# US 6.5 — Visualisation Type Standards

One standard across the dashboards: trends over time are line charts, composition snapshots are pies, comparative
snapshots are bars — never mixed — and every chart carries a legend, axis labels and a data-as-of timestamp that a user
cannot override.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 6.5's visualisation rules and
AC1–AC4. Behavior: `../ai-intake/frontend/src/pages/DashboardsPage` and `../ai-intake/frontend/src/features/dashboards`
(the chart components and their configuration).

Automation:

- `tests/ui/us-6.5-visualisation-standards.test.ts` — the type per data shape on all three dashboards (a line or bar
  exposes a screen-reader table, a pie exposes a legend with counts and shares), every chart's labelled axes or legend
  and one "Data as of" per page (AC4), that no chart-type control exists so an end user cannot override a type (AC3),
  and every chart's title and description, at web, tablet and phone widths with a mocked backend.
- `tests/ui/us-6.1-intake-volume.test.ts`, `tests/ui/us-6.2-approval-aging.test.ts`,
  `tests/ui/us-6.3-request-inventory.test.ts` — the actual charts, legends and axis labels of each dashboard.
- `tests/e2e/us-6.1-intake-volume-journey.test.ts`, `tests/e2e/us-6.2-approval-aging-journey.test.ts` — the same
  tables/legends on the real backend.
- The look (colours, contrast, tooltips) is manual only; the automated tests read each chart's accessible table or
  legend, never the SVG.

Preconditions (common to all cases):

- A signed-in **Administrator** with data for every figure (see the preconditions of US 6.1, 6.2 and 6.3).
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: us-6.5, ac1, ac2, visualisation, smoke
-->

# Trends over time are lines, never pies

Every metric that changes over time must be a line chart with a month axis (US 6.5 AC1).

Requirement: `US 6.5 AC1`.

## Steps

- On **Dashboards → Intake volume**, read **Requests submitted per month** and **Requests per month**
  *Expected*: Both are line charts: a continuous month axis and a **Requests** axis; neither is a pie or a bar.
- On **Dashboards → Approval aging**, read **Average approval duration** and **Pending aging**
  *Expected*: Both are line charts with **Month** and **Working days**; no slice or pie legend.
- Check the screen-reader figures of each line
  *Expected*: A table lists the months and the values, so the trend is available without the drawing.
- Hover a point on each line
  *Expected*: A tooltip names the month and the value.

<!-- test
type: manual
priority: critical
tags: us-6.5, ac1, visualisation, composition
-->

# Composition snapshots are pies, never lines

Every part-to-whole snapshot must be a pie with its legend (US 6.5 AC2).

Requirement: `US 6.5 AC2`.

## Steps

- On **Dashboards → Intake volume**, read **By request type**, **By business unit** and **Approval rate**
  *Expected*: Each is a pie, with a legend giving every slice's name, count and share percentage.
  *Expected*: None is a line or a bar.
- On **Dashboards → Request inventory**, read **By status**, **By request type** and **By business unit**
  *Expected*: Each is a pie with the same legend; **Other** groups the keys the data does not name.
- Check the colours and labels
  *Expected*: A slice can be identified by its legend text, not by colour alone; the legend stays readable at phone
  width.
- Add a filter that leaves one slice
  *Expected*: The pie shows one full slice (100%) and the legend still names it.

<!-- test
type: manual
priority: critical
tags: us-6.5, ac1, ac3, ac4, visualisation, legend, timestamp
-->

# Comparative snapshots are bars, and every chart has a legend, axes and one data-as-of

Comparisons of discrete categories must be bars, and all charts must carry a legend, axis labels and the page's single
data-as-of line, which users cannot change (US 6.5 AC3–AC4).

Requirement: `US 6.5 AC3`, `US 6.5 AC4`.

## Steps

- On **Dashboards → Request inventory**, read **By priority**
  *Expected*: A bar chart with **High**, **Medium** and **Low** (zero included) and an **Open requests** axis.
- On **Dashboards → Approval aging**, read **Aging by reviewer** and **Aging by stage**
  *Expected*: Bar charts with the reviewers/stages on one axis and **Working days** on the other.
- On **Dashboards → Request inventory**, read **Open and closed over time**
  *Expected*: A line or a bar over months, with both series named in its legend.
- Check every chart on all three pages
  *Expected*: Each has a title and a one-line description, the axes are labelled, and its legend is present and
  readable at phone width.
  *Expected*: Each page shows exactly one **Data as of** line above the figures.
- Look for a chart-type control
  *Expected*: There is none: an end user cannot switch a line to a pie or add a series; the type is fixed in the
  dashboard's configuration.
- Check the accessibility of each page with a screen reader
  *Expected*: Each chart's title, description and table/legend are announced in reading order.

Note: one "Data as of" per page is the documented deviation (D-45); the requirement's wording could be read as one per
chart. Record it, do not fail the run.
