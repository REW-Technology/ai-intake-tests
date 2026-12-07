---
url: /admin/business-units
title: Business units and calendar - Intake Portal
related:
  - /admin/business-units?tab=calendar
---
## FLOW: export the business units list from the Business units tab

* Click the page-level Export button in the top app bar for the Business units tab

```js
I.click({"role":"button","text":"Export"}, ".MuiAppBar-root")
```

> Scope the click to `.MuiAppBar-root` so it targets the page-level Export control; this triggers the business-units export request and starts a file download while the grid remains displayed with no error message.

