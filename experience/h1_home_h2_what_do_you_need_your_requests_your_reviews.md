---
url: /
title: Home - Intake Portal
related:
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276
  - /requests/24382422-b222-4136-84ff-9a1494af8516
---
## FLOW: switch the acting local user to Local Requester and return to Home

* Open the account popover to access the acting-user switcher

```js
I.click({"role":"button","text":"Your account"})
```

> The menu lists the local user options and marks the current acting user.

* Select Local Requester as the acting user

```js
I.click({"role":"menuitemradio","text":"Local Requester"})
```

> The acting user changes; the Home dashboard category links for starting a request are shown (AI Initiative, Data Access, System Integration, Technology Procurement).

* Close the account popover to return to Home

```js
I.pressKey("Escape")
```

> Returns to the Home dashboard with the request type links visible.

---

## FLOW: mark a notification as read and open its related request from the notifications popover

* Open the notifications popover from the top app bar

```js
I.click({"role":"button","text":"Notifications, 99+ unread"}, ".MuiAppBar-root")
```

> The popover opens with a “Mark all as read” button and notification rows; the bell badge shows “99+ unread”.

* Click the first unread notification row to mark it read and open its related request content

```js
I.click({"role":"button","text":"New request in the AI Council queue: \"[test] review-areas-e2e-mobile 285377-688\" New TSA-1226-00345 · Dec 2, 2026, 4:43 PM"}, ".MuiPopover-root")
```

> Clicking the TSA-1226-00345 row sends POST /read (204) and navigates to the request detail showing that request’s key/title.

## FLOW: switch perspectives to Local Requester and open an in-flight request from your requests

* Open the account menu in the header to reveal the perspective-switch options

```js
I.click({"role":"button","text":"Your account"})
```

> The menu lists the available perspectives as radio items — Local Requester, Local Reviewer, Local Reviewer 2, Local Admin, Local Observer — plus a Sign out button.

* Select the Local Requester perspective so the requester's own requests are shown

```js
I.click({"role":"menuitemradio","text":"Local Requester"})
```

> After switching, the header exposes the Home and My requests links, a "Search requests" input, the notifications bell, and the category links (AI Initiative, Data Access, System Integration, Technology Procurement).

* Click the request ID link on the Your requests card to open that request's detail

```js
I.click({"role":"link","text":"DIB-1226-00346"})
```

> The link text is the bare request ID; opening it lands on `/requests/<uuid>` where the summary card shows the request title, the request type (e.g. "AI Initiative"), and the status chip (e.g. "UNDER REVIEW").

---


