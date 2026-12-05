---
url: /admin/audit-log
title: Audit log - Intake Portal
region: Audit entry
related:
  - /search?q=TSA-1226-00422
  - /admin
---
## FLOW: export a filtered audit log as CSV and verify the CSV row count against the grid footer

* Dismiss any open audit entry drawer or overlay that would block the grid.

```js
I.pressKey("Escape")
```

> Pressing Escape closes the drawer so the filter bar and Export button are usable.

* Apply the Request ID filter for the target request.

```js
I.click({ role: 'textbox', text: 'Request ID' })
I.fillField({ role: 'textbox', text: 'Request ID' }, 'TSA-1226-00422')
I.pressKey('Tab')
```

> The grid filters to matching entries. For TSA-1226-00422 there are 0 rows and the grid shows "No audit entries match these filters"; a Clear filters button appears.

* Click Export in the top app bar.

```js
I.click({ role: 'button', text: 'Export' }, '.MuiAppBar-root')
```

> The export request returns 200 and downloads a CSV; there may be no visible toast, so verify via the downloaded file or a fetch/blob capture. For the 0-row filter the CSV contains only the header `Time,Actor,Actor email,On behalf of,Action,Entity,Request ID,Reason,Rule keys,Before,After` and 0 data rows.

* Clear the filter to restore the full audit log.

```js
I.click({ role: 'button', text: 'Clear filters' }, 'main')
```

> The Request ID textbox is emptied and the full log returns.

* Apply a Request ID known to have audit entries to validate that the CSV includes data rows.

```js
I.click({ role: 'textbox', text: 'Request ID' })
I.fillField({ role: 'textbox', text: 'Request ID' }, 'TSA-1226-00005')
I.pressKey('Tab')
```

> The grid shows 9 matching rows and the footer reads "1–9 of 9"; every row has Request ID TSA-1226-00005.

* Click Export again while the data-bearing filter is applied.

```js
I.click({ role: 'button', text: 'Export' }, '.MuiAppBar-root')
```

> The exported CSV has exactly 9 data rows, all containing TSA-1226-00005, and includes actor, action, entity, Request ID and reason columns. This matches the grid footer count.


