---
url: /dashboards/approval-aging
title: Dashboards - Intake Portal
related:
  - /admin
  - /admin/business-units
  - /dashboards/intake-volume
---
## FLOW: set from and to dates in approval aging pickers

* Open the From date picker
```js
I.click({"role":"button","text":"Choose date, selected date is Jan 1, 2026"})
```
> Dialog opens with a January 2026 month grid and previous/next controls.

* Select an in-month From day
```js
I.click('//div[@role="dialog"]//button[@role="gridcell" and normalize-space()="2" and not(contains(@class,"dayOutsideMonth"))]')
```
> From picker updates and the Clear filters button appears.

* Open the To date picker
```js
I.click({"role":"button","text":"Choose date, selected date is Dec 4, 2026"})
```
> Separate To-date dialog opens with its own month navigation.

* Navigate the To picker back to January 2026, scoped to the picker popper
```js
for (let i = 0; i < 11; i++) {
  I.click({"role":"button","text":"Previous month"}, 'div.MuiPopper-root.MuiPickerPopper-root');
}
```
> To calendar lands on January 2026; each click steps one month back.

* Select an in-month To day
```js
I.click('//div[@role="dialog"]//button[@role="gridcell" and normalize-space()="15" and not(contains(@class,"dayOutsideMonth"))]')
```
> To picker updates and aging charts re-render for the range.

---

## FLOW: clear approval aging filters

* Select a business unit to activate the filter
```js
I.click({"role":"combobox","text":"Business unit"})
I.click({"role":"option","text":"Test Unit Alpha (TSA)"})
```
> Listbox shows All business units plus configured units.

* Open the From date picker
```js
I.click({"role":"button","text":"Choose date, selected date is Jan 1, 2026"})
```
> January 2026 grid and month navigation appear.

* Select an in-month From day
```js
I.click('//div[@role="dialog"]//button[@role="gridcell" and normalize-space()="2" and not(contains(@class,"dayOutsideMonth"))]')
```
> From date updates and charts refetch.

* Clear all filters
```js
I.click({"role":"button","text":"Clear filters"})
```
> Business unit resets to All business units, From date resets, and charts refresh unfiltered.

---

## FLOW: filter approval aging dashboard by combobox option

* Open the Business unit combobox
```js
I.click({"role":"combobox","text":"Business unit"})
```
> Listbox shows All business units, Test Unit Alpha (TSA), Test Unit Beta (TSB), and Test Unit Charlie (TSC).

* Select a business unit option
```js
I.click({"role":"option","text":"Test Unit Alpha (TSA)"})
```
> Filter field shows the chosen unit and the four aging chart cards refresh.

* Open the Review area combobox
```js
I.click({"role":"combobox","text":"Review area"})
```
> Listbox shows All areas, AI Council, CDO/AI, CRaaS, Compliance, Data Owner, Data Protection, Enterprise Architecture, and Finance.

* Select a review area option
```js
I.click({"role":"option","text":"AI Council"})
```
> Review area field shows AI Council and all four aging chart cards refresh.

---

## ACTION: open a labeled filter combobox

```js
I.click({"role":"combobox","text":"Business unit"})
```
