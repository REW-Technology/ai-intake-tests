<!-- suite
tags: test, visual-update, ui-rules, regression
-->

# Visual update — buttons, chips, tabs, links and EXPORT

The shared visual rules applied on every screen: buttons, chips and tabs are in capitals; a coloured chip has an
outline; an overdue step is a chip, not an icon or a word; links are never underlined, not even on hover; and export
actions read **EXPORT**.

Source: design guideline `qa-docs/requirements/design/design-guideline.md`; UI rules and UX feedback G1/G3/G8. The
theme that implements them is `../ai-intake/frontend/src/theme/components` (`button.ts`, `chip.ts`, `tab.ts`,
`link.ts`).

Automation:

- `tests/ui/visual-update.test.ts` — on the approval-aging page (mocked backend), at web, tablet and phone widths:
  a tab and the **Export** button compute to capitals; the overdue status chip is in capitals with a solid 1px
  outline; the late-step text "Overdue · 4 working days" is a chip; and a Request ID link is not underlined, including
  on hover.

The cut-off of a capital label is a computed style, so the automated test reads `text-transform`; the exact font,
colour and spacing remain manual checks.

Preconditions (common to all cases):

- A signed-in **Administrator** with at least one late review step (see the Approval aging preconditions).
- `${portalUrl}` is the portal's canonical entry URL. Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: normal
tags: test, visual-update, buttons, chips, tabs, smoke
-->

# Buttons, chips and tabs are in capitals, and a coloured chip has an outline

Every button, chip and tab label is in capitals, and a coloured chip is drawn with an outline in its colour.

Requirement: `UI rules section 3`; UX feedback G3 and G8.

## Steps

- Open **Dashboards → Approval aging**
  *Expected*: The tab label reads **APPROVAL AGING**, not "Approval aging".
- Read the page's buttons
  *Expected*: **EXPORT**, **FILTERS** and every action label are in capitals.
- Read the **ADMINS ONLY** chip and a status chip in the late-steps table
  *Expected*: Both labels are in capitals; the coloured one has an outline in its colour and a light fill of it.
- Open **Home** and **My requests**
  *Expected*: Buttons, status chips and tabs follow the same rule on every screen.
- Tab through the controls with the keyboard
  *Expected*: The focus ring is visible on each capital label; capitals do not remove the accessible name.

<!-- test
type: manual
priority: normal
tags: test, visual-update, overdue, chip, links
-->

# An overdue step is a chip, and links are never underlined

An overdue review step is shown as a chip with its working days, while a link is blue and bold without an underline,
even on hover.

Requirement: `UI rules section 4`; UX feedback G1 and G4.

## Steps

- Open **Dashboards → Approval aging** and read the late steps
  *Expected*: A red **OVERDUE · N WORKING DAYS** chip marks the step; there is no warning icon and no bare word.
- Read the Request ID in the same row
  *Expected*: The Request ID is a link, bold and primary blue, with no underline.
- Hover the link
  *Expected*: Only the colour changes; the underline does not appear.
- Open the same request from the link
  *Expected*: The request opens; the link is still not underlined on the detail page.

<!-- test
type: manual
priority: normal
tags: test, visual-update, export, buttons
-->

# Export actions read EXPORT

Every export action is a button labelled **EXPORT** in capitals.

Requirement: `UI rules section 3`; design guideline "Export button".

## Steps

- Open **Dashboards → Intake volume**, **Approval aging** and **Request inventory**
  *Expected*: Each page's export action is a button labelled **EXPORT** in the page header.
- Open **Admin → Audit log**
  *Expected*: Its export action is the same **EXPORT** button.
- Use **EXPORT** on a dashboard
  *Expected*: The CSV downloads; the label stays **EXPORT** while the request runs.
