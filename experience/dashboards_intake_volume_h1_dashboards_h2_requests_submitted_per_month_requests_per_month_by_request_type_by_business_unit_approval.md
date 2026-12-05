---
url: /dashboards/intake-volume
title: Dashboards - Intake Portal
---
## FLOW: set a date range by editing segmented month and day fields

* Focus the From date month spinbutton to activate the range picker's start segment

```js
I.click({ role: 'spinbutton', text: 'Month' }).at(1)
```

> The From/To date fields use segmented spinbuttons; the first Month spinbutton is the From month.

* Focus the To date month segment

```js
I.click({ role: 'spinbutton', text: 'Month' }).at(2)
```

* Type the target month into the To month segment

```js
I.type('11')
```

> A 'Clear filters' button appeared and the date-picker trigger updated to reflect the selected date, confirming the segment accepted the value.

* Focus the To date day segment

```js
I.click({ role: 'spinbutton', text: 'Day' }).at(2)
```

* Type the target day into the To day segment

```js
I.type('30')
```

> The date-picker trigger updated to 'Choose date, selected date is Nov 30, 2026', confirming the day segment is synchronized with the picker.

* Commit the edited To date field by pressing Tab

```js
I.pressKey("Tab")
```

## ACTION: retrieve the captured export request payload from the page context

Solution: Write the captured payload into the DOM, such as by appending a <pre id="cap-dump"> element containing JSON.stringify(window.__cap), then read it from the page HTML. Avoid relying on executeScript return values because they are not surfaced.

```javascript
I.executeScript(() => { const el = document.createElement('pre'); el.id = 'cap-dump'; el.textContent = JSON.stringify(window.__cap || 'NO_CAP'); document.body.appendChild(el); return document.getElementById('cap-dump').textContent.length; });
```


## FLOW: combine the Request type and Business unit filters on the intake volume dashboard to isolate the intersection

* Open the Request type filter dropdown in the filters card

```js
I.click({"role":"combobox","text":"Request type"}, '.MuiCardContent-root')
```
> The listbox opens with "Any (selected)" plus the concrete types: AI Initiative, Data Access, System Integration, Technology Procurement.

* Select the Data Access option from the Request type listbox

```js
I.click({"role":"option","text":"Data Access"})
```

* Open the Business unit filter dropdown

```js
I.click({"role":"combobox","text":"Business unit"}, '.MuiCardContent-root')
```
> The listbox opens with "All business units (selected)" plus Test Unit Alpha (TSA), "Test Unit Beta, with a comma (TSB)", and Test Unit Charlie (TSC).

* Select Test Unit Alpha (TSA) from the Business unit listbox

```js
I.click({"role":"option","text":"Test Unit Alpha (TSA)"})
```
> With both filters applied, the By request type card lists only Data Access and the By business unit card lists only Test Unit Alpha (TSA); the Requests per month totals reconcile with the By request type total and the Approval rate card reflects only the filtered cohort. Reopening the dropdowns afterwards changes nothing — skip those redundant clicks.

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


