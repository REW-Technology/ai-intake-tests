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
---
## FLOW: switch the acting user to Local Observer and inspect the observer Home page

* Open the account menu to access the acting-user switcher

```js
I.click({"role":"button","text":"Your account"})
```

> The "Your account" popover lists every acting-user option as a menuitemradio (Local Requester, Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer) plus a Sign out button; the currently acting user is the checked one.

* Select Local Observer as the acting user

```js
I.click({"role":"menuitemradio","text":"Local Observer"})
```

> Choosing the radio triggers a page reload into the observer perspective: nav shows Home, My requests, All requests, Dashboards, the header search input and notifications/account buttons appear, and the admin-only "Needs attention" section and Admin nav link are absent. Reopening the popover should show Local Observer marked checked.

* Close the account popover to inspect the Home page as the observer

```js
I.pressKey("Escape")
```

> Dismisses the popover so the Home content is unobstructed — the "What do you need?" request-type picker (AI Initiative, Data Access, System Integration, Technology Procurement cards) and the "Your requests" card with a View all link remain visible.

## FLOW: search for a request from the Home header search box and submit the query

* Focus the header search box on the Home page

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> The search box lives in the `.MuiToolbar-root` header bar; clicking it focuses the input so typing lands in the right field.

* Fill the header search input with the query prefix

```js
I.fillField('input[type="search"]', 'ARH-1226')
```

> Targeting the `input[type="search"]` selector directly works regardless of focus state; an uppercase prefix like `ARH-1226` still returns matching request IDs case-insensitively.

* Submit the search query to open the results view

```js
I.pressKey("Enter")
```

> Lands on `/search?q=ARH-1226` with the heading `Results for "ARH-1226"`, request rows whose Request ID begins with the prefix (e.g. ARH-1226-00145), and no error or "No requests match" empty state.

## FLOW: search for a request by title fragment from the Home header search box

* Click the header search box on the Home page to focus it

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> The search box lives in the `.MuiToolbar-root` toolbar; clicking it focuses the input so the subsequent `I.type` lands in the right field.

* Type the request title fragment into the focused search box

```js
I.type("relaunch-e2e-mobile 430516")
```

> Types into the currently focused element — the click-to-focus step is what makes this work.

* Submit the search query

```js
I.pressKey("Enter")
```

> Opens the results view whose heading begins with `Results for` and echoes the query text; the results table then lists a row whose request name link matches the fragment (e.g. `[test] relaunch-e2e-mobile 430516-690, ARH-1226-00134`) with no error or failure message shown.

---

Wait — this recipe duplicates the existing "FLOW: search for a request type from the Home header search box" in `<existing_experience_for_this_page>`, which uses the same three verbatim steps on the same page. Per the rules, an empty response is required.

(empty response)

## FLOW: save a System Integration draft from Home and confirm it appears in Your requests

* Open the System Integration request-type card from Home

```js
I.click('System Integration', '.MuiCard-root:has-text("What do you need?")')
```

> The request-type cards live in the "What do you need?" card container on Home.

* Focus the Request name field

```js
I.click({"role":"textbox","text":"Request name"})
```

* Type a unique request name into the focused field

```js
I.type('[test] system-integration pilot 483920 FairWidespreadMagenta660')
```

> Typing enables the "Save draft" button; the progress tab switches from "Request name Incomplete" to "Request name Complete".

* Save the draft

```js
I.click({"role":"button","text":"Save draft"})
```

* Return to Home to check the Your requests list

```js
I.click({"role":"link","text":"Home"})
```

> The newly saved request appears in "Your requests" with a Draft status, "No ID yet", type System Integration, and action "Finish and submit".

## FLOW: save a new Technology Procurement draft from the Home request-type card

* Start a new Technology Procurement draft from its Home card

```js
I.click('Technology Procurement', '.MuiCard-root:has-text("What do you need?")')
```

> Clicks the Technology Procurement card in the “What do you need?” section on Home, opening the draft editor.

* Focus the Request name field in the draft editor

```js
I.click({"role":"textbox","text":"Request name"})
```

> Focusing first ensures the next type call lands in the request name input.

* Type a unique request name into the focused field

```js
I.type('[test] tech-procurement pilot 483920 OtherAverageAmber192')
```

> The “Save draft” button becomes enabled after a name is entered; the “Request name Complete” tab indicates section completion.

* Save the draft from the draft editor header

```js
I.click({"role":"button","text":"Save draft"})
```

> Saves the draft and keeps you on the request form.

* Return to Home via the left-rail Home link

```js
I.click({"role":"link","text":"Home"})
```

> After returning to Home, the newly saved draft appears in the “Your requests” card as a row with Draft status and “No ID yet” instead of a request ID.

## FLOW: switch the acting local user to Local Admin from the account menu

* Open the account popover to switch the acting user

```js
I.click({"role":"button","text":"Your account"})
```

> The popover lists local role options as `menuitemradio` entries: Local Requester, Local Reviewer, Local Admin, Local Observer.

* Select Local Admin

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> The page reloads into the Admin view; navigation links such as Review queue, AI Council, All requests, Dashboards, and Admin appear.

---

## FLOW: search for a shared request-ID prefix using the header search box

* Click the header search box to focus it

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> The search box is scoped inside the toolbar; clicking focuses it so typed text becomes the query.

* Type the shared request-ID prefix

```js
I.type("DIB")
```

> A shared prefix returns every request whose Request ID starts with that prefix.

* Submit the search query to open the results view

```js
I.pressKey("Enter")
```

> Pressing Enter navigates to `/search?q=DIB`; heading reads `Results for "DIB"`; grid lists multiple rows with Request ID values beginning with the prefix.

---

## ACTION: open the requests awaiting your response from the Home needs-input banner

```js
I.click({"role":"link","text":"Respond"}, '.MuiCard-root:has-text("Your requests")')
```

> Scoping to the `.MuiCard-root` containing "Your requests" targets the banner's Respond link and opens `/my-requests`, where "Action needed" lists requests awaiting response.

---

## ACTION: open the full request list from the Your requests card on Home

```js
I.click({"role":"link","text":"View all"}, '.MuiCard-root:has-text("Your requests")')
```

> Scoping to the `.MuiCard-root` containing "Your requests" navigates to `/my-requests` with the "My requests" grid, filter tabs, and pagination.

---

## ACTION: expand the collapsed main menu rail to reveal navigation labels

```js
I.click({"role":"button","text":"Expand menu"}, 'nav[aria-label="Main menu"]')
```

> Scoping to `nav[aria-label="Main menu"]` widens the rail; Home and My requests labels become visible, and the button is replaced by Collapse menu with `aria-expanded=true`.

---

## ACTION: start a Technology Procurement draft from its type card

```js
I.click('Technology Procurement', '.MuiCard-root:has-text("What do you need?")')
```

> Scoped to the "What do you need?" card; opens a new draft editor with an empty Request name field, no DIB- request ID, and a "Not saved yet" draft state.
