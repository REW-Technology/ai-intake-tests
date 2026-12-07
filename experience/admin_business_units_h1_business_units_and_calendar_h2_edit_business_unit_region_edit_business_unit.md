---
url: /admin/business-units
title: Business units and calendar - Intake Portal
region: Edit business unit
---
## FLOW: rename a business unit's code and verify the new code persists after reload

* Open the edit dialog for the target business unit row in the grid

```js
I.click('.MuiDataGrid-row:has([title="CCN"]) button:has-text("Edit")', '.MuiDataGrid-root')
```

> The “Edit business unit” dialog opens with Code, Name, and Mission textboxes, an Active toggle, and Save/Cancel buttons. Target the row by its current Code cell `[title="CCN"]`.

* Clear the Code field and enter the new code

```js
I.fillField({"role":"textbox","text":"Code"}, 'ZQ', 'div[role="dialog"]')
```

> Scope the field lookup to `div[role="dialog"]`; only the Code value is changed, so the existing Name remains as-is.

* Save the edited business unit

```js
I.click({"role":"button","text":"Save"}, 'div[role="dialog"]')
```

> On success a “Saved” toast appears and the dialog closes; the grid refetches the updated business-unit row.

* Sort the grid by Code so the renamed row is easier to locate

```js
I.click({"role":"columnheader","text":"Code"}, '.MuiDataGrid-root')
```

> The Code column header toggles sorting. Look for a row whose Code is now “ZQ” while its Name is still the previous value, e.g. “QA CCN portal”.

* If the renamed row is not on the current page, move through the grid pages to find it

```js
I.click({"role":"button","text":"Go to next page"}, '.MuiDataGrid-root')
```

> Pagination may place the renamed row on a later page. The key check is that the grid row shows the new Code and keeps the previous Name.

* Reload the page to verify the new code persists

```js
I.refreshPage()
```

> After reload, locate the same business unit again; it should still show Code “ZQ” and the original Name, confirming persistence.


