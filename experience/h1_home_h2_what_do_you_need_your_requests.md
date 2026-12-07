---
url: /
title: Home - Intake Portal
related:
  - /drafts/d0c56b6d-0f04-44ef-ac18-87c1f9938944
  - /drafts/new?type=system-integration
  - /drafts/new?type=technology-procurement
  - /drafts/new?type=ai-initiative
  - /drafts/9e3520d8-08b3-4d8b-8271-854b5c61e1dd?section=title
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276
  - /search?q=DIB-1226
  - /drafts/new?type=data-access
  - /drafts/f41efc5a-087c-42f9-adef-7eaef9989f1b?section=title
  - /my-requests
  - /search?q=ZZNOTAREQUEST0000
  - /search?q=DIB
  - /search?q=%25%26%3F
  - /requests?attention=REJECTED_RECENTLY
  - /requests?attention=MANUAL_ASSIGNMENT
  - /drafts/ef3c9eab-e917-409d-92a0-a2227f9ef602?section=title
  - /drafts/a18ffcf1-5481-4694-8ccf-5cb767f603d5?section=title
  - /search?q=relaunch-e2e-mobile%20430516
  - /search?q=ARH-1226
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=title
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=problem-description
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=business-value
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=kpi-definition
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=feasibility
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=existing-reuse-check
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=risk-assessment
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=funding-information
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=new-ai-solution
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6/review
  - /requests/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6/submitted
  - /requests/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6
  - /drafts/ed4a3bbe-e70b-484e-bbc6-18fd85c1923d?section=title
  - /drafts/1768d1e3-243c-46bf-8ece-be0dc2e9320b?section=title
  - /drafts/1768d1e3-243c-46bf-8ece-be0dc2e9320b
  - /drafts/66dd1eea-98dc-4e4b-acd0-ce11d1f83798?section=title
  - /drafts/66dd1eea-98dc-4e4b-acd0-ce11d1f83798
  - /notifications
  - /drafts/7f3c439f-d70c-46e9-b575-030a3fe7a9fc?section=title
  - /review-queue?view=waiting
  - /review-queue?view=all
  - /drafts/5d2a6e30-c549-48c8-a6fc-0bb7626864e3?section=title
  - /drafts/5d2a6e30-c549-48c8-a6fc-0bb7626864e3
  - /drafts/cdb2144b-30f1-4e22-98b3-fcf703f3024e?section=title
  - /requests/5cedafc6-f196-4c57-b065-4208fb2a3d56
  - /drafts/1b2e7b84-4b82-4419-bc70-1ea073e30fcc?section=title
  - /drafts/9f591bd2-8de2-4da0-ab81-fffbc7c32864?section=title
  - /drafts/476250ca-c1d9-4dc8-95be-077bbfc578c7?section=title
---
## FLOW: create a named draft and verify it in Your requests

* Open the Data Access new draft form from Home
```js
I.click({ role: 'link', text: 'Data Access' }, '.MuiCard-root:has-text("What do you need?")')
```
> Launcher card is the "What do you need?" container on Home.

* Fill the Request name
```js
I.fillField({ role: 'textbox', text: 'Request name' }, 'Pilot Draft 5row GrimPotentialMagenta939')
```
> Save draft becomes enabled and a "Request name Complete" tab appears.

* Save the draft scoped to the request card
```js
I.click({ role: 'button', text: 'Save draft' }, '.MuiCard-root:has-text("Data Access")')
```
> Saves and navigates to `/drafts/<id>`.

* Return Home and inspect Your requests preview
```js
I.click({ role: 'link', text: 'Home' }, 'nav[aria-label="Main menu"]')
```
> New draft appears first with Draft status and no request ID; preview caps at five rows.

---

## FLOW: rename and delete a named Data Access draft

* Start a new Data Access draft from Home
```js
I.click({ role: 'link', text: 'Data Access' }, '.MuiCard-root:has-text("What do you need?")')
```
> Opens the Data Access request form.

* Fill and save the draft name
```js
I.fillField({ role: 'textbox', text: 'Request name' }, '[test] rename-src CedarQuiet7801 CompatibleExclusivePink100')
I.click({ role: 'button', text: 'Save draft' }, '.MuiCard-root:has-text("Save draft")')
```
> Save draft enables after name entry; URL becomes `/drafts/<uuid>`.

* Return Home and open the draft from Your requests
```js
I.click({ role: 'link', text: 'Home' })
I.click({ role: 'link', text: '[test] rename-src CedarQuiet7801 CompatibleExclusivePink100' }, 'section:has-text("Your requests")')
```
> Scope the request link to the Your requests section.

* Rename and save the draft
```js
I.fillField({ role: 'textbox', text: 'Request name' }, '[test] rename-dst CedarQuiet7801 CompatibleExclusivePink100')
I.click({ role: 'button', text: 'Save draft' }, '.MuiCard-root:has-text("Save draft")')
```
> Updated name persists on the draft.

* Delete the draft and confirm in the dialog
```js
I.click({ role: 'button', text: 'Delete draft' })
I.click({ role: 'button', text: 'Delete draft' }, '.MuiDialog-root')
```
> Confirm inside `.MuiDialog-root`; deletion removes the draft from Your requests.

---

## FLOW: switch the acting user to a local reviewer

* Open the account popover from the header
```js
I.click({ role: 'button', text: 'Your account' })
```
> Popover exposes Local user radios: Local Requester, Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer, and Sign out.

* Select Local Reviewer 3
```js
I.click({ role: 'menuitemradio', text: 'Local Reviewer 3' })
```
> Reloads Home with reviewer perspective; Your reviews shows Waiting in your areas / Assigned to you / Overdue.

* Dismiss the account popover
```js
I.pressKey('Escape')
```
> Closes the popover and keeps Local Reviewer 3 active.

---

## FLOW: search for a request and open its detail page

* Focus search, fill the query, and submit
```js
I.click({ role: 'searchbox', text: 'Search requests' }, '.MuiToolbar-root')
I.fillField('input[type="search"]', 'AHK-1226-00539')
I.pressKey('Enter')
```
> Exact ID opens its detail page.

---

## ACTION: open requests awaiting your response from the Home banner

```js
I.click({ role: 'link', text: 'Respond' }, '.MuiAlert-root')
```

---

## ACTION: open the full request list from the Your requests card

```js
I.click({ role: 'link', text: 'View all' }, '.MuiCard-root:has-text("Your requests")')
```

---

## ACTION: expand the collapsed main menu rail

```js
I.click({ role: 'button', text: 'Expand menu' }, 'nav[aria-label="Main menu"]')
```
