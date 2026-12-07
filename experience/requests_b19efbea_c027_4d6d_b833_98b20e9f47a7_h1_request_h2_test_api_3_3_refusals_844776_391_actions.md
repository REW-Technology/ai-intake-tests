---
url: '~/requests/[a-f0-9-]+~'
title: Request - Intake Portal
related:
  - /requests/b19efbea-c027-4d6d-b833-98b20e9f47a7?tab=reviews
  - /requests/b19efbea-c027-4d6d-b833-98b20e9f47a7?tab=informationRequests
mergedFrom:
  - /requests/b19efbea-c027-4d6d-b833-98b20e9f47a7
---
## FLOW: request information from a review step and verify it appears as an open information request

* Open the Reviews tab to capture the baseline state of the review step before requesting information
```js
I.click({"role":"tab","text":"Reviews"}, '[role="tablist"]')
```
> Baseline cards show the area status (e.g. Security Architecture UNDER REVIEW, assignee Local Reviewer) with the remaining areas RECEIVED / not assigned.

* Open the Request information dialog for the target review area card
```js
I.click('//div[@role="tabpanel"]//*[normalize-space()="Security Architecture"]/following::button[normalize-space()="Request Information"][1]')
```
> Dialog contains a Recorded for area combobox (preselected as the area), a "Question for the requester" textbox, plus Cancel and "Send question" buttons.

* Type the question for the requester into the dialog textbox
```js
I.fillField({"role":"textbox","text":"Question for the requester"}, 'Please confirm the Security Architecture sign-off criteria and the data-handling controls expected for this initiative. LonelyMultipleTurquoise206', 'div[role="dialog"]')
```

* Submit the information request question for the area
```js
I.click({"role":"button","text":"Send question"}, 'div[role="dialog"]')
```
> Sending moves the step out of the reviewer-decision state into an awaiting-requester-answer state.

* Open the Information requests tab to confirm the submitted question is listed as open
```js
I.click({"role":"tab","text":"Information requests"}, '[role="tablist"]')
```
> The listed request contains the exact question text and shows an open / awaiting-reply status (e.g. Additional Info Needed) with no answer yet.

## FLOW: verify a review decision with an empty comment is refused and the area status stays unchanged

* Open the Recommend decision dialog for the Security Architecture area from the Actions panel

```js
I.click('//aside//h3[normalize-space()="Security Architecture"]/following::button[normalize-space()="Recommend"][1]')
```

> Dialog shows a Recorded for area combobox (Security Architecture), a Comment textbox and Cancel/Recommend buttons

* Confirm the decision dialog is present before submitting

```js
I.seeElement('div[role="dialog"]');
```

> The Recommend dialog must be open before attempting the submit

* Submit the Recommend decision with an empty comment to check the required-comment refusal

```js
I.click({"role":"button","text":"Recommend"}, 'div[role="dialog"]')
```

> Comment textbox is marked invalid ("This is required" helper text); no Saved snackbar appears and the dialog stays open

* Close the dialog without saving so the Reviews tab can be inspected for the Security Architecture status

```js
I.click({"role":"button","text":"Cancel"}, 'div[role="dialog"]')
```

> Cancel returns to the request view with the Recommend buttons visible again

* Open the Reviews tab to confirm the Security Architecture area is still awaiting a decision

```js
I.click({"role":"tab","text":"Reviews"}, '[role="tablist"]')
```

> Security Architecture card still shows Under Review / awaiting a decision, not Recommended

---


