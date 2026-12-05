---
url: /dashboards/request-inventory
title: Dashboards - Intake Portal
---
## FLOW: filter request inventory by an assigned reviewer with no assigned requests to show the empty state

* Click the autocomplete popup indicator to open the reviewer option list

```js
I.click('.MuiAutocomplete-popupIndicator')
```

> The popup indicator opens the Assigned reviewer listbox even when the input is empty.

* Type 'Local' while the popup is open to fetch and list available reviewers

```js
I.type('Local')
```

> Typing filters the autocomplete to real users and shows options such as Local Admin (local-admin@example.com).

* Type 'Local Admin' and press Enter to target that reviewer

```js
I.pressKey(['CommandOrControl', 'a']);
I.type('Local Admin');
I.pressKey('Enter');
```

> The listbox reopens after typing, with the Local Admin option available to select.

* Select the Local Admin option in the reviewer autocomplete to apply the filter

```js
I.click({"role":"option","text":"Local Admin (local-admin@example.com)"})
```

> Selecting the option applies the Assigned reviewer filter. The grid then shows no request rows, the footer reads 0–0 of 0, and all aggregate sections are empty/zero.

## FLOW: export the current request inventory view as CSV

* Click the Export button in the global top app bar

```js
I.click({"role":"button","text":"Export"})
```

> The Export button lives in the global app bar; clicking it initiates a CSV download for the current view, leaving the grid and filter state unchanged and showing no export error or alert.

## FLOW: filter request inventory by date range using the From/To date segment inputs

* Click the From date's Month segment to focus it for editing

```js
I.click('//div[@role="group"][.//span[@aria-label="Year"]]//span[@aria-label="Month"]').at(1)
```

> The From date is a segmented control (Month / Day / Year) inside a `role="group"` div; focusing a segment lets you overwrite just that part.

* Type 12 into the focused From Month segment to set month to December

```js
I.type('12')
```

> The date picker button updates to "Choose date, selected date is Dec 1, 2026" — confirming the From date is now 12/01/2026.

* Click the To date's Day segment (currently 04) to focus it for editing

```js
I.click('//div[@role="group"][.//span[@aria-label="Year"]]//span[@aria-label="Day"]').at(2)
```

> `.at(2)` targets the To field's Day segment (the second Day segment on the page), so only the day part is replaced.

* Type 03 to set the To day, narrowing the range to 12/01/2026–12/03/2026

```js
I.type('03')
```

> The picker button reads "Choose date, selected date is Dec 3, 2026"; the grid then shows its empty state ("No requests in this range", "0–0 of 0") with both paging arrows disabled, i.e. reset to page 1.

* Type 04 to widen the To day to 04 and confirm the filter compares Submitted dates

```js
I.type('04')
```

> The picker button reads "Choose date, selected date is Dec 4, 2026"; the grid lists 5 rows all Submitted "Dec 4, 2026" with footer "1–5 of 5" and "Go to previous page" disabled — proving the range filter keys off Submitted date and paging resets.

## FLOW: filter request inventory by request type and business unit

* Open the Request type filter dropdown

```js
I.click({"role":"combobox","text":"Request type"})
```

> The Request type listbox opens with options including Any, AI Initiative, Data Access, System Integration, and Technology Procurement.

* Select Data Access

```js
I.click({"role":"option","text":"Data Access"})
```

> Selecting applies the Request type filter; the By request type summary and results grid update to the filtered population.

* Open the Business unit filter dropdown

```js
I.click({"role":"combobox","text":"Business unit"})
```

> The Business unit listbox opens with options including All business units, Test Unit Alpha (TSA), Test Unit Beta, with a comma (TSB), and Test Unit Charlie (TSC).

* Select Test Unit Alpha (TSA)

```js
I.click({"role":"option","text":"Test Unit Alpha (TSA)"})
```

> The combined filters show Request type = Data Access and Business unit = Test Unit Alpha (TSA); every visible row shows Test Unit Alpha and the footer total matches the filtered count.

---

## FLOW: filter requests by Under Review status using the Status multi-select

* Open the Status filter dropdown

```js
I.click({"role":"combobox","text":"Status"})
```

> The Status listbox opens with options: Submitted, Under Review, Architecture Review, Information Requested, Approved, Rejected, Withdrawn

* Select the Under Review option

```js
I.click({"role":"option","text":"Under Review"})
```

> Selecting the option applies the filter — the grid then shows only Under Review requests with the footer counter and By status figure updating to match

* Close the Status popover, keeping the selection

```js
I.pressKey("Escape")
```

> The popover collapses and the page's nav, Export button, and Search requests box become visible again with the filtered results intact

---


