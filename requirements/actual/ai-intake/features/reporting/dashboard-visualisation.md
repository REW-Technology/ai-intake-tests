# Dashboard visualisation standards

[Features](../../README.md) › [Reporting](../README.md) › Dashboard visualisation standards

The look and reading rules shared by every dashboard and chart: the page header with one "Data as of" and EXPORT, the filter bar, the chart cards and their screen-reader tables, the fixed status colours, the "Other" grey, and the month and working-day formats. They make the same figure read the same way on Intake volume, Approval aging, Request inventory and Review areas.

## Behaviors

- Every dashboard tab shows one "Data as of <time>" line under the page header on the right.
- Each figure tab's filters sit on one card above its figures.
- From md up the filters are a row; below md they sit behind a "Filters" button that opens a bottom drawer.
- The "Filters" button reads "Filters (n)" when n filters are set, and the drawer closes on the results with "Show results".
- "Clear filters" appears once a filter is set and returns the filters to the page's defaults.
- EXPORT sits in the page header as a contained primary button with the download icon, labelled "EXPORT" in capitals.
- A chart card is a region named by its level-2 title and carries one line saying what the chart counts.
- The chart cards are laid out three a row from lg up, two from md and one below.
- A line or bar chart's figures are also a table for screen readers named "<chart>, as a table".
- A pie chart's figures read in its legend as each slice's label, count and whole-percent share.
- A chart's drawing is hidden from screen readers; its table or legend says the figures.
- A chart with nothing to count shows "No requests in this range" instead of the drawing.
- Every request status has one fixed colour on every chart: Under Review blue `#1A4FD8`, Information Requested orange `#D9731F`, Approved teal `#14857A`, Rejected purple `#6A4BC4`, Withdrawn grey `#6B7385`, Submitted olive `#4E6E00` and Architecture Review raspberry `#C2185B`.
- Each chart colour reaches at least 3:1 contrast against white.
- Charts not coloured by status take blue, orange, teal, purple and raspberry in order, and never grey.
- "Other", the rest after the five largest slices, is always grey.
- A working-day figure reads to one decimal in the user's locale, and a missing figure reads "–".
- A month reads as a full month and year such as "Nov 2026", and as the short month such as "Nov" on an axis tick.
- A month axis's label names the years it spans, such as "Month (2025 to 2026)".
- A category axis sizes itself to its labels.
- A dashboard table shows 10 rows per page; below md each row is a card.
- A dashboard table with no rows shows its own empty message.
- A dashboard table that fails to load says "This part of the page could not be loaded." and offers "Try again".
