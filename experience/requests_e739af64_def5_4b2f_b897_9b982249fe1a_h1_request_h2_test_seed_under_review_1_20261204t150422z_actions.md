---
url: '~/requests/[a-f0-9-]+~'
title: Request - Intake Portal
related:
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a?tab=reviews
mergedFrom:
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a
---
## FLOW: recommend a review area with a required comment

* Click Recommend in the Actions aside to open the decision dialog
```js
I.click('button:text-is("Recommend")')
```
> Dialog shows a "Recorded for area" combobox (pre-set to the area, e.g. Security Architecture), a Comment textbox, Cancel, and a Recommend submit button. Scope later selectors to `div[role="dialog"]` because the page also has a Recommend button.

* Type the required comment into the dialog
```js
I.fillField({"role":"textbox","text":"Comment"}, 'Recommend — Security Architecture review completed (TragicProperTeal184).', 'div[role="dialog"]')
```
> Comment is mandatory; the decision cannot be submitted without it.

* Submit the Recommend decision from inside the dialog
```js
I.click({"role":"button","text":"Recommend"}, 'div[role="dialog"]')
```
> Dialog closes, a "Saved" snackbar appears, and the Actions panel changes to "Nothing to do here right now".

* Open the Reviews tab to confirm the decision was recorded
```js
I.click({"role":"tab","text":"Reviews"}, '[role="tablist"]')
```
> The area card should now show status "Recommended" (no longer pending) with the reviewer, date, and the comment text.


