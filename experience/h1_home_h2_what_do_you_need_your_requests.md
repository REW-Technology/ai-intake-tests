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
---
## FLOW: switch the acting local user to Local Admin from the account menu

* Open the account popover to switch the acting user

```js
I.click({"role":"button","text":"Your account"})
```

> The popover lists local role options as `menuitemradio` entries, including Local Requester, Local Reviewer, Local Admin, and Local Observer.

* Select Local Admin

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> The page reloads into the Admin view; navigation links such as Review queue, AI Council, All requests, Dashboards, and Admin appear.

* Close the popover to inspect the Home dashboard

```js
I.pressKey("Escape")
```

> The Home dashboard remains in the Local Admin view and displays the admin-specific "Needs attention" section and request type tiles.

## FLOW: search using a special-character query in the header search box

* Click the header search box to focus it

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> The search box is scoped inside the toolbar; clicking focuses it so typed text becomes the query.

* Type a query containing special characters

```js
I.type("%&?")
```

> Using special characters such as `%&?` checks that the search input and results page handle reserved URL characters safely.

* Submit the special-character search query

```js
I.pressKey("Enter")
```

> Pressing Enter navigates to `/search?q=%25%26%3F`; the heading displays `Results for "%&?"` and the grid shows a “No requests match” empty state without an error page or broken layout.

## FLOW: search for a shared request-ID prefix using the header search box

* Click the header search box to focus it

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> The search box lives inside the toolbar; clicking focuses it so the next typed text becomes the query.

* Type the shared request-ID prefix to search for

```js
I.type("DIB")
```

> Typing a shared prefix (e.g. `DIB`) rather than a full request ID lets the results grid return every request whose Request ID starts with that prefix.

* Submit the search query to open the results view

```js
I.pressKey("Enter")
```

> Pressing Enter navigates to `/search?q=DIB`; the heading reads `Results for "DIB"` and the grid lists multiple rows whose Request ID values begin with the prefix (e.g. DIB-1226-00346, DIB-1226-00270).

## FLOW: open the requests awaiting your response from the needs-input banner on Home

* Click the Respond link inside the needs-input warning banner above the Your requests list

```js
I.click({"role":"link","text":"Respond"}, '.MuiCard-root:has-text("Your requests")')
```

> Scoping to the `.MuiCard-root` containing the "Your requests" heading targets the banner's Respond link and avoids other Respond links on the dashboard. The click opens `/my-requests`, where the "Action needed" section lists the requests awaiting the signed-in user's response.

## FLOW: open the full request list from the Your requests card on Home

* Click the View all link inside the Your requests card

```js
I.click({"role":"link","text":"View all"}, '.MuiCard-root:has-text("Your requests")')
```

> Scoping to the `.MuiCard-root` that contains the "Your requests" heading avoids matching other "View all" links on the dashboard. The click navigates to `/my-requests`, which shows a "My requests" grid with columns Request ID, Request name, Request type, Status, Assigned owner, Submitted and Last updated, plus filter tabs and pagination (e.g. "1–20 of 582") — far more rows than the five preview entries on Home.

---

## FLOW: expand the collapsed main menu rail to reveal navigation labels

* Click the Expand menu button inside the main menu rail

```js
I.click({"role":"button","text":"Expand menu"}, 'nav[aria-label="Main menu"]')
```

> The Expand menu button lives inside `nav[aria-label="Main menu"]`; scoping the click to that nav avoids matching other controls on the page. Clicking it widens the rail so the "Home" and "My requests" text labels become visible next to their icons, and the button is replaced by a "Collapse menu" control with `aria-expanded=true` at the top of the rail.

---

## FLOW: start a Technology Procurement draft from its type card

* Click the Technology Procurement type card in the "What do you need?" section to open a pre-typed draft

```js
I.click('Technology Procurement', '.MuiCard-root:has-text("What do you need?")')
```

> The card lives inside a `.MuiCard-root` containing the "What do you need?" heading; clicking opens a new draft editor with an empty "Request name" field, no DIB- request ID, and a "Not saved yet" draft state.

---

## FLOW: start a System Integration draft from its type card

* Click the System Integration type card in the "What do you need?" section to open a pre-typed draft

```js
I.click('System Integration', '.MuiCard-root:has-text("What do you need?")')
```

> The card lives inside a `.MuiCard-root` containing the "What do you need?" heading; clicking opens `/drafts/new?type=system-integration` with an empty "Request name" field and a "Not saved yet" draft state (no DIB- request ID).

---

