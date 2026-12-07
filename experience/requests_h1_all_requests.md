---
url: /requests
title: All requests - Intake Portal
related:
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a
  - /search?q=TSA-1226-0000
  - /search?q=00004
  - /
  - /requests?attention=REJECTED_RECENTLY
  - /requests/b19efbea-c027-4d6d-b833-98b20e9f47a7
  - /requests?attention=MANUAL_ASSIGNMENT
  - /search?q=%3Cscript%3Ealert(%22x%22)%3C%2Fscript%3E%20%F0%9F%9A%80
  - >-
    /search?q=%3Cscript%3Ealert(%22XSS%22)%3C%2Fscript%3E%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E%3Csvg%2Fonload%3Dalert(2)%3EAAAAAAAAAAAAAAAAAAAAAA
  - >-
    /search?q=%F0%9F%98%80%F0%9F%94%A5%F0%9F%92%A5%F0%9F%9A%80%F0%9F%A7%AA%3Cscript%3Ealert(%22FewDominantPink547%22)%3C%2Fscript%3E%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3EFewDominantPink547
---
## FLOW: switch local user role

* Open account menu
```js
I.click({role:'button', text:'Your account'})
```
> Local user switcher menu appears with role options and Sign out.

* Choose Local Observer
```js
I.click({role:'menuitemradio', text:'Local Observer'})
```
> Observer view exposes Home, My requests, All requests, Dashboards, search, notifications, and filters.

---

## FLOW: filter register by status, priority, and business unit

* Open Status multi-select
```js
I.click({role:'combobox', text:'Status'})
```
> Status listbox shows Submitted, Under Review, Approved, Rejected, Withdrawn.

* Select multiple statuses
```js
I.click({role:'option', text:'Under Review'})
I.click({role:'option', text:'Approved'})
```
> Listbox stays open for multi-select.

* Close Status listbox
```js
I.pressKey('Escape')
```
> Combobox reads Under Review, Approved.

* Open Priority and select High
```js
I.click({role:'combobox', text:'Priority'})
I.click({role:'option', text:'High'})
```
> Priority listbox shows High, Medium, Low.

* Open Business unit and select unit
```js
I.click({role:'combobox', text:'Business unit'})
I.click({role:'option', text:'QA AHK risk (AHK)'})
```
> Business unit opens as MUI Select list; grid narrows and footer resets to page one.

* Commit filters
```js
I.pressKey('Tab')
```
> Filters remain applied; grid shows matching rows.

---

## FLOW: filter requests by date range

* Focus Submitted from and type start date
```js
I.click('.MuiFormControl-root:has-text("Submitted from") span[aria-label="Month"]')
I.type('12'); I.type('01'); I.type('2026')
```
> Trigger label updates; Clear filters appears.

* Focus Submitted to and type end date
```js
I.click('.MuiFormControl-root:has-text("Submitted to") span[aria-label="Month"]')
I.type('12'); I.type('31'); I.type('2026')
```
> Trigger label updates.

* Commit range with Tab
```js
I.pressKey('Tab')
```
> Range commits and footer total reflects narrowed set.

---

## FLOW: change the show scope

* Open Show selector and pick scope
```js
I.click({role:'combobox', text:'Show'})
I.click({role:'option', text:'Rejected in the last 30 days'})
```
> Combobox updates; footer resets to page one.

---

## FLOW: filter by assigned reviewer

* Switch to Local Admin role
```js
I.click({role:'button', text:'Your account'})
I.click({role:'menuitemradio', text:'Local Admin'})
```
> Assigned reviewer filter appears.

* Open reviewer autocomplete and type query
```js
I.click({role:'button', text:'Open'}, '.MuiAutocomplete-root:has-text("Assigned reviewer")')
I.type('Local')
```
> Assignee listbox appears.

* Select reviewer
```js
I.click({role:'option', text:'Local Reviewer (local-reviewer@example.com)'})
```
> Filter displays reviewer; footer total drops.

---

## FLOW: search for a request and open its detail

* Focus global search and type request ID
```js
I.click({role:'searchbox', text:'Search requests'})
I.type('TSA-1226-00004')
```

* Submit search
```js
I.pressKey('Enter')
```
> Results grid lists one row.

* Open detail
```js
I.click('TSA-1226-00004', '.MuiDataGrid-root')
```

---

## FLOW: paginate the register

* Advance to next page
```js
I.click({role:'button', text:'Go to next page'}, '.MuiTablePagination-root')
```
> Footer advances; previous enabled.

* Return to first page
```js
I.click({role:'button', text:'Go to previous page'}, '.MuiTablePagination-root')
```
> Footer returns to first page; previous disabled.

---

## FLOW: export the register

* Click Export in page header
```js
I.click({role:'button', text:'Export'}, '.MuiAppBar-root')
```
> Download starts; register remains intact.

---

## ACTION: clear all filters

```js
I.click({role:'button', text:'Clear filters'})
```
