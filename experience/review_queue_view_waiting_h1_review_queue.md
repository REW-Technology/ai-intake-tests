---
url: /review-queue?view=waiting
title: Review queue - Intake Portal
related:
  - /review-queue?view=assigned
  - /requests/3b442144-5d00-4ec9-b441-103f76d89664
  - /review-queue?view=all
  - /review-queue?view=all&overdue=true
  - /review-queue?view=assigned&overdue=true
  - /review-queue?view=waiting&overdue=true
---
## FLOW: apply overdue only filter and switch queue scope

* Enable Overdue only in Waiting in my areas
```js
I.click({ role: 'switch', text: 'Overdue only' })
```
> Overdue only is on; URL includes overdue=true.

* Switch to All in my areas while keeping Overdue only
```js
I.click({ role: 'tab', text: 'All in my areas' })
```
> All in my areas is selected; URL includes view=all&overdue=true.

---

## FLOW: apply and clear review area and request type filters

* Switch to All in my areas
```js
I.click({role: 'tab', text: 'All in my areas'}, '[role="tablist"]')
```
> Queue shows unfiltered baseline.

* Open Review area and select Security Architecture
```js
I.click({role: 'combobox', text: 'Review area'}, '.MuiCard-root')
I.click({role: 'option', text: 'Security Architecture'}, '[role="listbox"]')
I.pressKey("Escape")
```
> Review area filter shows Security Architecture.

* Open Request type and select AI Initiative
```js
I.click({role: 'combobox', text: 'Request type'}, '.MuiCard-root')
I.click({role: 'option', text: 'AI Initiative'}, '[role="listbox"]')
```
> Combined filters narrow the queue; both comboboxes keep values.

* Clear applied filters
```js
I.click({role: 'button', text: 'Clear filters'}, '.MuiCard-root')
```
> Filters clear and the full queue returns.

---

## FLOW: apply multiple statuses with the Status multi-select filter

* Switch to All in my areas
```js
I.click({role: 'tab', text: 'All in my areas'}, '[role="tablist"]')
```
> Queue shows All in my areas.

* Open Status and select Under Review then Received
```js
I.click({role: 'combobox', text: 'Status'}, '.MuiCard-root')
I.click({role: 'option', text: 'Under Review'}, '[role="listbox"]')
I.click({role: 'option', text: 'Received'}, '[role="listbox"]')
I.pressKey("Escape")
```
> Status combobox shows both values; queue shows only those statuses.

---

## FLOW: filter review queue to requests assigned to the current reviewer

* Switch to All in my areas
```js
I.click({role: 'tab', text: 'All in my areas'}, '[role="tablist"]')
```
> Queue shows All in my areas.

* Open Assignee and select Me
```js
I.click({role: 'combobox', text: 'Assignee'}, '.MuiCard-root')
I.click({role: 'option', text: 'Me'}, '[role="listbox"]')
```
> Assignee filter shows Me; queue rows are assigned to the current reviewer.

---

## FLOW: apply request type, Nobody assignee, and Overdue only

* Switch to All in my areas
```js
I.click({role: 'tab', text: 'All in my areas'}, '[role="tablist"]')
```
> Queue shows All in my areas.

* Set Request type to Data Access
```js
I.click({role: 'combobox', text: 'Request type'}, '.MuiCard-root')
I.click({role: 'option', text: 'AI Initiative'}, '[role="listbox"]')
I.click({role: 'option', text: 'Data Access'}, '[role="listbox"]')
```
> Request type is single-select; Data Access remains selected.

* Set Assignee to Nobody and enable Overdue only
```js
I.click({role: 'combobox', text: 'Assignee'}, '.MuiCard-root')
I.click({role: 'option', text: 'Nobody'}, '[role="listbox"]')
I.click({role: 'switch', text: 'Overdue only'})
```
> Assignee is Nobody; Overdue only is on.

---

## FLOW: paginate to the next batch of queue requests

* Switch to All in my areas
```js
I.click({"role":"tab","text":"All in my areas"})
```
> Queue range shows first batch.

* Go to the next page
```js
I.click({"role":"button","text":"Go to next page"})
```
> Queue range advances to the next batch.

---

## ACTION: select multiple priority options

```js
I.click({role: 'combobox', text: 'Priority'}, '.MuiCard-root')
I.click({role: 'option', text: 'High'}, '[role="listbox"]')
I.click({role: 'option', text: 'Medium'}, '[role="listbox"]')
I.click({role: 'option', text: 'Low'}, '[role="listbox"]')
I.pressKey("Escape")
```

---

## ACTION: open a review queue request detail page

```js
I.click({"role":"link","text":"[test] api-3.3-refusals 929207-862, TSA-1226-00212"})
```
