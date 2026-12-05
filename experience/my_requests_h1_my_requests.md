---
url: /my-requests
title: My requests - Intake Portal
related:
  - /search?q=TSA-1226-00345
  - /search?q=TSA
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1
---
## FLOW: filter own requests by a submitted date range with no matches

* Set the Submitted from date to a date before any own requests.

```js
I.click('.MuiPickersTextField-root:has-text("Submitted from") [aria-label="Month"]');
I.type('01');
I.type('01');
I.type('2020');
```

> The Submitted from date picker shows Jan 1, 2020, and a Clear filters button appears.

* Set the Submitted to date so the whole range contains no own requests.

```js
I.click('.MuiPickersTextField-root:has-text("Submitted to") [aria-label="Month"]');
I.type('12');
I.type('31');
I.type('2020');
```

> The Submitted to date picker shows Dec 31, 2020. After applying the 2020 range, the grid contains no request rows and displays the empty state message "No requests match these filters" with a Clear filters button.

## FLOW: filter own requests by submitted date

* Set the month segment of the Submitted from date filter to December.

```js
I.click('.MuiPickersTextField-root:has-text("Submitted from") [aria-label="Month"]');
I.type('12');
```

> Use the Submitted from date field’s Month segment to start entering the filter date.

* Continue typing the Day and Year segments for Submitted from.

```js
I.type('04');
I.type('2026');
```

> A Clear filters button appears, and the Submitted from date picker shows the selected date as Dec 4, 2026.

* Set the Submitted to date filter to Dec 4, 2026.

```js
I.click('.MuiPickersTextField-root:has-text("Submitted to") [aria-label="Month"]');
I.type('12');
I.type('04');
I.type('2026');
```

> The Submitted to date picker shows the selected date as Dec 4, 2026. The grid filters down to only requests submitted on that date, removing rows with an empty Submitted value.

---

## FLOW: filter own requests by business unit

* Open the Business unit filter dropdown.

```js
I.click({ role: 'button', text: 'Open' })
```

> The Business unit dropdown opens and lists options such as 'Test Unit Alpha (TSA)', 'Test Unit Beta, with a comma (TSB)', and 'Test Unit Charlie (TSC)'.

* Select the desired business unit from the dropdown.

```js
I.click({ role: 'option', text: 'Test Unit Alpha (TSA)' })
```

> The filter shows the selected unit as applied, a Clear button appears, and the My requests grid is filtered to that business unit.

---

## FLOW: filter own requests by request type using the AI Initiative tab

* Click the AI Initiative request type tab.

```js
I.click({ role: 'tab', text: 'AI Initiative' })
```

> The AI Initiative tab becomes selected, the All tab is no longer selected, and the grid shows only requests whose Request type is AI Initiative.

---

## FLOW: open a request detail from My requests and verify its summary against the clicked row

* Return to the My requests list.

```js
I.click({"role":"link","text":"My requests"})
```

> The My requests list may not contain submitted requests for the current local user; check the signed-in account.

* Open the account menu to switch local users.

```js
I.click({"role":"button","text":"Your account"})
```

> A user-switching menu appears with Local Requester, Local Reviewer, Local Admin, and other local users.

* Switch to Local Requester so the My requests list contains that user's submitted requests.

```js
I.click({"role":"menuitemradio","text":"Local Requester"})
```

> My requests then shows submitted request rows; choose an existing row rather than a non-existent expected ID.

* Open the chosen request row.

```js
I.click({"role":"link","text":"[test] Seed Under review — 20261204T150422Z, TSA-1226-00001"})
```

> The detail page should show the same Request ID, request type, and status as the clicked row; the displayed name may omit the ID suffix.

---


