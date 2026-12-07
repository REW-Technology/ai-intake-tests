---
url: /admin/audit-log
title: Audit log - Intake Portal
---
## FLOW: filter the audit log by a combined From and To date range

* Focus the From date picker's Month segment; it is the first of the two Month spinbuttons.
```js
I.click('(//span[@aria-label="Month"])[1]');
```
> The From picker is the first date picker in the filter card, so its Month, Day, and Year segments use index `[1]`.

* Type the month into the focused From Month segment.
```js
I.type('12');
```

* Complete the From date by filling its Day and Year segments.
```js
I.click('(//span[@aria-label="Day"])[1]');
I.type('06');
I.click('(//span[@aria-label="Year"])[1]');
I.type('2026');
```
> The From trigger shows `Choose date, selected date is Dec 6, 2026`, and a `Clear filters` button appears.

* Set the To date using the second date picker's Month, Day, and Year segments.
```js
I.click('(//span[@aria-label="Month"])[2]');
I.type('12');
I.click('(//span[@aria-label="Day"])[2]');
I.type('07');
I.click('(//span[@aria-label="Year"])[2]');
I.type('2026');
```
> The To trigger shows `Choose date, selected date is Dec 7, 2026`.

* Dismiss the date picker popover to reveal the filtered grid.
```js
I.pressKey("Escape")
```
> The footer showed `1–20 of 1,902`, and every visible row was Dec 7, 2026, inside the Dec 6–Dec 7 window.

---

## FLOW: clear multiple audit log filters and restore the full unfiltered grid

* Open the Action multi-select in the filter card.
```js
I.click({"role":"combobox","text":"Action"})
```
> The Action listbox opens with available audit action options.

* Select one Action option.
```js
I.click({"role":"option","text":"Scope Summary Report generated"})
```
> The option is selected but not committed until the listbox is dismissed.

* Commit the Action selection and close the listbox.
```js
I.pressKey("Escape")
```
> The Action filter now shows the selected chip and the grid is filtered by that action.

* Focus the Request ID input and type a Request ID to apply a text filter.
```js
I.click({"role":"textbox","text":"Request ID"})
I.type('TSA-1226-00005')
```
> The Request ID textbox accepts free-text values and applies the filter.

* Clear all applied filters.
```js
I.click({"role":"button","text":"Clear filters"})
```
> After clearing, the Action filter has no selected chips, Request ID is empty, both date pickers show empty placeholders, and the footer returns to the unfiltered range `1–20 of 6,521`.

---

## FLOW: delete a filter row from the Show filters panel to restore audit log entries

* Reveal the Entity column menu button so the filter panel can be opened.
```js
I.moveCursorTo({"role":"columnheader","text":"Entity"})
```
> The Entity column menu button becomes available on the column header.

* Open the Entity column menu.
```js
I.click({"role":"button","text":"Entity column menu"}, '.MuiDataGrid-columnHeaders')
```
> The menu shows Filter, Hide column, and Manage columns.

* Open the Show filters panel from the Entity column menu.
```js
I.click({"role":"menuitem","text":"Filter"}, 'div.MuiPopper-root.MuiDataGrid-menu')
```
> The panel exposes Column, Operator, Value, and Delete controls.

* Type an Entity value to apply a filter.
```js
I.type('User')
```
> The Entity column header shows an active filter indicator.

* Delete the filter row from the Show filters panel.
```js
I.click({"role":"button","text":"Delete"}, 'div.MuiDataGrid-panel')
```
> Removing the row clears the active filter and restores the grid data.

* Close the Show filters panel to leave the grid in its restored state.
```js
I.pressKey("Escape")
```
> The panel closes and the grid lists audit entries again, with no “No results found.” empty state.

---

## FLOW: filter the audit log by an actor using the Actor autocomplete

* Focus the Actor autocomplete input in the filter card.
```js
I.click({role: 'combobox', text: 'Actor'}, '.MuiCard-root')
```
> The Actor field is a combobox inside the filter card.

* Type part of the actor name to reveal matching options.
```js
I.type('Local')
```
> Typing “Local” opens the Actor listbox with matching actor options.

* Select the desired actor from the autocomplete list.
```js
I.click({role: 'option', text: 'Local Reviewer (local-reviewer@example.com)'}, '#_r_m_-listbox')
```
> Selecting the option commits the filter: the Actor field displays “Local Reviewer (local-reviewer@example.com)”, every visible row’s Actor column shows “Local Reviewer”, and the footer shows a filtered range (1–20 of 569) instead of the unfiltered total.

---

## FLOW: filter the audit log by two Action values using the multi-select filter

* Open the Action multi-select combobox in the filter card.
```js
I.click({"role":"combobox","text":"Action"})
```
> The Action listbox opens with all available action options (over 60 in total), including 'All requests exported', 'Answers edited', and 'Audit log exported'.

* Pick the first action value from the open list.
```js
I.click({"role":"option","text":"Scope Summary Report generated"})
```

* Pick a second, different action value while the list stays open.
```js
I.click({"role":"option","text":"Review assigned"})
```
> Both options are now checked but not yet committed; the popup remains open until dismissed.

* Commit both selections and close the popup.
```js
I.pressKey("Escape")
```
> After Escape the combobox shows both committed selections ('Scope Summary Report generated' and 'Review assigned'), and the grid filters down so every visible row's Action cell is one of the two values, with the footer total reflecting the filtered count.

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

---

## ACTION: advance the audit log grid to the next page

```js
I.click({"role":"button","text":"Go to next page"}, ".MuiTablePagination-root")
```
> The grid reloads to the next page: the footer range advances from `1–20 of 6,521` to `21–40 of 6,521`, the previous-page button becomes enabled, and the displayed rows change.
