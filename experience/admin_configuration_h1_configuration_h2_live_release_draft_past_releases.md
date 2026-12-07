---
url: /admin/configuration
title: Configuration - Intake Portal
related:
  - /admin/configuration/draft
  - /admin/configuration/older-releases?tab=drafts
  - /admin/configuration/older-releases?tab=open
  - /admin/configuration/draft?tab=review-areas
  - /admin/configuration/draft?tab=scoring-models
---
## FLOW: update ai council scoring weights in a draft
* open the existing draft.
```js
I.click({ role: 'link', text: 'Open draft' }, 'main')
```
* open the scoring models tab.
```js
I.click({ role: 'tab', text: 'Scoring models' }, 'main')
```
* open the ai council framework editor.
```js
I.click({ role: 'button', text: 'Edit AI Council framework' }, 'main')
```
> dialog lists weight inputs for each criterion and model/category comboboxes.

* rebalance expected value weights.
```js
I.fillField({ role: 'textbox', text: 'Strategic alignment to the core business' }, '35', 'div[role="dialog"]')
I.fillField({ role: 'textbox', text: 'Scale and reuse' }, '25', 'div[role="dialog"]')
```
* save the framework weights.
```js
I.click({ role: 'button', text: 'Save' }, 'div[role="dialog"]')
```
> save returns 200 and a "Saved" snackbar appears.

* reopen the editor to confirm persistence.
```js
I.click({ role: 'link', text: 'Open draft' }, 'main')
I.click({ role: 'tab', text: 'Scoring models' }, 'main')
I.click({ role: 'button', text: 'Edit AI Council framework' }, 'main')
```
> reopened dialog shows saved weights with total 100.

---

## FLOW: rename a review area and clear its active flag in a draft
* open the existing draft.
```js
I.click({ role: 'link', text: 'Open draft' }, 'main')
```
* open the review areas tab.
```js
I.click({ role: 'tab', text: 'Review areas' }, 'main')
```
* open the editor for the target row.
```js
I.click({ role: 'button', text: 'Edit' }, 'div[role="row"]:has-text("AI Council")')
```
> edit dialog shows Name, Active switch, Cancel, and Save.

* enter the new review area name.
```js
I.fillField({ role: 'textbox', text: 'Name' }, 'AI Council AdorableLtdYellow963', 'div[role="dialog"]')
```
* turn off the active switch.
```js
I.click({ role: 'switch', text: 'Active' }, 'div[role="dialog"]')
```
* save the review area changes.
```js
I.click({ role: 'button', text: 'Save' }, 'div[role="dialog"]')
```
* reload the draft page to verify persistence.
```js
I.refreshPage()
```
> review areas table shows the new name and Active column "Inactive".

---

## FLOW: start a new draft, edit ai council threshold, and return to configuration overview
* start a new draft from the live release.
```js
I.click({ role: 'button', text: 'New draft' }, 'main')
```
> confirmation toast appears, e.g. “Draft release 11 started”; draft is copied from live release.

* open the inline editor for the ai council threshold row.
```js
I.click('Edit', 'div[role="row"]:has-text("AI Council threshold")')
```
> inline editor textbox Value is prefilled with 100000, with Save and Cancel buttons.

* set the ai council threshold value.
```js
I.fillField({ role: 'textbox', text: 'Value' }, '100001', 'div[role="dialog"]')
```
* save the changed value.
```js
I.click({ role: 'button', text: 'Save' }, 'div[role="dialog"]')
```
* reload the draft page to verify persistence.
```js
I.refreshPage()
```
> settings table shows the AI Council threshold row with edited value 100001.

* return to the configuration overview.
```js
I.click({ role: 'link', text: 'Configuration' }, 'main')
```
> overview shows an active draft card copied from the live release with an “Open draft” link.

---

## ACTION: sort past releases by release column
```js
I.click('Release', '[role="grid"]');
```

---

## ACTION: open older releases open requests view
```js
I.click({"role":"link","text":"740 open requests"}, 'main')
```
> link text includes the current open request count; view opens with Open requests tab and grid columns Request, Name, Release, Requester, Status.

---

## ACTION: open older releases drafts view
```js
I.click({"role":"link","text":"653 drafts"}, 'main')
```
> link text includes the current stranded draft count; view opens with Drafts tab and draft rows.

---

## ACTION: download live release configuration workbook
```js
I.click({"role":"button","text":"Download live release"})
```
> download starts via GET /api/admin/config/releases/live/content returning 200.
