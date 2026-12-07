---
url: /admin
title: Admin - Intake Portal
related:
  - /admin/configuration
  - /admin/access
  - /admin/access?tab=users
  - /admin/access?tab=escalation
  - /admin/business-units
  - /admin/business-units?tab=calendar
  - /admin/audit-log
  - /admin/email-outbox
  - /my-requests
  - /requests
  - /search?q=00307
  - /
  - /search?q=caf%C3%A9%20%F0%9F%9A%80%20%40%23%24%25%26*%3C%3E%3F
---
## FLOW: create a role mapping and edit its review area with reason

* Open Access from Admin hub
```js
I.click({role:"link",text:"Access"})
```
> Access admin opens on Role mappings tab with mappings grid and pager.

* Open Add mapping dialog
```js
I.click({role:"button",text:"Add mapping"}, ".MuiCard-root")
```
> Dialog shows Source, Value, Role, Review area, Reason.

* Fill unique Value and Reason in dialog
```js
I.fillField({role:"textbox",text:"Value"}, 'aiintake:reviewer:pilot-test-RisingOverwhelmingAmber822', '[role="dialog"]')
I.fillField({role:"textbox",text:"Reason"}, 'Adding test mapping with Compliance review area', '[role="dialog"]')
```
> Scope to '[role="dialog"]' to avoid fields behind modal.

* Select Compliance review area
```js
I.click({role:"combobox",text:"Review area"}, '[role="dialog"]')
I.click({role:"option",text:"Compliance"})
```
> Listbox options include AI Council, Compliance, CDO/AI, Data Owner.

* Save new mapping
```js
I.click({role:"button",text:"Save"}, '[role="dialog"]')
```
> Dialog closes; mapping row appears and pager increments.

* Open row actions for the new mapping
```js
I.click({role:"button",text:"Actions for this mapping"}, '.MuiDataGrid-row:has-text("pilot-test-RisingOverwhelmingAmber822")')
I.click({role:"menuitem",text:"Edit"})
```
> Edit dialog opens with existing values.

* Change review area to AI Council and fill Reason
```js
I.click({role:"combobox",text:"Review area"}, 'div[role="dialog"]')
I.click({role:"option",text:"AI Council"})
I.fillField({role:"textbox",text:"Reason"}, 'Editing pilot mapping to change review area', 'div[role="dialog"]')
```
> Reason is required before saving edit.

* Save edited mapping
```js
I.click({role:"button",text:"Save"}, 'div[role="dialog"]')
```
> Dialog closes; row Review area updates and pager count remains unchanged.

---

## FLOW: switch roles and restore Local Admin

* Open account popover
```js
I.click({role:"button",text:"Your account"}, 'header.MuiAppBar-root')
```
> Role menu lists roles; current role checked.

* Switch to Local Requester
```js
I.click({role:"menuitemradio",text:"Local Requester"}, 'ul[role="menu"]')
```

* Reopen account popover
```js
I.click({role:"button",text:"Your account"}, 'header.MuiAppBar-root')
```
> Popover shows Local Requester checked.

* Switch back to Local Admin
```js
I.click({role:"menuitemradio",text:"Local Admin"}, 'ul[role="menu"]')
```
> Admin navigation links return; /admin shows Admin hub cards.

---

## FLOW: search for a request from Admin hub global search

* Open My requests, then All requests to find request ID
```js
I.click({role:"link",text:"My requests"})
I.click({role:"link",text:"All requests"})
```
> All requests grid exposes identifiers like TSA-1226-00307; partial 00307 works.

* Return to Admin hub
```js
I.click({role:"link",text:"Admin"})
```

* Type partial request ID and submit
```js
I.fillField({role:"searchbox",text:"Search requests"}, '00307')
I.pressKey("Enter")
```
> Lands on /search?q=00307 with heading Search results and Results for "00307"; results grid lists matching requests. Search input is empty on results view.

---

## ACTION: expand the main menu rail

```js
I.click({role:"button",text:"Expand menu"}, 'nav[aria-label="Main menu"]')
```
> Labels appear; toggle reads Collapse menu; Admin has aria-current=page.

---

## ACTION: open email outbox admin area

```js
I.click({role:"link",text:"Email outbox Emails sent, waiting, held or suppressed"})
```
> /admin/email-outbox shows Email outbox heading and queued emails grid.

---

## ACTION: open configuration admin area

```js
I.click({role:"link",text:"Configuration Releases, settings, SLA policies and review areas"})
```
> /admin/configuration renders Live release, Draft, and Past releases grid; settings/SLA/review areas require opening draft editor.
