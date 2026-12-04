---
url: /dashboards/intake-volume
title: Dashboards - Intake Portal
---
## FLOW: filter the intake volume dashboard by request type

* Open the Request type filter dropdown in the dashboard filters card

```js
I.click({"role":"combobox","text":"Request type"}, '.MuiCardContent-root')
```

> The combobox opens a Request type listbox with options AI Initiative, Data Access, System Integration, and Technology Procurement, defaulting to "Any".

* Select the AI Initiative option from the opened Request type listbox

```js
I.click({"role":"option","text":"AI Initiative"})
```

> After selection the combobox shows "AI Initiative", the By request type chart collapses to a single AI Initiative entry, and the per-month, business unit, and approval rate cards re-render for the filtered scope.


