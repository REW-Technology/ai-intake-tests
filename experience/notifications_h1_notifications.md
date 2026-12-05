---
url: /notifications
title: Notifications - Intake Portal
related:
  - /requests/7334071c-1ea5-4e33-9ded-a8a628535667
---
## FLOW: mark all notifications as read then enable unread only to see the empty feed

* Click "Mark all as read" in the main notifications area to clear every unread item first.
```js
I.click({"role":"button","text":"Mark all as read"}, "main")
```
> The POST to /read-all returns 204 and the bell's aria-label drops back to "Notifications" with no unread count, so the precondition of an all-read feed is met.

* Click the "Unread only" switch to filter the now all-read feed.
```js
I.click({"role":"switch","text":"Unread only"})
```
> The Notifications card renders its "No notifications" empty state with zero row items and no error or warning message anywhere on the page.

## FLOW: mark all notifications as read and clear the bell unread count

* Click the "Mark all as read" button in the main notifications area.
```js
I.click({"role":"button","text":"Mark all as read"}, "main")
```
> The bulk action clears the unread state; the Notifications control button no longer includes an unread count.

---

## FLOW: turn on "Unread only" to narrow the notifications feed to unread items

* Click the "Unread only" switch above the notifications list.
```js
I.click({"role":"switch","text":"Unread only"})
```
> The list is filtered to the unread notifications: read rows disappear, and every remaining row keeps its New badge and bold unread headline.

---

## FLOW: open an unread notification and confirm it is marked read

* Click the unread notification row for the target request in the notifications list.
```js
I.click('[aria-label="Notifications"] li:has-text("Seed Under review 2 — 20261204T150422Z") [role="button"]')
```
> The request detail page opens for TSA-1226-00005 and the bell unread count drops.

* Open the Notifications popover from the request detail page.
```js
I.click('button[aria-label*="Notifications"]')
```
> The popover includes a "See all" link.

* Click "See all" to open the full notifications page.
```js
I.click({"role":"link","text":"See all"})
```
> The target row no longer shows the New badge, while other unread rows still do.

---

## FLOW: open the notifications bell and view the full notifications list

* Click the Notifications bell button to open the popover.
```js
I.click({"role":"button","text":"Notifications, 7 unread"})
```
> The notifications dialog opens and contains a "See all" link.

* Click "See all" inside the notifications dialog to open the full notifications page.
```js
I.click({"role":"link","text":"See all"}, "[role=\"dialog\"]")
```
> The full page shows the notifications list and an "Unread only" switch.

---


