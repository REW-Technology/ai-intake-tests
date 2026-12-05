---
url: /requests
title: All requests - Intake Portal
related:
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a
  - /search?q=TSA-1226-0000
  - /search?q=00004
  - /
  - /requests?attention=REJECTED_RECENTLY
---
## FLOW: filter the All requests grid by a dropdown filter

* Open the Status dropdown and select Under Review, then close it.
```js
I.click({"role":"combobox","text":"Status"})
I.click('Under Review', '#menu-')
I.pressKey("Escape")
```
> Status listbox exposes Draft, Submitted, Under Review, Architecture Review, Information Requested, Approved, Rejected, Withdrawn; combobox shows the chosen value and footer count narrows.

* Open the Priority dropdown and select High, then close it.
```js
I.click({"role":"combobox","text":"Priority"})
I.click('High', '#menu-')
I.pressKey("Escape")
```
> Priority listbox exposes High, Medium, Low; combobox shows High.

* Open the Request type dropdown and select Data Access.
```js
I.click({"role":"combobox","text":"Request type"})
I.click('Data Access', '#menu-')
```
> Request type listbox exposes Any, AI Initiative, Data Access, System Integration, Technology Procurement; combobox shows Data Access.

* Clear the filters to restore the full request list.
```js
I.click({"role":"button","text":"Clear filters"})
```
> Grid shows all 5 rows, footer reads "1–5 of 5", and Request type combobox has no selected value.

---

## FLOW: filter the All requests grid by submitted date range

* Focus the Submitted from month segment.
```js
I.click('.MuiFormControl-root:has-text("Submitted from") span[aria-label="Month"]')
```
> Typing goes segment by segment; picker trigger label updates to "Choose date, selected date is Dec 1, 2026"; Clear filters button appears.

* Type the Submitted from date as Dec 1 2026.
```js
I.type('12'); I.type('01'); I.type('2026')
```
> Field masks the value as 12/01/2026; filter query fires on blur.

* Focus Submitted to month and type Dec 31 2026.
```js
I.click('.MuiFormControl-root:has-text("Submitted to") span[aria-label="Month"]')
I.type('12'); I.type('31'); I.type('2026')
```
> Second trigger label reads "Choose date, selected date is Dec 31, 2026".

* Blur the date field to commit the range and trigger the filter.
```js
I.pressKey('Tab')
```
> Fields read Submitted from 12/01/2026 and Submitted to 12/31/2026; visible rows show Submitted dates inside the range; footer total reflects the narrowed set.

---

## FLOW: search for a request and open its detail

* Focus the top-bar Search requests box.
```js
I.click({"role":"searchbox","text":"Search requests"})
```
> The top-bar searchbox is the global search; the All requests grid has no free-text filter.

* Type the full Request ID.
```js
I.type('TSA-1226-00004')
```
> Use the complete Request ID.

* Submit the global search.
```js
I.pressKey("Enter")
```
> Search results grid (/search?q=) lists exactly one row with Request ID TSA-1226-00004; result count drops to 1.

* Open the request detail by clicking its Request ID link.
```js
I.click('TSA-1226-00004', '.MuiDataGrid-root')
```
> Request ID links are clickable within the MUI Data Grid root.

---
