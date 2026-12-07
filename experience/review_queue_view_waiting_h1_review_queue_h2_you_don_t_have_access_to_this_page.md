---
url: /review-queue?view=waiting
title: Review queue - Intake Portal
related:
  - /review-queue?view=assigned
---
## FLOW: switch the active local user to a reviewer identity and return to the review queue

* Open the account switcher popover from the header
```js
I.click({role: 'button', text: 'Your account'})
```
> The "Your account" menu opens under a "Local user" heading, listing Local Requester (checked), Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, and Local Observer, plus a Sign out button.

* Select the "Local Reviewer" identity using an exact text match so Reviewer 2/3 are not picked
```js
I.click("//li[@role='menuitemradio'][.//span[normalize-space()='Local Reviewer']]")
```
> Clicking the identity reloads the app; the nav links (Home, My requests, Review queue, AI Council) and the queue tabs "Waiting in my areas" (selected) and "Assigned to me" appear, confirming the reviewer now sees the queue instead of the access-denied card.

* Dismiss the account popover to return to the review queue view
```js
I.pressKey("Escape")
```
> The popover closes and the review queue with its view tabs remains visible, so you can start working the queue as the newly selected reviewer.

## FLOW: assign a waiting review request to yourself and verify it moves to the assigned to me view

* Open the account popover so you can switch to a reviewer identity
```js
I.click({"role":"button","text":"Your account"})
```
> Popover lists identity options: Local Requester (checked), Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer, plus a Sign out button

* Switch to the Local Reviewer identity (use `.at(1)` — index 0 is the currently-checked Local Requester item)
```js
I.click({"role":"menuitemradio","text":"Local Reviewer"}).at(1)
```
> Review queue loads with the 'Waiting in my areas' tab selected and the grid of waiting requests

* Click 'Assign to me' on the target request row
```js
I.click('Assign to me', 'div.MuiDataGrid-row:has-text("TSA-1226-00080")')
```
> A confirmation message 'Assigned to you' is displayed after the click

* Switch to the Assigned to me tab to confirm the request now appears there
```js
I.click({"role":"tab","text":"Assigned to me"})
```
> The grid lists the same Request ID with the Assignee column showing the current reviewer

* Switch back to the Waiting in my areas tab to confirm the request is gone
```js
I.click({"role":"tab","text":"Waiting in my areas"})
```
> The grid no longer contains a row for the assigned Request ID


