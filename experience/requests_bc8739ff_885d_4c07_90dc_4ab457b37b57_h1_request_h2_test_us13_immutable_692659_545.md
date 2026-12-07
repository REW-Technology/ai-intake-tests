---
url: '~/requests/[a-f0-9-]+~'
title: Request - Intake Portal
related:
  - /requests/bc8739ff-885d-4c07-90dc-4ab457b37b57?tab=reviews
mergedFrom:
  - /requests/bc8739ff-885d-4c07-90dc-4ab457b37b57
---
## FLOW: add an advisory review area to a request

* Switch to Local Admin from the account popover
```js
I.click('button[aria-label="Your account"]')
I.click({"role":"menuitemradio","text":"Local Admin"})
```
> Account popover shows role-switch options as menuitemradio controls; Admin navigation appears after selecting Local Admin.

* Open the Reviews tab and the Add reviewer dialog
```js
I.click({"role":"tab","text":"Reviews"}, '[role="tablist"]')
I.click({"role":"button","text":"Add reviewer"}, 'aside')
```
> Reviews tab lists existing area cards; Add reviewer opens a dialog with Review area, Stage, SLA, Blocking/advisory, Reason, Cancel and Save.

* Select Compliance as the review area
```js
I.click({"role":"combobox","text":"Review area"}, '[role="dialog"]')
I.click({"role":"option","text":"Compliance"}, '[role="dialog"]')
```
> Review area listbox shows selectable areas such as Compliance; already-reviewing areas are disabled.

* Set the area to Advisory and provide the required Reason
```js
I.click({"role":"radio","text":"Advisory"}, '[role="dialog"]')
I.fillField({"role":"textbox","text":"Reason"}, 'Adding Compliance advisory review area MysteriousExistingFuchsia994', '[role="dialog"]')
```
> Blocking/advisory radiogroup defaults to Blocking; Reason is required before saving.

* Save the Add reviewer dialog
```js
I.click({"role":"button","text":"Save"}, '[role="dialog"]')
```
> Dialog closes, a “Reviews added” snackbar appears, and the Reviews tab shows the new Compliance card with an Advisory flag and received/unstarted status.


