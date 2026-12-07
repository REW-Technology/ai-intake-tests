---
url: /search
title: Search results - Intake Portal
related:
  - /my-requests
  - /search?q=INITIATIVE
  - /search?q=IniT
  - /search?q=zzq-no-match-qa-7731
  - /search?q=zzq-%3C%3E%26%25*%3F!%27%22%40%23
  - /search?q=zzq-%E6%97%A5%E6%9C%AC%E8%AA%9E-%F0%9F%98%80-%C3%BCn%C3%AFcode
  - /search?q=re
  - /requests/7334071c-1ea5-4e33-9ded-a8a628535667
  - /search?q=RE
  - /search?q=DIB-1226
  - /search?q=DIB-1
  - /requests
  - /search?q=TSA-1226-004
  - /search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E
  - /search?q=%3Cb%3EINJECT%3C%2Fb%3E%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E
  - >-
    /search?q=testaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
  - /search?q=%F0%9F%9A%80%F0%9F%92%A5%C3%9F
  - /search?q=CtrlTab%09NewLine
  - /search?q=TotalBroadJade47
---
## FLOW: switch the acting local user to Local Observer and back to Local Requester from the account popover

* Open the account popover.
```js
I.click({"role":"button","text":"Your account"}, '.MuiAppBar-root')
```
> Dialog shows menuitemradio options: Local Requester (checked), Local Reviewer, Local Admin, Local Observer.

* Choose Local Observer.
```js
I.click({"role":"menuitemradio","text":"Local Observer"}, '[role="dialog"][aria-label="Your account"]')
```
> App reloads on /search; Observer navigation links appear.

* Reopen the account popover and switch back to Local Requester.
```js
I.click({"role":"button","text":"Your account"}, '.MuiAppBar-root')
I.click({"role":"menuitemradio","text":"Local Requester"}, '[role="dialog"][aria-label="Your account"]')
```
> App reloads; selection shows Local Requester checked.

---

## FLOW: mark all notifications as read from the notifications popover

* Open the notifications popover.
```js
I.click({"role":"button","text":"Notifications, 63 unread"}, '.MuiAppBar-root')
```
> Button 'Mark all as read' enables bulk clearing of unread notifications.

* Mark every notification as read.
```js
I.click({'role':'button','text':'Mark all as read'}, '.MuiPopover-paper')
```
> Unread badge clears; accessible name becomes just "Notifications".

* Close and reopen the popover.
```js
I.pressKey("Escape")
I.click({"role":"button","text":"Notifications"}, '.MuiAppBar-root')
```
> Notification item buttons remain actionable and the list is still displayed.

---

## FLOW: search requests by real id or text prefix and open a request

* Open All requests to discover a real Request ID.
```js
I.click({"role":"link","text":"All requests"}, '[aria-label="Main menu"]')
```
> Real IDs look like TSA-1226-00402; guessed prefixes return no rows.

* Focus the global search box.
```js
I.click({"role":"searchbox","text":"Search requests"}, 'header')
```
> Searchbox lives in the app bar/header and is reachable from any page.

* Clear any existing query, type a real Request ID prefix, and submit.
```js
I.pressKey(['CommandOrControl', 'a'])
I.pressKey('Backspace')
I.type('TSA-1226-004')
I.pressKey('Enter')
```
> Heading `Results for "TSA-1226-004"`; listed Request IDs start with the prefix.

* Clear the box, type the full request ID found in results, and submit to open detail.
```js
I.pressKey(['CommandOrControl', 'a'])
I.pressKey('Backspace')
I.type('TSA-1226-00402')
I.pressKey('Enter')
```
> Navigates to `/requests/<uuid>` and detail page shows matching Request ID and title.

* Search by mixed-case text prefix.
```js
I.click({"role":"searchbox","text":"Search requests"})
I.pressKey(['CommandOrControl', 'a'])
I.pressKey('Backspace')
I.type('IniT')
I.pressKey('Enter')
```
> Results grid contains a matching request name ignoring letter case.

---

## ACTION: expand the main menu rail

```js
I.click({"role":"button","text":"Expand menu"}, '[aria-label="Main menu"]')
```
> Rail widens; Home and My requests labels show; Collapse menu button appears.
