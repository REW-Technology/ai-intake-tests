---
url: /dashboards/intake-volume
title: Dashboards - Intake Portal
region: Your account
---
## FLOW: clear applied request type and business unit filters to restore the full dashboard scope

* Dismiss the account overlay so the filters card is actionable

```js
I.pressKey("Escape")
```
> Use Escape to close the "Your account" popover before interacting with dashboard filters.

* Open the Request type filter dropdown

```js
I.click({"role":"combobox","text":"Request type"}, '.MuiCardContent-root')
```
> The listbox opens with Any plus concrete types; selecting an option applies the filter.

* Select Data Access

```js
I.click({"role":"option","text":"Data Access"})
```

* Open the Business unit filter dropdown

```js
I.click({"role":"combobox","text":"Business unit"}, '.MuiCardContent-root')
```
> All business units is selected initially; the list contains many business-unit options.

* Select Test Unit Alpha (TSA)

```js
I.click({"role":"option","text":"Test Unit Alpha (TSA)"})
```

* Clear both applied filters to restore the dashboard scope

```js
I.click({"role":"button","text":"Clear filters"}, '.MuiCardContent-root')
```
> The Clear filters button only appears when at least one filter is applied; after clearing, the request-type and business-unit breakdowns and totals return to the baseline values.


