---
url: /admin/access?tab=users
title: Access - Intake Portal
related:
  - /admin/access?tab=escalation
---
## FLOW: clear the Users filter and search for a non-matching term to show the empty state

* Focus the Users filter, select any existing text, and clear it.
```js
I.click({"role":"textbox","text":"Search by name or email"});
I.pressKey(['CommandOrControl', 'a']);
I.pressKey('Backspace');
```
> The Users filter is a textbox labeled "Search by name or email".

* Enter a search term that matches no user.
```js
I.fillField({"role":"textbox","text":"Search by name or email"}, 'zzz-no-such-user-xyz');
```
> In the Users panel, the users grid is replaced by an empty-results message "No users match" and no user rows are displayed.

---

## FLOW: search the users directory by email after clearing the existing filter

* Focus the in-tab Users filter and clear its current value.
```js
I.click({"role":"textbox","text":"Search by name or email"});
I.pressKey(['CommandOrControl', 'a']);
I.pressKey('Backspace');
```
> The filter is the textbox labeled "Search by name or email" on the Users tab.

* Type the email address to narrow the directory.
```js
I.fillField({"role":"textbox","text":"Search by name or email"}, 'local-reviewer-2@example.com');
```
> The Users grid then lists exactly one row, "Local Reviewer 2" with that email, and the footer shows "1–1 of 1"; non-matching users are not listed.

---

## FLOW: filter the users directory by full or partial name

* Type a distinctive user name into the in-tab Users filter.
```js
I.fillField({"role":"textbox","text":"Search by name or email"}, 'Local Reviewer 2')
```
> The Users grid narrows to the matching row only, with footer showing 1–1 of 1.

* Clear the filter and enter a partial search to confirm non-matching users are removed.
```js
I.pressKey(['CommandOrControl', 'a']);
I.pressKey('Backspace');
I.type('E2E')
```
> The grid updates to show only matching users, such as E2E Observer and E2E Requester, with footer showing 1–2 of 2.

## FLOW: inspect escalation fallback notices on the escalation users tab

* Open the Escalation users tab.

```js
I.click({"role":"tab","text":"Escalation users"}, 'main')
```

> The grid loads and rows for areas without an escalation user show fallback text such as “None: Administrators are told” instead of a named user.

---

## FLOW: remove an area escalation user with a reason

* Open the Escalation users tab.
```js
I.click({"role":"tab","text":"Escalation users"}, 'main')
```
> The grid lists areas; areas with a dedicated escalation user show Change and Remove actions.

* Click Remove in the row for the area whose escalation user you want to clear.
```js
I.click({"role":"button","text":"Remove"}, '.MuiDataGrid-virtualScrollerRenderZone div[role="row"]:has-text("CDO/AI")')
```
> A Remove escalation user dialog appears with a required Reason field and Cancel/Remove buttons.

* Fill the required Reason field.
```js
I.fillField({"role":"textbox","text":"Reason"}, 'Pilot cleanup: escalation no longer needed for CDO/AI GlamorousHomelyCyan18', 'div[role="dialog"]')
```

* Confirm removal in the dialog.
```js
I.click({"role":"button","text":"Remove"}, 'div[role="dialog"]')
```
> The row’s Escalation user cell changes to “None: Administrators are told” and only a Set button remains.

* Reload the page to confirm the removal persisted.
```js
I.refreshPage()
```
> After reload, the area still shows no dedicated escalation user, confirming the removal was saved.

## FLOW: set an area's escalation user with a reason and verify it persists

* Open the Escalation users tab.
```js
I.click({"role":"tab","text":"Escalation users"}, 'main')
```
> The grid lists every area with a default of "None: Administrators are told".

* Click Set in the target area's row to open the escalation dialog.
```js
I.click({"role":"button","text":"Set"}, '.MuiDataGrid-virtualScrollerRenderZone div[role="row"]:has-text("AI Council")')
```
> Rows are matched by area name; the Set button only appears in that row.

* Open the Person combobox, type a search, and pick the user from the autocomplete.
```js
I.click({"role":"combobox","text":"Person"}, 'div[role="dialog"]')
I.type('Local Reviewer')
I.click('li[role="option"]:has-text("Local Reviewer (local-reviewer@example.com)")')
```
> Options render as "Name (email)" in a listbox, so match on the full label.

* Fill the required Reason and save the assignment.
```js
I.fillField({"role":"textbox","text":"Reason"}, 'Pilot escalation test ProminentApplicableTeal151 for AI Council')
I.click({"role":"button","text":"Save"}, 'div[role="dialog"]')
```
> The row then shows the user name plus email and gains Change/Remove actions.

* Reload the page and confirm the row still shows the saved escalation user.
```js
I.refreshPage()
```
> After reloading, the area's row retains the chosen user, confirming the assignment persisted.


