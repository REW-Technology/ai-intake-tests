---
url: /admin/audit-log
title: Audit log - Intake Portal
---
## FLOW: export a filtered audit log to CSV and confirm the new audit entry

* Switch the signed-in user to Local Admin, since only that role can view the audit log.

```js
I.click({"role":"button","text":"Your account"}, '.MuiAppBar-root')
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> The account menu opens with role-switching radio options, including Local Admin. After switching, admin navigation and the Export button appear.

* Filter the audit log by Request ID to export only the matching subset.

```js
I.click({ role: 'textbox', text: 'Request ID' })
I.fillField({ role: 'textbox', text: 'Request ID' }, 'TSA-1226-00055')
I.pressKey('Tab')
```

> The footer shows the filtered count, and a Clear filters button appears.

* Click Export while the filter is active.

```js
I.click({"role":"button","text":"Export"}, '.MuiAppBar-root')
```

> The CSV download is triggered and a new audit entry is created.

* Clear filters to restore the unfiltered log so the new export entry can be seen at the top.

```js
I.click({"role":"button","text":"Clear filters"})
```

> The unfiltered grid shows a new top row, “Audit log exported” by Local Admin, and the footer total increases by one from the pre-export baseline.

* Open the new audit entry’s detail drawer to confirm the export details and actor.

```js
I.click({"role":"button","text":"Audit log exported"}, 'div.MuiDataGrid-main')
```

> The drawer shows Action “Audit log exported”, Actor “Local Admin”, Entity “Audit log”, and an After payload with the applied filter and row count.

* Close the audit entry drawer to return to the grid.

```js
I.click({"role":"button","text":"Close"}, '[role="dialog"]')
```

> The grid is visible again with the new export entry at the top.


