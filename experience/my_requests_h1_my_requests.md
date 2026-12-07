---
url: /my-requests
title: My requests - Intake Portal
related:
  - /search?q=TSA-1226-00345
  - /search?q=TSA
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1
  - /requests/dd111b93-4fb8-4fe0-aac3-972bf694197f
  - /notifications
  - /drafts/80740982-976d-4363-82ae-b8843429d5f1
---
## FLOW: filter the worklist by request type and status

* Select the Technology Procurement tab.
```js
I.click({ role: 'tab', text: 'Technology Procurement' }, '.MuiCard-root')
```
> Technology Procurement tab becomes selected and the grid narrows.

* Open the Status multi-select filter.
```js
I.click({ role: 'combobox', text: 'Status' }, '.MuiCard-root')
```
> Status listbox opens with Draft, Submitted, Under Review, Approved, Rejected, and Withdrawn.

* Select Draft.
```js
I.click({ role: 'option', text: 'Draft' }, '.MuiMenu-list')
```

* Add Submitted as a second status.
```js
I.click({ role: 'option', text: 'Submitted' })
```

* Dismiss the listbox.
```js
I.pressKey("Escape")
```
> Applied statuses remain selected and the grid is scoped to matching requests.

---

## FLOW: filter own requests by submitted date range

* Set the Submitted from date.
```js
I.click('.MuiPickersTextField-root:has-text("Submitted from") [aria-label="Month"]');
I.type('12');
I.type('04');
I.type('2026');
```
> Submitted from date picker shows Dec 4, 2026.

* Set the Submitted to date.
```js
I.click('.MuiPickersTextField-root:has-text("Submitted to") [aria-label="Month"]');
I.type('12');
I.type('04');
I.type('2026');
```
> Submitted to date picker shows Dec 4, 2026 and the grid filters to requests submitted on that date.

---

## ACTION: select a request type tab

```js
I.click({ role: 'tab', text: 'AI Initiative' })
```
> AI Initiative tab becomes selected and the grid shows only that request type.

---

## ACTION: open a saved draft from the requests grid

```js
I.click({ role: 'link', text: 'drtfr' }, '.MuiDataGrid-root')
```
> Draft editor opens with the saved request content loaded.
