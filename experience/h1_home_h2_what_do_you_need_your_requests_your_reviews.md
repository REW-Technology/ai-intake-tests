---
url: /
title: Home - Intake Portal
related:
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276
  - /requests/24382422-b222-4136-84ff-9a1494af8516
  - /drafts/new?type=data-access
  - /drafts/3c401b02-d16c-4dbc-b815-2083d63d3aed?section=title
  - /drafts/new?type=technology-procurement
  - /drafts/0fd16671-2efe-46bb-aef3-3bd558bf4834?section=title
  - /my-requests
  - /drafts/new?type=ai-initiative
  - /search?q=untitled
  - /drafts/88859ce9-a923-4c28-b3f1-eb8317c2b202
  - /requests?attention=MANUAL_ASSIGNMENT
  - /drafts/new?type=system-integration
  - /drafts/cdb2192f-a9cb-4428-8b7b-eda034bf783d?section=title
  - /drafts/60a15f3c-ce37-485b-9000-85eac95ca61e?section=title
  - /drafts/d565eb53-31c3-42b4-b5b7-f44fa831f297?section=title
  - /drafts/709969ca-ba12-4fad-9cba-4e48fbfca1ba?section=title
---
## FLOW: create and save a draft request from a Home request type card

* Open the request type card
```js
I.click({ role: 'link', text: 'System Integration' })
```
> Save draft becomes enabled after Request name is entered.

* Fill the Request name textbox
```js
I.fillField({ role: 'textbox', text: 'Request name' }, 'Pilot Draft 7412 UnpleasantCriminalLavender475')
```
> Use the ARIA textbox locator; the Request name tab moves from Incomplete to Complete.

* Save the draft
```js
I.click({ role: 'button', text: 'Save draft' })
```

* Return Home and open the complete My requests list
```js
I.click({ role: 'link', text: 'Home' })
I.click({ role: 'link', text: 'View all' }, 'section[aria-labelledby]:has-text("Your requests")')
```
> `/my-requests` lists the saved draft with "No ID yet" and a Draft designation.

---

## FLOW: switch to Local Admin and open a Needs attention filtered list

* Open the account popover
```js
I.click({ role: 'button', text: 'Your account' })
```
> Popover lists acting-user options and Sign out.

* Select Local Admin
```js
I.click({ role: 'menuitemradio', text: 'Local Admin' })
```
> Admin navigation links and Needs attention tiles render.

* Open the attention tile's pre-filtered list
```js
I.click('a[href*="attention=MANUAL_ASSIGNMENT"]')
```
> The tile href carries the attention query param; destination `/requests?attention=MANUAL_ASSIGNMENT` pre-sets the Show filter.

---

## FLOW: open an untitled AI Initiative draft from Your requests as Local Admin

* Switch to Local Admin
```js
I.click({ role: 'button', text: 'Your account' })
I.click({ role: 'menuitemradio', text: 'Local Admin' })
```
> Home Your requests lists multiple Untitled draft rows for Local Admin.

* Open the first Untitled draft inside Your requests
```js
I.click('//section[.//h2[contains(.,"Your requests")]]//a[normalize-space()="Untitled draft"]').at(1)
```
> Lands on `/drafts/<uuid>` with AI Initiative heading, Request name textbox, sections stepper, and Next button.

---

## ACTION: switch acting user to Local Requester and return Home

```js
I.click({ role: 'button', text: 'Your account' })
I.click({ role: 'menuitemradio', text: 'Local Requester' })
I.pressKey('Escape')
```
