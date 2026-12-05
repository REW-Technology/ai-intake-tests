---
url: /admin/audit-log
title: Audit log - Intake Portal
---
## FLOW: filter the audit log by request id and open an audit entry detail drawer

* Focus the Request ID filter textbox in the audit log filter bar.

```js
I.click({ role: 'textbox', text: 'Request ID' })
```

* Fill the Request ID filter with a request ID known to have audit entries, then blur to apply it.

```js
I.fillField({ role: 'textbox', text: 'Request ID' }, 'TSA-1226-00005')
I.pressKey('Tab')
```

> The grid filters to rows for TSA-1226-00005 and shows 9 matching rows. Replacing the value with `fillField` is more reliable than typing over an existing filter value.

* Click the Action column label for the audit entry to open its detail surface.

```js
I.click({ role: 'button', text: 'Review action recorded' }, 'div.MuiDataGrid-main')
```

> An "Audit entry" drawer opens on the same `/admin/audit-log` page. It shows the matching Action, Actor, Entity, Request ID and reason text as the originating row, plus a Close button to dismiss the drawer.

## FLOW: clear audit log filters and restore the full log

* Focus the Request ID filter textbox.

```js
I.click({"role":"textbox","text":"Request ID"})
```

* Fill the Request ID filter with a request ID known to have audit entries.

```js
I.fillField({role: 'textbox', text: 'Request ID'}, 'TSA-1226-00005')
```

> The grid filters to rows showing TSA-1226-00005 and the footer shrinks to "1–9 of 9" from the baseline "1–20 of 119". A "Clear filters" button appears.

* Click Clear filters to reset all filters and restore the full log.

```js
I.click({role: 'button', text: 'Clear filters'})
```

> The Request ID textbox is empty, Action and Actor show no selected values, the grid returns to page 1 with the full reverse-chronological log, and the footer reads "1–20 of 119" again.

## FLOW: filter audit log to an actor with no entries and verify the empty state

* Focus the Actor autocomplete filter.

```js
I.click({ role: 'combobox', text: 'Actor' })
```

* Type a partial actor name to open the suggestion list.

```js
I.type('Lo')
```

> Suggestions appear for Local Admin, Local Observer, Local Requester, Local Reviewer, and Local Reviewer 2. Free-text values are not committed by blur or Enter; you must pick an option.

* Select an actor option that has no audit entries.

```js
I.click({ role: 'option', text: 'Local Observer (local-observer@example.com)' })
```

> The Actor filter retains the selected value, the grid shows "No audit entries match these filters" with no data rows, and a "Clear filters" button appears. No pagination footer is rendered in this empty state.

---

## FLOW: filter audit log entries by a visible request id and verify the matching rows

* Focus the Request ID filter textbox in the audit log filter bar.

```js
I.click({ role: 'textbox', text: 'Request ID' })
```

* Type a visible Request ID from the grid into the focused filter and blur to apply it.

```js
I.type('TSA-1226-00005');
I.pressKey('Tab');
```

> Filtered rows show Request ID links for TSA-1226-00005, and the footer reads "1–9 of 9" versus 115 unfiltered entries.

---


