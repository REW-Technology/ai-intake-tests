---
url: /admin/business-units
title: Business units and calendar - Intake Portal
related:
  - /admin/business-units?tab=calendar
---
## FLOW: add a non-working day in the Calendar tab and confirm it persists after reload

* Switch to the Calendar tab to reach the working-day settings

```js
I.click({"role":"tab","text":"Calendar"})
```

> The URL becomes `?tab=calendar` and the calendar panel replaces the business units grid, showing a Year selector and an "Add non-working day" button inside `#units-panel-calendar`.

* Open the add-non-working-day dialog from the calendar panel

```js
I.click({"role":"button","text":"Add non-working day"}, "#units-panel-calendar")
```

> A modal dialog opens with the date split into Month / Day / Year spinbuttons, a "Choose date" picker button, a free-text Name textbox, and Cancel / Save buttons; the dialog overlays the global navigation while open.

* Fill the date spinbuttons with a future date and give the day a name

```js
I.fillField({ "role": "spinbutton", "text": "Month" }, '12', '.MuiDialog-root')
I.fillField({ "role": "spinbutton", "text": "Day" }, '31', '.MuiDialog-root')
I.fillField({ "role": "spinbutton", "text": "Year" }, '2026', '.MuiDialog-root')
I.fillField({ "role": "textbox", "text": "Name" }, 'LeadingSuperiorCyan472 Closure Day', '.MuiDialog-root')
```

> Always pick a future date — a past date is rejected server-side with `POST /api/admin/calendar/non-working-days → 422 (Unprocessable Entity)`. The "Choose date" button reflects the picked value (e.g. "selected date is Mar 17, 2026"), so it can be asserted on.

* Save the non-working day

```js
I.click({"role":"button","text":"Save"}, ".MuiDialog-root")
```

> The dialog closes, a "Non-working day added" toast appears, and the calendar grid shows the new row (e.g. "Dec 31, 2026").

* Reload the page to confirm the non-working day was persisted

```js
I.refreshPage()
```

> After reload the Calendar tab is still selected and the grid still lists the same date and name as a non-working day, confirming the setting survived the round-trip.

## FLOW: export the business units list from the Business units tab

* Click the page-level Export button in the top app bar for the Business units tab

```js
I.click({"role":"button","text":"Export"}, ".MuiAppBar-root")
```

> Scope the click to `.MuiAppBar-root` so it targets the page-level Export control; this triggers the business-units export request and starts a file download while the grid remains displayed with no error message.

## FLOW: deactivate a business unit and confirm its Inactive status persists after reload

* Open the edit form for the target business unit by clicking Edit on its grid row

```js
I.click({ role: 'button', text: 'Edit' }, '.MuiDataGrid-row:has-text("PST")')
```

> The edit dialog opens with the Code, Name and Mission fields prefilled, and the Active switch checked; target the row by its Code so you edit the intended unit

* Toggle the Active switch off inside the dialog

```js
I.click({ role: 'switch', text: 'Active' }, '.MuiDialog-root')
```

> Scope the switch to '.MuiDialog-root' so the click hits the dialog's Active control, not anything in the grid

* Save the deactivated business unit

```js
I.click({ role: 'button', text: 'Save' }, '.MuiDialog-root')
```

> The dialog closes, a "Saved" toast appears, and the grid row's Status changes to "Inactive"

* Reload the page to confirm the status was persisted

```js
I.refreshPage();
```

> After reload the same row still shows Status "Inactive", and other business unit rows keep their prior statuses (e.g. TSA, TSB, TSC remain "Active")

## FLOW: edit a business unit's name and confirm the grid row updates

* Open the edit form for the target business unit by clicking Edit on its grid row

```js
I.click({ role: 'button', text: 'Edit' }, '.MuiDataGrid-row:has-text("PleasedSensibleTeal79")')
```

> A dialog appears with editable Code, Name and Mission textboxes, an "Active" switch, and Save/Cancel buttons; scope selectors to '.MuiDialog-root' and target the row by its current name so the right unit is edited

* Replace the Name field value with the new name (select-all first to overwrite the existing text)

```js
I.click({"role":"textbox","text":"Name"}, '.MuiDialog-root');
I.pressKey(['Control','a']);
I.fillField({"role":"textbox","text":"Name"}, 'RenamedSensibleTeal79 LengthyRichBlack319 Unit', '.MuiDialog-root');
```

> Leave the Code field untouched — it must keep its original value after saving

* Save the edited business unit

```js
I.click({ role: 'button', text: 'Save' }, '.MuiDialog-root')
```

> The dialog closes, a "Saved" toast confirms the PUT to /api/admin/business-units/{id} returns 200, and the grid row for the same Code now shows the new Name while the old name is gone and the Code is unchanged


